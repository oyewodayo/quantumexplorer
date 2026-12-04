// 3-Qubit Bit-Flip Quantum Error Correction (QEC) code engine.
// Encodes |ψ⟩ = α|0⟩ + β|1⟩ -> α|000⟩ + β|111⟩, detects single-qubit X flips
// via Z₀Z₁ and Z₁Z₂ parity syndromes without collapsing α or β, and recovers |ψ⟩.
import { C, type Complex } from './complex.ts';
import { GATES } from './gates.ts';
import { Qubit, type BlochVec } from './qubit.ts';
import { ThreeQubitState } from './threeQubit.ts';

export interface QecSyndrome {
  z0z1: 1 | -1;
  z1z2: 1 | -1;
  diagnosedQubit: 0 | 1 | 2 | null;
}

/** Encodes a single logical qubit (θ, φ) into the 3-qubit repetition state α|000⟩ + β|111⟩. */
export function encodeLogicalQubit(theta: number, phi: number): ThreeQubitState {
  const logical = new Qubit();
  logical.setState(theta, phi);
  const st = new ThreeQubitState();
  st.amps = [
    { ...logical.alpha },
    { r: 0, i: 0 },
    { r: 0, i: 0 },
    { r: 0, i: 0 },
    { ...logical.beta },
    { r: 0, i: 0 },
    { r: 0, i: 0 },
    { r: 0, i: 0 },
  ];
  st.applyCNOT(0, 1);
  st.applyCNOT(0, 2);
  return st;
}

/** Clones a 3-qubit state safely. */
export function cloneThreeState(src: ThreeQubitState): ThreeQubitState {
  const out = new ThreeQubitState();
  out.amps = src.amps.map((a) => ({ ...a }));
  return out;
}

/** Injects a physical Pauli-X bit-flip error on qubit 0, 1, or 2. */
export function injectBitFlip(state: ThreeQubitState, qubitIdx: 0 | 1 | 2): ThreeQubitState {
  const next = cloneThreeState(state);
  next.applySingleQubitGate(qubitIdx, GATES.X.matrix);
  return next;
}

/** Computes exact parity stabilizer expectations ⟨Z₀Z₁⟩ and ⟨Z₁Z₂⟩ without disturbing the logical state. */
export function measureSyndrome(state: ThreeQubitState): QecSyndrome {
  let expZ0Z1 = 0;
  let expZ1Z2 = 0;

  for (let idx = 0; idx < 8; idx++) {
    const p = state.prob(idx);
    if (p <= 1e-12) continue;
    const b0 = (idx >> 2) & 1;
    const b1 = (idx >> 1) & 1;
    const b2 = idx & 1;
    expZ0Z1 += p * (b0 === b1 ? 1 : -1);
    expZ1Z2 += p * (b1 === b2 ? 1 : -1);
  }

  const z0z1: 1 | -1 = expZ0Z1 >= 0 ? 1 : -1;
  const z1z2: 1 | -1 = expZ1Z2 >= 0 ? 1 : -1;

  let diagnosedQubit: 0 | 1 | 2 | null = null;
  if (z0z1 === -1 && z1z2 === 1) diagnosedQubit = 0;
  else if (z0z1 === -1 && z1z2 === -1) diagnosedQubit = 1;
  else if (z0z1 === 1 && z1z2 === -1) diagnosedQubit = 2;

  return { z0z1, z1z2, diagnosedQubit };
}

/** Applies the syndrome-directed Pauli-X recovery operation. */
export function applyRecovery(state: ThreeQubitState, diagnosedQubit: 0 | 1 | 2 | null): ThreeQubitState {
  if (diagnosedQubit === null) return cloneThreeState(state);
  return injectBitFlip(state, diagnosedQubit);
}

/** Computes exact pure-state fidelity F = |⟨target|actual⟩|² ∈ [0, 1]. */
export function stateFidelity(target: ThreeQubitState, actual: ThreeQubitState): number {
  let overlap = { r: 0, i: 0 };
  for (let i = 0; i < 8; i++) {
    overlap = C.add(overlap, C.mul(C.conj(target.amps[i]), actual.amps[i]));
  }
  return Math.min(1, Math.max(0, C.mag(overlap) ** 2));
}

export interface QecLeakageOutcome {
  /** Logical state fidelity after syndrome check & recovery (or LRU + recovery). */
  fidelity: number;
  /** Remaining leaked probability outside {|0>, |1>}^3. */
  residualLeakage: number;
  /** Apparent parity syndromes observed by standard 2-level stabilizers. */
  z0z1Label: string;
  z1z2Label: string;
  /** Diagnostic explanation of why standard QEC fails or how LRU rescues it. */
  status: 'uncorrected-leakage' | 'lru-rescued';
}

