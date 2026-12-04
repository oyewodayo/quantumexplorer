import { useMemo } from 'react';
import katex from 'katex';
import type { Complex } from '../core/complex.ts';

export interface MathTexProps {
  tex: string;
  display?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** Renders a LaTeX expression cleanly using KaTeX. */
export default function MathTex({ tex, display = false, className, style }: MathTexProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  return (
    <span
      className={className ? `math-tex ${className}` : 'math-tex'}
      style={style}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Converts plain-text gate matrix cell strings (e.g. '1/√2', 'e^(iπ/4)') into LaTeX without '/' division. */
export function cellToLatex(cell: string): string {
  const trimmed = cell.trim();
  if (trimmed === '1/√2') return '\\frac{1}{\\sqrt{2}}';
  if (trimmed === '-1/√2' || trimmed === '−1/√2') return '-\\frac{1}{\\sqrt{2}}';
  if (trimmed === 'e^(iπ/4)') return 'e^{i\\frac{\\pi}{4}}';
  return trimmed
    .replace(/−/g, '-')
    .replace(/√2/g, '\\sqrt{2}')
    .replace(/π/g, '\\pi')
    .replace(/e\^\(([^)]+)\)/g, 'e^{$1}');
}

const INV_SQRT2 = Math.SQRT1_2;
const INV_SQRT8 = 1 / Math.sqrt(8);

function realMagToLatex(val: number): string {
  const abs = Math.abs(val);
  if (Math.abs(abs - 1) < 0.002) return '1';
  if (Math.abs(abs - INV_SQRT2) < 0.002) return '\\frac{1}{\\sqrt{2}}';
  if (Math.abs(abs - 0.5) < 0.002) return '\\frac{1}{2}';
  if (Math.abs(abs - INV_SQRT8) < 0.002) return '\\frac{1}{2\\sqrt{2}}';
  return `${Math.round(abs * 1000) / 1000}`;
}

/** Formats a complex amplitude into clean LaTeX using exact fractions when recognized. */
export function complexToLatex(c: Complex): { tex: string; isNegReal: boolean; needsParens: boolean } {
  const eps = 0.001;
  const re = c.r;
  const im = c.i;
  if (Math.abs(im) < eps) {
    return { tex: realMagToLatex(re), isNegReal: re < 0, needsParens: false };
  }
  if (Math.abs(re) < eps) {
    const mag = realMagToLatex(im);
    const body = mag === '1' ? 'i' : `${mag}i`;
    return { tex: im < 0 ? `-${body}` : body, isNegReal: false, needsParens: false };
  }
  // Recognize e^{±iπ/4} (from T gate)
  if (Math.abs(Math.abs(re) - INV_SQRT2) < 0.002 && Math.abs(Math.abs(im) - INV_SQRT2) < 0.002) {
    if (re > 0 && im > 0) return { tex: 'e^{i\\frac{\\pi}{4}}', isNegReal: false, needsParens: false };
    if (re > 0 && im < 0) return { tex: 'e^{-i\\frac{\\pi}{4}}', isNegReal: false, needsParens: false };
  }
  const rRound = Math.round(re * 100) / 100;
  const iRound = Math.round(im * 100) / 100;
  const sign = iRound >= 0 ? '+' : '-';
  return { tex: `${rRound}${sign}${Math.abs(iRound)}i`, isNegReal: false, needsParens: true };
}

function inlineTex(tex: string): string {
  try {
    return `<span class="math-tex">${katex.renderToString(tex, {
      displayMode: false,
      throwOnError: false,
      strict: false,
    })}</span>`;
  } catch {
    return tex;
  }
}

const INLINE_MATH_REPLACEMENTS: Array<[RegExp, string | ((...args: string[]) => string)]> = [
  // Bell state definitions with '/' division
  [/\|?Φ⁺⟩?\s*=\s*\(\|00⟩\s*\+\s*\|11⟩\)\s*\/\s*√2/g, () => inlineTex('|\\Phi^+\\rangle = \\frac{|00\\rangle + |11\\rangle}{\\sqrt{2}}')],
  [/\|?Φ⁻⟩?\s*=\s*\(\|00⟩\s*[−-]\s*\|11⟩\)\s*\/\s*√2/g, () => inlineTex('|\\Phi^-\\rangle = \\frac{|00\\rangle - |11\\rangle}{\\sqrt{2}}')],
  [/\|?Ψ⁺⟩?\s*=\s*\(\|01⟩\s*\+\s*\|10⟩\)\s*\/\s*√2/g, () => inlineTex('|\\Psi^+\\rangle = \\frac{|01\\rangle + |10\\rangle}{\\sqrt{2}}')],
  [/\|?Ψ⁻⟩?\s*=\s*\(\|01⟩\s*[−-]\s*\|10⟩\)\s*\/\s*√2/g, () => inlineTex('|\\Psi^-\\rangle = \\frac{|01\\rangle - |10\\rangle}{\\sqrt{2}}')],
  // Standalone ket sums divided by √2
  [/\(\|00⟩\s*\+\s*\|11⟩\)\s*\/\s*√2/g, () => inlineTex('\\frac{|00\\rangle + |11\\rangle}{\\sqrt{2}}')],
  [/\(\|00⟩\s*[−-]\s*\|11⟩\)\s*\/\s*√2/g, () => inlineTex('\\frac{|00\\rangle - |11\\rangle}{\\sqrt{2}}')],
  [/\(\|01⟩\s*\+\s*\|10⟩\)\s*\/\s*√2/g, () => inlineTex('\\frac{|01\\rangle + |10\\rangle}{\\sqrt{2}}')],
  [/\(\|01⟩\s*[−-]\s*\|10⟩\)\s*\/\s*√2/g, () => inlineTex('\\frac{|01\\rangle - |10\\rangle}{\\sqrt{2}}')],
  [/\(\|0⟩\s*\+\s*\|1⟩\)\s*\/\s*√2/g, () => inlineTex('\\frac{|0\\rangle + |1\\rangle}{\\sqrt{2}}')],
  [/\(\|0⟩\s*[−-]\s*\|1⟩\)\s*\/\s*√2/g, () => inlineTex('\\frac{|0\\rangle - |1\\rangle}{\\sqrt{2}}')],
  // Bloch form in prose & quizzes
  [/\|ψ⟩\s*=\s*cos\(θ\/2\)\|0⟩\s*\+\s*e\^\(iφ\)sin\(θ\/2\)\|1⟩/g, () => inlineTex('|\\psi\\rangle = \\cos\\!\\left(\\frac{\\theta}{2}\\right)|0\\rangle + e^{i\\phi}\\sin\\!\\left(\\frac{\\theta}{2}\\right)|1\\rangle')],
  // Vector/tensor forms in prose
  [/\[1,\s*0,\s*0,\s*1\](?:<sup>T<\/sup>|ᵀ)\s*\/\s*√2/g, () => inlineTex('\\frac{1}{\\sqrt{2}}[1,0,0,1]^T')],
  [/\[a,\s*b\](?:<sup>T<\/sup>|ᵀ)\s*⊗\s*\[c,\s*d\](?:<sup>T<\/sup>|ᵀ)\s*=\s*\[ac,\s*ad,\s*bc,\s*bd\](?:<sup>T<\/sup>|ᵀ)/g, () => inlineTex('[a,b]^T \\otimes [c,d]^T = [ac,ad,bc,bd]^T')],
  // Spin eigenvalues ±ħ/2
  [/\+ħ\/2/g, () => inlineTex('+\\frac{\\hbar}{2}')],
  [/[−-]ħ\/2/g, () => inlineTex('-\\frac{\\hbar}{2}')],
  // ±1/√2
  [/\+1\/√2/g, () => inlineTex('+\\frac{1}{\\sqrt{2}}')],
  [/[−-]1\/√2/g, () => inlineTex('-\\frac{1}{\\sqrt{2}}')],
  [/\b1\/√2/g, () => inlineTex('\\frac{1}{\\sqrt{2}}')],
];

const NAMED_SUBSCRIPTS =
  'th|leak|eq|phi|echo|Gate|DRAG|encoded|now|mix|succ|min|classical|decay|filter|eff|max|drive|ST|SD|G1|G2|g1|g2|ij|ii|ab|ideal|noisy|anc|FCI|HF|out|ent|rot|AB|1Q|2Q|in|tot|avg|phys|log|opt|err|read|meas';

const GREEK_BASE = 'α-ωΑ-ΩħψφωΩΔλρσΓθΣ∑∫ĤÂÊÎÔÛ';

const INLINE_SUBSCRIPT_REGEXES: Array<[RegExp, string]> = [
  // Definite integral limits ∫_a^b -> ∫<sub>a</sub><sup>b</sup>
  [/∫_([A-Za-z0-9−∞]+)\^([A-Za-z0-9+∞]+)/g, '∫<sub>$1</sub><sup>$2</sup>'],
  // Boltzmann factor k_BT -> k<sub>B</sub>T (not k<sub>BT</sub>)
  [/(?<![A-Za-z_])k_BT\b/g, 'k<sub>B</sub>T'],
  // Echo coherence time T₂,echo / T_2,echo -> T<sub>2,echo</sub>
  [/(?<![A-Za-z_])T(?:₂|_2),echo\b/g, 'T<sub>2,echo</sub>'],
  // Nested power U^(2^k) or U^{2^k} -> U<sup>2<sup>k</sup></sup>
  [/\b([A-Za-z])\^(?:\(2\^([a-z0-9])\)|\{2\^([a-z0-9])\})/g, '$1<sup>2<sup>$2$3</sup></sup>'],
  // Tensor power |+⟩^⊗m -> |+⟩<sup>⊗m</sup>
  [/⟩\^⊗([A-Za-z0-9]+)/g, '⟩<sup>⊗$1</sup>'],
  // Braced superscripts e.g. 10^{-3}, p^{d+1}
  [/([A-Za-z0-9)⟩])\^\{([^}]+)\}/g, '$1<sup>$2</sup>'],
  // Parenthesized exponential / power superscripts e.g. e^(iφ), e^(−iδωt)
  [/(?<![A-Za-z0-9_])([A-Za-z])\^\(([^()]+)\)/g, '$1<sup>$2</sup>'],
  // Common prose superscripts: log^c, 2^k, 2^n, 4^n, 10^-3, a^b, p^2, p^3, N^α, 1/f^β
  [/\blog\^([A-Za-z0-9]+)/g, 'log<sup>$1</sup>'],
  [/(?<![A-Za-z0-9_])(\d+)\^([−-]?[A-Za-z0-9α-ωΑ-Ω]+)/g, '$1<sup>$2</sup>'],
  [/(?<![A-Za-z0-9_])([A-Za-z])\^([−-]?[0-9]+[a-z]?|[a-zα-ωΑ-Ω])(?![A-Za-z0-9_])/g, '$1<sup>$2</sup>'],
  // Multi-letter operator / word subscripts: Tr_B, amplitude_k
  [/\b(Tr|amplitude)_([A-Za-z0-9]{1,3})\b/g, '$1<sub>$2</sub>'],
  // Parenthesized subscripts like t_(π/2) -> t<sub>π/2</sub>
  [new RegExp(`(?<![A-Za-z_])([A-Za-z${GREEK_BASE}])_\\(([^()]+)\\)`, 'g'), '$1<sub>$2</sub>'],
  // Braced subscripts like S_{n−k}, X_{4} -> S<sub>n−k</sub>, X<sub>4</sub>
  [new RegExp(`(?<!_)([A-Za-z01${GREEK_BASE}⟩]\u0302?)_\\{([^}]+)\\}`, 'g'), '$1<sub>$2</sub>'],
  // Closing ket subscripts e.g. |Ψ⟩_AB, |u_i⟩_A, |+⟩_L
  [/⟩_([A-Za-z0-9]{1,3})\b/g, '⟩<sub>$1</sub>'],
  // Arrow subscripts e.g. Γ_↑, Γ_↓
  [new RegExp(`(?<!_)([A-Za-z${GREEK_BASE}])_([↑↓])`, 'g'), '$1<sub>$2</sub>'],
  // Imaginary-unit prefixed energy/index subscript e.g. iE_n -> iE<sub>n</sub>
  [/\bi([A-Z])_([a-z0-9])(?![a-z0-9_])/g, 'i$1<sub>$2</sub>'],
  // Named multi-character physics subscripts on Greek, Latin/digit, or hatted bases (e.g. Ĥ_rot, ψ_ideal, E_FCI, q_anc)
  [new RegExp(`(?<!_)([${GREEK_BASE}]\u0302?)_(${NAMED_SUBSCRIPTS})\\b`, 'g'), '$1<sub>$2</sub>'],
  [new RegExp(`(?<![A-Za-z_])([A-Za-z01]\u0302?)_(${NAMED_SUBSCRIPTS})\\b`, 'g'), '$1<sub>$2</sub>'],
  // Single-character physics/math subscripts (e.g. ω_q, T_φ, k_B, E_Z, Ω_R, P̂_L, X_4, Z_1, R_b)
  [new RegExp(`(?<!_)([${GREEK_BASE}]\u0302?)_([A-Za-z0-9φπδω])(?![a-z0-9_])`, 'g'), '$1<sub>$2</sub>'],
  [/(?<![A-Za-z_])([A-Za-z01]\u0302?)_([A-Za-z0-9φπδω])(?![a-z0-9_])/g, '$1<sub>$2</sub>'],
];

