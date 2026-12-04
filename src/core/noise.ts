// Open-system single-qubit decoherence & noise channels:
// 1. Energy relaxation (Amplitude damping, T1): |1> -> |0>
// 2. Thermal excitation (p_th): finite-temperature bath |0> -> |1>
// 3. Pure dephasing (T_phi, T2): phase randomization with 1/T2 = 1/(2*T1) + 1/T_phi
// 4. Inhomogeneous dephasing (T2*) + Hahn spin echo refocusing (pi-pulse at tau)
// 5. Subspace leakage (p_leak): population escaping {|0>, |1>} into |2>

import { C, type Complex } from './complex.ts';
import { GATES } from './gates.ts';
import type { BlochVec } from './qubit.ts';
import type { ExportableGate } from './circuitExport.ts';

export interface NoiseParams {
  x0: number;
  y0: number;
  z0: number;
  t1: number;
  t2: number;
}

export const noiseT2Eff = (t1: number, t2: number): number => Math.min(t2, 2 * t1);

/** Legacy phenomenological T1/T2 Bloch vector at time t (same unit as t1, t2). */
export function noiseCompute(t: number, { x0, y0, z0, t1, t2 }: NoiseParams): BlochVec {
  const decayXY = Math.exp(-t / noiseT2Eff(t1, t2));
  const decayZ = Math.exp(-t / t1);
  return { x: x0 * decayXY, y: y0 * decayXY, z: 1 + (z0 - 1) * decayZ };
}

export type NoiseMechanismId =
  | 'combined'
  | 't1'
  | 'thermal'
  | 'dephasing'
  | 'inhomogeneous'
  | 'leakage';

export interface OpenQubitParams {
  x0: number;
  y0: number;
  z0: number;
  /** Energy relaxation time T1 (us); Infinity disables T1 relaxation. */
  t1: number;
  /** Equilibrium excited-state thermal population p_th in [0, 0.5]. */
  pThermal: number;
  /** Pure dephasing time T_phi (us); Infinity disables pure dephasing. */
  tPhi: number;
  /** Inhomogeneous dephasing time T2* (us); Infinity disables quasi-static Gaussian drift. */
  t2Star: number;
  /** Optional Hahn spin-echo pi-pulse time tau (us); null disables echo. */
  echoTau: number | null;
  /** Asymptotic leakage probability into |2> in [0, 0.6]. */
  pLeakMax: number;
  /** Characteristic leakage timescale T_leak (us). */
  tLeak: number;
  /** Rotating-frame Larmor precession angular frequency (rad/us). */
  omega: number;
}

export interface OpenQubitState {
  /** Ideal closed-system Bloch vector at time t (|r| = 1). */
  ideal: BlochVec;
  /** Open-system Bloch vector inside the computational subspace (|r| <= 1). */
  bloch: BlochVec;
  /** Bloch vector length |r| (within computational subspace). */
  r: number;
  /** Density matrix diagonal population in |0>. */
  rho00: number;
  /** Density matrix diagonal population in |1>. */
  rho11: number;
  /** Real part of off-diagonal coherence rho_01. */
  rho01Re: number;
  /** Imaginary part of off-diagonal coherence rho_01. */
  rho01Im: number;
  /** Magnitude |rho_01| of off-diagonal coherence. */
  coherence: number;
  /** Leaked population in non-computational state |2> (rho_22). */
  pLeak: number;
  /** Remaining probability inside computational subspace {|0>, |1>}. */
  subspaceNorm: number;
  /** State purity Tr(rho^2) including leaked population rho_22^2. */
  purity: number;
  /** Effective Markovian T2 = 1 / (1/(2*T1) + 1/T_phi). */
  t2Markov: number;
}

export function computeMarkovT2(t1: number, tPhi: number): number {
  const rateT1 = Number.isFinite(t1) && t1 > 0 ? 1 / (2 * t1) : 0;
  const ratePhi = Number.isFinite(tPhi) && tPhi > 0 ? 1 / tPhi : 0;
  const totalRate = rateT1 + ratePhi;
  return totalRate > 0 ? 1 / totalRate : Infinity;
}

/**
 * Evaluates the open-system single-qubit state at time t (in us) under all five
 * single-qubit noise mechanisms simultaneously (or individually when unused channels
 * are set to Infinity / 0).
 */
