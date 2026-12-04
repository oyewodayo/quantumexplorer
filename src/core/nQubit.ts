import { C, type Complex } from './complex.ts';
import type { GateMatrix } from './gates.ts';
import type { BlochVec } from './qubit.ts';

export const MIN_CIRCUIT_QUBITS = 1;
export const MAX_CIRCUIT_QUBITS = 12;

// ─── GENERAL N-QUBIT PURE STATEVECTOR ──────────────────────────────────
/**
 * An N-qubit pure quantum state |ψ⟩ = Σ c_b |b⟩ over computational basis
 * states b ∈ {0, 1}^N, stored as a flat 2^N amplitude array in big-endian
 * qubit order (MSB = Q0, LSB = Q_{N-1}), matching TwoQubitState and
 * ThreeQubitState.
 */
export class NQubitState {
  readonly numQubits: number;
  readonly dim: number;
  amps: Complex[];

  constructor(numQubits: number) {
    if (!Number.isInteger(numQubits) || numQubits < 1 || numQubits > MAX_CIRCUIT_QUBITS) {
      throw new RangeError(`NQubitState supports 1..${MAX_CIRCUIT_QUBITS} qubits, got ${numQubits}`);
    }
    this.numQubits = numQubits;
    this.dim = 1 << numQubits;
    this.amps = Array.from({ length: this.dim }, (_, idx) => ({ r: idx === 0 ? 1 : 0, i: 0 }));
  }

  clone(): NQubitState {
    const copy = new NQubitState(this.numQubits);
    copy.amps = this.amps.map((a) => ({ r: a.r, i: a.i }));
    return copy;
  }

  /** Applies a single-qubit 2×2 unitary gate to `qubitIndex` (0 = MSB). */
  applySingleQubitGate(qubitIndex: number, matrix: GateMatrix): void {
    if (qubitIndex < 0 || qubitIndex >= this.numQubits) return;
    const bit = 1 << (this.numQubits - 1 - qubitIndex);
    const next: Complex[] = new Array(this.dim);
    for (let i = 0; i < this.dim; i++) {
      if ((i & bit) !== 0) continue;
      const j = i | bit;
      const a0 = this.amps[i];
      const a1 = this.amps[j];
      next[i] = C.add(C.mul(matrix[0][0], a0), C.mul(matrix[0][1], a1));
      next[j] = C.add(C.mul(matrix[1][0], a0), C.mul(matrix[1][1], a1));
    }
    this.amps = next;
    this._normalize();
  }

  /** Controlled-NOT: flips `target`'s bit whenever `control`'s bit is 1. */
  applyCNOT(control: number, target: number): void {
    if (
      control < 0 ||
      control >= this.numQubits ||
      target < 0 ||
      target >= this.numQubits ||
      control === target
    ) {
      return;
    }
    const cBit = 1 << (this.numQubits - 1 - control);
    const tBit = 1 << (this.numQubits - 1 - target);
    const next: Complex[] = new Array(this.dim);
    for (let idx = 0; idx < this.dim; idx++) {
      const newIdx = (idx & cBit) !== 0 ? idx ^ tBit : idx;
      next[newIdx] = this.amps[idx];
    }
    this.amps = next;
  }

  /** Toffoli (CCNOT): flips `target`'s bit whenever BOTH `control1` and `control2` are 1. */
  applyToffoli(control1: number, control2: number, target: number): void {
    if (
      control1 < 0 ||
      control1 >= this.numQubits ||
      control2 < 0 ||
      control2 >= this.numQubits ||
      target < 0 ||
      target >= this.numQubits ||
      new Set([control1, control2, target]).size !== 3
    ) {
      return;
    }
    const c1Bit = 1 << (this.numQubits - 1 - control1);
    const c2Bit = 1 << (this.numQubits - 1 - control2);
    const tBit = 1 << (this.numQubits - 1 - target);
    const next: Complex[] = new Array(this.dim);
    for (let idx = 0; idx < this.dim; idx++) {
      const newIdx = (idx & c1Bit) !== 0 && (idx & c2Bit) !== 0 ? idx ^ tBit : idx;
      next[newIdx] = this.amps[idx];
    }
    this.amps = next;
  }

