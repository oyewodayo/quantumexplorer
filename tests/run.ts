import assert from 'node:assert';
import katex from 'katex';
import { C } from '../src/core/complex.ts';
import { Qubit } from '../src/core/qubit.ts';
import { GATES, rotationMatrix, type GateKey, type RotationAxis } from '../src/core/gates.ts';
import { TwoQubitState } from '../src/core/twoQubit.ts';
import { ThreeQubitState } from '../src/core/threeQubit.ts';
import { NQubitState } from '../src/core/nQubit.ts';
import { noiseCompute, noiseT2Eff, openQubitCompute, computeMarkovT2, simulateCircuitNoisy } from '../src/core/noise.ts';
import { interferenceIntensity, interferenceMaxIntensity } from '../src/core/interference.ts';
import { layoutMindmap } from '../src/core/mindmapLayout.ts';
import { MINDMAP_TREE, ROADMAP_LESSONS, ROADMAP_QUIZ } from '../src/content/roadmapContent.ts';
import { EXTRA_QUIZ_QUESTIONS, getQuestionsForLesson, LEARNING_TRACKS, computeTrackSummary } from '../src/content/learningData.ts';
import {
  BUILTIN_PROBLEM_SETS,
  encodeProblemSetParam,
  decodeProblemSetParam,
  encodeSingleChallengeParam,
  decodeSingleChallengeParam,
  gradeCircuitAgainstProblem,
  gradeSubmission,
  parseSubmissionJSON,
  exportGradesCSV,
} from '../src/core/classroom.ts';
import { ROUTES, getConceptSlugFromPath, getRouteByPath, tabToPath } from '../src/state/routes.ts';
import { ALL_CONCEPTS, CONCEPT_GROUPS, getConceptBySlug } from '../src/content/conceptsData.ts';
import { linkifyConceptsHtml } from '../src/content/conceptLinker.ts';
import { buildConceptBibTeX, linkifyReferenceHtml } from '../src/content/citationUtils.ts';
import enLocale from '../src/i18n/locales/en.ts';
import frLocale from '../src/i18n/locales/fr.ts';
import esLocale from '../src/i18n/locales/es.ts';
import { toOpenQASM, toQiskitPython, parseOpenQASM, encodeCircuitParam, decodeCircuitParam } from '../src/core/circuitExport.ts';
import {
  rydbergBlockadeRadiusUm,
  rydbergVShiftMHz,
  simulateRydbergCzGate,
} from '../src/core/rydberg.ts';
import {
  applyQftStatevector,
  simulateQpe,
  exactH2Spectrum,
  evaluateH2VqeEnergy,
  evaluateH2VqePoint,
  runVqeGradientDescent,
  H2_HAMILTONIAN_R075,
} from '../src/core/algorithms.ts';
import {
  parseDisplayedNumber,
  inferSliderScale,
  computeClampedRangeValue,
} from '../src/core/editableSliderVal.ts';
import { chshCorrelation, chshExpectation, TSIRELSON_BOUND } from '../src/core/chsh.ts';
import { runBb84Session } from '../src/core/bb84.ts';
import {
  encodeLogicalQubit,
  injectBitFlip,
  measureSyndrome,
  applyRecovery,
  stateFidelity,
  simulateLeakageInQec,
  simulateSyndromeCircuit,
  generateSyndromeQiskitCode,
  repetitionCodeIdealPL,
  repetitionCodeExactPL,
  findRepetitionBreakEvenThreshold,
  runRepetitionMonteCarlo,
  verifySurfaceCodeD3Algebra,
  decodeSurfaceCodeD3,
  simulateAncillaHookFault,
  type PauliOp,
} from '../src/core/qec.ts';
import { renderInlineMathHtml, hasInlineMath } from '../src/components/MathTex.tsx';
import { computeRamseySnapshot, getPulseTimes } from '../src/core/ramsey.ts';
import { computeRabiState, evaluateSweetSpot } from '../src/core/rabiSweetSpot.ts';
import { simulateTransmonDrag } from '../src/core/transmonDrag.ts';
import { findGroundOccupation, evaluatePsbReadout } from '../src/core/spinBlockade.ts';
import {
  answerQuizQuestion,
  clearQuizQuestion,
  completeMission,
  exportProgressJSON,
  getProgress,
  importProgressJSON,
  resetProgress,
} from '../src/state/progress.ts';
import { TunnelSolver, TUNNEL_N, type TunnelBarrier } from '../src/core/tunnelSolver.ts';
import { injectMetaAndBody, buildLlmsTxt } from '../scripts/prerender.ts';

// ─── TUNNEL SOLVER (src/core/tunnelSolver.ts) ─────────────────────────
const solver = new TunnelSolver();
let sliderHeightPct = 100, sliderWidthCells = 14;
const setSliderValues = (heightPct: number, widthCells: number) => {
  sliderHeightPct = heightPct;
  sliderWidthCells = widthCells;
};
let tunnelBarrier: TunnelBarrier | null = null;
const runBarrier = () => {
  tunnelBarrier = solver.buildBarrier(sliderHeightPct / 100, sliderWidthCells);
  return tunnelBarrier;
};
const tunnelLaunchWave = () => solver.launch();
const tunnelStep = () => solver.step();
const tunnelSplitProbs = () => solver.splitProbs(tunnelBarrier!);
const getPsi = () => ({ psiR: solver.psiR, psiI: solver.psiI });