export function openQubitCompute(t: number, params: OpenQubitParams): OpenQubitState {
  const {
    x0,
    y0,
    z0,
    t1,
    pThermal,
    tPhi,
    t2Star,
    echoTau,
    pLeakMax,
    tLeak,
    omega,
  } = params;

  const clampedT = Math.max(0, t);
  const pTh = Math.max(0, Math.min(0.5, pThermal));

  // Ideal closed-system unitary precession around Z
  const phiIdeal = omega * clampedT;
  const cosI = Math.cos(phiIdeal);
  const sinI = Math.sin(phiIdeal);
  const ideal: BlochVec = {
    x: x0 * cosI - y0 * sinI,
    y: x0 * sinI + y0 * cosI,
    z: z0,
  };

  // Longitudinal evolution: T1 relaxation toward thermal equilibrium z_eq = 1 - 2*p_th
  const zEq = 1 - 2 * pTh;
  const decayZ = Number.isFinite(t1) && t1 > 0 ? Math.exp(-clampedT / t1) : 1;
  const zSub = zEq + (z0 - zEq) * decayZ;

  // Markovian transverse coherence decay: exp(-t/T2) with 1/T2 = 1/(2*T1) + 1/T_phi
  const t2Markov = computeMarkovT2(t1, tPhi);
  const decayMarkov = Number.isFinite(t2Markov) && t2Markov > 0 ? Math.exp(-clampedT / t2Markov) : 1;

  // Inhomogeneous dephasing (T2*): Gaussian decay from slow shot-to-shot detuning
  // If Hahn spin echo pi-pulse occurs at tau, effective accumulated quasi-static time is |t - 2*tau| for t >= tau
  let decayInhom = 1;
  if (Number.isFinite(t2Star) && t2Star > 0) {
    const effTime = echoTau !== null && clampedT >= echoTau ? Math.abs(clampedT - 2 * echoTau) : clampedT;
    decayInhom = Math.exp(-Math.pow(effTime / t2Star, 2));
  }

  // Subspace leakage into |2>: probability drains out of {|0>, |1>}
  const maxLeak = Math.max(0, Math.min(0.65, pLeakMax));
  const pLeak =
    maxLeak > 0 && Number.isFinite(tLeak) && tLeak > 0
      ? maxLeak * (1 - Math.exp(-clampedT / tLeak))
      : 0;
  const subspaceNorm = Math.max(0, 1 - pLeak);

  // Transverse Bloch components (including precession; echo pi_x pulse inverts phase after tau)
  const phaseAngle =
    echoTau !== null && clampedT >= echoTau
      ? omega * (2 * echoTau - clampedT)
      : omega * clampedT;
  const cosP = Math.cos(phaseAngle);
  const sinP = Math.sin(phaseAngle);

  const xyScale = decayMarkov * decayInhom * subspaceNorm;
  const bx = (x0 * cosP - y0 * sinP) * xyScale;
  const by = (x0 * sinP + y0 * cosP) * xyScale;
  const bz = zSub * subspaceNorm;

  // 2x2 computational block + rho_22 = pLeak
  const rho00 = (subspaceNorm + bz) / 2;
  const rho11 = (subspaceNorm - bz) / 2;
  const rho01Re = bx / 2;
  const rho01Im = -by / 2;
  const coherence = Math.hypot(rho01Re, rho01Im);

  const bloch: BlochVec = { x: bx, y: by, z: bz };
  const r = Math.hypot(bx, by, bz);

  // Full 3-level purity Tr(rho^2) = rho00^2 + rho11^2 + 2|rho01|^2 + rho22^2
  const purity = rho00 * rho00 + rho11 * rho11 + 2 * coherence * coherence + pLeak * pLeak;

  return {
    ideal,
    bloch,
    r,
    rho00,
    rho11,
    rho01Re,
    rho01Im,
    coherence,
    pLeak,
    subspaceNorm,
    purity,
    t2Markov,
  };
}

/** Samples trajectory points from t = 0 to tEnd for smooth 3D Bloch path visualization. */
export function sampleOpenQubitTrajectory(
  tEnd: number,
  params: OpenQubitParams,
  steps = 120
): { idealPath: BlochVec[]; noisyPath: BlochVec[] } {
  const idealPath: BlochVec[] = [];
  const noisyPath: BlochVec[] = [];
  if (tEnd <= 0) {
    const s = openQubitCompute(0, params);
    return { idealPath: [s.ideal], noisyPath: [s.bloch] };
  }
  const n = Math.max(2, steps);
  for (let i = 0; i <= n; i++) {
    const ti = (i / n) * tEnd;
    const s = openQubitCompute(ti, params);
    idealPath.push(s.ideal);
    noisyPath.push(s.bloch);
  }
  return { idealPath, noisyPath };
}