/**
 * Models computational subspace leakage (|1> -> |2>) on one physical qubit of the
 * 3-qubit bit-flip code |psi_L> = alpha|000> + beta|111>:
 *  - Without a Leakage Reduction Unit (LRU): the |111> branch leaks to |...2...>
 *    outside the code space. Standard Pauli-X gates act trivially on |2>, so the
 *    |1_L> branch is irreversibly lost from the code space -> F = |alpha|^4 (e.g. 25% for |+>).
 *  - With an LRU enabled: the LRU actively resets |2> -> |0> before syndrome extraction,
 *    converting uncorrectable leakage into a standard single-qubit bit flip (|111> -> |011>, etc.)
 *    which the Z0Z1, Z1Z2 stabilizers then diagnose and restore to 100% fidelity!
 */
export function simulateLeakageInQec(
  theta: number,
  leakedQubit: 0 | 1 | 2,
  lruEnabled: boolean,
  recoveryApplied: boolean
): QecLeakageOutcome {
  const p0 = Math.cos(theta / 2) ** 2; // |alpha|^2
  const p1 = Math.sin(theta / 2) ** 2; // |beta|^2

  if (!lruEnabled) {
    // Only the |000> branch remains inside the 2-level code space; |111> leaked to |2> on leakedQubit.
    // Overlap with target alpha|000> + beta|111> is |alpha|^2, so F = |alpha|^4.
    const fidelity = p0 * p0;
    const syndromeStr =
      leakedQubit === 0
        ? { z0z1Label: '? Ambiguous (|2⟩)', z1z2Label: '+1 (Even)' }
        : leakedQubit === 1
          ? { z0z1Label: '? Ambiguous (|2⟩)', z1z2Label: '? Ambiguous (|2⟩)' }
          : { z0z1Label: '+1 (Even)', z1z2Label: '? Ambiguous (|2⟩)' };
    return {
      fidelity,
      residualLeakage: p1,
      ...syndromeStr,
      status: 'uncorrected-leakage',
    };
  }

  // LRU resets |2> -> |0>, converting the leaked branch |111> into a single-qubit X-error state
  // (e.g. Q0 leaked -> |011>, which has exact syndrome Z0Z1 = -1, Z1Z2 = +1!).
  const z0z1Label = recoveryApplied
    ? '+1 (Even)'
    : leakedQubit === 0 || leakedQubit === 1
      ? '−1 (Odd)'
      : '+1 (Even)';
  const z1z2Label = recoveryApplied
    ? '+1 (Even)'
    : leakedQubit === 1 || leakedQubit === 2
      ? '−1 (Odd)'
      : '+1 (Even)';

  return {
    fidelity: recoveryApplied ? 1 : p0 * p0,
    residualLeakage: 0,
    z0z1Label,
    z1z2Label,
    status: 'lru-rescued',
  };
}

// ─── 5-QUBIT STABILIZER & SYNDROME EXTRACTION CIRCUIT ENGINE ──────────
// Qubit ordering: 0 = q₁, 1 = q₂, 2 = q₃ (data register), 3 = a₁, 4 = a₂ (syndrome ancillas).
// Basis index = (q1 << 4) | (q2 << 3) | (q3 << 2) | (a1 << 1) | a2  ∈ [0..31].

function formatAmpLatex(a: Complex): { coef: string; neg: boolean } {
  const invS2 = Math.SQRT1_2;
  const fmtMag = (v: number) => {
    const abs = Math.abs(v);
    if (Math.abs(abs - 1) < 0.002) return '';
    if (Math.abs(abs - invS2) < 0.002) return '\\frac{1}{\\sqrt{2}}';
    if (Math.abs(abs - 0.5) < 0.002) return '\\frac{1}{2}';
    return `${Math.round(abs * 100) / 100}`;
  };
  const isReal = Math.abs(a.i) < 0.001;
  const isImag = Math.abs(a.r) < 0.001;
  if (isReal) return { coef: fmtMag(a.r), neg: a.r < 0 };
  if (isImag) return { coef: `${fmtMag(a.i)}i`, neg: a.i < 0 };
  const re = Math.round(a.r * 100) / 100;
  const im = Math.round(a.i * 100) / 100;
  return { coef: `(${re}${im >= 0 ? '+' : ''}${im}i)`, neg: false };
}

function formatKetSum(entries: Array<{ ket: string; a: Complex }>): string {
  const active = entries.filter(({ a }) => C.mag(a) > 0.0005);
  if (active.length === 0) return '0';

  const invS2 = Math.SQRT1_2;
  const allRealInvS2 =
    active.length >= 2 &&
    active.every(({ a }) => Math.abs(a.i) < 0.001 && Math.abs(Math.abs(a.r) - invS2) < 0.002);
  if (allRealInvS2) {
    const num = active
      .map(({ ket, a }, idx) => {
        const neg = a.r < 0;
        if (idx === 0) return `${neg ? '-' : ''}${ket}`;
        return `${neg ? ' - ' : ' + '}${ket}`;
      })
      .join('');
    return `\\frac{${num}}{\\sqrt{2}}`;
  }

  let out = '';
  for (const { ket, a } of active) {
    const { coef, neg } = formatAmpLatex(a);
    const term = `${coef}${ket}`;
    if (out === '') out = (neg ? '-' : '') + term;
    else out += (neg ? ' - ' : ' + ') + term;
  }
  return out;
}

/** Exact 5-qubit pure statevector (32 amplitudes: q₁, q₂, q₃ data + a₁, a₂ ancillas). */
export class FiveQubitState {
  amps: Complex[];

