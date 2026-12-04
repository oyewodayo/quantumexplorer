import { useEffect, useMemo, useRef, useState } from 'react';
import type { Complex } from '../../core/complex.ts';
import { GATES, type GateKey } from '../../core/gates.ts';
import { Qubit, blochVectorLabel } from '../../core/qubit.ts';
import { TwoQubitState } from '../../core/twoQubit.ts';
import { ThreeQubitState } from '../../core/threeQubit.ts';
import {
  CLASSICAL_GATES,
  classicalGateIconSVG,
  classicalGateInnerSVG,
  type ClassicalGateKey,
} from '../../core/classicalGates.ts';
import { delay } from '../../core/pulse.ts';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import { setTabSub } from '../../state/nav.ts';
import BlochSphere from '../BlochSphere.tsx';
import Explainer from '../Explainer.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import LabMission from '../LabMission.tsx';
import CircuitCodeExport from '../CircuitCodeExport.tsx';
import CircuitNoiseAndQasmPanel from '../CircuitNoiseAndQasmPanel.tsx';
import DynamicCircuitPanel, { DYNAMIC_MAX_STEPS } from '../DynamicCircuitPanel.tsx';
import OutputStateModal, { OutputStateExpandButton } from '../OutputStateModal.tsx';
import MathTex, { renderInlineMathHtml } from '../MathTex.tsx';
import {
  encodeCircuitParam,
  decodeCircuitParam,
  circuitModeToQubitCount,
  qubitCountToCircuitMode,
  toOpenQASM,
  type CircuitMode,
  type ExportableGate,
} from '../../core/circuitExport.ts';
import {
  decodeSingleChallengeParam,
  gradeCircuitAgainstProblem,
  type CircuitProblem,
} from '../../core/classroom.ts';
import { setNav } from '../../state/nav.ts';
import { MAX_CIRCUIT_QUBITS, MIN_CIRCUIT_QUBITS } from '../../core/nQubit.ts';

const SLOT_COUNT = 8;
const CIRCUIT_MULTIQUBIT_MAX_STEPS = 14;
const CNOT_HIST_COLOR = '#2373F4';
const TOFFOLI_HIST_COLOR = '#34D399';
const CIRCUIT2_KETS = ['00', '01', '10', '11'];
const CIRCUIT3_KETS = ['000', '001', '010', '011', '100', '101', '110', '111'];

const HA_SVG_WIDTH = 280;
const HA_ROW_HEIGHT = 56;
const HA_TOP_PAD = 20;
const HA_BOTTOM_PAD = 18;
const HA_BUS_A_X = 26;
const HA_BUS_B_X = 42;
const HA_GATE_X = 74;

const HA_METER_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
  <path d="M4 18a8 8 0 0 1 16 0" fill="none" stroke="currentColor" stroke-width="2"/>
  <line x1="12" y1="18" x2="17" y2="9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  <circle cx="12" cy="18" r="1.6" fill="currentColor"/>
</svg>`;

interface Circuit1Preset {
  name: string;
  gates: GateKey[];
}

const CIRCUIT_PRESETS: Circuit1Preset[] = [
  { name: 'Superposition', gates: ['H'] },
  { name: 'Bit Flip', gates: ['X'] },
  { name: 'Hidden Phase', gates: ['H', 'Z', 'H'] },
];

export type MultiGateEntry =
  | { type: 'single'; qubit: number; key: GateKey }
  | { type: 'cnot'; control: number; target: number }
  | { type: 'toffoli'; control1: number; control2: number; target: number };

interface MultiCircuitPreset {
  name: string;
  gates: MultiGateEntry[];
  stepExplains?: string[];
  outcomeExplain?: string;
}

const CIRCUIT2_PRESETS: MultiCircuitPreset[] = [
  {
    name: 'Bell Pair',
    gates: [
      { type: 'single', qubit: 0, key: 'H' },
      { type: 'cnot', control: 0, target: 1 },
    ],
  },
  {
    name: 'Flip Both',
    gates: [
      { type: 'single', qubit: 0, key: 'X' },
      { type: 'single', qubit: 1, key: 'X' },
    ],
  },
  {
    name: 'Anti-Correlated',
    gates: [
      { type: 'single', qubit: 0, key: 'H' },
      { type: 'single', qubit: 1, key: 'X' },
      { type: 'cnot', control: 0, target: 1 },
    ],
  },
];

const CIRCUIT3_PRESETS: MultiCircuitPreset[] = [
  {
    name: 'GHZ State',
    gates: [
      { type: 'single', qubit: 0, key: 'H' },
      { type: 'cnot', control: 0, target: 1 },
      { type: 'cnot', control: 0, target: 2 },
    ],
  },
  {
    name: 'Flip All Three',
    gates: [
      { type: 'single', qubit: 0, key: 'X' },
      { type: 'single', qubit: 1, key: 'X' },
      { type: 'single', qubit: 2, key: 'X' },
    ],
  },
  {
    name: 'Partial Entangle',
    gates: [
      { type: 'single', qubit: 0, key: 'H' },
      { type: 'cnot', control: 0, target: 1 },
    ],
  },
  {
    name: 'Half Adder (A=1,B=1)',
    gates: [
      { type: 'single', qubit: 0, key: 'X' },
      { type: 'single', qubit: 1, key: 'X' },
      { type: 'toffoli', control1: 0, control2: 1, target: 2 },
      { type: 'cnot', control: 0, target: 1 },
    ],
  },
  {
    name: 'Bit-Flip QEC',
    gates: [
      { type: 'single', qubit: 0, key: 'H' },
      { type: 'single', qubit: 0, key: 'S' },
      { type: 'cnot', control: 0, target: 1 },
      { type: 'cnot', control: 0, target: 2 },
      { type: 'single', qubit: 0, key: 'X' },
      { type: 'cnot', control: 0, target: 1 },
      { type: 'cnot', control: 0, target: 2 },
      { type: 'toffoli', control1: 1, control2: 2, target: 0 },
    ],
    stepExplains: [
      '<strong>Prepare logical qubit (1/2):</strong> H puts Q0 into |+⟩ = (|0⟩ + |1⟩)/√2 while Q1 and Q2 stay at |0⟩.',
      '<strong>Prepare logical qubit (2/2):</strong> S adds a 90° phase so Q0 is |i⟩ = (|0⟩ + i|1⟩)/√2 — watch Q0\'s Bloch sphere point to |i⟩. (We use |i⟩ rather than |+⟩ because a bit flip visibly turns |i⟩ into |-i⟩.)',
      '<strong>Encode (1/2):</strong> CNOT Q0→Q1 begins spreading Q0\'s superposition across multiple physical qubits without cloning it.',
      '<strong>Encode (2/2):</strong> CNOT Q0→Q2 finishes encoding |i⟩ into the 3-qubit logical state (|000⟩ + i|111⟩)/√2. Notice all three Bloch spheres shrink to <em>mixed (0%)</em> — the information now lives in their shared entanglement.',
      '<strong>Bit-flip error on Q0!</strong> An unwanted Pauli-X noise gate flips Q0, knocking the state out of the {|000⟩, |111⟩} code space into (|100⟩ + i|011⟩)/√2.',
      '<strong>Decode &amp; extract syndrome (1/2):</strong> CNOT Q0→Q1 compares Q0 against Q1, recording their mismatch onto Q1.',
      '<strong>Decode &amp; extract syndrome (2/2):</strong> CNOT Q0→Q2 compares Q0 against Q2. Look at the Bloch spheres: Q1 and Q2 are both |1⟩ (syndrome <code>11</code> = "Q0 flipped!"), while Q0 is disentangled but corrupted to <strong>|-i⟩</strong>.',
      '<strong>Autonomous Toffoli recovery:</strong> Because both syndrome qubits Q1 and Q2 are |1⟩, Toffoli Q1,Q2→Q0 fires and flips Q0 back from |-i⟩ to <strong>|i⟩</strong> — restoring the exact original amplitude and phase with 100% fidelity!',
    ],
    outcomeExplain:
      '<strong style="color:var(--success)">Bit-Flip QEC succeeded!</strong> Q0 started as |i⟩ (step 2), was encoded across 3 qubits (step 4), suffered a bit-flip X error on Q0 (step 5), was diagnosed by syndrome (Q1,Q2) = |11⟩ (step 7, where Q0 was corrupted to |-i⟩), and was autonomously restored to <strong>|i⟩</strong> by Toffoli Q1,Q2→Q0 (step 8).<br><br>Click <strong>Run History</strong> steps 2 → 4 → 5 → 7 → 8 (or use the <strong>Step debugger ◀/▶</strong>) to watch Q0\'s Bloch sphere go |i⟩ → mixed → |-i⟩ → |i⟩ — or swap step 5 to X on Q1 or Q2 (or remove it) and re-run: Q0 still returns to |i⟩ every time!',
  },
  {
    name: 'Phase-Flip QEC',
    gates: [
      { type: 'single', qubit: 0, key: 'H' },
      { type: 'single', qubit: 0, key: 'S' },
      { type: 'cnot', control: 0, target: 1 },
      { type: 'cnot', control: 0, target: 2 },
      { type: 'single', qubit: 0, key: 'H' },
      { type: 'single', qubit: 1, key: 'H' },
      { type: 'single', qubit: 2, key: 'H' },
      { type: 'single', qubit: 0, key: 'Z' },
      { type: 'single', qubit: 0, key: 'H' },
      { type: 'single', qubit: 1, key: 'H' },
      { type: 'single', qubit: 2, key: 'H' },
      { type: 'cnot', control: 0, target: 1 },
      { type: 'cnot', control: 0, target: 2 },
      { type: 'toffoli', control1: 1, control2: 2, target: 0 },
    ],
    stepExplains: [
      '<strong>Prepare logical qubit (1/2):</strong> H puts Q0 into |+⟩ = (|0⟩ + |1⟩)/√2 while Q1 and Q2 stay at |0⟩.',
      '<strong>Prepare logical qubit (2/2):</strong> S rotates Q0 to |i⟩ = (|0⟩ + i|1⟩)/√2 (same starting state as Bit-Flip QEC, so you can compare both codes side by side!).',
      '<strong>Encode (1/5):</strong> CNOT Q0→Q1 begins spreading Q0\'s superposition into a 3-qubit repetition state.',
      '<strong>Encode (2/5):</strong> CNOT Q0→Q2 finishes the computational-basis encoding (|000⟩ + i|111⟩)/√2.',
      '<strong>Switch to Hadamard basis (3/5):</strong> H on Q0 rotates Q0 into the {|+⟩, |-⟩} basis, where phase flips (Z) act just like bit flips.',
      '<strong>Switch to Hadamard basis (4/5):</strong> H on Q1 rotates Q1 into the {|+⟩, |-⟩} basis.',
      '<strong>Switch to Hadamard basis (5/5):</strong> H on Q2 completes the Phase-Flip encoding (|+++⟩ + i|---⟩)/√2. Notice all three Bloch spheres are <em>mixed (0%)</em>.',
      '<strong>Phase-flip error on Q0!</strong> An unwanted Pauli-Z noise gate flips |+⟩ ↔ |-⟩ on Q0, corrupting the encoded state to (|-++⟩ + i|+--⟩)/√2.',
      '<strong>Convert Z error → X error (1/3):</strong> H on Q0 uses the identity H·Z·H = X to turn Q0\'s phase flip into an ordinary bit flip!',
      '<strong>Convert Z error → X error (2/3):</strong> H on Q1 rotates Q1 back to the computational basis.',
      '<strong>Convert Z error → X error (3/3):</strong> H on Q2 finishes rotating back — the state is now (|100⟩ + i|011⟩)/√2, identical to a bit-flip error on Q0!',
      '<strong>Decode &amp; extract syndrome (1/2):</strong> CNOT Q0→Q1 records the mismatch between Q0 and Q1 onto Q1.',
      '<strong>Decode &amp; extract syndrome (2/2):</strong> CNOT Q0→Q2 records the mismatch onto Q2. Look at the Bloch spheres: Q1 and Q2 are both |1⟩ (syndrome <code>11</code> = "phase flip on Q0!"), while Q0 is disentangled but corrupted to <strong>|-i⟩</strong>.',
      '<strong>Autonomous Toffoli recovery:</strong> Because syndrome (Q1,Q2) = |11⟩, Toffoli Q1,Q2→Q0 fires and snaps Q0 back from |-i⟩ to <strong>|i⟩</strong> — reversing the Pauli-Z phase flip with 100% fidelity!',
    ],
    outcomeExplain:
      '<strong style="color:var(--success)">Phase-Flip QEC succeeded!</strong> Wrapping the channel in H gates on all three qubits encoded |i⟩ into (|+++⟩ + i|---⟩)/√2 and used <code>H·Z·H = X</code> to convert the Pauli-Z phase flip on Q0 (step 8) into a bit flip, diagnosed by syndrome (Q1,Q2) = |11⟩ (step 13, Q0 = |-i⟩) and restored to <strong>|i⟩</strong> by Toffoli Q1,Q2→Q0 (step 14).<br><br>Try swapping step 8 to <strong>Z on Q1 or Q2</strong> (or removing it) and re-running — Q0 still returns to |i⟩ every time!',
  },
];

interface Circuit1HistoryEntry {
  theta: number;
  phi: number;
  label: string;
  color: string;
  title: string;
  explain: string;
}

interface MultiHistoryEntry {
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

function describeStepColor(entry: MultiGateEntry): string {
  if (entry.type === 'cnot') return CNOT_HIST_COLOR;
  if (entry.type === 'toffoli') return TOFFOLI_HIST_COLOR;
  return GATES[entry.key].color;
}

function describeStepExplain(entry: MultiGateEntry, i: number, formula: string): string {
  const color = describeStepColor(entry);
  if (entry.type === 'cnot') {
    return (
      `<strong style="color:${color}">Step ${i + 1}: ${entryLabel(entry)}.</strong> Flips Q${entry.target}'s bit whenever Q${entry.control} is |1⟩ — the entangling move behind every Bell pair and GHZ state. ` +
      `<br><br>State is now <span style="font-family:'JetBrains Mono',monospace">${formula}</span>.`
    );
  }
  if (entry.type === 'toffoli') {
    return (
      `<strong style="color:${color}">Step ${i + 1}: ${entryLabel(entry)}.</strong> Flips Q${entry.target}'s bit only when BOTH Q${entry.control1} and Q${entry.control2} are |1⟩ — with the target starting at |0⟩, that computes Q${entry.target} = Q${entry.control1} AND Q${entry.control2}, the Carry half of a half adder (a Toffoli is the reversible-logic stand-in for a classical AND gate). ` +
      `<br><br>State is now <span style="font-family:'JetBrains Mono',monospace">${formula}</span>.`
    );
  }
  const gate = GATES[entry.key];
  return (
    `<strong style="color:${color}">Step ${i + 1}: ${entryLabel(entry)} — ${gate.desc}.</strong> ${gate.explain} ` +
    `<br><br>State is now <span style="font-family:'JetBrains Mono',monospace">${formula}</span>.`
  );
}

