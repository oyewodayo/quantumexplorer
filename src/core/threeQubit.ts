import { C, type Complex } from './complex.ts';
import type { GateMatrix } from './gates.ts';
import type { BlochVec } from './qubit.ts';

// ─── THREE-QUBIT STATE ─────────────────────────────────────────────────
/**
 * A three-qubit state |ψ⟩ = Σ c_b |b⟩ over b = 000..111, stored as a flat
 * 8-entry amplitude array indexed by (q0<<2)|(q1<<1)|q2 — i.e. amps[0]=|000⟩,
 * amps[1]=|001⟩, … amps[7]=|111⟩.
 */
export class ThreeQubitState {
  amps: Complex[];

  constructor() {
    this.amps = [{ r: 1, i: 0 }, { r: 0, i: 0 }, { r: 0, i: 0 }, { r: 0, i: 0 },
                 { r: 0, i: 0 }, { r: 0, i: 0 }, { r: 0, i: 0 }, { r: 0, i: 0 }];
  }

  /** Applies a single-qubit 2x2 gate to just one of the three qubits. */
  applySingleQubitGate(qubitIndex: number, matrix: GateMatrix): void {
    const next: Complex[] = new Array(8);
    for (let idx = 0; idx < 8; idx++) {
      const bits = [(idx >> 2) & 1, (idx >> 1) & 1, idx & 1];
      const targetBit = bits[qubitIndex];
      let sum: Complex = { r: 0, i: 0 };
      for (let srcBit = 0; srcBit < 2; srcBit++) {
        const srcBits = bits.slice();
        srcBits[qubitIndex] = srcBit;
        const srcIdx = (srcBits[0] << 2) | (srcBits[1] << 1) | srcBits[2];
        sum = C.add(sum, C.mul(matrix[targetBit][srcBit], this.amps[srcIdx]));
      }
      next[idx] = sum;
    }
    this.amps = next;
    this._normalize();
  }

  /** Controlled-NOT: flips `target`'s bit whenever `control`'s bit is 1. */
  applyCNOT(control: number, target: number): void {
    const next: Complex[] = new Array(8);
    for (let idx = 0; idx < 8; idx++) {
      const bits = [(idx >> 2) & 1, (idx >> 1) & 1, idx & 1];
      if (bits[control] === 1) bits[target] = 1 - bits[target];
      const newIdx = (bits[0] << 2) | (bits[1] << 1) | bits[2];
      next[newIdx] = this.amps[idx];
    }
    this.amps = next;
  }

  /** Toffoli (CCNOT): flips `target`'s bit whenever BOTH `control1` and `control2` are 1. */
  applyToffoli(control1: number, control2: number, target: number): void {
    const next: Complex[] = new Array(8);
    for (let idx = 0; idx < 8; idx++) {
      const bits = [(idx >> 2) & 1, (idx >> 1) & 1, idx & 1];
      if (bits[control1] === 1 && bits[control2] === 1) bits[target] = 1 - bits[target];
      const newIdx = (bits[0] << 2) | (bits[1] << 1) | bits[2];
      next[newIdx] = this.amps[idx];
    }
    this.amps = next;
  }

  _normalize(): void {
    let magSq = 0;
    for (const a of this.amps) magSq += C.mag(a) ** 2;
    const mag = Math.sqrt(magSq);
    if (mag > 1e-10) this.amps = this.amps.map(a => C.scale(a, 1 / mag));
  }

  prob(idx: number): number { return C.mag(this.amps[idx]) ** 2; }

  /** Grover oracle: flips the sign of one marked basis state's amplitude alone. */
  applyPhaseFlip(idx: number): void {
    this.amps[idx] = C.scale(this.amps[idx], -1);
  }

  /** Grover diffusion's middle step, 2|000⟩⟨000| − I. */
  applyDiffusionReflect(): void {
    for (let idx = 1; idx < 8; idx++) this.amps[idx] = C.scale(this.amps[idx], -1);
  }

