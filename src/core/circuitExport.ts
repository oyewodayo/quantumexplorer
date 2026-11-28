import type { GateKey } from './gates.ts';

export type ExportableGate =
  | { type: 'single'; qubit: number; key: GateKey }
  | { type: 'cnot'; control: number; target: number }
  | { type: 'toffoli'; control1?: number; control2?: number; c1?: number; c2?: number; target: number };

const VALID_GATE_KEYS = new Set<GateKey>(['H', 'X', 'Y', 'Z', 'S', 'T']);

const QASM_GATE_NAME: Record<GateKey, string> = {
  H: 'h',
  X: 'x',
  Y: 'y',
  Z: 'z',
  S: 's',
  T: 't',
};

/** Encodes a 1Q/2Q/3Q circuit into a compact URL query value (e.g. "2q:H0,CX0-1"). */
export function encodeCircuitParam(mode: '1q' | '2q' | '3q', gates: ExportableGate[]): string {
  const tokens = gates.map((g) => {
    if (g.type === 'single') return mode === '1q' ? g.key : `${g.key}${g.qubit}`;
    if (g.type === 'cnot') return `CX${g.control}-${g.target}`;
    const c1 = g.control1 ?? g.c1 ?? 0;
    const c2 = g.control2 ?? g.c2 ?? 1;
    return `CCX${c1}-${c2}-${g.target}`;
  });
  return `${mode}:${tokens.join(',')}`;
}

/** Decodes a URL ?circuit= parameter (supports both new "2q:H0,CX0-1" and legacy "H,X,T"). */
export function decodeCircuitParam(
  raw: string,
): { mode: '1q' | '2q' | '3q'; gates: ExportableGate[] } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let mode: '1q' | '2q' | '3q' = '1q';
  let body = trimmed;
  const prefixMatch = trimmed.match(/^(1q|2q|3q):(.*)$/i);
  if (prefixMatch) {
    mode = prefixMatch[1].toLowerCase() as '1q' | '2q' | '3q';
    body = prefixMatch[2];
  }

  const maxQ = mode === '1q' ? 1 : mode === '2q' ? 2 : 3;
  const maxSteps = mode === '1q' ? 8 : 10;
  const gates: ExportableGate[] = [];

  for (const tok of body.split(',').filter(Boolean)) {
    if (gates.length >= maxSteps) break;
    const single1 = tok.match(/^([HXYZST])$/);
    if (single1 && VALID_GATE_KEYS.has(single1[1] as GateKey)) {
      gates.push({ type: 'single', qubit: 0, key: single1[1] as GateKey });
      continue;
    }
    const singleN = tok.match(/^([HXYZST])([0-2])$/);
    if (singleN && VALID_GATE_KEYS.has(singleN[1] as GateKey)) {
      const q = parseInt(singleN[2], 10);
      if (q < maxQ) gates.push({ type: 'single', qubit: q, key: singleN[1] as GateKey });
      continue;
    }
    const cx = tok.match(/^CX([0-2])-([0-2])$/);
    if (cx && maxQ >= 2) {
      const control = parseInt(cx[1], 10);
      const target = parseInt(cx[2], 10);
      if (control < maxQ && target < maxQ && control !== target) {
        gates.push({ type: 'cnot', control, target });
      }
      continue;
    }
    const ccx = tok.match(/^CCX([0-2])-([0-2])-([0-2])$/);
    if (ccx && maxQ === 3) {
      const c1 = parseInt(ccx[1], 10);
      const c2 = parseInt(ccx[2], 10);
      const target = parseInt(ccx[3], 10);
      if (new Set([c1, c2, target]).size === 3) {
        gates.push({ type: 'toffoli', control1: c1, control2: c2, target });
      }
    }
  }

  return gates.length > 0 ? { mode, gates } : null;
}

/** Exports a 1, 2, or 3-qubit circuit to OpenQASM 2.0. */
export function toOpenQASM(numQubits: 1 | 2 | 3, gates: ExportableGate[]): string {
  const lines = [
    'OPENQASM 2.0;',
    'include "qelib1.inc";',
    `qreg q[${numQubits}];`,
    `creg c[${numQubits}];`,
    '',
  ];
  gates.forEach((g) => {
    if (g.type === 'single') {
      lines.push(`${QASM_GATE_NAME[g.key]} q[${g.qubit}];`);
    } else if (g.type === 'cnot') {
      lines.push(`cx q[${g.control}],q[${g.target}];`);
    } else if (g.type === 'toffoli') {
      const a = g.control1 ?? g.c1 ?? 0;
      const b = g.control2 ?? g.c2 ?? 1;
      lines.push(`ccx q[${a}],q[${b}],q[${g.target}];`);
    }
  });
  lines.push('', 'measure q -> c;');
  return lines.join('\n');
}

/** Exports a 1, 2, or 3-qubit circuit to runnable Qiskit Python code. */
export function toQiskitPython(numQubits: 1 | 2 | 3, gates: ExportableGate[]): string {
  const lines = [
    'from qiskit import QuantumCircuit',
    '',
    `qc = QuantumCircuit(${numQubits}, ${numQubits})`,
  ];
  gates.forEach((g) => {
    if (g.type === 'single') {
      lines.push(`qc.${QASM_GATE_NAME[g.key]}(${g.qubit})`);
    } else if (g.type === 'cnot') {
      lines.push(`qc.cx(${g.control}, ${g.target})`);
    } else if (g.type === 'toffoli') {
      const a = g.control1 ?? g.c1 ?? 0;
      const b = g.control2 ?? g.c2 ?? 1;
      lines.push(`qc.ccx(${a}, ${b}, ${g.target})`);
    }
  });
  lines.push(`qc.measure(range(${numQubits}), range(${numQubits}))`, 'print(qc.draw())');
  return lines.join('\n');
}
