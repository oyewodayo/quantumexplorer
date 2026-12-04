import { C } from './complex.ts';
import { GATES, type GateKey } from './gates.ts';
import { MAX_CIRCUIT_QUBITS, NQubitState } from './nQubit.ts';
import { parseOpenQASM, toOpenQASM, type ExportableGate } from './circuitExport.ts';

export type AllowedGateToken = GateKey | 'CNOT' | 'TOFFOLI';

export const ALL_GATE_TOKENS: AllowedGateToken[] = [
  'H',
  'X',
  'Y',
  'Z',
  'S',
  'T',
  'CNOT',
  'TOFFOLI',
];

export interface CircuitProblem {
  id: string;
  title: string;
  prompt: string;
  numQubits: number;
  points: number;
  /** 'statevector' checks exact |⟨ψ_target|ψ_student⟩|² (global-phase invariant); 'probabilities' checks 1 − TVD. */
  targetMode: 'statevector' | 'probabilities';
  /** Reference OpenQASM 2.0 circuit defining the exact target state. */
  referenceQasm: string;
  /** Passing threshold in (0, 1], default 0.999. */
  fidelityThreshold: number;
  /** Optional restricted gate palette (if omitted/empty, all gates are allowed). */
  allowedGates?: AllowedGateToken[];
  /** Optional maximum allowed number of gates. */
  maxGates?: number;
  /** Optional student hint. */
  hint?: string;
}

export interface ProblemSet {
  version: 1;
  id: string;
  title: string;
  course?: string;
  instructor?: string;
  description?: string;
  problems: CircuitProblem[];
}

export interface StudentAnswer {
  qasm: string;
}

export interface StudentSubmission {
  version: 1;
  problemSetId: string;
  problemSetTitle: string;
  studentName: string;
  studentId: string;
  submittedAt: string;
  answers: Record<string, StudentAnswer>;
}

export interface GradedProblemResult {
  problemId: string;
  problemTitle: string;
  passed: boolean;
  earnedPoints: number;
  maxPoints: number;
  /** Exact pure-state fidelity |⟨ψ_target|ψ_student⟩|² ∈ [0, 1]. */
  stateFidelity: number;
  /** Classical probability accuracy 1 − TVD ∈ [0, 1]. */
  probAccuracy: number;
  /** Active metric compared against fidelityThreshold. */
  metricValue: number;
  gateCount: number;
  violations: string[];
  parseError?: string;
}

export interface GradedSubmissionReport {
  fileName?: string;
  studentName: string;
  studentId: string;
  submittedAt: string;
  problemSetId: string;
  totalEarned: number;
  totalMax: number;
  percent: number;
  results: GradedProblemResult[];
}

// ─── BUILT-IN CURATED UNIVERSITY PROBLEM SETS ───────────────────────────

