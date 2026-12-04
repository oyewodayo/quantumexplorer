import { useMemo, useState } from 'react';
import {
  evaluateRepetitionModelPL,
  findRepetitionBreakEvenThreshold,
  repetitionCodeIdealPL,
  runRepetitionMonteCarlo,
  type MonteCarloTrialResult,
  type QecThresholdNoiseModel,
} from '../core/qec.ts';
import Explainer from './Explainer.tsx';
import MathTex from './MathTex.tsx';

export interface QecThresholdExplorerProps {
  onObservedThreshold?: (info: { model: QecThresholdNoiseModel; p: number; scale: 'linear' | 'log' }) => void;
}

const NOISE_MODELS: Array<{ id: QecThresholdNoiseModel; label: string; short: string }> = [
  { id: 'code-capacity', label: 'Code-Capacity (Ideal Ancillas)', short: 'Ideal' },
  { id: 'phenomenological', label: 'Noisy Ancilla Readout (Phenom.)', short: 'Noisy Ancilla' },
  { id: 'circuit-level', label: 'Noisy CNOTs & Readout (Circuit)', short: 'Circuit-Level' },
];

const SWEEP_PS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.15, 0.22, 0.3, 0.4, 0.5];

const PLOT_W = 640;
const PLOT_H = 320;
const PAD = { left: 60, right: 24, top: 22, bottom: 44 };
const INNER_W = PLOT_W - PAD.left - PAD.right;
const INNER_H = PLOT_H - PAD.top - PAD.bottom;

const LOG_MIN_X = 1e-3;
const LOG_MAX_X = 0.65;
const LOG_MIN_Y = 1e-5;
const LOG_MAX_Y = 1;

function mapX(p: number, scale: 'linear' | 'log'): number {
  if (scale === 'linear') {
    const t = Math.min(1, Math.max(0, p / 0.65));
    return PAD.left + t * INNER_W;
  }
  const clamped = Math.min(LOG_MAX_X, Math.max(LOG_MIN_X, p));
  const t = (Math.log10(clamped) - Math.log10(LOG_MIN_X)) / (Math.log10(LOG_MAX_X) - Math.log10(LOG_MIN_X));
  return PAD.left + t * INNER_W;
}

function mapY(val: number, scale: 'linear' | 'log'): number {
  if (scale === 'linear') {
    const t = Math.min(1, Math.max(0, val / 0.75));
    return PAD.top + (1 - t) * INNER_H;
  }
  const clamped = Math.min(LOG_MAX_Y, Math.max(LOG_MIN_Y, val));
  const t = (Math.log10(clamped) - Math.log10(LOG_MIN_Y)) / (Math.log10(LOG_MAX_Y) - Math.log10(LOG_MIN_Y));
  return PAD.top + (1 - t) * INNER_H;
}

function fmtPct(v: number): string {
  if (v < 0.0001 && v > 0) return `${(v * 100).toExponential(2)}%`;
  if (v < 0.01) return `${(v * 100).toFixed(3)}%`;
  return `${(v * 100).toFixed(2)}%`;
}