// ─── EXACT DENSITY-MATRIX NOISY CIRCUIT ENGINE (1 TO 6 QUBITS) ───

export const MAX_NOISY_QUBITS = 6;

export interface CircuitNoiseConfig {
  /** Energy relaxation time T₁ (µs); Infinity disables T₁ decay. */
  t1Us: number;
  /** Coherence time T₂ (µs); automatically capped at 2·T₁. */
  t2Us: number;
  /** Two-qubit depolarizing error probability per entangling gate (e.g. 0.01 = 1%). */
  depol2q: number;
  /** Optional single-qubit depolarizing error probability (defaults to depol2q / 10). */
  depol1q?: number;
  /** Single-qubit gate duration (µs, default 0.05 µs = 50 ns). */
  gate1qUs?: number;
  /** Two-qubit gate duration (µs, default 0.30 µs = 300 ns). */
  gate2qUs?: number;
}

export interface NoisyCircuitResult {
  numQubits: number;
  idealProbs: number[];
  noisyProbs: number[];
  /** Exact state fidelity F = ⟨ψ_ideal|ρ_noisy|ψ_ideal⟩ ∈ [0, 1]. */
  fidelity: number;
  /** State purity Tr(ρ_noisy²) ∈ [1/2^n, 1]. */
  purity: number;
  /** Total variation distance ½ Σ |P_ideal(k) − P_noisy(k)| ∈ [0, 1]. */
  tvd: number;
  /** Effective circuit execution time (µs). */
  totalDurationUs: number;
  /** Reduced single-qubit Bloch vectors of the noisy final density matrix. */
  noisyBloch: BlochVec[];
  /** Reduced single-qubit Bloch vectors of the ideal pure state. */
  idealBloch: BlochVec[];
}

type CMat = Complex[][];

function makeZeroMat(d: number): CMat {
  return Array.from({ length: d }, () => Array.from({ length: d }, () => ({ r: 0, i: 0 })));
}

/** Exact O(D²) unitary conjugation P ρ P† for a computational-basis permutation P|i⟩ = |perm(i)⟩. */
function permuteRho(rho: CMat, perm: (idx: number) => number): CMat {
  const d = rho.length;
  const map = new Int32Array(d);
  for (let i = 0; i < d; i++) map[i] = perm(i);
  const out = makeZeroMat(d);
  for (let i = 0; i < d; i++) {
    const pi = map[i];
    const srcRow = rho[i];
    const dstRow = out[pi];
    for (let j = 0; j < d; j++) {
      dstRow[map[j]] = srcRow[j];
    }
  }
  return out;
}

/** Applies a 2×2 operator K on qubit `q` (MSB = qubit 0) of an n-qubit density matrix ρ -> K ρ K†. */
function conjugateSingleQubitOp(rho: CMat, numQubits: number, q: number, K: [[Complex, Complex], [Complex, Complex]]): CMat {
  const d = 1 << numQubits;
  const bit = 1 << (numQubits - 1 - q);

  // Left multiply: tmp = K_q · rho
  const tmp = makeZeroMat(d);
  for (let row = 0; row < d; row++) {
    if ((row & bit) !== 0) continue;
    const r0 = row;
    const r1 = row | bit;
    for (let col = 0; col < d; col++) {
      tmp[r0][col] = C.add(C.mul(K[0][0], rho[r0][col]), C.mul(K[0][1], rho[r1][col]));
      tmp[r1][col] = C.add(C.mul(K[1][0], rho[r0][col]), C.mul(K[1][1], rho[r1][col]));
    }
  }

  // Right multiply: out = tmp · K_q†
  const out = makeZeroMat(d);
  const kd00 = C.conj(K[0][0]);
  const kd01 = C.conj(K[1][0]);
  const kd10 = C.conj(K[0][1]);
  const kd11 = C.conj(K[1][1]);
  for (let row = 0; row < d; row++) {
    for (let col = 0; col < d; col++) {
      if ((col & bit) !== 0) continue;
      const c0 = col;
      const c1 = col | bit;
      out[row][c0] = C.add(C.mul(tmp[row][c0], kd00), C.mul(tmp[row][c1], kd10));
      out[row][c1] = C.add(C.mul(tmp[row][c0], kd01), C.mul(tmp[row][c1], kd11));
    }
  }
  return out;
}

