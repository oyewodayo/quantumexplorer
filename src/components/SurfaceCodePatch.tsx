import { useMemo, useState } from 'react';
import {
  decodeSurfaceCodeD3,
  simulateAncillaHookFault,
  SURFACE_D3_DATA_QUBITS,
  SURFACE_D3_PLAQUETTES,
  type CnotScheduleMode,
  type PauliOp,
} from '../core/qec.ts';
import Explainer from './Explainer.tsx';
import MathTex from './MathTex.tsx';

export interface SurfaceCodePatchProps {
  onHookObservation?: (info: {
    scheduleMode: CnotScheduleMode;
    hookPlaquette: string | null;
    isHomologicallyTrivial: boolean;
  }) => void;
}

type SurfaceStep = 1 | 2 | 3 | 4;

const CELL = 104;
const OX = 126;
const OY = 92;

function toSvg(row: number, col: number): [number, number] {
  return [OX + col * CELL, OY + row * CELL];
}

function formatPauliString(ops: readonly PauliOp[]): string {
  const terms: string[] = [];
  for (let i = 0; i < ops.length; i++) {
    if (ops[i] !== 'I') terms.push(`${ops[i]}_{${i}}`);
  }
  return terms.length > 0 ? terms.join('\\,') : 'I';
}

const PAULI_TOOLS: Array<{ op: PauliOp; label: string; color: string }> = [
  { op: 'X', label: 'Inject X (Bit Flip)', color: '#C81E3A' },
  { op: 'Z', label: 'Inject Z (Phase Flip)', color: '#2563EB' },
  { op: 'Y', label: 'Inject Y (= iXZ)', color: '#7C3AED' },
  { op: 'I', label: 'Erase (I)', color: 'var(--text2)' },
];

