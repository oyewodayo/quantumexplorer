import { useEffect, useMemo, useState } from 'react';
import {
  evaluateH2VqeEnergy,
  evaluateH2VqePoint,
  exactH2Spectrum,
  H2_HAMILTONIAN_R075,
  runVqeGradientDescent,
  simulateQpe,
  type VqeTrajectoryPoint,
} from '../../core/algorithms.ts';
import { C } from '../../core/complex.ts';
import { useNav } from '../../hooks/useNav.ts';
import Explainer from '../Explainer.tsx';
import LabMission from '../LabMission.tsx';
import MathTex from '../MathTex.tsx';

const QPE_PRESETS: Array<{ label: string; phi: number }> = [
  { label: 'T gate (1/8)', phi: 0.125 },
  { label: 'S gate (1/4)', phi: 0.25 },
  { label: 'Z gate (1/2)', phi: 0.5 },
  { label: '5/8 (0.625)', phi: 0.625 },
  { label: 'Non-dyadic (1/3)', phi: 1 / 3 },
];

// Maps normalized energy t ∈ [0, 1] (0 = lowest FCI ground energy, 1 = highest energy) to a clean perceptually ordered palette
function heatColor(t: number): string {
  const c = Math.max(0, Math.min(1, t));
  if (c < 0.35) {
    const u = c / 0.35;
    const r = Math.round(14 + u * 23);
    const g = Math.round(124 - u * 25);
    const b = Math.round(102 + u * 133);
    return `rgb(${r},${g},${b})`;
  }
  if (c < 0.7) {
    const u = (c - 0.35) / 0.35;
    const r = Math.round(37 + u * 180);
    const g = Math.round(99 + u * 20);
    const b = Math.round(235 - u * 229);
    return `rgb(${r},${g},${b})`;
  }
  const u = (c - 0.7) / 0.3;
  const r = Math.round(217 - u * 17);
  const g = Math.round(119 - u * 89);
  const b = Math.round(6 + u * 52);
  return `rgb(${r},${g},${b})`;
}