  constructor() {
    this.amps = Array.from({ length: 32 }, (_, i) => ({ r: i === 0 ? 1 : 0, i: 0 }));
  }

  clone(): FiveQubitState {
    const out = new FiveQubitState();
    out.amps = this.amps.map((a) => ({ ...a }));
    return out;
  }

  /** Applies Pauli-X to qubitIndex ∈ {0..4}. */
  applyX(qubitIdx: number): void {
    const mask = 1 << (4 - qubitIdx);
    const next: Complex[] = new Array(32);
    for (let idx = 0; idx < 32; idx++) {
      next[idx ^ mask] = this.amps[idx];
    }
    this.amps = next;
  }

  /** Applies CNOT(control -> target) on qubits ∈ {0..4}. */
  applyCNOT(control: number, target: number): void {
    const cMask = 1 << (4 - control);
    const tMask = 1 << (4 - target);
    const next: Complex[] = new Array(32);
    for (let idx = 0; idx < 32; idx++) {
      const dst = (idx & cMask) !== 0 ? idx ^ tMask : idx;
      next[dst] = this.amps[idx];
    }
    this.amps = next;
  }

  prob(idx: number): number {
    return C.mag(this.amps[idx]) ** 2;
  }

  /** Marginal probability P(qubitIdx = 1). */
  probOne(qubitIdx: number): number {
    const mask = 1 << (4 - qubitIdx);
    let p = 0;
    for (let idx = 0; idx < 32; idx++) {
      if ((idx & mask) !== 0) p += this.prob(idx);
    }
    return p;
  }

  /** Reduced single-qubit Bloch vector for qubitIdx ∈ {0..4}, tracing out the other 4 qubits. */
  getSingleQubitBloch(qubitIdx: number): BlochVec {
    const mask = 1 << (4 - qubitIdx);
    let rho00 = 0;
    let rho11 = 0;
    let rho01: Complex = { r: 0, i: 0 };
    for (let idx = 0; idx < 32; idx++) {
      if ((idx & mask) !== 0) continue;
      const a0 = this.amps[idx];
      const a1 = this.amps[idx | mask];
      rho00 += C.mag(a0) ** 2;
      rho11 += C.mag(a1) ** 2;
      rho01 = C.add(rho01, C.mul(a0, C.conj(a1)));
    }
    return { x: 2 * rho01.r, y: -2 * rho01.i, z: rho00 - rho11 };
  }

  /** Exact fidelity of the 3-qubit data register against a target pure state, tracing out ancillas. */
  dataFidelity(targetData: ThreeQubitState): number {
    let fid = 0;
    for (let anc = 0; anc < 4; anc++) {
      let overlap: Complex = { r: 0, i: 0 };
      for (let d = 0; d < 8; d++) {
        overlap = C.add(overlap, C.mul(C.conj(targetData.amps[d]), this.amps[(d << 2) | anc]));
      }
      fid += C.mag(overlap) ** 2;
    }
    return Math.min(1, Math.max(0, fid));
  }

  /** Formats the 5-qubit state as LaTeX, factoring out |a₁a₂⟩ whenever ancillas are separable. */
  getLatexFormula(): string {
    const activeAnc = new Set<number>();
    for (let idx = 0; idx < 32; idx++) {
      if (this.prob(idx) > 1e-6) activeAnc.add(idx & 3);
    }

    if (activeAnc.size === 1) {
      const anc = [...activeAnc][0];
      const ancStr = anc.toString(2).padStart(2, '0');
      const dataEntries: Array<{ ket: string; a: Complex }> = [];
      for (let d = 0; d < 8; d++) {
        const a = this.amps[(d << 2) | anc];
        if (C.mag(a) > 0.0005) {
          dataEntries.push({ ket: `|${d.toString(2).padStart(3, '0')}\\rangle`, a });
        }
      }
      const dataStr = formatKetSum(dataEntries);
      const wrapped = dataEntries.length > 1 ? `\\left(${dataStr}\\right)` : dataStr;
      return `|\\Psi\\rangle = ${wrapped}_{\\text{data}} \\otimes |${ancStr}\\rangle_{\\text{anc}}`;
    }

    const entries: Array<{ ket: string; a: Complex }> = [];
    for (let idx = 0; idx < 32; idx++) {
      const a = this.amps[idx];
      if (C.mag(a) > 0.0005) {
        const dStr = (idx >> 2).toString(2).padStart(3, '0');
        const aStr = (idx & 3).toString(2).padStart(2, '0');
        entries.push({ ket: `|${dStr}\\rangle|${aStr}\\rangle`, a });
      }
    }
    return `|\\Psi\\rangle = ${formatKetSum(entries)}`;
  }
}

export type SyndromeCircuitStage = 'init' | 'encode' | 'noise' | 'syndrome' | 'measure' | 'recover';