export const BUILTIN_PROBLEM_SETS: ProblemSet[] = [
  {
    version: 1,
    id: 'ps1-superposition-entanglement',
    title: 'Problem Set 1: Superposition, Phase & Entanglement',
    course: 'PHYS 401 · Quantum Information I',
    instructor: 'Course Template',
    description:
      'Construct single-qubit phase states and maximally entangled multi-qubit states under strict gate-set and gate-count constraints.',
    problems: [
      {
        id: 'p1-state-i',
        title: 'Prepare |i⟩ with {H, S}',
        prompt:
          'Prepare the single-qubit state |i⟩ = (|0⟩ + i|1⟩)/√2 on Q0 using only H and S gates (maximum 2 gates).',
        numQubits: 1,
        points: 10,
        targetMode: 'statevector',
        referenceQasm: 'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[1];\nh q[0];\ns q[0];',
        fidelityThreshold: 0.999,
        allowedGates: ['H', 'S'],
        maxGates: 2,
        hint: 'First move |0⟩ onto the equator with H, then rotate +90° around Z using S.',
      },
      {
        id: 'p2-bell-psi-minus',
        title: 'Build the Singlet Bell State |Ψ⁻⟩',
        prompt:
          'Construct the anti-correlated singlet state |Ψ⁻⟩ = (|01⟩ − |10⟩)/√2 on 2 qubits (up to global phase) in at most 5 gates.',
        numQubits: 2,
        points: 15,
        targetMode: 'statevector',
        referenceQasm:
          'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\nx q[0];\nx q[1];\nh q[0];\ncx q[0],q[1];',
        fidelityThreshold: 0.999,
        maxGates: 5,
        hint: 'Start from |11⟩ (or flip the target and apply Z) before H + CNOT.',
      },
      {
        id: 'p3-ghz3',
        title: '3-Qubit GHZ State in ≤ 3 Gates',
        prompt:
          'Prepare the 3-qubit Greenberger–Horne–Zeilinger state (|000⟩ + |111⟩)/√2 using only H and CNOT in at most 3 gates.',
        numQubits: 3,
        points: 15,
        targetMode: 'statevector',
        referenceQasm:
          'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[3];\nh q[0];\ncx q[0],q[1];\ncx q[0],q[2];',
        fidelityThreshold: 0.999,
        allowedGates: ['H', 'CNOT'],
        maxGates: 3,
        hint: 'Put Q0 in |+⟩, then fan out entanglement to Q1 and Q2 with two CNOTs.',
      },
    ],
  },
  {
    version: 1,
    id: 'ps2-interference-reversible-logic',
    title: 'Problem Set 2: Interference & Reversible Logic',
    course: 'CS 452 · Quantum Algorithms & Circuits',
    instructor: 'Course Template',
    description:
      'Use phase-kickback identities (H·Z·H = X) and reversible Toffoli arithmetic to synthesize multi-qubit circuits.',
    problems: [
      {
        id: 'p1-hzh',
        title: 'Synthesize Pauli-X without Using X',
        prompt:
          'Transform |0⟩ into |1⟩ using ONLY H and Z gates (no X or Y gates allowed) in at most 3 gates.',
        numQubits: 1,
        points: 10,
        targetMode: 'statevector',
        referenceQasm: 'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[1];\nh q[0];\nz q[0];\nh q[0];',
        fidelityThreshold: 0.999,
        allowedGates: ['H', 'Z'],
        maxGates: 3,
        hint: 'Recall the basis-change identity H·Z·H = X.',
      },
      {
        id: 'p2-half-adder-4q',
        title: '4-Qubit Reversible Half Adder (1 + 1)',
        prompt:
          'Prepare inputs A = 1 on Q0 and B = 1 on Q1, compute Sum = A ⊕ B onto Q2 and Carry = A · B onto Q3, yielding |1101⟩.',
        numQubits: 4,
        points: 20,
        targetMode: 'probabilities',
        referenceQasm:
          'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[4];\nx q[0];\nx q[1];\ncx q[0],q[2];\ncx q[1],q[2];\nccx q[0],q[1],q[3];',
        fidelityThreshold: 0.999,
        maxGates: 6,
        hint: 'Use two CNOTs into Q2 for XOR (Sum) and one Toffoli (Q0,Q1→Q3) for AND (Carry).',
      },
      {
        id: 'p3-ghz4',
        title: '4-Qubit GHZ Cat State',
        prompt:
          'Build the 4-qubit GHZ state (|0000⟩ + |1111⟩)/√2 in at most 4 gates using only H and CNOT.',
        numQubits: 4,
        points: 15,
        targetMode: 'statevector',
        referenceQasm:
          'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[4];\nh q[0];\ncx q[0],q[1];\ncx q[1],q[2];\ncx q[2],q[3];',
        fidelityThreshold: 0.999,
        allowedGates: ['H', 'CNOT'],
        maxGates: 4,
        hint: 'Start with H on Q0 and chain three CNOTs across Q1, Q2, and Q3.',
      },
    ],
  },
  {
    version: 1,
    id: 'ps3-qec-stabilizers',
    title: 'Problem Set 3: Quantum Error Correction & Syndromes',
    course: 'PHYS 610 · Fault-Tolerant Quantum Computing',
    instructor: 'Course Template',
    description:
      'Encode logical qubits into bit-flip and phase-flip repetition codes and extract parity syndromes onto ancilla qubits.',
    problems: [
      {
        id: 'p1-phase-flip-encode',
        title: '3-Qubit Phase-Flip Codeword |+⟩_L',
        prompt:
          'Encode |+⟩ into the 3-qubit phase-flip logical state (|+++⟩ + |---⟩)/√2 using only H and CNOT gates (max 6 gates).',
        numQubits: 3,
        points: 15,
        targetMode: 'statevector',
        referenceQasm:
          'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[3];\nh q[0];\ncx q[0],q[1];\ncx q[0],q[2];\nh q[0];\nh q[1];\nh q[2];',
        fidelityThreshold: 0.999,
        allowedGates: ['H', 'CNOT'],
        maxGates: 6,
        hint: 'First encode (|000⟩+|111⟩)/√2, then apply H to every qubit to rotate into the Hadamard basis.',
      },
      {
        id: 'p2-syndrome-5q',
        title: '5-Qubit Bit-Flip Syndrome Extraction (Error on Q1)',
        prompt:
          'Encode |+⟩ across data qubits Q0–Q2, inject a Pauli-X error on Q1, then map Z₀Z₁ parity onto Q3 and Z₁Z₂ parity onto Q4 so both ancillas deterministically read |11⟩.',
        numQubits: 5,
        points: 25,
        targetMode: 'statevector',
        referenceQasm:
          'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[5];\nh q[0];\ncx q[0],q[1];\ncx q[0],q[2];\nx q[1];\ncx q[0],q[3];\ncx q[1],q[3];\ncx q[1],q[4];\ncx q[2],q[4];',
        fidelityThreshold: 0.999,
        allowedGates: ['H', 'X', 'CNOT'],
        maxGates: 8,
        hint: 'Encode (H0, CX0→1, CX0→2), apply X on Q1, then extract parity with CX0→3, CX1→3, CX1→4, CX2→4.',
      },
    ],
  },
];

