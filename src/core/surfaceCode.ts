// Distance-3 Rotated Surface Code ([[9, 1, 3]]) Engine
// 9 physical data qubits (3×3 grid) + 8 stabilizer ancilla qubits (4 Z-type + 4 X-type).
// Implements exact stabilizer syndrome calculation, Tomita–Svore hook-safe vs. non-hook-safe
// CNOT schedules, mid-cycle ancilla hook-error propagation, exact MWPM-style minimum-weight
// defect pairing, and exact homological equivalence verification (R · E ∈ S vs. logical error).

export type PauliOp = 'I' | 'X' | 'Z' | 'Y';
export type StabilizerType = 'X' | 'Z';
export type CnotScheduleMode = 'hook-safe' | 'non-hook-safe';

export interface DataQubitNode {
  id: number; // 0..8
  row: 0 | 1 | 2;
  col: 0 | 1 | 2;
  label: string; // D0..D8
}

export interface StabilizerPlaquette {
  id: string; // e.g. 'Z0', 'X0', ...
  label: string; // Display label e.g. 'Z_A', 'X_top'
  type: StabilizerType;
  isBoundary: boolean;
  /** Visual center in grid coordinates (r, c) where data qubits sit at integer (0..2, 0..2). */
  centerRow: number;
  centerCol: number;
  /** Data qubit indices in NW, NE, SW, SE geometric order (for weight-4 bulk) or 2 boundary qubits. */
  qubits: number[];
  /** Polygon vertices in (row, col) grid coordinates for SVG plaquette rendering. */
  polygon: Array<[number, number]>;
  /** Exact 4-tick (or 2-tick) CNOT schedule: array of { tick: 1|2|3|4, qubit: number }. */
  hookSafeSchedule: Array<{ tick: 1 | 2 | 3 | 4; qubit: number }>;
  nonHookSafeSchedule: Array<{ tick: 1 | 2 | 3 | 4; qubit: number }>;
}

/** 9 data qubits arranged on a 3×3 grid: id = 3*row + col. */
export const SURFACE_D3_DATA_QUBITS: readonly DataQubitNode[] = [
  { id: 0, row: 0, col: 0, label: 'D0' },
  { id: 1, row: 0, col: 1, label: 'D1' },
  { id: 2, row: 0, col: 2, label: 'D2' },
  { id: 3, row: 1, col: 0, label: 'D3' },
  { id: 4, row: 1, col: 1, label: 'D4' },
  { id: 5, row: 1, col: 2, label: 'D5' },
  { id: 6, row: 2, col: 0, label: 'D6' },
  { id: 7, row: 2, col: 1, label: 'D7' },
  { id: 8, row: 2, col: 2, label: 'D8' },
] as const;

/**
 * Canonical d = 3 rotated surface code stabilizers ([[9, 1, 3]]):
 * - Smooth (X-type) boundaries on Top & Bottom -> Logical X_L runs VERTICALLY (e.g. X0 X3 X6)
 * - Rough  (Z-type) boundaries on Left & Right -> Logical Z_L runs HORIZONTALLY (e.g. Z0 Z1 Z2)
 *
 * Tomita & Svore (Phys. Rev. A 90, 062320, 2014) hook-safe CNOT schedule:
 * - X plaquettes use Z-order (NW, NE, SW, SE) -> mid-cycle ancilla X fault propagates horizontally (⊥ to X_L)
 * - Z plaquettes use N-order (NW, SW, NE, SE) -> mid-cycle ancilla Z fault propagates vertically   (⊥ to Z_L)
 * Swapping Z-order and N-order preserves tick collision-freedom and commutation, but aligns
 * every bulk hook error PARALLEL to its logical operator, reducing effective distance d_eff -> 2 (⌈d/2⌉).
 */
