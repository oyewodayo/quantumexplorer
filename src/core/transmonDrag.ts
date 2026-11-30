// 3-Level Transmon & DRAG (Derivative Removal by Adiabatic Gate) Leakage Simulator.
// Integrates the exact rotating-frame 3-level Schrodinger equation on {|0>, |1>, |2>}
// via 4th-order Runge-Kutta (RK4) under a Gaussian X-pulse + optional DRAG quadrature,
// and computes the pulse's Fourier power spectrum overlaid on omega_01 and omega_12.

export interface TransmonParams {
  /** Gate duration t_Gate in nanoseconds (e.g. 6 - 40 ns). */
  gateDurationNs: number;
  /** Transmon anharmonicity alpha / 2pi in MHz (typically negative, e.g. -250 MHz). */
  anharmonicityMHz: number;
  /** Whether DRAG quadrature shaping is enabled. */
  dragEnabled: boolean;
  /** Dimensionless DRAG weighting parameter lambda (optimal near 0.5 - 1.0). */
  dragLambda: number;
}

export interface TransmonStep {
  tNs: number;
  omegaIMHz: number;
  omegaQMHz: number;
  p0: number;
  p1: number;
  p2: number;
}

export interface SpectrumPoint {
  freqMHz: number; // detuning relative to omega_01
  powerNoDrag: number;
  powerActive: number;
}

export interface TransmonResult {
  steps: TransmonStep[];
  finalP0: number;
  finalP1: number;
  finalLeakage: number;
  peakLeakage: number;
  noDragFinalLeakage: number;
  spectrum: SpectrumPoint[];
}

interface C3 {
  r0: number; i0: number;
  r1: number; i1: number;
  r2: number; i2: number;
}

function pulseEnvelopes(
  tNs: number,
  gateDurationNs: number,
  alphaRadPerNs: number,
  dragEnabled: boolean,
  dragLambda: number
): { omI: number; omQ: number } {
  // Truncated smooth Gaussian pulse centered at T/2 with sigma = T/5, shifted to zero at edges
  const T = gateDurationNs;
  const mu = T / 2;
  const sigma = T / 5;
  const edgeVal = Math.exp(-0.5 * Math.pow(mu / sigma, 2));

  // Precompute analytic normalization so integral_0^T Omega_I(t) dt = pi (exact X gate)
  // Integral of exp(-0.5*((t-mu)/sigma)^2) from 0 to T = sigma * sqrt(2*pi) * erf(mu/(sqrt(2)*sigma))
  // For mu/sigma = 2.5, erf(2.5/sqrt(2)) = 0.9875806693484477
  const erf25 = 0.9875806693484477;
  const rawArea = sigma * Math.sqrt(2 * Math.PI) * erf25 - T * edgeVal;
  const amp = Math.PI / rawArea; // rad / ns

  const u = (tNs - mu) / sigma;
  const g = Math.exp(-0.5 * u * u);
  const omI = amp * Math.max(0, g - edgeVal);

  if (!dragEnabled || Math.abs(alphaRadPerNs) < 1e-9) {
    return { omI, omQ: 0 };
  }

  // Exact time derivative d(omI)/dt = amp * g * (-(t - mu) / sigma^2)
  const dOmIdt = amp * g * (-(tNs - mu) / (sigma * sigma));
  // DRAG quadrature: Omega_Q(t) = -(lambda / alpha) * d(Omega_I)/dt
  const omQ = -(dragLambda / alphaRadPerNs) * dOmIdt;
  return { omI, omQ };
}

