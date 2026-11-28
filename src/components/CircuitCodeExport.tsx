import { useState } from 'react';
import { toOpenQASM, toQiskitPython, type ExportableGate } from '../core/circuitExport.ts';
import { useI18n } from '../hooks/useI18n.ts';

interface CircuitCodeExportProps {
  numQubits: 1 | 2 | 3;
  gates: ExportableGate[];
}

export default function CircuitCodeExport({ numQubits, gates }: CircuitCodeExportProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<'qiskit' | 'qasm'>('qiskit');
  const [copied, setCopied] = useState(false);

  const code = format === 'qiskit' ? toQiskitPython(numQubits, gates) : toOpenQASM(numQubits, gates);

  function copyCode() {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  }

  return (
    <div style={{ marginTop: 8 }}>
      <button
        type="button"
        className="btn-secondary"
        style={{ fontSize: '0.78rem', padding: '5px 10px' }}
        onClick={() => setOpen((o) => !o)}
      >
        {open
          ? t('circuits.hideCode', 'Hide Qiskit / QASM code')
          : t('circuits.exportCode', 'Export to Qiskit / OpenQASM')}
      </button>

      {open && (
        <div className="card" style={{ marginTop: 8, padding: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`preset-btn${format === 'qiskit' ? ' active' : ''}`}
                style={{ fontSize: '0.75rem', padding: '3px 10px' }}
                onClick={() => setFormat('qiskit')}
              >
                Qiskit (Python)
              </button>
              <button
                type="button"
                className={`preset-btn${format === 'qasm' ? ' active' : ''}`}
                style={{ fontSize: '0.75rem', padding: '3px 10px' }}
                onClick={() => setFormat('qasm')}
              >
                OpenQASM 2.0
              </button>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: '0.74rem', padding: '3px 10px' }}
              onClick={copyCode}
            >
              {copied ? t('circuits.copiedCode', 'Copied ✓') : t('circuits.copyCode', 'Copy code')}
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              padding: 10,
              borderRadius: 8,
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.76rem',
              lineHeight: 1.5,
              overflowX: 'auto',
              whiteSpace: 'pre',
            }}
          >
            {code}
          </pre>
        </div>
      )}
    </div>
  );
}