export interface SyndromeCircuitStep {
  step: number;
  stage: SyndromeCircuitStage;
  gateLabel: string;
  title: string;
  explanation: string;
  state: FiveQubitState;
  bloch: [BlochVec, BlochVec, BlochVec, BlochVec, BlochVec];
  blochLengths: [number, number, number, number, number];
  ancilla1Prob1: number;
  ancilla2Prob1: number;
  ancillaEntangled: boolean;
  measuredBits: [0 | 1, 0 | 1] | null;
  syndromeEigenvalues: [1 | -1, 1 | -1] | null;
  recoveryApplied: 'I' | 'X₁' | 'X₂' | 'X₃' | null;
  dataFidelity: number;
  latexFormula: string;
}

/**
 * Simulates the full 5-qubit 3-data + 2-ancilla Bit-Flip Stabilizer & Syndrome Extraction Circuit
 * step-by-step (steps 0..9):
 *   0: Initial |ψ⟩|00⟩ ⊗ |00⟩
 *   1: CNOT q₁→q₂  (Encoding 1/2)
 *   2: CNOT q₁→q₃  (Encoding 2/2 -> α|000⟩ + β|111⟩)
 *   3: Noise E ∈ {I, X₁, X₂, X₃}
 *   4: CNOT q₁→a₁  (Syndrome S₁ = Z₁Z₂, 1/2 — a₁ temporarily entangles!)
 *   5: CNOT q₂→a₁  (Syndrome S₁ = Z₁Z₂, 2/2 — a₁ disentangles to parity q₁⊕q₂!)
 *   6: CNOT q₂→a₂  (Syndrome S₂ = Z₂Z₃, 1/2 — a₂ temporarily entangles!)
 *   7: CNOT q₃→a₂  (Syndrome S₂ = Z₂Z₃, 2/2 — a₂ disentangles to parity q₂⊕q₃!)
 *   8: Measure a₁, a₂ -> classical syndrome (m₁, m₂) ↔ (s₁, s₂) ∈ {+1, -1}² without collapsing α, β
 *   9: Conditional recovery R(s₁, s₂) -> restores α|000⟩ + β|111⟩ at 100% fidelity!
 */
