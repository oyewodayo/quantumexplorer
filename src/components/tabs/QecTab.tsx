import { useEffect, useMemo, useState } from 'react';
import {
  encodeLogicalQubit,
  generateSyndromeQiskitCode,
  simulateLeakageInQec,
  simulateSyndromeCircuit,
} from '../../core/qec.ts';
import { blochVectorLabel } from '../../core/qubit.ts';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import BlochSphere from '../BlochSphere.tsx';
import Explainer from '../Explainer.tsx';
import InteractiveEquation from '../InteractiveEquation.tsx';
import LabMission from '../LabMission.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import MathTex from '../MathTex.tsx';
import QecSyndromeCircuit from '../QecSyndromeCircuit.tsx';
import QecThresholdExplorer from '../QecThresholdExplorer.tsx';
import SurfaceCodePatch from '../SurfaceCodePatch.tsx';

const LOGICAL_PRESETS = [
  { label: '|+⟩', theta: Math.PI / 2, phi: 0 },
  { label: '|i⟩', theta: Math.PI / 2, phi: Math.PI / 2 },
  { label: '|0⟩', theta: 0, phi: 0 },
  { label: '|1⟩', theta: Math.PI, phi: 0 },
];

const ERROR_OPTIONS: Array<{ value: 0 | 1 | 2 | null; label: string; short: string }> = [
  { value: null, label: 'None (I)', short: 'I' },
  { value: 0, label: 'Flip q₁ (X₁)', short: 'X₁' },
  { value: 1, label: 'Flip q₂ (X₂)', short: 'X₂' },
  { value: 2, label: 'Flip q₃ (X₃)', short: 'X₃' },
];

const SYNDROME_ROWS: Array<{
  err: 0 | 1 | 2 | null;
  errorLabel: string;
  s1: '+1' | '−1';
  s2: '+1' | '−1';
  bits: string;
  recovery: string;
}> = [
  { err: null, errorLabel: 'I (no error)', s1: '+1', s2: '+1', bits: '(0, 0)', recovery: 'I' },
  { err: 0, errorLabel: 'X₁ (bit flip on q₁)', s1: '−1', s2: '+1', bits: '(1, 0)', recovery: 'X₁' },
  { err: 1, errorLabel: 'X₂ (bit flip on q₂)', s1: '−1', s2: '−1', bits: '(1, 1)', recovery: 'X₂' },
  { err: 2, errorLabel: 'X₃ (bit flip on q₃)', s1: '+1', s2: '−1', bits: '(0, 1)', recovery: 'X₃' },
];

const STAGE_JUMPS: Array<{ step: number; label: string }> = [
  { step: 0, label: 'Init' },
  { step: 2, label: '1. Encode' },
  { step: 3, label: '2. Noise' },
  { step: 4, label: 'S₁ (Entangle)' },
  { step: 5, label: 'S₁ (Done)' },
  { step: 7, label: 'S₂ (Done)' },
  { step: 8, label: 'Measure' },
  { step: 9, label: '4. Recover' },
];