let passed = 0;
function check(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  ok  - ${name}`);
  } catch (e) {
    console.error(`FAIL - ${name}`);
    console.error(`       ${(e as Error).message}`);
    process.exitCode = 1;
  }
}

function approxEqual(a: number, b: number, eps: number, msg: string) {
  assert.ok(Math.abs(a - b) < eps, `${msg}: expected ${a} ≈ ${b}`);
}

// ── Complex arithmetic ──────────────────────────────────────────────
check('C.polar/C.mag/C.arg round-trip', () => {
  const z = C.polar(2, Math.PI / 3);
  approxEqual(C.mag(z), 2, 1e-9, 'magnitude');
  approxEqual(C.arg(z), Math.PI / 3, 1e-9, 'argument');
});

check('C.mul multiplies magnitudes and adds arguments', () => {
  const a = C.polar(2, 0.4);
  const b = C.polar(3, 0.9);
  const p = C.mul(a, b);
  approxEqual(C.mag(p), 6, 1e-9, 'product magnitude');
  approxEqual(C.arg(p), 1.3, 1e-9, 'product argument');
});

// ── Qubit invariants ─────────────────────────────────────────────────
check('fresh Qubit starts at |0⟩', () => {
  const q = new Qubit();
  approxEqual(q.prob0(), 1, 1e-9, 'prob0');
  approxEqual(q.prob1(), 0, 1e-9, 'prob1');
  assert.strictEqual(q.getLabel(), '|0⟩');
});

check('normalization invariant holds after any gate sequence', () => {
  const gateKeys = Object.keys(GATES) as GateKey[];
  for (let trial = 0; trial < 200; trial++) {
    const q = new Qubit();
    const steps = 1 + Math.floor(Math.random() * 6);
    for (let i = 0; i < steps; i++) {
      const key = gateKeys[Math.floor(Math.random() * gateKeys.length)];
      q.applyGate(GATES[key].matrix);
    }
    approxEqual(q.prob0() + q.prob1(), 1, 1e-9, `trial ${trial}`);
  }
});

check('H creates an equal superposition', () => {
  const q = new Qubit();
  q.applyGate(GATES.H.matrix);
  approxEqual(q.prob0(), 0.5, 1e-9, 'prob0');
  approxEqual(q.prob1(), 0.5, 1e-9, 'prob1');
});

check('H is its own inverse (H·H = I)', () => {
  const q = new Qubit();
  q.applyGate(GATES.H.matrix);
  q.applyGate(GATES.H.matrix);
  approxEqual(q.prob0(), 1, 1e-9, 'prob0');
  approxEqual(q.prob1(), 0, 1e-9, 'prob1');
});

check('X flips |0⟩ to |1⟩', () => {
  const q = new Qubit();
  q.applyGate(GATES.X.matrix);
  approxEqual(q.prob0(), 0, 1e-9, 'prob0');
  approxEqual(q.prob1(), 1, 1e-9, 'prob1');
});

check('every standard gate matrix is unitary', () => {
  const conj = (z: { r: number; i: number }) => ({ r: z.r, i: -z.i });
  Object.entries(GATES).forEach(([name, gate]) => {
    const m = gate.matrix;
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        let sum = { r: 0, i: 0 };
        for (let k = 0; k < 2; k++) {
          sum = C.add(sum, C.mul(conj(m[k][i]), m[k][j]));
        }
        const expected = i === j ? 1 : 0;
        approxEqual(sum.r, expected, 1e-9, `${name} (M†M)[${i}][${j}].r`);
        approxEqual(sum.i, 0, 1e-9, `${name} (M†M)[${i}][${j}].i`);
      }
    }
  });
});

// ── Rotation gates ────────────────────────────────────────────────────
check('rotation gates are unitary for arbitrary angles', () => {
  const conj = (z: { r: number; i: number }) => ({ r: z.r, i: -z.i });
  (['X', 'Y', 'Z'] as RotationAxis[]).forEach((axis) => {
    [0, 33, 90, 180, 271, 360].forEach((angleDeg) => {
      const m = rotationMatrix(axis, angleDeg);
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          let sum = { r: 0, i: 0 };
          for (let k = 0; k < 2; k++) sum = C.add(sum, C.mul(conj(m[k][i]), m[k][j]));
          const expected = i === j ? 1 : 0;
          approxEqual(sum.r, expected, 1e-9, `R${axis}(${angleDeg}°) (M†M)[${i}][${j}].r`);
          approxEqual(sum.i, 0, 1e-9, `R${axis}(${angleDeg}°) (M†M)[${i}][${j}].i`);
        }
      }
    });
  });
});

check('Rx(360°) returns to the identity (up to global phase)', () => {
  const q = new Qubit();
  q.applyGate(rotationMatrix('X', 360));
  approxEqual(q.prob0(), 1, 1e-9, 'prob0');
  approxEqual(q.prob1(), 0, 1e-9, 'prob1');
});

// ── Two-qubit state / CNOT ────────────────────────────────────────────
check('fresh TwoQubitState starts at |00⟩', () => {
  const s = new TwoQubitState();
  approxEqual(s.prob(0), 1, 1e-9, 'prob(00)');
  approxEqual(s.prob(1) + s.prob(2) + s.prob(3), 0, 1e-9, 'other probs');
});

check('single-qubit gate on qubit 0 only touches that qubit (X on Q0: |00⟩ → |10⟩)', () => {
  const s = new TwoQubitState();
  s.applySingleQubitGate(0, GATES.X.matrix);
  approxEqual(s.prob(2), 1, 1e-9, 'prob(10)');
});

check('single-qubit gate on qubit 1 only touches that qubit (X on Q1: |00⟩ → |01⟩)', () => {
  const s = new TwoQubitState();
  s.applySingleQubitGate(1, GATES.X.matrix);
  approxEqual(s.prob(1), 1, 1e-9, 'prob(01)');
});

check('CNOT leaves |00⟩ unchanged (control is 0)', () => {
  const s = new TwoQubitState();
  s.applyCNOT(0, 1);
  approxEqual(s.prob(0), 1, 1e-9, 'prob(00)');
});

check('CNOT flips the target when the control is 1 (|10⟩ → |11⟩)', () => {
  const s = new TwoQubitState();
  s.applySingleQubitGate(0, GATES.X.matrix);
  s.applyCNOT(0, 1);
  approxEqual(s.prob(3), 1, 1e-9, 'prob(11)');
});

check('H on Q0 then CNOT Q0→Q1 builds the Bell state (|00⟩+|11⟩)/√2', () => {
  const s = new TwoQubitState();
  s.applySingleQubitGate(0, GATES.H.matrix);
  s.applyCNOT(0, 1);
  approxEqual(s.prob(0), 0.5, 1e-9, 'prob(00)');
  approxEqual(s.prob(3), 0.5, 1e-9, 'prob(11)');
  approxEqual(s.prob(1) + s.prob(2), 0, 1e-9, 'prob(01)+prob(10)');
});

check('TwoQubitState normalization invariant holds after any gate sequence', () => {
  const gateKeys = Object.keys(GATES) as GateKey[];
  for (let trial = 0; trial < 200; trial++) {
    const s = new TwoQubitState();
    const steps = 1 + Math.floor(Math.random() * 6);
    for (let i = 0; i < steps; i++) {
      if (Math.random() < 0.3) {
        const control = Math.random() < 0.5 ? 0 : 1;
        s.applyCNOT(control, 1 - control);
      } else {
        const key = gateKeys[Math.floor(Math.random() * gateKeys.length)];
        s.applySingleQubitGate(Math.random() < 0.5 ? 0 : 1, GATES[key].matrix);
      }
    }
    const total = s.prob(0) + s.prob(1) + s.prob(2) + s.prob(3);
    approxEqual(total, 1, 1e-9, `trial ${trial}`);
  }
});

// ─── THREE-QUBIT STATE / measureQubit() (Teleport) ─────────────────────
check('ThreeQubitState.measureQubit() collapses consistently and stays normalized', () => {
  for (let trial = 0; trial < 100; trial++) {
    const s = new ThreeQubitState();
    s.applySingleQubitGate(0, GATES.H.matrix);
    s.applySingleQubitGate(1, GATES.H.matrix);
    s.applyCNOT(1, 2);
    const outcome = s.measureQubit(1);
    for (let idx = 0; idx < 8; idx++) {
      const bit = (idx >> 1) & 1;
      if (bit !== outcome) approxEqual(s.prob(idx), 0, 1e-12, `idx ${idx} should be zeroed`);
    }
    const total = [0, 1, 2, 3, 4, 5, 6, 7].reduce((a, i) => a + s.prob(i), 0);
    approxEqual(total, 1, 1e-9, `trial ${trial} renormalized`);
  }
});

// ─── TWO-QUBIT STATE / measureQubit() (Superdense Coding) ──────────────
check('TwoQubitState.measureQubit() collapses consistently and stays normalized', () => {
  for (let trial = 0; trial < 100; trial++) {
    const s = new TwoQubitState();
    s.applySingleQubitGate(0, GATES.H.matrix);
    s.applyCNOT(0, 1);
    const outcome = s.measureQubit(0);
    for (let idx = 0; idx < 4; idx++) {
      const bit = (idx >> 1) & 1;
      if (bit !== outcome) approxEqual(s.prob(idx), 0, 1e-12, `idx ${idx} should be zeroed`);
    }
    approxEqual(s.prob(0) + s.prob(1) + s.prob(2) + s.prob(3), 1, 1e-9, `trial ${trial} renormalized`);
  }
});

// ─── TELEPORTATION PROTOCOL (Teleport tab) ──────────────────────────────
function forceMeasure3(state: ThreeQubitState, qubitIndex: number, outcome: 0 | 1) {
  const shift = 2 - qubitIndex;
  for (let idx = 0; idx < 8; idx++) {
    if (((idx >> shift) & 1) !== outcome) state.amps[idx] = { r: 0, i: 0 };
  }
  state._normalize();
}

function runTeleport(theta: number, phi: number, m0: 0 | 1, m1: 0 | 1) {
  const msg = new Qubit();
  msg.setState(theta, phi);
  const state = new ThreeQubitState();
  state.amps[0] = { ...msg.alpha };
  state.amps[4] = { ...msg.beta };
  state.applySingleQubitGate(1, GATES.H.matrix);
  state.applyCNOT(1, 2);
  state.applyCNOT(0, 1);
  state.applySingleQubitGate(0, GATES.H.matrix);
  forceMeasure3(state, 0, m0);
  forceMeasure3(state, 1, m1);
  if (m0 === 1) state.applySingleQubitGate(2, GATES.Z.matrix);
  if (m1 === 1) state.applySingleQubitGate(2, GATES.X.matrix);
  return { bloch: state.getSingleQubitBloch(2), expected: msg.getBloch() };
}

check('Teleportation reproduces the original message exactly, all 4 correction branches, 40 random states', () => {
  for (let trial = 0; trial < 40; trial++) {
    const theta = Math.random() * Math.PI;
    const phi = Math.random() * 2 * Math.PI;
    for (const m0 of [0, 1] as const) {
      for (const m1 of [0, 1] as const) {
        const { bloch, expected } = runTeleport(theta, phi, m0, m1);
        const dist = Math.hypot(bloch.x - expected.x, bloch.y - expected.y, bloch.z - expected.z);
        const tol = Math.min(theta, Math.PI - theta) < 0.01 ? 3e-3 : 1e-6;
        assert.ok(dist < tol, `trial ${trial} m0=${m0} m1=${m1}: distance ${dist} too large`);
      }
    }
  }
});

// ─── SUPERDENSE CODING PROTOCOL ─────────────────────────────────────────
check('Superdense coding decodes all 4 messages exactly, with probability 1', () => {
  for (const b0 of [0, 1]) {
    for (const b1 of [0, 1]) {
      const state = new TwoQubitState();
      state.applySingleQubitGate(0, GATES.H.matrix);
      state.applyCNOT(0, 1);
      if (b1 === 1) state.applySingleQubitGate(0, GATES.X.matrix);
      if (b0 === 1) state.applySingleQubitGate(0, GATES.Z.matrix);
      state.applyCNOT(0, 1);
      state.applySingleQubitGate(0, GATES.H.matrix);
      const expectedIdx = (b0 << 1) | b1;
      approxEqual(state.prob(expectedIdx), 1, 1e-9, `message (${b0},${b1}) -> index ${expectedIdx}`);
      for (let idx = 0; idx < 4; idx++) {
        if (idx !== expectedIdx) approxEqual(state.prob(idx), 0, 1e-9, `message (${b0},${b1}) leak into index ${idx}`);
      }
    }
  }
});

// ─── GROVER'S SEARCH ────────────────────────────────────────────────────
check('Grover oracle changes no probability, only phase, for all 4 possible marked items', () => {
  for (let target = 0; target < 4; target++) {
    const state = new TwoQubitState();
    state.applySingleQubitGate(0, GATES.H.matrix);
    state.applySingleQubitGate(1, GATES.H.matrix);
    const before = [0, 1, 2, 3].map((i) => state.prob(i));
    state.applyPhaseFlip(target);
    const after = [0, 1, 2, 3].map((i) => state.prob(i));
    before.forEach((p, i) => approxEqual(after[i], p, 1e-12, `target ${target}: prob(${i}) changed after oracle`));
  }
});

check('Grover diffusion (1 iteration, N=4) finds the marked item with probability 1, for all 4 possible targets', () => {
  for (let target = 0; target < 4; target++) {
    const state = new TwoQubitState();
    state.applySingleQubitGate(0, GATES.H.matrix);
    state.applySingleQubitGate(1, GATES.H.matrix);
    state.applyPhaseFlip(target);
    state.applySingleQubitGate(0, GATES.H.matrix);
    state.applySingleQubitGate(1, GATES.H.matrix);
    state.applyDiffusionReflect();
    state.applySingleQubitGate(0, GATES.H.matrix);
    state.applySingleQubitGate(1, GATES.H.matrix);
    approxEqual(state.prob(target), 1, 1e-9, `target ${target}: marked-item probability`);
    for (let idx = 0; idx < 4; idx++) {
      if (idx !== target) approxEqual(state.prob(idx), 0, 1e-9, `target ${target}: leak into index ${idx}`);
    }
  }
});

function runGroverN8(target: number, iterations: number) {
  const state = new ThreeQubitState();
  state.applySingleQubitGate(0, GATES.H.matrix);
  state.applySingleQubitGate(1, GATES.H.matrix);
  state.applySingleQubitGate(2, GATES.H.matrix);
  for (let k = 0; k < iterations; k++) {
    state.applyPhaseFlip(target);
    state.applySingleQubitGate(0, GATES.H.matrix);
    state.applySingleQubitGate(1, GATES.H.matrix);
    state.applySingleQubitGate(2, GATES.H.matrix);
    state.applyDiffusionReflect();
    state.applySingleQubitGate(0, GATES.H.matrix);
    state.applySingleQubitGate(1, GATES.H.matrix);
    state.applySingleQubitGate(2, GATES.H.matrix);
  }
  return state;
}

check('Grover oracle (N=8) changes no probability, only phase, for all 8 possible marked items', () => {
  for (let target = 0; target < 8; target++) {
    const state = new ThreeQubitState();
    state.applySingleQubitGate(0, GATES.H.matrix);
    state.applySingleQubitGate(1, GATES.H.matrix);
    state.applySingleQubitGate(2, GATES.H.matrix);
    const before = Array.from({ length: 8 }, (_, i) => state.prob(i));
    state.applyPhaseFlip(target);
    const after = Array.from({ length: 8 }, (_, i) => state.prob(i));
    before.forEach((p, i) => approxEqual(after[i], p, 1e-12, `target ${target}: prob(${i}) changed after oracle`));
  }
});

check('Grover diffusion (N=8) reaches its analytic peak of ~94.5% after 2 iterations, for all 8 possible targets, and a 3rd iteration overshoots', () => {
  for (let target = 0; target < 8; target++) {
    const p2 = runGroverN8(target, 2).prob(target);
    assert.ok(p2 > 0.94 && p2 < 0.95, `target ${target}: expected ~94.5% after 2 iterations, got ${(p2 * 100).toFixed(2)}%`);
  }
  const p3 = runGroverN8(0, 3).prob(0);
  assert.ok(p3 < 0.4, `target 0: expected a 3rd iteration to overshoot past the peak (<40%), got ${(p3 * 100).toFixed(2)}%`);
});

// ─── TUNNEL SOLVER ──────────────────────────────────────────────────────
check('Tunnel solver conserves probability to <0.3% over a full run', () => {
  setSliderValues(100, 14);
  runBarrier();
  tunnelLaunchWave();
  const { psiR, psiI } = getPsi();
  let normBefore = 0;
  for (let j = 0; j < TUNNEL_N; j++) normBefore += psiR[j] ** 2 + psiI[j] ** 2;
  for (let s = 0; s < 3200; s++) tunnelStep();
  let normAfter = 0;
  for (let j = 0; j < TUNNEL_N; j++) normAfter += psiR[j] ** 2 + psiI[j] ** 2;
  const drift = Math.abs(normAfter - normBefore) / normBefore;
  assert.ok(drift < 0.003, `norm drifted by ${(drift * 100).toFixed(3)}%, expected <0.3%`);
});

check('Tunnel transmission probability falls as the barrier grows relative to the packet energy', () => {
  const transmissionAt = (heightPct: number) => {
    setSliderValues(heightPct, 14);
    runBarrier();
    tunnelLaunchWave();
    for (let s = 0; s < 3200; s++) tunnelStep();
    return tunnelSplitProbs().pRight;
  };
  const atEqualEnergy = transmissionAt(100);
  const atHigherEnergy = transmissionAt(250);
  assert.ok(atEqualEnergy > 0.1, `expected noticeable tunneling at V0=E, got ${(atEqualEnergy * 100).toFixed(1)}%`);
  assert.ok(
    atHigherEnergy < atEqualEnergy,
    `raising the barrier should reduce transmission: ${(atHigherEnergy * 100).toFixed(2)}% vs ${(atEqualEnergy * 100).toFixed(2)}%`
  );
  assert.ok(atHigherEnergy < 0.02, `expected transmission near-zero at V0=2.5E, got ${(atHigherEnergy * 100).toFixed(2)}%`);
});

// ── Noise (T1/T2 decay) ─────────────────────────────────────────────
check('Noise: T2 is capped at 2*T1', () => {
  assert.strictEqual(noiseT2Eff(40, 200), 80);
  assert.strictEqual(noiseT2Eff(80, 60), 60);
});

check('Noise: equator state decays in x/y and z relaxes to +1', () => {
  const p = { x0: 1, y0: 0, z0: 0, t1: 80, t2: 60 };
  const start = noiseCompute(0, p);
  approxEqual(start.x, 1, 1e-12, 'x at t=0');
  approxEqual(start.z, 0, 1e-12, 'z at t=0');
  const late = noiseCompute(2000, p);
  approxEqual(late.x, 0, 1e-6, 'x at late time');
  approxEqual(late.z, 1, 1e-6, 'z at late time');
  approxEqual(noiseCompute(60, p).x, Math.exp(-1), 1e-12, 'x after one T2');
});

check('Open-qubit 5 mechanisms: T1, thermal p_th, pure dephasing T_phi, Hahn echo refocusing, and leakage norm', () => {
  const base = {
    x0: 1,
    y0: 0,
    z0: 0,
    t1: Infinity,
    pThermal: 0,
    tPhi: Infinity,
    t2Star: Infinity,
    echoTau: null as number | null,
    pLeakMax: 0,
    tLeak: 40,
    omega: 0,
  };

  // 1. T1-limited Markov T2 = 2*T1
  approxEqual(computeMarkovT2(50, Infinity), 100, 1e-9, 'T1-limited T2 = 2*T1');
  approxEqual(computeMarkovT2(50, 100), 50, 1e-9, '1/T2 = 1/100 + 1/100 => T2 = 50');

  // 2. Thermal excitation pulls |0> downward to z_eq = 1 - 2*p_th
  const thLate = openQubitCompute(2000, { ...base, x0: 0, z0: 1, t1: 40, pThermal: 0.25 });
  approxEqual(thLate.bloch.z, 0.5, 1e-6, 'thermal equilibrium z_eq');
  approxEqual(thLate.rho11, 0.25, 1e-6, 'thermal excited population');

  // 3. Pure dephasing leaves z unchanged while shrinking coherence
  const dep = openQubitCompute(50, { ...base, x0: 0.6, z0: 0.8, tPhi: 50 });
  approxEqual(dep.bloch.z, 0.8, 1e-12, 'pure dephasing preserves z');
  approxEqual(dep.bloch.x, 0.6 * Math.exp(-1), 1e-12, 'pure dephasing shrinks x');

  // 4. Inhomogeneous T2* Gaussian decay + Hahn spin echo refocuses at 2*tau
  const beforeEcho = openQubitCompute(40, { ...base, t2Star: 20, echoTau: 40 });
  const atEchoPeak = openQubitCompute(80, { ...base, t2Star: 20, echoTau: 40 });
  approxEqual(beforeEcho.bloch.x, Math.exp(-4), 1e-9, 'Gaussian decay at tau');
  approxEqual(atEchoPeak.bloch.x, 1, 1e-9, 'Hahn echo refocuses completely at 2*tau');

  // 5. Subspace leakage drains computational norm while conserving total 3-level probability
  const leaked = openQubitCompute(2000, { ...base, x0: 0, z0: -1, pLeakMax: 0.35, tLeak: 20 });
  approxEqual(leaked.pLeak, 0.35, 1e-6, 'asymptotic leakage');
  approxEqual(leaked.subspaceNorm, 0.65, 1e-6, 'subspace norm 1 - p_leak');
  approxEqual(leaked.rho00 + leaked.rho11 + leaked.pLeak, 1, 1e-9, '3-level probability conservation');
});

// ── Interference ────────────────────────────────────────────────────
check('Interference: coherent intensity spans [0,4]; single and which-path are flat', () => {
  const geo = { screenX: 400, sourceX: 100, y1: 90, y2: 110 };
  let lo = Infinity,
    hi = -Infinity;
  for (let y = 0; y < 200; y += 0.25) {
    const v = interferenceIntensity(y, geo, 'coherent', 6);
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  assert.ok(lo >= -1e-9 && hi <= 4 + 1e-9, 'range [' + lo + ', ' + hi + ']');
  assert.ok(lo < 0.1 && hi > 3.9, 'fringes should reach near 0 and near 4');
  assert.strictEqual(interferenceIntensity(50, geo, 'single', 6), 1);
  assert.strictEqual(interferenceIntensity(50, geo, 'which-path', 6), 2);
  assert.deepStrictEqual((['single', 'which-path', 'coherent'] as const).map(interferenceMaxIntensity), [1, 2, 4]);
});

// ── Home concept map layout and content ─────────────────────────────
check('Concept map: every top-level concept is placed, and expanding a branch adds its children', () => {
  const collapsed = layoutMindmap({ w: 1000, h: 540, expanded: new Set() });
  assert.strictEqual(collapsed.nodes.length, MINDMAP_TREE.length);
  const open = layoutMindmap({ w: 1000, h: 540, expanded: new Set(['qubit']) });
  assert.strictEqual(open.nodes.length, MINDMAP_TREE.length + 2);
  const rows = collapsed.nodes
    .filter((n) => n.x < collapsed.cx)
    .map((n) => n.y)
    .sort((a, b) => a - b);
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i] - rows[i - 1] >= 20, 'left column rows overlap');
});

check('Lessons: each quiz points at a real lesson and a valid correct option', () => {
  const ids = new Set(ROADMAP_LESSONS.map((l) => l.id));
  for (const q of ROADMAP_QUIZ) {
    assert.ok(ids.has(q.lessonId), 'quiz for unknown lesson ' + q.lessonId);
    assert.ok(q.correct >= 0 && q.correct < q.options.length, 'bad correct index for ' + q.lessonId);
  }
  for (const [lessonId, extras] of Object.entries(EXTRA_QUIZ_QUESTIONS)) {
    assert.ok(ids.has(lessonId), 'extra quiz for unknown lesson ' + lessonId);
    for (const q of extras) {
      assert.ok(q.correct >= 0 && q.correct < q.options.length, 'bad extra quiz correct index for ' + lessonId);
    }
  }
  assert.ok(getQuestionsForLesson('gates').length >= 3, 'gates lesson should have multi-question quiz');
  for (const track of LEARNING_TRACKS) {
    for (const id of track.lessonIds) assert.ok(ids.has(id), 'track references unknown lesson ' + id);
  }
});

check('SEO routes: every route has a unique slug and round-trips via getRouteByPath', () => {
  const slugs = new Set<string>();
  for (const r of ROUTES) {
    assert.ok(r.slug.length > 0 && !slugs.has(r.slug), 'duplicate or empty slug: ' + r.slug);
    slugs.add(r.slug);
    assert.strictEqual(getRouteByPath('/' + r.slug)?.tab, r.tab);
    assert.strictEqual(tabToPath(r.tab), '/' + r.slug);
  }
  // Legacy /important-concepts and nested /concepts/<slug> both resolve to concepts
  assert.strictEqual(getRouteByPath('/important-concepts')?.tab, 'important-concepts');
  assert.strictEqual(getRouteByPath('/concepts')?.tab, 'important-concepts');
  assert.strictEqual(getRouteByPath('/concepts/sweet-spots')?.tab, 'important-concepts');
  assert.strictEqual(getConceptSlugFromPath('/concepts/sweet-spots'), 'sweet-spots');
  assert.strictEqual(getConceptSlugFromPath('/concepts'), null);
});

check('Concepts data: every concept has a unique valid SEO slug and round-trips via getConceptBySlug', () => {
  assert.ok(ALL_CONCEPTS.length >= 75, `expected >= 75 concepts, got ${ALL_CONCEPTS.length}`);
  const seen = new Set<string>();
  for (const c of ALL_CONCEPTS) {
    assert.ok(/^[a-z0-9-]+$/.test(c.slug), `invalid concept slug: ${c.slug}`);
    assert.ok(!seen.has(c.slug), `duplicate concept slug: ${c.slug}`);
    seen.add(c.slug);
    assert.strictEqual(getConceptBySlug(c.slug)?.slug, c.slug);
  }
  assert.strictEqual(getConceptBySlug('pauli-spin-blockade')?.simTab, 'spinblockade');
  assert.strictEqual(getConceptBySlug('sweet-spots')?.simTab, 'sweetspot');
});

check('Circuit export: generates valid OpenQASM 2.0 and Qiskit Python for Bell & Toffoli circuits', () => {
  const qasm = toOpenQASM(2, [
    { type: 'single', qubit: 0, key: 'H' },
    { type: 'cnot', control: 0, target: 1 },
  ]);
  assert.ok(qasm.includes('OPENQASM 2.0;') && qasm.includes('h q[0];') && qasm.includes('cx q[0],q[1];'));
  const py = toQiskitPython(3, [{ type: 'toffoli', c1: 0, c2: 1, target: 2 }]);
  assert.ok(py.includes('QuantumCircuit(3, 3)') && py.includes('qc.ccx(0, 1, 2)'));
});

check('Progress store: tracks quiz mastery, retries, lab missions, and JSON export/import', () => {
  resetProgress();
  // Wrong answer should NOT mark lesson completed
  answerQuizQuestion('gates', 0, 2, false);
  assert.ok(!getProgress().completedLessons.includes('gates'), 'wrong answer should not mark lesson complete');
  // Retry clears answer
  clearQuizQuestion('gates', 0);
  assert.strictEqual(getProgress().quizHistory.gates, undefined);
  // Correct answer marks lesson completed
  answerQuizQuestion('gates', 0, 1, true);
  assert.ok(getProgress().completedLessons.includes('gates'));
  // Lab mission tracking
  completeMission('gates-plus');
  assert.ok(getProgress().completedMissions.includes('gates-plus'));
  // Export & import round-trip
  const backup = exportProgressJSON();
  resetProgress();
  assert.strictEqual(getProgress().completedLessons.length, 0);
  const res = importProgressJSON(backup);
  assert.ok(res.ok);
  assert.ok(getProgress().completedLessons.includes('gates'));
  assert.ok(getProgress().completedMissions.includes('gates-plus'));
  resetProgress();
});

check('LaTeX state formulas use proper fractions and never slash division', () => {
  const q = new Qubit();
  q.applyGate(GATES.H.matrix);
  assert.ok(q.getLatexFormula().includes('\\frac{|0\\rangle + |1\\rangle}{\\sqrt{2}}'));
  assert.ok(!q.getLatexFormula().includes('/'));

  const bell = new TwoQubitState();
  bell.applySingleQubitGate(0, GATES.H.matrix);
  bell.applyCNOT(0, 1);
  assert.strictEqual(bell.getLatexFormula(), '|\\psi\\rangle = \\frac{|00\\rangle + |11\\rangle}{\\sqrt{2}}');
  assert.ok(!bell.getLatexFormula().includes('/'));

  const ghz = new ThreeQubitState();
  ghz.applySingleQubitGate(0, GATES.H.matrix);
  ghz.applyCNOT(0, 1);
  ghz.applyCNOT(1, 2);
  assert.strictEqual(ghz.getLatexFormula(), '|\\psi\\rangle = \\frac{|000\\rangle + |111\\rangle}{\\sqrt{2}}');
  assert.ok(!ghz.getLatexFormula().includes('/'));
});

check('Circuit URL sharing: encodes and decodes 1Q, 2Q, 3Q, and legacy parameters', () => {
  const encoded2q = encodeCircuitParam('2q', [
    { type: 'single', qubit: 0, key: 'H' },
    { type: 'cnot', control: 0, target: 1 },
  ]);
  assert.strictEqual(encoded2q, '2q:H0,CX0-1');
  const decoded2q = decodeCircuitParam(encoded2q);
  assert.strictEqual(decoded2q?.mode, '2q');
  assert.strictEqual(decoded2q?.gates.length, 2);

  const encoded3q = encodeCircuitParam('3q', [
    { type: 'single', qubit: 0, key: 'X' },
    { type: 'toffoli', control1: 0, control2: 1, target: 2 },
  ]);
  const decoded3q = decodeCircuitParam(encoded3q);
  assert.strictEqual(decoded3q?.mode, '3q');
  assert.strictEqual(decoded3q?.gates[1].type, 'toffoli');

  const legacy = decodeCircuitParam('H,X,T');
  assert.strictEqual(legacy?.mode, '1q');
  assert.strictEqual(legacy?.gates.length, 3);
});

check('CHSH Bell Inequality: reaches Tsirelson bound 2√2 at optimal 45° angles', () => {
  approxEqual(chshCorrelation(0, 45), Math.SQRT1_2, 1e-9, 'E(0,45)');
  approxEqual(chshExpectation(0, 90, 45, 135), TSIRELSON_BOUND, 1e-9, 'Tsirelson S');
  approxEqual(chshExpectation(0, 90, 0, 90), 2, 1e-9, 'Aligned S = 2');
});

check('BB84 QKD: zero QBER without Eve, ~25% QBER under full intercept-resend', () => {
  const clean = runBb84Session(200, 0);
  assert.strictEqual(clean.errorCount, 0);
  assert.strictEqual(clean.qber, 0);
  const attacked = runBb84Session(1200, 1);
  assert.ok(attacked.qber > 0.18 && attacked.qber < 0.32, `expected ~25% QBER, got ${(attacked.qber * 100).toFixed(1)}%`);
});

check('3-Qubit Bit-Flip QEC: detects and recovers every single-qubit X flip with 100% fidelity', () => {
  const encoded = encodeLogicalQubit(Math.PI / 3, Math.PI / 4);
  for (const q of [0, 1, 2] as const) {
    const flipped = injectBitFlip(encoded, q);
    const syn = measureSyndrome(flipped);
    assert.strictEqual(syn.diagnosedQubit, q, `should diagnose flip on Q${q}`);
    const recovered = applyRecovery(flipped, syn.diagnosedQubit);
    approxEqual(stateFidelity(encoded, recovered), 1, 1e-9, `fidelity after recovering Q${q}`);
  }
  const cleanSyn = measureSyndrome(encoded);
  assert.strictEqual(cleanSyn.diagnosedQubit, null);
});

check('3-Qubit Bit-Flip QEC circuit preset: restores |i⟩ on Q0 across all 4 error branches with exact syndromes', () => {
  const cases: Array<{ err: 0 | 1 | 2 | null; expectedQ1Z: number; expectedQ2Z: number }> = [
    { err: null, expectedQ1Z: 1, expectedQ2Z: 1 }, // syndrome 00
    { err: 2, expectedQ1Z: 1, expectedQ2Z: -1 },   // syndrome 01
    { err: 1, expectedQ1Z: -1, expectedQ2Z: 1 },   // syndrome 10
    { err: 0, expectedQ1Z: -1, expectedQ2Z: -1 },  // syndrome 11
  ];
  for (const c of cases) {
    const st = new ThreeQubitState();
    st.applySingleQubitGate(0, GATES.H.matrix);
    st.applySingleQubitGate(0, GATES.S.matrix);
    st.applyCNOT(0, 1);
    st.applyCNOT(0, 2);
    if (c.err !== null) st.applySingleQubitGate(c.err, GATES.X.matrix);
    st.applyCNOT(0, 1);
    st.applyCNOT(0, 2);
    if (c.err === 0) {
      const beforeToffoli = st.getSingleQubitBloch(0);
      approxEqual(beforeToffoli.y, -1, 1e-9, 'Q0 should be flipped to |-i⟩ before Toffoli');
    }
    st.applyToffoli(1, 2, 0);
    const b0 = st.getSingleQubitBloch(0);
    const b1 = st.getSingleQubitBloch(1);
    const b2 = st.getSingleQubitBloch(2);
    approxEqual(b0.x, 0, 1e-9, `err=${c.err}: Q0 Bloch x`);
    approxEqual(b0.y, 1, 1e-9, `err=${c.err}: Q0 restored to |i⟩ (Bloch y = +1)`);
    approxEqual(b0.z, 0, 1e-9, `err=${c.err}: Q0 Bloch z`);
    approxEqual(b1.z, c.expectedQ1Z, 1e-9, `err=${c.err}: Q1 syndrome`);
    approxEqual(b2.z, c.expectedQ2Z, 1e-9, `err=${c.err}: Q2 syndrome`);
  }
});

check('3-Qubit Phase-Flip QEC circuit preset: restores |i⟩ on Q0 across all 4 Z-error branches and round-trips 14-gate URL', () => {
  const cases: Array<{ err: 0 | 1 | 2 | null; expectedQ1Z: number; expectedQ2Z: number }> = [
    { err: null, expectedQ1Z: 1, expectedQ2Z: 1 }, // syndrome 00
    { err: 2, expectedQ1Z: 1, expectedQ2Z: -1 },   // syndrome 01
    { err: 1, expectedQ1Z: -1, expectedQ2Z: 1 },   // syndrome 10
    { err: 0, expectedQ1Z: -1, expectedQ2Z: -1 },  // syndrome 11
  ];
  for (const c of cases) {
    const st = new ThreeQubitState();
    st.applySingleQubitGate(0, GATES.H.matrix);
    st.applySingleQubitGate(0, GATES.S.matrix);
    st.applyCNOT(0, 1);
    st.applyCNOT(0, 2);
    st.applySingleQubitGate(0, GATES.H.matrix);
    st.applySingleQubitGate(1, GATES.H.matrix);
    st.applySingleQubitGate(2, GATES.H.matrix);
    if (c.err !== null) st.applySingleQubitGate(c.err, GATES.Z.matrix);
    st.applySingleQubitGate(0, GATES.H.matrix);
    st.applySingleQubitGate(1, GATES.H.matrix);
    st.applySingleQubitGate(2, GATES.H.matrix);
    st.applyCNOT(0, 1);
    st.applyCNOT(0, 2);
    if (c.err === 0) {
      const beforeToffoli = st.getSingleQubitBloch(0);
      approxEqual(beforeToffoli.y, -1, 1e-9, 'Q0 should be flipped to |-i⟩ before Toffoli');
    }
    st.applyToffoli(1, 2, 0);
    const b0 = st.getSingleQubitBloch(0);
    const b1 = st.getSingleQubitBloch(1);
    const b2 = st.getSingleQubitBloch(2);
    approxEqual(b0.x, 0, 1e-9, `err=${c.err}: Q0 Bloch x`);
    approxEqual(b0.y, 1, 1e-9, `err=${c.err}: Q0 restored to |i⟩ (Bloch y = +1)`);
    approxEqual(b0.z, 0, 1e-9, `err=${c.err}: Q0 Bloch z`);
    approxEqual(b1.z, c.expectedQ1Z, 1e-9, `err=${c.err}: Q1 syndrome`);
    approxEqual(b2.z, c.expectedQ2Z, 1e-9, `err=${c.err}: Q2 syndrome`);
  }

  const encoded = encodeCircuitParam('3q', [
    { type: 'single', qubit: 0, key: 'H' },
    { type: 'single', qubit: 0, key: 'S' },
    { type: 'cnot', control: 0, target: 1 },
    { type: 'cnot', control: 0, target: 2 },
    { type: 'single', qubit: 0, key: 'H' },
    { type: 'single', qubit: 1, key: 'H' },
    { type: 'single', qubit: 2, key: 'H' },
    { type: 'single', qubit: 0, key: 'Z' },
    { type: 'single', qubit: 0, key: 'H' },
    { type: 'single', qubit: 1, key: 'H' },
    { type: 'single', qubit: 2, key: 'H' },
    { type: 'cnot', control: 0, target: 1 },
    { type: 'cnot', control: 0, target: 2 },
    { type: 'toffoli', control1: 1, control2: 2, target: 0 },
  ]);
  const decoded = decodeCircuitParam(encoded);
  assert.strictEqual(decoded?.mode, '3q');
  assert.strictEqual(decoded?.gates.length, 14);
  assert.strictEqual(decoded?.gates[13].type, 'toffoli');
});

check('QEC Leakage + LRU: uncorrected |2> leakage degrades |+> fidelity to 25%, while LRU restores 100%', () => {
  const rawLeak = simulateLeakageInQec(Math.PI / 2, 1, false, true);
  approxEqual(rawLeak.fidelity, 0.25, 1e-9, 'uncorrected leakage fidelity on |+>');
  approxEqual(rawLeak.residualLeakage, 0.5, 1e-9, 'residual leakage probability');
  const rescued = simulateLeakageInQec(Math.PI / 2, 1, true, true);
  approxEqual(rescued.fidelity, 1, 1e-9, 'LRU-rescued fidelity');
  approxEqual(rescued.residualLeakage, 0, 1e-9, 'LRU clears leakage');
});

check('5-Qubit Stabilizer & Syndrome Extraction Circuit: entangles/disentangles ancillas and restores 100% fidelity across all 4 errors', () => {
  const expected: Array<{ err: 0 | 1 | 2 | null; bits: [0 | 1, 0 | 1]; eig: [1 | -1, 1 | -1]; rec: string }> = [
    { err: null, bits: [0, 0], eig: [1, 1], rec: 'I' },
    { err: 0, bits: [1, 0], eig: [-1, 1], rec: 'X₁' },
    { err: 1, bits: [1, 1], eig: [-1, -1], rec: 'X₂' },
    { err: 2, bits: [0, 1], eig: [1, -1], rec: 'X₃' },
  ];

  for (const c of expected) {
    const steps = simulateSyndromeCircuit(Math.PI / 2, Math.PI / 3, c.err);
    assert.strictEqual(steps.length, 10, 'should have 10 steps (0..9)');

    // Normalization holds at every single step
    for (const s of steps) {
      let norm = 0;
      for (let i = 0; i < 32; i++) norm += s.state.prob(i);
      approxEqual(norm, 1, 1e-9, `err=${c.err} step=${s.step} norm`);
    }

    // Step 2: encoded fidelity = 1
    approxEqual(steps[2].dataFidelity, 1, 1e-9, `err=${c.err} encoded fidelity`);

    // Step 4: ancilla a1 temporarily entangles with superposition data (mixed Bloch length ~ 0)
    assert.ok(steps[4].blochLengths[3] < 0.05, `err=${c.err} step 4 a1 should be entangled`);
    assert.strictEqual(steps[4].ancillaEntangled, true);

    // Step 5: ancilla a1 completely disentangles to pure |m1>
    approxEqual(steps[5].blochLengths[3], 1, 1e-9, `err=${c.err} step 5 a1 disentangled`);

    // Step 6: ancilla a2 temporarily entangles, Step 7: disentangles cleanly
    assert.ok(steps[6].blochLengths[4] < 0.05, `err=${c.err} step 6 a2 should be entangled`);
    approxEqual(steps[7].blochLengths[4], 1, 1e-9, `err=${c.err} step 7 a2 disentangled`);
    assert.strictEqual(steps[7].ancillaEntangled, false);

    // Step 8: deterministic syndrome readout
    assert.deepStrictEqual(steps[8].measuredBits, c.bits);
    assert.deepStrictEqual(steps[8].syndromeEigenvalues, c.eig);

    // Step 9: conditional recovery restores 100% logical fidelity
    assert.strictEqual(steps[9].recoveryApplied, c.rec);
    approxEqual(steps[9].dataFidelity, 1, 1e-9, `err=${c.err} recovered fidelity`);
  }

  const py = generateSyndromeQiskitCode(Math.PI / 2, Math.PI / 2, 1);
  assert.ok(py.includes('QuantumRegister(3, "q")') && py.includes('QuantumRegister(2, "a")') && py.includes('qc.x(1)'));
});

check('3-Qubit Threshold & Monte Carlo: exact P_L(p) = 3p^2 - 2p^3, noisy threshold drop, and MC convergence', () => {
  for (const p of [0, 0.01, 0.1, 0.25, 0.5, 0.8, 1]) {
    const ideal = repetitionCodeIdealPL(p);
    const dp = repetitionCodeExactPL(p, 0, 0);
    approxEqual(dp, ideal, 1e-12, `exact DP equals 3p^2 - 2p^3 at p=${p}`);
  }
  approxEqual(repetitionCodeIdealPL(0.5), 0.5, 1e-12, 'exact break-even at p = 0.5');
  approxEqual(findRepetitionBreakEvenThreshold('code-capacity', 0), 0.5, 1e-9, 'code-capacity threshold = 0.5');

  const pThPhenom = findRepetitionBreakEvenThreshold('phenomenological', 1.0);
  const pThCircuit = findRepetitionBreakEvenThreshold('circuit-level', 0.5);
  approxEqual(pThPhenom, 1 - Math.SQRT1_2, 1e-9, 'phenomenological (γ=1) exact threshold = 1 - 1/√2');
  assert.ok(pThCircuit > 0.05 && pThCircuit < pThPhenom, `circuit-level threshold (${pThCircuit}) should be lower still`);

  // Verify Monte Carlo matches exact DP for all 3 models
  for (const model of ['code-capacity', 'phenomenological', 'circuit-level'] as const) {
    const mc = runRepetitionMonteCarlo(0.12, 15000, model, 0.5);
    const se = Math.sqrt((mc.exactLogicalRate * (1 - mc.exactLogicalRate)) / mc.trials);
    assert.ok(
      Math.abs(mc.empiricalLogicalRate - mc.exactLogicalRate) < Math.max(0.01, 4.5 * se),
      `${model} MC (${mc.empiricalLogicalRate.toFixed(4)}) should match exact (${mc.exactLogicalRate.toFixed(4)})`
    );
  }
});

check('d = 3 Rotated Surface Code ([[9, 1, 3]]): stabilizer algebra, exact distance 3, single-error recovery, and hook schedules', () => {
  const alg = verifySurfaceCodeD3Algebra();
  assert.strictEqual(alg.allStabilizersCommute, true, 'all X and Z stabilizers must commute');
  assert.strictEqual(alg.logicalOperatorsCommuteWithStabilizers, true, 'X_L and Z_L must commute with all stabilizers');
  assert.strictEqual(alg.logicalOperatorsAnticommute, true, 'X_L and Z_L must anticommute');
  assert.strictEqual(alg.exactDistanceX, 3, 'exact X distance must be 3');
  assert.strictEqual(alg.exactDistanceZ, 3, 'exact Z distance must be 3');
  assert.strictEqual(alg.hookSafeTickCollisionFree, true, 'hook-safe CNOT schedule must have zero tick collisions');
  assert.strictEqual(alg.hookSafeCommutationPreserving, true, 'hook-safe CNOT schedule must preserve X/Z commutation parity');

  // Every single-qubit X, Y, or Z error (27 cases) must decode with zero logical error
  for (let q = 0; q < 9; q++) {
    for (const op of ['X', 'Z', 'Y'] as const) {
      const errs: PauliOp[] = Array(9).fill('I');
      errs[q] = op;
      const res = decodeSurfaceCodeD3(errs);
      assert.strictEqual(res.isHomologicallyTrivial, true, `single error ${op}_${q} must recover homologically`);
      assert.strictEqual(res.logicalOutcome, 'I_L', `single error ${op}_${q} must yield I_L`);
    }
  }

  // Weight-2 error along a logical column (X0 X3) tricks MWPM into applying X6 -> logical X_L error
  const w2Fail: PauliOp[] = ['X', 'I', 'I', 'X', 'I', 'I', 'I', 'I', 'I'];
  assert.strictEqual(decodeSurfaceCodeD3(w2Fail).logicalOutcome, 'X_L', 'X0 X3 should cause logical X_L');

  // Hook-safe vs. non-hook-safe ancilla fault injection on ALL 4 bulk plaquettes
  for (const pid of ['Z0', 'Z1', 'X0', 'X1'] as const) {
    const safeHook = simulateAncillaHookFault(pid, 'hook-safe');
    assert.strictEqual(safeHook.isParallelToLogical, false, `${pid} hook-safe must be perpendicular to logical`);
    const safeDec = decodeSurfaceCodeD3(safeHook.errors);
    assert.strictEqual(safeDec.isHomologicallyTrivial, true, `${pid} hook-safe fault must be recovered (R·E ∈ S)`);
    assert.strictEqual(safeDec.logicalOutcome, 'I_L', `${pid} hook-safe must yield I_L`);

    const badHook = simulateAncillaHookFault(pid, 'non-hook-safe');
    assert.strictEqual(badHook.isParallelToLogical, true, `${pid} non-hook-safe must be parallel to logical`);
    const badDec = decodeSurfaceCodeD3(badHook.errors);
    assert.strictEqual(badDec.isHomologicallyTrivial, false, `${pid} non-hook-safe fault must cause logical error`);
    const expectedLogical = pid.startsWith('X') ? 'X_L' : 'Z_L';
    assert.strictEqual(badDec.logicalOutcome, expectedLogical, `${pid} non-hook-safe must yield ${expectedLogical}`);
  }
});

check('Ramsey & Dynamical Decoupling: Hahn echo refocuses quasi-static Gaussian dephasing, CPMG-8 beats drifting bath', () => {
  assert.deepStrictEqual(getPulseTimes('hahn', 100), [50]);
  assert.strictEqual(getPulseTimes('cpmg8', 100).length, 8);
  const freeEnd = computeRamseySnapshot(100, {
    t2Star: 18,
    t2Markov: Infinity,
    totalTime: 100,
    sequence: 'ramsey',
    driftFreq: 0,
    ensembleSize: 21,
  });
  const hahnEnd = computeRamseySnapshot(100, {
    t2Star: 18,
    t2Markov: Infinity,
    totalTime: 100,
    sequence: 'hahn',
    driftFreq: 0,
    ensembleSize: 21,
  });
  assert.ok(freeEnd.coherence < 0.2, `free Ramsey should dephase (<0.2), got ${freeEnd.coherence}`);
  approxEqual(hahnEnd.coherence, 1, 1e-6, 'Hahn echo should refocus static bath to 1');

  const hahnDrift = computeRamseySnapshot(100, {
    t2Star: 18,
    t2Markov: Infinity,
    totalTime: 100,
    sequence: 'hahn',
    driftFreq: 0.05,
    ensembleSize: 21,
  });
  const cpmgDrift = computeRamseySnapshot(100, {
    t2Star: 18,
    t2Markov: Infinity,
    totalTime: 100,
    sequence: 'cpmg8',
    driftFreq: 0.05,
    ensembleSize: 21,
  });
  assert.ok(
    cpmgDrift.coherence > hahnDrift.coherence,
    `CPMG-8 (${cpmgDrift.coherence.toFixed(3)}) should beat Hahn echo (${hahnDrift.coherence.toFixed(3)}) under bath drift`
  );
});

check('Rabi Control & Sweet Spot: resonant pi-pulse flips |0> to |1>, and sweet spot zeroes first-order noise', () => {
  const piState = computeRabiState(20, { omegaMHz: 25, detuningMHz: 0 });
  approxEqual(piState.p1, 1, 1e-9, 'resonant pi pulse flips |0> -> |1>');
  const offRes = computeRabiState(20, { omegaMHz: 25, detuningMHz: 25 });
  assert.ok(offRes.maxPopulation < 0.51, 'detuned Rabi contrast drops to 50% at Delta = Omega');

  const ssParams = { baseFreqGHz: 5.0, gapGHz: 0.42, leverGHz: 0.95, noiseRms: 0.045 };
  const atSweet = evaluateSweetSpot(0, ssParams);
  const away = evaluateSweetSpot(1.25, ssParams);
  approxEqual(atSweet.firstDeriv, 0, 1e-12, 'first derivative vanishes at sweet spot');
  approxEqual(atSweet.firstOrderJitterMHz, 0, 1e-12, 'first-order jitter vanishes at sweet spot');
  assert.ok(atSweet.t2StarUs > 10 * away.t2StarUs, 'sweet spot boosts T2* by >10x');
});

check('3-Level Transmon & DRAG: conserves 3-level probability and DRAG suppresses fast-pulse |2> leakage', () => {
  const noDrag = simulateTransmonDrag({
    gateDurationNs: 8,
    anharmonicityMHz: -220,
    dragEnabled: false,
    dragLambda: 0,
  });
  const withDrag = simulateTransmonDrag({
    gateDurationNs: 8,
    anharmonicityMHz: -220,
    dragEnabled: true,
    dragLambda: 0.5,
  });
  approxEqual(noDrag.finalP0 + noDrag.finalP1 + noDrag.finalLeakage, 1, 1e-5, 'no-DRAG 3-level norm');
  approxEqual(withDrag.finalP0 + withDrag.finalP1 + withDrag.finalLeakage, 1, 1e-5, 'DRAG 3-level norm');
  assert.ok(noDrag.finalLeakage > 0.02, `expected noticeable fast-gate leakage, got ${noDrag.finalLeakage}`);
  assert.ok(
    withDrag.finalLeakage < noDrag.finalLeakage * 0.25,
    `DRAG should strongly suppress leakage: ${withDrag.finalLeakage} vs ${noDrag.finalLeakage}`
  );
});

check('Double Quantum Dot & Pauli Spin Blockade: honeycomb occupations and Singlet vs. Triplet contrast at 1.5 K', () => {
  const occ11 = findGroundOccupation(1.0, 1.0, 0.25);
  assert.deepStrictEqual([occ11.n1, occ11.n2], [1, 1]);
  const occ02 = findGroundOccupation(0.2, 2.0, 0.25);
  assert.deepStrictEqual([occ02.n1, occ02.n2], [0, 2]);

  const baseDqd = {
    ng1: 0.48,
    ng2: 1.78,
    mutualCoupling: 0.28,
    singletTripletMeV: 1.2,
    temperatureK: 1.5,
    cotunnelingLeak: 0.02,
  };
  const singlet = evaluatePsbReadout({ ...baseDqd, spinState: 'singlet' });
  const triplet = evaluatePsbReadout({ ...baseDqd, spinState: 'triplet' });
  assert.strictEqual(singlet.regime, 'psb-window');
  assert.ok(singlet.currentSignal > 0.85, `Singlet should tunnel freely, got ${singlet.currentSignal}`);
  assert.ok(triplet.currentSignal < 0.15, `Triplet should be Pauli blocked, got ${triplet.currentSignal}`);
  assert.ok(singlet.readoutContrast > 0.7, `High PSB contrast expected at 1.5 K, got ${singlet.readoutContrast}`);
});

check('All 105 concepts include formal definitions, keyPoints, and valid Wikipedia cross-links', () => {
  assert.strictEqual(ALL_CONCEPTS.length, 105, `expected 105 concepts, got ${ALL_CONCEPTS.length}`);
  assert.strictEqual(getConceptBySlug('knill-laflamme-conditions')?.simTab, 'qec');
  assert.strictEqual(getConceptBySlug('eastin-knill-theorem')?.simTab, 'qec');
  assert.strictEqual(getConceptBySlug('threshold-theorem')?.simTab, 'qec');
  assert.strictEqual(getConceptBySlug('kraus-operators')?.simTab, 'noise');
  assert.strictEqual(getConceptBySlug('magic-state-distillation')?.simTab, 'qec');
  assert.strictEqual(getConceptBySlug('hook-errors')?.simTab, 'qec');
  assert.strictEqual(getConceptBySlug('five-qubit-code-and-hamming-bound')?.simTab, 'qec');
  assert.strictEqual(getConceptBySlug('clifford-group-and-gottesman-knill')?.simTab, 'gates');
  assert.strictEqual(getConceptBySlug('code-switching-and-gauge-fixing')?.simTab, 'qec');
  assert.strictEqual(getConceptBySlug('biased-noise-and-bosonic-codes')?.simTab, 'qec');
  for (const c of ALL_CONCEPTS) {
    assert.ok(c.definition.length >= 60, `concept ${c.slug} definition too short`);
    assert.ok(c.bodyDefault.length >= 120, `concept ${c.slug} bodyDefault too short`);
    assert.ok(c.keyPoints.length >= 2, `concept ${c.slug} needs at least 2 keyPoints`);
    if (c.formula) {
      assert.doesNotThrow(
        () => katex.renderToString(c.formula!, { displayMode: true, throwOnError: true, strict: false }),
        `concept ${c.slug} has invalid KaTeX formula: ${c.formula}`
      );
    }
    assert.ok(c.lastReviewed, `concept ${c.slug} must have a lastReviewed ISO date`);
    assert.match(c.lastReviewed!, /^\d{4}-\d{2}-\d{2}$/, `concept ${c.slug} lastReviewed must be YYYY-MM-DD`);
    assert.ok(
      c.references && c.references.length >= 2,
      `concept ${c.slug} must have at least 2 verified primary references`
    );
    for (const ref of c.references!) {
      assert.ok(ref.trim().length >= 20, `concept ${c.slug} has overly short reference: ${ref}`);
      assert.ok(
        /(doi:10\.|arXiv:|https:\/\/)/i.test(ref),
        `concept ${c.slug} reference must include a DOI, arXiv ID, or HTTPS URL: ${ref}`
      );
    }
  }

  // Cross-linker links referenced concepts once, never self-links, and skips KaTeX math spans
  const sample =
    'Wave-particle duality relates to superposition, superposition again, and <span class="math-tex">entanglement</span> plus entanglement.';
  const linked = linkifyConceptsHtml(sample, 'wave-particle-duality', new Set());
  assert.ok(!linked.includes('href="/concepts/wave-particle-duality"'), 'must never self-link');
  assert.strictEqual(
    (linked.match(/href="\/concepts\/superposition"/g) ?? []).length,
    1,
    'must link each target concept only once (first occurrence)'
  );
  assert.ok(
    linked.includes('<span class="math-tex">entanglement</span>'),
    'must not inject links inside KaTeX math spans'
  );
  assert.strictEqual(
    (linked.match(/href="\/concepts\/quantum-entanglement"/g) ?? []).length,
    1,
    'must still link entanglement in normal prose after math span'
  );

  // FTQC alias cross-linking checks
  const ftqcLinked = linkifyConceptsHtml(
    'Bitwise gates cannot beat Eastin–Knill, so Magic State Distillation and hook errors matter.',
    'surface-code',
    new Set()
  );
  assert.ok(ftqcLinked.includes('href="/concepts/transversal-gates"'), 'bitwise gates links to transversal-gates');
  assert.ok(ftqcLinked.includes('href="/concepts/magic-state-distillation"'), 'magic state distillation links to dedicated concept');
  assert.ok(ftqcLinked.includes('href="/concepts/hook-errors"'), 'hook errors links to hook-errors');

  // Citation auto-linking & BibTeX generation checks
  const doiLinked = linkifyReferenceHtml(
    'B. Eastin & E. Knill, "Restrictions," Phys. Rev. Lett. 102, 110502 (2009), doi:10.1103/PhysRevLett.102.110502.'
  );
  assert.ok(
    doiLinked.includes('<a href="https://doi.org/10.1103/PhysRevLett.102.110502" target="_blank" rel="noopener noreferrer" class="concept-ref-link">doi:10.1103/PhysRevLett.102.110502</a>.'),
    'must auto-link doi: cleanly and preserve trailing period'
  );
  const arxivLinked = linkifyReferenceHtml('D. Gottesman, Ph.D. Thesis (1997), arXiv:quant-ph/9705052.');
  assert.ok(
    arxivLinked.includes('href="https://arxiv.org/abs/quant-ph/9705052"'),
    'must auto-link arXiv: identifiers cleanly'
  );
  const httpsLinked = linkifyReferenceHtml('See https://quantumexplorer.co/concepts/surface-code, and <script>bad</script>.');
  assert.ok(httpsLinked.includes('href="https://quantumexplorer.co/concepts/surface-code"'), 'must auto-link https:// URLs');
  assert.ok(!httpsLinked.includes('<script>'), 'must HTML-escape unsafe tags in references');

  const bib = buildConceptBibTeX(getConceptBySlug('surface-code')!);
  assert.ok(bib.startsWith('@misc{quantumexplorer_surface_code,'), 'BibTeX key should match slug');
  assert.ok(bib.includes('author       = {{Quantum Explorer}}'), 'BibTeX should attribute the platform, not an individual');
  assert.ok(bib.includes('url          = {https://quantumexplorer.co/concepts/surface-code}'), 'BibTeX must include canonical URL');
  assert.ok(bib.includes('Last reviewed: 2026-12-03'), 'BibTeX must include lastReviewed date');
});

check('renderInlineMathHtml formats physics subscripts cleanly without touching HTML tags or URLs', () => {
  const sample =
    '<strong>Thermal (p_th = 18%):</strong> e<sup>−ħω/k_BT</sup> pulls to z_eq = 1 − 2p_th, T_φ, T₂,echo, p_leak, ∂ω_q/∂δ = 0, Ω_Q(t) = −(λ/α) dΩ_I/dt, E_ST, U_m⋯U_2U_1|ψ_A⟩, <a href="https://example.com/a_b" data-x_y="p_th">link</a>';
  const rendered = renderInlineMathHtml(sample);
  assert.ok(rendered.includes('p<sub>th</sub> = 18%'), 'p_th subscript');
  assert.ok(rendered.includes('e<sup>−ħω/k<sub>B</sub>T</sup>'), 'k_BT inside sup');
  assert.ok(rendered.includes('z<sub>eq</sub> = 1 − 2p<sub>th</sub>'), 'z_eq and 2p_th');
  assert.ok(rendered.includes('T<sub>φ</sub>'), 'T_φ subscript');
  assert.ok(rendered.includes('T<sub>2,echo</sub>'), 'T₂,echo subscript');
  assert.ok(rendered.includes('p<sub>leak</sub>'), 'p_leak subscript');
  assert.ok(rendered.includes('∂ω<sub>q</sub>/∂δ = 0'), 'ω_q subscript');
  assert.ok(rendered.includes('Ω<sub>Q</sub>(t) = −(λ/α) dΩ<sub>I</sub>/dt'), 'Ω_Q and dΩ_I');
  assert.ok(rendered.includes('E<sub>ST</sub>'), 'E_ST subscript');
  assert.ok(rendered.includes('U<sub>m</sub>⋯U<sub>2</sub>U<sub>1</sub>|ψ<sub>A</sub>⟩'), 'chained U_2U_1 and ψ_A');
  assert.ok(rendered.includes('href="https://example.com/a_b" data-x_y="p_th"'), 'must preserve URLs and HTML attributes');
  assert.strictEqual(hasInlineMath('Plain sentence with no math.'), false);
  assert.strictEqual(hasInlineMath('Check p_th and T_φ here.'), true);

  // Verify extended subscripts & superscripts (ket subscripts, hatted bases, arrows, nested powers)
  const ext = renderInlineMathHtml(
    '⟨ψ_ideal|ρ|ψ_ideal⟩, |Ψ⟩_AB, |+⟩_L, Ĥ_rot, P̂_L, Γ_↑/Γ_↓, U^(2^k), |+⟩^⊗m, O(log^c(1/ε)), q_anc, E_FCI, p_out'
  );
  assert.ok(!/[_^]/.test(ext.replace(/<[^>]+>/g, '')), `Rendered inline math must have zero raw _ or ^: ${ext}`);

  // Sweep EVERY concept, lesson, quiz, and built-in classroom problem to guarantee zero leaked _ or ^
  const stripHtmlAndKatex = (html: string) =>
    html
      .replace(/<span class="math-tex">[\s\S]*?<\/span>/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/https?:\/\/\S+/g, '');

  const checkClean = (label: string, raw: string) => {
    const out = stripHtmlAndKatex(renderInlineMathHtml(raw));
    const leaked = out.match(/[A-Za-z0-9α-ωΑ-ΩψφρΩΔτλ⟩\u0302][_^][A-Za-z0-9α-ωΑ-Ωφπδω↑↓⊗({]/g);
    assert.strictEqual(leaked, null, `Unrendered math token(s) ${leaked?.join(', ')} in ${label}: "${out.slice(0, 140)}"`);
  };

  for (const c of ALL_CONCEPTS) {
    checkClean(`concept:${c.slug}:title`, c.titleDefault);
    checkClean(`concept:${c.slug}:def`, c.definition);
    checkClean(`concept:${c.slug}:body`, c.bodyDefault);
    c.keyPoints.forEach((kp, i) => checkClean(`concept:${c.slug}:kp${i}`, kp));
  }
  for (const l of ROADMAP_LESSONS) {
    checkClean(`lesson:${l.id}`, l.body);
  }
  for (const q of ROADMAP_QUIZ) {
    checkClean(`quiz:${q.lessonId}:q`, q.q);
    q.options.forEach((o, i) => checkClean(`quiz:${q.lessonId}:opt${i}`, o));
    checkClean(`quiz:${q.lessonId}:exp`, q.explanation);
  }
  for (const [lid, list] of Object.entries(EXTRA_QUIZ_QUESTIONS)) {
    list.forEach((q, qi) => {
      checkClean(`extraQuiz:${lid}[${qi}]:q`, q.q);
      q.options.forEach((o, i) => checkClean(`extraQuiz:${lid}[${qi}]:opt${i}`, o));
      checkClean(`extraQuiz:${lid}[${qi}]:exp`, q.explanation);
    });
  }
  for (const ps of BUILTIN_PROBLEM_SETS) {
    ps.problems.forEach((p) => {
      checkClean(`pset:${ps.id}:${p.id}:title`, p.title);
      checkClean(`pset:${ps.id}:${p.id}:prompt`, p.prompt);
      if (p.hint) checkClean(`pset:${ps.id}:${p.id}:hint`, p.hint);
    });
  }
});

check('prerender injectMetaAndBody replaces #root on Vite-built HTML and buildLlmsTxt lists all routes & concepts', () => {
  const viteBuiltSample = `<!doctype html>
<html lang="en">
  <head>
    <title>Old</title>
    <meta name="description" content="Old desc" />
    <link rel="canonical" href="https://quantumexplorer.co/" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://quantumexplorer.co/" />
    <meta property="og:title" content="Old" />
    <meta property="og:description" content="Old desc" />
    <meta name="twitter:url" content="https://quantumexplorer.co/" />
    <meta name="twitter:title" content="Old" />
    <meta name="twitter:description" content="Old desc" />
    <script type="application/ld+json">{"old":true}</script>
    <script type="module" crossorigin src="/assets/index-abc.js"></script>
  </head>
  <body>
    <div id="root">
      <main class="seo-fallback"><h1>Homepage Stub</h1></main>
    </div>
  </body>
</html>`;

  const rendered = injectMetaAndBody(viteBuiltSample, {
    title: 'Wave–Particle Duality · Quantum Explorer',
    description: 'Costs $0 and shows $$\\psi$$ cleanly.',
    canonicalUrl: 'https://quantumexplorer.co/concepts/wave-particle-duality',
    ogType: 'article',
    jsonLd: '{"@type":"Article"}',
    bodyHtml: '<main class="seo-fallback"><h1>Wave–Particle Duality</h1><p>Price $0, formula $$E=hf$$.</p></main>',
  });

  assert.ok(rendered.includes('<h1>Wave–Particle Duality</h1>'), 'must inject prerendered body HTML');
  assert.ok(!rendered.includes('<h1>Homepage Stub</h1>'), 'must replace old homepage stub');
  assert.ok(rendered.includes('Price $0, formula $$E=hf$$.'), 'must preserve $ and $$ sequences literally');
  assert.ok(
    rendered.includes('<link rel="canonical" href="https://quantumexplorer.co/concepts/wave-particle-duality" />'),
    'must update canonical URL'
  );
  assert.throws(
    () =>
      injectMetaAndBody(viteBuiltSample.replace('<div id="root">', '<div id="missing">'), {
        title: 'T',
        description: 'D',
        canonicalUrl: 'https://quantumexplorer.co/x',
        jsonLd: '{}',
        bodyHtml: '<main></main>',
      }),
    /Prerender failed/,
    'must throw instead of silently skipping broken #root replacement'
  );

  const llms = buildLlmsTxt();
  assert.ok(llms.startsWith('# Quantum Explorer\n'), 'llms.txt should start with H1 title');
  for (const r of ROUTES) {
    assert.ok(llms.includes(`https://quantumexplorer.co/${r.slug}`), `llms.txt missing route /${r.slug}`);
  }
  for (const c of ALL_CONCEPTS) {
    assert.ok(
      llms.includes(`https://quantumexplorer.co/concepts/${c.slug}`),
      `llms.txt missing concept /concepts/${c.slug}`
    );
  }
});

