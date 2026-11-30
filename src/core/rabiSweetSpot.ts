// Rabi Hamiltonian driving & Sweet-Spot (d(omega_q)/d(delta) = 0) noise-protection engine.
// Part A: Exact unitary evolution under H = (hbar/2)(Delta Z + Omega X) from |0>.
// Part B: Avoided-crossing / anisotropic g-tensor qubit frequency dispersion omega_q(delta),
//         exact first/second derivatives, and first- vs. second-order charge noise sensitivity.

import type { BlochVec } from './qubit.ts';

export interface RabiParams {
  /** Drive Rabi frequency Omega / 2pi (MHz). */
  omegaMHz: number;
  /** Detuning Delta / 2pi = (omega_q - omega_drive) / 2pi (MHz). */
  detuningMHz: number;
}

export interface RabiState {
  bloch: BlochVec;
  p0: number;
  p1: number;
  generalizedRabiMHz: number;
  maxPopulation: number;
  piPulseNs: number;
}

/**
 * Computes exact single-qubit Bloch vector at time tNs (nanoseconds) starting from |0>
 * under the rotating-frame Hamiltonian H/hbar = (Delta/2) Z + (Omega/2) X.
 */
export function computeRabiState(tNs: number, { omegaMHz, detuningMHz }: RabiParams): RabiState {
  const omega = 2 * Math.PI * omegaMHz * 1e-3; // rad / ns
  const delta = 2 * Math.PI * detuningMHz * 1e-3; // rad / ns
  const omegaR = Math.hypot(omega, delta);
  const generalizedRabiMHz = Math.hypot(omegaMHz, detuningMHz);

  if (omegaR < 1e-12) {
    return {
      bloch: { x: 0, y: 0, z: 1 },
      p0: 1,
      p1: 0,
      generalizedRabiMHz: 0,
      maxPopulation: 0,
      piPulseNs: Infinity,
    };
  }

  const nx = omega / omegaR;
  const nz = delta / omegaR;
  const theta = omegaR * Math.max(0, tNs);
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  // Rodrigues rotation of initial vector r0 = (0, 0, 1) about unit axis n = (nx, 0, nz) by angle theta:
  // r(t) = r0 cos(theta) + (n x r0) sin(theta) + n (n . r0) (1 - cos(theta))
  // n x r0 = (0, -nx, 0)
  const x = nx * nz * (1 - cosT);
  const y = -nx * sinT;
  const z = cosT + nz * nz * (1 - cosT);

  const p1 = Math.max(0, Math.min(1, (1 - z) / 2));
  const p0 = 1 - p1;
  const maxPopulation = (omega * omega) / (omegaR * omegaR);
  const piPulseNs = omegaMHz > 0 ? 500 / generalizedRabiMHz : Infinity; // 1/(2*f_R) in ns

  return {
    bloch: { x, y, z },
    p0,
    p1,
    generalizedRabiMHz,
    maxPopulation,
    piPulseNs,
  };
}

export interface SweetSpotParams {
  /** Baseline frequency offset omega_0 (GHz). */
  baseFreqGHz: number;
  /** Minimum avoided-crossing gap / tunnel coupling Delta_0 (GHz). */
  gapGHz: number;
  /** Lever arm slope alpha (GHz per unit detuning delta). */
  leverGHz: number;
  /** RMS control-parameter noise sigma_delta. */
  noiseRms: number;
}

export interface SweetSpotMetrics {
  /** Qubit frequency omega_q(delta) in GHz. */
  freqGHz: number;
  /** First derivative d(omega_q)/d(delta) in GHz/unit. */
  firstDeriv: number;
  /** Second derivative d^2(omega_q)/d(delta)^2 in GHz/unit^2. */
  secondDeriv: number;
  /** First-order RMS frequency jitter |d omega/d delta| * sigma_delta (MHz). */
  firstOrderJitterMHz: number;
  /** Second-order RMS frequency jitter 0.5 * |d^2 omega/d delta^2| * sigma_delta^2 (MHz). */
  secondOrderJitterMHz: number;
  /** Combined RMS frequency jitter (MHz). */
  totalJitterMHz: number;
  /** Resulting inhomogeneous dephasing time T2* = sqrt(2) / (2*pi*sigma_f) in us. */
  t2StarUs: number;
  /** True when |delta| is inside the first-order protected sweet spot zone. */
  isSweetSpot: boolean;
}

/**
 * Evaluates qubit dispersion omega_q(delta) = baseFreq + sqrt(gap^2 + (lever * delta)^2)
 * and its first- and second-order noise sensitivity at operating point delta.
 */
export function evaluateSweetSpot(delta: number, params: SweetSpotParams): SweetSpotMetrics {
  const { baseFreqGHz, gapGHz, leverGHz, noiseRms } = params;
  const u = leverGHz * delta;
  const rad = Math.hypot(gapGHz, u);
  const freqGHz = baseFreqGHz + rad;

  const firstDeriv = rad > 1e-12 ? (leverGHz * leverGHz * delta) / rad : 0;
  const secondDeriv = rad > 1e-12 ? (leverGHz * leverGHz * gapGHz * gapGHz) / (rad * rad * rad) : 0;

  const firstOrderJitterMHz = Math.abs(firstDeriv) * noiseRms * 1000;
  const secondOrderJitterMHz = 0.5 * Math.abs(secondDeriv) * noiseRms * noiseRms * 1000;
  const totalJitterMHz = Math.hypot(firstOrderJitterMHz, secondOrderJitterMHz);

  // T2* = sqrt(2) / (2*pi * sigma_f_MHz) in microseconds
  const t2StarUs = totalJitterMHz > 1e-9 ? Math.SQRT2 / (2 * Math.PI * totalJitterMHz) : 999;
  const isSweetSpot = Math.abs(delta) < 0.08;

  return {
    freqGHz,
    firstDeriv,
    secondDeriv,
    firstOrderJitterMHz,
    secondOrderJitterMHz,
    totalJitterMHz,
    t2StarUs,
    isSweetSpot,
  };
}
