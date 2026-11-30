// 3-Qubit Bit-Flip Quantum Error Correction (QEC) code engine.
// Encodes |ψ⟩ = α|0⟩ + β|1⟩ -> α|000⟩ + β|111⟩, detects single-qubit X flips
// via Z₀Z₁ and Z₁Z₂ parity syndromes without collapsing α or β, and recovers |ψ⟩.
import { C } from './complex.ts';
import { GATES } from './gates.ts';
import { Qubit } from './qubit.ts';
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
