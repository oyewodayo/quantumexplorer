// Interactive Quantum Algorithm Engines:
// 1. Quantum Fourier Transform (QFT / QFT†) & Quantum Phase Estimation (QPE)
//    Exact statevector simulation of H^{⊗n} -> Controlled-U^{2^k} phase kickback -> QFT† readout.
// 2. 2-Qubit Variational Quantum Eigensolver (VQE) for H₂ (STO-3G, Bravyi–Kitaev, R = 0.75 Å)
//    Published Hamiltonian from O'Malley et al., Phys. Rev. X 6, 031007 (2016),
//    exact 4×4 diagonalization benchmark, exact parameter-shift gradients, and noise-induced plateau scaling.

import { C, type Complex } from './complex.ts';

// ─── 1. QFT & QUANTUM PHASE ESTIMATION (QPE) ENGINE ──────────────────

export interface QpeStepSnapshot {
  step: number;
  label: string;
  title: string;
  explanation: string;
  /** Exact 2^n complex amplitudes of the n-qubit counting register. */
  amps: Complex[];
  /** Born-rule measurement probabilities |amps[k]|^2. */
  probs: number[];
  /** Phase angles arg(amps[k]) in [0, 2π) for phase-clock visualization. */
  phases: number[];
}

export interface QpeSimulationResult {
  numCountingQubits: 3 | 4;
  truePhase: number;
  steps: QpeStepSnapshot[];
  /** Most probable measured integer y* ∈ [0, 2^n - 1]. */
  mostProbableIndex: number;
  /** Estimated phase φ̂ = y* / 2^n. */
  estimatedPhase: number;
  /** Peak probability P(y*). */
  peakProbability: number;
  /** Exact phase error |φ̂ - φ| wrapped on the circle [0, 1). */
  phaseError: number;
}

/** Applies exact forward QFT (inverse = false) or inverse QFT† (inverse = true) to a length-2^n statevector. */
export function applyQftStatevector(amps: readonly Complex[], inverse = false): Complex[] {
  const N = amps.length;
  const invSqrtN = 1 / Math.sqrt(N);
  const sign = inverse ? -1 : 1;
  const out: Complex[] = new Array(N);

  for (let y = 0; y < N; y++) {
    let sum: Complex = { r: 0, i: 0 };
    for (let x = 0; x < N; x++) {
      const angle = (sign * 2 * Math.PI * x * y) / N;
      sum = C.add(sum, C.mul(amps[x], C.polar(1, angle)));
    }
    out[y] = { r: sum.r * invSqrtN, i: sum.i * invSqrtN };
  }
  return out;
}

function normalizePhase(rad: number): number {
  const m = rad % (2 * Math.PI);
  return m < 0 ? m + 2 * Math.PI : m;
}

function makeQpeSnapshot(
  step: number,
  label: string,
  title: string,
  explanation: string,
  amps: Complex[]
): QpeStepSnapshot {
  const probs = amps.map((a) => C.mag(a) ** 2);
  const phases = amps.map((a) => (C.mag(a) > 1e-6 ? normalizePhase(C.arg(a)) : 0));
  return { step, label, title, explanation, amps, probs, phases };
}

/**
 * Simulates Quantum Phase Estimation (QPE) step by step on `numCountingQubits` ∈ {3, 4}:
 *   Step 0:       Initial state |0...0⟩ ⊗ |u⟩
 *   Step 1:       H^{⊗n} creates uniform superposition over 2^n counting states
 *   Steps 2..n+1: Controlled-U^{2^k} applies phase kickback exp(2πi φ · 2^k) to bit k
 *   Step n+2:     Inverse QFT† interferes the phases to peak at y ≈ 2^n φ
 */
