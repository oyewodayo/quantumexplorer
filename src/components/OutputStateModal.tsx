import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { C, type Complex } from '../core/complex.ts';
import { blochVectorLabel, type BlochVec } from '../core/qubit.ts';
import BlochSphere from './BlochSphere.tsx';
import MathTex from './MathTex.tsx';

export interface OutputStateModalProps {
  open: boolean;
  onClose: () => void;
  numQubits: number;
  blochVectors: BlochVec[];
  latexFormula: string;
  amps: Complex[];
}

export function OutputStateExpandButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="output-expand-btn"
      title="Open Output State in full view"
      aria-label="Open Output State in full view"
      onClick={onClick}
    >
      <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="13 3 17 3 17 7" />
        <polyline points="7 17 3 17 3 13" />
        <line x1="17" y1="3" x2="11.5" y2="8.5" />
        <line x1="3" y1="17" x2="8.5" y2="11.5" />
      </svg>
    </button>
  );
}

function formatAmp(a: Complex): string {
  const re = Math.abs(a.r) < 1e-4 ? 0 : Math.round(a.r * 1000) / 1000;
  const im = Math.abs(a.i) < 1e-4 ? 0 : Math.round(a.i * 1000) / 1000;
  if (im === 0) return `${re.toFixed(3)}`;
  if (re === 0) return `${im.toFixed(3)}i`;
  return `${re.toFixed(3)} ${im >= 0 ? '+' : '−'} ${Math.abs(im).toFixed(3)}i`;
}

