import { useMemo, useState } from 'react';
import {
  applyRecovery,
  encodeLogicalQubit,
  injectBitFlip,
  measureSyndrome,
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
  const [flippedQubit, setFlippedQubit] = useState<0 | 1 | 2 | null>(null);
  const [recovered, setRecovered] = useState(false);

  const encoded = useMemo(() => encodeLogicalQubit(theta, phi), [theta, phi]);
  const noisy = useMemo(
    () => (flippedQubit === null ? encoded : injectBitFlip(encoded, flippedQubit)),
    [encoded, flippedQubit],
  );
  const syndrome = useMemo(() => measureSyndrome(noisy), [noisy]);
  const finalState = useMemo(
    () => (recovered ? applyRecovery(noisy, syndrome.diagnosedQubit) : noisy),
    [noisy, recovered, syndrome.diagnosedQubit],
  );
  const fidelity = useMemo(() => stateFidelity(encoded, finalState), [encoded, finalState]);
  const alphaMag = Math.cos(theta / 2).toFixed(2);
  const betaMag = Math.sin(theta / 2).toFixed(2);
  const phiDeg = Math.round((phi * 180) / Math.PI);

  function selectLogical(nt: number, np: number) {
    setTheta(nt);
    setPhi(np);
    setFlippedQubit(null);
    setRecovered(false);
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

  return (
    <section
      id="tab-qec"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">{t('nav.qec', 'Quantum Error Correction')}</h1>
        <p className="compare-subtitle">
          Protect a fragile logical superposition across 3 physical qubits. Inject a bit-flip error, read parity syndromes Z₀Z₁ and Z₁Z₂ without collapsing the state, and restore 100% fidelity.
        </p>
      </div>

      <div className="adv-lab-layout">
        <LabMission
          missions={[
            {
              id: 'qec-recover-flip',
              title: 'Detect and correct a physical bit flip',
              goal: 'Inject a bit-flip (X) error on any physical qubit, inspect the parity syndrome, and click "Apply Recovery Gate" to restore 100% fidelity.',
              hint: 'Click Q0, Q1, or Q2 (or "Inject random X error"), then click "Apply Recovery Gate".',
              check: () => flippedQubit !== null && recovered && fidelity > 0.999,
            },
            {
              id: 'qec-protect-superposition',
              title: 'Preserve a complex superposition through noise',
              goal: 'Encode |i⟩ (or any superposition with phase φ ≠ 0), inject an X error, and recover the exact logical state at 100% fidelity without collapsing α or β.',
              hint: 'Click the |i⟩ preset, flip any physical qubit, and apply the syndrome recovery gate.',
              check: () =>
                Math.abs(Math.sin(theta)) > 0.7 &&
                phiDeg > 20 &&
                flippedQubit !== null &&
                recovered &&
                fidelity > 0.999,
            },
          ]}
          onReset={() => selectLogical(Math.PI / 2, 0)}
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
            <MathTex display tex={finalState.getLatexFormula()} />
          </div>
        </div>

        <div className="adv-two-grid">
          <div className="card">
            <div className="card-title">2. Physical Noise Channel — Click a Qubit to Flip (X)</div>
            <div className="adv-three-grid" style={{ marginTop: 10 }}>
              {([0, 1, 2] as const).map((q) => {
                const isFlipped = flippedQubit === q && !recovered;
                return (
                  <button
                    key={q}
                    type="button"
                    className={`qec-qubit-tile${isFlipped ? ' is-error' : recovered && flippedQubit === q ? ' is-fixed' : ''}`}
                    onClick={() => triggerFlip(q)}
                  >
                    <span className="qec-qubit-id">Q{q}</span>
                    <span className="qec-qubit-state">
                      {isFlipped ? '✕ Bit Flipped' : recovered && flippedQubit === q ? '✓ Restored' : 'Clean'}
                    </span>
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn-secondary" onClick={injectRandomFlip}>
                ⚡ Inject random X error
              </button>
              <button
                type="button"
                className="btn-run"
                disabled={flippedQubit === null || recovered}
                onClick={() => setRecovered(true)}
              >
                {syndrome.diagnosedQubit !== null
                  ? `Apply Recovery X on Q${syndrome.diagnosedQubit}`
                  : 'No Error to Fix'}
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">3. Non-Destructive Parity Syndrome & Fidelity</div>
            <div className="adv-two-grid" style={{ marginTop: 8 }}>
              <div className="adv-stat-box">
                <div className="adv-stat-label">Syndrome Z₀Z₁</div>
                <div className="adv-stat-val" style={{ color: syndrome.z0z1 === -1 && !recovered ? 'var(--danger)' : 'var(--success)' }}>
                  {recovered || syndrome.z0z1 === 1 ? '+1 (Even)' : '−1 (Odd)'}
                </div>
              </div>
              <div className="adv-stat-box">
                <div className="adv-stat-label">Syndrome Z₁Z₂</div>
                <div className="adv-stat-val" style={{ color: syndrome.z1z2 === -1 && !recovered ? 'var(--danger)' : 'var(--success)' }}>
                  {recovered || syndrome.z1z2 === 1 ? '+1 (Even)' : '−1 (Odd)'}
                </div>
              </div>
            </div>
            <div className="adv-stat-box" style={{ marginTop: 10 }}>
              <div className="adv-stat-label">Logical State Fidelity F = |⟨ψ_encoded|ψ_now⟩|²</div>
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