export default function QecTab() {
  const { t } = useI18n();
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'qec';

  const [labMode, setLabMode] = useState<'circuit' | 'surface' | 'threshold' | 'leakage'>('circuit');
  const [theta, setTheta] = useState(Math.PI / 2);
  const [phi, setPhi] = useState(Math.PI / 2); // default |i⟩ so phase survival is visibly obvious
  const [errorQubit, setErrorQubit] = useState<0 | 1 | 2 | null>(0); // default X₁ error on q₁

  // 5-qubit stabilizer circuit step state
  const [currentStep, setCurrentStep] = useState(9);
  const [playing, setPlaying] = useState(false);
  const [sawStep4Mixed, setSawStep4Mixed] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Surface code & threshold mission telemetry
  const [sawHookFailure, setSawHookFailure] = useState(false);
  const [sawHookRescued, setSawHookRescued] = useState(false);
  const [sawNoisyThreshold, setSawNoisyThreshold] = useState(false);

  // Leakage & LRU lab state
  const [leakedQubit, setLeakedQubit] = useState<0 | 1 | 2>(1);
  const [lruEnabled, setLruEnabled] = useState(false);
  const [leakRecovered, setLeakRecovered] = useState(false);

  const circuitSteps = useMemo(
    () => simulateSyndromeCircuit(theta, phi, errorQubit),
    [theta, phi, errorQubit]
  );
  const activeSnap = circuitSteps[Math.min(currentStep, circuitSteps.length - 1)];

  const qiskitCode = useMemo(
    () => generateSyndromeQiskitCode(theta, phi, errorQubit),
    [theta, phi, errorQubit]
  );

  // Auto-advance playback across steps 0..9
  useEffect(() => {
    if (!isActive || !playing || labMode !== 'circuit') return undefined;
    if (currentStep >= circuitSteps.length - 1) {
      const stopId = window.setTimeout(() => setPlaying(false), 0);
      return () => window.clearTimeout(stopId);
    }
    const id = window.setTimeout(() => {
      setCurrentStep((s) => Math.min(circuitSteps.length - 1, s + 1));
    }, 950);
    return () => window.clearTimeout(id);
  }, [isActive, playing, labMode, currentStep, circuitSteps.length]);

  // Track when learner observes ancilla a₁ entangled at step 4 on a superposition
  useEffect(() => {
    if (labMode === 'circuit' && currentStep === 4 && activeSnap.blochLengths[3] < 0.5) {
      const id = window.setTimeout(() => setSawStep4Mixed(true), 0);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [labMode, currentStep, activeSnap.blochLengths]);

  // Leakage lab calculations
  const encoded3 = useMemo(() => encodeLogicalQubit(theta, phi), [theta, phi]);
  const leakageOutcome = useMemo(
    () => simulateLeakageInQec(theta, leakedQubit, lruEnabled, leakRecovered),
    [theta, leakedQubit, lruEnabled, leakRecovered]
  );

  const alphaMag = Math.cos(theta / 2).toFixed(2);
  const betaMag = Math.sin(theta / 2).toFixed(2);
  const phiDeg = Math.round((phi * 180) / Math.PI);

  const leakageFormulaTex = useMemo(() => {
    if (!lruEnabled) {
      const ketLeak = leakedQubit === 0 ? '|211\\rangle' : leakedQubit === 1 ? '|121\\rangle' : '|112\\rangle';
      return `|\\psi_{\\text{leaked}}\\rangle = ${alphaMag}|000\\rangle + ${betaMag}\\,${ketLeak} \\quad (\\text{outside } \\{|0\\rangle,|1\\rangle\\}^3)`;
    }
    if (!leakRecovered) {
      const ketReset = leakedQubit === 0 ? '|011\\rangle' : leakedQubit === 1 ? '|101\\rangle' : '|110\\rangle';
      return `|\\psi_{\\text{LRU}}\\rangle = ${alphaMag}|000\\rangle + ${betaMag}\\,${ketReset} \\quad (|2\\rangle \\to |0\\rangle\\text{ converted to X error})`;
    }
    return encoded3.getLatexFormula();
  }, [lruEnabled, leakRecovered, leakedQubit, alphaMag, betaMag, encoded3]);

  function selectLogical(nt: number, np: number) {
    setTheta(nt);
    setPhi(np);
    setLeakRecovered(false);
  }

  function selectError(err: 0 | 1 | 2 | null) {
    setErrorQubit(err);
    setPlaying(false);
    setCurrentStep((s) => (s < 3 ? 3 : s));
  }

  function jumpToStep(step: number) {
    setPlaying(false);
    setCurrentStep(Math.max(0, Math.min(circuitSteps.length - 1, step)));
  }

  function togglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (currentStep >= circuitSteps.length - 1) {
      setCurrentStep(0);
    }
    setPlaying(true);
  }

  async function copyQiskit() {
    try {
      await navigator.clipboard.writeText(qiskitCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      setCopiedCode(false);
    }
  }

  // Ancilla status badges for current step
  const a1Status =
    currentStep < 4
      ? '|0⟩ (idle)'
      : currentStep === 4 && activeSnap.blochLengths[3] < 0.99
        ? 'Entangled (mixed)'
        : activeSnap.ancilla1Prob1 > 0.5
          ? '|1⟩ → S₁ = −1 (Odd)'
          : '|0⟩ → S₁ = +1 (Even)';
  const a2Status =
    currentStep < 6
      ? '|0⟩ (idle)'
      : currentStep === 6 && activeSnap.blochLengths[4] < 0.99
        ? 'Entangled (mixed)'
        : activeSnap.ancilla2Prob1 > 0.5
          ? '|1⟩ → S₂ = −1 (Odd)'
          : '|0⟩ → S₂ = +1 (Even)';

  const a1Color =
    currentStep === 4 && activeSnap.blochLengths[3] < 0.99
      ? '#D97706'
      : currentStep >= 5 && activeSnap.ancilla1Prob1 > 0.5
        ? 'var(--danger)'
        : 'var(--success)';
  const a2Color =
    currentStep === 6 && activeSnap.blochLengths[4] < 0.99
      ? '#D97706'
      : currentStep >= 7 && activeSnap.ancilla2Prob1 > 0.5
        ? 'var(--danger)'
        : 'var(--success)';

  return (
    <section
      id="tab-qec"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">{t('nav.qec', 'Quantum Error Correction')}</h1>
        <p className="compare-subtitle">
          Simulate the 5-qubit Stabilizer &amp; Syndrome Extraction Circuit, explore the interactive d = 3 Rotated Surface Code ([[9, 1, 3]]) with hook-safe CNOT schedules &amp; MWPM homology checking, measure 3-qubit threshold curves via live Monte Carlo, and rescue subspace leakage (|1⟩ → |2⟩) with a Leakage Reduction Unit (LRU).
        </p>
      </div>

      <div className="adv-lab-layout">
        {/* Top Lab Mode Switcher */}
        <div className="qec-mode-bar" role="tablist" aria-label="Quantum Error Correction Lab Mode">
          <button
            type="button"
            role="tab"
            aria-selected={labMode === 'circuit'}
            className={`preset-btn qec-mode-btn${labMode === 'circuit' ? ' active' : ''}`}
            onClick={() => setLabMode('circuit')}
          >
            5-Qubit Syndrome Circuit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={labMode === 'surface'}
            className={`preset-btn qec-mode-btn${labMode === 'surface' ? ' active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setLabMode('surface');
            }}
          >
            d = 3 Surface Code &amp; Hook Errors
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={labMode === 'threshold'}
            className={`preset-btn qec-mode-btn${labMode === 'threshold' ? ' active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setLabMode('threshold');
            }}
          >
            3-Qubit Threshold &amp; Monte Carlo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={labMode === 'leakage'}
            className={`preset-btn qec-mode-btn${labMode === 'leakage' ? ' active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setLabMode('leakage');
            }}
          >
            Subspace Leakage &amp; LRU
          </button>
        </div>

        <LabMission
          missions={[
            {
              id: 'qec-syndrome-circuit',
              title: 'Run the 5-qubit Stabilizer & Syndrome Extraction Circuit',
              goal: 'On a superposition state (|+⟩ or |i⟩), inject a bit-flip error (X₁, X₂, or X₃) and run or step the 5-qubit circuit to Step 9 to restore 100% logical fidelity.',
              hint: 'Keep |+⟩ or |i⟩ selected, pick X₁/X₂/X₃ under Bit-Flip Noise, and press ▶ Play (or jump to Step 9 · Recover).',
              check: () =>
                labMode === 'circuit' &&
                Math.abs(Math.sin(theta)) > 0.7 &&
                errorQubit !== null &&
                currentStep === 9 &&
                activeSnap.dataFidelity > 0.999,
            },
            {
              id: 'qec-ancilla-disentangle',
              title: 'Watch ancilla a₁ entangle at Step 4 and disentangle at Step 5',
              goal: 'On a superposition state, visit Step 4 (CNOT q₁→a₁) to see ancilla a₁ become mixed, then advance to Step 5 (CNOT q₂→a₁) where a₁ snaps cleanly back to |0⟩ or |1⟩ without collapsing α or β.',
              hint: 'Click "S₁ (Entangle)" (Step 4) on the circuit bar, then click "S₁ (Done)" (Step 5) and watch the a₁ Bloch sphere!',
              check: () =>
                labMode === 'circuit' &&
                sawStep4Mixed &&
                currentStep >= 5 &&
                activeSnap.blochLengths[3] > 0.99,
            },
            {
              id: 'qec-surface-hook-safe',
              title: 'Break d = 3 with a non-hook-safe ancilla fault — then fix with Tomita–Svore scheduling',
              goal: 'Open the "d = 3 Surface Code & Hook Errors" tab, switch to the Non-Hook-Safe schedule, trigger a mid-cycle ancilla fault to observe a logical error, then switch back to Hook-Safe (Z/N) to restore R·E ∈ S.',
              hint: 'Switch to the d = 3 Surface Code tab, click "Non-Hook-Safe", click "⚡ X₁ ancilla", then switch to "Hook-Safe (Tomita–Svore Z/N)".',
              check: () => labMode === 'surface' && sawHookFailure && sawHookRescued,
            },
            {
              id: 'qec-threshold-curve',
              title: 'Compare ideal vs. noisy-circuit break-even thresholds',
              goal: 'Open the "3-Qubit Threshold & Monte Carlo" tab and inspect a noisy syndrome model (Phenomenological or Circuit-Level) to see how noisy ancillas and CNOTs lower p_th below 50%.',
              hint: 'Open the Threshold tab and click "Noisy Ancilla Readout" or "Noisy CNOTs & Readout".',
              check: () => labMode === 'threshold' && sawNoisyThreshold,
            },
            {
              id: 'qec-leakage-lru',
              title: 'Break standard QEC with leakage — then rescue with an LRU',
              goal: 'Switch to the "Subspace Leakage & LRU" lab on |+⟩ to see fidelity crash to 25%, then enable the Leakage Reduction Unit (LRU) and recover 100% fidelity.',
              hint: 'Open the Leakage & LRU tab above, enable the LRU checkbox, and click "Apply Recovery X".',
              check: () =>
                labMode === 'leakage' &&
                lruEnabled &&
                leakRecovered &&
                leakageOutcome.fidelity > 0.999,
            },
          ]}
          onReset={() => {
            setPlaying(false);
            setLabMode('circuit');
            setTheta(Math.PI / 2);
            setPhi(Math.PI / 2);
            setErrorQubit(0);
            setCurrentStep(0);
            setSawStep4Mixed(false);
            setSawHookFailure(false);
            setSawHookRescued(false);
            setSawNoisyThreshold(false);
            setLruEnabled(false);
            setLeakRecovered(false);
          }}
        />

        {/* Shared Logical Input & Noise Setup Card (for 5-Qubit Circuit & Leakage modes) */}
        {(labMode === 'circuit' || labMode === 'leakage') && (
        <div className="card">
          <div className="adv-two-grid" style={{ alignItems: 'center' }}>
            <div>
              <div className="card-title" style={{ marginBottom: 8 }}>
                Logical Input State{' '}
                <span style={{ textTransform: 'none' }}>|ψ⟩ = α|0⟩ + β|1⟩ on q₁</span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {LOGICAL_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className={`preset-btn${Math.abs(theta - p.theta) < 0.05 && Math.abs(phi - p.phi) < 0.05 ? ' active' : ''}`}
                    style={{ padding: '5px 12px', fontSize: '0.84rem' }}
                    onClick={() => selectLogical(p.theta, p.phi)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="slider-group">
                <div className="slider-row">
                  <span className="slider-sym">θ</span>
                  <input
                    type="range"
                    min="0"
                    max="314"
                    value={Math.round(theta * 100)}
                    onChange={(e) => selectLogical(Number(e.target.value) / 100, phi)}
                  />
                  <span className="slider-val">{Math.round((theta * 180) / Math.PI)}°</span>
                </div>
                <div className="slider-row">
                  <span className="slider-sym">φ</span>
                  <input
                    type="range"
                    min="0"
                    max="628"
                    value={Math.round(phi * 100)}
                    onChange={(e) => selectLogical(theta, Number(e.target.value) / 100)}
                  />
                  <span className="slider-val">{phiDeg}°</span>
                </div>
              </div>
            </div>

            {labMode === 'circuit' ? (
              <div>
                <div className="card-title" style={{ marginBottom: 8 }}>
                  Bit-Flip Noise Channel{' '}
                  <span style={{ textTransform: 'none' }}>E ∈ {'{'}I, X₁, X₂, X₃{'}'}</span>
                </div>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                  {ERROR_OPTIONS.map((opt) => (
                    <button
                      key={opt.short}
                      type="button"
                      className={`preset-btn${errorQubit === opt.value ? ' active' : ''}`}
                      style={
                        errorQubit === opt.value && opt.value !== null
                          ? { borderColor: '#C81E3A', color: '#C81E3A', padding: '6px 12px', fontSize: '0.82rem' }
                          : { padding: '6px 12px', fontSize: '0.82rem' }
                      }
                      onClick={() => selectError(opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '6px 11px', fontSize: '0.8rem' }}
                    onClick={() => {
                      const q = Math.floor(Math.random() * 3) as 0 | 1 | 2;
                      selectError(q);
                    }}
                  >
                    ⚡ Random X
                  </button>
                </div>
                <p className="bit-explainer" style={{ marginTop: 10, fontSize: '0.82rem' }}>
                  Pairwise stabilizers <strong>S₁ = Z₁Z₂</strong> and <strong>S₂ = Z₂Z₃</strong> commute ([S₁, S₂] = 0). Because X<sub>i</sub>Z<sub>i</sub> = −Z<sub>i</sub>X<sub>i</sub>, a bit flip anticommutes with every check touching qubit q<sub>i</sub>.
                </p>
              </div>
            ) : (
              <div>
                <div className="card-title" style={{ marginBottom: 8 }}>
                  Leakage Target Qubit (|1⟩ → |2⟩)
                </div>
                <div className="adv-three-grid">
                  {([0, 1, 2] as const).map((q) => {
                    const isErr = leakedQubit === q && !(leakRecovered && lruEnabled);
                    const isFixed = leakedQubit === q && leakRecovered && lruEnabled;
                    return (
                      <button
                        key={q}
                        type="button"
                        className={`qec-qubit-tile${isErr ? ' is-error' : isFixed ? ' is-fixed' : ''}`}
                        onClick={() => {
                          setLeakedQubit(q);
                          setLeakRecovered(false);
                        }}
                      >
                        <span className="qec-qubit-id">q{q + 1}</span>
                        <span className="qec-qubit-state">
                          {isErr ? (lruEnabled ? '↺ LRU → |0⟩' : '⚠ Leaked |2⟩') : isFixed ? '✓ Restored' : 'Clean'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            MODE 2: INTERACTIVE d = 3 ROTATED SURFACE CODE PATCH & HOOK ERRORS
            ════════════════════════════════════════════════════════════════ */}
        {labMode === 'surface' && (
          <SurfaceCodePatch
            onHookObservation={({ scheduleMode, isHomologicallyTrivial }) => {
              if (scheduleMode === 'non-hook-safe' && !isHomologicallyTrivial) {
                setSawHookFailure(true);
              }
              if (scheduleMode === 'hook-safe' && isHomologicallyTrivial) {
                setSawHookRescued(true);
              }
            }}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════
            MODE 3: 3-QUBIT BIT-FLIP THRESHOLD & MONTE CARLO CURVE EXPLORER
            ════════════════════════════════════════════════════════════════ */}
        {labMode === 'threshold' && (
          <QecThresholdExplorer
            onObservedThreshold={({ model }) => {
              if (model !== 'code-capacity') setSawNoisyThreshold(true);
            }}
          />
        )}

        {/* ════════════════════════════════════════════════════════════════
            MODE 1: 5-QUBIT ENCODING, STABILIZER CHECKS & SYNDROME CIRCUIT
            ════════════════════════════════════════════════════════════════ */}
        {labMode === 'circuit' && (
          <>
            <div className="card">
              <div className="adv-meter-header" style={{ marginBottom: 6 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>
                  Encoding, Stabilizer Checks, and Syndrome Extraction Circuit (5 Qubits)
                </div>
                <span className="adv-status-pill">
                  Click any gate or stage to inspect live
                </span>
              </div>

              <QecSyndromeCircuit
                steps={circuitSteps}
                currentStep={currentStep}
                errorQubit={errorQubit}
                onSelectStep={jumpToStep}
              />

              {/* Transport & Step Debugger Controls */}
              <div className="qec-transport-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="btn-run" onClick={togglePlay}>
                    {playing ? '⏸ Pause' : currentStep >= 9 ? '↻ Replay' : '▶ Play Circuit'}
                  </button>
                  <button
                    type="button"
                    className="circuit-stepper-btn"
                    disabled={currentStep <= 0}
                    onClick={() => jumpToStep(0)}
                    title="Step 0: Initial state"
                  >
                    ⏮
                  </button>
                  <button
                    type="button"
                    className="circuit-stepper-btn"
                    disabled={currentStep <= 0}
                    onClick={() => jumpToStep(currentStep - 1)}
                    title="Previous gate"
                  >
                    ◀
                  </button>
                  <span className="circuit-stepper-readout">
                    Step {currentStep} / 9
                  </span>
                  <button
                    type="button"
                    className="circuit-stepper-btn"
                    disabled={currentStep >= 9}
                    onClick={() => jumpToStep(currentStep + 1)}
                    title="Next gate"
                  >
                    ▶
                  </button>
                  <button
                    type="button"
                    className="circuit-stepper-btn"
                    disabled={currentStep >= 9}
                    onClick={() => jumpToStep(9)}
                    title="Final recovered state"
                  >
                    ⏭
                  </button>
                </div>

                <div className="qec-stage-pills">
                  {STAGE_JUMPS.map((j) => (
                    <button
                      key={j.step}
                      type="button"
                      className={`preset-btn${currentStep === j.step ? ' active' : ''}`}
                      style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                      onClick={() => jumpToStep(j.step)}
                    >
                      {j.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live 5-Qubit Statevector + Step Explanation + Fidelity/Syndrome Telemetry */}
            <div className="card">
              <div className="adv-meter-header" style={{ marginBottom: 8 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>
                  {activeSnap.title}
                </div>
                <span
                  className={`adv-status-pill${activeSnap.dataFidelity > 0.999 && currentStep >= 2 ? ' is-success' : ''}`}
                >
                  {activeSnap.gateLabel}
                </span>
              </div>

              <div className="math-formula-block">
                <MathTex display tex={activeSnap.latexFormula} />
              </div>

              <div style={{ marginTop: 10 }}>
                <Explainer html={activeSnap.explanation} />
              </div>

              <div className="adv-three-grid" style={{ marginTop: 12 }}>
                <div className="adv-stat-box">
                  <div className="adv-stat-label">Ancilla a₁ (S₁ = Z₁Z₂)</div>
                  <div className="adv-stat-val" style={{ fontSize: '0.96rem', color: a1Color }}>
                    {a1Status}
                  </div>
                  <div className="adv-stat-sub">
                    Bloch purity |r| = {activeSnap.blochLengths[3].toFixed(2)}
                  </div>
                </div>

                <div className="adv-stat-box">
                  <div className="adv-stat-label">Ancilla a₂ (S₂ = Z₂Z₃)</div>
                  <div className="adv-stat-val" style={{ fontSize: '0.96rem', color: a2Color }}>
                    {a2Status}
                  </div>
                  <div className="adv-stat-sub">
                    Bloch purity |r| = {activeSnap.blochLengths[4].toFixed(2)}
                  </div>
                </div>

                <div className="adv-stat-box">
                  <div className="adv-stat-label">
                    Data Fidelity{' '}
                    <span style={{ textTransform: 'none' }}>
                      F = ⟨ψ<sub>L</sub>|ρ<sub>data</sub>|ψ<sub>L</sub>⟩
                    </span>
                  </div>
                  <div
                    className="adv-stat-val"
                    style={{
                      fontSize: '1.05rem',
                      color: activeSnap.dataFidelity > 0.99 ? 'var(--success)' : 'var(--danger)',
                    }}
                  >
                    {(activeSnap.dataFidelity * 100).toFixed(1)}%
                  </div>
                  <div className="track" style={{ marginTop: 6 }}>
                    <div
                      className="fill"
                      style={{
                        width: `${activeSnap.dataFidelity * 100}%`,
                        background: activeSnap.dataFidelity > 0.99 ? 'var(--success)' : 'var(--danger)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 5 Per-Qubit Reduced Bloch Spheres: Data (q1, q2, q3) vs Ancillas (a1, a2) */}
            <div className="card">
              <div className="card-title" style={{ marginBottom: 10 }}>
                Live 5-Qubit Reduced Bloch Spheres — Watch Ancillas Entangle (Steps 4, 6) &amp; Disentangle (Steps 5, 7)
              </div>
              <div className="qec-bloch-strip">
                <div className="qec-register-group">
                  <div className="qec-register-title">Data Register (Logical Codeword)</div>
                  <div className="qec-register-spheres">
                    {([0, 1, 2] as const).map((i) => {
                      const vec = activeSnap.bloch[i];
                      const lbl = blochVectorLabel(vec.x, vec.y, vec.z);
                      return (
                        <div className="qec-sphere-item" key={`data-${i}`}>
                          <span className="qec-sphere-name">q{i + 1}</span>
                          <BlochSphere
                            id={`bloch-qec-q${i + 1}`}
                            width={132}
                            height={132}
                            vector={vec}
                            label=""
                            ariaLabel={`Data qubit q${i + 1} reduced Bloch sphere: ${lbl}`}
                          />
                          <span className="qec-sphere-tag">{lbl}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="qec-register-group qec-register-group--anc">
                  <div className="qec-register-title" style={{ color: '#0E7C66' }}>
                    Syndrome Ancillas (Parity Readout)
                  </div>
                  <div className="qec-register-spheres">
                    {([3, 4] as const).map((i) => {
                      const vec = activeSnap.bloch[i];
                      const lbl = blochVectorLabel(vec.x, vec.y, vec.z);
                      const ancIdx = i - 2;
                      return (
                        <div className="qec-sphere-item" key={`anc-${ancIdx}`}>
                          <span className="qec-sphere-name" style={{ color: '#0E7C66' }}>
                            a{ancIdx} (S{ancIdx})
                          </span>
                          <BlochSphere
                            id={`bloch-qec-a${ancIdx}`}
                            width={132}
                            height={132}
                            vector={vec}
                            label=""
                            vectorColor="#0E7C66"
                            ariaLabel={`Ancilla qubit a${ancIdx} reduced Bloch sphere: ${lbl}`}
                          />
                          <span className="qec-sphere-tag">{lbl}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Syndrome Lookup Table + Runnable Qiskit Export */}
            <div className="adv-two-grid">
              <div className="card">
                <div className="card-title">Syndrome Lookup Table (Click Any Row to Test)</div>
                <table className="qec-syndrome-table">
                  <thead>
                    <tr>
                      <th>Error E</th>
                      <th>S₁ = Z₁Z₂</th>
                      <th>S₂ = Z₂Z₃</th>
                      <th>(m₁, m₂)</th>
                      <th>Recovery R</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SYNDROME_ROWS.map((row) => (
                      <tr
                        key={row.bits}
                        className={errorQubit === row.err ? 'is-active' : undefined}
                        onClick={() => selectError(row.err)}
                      >
                        <td>{row.errorLabel}</td>
                        <td style={{ color: row.s1 === '−1' ? 'var(--danger)' : 'var(--success)' }}>{row.s1}</td>
                        <td style={{ color: row.s2 === '−1' ? 'var(--danger)' : 'var(--success)' }}>{row.s2}</td>
                        <td>{row.bits}</td>
                        <td>{row.recovery}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="bit-explainer" style={{ marginTop: 10, fontSize: '0.82rem' }}>
                  Unlike a 3-qubit Toffoli decoder (which un-encodes back onto 1 qubit), measuring ancillas <strong>a₁, a₂</strong> keeps the logical state continuously protected in α|000⟩ + β|111⟩ across repeated QEC cycles.
                </p>
              </div>

              <div className="card">
                <div className="adv-meter-header" style={{ marginBottom: 8 }}>
                  <div className="card-title" style={{ marginBottom: 0 }}>
                    Runnable 5-Qubit Qiskit Code
                  </div>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                    onClick={copyQiskit}
                  >
                    {copiedCode ? 'Copied ✓' : 'Copy Python'}
                  </button>
                </div>
                <pre className="qec-code-pre">{qiskitCode}</pre>
              </div>
            </div>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════
            MODE 2: SUBSPACE LEAKAGE (|1⟩→|2⟩) & LEAKAGE REDUCTION UNIT LAB
            ════════════════════════════════════════════════════════════════ */}
        {labMode === 'leakage' && (
          <>
            <div className="card">
              <div className="card-title">Encoded / Leaked Logical State</div>
              <div className="math-formula-block">
                <MathTex display tex={leakageFormulaTex} />
              </div>
            </div>

            <div className="adv-two-grid">
              <div className="card">
                <div className="card-title">Leakage Reduction Unit (LRU) Controls</div>
                <label className="noise-echo-toggle" style={{ marginTop: 6 }}>
                  <input
                    type="checkbox"
                    checked={lruEnabled}
                    onChange={(e) => {
                      setLruEnabled(e.target.checked);
                      setLeakRecovered(false);
                    }}
                  />
                  <span>Enable Leakage Reduction Unit (LRU: reset |2⟩ → |0⟩ before syndrome check)</span>
                </label>

                <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      const q = Math.floor(Math.random() * 3) as 0 | 1 | 2;
                      setLeakedQubit(q);
                      setLeakRecovered(false);
                    }}
                  >
                    ⚡ Leak random qubit
                  </button>
                  <button
                    type="button"
                    className="btn-run"
                    disabled={leakRecovered && lruEnabled}
                    onClick={() => setLeakRecovered(true)}
                  >
                    {!lruEnabled
                      ? 'Attempt Standard X Recovery (Fails!)'
                      : `Apply Recovery X on q${leakedQubit + 1}`}
                  </button>
                </div>
              </div>

              <div className="card">
                <div className="card-title">Syndrome Readout &amp; Logical Fidelity</div>
                <div className="adv-two-grid" style={{ marginTop: 8 }}>
                  <div className="adv-stat-box">
                    <div className="adv-stat-label">Syndrome Z₁Z₂</div>
                    <div
                      className="adv-stat-val"
                      style={{ color: leakageOutcome.z0z1Label.startsWith('+1') ? 'var(--success)' : 'var(--danger)' }}
                    >
                      {leakageOutcome.z0z1Label}
                    </div>
                  </div>
                  <div className="adv-stat-box">
                    <div className="adv-stat-label">Syndrome Z₂Z₃</div>
                    <div
                      className="adv-stat-val"
                      style={{ color: leakageOutcome.z1z2Label.startsWith('+1') ? 'var(--success)' : 'var(--danger)' }}
                    >
                      {leakageOutcome.z1z2Label}
                    </div>
                  </div>
                </div>
                <div className="adv-stat-box" style={{ marginTop: 10 }}>
                  <div className="adv-stat-label">
                    Logical State Fidelity F = |⟨ψ<sub>encoded</sub>|ψ<sub>now</sub>⟩|²
                  </div>
                  <div
                    className="adv-stat-val"
                    style={{ color: leakageOutcome.fidelity > 0.99 ? 'var(--success)' : 'var(--danger)' }}
                  >
                    {(leakageOutcome.fidelity * 100).toFixed(1)}%
                  </div>
                  <div className="track" style={{ marginTop: 8 }}>
                    <div
                      className="fill"
                      style={{
                        width: `${leakageOutcome.fidelity * 100}%`,
                        background: leakageOutcome.fidelity > 0.99 ? 'var(--success)' : 'var(--danger)',
                      }}
                    />
                  </div>
                </div>
                <p className="bit-explainer" style={{ marginTop: 10, fontSize: '0.84rem' }}>
                  {!lruEnabled
                    ? `Why QEC failed: q${leakedQubit + 1} escaped {|0⟩,|1⟩} into |2⟩. Standard Pauli-X gates cannot act on |2⟩, leaving ${(leakageOutcome.residualLeakage * 100).toFixed(0)}% trapped outside the code space (F = |α|⁴ = ${(leakageOutcome.fidelity * 100).toFixed(1)}%). Enable the LRU to convert leakage back into a correctable bit flip!`
                    : `LRU Rescued: Resetting |2⟩ → |0⟩ on q${leakedQubit + 1} mapped the uncorrectable leakage back into the 2D code space as a clean X-error, letting Z₁Z₂ and Z₂Z₃ restore 100% logical fidelity!`}
                </p>
              </div>
            </div>
          </>
        )}

        <InteractiveEquation
          parts={[
            { kind: 'static', tex: '|\\psi_L\\rangle =' },
            {
              kind: 'term',
              term: {
                id: 'alpha',
                tex: '\\alpha',
                label: 'Amplitude α = cos(θ/2)',
                liveValue: alphaMag,
                explanation: 'Parity checks S₁ = Z₁Z₂ and S₂ = Z₂Z₃ compare neighboring qubits without ever learning whether the logical state is |000⟩ or |111⟩ — so α stays intact.',
                accent: 'var(--zero)',
              },
            },
            {
              kind: 'term',
              term: {
                id: 'zero-l',
                tex: '|000\\rangle',
                label: 'Logical |0_L⟩ codeword',
                explanation: 'Three physical qubits redundantly encoding logical 0. Flipping any single qubit moves it to a unique syndrome subspace.',
                accent: 'var(--mm-phenomena)',
              },
            },
            { kind: 'static', tex: '+' },
            {
              kind: 'term',
              term: {
                id: 'beta',
                tex: '\\beta',
                label: 'Complex amplitude β = e^(iφ)sin(θ/2)',
                liveValue: `${betaMag} · e^(i${phiDeg}°)`,
                explanation: 'Because the recovery X gate flips both branches simultaneously, the relative phase φ between α and β survives untouched.',
                accent: 'var(--mm-protocols)',
              },
            },
            {
              kind: 'term',
              term: {
                id: 'one-l',
                tex: '|111\\rangle',
                label: 'Logical |1_L⟩ codeword',
                explanation: 'Three physical qubits encoding logical 1 — orthogonal to |000⟩ at Hamming distance 3, allowing single-bit error correction.',
                accent: 'var(--one)',
              },
            },
          ]}
        />
      </div>

      <LessonEmbed id="qec" />
    </section>
  );
}
