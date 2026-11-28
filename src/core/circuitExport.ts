import type { GateKey } from './gates.ts';

export type ExportableGate =
  | { type: 'single'; qubit: number; key: GateKey }
  | { type: 'cnot'; control: number; target: number }
  | { type: 'toffoli'; control1?: number; control2?: number; c1?: number; c2?: number; target: number };

const QASM_GATE_NAME: Record<GateKey, string> = {
  H: 'h',
  X: 'x',
  Y: 'y',
  Z: 'z',
  S: 's',
  T: 't',
};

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