check('i18n parity & coverage: en/fr/es share identical keys and cover all 105 concepts at 100%', () => {
  function flattenLocale(obj: Record<string, unknown>, prefix = ''): Map<string, unknown> {
    const out = new Map<string, unknown>();
    for (const [k, v] of Object.entries(obj)) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const [subK, subV] of flattenLocale(v as Record<string, unknown>, key)) {
          out.set(subK, subV);
        }
      } else {
        out.set(key, v);
      }
    }
    return out;
  }

  const enMap = flattenLocale(enLocale as unknown as Record<string, unknown>);
  const frMap = flattenLocale(frLocale as unknown as Record<string, unknown>);
  const esMap = flattenLocale(esLocale as unknown as Record<string, unknown>);

  const missingFr = [...enMap.keys()].filter((k) => !frMap.has(k));
  const missingEs = [...enMap.keys()].filter((k) => !esMap.has(k));
  const extraFr = [...frMap.keys()].filter((k) => !enMap.has(k));
  const extraEs = [...esMap.keys()].filter((k) => !enMap.has(k));

  const frPct = (((enMap.size - missingFr.length) / enMap.size) * 100).toFixed(1);
  const esPct = (((enMap.size - missingEs.length) / enMap.size) * 100).toFixed(1);
  console.log(
    `        i18n coverage: en=${enMap.size}/${enMap.size} (100.0%), fr=${enMap.size - missingFr.length}/${enMap.size} (${frPct}%), es=${enMap.size - missingEs.length}/${enMap.size} (${esPct}%)`
  );

  assert.strictEqual(missingFr.length, 0, `fr.ts missing ${missingFr.length} keys: ${missingFr.slice(0, 10).join(', ')}`);
  assert.strictEqual(missingEs.length, 0, `es.ts missing ${missingEs.length} keys: ${missingEs.slice(0, 10).join(', ')}`);
  assert.strictEqual(extraFr.length, 0, `fr.ts has ${extraFr.length} orphaned keys: ${extraFr.join(', ')}`);
  assert.strictEqual(extraEs.length, 0, `es.ts has ${extraEs.length} orphaned keys: ${extraEs.join(', ')}`);

  // Every concept group title, concept title, and concept body key must exist in all 3 locales
  for (const g of CONCEPT_GROUPS) {
    assert.ok(enMap.has(g.groupKey), `en.ts missing groupKey ${g.groupKey}`);
    assert.ok(frMap.has(g.groupKey), `fr.ts missing groupKey ${g.groupKey}`);
    assert.ok(esMap.has(g.groupKey), `es.ts missing groupKey ${g.groupKey}`);
  }
  for (const c of ALL_CONCEPTS) {
    for (const key of [c.titleKey, c.bodyKey]) {
      assert.ok(enMap.has(key), `en.ts missing concept key ${key}`);
      assert.ok(frMap.has(key), `fr.ts missing concept key ${key}`);
      assert.ok(esMap.has(key), `es.ts missing concept key ${key}`);
    }
  }
});

