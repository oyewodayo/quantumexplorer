import { useMemo, useState } from 'react';
import {
  RB87_70S_C6_GHZ_UM6,
  simulateRydbergCzGate,
  sweepRydbergDistanceCurve,
} from '../../core/rydberg.ts';
import { useNav } from '../../hooks/useNav.ts';
import Explainer from '../Explainer.tsx';
import InteractiveEquation from '../InteractiveEquation.tsx';
import LabMission from '../LabMission.tsx';
import MathTex from '../MathTex.tsx';

type TweezerStage = 0 | 1 | 2 | 3;

const TWEEZER_STAGES: Array<{
  id: TweezerStage;
  label: string;
  title: string;
  desc: string;
}> = [
  {
    id: 0,
    label: '1. Storage Zone',
    title: 'Stage 1 · Coherent Hyperfine Storage (Block A & Block B)',
    desc: 'Two [[7, 1, 3]] Steane logical qubits (7 atoms each) sit safely in the Storage Zone, far from the Rydberg excitation beam. Hyperfine clock states store quantum information with coherence times exceeding 1 second while decoupled from interactions.',
  },
  {
    id: 1,
    label: '2. AOD Tweezer Shuttle',
    title: 'Stage 2 · Coherent Optical Tweezer Transport (Reconfigurable Connectivity)',
    desc: 'Acousto-optic deflectors (AODs) smoothly translate all 7 atoms of Block B in parallel into the Entangling Zone, aligning each physical atom b_i directly next to its partner a_i from Block A at R = 4.0 µm < R_b — with zero SWAP chains!',
  },
  {
    id: 2,
    label: '3. Global Rydberg Pulse (Transversal CZ)',
    title: 'Stage 3 · Single Global Rydberg Pulse Executes Bitwise Transversal CZ',
    desc: 'Because intra-pair distance satisfies R < R_b while neighboring pairs sit > 12 µm > R_b apart, ONE global Rydberg laser pulse executes all 7 physical CZ gates in parallel — implementing a fault-tolerant transversal logical CZ between blocks (Bluvstein et al., Nature 626, 2024).',
  },
  {
    id: 3,
    label: '4. Return / Readout Zone',
    title: 'Stage 4 · Shuttle Back to Storage or Mid-Circuit Readout Zone',
    desc: 'Optical tweezers separate the entangled logical blocks back into Storage (or transport ancilla blocks into the spatially isolated Readout Zone for fluorescence imaging without scattering photons onto data atoms).',
  },
];

