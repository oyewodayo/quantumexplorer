import { useEffect, useMemo, useRef, useState } from 'react';
import {
  analyticRamseyEnvelope,
  computeRamseySnapshot,
  type DecouplingSequence,
  type RamseyParams,
} from '../../core/ramsey.ts';
import { useNav } from '../../hooks/useNav.ts';
import LabMission from '../LabMission.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import MathTex from '../MathTex.tsx';

const SEQ_OPTIONS: Array<{ id: DecouplingSequence; label: string; pulses: number }> = [
  { id: 'ramsey', label: 'Free Ramsey (0 π)', pulses: 0 },
  { id: 'hahn', label: 'Hahn Echo (1 π)', pulses: 1 },
  { id: 'cpmg2', label: 'CPMG-2 (2 π)', pulses: 2 },
  { id: 'cpmg4', label: 'CPMG-4 (4 π)', pulses: 4 },
  { id: 'cpmg8', label: 'CPMG-8 (8 π)', pulses: 8 },
];

const SIM_US_PER_SEC = 28;

export default function RamseyTab() {
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'ramsey';

  const [sequence, setSequence] = useState<DecouplingSequence>('hahn');
  const [t2Star, setT2Star] = useState(18);
  const [t2Markov, setT2Markov] = useState(220);
  const [driftLevel, setDriftLevel] = useState(0); // 0 = quasi-static, >0 = slow bath drift
  const [totalTime] = useState(100);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);

  const elapsedRef = useRef(0);
  const lastRef = useRef<number | null>(null);

  const params: RamseyParams = useMemo(
    () => ({
      t2Star,
      t2Markov,
      totalTime,
      sequence,
      driftFreq: driftLevel * 0.012,
      ensembleSize: 21,
    }),
    [t2Star, t2Markov, totalTime, sequence, driftLevel]
  );

  function restart(autoPlay = true) {
    elapsedRef.current = 0;
    lastRef.current = null;
    setElapsed(0);
    setPlaying(autoPlay);
  }

  useEffect(() => {
    if (!isActive || !playing) {
      lastRef.current = null;
      return undefined;
    }
    let animId: number;
    const step = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;

      let next = elapsedRef.current + dt * SIM_US_PER_SEC;
      if (next >= totalTime) {
        next = totalTime;
        elapsedRef.current = next;
        setElapsed(next);
        setPlaying(false);
        return;
      }
      elapsedRef.current = next;
      setElapsed(next);
      animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [isActive, playing, totalTime]);

  const snap = useMemo(() => computeRamseySnapshot(elapsed, params), [elapsed, params]);

  // Precompute full coherence curve across [0, totalTime]
  const curve = useMemo(() => {
    const N = 120;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const ti = (i / N) * totalTime;
      const s = computeRamseySnapshot(ti, params);
      pts.push({
        t: ti,
        coh: s.coherence,
        freeAnalytic: analyticRamseyEnvelope(ti, t2Star, t2Markov),
        markov: Math.exp(-ti / t2Markov),
      });
    }
    return pts;
  }, [totalTime, params, t2Star, t2Markov]);

  const finalCoh = curve[curve.length - 1]?.coh ?? 0;

  // Plot geometry
  const plotW = 540;
  const plotH = 220;
  const padL = 42;
  const padR = 14;
  const padT = 18;
  const padB = 30;
  const iw = plotW - padL - padR;
  const ih = plotH - padT - padB;
  const xOf = (ti: number) => padL + (ti / totalTime) * iw;
  const yOf = (v: number) => padT + (1 - Math.max(0, Math.min(1, v))) * ih;
  const poly = (fn: (d: (typeof curve)[number]) => number) =>
    curve.map((d) => `${xOf(d.t).toFixed(1)},${yOf(fn(d)).toFixed(1)}`).join(' ');

  // Equatorial clock-hand circle geometry
  const cSize = 264;
  const cx = cSize / 2;
  const cy = cSize / 2;
  const rad = 104;

  return (
    <section
      id="tab-ramsey"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">Ensemble Ramsey &amp; Dynamical Decoupling (CPMG)</h1>
        <p className="compare-subtitle">
          Watch 21 individual qubit shots with slightly different frequencies fan apart on the Bloch equator—causing fast Gaussian T₂* decay—and snap back into alignment under Hahn Echo and CPMG π-pulse trains.
        </p>
      </div>

      <div className="hw-lab-layout">
        <LabMission
          missions={[
            {
              id: 'ramsey-see-fanout',
              title: 'Observe inhomogeneous Gaussian dephasing (T₂*)',
              goal: 'Select Free Ramsey (0 π) and let the 21 clock-hand spins fan out until ensemble coherence drops below 20%.',
              hint: 'Click "Free Ramsey (0 π)" and watch the average vector shrink toward the center.',
              check: () => sequence === 'ramsey' && snap.coherence < 0.2,
            },
            {
              id: 'ramsey-hahn-refocus',
              title: 'Refocus the fanned-out ensemble with Hahn Spin Echo',
              goal: 'Switch to Hahn Echo (1 π) with zero bath drift and watch all 21 spins re-converge at t = T with coherence above 55%.',
              hint: 'Select "Hahn Echo (1 π)", set Bath Drift to 0, and let elapsed time reach 100 μs.',
              check: () => sequence === 'hahn' && elapsed >= 95 && snap.coherence > 0.55,
            },
            {
              id: 'ramsey-cpmg-drift',
              title: 'Beat drifting bath noise using CPMG-8',
              goal: 'Increase Bath Drift to ≥ 3 (where single Hahn echo degrades), then switch to CPMG-8 to keep final coherence above 55%.',
              hint: 'Raise Bath Drift to 4, compare Hahn Echo vs. CPMG-8 at t = 100 μs.',
              check: () => sequence === 'cpmg8' && driftLevel >= 3 && finalCoh > 0.55,
            },
          ]}
          onReset={() => {
            setSequence('hahn');
            setDriftLevel(0);
            restart(true);
          }}
        />

        {/* Sequence pills */}
        <div className="card">
          <div className="card-title">1. Choose Pulse Sequence (Free Evolution vs. Refocusing Trains)</div>
          <div className="hw-pill-row">
            {SEQ_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`hw-pill${sequence === opt.id ? ' is-active' : ''}`}
                onClick={() => {
                  setSequence(opt.id);
                  restart(true);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main visual arena: Left = 21 Equatorial Clock Hands, Right = Live Coherence Envelope */}
        <div className="hw-two-grid">
          <div className="card hw-center-card">
            <div className="card-title">Bloch Equator (XY Plane) — 21 Individual Shots</div>
            <svg viewBox={`0 0 ${cSize} ${cSize}`} className="hw-clock-svg" role="img" aria-label="21 individual qubit Bloch vectors fanning out on the equator">
              {/* Outer unit circle & inner reference */}
              <circle cx={cx} cy={cy} r={rad} fill="var(--surface2)" stroke="var(--border2)" strokeWidth="1.5" />
              <circle cx={cx} cy={cy} r={rad * 0.5} fill="none" stroke="var(--border2)" strokeDasharray="3 4" strokeWidth="1" />
              <line x1={cx - rad - 10} y1={cy} x2={cx + rad + 10} y2={cy} stroke="var(--border2)" strokeWidth="1" />
              <line x1={cx} y1={cy - rad - 10} x2={cx} y2={cy + rad + 10} stroke="var(--border2)" strokeWidth="1" />

              <text x={cx + rad + 15} y={cy + 4} fontSize="11" fontWeight="700" fill="var(--text)" textAnchor="middle">|+⟩</text>
              <text x={cx - rad - 15} y={cy + 4} fontSize="11" fontWeight="700" fill="var(--text2)" textAnchor="middle">|-⟩</text>
              <text x={cx} y={cy - rad - 10} fontSize="11" fontWeight="700" fill="var(--text2)" textAnchor="middle">|+i⟩</text>
              <text x={cx} y={cy + rad + 16} fontSize="11" fontWeight="700" fill="var(--text2)" textAnchor="middle">|-i⟩</text>

              {/* Individual shot arrows */}
              {snap.vectors.map((v) => {
                const vx = cx + v.x * rad;
                const vy = cy - v.y * rad;
                const col = v.detuning >= 0 ? 'rgba(37, 99, 235, 0.48)' : 'rgba(217, 119, 6, 0.48)';
                return (
                  <g key={v.index}>
                    <line x1={cx} y1={cy} x2={vx} y2={vy} stroke={col} strokeWidth="1.4" />
                    <circle cx={vx} cy={vy} r="2.7" fill={col} />
                  </g>
                );
              })}

              {/* Thick Ensemble Average Vector */}
              <line
                x1={cx}
                y1={cy}
                x2={cx + snap.meanX * rad}
                y2={cy - snap.meanY * rad}
                stroke="#0E7C66"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle
                cx={cx + snap.meanX * rad}
                cy={cy - snap.meanY * rad}
                r="5.5"
                fill="#0E7C66"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle cx={cx} cy={cy} r="3" fill="var(--text)" />
            </svg>
            <div className="hw-stat-strip">
              <span><strong>Coherence |⟨r⊥⟩|:</strong> {(snap.coherence * 100).toFixed(1)}%</span>
              <span><strong>π-pulses fired:</strong> {snap.pulsesFired} / {snap.pulseTimes.length}</span>
            </div>
          </div>

          <div className="card">
            <div className="hw-graph-head">
              <div className="card-title" style={{ marginBottom: 0 }}>Ensemble Coherence Envelope</div>
              <div className="hw-legend">
                <span><i style={{ background: '#0E7C66' }} /> Active Sequence</span>
                <span><i style={{ background: '#C81E3A' }} /> Free T₂*</span>
                <span><i style={{ background: '#2563EB' }} /> T₂ Limit</span>
              </div>
            </div>

            <svg viewBox={`0 0 ${plotW} ${plotH}`} className="hw-svg-plot" role="img" aria-label="Ramsey vs Hahn echo and CPMG coherence plot">
              {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                <g key={v}>
                  <line
                    x1={padL}
                    y1={yOf(v)}
                    x2={plotW - padR}
                    y2={yOf(v)}
                    stroke="var(--border2)"
                    strokeDasharray={v === 0 ? undefined : '3 4'}
                    strokeWidth="0.9"
                  />
                  <text x={padL - 7} y={yOf(v) + 3.5} textAnchor="end" fontSize="10" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                    {v.toFixed(2)}
                  </text>
                </g>
              ))}
              {[0, 25, 50, 75, 100].map((ti) => (
                <text key={ti} x={xOf(ti)} y={plotH - 8} textAnchor="middle" fontSize="10" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                  {ti} μs
                </text>
              ))}

              {/* Pulse vertical markers */}
              {snap.pulseTimes.map((tp, idx) => (
                <g key={idx}>
                  <line x1={xOf(tp)} y1={padT} x2={xOf(tp)} y2={plotH - padB} stroke="#7C3AED" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
                  <text x={xOf(tp)} y={padT - 4} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#7C3AED">π</text>
                </g>
              ))}

              <polyline fill="none" stroke="#2563EB" strokeWidth="1.6" strokeDasharray="5 4" points={poly((d) => d.markov)} />
              <polyline fill="none" stroke="#C81E3A" strokeWidth="1.8" strokeDasharray="3 3" opacity="0.75" points={poly((d) => d.freeAnalytic)} />
              <polyline fill="none" stroke="#0E7C66" strokeWidth="2.6" points={poly((d) => d.coh)} />

              {/* Current time cursor */}
              <line x1={xOf(elapsed)} y1={padT} x2={xOf(elapsed)} y2={plotH - padB} stroke="var(--text)" strokeWidth="1.4" opacity="0.7" />
              <circle cx={xOf(elapsed)} cy={yOf(snap.coherence)} r="4.5" fill="#0E7C66" />
            </svg>

            <div className="hw-scrubber">
              <button type="button" className="btn-run" onClick={() => setPlaying((p) => !p)}>
                {playing ? '⏸ Pause' : '▶ Play'}
              </button>
              <button type="button" className="btn-secondary" onClick={() => restart(true)}>
                ↻ Restart
              </button>
              <input
                type="range"
                min="0"
                max={totalTime * 10}
                value={Math.round(elapsed * 10)}
                onChange={(e) => {
                  const v = Number(e.target.value) / 10;
                  elapsedRef.current = v;
                  setElapsed(v);
                  setPlaying(false);
                }}
                style={{ flex: 1 }}
              />
              <span className="slider-val">{elapsed.toFixed(1)} μs</span>
            </div>
          </div>
        </div>

        {/* Sliders & Physics Explanation */}
        <div className="hw-two-grid">
          <div className="card">
            <div className="card-title">2. Environmental Bath Parameters</div>
            <div className="slider-group">
              <div className="slider-row">
                <span className="slider-sym">T₂*</span>
                <input
                  type="range"
                  min="8"
                  max="50"
                  value={t2Star}
                  onChange={(e) => {
                    setT2Star(Number(e.target.value));
                    restart(true);
                  }}
                />
                <span className="slider-val">{t2Star} μs</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">T₂</span>
                <input
                  type="range"
                  min="40"
                  max="400"
                  value={t2Markov}
                  onChange={(e) => {
                    setT2Markov(Number(e.target.value));
                    restart(true);
                  }}
                />
                <span className="slider-val">{t2Markov} μs</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">Drift</span>
                <input
                  type="range"
                  min="0"
                  max="8"
                  value={driftLevel}
                  onChange={(e) => {
                    setDriftLevel(Number(e.target.value));
                    restart(true);
                  }}
                />
                <span className="slider-val">{driftLevel === 0 ? 'Static' : `Level ${driftLevel}`}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Why Dynamical Decoupling Works</div>
            <p className="bit-explainer">
              In a Ramsey measurement, each repetition experiences a slightly different static offset δω (blue = fast, amber = slow). Averaging over Gaussian offsets yields rapid decay{' '}
              <MathTex tex="e^{-(t/T_2^*)^2}" />. A midpoint π-pulse flips every arrow across the axis so faster spins catch up to slower ones at t = T! When the bath itself drifts slowly (Drift &gt; 0), a single Hahn echo can no longer cancel the change—but rapid <strong>CPMG-4 / CPMG-8</strong> pulses act as a high-pass noise filter and restore coherence toward the intrinsic T₂ ceiling.
            </p>
            <div className="math-formula-block">
              <MathTex display tex="\langle e^{-i\delta\omega\,t}\rangle = e^{-\frac{1}{2}\sigma_\omega^2 t^2} = e^{-(t/T_2^*)^2}, \qquad T_2^* = \frac{\sqrt{2}}{\sigma_\omega}" />
            </div>
          </div>
        </div>
      </div>
      <LessonEmbed id="ramsey" />
    </section>
  );
}