check('OpenQASM 2.0 importer: round-trips 1Q–12Q circuits cleanly and rejects invalid gates or >12 qubits', () => {
  const bellQasm = toOpenQASM(2, [
    { type: 'single', qubit: 0, key: 'H' },
    { type: 'cnot', control: 0, target: 1 },
  ]);
  const parsedBell = parseOpenQASM(bellQasm);
  assert.strictEqual(parsedBell.ok, true);
  assert.strictEqual(parsedBell.numQubits, 2);
  assert.strictEqual(parsedBell.gates.length, 2);
  assert.deepStrictEqual(parsedBell.gates[1], { type: 'cnot', control: 0, target: 1 });

  const ccxQasm = 'OPENQASM 2.0;\nqreg r[3];\n// comment\nx r[0];\nx r[1];\nccx r[0], r[1], r[2];';
  const parsedCcx = parseOpenQASM(ccxQasm);
  assert.strictEqual(parsedCcx.ok, true);
  assert.strictEqual(parsedCcx.numQubits, 3);
  assert.strictEqual(parsedCcx.gates[2].type, 'toffoli');

  const tooBig = parseOpenQASM('OPENQASM 2.0; qreg q[13]; h q[0];');
  assert.strictEqual(tooBig.ok, false);
  const badGate = parseOpenQASM('OPENQASM 2.0; qreg q[1]; rx(1.5) q[0];');
  assert.strictEqual(badGate.ok, false);
});

