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

/** Converts inline slash-division math expressions in prose/HTML into clean inline KaTeX. */
export function renderInlineMathHtml(input: string): string {
  let out = input;
  for (const [pattern, replacement] of INLINE_MATH_REPLACEMENTS) {
    out = typeof replacement === 'function' ? out.replace(pattern, replacement) : out.replace(pattern, replacement);
  }
  return out;
}