export const SURFACE_D3_PLAQUETTES: readonly StabilizerPlaquette[] = [
  // ── 4 Z-type stabilizers (detect X and Y errors) ──
  {
    id: 'Z0',
    label: 'Z₁',
    type: 'Z',
    isBoundary: false,
    centerRow: 0.5,
    centerCol: 0.5,
    qubits: [0, 1, 3, 4], // NW, NE, SW, SE
    polygon: [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
    ],
    // Hook-safe (N-order: NW -> SW -> NE -> SE; ticks 1,2,3,4; hook after tick 2 = {1, 4} vertical ⊥ Z_L)
    hookSafeSchedule: [
      { tick: 1, qubit: 0 },
      { tick: 2, qubit: 3 },
      { tick: 3, qubit: 1 },
      { tick: 4, qubit: 4 },
    ],
    // Non-hook-safe (Z-order: NW -> NE -> SW -> SE; hook after tick 2 = {3, 4} horizontal ∥ Z_L)
    nonHookSafeSchedule: [
      { tick: 1, qubit: 0 },
      { tick: 2, qubit: 1 },
      { tick: 3, qubit: 3 },
      { tick: 4, qubit: 4 },
    ],
  },
  {
    id: 'Z1',
    label: 'Z₂',
    type: 'Z',
    isBoundary: false,
    centerRow: 1.5,
    centerCol: 1.5,
    qubits: [4, 5, 7, 8], // NW, NE, SW, SE
    polygon: [
      [1, 1],
      [1, 2],
      [2, 2],
      [2, 1],
    ],
    // Hook-safe (N-order: 4 -> 7 -> 5 -> 8; hook = {5, 8} vertical ⊥ Z_L)
    hookSafeSchedule: [
      { tick: 1, qubit: 4 },
      { tick: 2, qubit: 7 },
      { tick: 3, qubit: 5 },
      { tick: 4, qubit: 8 },
    ],
    // Non-hook-safe (Z-order: 4 -> 5 -> 7 -> 8; hook = {7, 8} horizontal ∥ Z_L)
    nonHookSafeSchedule: [
      { tick: 1, qubit: 4 },
      { tick: 2, qubit: 5 },
      { tick: 3, qubit: 7 },
      { tick: 4, qubit: 8 },
    ],
  },
  {
    id: 'Z2',
    label: 'Z_L',
    type: 'Z',
    isBoundary: true,
    centerRow: 1.5,
    centerCol: -0.34,
    qubits: [3, 6],
    polygon: [
      [1, 0],
      [2, 0],
      [1.5, -0.52],
    ],
    hookSafeSchedule: [
      { tick: 3, qubit: 3 },
      { tick: 4, qubit: 6 },
    ],
    nonHookSafeSchedule: [
      { tick: 2, qubit: 3 },
      { tick: 4, qubit: 6 },
    ],
  },
  {
    id: 'Z3',
    label: 'Z_R',
    type: 'Z',
    isBoundary: true,
    centerRow: 0.5,
    centerCol: 2.34,
    qubits: [2, 5],
    polygon: [
      [0, 2],
      [1, 2],
      [0.5, 2.52],
    ],
    hookSafeSchedule: [
      { tick: 1, qubit: 2 },
      { tick: 2, qubit: 5 },
    ],
    nonHookSafeSchedule: [
      { tick: 1, qubit: 2 },
      { tick: 3, qubit: 5 },
    ],
  },

  // ── 4 X-type stabilizers (detect Z and Y errors) ──
  {
    id: 'X0',
    label: 'X₁',
    type: 'X',
    isBoundary: false,
    centerRow: 0.5,
    centerCol: 1.5,
    qubits: [1, 2, 4, 5], // NW, NE, SW, SE
    polygon: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 1],
    ],
    // Hook-safe (Z-order: 1 -> 2 -> 4 -> 5; hook after tick 2 = {4, 5} horizontal ⊥ X_L)
    hookSafeSchedule: [
      { tick: 1, qubit: 1 },
      { tick: 2, qubit: 2 },
      { tick: 3, qubit: 4 },
      { tick: 4, qubit: 5 },
    ],
    // Non-hook-safe (N-order: 1 -> 4 -> 2 -> 5; hook after tick 2 = {2, 5} vertical ∥ X_L)
    nonHookSafeSchedule: [
      { tick: 1, qubit: 1 },
      { tick: 2, qubit: 4 },
      { tick: 3, qubit: 2 },
      { tick: 4, qubit: 5 },
    ],
  },
  {
    id: 'X1',
    label: 'X₂',
    type: 'X',
    isBoundary: false,
    centerRow: 1.5,
    centerCol: 0.5,
    qubits: [3, 4, 6, 7], // NW, NE, SW, SE
    polygon: [
      [1, 0],
      [1, 1],
      [2, 1],
      [2, 0],
    ],
    // Hook-safe (Z-order: 3 -> 4 -> 6 -> 7; hook after tick 2 = {6, 7} horizontal ⊥ X_L)
    hookSafeSchedule: [
      { tick: 1, qubit: 3 },
      { tick: 2, qubit: 4 },
      { tick: 3, qubit: 6 },
      { tick: 4, qubit: 7 },
    ],
    // Non-hook-safe (N-order: 3 -> 6 -> 4 -> 7; hook after tick 2 = {4, 7} vertical ∥ X_L)
    nonHookSafeSchedule: [
      { tick: 1, qubit: 3 },
      { tick: 2, qubit: 6 },
      { tick: 3, qubit: 4 },
      { tick: 4, qubit: 7 },
    ],
  },
  {
    id: 'X2',
    label: 'X_T',
    type: 'X',
    isBoundary: true,
    centerRow: -0.34,
    centerCol: 0.5,
    qubits: [0, 1],
    polygon: [
      [0, 0],
      [0, 1],
      [-0.52, 0.5],
    ],
    hookSafeSchedule: [
      { tick: 3, qubit: 0 },
      { tick: 4, qubit: 1 },
    ],
    nonHookSafeSchedule: [
      { tick: 2, qubit: 0 },
      { tick: 4, qubit: 1 },
    ],
  },
  {
    id: 'X3',
    label: 'X_B',
    type: 'X',
    isBoundary: true,
    centerRow: 2.34,
    centerCol: 1.5,
    qubits: [7, 8],
    polygon: [
      [2, 1],
      [2, 2],
      [2.52, 1.5],
    ],
    hookSafeSchedule: [
      { tick: 1, qubit: 7 },
      { tick: 2, qubit: 8 },
    ],
    nonHookSafeSchedule: [
      { tick: 1, qubit: 7 },
      { tick: 3, qubit: 8 },
    ],
  },
] as const;

