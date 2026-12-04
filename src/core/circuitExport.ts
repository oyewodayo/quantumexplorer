import type { GateKey } from './gates.ts';

export type CircuitMode =
  | '1q'
  | '2q'
  | '3q'
  | '4q'
  | '5q'
  | '6q'
  | '7q'
  | '8q'
  | '9q'
  | '10q'
  | '11q'
  | '12q';

export const MAX_EXPORT_QUBITS = 12;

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

export function circuitModeToQubitCount(mode: CircuitMode | string): number {
  const m = String(mode).match(/^(\d+)q$/i);
  if (!m) return 1;
  return Math.max(1, Math.min(MAX_EXPORT_QUBITS, parseInt(m[1], 10)));
}

export function qubitCountToCircuitMode(n: number): CircuitMode {
  const clamped = Math.max(1, Math.min(MAX_EXPORT_QUBITS, Math.round(n)));
  return `${clamped}q` as CircuitMode;
}

/** Encodes a 1Q–12Q circuit into a compact URL query value (e.g. "4q:H0,CX0-1,CX1-2,CX2-3"). */
export function encodeCircuitParam(mode: CircuitMode, gates: ExportableGate[]): string {
  const tokens = gates.map((g) => {
    if (g.type === 'single') return mode === '1q' ? g.key : `${g.key}${g.qubit}`;
    if (g.type === 'cnot') return `CX${g.control}-${g.target}`;
    const c1 = g.control1 ?? g.c1 ?? 0;
    const c2 = g.control2 ?? g.c2 ?? 1;
    return `CCX${c1}-${c2}-${g.target}`;
  });
  return `${mode}:${tokens.join(',')}`;
}

/** Decodes a URL ?circuit= parameter (supports "1q:".."12q:" and legacy "H,X,T"). */
export function decodeCircuitParam(
  raw: string,
): { mode: CircuitMode; gates: ExportableGate[] } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let mode: CircuitMode = '1q';
  let body = trimmed;
  const prefixMatch = trimmed.match(/^(1[0-2]q|[1-9]q):(.*)$/i);
  if (prefixMatch) {
    mode = prefixMatch[1].toLowerCase() as CircuitMode;
    body = prefixMatch[2];
  }

  const maxQ = circuitModeToQubitCount(mode);
  const maxSteps = maxQ === 1 ? 8 : maxQ <= 3 ? 14 : 24;
  const gates: ExportableGate[] = [];

  for (const tok of body.split(',').filter(Boolean)) {
    if (gates.length >= maxSteps) break;
    const single1 = tok.match(/^([HXYZST])$/);
    if (single1 && VALID_GATE_KEYS.has(single1[1] as GateKey)) {
      gates.push({ type: 'single', qubit: 0, key: single1[1] as GateKey });
      continue;
    }
    const singleN = tok.match(/^([HXYZST])(\d{1,2})$/);
    if (singleN && VALID_GATE_KEYS.has(singleN[1] as GateKey)) {
      const q = parseInt(singleN[2], 10);
      if (q >= 0 && q < maxQ) gates.push({ type: 'single', qubit: q, key: singleN[1] as GateKey });
      continue;
    }
    const cx = tok.match(/^CX(\d{1,2})-(\d{1,2})$/);
    if (cx && maxQ >= 2) {
      const control = parseInt(cx[1], 10);
      const target = parseInt(cx[2], 10);
      if (control >= 0 && control < maxQ && target >= 0 && target < maxQ && control !== target) {
        gates.push({ type: 'cnot', control, target });
      }
      continue;
    }
    const ccx = tok.match(/^CCX(\d{1,2})-(\d{1,2})-(\d{1,2})$/);
    if (ccx && maxQ >= 3) {
      const c1 = parseInt(ccx[1], 10);
      const c2 = parseInt(ccx[2], 10);
      const target = parseInt(ccx[3], 10);
      if (
        c1 >= 0 &&
        c1 < maxQ &&
        c2 >= 0 &&
        c2 < maxQ &&
        target >= 0 &&
        target < maxQ &&
        new Set([c1, c2, target]).size === 3
      ) {
        gates.push({ type: 'toffoli', control1: c1, control2: c2, target });
      }
    }
  }

  return gates.length > 0 ? { mode, gates } : null;
}