check('Noisy circuit density-matrix simulator: exact ideal limit, T1 decay, trace conservation, and fidelity drop', () => {
  const bellGates = [
    { type: 'single' as const, qubit: 0, key: 'H' as const },
    { type: 'cnot' as const, control: 0, target: 1 },
  ];
  const ideal = simulateCircuitNoisy(2, bellGates, { t1Us: Infinity, t2Us: Infinity, depol2q: 0 });
  approxEqual(ideal.fidelity, 1, 1e-12, 'noiseless Bell fidelity');
  approxEqual(ideal.purity, 1, 1e-12, 'noiseless Bell purity');
  approxEqual(ideal.tvd, 0, 1e-12, 'noiseless TVD');
  approxEqual(ideal.noisyProbs[0], 0.5, 1e-12, 'Bell P(00)');
  approxEqual(ideal.noisyProbs[3], 0.5, 1e-12, 'Bell P(11)');

  const noisy = simulateCircuitNoisy(2, bellGates, { t1Us: 30, t2Us: 20, depol2q: 0.05 });
  const probSum = noisy.noisyProbs.reduce((a, b) => a + b, 0);
  approxEqual(probSum, 1, 1e-12, 'noisy probabilities conserve trace = 1');
  assert.ok(noisy.fidelity > 0.8 && noisy.fidelity < 0.99, `noisy Bell fidelity (${noisy.fidelity}) in realistic range`);
  assert.ok(noisy.purity > 0.25 && noisy.purity < 1, `noisy purity (${noisy.purity}) strictly mixed`);

  // Exact single-qubit T1 amplitude damping verification: X gate of duration 1 us with T1 = 10 us -> P(|1>) = e^(-0.1)
  const t1Check = simulateCircuitNoisy(1, [{ type: 'single', qubit: 0, key: 'X' }], {
    t1Us: 10,
    t2Us: 20,
    depol2q: 0,
    depol1q: 0,
    gate1qUs: 1,
  });
  approxEqual(t1Check.noisyProbs[1], Math.exp(-0.1), 1e-12, 'exact T1 decay P(|1>) = exp(-dt/T1)');
});