export default function SurfaceCodePatch({ onHookObservation }: SurfaceCodePatchProps) {
  const [errors, setErrors] = useState<PauliOp[]>(() => {
    const init: PauliOp[] = Array(9).fill('I');
    init[4] = 'X'; // central qubit X4 lights up both Z1 & Z2 as a clean defect pair
    return init;
  });
  const [selectedTool, setSelectedTool] = useState<PauliOp>('X');
  const [scheduleMode, setScheduleMode] = useState<CnotScheduleMode>('hook-safe');
  const [showSchedule, setShowSchedule] = useState(true);
  const [activeStep, setActiveStep] = useState<SurfaceStep>(4);
  const [activeHookPlaquette, setActiveHookPlaquette] = useState<string | null>(null);

  const decoded = useMemo(() => decodeSurfaceCodeD3(errors), [errors]);

  function toggleQubit(qIdx: number) {
    setActiveHookPlaquette(null);
    setErrors((prev) => {
      const next = [...prev];
      next[qIdx] = prev[qIdx] === selectedTool ? 'I' : selectedTool;
      return next;
    });
  }

  function applyPreset(name: 'single-x' | 'single-y' | 'degenerate' | 'weight2-fail' | 'clear') {
    setActiveHookPlaquette(null);
    const next: PauliOp[] = Array(9).fill('I');
    if (name === 'single-x') {
      next[4] = 'X';
      setActiveStep(4);
    } else if (name === 'single-y') {
      next[4] = 'Y';
      setActiveStep(4);
    } else if (name === 'degenerate') {
      // E = X4 X5 triggers Z1 and Z_R; MWPM picks a weight-2 recovery R in the same homology class (R·E ∈ S)
      next[4] = 'X';
      next[5] = 'X';
      setActiveStep(4);
    } else if (name === 'weight2-fail') {
      // E = X0 X3 (parallel to vertical X_L) triggers only Z_L -> MWPM picks X6 -> R·E = X0 X3 X6 = X_L!
      next[0] = 'X';
      next[3] = 'X';
      setActiveStep(4);
    }
    setErrors(next);
  }

  function triggerHookFault(plaquetteId: 'X0' | 'X1' | 'Z0' | 'Z1', modeOverride?: CnotScheduleMode) {
    const mode = modeOverride ?? scheduleMode;
    const hook = simulateAncillaHookFault(plaquetteId, mode);
    setErrors(hook.errors);
    setActiveHookPlaquette(plaquetteId);
    setShowSchedule(true);
    setActiveStep(4);
    const res = decodeSurfaceCodeD3(hook.errors);
    onHookObservation?.({
      scheduleMode: mode,
      hookPlaquette: plaquetteId,
      isHomologicallyTrivial: res.isHomologicallyTrivial,
    });
  }

  function switchSchedule(nextMode: CnotScheduleMode) {
    setScheduleMode(nextMode);
    if (activeHookPlaquette && (activeHookPlaquette === 'X0' || activeHookPlaquette === 'X1' || activeHookPlaquette === 'Z0' || activeHookPlaquette === 'Z1')) {
      triggerHookFault(activeHookPlaquette, nextMode);
    }
  }

  const errorTex = formatPauliString(errors);
  const recoveryTex = formatPauliString(decoded.recovery);
  const residualTex = formatPauliString(decoded.residual);

  const homologyTex = decoded.isHomologicallyTrivial
    ? decoded.stabilizerDecomposition.length > 0
      ? `R \\cdot E = ${residualTex} = ${decoded.stabilizerDecomposition.join('\\,')} \\in \\mathcal{S} \\implies \\overline{I}`
      : `R \\cdot E = ${residualTex} \\in \\mathcal{S} \\implies \\overline{I}`
    : `R \\cdot E = ${residualTex} \\equiv \\overline{${decoded.logicalOutcome.replace('_L', '')}} \\notin \\mathcal{S}`;

  const stepExplanation =
    activeStep === 1
      ? 'Step 1 (Error Injection): Click any of the 9 physical data qubits (D0–D8) to inject X, Z, or Y faults, or inject a mid-cycle ancilla hook fault. X errors anticommute with Z-plaquettes, Z errors anticommute with X-plaquettes, and Y = iXZ triggers both simultaneously.'
      : activeStep === 2
        ? `Step 2 (Stabilizer Measurement): All 8 commuting stabilizers (4 Z-checks in blue, 4 X-checks in amber) are measured via ancillas. Currently ${decoded.syndrome.zDefects.length} Z-defect(s) and ${decoded.syndrome.xDefects.length} X-defect(s) report eigenvalue −1.`
        : activeStep === 3
          ? `Step 3 (MWPM Defect Pairing): Minimum-Weight Perfect Matching pairs lit Z-defects along shortest X-chains (to each other or to Top/Bottom X-boundaries) and lit X-defects along shortest Z-chains (to each other or to Left/Right Z-boundaries), proposing minimum-weight recovery R = ${recoveryTex.replace(/\\,/g, ' ').replace(/[{}]/g, '')}.`
          : decoded.isHomologicallyTrivial
            ? decoded.isDegenerateEquivalence
              ? `Step 4 (Homological Equivalence): Notice R ≠ E microscopically, yet R · E forms a closed stabilizer loop (${decoded.stabilizerDecomposition.join(' · ')} ∈ S)! Because stabilizers act as +1 on the logical subspace, the logical qubit is restored with zero logical error.`
              : `Step 4 (Homology Verified): R · E = I ∈ S (trivial homology class). The logical state is restored cleanly with zero logical error.`
            : `Step 4 (Logical Error!): The combined operator R · E spans between opposite boundaries, realizing a nontrivial logical operator ${decoded.logicalOutcome} ∉ S! In a d = 3 code, any weight-2 error parallel to a logical boundary (including a single non-hook-safe ancilla fault!) fools MWPM into completing a weight-3 logical flip.`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Controls Header Card */}
      <div className="card">
        <div className="adv-meter-header" style={{ marginBottom: 10 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>
            d = 3 Rotated Surface Code Patch ([[9, 1, 3]]: 9 Data + 8 Ancilla Qubits)
          </div>
          <span className={`adv-status-pill${decoded.isHomologicallyTrivial ? ' is-success' : ''}`}>
            {decoded.isHomologicallyTrivial ? (
              decoded.isDegenerateEquivalence ? (
                'Homologically Equivalent (R·E ∈ S ✓)'
              ) : (
                <>
                  Logical State Intact (I<sub>L</sub> ✓)
                </>
              )
            ) : (
              <>
                Logical Failure ({decoded.logicalOutcome.replace('_L', '')}
                <sub>L</sub> ✗)
              </>
            )}
          </span>
        </div>

        <div className="adv-two-grid" style={{ alignItems: 'start' }}>
          {/* Left: Pauli injection tools + Presets */}
          <div>
            <div className="adv-stat-label" style={{ marginBottom: 6 }}>
              1. Click Data Qubits to Inject Error (Active Tool)
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {PAULI_TOOLS.map((tool) => (
                <button
                  key={tool.op}
                  type="button"
                  className={`preset-btn${selectedTool === tool.op ? ' active' : ''}`}
                  style={{
                    padding: '5px 10px',
                    fontSize: '0.78rem',
                    borderColor: selectedTool === tool.op ? tool.color : undefined,
                    color: selectedTool === tool.op ? tool.color : undefined,
                  }}
                  onClick={() => setSelectedTool(tool.op)}
                >
                  {tool.label}
                </button>
              ))}
            </div>

            <div className="adv-stat-label" style={{ marginBottom: 6 }}>
              Quick Scenarios
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" className="btn-secondary" style={{ padding: '4px 9px', fontSize: '0.76rem' }} onClick={() => applyPreset('single-x')}>
                Single X₄
              </button>
              <button type="button" className="btn-secondary" style={{ padding: '4px 9px', fontSize: '0.76rem' }} onClick={() => applyPreset('single-y')}>
                Single Y₄ (X+Z)
              </button>
              <button type="button" className="btn-secondary" style={{ padding: '4px 9px', fontSize: '0.76rem' }} onClick={() => applyPreset('degenerate')}>
                Degenerate X₄X₅
              </button>
              <button type="button" className="btn-secondary" style={{ padding: '4px 9px', fontSize: '0.76rem' }} onClick={() => applyPreset('weight2-fail')}>
                Weight-2 X₀X₃ (Fails)
              </button>
              <button type="button" className="btn-secondary" style={{ padding: '4px 9px', fontSize: '0.76rem' }} onClick={() => applyPreset('clear')}>
                Clear All
              </button>
            </div>
          </div>

          {/* Right: CNOT Schedule Toggle + Hook Error Injection */}
          <div>
            <div className="adv-stat-label" style={{ marginBottom: 6 }}>
              2. CNOT Syndrome Schedule &amp; Hook Errors (d<sub>eff</sub> → ⌈d/2⌉)
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              <button
                type="button"
                className={`preset-btn${scheduleMode === 'hook-safe' ? ' active' : ''}`}
                style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                onClick={() => switchSchedule('hook-safe')}
              >
                Hook-Safe (Tomita–Svore Z/N, d<sub>eff</sub> = 3)
              </button>
              <button
                type="button"
                className={`preset-btn${scheduleMode === 'non-hook-safe' ? ' active' : ''}`}
                style={{
                  padding: '5px 10px',
                  fontSize: '0.78rem',
                  borderColor: scheduleMode === 'non-hook-safe' ? '#C81E3A' : undefined,
                  color: scheduleMode === 'non-hook-safe' ? '#C81E3A' : undefined,
                }}
                onClick={() => switchSchedule('non-hook-safe')}
              >
                Non-Hook-Safe (Swapped N/Z, d<sub>eff</sub> = 2)
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text2)', fontWeight: 600 }}>
                Mid-cycle ancilla fault:
              </span>
              {(['X0', 'X1', 'Z0', 'Z1'] as const).map((pid) => {
                const pl = SURFACE_D3_PLAQUETTES.find((p) => p.id === pid)!;
                return (
                  <button
                    key={pid}
                    type="button"
                    className={`preset-btn${activeHookPlaquette === pid ? ' active' : ''}`}
                    style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                    onClick={() => triggerHookFault(pid)}
                  >
                    ⚡ {pl.label} ancilla
                  </button>
                );
              })}
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'var(--text2)', cursor: 'pointer', marginLeft: 4 }}>
                <input type="checkbox" checked={showSchedule} onChange={(e) => setShowSchedule(e.target.checked)} />
                Show 1→4 ticks
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive SVG Patch + Step-by-Step MWPM Panel */}
      <div className="adv-two-grid" style={{ alignItems: 'start' }}>
        <div className="card">
          {/* 4-Stage Step Bar */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10, justifyContent: 'center' }}>
            {([
              { s: 1 as const, label: '1. Inject Error E' },
              { s: 2 as const, label: '2. Stabilizer Defects' },
              { s: 3 as const, label: '3. MWPM Pairing R' },
              { s: 4 as const, label: '4. Homology R·E' },
            ]).map((item) => (
              <button
                key={item.s}
                type="button"
                className={`preset-btn${activeStep === item.s ? ' active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                onClick={() => setActiveStep(item.s)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="surface-svg-wrap">
            <svg
              viewBox="0 0 460 392"
              className="surface-svg"
              role="img"
              aria-label="Interactive distance-3 rotated surface code patch with 9 data qubits and 8 stabilizer plaquettes"
            >
              {/* Boundary orientation guides */}
              <text x={230} y={18} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D97706">
                Top X-Boundary (Smooth) · X<tspan dy="3" fontSize="8">L</tspan><tspan dy="-3"> runs vertically ↓</tspan>
              </text>
              <text x={230} y={380} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D97706">
                Bottom X-Boundary (Smooth)
              </text>
              <text
                x={18}
                y={196}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#2563EB"
                transform="rotate(-90 18 196)"
              >
                Left Z-Boundary · Z<tspan dy="3" fontSize="8">L</tspan><tspan dy="-3"> runs horizontally →</tspan>
              </text>
              <text
                x={444}
                y={196}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#2563EB"
                transform="rotate(90 444 196)"
              >
                Right Z-Boundary (Rough)
              </text>

              {/* Stabilizer Plaquettes (4 Z + 4 X) */}
              {SURFACE_D3_PLAQUETTES.map((p) => {
                const eig = decoded.syndrome.eigenvalues[p.id];
                const isDefect = activeStep >= 2 && eig === -1;
                const isHookSource = activeHookPlaquette === p.id;
                const pts = p.polygon
                  .map(([r, c]) => {
                    const [x, y] = toSvg(r, c);
                    return `${x},${y}`;
                  })
                  .join(' ');
                const [cx, cy] = toSvg(p.centerRow, p.centerCol);
                const baseFill = p.type === 'Z' ? 'rgba(37, 99, 235, 0.14)' : 'rgba(217, 119, 6, 0.14)';
                const defectFill = p.type === 'Z' ? 'rgba(200, 30, 58, 0.34)' : 'rgba(124, 58, 237, 0.32)';
                const strokeCol = isDefect
                  ? p.type === 'Z'
                    ? '#C81E3A'
                    : '#7C3AED'
                  : p.type === 'Z'
                    ? 'rgba(37, 99, 235, 0.55)'
                    : 'rgba(217, 119, 6, 0.58)';

                const sched = scheduleMode === 'hook-safe' ? p.hookSafeSchedule : p.nonHookSafeSchedule;
                // Polyline inside bulk plaquette showing Z- vs N-order CNOT sweep
                const schedPoints =
                  showSchedule && !p.isBoundary
                    ? sched
                        .map((s) => {
                          const dq = SURFACE_D3_DATA_QUBITS[s.qubit];
                          const r = p.centerRow + (dq.row - p.centerRow) * 0.56;
                          const c = p.centerCol + (dq.col - p.centerCol) * 0.56;
                          const [sx, sy] = toSvg(r, c);
                          return `${sx.toFixed(1)},${sy.toFixed(1)}`;
                        })
                        .join(' ')
                    : '';

                return (
                  <g key={p.id}>
                    <polygon
                      points={pts}
                      fill={isDefect ? defectFill : baseFill}
                      stroke={strokeCol}
                      strokeWidth={isDefect || isHookSource ? 2.6 : 1.4}
                      strokeDasharray={isHookSource ? '5 3' : undefined}
                    />

                    {/* CNOT Schedule Z/N path & tick numbers */}
                    {showSchedule && !p.isBoundary && (
                      <g opacity={0.85}>
                        <polyline
                          points={schedPoints}
                          fill="none"
                          stroke={p.type === 'Z' ? '#1D4ED8' : '#B45309'}
                          strokeWidth={1.6}
                          strokeDasharray="3 2"
                        />
                        {sched.map((s) => {
                          const dq = SURFACE_D3_DATA_QUBITS[s.qubit];
                          const r = p.centerRow + (dq.row - p.centerRow) * 0.62;
                          const c = p.centerCol + (dq.col - p.centerCol) * 0.62;
                          const [tx, ty] = toSvg(r, c);
                          const isHookLeg = isHookSource && s.tick >= 3;
                          return (
                            <g key={`${p.id}-t${s.tick}`}>
                              <circle
                                cx={tx}
                                cy={ty}
                                r={8}
                                fill={isHookLeg ? '#C81E3A' : 'var(--surface)'}
                                stroke={isHookLeg ? '#C81E3A' : p.type === 'Z' ? '#2563EB' : '#D97706'}
                                strokeWidth={1.2}
                              />
                              <text
                                x={tx}
                                y={ty + 3.2}
                                textAnchor="middle"
                                fontSize="8.5"
                                fontWeight="800"
                                fontFamily="JetBrains Mono, monospace"
                                fill={isHookLeg ? '#ffffff' : p.type === 'Z' ? '#1D4ED8' : '#B45309'}
                              >
                                {s.tick}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    )}

                    {/* Ancilla qubit badge at plaquette center */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={p.isBoundary ? 13 : 15}
                      fill={isDefect ? (p.type === 'Z' ? '#C81E3A' : '#7C3AED') : 'var(--surface)'}
                      stroke={strokeCol}
                      strokeWidth={isDefect ? 2.2 : 1.5}
                      style={!p.isBoundary ? { cursor: 'pointer' } : undefined}
                      onClick={() => {
                        if (!p.isBoundary && (p.id === 'X0' || p.id === 'X1' || p.id === 'Z0' || p.id === 'Z1')) {
                          triggerHookFault(p.id);
                        }
                      }}
                    >
                      <title>
                        {`${p.label} (${p.type}-stabilizer on D${p.qubits.join(', D')}): eigenvalue ${eig === 1 ? '+1' : '−1'}${!p.isBoundary ? ' — click ancilla to inject mid-cycle hook fault' : ''}`}
                      </title>
                    </circle>
                    <text
                      x={cx}
                      y={cy + 3.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="800"
                      fontFamily="JetBrains Mono, monospace"
                      fill={isDefect ? '#ffffff' : p.type === 'Z' ? '#1D4ED8' : '#B45309'}
                      pointerEvents="none"
                    >
                      {isDefect ? '−1' : p.label}
                    </text>
                  </g>
                );
              })}

              {/* Step 3+: MWPM Matching Paths */}
              {activeStep >= 3 &&
                decoded.matchingPaths.map((path, idx) => {
                  const pts = path.points
                    .map(([r, c]) => {
                      const [x, y] = toSvg(r, c);
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ');
                  const color = path.sector === 'X' ? '#0E7C66' : '#0284C7';
                  return (
                    <polyline
                      key={`mwpm-${idx}`}
                      points={pts}
                      fill="none"
                      stroke={color}
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="8 5"
                      opacity={0.92}
                    />
                  );
                })}

              {/* 9 Clickable Physical Data Qubits (D0..D8) */}
              {SURFACE_D3_DATA_QUBITS.map((dq) => {
                const [x, y] = toSvg(dq.row, dq.col);
                const err = errors[dq.id];
                const rec = decoded.recovery[dq.id];
                const res = decoded.residual[dq.id];
                const hasErr = err !== 'I';
                const hasRec = activeStep >= 3 && rec !== 'I';
                const hasRes = activeStep === 4 && res !== 'I';

                const fill =
                  err === 'X'
                    ? '#C81E3A'
                    : err === 'Z'
                      ? '#2563EB'
                      : err === 'Y'
                        ? '#7C3AED'
                        : 'var(--surface)';

                return (
                  <g
                    key={dq.id}
                    onClick={() => toggleQubit(dq.id)}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Data qubit ${dq.label}, current error ${err}. Click to toggle ${selectedTool} error.`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleQubit(dq.id);
                      }
                    }}
                  >
                    {/* Residual halo in Step 4 */}
                    {hasRes && (
                      <circle
                        cx={x}
                        cy={y}
                        r={23}
                        fill="none"
                        stroke={decoded.isHomologicallyTrivial ? '#0E7C66' : '#C81E3A'}
                        strokeWidth={3}
                        strokeDasharray={decoded.isHomologicallyTrivial ? '4 2' : undefined}
                      />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={17}
                      fill={fill}
                      stroke={hasErr ? '#ffffff' : 'var(--text)'}
                      strokeWidth={hasErr ? 2.2 : 1.7}
                    />
                    <text
                      x={x}
                      y={y + 4}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="800"
                      fontFamily="JetBrains Mono, monospace"
                      fill={hasErr ? '#ffffff' : 'var(--text)'}
                    >
                      {hasErr ? err : dq.label}
                    </text>

                    {/* Small qubit index sub-label when error is displayed */}
                    {hasErr && (
                      <text
                        x={x}
                        y={y + 28}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                        fill="var(--text2)"
                      >
                        {dq.label}
                      </text>
                    )}

                    {/* MWPM Recovery badge (R) in Steps 3 & 4 */}
                    {hasRec && (
                      <g>
                        <rect
                          x={x + 11}
                          y={y - 23}
                          width={24}
                          height={15}
                          rx={5}
                          fill="#0E7C66"
                        />
                        <text
                          x={x + 23}
                          y={y - 12.5}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="800"
                          fontFamily="JetBrains Mono, monospace"
                          fill="#ffffff"
                        >
                          R:{rec}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right Telemetry & Homology Verification Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 8 }}>
              Algebraic Homology Check (<span style={{ textTransform: 'none' }}>R · E ∈ S</span>)
            </div>
            <div className="math-formula-block" style={{ marginBottom: 10 }}>
              <MathTex display tex={homologyTex} />
            </div>

            <div className="adv-three-grid">
              <div className="adv-stat-box">
                <div className="adv-stat-label">Injected Error E</div>
                <div className="adv-stat-val" style={{ fontSize: '0.92rem' }}>
                  <MathTex tex={errorTex} />
                </div>
              </div>
              <div className="adv-stat-box">
                <div className="adv-stat-label">MWPM Recovery R</div>
                <div className="adv-stat-val" style={{ fontSize: '0.92rem', color: '#0E7C66' }}>
                  <MathTex tex={recoveryTex} />
                </div>
              </div>
              <div className="adv-stat-box">
                <div className="adv-stat-label">Logical Outcome</div>
                <div
                  className="adv-stat-val"
                  style={{
                    fontSize: '0.96rem',
                    color: decoded.isHomologicallyTrivial ? 'var(--success)' : 'var(--danger)',
                  }}
                >
                  {decoded.logicalOutcome}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <Explainer html={stepExplanation} />
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 8 }}>
              MWPM Defect Pairings &amp; Schedule Status
            </div>
            {decoded.matchingPaths.length === 0 ? (
              <p className="bit-explainer" style={{ fontSize: '0.84rem' }}>
                No stabilizer defects (−1 eigenvalues) detected. MWPM applies recovery <strong>R = I</strong>.
              </p>
            ) : (
              <ul className="concept-keypoints-list" style={{ fontSize: '0.84rem' }}>
                {decoded.matchingPaths.map((mp, idx) => (
                  <li key={idx}>
                    <strong>{mp.sector}-recovery chain:</strong> {mp.fromLabel} ↔ {mp.toLabel} via{' '}
                    <code>{mp.qubits.map((q) => `${mp.sector}${q}`).join(' · ')}</code> (weight {mp.qubits.length})
                  </li>
                ))}
              </ul>
            )}

            <div
              className="adv-stat-box"
              style={{
                marginTop: 12,
                borderColor: scheduleMode === 'hook-safe' ? 'rgba(14,124,102,0.4)' : 'rgba(200,30,58,0.45)',
              }}
            >
              <div className="adv-stat-label">Active CNOT Schedule</div>
              <div
                className="adv-stat-val"
                style={{
                  fontSize: '0.9rem',
                  color: scheduleMode === 'hook-safe' ? '#0E7C66' : '#C81E3A',
                }}
              >
                {scheduleMode === 'hook-safe' ? (
                  <>
                    Hook-Safe (X: Z-order, Z: N-order) → d<sub>eff</sub> = 3
                  </>
                ) : (
                  <>
                    Non-Hook-Safe (X: N-order, Z: Z-order) → d<sub>eff</sub> = 2
                  </>
                )}
              </div>
              <div className="adv-stat-sub" style={{ lineHeight: 1.45, marginTop: 4 }}>
                {scheduleMode === 'hook-safe' ? (
                  <>
                    Ticks 3 &amp; 4 of every bulk plaquette orient strictly perpendicular to its logical operator (X hooks are horizontal ⊥ X<sub>L</sub>; Z hooks are vertical ⊥ Z<sub>L</sub>), preserving full distance d = 3.
                  </>
                ) : (
                  <>
                    Ticks 3 &amp; 4 align parallel to the logical operator (X hooks vertical ∥ X<sub>L</sub>; Z hooks horizontal ∥ Z<sub>L</sub>). A single mid-cycle ancilla fault breaks d = 3!
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