/** Canonical representatives of logical X_L (vertical) and logical Z_L (horizontal). */
export const LOGICAL_X_REP: readonly number[] = [0, 3, 6]; // X0 X3 X6
export const LOGICAL_Z_REP: readonly number[] = [0, 1, 2]; // Z0 Z1 Z2

const Z_PLAQUETTES = SURFACE_D3_PLAQUETTES.filter((p) => p.type === 'Z');
const X_PLAQUETTES = SURFACE_D3_PLAQUETTES.filter((p) => p.type === 'X');

/** Converts a 9-qubit Pauli array into (xMask, zMask) 9-bit integers: X->(1,0), Z->(0,1), Y->(1,1). */
export function paulisToMasks(ops: readonly PauliOp[]): { xMask: number; zMask: number } {
  let xMask = 0;
  let zMask = 0;
  for (let i = 0; i < 9; i++) {
    const op = ops[i] ?? 'I';
    if (op === 'X' || op === 'Y') xMask |= 1 << i;
    if (op === 'Z' || op === 'Y') zMask |= 1 << i;
  }
  return { xMask, zMask };
}

/** Converts (xMask, zMask) 9-bit integers back into a 9-qubit Pauli array. */
export function masksToPaulis(xMask: number, zMask: number): PauliOp[] {
  const out: PauliOp[] = new Array(9);
  for (let i = 0; i < 9; i++) {
    const hasX = ((xMask >> i) & 1) !== 0;
    const hasZ = ((zMask >> i) & 1) !== 0;
    out[i] = hasX && hasZ ? 'Y' : hasX ? 'X' : hasZ ? 'Z' : 'I';
  }
  return out;
}

/** Multiplies two single-qubit Pauli operators modulo global phase {±1, ±i}. */
export function mulPauli(a: PauliOp, b: PauliOp): PauliOp {
  if (a === 'I') return b;
  if (b === 'I') return a;
  if (a === b) return 'I';
  if ((a === 'X' && b === 'Z') || (a === 'Z' && b === 'X')) return 'Y';
  if ((a === 'X' && b === 'Y') || (a === 'Y' && b === 'X')) return 'Z';
  return 'X';
}

export function popcount9(mask: number): number {
  let m = mask & 0x1ff;
  let c = 0;
  while (m) {
    m &= m - 1;
    c++;
  }
  return c;
}

