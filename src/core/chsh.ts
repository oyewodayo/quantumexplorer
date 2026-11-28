// CHSH / Bell Inequality simulation engine for the maximally entangled state |Φ⁺⟩ = (|00⟩ + |11⟩)/√2.

export interface ChshSettingStats {
  label: string;
  degA: number;
  degB: number;
  exactE: number;
  sampledE: number;
  matches: number;
  total: number;
}

export interface ChshResult {
  exactS: number;
  sampledS: number;
  violatesClassical: boolean;
  settings: [ChshSettingStats, ChshSettingStats, ChshSettingStats, ChshSettingStats];
}

export const CLASSICAL_CHSH_BOUND = 2;
export const TSIRELSON_BOUND = 2 * Math.SQRT2;

/** Exact quantum correlation E(θ_A, θ_B) = cos(θ_A − θ_B) for |Φ⁺⟩ measured in the XZ plane. */
export function chshCorrelation(degA: number, degB: number): number {
  const rad = ((degA - degB) * Math.PI) / 180;
  return Math.cos(rad);
}

/** Exact CHSH parameter S = |E(a,b) − E(a,b') + E(a',b) + E(a',b')|. */
export function chshExpectation(a: number, aPrime: number, b: number, bPrime: number): number {
  const eAB = chshCorrelation(a, b);
  const eABp = chshCorrelation(a, bPrime);
  const eApB = chshCorrelation(aPrime, b);
  const eApBp = chshCorrelation(aPrime, bPrime);
  return Math.abs(eAB - eABp + eApB + eApBp);
}

/** Monte-Carlo Born-rule simulation of entangled pairs across all 4 CHSH angle pairs. */
export function simulateChshExperiment(
  a: number,
  aPrime: number,
  b: number,
  bPrime: number,
  pairsPerSetting = 100,
): ChshResult {
  const defs: Array<[string, number, number]> = [
    ['E(a, b)', a, b],
    ["E(a, b')", a, bPrime],
    ["E(a', b)", aPrime, b],
    ["E(a', b')", aPrime, bPrime],
  ];

  const stats = defs.map(([label, degA, degB]) => {
    const exactE = chshCorrelation(degA, degB);
    const pMatch = (1 + exactE) / 2; // cos²((θ_A - θ_B)/2)
    let matches = 0;
    for (let i = 0; i < pairsPerSetting; i++) {
      if (Math.random() < pMatch) matches++;
    }
    const mismatches = pairsPerSetting - matches;
    const sampledE = pairsPerSetting > 0 ? (matches - mismatches) / pairsPerSetting : 0;
    return { label, degA, degB, exactE, sampledE, matches, total: pairsPerSetting };
  }) as [ChshSettingStats, ChshSettingStats, ChshSettingStats, ChshSettingStats];

  const exactS = Math.abs(stats[0].exactE - stats[1].exactE + stats[2].exactE + stats[3].exactE);
  const sampledS = Math.abs(stats[0].sampledE - stats[1].sampledE + stats[2].sampledE + stats[3].sampledE);

  return {
    exactS,
    sampledS,
    violatesClassical: sampledS > CLASSICAL_CHSH_BOUND,
    settings: stats,
  };
}