// ─── EXACT PHYSICS SIMULATION & GRADING ─────────────────────────────────

export function simulateGatesOnN(numQubits: number, gates: ExportableGate[]): NQubitState {
  const st = new NQubitState(numQubits);
  for (const g of gates) {
    if (g.type === 'single') {
      st.applySingleQubitGate(g.qubit, GATES[g.key].matrix);
    } else if (g.type === 'cnot') {
      st.applyCNOT(g.control, g.target);
    } else if (g.type === 'toffoli') {
      st.applyToffoli(g.control1 ?? g.c1 ?? 0, g.control2 ?? g.c2 ?? 1, g.target);
    }
  }
  return st;
}

/** Exact global-phase-invariant pure-state fidelity |⟨ψ_a|ψ_b⟩|² ∈ [0, 1]. */
export function pureStateFidelity(a: NQubitState, b: NQubitState): number {
  if (a.dim !== b.dim) return 0;
  let innerRe = 0;
  let innerIm = 0;
  for (let i = 0; i < a.dim; i++) {
    const prod = C.mul(C.conj(a.amps[i]), b.amps[i]);
    innerRe += prod.r;
    innerIm += prod.i;
  }
  return Math.min(1, Math.max(0, innerRe * innerRe + innerIm * innerIm));
}

/** Exact classical probability accuracy 1 − TVD = 1 − ½ Σ |P_a(k) − P_b(k)| ∈ [0, 1]. */
export function probabilityAccuracy(a: NQubitState, b: NQubitState): number {
  if (a.dim !== b.dim) return 0;
  let tvd = 0;
  for (let i = 0; i < a.dim; i++) {
    tvd += Math.abs(a.prob(i) - b.prob(i));
  }
  return Math.min(1, Math.max(0, 1 - 0.5 * tvd));
}

function gateToToken(g: ExportableGate): AllowedGateToken {
  if (g.type === 'single') return g.key;
  if (g.type === 'cnot') return 'CNOT';
  return 'TOFFOLI';
}