export function simulateQpe(numCountingQubits: 3 | 4, truePhase: number): QpeSimulationResult {
  const n = numCountingQubits;
  const N = 1 << n;
  const phi = ((truePhase % 1) + 1) % 1;
  const steps: QpeStepSnapshot[] = [];

  // Step 0: |0...0>
  let cur: Complex[] = Array.from({ length: N }, (_, i) => ({ r: i === 0 ? 1 : 0, i: 0 }));
  steps.push(
    makeQpeSnapshot(
      0,
      'Init |0…0⟩',
      'Step 0 · Initialize Counting Register & Eigenstate |u⟩',
      `All ${n} counting qubits start in |0⟩ while the target register holds eigenstate |u⟩ satisfying U|u⟩ = e^(2πi·${phi.toFixed(4)})|u⟩.`,
      cur
    )
  );

  // Step 1: H^{⊗n}
  const invSqrtN = 1 / Math.sqrt(N);
  cur = Array.from({ length: N }, () => ({ r: invSqrtN, i: 0 }));
  steps.push(
    makeQpeSnapshot(
      1,
      `H⊗${n}`,
      `Step 1 · Uniform Superposition via H⊗${n}`,
      `Hadamard gates place the ${n}-qubit counting register into an equal superposition of all ${N} basis states |0⟩…|${N - 1}⟩, each with probability ${(100 / N).toFixed(1)}% and phase 0°.`,
      cur
    )
  );

  // Steps 2..n+1: Controlled-U^{2^k} for k = 0, 1, ..., n-1 (bit k corresponds to value 2^k in x)
  for (let k = 0; k < n; k++) {
    const power = 1 << k;
    const bitMask = power;
    const kickAngle = 2 * Math.PI * phi * power;
    const kickFactor = C.polar(1, kickAngle);
    cur = cur.map((amp, x) => ((x & bitMask) !== 0 ? C.mul(amp, kickFactor) : { ...amp }));

    steps.push(
      makeQpeSnapshot(
        2 + k,
        `C-U^${power}`,
        `Step ${2 + k} · Controlled-U^${power} Phase Kickback`,
        `Controlled-U^${power} kicks phase e^(2πi · ${power}φ) = e^(i·${((normalizePhase(kickAngle) * 180) / Math.PI).toFixed(1)}°) onto every counting basis state whose 2^${k} bit is 1 — encoding bit ${k} of φ without changing any measurement probabilities yet!`,
        cur
      )
    );
  }

  // Final step: Inverse QFT†
  cur = applyQftStatevector(cur, true);
  let bestIdx = 0;
  let bestProb = -1;
  for (let y = 0; y < N; y++) {
    const p = C.mag(cur[y]) ** 2;
    if (p > bestProb) {
      bestProb = p;
      bestIdx = y;
    }
  }
  const estimatedPhase = bestIdx / N;
  const rawErr = Math.abs(estimatedPhase - phi);
  const phaseError = Math.min(rawErr, 1 - rawErr);

  steps.push(
    makeQpeSnapshot(
      2 + n,
      'QFT† Readout',
      `Step ${2 + n} · Inverse Quantum Fourier Transform (QFT†) Readout`,
      `QFT† interferes the phase spiral ∑ e^(2πiφx)|x⟩ constructively at |${bestIdx.toString(2).padStart(n, '0')}⟩ (y = ${bestIdx}), estimating φ̂ = ${bestIdx}/${N} = ${estimatedPhase.toFixed(4)} with peak probability ${(bestProb * 100).toFixed(1)}% (true φ = ${phi.toFixed(4)}).`,
      cur
    )
  );

  return {
    numCountingQubits: n,
    truePhase: phi,
    steps,
    mostProbableIndex: bestIdx,
    estimatedPhase,
    peakProbability: bestProb,
    phaseError,
  };
}

// ─── 2. 2-QUBIT VQE ENGINE FOR H₂ (O'MALLEY ET AL., PRX 6, 031007, 2016) ───

/**
 * Exact 2-qubit Bravyi–Kitaev STO-3G H₂ Hamiltonian at equilibrium bond length R = 0.75 Å
 * (O'Malley et al., Phys. Rev. X 6, 031007, 2016, Table I):
 *   H = g0_tot I + g1 Z0 + g2 Z1 + g3 Z0 Z1 + g4 Y0 Y1 + g5 X0 X1
 * where g0_tot = g0_elec (-0.4804 Ha) + E_nuc (+0.7056 Ha) = +0.2252 Ha.
 * Exact eigenvalues in Hartree (Ha):
 *   E_FCI (ground)  = -1.1456 Ha  (exact Hartree–Fock |10⟩ = -1.1246 Ha)
 *   Chemical accuracy threshold = 0.0016 Ha (1.6 mHa).
 */
export const H2_HAMILTONIAN_R075 = {
  bondLengthAngstrom: 0.75,
  g0Elec: -0.4804,
  eNuclear: 0.7056,
  g0: 0.2252, // -0.4804 + 0.7056
  g1: 0.3435,
  g2: -0.4347,
  g3: 0.5716,
  g4: 0.091,
  g5: 0.091,
  chemicalAccuracyHa: 0.0016,
} as const;