function parityBit(mask: number): 0 | 1 {
  return (popcount9(mask) & 1) as 0 | 1;
}

function plaquetteMask(p: StabilizerPlaquette): number {
  let m = 0;
  for (const q of p.qubits) m |= 1 << q;
  return m;
}

const Z_STAB_MASKS = Z_PLAQUETTES.map(plaquetteMask);
const X_STAB_MASKS = X_PLAQUETTES.map(plaquetteMask);
const LOGICAL_X_MASK = LOGICAL_X_REP.reduce((acc, q) => acc | (1 << q), 0);
const LOGICAL_Z_MASK = LOGICAL_Z_REP.reduce((acc, q) => acc | (1 << q), 0);

/** Computes which Z-plaquettes (detecting X/Y) and X-plaquettes (detecting Z/Y) are lit (-1 eigenvalue). */
export interface SurfaceSyndrome {
  /** Plaquette ID -> eigenvalue (+1 or -1). */
  eigenvalues: Record<string, 1 | -1>;
  /** Lit Z-plaquette IDs (defects caused by X/Y errors). */
  zDefects: string[];
  /** Lit X-plaquette IDs (defects caused by Z/Y errors). */
  xDefects: string[];
  /** 4-bit syndrome bitmasks (bit i corresponds to Z_PLAQUETTES[i] or X_PLAQUETTES[i]). */
  zSyndromeBits: number;
  xSyndromeBits: number;
}

export function computeSurfaceSyndrome(errors: readonly PauliOp[]): SurfaceSyndrome {
  const { xMask, zMask } = paulisToMasks(errors);
  const eigenvalues: Record<string, 1 | -1> = {};
  const zDefects: string[] = [];
  const xDefects: string[] = [];
  let zSyndromeBits = 0;
  let xSyndromeBits = 0;

  // Z-stabilizers detect X-components (anticommute iff odd overlap with xMask)
  Z_PLAQUETTES.forEach((p, idx) => {
    const flipped = parityBit(xMask & Z_STAB_MASKS[idx]) === 1;
    eigenvalues[p.id] = flipped ? -1 : 1;
    if (flipped) {
      zDefects.push(p.id);
      zSyndromeBits |= 1 << idx;
    }
  });

  // X-stabilizers detect Z-components (anticommute iff odd overlap with zMask)
  X_PLAQUETTES.forEach((p, idx) => {
    const flipped = parityBit(zMask & X_STAB_MASKS[idx]) === 1;
    eigenvalues[p.id] = flipped ? -1 : 1;
    if (flipped) {
      xDefects.push(p.id);
      xSyndromeBits |= 1 << idx;
    }
  });

  return { eigenvalues, zDefects, xDefects, zSyndromeBits, xSyndromeBits };
}

/**
 * Computes the data-qubit hook error produced by a single mid-cycle ancilla fault
 * (occurring between CNOT tick 2 and CNOT tick 3) on a bulk weight-4 plaquette:
 * - On an X-plaquette (CNOT anc -> data), an ancilla X-fault propagates to X on ticks 3 & 4 data qubits.
 * - On a  Z-plaquette (CNOT data -> anc), an ancilla Z-fault propagates to Z on ticks 3 & 4 data qubits.
 */
export interface HookFaultInjection {
  plaquetteId: string;
  pauliType: 'X' | 'Z';
  propagatedQubits: [number, number];
  errors: PauliOp[];
  isParallelToLogical: boolean;
}

export function simulateAncillaHookFault(
  plaquetteId: string,
  scheduleMode: CnotScheduleMode
): HookFaultInjection {
  const plaq = SURFACE_D3_PLAQUETTES.find((p) => p.id === plaquetteId);
  if (!plaq || plaq.isBoundary) {
    throw new Error(`Hook fault injection requires a bulk weight-4 plaquette, got "${plaquetteId}"`);
  }
  const schedule = scheduleMode === 'hook-safe' ? plaq.hookSafeSchedule : plaq.nonHookSafeSchedule;
  // Fault occurs after tick 2 -> propagates onto the qubits coupled at ticks 3 and 4
  const afterMid = schedule.filter((s) => s.tick >= 3).map((s) => s.qubit);
  const qA = afterMid[0];
  const qB = afterMid[1];
  const errors: PauliOp[] = Array(9).fill('I');
  const pauliType: 'X' | 'Z' = plaq.type;
  errors[qA] = pauliType;
  errors[qB] = pauliType;

  // Check geometric orientation vs. logical operator orientation:
  // X_L is vertical (same column), Z_L is horizontal (same row)
  const nA = SURFACE_D3_DATA_QUBITS[qA];
  const nB = SURFACE_D3_DATA_QUBITS[qB];
  const isParallelToLogical =
    pauliType === 'X' ? nA.col === nB.col : nA.row === nB.row;

  return {
    plaquetteId,
    pauliType,
    propagatedQubits: [qA, qB],
    errors,
    isParallelToLogical,
  };
}