  _normalize(): void {
    let magSq = 0;
    for (const a of this.amps) magSq += a.r * a.r + a.i * a.i;
    const mag = Math.sqrt(magSq);
    if (mag > 1e-10) {
      const inv = 1 / mag;
      this.amps = this.amps.map((a) => ({ r: a.r * inv, i: a.i * inv }));
    }
  }

  /** Measurement probability |c_idx|² of computational basis state `idx`. */
  prob(idx: number): number {
    if (idx < 0 || idx >= this.dim) return 0;
    const a = this.amps[idx];
    return a.r * a.r + a.i * a.i;
  }

  /** Returns the binary ket label for basis index `idx`, e.g. "0101". */
  ketLabel(idx: number): string {
    return idx.toString(2).padStart(this.numQubits, '0');
  }

  /** Returns all basis states sorted by probability (or index when tied), optionally filtered/capped. */
  getTopProbabilities(limit = 16, minProb = 0): Array<{ idx: number; ket: string; prob: number }> {
    const list: Array<{ idx: number; ket: string; prob: number }> = [];
    for (let idx = 0; idx < this.dim; idx++) {
      const p = this.prob(idx);
      if (p >= minProb) {
        list.push({ idx, ket: this.ketLabel(idx), prob: p });
      }
    }
    list.sort((a, b) => (Math.abs(b.prob - a.prob) > 1e-9 ? b.prob - a.prob : a.idx - b.idx));
    return list.slice(0, limit);
  }

  /** Reduced single-qubit Bloch vector for `qubitIndex`, tracing out all other N−1 qubits. */
  getSingleQubitBloch(qubitIndex: number): BlochVec {
    if (qubitIndex < 0 || qubitIndex >= this.numQubits) {
      return { x: 0, y: 0, z: 1 };
    }
    const bit = 1 << (this.numQubits - 1 - qubitIndex);
    let rho00 = 0;
    let rho11 = 0;
    let rho01Re = 0;
    let rho01Im = 0;
    for (let i = 0; i < this.dim; i++) {
      if ((i & bit) !== 0) continue;
      const j = i | bit;
      const a0 = this.amps[i];
      const a1 = this.amps[j];
      rho00 += a0.r * a0.r + a0.i * a0.i;
      rho11 += a1.r * a1.r + a1.i * a1.i;
      // a0 * conj(a1) = (a0.r + i a0.i)(a1.r - i a1.i)
      rho01Re += a0.r * a1.r + a0.i * a1.i;
      rho01Im += a0.i * a1.r - a0.r * a1.i;
    }
    return { x: 2 * rho01Re, y: -2 * rho01Im, z: rho00 - rho11 };
  }

  getFormula(maxTerms = 12): string {
    const active: Array<{ ket: string; a: Complex }> = [];
    for (let i = 0; i < this.dim; i++) {
      const a = this.amps[i];
      if (C.mag(a) > 0.0005) active.push({ ket: this.ketLabel(i), a });
    }
    if (active.length === 0) return '|ψ⟩ = 0';
    const shown = active.slice(0, maxTerms);
    let out = '';
    for (const { ket, a } of shown) {
      const isNegativeReal = a.r < 0 && Math.abs(a.i) < 0.0005;
      const term = isNegativeReal
        ? `${C.fmt(C.scale(a, -1))}|${ket}⟩`
        : `${C.fmt(a)}|${ket}⟩`;
      if (out === '') out = isNegativeReal ? `−${term}` : term;
      else out += (isNegativeReal ? ' − ' : ' + ') + term;
    }
    if (active.length > maxTerms) {
      out += ` + … (${active.length - maxTerms} more terms)`;
    }
    return `|ψ⟩ = ${out}`;
  }