function addScaledMat(acc: CMat, term: CMat, weight: number): void {
  const d = acc.length;
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      acc[i][j].r += term[i][j].r * weight;
      acc[i][j].i += term[i][j].i * weight;
    }
  }
}

const PAULI_2X2: readonly [[Complex, Complex], [Complex, Complex]][] = [
  [
    [{ r: 1, i: 0 }, { r: 0, i: 0 }],
    [{ r: 0, i: 0 }, { r: 1, i: 0 }],
  ], // I
  GATES.X.matrix,
  GATES.Y.matrix,
  GATES.Z.matrix,
];

/** Applies exact amplitude damping (T₁) + pure dephasing (T_φ from T₂ ≤ 2T₁) for duration dtUs on qubit q. */
function applyThermalRelaxation1Q(rho: CMat, numQubits: number, q: number, dtUs: number, t1Us: number, t2Us: number): CMat {
  if (dtUs <= 0) return rho;
  let cur = rho;

  // 1. Amplitude damping (T₁): K₀ = diag(1, √(1-γ₁)), K₁ = [[0, √γ₁], [0, 0]]
  if (Number.isFinite(t1Us) && t1Us > 0) {
    const gamma1 = 1 - Math.exp(-dtUs / t1Us);
    if (gamma1 > 1e-15) {
      const s1m = Math.sqrt(1 - gamma1);
      const s1 = Math.sqrt(gamma1);
      const K0: [[Complex, Complex], [Complex, Complex]] = [
        [{ r: 1, i: 0 }, { r: 0, i: 0 }],
        [{ r: 0, i: 0 }, { r: s1m, i: 0 }],
      ];
      const K1: [[Complex, Complex], [Complex, Complex]] = [
        [{ r: 0, i: 0 }, { r: s1, i: 0 }],
        [{ r: 0, i: 0 }, { r: 0, i: 0 }],
      ];
      const next = makeZeroMat(cur.length);
      addScaledMat(next, conjugateSingleQubitOp(cur, numQubits, q, K0), 1);
      addScaledMat(next, conjugateSingleQubitOp(cur, numQubits, q, K1), 1);
      cur = next;
    }
  }

  // 2. Pure dephasing (1/T_φ = 1/T₂_eff - 1/(2T₁)) via phase-flip channel: (1-p_Z)ρ + p_Z ZρZ
  const t2Eff = Number.isFinite(t1Us) && t1Us > 0 ? noiseT2Eff(t1Us, t2Us) : t2Us;
  if (Number.isFinite(t2Eff) && t2Eff > 0) {
    const rateT1Half = Number.isFinite(t1Us) && t1Us > 0 ? 1 / (2 * t1Us) : 0;
    const ratePhi = Math.max(0, 1 / t2Eff - rateT1Half);
    if (ratePhi > 1e-15) {
      const pZ = 0.5 * (1 - Math.exp(-dtUs * ratePhi));
      const next = makeZeroMat(cur.length);
      addScaledMat(next, cur, 1 - pZ);
      addScaledMat(next, conjugateSingleQubitOp(cur, numQubits, q, GATES.Z.matrix), pZ);
      cur = next;
    }
  }

  return cur;
}

/** Applies exact 1-qubit depolarizing channel with total Pauli error probability p1 ∈ [0, 0.75]. */
function applyDepolarizing1Q(rho: CMat, numQubits: number, q: number, p1: number): CMat {
  const p = Math.min(0.75, Math.max(0, p1));
  if (p <= 1e-15) return rho;
  const next = makeZeroMat(rho.length);
  addScaledMat(next, rho, 1 - p);
  for (let k = 1; k <= 3; k++) {
    addScaledMat(next, conjugateSingleQubitOp(rho, numQubits, q, PAULI_2X2[k]), p / 3);
  }
  return next;
}

/** Applies exact 2-qubit depolarizing channel (all 15 non-identity Pauli pairs) with total error rate p2 ∈ [0, 15/16]. */
function applyDepolarizing2Q(rho: CMat, numQubits: number, qA: number, qB: number, p2: number): CMat {
  const p = Math.min(15 / 16, Math.max(0, p2));
  if (p <= 1e-15) return rho;
  const next = makeZeroMat(rho.length);
  addScaledMat(next, rho, 1 - p);
  const w = p / 15;
  for (let a = 0; a < 4; a++) {
    const afterA = a === 0 ? rho : conjugateSingleQubitOp(rho, numQubits, qA, PAULI_2X2[a]);
    for (let b = 0; b < 4; b++) {
      if (a === 0 && b === 0) continue;
      const afterB = b === 0 ? afterA : conjugateSingleQubitOp(afterA, numQubits, qB, PAULI_2X2[b]);
      addScaledMat(next, afterB, w);
    }
  }
  return next;
}