export function simulateSyndromeCircuit(
  theta: number,
  phi: number,
  errorQubit: 0 | 1 | 2 | null
): SyndromeCircuitStep[] {
  const targetEncoded = encodeLogicalQubit(theta, phi);
  const logical = new Qubit();
  logical.setState(theta, phi);

  const st = new FiveQubitState();
  st.amps[0] = { ...logical.alpha }; // |000⟩|00⟩
  st.amps[16] = { ...logical.beta }; // |100⟩|00⟩

  const errName = errorQubit === null ? 'I (no error)' : `X${errorQubit + 1}`;
  const errShort: 'I' | 'X₁' | 'X₂' | 'X₃' =
    errorQubit === null ? 'I' : errorQubit === 0 ? 'X₁' : errorQubit === 1 ? 'X₂' : 'X₃';

  const makeSnapshot = (
    step: number,
    stage: SyndromeCircuitStage,
    gateLabel: string,
    title: string,
    explanation: string,
    measuredBits: [0 | 1, 0 | 1] | null = null,
    syndromeEigenvalues: [1 | -1, 1 | -1] | null = null,
    recoveryApplied: 'I' | 'X₁' | 'X₂' | 'X₃' | null = null
  ): SyndromeCircuitStep => {
    const snap = st.clone();
    const bloch: [BlochVec, BlochVec, BlochVec, BlochVec, BlochVec] = [
      snap.getSingleQubitBloch(0),
      snap.getSingleQubitBloch(1),
      snap.getSingleQubitBloch(2),
      snap.getSingleQubitBloch(3),
      snap.getSingleQubitBloch(4),
    ];
    const blochLengths: [number, number, number, number, number] = [
      Math.hypot(bloch[0].x, bloch[0].y, bloch[0].z),
      Math.hypot(bloch[1].x, bloch[1].y, bloch[1].z),
      Math.hypot(bloch[2].x, bloch[2].y, bloch[2].z),
      Math.hypot(bloch[3].x, bloch[3].y, bloch[3].z),
      Math.hypot(bloch[4].x, bloch[4].y, bloch[4].z),
    ];
    return {
      step,
      stage,
      gateLabel,
      title,
      explanation,
      state: snap,
      bloch,
      blochLengths,
      ancilla1Prob1: snap.probOne(3),
      ancilla2Prob1: snap.probOne(4),
      ancillaEntangled: blochLengths[3] < 0.99 || blochLengths[4] < 0.99,
      measuredBits,
      syndromeEigenvalues,
      recoveryApplied,
      dataFidelity: snap.dataFidelity(targetEncoded),
      latexFormula: snap.getLatexFormula(),
    };
  };

  const steps: SyndromeCircuitStep[] = [];

  // Step 0: Initial state
  steps.push(
    makeSnapshot(
      0,
      'init',
      'Init |ψ⟩|00⟩|00⟩',
      'Step 0 · Prepare Data & Ancilla Registers',
      'Data qubit q₁ holds the unknown logical state |ψ⟩ = α|0⟩ + β|1⟩, while partner data qubits q₂, q₃ and syndrome ancillas a₁, a₂ all start cleanly in |0⟩.'
    )
  );

  // Step 1: CNOT q₁ -> q₂
  st.applyCNOT(0, 1);
  steps.push(
    makeSnapshot(
      1,
      'encode',
      'CNOT q₁ → q₂',
      'Step 1 · Entangling Encoding (1/2)',
      'CNOT q₁ → q₂ correlates q₂ with q₁ without cloning |ψ⟩ — turning (α|0⟩ + β|1⟩)|00⟩ into (α|000⟩ + β|110⟩). Notice q₁ and q₂ become entangled.'
    )
  );

  // Step 2: CNOT q₁ -> q₃
  st.applyCNOT(0, 2);
  steps.push(
    makeSnapshot(
      2,
      'encode',
      'CNOT q₁ → q₃',
      'Step 2 · Entangling Encoding Complete',
      'CNOT q₁ → q₃ completes the 3-qubit repetition code: |ψ_L⟩ = α|000⟩ + β|111⟩. Both stabilizers S₁ = Z₁Z₂ and S₂ = Z₂Z₃ have eigenvalue +1 on this code space.'
    )
  );

  // Step 3: Bit-Flip Noise Channel
  if (errorQubit !== null) st.applyX(errorQubit);
  steps.push(
    makeSnapshot(
      3,
      'noise',
      `Noise: ${errShort}`,
      `Step 3 · Noise Channel (${errName})`,
      errorQubit === null
        ? 'No bit-flip error occurred (E = I). The encoded logical state stays intact inside the code space span{|000⟩, |111⟩} with 100% fidelity.'
        : `A physical Pauli-X bit flip hits data qubit q${errorQubit + 1}, knocking the logical state into an orthogonal error subspace. Because X anticommutes with Z on q${errorQubit + 1}, it flips the sign of every parity stabilizer touching q${errorQubit + 1}.`
    )
  );

  // Step 4: CNOT q₁ -> a₁
  st.applyCNOT(0, 3);
  steps.push(
    makeSnapshot(
      4,
      'syndrome',
      'CNOT q₁ → a₁',
      'Step 4 · Stabilizer Check S₁ = Z₁Z₂ (1/2)',
      'CNOT q₁ → a₁ copies q₁\'s Z-basis bit into ancilla a₁. Watch a₁\'s Bloch sphere: for a superposition, a₁ is now temporarily entangled (mixed) with the data register — measuring a₁ now would destroy α and β!'
    )
  );

  // Step 5: CNOT q₂ -> a₁
  st.applyCNOT(1, 3);
  const m1: 0 | 1 = st.probOne(3) > 0.5 ? 1 : 0;
  const s1: 1 | -1 = m1 === 0 ? 1 : -1;
  steps.push(
    makeSnapshot(
      5,
      'syndrome',
      'CNOT q₂ → a₁',
      'Step 5 · Stabilizer Check S₁ = Z₁Z₂ Complete',
      `CNOT q₂ → a₁ computes parity q₁ ⊕ q₂ onto a₁. Watch the magic: a₁ completely disentangles back into the pure state |${m1}⟩ (eigenvalue S₁ = ${s1 === 1 ? '+1' : '−1'}) while α and β stay completely untouched in the data register!`
    )
  );

  // Step 6: CNOT q₂ -> a₂
  st.applyCNOT(1, 4);
  steps.push(
    makeSnapshot(
      6,
      'syndrome',
      'CNOT q₂ → a₂',
      'Step 6 · Stabilizer Check S₂ = Z₂Z₃ (1/2)',
      'CNOT q₂ → a₂ begins measuring the second commuting stabilizer S₂ = Z₂Z₃ by coupling q₂ to ancilla a₂. Just like step 4, a₂ temporarily entangles with the data qubits.'
    )
  );

  // Step 7: CNOT q₃ -> a₂
  st.applyCNOT(2, 4);
  const m2: 0 | 1 = st.probOne(4) > 0.5 ? 1 : 0;
  const s2: 1 | -1 = m2 === 0 ? 1 : -1;
  steps.push(
    makeSnapshot(
      7,
      'syndrome',
      'CNOT q₃ → a₂',
      'Step 7 · Stabilizer Check S₂ = Z₂Z₃ Complete',
      `CNOT q₃ → a₂ finishes computing parity q₂ ⊕ q₃ onto a₂. Both ancillas are now completely factorized as |${m1}${m2}⟩_anc (S₁ = ${s1 === 1 ? '+1' : '−1'}, S₂ = ${s2 === 1 ? '+1' : '−1'}) — ready for non-destructive readout!`
    )
  );

  // Step 8: Measure a₁, a₂ (already in a product eigenstate |m₁ m₂⟩, so projective Z readout is deterministic and non-destructive!)
  let diagnosedQubit: 0 | 1 | 2 | null = null;
  if (m1 === 1 && m2 === 0) diagnosedQubit = 0;
  else if (m1 === 1 && m2 === 1) diagnosedQubit = 1;
  else if (m1 === 0 && m2 === 1) diagnosedQubit = 2;

  const recLabel: 'I' | 'X₁' | 'X₂' | 'X₃' =
    diagnosedQubit === null ? 'I' : diagnosedQubit === 0 ? 'X₁' : diagnosedQubit === 1 ? 'X₂' : 'X₃';

  steps.push(
    makeSnapshot(
      8,
      'measure',
      `Measure → (${m1},${m2})`,
      `Step 8 · Projective Ancilla Measurement → Syndrome (${s1 === 1 ? '+1' : '−1'}, ${s2 === 1 ? '+1' : '−1'})`,
      `Measuring a₁ and a₂ in the Z basis yields classical syndrome bits (m₁, m₂) = (${m1}, ${m2}) ↔ (s₁, s₂) = (${s1 === 1 ? '+1' : '−1'}, ${s2 === 1 ? '+1' : '−1'}). Because the 5-qubit state factorized as |ψ_err⟩_data ⊗ |${m1}${m2}⟩_anc, readout collapses zero logical information — diagnosing recovery R = ${recLabel}.`,
      [m1, m2],
      [s1, s2],
      null
    )
  );

  // Step 9: Conditional Recovery R(s₁, s₂)
  if (diagnosedQubit !== null) st.applyX(diagnosedQubit);
  steps.push(
    makeSnapshot(
      9,
      'recover',
      `Recover: ${recLabel}`,
      `Step 9 · Conditional Recovery R(s₁, s₂) = ${recLabel}`,
      diagnosedQubit === null
        ? 'Syndrome (+1, +1) confirms no bit flip occurred — applying R = I keeps |ψ_L⟩ = α|000⟩ + β|111⟩ continuously encoded at 100.0% fidelity.'
        : `Classical syndrome (${m1}, ${m2}) triggers conditional recovery ${recLabel} on data qubit q${diagnosedQubit + 1}, restoring the exact encoded logical state α|000⟩ + β|111⟩ at 100.0% fidelity — without ever decoding or learning α and β!`,
      [m1, m2],
      [s1, s2],
      recLabel
    )
  );

  return steps;
}