export default function OutputStateModal({
  open,
  onClose,
  numQubits,
  blochVectors,
  latexFormula,
  amps,
}: OutputStateModalProps) {
  const [showAll, setShowAll] = useState(false);
  const [ketQuery, setKetQuery] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const dim = amps.length;

  const { rows, totalActive } = useMemo(() => {
    const q = ketQuery.trim().replace(/[^01]/g, '');
    const allEntries: Array<{ idx: number; ket: string; amp: Complex; prob: number; phaseDeg: number }> = [];
    let activeCount = 0;

    for (let idx = 0; idx < dim; idx++) {
      const a = amps[idx];
      const prob = a.r * a.r + a.i * a.i;
      if (prob >= 0.0005) activeCount++;
      if (!showAll && !q && prob < 0.0005) continue;
      const ket = idx.toString(2).padStart(numQubits, '0');
      if (q && !ket.includes(q)) continue;
      const phaseDeg = prob >= 1e-9 ? Math.round((C.arg(a) * 180) / Math.PI) : 0;
      allEntries.push({ idx, ket, amp: a, prob, phaseDeg });
    }

    if (!showAll && !q) {
      allEntries.sort((a, b) => (Math.abs(b.prob - a.prob) > 1e-9 ? b.prob - a.prob : a.idx - b.idx));
    }

    return {
      rows: allEntries.slice(0, 128),
      totalActive: activeCount,
    };
  }, [amps, dim, numQubits, showAll, ketQuery]);

  if (!open || typeof document === 'undefined') return null;

  const sphereSize =
    numQubits === 1 ? 210 : numQubits <= 3 ? 156 : numQubits <= 6 ? 132 : 112;

  return createPortal(
    <div
      className="output-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Output State — ${numQubits} ${numQubits === 1 ? 'Qubit' : 'Qubits'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="output-modal-sheet">
        <div className="output-modal-header">
          <div>
            <h2 className="output-modal-title">
              Output State — {numQubits} {numQubits === 1 ? 'Qubit' : 'Qubits'}
            </h2>
            <div className="output-modal-sub">
              {totalActive.toLocaleString()} active of {dim.toLocaleString()} computational basis states (2
              <sup>{numQubits}</sup>)
            </div>
          </div>
          <button
            type="button"
            className="output-modal-close"
            aria-label="Close Output State modal"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="output-modal-body">
          {/* 1. Large Per-Qubit Reduced Bloch Spheres */}
          <div className="output-modal-section">
            <div className="section-label" style={{ marginBottom: 10 }}>
              {numQubits === 1
                ? 'Bloch Sphere'
                : 'Per-Qubit Reduced Bloch Spheres — vector length |r| shrinks toward 0 under entanglement'}
            </div>
            <div className="output-modal-bloch-grid">
              {blochVectors.map((b, q) => {
                const lbl = blochVectorLabel(b.x, b.y, b.z);
                const r = Math.hypot(b.x, b.y, b.z);
                return (
                  <div className="output-modal-bloch-card" key={q}>
                    <div className="output-modal-bloch-head">
                      <span className="output-modal-qtag">Q{q}</span>
                      <span className="output-modal-rtag">|r| = {r.toFixed(2)}</span>
                    </div>
                    <BlochSphere
                      id={`bloch-modal-${numQubits}q-${q}`}
                      width={sphereSize}
                      height={sphereSize}
                      vector={b}
                      label={lbl}
                      ariaLabel={`Expanded Bloch sphere for Qubit ${q}. State: ${lbl}.`}
                    />
                    <div className="output-modal-bloch-lbl">{lbl}</div>
                    <div className="output-modal-bloch-coords">
                      ({b.x.toFixed(2)}, {b.y.toFixed(2)}, {b.z.toFixed(2)})
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Statevector Formula */}
          <div className="output-modal-section">
            <div className="section-label" style={{ marginBottom: 8 }}>
              Quantum Statevector |ψ⟩
            </div>
            <div className="output-modal-formula">
              <MathTex display tex={latexFormula} />
            </div>
          </div>

          {/* 3. Basis State Probabilities & Complex Amplitudes */}
          <div className="output-modal-section">
            <div className="output-modal-prob-toolbar">
              <div className="section-label" style={{ margin: 0 }}>
                Computational Basis Distribution &amp; Amplitudes
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {dim >= 16 && (
                  <input
                    type="text"
                    className="output-modal-search"
                    placeholder="Filter bitstring (e.g. 101)"
                    aria-label="Filter basis states by bitstring"
                    value={ketQuery}
                    onChange={(e) => setKetQuery(e.target.value)}
                  />
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => setShowAll((v) => !v)}
                >
                  {showAll ? 'Active states only' : `Show all${dim > 128 ? ' (first 128)' : ` ${dim}`}`}
                </button>
              </div>
            </div>

            <div className="output-modal-prob-list">
              {rows.length === 0 ? (
                <div className="muted-text" style={{ padding: '12px 0', textAlign: 'center' }}>
                  No basis states match that filter.
                </div>
              ) : (
                rows.map(({ idx, ket, amp, prob, phaseDeg }) => {
                  const pct = prob * 100;
                  const isFirst = idx === 0;
                  const isLast = idx === dim - 1;
                  const color = isFirst ? 'var(--zero)' : isLast ? 'var(--one)' : 'var(--text)';
                  const fillClass = isFirst ? 'zero-fill' : isLast ? 'one-fill' : '';
                  return (
                    <div className="output-modal-prob-row" key={ket}>
                      <span className="output-modal-ket" style={{ color }}>
                        |{ket}⟩
                      </span>
                      <span className="output-modal-amp" title="Complex amplitude α">
                        {formatAmp(amp)}
                      </span>
                      <span className="output-modal-phase" title="Complex phase arg(α)">
                        {prob >= 1e-6 ? `${phaseDeg}°` : '—'}
                      </span>
                      <div className="track">
                        <div
                          className={`fill ${fillClass}`}
                          style={{
                            width: `${pct}%`,
                            background: fillClass ? undefined : 'var(--text2)',
                          }}
                        />
                      </div>
                      <span className="output-modal-pct">
                        {pct > 0 && pct < 0.1 ? '<0.1%' : `${pct.toFixed(pct === 0 || pct === 100 ? 0 : 2)}%`}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