/** Exact eigenvalues of the 2-qubit H₂ Hamiltonian via analytical block diagonalization. */
export function exactH2Spectrum(): {
  groundEnergyHa: number;
  hartreeFockEnergyHa: number;
  excitedEnergiesHa: number[];
  optimalTheta1Rad: number;
} {
  const { g0, g1, g2, g3, g4, g5 } = H2_HAMILTONIAN_R075;
  const e00 = g0 + g1 + g2 + g3;
  const e01 = g0 + g1 - g2 - g3;
  const e10 = g0 - g1 + g2 - g3;
  const e11 = g0 - g1 - g2 + g3;

  // Off-diagonal coupling in {|01>, |10>} is g4 + g5; in {|00>, |11>} is g5 - g4 (= 0 here)
  const v01_10 = g4 + g5;
  const v00_11 = g5 - g4;

  const midA = 0.5 * (e01 + e10);
  const radA = Math.hypot(0.5 * (e01 - e10), v01_10);
  const lamLowA = midA - radA;
  const lamHighA = midA + radA;

  const midB = 0.5 * (e00 + e11);
  const radB = Math.hypot(0.5 * (e00 - e11), v00_11);
  const lamLowB = midB - radB;
  const lamHighB = midB + radB;

  const sorted = [lamLowA, lamHighA, lamLowB, lamHighB].sort((a, b) => a - b);

  // For ansatz (X0 ⊗ I) CNOT(0->1) (Ry(θ1) ⊗ I)|00> = cos(θ1/2)|10> + sin(θ1/2)|01>:
  // Energy = midA - halfDiff * cos(θ1) + v * sin(θ1) where halfDiff = (e01 - e10)/2 > 0
  // Minimized when tan(θ1) = -v / halfDiff
  const optimalTheta1Rad = Math.atan2(-v01_10, 0.5 * (e01 - e10));

  return {
    groundEnergyHa: sorted[0],
    hartreeFockEnergyHa: e10,
    excitedEnergiesHa: sorted.slice(1),
    optimalTheta1Rad,
  };
}

/**
 * Evaluates the 2-qubit hardware-efficient ansatz state:
 *   |ψ(θ₁, θ₂)⟩ = (X₀ ⊗ I) · CNOT(0→1) · (R_y(θ₁) ⊗ R_y(θ₂)) |00⟩
 * At θ₂ = 0, spans cos(θ₁/2)|10⟩ + sin(θ₁/2)|01⟩, hitting both exact Hartree–Fock (θ₁ = 0)
 * and the exact FCI ground state (θ₁ ≈ -0.2297 rad).
 */
export function vqeAnsatzState(theta1: number, theta2: number): [number, number, number, number] {
  const c1 = Math.cos(theta1 / 2);
  const s1 = Math.sin(theta1 / 2);
  const c2 = Math.cos(theta2 / 2);
  const s2 = Math.sin(theta2 / 2);

  // Before CNOT: [c1*c2, c1*s2, s1*c2, s1*s2] for [|00>, |01>, |10>, |11>]
  // After CNOT(0->1): [c1*c2, c1*s2, s1*s2, s1*c2]
  // After X0 ⊗ I (swaps 00<->10 and 01<->11):
  const a00 = s1 * s2;
  const a01 = s1 * c2;
  const a10 = c1 * c2;
  const a11 = c1 * s2;
  return [a00, a01, a10, a11];
}

export interface VqeEvaluation {
  theta1: number;
  theta2: number;
  /** Exact noiseless energy ⟨ψ|H|ψ⟩ (Ha). */
  idealEnergyHa: number;
  /** Depolarizing-noise energy (1 − λ)⟨ψ|H|ψ⟩ + λ Tr(H)/4 (Ha), modeling noise-induced plateaus. */
  noisyEnergyHa: number;
  /** Exact parameter-shift gradient [∂E/∂θ₁, ∂E/∂θ₂] under the active noise level. */
  gradient: [number, number];
  /** Gradient L2 norm ‖∇E‖ (shrinks toward 0 on barren/noisy plateaus). */
  gradNorm: number;
  /** Computational basis probabilities [P(00), P(01), P(10), P(11)]. */
  probs: [number, number, number, number];
}

