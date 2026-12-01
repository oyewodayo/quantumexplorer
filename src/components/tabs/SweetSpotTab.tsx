import { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeRabiState,
  evaluateSweetSpot,
  type SweetSpotParams,
} from '../../core/rabiSweetSpot.ts';
import type { BlochVec } from '../../core/qubit.ts';
import { blochVectorLabel } from '../../core/qubit.ts';
import { useNav } from '../../hooks/useNav.ts';
import { useTheme } from '../../hooks/useTheme.ts';
import BlochSphere from '../BlochSphere.tsx';
import LabMission from '../LabMission.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import MathTex from '../MathTex.tsx';

const SWEET_PARAMS: SweetSpotParams = {
  baseFreqGHz: 5.0,
  gapGHz: 0.42,
  leverGHz: 0.95,
  noiseRms: 0.045,
};

export default function SweetSpotTab() {
  const nav = useNav();
  const { isDark } = useTheme();
  const isActive = nav.mode === 'sim' && nav.tab === 'sweetspot';

  // Part A: Rabi driving controls
  const [omegaMHz, setOmegaMHz] = useState(25);
  const [detuningMHz, setDetuningMHz] = useState(0);
  const [pulseTimeNs, setPulseTimeNs] = useState(0);
  const [playingRabi, setPlayingRabi] = useState(true);
  const rabiMaxNs = 100;

  // Part B: Sweet-Spot Inspector
  const [delta, setDelta] = useState(1.25); // starts AWAY from sweet spot (delta = 0)
  const [noiseOn, setNoiseOn] = useState(true);
  const [noisePhase, setNoisePhase] = useState(0);

  const rabiRef = useRef(0);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive) {
      lastRef.current = null;
      return undefined;
    }
    let animId: number;
    const step = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;

      if (playingRabi) {
        let next = rabiRef.current + dt * 26;
        if (next > rabiMaxNs) next = 0;
        rabiRef.current = next;
        setPulseTimeNs(next);
      }
      if (noiseOn) {
        setNoisePhase((p) => (p + dt * 5.2) % (2 * Math.PI));
      }
      animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [isActive, playingRabi, noiseOn]);

  const rabi = useMemo(
    () => computeRabiState(pulseTimeNs, { omegaMHz, detuningMHz }),
    [pulseTimeNs, omegaMHz, detuningMHz]
  );

  const rabiPath: BlochVec[] = useMemo(() => {
    const pts: BlochVec[] = [];
    const N = 80;
    for (let i = 0; i <= N; i++) {
      pts.push(computeRabiState((i / N) * pulseTimeNs, { omegaMHz, detuningMHz }).bloch);
    }
    return pts;
  }, [pulseTimeNs, omegaMHz, detuningMHz]);

  const rabiCurve = useMemo(() => {
    const pts = [];
    const N = 120;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * rabiMaxNs;
      pts.push({ t, p1: computeRabiState(t, { omegaMHz, detuningMHz }).p1 });
    }
    return pts;
  }, [omegaMHz, detuningMHz]);

  // Sweet-spot metrics & instantaneous jittered point
  const ss = useMemo(() => evaluateSweetSpot(delta, SWEET_PARAMS), [delta]);
  const ssBest = useMemo(() => evaluateSweetSpot(0, SWEET_PARAMS), []);
  const instantDelta = noiseOn ? delta + Math.sin(noisePhase) * SWEET_PARAMS.noiseRms * 3.5 : delta;
  const instantFreq = evaluateSweetSpot(instantDelta, SWEET_PARAMS).freqGHz;

  const dispCurve = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 100; i++) {
      const d = -2.0 + (i / 100) * 4.0;
      pts.push({ d, f: evaluateSweetSpot(d, SWEET_PARAMS).freqGHz });
    }
    return pts;
  }, []);

  // Plot helpers for dispersion
  const dw = 500;
  const dh = 225;
  const dPadL = 48;
  const dPadR = 16;
  const dPadT = 18;
  const dPadB = 30;
  const dxOf = (d: number) => dPadL + ((d + 2.0) / 4.0) * (dw - dPadL - dPadR);
  const dyOf = (f: number) => dPadT + (1 - (f - 5.2) / (7.15 - 5.2)) * (dh - dPadT - dPadB);
  const dispPoly = dispCurve.map((p) => `${dxOf(p.d).toFixed(1)},${dyOf(p.f).toFixed(1)}`).join(' ');

  // Rabi curve plot helpers
  const rw = 440;
  const rh = 135;
  const rxOf = (t: number) => 36 + (t / rabiMaxNs) * (rw - 48);
  const ryOf = (v: number) => 12 + (1 - v) * (rh - 34);
  const rabiPoly = rabiCurve.map((p) => `${rxOf(p.t).toFixed(1)},${ryOf(p.p1).toFixed(1)}`).join(' ');

  const gainFactor = ssBest.t2StarUs / Math.max(1e-6, ss.t2StarUs);
  const blochLabel = blochVectorLabel(rabi.bloch.x, rabi.bloch.y, rabi.bloch.z);

  function snapToPulse(fraction: number) {
    if (!Number.isFinite(rabi.piPulseNs)) return;
    const t = Math.min(rabiMaxNs, rabi.piPulseNs * fraction);
    rabiRef.current = t;
    setPulseTimeNs(t);
    setPlayingRabi(false);
  }

  return (
    <section
      id="tab-sweetspot"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">Rabi Hamiltonian Control &amp; Sweet-Spot Engineering</h1>
        <p className="compare-subtitle">
          Sculpt single-qubit gates via resonant Rabi driving H = (ħ/2)(ΔZ + ΩX), then tune a physical qubit to its first-order noise-protected sweet spot (∂ω<sub>q</sub>/∂δ = 0) to suppress charge-noise dephasing.
        </p>
      </div>

      <div className="hw-lab-layout">
        <LabMission
          missions={[
            {
              id: 'rabi-pi-pulse',
              title: 'Execute a resonant π-pulse (|0⟩ → |1⟩)',
              goal: 'Set detuning Δ = 0 MHz and stop the drive at a π-pulse so excited probability P(|1⟩) exceeds 98%.',
              hint: 'Set Δ = 0 MHz and click the "π-pulse (X)" calibration button.',
              check: () => Math.abs(detuningMHz) < 1 && rabi.p1 > 0.98,
            },
            {
              id: 'sweetspot-find',
              title: 'Protect the qubit at the Sweet Spot (∂ω_q/∂δ = 0)',
              goal: 'Slide the operating point δ to the dispersion minimum (|δ| < 0.08) so first-order frequency jitter drops below 5 MHz and T₂* surges.',
              hint: 'Drag the Operating Point δ slider to 0.00 (or click "Jump to Sweet Spot").',
              check: () => ss.isSweetSpot && ss.firstOrderJitterMHz < 5,
            },
          ]}
          onReset={() => {
            setOmegaMHz(25);
            setDetuningMHz(0);
            setDelta(1.25);
            setPlayingRabi(true);
          }}
        />

        <div className="hw-two-grid">
          {/* LEFT: RABI HAMILTONIAN DRIVING */}
          <div className="card">
            <div className="card-title">1. Hamiltonian Rabi Control: H = (ħ/2)(ΔZ + ΩX)</div>
            <div className="hw-rabi-top">
              <BlochSphere
                id="bloch-rabi"
                width={220}
                height={220}
                vector={rabi.bloch}
                label={blochLabel}
                animate={false}
                trajectory={rabiPath}
                trajectoryColor={isDark ? 'rgba(96, 165, 250, 0.85)' : 'rgba(29, 78, 216, 0.82)'}
                vectorColor={isDark ? '#60A5FA' : '#1D4ED8'}
                ariaLabel={`Rabi driven qubit on Bloch sphere, excited probability ${(rabi.p1 * 100).toFixed(0)} percent.`}
              />
              <div className="hw-rabi-stats">
                <div className="hw-kv"><span>Pulse time t</span><strong>{pulseTimeNs.toFixed(1)} ns</strong></div>
                <div className="hw-kv"><span>Excited P(|1⟩)</span><strong style={{ color: '#2563EB' }}>{(rabi.p1 * 100).toFixed(1)}%</strong></div>
                <div className="hw-kv"><span>Max contrast</span><strong>{(rabi.maxPopulation * 100).toFixed(1)}%</strong></div>
                <div className="hw-kv"><span>Gen. Ω<sub>R</sub> / 2π</span><strong>{rabi.generalizedRabiMHz.toFixed(1)} MHz</strong></div>
                <div className="hw-kv"><span>t<sub>π</sub> (X gate)</span><strong>{Number.isFinite(rabi.piPulseNs) ? `${rabi.piPulseNs.toFixed(1)} ns` : '∞'}</strong></div>
                <div className="hw-pill-row" style={{ marginTop: 6 }}>
                  <button type="button" className="btn-secondary" style={{ padding: '4px 9px', fontSize: '0.78rem' }} onClick={() => snapToPulse(0.5)}>
                    π/2 pulse
                  </button>
                  <button type="button" className="btn-run" style={{ padding: '4px 9px', fontSize: '0.78rem' }} onClick={() => snapToPulse(1)}>
                    π pulse (X)
                  </button>
                  <button type="button" className="btn-secondary" style={{ padding: '4px 9px', fontSize: '0.78rem' }} onClick={() => setPlayingRabi((p) => !p)}>
                    {playingRabi ? '⏸' : '▶'}
                  </button>
                </div>
              </div>
            </div>

            <svg viewBox={`0 0 ${rw} ${rh}`} className="hw-svg-plot" style={{ marginTop: 8 }} role="img" aria-label="Rabi oscillation probability P(|1>) vs time">
              <line x1="36" y1={ryOf(0)} x2={rw - 12} y2={ryOf(0)} stroke="var(--border2)" strokeWidth="1" />
              <line x1="36" y1={ryOf(0.5)} x2={rw - 12} y2={ryOf(0.5)} stroke="var(--border2)" strokeDasharray="3 4" strokeWidth="0.8" />
              <line x1="36" y1={ryOf(1)} x2={rw - 12} y2={ryOf(1)} stroke="var(--border2)" strokeDasharray="3 4" strokeWidth="0.8" />
              <text x="30" y={ryOf(1) + 4} textAnchor="end" fontSize="9.5" fill="var(--text2)">1.0</text>
              <text x="30" y={ryOf(0) + 4} textAnchor="end" fontSize="9.5" fill="var(--text2)">0.0</text>
              <polyline fill="none" stroke="#2563EB" strokeWidth="2.2" points={rabiPoly} />
              <circle cx={rxOf(pulseTimeNs)} cy={ryOf(rabi.p1)} r="4.5" fill="#C81E3A" />
              <text x={rw / 2} y={rh - 4} textAnchor="middle" fontSize="9.5" fill="var(--text2)">Drive Pulse Duration t (0 – 100 ns)</text>
            </svg>

            <div className="slider-group" style={{ marginTop: 8 }}>
              <div className="slider-row">
                <span className="slider-sym">Ω/2π</span>
                <input type="range" min="5" max="60" value={omegaMHz} onChange={(e) => setOmegaMHz(Number(e.target.value))} />
                <span className="slider-val">{omegaMHz} MHz</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">Δ/2π</span>
                <input type="range" min="-40" max="40" value={detuningMHz} onChange={(e) => setDetuningMHz(Number(e.target.value))} />
                <span className="slider-val">{detuningMHz} MHz</span>
              </div>
            </div>
          </div>

          {/* RIGHT: SWEET-SPOT NOISE INSPECTOR */}
          <div className="card">
            <div className="hw-graph-head">
              <div className="card-title" style={{ marginBottom: 0 }}>2. Sweet-Spot Noise Protection (∂ω<sub>q</sub> / ∂δ = 0)</div>
              <label className="noise-toggle-pill">
                <input type="checkbox" checked={noiseOn} onChange={(e) => setNoiseOn(e.target.checked)} />
                <span>Live charge noise Δδ(t)</span>
              </label>
            </div>

            <svg viewBox={`0 0 ${dw} ${dh}`} className="hw-svg-plot" style={{ marginTop: 6 }} role="img" aria-label="Qubit frequency dispersion omega_q vs control parameter delta showing sweet spot">
              {[5.4, 5.8, 6.2, 6.6, 7.0].map((f) => (
                <g key={f}>
                  <line x1={dPadL} y1={dyOf(f)} x2={dw - dPadR} y2={dyOf(f)} stroke="var(--border2)" strokeDasharray="3 4" strokeWidth="0.8" />
                  <text x={dPadL - 6} y={dyOf(f) + 3.5} textAnchor="end" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                    {f.toFixed(1)}
                  </text>
                </g>
              ))}
              {[-2, -1, 0, 1, 2].map((d) => (
                <text key={d} x={dxOf(d)} y={dh - 8} textAnchor="middle" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                  δ={d}
                </text>
              ))}

              {/* Shaded noise band around current delta */}
              <rect
                x={dxOf(delta - SWEET_PARAMS.noiseRms * 3.5)}
                y={dPadT}
                width={Math.max(4, dxOf(delta + SWEET_PARAMS.noiseRms * 3.5) - dxOf(delta - SWEET_PARAMS.noiseRms * 3.5))}
                height={dh - dPadT - dPadB}
                fill={ss.isSweetSpot ? 'rgba(14, 124, 102, 0.18)' : 'rgba(200, 30, 58, 0.16)'}
              />

              {/* Dispersion curve */}
              <polyline fill="none" stroke="var(--text)" strokeWidth="2.4" points={dispPoly} />

              {/* Sweet spot tangent at delta=0 */}
              <line x1={dxOf(-0.55)} y1={dyOf(ssBest.freqGHz)} x2={dxOf(0.55)} y2={dyOf(ssBest.freqGHz)} stroke="#0E7C66" strokeWidth="1.6" strokeDasharray="4 3" />
              <text x={dxOf(0)} y={dyOf(ssBest.freqGHz) + 16} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0E7C66">
                Sweet Spot (∂ω<tspan dy="2.5" fontSize="7">q</tspan><tspan dy="-2.5">/∂δ = 0)</tspan>
              </text>

              {/* Current nominal point + live jittering marker */}
              <circle cx={dxOf(delta)} cy={dyOf(ss.freqGHz)} r="5" fill={ss.isSweetSpot ? '#0E7C66' : '#C81E3A'} opacity="0.45" />
              <circle cx={dxOf(instantDelta)} cy={dyOf(instantFreq)} r="5.5" fill={ss.isSweetSpot ? '#0E7C66' : '#C81E3A'} stroke="#ffffff" strokeWidth="1.5" />
            </svg>

            <div className="slider-group" style={{ marginTop: 8 }}>
              <div className="slider-row">
                <span className="slider-sym">δ</span>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={Math.round(delta * 100)}
                  onChange={(e) => setDelta(Number(e.target.value) / 100)}
                />
                <span className="slider-val">{delta.toFixed(2)}</span>
              </div>
            </div>

            <div className="hw-pill-row" style={{ marginTop: 8 }}>
              <button type="button" className="btn-run" onClick={() => setDelta(0)}>
                🎯 Jump to Sweet Spot (δ = 0)
              </button>
              <button type="button" className="btn-secondary" onClick={() => setDelta(1.25)}>
                Noisy Point (δ = 1.25)
              </button>
            </div>

            <div className="hw-metric-grid" style={{ marginTop: 12 }}>
              <div className="hw-metric-box">
                <span>Slope |∂ω<sub>q</sub>/∂δ|</span>
                <strong style={{ color: ss.isSweetSpot ? '#0E7C66' : '#C81E3A' }}>
                  {Math.abs(ss.firstDeriv).toFixed(3)} GHz
                </strong>
              </div>
              <div className="hw-metric-box">
                <span>1st-Order Jitter</span>
                <strong style={{ color: ss.isSweetSpot ? '#0E7C66' : '#C81E3A' }}>
                  {ss.firstOrderJitterMHz.toFixed(2)} MHz
                </strong>
              </div>
              <div className="hw-metric-box">
                <span>Resulting T₂*(δ)</span>
                <strong style={{ color: ss.isSweetSpot ? '#0E7C66' : '#2563EB' }}>
                  {ss.t2StarUs >= 1 ? `${ss.t2StarUs.toFixed(2)} μs` : `${(ss.t2StarUs * 1000).toFixed(0)} ns`}
                </strong>
              </div>
              <div className="hw-metric-box">
                <span>Protection Status</span>
                <strong style={{ color: ss.isSweetSpot ? '#0E7C66' : '#D97706' }}>
                  {ss.isSweetSpot ? '1st-Order Immune' : `${gainFactor.toFixed(0)}× shorter T₂*`}
                </strong>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Mathematical Connection: Why Sweet Spots Resolve the Control–Coherence Trade-Off</div>
          <div className="math-formula-block">
            <MathTex
              display
              tex="\omega_q(\delta_0 + \Delta\delta) = \omega_q(\delta_0) + \underbrace{\left.\frac{\partial\omega_q}{\partial\delta}\right|_{\delta_0}\Delta\delta}_{= \, 0\text{ at sweet spot}} + \frac{1}{2}\left.\frac{\partial^2\omega_q}{\partial\delta^2}\right|_{\delta_0}(\Delta\delta)^2 + \cdots"
            />
          </div>
          <p className="bit-explainer" style={{ marginTop: 8 }}>
            Away from δ = 0, small gate-voltage or flux fluctuations Δδ shift the qubit frequency linearly, causing rapid dephasing. At a sweet spot (such as symmetric detuning δ = 0 or selected magnetic-field orientations for anisotropic Ge heavy-hole spins), longitudinal first-order noise vanishes while transverse Rabi driving (ΩX) remains fast.
          </p>
        </div>
      </div>
      <LessonEmbed id="sweetspot" />
    </section>
  );
}