  /** Projectively measures `qubitIndex` in the computational basis. */
  measureQubit(qubitIndex: number): 0 | 1 {
    const shift = 2 - qubitIndex;
    let p0 = 0;
    for (let idx = 0; idx < 8; idx++) {
      if (((idx >> shift) & 1) === 0) p0 += this.prob(idx);
    }
    const outcome: 0 | 1 = Math.random() < p0 ? 0 : 1;
    for (let idx = 0; idx < 8; idx++) {
      if (((idx >> shift) & 1) !== outcome) this.amps[idx] = { r: 0, i: 0 };
    }
    this._normalize();
    return outcome;
  }

  /** Reduced single-qubit Bloch vector for `qubitIndex`, tracing out the other two qubits. */
  getSingleQubitBloch(qubitIndex: number): BlochVec {
    const others = [0, 1, 2].filter(q => q !== qubitIndex);
    let rho00 = 0, rho11 = 0, rho01: Complex = { r: 0, i: 0 };
    for (let s0 = 0; s0 < 2; s0++) {
      for (let s1 = 0; s1 < 2; s1++) {
        const bits0 = [0, 0, 0], bits1 = [0, 0, 0];
        bits0[others[0]] = bits1[others[0]] = s0;
        bits0[others[1]] = bits1[others[1]] = s1;
        bits0[qubitIndex] = 0;
        bits1[qubitIndex] = 1;
        const idx0 = (bits0[0] << 2) | (bits0[1] << 1) | bits0[2];
        const idx1 = (bits1[0] << 2) | (bits1[1] << 1) | bits1[2];
        const a0 = this.amps[idx0], a1 = this.amps[idx1];
        rho00 += C.mag(a0) ** 2;
        rho11 += C.mag(a1) ** 2;
        rho01 = C.add(rho01, C.mul(a0, C.conj(a1)));
      }
    }
    return { x: 2 * rho01.r, y: -2 * rho01.i, z: rho00 - rho11 };
  }

  getFormula(): string {
    const kets = ['000', '001', '010', '011', '100', '101', '110', '111'];
    let out = '';
    for (let i = 0; i < 8; i++) {
      const a = this.amps[i];
      if (C.mag(a) <= 0.0005) continue;
      const isNegativeReal = a.r < 0 && Math.abs(a.i) < 0.0005;
      const term = isNegativeReal
        ? `${C.fmt(C.scale(a, -1))}|${kets[i]}⟩`
        : `${C.fmt(a)}|${kets[i]}⟩`;
      if (out === '') out = term;
      else out += (isNegativeReal ? ' − ' : ' + ') + term;
    }
    return `|ψ⟩ = ${out || '0'}`;
  }

  getLatexFormula(): string {
    const kets = ['000', '001', '010', '011', '100', '101', '110', '111'];
    const active = kets
      .map((k, i) => ({ ket: k, a: this.amps[i] }))
      .filter(({ a }) => C.mag(a) > 0.0005);
    if (active.length === 0) return '|\\psi\\rangle = 0';

    const invS2 = Math.SQRT1_2;
    const invS8 = 1 / Math.sqrt(8);
    const allRealInvS2 =
      active.length >= 2 &&
      active.every(({ a }) => Math.abs(a.i) < 0.001 && Math.abs(Math.abs(a.r) - invS2) < 0.002);
    if (allRealInvS2) {
      const num = active
        .map(({ ket, a }, idx) => {
          const neg = a.r < 0;
          if (idx === 0) return `${neg ? '-' : ''}|${ket}\\rangle`;
          return `${neg ? ' - ' : ' + '}|${ket}\\rangle`;
        })
        .join('');
      return `|\\psi\\rangle = \\frac{${num}}{\\sqrt{2}}`;
    }

    const fmtMag = (v: number) => {
      const abs = Math.abs(v);
      if (Math.abs(abs - 1) < 0.002) return '';
      if (Math.abs(abs - invS2) < 0.002) return '\\frac{1}{\\sqrt{2}}';
      if (Math.abs(abs - 0.5) < 0.002) return '\\frac{1}{2}';
      if (Math.abs(abs - invS8) < 0.002) return '\\frac{1}{2\\sqrt{2}}';
      return `${Math.round(abs * 1000) / 1000}`;
    };

    let out = '';
    for (const { ket, a } of active) {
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
    return `|\\psi\\rangle = ${out}`;
  }
}