function describeOutcome2(state: TwoQubitState): string {
  const p00 = state.prob(0),
    p11 = state.prob(3);
  const entangled = p00 > 0.001 && p11 > 0.001 && state.prob(1) < 0.001 && state.prob(2) < 0.001;
  return entangled
    ? `That's an entangled pair: only |00⟩ (${Math.round(p00 * 100)}%) and |11⟩ (${Math.round(p11 * 100)}%) show up — measuring one qubit instantly tells you the other, exactly like the Entangle tab, except this time H + CNOT built it from scratch.`
    : `Sequence complete. Final state: ${state.getFormula()}.`;
}

function sameGateEntry(a: MultiGateEntry, b: MultiGateEntry): boolean {
  if (a.type !== b.type) return false;
  if (a.type === 'single' && b.type === 'single') return a.qubit === b.qubit && a.key === b.key;
  if (a.type === 'cnot' && b.type === 'cnot') return a.control === b.control && a.target === b.target;
  if (a.type === 'toffoli' && b.type === 'toffoli') {
    return a.control1 === b.control1 && a.control2 === b.control2 && a.target === b.target;
  }
  return false;
}

function findMatchingPreset3(gates: MultiGateEntry[]): MultiCircuitPreset | undefined {
  return CIRCUIT3_PRESETS.find(
    (p) => p.gates.length === gates.length && p.gates.every((g, idx) => sameGateEntry(g, gates[idx]))
  );
}

function describeStepExplain3(gates: MultiGateEntry[], i: number, formula: string): string {
  const entry = gates[i];
  const preset = findMatchingPreset3(gates);
  const custom = preset?.stepExplains?.[i];
  if (custom) {
    const color = describeStepColor(entry);
    return (
      `<strong style="color:${color}">Step ${i + 1}: ${entryLabel(entry)}.</strong> ${custom} ` +
      `<br><br>State is now <span style="font-family:'JetBrains Mono',monospace">${formula}</span>.`
    );
  }
  return describeStepExplain(entry, i, formula);
}

function describeOutcome3(state: ThreeQubitState, gates: MultiGateEntry[]): string {
  const preset = findMatchingPreset3(gates);
  if (preset?.outcomeExplain) return preset.outcomeExplain;

  // Recognize modified Bit-Flip QEC variants (no error, or X error moved to Q0/Q1/Q2)
  const isBitFlipQecVariant =
    (gates.length === 7 || gates.length === 8) &&
    sameGateEntry(gates[0], { type: 'single', qubit: 0, key: 'H' }) &&
    sameGateEntry(gates[1], { type: 'single', qubit: 0, key: 'S' }) &&
    sameGateEntry(gates[2], { type: 'cnot', control: 0, target: 1 }) &&
    sameGateEntry(gates[3], { type: 'cnot', control: 0, target: 2 }) &&
    sameGateEntry(gates[gates.length - 3], { type: 'cnot', control: 0, target: 1 }) &&
    sameGateEntry(gates[gates.length - 2], { type: 'cnot', control: 0, target: 2 }) &&
    sameGateEntry(gates[gates.length - 1], { type: 'toffoli', control1: 1, control2: 2, target: 0 }) &&
    (gates.length === 7 || (gates[4].type === 'single' && gates[4].key === 'X'));

  if (isBitFlipQecVariant) {
    const b0 = state.getSingleQubitBloch(0);
    if (b0.y > 0.99) {
      const errQubit = gates.length === 8 && gates[4].type === 'single' ? gates[4].qubit : null;
      const synMap: Record<number, string> = { 0: '11 (Q0 flipped → Toffoli fired)', 1: '10 (Q1 flipped)', 2: '01 (Q2 flipped)' };
      const synText = errQubit === null ? '00 (no error)' : synMap[errQubit];
      return `<strong style="color:var(--success)">Bit-Flip QEC succeeded!</strong> Syndrome (Q1,Q2) = <code>${synText}</code>, and Q0 returned cleanly to its original <strong>|i⟩</strong> state with 100% fidelity.`;
    }
  }

  // Recognize modified Phase-Flip QEC variants (no error, or Z error moved to Q0/Q1/Q2)
  const isPhaseFlipQecVariant =
    (gates.length === 13 || gates.length === 14) &&
    sameGateEntry(gates[0], { type: 'single', qubit: 0, key: 'H' }) &&
    sameGateEntry(gates[1], { type: 'single', qubit: 0, key: 'S' }) &&
    sameGateEntry(gates[2], { type: 'cnot', control: 0, target: 1 }) &&
    sameGateEntry(gates[3], { type: 'cnot', control: 0, target: 2 }) &&
    sameGateEntry(gates[4], { type: 'single', qubit: 0, key: 'H' }) &&
    sameGateEntry(gates[5], { type: 'single', qubit: 1, key: 'H' }) &&
    sameGateEntry(gates[6], { type: 'single', qubit: 2, key: 'H' }) &&
    sameGateEntry(gates[gates.length - 6], { type: 'single', qubit: 0, key: 'H' }) &&
    sameGateEntry(gates[gates.length - 5], { type: 'single', qubit: 1, key: 'H' }) &&
    sameGateEntry(gates[gates.length - 4], { type: 'single', qubit: 2, key: 'H' }) &&
    sameGateEntry(gates[gates.length - 3], { type: 'cnot', control: 0, target: 1 }) &&
    sameGateEntry(gates[gates.length - 2], { type: 'cnot', control: 0, target: 2 }) &&
    sameGateEntry(gates[gates.length - 1], { type: 'toffoli', control1: 1, control2: 2, target: 0 }) &&
    (gates.length === 13 || (gates[7].type === 'single' && gates[7].key === 'Z'));

  if (isPhaseFlipQecVariant) {
    const b0 = state.getSingleQubitBloch(0);
    if (b0.y > 0.99) {
      const errQubit = gates.length === 14 && gates[7].type === 'single' ? gates[7].qubit : null;
      const synMap: Record<number, string> = {
        0: '11 (Z error on Q0 → Toffoli fired)',
        1: '10 (Z error on Q1)',
        2: '01 (Z error on Q2)',
      };
      const synText = errQubit === null ? '00 (no error)' : synMap[errQubit];
      return `<strong style="color:var(--success)">Phase-Flip QEC succeeded!</strong> Syndrome (Q1,Q2) = <code>${synText}</code>, and Q0 returned cleanly to its original <strong>|i⟩</strong> state with 100% fidelity.`;
    }
  }

  const p000 = state.prob(0),
    p111 = state.prob(7);
  const others = [1, 2, 3, 4, 5, 6].every((i) => state.prob(i) < 0.001);
  const ghz = p000 > 0.001 && p111 > 0.001 && others;
  return ghz
    ? `That's a GHZ state: only |000⟩ (${Math.round(p000 * 100)}%) and |111⟩ (${Math.round(p111 * 100)}%) show up — measuring any one of the three qubits instantly tells you all three, a three-way version of the entangled pair from the Entangle tab.`
    : `Sequence complete. Final state: ${state.getFormula()}.`;
}

