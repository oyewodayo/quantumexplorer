import { useEffect, useMemo, useRef, useState } from 'react';
import type { Complex } from '../core/complex.ts';
import { GATES, type GateKey } from '../core/gates.ts';
import { NQubitState } from '../core/nQubit.ts';
import { blochVectorLabel } from '../core/qubit.ts';
import { delay } from '../core/pulse.ts';
import { encodeCircuitParam, qubitCountToCircuitMode } from '../core/circuitExport.ts';
import { useI18n } from '../hooks/useI18n.ts';
import BlochSphere from './BlochSphere.tsx';
import CircuitCodeExport from './CircuitCodeExport.tsx';
import Explainer from './Explainer.tsx';
import MathTex from './MathTex.tsx';
import OutputStateModal, { OutputStateExpandButton } from './OutputStateModal.tsx';
import type { MultiGateEntry } from './tabs/CircuitTab.tsx';

export const DYNAMIC_MAX_STEPS = 24;

const CNOT_HIST_COLOR = '#2373F4';
const TOFFOLI_HIST_COLOR = '#34D399';

interface DynamicPreset {
  name: string;
  gates: MultiGateEntry[];
  description: string;
}

function getPresetsForQubits(n: number): DynamicPreset[] {
  const ghzGates: MultiGateEntry[] = [{ type: 'single', qubit: 0, key: 'H' }];
  for (let q = 0; q < n - 1; q++) {
    ghzGates.push({ type: 'cnot', control: q, target: q + 1 });
  }

  const uniformGates: MultiGateEntry[] = Array.from({ length: n }, (_, q) => ({
    type: 'single' as const,
    qubit: q,
    key: 'H' as const,
  }));

  const bellPairGates: MultiGateEntry[] = [];
  const pairCount = Math.floor(n / 2);
  for (let p = 0; p < pairCount; p++) {
    bellPairGates.push({ type: 'single', qubit: 2 * p, key: 'H' });
    bellPairGates.push({ type: 'cnot', control: 2 * p, target: 2 * p + 1 });
  }

  const presets: DynamicPreset[] = [
    {
      name: `${n}Q GHZ Cat State`,
      description: `Maximal ${n}-qubit entanglement: (|${'0'.repeat(n)}⟩ + |${'1'.repeat(n)}⟩)/√2.`,
      gates: ghzGates,
    },
    {
      name: `${pairCount} Bell Pair${pairCount === 1 ? '' : 's'}`,
      description: `${pairCount} independent entangled Bell pair${pairCount === 1 ? '' : 's'} across adjacent wires.`,
      gates: bellPairGates,
    },
    {
      name: `${n}Q Uniform Superposition`,
      description: `Hadamard on all ${n} qubits: all ${(1 << n).toLocaleString()} basis states equally populated.`,
      gates: uniformGates,
    },
  ];

  if (n === 4) {
    presets.push({
      name: '4Q Half Adder (1+1)',
      description: 'Q0=A=1, Q1=B=1 → Sum=0 on Q2, Carry=1 on Q3 → |1101⟩.',
      gates: [
        { type: 'single', qubit: 0, key: 'X' },
        { type: 'single', qubit: 1, key: 'X' },
        { type: 'cnot', control: 0, target: 2 },
        { type: 'cnot', control: 1, target: 2 },
        { type: 'toffoli', control1: 0, control2: 1, target: 3 },
      ],
    });
  } else if (n >= 5) {
    presets.push({
      name: 'Bit-Flip Syndrome (Q1 Error)',
      description:
        '3 data qubits (Q0–Q2) + 2 parity ancillas (Q3=Z₀Z₁, Q4=Z₁Z₂). An X error on Q1 flips both ancillas to |11⟩.',
      gates: [
        { type: 'single', qubit: 0, key: 'H' },
        { type: 'cnot', control: 0, target: 1 },
        { type: 'cnot', control: 0, target: 2 },
        { type: 'single', qubit: 1, key: 'X' },
        { type: 'cnot', control: 0, target: 3 },
        { type: 'cnot', control: 1, target: 3 },
        { type: 'cnot', control: 1, target: 4 },
        { type: 'cnot', control: 2, target: 4 },
      ],
    });
  }

  return presets;
}

interface DynHistoryEntry {
  amps: Complex[];
  label: string;
  color: string;
  title: string;
  explain: string;
}

function entryLabel(entry: MultiGateEntry): string {
  if (entry.type === 'cnot') return `CNOT Q${entry.control}→Q${entry.target}`;
  if (entry.type === 'toffoli') return `Toffoli Q${entry.control1},Q${entry.control2}→Q${entry.target}`;
  return `${GATES[entry.key].name} on Q${entry.qubit}`;
}