function maxQubitUsed(gates: ExportableGate[]): number {
  let maxQ = -1;
  for (const g of gates) {
    if (g.type === 'single') maxQ = Math.max(maxQ, g.qubit);
    else if (g.type === 'cnot') maxQ = Math.max(maxQ, g.control, g.target);
    else maxQ = Math.max(maxQ, g.control1 ?? g.c1 ?? 0, g.control2 ?? g.c2 ?? 1, g.target);
  }
  return maxQ;
}

/**
 * Cheat-proof exact physics grader: re-parses and re-simulates the student's OpenQASM 2.0
 * circuit from scratch against the problem's exact reference statevector and constraints.
 */
export function gradeCircuitAgainstProblem(
  problem: CircuitProblem,
  studentQasm: string
): GradedProblemResult {
  const refParsed = parseOpenQASM(problem.referenceQasm);
  if (!refParsed.ok) {
    return {
      problemId: problem.id,
      problemTitle: problem.title,
      passed: false,
      earnedPoints: 0,
      maxPoints: problem.points,
      stateFidelity: 0,
      probAccuracy: 0,
      metricValue: 0,
      gateCount: 0,
      violations: ['Problem reference OpenQASM is invalid.'],
      parseError: refParsed.error,
    };
  }

  const trimmed = studentQasm.trim();
  if (!trimmed) {
    return {
      problemId: problem.id,
      problemTitle: problem.title,
      passed: false,
      earnedPoints: 0,
      maxPoints: problem.points,
      stateFidelity: 0,
      probAccuracy: 0,
      metricValue: 0,
      gateCount: 0,
      violations: ['No circuit submitted.'],
    };
  }

  const stuParsed = parseOpenQASM(trimmed);
  if (!stuParsed.ok) {
    return {
      problemId: problem.id,
      problemTitle: problem.title,
      passed: false,
      earnedPoints: 0,
      maxPoints: problem.points,
      stateFidelity: 0,
      probAccuracy: 0,
      metricValue: 0,
      gateCount: 0,
      violations: [`Invalid OpenQASM: ${stuParsed.error ?? 'parse error'}`],
      parseError: stuParsed.error,
    };
  }

  const violations: string[] = [];
  if (stuParsed.numQubits > problem.numQubits || maxQubitUsed(stuParsed.gates) >= problem.numQubits) {
    violations.push(`Circuit uses more than the allowed ${problem.numQubits} qubit(s).`);
  }

  if (problem.maxGates !== undefined && problem.maxGates > 0 && stuParsed.gates.length > problem.maxGates) {
    violations.push(`Gate budget exceeded: used ${stuParsed.gates.length} gates (max ${problem.maxGates}).`);
  }

  if (problem.allowedGates && problem.allowedGates.length > 0) {
    const allowedSet = new Set<AllowedGateToken>(problem.allowedGates);
    const disallowed = new Set<string>();
    for (const g of stuParsed.gates) {
      const tok = gateToToken(g);
      if (!allowedSet.has(tok)) disallowed.add(tok);
    }
    if (disallowed.size > 0) {
      violations.push(
        `Disallowed gate(s) used: ${Array.from(disallowed).join(', ')} (allowed: ${problem.allowedGates.join(', ')}).`
      );
    }
  }

  const targetState = simulateGatesOnN(problem.numQubits, refParsed.gates);
  const studentState =
    violations.some((v) => v.includes('allowed') && v.includes('qubit'))
      ? new NQubitState(problem.numQubits)
      : simulateGatesOnN(problem.numQubits, stuParsed.gates);

  const stateFidelity = pureStateFidelity(targetState, studentState);
  const probAccuracy = probabilityAccuracy(targetState, studentState);
  const metricValue = problem.targetMode === 'statevector' ? stateFidelity : probAccuracy;

  if (metricValue < problem.fidelityThreshold) {
    const label = problem.targetMode === 'statevector' ? 'State fidelity' : 'Probability accuracy';
    violations.push(
      `${label} ${(metricValue * 100).toFixed(2)}% is below threshold ${(problem.fidelityThreshold * 100).toFixed(1)}%.`
    );
  }

  const passed = violations.length === 0;
  return {
    problemId: problem.id,
    problemTitle: problem.title,
    passed,
    earnedPoints: passed ? problem.points : 0,
    maxPoints: problem.points,
    stateFidelity,
    probAccuracy,
    metricValue,
    gateCount: stuParsed.gates.length,
    violations,
  };
}