check('Neutral-Atom Rydberg simulator: exact V(R_b) = ħΩ, high-fidelity CZ inside R_b, and blockade failure beyond R_b', () => {
  const rabi = 4.0;
  const rb = rydbergBlockadeRadiusUm(rabi);
  approxEqual(rydbergVShiftMHz(rb), rabi, 1e-9, 'V(R_b) must equal ħΩ exactly');

  const strong = simulateRydbergCzGate({ distanceUm: 4.0, rabiMHz: rabi });
  assert.strictEqual(strong.isBlockaded, true);
  assert.ok(strong.czFidelity > 0.99, `strong blockade CZ fidelity (${strong.czFidelity}) must exceed 99%`);
  assert.ok(strong.peakDoubleExcitation < 0.01, `strong blockade P(|rr>) (${strong.peakDoubleExcitation}) must be < 1%`);
  approxEqual(strong.entanglingPhaseRad, Math.PI, 0.15, 'controlled phase near π under strong blockade');

  const broken = simulateRydbergCzGate({ distanceUm: 12.0, rabiMHz: rabi });
  assert.strictEqual(broken.isBlockaded, false);
  assert.ok(broken.peakDoubleExcitation > 0.9, `beyond R_b, P(|rr>) (${broken.peakDoubleExcitation}) should surge > 90%`);
  assert.ok(broken.czFidelity < 0.35, `beyond R_b, CZ fidelity (${broken.czFidelity}) should collapse`);
});