/** Evaluates exact expectation ⟨ψ(θ₁, θ₂)|H_H2|ψ(θ₁, θ₂)⟩ (ideal and depolarized noisy). */
export function evaluateH2VqeEnergy(theta1: number, theta2: number, depolarizingNoise = 0): number {
  const [a00, a01, a10, a11] = vqeAnsatzState(theta1, theta2);
  const { g0, g1, g2, g3, g4, g5 } = H2_HAMILTONIAN_R075;

  const p00 = a00 * a00;
  const p01 = a01 * a01;
  const p10 = a10 * a10;
  const p11 = a11 * a11;

  const expZ0 = p00 + p01 - p10 - p11;
  const expZ1 = p00 - p01 + p10 - p11;
  const expZ0Z1 = p00 - p01 - p10 + p11;
  // For real amplitudes: <X0 X1> = 2(a00*a11 + a01*a10), <Y0 Y1> = 2(-a00*a11 + a01*a10)
  const expX0X1 = 2 * (a00 * a11 + a01 * a10);
  const expY0Y1 = 2 * (-a00 * a11 + a01 * a10);

  const idealE = g0 + g1 * expZ0 + g2 * expZ1 + g3 * expZ0Z1 + g4 * expY0Y1 + g5 * expX0X1;
  const lam = Math.min(0.98, Math.max(0, depolarizingNoise));
  // Under global depolarizing channel ρ -> (1-λ)|ψ⟩⟨ψ| + λ I/4, Tr(H · I/4) = g0
  return (1 - lam) * idealE + lam * g0;
}

/** Evaluates energy, probabilities, and exact parameter-shift gradient at (θ₁, θ₂). */
export function evaluateH2VqePoint(theta1: number, theta2: number, depolarizingNoise = 0): VqeEvaluation {
  const idealEnergyHa = evaluateH2VqeEnergy(theta1, theta2, 0);
  const noisyEnergyHa = evaluateH2VqeEnergy(theta1, theta2, depolarizingNoise);

  // Exact parameter-shift rule for Ry(θ) gates: ∂E/∂θ = ½ [E(θ + π/2) - E(θ - π/2)]
  const d1 = 0.5 * (
    evaluateH2VqeEnergy(theta1 + Math.PI / 2, theta2, depolarizingNoise) -
    evaluateH2VqeEnergy(theta1 - Math.PI / 2, theta2, depolarizingNoise)
  );
  const d2 = 0.5 * (
    evaluateH2VqeEnergy(theta1, theta2 + Math.PI / 2, depolarizingNoise) -
    evaluateH2VqeEnergy(theta1, theta2 - Math.PI / 2, depolarizingNoise)
  );

  const amps = vqeAnsatzState(theta1, theta2);
  const probs: [number, number, number, number] = [
    amps[0] * amps[0],
    amps[1] * amps[1],
    amps[2] * amps[2],
    amps[3] * amps[3],
  ];

  return {
    theta1,
    theta2,
    idealEnergyHa,
    noisyEnergyHa,
    gradient: [d1, d2],
    gradNorm: Math.hypot(d1, d2),
    probs,
  };
}

export interface VqeTrajectoryPoint {
  iter: number;
  theta1: number;
  theta2: number;
  energyHa: number;
  gradNorm: number;
}

/** Runs deterministic gradient descent using exact parameter-shift gradients from (startTheta1, startTheta2). */
export function runVqeGradientDescent(
  startTheta1: number,
  startTheta2: number,
  steps = 30,
  learningRate = 0.45,
  depolarizingNoise = 0
): VqeTrajectoryPoint[] {
  const wrapPi = (a: number) => {
    let x = ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    if (x < -Math.PI) x += 2 * Math.PI;
    return x;
  };

  let t1 = wrapPi(startTheta1);
  let t2 = wrapPi(startTheta2);
  const traj: VqeTrajectoryPoint[] = [];

  for (let iter = 0; iter <= steps; iter++) {
    const ev = evaluateH2VqePoint(t1, t2, depolarizingNoise);
    traj.push({
      iter,
      theta1: t1,
      theta2: t2,
      energyHa: ev.noisyEnergyHa,
      gradNorm: ev.gradNorm,
    });
    t1 = wrapPi(t1 - learningRate * ev.gradient[0]);
    t2 = wrapPi(t2 - learningRate * ev.gradient[1]);
  }
  return traj;
}