/** Generates runnable 5-qubit Qiskit Python code for the Stabilizer & Syndrome Extraction Circuit. */
export function generateSyndromeQiskitCode(
  theta: number,
  phi: number,
  errorQubit: 0 | 1 | 2 | null
): string {
  const thStr = theta.toFixed(4);
  const phStr = phi.toFixed(4);
  const errLine =
    errorQubit === null
      ? 'qc.id(0)  # Noise channel: E = I (no bit flip)'
      : `qc.x(${errorQubit})   # Noise channel: bit-flip X_${errorQubit + 1} on q${errorQubit + 1}`;
  return [
    'from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister',
    '',
    'data = QuantumRegister(3, "q")     # q1, q2, q3',
    'anc  = QuantumRegister(2, "a")     # a1 (S1=Z1Z2), a2 (S2=Z2Z3)',
    'syn  = ClassicalRegister(2, "s")   # classical syndrome bits',
    'qc = QuantumCircuit(data, anc, syn)',
    '',
    '# 0. Prepare arbitrary logical state |ψ⟩ on q1',
    `qc.ry(${thStr}, data[0])`,
    ...(Math.abs(phi) > 1e-4 ? [`qc.rz(${phStr}, data[0])`] : []),
    '',
    '# 1. Entangling Encoding: |ψ⟩|00⟩ -> α|000⟩ + β|111⟩',
    'qc.cx(data[0], data[1])',
    'qc.cx(data[0], data[2])',
    'qc.barrier()',
    '',
    '# 2. Physical Bit-Flip Noise Channel',
    errLine,
    'qc.barrier()',
    '',
    '# 3. Non-Destructive Stabilizer Syndrome Extraction (S1=Z1Z2, S2=Z2Z3)',
    'qc.cx(data[0], anc[0])',
    'qc.cx(data[1], anc[0])',
    'qc.cx(data[1], anc[1])',
    'qc.cx(data[2], anc[1])',
    'qc.measure(anc[0], syn[0])',
    'qc.measure(anc[1], syn[1])',
    '',
    '# 4. Conditional Recovery R(s1, s2) using classical syndrome feedback',
    'with qc.if_test((syn, 0b01)): qc.x(data[0])  # m1=1, m2=0 -> X1',
    'with qc.if_test((syn, 0b11)): qc.x(data[1])  # m1=1, m2=1 -> X2',
    'with qc.if_test((syn, 0b10)): qc.x(data[2])  # m1=0, m2=1 -> X3',
    'print(qc.draw())',
  ].join('\n');
}

// ─── 3-QUBIT BIT-FLIP THRESHOLD & MONTE CARLO ENGINE ─────────────────

export type QecThresholdNoiseModel = 'code-capacity' | 'phenomenological' | 'circuit-level';

export interface ThresholdCurvePoint {
  p: number;
  unencoded: number;
  idealLogical: number;
  noisyLogical: number;
}

export interface MonteCarloTrialResult {
  p: number;
  trials: number;
  logicalErrors: number;
  unencodedErrors: number;
  empiricalLogicalRate: number;
  empiricalUnencodedRate: number;
  /** Standard error √(p̂(1−p̂)/N) for 1σ/95% error bars. */
  logicalStdErr: number;
  exactLogicalRate: number;
}