export default function RydbergTab() {
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'rydberg';

  const [distanceUm, setDistanceUm] = useState(4.2);
  const [rabiMHz, setRabiMHz] = useState(4.0);
  const [c6GHzUm6, setC6GHzUm6] = useState(RB87_70S_C6_GHZ_UM6);
  const [tweezerStage, setTweezerStage] = useState<TweezerStage>(0);
  const [sawBlockadeFail, setSawBlockadeFail] = useState(false);

  const res = useMemo(
    () => simulateRydbergCzGate({ distanceUm, rabiMHz, c6GHzUm6 }),
    [distanceUm, rabiMHz, c6GHzUm6]
  );

  const sweep = useMemo(
    () => sweepRydbergDistanceCurve(rabiMHz, c6GHzUm6),
    [rabiMHz, c6GHzUm6]
  );

  function updateDistance(nextR: number) {
    setDistanceUm(nextR);
    if (nextR > res.blockadeRadiusUm + 1.5) setSawBlockadeFail(true);
  }

  // Time-domain population plot geometry
  const tw = 520;
  const th = 220;
  const tPadL = 42;
  const tPadR = 14;
  const tPadT = 18;
  const tPadB = 30;
  const txOf = (tauPi: number) => tPadL + (tauPi / 4) * (tw - tPadL - tPadR);
  const tyOf = (v: number) => tPadT + (1 - Math.max(0, Math.min(1, v))) * (th - tPadT - tPadB);
  const tPoly = (fn: (s: (typeof res.samples)[number]) => number) =>
    res.samples.map((s) => `${txOf(s.tauPi).toFixed(1)},${tyOf(fn(s)).toFixed(1)}`).join(' ');

  // Distance sweep plot geometry (R from 2.5 to 14 µm)
  const sw = 520;
  const sh = 220;
  const sPadL = 42;
  const sPadR = 14;
  const sPadT = 18;
  const sPadB = 30;
  const sxOf = (r: number) => sPadL + ((r - 2.5) / 11.5) * (sw - sPadL - sPadR);
  const syOf = (v: number) => sPadT + (1 - Math.max(0, Math.min(1, v))) * (sh - sPadT - sPadB);
  const fidPoly = sweep.map((pt) => `${sxOf(pt.distanceUm).toFixed(1)},${syOf(pt.czFidelity).toFixed(1)}`).join(' ');
  const leakPoly = sweep
    .map((pt) => `${sxOf(pt.distanceUm).toFixed(1)},${syOf(pt.peakDoubleExcitation).toFixed(1)}`)
    .join(' ');

  // Visual 2-atom blockade geometry scale: 1 µm = 24 px
  const atom1X = 148;
  const atomY = 104;
  const pxPerUm = 22;
  const atom2X = atom1X + distanceUm * pxPerUm;
  const rbPx = Math.min(220, res.blockadeRadiusUm * pxPerUm);

  const entPhaseDeg = (res.entanglingPhaseRad * 180) / Math.PI;
  const vDisplay =
    res.vShiftMHz >= 1000
      ? `${(res.vShiftMHz / 1000).toFixed(2)} GHz`
      : res.vShiftMHz >= 1
        ? `${res.vShiftMHz.toFixed(1)} MHz`
        : `${(res.vShiftMHz * 1000).toFixed(0)} kHz`;

  // 7-atom Steane logical block positions across the 3 processor zones
  const blockAtoms = [0, 1, 2, 3, 4, 5, 6];
  const atomAX = (i: number) => (tweezerStage === 1 || tweezerStage === 2 ? 266 + i * 38 : 66 + (i % 4) * 34);
  const atomAY = (i: number) => (tweezerStage === 1 || tweezerStage === 2 ? 78 : 54 + Math.floor(i / 4) * 38);
  const atomBX = (i: number) =>
    tweezerStage === 1 || tweezerStage === 2
      ? 266 + i * 38
      : tweezerStage === 3
        ? 590 + (i % 4) * 34
        : 66 + (i % 4) * 34;
  const atomBY = (i: number) =>
    tweezerStage === 1 || tweezerStage === 2
      ? 116
      : tweezerStage === 3
        ? 66 + Math.floor(i / 4) * 38
        : 146 + Math.floor(i / 4) * 38;

  return (
    <section
      id="tab-rydberg"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">Neutral-Atom / Rydberg Array Simulator</h1>
        <p className="compare-subtitle">
          Explore van der Waals Rydberg blockade (V(R) = C₆/R⁶), simulate a native two-qubit CZ gate vs. blockade failure as R crosses R<sub>b</sub>, and shuttle encoded logical blocks via reconfigurable optical tweezers for transversal entangling gates.
        </p>
      </div>

      <div className="hw-lab-layout">
        <LabMission
          missions={[
            {
              id: 'rydberg-cz-blockade',
              title: 'Achieve a high-fidelity (>99%) native Rydberg CZ gate',
              goal: 'Bring two ⁸⁷Rb atoms well inside the blockade radius (R < R_b) until the controlled phase reaches ~180° and CZ gate fidelity exceeds 99%.',
              hint: 'Drag separation R below 5.0 µm (with Ω/2π ≈ 4 MHz, R_b ≈ 7.75 µm) and watch P(|rr⟩) collapse near 0%!',
              check: () => res.isBlockaded && res.czFidelity > 0.99 && res.peakDoubleExcitation < 0.02,
            },
            {
              id: 'rydberg-blockade-failure',
              title: 'Trigger blockade failure (R > R_b) and execute a transversal tweezer CZ',
              goal: 'Pull Atom 2 outside the blockade sphere (R > R_b + 1.5 µm) to watch double excitation P(|rr⟩) surge and CZ fidelity collapse, then step the Optical Tweezer Zone to Stage 3 (Global Rydberg Pulse).',
              hint: 'Slide R above 10 µm first, then click "3. Global Rydberg Pulse (Transversal CZ)" in the Optical Tweezer panel below.',
              check: () => sawBlockadeFail && tweezerStage === 2,
            },
          ]}
          onReset={() => {
            setDistanceUm(4.2);
            setRabiMHz(4.0);
            setC6GHzUm6(RB87_70S_C6_GHZ_UM6);
            setTweezerStage(0);
            setSawBlockadeFail(false);
          }}
        />

        {/* Controls + Live 2-Atom Optical Tweezer Blockade Geometry */}
        <div className="card">
          <div className="hw-two-grid" style={{ alignItems: 'center' }}>
            <div>
              <div className="card-title" style={{ marginBottom: 10 }}>
                ⁸⁷Rb Rydberg Pair Controls (|70S₁/₂⟩)
              </div>
              <div className="slider-group">
                <div className="slider-row">
                  <span className="slider-sym" style={{ minWidth: 56 }}>R (µm)</span>
                  <input
                    type="range"
                    min="25"
                    max="140"
                    value={Math.round(distanceUm * 10)}
                    onChange={(e) => updateDistance(Number(e.target.value) / 10)}
                  />
                  <span className="slider-val" style={{ minWidth: 64 }}>{distanceUm.toFixed(1)} µm</span>
                </div>
                <div className="slider-row">
                  <span className="slider-sym" style={{ minWidth: 56 }}>Ω / 2π</span>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={Math.round(rabiMHz * 10)}
                    onChange={(e) => setRabiMHz(Number(e.target.value) / 10)}
                  />
                  <span className="slider-val" style={{ minWidth: 64 }}>{rabiMHz.toFixed(1)} MHz</span>
                </div>
                <div className="slider-row">
                  <span className="slider-sym" style={{ minWidth: 56 }}>C₆ / h</span>
                  <input
                    type="range"
                    min="150"
                    max="2000"
                    step="10"
                    value={Math.round(c6GHzUm6)}
                    onChange={(e) => setC6GHzUm6(Number(e.target.value))}
                  />
                  <span className="slider-val" style={{ minWidth: 64 }}>{Math.round(c6GHzUm6)} GHz·µm⁶</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                <button
                  type="button"
                  className="preset-btn"
                  style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                  onClick={() => updateDistance(4.0)}
                >
                  Strong Blockade (4.0 µm)
                </button>
                <button
                  type="button"
                  className="preset-btn"
                  style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                  onClick={() => updateDistance(Number(res.blockadeRadiusUm.toFixed(1)))}
                >
                  At Boundary R = R<sub>b</sub>
                </button>
                <button
                  type="button"
                  className="preset-btn"
                  style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                  onClick={() => updateDistance(11.5)}
                >
                  Blockade Failure (11.5 µm)
                </button>
              </div>
            </div>

            {/* Live Blockade Radius SVG */}
            <div>
              <svg
                viewBox="0 0 490 198"
                className="hw-svg-plot"
                role="img"
                aria-label="Two neutral atoms in optical tweezers showing Rydberg blockade sphere radius R_b versus separation R"
              >
                {/* Blockade sphere around Atom 1 */}
                <circle
                  cx={atom1X}
                  cy={atomY}
                  r={rbPx}
                  fill={res.isBlockaded ? 'rgba(14, 124, 102, 0.11)' : 'rgba(200, 30, 58, 0.08)'}
                  stroke={res.isBlockaded ? '#0E7C66' : '#C81E3A'}
                  strokeWidth={1.8}
                  strokeDasharray="6 4"
                />
                {/* Radius indicator */}
                <line
                  x1={atom1X}
                  y1={atomY}
                  x2={atom1X}
                  y2={Math.max(14, atomY - rbPx)}
                  stroke={res.isBlockaded ? '#0E7C66' : '#C81E3A'}
                  strokeWidth={1.2}
                  strokeDasharray="3 3"
                />
                <text
                  x={atom1X + 6}
                  y={Math.max(24, atomY - rbPx + 14)}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill={res.isBlockaded ? '#0E7C66' : '#C81E3A'}
                >
                  R<tspan dy="3" fontSize="8">b</tspan><tspan dy="-3"> = {res.blockadeRadiusUm.toFixed(2)} µm</tspan>
                </text>

                {/* Separation arrow between Atom 1 and Atom 2 */}
                <line
                  x1={atom1X + 16}
                  y1={atomY}
                  x2={Math.min(468, atom2X) - 16}
                  y2={atomY}
                  stroke="var(--text2)"
                  strokeWidth={1.8}
                />
                <text
                  x={(atom1X + Math.min(468, atom2X)) / 2}
                  y={atomY - 10}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill="var(--text)"
                >
                  R = {distanceUm.toFixed(1)} µm
                </text>

                {/* Atom 1 (Control) */}
                <circle cx={atom1X} cy={atomY} r={14} fill="#2563EB" stroke="#ffffff" strokeWidth={2} />
                <text x={atom1X} y={atomY + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff" fontFamily="JetBrains Mono, monospace">
                  A1
                </text>

                {/* Atom 2 (Target) */}
                <circle
                  cx={Math.min(468, atom2X)}
                  cy={atomY}
                  r={14}
                  fill={res.isBlockaded ? '#0E7C66' : '#C81E3A'}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <text
                  x={Math.min(468, atom2X)}
                  y={atomY + 4}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill="#ffffff"
                  fontFamily="JetBrains Mono, monospace"
                >
                  A2
                </text>

                {/* Regime banner at bottom */}
                <text
                  x={245}
                  y={184}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={res.isBlockaded ? '#0E7C66' : '#C81E3A'}
                >
                  {res.isBlockaded
                    ? `BLOCKADED (V/ħΩ = ${res.blockadeRatio.toFixed(1)}) — |rr⟩ shifted far off-resonance`
                    : `BLOCKADE FAILED (V/ħΩ = ${res.blockadeRatio.toFixed(2)}) — both atoms excite into |rr⟩`}
                </text>
              </svg>
            </div>
          </div>

          <div className="hw-metric-grid" style={{ marginTop: 12 }}>
            <div className="hw-metric-box">
              <span>van der Waals Shift V(R)</span>
              <strong>{vDisplay}</strong>
            </div>
            <div className="hw-metric-box">
              <span>Controlled Phase φ<sub>ent</sub></span>
              <strong style={{ color: Math.abs(entPhaseDeg - 180) < 15 ? '#0E7C66' : '#C81E3A' }}>
                {entPhaseDeg.toFixed(1)}° (ideal 180°)
              </strong>
            </div>
            <div className="hw-metric-box">
              <span>Peak Double-Rydberg P(|rr⟩)</span>
              <strong style={{ color: res.peakDoubleExcitation < 0.05 ? '#0E7C66' : '#C81E3A' }}>
                {(res.peakDoubleExcitation * 100).toFixed(2)}%
              </strong>
            </div>
            <div className="hw-metric-box">
              <span>Native CZ Fidelity</span>
              <strong style={{ color: res.czFidelity > 0.98 ? '#0E7C66' : '#D97706' }}>
                {(res.czFidelity * 100).toFixed(2)}% ({res.gateDurationNs.toFixed(0)} ns)
              </strong>
            </div>
          </div>
        </div>

        {/* Dual Physics Plots: 3-Pulse CZ Dynamics + Blockade Breakdown vs Distance */}
        <div className="hw-two-grid">
          <div className="card">
            <div className="hw-graph-head">
              <div className="card-title" style={{ marginBottom: 0 }}>
                3-Pulse Rydberg CZ Dynamics (π – 2π – π)
              </div>
              <div className="hw-legend">
                <span><i style={{ background: '#2563EB' }} /> P(|11⟩)</span>
                <span><i style={{ background: '#0E7C66' }} /> P(|r1⟩)</span>
                <span><i style={{ background: '#C81E3A' }} /> P(|rr⟩)</span>
                <span><i style={{ background: '#D97706' }} /> P(|0r⟩)</span>
              </div>
            </div>
            <svg
              viewBox={`0 0 ${tw} ${th}`}
              className="hw-svg-plot"
              role="img"
              aria-label="Time evolution of 2-atom Rydberg CZ gate populations showing blockade suppression of |rr>"
            >
              {/* Pulse 2 shaded window [1..3] */}
              <rect
                x={txOf(1)}
                y={tPadT}
                width={txOf(3) - txOf(1)}
                height={th - tPadT - tPadB}
                fill="rgba(37, 99, 235, 0.06)"
              />
              {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                <g key={v}>
                  <line x1={tPadL} y1={tyOf(v)} x2={tw - tPadR} y2={tyOf(v)} stroke="var(--border2)" strokeDasharray={v === 0 ? undefined : '3 4'} strokeWidth="0.8" />
                  <text x={tPadL - 6} y={tyOf(v) + 3.5} textAnchor="end" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                    {v.toFixed(2)}
                  </text>
                </g>
              ))}
              {[
                { tau: 0, lbl: '0' },
                { tau: 1, lbl: 'π/Ω' },
                { tau: 3, lbl: '3π/Ω' },
                { tau: 4, lbl: '4π/Ω' },
              ].map((t) => (
                <text key={t.tau} x={txOf(t.tau)} y={th - 9} textAnchor="middle" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                  {t.lbl}
                </text>
              ))}
              <text x={(txOf(1) + txOf(3)) / 2} y={tPadT + 12} textAnchor="middle" fontSize="9" fontWeight="700" fill="#2563EB">
                Pulse 2 (2π on A2)
              </text>
              <polyline fill="none" stroke="#D97706" strokeWidth="1.6" strokeDasharray="4 3" points={tPoly((s) => s.p0r)} />
              <polyline fill="none" stroke="#2563EB" strokeWidth="2.0" points={tPoly((s) => s.p11)} />
              <polyline fill="none" stroke="#0E7C66" strokeWidth="2.2" points={tPoly((s) => s.pr1)} />
              <polyline fill="none" stroke="#C81E3A" strokeWidth="2.5" points={tPoly((s) => s.prr)} />
            </svg>
          </div>

          <div className="card">
            <div className="hw-graph-head">
              <div className="card-title" style={{ marginBottom: 0 }}>
                CZ Fidelity &amp; Blockade Failure vs. Separation R
              </div>
              <div className="hw-legend">
                <span><i style={{ background: '#0E7C66' }} /> CZ Fidelity</span>
                <span><i style={{ background: '#C81E3A' }} /> Peak P(|rr⟩)</span>
              </div>
            </div>
            <svg
              viewBox={`0 0 ${sw} ${sh}`}
              className="hw-svg-plot"
              role="img"
              aria-label="CZ gate fidelity and double-Rydberg excitation versus atomic separation R"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                <g key={v}>
                  <line x1={sPadL} y1={syOf(v)} x2={sw - sPadR} y2={syOf(v)} stroke="var(--border2)" strokeDasharray={v === 0 ? undefined : '3 4'} strokeWidth="0.8" />
                  <text x={sPadL - 6} y={syOf(v) + 3.5} textAnchor="end" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                    {Math.round(v * 100)}%
                  </text>
                </g>
              ))}
              {[3, 5, 7, 9, 11, 13].map((r) => (
                <text key={r} x={sxOf(r)} y={sh - 9} textAnchor="middle" fontSize="9.5" fill="var(--text2)" fontFamily="JetBrains Mono, monospace">
                  {r} µm
                </text>
              ))}
              {/* Blockade radius R_b vertical marker */}
              {res.blockadeRadiusUm >= 2.5 && res.blockadeRadiusUm <= 14 && (
                <g>
                  <line
                    x1={sxOf(res.blockadeRadiusUm)}
                    y1={sPadT}
                    x2={sxOf(res.blockadeRadiusUm)}
                    y2={sh - sPadB}
                    stroke="#2563EB"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                  />
                  <text
                    x={sxOf(res.blockadeRadiusUm) + 4}
                    y={sPadT + 12}
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#2563EB"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    R<tspan dy="3" fontSize="7.5">b</tspan>
                  </text>
                </g>
              )}
              <polyline fill="none" stroke="#0E7C66" strokeWidth="2.4" points={fidPoly} />
              <polyline fill="none" stroke="#C81E3A" strokeWidth="2.2" points={leakPoly} />
              {/* Current separation vertical indicator */}
              <line
                x1={sxOf(distanceUm)}
                y1={sPadT}
                x2={sxOf(distanceUm)}
                y2={sh - sPadB}
                stroke="var(--text)"
                strokeWidth={1.3}
                strokeDasharray="2 3"
              />
              <circle cx={sxOf(distanceUm)} cy={syOf(res.czFidelity)} r={4.8} fill="#0E7C66" stroke="#ffffff" strokeWidth={1.5} />
              <circle cx={sxOf(distanceUm)} cy={syOf(res.peakDoubleExcitation)} r={4.5} fill="#C81E3A" stroke="#ffffff" strokeWidth={1.5} />
            </svg>
          </div>
        </div>

        {/* Optical Tweezer Reconfigurability & Transversal Encoded Zones (Bluvstein et al., Nature 626, 2024) */}
        <div className="card">
          <div className="adv-meter-header" style={{ marginBottom: 10 }}>
            <div className="card-title" style={{ marginBottom: 0 }}>
              Optical Tweezer Reconfigurability &amp; Transversal Encoded Zones (Bluvstein et al., Nature 626, 2024)
            </div>
            <span className="adv-status-pill is-success">
              [[7, 1, 3]] × 2 Transversal CZ
            </span>
          </div>

          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 12 }}>
            {TWEEZER_STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                className={`preset-btn${tweezerStage === st.id ? ' active' : ''}`}
                style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                onClick={() => setTweezerStage(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>

          <svg
            viewBox="0 0 760 220"
            className="hw-svg-plot"
            role="img"
            aria-label="Zoned neutral-atom processor showing Storage, Entangling, and Readout zones with optical tweezer shuttling for transversal CZ"
          >
            {/* Zone 1: Storage */}
            <rect x={16} y={24} width={200} height={180} rx={12} fill="rgba(37, 99, 235, 0.05)" stroke="rgba(37, 99, 235, 0.35)" strokeWidth={1.4} />
            <text x={116} y={16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB">
              Storage Zone (Memory T₂ &gt; 1 s)
            </text>

            {/* Zone 2: Entangling Zone */}
            <rect
              x={232}
              y={24}
              width={304}
              height={180}
              rx={12}
              fill={tweezerStage === 2 ? 'rgba(124, 58, 237, 0.14)' : 'rgba(14, 124, 102, 0.05)'}
              stroke={tweezerStage === 2 ? '#7C3AED' : 'rgba(14, 124, 102, 0.4)'}
              strokeWidth={tweezerStage === 2 ? 2.4 : 1.4}
            />
            <text x={384} y={16} textAnchor="middle" fontSize="11" fontWeight="700" fill={tweezerStage === 2 ? '#7C3AED' : '#0E7C66'}>
              Entangling Zone (Global Rydberg Beam)
            </text>

            {/* Zone 3: Readout Zone */}
            <rect x={552} y={24} width={192} height={180} rx={12} fill="rgba(217, 119, 6, 0.06)" stroke="rgba(217, 119, 6, 0.4)" strokeWidth={1.4} />
            <text x={648} y={16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#D97706">
              Readout Zone (Imaging)
            </text>

            {/* Pairwise blockade ellipses during Stage 2 */}
            {tweezerStage === 2 &&
              blockAtoms.map((i) => (
                <ellipse
                  key={`pair-${i}`}
                  cx={atomAX(i)}
                  cy={(atomAY(i) + atomBY(i)) / 2}
                  rx={16}
                  ry={34}
                  fill="rgba(124, 58, 237, 0.18)"
                  stroke="#7C3AED"
                  strokeWidth={1.4}
                  strokeDasharray="3 2"
                />
              ))}

            {/* Logical Block A (7 Steane atoms) */}
            {blockAtoms.map((i) => (
              <g key={`a-${i}`} style={{ transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}>
                <circle cx={atomAX(i)} cy={atomAY(i)} r={11} fill="#2563EB" stroke="#ffffff" strokeWidth={1.5} />
                <text x={atomAX(i)} y={atomAY(i) + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff" fontFamily="JetBrains Mono, monospace">
                  a{i + 1}
                </text>
              </g>
            ))}

            {/* Logical Block B (7 Steane atoms) */}
            {blockAtoms.map((i) => (
              <g key={`b-${i}`} style={{ transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}>
                <circle cx={atomBX(i)} cy={atomBY(i)} r={11} fill="#0E7C66" stroke="#ffffff" strokeWidth={1.5} />
                <text x={atomBX(i)} y={atomBY(i) + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff" fontFamily="JetBrains Mono, monospace">
                  b{i + 1}
                </text>
              </g>
            ))}

            {/* Stage 2 annotation */}
            {tweezerStage === 2 && (
              <text x={384} y={178} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#7C3AED" fontFamily="JetBrains Mono, monospace">
                Bitwise CZ(a₁,b₁) ⊗ ⋯ ⊗ CZ(a₇,b₇) in 1 global pulse!
              </text>
            )}
          </svg>

          <div style={{ marginTop: 10 }}>
            <Explainer html={`<strong>${TWEEZER_STAGES[tweezerStage].title}:</strong> ${TWEEZER_STAGES[tweezerStage].desc}`} />
          </div>
        </div>

        <InteractiveEquation
          parts={[
            { kind: 'static', tex: 'V(R) =' },
            {
              kind: 'term',
              term: {
                id: 'c6',
                tex: '\\frac{C_6}{R^6}',
                label: 'van der Waals interaction shift V(R)',
                liveValue: vDisplay,
                explanation: 'Two atoms excited to the Rydberg state |r⟩ interact via induced electric dipoles scaling steeply as 1/R⁶. Moving two atoms slightly closer dramatically increases the blockade energy shift.',
                accent: 'var(--zero)',
              },
            },
            { kind: 'static', tex: ',\\qquad R_b =' },
            {
              kind: 'term',
              term: {
                id: 'rb',
                tex: '\\left(\\frac{C_6}{\\hbar\\Omega}\\right)^{1/6}',
                label: 'Rydberg blockade radius R_b',
                liveValue: `${res.blockadeRadiusUm.toFixed(2)} µm`,
                explanation: 'Critical separation where V(R_b) = ħΩ. For R < R_b, simultaneous double excitation into |rr⟩ is energetically forbidden, enabling native controlled-Z (CZ) entanglement.',
                accent: 'var(--mm-protocols)',
              },
            },
          ]}
        />

        <div className="card">
          <div className="math-formula-block">
            <MathTex
              display
              tex="\hat{H}_{\text{Rydberg}} = \frac{\hbar\Omega}{2}\sum_{j=1}^{2}\big(|1\rangle\langle r|_j + |r\rangle\langle 1|_j\big) + \frac{C_6}{R^6}|rr\rangle\langle rr|"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