export default function AlgorithmsTab() {
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'algorithms';

  const [mode, setMode] = useState<'qpe' | 'vqe'>('qpe');

  // ── QPE state ──
  const [nCounting, setNCounting] = useState<3 | 4>(3);
  const [truePhase, setTruePhase] = useState(0.125); // T gate default
  const [qpeStep, setQpeStep] = useState(5); // final QFT† readout
  const [qpePlaying, setQpePlaying] = useState(false);

  // ── VQE state ──
  const [theta1, setTheta1] = useState(1.65);
  const [theta2, setTheta2] = useState(1.2);
  const [depolNoise, setDepolNoise] = useState(0);
  const [vqeTraj, setVqeTraj] = useState<VqeTrajectoryPoint[]>([]);

  const qpeRes = useMemo(() => simulateQpe(nCounting, truePhase), [nCounting, truePhase]);
  const safeQpeStep = Math.min(qpeStep, qpeRes.steps.length - 1);
  const activeQpe = qpeRes.steps[safeQpeStep];

  useEffect(() => {
    if (!isActive || !qpePlaying || mode !== 'qpe') return undefined;
    if (safeQpeStep >= qpeRes.steps.length - 1) {
      const stopId = window.setTimeout(() => setQpePlaying(false), 0);
      return () => window.clearTimeout(stopId);
    }
    const id = window.setTimeout(() => {
      setQpeStep((s) => Math.min(qpeRes.steps.length - 1, s + 1));
    }, 900);
    return () => window.clearTimeout(id);
  }, [isActive, qpePlaying, mode, safeQpeStep, qpeRes.steps.length]);

  const h2Spec = useMemo(() => exactH2Spectrum(), []);
  const vqePoint = useMemo(
    () => evaluateH2VqePoint(theta1, theta2, depolNoise),
    [theta1, theta2, depolNoise]
  );

  // Precompute 28×28 energy heatmap over [-π, π] × [-π, π]
  const GRID_N = 28;
  const heatmap = useMemo(() => {
    const cells: Array<{ i: number; j: number; energy: number }> = [];
    let minE = Infinity;
    let maxE = -Infinity;
    for (let j = 0; j < GRID_N; j++) {
      const t2 = Math.PI - ((j + 0.5) / GRID_N) * 2 * Math.PI;
      for (let i = 0; i < GRID_N; i++) {
        const t1 = -Math.PI + ((i + 0.5) / GRID_N) * 2 * Math.PI;
        const e = evaluateH2VqeEnergy(t1, t2, depolNoise);
        if (e < minE) minE = e;
        if (e > maxE) maxE = e;
        cells.push({ i, j, energy: e });
      }
    }
    return { cells, minE, maxE };
  }, [depolNoise]);

  const chemErrHa = Math.abs(vqePoint.noisyEnergyHa - h2Spec.groundEnergyHa);
  const withinChemAcc = chemErrHa <= H2_HAMILTONIAN_R075.chemicalAccuracyHa;

  function runGradientDescent() {
    const traj = runVqeGradientDescent(theta1, theta2, 28, 0.45, depolNoise);
    setVqeTraj(traj);
    const last = traj[traj.length - 1];
    setTheta1(last.theta1);
    setTheta2(last.theta2);
  }

  // Heatmap SVG coordinate helpers
  const hmSize = 316;
  const hmPad = 36;
  const hmInner = hmSize - hmPad * 2;
  const mapT1 = (t1: number) => hmPad + ((t1 + Math.PI) / (2 * Math.PI)) * hmInner;
  const mapT2 = (t2: number) => hmPad + ((Math.PI - t2) / (2 * Math.PI)) * hmInner;
  const cellPx = hmInner / GRID_N;

  function handleHeatmapClick(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xSvg = ((e.clientX - rect.left) / rect.width) * hmSize;
    const ySvg = ((e.clientY - rect.top) / rect.height) * hmSize;
    const u = Math.max(0, Math.min(1, (xSvg - hmPad) / hmInner));
    const v = Math.max(0, Math.min(1, (ySvg - hmPad) / hmInner));
    const nextT1 = -Math.PI + u * 2 * Math.PI;
    const nextT2 = Math.PI - v * 2 * Math.PI;
    setTheta1(nextT1);
    setTheta2(nextT2);
    setVqeTraj([]);
  }

  return (
    <section
      id="tab-algorithms"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">Quantum Algorithms Lab: QFT / QPE &amp; 2-Qubit VQE</h1>
        <p className="compare-subtitle">
          Step through controlled-U<sup>2<sup>k</sup></sup> phase kickback and inverse Quantum Fourier Transform (QFT†) readout, then optimize a 2-qubit variational ansatz on the published H₂ molecular Hamiltonian to reach chemical accuracy and observe noise-induced barren plateaus.
        </p>
      </div>

      <div className="adv-lab-layout">
        {/* Top Mode Switcher */}
        <div className="qec-mode-bar" role="tablist" aria-label="Quantum Algorithm Lab Mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'qpe'}
            className={`preset-btn qec-mode-btn${mode === 'qpe' ? ' active' : ''}`}
            onClick={() => setMode('qpe')}
          >
            QFT / QPE Phase-Kickback Lab
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'vqe'}
            className={`preset-btn qec-mode-btn${mode === 'vqe' ? ' active' : ''}`}
            onClick={() => {
              setQpePlaying(false);
              setMode('vqe');
            }}
          >
            2-Qubit VQE Energy Landscape (H₂)
          </button>
        </div>

        <LabMission
          missions={[
            {
              id: 'algo-qpe-readout',
              title: 'Extract an exact eigenphase via QPE + QFT†',
              goal: 'In the QFT / QPE lab, step all the way to QFT† Readout on a non-zero eigenphase (e.g., T gate φ = 1/8 or S gate φ = 1/4) and recover φ̂ with >95% peak probability.',
              hint: 'Keep T gate (1/8) or S gate (1/4) selected and step to the final QFT† Readout stage.',
              check: () =>
                mode === 'qpe' &&
                truePhase > 0.05 &&
                safeQpeStep === qpeRes.steps.length - 1 &&
                qpeRes.peakProbability > 0.95,
            },
            {
              id: 'algo-vqe-h2',
              title: 'Reach H₂ chemical accuracy (< 1.6 mHa) with 2-qubit VQE',
              goal: 'Switch to the 2-Qubit VQE (H₂) lab at zero noise and drag (θ₁, θ₂) or run Parameter-Shift Gradient Descent until |E − E_FCI| ≤ 1.6 mHa.',
              hint: 'Switch to VQE, keep noise at 0%, and click "▶ Run Parameter-Shift Gradient Descent" (or tune θ₁ ≈ −13°, θ₂ ≈ 0°).',
              check: () => mode === 'vqe' && depolNoise === 0 && withinChemAcc,
            },
          ]}
          onReset={() => {
            setQpePlaying(false);
            setMode('qpe');
            setNCounting(3);
            setTruePhase(0.125);
            setQpeStep(0);
            setTheta1(1.65);
            setTheta2(1.2);
            setDepolNoise(0);
            setVqeTraj([]);
          }}
        />

        {/* ════════════════════════════════════════════════════════════════
            MODE 1: QFT / QPE PHASE-KICKBACK LAB
            ════════════════════════════════════════════════════════════════ */}
        {mode === 'qpe' && (
          <>
            <div className="card">
              <div className="adv-two-grid" style={{ alignItems: 'center' }}>
                <div>
                  <div className="card-title" style={{ marginBottom: 8 }}>
                    Target Eigenphase <span style={{ textTransform: 'none' }}>U|u⟩ = e^(2πiφ)|u⟩</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                    {QPE_PRESETS.map((pr) => (
                      <button
                        key={pr.label}
                        type="button"
                        className={`preset-btn${Math.abs(truePhase - pr.phi) < 0.002 ? ' active' : ''}`}
                        style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                        onClick={() => setTruePhase(pr.phi)}
                      >
                        {pr.label}
                      </button>
                    ))}
                  </div>
                  <div className="slider-row">
                    <span className="slider-sym">φ</span>
                    <input
                      type="range"
                      data-val-scale="1000"
                      min="0"
                      max="999"
                      value={Math.round(truePhase * 1000)}
                      onChange={(e) => setTruePhase(Number(e.target.value) / 1000)}
                    />
                    <span className="slider-val" style={{ minWidth: 66 }}>{truePhase.toFixed(3)}</span>
                  </div>
                </div>

                <div>
                  <div className="card-title" style={{ marginBottom: 8 }}>
                    Counting Register Precision &amp; Stepper
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                    {([3, 4] as const).map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`preset-btn${nCounting === n ? ' active' : ''}`}
                        style={{ padding: '5px 11px', fontSize: '0.79rem' }}
                        onClick={() => {
                          setNCounting(n);
                          setQpeStep(n + 2);
                        }}
                      >
                        {n} Counting Qubits ({1 << n} bins)
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn-run"
                      style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                      onClick={() => {
                        if (qpePlaying) {
                          setQpePlaying(false);
                        } else {
                          if (safeQpeStep >= qpeRes.steps.length - 1) setQpeStep(0);
                          setQpePlaying(true);
                        }
                      }}
                    >
                      {qpePlaying ? '⏸ Pause' : safeQpeStep >= qpeRes.steps.length - 1 ? '↻ Replay' : '▶ Play QPE'}
                    </button>
                    {qpeRes.steps.map((s) => (
                      <button
                        key={s.step}
                        type="button"
                        className={`preset-btn${safeQpeStep === s.step ? ' active' : ''}`}
                        style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                        onClick={() => {
                          setQpePlaying(false);
                          setQpeStep(s.step);
                        }}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Phase Clocks + Output Probability Bars */}
            <div className="card">
              <div className="adv-meter-header" style={{ marginBottom: 10 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>
                  {activeQpe.title}
                </div>
                <span className="adv-status-pill is-success">
                  φ̂ = {qpeRes.mostProbableIndex}/{1 << nCounting} = {qpeRes.estimatedPhase.toFixed(4)}
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${nCounting === 3 ? 8 : 8}, minmax(0, 1fr))`,
                  gap: 8,
                }}
              >
                {activeQpe.amps.map((amp, idx) => {
                  const mag = C.mag(amp);
                  const prob = activeQpe.probs[idx];
                  const phase = activeQpe.phases[idx];
                  const isPeak = safeQpeStep === qpeRes.steps.length - 1 && idx === qpeRes.mostProbableIndex;
                  const binLabel = idx.toString(2).padStart(nCounting, '0');
                  const dialR = 20;
                  const arrowLen = dialR * Math.min(1, mag * Math.sqrt(1 << nCounting) * 0.85);
                  const ax = 24 + arrowLen * Math.cos(phase);
                  const ay = 24 - arrowLen * Math.sin(phase);

                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        padding: '8px 4px',
                        borderRadius: 9,
                        background: isPeak ? 'rgba(14, 124, 102, 0.12)' : 'var(--surface2)',
                        border: `1.5px solid ${isPeak ? '#0E7C66' : 'var(--border)'}`,
                      }}
                    >
                      {/* Complex amplitude phase clock */}
                      <svg viewBox="0 0 48 48" width={46} height={46} aria-hidden="true">
                        <circle cx={24} cy={24} r={dialR} fill="var(--surface)" stroke="var(--border2)" strokeWidth={1.3} />
                        <circle
                          cx={24}
                          cy={24}
                          r={dialR * Math.min(1, Math.sqrt(prob))}
                          fill={isPeak ? 'rgba(14, 124, 102, 0.22)' : 'rgba(37, 99, 235, 0.16)'}
                        />
                        {mag > 1e-4 && (
                          <>
                            <line
                              x1={24}
                              y1={24}
                              x2={ax}
                              y2={ay}
                              stroke={isPeak ? '#0E7C66' : '#2563EB'}
                              strokeWidth={2.2}
                              strokeLinecap="round"
                            />
                            <circle cx={ax} cy={ay} r={2.6} fill={isPeak ? '#0E7C66' : '#2563EB'} />
                          </>
                        )}
                      </svg>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.73rem', fontWeight: 700, marginTop: 2 }}>
                        |{binLabel}⟩
                      </span>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.67rem', color: isPeak ? '#0E7C66' : 'var(--text2)' }}>
                        {(prob * 100).toFixed(1)}%
                      </span>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.63rem', color: 'var(--text3)' }}>
                        {mag > 1e-4 ? `${Math.round((phase * 180) / Math.PI)}°` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="adv-three-grid" style={{ marginTop: 14 }}>
                <div className="adv-stat-box">
                  <div className="adv-stat-label">True Eigenphase φ</div>
                  <div className="adv-stat-val">{truePhase.toFixed(4)}</div>
                  <div className="adv-stat-sub">Angle {(truePhase * 360).toFixed(1)}°</div>
                </div>
                <div className="adv-stat-box">
                  <div className="adv-stat-label">QPE Peak Estimate φ̂</div>
                  <div className="adv-stat-val" style={{ color: '#0E7C66' }}>
                    {qpeRes.estimatedPhase.toFixed(4)}
                  </div>
                  <div className="adv-stat-sub">
                    |{qpeRes.mostProbableIndex.toString(2).padStart(nCounting, '0')}⟩ · P = {(qpeRes.peakProbability * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="adv-stat-box">
                  <div className="adv-stat-label">Estimation Error |φ̂ − φ|</div>
                  <div className="adv-stat-val" style={{ color: qpeRes.phaseError < 1e-4 ? 'var(--success)' : '#D97706' }}>
                    {qpeRes.phaseError.toFixed(4)}
                  </div>
                  <div className="adv-stat-sub">Resolution 1/{1 << nCounting} = {(1 / (1 << nCounting)).toFixed(4)}</div>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <Explainer html={activeQpe.explanation} />
              </div>

              <div className="math-formula-block" style={{ marginTop: 12 }}>
                <MathTex
                  display
                  tex="\frac{1}{\sqrt{2^n}}\sum_{x=0}^{2^n-1} e^{2\pi i \varphi x}|x\rangle \;\xrightarrow{\;\text{QFT}^{\dagger}\;}\; \frac{1}{2^n}\sum_{y=0}^{2^n-1}\!\left(\sum_{x=0}^{2^n-1} e^{2\pi i x(\varphi - y/2^n)}\right)\!|y\rangle"
                />
              </div>
            </div>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════
            MODE 2: 2-QUBIT VQE ENERGY LANDSCAPE LAB (H₂ MOLECULE)
            ════════════════════════════════════════════════════════════════ */}
        {mode === 'vqe' && (
          <>
            <div className="card">
              <div className="adv-meter-header" style={{ marginBottom: 8 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>
                  H₂ Molecular Hamiltonian (STO-3G, Bravyi–Kitaev, R = 0.75 Å · O&apos;Malley et al., PRX 2016)
                </div>
                <span className={`adv-status-pill${withinChemAcc ? ' is-success' : ''}`}>
                  {withinChemAcc ? 'Chemical Accuracy Reached (< 1.6 mHa ✓)' : `ΔE = ${(chemErrHa * 1000).toFixed(1)} mHa`}
                </span>
              </div>

              <div className="math-formula-block" style={{ marginBottom: 12 }}>
                <MathTex
                  display
                  tex="\hat{H}_{\text{H}_2} = 0.2252\,I + 0.3435\,Z_0 - 0.4347\,Z_1 + 0.5716\,Z_0 Z_1 + 0.0910\,(X_0 X_1 + Y_0 Y_1)"
                />
              </div>

              <div className="adv-two-grid" style={{ alignItems: 'center' }}>
                <div className="slider-group">
                  <div className="slider-row">
                    <span className="slider-sym" style={{ minWidth: 68 }}>θ₁ (entangle)</span>
                    <input
                      type="range"
                      min="-314"
                      max="314"
                      value={Math.round(theta1 * 100)}
                      onChange={(e) => {
                        setTheta1(Number(e.target.value) / 100);
                        setVqeTraj([]);
                      }}
                    />
                    <span className="slider-val" style={{ minWidth: 58 }}>{Math.round((theta1 * 180) / Math.PI)}°</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-sym" style={{ minWidth: 68 }}>θ₂ (mix)</span>
                    <input
                      type="range"
                      min="-314"
                      max="314"
                      value={Math.round(theta2 * 100)}
                      onChange={(e) => {
                        setTheta2(Number(e.target.value) / 100);
                        setVqeTraj([]);
                      }}
                    />
                    <span className="slider-val" style={{ minWidth: 58 }}>{Math.round((theta2 * 180) / Math.PI)}°</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-sym" style={{ minWidth: 68 }}>Noise λ</span>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      value={Math.round(depolNoise * 100)}
                      onChange={(e) => {
                        setDepolNoise(Number(e.target.value) / 100);
                        setVqeTraj([]);
                      }}
                    />
                    <span className="slider-val" style={{ minWidth: 58 }}>{Math.round(depolNoise * 100)}%</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn-run" onClick={runGradientDescent}>
                      ▶ Run Parameter-Shift Gradient Descent
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setTheta1(0);
                        setTheta2(0);
                        setVqeTraj([]);
                      }}
                    >
                      Hartree–Fock |10⟩
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setTheta1(2.2);
                        setTheta2(-1.8);
                        setVqeTraj([]);
                      }}
                    >
                      High-Energy Start
                    </button>
                  </div>

                  <div className="adv-three-grid">
                    <div className="adv-stat-box">
                      <div className="adv-stat-label">VQE Energy ⟨H⟩</div>
                      <div className="adv-stat-val" style={{ color: withinChemAcc ? 'var(--success)' : '#2563EB', fontSize: '1.05rem' }}>
                        {vqePoint.noisyEnergyHa.toFixed(4)} Ha
                      </div>
                      <div className="adv-stat-sub">HF: {h2Spec.hartreeFockEnergyHa.toFixed(4)} Ha</div>
                    </div>
                    <div className="adv-stat-box">
                      <div className="adv-stat-label">Exact FCI E₀</div>
                      <div className="adv-stat-val" style={{ color: '#0E7C66', fontSize: '1.05rem' }}>
                        {h2Spec.groundEnergyHa.toFixed(4)} Ha
                      </div>
                      <div className="adv-stat-sub">Err: {(chemErrHa * 1000).toFixed(2)} mHa</div>
                    </div>
                    <div className="adv-stat-box">
                      <div className="adv-stat-label">Gradient ‖∇E‖</div>
                      <div className="adv-stat-val" style={{ fontSize: '1.05rem' }}>
                        {vqePoint.gradNorm.toFixed(3)}
                      </div>
                      <div className="adv-stat-sub">{depolNoise > 0.4 ? 'Flattened plateau!' : 'Ha / rad'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2D Energy Landscape Heatmap + Optimization Trace */}
            <div className="adv-two-grid" style={{ alignItems: 'start' }}>
              <div className="card">
                <div className="card-title" style={{ marginBottom: 8 }}>
                  2D Energy Landscape E(θ₁, θ₂) — Click Anywhere to Probe
                </div>
                <svg
                  viewBox={`0 0 ${hmSize} ${hmSize}`}
                  style={{ width: '100%', maxWidth: 340, display: 'block', margin: '0 auto', cursor: 'crosshair' }}
                  onClick={handleHeatmapClick}
                  role="img"
                  aria-label="2D VQE energy landscape heatmap over ansatz angles theta1 and theta2"
                >
                  {heatmap.cells.map((c) => {
                    const span = Math.max(1e-6, heatmap.maxE - heatmap.minE);
                    const norm = (c.energy - heatmap.minE) / span;
                    return (
                      <rect
                        key={`${c.i}-${c.j}`}
                        x={hmPad + c.i * cellPx}
                        y={hmPad + c.j * cellPx}
                        width={cellPx + 0.5}
                        height={cellPx + 0.5}
                        fill={heatColor(norm)}
                      />
                    );
                  })}

                  {/* Axis border & labels */}
                  <rect x={hmPad} y={hmPad} width={hmInner} height={hmInner} fill="none" stroke="var(--text)" strokeWidth={1.2} />
                  <text x={hmSize / 2} y={hmSize - 8} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text2)">
                    θ₁ ∈ [−π, +π]
                  </text>
                  <text
                    x={12}
                    y={hmSize / 2}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="var(--text2)"
                    transform={`rotate(-90 12 ${hmSize / 2})`}
                  >
                    θ₂ ∈ [−π, +π]
                  </text>

                  {/* Gradient descent trajectory */}
                  {vqeTraj.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={2.2}
                      strokeDasharray="4 2"
                      points={vqeTraj.map((pt) => `${mapT1(pt.theta1).toFixed(1)},${mapT2(pt.theta2).toFixed(1)}`).join(' ')}
                    />
                  )}

                  {/* Exact FCI minimum marker (★) */}
                  <circle
                    cx={mapT1(h2Spec.optimalTheta1Rad)}
                    cy={mapT2(0)}
                    r={6.5}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                  <text
                    x={mapT1(h2Spec.optimalTheta1Rad) + 10}
                    y={mapT2(0) + 4}
                    fontSize="9.5"
                    fontWeight="800"
                    fill="#ffffff"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    FCI E₀
                  </text>

                  {/* Current (θ₁, θ₂) cursor */}
                  <circle
                    cx={mapT1(theta1)}
                    cy={mapT2(theta2)}
                    r={6}
                    fill="#C81E3A"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                </svg>
                <p className="bit-explainer" style={{ fontSize: '0.78rem', marginTop: 8, textAlign: 'center' }}>
                  Teal/Blue = lowest energy valley ({heatmap.minE.toFixed(3)} Ha) · Amber/Red = high energy ({heatmap.maxE.toFixed(3)} Ha)
                </p>
              </div>

              <div className="card">
                <div className="card-title" style={{ marginBottom: 8 }}>
                  Ansatz State Composition &amp; Noise Plateau Diagnostics
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
                  {(['00', '01', '10', '11'] as const).map((ket, idx) => (
                    <div key={ket} className="adv-stat-box" style={{ textAlign: 'center', padding: '8px 6px' }}>
                      <div className="adv-stat-label">|{ket}⟩</div>
                      <div className="adv-stat-val" style={{ fontSize: '0.96rem' }}>
                        {(vqePoint.probs[idx] * 100).toFixed(1)}%
                      </div>
                    </div>
                  ))}
                </div>

                {/* Convergence curve if gradient descent was run */}
                {vqeTraj.length > 1 && (
                  <div style={{ marginBottom: 12 }}>
                    <div className="adv-stat-label" style={{ marginBottom: 6 }}>
                      Gradient Descent Convergence ({vqeTraj.length - 1} steps)
                    </div>
                    <svg viewBox="0 0 340 120" style={{ width: '100%', height: 'auto', display: 'block' }}>
                      <line x1={38} y1={10} x2={38} y2={98} stroke="var(--border2)" />
                      <line x1={38} y1={98} x2={328} y2={98} stroke="var(--border2)" />
                      {/* Exact FCI horizontal reference */}
                      <line x1={38} y1={90} x2={328} y2={90} stroke="#0E7C66" strokeWidth={1.3} strokeDasharray="4 3" />
                      <text x={324} y={86} textAnchor="end" fontSize="8.5" fontWeight="700" fill="#0E7C66" fontFamily="JetBrains Mono, monospace">
                        E<tspan dy="2.5" fontSize="6.5">FCI</tspan><tspan dy="-2.5"> = {h2Spec.groundEnergyHa.toFixed(4)} Ha</tspan>
                      </text>
                      <polyline
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth={2.2}
                        points={vqeTraj
                          .map((pt, idx) => {
                            const x = 38 + (idx / (vqeTraj.length - 1)) * 290;
                            const span = Math.max(0.1, 0.9 - h2Spec.groundEnergyHa);
                            const norm = Math.max(0, Math.min(1, (pt.energyHa - h2Spec.groundEnergyHa) / span));
                            const y = 90 - norm * 76;
                            return `${x.toFixed(1)},${y.toFixed(1)}`;
                          })
                          .join(' ')}
                      />
                    </svg>
                  </div>
                )}

                <Explainer
                  html={
                    depolNoise > 0.35
                      ? `<strong>Noise-Induced Plateau (λ = ${Math.round(depolNoise * 100)}%):</strong> Global depolarizing noise contracts every expectation value toward Tr(H)/4 = +0.2252 Ha by factor (1 − λ) = ${(1 - depolNoise).toFixed(2)}. Both the energy valley depth and parameter-shift gradients ‖∇E‖ shrink, preventing the variational minimum (${heatmap.minE.toFixed(3)} Ha) from reaching H₂ chemical accuracy!`
                      : `Our ansatz |ψ(θ₁, θ₂)⟩ = (X₀⊗I)·CNOT(0→1)·(R_y(θ₁)⊗R_y(θ₂))|00⟩ prepares the exact Hartree–Fock state |10⟩ at (0°, 0°) (E = −1.1246 Ha) and mixes in the doubly-excited |01⟩ determinant at θ₁ ≈ −13.2°, θ₂ = 0° to capture 100% of H₂'s correlation energy (−21.0 mHa), hitting the exact FCI ground state E₀ = −1.1456 Ha!`
                  }
                />
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