function entryColor(entry: MultiGateEntry): string {
  if (entry.type === 'cnot') return CNOT_HIST_COLOR;
  if (entry.type === 'toffoli') return TOFFOLI_HIST_COLOR;
  return GATES[entry.key].color;
}

function describeStep(entry: MultiGateEntry, idx: number, formula: string): string {
  const color = entryColor(entry);
  if (entry.type === 'cnot') {
    return (
      `<strong style="color:${color}">Step ${idx + 1}: ${entryLabel(entry)}.</strong> Flips Q${entry.target} whenever Q${entry.control} is |1⟩, entangling the two wires. ` +
      `<br><br>State: <span style="font-family:'JetBrains Mono',monospace">${formula}</span>.`
    );
  }
  if (entry.type === 'toffoli') {
    return (
      `<strong style="color:${color}">Step ${idx + 1}: ${entryLabel(entry)}.</strong> Flips Q${entry.target} only when BOTH Q${entry.control1} and Q${entry.control2} are |1⟩. ` +
      `<br><br>State: <span style="font-family:'JetBrains Mono',monospace">${formula}</span>.`
    );
  }
  const g = GATES[entry.key];
  return (
    `<strong style="color:${color}">Step ${idx + 1}: ${entryLabel(entry)} — ${g.desc}.</strong> ${g.explain} ` +
    `<br><br>State: <span style="font-family:'JetBrains Mono',monospace">${formula}</span>.`
  );
}

function applyEntry(st: NQubitState, entry: MultiGateEntry): void {
  if (entry.type === 'single') st.applySingleQubitGate(entry.qubit, GATES[entry.key].matrix);
  else if (entry.type === 'cnot') st.applyCNOT(entry.control, entry.target);
  else st.applyToffoli(entry.control1, entry.control2, entry.target);
}

function evaluateCircuitSync(numQubits: number, gates: MultiGateEntry[]): NQubitState {
  const st = new NQubitState(numQubits);
  for (const g of gates) applyEntry(st, g);
  return st;
}

export interface DynamicCircuitPanelProps {
  numQubits: number;
  gates: MultiGateEntry[];
  onChangeGates: React.Dispatch<React.SetStateAction<MultiGateEntry[]>>;
  externalRunVersion: number;
}