/** Exact idealized code-capacity logical error rate of the 3-qubit bit-flip code: P_L(p) = 3p² − 2p³. */
export function repetitionCodeIdealPL(p: number): number {
  const clamped = Math.min(1, Math.max(0, p));
  return 3 * clamped * clamped - 2 * clamped * clamped * clamped;
}

/**
 * Computes the EXACT logical bit-flip error rate P_L of a 1-round 5-qubit syndrome
 * extraction cycle (3 data qubits + 2 ancillas) by propagating the full 32-state binary
 * error probability distribution through:
 *   1. Independent data bit-flip noise with rate `p` on q₁, q₂, q₃
 *   2. 4 sequential CNOTs (q₁→a₁, q₂→a₁, q₂→a₂, q₃→a₂), each followed by 2Q X-fault
 *      {X_c, X_t, X_c X_t} with total rate `pGate` (each branch `pGate / 3`)
 *   3. Ancilla prep/readout bit-flip noise with rate `pMeas` on a₁, a₂
 *   4. Classical lookup recovery R(m₁, m₂) -> {I, X₁, X₂, X₃}
 *   5. Logical failure check: residual data weight ≥ 2 (majority flipped)
 *
 * When pGate = 0 and pMeas = 0, reduces algebraically to P_L(p) = 3p² − 2p³.
 */
export function repetitionCodeExactPL(p: number, pMeas = 0, pGate = 0): number {
  const pData = Math.min(1, Math.max(0, p));
  const pm = Math.min(0.5, Math.max(0, pMeas));
  const pg = Math.min(0.75, Math.max(0, pGate));

  // State index: (e0 << 4) | (e1 << 3) | (e2 << 2) | (a0 << 1) | a1
  let dist = new Float64Array(32);
  dist[0] = 1;

  // 1. Data channel flips on qubits 0, 1, 2
  for (let q = 0; q < 3; q++) {
    const mask = 1 << (4 - q);
    const next = new Float64Array(32);
    for (let s = 0; s < 32; s++) {
      const prob = dist[s];
      if (prob === 0) continue;
      next[s] += prob * (1 - pData);
      next[s ^ mask] += prob * pData;
    }
    dist = next;
  }

  // 2. Four syndrome extraction CNOTs with optional 2Q X-fault channel
  const cnots: Array<[number, number]> = [
    [0, 3],
    [1, 3],
    [1, 4],
    [2, 4],
  ];
  for (const [ctrl, targ] of cnots) {
    const cMask = 1 << (4 - ctrl);
    const tMask = 1 << (4 - targ);
    const afterIdeal = new Float64Array(32);
    for (let s = 0; s < 32; s++) {
      const prob = dist[s];
      if (prob === 0) continue;
      const dst = (s & cMask) !== 0 ? s ^ tMask : s;
      afterIdeal[dst] += prob;
    }
    if (pg > 0) {
      const next = new Float64Array(32);
      const keep = 1 - pg;
      const branch = pg / 3;
      for (let s = 0; s < 32; s++) {
        const prob = afterIdeal[s];
        if (prob === 0) continue;
        next[s] += prob * keep;
        next[s ^ cMask] += prob * branch;
        next[s ^ tMask] += prob * branch;
        next[s ^ cMask ^ tMask] += prob * branch;
      }
      dist = next;
    } else {
      dist = afterIdeal;
    }
  }

  // 3. Ancilla measurement / readout flip noise on a₁ (idx 3) and a₂ (idx 4)
  if (pm > 0) {
    for (const a of [3, 4]) {
      const mask = 1 << (4 - a);
      const next = new Float64Array(32);
      for (let s = 0; s < 32; s++) {
        const prob = dist[s];
        if (prob === 0) continue;
        next[s] += prob * (1 - pm);
        next[s ^ mask] += prob * pm;
      }
      dist = next;
    }
  }

  // 4 & 5. Apply syndrome lookup recovery R(m₁, m₂) and sum logical-error probability (wt(r) >= 2)
  let logicalFail = 0;
  for (let s = 0; s < 32; s++) {
    const prob = dist[s];
    if (prob === 0) continue;
    let e0 = (s >> 4) & 1;
    let e1 = (s >> 3) & 1;
    let e2 = (s >> 2) & 1;
    const m0 = (s >> 1) & 1;
    const m1 = s & 1;
    if (m0 === 1 && m1 === 0) e0 ^= 1;
    else if (m0 === 1 && m1 === 1) e1 ^= 1;
    else if (m0 === 0 && m1 === 1) e2 ^= 1;
    if (e0 + e1 + e2 >= 2) logicalFail += prob;
  }
  return logicalFail;
}

/** Evaluates P_L(p) under one of the three named noise models for ratio γ = p_anc/p. */
export function evaluateRepetitionModelPL(
  p: number,
  model: QecThresholdNoiseModel,
  circuitNoiseRatio = 0.5
): number {
  if (model === 'code-capacity') return repetitionCodeIdealPL(p);
  if (model === 'phenomenological') {
    return repetitionCodeExactPL(p, circuitNoiseRatio * p, 0);
  }
  // circuit-level: both ancilla readout and CNOT 2Q faults scale with γ · p
  return repetitionCodeExactPL(p, circuitNoiseRatio * p, circuitNoiseRatio * p);
}