/** Re-simulates and grades an entire StudentSubmission against an authoritative ProblemSet. */
export function gradeSubmission(
  problemSet: ProblemSet,
  submission: StudentSubmission,
  fileName?: string
): GradedSubmissionReport {
  const results = problemSet.problems.map((problem) => {
    const ans = submission.answers?.[problem.id]?.qasm ?? '';
    return gradeCircuitAgainstProblem(problem, ans);
  });
  const totalEarned = results.reduce((sum, r) => sum + r.earnedPoints, 0);
  const totalMax = results.reduce((sum, r) => sum + r.maxPoints, 0);
  const percent = totalMax > 0 ? (totalEarned / totalMax) * 100 : 0;

  return {
    fileName,
    studentName: submission.studentName?.trim() || 'Unnamed Student',
    studentId: submission.studentId?.trim() || '—',
    submittedAt: submission.submittedAt || '',
    problemSetId: submission.problemSetId || problemSet.id,
    totalEarned,
    totalMax,
    percent,
    results,
  };
}

/** Parses and validates a .qesub.json submission payload. */
export function parseSubmissionJSON(raw: string): { ok: true; submission: StudentSubmission } | { ok: false; error: string } {
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (!data || typeof data !== 'object' || typeof data.answers !== 'object' || data.answers === null) {
      return { ok: false, error: 'Missing "answers" map in submission file.' };
    }
    const cleanAnswers: Record<string, StudentAnswer> = {};
    for (const [k, v] of Object.entries(data.answers as Record<string, unknown>)) {
      if (v && typeof v === 'object' && typeof (v as { qasm?: unknown }).qasm === 'string') {
        cleanAnswers[k] = { qasm: (v as { qasm: string }).qasm };
      } else if (typeof v === 'string') {
        cleanAnswers[k] = { qasm: v };
      }
    }
    return {
      ok: true,
      submission: {
        version: 1,
        problemSetId: typeof data.problemSetId === 'string' ? data.problemSetId : '',
        problemSetTitle: typeof data.problemSetTitle === 'string' ? data.problemSetTitle : '',
        studentName: typeof data.studentName === 'string' ? data.studentName : 'Unnamed Student',
        studentId: typeof data.studentId === 'string' ? data.studentId : '',
        submittedAt: typeof data.submittedAt === 'string' ? data.submittedAt : '',
        answers: cleanAnswers,
      },
    };
  } catch {
    return { ok: false, error: 'Invalid JSON syntax.' };
  }
}

