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
