// Open-system single-qubit decoherence & noise channels:
// 1. Energy relaxation (Amplitude damping, T1): |1> -> |0>
// 2. Thermal excitation (p_th): finite-temperature bath |0> -> |1>
// 3. Pure dephasing (T_phi, T2): phase randomization with 1/T2 = 1/(2*T1) + 1/T_phi
// 4. Inhomogeneous dephasing (T2*) + Hahn spin echo refocusing (pi-pulse at tau)
// 5. Subspace leakage (p_leak): population escaping {|0>, |1>} into |2>

import type { BlochVec } from './qubit.ts';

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