function csvEscape(cell: string | number): string {
  const s = String(cell);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Exports an RFC-4180 CSV gradebook compatible with Canvas, Moodle, Blackboard, and Excel. */
export function exportGradesCSV(problemSet: ProblemSet, reports: GradedSubmissionReport[]): string {
  const headers = [
    'Student Name',
    'Student ID',
    'Submitted At',
    'Total Score',
    'Max Score',
    'Percentage',
    ...problemSet.problems.map((p) => `${p.title} (${p.points} pts)`),
    'Notes / Violations',
  ];
  const lines = [headers.map(csvEscape).join(',')];

  for (const rep of reports) {
    const perProb = problemSet.problems.map((p) => {
      const r = rep.results.find((x) => x.problemId === p.id);
      return r ? r.earnedPoints : 0;
    });
    const allNotes = rep.results
      .filter((r) => !r.passed)
      .map((r) => `${r.problemTitle}: ${r.violations.join('; ')}`)
      .join(' | ');
    const row = [
      rep.studentName,
      rep.studentId,
      rep.submittedAt,
      rep.totalEarned,
      rep.totalMax,
      `${rep.percent.toFixed(1)}%`,
      ...perProb,
      allNotes || 'All passed',
    ];
    lines.push(row.map(csvEscape).join(','));
  }

  return lines.join('\n');
}

// ─── BASE64URL PROBLEM SET & SINGLE-CHALLENGE URL CODEC ─────────────────

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url: string): string {
  const padLen = (4 - (b64url.length % 4)) % 4;
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  if (typeof atob === 'function') {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(b64, 'base64').toString('utf8');
}

function sanitizeProblem(raw: unknown, idx: number): CircuitProblem | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const numQubits = Math.max(1, Math.min(MAX_CIRCUIT_QUBITS, Math.round(Number(o.numQubits) || 1)));
  const referenceQasm = typeof o.referenceQasm === 'string' ? o.referenceQasm.trim() : '';
  if (!referenceQasm) return null;
  const allowedRaw = Array.isArray(o.allowedGates)
    ? (o.allowedGates.filter((g): g is AllowedGateToken =>
        typeof g === 'string' && (ALL_GATE_TOKENS as string[]).includes(g)
      ))
    : undefined;
  return {
    id: typeof o.id === 'string' && o.id.trim() ? o.id.trim() : `p${idx + 1}`,
    title: typeof o.title === 'string' && o.title.trim() ? o.title.trim() : `Problem ${idx + 1}`,
    prompt: typeof o.prompt === 'string' ? o.prompt.trim() : '',
    numQubits,
    points: Math.max(1, Math.min(1000, Math.round(Number(o.points) || 10))),
    targetMode: o.targetMode === 'probabilities' ? 'probabilities' : 'statevector',
    referenceQasm,
    fidelityThreshold: Math.min(0.9999, Math.max(0.5, Number(o.fidelityThreshold) || 0.999)),
    allowedGates: allowedRaw && allowedRaw.length > 0 ? allowedRaw : undefined,
    maxGates:
      typeof o.maxGates === 'number' && Number.isFinite(o.maxGates) && o.maxGates > 0
        ? Math.round(o.maxGates)
        : undefined,
    hint: typeof o.hint === 'string' && o.hint.trim() ? o.hint.trim() : undefined,
  };
}

export function encodeProblemSetParam(pset: ProblemSet): string {
  return utf8ToBase64Url(JSON.stringify(pset));
}

export function decodeProblemSetParam(raw: string): ProblemSet | null {
  try {
    const json = base64UrlToUtf8(raw.trim());
    const data = JSON.parse(json) as Record<string, unknown>;
    if (!data || typeof data !== 'object' || !Array.isArray(data.problems)) return null;
    const problems = data.problems
      .map((p, idx) => sanitizeProblem(p, idx))
      .filter((p): p is CircuitProblem => p !== null);
    if (problems.length === 0) return null;
    return {
      version: 1,
      id: typeof data.id === 'string' && data.id.trim() ? data.id.trim() : 'custom-pset',
      title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : 'Quantum Problem Set',
      course: typeof data.course === 'string' && data.course.trim() ? data.course.trim() : undefined,
      instructor: typeof data.instructor === 'string' && data.instructor.trim() ? data.instructor.trim() : undefined,
      description: typeof data.description === 'string' && data.description.trim() ? data.description.trim() : undefined,
      problems,
    };
  } catch {
    return null;
  }
}

export function encodeSingleChallengeParam(problem: CircuitProblem): string {
  return utf8ToBase64Url(JSON.stringify(problem));
}

export function decodeSingleChallengeParam(raw: string): CircuitProblem | null {
  try {
    const json = base64UrlToUtf8(raw.trim());
    return sanitizeProblem(JSON.parse(json), 0);
  } catch {
    return null;
  }
}

/** Builds a clean starter OpenQASM 2.0 template for an N-qubit problem. */
export function starterQasmForQubits(numQubits: number): string {
  return toOpenQASM(numQubits, []).replace(/\n\nmeasure q -> c;$/, '\n');
}