check('QFT/QPE & 2-Qubit H₂ VQE: QFT unitarity, exact QPE phase recovery, parameter-shift gradients, and FCI convergence', () => {
  // 1. QFT†(QFT(|ψ>)) = |ψ>
  const init = [
    { r: 0.5, i: 0 },
    { r: 0, i: 0.5 },
    { r: -0.5, i: 0 },
    { r: 0, i: -0.5 },
    { r: 0, i: 0 },
    { r: 0, i: 0 },
    { r: 0, i: 0 },
    { r: 0, i: 0 },
  ];
  const roundTrip = applyQftStatevector(applyQftStatevector(init, false), true);
  for (let i = 0; i < 8; i++) {
    approxEqual(roundTrip[i].r, init[i].r, 1e-11, `QFT roundtrip re[${i}]`);
    approxEqual(roundTrip[i].i, init[i].i, 1e-11, `QFT roundtrip im[${i}]`);
  }

  // 2. Exact QPE on dyadic phases (1/8, 1/4, 5/8) and non-dyadic (1/3)
  for (const phi of [0.125, 0.25, 0.625]) {
    const qpe = simulateQpe(3, phi);
    approxEqual(qpe.estimatedPhase, phi, 1e-12, `QPE exact phase ${phi}`);
    approxEqual(qpe.peakProbability, 1, 1e-12, `QPE deterministic peak for ${phi}`);
  }
  const qpeThird = simulateQpe(4, 1 / 3);
  assert.ok(qpeThird.peakProbability > 4 / (Math.PI * Math.PI), 'non-dyadic QPE peak exceeds 4/π² lower bound');
  assert.ok(qpeThird.phaseError <= 1 / 32 + 1e-9, '4-qubit QPE resolves 1/3 within 1/32');

  // 3. Exact H₂ VQE ground state, parameter-shift gradient check, convergence, and noise plateau
  const spec = exactH2Spectrum();
  approxEqual(spec.groundEnergyHa, -1.1456, 5e-4, 'H2 STO-3G R=0.75A FCI ground energy');
  approxEqual(spec.hartreeFockEnergyHa, -1.1246, 5e-4, 'H2 Hartree-Fock energy');

  const pt = evaluateH2VqePoint(0.7, -0.4, 0);
  const eps = 1e-6;
  const fd1 = (evaluateH2VqeEnergy(0.7 + eps, -0.4, 0) - evaluateH2VqeEnergy(0.7 - eps, -0.4, 0)) / (2 * eps);
  const fd2 = (evaluateH2VqeEnergy(0.7, -0.4 + eps, 0) - evaluateH2VqeEnergy(0.7, -0.4 - eps, 0)) / (2 * eps);
  approxEqual(pt.gradient[0], fd1, 1e-7, 'exact parameter-shift dE/dθ1 matches finite diff');
  approxEqual(pt.gradient[1], fd2, 1e-7, 'exact parameter-shift dE/dθ2 matches finite diff');

  const traj = runVqeGradientDescent(1.6, 1.1, 30, 0.45, 0);
  const finalE = traj[traj.length - 1].energyHa;
  assert.ok(
    Math.abs(finalE - spec.groundEnergyHa) < H2_HAMILTONIAN_R075.chemicalAccuracyHa,
    `VQE gradient descent (${finalE.toFixed(5)} Ha) should reach chemical accuracy of ${spec.groundEnergyHa.toFixed(5)} Ha`
  );

  // Noise-induced plateau scales gradient norm by exact factor (1 - λ)
  const ptNoisy = evaluateH2VqePoint(0.7, -0.4, 0.7);
  approxEqual(ptNoisy.gradNorm, 0.3 * pt.gradNorm, 1e-12, '70% depolarizing noise scales gradient by 0.30');
});

check('Editable slider readout parser: accurately maps direct, scaled, negative, and radian-degree sliders', () => {
  // 1. Direct 1:1 slider ("165 µs")
  const p1 = parseDisplayedNumber('165 µs');
  assert.strictEqual(p1?.num, 165);
  const s1 = inferSliderScale({ min: 5, max: 300, step: 1, value: 165 }, '165 µs');
  assert.strictEqual(s1, 1);
  assert.strictEqual(computeClampedRangeValue(210, { min: 5, max: 300, step: 1, value: 165 }, s1), 210);
  assert.strictEqual(computeClampedRangeValue(999, { min: 5, max: 300, step: 1, value: 165 }, s1), 300);

  // 2. Scaled decimal slider ("1.8%" on 0..150, scale 10)
  const s2 = inferSliderScale({ min: 0, max: 150, step: 1, value: 18, dataScale: '10' }, '1.8%');
  assert.strictEqual(s2, 10);
  assert.strictEqual(computeClampedRangeValue(4.5, { min: 0, max: 150, step: 1, value: 18 }, s2), 45);

  // 3. Negative Unicode minus ("−220 MHz" on -350..-140 step 10)
  const p3 = parseDisplayedNumber('−220 MHz');
  assert.strictEqual(p3?.num, -220);
  assert.strictEqual(computeClampedRangeValue(-263, { min: -350, max: -140, step: 10, value: -220 }, 1), -260);

  // 4. Radian-encoded angle slider displaying degrees ("90°" on 0..314)
  const s4 = inferSliderScale({ min: 0, max: 314, step: 1, value: 157 }, '90°');
  approxEqual(s4, (100 * Math.PI) / 180, 1e-9, 'radian-to-degree scale');
  assert.strictEqual(computeClampedRangeValue(45, { min: 0, max: 314, step: 1, value: 157 }, s4), 79);
});

check('Dynamic N-Qubit Statevector (1–6Q): exact 3Q parity, 4Q/6Q GHZ, 4Q Half Adder, and 5Q Bit-Flip Syndrome', () => {
  // 1. Bit-for-bit agreement with ThreeQubitState on nontrivial circuit
  const s3 = new ThreeQubitState();
  const sn3 = new NQubitState(3);
  for (const st of [s3, sn3]) {
    st.applySingleQubitGate(0, GATES.H.matrix);
    st.applySingleQubitGate(0, GATES.S.matrix);
    st.applyCNOT(0, 1);
    st.applySingleQubitGate(2, GATES.T.matrix);
    st.applyToffoli(0, 1, 2);
  }
  for (let i = 0; i < 8; i++) {
    approxEqual(sn3.amps[i].r, s3.amps[i].r, 1e-12, `3Q amp re[${i}]`);
    approxEqual(sn3.amps[i].i, s3.amps[i].i, 1e-12, `3Q amp im[${i}]`);
  }
  for (let q = 0; q < 3; q++) {
    const bRef = s3.getSingleQubitBloch(q);
    const bN = sn3.getSingleQubitBloch(q);
    approxEqual(bN.x, bRef.x, 1e-12, `3Q bloch x Q${q}`);
    approxEqual(bN.y, bRef.y, 1e-12, `3Q bloch y Q${q}`);
    approxEqual(bN.z, bRef.z, 1e-12, `3Q bloch z Q${q}`);
  }

  // 2. 4Q Half Adder (A=1, B=1 -> Sum Q2=0, Carry Q3=1 -> |1101⟩ = index 13)
  const ha4 = new NQubitState(4);
  ha4.applySingleQubitGate(0, GATES.X.matrix);
  ha4.applySingleQubitGate(1, GATES.X.matrix);
  ha4.applyCNOT(0, 2);
  ha4.applyCNOT(1, 2);
  ha4.applyToffoli(0, 1, 3);
  approxEqual(ha4.prob(0b1101), 1, 1e-12, '4Q Half Adder 1+1 -> |1101⟩');

  // 3. 5Q Bit-Flip Stabilizer Syndrome Extraction (X error on Q1 -> ancillas Q3=1, Q4=1)
  const syn5 = new NQubitState(5);
  syn5.applySingleQubitGate(0, GATES.H.matrix);
  syn5.applyCNOT(0, 1);
  syn5.applyCNOT(0, 2);
  syn5.applySingleQubitGate(1, GATES.X.matrix);
  syn5.applyCNOT(0, 3);
  syn5.applyCNOT(1, 3);
  syn5.applyCNOT(1, 4);
  syn5.applyCNOT(2, 4);
  approxEqual(syn5.prob(0b01011), 0.5, 1e-12, '5Q syndrome branch |01011⟩');
  approxEqual(syn5.prob(0b10111), 0.5, 1e-12, '5Q syndrome branch |10111⟩');
  approxEqual(syn5.getSingleQubitBloch(3).z, -1, 1e-12, '5Q ancilla Q3 = |1⟩');
  approxEqual(syn5.getSingleQubitBloch(4).z, -1, 1e-12, '5Q ancilla Q4 = |1⟩');

  // 4. 6Q GHZ State (64-dim Hilbert space, maximally entangled)
  const ghz6 = new NQubitState(6);
  ghz6.applySingleQubitGate(0, GATES.H.matrix);
  for (let q = 0; q < 5; q++) ghz6.applyCNOT(q, q + 1);
  approxEqual(ghz6.prob(0), 0.5, 1e-12, '6Q GHZ P(|000000⟩)');
  approxEqual(ghz6.prob(63), 0.5, 1e-12, '6Q GHZ P(|111111⟩)');
  for (let q = 0; q < 6; q++) {
    const b = ghz6.getSingleQubitBloch(q);
    approxEqual(Math.hypot(b.x, b.y, b.z), 0, 1e-12, `6Q GHZ Q${q} maximally mixed`);
  }

  // 5. 12Q GHZ State (4,096-dim Hilbert space) & out-of-range Bloch safety guard
  const ghz12 = new NQubitState(12);
  ghz12.applySingleQubitGate(0, GATES.H.matrix);
  for (let q = 0; q < 11; q++) ghz12.applyCNOT(q, q + 1);
  approxEqual(ghz12.prob(0), 0.5, 1e-12, '12Q GHZ P(|0...0⟩)');
  approxEqual(ghz12.prob(4095), 0.5, 1e-12, '12Q GHZ P(|1...1⟩)');
  approxEqual(Math.hypot(ghz12.getSingleQubitBloch(11).x, ghz12.getSingleQubitBloch(11).y, ghz12.getSingleQubitBloch(11).z), 0, 1e-12, '12Q GHZ Q11 mixed');
  const safeOob = ghz6.getSingleQubitBloch(99);
  assert.strictEqual(safeOob.z, 1, 'out-of-range getSingleQubitBloch never throws');
});