function reducedBlochFromRho(rho: CMat, numQubits: number, q: number): BlochVec {
  const d = 1 << numQubits;
  const bit = 1 << (numQubits - 1 - q);
  let rho00 = 0;
  let rho11 = 0;
  let rho01Re = 0;
  let rho01Im = 0;
  for (let i = 0; i < d; i++) {
    if ((i & bit) !== 0) continue;
    const j = i | bit;
    rho00 += rho[i][i].r;
    rho11 += rho[j][j].r;
    rho01Re += rho[i][j].r;
    rho01Im += rho[i][j].i;
  }
  return { x: 2 * rho01Re, y: -2 * rho01Im, z: rho00 - rho11 };
}

function reducedBlochFromPsi(psi: Complex[], numQubits: number, q: number): BlochVec {
  const d = 1 << numQubits;
  const bit = 1 << (numQubits - 1 - q);
  let rho00 = 0;
  let rho11 = 0;
  let rho01Re = 0;
  let rho01Im = 0;
  for (let i = 0; i < d; i++) {
    if ((i & bit) !== 0) continue;
    const j = i | bit;
    const a0 = psi[i];
    const a1 = psi[j];
    rho00 += a0.r * a0.r + a0.i * a0.i;
    rho11 += a1.r * a1.r + a1.i * a1.i;
    rho01Re += a0.r * a1.r + a0.i * a1.i;
    rho01Im += a0.i * a1.r - a0.r * a1.i;
  }
  return { x: 2 * rho01Re, y: -2 * rho01Im, z: rho00 - rho11 };
}

/**
 * Simulates a 1-to-6 qubit circuit both ideally (pure statevector) and noisily
 * (exact 2^n × 2^n density-matrix evolution under T₁ amplitude damping, T₂ pure dephasing,
 * and 1Q/2Q depolarizing gate errors) so histograms, Bloch vectors, purity, and exact state
 * fidelity F = ⟨ψ_ideal|ρ_noisy|ψ_ideal⟩ can be compared side by side.
 */