export default function QecThresholdExplorer({ onObservedThreshold }: QecThresholdExplorerProps) {
  const [p, setP] = useState(0.1);
  const [scale, setScale] = useState<'linear' | 'log'>('linear');
  const [noiseModel, setNoiseModel] = useState<QecThresholdNoiseModel>('code-capacity');
  const [noiseRatio, setNoiseRatio] = useState(0.5);
  const [shotsPerRun, setShotsPerRun] = useState(4000);
  const [mcSeedBump, setMcSeedBump] = useState(0);

  const idealPL = repetitionCodeIdealPL(p);
  const activePL = useMemo(
    () => evaluateRepetitionModelPL(p, noiseModel, noiseRatio),
    [p, noiseModel, noiseRatio]
  );
  const breakEvenP = useMemo(
    () => findRepetitionBreakEvenThreshold(noiseModel, noiseRatio),
    [noiseModel, noiseRatio]
  );

  // Live Monte Carlo at the selected p + sweep points across the curve
  const liveMc: MonteCarloTrialResult = useMemo(() => {
    void mcSeedBump;
    return runRepetitionMonteCarlo(p, shotsPerRun, noiseModel, noiseRatio);
  }, [p, shotsPerRun, noiseModel, noiseRatio, mcSeedBump]);

  const sweepMc: MonteCarloTrialResult[] = useMemo(() => {
    void mcSeedBump;
    return SWEEP_PS.map((ps) => runRepetitionMonteCarlo(ps, 2500, noiseModel, noiseRatio));
  }, [noiseModel, noiseRatio, mcSeedBump]);

  // Precompute dense analytical curves
  const curves = useMemo(() => {
    const samplePs: number[] = [];
    if (scale === 'linear') {
      for (let i = 0; i <= 130; i++) samplePs.push((0.65 * i) / 130);
    } else {
      for (let i = 0; i <= 130; i++) {
        const logP = Math.log10(LOG_MIN_X) + ((Math.log10(LOG_MAX_X) - Math.log10(LOG_MIN_X)) * i) / 130;
        samplePs.push(10 ** logP);
      }
    }

    const toPath = (fn: (x: number) => number) =>
      samplePs
        .map((x, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(x, scale).toFixed(1)} ${mapY(fn(x), scale).toFixed(1)}`)
        .join(' ');

    return {
      unencoded: toPath((x) => x),
      ideal: toPath((x) => repetitionCodeIdealPL(x)),
      active: toPath((x) => evaluateRepetitionModelPL(x, noiseModel, noiseRatio)),
    };
  }, [scale, noiseModel, noiseRatio]);

  const xTicks = scale === 'linear' ? [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] : [1e-3, 1e-2, 1e-1, 0.5];
  const yTicks = scale === 'linear' ? [0, 0.15, 0.3, 0.45, 0.6, 0.75] : [1e-5, 1e-4, 1e-3, 1e-2, 1e-1, 1];

  const suppressionRatio = activePL > 1e-12 ? p / activePL : Infinity;
  const isBelowThreshold = activePL < p;

  const modelExplainer =
    noiseModel === 'code-capacity'
      ? `Under idealized code-capacity noise (noiseless CNOTs and ancilla measurements), majority recovery fails only on 2 or 3 simultaneous bit flips: P_L(p) = 3p² − 2p³. Because 3p² − 2p³ < p for all 0 < p < 0.5, the break-even threshold is exactly p_th = 50.0%. Switch to Log-Log scale to see the quadratic slope-2 error suppression vs. slope-1 unencoded noise!`
      : noiseModel === 'phenomenological'
        ? `Adding ancilla measurement/prep error q_anc = ${noiseRatio.toFixed(2)}·p creates false syndromes that trigger wrong recovery flips. Single faults still leave at most weight-1 residual data errors (so P_L remains O(p²) at low p), but 1 data + 1 ancilla fault pairs cause logical failure—pushing the break-even threshold down from 50.0% to ${(breakEvenP * 100).toFixed(1)}% (exact algebraic root 1 − 1/√2 ≈ 29.29% at γ = 1).`
        : `Under full 1-round circuit-level noise (noisy 4-CNOT syndrome extraction + readout at rate ${noiseRatio.toFixed(2)}·p), a single X fault on q₂ between CNOT(q₂→a₁) and CNOT(q₂→a₂) triggers a mismatched syndrome (0,1) → recovery X₃, leaving a weight-2 logical error! This drops the break-even threshold to ${(breakEvenP * 100).toFixed(1)}% and bends the Log-Log curve toward slope-1 at low p—proving why fault-tolerant scheduling and repeated syndrome rounds are essential.`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Formula & Controls Card */}
      <div className="card">
        <div className="adv-meter-header" style={{ marginBottom: 10 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>
            3-Qubit Bit-Flip Threshold &amp; Monte Carlo Curve Explorer
          </div>
          <span className={`adv-status-pill${isBelowThreshold ? ' is-success' : ''}`}>
            {isBelowThreshold
              ? `Below threshold (${suppressionRatio.toFixed(1)}× suppression)`
              : 'Above threshold (QEC hurts!)'}
          </span>
        </div>

        <div className="math-formula-block" style={{ marginBottom: 14 }}>
          <MathTex
            display
            tex="P_L^{\text{ideal}}(p) = \binom{3}{2}p^2(1-p) + p^3 = 3p^2 - 2p^3 < p \iff p < \frac{1}{2}"
          />
        </div>

        <div className="adv-two-grid" style={{ alignItems: 'start' }}>
          <div className="slider-group">
            <div className="slider-row">
              <span className="slider-sym" style={{ minWidth: 52 }}>
                p (data)
              </span>
              <input
                type="range"
                data-val-scale="10"
                min="2"
                max="600"
                value={Math.round(p * 1000)}
                onChange={(e) => {
                  const np = Number(e.target.value) / 1000;
                  setP(np);
                  onObservedThreshold?.({ model: noiseModel, p: np, scale });
                }}
              />
              <span className="slider-val" style={{ minWidth: 58 }}>
                {(p * 100).toFixed(1)}%
              </span>
            </div>

            {noiseModel !== 'code-capacity' && (
              <div className="slider-row">
                <span className="slider-sym" style={{ minWidth: 52 }}>
                  γ = p<sub>c</sub>/p
                </span>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={Math.round(noiseRatio * 100)}
                  onChange={(e) => setNoiseRatio(Number(e.target.value) / 100)}
                />
                <span className="slider-val" style={{ minWidth: 58 }}>
                  {noiseRatio.toFixed(2)}×
                </span>
              </div>
            )}

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {[0.01, 0.05, 0.1, 0.25, 0.5].map((presetP) => (
                <button
                  key={presetP}
                  type="button"
                  className={`preset-btn${Math.abs(p - presetP) < 0.001 ? ' active' : ''}`}
                  style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                  onClick={() => {
                    setP(presetP);
                    onObservedThreshold?.({ model: noiseModel, p: presetP, scale });
                  }}
                >
                  p = {(presetP * 100).toFixed(0)}%
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <div className="adv-stat-label" style={{ marginBottom: 6 }}>
                Syndrome Extraction Noise Model
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {NOISE_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`preset-btn${noiseModel === m.id ? ' active' : ''}`}
                    style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                    onClick={() => {
                      setNoiseModel(m.id);
                      onObservedThreshold?.({ model: m.id, p, scale });
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 5 }}>
                <button
                  type="button"
                  className={`preset-btn${scale === 'linear' ? ' active' : ''}`}
                  style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                  onClick={() => {
                    setScale('linear');
                    onObservedThreshold?.({ model: noiseModel, p, scale: 'linear' });
                  }}
                >
                  Linear Scale
                </button>
                <button
                  type="button"
                  className={`preset-btn${scale === 'log' ? ' active' : ''}`}
                  style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                  onClick={() => {
                    setScale('log');
                    onObservedThreshold?.({ model: noiseModel, p, scale: 'log' });
                  }}
                >
                  Log–Log Scale
                </button>
              </div>
              <button
                type="button"
                className="btn-run"
                style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                onClick={() => setMcSeedBump((n) => n + 1)}
              >
                ↻ Re-run {shotsPerRun.toLocaleString()} MC Trials
              </button>
              <select
                aria-label="Monte Carlo trials per run"
                value={shotsPerRun}
                onChange={(e) => setShotsPerRun(Number(e.target.value))}
                style={{
                  padding: '4px 8px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--surface2)',
                  color: 'var(--text)',
                  fontSize: '0.78rem',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                <option value={1000}>1,000 shots</option>
                <option value={4000}>4,000 shots</option>
                <option value={10000}>10,000 shots</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* SVG Plot Card */}
      <div className="card">
        <div className="qec-threshold-plot-wrap">
          <svg
            viewBox={`0 0 ${PLOT_W} ${PLOT_H}`}
            className="qec-threshold-svg"
            role="img"
            aria-label="3-qubit bit-flip code logical error rate versus physical error rate plot with live Monte Carlo trials"
          >
            {/* Shaded below-threshold region */}
            {breakEvenP > LOG_MIN_X && (
              <rect
                x={PAD.left}
                y={PAD.top}
                width={Math.max(0, mapX(breakEvenP, scale) - PAD.left)}
                height={INNER_H}
                fill="rgba(14, 124, 102, 0.065)"
              />
            )}

            {/* Gridlines & Axis Ticks */}
            {xTicks.map((xt) => {
              const cx = mapX(xt, scale);
              const label = scale === 'linear' ? `${Math.round(xt * 100)}%` : xt < 0.01 ? `${xt * 100}%` : `${Math.round(xt * 100)}%`;
              return (
                <g key={`xt-${xt}`}>
                  <line x1={cx} y1={PAD.top} x2={cx} y2={PAD.top + INNER_H} stroke="var(--border)" strokeDasharray="3 3" />
                  <text
                    x={cx}
                    y={PAD.top + INNER_H + 17}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fill="var(--text3)"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
            {yTicks.map((yt) => {
              const cy = mapY(yt, scale);
              const label =
                scale === 'linear'
                  ? `${Math.round(yt * 100)}%`
                  : yt >= 0.01
                    ? `${Math.round(yt * 100)}%`
                    : `10^${Math.round(Math.log10(yt))}`;
              return (
                <g key={`yt-${yt}`}>
                  <line x1={PAD.left} y1={cy} x2={PAD.left + INNER_W} y2={cy} stroke="var(--border)" strokeDasharray="3 3" />
                  <text
                    x={PAD.left - 8}
                    y={cy + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fill="var(--text3)"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {/* Plot Axes */}
            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + INNER_H} stroke="var(--text2)" strokeWidth={1.3} />
            <line x1={PAD.left} y1={PAD.top + INNER_H} x2={PAD.left + INNER_W} y2={PAD.top + INNER_H} stroke="var(--text2)" strokeWidth={1.3} />

            {/* Axis Titles */}
            <text
              x={PAD.left + INNER_W / 2}
              y={PLOT_H - 6}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--text2)"
            >
              Physical Bit-Flip Error Rate p ({scale === 'linear' ? 'Linear' : 'Log₁₀'})
            </text>
            <text
              x={15}
              y={PAD.top + INNER_H / 2}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--text2)"
              transform={`rotate(-90 15 ${PAD.top + INNER_H / 2})`}
            >
              Logical Error Rate P<tspan dy="3" fontSize="8">L</tspan><tspan dy="-3">(p)</tspan>
            </text>

            {/* Break-even vertical dashed line */}
            {breakEvenP > LOG_MIN_X && (
              <g>
                <line
                  x1={mapX(breakEvenP, scale)}
                  y1={PAD.top}
                  x2={mapX(breakEvenP, scale)}
                  y2={PAD.top + INNER_H}
                  stroke="#0E7C66"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
                <text
                  x={Math.min(PAD.left + INNER_W - 68, mapX(breakEvenP, scale) + 6)}
                  y={PAD.top + 14}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#0E7C66"
                >
                  p<tspan dy="3" fontSize="8">th</tspan><tspan dy="-3"> = {(breakEvenP * 100).toFixed(1)}%</tspan>
                </text>
              </g>
            )}

            {/* Curve 1: Unencoded diagonal y = p */}
            <path d={curves.unencoded} fill="none" stroke="var(--text3)" strokeWidth={1.8} strokeDasharray="6 4" />

            {/* Curve 2: Ideal code-capacity 3p^2 - 2p^3 */}
            <path
              d={curves.ideal}
              fill="none"
              stroke="#2563EB"
              strokeWidth={noiseModel === 'code-capacity' ? 2.6 : 1.7}
              strokeOpacity={noiseModel === 'code-capacity' ? 1 : 0.45}
            />

            {/* Curve 3: Active noisy-circuit exact DP curve */}
            {noiseModel !== 'code-capacity' && (
              <path d={curves.active} fill="none" stroke="#D97706" strokeWidth={2.6} />
            )}

            {/* Monte Carlo sweep markers with ±1.96σ error bars */}
            {sweepMc.map((pt) => {
              if (scale === 'log' && pt.empiricalLogicalRate < LOG_MIN_Y) return null;
              const cx = mapX(pt.p, scale);
              const cy = mapY(pt.empiricalLogicalRate, scale);
              const lo = Math.max(scale === 'log' ? LOG_MIN_Y : 0, pt.empiricalLogicalRate - 1.96 * pt.logicalStdErr);
              const hi = Math.min(1, pt.empiricalLogicalRate + 1.96 * pt.logicalStdErr);
              return (
                <g key={`mc-${pt.p}`}>
                  <line
                    x1={cx}
                    y1={mapY(hi, scale)}
                    x2={cx}
                    y2={mapY(lo, scale)}
                    stroke={noiseModel === 'code-capacity' ? '#2563EB' : '#D97706'}
                    strokeWidth={1.2}
                    strokeOpacity={0.7}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={3.6}
                    fill="var(--surface)"
                    stroke={noiseModel === 'code-capacity' ? '#2563EB' : '#D97706'}
                    strokeWidth={1.8}
                  >
                    <title>{`MC @ p=${(pt.p * 100).toFixed(1)}%: ${(pt.empiricalLogicalRate * 100).toFixed(2)}% (${pt.logicalErrors}/${pt.trials})`}</title>
                  </circle>
                </g>
              );
            })}

            {/* Active slider vertical cursor + live highlighted point */}
            <line
              x1={mapX(p, scale)}
              y1={PAD.top}
              x2={mapX(p, scale)}
              y2={PAD.top + INNER_H}
              stroke="#C81E3A"
              strokeWidth={1.2}
              strokeDasharray="2 3"
              strokeOpacity={0.75}
            />
            <circle cx={mapX(p, scale)} cy={mapY(p, scale)} r={4.5} fill="var(--text3)" />
            <circle
              cx={mapX(p, scale)}
              cy={mapY(Math.max(scale === 'log' ? LOG_MIN_Y : 0, liveMc.empiricalLogicalRate), scale)}
              r={6}
              fill="#C81E3A"
              stroke="#ffffff"
              strokeWidth={1.8}
            />
          </svg>

          {/* Compact Legend */}
          <div className="qec-plot-legend">
            <span>
              <i style={{ borderTop: '2px dashed var(--text3)' }} /> Unencoded physical qubit (y = p)
            </span>
            <span>
              <i style={{ background: '#2563EB' }} /> Ideal code-capacity (3p² − 2p³)
            </span>
            {noiseModel !== 'code-capacity' && (
              <span>
                <i style={{ background: '#D97706' }} /> Exact noisy-circuit DP ({NOISE_MODELS.find((m) => m.id === noiseModel)?.short})
              </span>
            )}
            <span>
              <i style={{ background: '#C81E3A', borderRadius: '50%', width: 9, height: 9 }} /> Live Monte Carlo ({shotsPerRun.toLocaleString()} shots)
            </span>
          </div>
        </div>

        {/* Live Numeric Telemetry */}
        <div className="adv-four-grid" style={{ marginTop: 14 }}>
          <div className="adv-stat-box">
            <div className="adv-stat-label">Unencoded Rate</div>
            <div className="adv-stat-val">{fmtPct(p)}</div>
            <div className="adv-stat-sub">MC: {liveMc.unencodedErrors}/{liveMc.trials}</div>
          </div>
          <div className="adv-stat-box">
            <div className="adv-stat-label">Exact P<sub>L</sub>(p)</div>
            <div className="adv-stat-val" style={{ color: isBelowThreshold ? 'var(--success)' : 'var(--danger)' }}>
              {fmtPct(activePL)}
            </div>
            <div className="adv-stat-sub">Ideal: {fmtPct(idealPL)}</div>
          </div>
          <div className="adv-stat-box">
            <div className="adv-stat-label">Live Monte Carlo P̂<sub>L</sub></div>
            <div className="adv-stat-val" style={{ color: '#C81E3A' }}>
              {fmtPct(liveMc.empiricalLogicalRate)}
            </div>
            <div className="adv-stat-sub">
              {liveMc.logicalErrors}/{liveMc.trials} (±{fmtPct(1.96 * liveMc.logicalStdErr)})
            </div>
          </div>
          <div className="adv-stat-box">
            <div className="adv-stat-label">Break-Even p<sub>th</sub></div>
            <div className="adv-stat-val" style={{ color: '#0E7C66' }}>
              {breakEvenP > 0 ? `${(breakEvenP * 100).toFixed(1)}%` : 'None'}
            </div>
            <div className="adv-stat-sub">
              {isBelowThreshold ? `Gain: ${suppressionRatio.toFixed(2)}×` : 'Above threshold'}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <Explainer html={modelExplainer} />
        </div>
      </div>
    </div>
  );
}
