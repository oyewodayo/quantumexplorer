import { useMemo, useState } from 'react';
import {
  applyRecovery,
  encodeLogicalQubit,
  injectBitFlip,
  measureSyndrome,
  simulateLeakageInQec,
  stateFidelity,
} from '../../core/qec.ts';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import InteractiveEquation from '../InteractiveEquation.tsx';
import LabMission from '../LabMission.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import MathTex from '../MathTex.tsx';

const LOGICAL_PRESETS = [
  { label: '|+⟩', theta: Math.PI / 2, phi: 0 },
  { label: '|i⟩', theta: Math.PI / 2, phi: Math.PI / 2 },
  { label: '|0⟩', theta: 0, phi: 0 },
  { label: '|1⟩', theta: Math.PI, phi: 0 },
];

export default function QecTab() {
  const { t } = useI18n();
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'qec';

  const [theta, setTheta] = useState(Math.PI / 2);
  const [phi, setPhi] = useState(0);
  const [errorMode, setErrorMode] = useState<'pauli-x' | 'leakage'>('pauli-x');
  const [flippedQubit, setFlippedQubit] = useState<0 | 1 | 2 | null>(null);
  const [lruEnabled, setLruEnabled] = useState(false);
  const [recovered, setRecovered] = useState(false);

  const encoded = useMemo(() => encodeLogicalQubit(theta, phi), [theta, phi]);
  const noisy = useMemo(
    () => (flippedQubit === null || errorMode === 'leakage' ? encoded : injectBitFlip(encoded, flippedQubit)),
    [encoded, flippedQubit, errorMode],
  );
  const syndrome = useMemo(() => measureSyndrome(noisy), [noisy]);
  const finalState = useMemo(
    () => (recovered && errorMode === 'pauli-x' ? applyRecovery(noisy, syndrome.diagnosedQubit) : noisy),
    [noisy, recovered, syndrome.diagnosedQubit, errorMode],
  );

  const leakageOutcome = useMemo(
    () =>
      errorMode === 'leakage' && flippedQubit !== null
        ? simulateLeakageInQec(theta, flippedQubit, lruEnabled, recovered)
        : null,
    [errorMode, flippedQubit, theta, lruEnabled, recovered],
  );

  const fidelity = useMemo(() => {
    if (leakageOutcome) return leakageOutcome.fidelity;
    return stateFidelity(encoded, finalState);
  }, [encoded, finalState, leakageOutcome]);

  const alphaMag = Math.cos(theta / 2).toFixed(2);
  const betaMag = Math.sin(theta / 2).toFixed(2);
  const phiDeg = Math.round((phi * 180) / Math.PI);

  const formulaTex = useMemo(() => {
    if (errorMode === 'leakage' && flippedQubit !== null) {
      if (!lruEnabled) {
        const ketLeak = flippedQubit === 0 ? '|211\\rangle' : flippedQubit === 1 ? '|121\\rangle' : '|112\\rangle';
        return `|\\psi_{\\text{leaked}}\\rangle = ${alphaMag}|000\\rangle + ${betaMag}\\,${ketLeak} \\quad (\\text{outside } \\{|0\\rangle,|1\\rangle\\}^3)`;
      }
      if (!recovered) {
        const ketReset = flippedQubit === 0 ? '|011\\rangle' : flippedQubit === 1 ? '|101\\rangle' : '|110\\rangle';
        return `|\\psi_{\\text{LRU}}\\rangle = ${alphaMag}|000\\rangle + ${betaMag}\\,${ketReset} \\quad (|2\\rangle \\to |0\\rangle\\text{ converted to X error})`;
      }
    }
    return finalState.getLatexFormula();
  }, [errorMode, flippedQubit, lruEnabled, recovered, alphaMag, betaMag, finalState]);

  function selectLogical(nt: number, np: number) {
    setTheta(nt);
    setPhi(np);
    setFlippedQubit(null);
    setRecovered(false);
  }

  function switchErrorMode(mode: 'pauli-x' | 'leakage') {
    setErrorMode(mode);
    setRecovered(false);
    if (mode === 'leakage' && flippedQubit === null) {
      setFlippedQubit(1);
    }
  }

  function triggerFlip(q: 0 | 1 | 2) {
    setFlippedQubit((cur) => (cur === q ? null : q));
    setRecovered(false);
  }

  function injectRandomFlip() {
    const q = Math.floor(Math.random() * 3) as 0 | 1 | 2;
    setFlippedQubit(q);
    setRecovered(false);
  }

  const z0z1Text = leakageOutcome
    ? leakageOutcome.z0z1Label
    : recovered || syndrome.z0z1 === 1
      ? '+1 (Even)'
      : '−1 (Odd)';
  const z1z2Text = leakageOutcome
    ? leakageOutcome.z1z2Label
    : recovered || syndrome.z1z2 === 1
      ? '+1 (Even)'
      : '−1 (Odd)';

  const z0z1Ok = z0z1Text.startsWith('+1');
  const z1z2Ok = z1z2Text.startsWith('+1');

  return (
    <section
      id="tab-qec"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">{t('nav.qec', 'Quantum Error Correction')}</h1>
        <p className="compare-subtitle">
          Protect a fragile logical superposition across 3 physical qubits. Compare correctable Pauli-X bit flips against uncorrectable subspace leakage (|1⟩ → |2⟩)—and see how a Leakage Reduction Unit (LRU) restores fault tolerance.
        </p>
      </div>

      <div className="adv-lab-layout">
        <LabMission
          missions={[
            {
              id: 'qec-recover-flip',
              title: 'Detect and correct a physical bit flip',
              goal: 'In Pauli-X mode, inject a bit-flip error on any physical qubit and apply syndrome recovery to restore 100% fidelity.',
              hint: 'Select "Pauli-X Bit Flip", click Q0/Q1/Q2, then click "Apply Recovery X".',
              check: () => errorMode === 'pauli-x' && flippedQubit !== null && recovered && fidelity > 0.999,
            },
            {
              id: 'qec-protect-superposition',
              title: 'Preserve a complex superposition through noise',
              goal: 'Encode |i⟩ (φ ≠ 0), inject a Pauli-X error, and recover the exact logical state at 100% fidelity without collapsing α or β.',
              hint: 'Click the |i⟩ preset, flip any physical qubit in Pauli-X mode, and apply recovery.',
              check: () =>
                errorMode === 'pauli-x' &&
                Math.abs(Math.sin(theta)) > 0.7 &&
                phiDeg > 20 &&
                flippedQubit !== null &&
                recovered &&
                fidelity > 0.999,
            },
            {
              id: 'qec-leakage-lru',
              title: 'Break standard QEC with leakage — then rescue with an LRU',
              goal: 'Switch to "Subspace Leakage (|1⟩→|2⟩)" on |+⟩ to see fidelity crash to 25%, then enable the Leakage Reduction Unit (LRU) and recover 100% fidelity.',
              hint: 'Toggle "Subspace Leakage |2⟩", enable the LRU checkbox, and click "Apply Recovery X".',
              check: () =>
                errorMode === 'leakage' &&
                flippedQubit !== null &&
                lruEnabled &&
                recovered &&
                fidelity > 0.999,
            },
          ]}
          onReset={() => {
            setErrorMode('pauli-x');
            setLruEnabled(false);
            selectLogical(Math.PI / 2, 0);
          }}
        />

        <div className="card">
          <div className="card-title">1. Encode Logical Qubit into 3 Physical Qubits</div>
          <div className="adv-meter-header">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {LOGICAL_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`preset-btn${Math.abs(theta - p.theta) < 0.05 && Math.abs(phi - p.phi) < 0.05 ? ' active' : ''}`}
                  style={{ padding: '6px 12px', fontSize: '0.84rem' }}
                  onClick={() => selectLogical(p.theta, p.phi)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="slider-group" style={{ minWidth: 240, flex: '1 1 240px', maxWidth: 360 }}>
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

          <div className="math-formula-block" style={{ marginTop: 12 }}>
            <MathTex display tex={formulaTex} />
          </div>
        </div>

        <div className="adv-two-grid">
          <div className="card">
            <div className="card-title">2. Physical Noise Channel — Pauli Error vs. Leakage</div>
            <div className="hw-pill-row" style={{ marginTop: 6, marginBottom: 10 }}>
              <button
                type="button"
                className={`hw-pill${errorMode === 'pauli-x' ? ' is-active' : ''}`}
                style={errorMode === 'pauli-x' ? { borderColor: '#2563EB', color: '#2563EB' } : undefined}
                onClick={() => switchErrorMode('pauli-x')}
              >
                Pauli-X Bit Flip (In-Subspace)
              </button>
              <button
                type="button"
                className={`hw-pill${errorMode === 'leakage' ? ' is-active' : ''}`}
                style={errorMode === 'leakage' ? { borderColor: '#C81E3A', color: '#C81E3A' } : undefined}
                onClick={() => switchErrorMode('leakage')}
              >
                Subspace Leakage |1⟩ → |2⟩
              </button>
            </div>

            <div className="adv-three-grid" style={{ marginTop: 8 }}>
              {([0, 1, 2] as const).map((q) => {
                const isErr = flippedQubit === q && !(recovered && (errorMode === 'pauli-x' || lruEnabled));
                const isFixed = flippedQubit === q && recovered && (errorMode === 'pauli-x' || lruEnabled);
                return (
                  <button
                    key={q}
                    type="button"
                    className={`qec-qubit-tile${isErr ? ' is-error' : isFixed ? ' is-fixed' : ''}`}
                    onClick={() => triggerFlip(q)}
                  >
                    <span className="qec-qubit-id">Q{q}</span>
                    <span className="qec-qubit-state">
                      {isErr
                        ? errorMode === 'leakage'
                          ? lruEnabled
                            ? '↺ LRU → |0⟩'
                            : '⚠ Leaked |2⟩'
                          : '✕ Bit Flipped'
                        : isFixed
                          ? '✓ Restored'
                          : 'Clean'}
                    </span>
                  </button>
                );
              })}
            </div>

            {errorMode === 'leakage' && (
              <label className="noise-echo-toggle" style={{ marginTop: 10 }}>
                <input
                  type="checkbox"
                  checked={lruEnabled}
                  onChange={(e) => {
                    setLruEnabled(e.target.checked);
                    setRecovered(false);
                  }}
                />
                <span>Enable Leakage Reduction Unit (LRU: reset |2⟩ → |0⟩ before syndrome check)</span>
              </label>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn-secondary" onClick={injectRandomFlip}>
                {errorMode === 'leakage' ? '⚡ Leak random qubit' : '⚡ Inject random X error'}
              </button>
              <button
                type="button"
                className="btn-run"
                disabled={flippedQubit === null || (recovered && (errorMode === 'pauli-x' || lruEnabled))}
                onClick={() => setRecovered(true)}
              >
                {errorMode === 'leakage' && !lruEnabled
                  ? 'Attempt Standard X Recovery (Fails!)'
                  : flippedQubit !== null
                    ? `Apply Recovery X on Q${errorMode === 'leakage' ? flippedQubit : (syndrome.diagnosedQubit ?? flippedQubit)}`
                    : 'No Error to Fix'}
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">3. Non-Destructive Parity Syndrome &amp; Fidelity</div>
            <div className="adv-two-grid" style={{ marginTop: 8 }}>
              <div className="adv-stat-box">
                <div className="adv-stat-label">Syndrome Z₀Z₁</div>
                <div className="adv-stat-val" style={{ color: z0z1Ok ? 'var(--success)' : 'var(--danger)' }}>
                  {z0z1Text}
                </div>
              </div>
              <div className="adv-stat-box">
                <div className="adv-stat-label">Syndrome Z₁Z₂</div>
                <div className="adv-stat-val" style={{ color: z1z2Ok ? 'var(--success)' : 'var(--danger)' }}>
                  {z1z2Text}
                </div>
              </div>
            </div>
            <div className="adv-stat-box" style={{ marginTop: 10 }}>
              <div className="adv-stat-label">
                Logical State Fidelity F = |⟨ψ<sub>encoded</sub>|ψ<sub>now</sub>⟩|²
              </div>
              <div className="adv-stat-val" style={{ color: fidelity > 0.99 ? 'var(--success)' : 'var(--danger)' }}>
                {(fidelity * 100).toFixed(1)}%
              </div>
              <div className="track" style={{ marginTop: 8 }}>
                <div
                  className="fill"
                  style={{
                    width: `${fidelity * 100}%`,
                    background: fidelity > 0.99 ? 'var(--success)' : 'var(--danger)',
                  }}
                />
              </div>
            </div>
            {errorMode === 'leakage' && flippedQubit !== null && (
              <p className="bit-explainer" style={{ marginTop: 10, fontSize: '0.84rem' }}>
                {!lruEnabled
                  ? `Why QEC failed: Q${flippedQubit} escaped {|0⟩,|1⟩} into |2⟩. Standard Pauli-X gates cannot act on |2⟩, leaving ${(leakageOutcome!.residualLeakage * 100).toFixed(0)}% trapped outside the code space (F = |α|⁴ = ${(fidelity * 100).toFixed(1)}%). Enable the LRU to convert leakage back into a correctable bit flip!`
                  : `LRU Rescued: Resetting |2⟩ → |0⟩ on Q${flippedQubit} mapped the uncorrectable leakage back into the 2D code space as a clean X-error, letting Z₀Z₁ and Z₁Z₂ restore 100% logical fidelity!`}
              </p>
            )}
          </div>
        </div>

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
                explanation: 'Parity checks Z₀Z₁ and Z₁Z₂ compare neighboring qubits without ever learning whether the logical state is |000⟩ or |111⟩ — so α stays intact.',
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
