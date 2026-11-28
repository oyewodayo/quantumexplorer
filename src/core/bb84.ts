// BB84 Quantum Key Distribution (QKD) simulation engine.

export type Bb84Basis = 'Z' | 'X';

export interface Bb84Round {
  index: number;
  aliceBit: 0 | 1;
  aliceBasis: Bb84Basis;
  sentState: string;
  eveIntercepted: boolean;
  eveBasis: Bb84Basis | null;
  eveBit: 0 | 1 | null;
  bobBasis: Bb84Basis;
  bobBit: 0 | 1;
  basisMatch: boolean;
  bitError: boolean;
}

export interface Bb84Session {
  rounds: Bb84Round[];
  siftedCount: number;
  errorCount: number;
  qber: number; // 0..1
  sharedKey: string;
}

export function bb84StateLabel(bit: 0 | 1, basis: Bb84Basis): string {
  if (basis === 'Z') return bit === 0 ? '|0⟩' : '|1⟩';
  return bit === 0 ? '|+⟩' : '|−⟩';
}

function randomBit(): 0 | 1 {
  return Math.random() < 0.5 ? 0 : 1;
}

function randomBasis(): Bb84Basis {
  return Math.random() < 0.5 ? 'Z' : 'X';
}

/** Simulates a single photon sent from Alice to Bob, optionally intercepted by Eve. */
export function runBb84Round(index: number, eveRate: number): Bb84Round {
  const aliceBit = randomBit();
  const aliceBasis = randomBasis();
  const sentState = bb84StateLabel(aliceBit, aliceBasis);

  let currentBit: 0 | 1 = aliceBit;
  let currentBasis: Bb84Basis = aliceBasis;

  const eveIntercepted = eveRate > 0 && Math.random() < eveRate;
  let eveBasis: Bb84Basis | null = null;
  let eveBit: 0 | 1 | null = null;

  if (eveIntercepted) {
    eveBasis = randomBasis();
    // If Eve picks the wrong basis, measurement yields a 50/50 random bit and collapses the state into her basis.
    eveBit = eveBasis === currentBasis ? currentBit : randomBit();
    currentBit = eveBit;
    currentBasis = eveBasis;
  }

  const bobBasis = randomBasis();
  const bobBit: 0 | 1 = bobBasis === currentBasis ? currentBit : randomBit();
  const basisMatch = aliceBasis === bobBasis;
  const bitError = basisMatch && aliceBit !== bobBit;

  return {
    index,
    aliceBit,
    aliceBasis,
    sentState,
    eveIntercepted,
    eveBasis,
    eveBit,
    bobBasis,
    bobBit,
    basisMatch,
    bitError,
  };
}

/** Runs N photon exchanges and computes sifted key & Quantum Bit Error Rate (QBER). */
export function runBb84Session(numPhotons: number, eveRate: number): Bb84Session {
  const rounds: Bb84Round[] = [];
  let siftedCount = 0;
  let errorCount = 0;
  let sharedKey = '';

  for (let i = 0; i < numPhotons; i++) {
    const r = runBb84Round(i + 1, eveRate);
    rounds.push(r);
    if (r.basisMatch) {
      siftedCount++;
      if (r.bitError) errorCount++;
      else sharedKey += String(r.aliceBit);
    }
  }

  return {
    rounds,
    siftedCount,
    errorCount,
    qber: siftedCount > 0 ? errorCount / siftedCount : 0,
    sharedKey,
  };
}