export default function DynamicCircuitPanel({
  numQubits,
  gates,
  onChangeGates,
  externalRunVersion,
}: DynamicCircuitPanelProps) {
  const { t } = useI18n();
  const [targetQubit, setTargetQubit] = useState(0);
  const [cnotCtrl, setCnotCtrl] = useState(0);
  const [cnotTgt, setCnotTgt] = useState(1);
  const [tofC1, setTofC1] = useState(0);
  const [tofC2, setTofC2] = useState(1);
  const [tofTgt, setTofTgt] = useState(2);

  const [state, setState] = useState<NQubitState>(() => evaluateCircuitSync(numQubits, gates));
  const [running, setRunning] = useState(false);
  const [runningStep, setRunningStep] = useState<number | null>(null);
  const [stepCursor, setStepCursor] = useState(gates.length);
  const [status, setStatus] = useState('');
  const [explainer, setExplainer] = useState(
    `All ${numQubits} qubits start in |${'0'.repeat(numQubits)}⟩ (${(1 << numQubits).toLocaleString()} computational basis states). Click any |0⟩ wire label to target it, drop gates from the palette, or try a preset below.`
  );
  const [history, setHistory] = useState<DynHistoryEntry[]>([]);
  const [histCursor, setHistCursor] = useState(-1);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [showAllStates, setShowAllStates] = useState(false);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const runTokenRef = useRef(0);

  // Synchronously guarantee rendered state always matches numQubits (prevents stale-size render crash)
  const activeState = useMemo(
    () => (state.numQubits === numQubits ? state : evaluateCircuitSync(numQubits, gates)),
    [state, numQubits, gates]
  );

  // Keep selectors valid & sync state when numQubits changes or external import/resize fires
  useEffect(() => {
    runTokenRef.current++;
    setRunning(false);
    setTargetQubit((q) => Math.min(q, numQubits - 1));
    setCnotCtrl((c) => Math.min(c, numQubits - 1));
    setCnotTgt((tgt) => {
      const clamped = Math.min(tgt, numQubits - 1);
      return clamped === Math.min(cnotCtrl, numQubits - 1) ? (clamped + 1) % numQubits : clamped;
    });
    setTofC1((c) => Math.min(c, numQubits - 1));
    setTofC2((c) => (c >= numQubits ? 1 : c));
    setTofTgt((tgt) => (tgt >= numQubits ? 2 : tgt));
    setShowAllStates(false);

    const st = evaluateCircuitSync(numQubits, gates);
    setState(st);
    setStepCursor(gates.length);
    setRunningStep(null);
    setHistory([]);
    setHistCursor(-1);
    setStatus(gates.length > 0 ? `Ready · ${gates.length} gate${gates.length === 1 ? '' : 's'}` : '');
    setExplainer(
      gates.length > 0
        ? `Loaded ${gates.length} gate${gates.length === 1 ? '' : 's'} on ${numQubits} qubits (${(1 << numQubits).toLocaleString()} basis states). Final state: ${st.getFormula()}.`
        : `All ${numQubits} qubits start in |${'0'.repeat(numQubits)}⟩ (${(1 << numQubits).toLocaleString()} computational basis states). Click any |0⟩ wire label to target it, add gates, or try a preset below.`
    );
  }, [numQubits, externalRunVersion]);

  const qubits = useMemo(() => Array.from({ length: numQubits }, (_, i) => i), [numQubits]);
  const presets = useMemo(() => getPresetsForQubits(numQubits), [numQubits]);

  const blochVectors = useMemo(
    () => qubits.map((q) => activeState.getSingleQubitBloch(q)),
    [qubits, activeState]
  );

  const latexFormula = useMemo(() => activeState.getLatexFormula(), [activeState]);

  function addGate(entry: MultiGateEntry) {
    if (gates.length >= DYNAMIC_MAX_STEPS) {
      setStatus(`Circuit full (${DYNAMIC_MAX_STEPS} steps) — clear to reset`);
      return;
    }
    const next = [...gates, entry];
    onChangeGates(next);
    setStatus('');
    setExplainer(
      `Step ${next.length}: ${entryLabel(entry)} queued. Press Run (or use the Step debugger) to evolve the ${numQubits}-qubit statevector.`
    );
  }

  function removeGate(idx: number) {
    if (running) return;
    onChangeGates((prev) => prev.filter((_, i) => i !== idx));
  }

  function undoGate() {
    if (running || gates.length === 0) return;
    onChangeGates((prev) => prev.slice(0, -1));
  }

  function moveGate(fromIdx: number, toIdx: number) {
    if (running) return;
    onChangeGates((prev) => {
      if (fromIdx < 0 || fromIdx >= prev.length || toIdx < 0 || toIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }

  function dropGateAt(qubit: number, key: GateKey, colIdx: number) {
    if (running) return;
    setTargetQubit(qubit);
    if (gates.length >= DYNAMIC_MAX_STEPS) {
      setStatus(`Circuit full (${DYNAMIC_MAX_STEPS} steps) — clear to reset`);
      return;
    }
    onChangeGates((prev) => {
      const next = [...prev];
      next.splice(Math.min(colIdx, next.length), 0, { type: 'single', qubit, key });
      return next;
    });
  }

  function clearCircuit() {
    if (running) return;
    onChangeGates([]);
    setState(new NQubitState(numQubits));
    setStatus('');
    setStepCursor(0);
    setRunningStep(null);
    setHistory([]);
    setHistCursor(-1);
    setExplainer(`Circuit cleared. All ${numQubits} qubits reset to |${'0'.repeat(numQubits)}⟩.`);
  }

  async function runCircuit(overrideGates?: MultiGateEntry[]) {
    const seq = overrideGates ?? gates;
    if (running) return;
    if (seq.length === 0) {
      setStatus('Add some gates first!');
      return;
    }
    const token = ++runTokenRef.current;
    setRunning(true);
    setStatus('Running…');
    const st = new NQubitState(numQubits);
    setState(st.clone());
    setHistory([]);
    setHistCursor(-1);

    const runHist: DynHistoryEntry[] = [];
    for (let i = 0; i < seq.length; i++) {
      if (runTokenRef.current !== token) return;
      const entry = seq[i];
      setRunningStep(i);
      applyEntry(st, entry);
      setState(st.clone());
      setStepCursor(i + 1);
      const stepExplain = describeStep(entry, i, st.getFormula());
      setExplainer(stepExplain);
      runHist.push({
        amps: st.amps.map((a) => ({ r: a.r, i: a.i })),
        label: `${i + 1}`,
        color: entryColor(entry),
        title: `Step ${i + 1}: ${entryLabel(entry)} — click to revisit`,
        explain: stepExplain,
      });
      setHistory([...runHist]);
      setHistCursor(runHist.length - 1);
      await delay(140);
      setRunningStep(null);
    }

    if (runTokenRef.current !== token) return;
    setRunning(false);
    setStatus('Done');

    const pZero = st.prob(0);
    const pAllOne = st.prob(st.dim - 1);
    const isGhz = pZero > 0.49 && pAllOne > 0.49 && Math.abs(pZero + pAllOne - 1) < 0.002;
    if (isGhz) {
      setExplainer(
        `<strong style="color:var(--success)">${numQubits}-Qubit GHZ State built!</strong> Only |${'0'.repeat(numQubits)}⟩ (${Math.round(pZero * 100)}%) and |${'1'.repeat(numQubits)}⟩ (${Math.round(pAllOne * 100)}%) appear — all ${numQubits} reduced Bloch spheres collapse to <em>mixed (0%)</em> because the information lives purely in ${numQubits}-way entanglement.`
      );
    } else {
      setExplainer(
        `Sequence complete (${numQubits} qubits, ${(1 << numQubits).toLocaleString()} basis states). Final state: ${st.getFormula()}.`
      );
    }
  }

  function stepTo(target: number) {
    if (running) return;
    const clamped = Math.max(0, Math.min(gates.length, target));
    const st = evaluateCircuitSync(numQubits, gates.slice(0, clamped));
    setState(st);
    setStepCursor(clamped);
    setRunningStep(clamped > 0 ? clamped - 1 : null);
    if (clamped === 0) {
      setStatus(`Initial |${'0'.repeat(numQubits)}⟩`);
      setExplainer(`Step 0: all ${numQubits} qubits start in |${'0'.repeat(numQubits)}⟩.`);
    } else {
      const entry = gates[clamped - 1];
      setStatus(`Step ${clamped}/${gates.length}: ${entryLabel(entry)}`);
      setExplainer(describeStep(entry, clamped - 1, st.getFormula()));
    }
  }

  function restoreHistoryStep(idx: number) {
    if (running) return;
    const item = history[idx];
    if (!item || item.amps.length !== 1 << numQubits) return;
    setHistCursor(idx);
    const st = new NQubitState(numQubits);
    st.amps = item.amps.map((a) => ({ r: a.r, i: a.i }));
    setState(st);
    setStatus(`Step ${item.label} of ${history.length}`);
    setExplainer(item.explain);
  }

  async function copyShareLink() {
    const mode = qubitCountToCircuitMode(numQubits);
    const params = new URLSearchParams({ circuit: encodeCircuitParam(mode, gates) });
    const url = `${location.origin}${location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareMsg(t('circuits.copiedCode', 'Copied ✓'));
    } catch {
      setShareMsg('Copy failed');
    }
    setTimeout(() => setShareMsg(null), 1500);
  }

  const displayedProbs = useMemo(() => {
    if (showAllStates) {
      const cap = Math.min(activeState.dim, 64);
      return Array.from({ length: cap }, (_, idx) => ({
        idx,
        ket: activeState.ketLabel(idx),
        prob: activeState.prob(idx),
      }));
    }
    const nonZero = activeState.getTopProbabilities(16, 0.0005);
    return nonZero.length > 0 ? nonZero : activeState.getTopProbabilities(8, 0);
  }, [activeState, showAllStates]);

  const totalNonZeroCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < activeState.dim; i++) {
      if (activeState.prob(i) >= 0.0005) count++;
    }
    return count;
  }, [activeState]);

  const handleCellDrop = (e: React.DragEvent, colIdx: number, qubit: number) => {
    e.preventDefault();
    setDragOverKey(null);
    const moveRaw = e.dataTransfer.getData('text/qe-col');
    if (moveRaw !== '') {
      const fromIdx = parseInt(moveRaw, 10);
      if (!Number.isNaN(fromIdx) && fromIdx !== colIdx) {
        moveGate(fromIdx, Math.min(colIdx, gates.length - 1));
      }
      return;
    }
    const gateKey = e.dataTransfer.getData('text/qe-gate') as GateKey;
    if (gateKey && gateKey in GATES) {
      dropGateAt(qubit, gateKey, colIdx);
    }
  };

  return (
    <div id={`circuit-${numQubits}q-panel`}>
      <div className="circuit-top">
        <div className="circuit-left">
          <div className="section-label">
            Target Qubit — click a button or click any |0⟩ wire below
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
            {qubits.map((q) => (
              <button
                key={q}
                type="button"
                className={`preset-btn${targetQubit === q ? ' active' : ''}`}
                style={{ padding: '5px 11px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono', monospace" }}
                onClick={() => setTargetQubit(q)}
              >
                Q{q}
              </button>
            ))}
          </div>

          <div className="section-label">
            {t('circuits.gatePaletteTarget', 'Gate Palette — click to add to target qubit, or drag onto any wire')}
          </div>
          <div className="circuit-palette">
            {(Object.keys(GATES) as GateKey[]).map((key) => {
              const g = GATES[key];
              return (
                <button
                  key={key}
                  type="button"
                  draggable
                  className="circuit-gate-btn"
                  style={{ color: g.color, borderColor: `${g.color}55` }}
                  title={`${t(`gates.${key}.desc`, g.desc)} — click to add to Q${targetQubit}, or drag onto any wire`}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/qe-gate', key);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => addGate({ type: 'single', qubit: targetQubit, key })}
                >
                  {g.name}
                </button>
              );
            })}
          </div>

          {/* Dynamic CNOT picker */}
          <div className="cnot3-picker" style={{ marginTop: 6 }}>
            <span className="section-label" style={{ margin: 0 }}>CNOT</span>
            <select
              aria-label="CNOT control qubit"
              className="cnot3-select"
              value={cnotCtrl}
              onChange={(e) => {
                const nextCtrl = parseInt(e.target.value, 10);
                setCnotCtrl(nextCtrl);
                if (nextCtrl === cnotTgt) setCnotTgt((nextCtrl + 1) % numQubits);
              }}
            >
              {qubits.map((q) => (
                <option key={q} value={q}>Q{q}</option>
              ))}
            </select>
            <span className="cnot3-arrow">→</span>
            <select
              aria-label="CNOT target qubit"
              className="cnot3-select"
              value={cnotTgt}
              onChange={(e) => {
                const nextTgt = parseInt(e.target.value, 10);
                setCnotTgt(nextTgt);
                if (nextTgt === cnotCtrl) setCnotCtrl((nextTgt + 1) % numQubits);
              }}
            >
              {qubits.map((q) => (
                <option key={q} value={q}>Q{q}</option>
              ))}
            </select>
            <button
              type="button"
              className="circuit-gate-btn"
              style={{ color: 'var(--text)', borderColor: 'var(--border2)', padding: '6px 12px', fontSize: '0.82rem' }}
              onClick={() => {
                if (cnotCtrl !== cnotTgt) addGate({ type: 'cnot', control: cnotCtrl, target: cnotTgt });
              }}
            >
              + CNOT Q{cnotCtrl}→Q{cnotTgt}
            </button>
          </div>

          {/* Dynamic Toffoli picker */}
          <div className="cnot3-picker" style={{ marginTop: 2 }}>
            <span className="section-label" style={{ margin: 0 }}>Toffoli</span>
            <select
              aria-label="Toffoli control 1"
              className="cnot3-select"
              value={tofC1}
              onChange={(e) => {
                const next = parseInt(e.target.value, 10);
                setTofC1(next);
                if (next === tofC2) {
                  const alt = qubits.find((q) => q !== next && q !== tofTgt) ?? 0;
                  setTofC2(alt);
                } else if (next === tofTgt) {
                  const alt = qubits.find((q) => q !== next && q !== tofC2) ?? 0;
                  setTofTgt(alt);
                }
              }}
            >
              {qubits.map((q) => (
                <option key={q} value={q}>Q{q}</option>
              ))}
            </select>
            <select
              aria-label="Toffoli control 2"
              className="cnot3-select"
              value={tofC2}
              onChange={(e) => {
                const next = parseInt(e.target.value, 10);
                setTofC2(next);
                if (next === tofC1) {
                  const alt = qubits.find((q) => q !== next && q !== tofTgt) ?? 0;
                  setTofC1(alt);
                } else if (next === tofTgt) {
                  const alt = qubits.find((q) => q !== next && q !== tofC1) ?? 0;
                  setTofTgt(alt);
                }
              }}
            >
              {qubits.map((q) => (
                <option key={q} value={q}>Q{q}</option>
              ))}
            </select>
            <span className="cnot3-arrow">→</span>
            <select
              aria-label="Toffoli target"
              className="cnot3-select"
              value={tofTgt}
              onChange={(e) => {
                const next = parseInt(e.target.value, 10);
                setTofTgt(next);
                if (next === tofC1) {
                  const alt = qubits.find((q) => q !== next && q !== tofC2) ?? 0;
                  setTofC1(alt);
                } else if (next === tofC2) {
                  const alt = qubits.find((q) => q !== next && q !== tofC1) ?? 0;
                  setTofC2(alt);
                }
              }}
            >
              {qubits.map((q) => (
                <option key={q} value={q}>Q{q}</option>
              ))}
            </select>
            <button
              type="button"
              className="circuit-gate-btn"
              style={{ color: 'var(--text)', borderColor: 'var(--border2)', padding: '6px 12px', fontSize: '0.82rem' }}
              onClick={() => {
                if (new Set([tofC1, tofC2, tofTgt]).size === 3) {
                  addGate({ type: 'toffoli', control1: tofC1, control2: tofC2, target: tofTgt });
                }
              }}
            >
              + Toffoli Q{tofC1},Q{tofC2}→Q{tofTgt}
            </button>
          </div>

          {/* Presets */}
          {presets.length > 0 && (
            <div className="try-me-wrap" style={{ marginTop: 6 }}>
              <button
                type="button"
                className={`try-me-toggle${presetsOpen ? ' active' : ''}`}
                onClick={() => setPresetsOpen((o) => !o)}
              >
                {t('common.tryMePresets', '🎲 Try me — preset circuits')}
              </button>
              <div className="try-me-presets" style={{ display: presetsOpen ? 'flex' : 'none' }}>
                {presets.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    className="try-preset-btn"
                    title={p.description}
                    onClick={() => {
                      const next = p.gates.map((g) => ({ ...g }));
                      onChangeGates(next);
                      void runCircuit(next);
                    }}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dynamic N-wire Circuit Diagram */}
          <div className="section-label" style={{ marginTop: 12 }}>
            {t('circuits.circuitDiagram', 'Circuit Diagram')} ({numQubits} Qubits · click any |0⟩ to select wire, click a gate to remove)
          </div>
          <div className="circuit2-diagram-wrap">
            <div
              className="circuit-dynamic-diagram"
              id={`circuit-${numQubits}q-diagram`}
              style={{
                gridTemplateColumns: `78px repeat(${DYNAMIC_MAX_STEPS}, 46px)`,
                gridTemplateRows: `repeat(${numQubits}, 48px)`,
              }}
            >
              {qubits.map((qIdx) => {
                const row = qIdx + 1;
                const isTarget = targetQubit === qIdx;
                return (
                  <div key={`wire-${row}`} style={{ display: 'contents' }}>
                    <button
                      type="button"
                      className={`circuit2-ket circuit2-ket-btn${isTarget ? ' is-active' : ''}`}
                      style={{ gridColumn: 1, gridRow: row, fontSize: '0.8rem', whiteSpace: 'nowrap' }}
                      aria-pressed={isTarget}
                      title={`Qubit ${qIdx}: click to make this line active for new gates`}
                      onClick={() => setTargetQubit(qIdx)}
                    >
                      Q{qIdx} |0⟩
                    </button>
                    <div
                      className={`circuit2-wire${isTarget ? ' is-active' : ''}`}
                      style={{ gridColumn: '2/-1', gridRow: row }}
                    />
                  </div>
                );
              })}

              {Array.from({ length: DYNAMIC_MAX_STEPS }, (_, c) => {
                const col = c + 2;
                const entry = gates[c];
                const isRunning = runningStep === c;
                const runCls = isRunning ? ' running' : '';

                if (!entry) {
                  const isHint = c === 0 && gates.length === 0;
                  return (
                    <div key={`col-${c}`} style={{ display: 'contents' }}>
                      {qubits.map((qIdx) => {
                        const row = qIdx + 1;
                        const cellKey = `${c}-${row}`;
                        return (
                          <div
                            key={`empty-${c}-${row}`}
                            className={`circuit2-cell empty${isHint && row === 1 ? ' circuit2-cell-hint' : ''}${dragOverKey === cellKey ? ' drag-over' : ''}`}
                            style={{ gridColumn: col, gridRow: row, cursor: 'pointer' }}
                            title={`Click to select Q${qIdx} line`}
                            onClick={() => setTargetQubit(qIdx)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragOverKey(cellKey);
                            }}
                            onDragLeave={() => setDragOverKey((k) => (k === cellKey ? null : k))}
                            onDrop={(e) => handleCellDrop(e, c, qIdx)}
                          >
                            {isHint && row === 1 ? '+' : ''}
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                if (entry.type === 'single') {
                  const g = GATES[entry.key];
                  return (
                    <button
                      key={`col-${c}`}
                      type="button"
                      draggable
                      className={`circuit2-cell circuit2-gate${runCls}`}
                      style={{
                        gridColumn: col,
                        gridRow: entry.qubit + 1,
                        color: g.color,
                        borderColor: g.color,
                      }}
                      title={`${g.name} on Q${entry.qubit} — click to remove, drag to reorder`}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/qe-col', String(c));
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleCellDrop(e, c, entry.qubit)}
                      onClick={() => removeGate(c)}
                    >
                      {g.name}
                    </button>
                  );
                }

                if (entry.type === 'cnot') {
                  const topRow = Math.min(entry.control, entry.target) + 1;
                  const botRow = Math.max(entry.control, entry.target) + 1;
                  const title = `CNOT Q${entry.control}→Q${entry.target} — click to remove, drag to reorder`;
                  return (
                    <div key={`col-${c}`} style={{ display: 'contents' }}>
                      <div
                        className="circuit2-cnot-line"
                        style={{ gridColumn: col, gridRow: `${topRow}/${botRow + 1}` }}
                      />
                      <button
                        type="button"
                        draggable
                        className={`circuit2-cell circuit2-cnot-dot${runCls}`}
                        style={{ gridColumn: col, gridRow: entry.control + 1 }}
                        title={title}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/qe-col', String(c));
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleCellDrop(e, c, entry.control)}
                        onClick={() => removeGate(c)}
                      />
                      <button
                        type="button"
                        draggable
                        className={`circuit2-cell circuit2-cnot-target${runCls}`}
                        style={{ gridColumn: col, gridRow: entry.target + 1 }}
                        title={title}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/qe-col', String(c));
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleCellDrop(e, c, entry.target)}
                        onClick={() => removeGate(c)}
                      >
                        ⊕
                      </button>
                    </div>
                  );
                }

                const topRow = Math.min(entry.control1, entry.control2, entry.target) + 1;
                const botRow = Math.max(entry.control1, entry.control2, entry.target) + 1;
                const title = `Toffoli Q${entry.control1},Q${entry.control2}→Q${entry.target} — click to remove, drag to reorder`;
                return (
                  <div key={`col-${c}`} style={{ display: 'contents' }}>
                    <div
                      className="circuit2-cnot-line"
                      style={{ gridColumn: col, gridRow: `${topRow}/${botRow + 1}` }}
                    />
                    <button
                      type="button"
                      draggable
                      className={`circuit2-cell circuit2-cnot-dot${runCls}`}
                      style={{ gridColumn: col, gridRow: entry.control1 + 1 }}
                      title={title}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/qe-col', String(c));
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleCellDrop(e, c, entry.control1)}
                      onClick={() => removeGate(c)}
                    />
                    <button
                      type="button"
                      draggable
                      className={`circuit2-cell circuit2-cnot-dot${runCls}`}
                      style={{ gridColumn: col, gridRow: entry.control2 + 1 }}
                      title={title}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/qe-col', String(c));
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleCellDrop(e, c, entry.control2)}
                      onClick={() => removeGate(c)}
                    />
                    <button
                      type="button"
                      draggable
                      className={`circuit2-cell circuit2-cnot-target${runCls}`}
                      style={{ gridColumn: col, gridRow: entry.target + 1 }}
                      title={title}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/qe-col', String(c));
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleCellDrop(e, c, entry.target)}
                      onClick={() => removeGate(c)}
                    >
                      ⊕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="circuit-actions">
            <button type="button" className="btn-run" disabled={running} onClick={() => void runCircuit()}>
              {t('common.run', '▶ Run')}
            </button>
            <button type="button" className="btn-secondary" disabled={running} onClick={undoGate}>
              {t('common.undo', 'Undo')}
            </button>
            <button type="button" className="btn-secondary" disabled={running} onClick={clearCircuit}>
              {t('common.clear', 'Clear')}
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={gates.length === 0}
              onClick={() => void copyShareLink()}
            >
              {shareMsg ?? t('circuits.shareLink', 'Copy shareable link')}
            </button>
            <span className="muted-text" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>
              {status}
            </span>
          </div>

          {/* Step debugger */}
          <div className="circuit-stepper" role="group" aria-label={t('circuits.stepDebugger', 'Step debugger')}>
            <span className="circuit-stepper-label">{t('circuits.stepDebugger', 'Step debugger')}</span>
            <button
              type="button"
              className="circuit-stepper-btn"
              disabled={running || gates.length === 0 || stepCursor <= 0}
              onClick={() => stepTo(0)}
              title="Initial state"
            >
              ⏮
            </button>
            <button
              type="button"
              className="circuit-stepper-btn"
              disabled={running || gates.length === 0 || stepCursor <= 0}
              onClick={() => stepTo(Math.max(0, stepCursor - 1))}
              title="Previous gate"
            >
              ◀
            </button>
            <span className="circuit-stepper-readout">
              {gates.length === 0 ? '0 / 0' : `${Math.min(stepCursor, gates.length)} / ${gates.length}`}
            </span>
            <button
              type="button"
              className="circuit-stepper-btn"
              disabled={running || gates.length === 0 || stepCursor >= gates.length}
              onClick={() => stepTo(Math.min(gates.length, stepCursor + 1))}
              title="Next gate"
            >
              ▶
            </button>
            <button
              type="button"
              className="circuit-stepper-btn"
              disabled={running || gates.length === 0 || stepCursor >= gates.length}
              onClick={() => stepTo(gates.length)}
              title="Final state"
            >
              ⏭
            </button>
          </div>

          <CircuitCodeExport numQubits={numQubits} gates={gates} />

          <div className="card explainer-card" style={{ marginTop: 4 }}>
            <div className="card-title">{t('circuits.whatsGoingOn', "What's going on")}</div>
            <Explainer id={`circuit-${numQubits}q-explainer`} html={explainer} />
          </div>

          <div className="card" style={{ marginTop: 4 }}>
            <div className="card-title">{t('circuits.runHistory', 'Run History — click a step to revisit it')}</div>
            <div className="history-row">
              {history.length === 0 ? (
                <span className="muted-text">—</span>
              ) : (
                history.map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`hist-tag${i === histCursor ? ' is-current' : ''}`}
                    style={{ color: item.color, borderColor: `${item.color}44` }}
                    title={item.title}
                    onClick={() => restoreHistoryStep(i)}
                  >
                    {item.label}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Reduced Bloch Spheres + State Formula + Output Probabilities */}
        <div className="circuit-right">
          <div className="section-label">
            Output State ({numQubits} Qubits · {activeState.dim.toLocaleString()} states)
          </div>
          <div className="circuit-output-card">
            <OutputStateExpandButton onClick={() => setModalOpen(true)} />
            <div className="section-label" style={{ marginBottom: 6, paddingRight: 30 }}>
              {t('circuits.perQubitBlochSpheres', 'Per-Qubit Bloch Spheres — shrink toward center when entangled')}
            </div>
            <div className="mini-bloch-row">
              {blochVectors.map((b, q) => {
                const lbl = blochVectorLabel(b.x, b.y, b.z);
                return (
                  <div className="mini-bloch" key={q}>
                    <BlochSphere
                      id={`bloch-circuit-dyn-${numQubits}q-${q}`}
                      width={numQubits >= 8 ? 64 : 74}
                      height={numQubits >= 8 ? 64 : 74}
                      vector={b}
                      label={lbl}
                      ariaLabel={`Reduced Bloch sphere for Qubit ${q}. State: ${lbl}.`}
                    />
                    <div className="mini-bloch-label" style={{ fontSize: '0.72rem' }}>
                      Q{q}: {lbl}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="formula" style={{ textAlign: 'center', width: '100%', overflowX: 'auto' }}>
              <MathTex display tex={latexFormula} />
            </div>

            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono', monospace" }}>
                {showAllStates
                  ? activeState.dim > 64
                    ? `First 64 of ${activeState.dim.toLocaleString()}`
                    : `All ${activeState.dim} states`
                  : `${totalNonZeroCount.toLocaleString()} active of ${activeState.dim.toLocaleString()}`}
              </span>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                onClick={() => setShowAllStates((v) => !v)}
              >
                {showAllStates ? 'Active only' : activeState.dim > 64 ? 'Show 64' : `Show all ${activeState.dim}`}
              </button>
            </div>

            <div
              className="prob-rows"
              style={{
                width: '100%',
                marginTop: 4,
                maxHeight: showAllStates ? 280 : undefined,
                overflowY: showAllStates ? 'auto' : undefined,
              }}
            >
              {displayedProbs.map(({ idx, ket, prob }) => {
                const pct = prob * 100;
                const isFirst = idx === 0;
                const isLast = idx === activeState.dim - 1;
                const color = isFirst ? 'var(--zero)' : isLast ? 'var(--one)' : 'var(--text2)';
                const fillClass = isFirst ? 'zero-fill' : isLast ? 'one-fill' : '';
                return (
                  <div className="prob-row" key={ket}>
                    <span className="ket" style={{ color, fontSize: numQubits >= 7 ? '0.66rem' : numQubits >= 5 ? '0.73rem' : '0.8rem' }}>
                      |{ket}⟩
                    </span>
                    <div className="track">
                      <div
                        className={`fill ${fillClass}`}
                        style={{
                          width: `${pct}%`,
                          background: fillClass ? undefined : 'var(--text2)',
                        }}
                      />
                    </div>
                    <span className="pct" style={{ fontSize: '0.74rem' }}>
                      {pct > 0 && pct < 1 ? `${pct.toFixed(1)}%` : `${Math.round(pct)}%`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <OutputStateModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        numQubits={numQubits}
        blochVectors={blochVectors}
        latexFormula={latexFormula}
        amps={activeState.amps}
      />
    </div>
  );
}
