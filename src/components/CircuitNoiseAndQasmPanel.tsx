import { useMemo, useState } from 'react';
import { parseOpenQASM, type ExportableGate } from '../core/circuitExport.ts';
import { noiseT2Eff, simulateCircuitNoisy } from '../core/noise.ts';

export interface CircuitNoiseAndQasmPanelProps {
  numQubits: 1 | 2 | 3;
  gates: ExportableGate[];
  onImportQasm: (numQubits: 1 | 2 | 3, gates: ExportableGate[]) => void;
}

const QASM_EXAMPLES: Array<{ label: string; code: string }> = [
  {
    label: 'Bell State (2Q)',
    code: [
      'OPENQASM 2.0;',
      'include "qelib1.inc";',
      'qreg q[2];',
      'h q[0];',
      'cx q[0], q[1];',
    ].join('\n'),
  },
  {
    label: 'GHZ State (3Q)',
    code: [
      'OPENQASM 2.0;',
      'include "qelib1.inc";',
      'qreg q[3];',
      'h q[0];',
      'cx q[0], q[1];',
      'cx q[0], q[2];',
    ].join('\n'),
  },
  {
    label: 'Phase Kickback + Toffoli (3Q)',
    code: [
      'OPENQASM 2.0;',
      'include "qelib1.inc";',
      'qreg q[3];',
      'x q[0];',
      'x q[1];',
      'ccx q[0], q[1], q[2];',
      'cx q[0], q[1];',
    ].join('\n'),
  },
];

const NOISE_PRESETS = [
  { label: 'Superconducting (80/60 µs, 1%)', t1: 80, t2: 60, depol2q: 0.01 },
  { label: 'Noisy NISQ (15/10 µs, 5%)', t1: 15, t2: 10, depol2q: 0.05 },
  { label: 'High-Fidelity (250/200 µs, 0.2%)', t1: 250, t2: 200, depol2q: 0.002 },
];