/**
 * MWPM matching path segment between two endpoints (plaquette centers or boundary anchors).
 */
export interface MwpmMatchingPath {
  /** Error sector being corrected: 'X' (matching Z-defects) or 'Z' (matching X-defects). */
  sector: 'X' | 'Z';
  /** Human-readable endpoint labels (e.g. 'Z₁ ↔ Top boundary' or 'Z₁ ↔ Z_R'). */
  fromLabel: string;
  toLabel: string;
  /** Polyline coordinates in (row, col) grid space passing through the recovery data qubits. */
  points: Array<[number, number]>;
  /** Data qubits along this matching path where recovery Pauli is applied. */
  qubits: number[];
}

export interface SurfaceDecodeResult {
  syndrome: SurfaceSyndrome;
  /** Minimum-weight CSS recovery operator R (9-qubit Pauli array). */
  recovery: PauliOp[];
  /** Residual operator R · E (9-qubit Pauli array, modulo global phase). */
  residual: PauliOp[];
  /** Exact MWPM defect-pairing paths for visual overlay. */
  matchingPaths: MwpmMatchingPath[];
  /** Whether R · E ∈ S (trivial homology class -> exact logical recovery). */
  isHomologicallyTrivial: boolean;
  /** Logical outcome after recovery: 'I_L' | 'X_L' | 'Z_L' | 'Y_L'. */
  logicalOutcome: 'I_L' | 'X_L' | 'Z_L' | 'Y_L';
  /** Exact stabilizer decomposition of R · E when R · E ∈ S (empty if R · E = I or logical error). */
  stabilizerDecomposition: string[];
  /** True when R ≠ E yet R · E ∈ S (degenerate homological equivalence!). */
  isDegenerateEquivalence: boolean;
}

/**
 * Graph edge descriptor for exact MWPM on the d = 3 Z-detector graph (for X recovery)
 * and X-detector graph (for Z recovery).
 */
interface DetectorEdge {
  qubit: number;
  u: string; // plaquette id
  v: string; // plaquette id or boundary id ('B_TOP' | 'B_BOT' | 'B_LEFT' | 'B_RIGHT')
}

const BOUNDARY_ANCHORS: Record<string, { label: string; point: (q: number) => [number, number] }> = {
  B_TOP: {
    label: 'Top X-boundary',
    point: (q) => [-0.46, SURFACE_D3_DATA_QUBITS[q].col],
  },
  B_BOT: {
    label: 'Bottom X-boundary',
    point: (q) => [2.46, SURFACE_D3_DATA_QUBITS[q].col],
  },
  B_LEFT: {
    label: 'Left Z-boundary',
    point: (q) => [SURFACE_D3_DATA_QUBITS[q].row, -0.46],
  },
  B_RIGHT: {
    label: 'Right Z-boundary',
    point: (q) => [SURFACE_D3_DATA_QUBITS[q].row, 2.46],
  },
};

const PLAQUETTE_BY_ID = new Map(SURFACE_D3_PLAQUETTES.map((p) => [p.id, p]));

// Z-detector graph edges (each data qubit connects 2 Z-plaquettes or 1 Z-plaquette to Top/Bottom boundary)
const Z_DETECTOR_EDGES: readonly DetectorEdge[] = [
  { qubit: 0, u: 'Z0', v: 'B_TOP' },
  { qubit: 1, u: 'Z0', v: 'B_TOP' },
  { qubit: 2, u: 'Z3', v: 'B_TOP' },
  { qubit: 3, u: 'Z0', v: 'Z2' },
  { qubit: 4, u: 'Z0', v: 'Z1' },
  { qubit: 5, u: 'Z1', v: 'Z3' },
  { qubit: 6, u: 'Z2', v: 'B_BOT' },
  { qubit: 7, u: 'Z1', v: 'B_BOT' },
  { qubit: 8, u: 'Z1', v: 'B_BOT' },
];

