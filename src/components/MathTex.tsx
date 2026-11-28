import { useMemo } from 'react';
import katex from 'katex';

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

/** Converts plain-text gate matrix cell strings (e.g. '1/√2', 'e^(iπ/4)') into LaTeX. */
export function cellToLatex(cell: string): string {
  const trimmed = cell.trim();
  if (trimmed === '1/√2') return '\\tfrac{1}{\\sqrt{2}}';
  if (trimmed === '-1/√2' || trimmed === '−1/√2') return '-\\tfrac{1}{\\sqrt{2}}';
  if (trimmed === 'e^(iπ/4)') return 'e^{i\\pi/4}';
  return trimmed
    .replace(/−/g, '-')
    .replace(/√2/g, '\\sqrt{2}')
    .replace(/π/g, '\\pi')
    .replace(/e\^\(([^)]+)\)/g, 'e^{$1}');
}