/** Exports a 1-to-6 qubit circuit to OpenQASM 2.0. */
export function toOpenQASM(numQubits: number, gates: ExportableGate[]): string {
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

/** Exports a 1-to-6 qubit circuit to runnable Qiskit Python code. */
export function toQiskitPython(numQubits: number, gates: ExportableGate[]): string {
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

export interface ParsedOpenQASMResult {
  ok: boolean;
  numQubits: number;
  gates: ExportableGate[];
  warnings: string[];
  error?: string;
}

const QASM_SINGLE_MAP: Record<string, GateKey> = {
  h: 'H',
  x: 'X',
  y: 'Y',
  z: 'Z',
  s: 'S',
  t: 'T',
};

/**
 * Parses an OpenQASM 2.0 snippet into Quantum Explorer's 1-to-6 qubit circuit gate list.
 * Supports: `OPENQASM 2.0;`, `include ...;`, `qreg name[n];`, `creg ...;`, single-qubit gates
 * (`h, x, y, z, s, t`), `cx`, `ccx`, and gracefully skips `measure`/`barrier` with warnings.
 */
export function parseOpenQASM(source: string): ParsedOpenQASMResult {
  const warnings: string[] = [];
  // Strip single-line // comments and /* */ block comments
  const cleaned = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');

  const statements = cleaned
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  if (statements.length === 0) {
    return { ok: false, numQubits: 1, gates: [], warnings, error: 'Paste an OpenQASM 2.0 snippet first.' };
  }

  let declaredRegName: string | null = null;
  let declaredQubits: number | null = null;
  let maxQubitRef = -1;
  const parsedGates: ExportableGate[] = [];

  for (const stmt of statements) {
    if (/^OPENQASM\s+2\.0$/i.test(stmt)) continue;
    if (/^include\s+"[^"]+"$/i.test(stmt)) continue;
    if (/^creg\s+[a-zA-Z_]\w*\s*\[\s*\d+\s*\]$/i.test(stmt)) continue;
    if (/^barrier\b/i.test(stmt)) continue;
    if (/^measure\b/i.test(stmt)) {
      warnings.push('Ignored explicit measure statement (probabilities are displayed automatically).');
      continue;
    }

    const qregMatch = stmt.match(/^qreg\s+([a-zA-Z_]\w*)\s*\[\s*(\d+)\s*\]$/i);
    if (qregMatch) {
      const n = parseInt(qregMatch[2], 10);
      if (n < 1 || n > MAX_EXPORT_QUBITS) {
        return {
          ok: false,
          numQubits: 1,
          gates: [],
          warnings,
          error: `Circuit Builder supports 1 to ${MAX_EXPORT_QUBITS} qubits, but qreg declares ${n} qubits.`,
        };
      }
      declaredRegName = qregMatch[1];
      declaredQubits = n;
      continue;
    }

    const parseQubitArg = (raw: string): number | null => {
      const m = raw.trim().match(/^([a-zA-Z_]\w*)\s*\[\s*(\d+)\s*\]$/);
      if (!m) return null;
      if (declaredRegName && m[1] !== declaredRegName) return null;
      const idx = parseInt(m[2], 10);
      const upper = declaredQubits !== null ? declaredQubits - 1 : MAX_EXPORT_QUBITS - 1;
      if (idx < 0 || idx > upper) return null;
      return idx;
    };

    // Single-qubit gate: h q[0]
    const singleMatch = stmt.match(/^([a-zA-Z]+)\s+([^\s,]+)$/);
    if (singleMatch) {
      const op = singleMatch[1].toLowerCase();
      if (op === 'id') continue;
      const key = QASM_SINGLE_MAP[op];
      if (!key) {
        return {
          ok: false,
          numQubits: 1,
          gates: [],
          warnings,
          error: `Unsupported gate "${singleMatch[1]}" (supported: h, x, y, z, s, t, cx, ccx).`,
        };
      }
      const q = parseQubitArg(singleMatch[2]);
      if (q === null) {
        return {
          ok: false,
          numQubits: 1,
          gates: [],
          warnings,
          error: `Invalid qubit operand "${singleMatch[2]}" in "${stmt}" (indices must be 0..${(declaredQubits ?? MAX_EXPORT_QUBITS) - 1}).`,
        };
      }
      maxQubitRef = Math.max(maxQubitRef, q);
      parsedGates.push({ type: 'single', qubit: q, key });
      continue;
    }

    // Two-qubit gate: cx q[0], q[1]
    const cxMatch = stmt.match(/^(cx|cnot)\s+([^,]+),\s*([^,]+)$/i);
    if (cxMatch) {
      const c = parseQubitArg(cxMatch[2]);
      const t = parseQubitArg(cxMatch[3]);
      if (c === null || t === null || c === t) {
        return {
          ok: false,
          numQubits: 1,
          gates: [],
          warnings,
          error: `Invalid CX operands in "${stmt}" (control and target must be distinct qubits in 0..${(declaredQubits ?? MAX_EXPORT_QUBITS) - 1}).`,
        };
      }
      maxQubitRef = Math.max(maxQubitRef, c, t);
      parsedGates.push({ type: 'cnot', control: c, target: t });
      continue;
    }

    // Three-qubit gate: ccx q[0], q[1], q[2]
    const ccxMatch = stmt.match(/^ccx\s+([^,]+),\s*([^,]+),\s*([^,]+)$/i);
    if (ccxMatch) {
      const c1 = parseQubitArg(ccxMatch[1]);
      const c2 = parseQubitArg(ccxMatch[2]);
      const t = parseQubitArg(ccxMatch[3]);
      if (c1 === null || c2 === null || t === null || new Set([c1, c2, t]).size !== 3) {
        return {
          ok: false,
          numQubits: 1,
          gates: [],
          warnings,
          error: `Invalid CCX (Toffoli) operands in "${stmt}" (3 distinct qubits in 0..${(declaredQubits ?? MAX_EXPORT_QUBITS) - 1} required).`,
        };
      }
      maxQubitRef = Math.max(maxQubitRef, c1, c2, t);
      parsedGates.push({ type: 'toffoli', control1: c1, control2: c2, target: t });
      continue;
    }

    return {
      ok: false,
      numQubits: 1,
      gates: [],
      warnings,
      error: `Could not parse statement: "${stmt}".`,
    };
  }

  if (parsedGates.length === 0) {
    return { ok: false, numQubits: 1, gates: [], warnings, error: 'No quantum gates found in the OpenQASM snippet.' };
  }

  const inferredQubits = Math.min(MAX_EXPORT_QUBITS, Math.max(declaredQubits ?? 1, maxQubitRef + 1));
  const maxSteps = inferredQubits === 1 ? 8 : inferredQubits <= 3 ? 14 : 24;
  if (parsedGates.length > maxSteps) {
    warnings.push(`Truncated circuit from ${parsedGates.length} to ${maxSteps} gates (builder limit).`);
  }

  return {
    ok: true,
    numQubits: inferredQubits,
    gates: parsedGates.slice(0, maxSteps),
    warnings,
  };
}
