// Ensemble Ramsey spectroscopy, Hahn spin echo, and CPMG dynamical decoupling engine.
// Models N individual qubit shots with quasi-static + slowly drifting frequency offsets
// delta_omega_i drawn from a Gaussian distribution, visually demonstrating why
// free evolution decays as exp(-(t/T2*)^2) and how pi-pulse trains refocus coherence.

export type DecouplingSequence = 'ramsey' | 'hahn' | 'cpmg2' | 'cpmg4' | 'cpmg8';

export interface RamseyParams {
  /** Inhomogeneous dephasing time T2* (us). Sets Gaussian width sigma_omega = sqrt(2)/T2*. */
  t2Star: number;
  /** Irreversible Markovian T2 (us). */
  t2Markov: number;
  /** Total sequence duration T (us). */
  totalTime: number;
  /** Pulse sequence type. */
  sequence: DecouplingSequence;
  /** Low-frequency bath drift rate (rad/us); 0 = strictly static per shot. */
  driftFreq: number;
  /** Number of ensemble members (odd recommended so central zero-detuning shot exists). */
  ensembleSize: number;
}

export interface EnsembleVector {
  index: number;
  detuning: number;
  angle: number;
  x: number;
  y: number;
}

export interface RamseySnapshot {
  vectors: EnsembleVector[];
  meanX: number;
  meanY: number;
  coherence: number;
  pulseTimes: number[];
  pulsesFired: number;
}

/** Returns exact pi-pulse times inside [0, totalTime] for a CPMG-N sequence. */
export function getPulseTimes(sequence: DecouplingSequence, totalTime: number): number[] {
  const counts: Record<DecouplingSequence, number> = {
    ramsey: 0,
    hahn: 1,
    cpmg2: 2,
    cpmg4: 4,
    cpmg8: 8,
  };
  const n = counts[sequence];
  if (n === 0 || totalTime <= 0) return [];
  const times: number[] = [];
  for (let k = 1; k <= n; k++) {
    times.push(((2 * k - 1) / (2 * n)) * totalTime);
  }
  return times;
}

/**
 * Deterministic inverse-normal quantile samples so the ensemble reproduces exact
 * Gaussian statistics without visual flicker across renders.
 */
export function sampleGaussianDetunings(count: number, sigmaOmega: number): number[] {
  const n = Math.max(3, count);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    // Beasley-Springer-Moro rational approximation for inverse standard normal
    const p = u - 0.5;
    let z: number;
    if (Math.abs(p) <= 0.42) {
      const r = p * p;
      z =
        (p * (((-25.4410605 * r + 41.3911977) * r - 18.6150006) * r + 2.5066282)) /
        ((((3.1308291 * r - 21.062241) * r + 23.0833674) * r - 8.4735109) * r + 1);
    } else {
      const r = p < 0 ? u : 1 - u;
      const s = Math.log(-Math.log(r));
      z =
        0.33747548 +
        s *
          (0.97616902 +
            s *
              (0.16079797 +
                s *
                  (0.02764388 +
                    s *
                      (0.00384057 +
                        s * (0.00039519 + s * (0.00003218 + s * (0.00000029 + s * 0.0000004)))))));
      if (p < 0) z = -z;
    }
    out.push(z * sigmaOmega);
  }
  return out;
}

/**
 * Integrates the accumulated phase of a single shot with base detuning delta_omega
 * and slow sinusoidal modulation cos(driftFreq * t + phaseOffset) under sign-flipping
 * pi-pulses at pulseTimes up to time t.
 */
function integrateShotPhase(
  t: number,
  detuning: number,
  driftFreq: number,
  phaseOffset: number,
  pulseTimes: number[]
): number {
  if (t <= 0) return 0;

  // Piecewise integration between pulse boundaries where toggle function s(t) alternates +1 / -1
  let phase = 0;
  let prev = 0;
  let sign = 1;

  const integrateSegment = (a: number, b: number, s: number) => {
    if (b <= a) return 0;
    if (Math.abs(driftFreq) < 1e-6) {
      return s * detuning * (b - a);
    }
    // Exact integral of detuning * cos(driftFreq * u + phaseOffset) from a to b
    const primB = Math.sin(driftFreq * b + phaseOffset) / driftFreq;
    const primA = Math.sin(driftFreq * a + phaseOffset) / driftFreq;
    return s * detuning * (primB - primA);
  };

  for (const tp of pulseTimes) {
    if (tp >= t) break;
    phase += integrateSegment(prev, tp, sign);
    prev = tp;
    sign = -sign;
  }
  phase += integrateSegment(prev, t, sign);
  return phase;
}

/** Evaluates all N ensemble Bloch vectors and their mean coherence at time t. */
export function computeRamseySnapshot(t: number, params: RamseyParams): RamseySnapshot {
  const { t2Star, t2Markov, totalTime, sequence, driftFreq, ensembleSize } = params;
  const clampedT = Math.max(0, Math.min(totalTime, t));
  const sigmaOmega = t2Star > 0 ? Math.SQRT2 / t2Star : 0;
  const detunings = sampleGaussianDetunings(ensembleSize, sigmaOmega);
  const pulseTimes = getPulseTimes(sequence, totalTime);
  const pulsesFired = pulseTimes.filter((tp) => tp <= clampedT).length;
  const markovDecay = Number.isFinite(t2Markov) && t2Markov > 0 ? Math.exp(-clampedT / t2Markov) : 1;

  const vectors: EnsembleVector[] = [];
  let sumX = 0;
  let sumY = 0;

  for (let i = 0; i < detunings.length; i++) {
    // Deterministic per-shot phase offset for slow bath drift
    const offset = ((i * 2.3999632) % (2 * Math.PI));
    const angle = integrateShotPhase(clampedT, detunings[i], driftFreq, offset, pulseTimes);
    const x = Math.cos(angle) * markovDecay;
    const y = Math.sin(angle) * markovDecay;
    sumX += x;
    sumY += y;
    vectors.push({ index: i, detuning: detunings[i], angle, x, y });
  }

  const meanX = sumX / detunings.length;
  const meanY = sumY / detunings.length;
  const coherence = Math.hypot(meanX, meanY);

  return {
    vectors,
    meanX,
    meanY,
    coherence,
    pulseTimes,
    pulsesFired,
  };
}

/** Analytic free-induction Gaussian envelope exp(-(t/T2*)^2) * exp(-t/T2). */
export function analyticRamseyEnvelope(t: number, t2Star: number, t2Markov: number): number {
  const g = t2Star > 0 ? Math.exp(-Math.pow(t / t2Star, 2)) : 1;
  const m = Number.isFinite(t2Markov) && t2Markov > 0 ? Math.exp(-t / t2Markov) : 1;
  return g * m;
}
