import { useMemo, useState } from 'react';
import {
  evaluatePsbReadout,
  findGroundOccupation,
  type SpinConfig,
} from '../../core/spinBlockade.ts';
import { useNav } from '../../hooks/useNav.ts';
import LabMission from '../LabMission.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import MathTex from '../MathTex.tsx';

const PSB_STEPS = [
  { step: 1, title: 'Tune Coulomb Blockade', desc: 'Set gates in the few-charge regime with well-defined occupations (1,1) or (0,2).' },
  { step: 2, title: 'Initialize (1,1)', desc: 'Load one spin carrier (electron or hole) into each quantum dot.' },
  { step: 3, title: 'Apply Control Pulse', desc: 'Microwave or electrical EDSR pulse rotates the spin into Singlet or Triplet.' },
  { step: 4, title: 'Pulse to Readout Point', desc: 'Detune near (1,1) → (0,2): allowed for S(1,1) → S(0,2), blocked for T(1,1).' },
  { step: 5, title: 'Measure Charge / Current', desc: 'Charge movement observed → Singlet-like; charge blocked → Triplet-like.' },
  { step: 6, title: 'Infer Spin Probability', desc: 'Convert charge-sensor / current readout into spin-state probability.' },
];

const CELL_COLORS: Record<string, string> = {
  '0,0': 'rgba(148, 163, 184, 0.14)',
  '1,0': 'rgba(59, 130, 246, 0.14)',
  '0,1': 'rgba(16, 185, 129, 0.14)',
  '1,1': 'rgba(37, 99, 235, 0.24)',
  '0,2': 'rgba(14, 124, 102, 0.26)',
  '2,0': 'rgba(124, 58, 237, 0.16)',
  '1,2': 'rgba(217, 119, 6, 0.16)',
  '2,1': 'rgba(217, 119, 6, 0.12)',
  '2,2': 'rgba(200, 30, 58, 0.14)',
};