function deriv3(st: C3, omI: number, omQ: number, alpha: number): C3 {
  // Rotating-frame 3-level Hamiltonian H/hbar:
  // H_01 = (omI - i omQ) / 2,  H_10 = (omI + i omQ) / 2
  // H_12 = sqrt(2)*(omI - i omQ) / 2,  H_21 = sqrt(2)*(omI + i omQ) / 2
  // H_22 = alpha
  // d|psi>/dt = -i (H/hbar) |psi>
  const halfI = 0.5 * omI;
  const halfQ = 0.5 * omQ;
  const s2I = Math.SQRT1_2 * omI; // sqrt(2)/2 * omI
  const s2Q = Math.SQRT1_2 * omQ;

  // Compute v = (H/hbar)|psi>, then d|psi>/dt = (v.im, -v.re)
  // v0 = (halfI - i halfQ) * c1
  const v0r = halfI * st.r1 + halfQ * st.i1;
  const v0i = halfI * st.i1 - halfQ * st.r1;

  // v1 = (halfI + i halfQ) * c0 + (s2I - i s2Q) * c2
  const v1r = halfI * st.r0 - halfQ * st.i0 + s2I * st.r2 + s2Q * st.i2;
  const v1i = halfI * st.i0 + halfQ * st.r0 + s2I * st.i2 - s2Q * st.r2;

  // v2 = (s2I + i s2Q) * c1 + alpha * c2
  const v2r = s2I * st.r1 - s2Q * st.i1 + alpha * st.r2;
  const v2i = s2I * st.i1 + s2Q * st.r1 + alpha * st.i2;

  return {
    r0: v0i,
    i0: -v0r,
    r1: v1i,
    i1: -v1r,
    r2: v2i,
    i2: -v2r,
  };
}

function addScaled(a: C3, b: C3, s: number): C3 {
  return {
    r0: a.r0 + b.r0 * s, i0: a.i0 + b.i0 * s,
    r1: a.r1 + b.r1 * s, i1: a.i1 + b.i1 * s,
    r2: a.r2 + b.r2 * s, i2: a.i2 + b.i2 * s,
  };
}

function integrateTransmon(
  gateDurationNs: number,
  anharmonicityMHz: number,
  dragEnabled: boolean,
  dragLambda: number,
  numSteps = 160
): { steps: TransmonStep[]; finalP0: number; finalP1: number; finalLeakage: number; peakLeakage: number } {
  const alpha = 2 * Math.PI * anharmonicityMHz * 1e-3; // rad / ns
  const dt = gateDurationNs / numSteps;
  let st: C3 = { r0: 1, i0: 0, r1: 0, i1: 0, r2: 0, i2: 0 };

  const steps: TransmonStep[] = [];
  let peakLeakage = 0;

  for (let k = 0; k <= numSteps; k++) {
    const tNs = k * dt;
    const { omI, omQ } = pulseEnvelopes(tNs, gateDurationNs, alpha, dragEnabled, dragLambda);
    const p0 = st.r0 * st.r0 + st.i0 * st.i0;
    const p1 = st.r1 * st.r1 + st.i1 * st.i1;
    const p2 = st.r2 * st.r2 + st.i2 * st.i2;
    if (p2 > peakLeakage) peakLeakage = p2;

    steps.push({
      tNs,
      omegaIMHz: (omI / (2 * Math.PI)) * 1000,
      omegaQMHz: (omQ / (2 * Math.PI)) * 1000,
      p0,
      p1,
      p2,
    });

    if (k < numSteps) {
      const k1 = deriv3(st, omI, omQ, alpha);
      const midEnv = pulseEnvelopes(tNs + dt * 0.5, gateDurationNs, alpha, dragEnabled, dragLambda);
      const k2 = deriv3(addScaled(st, k1, dt * 0.5), midEnv.omI, midEnv.omQ, alpha);
      const k3 = deriv3(addScaled(st, k2, dt * 0.5), midEnv.omI, midEnv.omQ, alpha);
      const endEnv = pulseEnvelopes(tNs + dt, gateDurationNs, alpha, dragEnabled, dragLambda);
      const k4 = deriv3(addScaled(st, k3, dt), endEnv.omI, endEnv.omQ, alpha);

      st = {
        r0: st.r0 + (dt / 6) * (k1.r0 + 2 * k2.r0 + 2 * k3.r0 + k4.r0),
        i0: st.i0 + (dt / 6) * (k1.i0 + 2 * k2.i0 + 2 * k3.i0 + k4.i0),
        r1: st.r1 + (dt / 6) * (k1.r1 + 2 * k2.r1 + 2 * k3.r1 + k4.r1),
        i1: st.i1 + (dt / 6) * (k1.i1 + 2 * k2.i1 + 2 * k3.i1 + k4.i1),
        r2: st.r2 + (dt / 6) * (k1.r2 + 2 * k2.r2 + 2 * k3.r2 + k4.r2),
        i2: st.i2 + (dt / 6) * (k1.i2 + 2 * k2.i2 + 2 * k3.i2 + k4.i2),
      };
    }
  }

  const last = steps[steps.length - 1];
  return {
    steps,
    finalP0: last.p0,
    finalP1: last.p1,
    finalLeakage: last.p2,
    peakLeakage,
  };
}

