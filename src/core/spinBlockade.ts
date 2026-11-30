// Double Quantum Dot (DQD) Charge Stability Diagram & Pauli Spin Blockade (PSB) Engine.
// Computes ground-state charge occupations (N1, N2) via the capacitive constant-interaction
// model, plus Singlet vs. Triplet (1,1) -> (0,2) spin-to-charge conversion readout physics.

export type SpinConfig = 'singlet' | 'triplet';

export interface DqdParams {
  /** Normalized gate voltage on Dot 1 (ng1 in [0, 2.4]). */
  ng1: number;
  /** Normalized gate voltage on Dot 2 (ng2 in [0, 2.4]). */
  ng2: number;
  /** Mutual inter-dot capacitive coupling ratio (Em / Ec in [0, 0.45]). */
  mutualCoupling: number;
  /** Prepared two-spin state in (1,1): Singlet S(1,1) or Triplet T(1,1). */
  spinState: SpinConfig;
  /** Singlet-Triplet orbital/valley energy splitting E_ST in (0,2) (meV). */
  singletTripletMeV: number;
  /** Operating temperature T (Kelvin) — demonstrates why PSB survives 1–5 K! */
  temperatureK: number;
  /** Spin-flip cotunneling leakage rate (0 - 1 scale). */
  cotunnelingLeak: number;
}

export interface DqdOccupation {
  n1: number;
  n2: number;
  energy: number;
}

export interface PsbReadoutState {
  occupation: DqdOccupation;
  /** Effective (1,1) -> (0,2) energy detuning epsilon (meV); >0 favors (0,2). */
  detuningMeV: number;
  /** Singlet (1,1) -> (0,2) transition allowed? */
  singletAllowed: boolean;
  /** Triplet (1,1) -> (0,2) transition Pauli-blocked? */
  tripletBlocked: boolean;
  /** Normalized charge-transfer / transport current signal I_SD in [0, 1]. */
  currentSignal: number;
  /** Thermal broadening k_B T in meV. */
  kBTMeV: number;
  /** Readout contrast between Singlet and Triplet signals (0 - 1). */
  readoutContrast: number;
  /** Human-readable regime classification. */
  regime: 'coulomb-blockade' | 'psb-window' | 'unblocked-high-detuning' | 'other-charge';
}

const KB_MEV_PER_K = 0.0861733;

/**
 * Constant-interaction electrostatic charging energy of a double quantum dot
 * with Ec1 = Ec2 = 1 and inter-dot mutual energy Em = mutualCoupling.
 */
export function dqdChargingEnergy(
  n1: number,
  n2: number,
  ng1: number,
  ng2: number,
  mutualCoupling: number
): number {
  const d1 = n1 - ng1;
  const d2 = n2 - ng2;
  return 0.5 * (d1 * d1 + d2 * d2) + mutualCoupling * d1 * d2;
}

/** Finds the ground-state integer charge occupation (N1, N2) minimizing electrostatic energy. */
export function findGroundOccupation(
  ng1: number,
  ng2: number,
  mutualCoupling: number
): DqdOccupation {
  let best: DqdOccupation = { n1: 0, n2: 0, energy: Infinity };
  for (let n1 = 0; n1 <= 3; n1++) {
    for (let n2 = 0; n2 <= 3; n2++) {
      const e = dqdChargingEnergy(n1, n2, ng1, ng2, mutualCoupling);
      if (e < best.energy) {
        best = { n1, n2, energy: e };
      }
    }
  }
  return best;
}

/**
 * Evaluates Pauli Spin Blockade spin-to-charge readout physics at gate point (ng1, ng2).
 * Detuning epsilon = E(1,1) - E(0,2) scaled to meV (characteristic charging energy ~ 2.5 meV).
 */
export function evaluatePsbReadout(params: DqdParams): PsbReadoutState {
  const { ng1, ng2, mutualCoupling, spinState, singletTripletMeV, temperatureK, cotunnelingLeak } =
    params;

  const occupation = findGroundOccupation(ng1, ng2, mutualCoupling);
  const scaleMeV = 2.6;
  const e11 = dqdChargingEnergy(1, 1, ng1, ng2, mutualCoupling);
  const e02 = dqdChargingEnergy(0, 2, ng1, ng2, mutualCoupling);
  const detuningMeV = (e11 - e02) * scaleMeV; // > 0 when S(0,2) lies below S(1,1)

  const kBTMeV = Math.max(0.005, temperatureK * KB_MEV_PER_K);
  const fermi = (dE: number) => 1 / (1 + Math.exp(-dE / kBTMeV));

  // Singlet tunnels as soon as detuning > 0 (S(0,2) drops below S(1,1))
  const singletProb = fermi(detuningMeV);
  // Triplet requires detuning > E_ST to reach T(0,2); otherwise blocked except thermal/cotunneling leakage
  const tripletThermalProb = fermi(detuningMeV - singletTripletMeV);
  const tripletProb = Math.min(1, tripletThermalProb + cotunnelingLeak * 0.35 * singletProb);

  const inTwoElectronSector =
    (occupation.n1 === 1 && occupation.n2 === 1) ||
    (occupation.n1 === 0 && occupation.n2 === 2) ||
    (occupation.n1 === 2 && occupation.n2 === 0);

  const singletAllowed = inTwoElectronSector && detuningMeV > 0;
  const tripletBlocked =
    inTwoElectronSector && detuningMeV > 0 && detuningMeV < singletTripletMeV;

  let currentSignal = 0;
  let regime: PsbReadoutState['regime'] = 'other-charge';

  if (!inTwoElectronSector) {
    currentSignal = 0;
    regime = 'other-charge';
  } else if (detuningMeV <= 0) {
    currentSignal = spinState === 'singlet' ? singletProb * 0.15 : tripletProb * 0.15;
    regime = 'coulomb-blockade';
  } else if (detuningMeV < singletTripletMeV) {
    currentSignal = spinState === 'singlet' ? singletProb : tripletProb;
    regime = 'psb-window';
  } else {
    currentSignal = spinState === 'singlet' ? singletProb : tripletProb;
    regime = 'unblocked-high-detuning';
  }

  const readoutContrast = Math.max(0, singletProb - tripletProb);

  return {
    occupation,
    detuningMeV,
    singletAllowed,
    tripletBlocked,
    currentSignal,
    kBTMeV,
    readoutContrast,
    regime,
  };
}