// X-detector graph edges (each data qubit connects 2 X-plaquettes or 1 X-plaquette to Left/Right boundary)
const X_DETECTOR_EDGES: readonly DetectorEdge[] = [
  { qubit: 0, u: 'X2', v: 'B_LEFT' },
  { qubit: 1, u: 'X2', v: 'X0' },
  { qubit: 2, u: 'X0', v: 'B_RIGHT' },
  { qubit: 3, u: 'X1', v: 'B_LEFT' },
  { qubit: 4, u: 'X0', v: 'X1' },
  { qubit: 5, u: 'X0', v: 'B_RIGHT' },
  { qubit: 6, u: 'X1', v: 'B_LEFT' },
  { qubit: 7, u: 'X1', v: 'X3' },
  { qubit: 8, u: 'X3', v: 'B_RIGHT' },
];

interface ShortestPathResult {
  weight: number;
  qubits: number[];
  targetNode: string;
}

/** BFS shortest path on the detector graph from `startId` to either `targetId` or any boundary node. */
function shortestDetectorPath(
  edges: readonly DetectorEdge[],
  startId: string,
  isTarget: (node: string) => boolean
): ShortestPathResult {
  const queue: Array<{ node: string; qubits: number[] }> = [{ node: startId, qubits: [] }];
  const visited = new Set<string>([startId]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.qubits.length > 0 && isTarget(cur.node)) {
      return { weight: cur.qubits.length, qubits: cur.qubits, targetNode: cur.node };
    }
    for (const e of edges) {
      let next: string | null = null;
      if (e.u === cur.node) next = e.v;
      else if (e.v === cur.node) next = e.u;
      if (next && !visited.has(next)) {
        visited.add(next);
        queue.push({ node: next, qubits: [...cur.qubits, e.qubit] });
      }
    }
  }
  return { weight: 99, qubits: [], targetNode: startId };
}

function buildPolyline(
  fromId: string,
  toId: string,
  qubits: number[]
): { fromLabel: string; toLabel: string; points: Array<[number, number]> } {
  const fromPlaq = PLAQUETTE_BY_ID.get(fromId);
  const toPlaq = PLAQUETTE_BY_ID.get(toId);
  const points: Array<[number, number]> = [];

  const fromLabel = fromPlaq ? fromPlaq.label : (BOUNDARY_ANCHORS[fromId]?.label ?? fromId);
  const toLabel = toPlaq ? toPlaq.label : (BOUNDARY_ANCHORS[toId]?.label ?? toId);

  if (fromPlaq) {
    points.push([fromPlaq.centerRow, fromPlaq.centerCol]);
  } else if (BOUNDARY_ANCHORS[fromId] && qubits.length > 0) {
    points.push(BOUNDARY_ANCHORS[fromId].point(qubits[0]));
  }

  for (const q of qubits) {
    const dq = SURFACE_D3_DATA_QUBITS[q];
    points.push([dq.row, dq.col]);
  }

  if (toPlaq) {
    points.push([toPlaq.centerRow, toPlaq.centerCol]);
  } else if (BOUNDARY_ANCHORS[toId] && qubits.length > 0) {
    points.push(BOUNDARY_ANCHORS[toId].point(qubits[qubits.length - 1]));
  }

  return { fromLabel, toLabel, points };
}

/**
 * Exact Minimum-Weight Perfect Matching (MWPM) over a small set of lit defects (≤ 4 vertices).
 * Each defect may be matched either to another defect or to its nearest appropriate boundary.
 */
