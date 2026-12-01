import { useMemo, useState } from 'react';
import { simulateTransmonDrag } from '../../core/transmonDrag.ts';
import { useNav } from '../../hooks/useNav.ts';
import LabMission from '../LabMission.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import MathTex from '../MathTex.tsx';

export default function TransmonTab() {
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'transmon';

  const [gateDurationNs, setGateDurationNs] = useState(10);
  const [anharmonicityMHz, setAnharmonicityMHz] = useState(-220);
  const [dragEnabled, setDragEnabled] = useState(false);
  const [dragLambda, setDragLambda] = useState(0.5);

  const res = useMemo(
    () =>
      simulateTransmonDrag({
        gateDurationNs,
        anharmonicityMHz,
        dragEnabled,
        dragLambda,
      }),
    [gateDurationNs, anharmonicityMHz, dragEnabled, dragLambda]
  );

  const leakageSuppression =
    dragEnabled && res.finalLeakage > 1e-9
      ? res.noDragFinalLeakage / res.finalLeakage
      : 1;

  // Time-domain plot geometry
  const tw = 520;
  const th = 220;
  const tPadL = 42;
  const tPadR = 14;
  const tPadT = 16;
  const tPadB = 28;
  const txOf = (t: number) => tPadL + (t / gateDurationNs) * (tw - tPadL - tPadR);
  const tyOf = (v: number) => tPadT + (1 - Math.max(0, Math.min(1, v))) * (th - tPadT - tPadB);
  const tPoly = (fn: (s: (typeof res.steps)[number]) => number) =>
    res.steps.map((s) => `${txOf(s.tNs).toFixed(1)},${tyOf(fn(s)).toFixed(1)}`).join(' ');

  // Spectrum plot geometry (f from -420 to +220 MHz)
  const sw = 520;
  const sh = 220;
  const sPadL = 42;
  const sPadR = 14;
  const sPadT = 22;
  const sPadB = 28;
  const sxOf = (f: number) => sPadL + ((f + 420) / 640) * (sw - sPadL - sPadR);
  const syOf = (p: number) => sPadT + (1 - Math.max(0, Math.min(1.1, p)) / 1.1) * (sh - sPadT - sPadB);
  const sPolyNoDrag = res.spectrum.map((s) => `${sxOf(s.freqMHz).toFixed(1)},${syOf(s.powerNoDrag).toFixed(1)}`).join(' ');
  const sPolyActive = res.spectrum.map((s) => `${sxOf(s.freqMHz).toFixed(1)},${syOf(s.powerActive).toFixed(1)}`).join(' ');

  return (
    <section
      id="tab-transmon"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">3-Level Transmon &amp; DRAG Leakage Simulator</h1>
        <p className="compare-subtitle">
          Fast microwave gates broaden in frequency and spill across the anharmonicity gap α into |2⟩. Toggle DRAG quadrature pulse shaping to carve a spectral notch directly over ω₁₂ and suppress subspace leakage!
        </p>
      </div>

      <div className="hw-lab-layout">
        <LabMission
          missions={[
            {
              id: 'transmon-trigger-leakage',
              title: 'Trigger |1⟩ → |2⟩ leakage with an ultra-fast pulse',
              goal: 'Turn DRAG OFF and shorten gate duration t_Gate ≤ 9 ns until final leakage p_leak exceeds 3%.',
              hint: 'Set DRAG OFF and drag t_Gate down to 7–8 ns.',
              check: () => !dragEnabled && gateDurationNs <= 9 && res.finalLeakage > 0.03,
            },
            {
              id: 'transmon-drag-suppress',
              title: 'Suppress leakage using DRAG pulse shaping',
              goal: 'Keep a fast gate (t_Gate ≤ 12 ns), enable DRAG shaping, and push final leakage below 0.5% while maintaining P(|1⟩) > 99%.',
              hint: 'Toggle DRAG Pulse Shaping ON and tune λ near 0.50.',
              check: () => dragEnabled && gateDurationNs <= 12 && res.finalLeakage < 0.005 && res.finalP1 > 0.99,
            },
          ]}
          onReset={() => {
            setGateDurationNs(10);
            setAnharmonicityMHz(-220);
            setDragEnabled(false);
            setDragLambda(0.5);
          }}
        />

        {/* Controls Card */}
        <div className="card">
          <div className="hw-two-grid" style={{ alignItems: 'center' }}>
            <div className="slider-group">
              <div className="slider-row">
                <span className="slider-sym">t<sub>Gate</sub></span>
                <input type="range" min="6" max="36" value={gateDurationNs} onChange={(e) => setGateDurationNs(Number(e.target.value))} />
                <span className="slider-val">{gateDurationNs} ns</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">α/2π</span>
                <input type="range" min="-350" max="-140" step="10" value={anharmonicityMHz} onChange={(e) => setAnharmonicityMHz(Number(e.target.value))} />
                <span className="slider-val">{anharmonicityMHz} MHz</span>
              </div>
              {dragEnabled && (
                <div className="slider-row">
                  <span className="slider-sym">λ<sub>DRAG</sub></span>
                  <input type="range" min="0" max="120" value={Math.round(dragLambda * 100)} onChange={(e) => setDragLambda(Number(e.target.value) / 100)} />
                  <span className="slider-val">{dragLambda.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div>
              <label className="noise-echo-toggle" style={{ marginTop: 0 }}>
                <input type="checkbox" checked={dragEnabled} onChange={(e) => setDragEnabled(e.target.checked)} />
                <span>Enable DRAG Quadrature Shaping: Ω<sub>Q</sub>(t) = −(λ/α) dΩ<sub>I</sub>/dt</span>
              </label>
              <div className="hw-metric-grid" style={{ marginTop: 10 }}>
                <div className="hw-metric-box">
                  <span>Final Gate P(|1⟩)</span>
                  <strong style={{ color: res.finalP1 > 0.99 ? '#0E7C66' : '#2563EB' }}>{(res.finalP1 * 100).toFixed(2)}%</strong>
                </div>
                <div className="hw-metric-box">
                  <span>Final Leakage p<sub>leak</sub></span>
                  <strong style={{ color: res.finalLeakage > 0.01 ? '#C81E3A' : '#0E7C66' }}>
                    {(res.finalLeakage * 100).toFixed(3)}%
                  </strong>
                </div>
                <div className="hw-metric-box">
                  <span>Peak Mid-Gate |2⟩</span>
                  <strong>{(res.peakLeakage * 100).toFixed(2)}%</strong>
                </div>
                <div className="hw-metric-box">
                  <span>DRAG Reduction</span>
                  <strong style={{ color: '#0E7C66' }}>
                    {dragEnabled ? `${leakageSuppression.toFixed(1)}× lower` : 'DRAG Off'}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dual Plots: Time-domain populations + Frequency-domain Fourier spectrum */}
        <div className="hw-two-grid">
          <div className="card">
            <div className="hw-graph-head">
              <div className="card-title" style={{ marginBottom: 0 }}>3-Level Populations During X-Pulse</div>
              <div className="hw-legend">
                <span><i style={{ background: '#2563EB' }} /> P(|0⟩)</span>
                <span><i style={{ background: '#0E7C66' }} /> P(|1⟩)</span>
                <span><i style={{ background: '#C81E3A' }} /> P(|2⟩) Leakage</span>
              </div>
            </div>
            <svg viewBox={`0 0 ${tw} ${th}`} className="hw-svg-plot" role="img" aria-label="Time evolution of 3-level transmon populations P0, P1, and leakage P2">
              {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                <g key={v}>
                  <line x1={tPadL} y1={tyOf(v)} x2={tw - tPadR} y2={tyOf(v)} stroke="var(--border2)" strokeDasharray={v === 0 ? undefined : '3 4'} strokeWidth="0.8" />
                  <text x={tPadL - 6} y={tyOf(v) + 3.5} textAnchor="end" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">{v.toFixed(2)}</text>
                </g>
              ))}
              {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                <text key={f} x={txOf(f * gateDurationNs)} y={th - 8} textAnchor="middle" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                  {(f * gateDurationNs).toFixed(1)} ns
                </text>
              ))}
              <polyline fill="none" stroke="#2563EB" strokeWidth="2.0" points={tPoly((s) => s.p0)} />
              <polyline fill="none" stroke="#0E7C66" strokeWidth="2.4" points={tPoly((s) => s.p1)} />
              <polyline fill="none" stroke="#C81E3A" strokeWidth="2.5" points={tPoly((s) => s.p2)} />
            </svg>
          </div>

          <div className="card">
            <div className="hw-graph-head">
              <div className="card-title" style={{ marginBottom: 0 }}>Pulse Fourier Spectrum vs. ω₀₁ and ω₁₂</div>
              <div className="hw-legend">
                <span><i style={{ background: '#94A3B8' }} /> Plain Gaussian</span>
                <span><i style={{ background: '#0E7C66' }} /> Active Pulse</span>
              </div>
            </div>
            <svg viewBox={`0 0 ${sw} ${sh}`} className="hw-svg-plot" role="img" aria-label="Fourier power spectrum showing DRAG notch at anharmonicity frequency alpha">
              {[0, 0.5, 1.0].map((v) => (
                <line key={v} x1={sPadL} y1={syOf(v)} x2={sw - sPadR} y2={syOf(v)} stroke="var(--border2)" strokeDasharray={v === 0 ? undefined : '3 4'} strokeWidth="0.8" />
              ))}
              {[-400, -300, -200, -100, 0, 100, 200].map((f) => (
                <text key={f} x={sxOf(f)} y={sh - 8} textAnchor="middle" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                  {f}
                </text>
              ))}

              {/* Target qubit transition omega_01 (f = 0) */}
              <line x1={sxOf(0)} y1={sPadT} x2={sxOf(0)} y2={sh - sPadB} stroke="#2563EB" strokeWidth="1.4" strokeDasharray="4 3" />
              <text x={sxOf(0) + 4} y={sPadT - 5} fontSize="10" fontWeight="700" fill="#2563EB">ω₀₁ (Qubit)</text>

              {/* Leakage transition omega_12 (f = anharmonicityMHz) */}
              <line x1={sxOf(anharmonicityMHz)} y1={sPadT} x2={sxOf(anharmonicityMHz)} y2={sh - sPadB} stroke="#C81E3A" strokeWidth="1.6" strokeDasharray="4 3" />
              <text x={sxOf(anharmonicityMHz)} y={sPadT - 5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#C81E3A">
                ω₁₂ (α = {anharmonicityMHz} MHz)
              </text>

              <polyline fill="none" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="4 3" points={sPolyNoDrag} />
              <polyline fill="none" stroke={dragEnabled ? '#0E7C66' : '#C81E3A'} strokeWidth="2.5" points={sPolyActive} />
            </svg>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Rotating-Frame 3-Level Transmon Hamiltonian &amp; DRAG Principle</div>
          <div className="math-formula-block">
            <MathTex
              display
              tex="\frac{H(t)}{\hbar} = \alpha\,|2\rangle\langle 2| + \frac{\Omega_I(t)}{2}\big(|0\rangle\langle 1| + \sqrt{2}|1\rangle\langle 2| + \text{h.c.}\big) + \frac{\Omega_Q(t)}{2}\big(-i|0\rangle\langle 1| - i\sqrt{2}|1\rangle\langle 2| + \text{h.c.}\big)"
            />
          </div>
          <p className="bit-explainer" style={{ marginTop: 8 }}>
            By the time–frequency uncertainty relation, shortening a Gaussian gate pulse to t<sub>Gate</sub> ~ 6–10 ns broadens its spectrum across the anharmonicity α = ω₁₂ − ω₀₁, exciting |1⟩ → |2⟩ leakage. Adding the derivative quadrature component Ω<sub>Q</sub>(t) = −(λ/α) dΩ<sub>I</sub>/dt shifts the spectral zero directly onto ω₁₂, suppressing leakage by an order of magnitude without slowing down the gate!
          </p>
        </div>
      </div>
      <LessonEmbed id="transmon" />
    </section>
  );
}