export default function SpinBlockadeTab() {
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'spinblockade';

  // Start right inside the (1,1) -> (0,2) PSB readout window (ng2 - ng1 > 1 -> 0 < eps < E_ST)!
  const [ng1, setNg1] = useState(0.48);
  const [ng2, setNg2] = useState(1.78);
  const [mutualCoupling, setMutualCoupling] = useState(0.28);
  const [spinState, setSpinState] = useState<SpinConfig>('singlet');
  const [singletTripletMeV, setSingletTripletMeV] = useState(1.2);
  const [temperatureK, setTemperatureK] = useState(1.5);
  const [cotunnelingLeak, setCotunnelingLeak] = useState(0.05);
  const [activeStep, setActiveStep] = useState(4);

  const readout = useMemo(
    () =>
      evaluatePsbReadout({
        ng1,
        ng2,
        mutualCoupling,
        spinState,
        singletTripletMeV,
        temperatureK,
        cotunnelingLeak,
      }),
    [ng1, ng2, mutualCoupling, spinState, singletTripletMeV, temperatureK, cotunnelingLeak]
  );

  // Precompute 2D honeycomb grid cells (36 x 36) for crisp SVG rendering
  const gridN = 36;
  const maxNg = 2.4;
  const mapCells = useMemo(() => {
    const out: Array<{ x: number; y: number; key: string; n1: number; n2: number }> = [];
    for (let ix = 0; ix < gridN; ix++) {
      const g1 = ((ix + 0.5) / gridN) * maxNg;
      for (let iy = 0; iy < gridN; iy++) {
        const g2 = ((iy + 0.5) / gridN) * maxNg;
        const occ = findGroundOccupation(g1, g2, mutualCoupling);
        out.push({ x: ix, y: iy, key: `${occ.n1},${occ.n2}`, n1: occ.n1, n2: occ.n2 });
      }
    }
    return out;
  }, [mutualCoupling]);

  // SVG honeycomb geometry
  const mapSize = 310;
  const mPad = 34;
  const mInner = mapSize - mPad * 2;
  const cellW = mInner / gridN;
  const gxToSvg = (g1: number) => mPad + (g1 / maxNg) * mInner;
  const gyToSvg = (g2: number) => mapSize - mPad - (g2 / maxNg) * mInner;

  function handleMapClick(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * mapSize;
    const py = ((e.clientY - rect.top) / rect.height) * mapSize;
    const nextG1 = Math.max(0.05, Math.min(maxNg - 0.05, ((px - mPad) / mInner) * maxNg));
    const nextG2 = Math.max(0.05, Math.min(maxNg - 0.05, ((mapSize - mPad - py) / mInner) * maxNg));
    setNg1(Number(nextG1.toFixed(2)));
    setNg2(Number(nextG2.toFixed(2)));
  }

  function applyPresetPoint(label: 'init11' | 'psb' | 'highDet') {
    if (label === 'init11') {
      setNg1(1.05);
      setNg2(1.05);
      setActiveStep(2);
    } else if (label === 'psb') {
      setNg1(0.48);
      setNg2(1.78);
      setActiveStep(4);
    } else {
      setNg1(0.22);
      setNg2(2.08);
      setActiveStep(5);
    }
  }

  // Energy-level visual offsets for the double-dot diagram
  const e11Y = 112;
  const e02SY = Math.max(46, Math.min(182, e11Y + readout.detuningMeV * 24));
  const e02TY = Math.max(26, e02SY - singletTripletMeV * 26);

  return (
    <section
      id="tab-spinblockade"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">Quantum Dot Stability &amp; Pauli Spin Blockade Readout</h1>
        <p className="compare-subtitle">
          Explore Coulomb-blockade honeycomb stability diagrams and spin-to-charge conversion: pulse from (1,1) to (0,2) so a Singlet tunnels freely while a Triplet is blocked by the Pauli Exclusion Principle—enabling 1–5 K spin-qubit readout!
        </p>
      </div>

      <div className="hw-lab-layout">
        <LabMission
          missions={[
            {
              id: 'psb-observe-blockade',
              title: 'Demonstrate Pauli Spin Blockade on a Triplet state',
              goal: 'Place the operating point in the PSB readout window (0 < ε < E_ST), switch to Triplet T(1,1), and confirm current is blocked (< 25%) while Singlet contrast stays > 60%.',
              hint: 'Click "Pulse to PSB Window", select "Triplet T(1,1)", and verify the red BLOCKED indicator.',
              check: () =>
                readout.regime === 'psb-window' &&
                spinState === 'triplet' &&
                readout.currentSignal < 0.25 &&
                readout.readoutContrast > 0.6,
            },
            {
              id: 'psb-hot-qubit',
              title: 'Verify spin readout survives "hot" 4 K operation',
              goal: 'Raise temperature to T ≥ 4.0 K while keeping readout contrast above 50% (showing why PSB beats thermal Elzerman readout).',
              hint: 'Set T = 4.0 K in the PSB window with E_ST ≥ 1.2 meV (≫ k_B T ≈ 0.34 meV).',
              check: () =>
                readout.regime === 'psb-window' &&
                temperatureK >= 4.0 &&
                readout.readoutContrast > 0.5,
            },
          ]}
          onReset={() => {
            applyPresetPoint('psb');
            setSpinState('singlet');
            setTemperatureK(1.5);
            setSingletTripletMeV(1.2);
          }}
        />

        {/* Top Arena: Left = 2D Honeycomb Stability Diagram, Right = Double-Dot Energy Alignment & Spin Readout */}
        <div className="hw-two-grid">
          <div className="card hw-center-card">
            <div className="hw-graph-head" style={{ width: '100%' }}>
              <div className="card-title" style={{ marginBottom: 0 }}>
                1. Charge Stability Diagram (Click Anywhere)
              </div>
              <span className="hw-badge-pill">
                ({readout.occupation.n1}, {readout.occupation.n2})
              </span>
            </div>

            <svg
              viewBox={`0 0 ${mapSize} ${mapSize}`}
              className="hw-honeycomb-svg"
              onClick={handleMapClick}
              role="img"
              aria-label="Interactive 2D double quantum dot honeycomb charge stability diagram"
            >
              {mapCells.map((c) => (
                <rect
                  key={`${c.x}-${c.y}`}
                  x={mPad + c.x * cellW}
                  y={mapSize - mPad - (c.y + 1) * cellW}
                  width={cellW + 0.5}
                  height={cellW + 0.5}
                  fill={CELL_COLORS[c.key] || 'rgba(148,163,184,0.1)'}
                />
              ))}

              {/* Region occupation labels */}
              {[
                { label: '(0,0)', g1: 0.28, g2: 0.28 },
                { label: '(1,0)', g1: 1.15, g2: 0.28 },
                { label: '(0,1)', g1: 0.28, g2: 1.15 },
                { label: '(1,1)', g1: 1.12, g2: 1.12 },
                { label: '(0,2)', g1: 0.32, g2: 2.02 },
                { label: '(2,0)', g1: 2.02, g2: 0.32 },
                { label: '(1,2)', g1: 1.22, g2: 2.05 },
                { label: '(2,1)', g1: 2.05, g2: 1.22 },
              ].map((reg) => (
                <text
                  key={reg.label}
                  x={gxToSvg(reg.g1)}
                  y={gyToSvg(reg.g2)}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--text)"
                  opacity="0.78"
                  pointerEvents="none"
                >
                  {reg.label}
                </text>
              ))}

              {/* Axes */}
              <line x1={mPad} y1={mapSize - mPad} x2={mapSize - mPad} y2={mapSize - mPad} stroke="var(--text2)" strokeWidth="1.3" />
              <line x1={mPad} y1={mPad} x2={mPad} y2={mapSize - mPad} stroke="var(--text2)" strokeWidth="1.3" />
              <text x={mapSize / 2} y={mapSize - 8} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text2)">
                Gate Voltage V<tspan dy="2.5" fontSize="8">G1</tspan><tspan dy="-2.5"> (n</tspan><tspan dy="2.5" fontSize="8">g1</tspan><tspan dy="-2.5">)</tspan>
              </text>
              <text
                x="13"
                y={mapSize / 2}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="var(--text2)"
                transform={`rotate(-90, 13, ${mapSize / 2})`}
              >
                Gate Voltage V<tspan dy="2.5" fontSize="8">G2</tspan><tspan dy="-2.5"> (n</tspan><tspan dy="2.5" fontSize="8">g2</tspan><tspan dy="-2.5">)</tspan>
              </text>

              {/* Active operating point */}
              <circle
                cx={gxToSvg(ng1)}
                cy={gyToSvg(ng2)}
                r="7.5"
                fill={readout.regime === 'psb-window' ? '#0E7C66' : '#C81E3A'}
                stroke="#ffffff"
                strokeWidth="2"
              />
            </svg>

            <div className="hw-pill-row" style={{ marginTop: 8 }}>
              <button type="button" className="btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => applyPresetPoint('init11')}>
                Init (1,1)
              </button>
              <button type="button" className="btn-run" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => applyPresetPoint('psb')}>
                Pulse to PSB Window
              </button>
              <button type="button" className="btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => applyPresetPoint('highDet')}>
                High Detuning (ε &gt; E<sub>ST</sub>)
              </button>
            </div>
          </div>

          {/* RIGHT: DOUBLE-DOT ENERGY ALIGNMENT & SPIN-TO-CHARGE READOUT */}
          <div className="card">
            <div className="hw-graph-head">
              <div className="card-title" style={{ marginBottom: 0 }}>2. Spin-to-Charge Conversion (1,1) → (0,2)</div>
              <div className="hw-pill-row">
                <button
                  type="button"
                  className={`hw-pill${spinState === 'singlet' ? ' is-active' : ''}`}
                  style={spinState === 'singlet' ? { borderColor: '#0E7C66', color: '#0E7C66' } : undefined}
                  onClick={() => setSpinState('singlet')}
                >
                  Singlet S(1,1) ↑↓
                </button>
                <button
                  type="button"
                  className={`hw-pill${spinState === 'triplet' ? ' is-active' : ''}`}
                  style={spinState === 'triplet' ? { borderColor: '#C81E3A', color: '#C81E3A' } : undefined}
                  onClick={() => setSpinState('triplet')}
                >
                  Triplet T(1,1) ↑↑
                </button>
              </div>
            </div>

            {/* Double-Dot Potential Wells SVG */}
            <svg viewBox="0 0 460 205" className="hw-svg-plot" style={{ marginTop: 8 }} role="img" aria-label="Double quantum dot energy levels for Singlet and Triplet Pauli spin blockade">
              {/* Left & Right quantum dot wells */}
              <rect x="44" y="18" width="150" height="170" rx="10" fill="rgba(37, 99, 235, 0.07)" stroke="rgba(37, 99, 235, 0.35)" strokeWidth="1.4" />
              <rect x="266" y="18" width="150" height="170" rx="10" fill="rgba(14, 124, 102, 0.07)" stroke="rgba(14, 124, 102, 0.35)" strokeWidth="1.4" />
              <text x="119" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">Left + Right: (1,1)</text>
              <text x="341" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">Right Dot: (0,2)</text>

              {/* (1,1) level */}
              <line x1="68" y1={e11Y} x2="170" y2={e11Y} stroke={spinState === 'singlet' ? '#0E7C66' : '#C81E3A'} strokeWidth="3.2" />
              <text x="119" y={e11Y - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill={spinState === 'singlet' ? '#0E7C66' : '#C81E3A'}>
                {spinState === 'singlet' ? 'S(1,1)  |↑↓−↓↑⟩' : 'T(1,1)  |↑↑⟩'}
              </text>

              {/* (0,2) Singlet ground & Triplet excited */}
              <line x1="290" y1={e02SY} x2="392" y2={e02SY} stroke="#0E7C66" strokeWidth="3.2" />
              <text x="341" y={e02SY + 15} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0E7C66">
                S(0,2) ground
              </text>

              <line x1="290" y1={e02TY} x2="392" y2={e02TY} stroke="#C81E3A" strokeWidth="2.6" strokeDasharray="5 3" />
              <text x="341" y={e02TY - 7} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#C81E3A">
                T(0,2) (+E<tspan dy="2.5" fontSize="8">ST</tspan><tspan dy="-2.5"> = {singletTripletMeV.toFixed(1)} meV)</tspan>
              </text>

              {/* Tunneling arrow or Blocked X */}
              {spinState === 'singlet' && readout.singletAllowed ? (
                <g>
                  <line x1="176" y1={e11Y} x2="282" y2={e02SY} stroke="#0E7C66" strokeWidth="3" />
                  <polygon points="286,0 274,-6 274,6" fill="#0E7C66" transform={`translate(0,${e02SY})`} />
                  <text x="230" y={(e11Y + e02SY) / 2 - 12} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0E7C66">
                    ALLOWED →
                  </text>
                </g>
              ) : spinState === 'triplet' && readout.tripletBlocked ? (
                <g>
                  <line x1="176" y1={e11Y} x2="282" y2={e02SY} stroke="#C81E3A" strokeWidth="2.2" strokeDasharray="4 4" />
                  <text x="230" y={(e11Y + e02SY) / 2 - 8} textAnchor="middle" fontSize="12" fontWeight="800" fill="#C81E3A">
                    ✕ PAULI BLOCKED
                  </text>
                </g>
              ) : (
                <text x="230" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--text2)">
                  {readout.regime === 'unblocked-high-detuning'
                    ? 'T(0,2) Accessible → Unblocked'
                    : 'Coulomb Blockade (ε ≤ 0)'}
                </text>
              )}
            </svg>

            <div className="hw-metric-grid" style={{ marginTop: 10 }}>
              <div className="hw-metric-box">
                <span>Detuning ε</span>
                <strong>{readout.detuningMeV.toFixed(2)} meV</strong>
              </div>
              <div className="hw-metric-box">
                <span>Measured Current I<sub>SD</sub></span>
                <strong style={{ color: readout.currentSignal > 0.5 ? '#0E7C66' : '#C81E3A' }}>
                  {(readout.currentSignal * 100).toFixed(0)}% {readout.currentSignal > 0.5 ? '(Signal)' : '(Blocked)'}
                </strong>
              </div>
              <div className="hw-metric-box">
                <span>Readout Contrast</span>
                <strong style={{ color: readout.readoutContrast > 0.5 ? '#0E7C66' : '#D97706' }}>
                  {(readout.readoutContrast * 100).toFixed(0)}%
                </strong>
              </div>
              <div className="hw-metric-box">
                <span>Thermal k<sub>B</sub>T</span>
                <strong>{readout.kBTMeV.toFixed(2)} meV ({temperatureK.toFixed(1)} K)</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Sliders + 6-Step Protocol */}
        <div className="hw-two-grid">
          <div className="card">
            <div className="card-title">3. Device &amp; Cryostat Parameters</div>
            <div className="slider-group">
              <div className="slider-row">
                <span className="slider-sym">E<sub>ST</sub></span>
                <input type="range" min="3" max="25" value={Math.round(singletTripletMeV * 10)} onChange={(e) => setSingletTripletMeV(Number(e.target.value) / 10)} />
                <span className="slider-val">{singletTripletMeV.toFixed(1)} meV</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">Temp T</span>
                <input type="range" min="1" max="60" value={Math.round(temperatureK * 10)} onChange={(e) => setTemperatureK(Number(e.target.value) / 10)} />
                <span className="slider-val">{temperatureK.toFixed(1)} K</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">E<sub>m</sub>/E<sub>c</sub></span>
                <input type="range" min="5" max="42" value={Math.round(mutualCoupling * 100)} onChange={(e) => setMutualCoupling(Number(e.target.value) / 100)} />
                <span className="slider-val">{mutualCoupling.toFixed(2)}</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">Cotunnel</span>
                <input type="range" min="0" max="60" value={Math.round(cotunnelingLeak * 100)} onChange={(e) => setCotunnelingLeak(Number(e.target.value) / 100)} />
                <span className="slider-val">{Math.round(cotunnelingLeak * 100)}%</span>
              </div>
            </div>
            <div className="math-formula-block" style={{ marginTop: 10 }}>
              <MathTex display tex="\text{PSB Readout Condition:} \quad k_B T \ll \varepsilon < E_{\mathrm{ST}}" />
            </div>
          </div>

          <div className="card">
            <div className="card-title">6-Step Experimental Pauli Spin Blockade Protocol</div>
            <div className="hw-step-list">
              {PSB_STEPS.map((st) => (
                <button
                  key={st.step}
                  type="button"
                  className={`hw-step-item${activeStep === st.step ? ' is-active' : ''}`}
                  onClick={() => {
                    setActiveStep(st.step);
                    if (st.step <= 2) applyPresetPoint('init11');
                    else if (st.step >= 4) applyPresetPoint('psb');
                  }}
                >
                  <span className="hw-step-num">{st.step}</span>
                  <span>
                    <strong>{st.title}:</strong> {st.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <LessonEmbed id="spinblockade" />
    </section>
  );
}