export function simulateCircuitNoisy(
  numQubits: number,
  gates: ExportableGate[],
  cfg: CircuitNoiseConfig
): NoisyCircuitResult {
  if (!Number.isInteger(numQubits) || numQubits < 1 || numQubits > MAX_NOISY_QUBITS) {
    throw new RangeError(`simulateCircuitNoisy supports 1..${MAX_NOISY_QUBITS} qubits, got ${numQubits}`);
  }
  const d = 1 << numQubits;
  const gate1qUs = cfg.gate1qUs ?? 0.05;
  const gate2qUs = cfg.gate2qUs ?? 0.3;
  const p2q = Math.min(0.9375, Math.max(0, cfg.depol2q));
  const p1q = Math.min(0.75, Math.max(0, cfg.depol1q ?? p2q * 0.1));

  // Ideal statevector |ψ⟩ initialized to |0...0⟩
  let psi: Complex[] = Array.from({ length: d }, (_, i) => ({ r: i === 0 ? 1 : 0, i: 0 }));
  // Noisy density matrix ρ initialized to |0...0⟩⟨0...0|
  let rho = makeZeroMat(d);
  rho[0][0] = { r: 1, i: 0 };

  let totalDurationUs = 0;

  for (const g of gates) {
    if (g.type === 'single') {
      if (g.qubit < 0 || g.qubit >= numQubits) continue;
      const M = GATES[g.key].matrix;
      const bit = 1 << (numQubits - 1 - g.qubit);
      const nextPsi = psi.map((a) => ({ ...a }));
      for (let i = 0; i < d; i++) {
        if ((i & bit) !== 0) continue;
        const j = i | bit;
        nextPsi[i] = C.add(C.mul(M[0][0], psi[i]), C.mul(M[0][1], psi[j]));
        nextPsi[j] = C.add(C.mul(M[1][0], psi[i]), C.mul(M[1][1], psi[j]));
      }
      psi = nextPsi;

      rho = conjugateSingleQubitOp(rho, numQubits, g.qubit, M);
      rho = applyDepolarizing1Q(rho, numQubits, g.qubit, p1q);
      for (let q = 0; q < numQubits; q++) {
        rho = applyThermalRelaxation1Q(rho, numQubits, q, gate1qUs, cfg.t1Us, cfg.t2Us);
      }
      totalDurationUs += gate1qUs;
    } else if (g.type === 'cnot') {
      if (
        g.control < 0 ||
        g.control >= numQubits ||
        g.target < 0 ||
        g.target >= numQubits ||
        g.control === g.target
      ) {
        continue;
      }
      const cBit = 1 << (numQubits - 1 - g.control);
      const tBit = 1 << (numQubits - 1 - g.target);
      const perm = (idx: number) => ((idx & cBit) !== 0 ? idx ^ tBit : idx);
      const nextPsi: Complex[] = new Array(d);
      for (let i = 0; i < d; i++) nextPsi[perm(i)] = psi[i];
      psi = nextPsi;

      rho = permuteRho(rho, perm);
      rho = applyDepolarizing2Q(rho, numQubits, g.control, g.target, p2q);
      for (let q = 0; q < numQubits; q++) {
        rho = applyThermalRelaxation1Q(rho, numQubits, q, gate2qUs, cfg.t1Us, cfg.t2Us);
      }
      totalDurationUs += gate2qUs;
    } else if (g.type === 'toffoli') {
      const c1 = g.control1 ?? g.c1 ?? 0;
      const c2 = g.control2 ?? g.c2 ?? 1;
      if (
        c1 < 0 ||
        c1 >= numQubits ||
        c2 < 0 ||
        c2 >= numQubits ||
        g.target < 0 ||
        g.target >= numQubits ||
        new Set([c1, c2, g.target]).size !== 3
      ) {
        continue;
      }
      const c1Bit = 1 << (numQubits - 1 - c1);
      const c2Bit = 1 << (numQubits - 1 - c2);
      const tBit = 1 << (numQubits - 1 - g.target);
      const perm = (idx: number) => ((idx & c1Bit) !== 0 && (idx & c2Bit) !== 0 ? idx ^ tBit : idx);
      const nextPsi: Complex[] = new Array(d);
      for (let i = 0; i < d; i++) nextPsi[perm(i)] = psi[i];
      psi = nextPsi;

      rho = permuteRho(rho, perm);
      // Native decomposition of Toffoli requires multi-2Q entangling layers (~2× duration / 2Q pairs)
      rho = applyDepolarizing2Q(rho, numQubits, c1, g.target, p2q);
      rho = applyDepolarizing2Q(rho, numQubits, c2, g.target, p2q);
      for (let q = 0; q < numQubits; q++) {
        rho = applyThermalRelaxation1Q(rho, numQubits, q, gate2qUs * 2, cfg.t1Us, cfg.t2Us);
      }
      totalDurationUs += gate2qUs * 2;
    }
  }

  const idealProbs = psi.map((a) => a.r * a.r + a.i * a.i);
  const noisyProbs = Array.from({ length: d }, (_, i) => Math.max(0, rho[i][i].r));

  // Exact pure-target fidelity F = ⟨ψ|ρ|ψ⟩ = Σ_{i,j} ψ_i* ρ_{ij} ψ_j
  let fidRe = 0;
  for (let i = 0; i < d; i++) {
    const pi = psi[i];
    if (pi.r === 0 && pi.i === 0) continue;
    const piConj = C.conj(pi);
    for (let j = 0; j < d; j++) {
      const pj = psi[j];
      if (pj.r === 0 && pj.i === 0) continue;
      const term = C.mul(C.mul(piConj, rho[i][j]), pj);
      fidRe += term.r;
    }
  }
  const fidelity = Math.min(1, Math.max(0, fidRe));

  // Exact purity Tr(ρ²) = Σ_{i,j} |ρ_{ij}|² (since ρ is Hermitian)
  let purity = 0;
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      purity += rho[i][j].r * rho[i][j].r + rho[i][j].i * rho[i][j].i;
    }
  }
  purity = Math.min(1, Math.max(1 / d, purity));

  let tvd = 0;
  for (let i = 0; i < d; i++) tvd += Math.abs(idealProbs[i] - noisyProbs[i]);
  tvd *= 0.5;

  const noisyBloch: BlochVec[] = [];
  const idealBloch: BlochVec[] = [];
  for (let q = 0; q < numQubits; q++) {
    noisyBloch.push(reducedBlochFromRho(rho, numQubits, q));
    idealBloch.push(reducedBlochFromPsi(psi, numQubits, q));
  }

  return {
    numQubits,
    idealProbs,
    noisyProbs,
    fidelity,
    purity,
    tvd,
    totalDurationUs,
    noisyBloch,
    idealBloch,
  };
}