function formatTextSubscripts(text: string): string {
  // Split on URLs so prose stays intact while URLs are never altered
  return text
    .split(/(https?:\/\/\S+)/g)
    .map((chunk, idx) => {
      if (idx % 2 === 1) return chunk;
      let out = chunk;
      for (const [pattern, replacement] of INLINE_SUBSCRIPT_REGEXES) {
        out = out.replace(pattern, replacement);
      }
      return out;
    })
    .join('');
}

/** Returns true if a string contains inline math expressions handled by renderInlineMathHtml. */
export function hasInlineMath(input: string): boolean {
  if (/\/√2|cos\(θ\/2\)|ħ\/2|T(?:₂|_2),echo|e\^\(/.test(input)) return true;
  return INLINE_SUBSCRIPT_REGEXES.some(([re]) => {
    re.lastIndex = 0;
    return re.test(input);
  });
}

/** Converts inline math expressions and physics subscripts in prose/HTML into clean KaTeX and <sub>/<sup>. */
export function renderInlineMathHtml(input: string): string {
  let out = input;
  for (const [pattern, replacement] of INLINE_MATH_REPLACEMENTS) {
    out = typeof replacement === 'function' ? out.replace(pattern, replacement) : out.replace(pattern, replacement);
  }
  // Only transform text outside <span class="math-tex">...</span> and HTML tags/attributes
  const parts = out.split(/(<span class="math-tex">[\s\S]*?<\/span>|<[^>]+>)/g);
  return parts
    .map((part, idx) => (idx % 2 === 1 ? part : formatTextSubscripts(part)))
    .join('');
}