function solveExactMwpm(
  defects: string[],
  edges: readonly DetectorEdge[],
  sector: 'X' | 'Z'
): { mask: number; paths: MwpmMatchingPath[] } {
  if (defects.length === 0) return { mask: 0, paths: [] };

  const isBoundary = (n: string) => n.startsWith('B_');

  type PairingPlan = { totalWeight: number; pairs: Array<{ from: string; to: string; qubits: number[] }> };

  function recurse(remaining: string[]): PairingPlan {
    if (remaining.length === 0) return { totalWeight: 0, pairs: [] };
    const [first, ...rest] = remaining;

    // Option A: match `first` to its nearest boundary
    const toBdry = shortestDetectorPath(edges, first, isBoundary);
    const subBdry = recurse(rest);
    let best: PairingPlan = {
      totalWeight: toBdry.weight + subBdry.totalWeight,
      pairs: [{ from: first, to: toBdry.targetNode, qubits: toBdry.qubits }, ...subBdry.pairs],
    };

    // Option B: match `first` with another defect `other`
    for (let i = 0; i < rest.length; i++) {
      const other = rest[i];
      const toOther = shortestDetectorPath(edges, first, (n) => n === other);
      const nextRemaining = rest.filter((_, idx) => idx !== i);
      const sub = recurse(nextRemaining);
      const w = toOther.weight + sub.totalWeight;
      if (w < best.totalWeight) {
        best = {
          totalWeight: w,
          pairs: [{ from: first, to: other, qubits: toOther.qubits }, ...sub.pairs],
        };
      }
    }
    return best;
  }

  const plan = recurse(defects);
  let mask = 0;
  const paths: MwpmMatchingPath[] = [];
  for (const seg of plan.pairs) {
    for (const q of seg.qubits) mask ^= 1 << q;
    const poly = buildPolyline(seg.from, seg.to, seg.qubits);
    paths.push({
      sector,
      fromLabel: poly.fromLabel,
      toLabel: poly.toLabel,
      points: poly.points,
      qubits: seg.qubits,
    });
  }
  return { mask, paths };
}

/** Finds the unique subset of stabilizer generators whose product equals `targetMask`, or null if not in S. */
function decomposeInStabilizerGroup(
  targetMask: number,
  stabMasks: readonly number[],
  plaquettes: readonly StabilizerPlaquette[]
): string[] | null {
  for (let subset = 0; subset < 1 << stabMasks.length; subset++) {
    let prod = 0;
    for (let i = 0; i < stabMasks.length; i++) {
      if ((subset >> i) & 1) prod ^= stabMasks[i];
    }
    if (prod === targetMask) {
      const names: string[] = [];
      for (let i = 0; i < stabMasks.length; i++) {
        if ((subset >> i) & 1) names.push(plaquettes[i].label);
      }
      return names;
    }
  }
  return null;
}

/**
 * Decodes an arbitrary 9-qubit Pauli error configuration on the d = 3 rotated surface code
 * using exact CSS MWPM matching, then checks homological equivalence R · E ∈ S.
 */
export function decodeSurfaceCodeD3(errors: readonly PauliOp[]): SurfaceDecodeResult {
  const syndrome = computeSurfaceSyndrome(errors);
  const { xMask: errX, zMask: errZ } = paulisToMasks(errors);

  const mwpmX = solveExactMwpm(syndrome.zDefects, Z_DETECTOR_EDGES, 'X');
  const mwpmZ = solveExactMwpm(syndrome.xDefects, X_DETECTOR_EDGES, 'Z');

  const recovery = masksToPaulis(mwpmX.mask, mwpmZ.mask);
  const resX = errX ^ mwpmX.mask;
  const resZ = errZ ^ mwpmZ.mask;
  const residual = masksToPaulis(resX, resZ);

  // Check commutation of residual R·E with canonical logical operators Z_L and X_L:
  // - resX anticommutes with Z_L => logical X_L flip!
  // - resZ anticommutes with X_L => logical Z_L flip!
  const logicalXFlipped = parityBit(resX & LOGICAL_Z_MASK) === 1;
  const logicalZFlipped = parityBit(resZ & LOGICAL_X_MASK) === 1;

  const logicalOutcome: 'I_L' | 'X_L' | 'Z_L' | 'Y_L' =
    logicalXFlipped && logicalZFlipped
      ? 'Y_L'
      : logicalXFlipped
        ? 'X_L'
        : logicalZFlipped
          ? 'Z_L'
          : 'I_L';

  const isHomologicallyTrivial = logicalOutcome === 'I_L';

  const stabilizerDecomposition: string[] = [];
  if (isHomologicallyTrivial) {
    const xDecomp = decomposeInStabilizerGroup(resX, X_STAB_MASKS, X_PLAQUETTES);
    const zDecomp = decomposeInStabilizerGroup(resZ, Z_STAB_MASKS, Z_PLAQUETTES);
    if (xDecomp) stabilizerDecomposition.push(...xDecomp);
    if (zDecomp) stabilizerDecomposition.push(...zDecomp);
  }

  const isDegenerateEquivalence = isHomologicallyTrivial && (resX !== 0 || resZ !== 0);

  return {
    syndrome,
    recovery,
    residual,
    matchingPaths: [...mwpmX.paths, ...mwpmZ.paths],
    isHomologicallyTrivial,
    logicalOutcome,
    stabilizerDecomposition,
    isDegenerateEquivalence,
  };
}