  getLatexFormula(maxTerms = 8): string {
    const active: Array<{ ket: string; a: Complex }> = [];
    for (let i = 0; i < this.dim; i++) {
      const a = this.amps[i];
      if (C.mag(a) > 0.0005) active.push({ ket: this.ketLabel(i), a });
    }
    if (active.length === 0) return '|\\psi\\rangle = 0';

    // Exact uniform real superposition of 2^k basis states: factor out 1/sqrt(2^k)
    const count = active.length;
    const isPow2 = count >= 2 && (count & (count - 1)) === 0;
    const expectedMag = 1 / Math.sqrt(count);
    const allRealUniform =
      isPow2 &&
      active.every(({ a }) => Math.abs(a.i) < 0.001 && Math.abs(Math.abs(a.r) - expectedMag) < 0.002);

    if (allRealUniform) {
      const denom =
        count === 2
          ? '\\sqrt{2}'
          : count === 4
            ? '2'
            : count === 8
              ? '2\\sqrt{2}'
              : count === 16
                ? '4'
                : count === 32
                  ? '4\\sqrt{2}'
                  : count === 64
                    ? '8'
                    : `\\sqrt{${count}}`;
      if (count <= maxTerms) {
        const num = active
          .map(({ ket, a }, idx) => {
            const neg = a.r < 0;
            if (idx === 0) return `${neg ? '-' : ''}|${ket}\\rangle`;
            return `${neg ? ' - ' : ' + '}|${ket}\\rangle`;
          })
          .join('');
        return `|\\psi\\rangle = \\frac{${num}}{${denom}}`;
      }
      // Compact ellipsis for large uniform superpositions (e.g. H^{\otimes 4..6}|0...0>)
      const allPos = active.every(({ a }) => a.r > 0);
      if (allPos && count === this.dim) {
        return `|\\psi\\rangle = \\frac{1}{${denom}}\\left(|${active[0].ket}\\rangle + |${active[1].ket}\\rangle + \\cdots + |${active[count - 1].ket}\\rangle\\right)`;
      }
      const head = active
        .slice(0, 3)
        .map(({ ket, a }, idx) => `${idx === 0 ? (a.r < 0 ? '-' : '') : a.r < 0 ? ' - ' : ' + '}|${ket}\\rangle`)
        .join('');
      const last = active[count - 1];
      return `|\\psi\\rangle = \\frac{1}{${denom}}\\left(${head} + \\cdots ${last.a.r < 0 ? '-' : '+'} |${last.ket}\\rangle\\right)`;
    }

    const invS2 = Math.SQRT1_2;
    const invS8 = 1 / Math.sqrt(8);
    const fmtMag = (v: number) => {
      const abs = Math.abs(v);
      if (Math.abs(abs - 1) < 0.002) return '';
      if (Math.abs(abs - invS2) < 0.002) return '\\frac{1}{\\sqrt{2}}';
      if (Math.abs(abs - 0.5) < 0.002) return '\\frac{1}{2}';
      if (Math.abs(abs - invS8) < 0.002) return '\\frac{1}{2\\sqrt{2}}';
      if (Math.abs(abs - 0.25) < 0.002) return '\\frac{1}{4}';
      return `${Math.round(abs * 1000) / 1000}`;
    };

    const shown = active.slice(0, maxTerms);
    let out = '';
    for (const { ket, a } of shown) {
      const isReal = Math.abs(a.i) < 0.001;
      const isImag = Math.abs(a.r) < 0.001;
      let neg = false;
      let coef = '';
      if (isReal) {
        neg = a.r < 0;
        coef = fmtMag(a.r);
      } else if (isImag) {
        neg = a.i < 0;
        coef = `${fmtMag(a.i)}i`;
      } else {
        const re = Math.round(a.r * 100) / 100;
        const im = Math.round(a.i * 100) / 100;
        coef = `(${re}${im >= 0 ? '+' : ''}${im}i)`;
      }
      const term = `${coef}|${ket}\\rangle`;
      if (out === '') out = (neg ? '-' : '') + term;
      else out += (neg ? ' - ' : ' + ') + term;
    }
    if (active.length > maxTerms) {
      out += ` + \\cdots \\;(\\text{+${active.length - maxTerms} terms})`;
    }
    return `|\\psi\\rangle = ${out}`;
  }
}