/**
 * Finds the exact break-even threshold p_th ∈ (0, 0.5] where P_L(p) first crosses
 * above the unencoded error rate p (returns 0 if P_L(p) >= p for all small p > 0).
 */
export function findRepetitionBreakEvenThreshold(
  model: QecThresholdNoiseModel,
  circuitNoiseRatio = 0.5
): number {
  if (model === 'code-capacity' || circuitNoiseRatio <= 0) return 0.5;
  const f = (x: number) => evaluateRepetitionModelPL(x, model, circuitNoiseRatio) - x;
  if (f(1e-4) >= 0) return 0;

  // Bracket the first interior sign change on (0, 0.5) since f(0.5) = 0 identically
  const steps = 500;
  let lo = 1e-4;
  let hi = 0.5;
  let foundBracket = false;
  for (let i = 1; i < steps; i++) {
    const x = (0.5 * i) / steps;
    if (f(x) >= 0) {
      hi = x;
      foundBracket = true;
      break;
    }
    lo = x;
  }
  if (!foundBracket) return 0.5;

  for (let iter = 0; iter < 52; iter++) {
    const mid = 0.5 * (lo + hi);
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

/** Runs `trials` independent Monte Carlo shots of the 5-qubit bit-flip QEC circuit at physical rate `p`. */
export function runRepetitionMonteCarlo(
  p: number,
  trials: number,
  model: QecThresholdNoiseModel,
  circuitNoiseRatio = 0.5,
  rng: () => number = Math.random
): MonteCarloTrialResult {
  const pData = Math.min(1, Math.max(0, p));
  const pm = model === 'code-capacity' ? 0 : Math.min(0.5, Math.max(0, circuitNoiseRatio * pData));
  const pg = model === 'circuit-level' ? Math.min(0.75, Math.max(0, circuitNoiseRatio * pData)) : 0;

  let logicalErrors = 0;
  let unencodedErrors = 0;

  for (let t = 0; t < trials; t++) {
    // Independent unencoded physical qubit reference trial
    if (rng() < pData) unencodedErrors++;

    // 1. Data bit-flip noise on q₁, q₂, q₃
    let e0 = rng() < pData ? 1 : 0;
    let e1 = rng() < pData ? 1 : 0;
    let e2 = rng() < pData ? 1 : 0;
    let a0 = 0;
    let a1 = 0;

    // 2. Four syndrome CNOTs with optional 2Q X-faults
    // CNOT q₁ -> a₁
    a0 ^= e0;
    if (pg > 0) {
      const r = rng();
      if (r < pg / 3) e0 ^= 1;
      else if (r < (2 * pg) / 3) a0 ^= 1;
      else if (r < pg) { e0 ^= 1; a0 ^= 1; }
    }
    // CNOT q₂ -> a₁
    a0 ^= e1;
    if (pg > 0) {
      const r = rng();
      if (r < pg / 3) e1 ^= 1;
      else if (r < (2 * pg) / 3) a0 ^= 1;
      else if (r < pg) { e1 ^= 1; a0 ^= 1; }
    }
    // CNOT q₂ -> a₂
    a1 ^= e1;
    if (pg > 0) {
      const r = rng();
      if (r < pg / 3) e1 ^= 1;
      else if (r < (2 * pg) / 3) a1 ^= 1;
      else if (r < pg) { e1 ^= 1; a1 ^= 1; }
    }
    // CNOT q₃ -> a₂
    a1 ^= e2;
    if (pg > 0) {
      const r = rng();
      if (r < pg / 3) e2 ^= 1;
      else if (r < (2 * pg) / 3) a1 ^= 1;
      else if (r < pg) { e2 ^= 1; a1 ^= 1; }
    }

    // 3. Ancilla measurement readout errors
    if (pm > 0) {
      if (rng() < pm) a0 ^= 1;
      if (rng() < pm) a1 ^= 1;
    }

    // 4. Conditional recovery
    if (a0 === 1 && a1 === 0) e0 ^= 1;
    else if (a0 === 1 && a1 === 1) e1 ^= 1;
    else if (a0 === 0 && a1 === 1) e2 ^= 1;

    // 5. Logical failure check
    if (e0 + e1 + e2 >= 2) logicalErrors++;
  }

  const empiricalLogicalRate = trials > 0 ? logicalErrors / trials : 0;
  const empiricalUnencodedRate = trials > 0 ? unencodedErrors / trials : 0;
  const logicalStdErr =
    trials > 0 ? Math.sqrt((empiricalLogicalRate * (1 - empiricalLogicalRate)) / trials) : 0;

  return {
    p: pData,
    trials,
    logicalErrors,
    unencodedErrors,
    empiricalLogicalRate,
    empiricalUnencodedRate,
    logicalStdErr,
    exactLogicalRate: evaluateRepetitionModelPL(pData, model, circuitNoiseRatio),
  };
}

export * from './surfaceCode.ts';