/** Runs the full 3-level transmon simulation plus Fourier power spectrum comparison. */
export function simulateTransmonDrag(params: TransmonParams): TransmonResult {
  const { gateDurationNs, anharmonicityMHz, dragEnabled, dragLambda } = params;
  const active = integrateTransmon(gateDurationNs, anharmonicityMHz, dragEnabled, dragLambda);
  const noDrag = dragEnabled
    ? integrateTransmon(gateDurationNs, anharmonicityMHz, false, 0)
    : active;

  // Compute Fourier power spectrum |integral (omI(t) + i omQ(t)) e^{-i 2pi f t} dt|^2
  // normalized to peak at f = 0 so the DRAG spectral notch at f = anharmonicityMHz is crystal clear.
  const alpha = 2 * Math.PI * anharmonicityMHz * 1e-3;
  const nTime = 80;
  const dt = gateDurationNs / nTime;
  const envSamples = Array.from({ length: nTime + 1 }, (_, k) => {
    const t = k * dt;
    return {
      t,
      active: pulseEnvelopes(t, gateDurationNs, alpha, dragEnabled, dragLambda),
      raw: pulseEnvelopes(t, gateDurationNs, alpha, false, 0),
    };
  });

  const evalPower = (freqMHz: number, useActive: boolean) => {
    const w = 2 * Math.PI * freqMHz * 1e-3;
    let re = 0;
    let im = 0;
    for (let k = 0; k < nTime; k++) {
      const s = envSamples[k];
      const omI = useActive ? s.active.omI : s.raw.omI;
      const omQ = useActive ? s.active.omQ : s.raw.omQ;
      // Complex pulse envelope Omega(t) = omI + i omQ, multiplied by e^{+i w t}
      // Note: With H_12 ~ (omI - i omQ) and energy +alpha on |2>, spectral weight at +alpha uses e^{-i alpha t} * (omI - i omQ)
      // Equivalent magnitude: |(omI - i omQ) e^{-i w t}|
      const c = Math.cos(w * s.t);
      const sn = Math.sin(w * s.t);
      // (omI - i omQ) * (c - i sn) = (omI*c - omQ*sn) + i(-omI*sn - omQ*c)
      re += (omI * c - omQ * sn) * dt;
      im += (-omI * sn - omQ * c) * dt;
    }
    return re * re + im * im;
  };

  const p0Norm = Math.max(1e-12, evalPower(0, false));
  const spectrum: SpectrumPoint[] = [];
  for (let f = -420; f <= 220; f += 8) {
    spectrum.push({
      freqMHz: f,
      powerNoDrag: evalPower(f, false) / p0Norm,
      powerActive: evalPower(f, true) / p0Norm,
    });
  }

  return {
    steps: active.steps,
    finalP0: active.finalP0,
    finalP1: active.finalP1,
    finalLeakage: active.finalLeakage,
    peakLeakage: active.peakLeakage,
    noDragFinalLeakage: noDrag.finalLeakage,
    spectrum,
  };
}