/** Verifies every algebraic invariant of the d = 3 rotated surface code (useful in unit tests). */
export function verifySurfaceCodeD3Algebra(): {
  allStabilizersCommute: boolean;
  logicalOperatorsCommuteWithStabilizers: boolean;
  logicalOperatorsAnticommute: boolean;
  exactDistanceX: number;
  exactDistanceZ: number;
  hookSafeTickCollisionFree: boolean;
  hookSafeCommutationPreserving: boolean;
} {
  // 1. All X- and Z-stabilizers commute
  let allStabilizersCommute = true;
  for (const xm of X_STAB_MASKS) {
    for (const zm of Z_STAB_MASKS) {
      if (parityBit(xm & zm) !== 0) allStabilizersCommute = false;
    }
  }

  // 2. Logical operators commute with all stabilizers & anticommute with each other
  const logicalOperatorsCommuteWithStabilizers =
    Z_STAB_MASKS.every((zm) => parityBit(LOGICAL_X_MASK & zm) === 0) &&
    X_STAB_MASKS.every((xm) => parityBit(LOGICAL_Z_MASK & xm) === 0);
  const logicalOperatorsAnticommute = parityBit(LOGICAL_X_MASK & LOGICAL_Z_MASK) === 1;

  // 3. Exhaustive search over all 512 X-strings and 512 Z-strings for exact code distance d_X, d_Z
  let exactDistanceX = 99;
  let exactDistanceZ = 99;
  for (let m = 1; m < 512; m++) {
    const w = popcount9(m);
    if (Z_STAB_MASKS.every((zm) => parityBit(m & zm) === 0)) {
      if (decomposeInStabilizerGroup(m, X_STAB_MASKS, X_PLAQUETTES) === null) {
        exactDistanceX = Math.min(exactDistanceX, w);
      }
    }
    if (X_STAB_MASKS.every((xm) => parityBit(m & xm) === 0)) {
      if (decomposeInStabilizerGroup(m, Z_STAB_MASKS, Z_PLAQUETTES) === null) {
        exactDistanceZ = Math.min(exactDistanceZ, w);
      }
    }
  }

  // 4. Verify hook-safe CNOT schedule has zero tick collisions & even X/Z overlap parity
  let hookSafeTickCollisionFree = true;
  for (const tick of [1, 2, 3, 4] as const) {
    const used = new Set<number>();
    for (const p of SURFACE_D3_PLAQUETTES) {
      for (const op of p.hookSafeSchedule) {
        if (op.tick === tick) {
          if (used.has(op.qubit)) hookSafeTickCollisionFree = false;
          used.add(op.qubit);
        }
      }
    }
  }

  let hookSafeCommutationPreserving = true;
  for (const xp of X_PLAQUETTES) {
    for (const zp of Z_PLAQUETTES) {
      const shared = xp.qubits.filter((q) => zp.qubits.includes(q));
      if (shared.length === 0) continue;
      let xBeforeZ = 0;
      for (const q of shared) {
        const tx = xp.hookSafeSchedule.find((s) => s.qubit === q)!.tick;
        const tz = zp.hookSafeSchedule.find((s) => s.qubit === q)!.tick;
        if (tx < tz) xBeforeZ++;
      }
      if ((xBeforeZ & 1) !== 0) hookSafeCommutationPreserving = false;
    }
  }

  return {
    allStabilizersCommute,
    logicalOperatorsCommuteWithStabilizers,
    logicalOperatorsAnticommute,
    exactDistanceX,
    exactDistanceZ,
    hookSafeTickCollisionFree,
    hookSafeCommutationPreserving,
  };
}