export default function CircuitNoiseAndQasmPanel({
  numQubits,
  gates,
  onImportQasm,
}: CircuitNoiseAndQasmPanelProps) {
  const [showQasm, setShowQasm] = useState(false);
  const [qasmInput, setQasmInput] = useState(QASM_EXAMPLES[0].code);
  const [qasmFeedback, setQasmFeedback] = useState<{
    kind: 'ok' | 'err';
    text: string;
    warnings?: string[];
  } | null>(null);

  const [noisyEnabled, setNoisyEnabled] = useState(false);
  const [t1Us, setT1Us] = useState(80);
  const [t2Us, setT2Us] = useState(60);
  const [depol2qPct, setDepol2qPct] = useState(2.0);

  const effectiveT2 = noiseT2Eff(t1Us, t2Us);

  const noisyRes = useMemo(() => {
    if (!noisyEnabled) return null;
    return simulateCircuitNoisy(numQubits, gates, {
      t1Us,
      t2Us: effectiveT2,
      depol2q: depol2qPct / 100,
    });
  }, [noisyEnabled, numQubits, gates, t1Us, effectiveT2, depol2qPct]);

  function handleImport() {
    const res = parseOpenQASM(qasmInput);
    if (!res.ok) {
      setQasmFeedback({ kind: 'err', text: res.error ?? 'Failed to parse OpenQASM 2.0.' });
      return;
    }
    onImportQasm(res.numQubits, res.gates);
    setQasmFeedback({
      kind: 'ok',
      text: `Loaded ${res.gates.length} gate${res.gates.length === 1 ? '' : 's'} into the ${res.numQubits}-Qubit circuit grid.`,
      warnings: res.warnings,
    });
  }

  const ketLabels =
    numQubits === 1
      ? ['0', '1']
      : numQubits === 2
        ? ['00', '01', '10', '11']
        : ['000', '001', '010', '011', '100', '101', '110', '111'];

  return (
    <div style={{ marginBottom: 16 }}>
      {/* Action Toolbar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: showQasm || noisyEnabled ? 12 : 0,
        }}
      >
        <button
          type="button"
          className={`preset-btn${showQasm ? ' active' : ''}`}
          style={{ padding: '6px 13px', fontSize: '0.8rem' }}
          onClick={() => setShowQasm((v) => !v)}
        >
          {showQasm ? '✕ Hide OpenQASM 2.0 Import' : '⬇ Import OpenQASM 2.0'}
        </button>

        <button
          type="button"
          className={`preset-btn${noisyEnabled ? ' active' : ''}`}
          style={{
            padding: '6px 13px',
            fontSize: '0.8rem',
            borderColor: noisyEnabled ? '#D97706' : undefined,
            color: noisyEnabled ? '#D97706' : undefined,
          }}
          onClick={() => setNoisyEnabled((v) => !v)}
        >
          {noisyEnabled ? '● Ideal vs. Noisy Simulation: ON' : '○ Compare Ideal vs. Noisy Execution'}
        </button>
      </div>

      {/* 1. OPENQASM 2.0 IMPORT PANEL */}
      {showQasm && (
        <div className="card" style={{ marginBottom: 12, padding: 14 }}>
          <div className="adv-meter-header" style={{ marginBottom: 8 }}>
            <div className="card-title" style={{ marginBottom: 0 }}>
              OpenQASM 2.0 Importer (1–3 Qubits: h, x, y, z, s, t, cx, ccx)
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {QASM_EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                  onClick={() => {
                    setQasmInput(ex.code);
                    setQasmFeedback(null);
                  }}
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            aria-label="OpenQASM 2.0 source code"
            value={qasmInput}
            onChange={(e) => setQasmInput(e.target.value)}
            rows={6}
            spellCheck={false}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '10px 12px',
              borderRadius: 9,
              border: '1px solid var(--border)',
              background: 'var(--bg)',
              color: 'var(--text)',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.79rem',
              lineHeight: 1.5,
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn-run" style={{ padding: '6px 14px', fontSize: '0.8rem' }} onClick={handleImport}>
              Load into Circuit Grid
            </button>
            {qasmFeedback && (
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: qasmFeedback.kind === 'ok' ? 'var(--success)' : 'var(--danger)',
                }}
              >
                {qasmFeedback.text}
              </span>
            )}
          </div>
          {qasmFeedback?.warnings && qasmFeedback.warnings.length > 0 && (
            <div style={{ marginTop: 6, fontSize: '0.76rem', color: 'var(--text2)' }}>
              {qasmFeedback.warnings.map((w, i) => (
                <div key={i}>Note: {w}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. IDEAL VS. NOISY SIMULATION COMPARISON PANEL */}
      {noisyEnabled && noisyRes && (
        <div className="card" style={{ padding: 16 }}>
          <div className="adv-meter-header" style={{ marginBottom: 10 }}>
            <div className="card-title" style={{ marginBottom: 0 }}>
              Ideal vs. Noisy Density-Matrix Simulation ({numQubits}Q · {gates.length} gate{gates.length === 1 ? '' : 's'})
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {NOISE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '3px 9px', fontSize: '0.73rem' }}
                  onClick={() => {
                    setT1Us(p.t1);
                    setT2Us(p.t2);
                    setDepol2qPct(p.depol2q * 100);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="adv-two-grid" style={{ alignItems: 'center' }}>
            <div className="slider-group">
              <div className="slider-row">
                <span className="slider-sym" style={{ minWidth: 64 }}>T₁ (µs)</span>
                <input
                  type="range"
                  min="5"
                  max="300"
                  value={t1Us}
                  onChange={(e) => {
                    const nextT1 = Number(e.target.value);
                    setT1Us(nextT1);
                    if (t2Us > 2 * nextT1) setT2Us(2 * nextT1);
                  }}
                />
                <span className="slider-val" style={{ minWidth: 56 }}>{t1Us} µs</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym" style={{ minWidth: 64 }}>T₂ (µs)</span>
                <input
                  type="range"
                  min="5"
                  max={Math.min(400, 2 * t1Us)}
                  value={Math.min(t2Us, 2 * t1Us)}
                  onChange={(e) => setT2Us(Number(e.target.value))}
                />
                <span className="slider-val" style={{ minWidth: 56 }}>{effectiveT2} µs</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym" style={{ minWidth: 64 }}>p₂Q depol</span>
                <input
                  type="range"
                  min="0"
                  max="150"
                  value={Math.round(depol2qPct * 10)}
                  onChange={(e) => setDepol2qPct(Number(e.target.value) / 10)}
                />
                <span className="slider-val" style={{ minWidth: 56 }}>{depol2qPct.toFixed(1)}%</span>
              </div>
            </div>

            <div className="adv-three-grid">
              <div className="adv-stat-box">
                <div className="adv-stat-label">State Fidelity F</div>
                <div
                  className="adv-stat-val"
                  style={{
                    color: noisyRes.fidelity > 0.9 ? 'var(--success)' : noisyRes.fidelity > 0.7 ? '#D97706' : 'var(--danger)',
                  }}
                >
                  {(noisyRes.fidelity * 100).toFixed(2)}%
                </div>
                <div className="adv-stat-sub">⟨ψ_ideal|ρ|ψ_ideal⟩</div>
              </div>
              <div className="adv-stat-box">
                <div className="adv-stat-label">Purity Tr(ρ²)</div>
                <div className="adv-stat-val">{(noisyRes.purity * 100).toFixed(1)}%</div>
                <div className="adv-stat-sub">Min {(100 / (1 << numQubits)).toFixed(1)}%</div>
              </div>
              <div className="adv-stat-box">
                <div className="adv-stat-label">Hist. TVD</div>
                <div className="adv-stat-val">{(noisyRes.tvd * 100).toFixed(2)}%</div>
                <div className="adv-stat-sub">t = {noisyRes.totalDurationUs.toFixed(2)} µs</div>
              </div>
            </div>
          </div>

          {/* Side-by-Side Ideal vs. Noisy Output Probability Histogram */}
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
              <span className="adv-stat-label">Side-by-Side Output Distribution: Ideal vs. Noisy Hardware</span>
              <div className="qec-plot-legend" style={{ marginTop: 0 }}>
                <span><i style={{ background: '#2563EB' }} /> Ideal |ψ⟩</span>
                <span><i style={{ background: '#D97706' }} /> Noisy ρ (T₁/T₂ + 2Q Depol.)</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ketLabels.length}, minmax(0, 1fr))`, gap: 8 }}>
              {ketLabels.map((ket, idx) => {
                const pIdeal = noisyRes.idealProbs[idx];
                const pNoisy = noisyRes.noisyProbs[idx];
                return (
                  <div
                    key={ket}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      background: 'var(--surface2)',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: '8px 4px 6px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        gap: 4,
                        height: 82,
                        width: '100%',
                        justifyContent: 'center',
                      }}
                    >
                      <div
                        title={`Ideal P(|${ket}⟩) = ${(pIdeal * 100).toFixed(1)}%`}
                        style={{
                          width: 14,
                          height: `${Math.max(2, pIdeal * 78)}px`,
                          background: '#2563EB',
                          borderRadius: '3px 3px 0 0',
                          transition: 'height 0.2s ease',
                        }}
                      />
                      <div
                        title={`Noisy P(|${ket}⟩) = ${(pNoisy * 100).toFixed(1)}%`}
                        style={{
                          width: 14,
                          height: `${Math.max(2, pNoisy * 78)}px`,
                          background: '#D97706',
                          borderRadius: '3px 3px 0 0',
                          transition: 'height 0.2s ease',
                        }}
                      />
                    </div>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', fontWeight: 700, marginTop: 5 }}>
                      |{ket}⟩
                    </span>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.66rem', color: 'var(--text3)' }}>
                      {Math.round(pIdeal * 100)}% / {Math.round(pNoisy * 100)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