check('Dynamic 4Q–12Q OpenQASM 2.0, URL Codec, and Exact Density-Matrix Noisy Simulation', () => {
  // 1. OpenQASM 2.0 5Q syndrome + 12Q GHZ round-trip and >12Q rejection
  const qasm5 = [
    'OPENQASM 2.0;',
    'include "qelib1.inc";',
    'qreg q[5];',
    'h q[0];',
    'cx q[0], q[1];',
    'cx q[0], q[2];',
    'x q[1];',
    'cx q[0], q[3];',
    'cx q[1], q[3];',
    'cx q[1], q[4];',
    'cx q[2], q[4];',
  ].join('\n');
  const parsed5 = parseOpenQASM(qasm5);
  assert.strictEqual(parsed5.ok, true);
  assert.strictEqual(parsed5.numQubits, 5);
  assert.strictEqual(parsed5.gates.length, 8);
  const reExported5 = toOpenQASM(parsed5.numQubits, parsed5.gates);
  assert.ok(reExported5.includes('qreg q[5];') && reExported5.includes('cx q[2],q[4];'));

  const qasm12 = [
    'OPENQASM 2.0;',
    'include "qelib1.inc";',
    'qreg q[12];',
    'h q[0];',
    'cx q[0], q[11];',
    'ccx q[0], q[10], q[11];',
  ].join('\n');
  const parsed12 = parseOpenQASM(qasm12);
  assert.strictEqual(parsed12.ok, true);
  assert.strictEqual(parsed12.numQubits, 12);
  assert.strictEqual(parsed12.gates.length, 3);

  const tooBig = parseOpenQASM('OPENQASM 2.0; qreg q[13]; h q[0];');
  assert.strictEqual(tooBig.ok, false, '13-qubit OpenQASM should be rejected cleanly');

  // 2. URL param encode/decode round-trip for 12Q with multi-digit qubit indices
  const encoded12 = encodeCircuitParam('12q', parsed12.gates);
  const decoded12 = decodeCircuitParam(encoded12);
  assert.strictEqual(decoded12?.mode, '12q');
  assert.strictEqual(decoded12?.gates.length, 3);
  assert.strictEqual(decoded12?.gates[2].type, 'toffoli');

  // 3. URL param encode/decode round-trip for 6Q with Toffoli & exact 6Q density-matrix noisy simulation
  const gates6 = [
    { type: 'single' as const, qubit: 0, key: 'H' as const },
    { type: 'cnot' as const, control: 0, target: 1 },
    { type: 'cnot' as const, control: 1, target: 2 },
    { type: 'cnot' as const, control: 2, target: 3 },
    { type: 'cnot' as const, control: 3, target: 4 },
    { type: 'cnot' as const, control: 4, target: 5 },
    { type: 'toffoli' as const, control1: 3, control2: 4, target: 5 },
  ];
  const encoded6 = encodeCircuitParam('6q', gates6);
  const decoded6 = decodeCircuitParam(encoded6);
  assert.strictEqual(decoded6?.mode, '6q');
  assert.strictEqual(decoded6?.gates.length, 7);
  assert.strictEqual(decoded6?.gates[6].type, 'toffoli');

  // 3. Exact 6Q density-matrix simulation: noiseless limit & realistic NISQ noise
  const ghz6Gates = gates6.slice(0, 6);
  const ideal6 = simulateCircuitNoisy(6, ghz6Gates, { t1Us: Infinity, t2Us: Infinity, depol2q: 0 });
  approxEqual(ideal6.fidelity, 1, 1e-10, 'noiseless 6Q GHZ fidelity = 1');
  approxEqual(ideal6.purity, 1, 1e-10, 'noiseless 6Q GHZ purity = 1');
  approxEqual(ideal6.tvd, 0, 1e-10, 'noiseless 6Q GHZ TVD = 0');
  approxEqual(ideal6.noisyProbs[0], 0.5, 1e-10, 'noiseless 6Q P(|000000⟩)');
  approxEqual(ideal6.noisyProbs[63], 0.5, 1e-10, 'noiseless 6Q P(|111111⟩)');

  const noisy5 = simulateCircuitNoisy(5, parsed5.gates, { t1Us: 80, t2Us: 60, depol2q: 0.02 });
  const trace5 = noisy5.noisyProbs.reduce((s, p) => s + p, 0);
  approxEqual(trace5, 1, 1e-9, '5Q noisy density matrix trace conservation');
  assert.ok(noisy5.fidelity > 0.5 && noisy5.fidelity < 0.98, `5Q noisy fidelity (${noisy5.fidelity.toFixed(4)}) in physical range`);
  assert.ok(noisy5.purity >= 1 / 32 && noisy5.purity < 1, `5Q noisy purity (${noisy5.purity.toFixed(4)}) in (1/32, 1)`);
  assert.ok(noisy5.tvd > 0.005, '5Q noisy TVD should be strictly positive');
});

check('Horizon 3: Role-Based Learning Pathways & Classroom Exact Physics Auto-Grader', () => {
  // 1. All 4 role-based learning tracks cover Horizon 1/2/3 tabs and compute accurate progress
  assert.strictEqual(LEARNING_TRACKS.length, 4, 'should expose 4 role-based learning pathways');
  const allTabs = new Set(LEARNING_TRACKS.flatMap((tr) => tr.tabs));
  assert.ok(allTabs.has('rydberg'), 'Hardware track should include Rydberg Arrays');
  assert.ok(allTabs.has('algorithms'), 'Algorithms track should include QFT/QPE & VQE');
  assert.ok(allTabs.has('qec'), 'QEC track should include Error Correction');

  const hwTrack = LEARNING_TRACKS.find((tr) => tr.id === 'hardware')!;
  const sum = computeTrackSummary(hwTrack, ['noise', 'ramsey'], {});
  assert.strictEqual(sum.lessonsDone, 2);
  assert.strictEqual(sum.lessonsTotal, hwTrack.lessonIds.length);
  assert.strictEqual(sum.nextTab, 'sweetspot');

  // 2. Every problem in every built-in Problem Set passes 100% on its own reference OpenQASM
  for (const ps of BUILTIN_PROBLEM_SETS) {
    const encoded = encodeProblemSetParam(ps);
    const decoded = decodeProblemSetParam(encoded);
    assert.ok(decoded, `ProblemSet ${ps.id} should round-trip via base64url`);
    assert.strictEqual(decoded!.problems.length, ps.problems.length);

    for (const p of ps.problems) {
      const chEnc = encodeSingleChallengeParam(p);
      const chDec = decodeSingleChallengeParam(chEnc);
      assert.strictEqual(chDec?.title, p.title);

      const res = gradeCircuitAgainstProblem(p, p.referenceQasm);
      assert.strictEqual(res.passed, true, `${ps.id}/${p.id} reference should pass: ${res.violations.join('; ')}`);
      approxEqual(res.stateFidelity, 1, 1e-10, `${ps.id}/${p.id} reference stateFidelity`);
      approxEqual(res.probAccuracy, 1, 1e-10, `${ps.id}/${p.id} reference probAccuracy`);
    }
  }

  // 3. Constraint enforcement (disallowed gate + max gate budget) & exact phase sensitivity
  const hzhProblem = BUILTIN_PROBLEM_SETS[1].problems[0]; // H·Z·H = X using only {H, Z}, max 3 gates
  const cheatX = gradeCircuitAgainstProblem(hzhProblem, 'OPENQASM 2.0;\nqreg q[1];\nx q[0];');
  approxEqual(cheatX.stateFidelity, 1, 1e-10, 'X achieves same |1⟩ state');
  assert.strictEqual(cheatX.passed, false, 'using disallowed X gate must FAIL');
  assert.ok(cheatX.violations.some((v) => v.includes('Disallowed gate')));

  const overBudget = gradeCircuitAgainstProblem(
    hzhProblem,
    'OPENQASM 2.0;\nqreg q[1];\nh q[0];\nz q[0];\nh q[0];\nz q[0];\nz q[0];'
  );
  assert.strictEqual(overBudget.passed, false, 'exceeding maxGates must FAIL');

  // Phase sensitivity: |+⟩ vs |-⟩ has probAccuracy = 1, stateFidelity = 0
  const plusProb = {
    id: 'phase-test',
    title: 'Prepare |+⟩',
    prompt: 'Prepare |+⟩',
    numQubits: 1,
    points: 10,
    targetMode: 'statevector' as const,
    referenceQasm: 'OPENQASM 2.0;\nqreg q[1];\nh q[0];',
    fidelityThreshold: 0.999,
  };
  const minusAttempt = gradeCircuitAgainstProblem(plusProb, 'OPENQASM 2.0;\nqreg q[1];\nx q[0];\nh q[0];');
  approxEqual(minusAttempt.probAccuracy, 1, 1e-10, '|-⟩ has same Z probabilities as |+⟩');
  approxEqual(minusAttempt.stateFidelity, 0, 1e-10, '|-⟩ is orthogonal to |+⟩');
  assert.strictEqual(minusAttempt.passed, false, 'statevector mode must reject wrong relative phase');

  // 4. Anti-tamper submission grading & Canvas/Moodle CSV export
  const tamperedJson = JSON.stringify({
    version: 1,
    problemSetId: BUILTIN_PROBLEM_SETS[0].id,
    problemSetTitle: BUILTIN_PROBLEM_SETS[0].title,
    studentName: 'Test, "Student"',
    studentId: 'S-999',
    submittedAt: '2026-12-04T00:00:00Z',
    forgedScore: 999,
    answers: {
      [BUILTIN_PROBLEM_SETS[0].problems[0].id]: { qasm: BUILTIN_PROBLEM_SETS[0].problems[0].referenceQasm },
      [BUILTIN_PROBLEM_SETS[0].problems[1].id]: { qasm: 'OPENQASM 2.0;\nqreg q[2];\nh q[0];' },
      [BUILTIN_PROBLEM_SETS[0].problems[2].id]: { qasm: '' },
    },
  });
  const parsedSub = parseSubmissionJSON(tamperedJson);
  assert.strictEqual(parsedSub.ok, true);
  if (parsedSub.ok) {
    const report = gradeSubmission(BUILTIN_PROBLEM_SETS[0], parsedSub.submission);
    assert.strictEqual(report.totalEarned, 10, 'only genuinely passing P1 earns 10 pts');
    assert.strictEqual(report.totalMax, 40);
    const csv = exportGradesCSV(BUILTIN_PROBLEM_SETS[0], [report]);
    assert.ok(csv.includes('"Test, ""Student"""'), 'CSV must RFC-4180 escape commas and quotes');
    assert.ok(csv.includes(',S-999,'), 'CSV must include student ID');
  }
});

console.log(`\n${passed} check(s) passed.`);
if (process.exitCode) {
  console.error('Some checks FAILED.');
  process.exit(1);
} else {
  console.log('All checks passed.');
}