function TryMePresets<T extends { name: string }>({
  id,
  presets,
  onSelect,
}: {
  id: string;
  presets: T[];
  onSelect: (p: T) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="try-me-wrap" id={id} style={{ marginTop: '10px' }}>
      <button
        className={`try-me-toggle${open ? ' active' : ''}`}
        type="button"
        onClick={() => setOpen((o) => !o)}
      >
        {t('common.tryMePresets', '🎲 Try me — preset circuits')}
      </button>
      <div className="try-me-presets" style={{ display: open ? 'flex' : 'none' }}>
        {presets.map((p, i) => (
          <button key={i} className="try-preset-btn" data-i={i} onClick={() => onSelect(p)}>
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function CircuitStepper({
  total,
  step,
  disabled,
  onStep,
}: {
  total: number;
  step: number;
  disabled: boolean;
  onStep: (next: number) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="circuit-stepper" role="group" aria-label={t('circuits.stepDebugger', 'Step debugger')}>
      <span className="circuit-stepper-label">{t('circuits.stepDebugger', 'Step debugger')}</span>
      <button
        type="button"
        className="circuit-stepper-btn"
        disabled={disabled || total === 0 || step <= 0}
        onClick={() => onStep(0)}
        title="Initial state |0…0⟩"
      >
        ⏮
      </button>
      <button
        type="button"
        className="circuit-stepper-btn"
        disabled={disabled || total === 0 || step <= 0}
        onClick={() => onStep(Math.max(0, step - 1))}
        title="Previous gate"
      >
        ◀
      </button>
      <span className="circuit-stepper-readout">
        {total === 0 ? '0 / 0' : `${step} / ${total}`}
      </span>
      <button
        type="button"
        className="circuit-stepper-btn"
        disabled={disabled || total === 0 || step >= total}
        onClick={() => onStep(Math.min(total, step + 1))}
        title="Next gate"
      >
        ▶
      </button>
      <button
        type="button"
        className="circuit-stepper-btn"
        disabled={disabled || total === 0 || step >= total}
        onClick={() => onStep(total)}
        title="Final state"
      >
        ⏭
      </button>
    </div>
  );
}

function MultiDiagram({
  n,
  id,
  className,
  gates,
  runningStep,
  activeQubit,
  onSelectQubit,
  onRemove,
  onMove,
  onDropGate,
}: {
  n: 2 | 3;
  id: string;
  className: string;
  gates: MultiGateEntry[];
  runningStep: number | null;
  activeQubit?: number;
  onSelectQubit?: (qubit: number) => void;
  onRemove: (idx: number) => void;
  onMove?: (fromIdx: number, toIdx: number) => void;
  onDropGate?: (qubit: number, key: GateKey, colIdx: number) => void;
}) {
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const rows = Array.from({ length: n }, (_, i) => i + 1);
  const cols = Array.from({ length: CIRCUIT_MULTIQUBIT_MAX_STEPS }, (_, i) => i);

  const handleCellDrop = (e: React.DragEvent, colIdx: number, qubit: number) => {
    e.preventDefault();
    setDragOverKey(null);
    const moveRaw = e.dataTransfer.getData('text/qe-col');
    if (moveRaw !== '' && onMove) {
      const fromIdx = parseInt(moveRaw, 10);
      if (!Number.isNaN(fromIdx) && fromIdx !== colIdx) {
        onMove(fromIdx, Math.min(colIdx, gates.length - 1));
      }
      return;
    }
    const gateKey = e.dataTransfer.getData('text/qe-gate') as GateKey;
    if (gateKey && gateKey in GATES && onDropGate) {
      onDropGate(qubit, gateKey, colIdx);
    }
  };

  return (
    <div className={className} id={id}>
      {rows.map((row) => {
        const qIdx = row - 1;
        const isTarget = activeQubit === qIdx;
        return (
          <div key={`wire-${row}`} style={{ display: 'contents' }}>
            {onSelectQubit ? (
              <button
                type="button"
                className={`circuit2-ket circuit2-ket-btn${isTarget ? ' is-active' : ''}`}
                style={{ gridColumn: 1, gridRow: row }}
                aria-pressed={isTarget}
                title={`Qubit ${qIdx}: click to make this line active for new gates`}
                onClick={() => onSelectQubit(qIdx)}
              >
                |0⟩
              </button>
            ) : (
              <div className="circuit2-ket" style={{ gridColumn: 1, gridRow: row }}>
                |0⟩
              </div>
            )}
            <div
              className={`circuit2-wire${isTarget ? ' is-active' : ''}`}
              style={{ gridColumn: '2/-1', gridRow: row }}
            />
          </div>
        );
      })}
      {cols.map((c) => {
        const col = c + 2;
        const entry = gates[c];
        const isRunning = runningStep === c;
        const runCls = isRunning ? ' running' : '';

        if (!entry) {
          const isHint = c === 0 && gates.length === 0;
          return (
            <div key={`col-${c}`} style={{ display: 'contents' }}>
              {rows.map((row) => {
                const qIdx = row - 1;
                const cellKey = `${c}-${row}`;
                return (
                  <div
                    key={`empty-${c}-${row}`}
                    className={`circuit2-cell empty${isHint && row === 1 ? ' circuit2-cell-hint' : ''}${dragOverKey === cellKey ? ' drag-over' : ''}`}
                    style={{ gridColumn: col, gridRow: row, cursor: onSelectQubit ? 'pointer' : undefined }}
                    title={onSelectQubit ? `Click to select Qubit ${qIdx} line` : undefined}
                    onClick={() => onSelectQubit?.(qIdx)}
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

        const dragColProps = {
          draggable: true,
          onDragStart: (e: React.DragEvent) => {
            e.dataTransfer.setData('text/qe-col', String(c));
            e.dataTransfer.effectAllowed = 'move';
          },
          onDragOver: (e: React.DragEvent) => {
            e.preventDefault();
            setDragOverKey(`col-${c}`);
          },
          onDragLeave: () => setDragOverKey((k) => (k === `col-${c}` ? null : k)),
          onDrop: (e: React.DragEvent) => handleCellDrop(e, c, 0),
        };

        if (entry.type === 'single') {
          const g = GATES[entry.key];
          const row = entry.qubit + 1;
          return (
            <div key={`col-${c}`} style={{ display: 'contents' }}>
              <button
                className={`circuit2-cell circuit2-gate${runCls}${dragOverKey === `col-${c}` ? ' drag-over' : ''}`}
                data-i={c}
                style={{ gridColumn: col, gridRow: row, color: g.color, borderColor: g.color }}
                title={`${entryLabel(entry)} — click to remove, drag to reorder`}
                onClick={() => onRemove(c)}
                {...dragColProps}
              >
                {g.name}
              </button>
              {n > 2 &&
                rows
                  .filter((r2) => r2 !== row)
                  .map((r2) => (
                    <div
                      key={`fill-${c}-${r2}`}
                      className="circuit2-cell empty"
                      style={{ gridColumn: col, gridRow: r2 }}
                    />
                  ))}
            </div>
          );
        }

        if (entry.type === 'toffoli') {
          const c1Row = entry.control1 + 1;
          const c2Row = entry.control2 + 1;
          const tRow = entry.target + 1;
          const lineStart = Math.min(c1Row, c2Row, tRow);
          const lineEnd = Math.max(c1Row, c2Row, tRow) + 1;
          return (
            <div key={`col-${c}`} style={{ display: 'contents' }}>
              <div
                className="circuit2-cnot-line"
                style={{ gridColumn: col, gridRow: `${lineStart}/${lineEnd}` }}
              />
              <button
                className={`circuit2-cell circuit2-cnot-dot${runCls}`}
                data-i={c}
                style={{ gridColumn: col, gridRow: c1Row }}
                title={`${entryLabel(entry)} — click to remove, drag to reorder`}
                onClick={() => onRemove(c)}
                {...dragColProps}
              />
              <button
                className={`circuit2-cell circuit2-cnot-dot${runCls}`}
                data-i={c}
                style={{ gridColumn: col, gridRow: c2Row }}
                title={`${entryLabel(entry)} — click to remove, drag to reorder`}
                onClick={() => onRemove(c)}
                {...dragColProps}
              />
              <button
                className={`circuit2-cell circuit2-cnot-target${runCls}`}
                data-i={c}
                style={{ gridColumn: col, gridRow: tRow }}
                title={`${entryLabel(entry)} — click to remove, drag to reorder`}
                onClick={() => onRemove(c)}
                {...dragColProps}
              >
                ⊕
              </button>
            </div>
          );
        }

        const controlRow = entry.control + 1;
        const targetRow = entry.target + 1;
        const lineStart = Math.min(controlRow, targetRow);
        const lineEnd = Math.max(controlRow, targetRow) + 1;
        return (
          <div key={`col-${c}`} style={{ display: 'contents' }}>
            <div
              className="circuit2-cnot-line"
              style={{ gridColumn: col, gridRow: `${lineStart}/${lineEnd}` }}
            />
            <button
              className={`circuit2-cell circuit2-cnot-dot${runCls}`}
              data-i={c}
              style={{ gridColumn: col, gridRow: controlRow }}
              title={`${entryLabel(entry)} — click to remove, drag to reorder`}
              onClick={() => onRemove(c)}
              {...dragColProps}
            />
            <button
              className={`circuit2-cell circuit2-cnot-target${runCls}`}
              data-i={c}
              style={{ gridColumn: col, gridRow: targetRow }}
              title={`${entryLabel(entry)} — click to remove, drag to reorder`}
              onClick={() => onRemove(c)}
              {...dragColProps}
            >
              ⊕
            </button>
            {rows
              .filter((r2) => r2 !== controlRow && r2 !== targetRow)
              .map((r2) => (
                <div
                  key={`fill-${c}-${r2}`}
                  className="circuit2-cell empty"
                  style={{ gridColumn: col, gridRow: r2 }}
                />
              ))}
          </div>
        );
      })}
    </div>
  );
}

export default function CircuitTab() {
  const { t } = useI18n();
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'circuit';

  const domain = nav.sub.circuit?.circuitDomain || 'quantum';
  const circuitMode = nav.sub.circuit?.circuitMode || '1q';

  // Classical half adder state
  const [halfAdderA, setHalfAdderA] = useState<0 | 1>(0);
  const [halfAdderB, setHalfAdderB] = useState<0 | 1>(0);
  const [haGates, setHaGates] = useState<Array<{ key: ClassicalGateKey }>>([]);
  const [armedGateKey, setArmedGateKey] = useState<ClassicalGateKey | null>(null);
  const [haCustomExplainer, setHaCustomExplainer] = useState<string | null>(null);
  const [dropDragOver, setDropDragOver] = useState(false);
  const [dropRejected, setDropRejected] = useState(false);

  // 1Q state
  const [circuitGates, setCircuitGates] = useState<GateKey[]>([]);
  const [qubit1, setQubit1] = useState<Qubit>(() => new Qubit());
  const [c1Status, setC1Status] = useState('');
  const [c1Explainer, setC1Explainer] = useState(
    'Lay down a path by clicking gates above — each one claims the next checkpoint on the wire. Press Run and the qubit walks it from |0⟩ to the end, one stop at a time.'
  );
  const [c1History, setC1History] = useState<Circuit1HistoryEntry[]>([]);
  const [c1Cursor, setC1Cursor] = useState(-1);
  const [c1Running, setC1Running] = useState(false);
  const [c1RunningSlot, setC1RunningSlot] = useState<number | null>(null);
  const [shareText, setShareText] = useState<string | null>(null);

  // 2Q state
  const [c2Gates, setC2Gates] = useState<MultiGateEntry[]>([]);
  const [c2Target, setC2Target] = useState(0);
  const [c2State, setC2State] = useState<TwoQubitState>(() => new TwoQubitState());
  const [c2Status, setC2Status] = useState('');
  const [c2Explainer, setC2Explainer] = useState(
    "Two qubits, no entanglement yet. Try adding H to Qubit 0, then CNOT Q0→Q1, then press Run — that's the exact recipe behind the Bell state you saw in the Entangle tab, except this time you built it gate by gate."
  );
  const [c2History, setC2History] = useState<MultiHistoryEntry[]>([]);
  const [c2Cursor, setC2Cursor] = useState(-1);
  const [c2Running, setC2Running] = useState(false);
  const [c2RunningStep, setC2RunningStep] = useState<number | null>(null);

  // 3Q state
  const [c3Gates, setC3Gates] = useState<MultiGateEntry[]>([]);
  const [c3Target, setC3Target] = useState(0);
  const [c3State, setC3State] = useState<ThreeQubitState>(() => new ThreeQubitState());
  const [c3Status, setC3Status] = useState('');
  const [c3Explainer, setC3Explainer] = useState(
    "Three qubits, all starting at |000⟩. Try H on Qubit 0, then CNOT Q0→Q1, then CNOT Q0→Q2 — that recipe spreads one qubit's coin flip across all three, a three-way GHZ state."
  );
  const [c3History, setC3History] = useState<MultiHistoryEntry[]>([]);
  const [c3Cursor, setC3Cursor] = useState(-1);
  const [c3Running, setC3Running] = useState(false);
  const [c3RunningStep, setC3RunningStep] = useState<number | null>(null);
  const [cnot3Control, setCnot3Control] = useState(0);
  const [cnot3Target, setCnot3Target] = useState(1);
  const [tof3Control1, setTof3Control1] = useState(0);
  const [tof3Control2, setTof3Control2] = useState(1);
  const [tof3Target, setTof3Target] = useState(2);

  const [c1DragSlot, setC1DragSlot] = useState<number | null>(null);
  const [c1Step, setC1Step] = useState(0);
  const [c2Step, setC2Step] = useState(0);
  const [c3Step, setC3Step] = useState(0);
  const [shareText2, setShareText2] = useState<string | null>(null);
  const [shareText3, setShareText3] = useState<string | null>(null);

  // Dynamic 4Q–12Q state
  const [cDynGates, setCDynGates] = useState<MultiGateEntry[]>([]);
  const [cDynRunVersion, setCDynRunVersion] = useState(0);
  const [outputModalMode, setOutputModalMode] = useState<'1q' | '2q' | '3q' | null>(null);
  const [activeChallenge, setActiveChallenge] = useState<CircuitProblem | null>(null);
  const [challengeCopied, setChallengeCopied] = useState(false);

  const activeQubitCount = circuitModeToQubitCount(circuitMode as CircuitMode);

  useEffect(() => {
    if (!nav.sharedChallengeParam) return;
    const decoded = decodeSingleChallengeParam(nav.sharedChallengeParam);
    if (!decoded) return;
    setActiveChallenge(decoded);
    setTabSub('circuit', {
      circuitDomain: 'quantum',
      circuitMode: qubitCountToCircuitMode(decoded.numQubits),
    });
  }, [nav.sharedChallengeParam]);

  const dropRef = useRef<HTMLDivElement | null>(null);

  function toMultiGateEntry(g: ExportableGate): MultiGateEntry {
    if (g.type === 'toffoli') {
      return {
        type: 'toffoli',
        control1: g.control1 ?? g.c1 ?? 0,
        control2: g.control2 ?? g.c2 ?? 1,
        target: g.target,
      };
    }
    return g;
  }

  function filterGatesForQubits(gates: MultiGateEntry[], maxQ: number): MultiGateEntry[] {
    return gates.filter((g) => {
      if (g.type === 'single') return g.qubit < maxQ;
      if (g.type === 'cnot') return maxQ >= 2 && g.control < maxQ && g.target < maxQ && g.control !== g.target;
      return maxQ >= 3 && g.control1 < maxQ && g.control2 < maxQ && g.target < maxQ;
    });
  }

  function getActiveGatesAsMulti(): MultiGateEntry[] {
    if (circuitMode === '1q') {
      return circuitGates.map((key) => ({ type: 'single' as const, qubit: 0, key }));
    }
    if (circuitMode === '2q') return c2Gates;
    if (circuitMode === '3q') return c3Gates;
    return cDynGates;
  }

  /** Dynamically grows or shrinks the active qubit register while preserving compatible gates. */
  function resizeQubitRegister(nextN: number) {
    const clamped = Math.max(MIN_CIRCUIT_QUBITS, Math.min(MAX_CIRCUIT_QUBITS, nextN));
    if (clamped === activeQubitCount) return;
    const carried = filterGatesForQubits(getActiveGatesAsMulti(), clamped);
    const nextMode = qubitCountToCircuitMode(clamped);
    setTabSub('circuit', { circuitDomain: 'quantum', circuitMode: nextMode });

    if (clamped === 1) {
      const keys = carried
        .filter((g): g is { type: 'single'; qubit: number; key: GateKey } => g.type === 'single')
        .map((g) => g.key)
        .slice(0, SLOT_COUNT);
      setCircuitGates(keys);
      const q = new Qubit();
      keys.forEach((k) => q.applyGate(GATES[k].matrix));
      setQubit1(q);
      setC1Step(keys.length);
    } else if (clamped === 2) {
      const next = carried.slice(0, CIRCUIT_MULTIQUBIT_MAX_STEPS);
      setC2Gates(next);
      const st = new TwoQubitState();
      next.forEach((entry) => {
        if (entry.type === 'single') st.applySingleQubitGate(entry.qubit, GATES[entry.key].matrix);
        else if (entry.type === 'cnot') st.applyCNOT(entry.control, entry.target);
      });
      setC2State(st);
      setC2Step(next.length);
    } else if (clamped === 3) {
      const next = carried.slice(0, CIRCUIT_MULTIQUBIT_MAX_STEPS);
      setC3Gates(next);
      const st = new ThreeQubitState();
      next.forEach((entry) => {
        if (entry.type === 'single') st.applySingleQubitGate(entry.qubit, GATES[entry.key].matrix);
        else if (entry.type === 'cnot') st.applyCNOT(entry.control, entry.target);
        else st.applyToffoli(entry.control1, entry.control2, entry.target);
      });
      setC3State(st);
      setC3Step(next.length);
    } else {
      setCDynGates(carried.slice(0, DYNAMIC_MAX_STEPS));
      setCDynRunVersion((v) => v + 1);
    }
  }

  useEffect(() => {
    const raw = nav.sharedCircuitParam ?? (nav.sharedCircuitGates?.length ? nav.sharedCircuitGates.join(',') : null);
    if (!raw) return;
    const decoded = decodeCircuitParam(raw);
    if (!decoded) return;
    setTabSub('circuit', { circuitDomain: 'quantum', circuitMode: decoded.mode });
    if (decoded.mode === '1q') {
      const keys = decoded.gates
        .filter((g): g is { type: 'single'; qubit: number; key: GateKey } => g.type === 'single')
        .map((g) => g.key)
        .slice(0, SLOT_COUNT);
      if (keys.length > 0) setCircuitGates(keys);
    } else if (decoded.mode === '2q') {
      const entries = decoded.gates.filter((g): g is MultiGateEntry => g.type !== 'toffoli') as MultiGateEntry[];
      if (entries.length > 0) setC2Gates(entries);
    } else if (decoded.mode === '3q') {
      const entries = decoded.gates.map(toMultiGateEntry);
      if (entries.length > 0) setC3Gates(entries);
    } else {
      const entries = decoded.gates.map(toMultiGateEntry).slice(0, DYNAMIC_MAX_STEPS);
      if (entries.length > 0) {
        setCDynGates(entries);
        setCDynRunVersion((v) => v + 1);
      }
    }
  }, [nav.sharedCircuitParam, nav.sharedCircuitGates]);

  // Classical half adder helpers
  function flashRejected() {
    setDropRejected(false);
    requestAnimationFrame(() => {
      setDropRejected(true);
      setTimeout(() => setDropRejected(false), 500);
    });
  }

  function addHalfAdderGate(rawKey: string) {
    if (!rawKey || !(rawKey in CLASSICAL_GATES)) return;
    const key = rawKey as ClassicalGateKey;
    if (CLASSICAL_GATES[key].inputs !== 2) {
      setHaCustomExplainer(
        `${CLASSICAL_GATES[key].name} only takes one input — this circuit's rows each need a gate that reads both A and B (AND, OR, XOR, NAND, NOR, or XNOR).`
      );
      flashRejected();
      return;
    }
    setHaCustomExplainer(null);
    setHaGates((prev) => [...prev, { key }]);
  }

  function removeHalfAdderGate(index: number) {
    setHaCustomExplainer(null);
    setHaGates((prev) => prev.filter((_, i) => i !== index));
  }

  const hasXor = haGates.some((g) => g.key === 'XOR');
  const hasAnd = haGates.some((g) => g.key === 'AND');

  const haDefaultExplainer = useMemo(() => {
    if (haGates.length === 0) {
      return 'Drag a gate — or click one, then click the circuit board — to add it as a new row, wired to A and B automatically. A half adder needs one row computing Sum = A⊕B (XOR) and another computing Carry = A·B (AND), from the exact same two inputs.';
    }
    const sum = hasXor ? CLASSICAL_GATES.XOR.fn(halfAdderA, halfAdderB) : null;
    const carry = hasAnd ? CLASSICAL_GATES.AND.fn(halfAdderA, halfAdderB) : null;
    if (hasXor && hasAnd) {
      const extra =
        haGates.length > 2
          ? ` (plus ${haGates.length - 2} extra gate${haGates.length - 2 === 1 ? '' : 's'} — harmless, but not needed)`
          : '';
      return `<strong style="color:var(--success)">That's a correct half adder.</strong> A=${halfAdderA}, B=${halfAdderB} → Sum = ${sum}, Carry = ${carry}${extra}. XOR catches the bit-by-bit total, AND catches the overflow — together they're the two gates every full adder is built from.`;
    }
    if (!hasXor && !hasAnd) {
      return `A=${halfAdderA}, B=${halfAdderB} — ${haGates.length} gate${haGates.length === 1 ? '' : 's'} placed, but none of them are XOR or AND yet. Compare against the target truth table on the right: a true half adder needs an XOR row (for Sum) and an AND row (for Carry).`;
    }
    return `A=${halfAdderA}, B=${halfAdderB} — you've got ${hasXor ? 'the XOR (Sum)' : 'the AND (Carry)'} row, but still need ${hasXor ? 'an AND row for Carry' : 'an XOR row for Sum'} to complete the half adder.`;
  }, [haGates, halfAdderA, halfAdderB, hasXor, hasAnd]);

  const haExplainer = haCustomExplainer ?? haDefaultExplainer;
  const haStatus =
    haGates.length === 0
      ? ''
      : hasXor && hasAnd
        ? '✓ half adder present'
        : `${haGates.length} gate${haGates.length === 1 ? '' : 's'}`;

  // 1Q helpers
  function addGateToCircuit1(key: GateKey) {
    if (circuitGates.length >= SLOT_COUNT) {
      setC1Status('Circuit full — clear to reset');
      return;
    }
    const next = [...circuitGates, key];
    setCircuitGates(next);
    setC1Status('');
    setC1Explainer(
      next.length === 1
        ? `${GATES[key].name} takes the first checkpoint on the wire. The qubit hasn't moved yet, though — it's still sitting at |0⟩ until you hit Run and send it walking down the line.`
        : `Checkpoint ${next.length} is now ${GATES[key].name}. The route so far: ${next.map((k) => GATES[k].name).join(' → ')}. Hit Run and the qubit will walk it start to finish.`
    );
  }

  function removeCircuit1Gate(i: number) {
    if (i < circuitGates.length) {
      const next = circuitGates.filter((_, idx) => idx !== i);
      setCircuitGates(next);
      setC1Explainer(
        next.length
          ? `Checkpoint removed. Remaining route: ${next.map((k) => GATES[k].name).join(' → ')}.`
          : 'Route cleared — the wire is empty. Click gates above to lay down a new path.'
      );
    }
  }

  async function runCircuit1(gatesToRun: GateKey[] = circuitGates) {
    if (c1Running) return;
    if (gatesToRun.length === 0) {
      setC1Status('Add gates first');
      setC1Explainer(
        "The wire is empty — there's no path to walk yet. Click gates in the palette above to lay one down, then press Run."
      );
      return;
    }
    setC1Running(true);
    const q = new Qubit();
    setQubit1(q.clone());
    setC1Status('Running…');
    setC1Explainer('The qubit steps onto the wire at |0⟩ and starts walking the line, left to right…');
    setC1History([]);
    setC1Cursor(-1);

    const runHist: Circuit1HistoryEntry[] = [];
    for (let i = 0; i < gatesToRun.length; i++) {
      const key = gatesToRun[i];
      const gate = GATES[key];
      setC1RunningSlot(i);
      setC1Explainer(
        `Checkpoint ${i + 1} of ${gatesToRun.length}: ${gate.name} — ${gate.desc.toLowerCase()}. ${gate.explain.split('.')[0]}.`
      );
      await delay(320);
      q.applyGate(gate.matrix);
      setQubit1(q.clone());
      const b = q.getBloch();
      const p0 = Math.round(q.prob0() * 100);
      const p1 = Math.round(q.prob1() * 100);
      const explain = `<strong style="color:${gate.color}">Step ${i + 1}: ${gate.name} — ${gate.desc}.</strong> ${gate.explain} <br><br>State is now <span style="font-family:'JetBrains Mono',monospace">${q.getFormula()}</span> — ${p0}% |0⟩, ${p1}% |1⟩.`;
      runHist.push({
        theta: b.theta,
        phi: b.phi,
        label: String(i + 1),
        color: gate.color,
        title: `Step ${i + 1}: ${gate.name} — ${q.getFormula()}`,
        explain,
      });
      setC1History([...runHist]);
      setC1Cursor(runHist.length - 1);
      await delay(130);
      setC1RunningSlot(null);
    }
    setC1Running(false);
    setC1Status(`Done · ${q.getLabel()}`);
    const p0 = Math.round(q.prob0() * 100);
    const p1 = Math.round(q.prob1() * 100);
    setC1Explainer(
      `Journey complete. After passing through ${gatesToRun.map((k) => GATES[k].name).join(' → ')}, the qubit arrives at ${q.getFormula()} — a ${p0}% / ${p1}% shot at |0⟩ vs |1⟩ if you measured it right now.`
    );
  }

  function restoreCircuit1Step(i: number) {
    if (c1Running) return;
    const entry = c1History[i];
    if (!entry) return;
    setC1Cursor(i);
    const q = new Qubit();
    q.setState(entry.theta, entry.phi);
    setQubit1(q);
    setC1Status(`Step ${entry.label} of ${c1History.length}`);
    setC1Explainer(entry.explain);
  }

  function clearCircuit1() {
    if (c1Running) return;
    setCircuitGates([]);
    setQubit1(new Qubit());
    setC1Status('');
    setC1Explainer(
      'Route cleared. Lay down a path by clicking gates above — each one claims the next checkpoint on the wire. Press Run and the qubit walks it from |0⟩ to the end, one stop at a time.'
    );
    setC1History([]);
    setC1Cursor(-1);
  }

  async function copyShareCircuit1() {
    const gates: ExportableGate[] = circuitGates.map((key) => ({ type: 'single', qubit: 0, key }));
    const params = new URLSearchParams({ circuit: encodeCircuitParam('1q', gates) });
    const url = `${location.origin}${location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareText(t('circuits.copiedCode', 'Copied ✓'));
    } catch {
      setShareText('Copy failed');
    }
    setTimeout(() => setShareText(null), 1500);
  }

  async function copyShareMulti(mode: '2q' | '3q', gates: MultiGateEntry[]) {
    const params = new URLSearchParams({ circuit: encodeCircuitParam(mode, gates) });
    const url = `${location.origin}${location.pathname}?${params.toString()}`;
    const setMsg = mode === '2q' ? setShareText2 : setShareText3;
    try {
      await navigator.clipboard.writeText(url);
      setMsg(t('circuits.copiedCode', 'Copied ✓'));
    } catch {
      setMsg('Copy failed');
    }
    setTimeout(() => setMsg(null), 1500);
  }

  function stepCircuit1(targetStep: number) {
    if (c1Running) return;
    const clamped = Math.max(0, Math.min(circuitGates.length, targetStep));
    const q = new Qubit();
    for (let i = 0; i < clamped; i++) {
      q.applyGate(GATES[circuitGates[i]].matrix);
    }
    setQubit1(q.clone());
    setC1Step(clamped);
    setC1RunningSlot(clamped > 0 ? clamped - 1 : null);
    if (clamped === 0) {
      setC1Status('Initial |0⟩');
      setC1Explainer('Step 0: starting at the ground state |0⟩ before any gate is applied.');
    } else {
      const gate = GATES[circuitGates[clamped - 1]];
      const p0 = Math.round(q.prob0() * 100);
      const p1 = Math.round(q.prob1() * 100);
      setC1Status(`Step ${clamped}/${circuitGates.length}: ${gate.name}`);
      setC1Explainer(
        `<strong style="color:${gate.color}">Step ${clamped}: ${gate.name} — ${gate.desc}.</strong> ${gate.explain} <br><br>State: ${q.getFormula()} (${p0}% |0⟩, ${p1}% |1⟩).`
      );
    }
  }

  function moveGate1(fromIdx: number, toIdx: number) {
    setCircuitGates((prev) => {
      if (fromIdx < 0 || fromIdx >= prev.length || toIdx < 0 || toIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }

  function stepCircuit2(targetStep: number) {
    if (c2Running) return;
    const clamped = Math.max(0, Math.min(c2Gates.length, targetStep));
    const st = new TwoQubitState();
    for (let i = 0; i < clamped; i++) {
      const entry = c2Gates[i];
      if (entry.type === 'single') st.applySingleQubitGate(entry.qubit, GATES[entry.key].matrix);
      else if (entry.type === 'cnot') st.applyCNOT(entry.control, entry.target);
    }
    setC2State(st);
    setC2Step(clamped);
    setC2RunningStep(clamped > 0 ? clamped - 1 : null);
    if (clamped === 0) {
      setC2Status('Initial |00⟩');
      setC2Explainer('Step 0: both qubits start in the unentangled product state |00⟩.');
    } else {
      const entry = c2Gates[clamped - 1];
      setC2Status(`Step ${clamped}/${c2Gates.length}: ${entryLabel(entry)}`);
      setC2Explainer(describeStepExplain(entry, clamped - 1, st.getFormula()));
    }
  }

  function moveGateMulti(
    setter: React.Dispatch<React.SetStateAction<MultiGateEntry[]>>,
    fromIdx: number,
    toIdx: number,
  ) {
    setter((prev) => {
      if (fromIdx < 0 || fromIdx >= prev.length || toIdx < 0 || toIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }

  function stepCircuit3(targetStep: number) {
    if (c3Running) return;
    const clamped = Math.max(0, Math.min(c3Gates.length, targetStep));
    const st = new ThreeQubitState();
    for (let i = 0; i < clamped; i++) {
      const entry = c3Gates[i];
      if (entry.type === 'single') st.applySingleQubitGate(entry.qubit, GATES[entry.key].matrix);
      else if (entry.type === 'cnot') st.applyCNOT(entry.control, entry.target);
      else st.applyToffoli(entry.control1, entry.control2, entry.target);
    }
    setC3State(st);
    setC3Step(clamped);
    setC3RunningStep(clamped > 0 ? clamped - 1 : null);
    if (clamped === 0) {
      setC3Status('Initial |000⟩');
      setC3Explainer('Step 0: all three qubits start in |000⟩.');
    } else {
      const entry = c3Gates[clamped - 1];
      setC3Status(`Step ${clamped}/${c3Gates.length}: ${entryLabel(entry)}`);
      setC3Explainer(describeStepExplain3(c3Gates, clamped - 1, st.getFormula()));
    }
  }

  // 2Q helpers
  function addGate2(entry: MultiGateEntry) {
    if (c2Gates.length >= CIRCUIT_MULTIQUBIT_MAX_STEPS) {
      setC2Status('Sequence full — clear to reset');
      return;
    }
    setC2Gates((prev) => [...prev, entry]);
    setC2Status('');
  }

  async function runCircuit2(gatesToRun: MultiGateEntry[] = c2Gates) {
    if (c2Running) return;
    if (gatesToRun.length === 0) {
      setC2Status('Add gates first');
      return;
    }
    setC2Running(true);
    const st = new TwoQubitState();
    setC2State(st);
    setC2Status('Running…');
    setC2Explainer('Both qubits start at |00⟩ and step through the sequence in order…');
    setC2History([]);
    setC2Cursor(-1);

    const hist: MultiHistoryEntry[] = [];
    for (let i = 0; i < gatesToRun.length; i++) {
      const entry = gatesToRun[i];
      setC2RunningStep(i);
      setC2Explainer(`Step ${i + 1} of ${gatesToRun.length}: ${entryLabel(entry)}.`);
      await delay(320);
      if (entry.type === 'cnot') {
        st.applyCNOT(entry.control, entry.target);
      } else if (entry.type === 'single') {
        st.applySingleQubitGate(entry.qubit, GATES[entry.key].matrix);
      }
      const nextSt = new TwoQubitState();
      nextSt.amps = st.amps.map((a) => ({ ...a }));
      setC2State(nextSt);

      hist.push({
        amps: st.amps.map((a) => ({ ...a })),
        label: String(i + 1),
        color: describeStepColor(entry),
        title: `Step ${i + 1}: ${entryLabel(entry)} — ${st.getFormula()}`,
        explain: describeStepExplain(entry, i, st.getFormula()),
      });
      setC2History([...hist]);
      setC2Cursor(hist.length - 1);
      await delay(130);
      setC2RunningStep(null);
    }

    setC2Running(false);
    setC2Status('Done');
    setC2Explainer(describeOutcome2(st));
  }

  function restoreCircuit2Step(i: number) {
    if (c2Running) return;
    const entry = c2History[i];
    if (!entry) return;
    setC2Cursor(i);
    const st = new TwoQubitState();
    st.amps = entry.amps.map((a) => ({ ...a }));
    setC2State(st);
    setC2Status(`Step ${entry.label} of ${c2History.length}`);
    setC2Explainer(entry.explain);
  }

  function clearCircuit2() {
    if (c2Running) return;
    setC2Gates([]);
    setC2State(new TwoQubitState());
    setC2Status('');
    setC2Explainer(
      "Two qubits, no entanglement yet. Try adding H to Qubit 0, then CNOT Q0→Q1, then press Run — that's the exact recipe behind the Bell state you saw in the Entangle tab, except this time you built it gate by gate."
    );
    setC2History([]);
    setC2Cursor(-1);
  }

  // 3Q helpers
  function addGate3(entry: MultiGateEntry) {
    if (c3Gates.length >= CIRCUIT_MULTIQUBIT_MAX_STEPS) {
      setC3Status('Sequence full — clear to reset');
      return;
    }
    setC3Gates((prev) => [...prev, entry]);
    setC3Status('');
  }

  async function runCircuit3(gatesToRun: MultiGateEntry[] = c3Gates) {
    if (c3Running) return;
    if (gatesToRun.length === 0) {
      setC3Status('Add gates first');
      return;
    }
    setC3Running(true);
    const st = new ThreeQubitState();
    setC3State(st);
    setC3Status('Running…');
    setC3Explainer('All three qubits start at |000⟩ and step through the sequence in order…');
    setC3History([]);
    setC3Cursor(-1);

    const hist: MultiHistoryEntry[] = [];
    for (let i = 0; i < gatesToRun.length; i++) {
      const entry = gatesToRun[i];
      setC3RunningStep(i);
      setC3Explainer(`Step ${i + 1} of ${gatesToRun.length}: ${entryLabel(entry)}.`);
      await delay(320);
      if (entry.type === 'cnot') {
        st.applyCNOT(entry.control, entry.target);
      } else if (entry.type === 'toffoli') {
        st.applyToffoli(entry.control1, entry.control2, entry.target);
      } else {
        st.applySingleQubitGate(entry.qubit, GATES[entry.key].matrix);
      }
      const nextSt = new ThreeQubitState();
      nextSt.amps = st.amps.map((a) => ({ ...a }));
      setC3State(nextSt);

      hist.push({
        amps: st.amps.map((a) => ({ ...a })),
        label: String(i + 1),
        color: describeStepColor(entry),
        title: `Step ${i + 1}: ${entryLabel(entry)} — ${st.getFormula()}`,
        explain: describeStepExplain3(gatesToRun, i, st.getFormula()),
      });
      setC3History([...hist]);
      setC3Cursor(hist.length - 1);
      setC3Step(i + 1);
      await delay(130);
      setC3RunningStep(null);
    }

    setC3Running(false);
    setC3Status('Done');
    setC3Explainer(describeOutcome3(st, gatesToRun));
  }

  function restoreCircuit3Step(i: number) {
    if (c3Running) return;
    const entry = c3History[i];
    if (!entry) return;
    setC3Cursor(i);
    setC3Step(i + 1);
    const st = new ThreeQubitState();
    st.amps = entry.amps.map((a) => ({ ...a }));
    setC3State(st);
    setC3Status(`Step ${entry.label} of ${c3History.length}`);
    setC3Explainer(entry.explain);
  }

  function clearCircuit3() {
    if (c3Running) return;
    setC3Gates([]);
    setC3State(new ThreeQubitState());
    setC3Status('');
    setC3Explainer(
      "Three qubits, all starting at |000⟩. Try H on Qubit 0, then CNOT Q0→Q1, then CNOT Q0→Q2 — that recipe spreads one qubit's coin flip across all three, a three-way GHZ state."
    );
    setC3History([]);
    setC3Cursor(-1);
  }

  const b1 = qubit1.getBloch();
  const c1P0 = qubit1.prob0() * 100;
  const c1P1 = qubit1.prob1() * 100;

  const haTruthRows = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ].map(([a, b]) => ({ a, b, sum: a ^ b, carry: a & b }));

  const nHa = haGates.length;
  const haSvgHeight = nHa === 0 ? 100 : HA_TOP_PAD + nHa * HA_ROW_HEIGHT + HA_BOTTOM_PAD;
  const haLastTapA = HA_TOP_PAD + (nHa - 1) * HA_ROW_HEIGHT + 13;
  const haLastTapB = HA_TOP_PAD + (nHa - 1) * HA_ROW_HEIGHT + 27;

  return (
    <section
      id="tab-circuit"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">{t('circuits.title', 'Circuits')}</h1>
        <p className="compare-subtitle">
          {t(
            'circuits.subtitle',
            'Classical gates combine bits with strict rules; quantum circuits walk a qubit through a route of gates, picking up rotations — pick a builder below'
          )}
        </p>
      </div>
      <div className="circuit-layout">
        <div className="mode-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', maxWidth: '480px', margin: '0 auto 18px' }}>
          <button
            className={`preset-btn mode-btn${domain === 'classical' ? ' active' : ''}`}
            data-circuit-domain="classical"
            onClick={() => setTabSub('circuit', { circuitDomain: 'classical' })}
          >
            {t('circuits.classicalCircuit', 'Classical Circuit')}
          </button>
          <button
            className={`preset-btn mode-btn${domain === 'quantum' ? ' active' : ''}`}
            data-circuit-domain="quantum"
            onClick={() => setTabSub('circuit', { circuitDomain: 'quantum' })}
          >
            {t('circuits.quantumCircuit', 'Quantum Circuit')}
          </button>
          <button
            className={`preset-btn mode-btn${domain === 'compare' ? ' active' : ''}`}
            data-circuit-domain="compare"
            onClick={() => setTabSub('circuit', { circuitDomain: 'compare' })}
          >
            {t('circuits.compareHalfAdder', 'Compare')}
          </button>
        </div>

        {/* CLASSICAL CIRCUIT PANEL */}
        <div id="circuit-classical-panel" style={{ display: domain === 'classical' ? undefined : 'none' }}>
          <div className="circuit-top">
            <div className="circuit-left">
              <div className="section-label">
                {t('circuits.gatePaletteDrag', 'Gate Palette — drag onto the circuit (or click, then click the circuit)')}
              </div>
              <div className="circuit-palette" id="classical-gate-palette">
                {(Object.keys(CLASSICAL_GATES) as ClassicalGateKey[]).map((key) => {
                  const g = CLASSICAL_GATES[key];
                  return (
                    <button
                      key={key}
                      className={`circuit-gate-btn classical-gate-palette-btn${armedGateKey === key ? ' is-armed' : ''}`}
                      title={g.desc}
                      draggable
                      data-gate-key={key}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', key);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onClick={() => setArmedGateKey((prev) => (prev === key ? null : key))}
                      dangerouslySetInnerHTML={{
                        __html: `${classicalGateIconSVG(key)}<span class="circuit-gate-btn-label">${g.name}</span>`,
                      }}
                    />
                  );
                })}
              </div>
              <div className="switch-area mt-14">
                <span className={`bit-label${halfAdderA === 0 ? ' active' : ''}`} id="ha-lbl-a0">
                  0
                </span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    id="ha-input-a"
                    checked={halfAdderA === 1}
                    onChange={(e) => setHalfAdderA(e.target.checked ? 1 : 0)}
                  />
                  <span className="toggle-track">
                    <span className="toggle-thumb" />
                  </span>
                </label>
                <span className={`bit-label${halfAdderA === 1 ? ' active' : ''}`} id="ha-lbl-a1">
                  1
                </span>
                <span className="muted-text" style={{ marginLeft: '10px' }}>
                  {t('gates.inputA', 'Input A')}
                </span>
              </div>
              <div className="switch-area">
                <span className={`bit-label${halfAdderB === 0 ? ' active' : ''}`} id="ha-lbl-b0">
                  0
                </span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    id="ha-input-b"
                    checked={halfAdderB === 1}
                    onChange={(e) => setHalfAdderB(e.target.checked ? 1 : 0)}
                  />
                  <span className="toggle-track">
                    <span className="toggle-thumb" />
                  </span>
                </label>
                <span className={`bit-label${halfAdderB === 1 ? ' active' : ''}`} id="ha-lbl-b1">
                  1
                </span>
                <span className="muted-text" style={{ marginLeft: '10px' }}>
                  {t('gates.inputB', 'Input B')}
                </span>
              </div>
              <div className="circuit-actions">
                <button
                  className="btn-secondary"
                  id="btn-clear-halfadder"
                  onClick={() => {
                    setHaCustomExplainer(null);
                    setHaGates([]);
                  }}
                >
                  {t('common.clear', 'Clear')}
                </button>
                <span
                  className="muted-text"
                  id="halfadder-status"
                  style={{ color: hasXor && hasAnd ? 'var(--success)' : 'var(--text3)' }}
                >
                  {haStatus}
                </span>
              </div>
              <div className="card explainer-card mt-14">
                <div className="card-title">{t('circuits.whatsGoingOn', "What's going on")}</div>
                <Explainer id="halfadder-explainer" html={haExplainer} />
              </div>
            </div>
            <div className="circuit-right">
              <div className="section-label">
                {t('circuits.halfAdderCircuit', 'Circuit — drag gates here, A and B wire into every one')}
              </div>
              <div
                ref={dropRef}
                className={`halfadder-circuit-wrap${dropDragOver ? ' drag-over' : ''}${dropRejected ? ' drop-rejected' : ''}`}
                id="halfadder-circuit-drop"
                tabIndex={0}
                role="button"
                aria-label="Circuit board — drag a gate here, or click a gate then click here, to add it wired to A and B"
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'copy';
                  setDropDragOver(true);
                }}
                onDragLeave={() => setDropDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropDragOver(false);
                  addHalfAdderGate(e.dataTransfer.getData('text/plain'));
                }}
                onClick={() => {
                  if (armedGateKey) {
                    addHalfAdderGate(armedGateKey);
                    setArmedGateKey(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (armedGateKey) {
                      addHalfAdderGate(armedGateKey);
                      setArmedGateKey(null);
                    }
                  }
                }}
              >
                <svg
                  id="halfadder-circuit-svg"
                  viewBox={`0 0 ${HA_SVG_WIDTH} ${haSvgHeight}`}
                  role="img"
                  aria-label={
                    nHa === 0
                      ? 'Half adder circuit diagram, currently empty.'
                      : `Half adder circuit diagram with ${nHa} gate${nHa === 1 ? '' : 's'}.`
                  }
                >
                  {nHa === 0 ? (
                    <>
                      <rect
                        x="10"
                        y="10"
                        width={HA_SVG_WIDTH - 20}
                        height="80"
                        rx="10"
                        fill="none"
                        stroke="var(--border2)"
                        strokeWidth="2"
                        strokeDasharray="6,5"
                      />
                      <text
                        x={HA_SVG_WIDTH / 2}
                        y="46"
                        textAnchor="middle"
                        fill="var(--text3)"
                        fontSize="13"
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        +
                      </text>
                      <text
                        x={HA_SVG_WIDTH / 2}
                        y="66"
                        textAnchor="middle"
                        fill="var(--text3)"
                        fontSize="10"
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        drag a gate here
                      </text>
                    </>
                  ) : (
                    <>
                      <text
                        x={HA_BUS_A_X}
                        y={HA_TOP_PAD - 8}
                        textAnchor="middle"
                        fill="var(--zero)"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        A={halfAdderA}
                      </text>
                      <text
                        x={HA_BUS_B_X + 6}
                        y={HA_TOP_PAD - 8}
                        textAnchor="middle"
                        fill="var(--one)"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        B={halfAdderB}
                      </text>
                      <line
                        x1={HA_BUS_A_X}
                        y1={HA_TOP_PAD}
                        x2={HA_BUS_A_X}
                        y2={haLastTapA}
                        stroke="var(--zero)"
                        strokeWidth="2"
                      />
                      <line
                        x1={HA_BUS_B_X}
                        y1={HA_TOP_PAD}
                        x2={HA_BUS_B_X}
                        y2={haLastTapB}
                        stroke="var(--one)"
                        strokeWidth="2"
                      />
                      {haGates.map((g, i) => {
                        const rowY = HA_TOP_PAD + i * HA_ROW_HEIGHT;
                        const tapAY = rowY + 13;
                        const tapBY = rowY + 27;
                        const val = CLASSICAL_GATES[g.key].fn(halfAdderA, halfAdderB);
                        const label =
                          g.key === 'XOR'
                            ? t('circuits.sum', 'Sum')
                            : g.key === 'AND'
                              ? t('circuits.carry', 'Carry')
                              : CLASSICAL_GATES[g.key].name;
                        const outX = HA_GATE_X + 64 + 10;
                        return (
                          <g key={i}>
                            <line
                              x1={HA_BUS_A_X}
                              y1={tapAY}
                              x2={HA_GATE_X}
                              y2={tapAY}
                              stroke="var(--zero)"
                              strokeWidth="2"
                            />
                            <line
                              x1={HA_BUS_B_X}
                              y1={tapBY}
                              x2={HA_GATE_X}
                              y2={tapBY}
                              stroke="var(--one)"
                              strokeWidth="2"
                            />
                            <g
                              transform={`translate(${HA_GATE_X},${rowY})`}
                              dangerouslySetInnerHTML={{ __html: classicalGateInnerSVG(g.key) }}
                            />
                            <text
                              x={outX}
                              y={rowY + 24}
                              fill={val ? 'var(--zero)' : 'var(--text3)'}
                              fontSize="12"
                              fontWeight="700"
                              fontFamily="'JetBrains Mono', monospace"
                            >
                              → {label} = {val}
                            </text>
                            <rect
                              data-row-index={i}
                              x="0"
                              y={rowY}
                              width={HA_SVG_WIDTH}
                              height="40"
                              fill="transparent"
                              style={{ cursor: 'pointer' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                removeHalfAdderGate(i);
                              }}
                            >
                              <title>{CLASSICAL_GATES[g.key].name} — click to remove</title>
                            </rect>
                          </g>
                        );
                      })}
                    </>
                  )}
                </svg>
              </div>
              <div className="section-label" style={{ marginTop: '18px' }}>
                {t('circuits.truthTableHalfAdder', 'Target Truth Table — A, B → Sum, Carry')}
              </div>
              <div className="truth-table-wrap">
                <table className="truth-table" id="ha-truth-table">
                  <tbody>
                    <tr>
                      <th>A</th>
                      <th>B</th>
                      <th>{t('circuits.sum', 'Sum')}</th>
                      <th>{t('circuits.carry', 'Carry')}</th>
                    </tr>
                    {haTruthRows.map((r, i) => {
                      const active = r.a === halfAdderA && r.b === halfAdderB;
                      return (
                        <tr key={i} className={active ? 'truth-row-active' : ''}>
                          <td>{r.a}</td>
                          <td>{r.b}</td>
                          <td>{r.sum}</td>
                          <td>{r.carry}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* QUANTUM CIRCUIT PANEL */}
        <div id="circuit-quantum-panel" style={{ display: domain === 'quantum' ? undefined : 'none' }}>
          {activeChallenge && (() => {
            const currentQasm = toOpenQASM(activeQubitCount, getActiveGatesAsMulti());
            const evalRes = gradeCircuitAgainstProblem(activeChallenge, currentQasm);
            return (
              <div
                className="card"
                style={{
                  marginBottom: 14,
                  padding: '14px 16px',
                  borderColor: evalRes.passed ? 'var(--success)' : 'var(--zero)',
                  background: evalRes.passed ? 'rgba(16, 185, 129, 0.08)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '0.73rem', fontWeight: 700, color: evalRes.passed ? 'var(--success)' : 'var(--zero)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {evalRes.passed ? 'Classroom Challenge Passed ✓' : 'Classroom Challenge Active'} · {activeChallenge.points} pts
                    </div>
                    <div
                      style={{ fontWeight: 700, fontSize: '1rem', marginTop: 2 }}
                      dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(activeChallenge.title) }}
                    />
                    <p
                      style={{ margin: '4px 0 6px', fontSize: '0.85rem', color: 'var(--text2)' }}
                      dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(activeChallenge.prompt) }}
                    />
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', color: 'var(--text2)' }}>
                      Fidelity: <strong>{(evalRes.stateFidelity * 100).toFixed(2)}%</strong> · Prob Acc:{' '}
                      <strong>{(evalRes.probAccuracy * 100).toFixed(2)}%</strong> · Gates:{' '}
                      <strong>{evalRes.gateCount}{activeChallenge.maxGates ? `/${activeChallenge.maxGates}` : ''}</strong>
                      {activeChallenge.allowedGates ? ` · Allowed: ${activeChallenge.allowedGates.join(', ')}` : ''}
                    </div>
                    {!evalRes.passed && evalRes.violations.length > 0 && (
                      <div style={{ marginTop: 4, fontSize: '0.8rem', color: 'var(--danger)' }}>
                        {evalRes.violations.join(' ')}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-run"
                      style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                      onClick={() => {
                        navigator.clipboard?.writeText(currentQasm).then(() => {
                          setChallengeCopied(true);
                          setTimeout(() => setChallengeCopied(false), 1800);
                        }).catch(() => {});
                      }}
                    >
                      {challengeCopied ? 'Copied OpenQASM ✓' : 'Copy OpenQASM Answer'}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                      onClick={() => {
                        setActiveChallenge(null);
                        setNav({ sharedChallengeParam: null });
                      }}
                    >
                      Exit Challenge
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="qubit-register-bar" role="group" aria-label="Qubit register size">
            <div className="qubit-register-step">
              <button
                type="button"
                className="qubit-register-adj"
                disabled={activeQubitCount <= MIN_CIRCUIT_QUBITS}
                title="Remove a qubit (keeps compatible gates)"
                aria-label="Remove a qubit"
                onClick={() => resizeQubitRegister(activeQubitCount - 1)}
              >
                −
              </button>
              <div className="qubit-register-pills">
                {[1, 2, 3, 4, 5, 6, ...(activeQubitCount > 6 ? [activeQubitCount] : [])].map((n) => {
                  const m = qubitCountToCircuitMode(n);
                  const active = circuitMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      className={`preset-btn mode-btn qubit-register-pill${active ? ' active' : ''}`}
                      data-circuit-mode={m}
                      aria-label={
                        n === 1
                          ? t('circuits.oneQubit', '1 Qubit')
                          : n === 2
                            ? t('circuits.twoQubits', '2 Qubits')
                            : n === 3
                              ? t('circuits.threeQubits', '3 Qubits')
                              : `${n} Qubits`
                      }
                      onClick={() => {
                        if (n >= 4) {
                          setCDynGates((prev) => filterGatesForQubits(prev, n));
                        }
                        setTabSub('circuit', { circuitMode: m });
                      }}
                    >
                      {n}Q
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="qubit-register-adj"
                disabled={activeQubitCount >= MAX_CIRCUIT_QUBITS}
                title={`Add a qubit (up to ${MAX_CIRCUIT_QUBITS} qubits; preserves current gates)`}
                aria-label="Add a qubit"
                onClick={() => resizeQubitRegister(activeQubitCount + 1)}
              >
                +
              </button>
            </div>
            <span className="qubit-register-meta">
              {activeQubitCount} {activeQubitCount === 1 ? 'qubit' : 'qubits'} · {(1 << activeQubitCount).toLocaleString()} states (2
              <sup>{activeQubitCount}</sup>)
            </span>
          </div>

          <CircuitNoiseAndQasmPanel
            numQubits={activeQubitCount}
            gates={getActiveGatesAsMulti()}
            onImportQasm={(n, importedGates) => {
              const targetMode = qubitCountToCircuitMode(n);
              setTabSub('circuit', { circuitDomain: 'quantum', circuitMode: targetMode });
              if (n === 1) {
                const keys = importedGates
                  .filter((g): g is { type: 'single'; qubit: number; key: GateKey } => g.type === 'single')
                  .map((g) => g.key)
                  .slice(0, SLOT_COUNT);
                setCircuitGates(keys);
                void runCircuit1(keys);
              } else if (n === 2) {
                const entries = importedGates.filter((g): g is MultiGateEntry => g.type !== 'toffoli') as MultiGateEntry[];
                setC2Gates(entries);
                void runCircuit2(entries);
              } else if (n === 3) {
                const entries = importedGates.map(toMultiGateEntry);
                setC3Gates(entries);
                void runCircuit3(entries);
              } else {
                const entries = importedGates.map(toMultiGateEntry).slice(0, DYNAMIC_MAX_STEPS);
                setCDynGates(entries);
                setCDynRunVersion((v) => v + 1);
              }
            }}
          />

          {/* 1Q BUILDER */}
          <div id="circuit-1q-panel" style={{ display: circuitMode === '1q' ? undefined : 'none' }}>
            <div className="circuit-top">
              <div className="circuit-left">
                <div className="section-label">{t('circuits.gatePalette', 'Gate Palette — click or drag onto the wire')}</div>
                <div className="circuit-palette" id="circuit-palette">
                  {(Object.keys(GATES) as GateKey[]).map((key) => {
                    const g = GATES[key];
                    return (
                      <button
                        key={key}
                        draggable
                        className="circuit-gate-btn"
                        style={{ color: g.color, borderColor: `${g.color}55` }}
                        title={`${t(`gates.${key}.desc`, g.desc)} — click or drag onto wire`}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/qe-gate', key);
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                        onClick={() => addGateToCircuit1(key)}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
                <TryMePresets
                  id="circuit-try-me"
                  presets={CIRCUIT_PRESETS}
                  onSelect={(p) => {
                    const next = [...p.gates];
                    setCircuitGates(next);
                    runCircuit1(next);
                  }}
                />
                <div className="section-label" style={{ marginTop: '18px' }}>
                  {t('circuits.circuitWire', 'Circuit Wire')}
                </div>
                <div className="wire-wrap">
                  <div className="wire-ket">|0⟩</div>
                  <div className="wire-track">
                    <div className="wire-line" />
                    <div className="gate-slots" id="gate-slots">
                      {Array.from({ length: SLOT_COUNT }, (_, i) => {
                        const key = circuitGates[i];
                        const isHint = i === 0 && circuitGates.length === 0;
                        const isRunning = c1RunningSlot === i;
                        const dragCls = c1DragSlot === i ? ' drag-over' : '';
                        const handleDrop = (e: React.DragEvent) => {
                          e.preventDefault();
                          setC1DragSlot(null);
                          const fromRaw = e.dataTransfer.getData('text/qe-slot');
                          if (fromRaw !== '') {
                            const fromIdx = parseInt(fromRaw, 10);
                            if (!Number.isNaN(fromIdx)) moveGate1(fromIdx, Math.min(i, circuitGates.length - 1));
                            return;
                          }
                          const gKey = e.dataTransfer.getData('text/qe-gate') as GateKey;
                          if (gKey && gKey in GATES) {
                            if (circuitGates.length >= SLOT_COUNT) {
                              setC1Status('Circuit full — clear to reset');
                              return;
                            }
                            setCircuitGates((prev) => {
                              const next = [...prev];
                              next.splice(Math.min(i, next.length), 0, gKey);
                              return next;
                            });
                          }
                        };
                        if (key) {
                          const g = GATES[key];
                          return (
                            <div
                              key={i}
                              draggable
                              className={`gate-slot filled${isRunning ? ' running' : ''}${dragCls}`}
                              data-index={i}
                              title="Click to remove, drag to reorder"
                              style={{ color: g.color, borderColor: g.color }}
                              onDragStart={(e) => {
                                e.dataTransfer.setData('text/qe-slot', String(i));
                                e.dataTransfer.effectAllowed = 'move';
                              }}
                              onDragOver={(e) => {
                                e.preventDefault();
                                setC1DragSlot(i);
                              }}
                              onDragLeave={() => setC1DragSlot((s) => (s === i ? null : s))}
                              onDrop={handleDrop}
                              onClick={() => removeCircuit1Gate(i)}
                            >
                              {g.name}
                            </div>
                          );
                        }
                        return (
                          <div
                            key={i}
                            className={`gate-slot empty${isHint ? ' gate-slot-hint' : ''}${dragCls}`}
                            data-index={i}
                            title="Drop a gate here"
                            onDragOver={(e) => {
                              e.preventDefault();
                              setC1DragSlot(i);
                            }}
                            onDragLeave={() => setC1DragSlot((s) => (s === i ? null : s))}
                            onDrop={handleDrop}
                          >
                            {isHint ? '+' : ''}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="circuit-actions">
                  <button className="btn-run" id="btn-run-circuit" onClick={() => runCircuit1()}>
                    {t('common.run', '▶ Run')}
                  </button>
                  <button
                    className="btn-secondary"
                    disabled={circuitGates.length === 0}
                    onClick={() => setCircuitGates((prev) => prev.slice(0, -1))}
                  >
                    {t('common.undo', 'Undo')}
                  </button>
                  <button className="btn-secondary" id="btn-clear-circuit" onClick={clearCircuit1}>
                    {t('common.clear', 'Clear')}
                  </button>
                  <button className="btn-secondary" id="btn-share-circuit" onClick={copyShareCircuit1}>
                    {shareText ?? t('common.copyShareableLink', 'Copy shareable link')}
                  </button>
                  <span className="muted-text" id="circuit-status">
                    {c1Status}
                  </span>
                </div>
                <CircuitStepper
                  total={circuitGates.length}
                  step={Math.min(c1Step, circuitGates.length)}
                  disabled={c1Running}
                  onStep={stepCircuit1}
                />
                <CircuitCodeExport
                  numQubits={1}
                  gates={circuitGates.map((key) => ({ type: 'single' as const, qubit: 0, key }))}
                />
                <div className="card explainer-card" style={{ marginTop: '4px' }}>
                  <div className="card-title">{t('circuits.whatsGoingOn', "What's going on")}</div>
                  <Explainer id="circuit-explainer" html={c1Explainer} />
                </div>
                <div className="card" style={{ marginTop: '4px' }}>
                  <div className="card-title">{t('circuits.runHistory', 'Run History — click a step to revisit it')}</div>
                  <div className="history-row" id="circuit-history">
                    {c1History.length === 0 ? (
                      <span className="muted-text">—</span>
                    ) : (
                      c1History.map((entry, i) => (
                        <button
                          key={i}
                          type="button"
                          className={`hist-tag${i === c1Cursor ? ' is-current' : ''}`}
                          style={{ color: entry.color, borderColor: `${entry.color}44` }}
                          title={entry.title}
                          onClick={() => restoreCircuit1Step(i)}
                        >
                          {entry.label}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
              <div className="circuit-right">
                <div className="section-label">{t('circuits.outputState', 'Output State')}</div>
                <div className="circuit-output-card">
                  <OutputStateExpandButton onClick={() => setOutputModalMode('1q')} />
                  <BlochSphere
                    id="bloch-circuit"
                    width={260}
                    height={260}
                    vector={{ x: b1.x, y: b1.y, z: b1.z }}
                    label={qubit1.getLabel()}
                    ariaLabel={`Bloch sphere showing the circuit's output state. State: ${qubit1.getFormula()}.`}
                  />
                  <div className="state-label" id="label-circuit">
                    {qubit1.getLabel()}
                  </div>
                  <div className="prob-rows" style={{ marginTop: '10px', width: '100%' }}>
                    <div className="prob-row">
                      <span className="ket zero-color">|0⟩</span>
                      <div className="track">
                        <div className="fill zero-fill" id="cfill0" style={{ width: `${c1P0}%` }} />
                      </div>
                      <span className="pct" id="cpct0">
                        {Math.round(c1P0)}%
                      </span>
                    </div>
                    <div className="prob-row">
                      <span className="ket one-color">|1⟩</span>
                      <div className="track">
                        <div className="fill one-fill" id="cfill1" style={{ width: `${c1P1}%` }} />
                      </div>
                      <span className="pct" id="cpct1">
                        {Math.round(c1P1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2Q BUILDER */}
          <div id="circuit-2q-panel" style={{ display: circuitMode === '2q' ? undefined : 'none' }}>
            <LabMission
              missions={[
                {
                  id: 'circuit-bell-phi-plus',
                  title: 'Build the |Φ⁺⟩ Bell pair',
                  goal: 'Construct a 2-qubit circuit and press Run so the output is 50% |00⟩ and 50% |11⟩ (with 0% |01⟩ and |10⟩).',
                  hint: 'Add H on Qubit 0, then add CNOT Q0→Q1, and click ▶ Run.',
                  check: () =>
                    Math.abs(c2State.prob(0) - 0.5) < 0.02 &&
                    Math.abs(c2State.prob(3) - 0.5) < 0.02 &&
                    c2State.prob(1) < 0.01 &&
                    c2State.prob(2) < 0.01,
                },
                {
                  id: 'circuit-bell-psi-plus',
                  title: 'Build the anti-correlated |Ψ⁺⟩ Bell pair',
                  goal: 'Construct a 2-qubit circuit and press Run so the output is 50% |01⟩ and 50% |10⟩ (always opposite outcomes).',
                  hint: 'Apply X on Qubit 1, H on Qubit 0, then CNOT Q0→Q1, and click ▶ Run.',
                  check: () =>
                    Math.abs(c2State.prob(1) - 0.5) < 0.02 &&
                    Math.abs(c2State.prob(2) - 0.5) < 0.02 &&
                    c2State.prob(0) < 0.01 &&
                    c2State.prob(3) < 0.01,
                },
              ]}
              onReset={clearCircuit2}
            />
            <div className="circuit-top">
              <div className="circuit-left">
                <div className="section-label">{t('circuits.targetQubit2', 'Target Qubit — new gates apply to')}</div>
                <div className="mode-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  {[0, 1].map((q) => (
                    <button
                      key={q}
                      className={`preset-btn mode-btn${c2Target === q ? ' active' : ''}`}
                      data-target-qubit={q}
                      onClick={() => setC2Target(q)}
                    >
                      Qubit {q}
                    </button>
                  ))}
                </div>
                <div className="section-label mt-14">
                  {t('circuits.gatePaletteTarget', 'Gate Palette — click to add to target qubit')}
                </div>
                <div className="circuit-palette" id="circuit-2q-palette">
                  {(Object.keys(GATES) as GateKey[]).map((key) => {
                    const g = GATES[key];
                    return (
                      <button
                        key={key}
                        draggable
                        className="circuit-gate-btn"
                        style={{ color: g.color, borderColor: `${g.color}55` }}
                        title={`${t(`gates.${key}.desc`, g.desc)} — click or drag onto any qubit wire`}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/qe-gate', key);
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                        onClick={() => addGate2({ type: 'single', qubit: c2Target, key })}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
                <div className="circuit-palette" style={{ marginTop: '6px' }}>
                  <button
                    className="circuit-gate-btn"
                    id="btn-add-cnot-01"
                    style={{ fontSize: '0.72rem', padding: '7px 10px' }}
                    onClick={() => addGate2({ type: 'cnot', control: 0, target: 1 })}
                  >
                    CNOT Q0→Q1
                  </button>
                  <button
                    className="circuit-gate-btn"
                    id="btn-add-cnot-10"
                    style={{ fontSize: '0.72rem', padding: '7px 10px' }}
                    onClick={() => addGate2({ type: 'cnot', control: 1, target: 0 })}
                  >
                    CNOT Q1→Q0
                  </button>
                </div>
                <TryMePresets
                  id="circuit-2q-try-me"
                  presets={CIRCUIT2_PRESETS}
                  onSelect={(p) => {
                    const next = p.gates.map((g) => ({ ...g }));
                    setC2Gates(next);
                    runCircuit2(next);
                  }}
                />
                <div className="section-label" style={{ marginTop: '18px' }}>
                  {t('circuits.circuitDiagram', 'Circuit Diagram')}
                </div>
                <div className="circuit2-diagram-wrap">
                  <MultiDiagram
                    n={2}
                    id="circuit-2q-diagram"
                    className="circuit2-diagram"
                    gates={c2Gates}
                    runningStep={c2RunningStep}
                    activeQubit={c2Target}
                    onSelectQubit={setC2Target}
                    onRemove={(idx) => setC2Gates((prev) => prev.filter((_, i) => i !== idx))}
                    onMove={(fromIdx, toIdx) => moveGateMulti(setC2Gates, fromIdx, toIdx)}
                    onDropGate={(qubit, key) => addGate2({ type: 'single', qubit, key })}
                  />
                </div>
                <div className="circuit-actions">
                  <button className="btn-run" id="btn-run-circuit-2q" onClick={() => runCircuit2()}>
                    {t('common.run', '▶ Run')}
                  </button>
                  <button
                    className="btn-secondary"
                    disabled={c2Gates.length === 0}
                    onClick={() => setC2Gates((prev) => prev.slice(0, -1))}
                  >
                    {t('common.undo', 'Undo')}
                  </button>
                  <button className="btn-secondary" id="btn-clear-circuit-2q" onClick={clearCircuit2}>
                    {t('common.clear', 'Clear')}
                  </button>
                  <button
                    className="btn-secondary"
                    disabled={c2Gates.length === 0}
                    onClick={() => copyShareMulti('2q', c2Gates)}
                  >
                    {shareText2 ?? t('common.copyShareableLink', 'Copy shareable link')}
                  </button>
                  <span className="muted-text" id="circuit-2q-status">
                    {c2Status}
                  </span>
                </div>
                <CircuitStepper
                  total={c2Gates.length}
                  step={Math.min(c2Step, c2Gates.length)}
                  disabled={c2Running}
                  onStep={stepCircuit2}
                />
                <CircuitCodeExport numQubits={2} gates={c2Gates} />
                <div className="card explainer-card" style={{ marginTop: '4px' }}>
                  <div className="card-title">{t('circuits.whatsGoingOn', "What's going on")}</div>
                  <Explainer id="circuit-2q-explainer" html={c2Explainer} />
                </div>
                <div className="card" style={{ marginTop: '4px' }}>
                  <div className="card-title">{t('circuits.runHistory', 'Run History — click a step to revisit it')}</div>
                  <div className="history-row" id="circuit-2q-history">
                    {c2History.length === 0 ? (
                      <span className="muted-text">—</span>
                    ) : (
                      c2History.map((entry, i) => (
                        <button
                          key={i}
                          type="button"
                          className={`hist-tag${i === c2Cursor ? ' is-current' : ''}`}
                          style={{ color: entry.color, borderColor: `${entry.color}44` }}
                          title={entry.title}
                          onClick={() => restoreCircuit2Step(i)}
                        >
                          {entry.label}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
              <div className="circuit-right">
                <div className="section-label">{t('circuits.outputState2Q', 'Output State (2 Qubits)')}</div>
                <div className="circuit-output-card">
                  <OutputStateExpandButton onClick={() => setOutputModalMode('2q')} />
                  <div className="section-label" style={{ marginBottom: '6px', paddingRight: '30px' }}>
                    {t('circuits.perQubitBlochSpheres', 'Per-Qubit Bloch Spheres — shrink toward center when entangled')}
                  </div>
                  <div className="mini-bloch-row">
                    {[0, 1].map((i) => {
                      const b = c2State.getSingleQubitBloch(i);
                      const lbl = blochVectorLabel(b.x, b.y, b.z);
                      return (
                        <div className="mini-bloch" key={i}>
                          <BlochSphere
                            id={`bloch-circuit-2q-${i}`}
                            width={118}
                            height={118}
                            vector={b}
                            label={lbl}
                            ariaLabel={`Reduced Bloch sphere for Qubit ${i}. State: ${lbl}.`}
                          />
                          <div className="mini-bloch-label" id={`mini-label-2q-${i}`}>
                            {lbl}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="formula" id="circuit-2q-formula" style={{ textAlign: 'center' }}>
                    <MathTex display tex={c2State.getLatexFormula()} />
                  </div>
                  <div className="prob-rows" id="circuit-2q-probs" style={{ width: '100%', marginTop: '8px' }}>
                    {CIRCUIT2_KETS.map((ket, i) => {
                      const pct = c2State.prob(i) * 100;
                      const last = CIRCUIT2_KETS.length - 1;
                      const color = i === 0 ? 'var(--zero)' : i === last ? 'var(--one)' : 'var(--text2)';
                      const fillClass = i === 0 ? 'zero-fill' : i === last ? 'one-fill' : '';
                      return (
                        <div className="prob-row" key={ket}>
                          <span className="ket" style={{ color }}>
                            |{ket}⟩
                          </span>
                          <div className="track">
                            <div
                              className={`fill ${fillClass}`}
                              id={`c2-fill-${ket}`}
                              style={{
                                width: `${pct}%`,
                                background: fillClass ? undefined : 'var(--text2)',
                              }}
                            />
                          </div>
                          <span className="pct" id={`c2-pct-${ket}`}>
                            {Math.round(pct)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3Q BUILDER */}
          <div id="circuit-3q-panel" style={{ display: circuitMode === '3q' ? undefined : 'none' }}>
            <div className="circuit-top">
              <div className="circuit-left">
                <div className="section-label">
                  {t('circuits.targetQubit3', 'Target Qubit — new single-qubit gates apply to')}
                </div>
                <div className="mode-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                  {[0, 1, 2].map((q) => (
                    <button
                      key={q}
                      className={`preset-btn mode-btn${c3Target === q ? ' active' : ''}`}
                      data-target-qubit3={q}
                      onClick={() => setC3Target(q)}
                    >
                      Qubit {q}
                    </button>
                  ))}
                </div>
                <div className="section-label mt-14">
                  {t('circuits.gatePaletteTarget', 'Gate Palette — click to add to target qubit')}
                </div>
                <div className="circuit-palette" id="circuit-3q-palette">
                  {(Object.keys(GATES) as GateKey[]).map((key) => {
                    const g = GATES[key];
                    return (
                      <button
                        key={key}
                        draggable
                        className="circuit-gate-btn"
                        style={{ color: g.color, borderColor: `${g.color}55` }}
                        title={`${t(`gates.${key}.desc`, g.desc)} — click or drag onto any qubit wire`}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/qe-gate', key);
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                        onClick={() => addGate3({ type: 'single', qubit: c3Target, key })}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
                <div className="section-label mt-14">{t('circuits.addCnot', 'Add CNOT')}</div>
                <div className="cnot3-picker">
                  <select
                    className="cnot3-select"
                    id="cnot3-control"
                    value={cnot3Control}
                    onChange={(e) => setCnot3Control(parseInt(e.target.value, 10))}
                  >
                    {[0, 1, 2].map((q) => (
                      <option key={q} value={q}>
                        Qubit {q}
                      </option>
                    ))}
                  </select>
                  <span className="cnot3-arrow">→</span>
                  <select
                    className="cnot3-select"
                    id="cnot3-target"
                    value={cnot3Target}
                    onChange={(e) => setCnot3Target(parseInt(e.target.value, 10))}
                  >
                    {[0, 1, 2].map((q) => (
                      <option key={q} value={q}>
                        Qubit {q}
                      </option>
                    ))}
                  </select>
                  <button
                    className="circuit-gate-btn"
                    id="btn-add-cnot3"
                    style={{ fontSize: '0.72rem', padding: '7px 10px' }}
                    onClick={() => {
                      if (cnot3Control === cnot3Target) {
                        setC3Status('Control and target must be different qubits');
                        return;
                      }
                      addGate3({ type: 'cnot', control: cnot3Control, target: cnot3Target });
                    }}
                  >
                    {t('common.add', 'Add')}
                  </button>
                </div>
                <div className="section-label mt-14">
                  {t('circuits.addToffoli', 'Add Toffoli (2 controls → 1 target)')}
                </div>
                <div className="cnot3-picker">
                  <select
                    className="cnot3-select"
                    id="toffoli3-control1"
                    value={tof3Control1}
                    onChange={(e) => setTof3Control1(parseInt(e.target.value, 10))}
                  >
                    {[0, 1, 2].map((q) => (
                      <option key={q} value={q}>
                        Qubit {q}
                      </option>
                    ))}
                  </select>
                  <span className="cnot3-arrow">+</span>
                  <select
                    className="cnot3-select"
                    id="toffoli3-control2"
                    value={tof3Control2}
                    onChange={(e) => setTof3Control2(parseInt(e.target.value, 10))}
                  >
                    {[0, 1, 2].map((q) => (
                      <option key={q} value={q}>
                        Qubit {q}
                      </option>
                    ))}
                  </select>
                  <span className="cnot3-arrow">→</span>
                  <select
                    className="cnot3-select"
                    id="toffoli3-target"
                    value={tof3Target}
                    onChange={(e) => setTof3Target(parseInt(e.target.value, 10))}
                  >
                    {[0, 1, 2].map((q) => (
                      <option key={q} value={q}>
                        Qubit {q}
                      </option>
                    ))}
                  </select>
                  <button
                    className="circuit-gate-btn"
                    id="btn-add-toffoli3"
                    style={{ fontSize: '0.72rem', padding: '7px 10px' }}
                    onClick={() => {
                      if (
                        tof3Control1 === tof3Control2 ||
                        tof3Control1 === tof3Target ||
                        tof3Control2 === tof3Target
                      ) {
                        setC3Status('Controls and target must all be different qubits');
                        return;
                      }
                      addGate3({
                        type: 'toffoli',
                        control1: tof3Control1,
                        control2: tof3Control2,
                        target: tof3Target,
                      });
                    }}
                  >
                    {t('common.add', 'Add')}
                  </button>
                </div>
                <TryMePresets
                  id="circuit-3q-try-me"
                  presets={CIRCUIT3_PRESETS}
                  onSelect={(p) => {
                    const next = p.gates.map((g) => ({ ...g }));
                    setC3Gates(next);
                    runCircuit3(next);
                  }}
                />
                <div className="section-label" style={{ marginTop: '18px' }}>
                  {t('circuits.circuitDiagram', 'Circuit Diagram')}
                </div>
                <div className="circuit2-diagram-wrap">
                  <MultiDiagram
                    n={3}
                    id="circuit-3q-diagram"
                    className="circuit3-diagram"
                    gates={c3Gates}
                    runningStep={c3RunningStep}
                    activeQubit={c3Target}
                    onSelectQubit={setC3Target}
                    onRemove={(idx) => setC3Gates((prev) => prev.filter((_, i) => i !== idx))}
                    onMove={(fromIdx, toIdx) => moveGateMulti(setC3Gates, fromIdx, toIdx)}
                    onDropGate={(qubit, key) => addGate3({ type: 'single', qubit, key })}
                  />
                </div>
                <div className="circuit-actions">
                  <button className="btn-run" id="btn-run-circuit-3q" onClick={() => runCircuit3()}>
                    {t('common.run', '▶ Run')}
                  </button>
                  <button
                    className="btn-secondary"
                    disabled={c3Gates.length === 0}
                    onClick={() => setC3Gates((prev) => prev.slice(0, -1))}
                  >
                    {t('common.undo', 'Undo')}
                  </button>
                  <button className="btn-secondary" id="btn-clear-circuit-3q" onClick={clearCircuit3}>
                    {t('common.clear', 'Clear')}
                  </button>
                  <button
                    className="btn-secondary"
                    disabled={c3Gates.length === 0}
                    onClick={() => copyShareMulti('3q', c3Gates)}
                  >
                    {shareText3 ?? t('common.copyShareableLink', 'Copy shareable link')}
                  </button>
                  <span className="muted-text" id="circuit-3q-status">
                    {c3Status}
                  </span>
                </div>
                <CircuitStepper
                  total={c3Gates.length}
                  step={Math.min(c3Step, c3Gates.length)}
                  disabled={c3Running}
                  onStep={stepCircuit3}
                />
                <CircuitCodeExport numQubits={3} gates={c3Gates} />
                <div className="card explainer-card" style={{ marginTop: '4px' }}>
                  <div className="card-title">{t('circuits.whatsGoingOn', "What's going on")}</div>
                  <Explainer id="circuit-3q-explainer" html={c3Explainer} />
                </div>
                <div className="card" style={{ marginTop: '4px' }}>
                  <div className="card-title">{t('circuits.runHistory', 'Run History — click a step to revisit it')}</div>
                  <div className="history-row" id="circuit-3q-history">
                    {c3History.length === 0 ? (
                      <span className="muted-text">—</span>
                    ) : (
                      c3History.map((entry, i) => (
                        <button
                          key={i}
                          type="button"
                          className={`hist-tag${i === c3Cursor ? ' is-current' : ''}`}
                          style={{ color: entry.color, borderColor: `${entry.color}44` }}
                          title={entry.title}
                          onClick={() => restoreCircuit3Step(i)}
                        >
                          {entry.label}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
              <div className="circuit-right">
                <div className="section-label">{t('circuits.outputState3Q', 'Output State (3 Qubits)')}</div>
                <div className="circuit-output-card">
                  <OutputStateExpandButton onClick={() => setOutputModalMode('3q')} />
                  <div className="section-label" style={{ marginBottom: '6px', paddingRight: '30px' }}>
                    {t('circuits.perQubitBlochSpheres', 'Per-Qubit Bloch Spheres — shrink toward center when entangled')}
                  </div>
                  <div className="mini-bloch-row">
                    {[0, 1, 2].map((i) => {
                      const b = c3State.getSingleQubitBloch(i);
                      const lbl = blochVectorLabel(b.x, b.y, b.z);
                      return (
                        <div className="mini-bloch" key={i}>
                          <BlochSphere
                            id={`bloch-circuit-3q-${i}`}
                            width={86}
                            height={86}
                            vector={b}
                            label={lbl}
                            ariaLabel={`Reduced Bloch sphere for Qubit ${i}. State: ${lbl}.`}
                          />
                          <div className="mini-bloch-label" id={`mini-label-3q-${i}`}>
                            {lbl}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="formula" id="circuit-3q-formula" style={{ textAlign: 'center' }}>
                    <MathTex display tex={c3State.getLatexFormula()} />
                  </div>
                  <div className="prob-rows" id="circuit-3q-probs" style={{ width: '100%', marginTop: '8px' }}>
                    {CIRCUIT3_KETS.map((ket, i) => {
                      const pct = c3State.prob(i) * 100;
                      const last = CIRCUIT3_KETS.length - 1;
                      const color = i === 0 ? 'var(--zero)' : i === last ? 'var(--one)' : 'var(--text2)';
                      const fillClass = i === 0 ? 'zero-fill' : i === last ? 'one-fill' : '';
                      return (
                        <div className="prob-row" key={ket}>
                          <span className="ket" style={{ color }}>
                            |{ket}⟩
                          </span>
                          <div className="track">
                            <div
                              className={`fill ${fillClass}`}
                              id={`c3-fill-${ket}`}
                              style={{
                                width: `${pct}%`,
                                background: fillClass ? undefined : 'var(--text2)',
                              }}
                            />
                          </div>
                          <span className="pct" id={`c3-pct-${ket}`}>
                            {Math.round(pct)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DYNAMIC 4Q–12Q BUILDER */}
          {activeQubitCount >= 4 && (
            <DynamicCircuitPanel
              numQubits={activeQubitCount}
              gates={cDynGates}
              onChangeGates={setCDynGates}
              externalRunVersion={cDynRunVersion}
            />
          )}

          {/* EXPANDED OUTPUT STATE MODAL FOR 1Q / 2Q / 3Q */}
          {outputModalMode && (
            <OutputStateModal
              open
              onClose={() => setOutputModalMode(null)}
              numQubits={outputModalMode === '1q' ? 1 : outputModalMode === '2q' ? 2 : 3}
              blochVectors={
                outputModalMode === '1q'
                  ? [{ x: b1.x, y: b1.y, z: b1.z }]
                  : outputModalMode === '2q'
                    ? [0, 1].map((i) => c2State.getSingleQubitBloch(i))
                    : [0, 1, 2].map((i) => c3State.getSingleQubitBloch(i))
              }
              latexFormula={
                outputModalMode === '1q'
                  ? qubit1.getLatexFormula()
                  : outputModalMode === '2q'
                    ? c2State.getLatexFormula()
                    : c3State.getLatexFormula()
              }
              amps={
                outputModalMode === '1q'
                  ? [qubit1.alpha, qubit1.beta]
                  : outputModalMode === '2q'
                    ? c2State.amps
                    : c3State.amps
              }
            />
          )}
        </div>

        {/* COMPARE PANEL */}
        <div id="circuit-compare-panel" style={{ display: domain === 'compare' ? undefined : 'none' }}>
          <div className="compare-layout" style={{ gridTemplateColumns: '1fr 40px 1fr', maxWidth: '900px' }}>
            <div className="compare-col classical-col">
              <div className="col-label">
                <span className="col-badge">{t('common.classical', 'Classical')}</span>
                <span className="col-desc">
                  {t('circuits.compareClassicalDesc', 'XOR and AND gates, wired straight to A and B')}
                </span>
              </div>
              <div className="circuit2-diagram-wrap">
                <svg
                  id="ha-compare-classical-svg"
                  viewBox="0 0 230 140"
                  style={{ width: '100%', maxWidth: '300px', height: 'auto', display: 'block', margin: '0 auto' }}
                  role="img"
                  aria-label="Classical half adder: A and B feed an XOR gate producing Sum, and an AND gate producing Carry."
                >
                  <text
                    x="20"
                    y="12"
                    textAnchor="middle"
                    fill="var(--zero)"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    A
                  </text>
                  <text
                    x="40"
                    y="12"
                    textAnchor="middle"
                    fill="var(--one)"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    B
                  </text>
                  <line x1="20" y1="20" x2="20" y2="89" stroke="var(--zero)" strokeWidth="2" />
                  <line x1="34" y1="20" x2="34" y2="103" stroke="var(--one)" strokeWidth="2" />
                  {(
                    [
                      { key: 'XOR' as const, label: 'Sum', rowY: 20 },
                      { key: 'AND' as const, label: 'Carry', rowY: 76 },
                    ]
                  ).map((row) => (
                    <g key={row.key}>
                      <line x1="20" y1={row.rowY + 13} x2="56" y2={row.rowY + 13} stroke="var(--zero)" strokeWidth="2" />
                      <line x1="34" y1={row.rowY + 27} x2="56" y2={row.rowY + 27} stroke="var(--one)" strokeWidth="2" />
                      <g
                        transform={`translate(56,${row.rowY})`}
                        dangerouslySetInnerHTML={{ __html: classicalGateInnerSVG(row.key) }}
                      />
                      <text
                        x="130"
                        y={row.rowY + 24}
                        fill="var(--text)"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        → {row.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
            <div className="compare-divider">
              <div className="divider-line" />
              <div className="divider-vs">vs</div>
              <div className="divider-line" />
            </div>
            <div className="compare-col quantum-col">
              <div className="col-label">
                <span className="col-badge quantum-badge">{t('common.quantum', 'Quantum')}</span>
                <span className="col-desc">
                  {t('circuits.compareQuantumDesc', 'X, CNOT and Toffoli — reversible gates reaching the same answer')}
                </span>
              </div>
              <div className="circuit2-diagram-wrap">
                <div className="ha-quantum-diagram" id="ha-compare-quantum-diagram">
                  {[1, 2, 3, 4].map((row) => (
                    <div key={row} style={{ display: 'contents' }}>
                      <div className="circuit2-ket" style={{ gridColumn: 1, gridRow: row }}>
                        |0⟩
                      </div>
                      <div className="circuit2-wire" style={{ gridColumn: '2/-1', gridRow: row }} />
                    </div>
                  ))}
                  <div className="circuit2-ket" style={{ gridColumn: 1, gridRow: 5 }}>
                    c⫽2
                  </div>
                  <div className="ha-classical-wire" style={{ gridColumn: '2/-1', gridRow: 5 }} />

                  {/* Column 2 */}
                  <div
                    className="circuit2-cell circuit2-gate"
                    style={{ gridColumn: 2, gridRow: 1, color: GATES.X.color, borderColor: GATES.X.color }}
                    title="X — sets q0 = A"
                  >
                    X
                  </div>
                  <div
                    className="circuit2-cell circuit2-gate"
                    style={{ gridColumn: 2, gridRow: 2, color: GATES.X.color, borderColor: GATES.X.color }}
                    title="X — sets q1 = B"
                  >
                    X
                  </div>

                  {/* Column 3 */}
                  <div className="circuit2-cnot-line" style={{ gridColumn: 3, gridRow: '1/4' }} />
                  <div className="circuit2-cell circuit2-cnot-dot" style={{ gridColumn: 3, gridRow: 1 }} title="CNOT q0→q2" />
                  <div className="circuit2-cell circuit2-cnot-target" style={{ gridColumn: 3, gridRow: 3 }} title="CNOT q0→q2">
                    ⊕
                  </div>

                  {/* Column 4 */}
                  <div className="circuit2-cnot-line" style={{ gridColumn: 4, gridRow: '2/4' }} />
                  <div className="circuit2-cell circuit2-cnot-dot" style={{ gridColumn: 4, gridRow: 2 }} title="CNOT q1→q2" />
                  <div className="circuit2-cell circuit2-cnot-target" style={{ gridColumn: 4, gridRow: 3 }} title="CNOT q1→q2">
                    ⊕
                  </div>

                  {/* Column 5 */}
                  <div className="circuit2-cnot-line" style={{ gridColumn: 5, gridRow: '1/5' }} />
                  <div className="circuit2-cell circuit2-cnot-dot" style={{ gridColumn: 5, gridRow: 1 }} title="Toffoli q0,q1→q3" />
                  <div className="circuit2-cell circuit2-cnot-dot" style={{ gridColumn: 5, gridRow: 2 }} title="Toffoli q0,q1→q3" />
                  <div className="circuit2-cell circuit2-cnot-target" style={{ gridColumn: 5, gridRow: 4 }} title="Toffoli q0,q1→q3">
                    ⊕
                  </div>

                  {/* Column 6 */}
                  <div className="ha-meter-drop" style={{ gridColumn: 6, gridRow: '3/6' }} />
                  <div
                    className="circuit2-cell ha-meter"
                    style={{ gridColumn: 6, gridRow: 3 }}
                    title="Measure q2 (Sum) → bit 0"
                    dangerouslySetInnerHTML={{ __html: HA_METER_ICON }}
                  />
                  <div className="ha-meter-label" style={{ gridColumn: 6, gridRow: 5 }}>
                    0
                  </div>

                  {/* Column 7 */}
                  <div className="ha-meter-drop" style={{ gridColumn: 7, gridRow: '4/6' }} />
                  <div
                    className="circuit2-cell ha-meter"
                    style={{ gridColumn: 7, gridRow: 4 }}
                    title="Measure q3 (Carry) → bit 1"
                    dangerouslySetInnerHTML={{ __html: HA_METER_ICON }}
                  />
                  <div className="ha-meter-label" style={{ gridColumn: 7, gridRow: 5 }}>
                    1
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="card mt-14" style={{ maxWidth: '640px', marginLeft: 'auto', marginRight: 'auto' }}>
            <div className="section-label">
              {t('circuits.halfAdderCompareTitle', 'Classical vs Quantum — Same Half Adder')}
            </div>
            <div className="truth-table-wrap">
              <table className="truth-table" id="ha-compare-table">
                <tbody>
                  <tr>
                    <th>A</th>
                    <th>B</th>
                    <th>{t('circuits.sumClassical', 'Sum (Classical)')}</th>
                    <th>{t('circuits.carryClassical', 'Carry (Classical)')}</th>
                    <th>{t('circuits.sumQuantum', 'Sum (Quantum)')}</th>
                    <th>{t('circuits.carryQuantum', 'Carry (Quantum)')}</th>
                  </tr>
                  {haTruthRows.map((r, i) => {
                    const active = r.a === halfAdderA && r.b === halfAdderB;
                    return (
                      <tr key={i} className={active ? 'truth-row-active' : ''}>
                        <td>{r.a}</td>
                        <td>{r.b}</td>
                        <td>{r.sum}</td>
                        <td>{r.carry}</td>
                        <td>{r.sum}</td>
                        <td>{r.carry}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="bit-explainer mt-14">
              {t(
                'circuits.halfAdderCompareBody',
                'The classical circuit reaches Sum/Carry with AND/XOR gates. The quantum circuit above (shown for A=1, B=1) reaches the exact same two numbers using only reversible gates: X gates set q0=A and q1=B, two CNOTs copy their XOR into ancilla q2 for Sum = A⊕B, and a Toffoli copies their AND into ancilla q3 for Carry = A·B — then q2 and q3 are measured out. You can build a related reversible half adder yourself, gate by gate, under Quantum Circuit → 3 Qubits → Try me → Half Adder.'
              )}
            </p>
          </div>
        </div>
      </div>
      <LessonEmbed id="circuit" />
    </section>
  );
}
