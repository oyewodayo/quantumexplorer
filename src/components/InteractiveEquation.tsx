import { useState } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import MathTex, { renderInlineMathHtml } from './MathTex.tsx';

export interface EquationTerm {
  id: string;
  tex: string;
  label: string;
  explanation: string;
  liveValue?: string;
  accent?: string;
}

export interface InteractiveEquationProps {
  title?: string;
  parts: Array<
    | { kind: 'static'; tex: string }
    | { kind: 'term'; term: EquationTerm }
  >;
  onHighlightTarget?: (termId: string | null) => void;
}

/**
 * Interactive hover/click equation inspector: renders a LaTeX equation where
 * individual symbols act as tactile chips showing live values and physical meaning.
 */
export default function InteractiveEquation({
  title,
  parts,
  onHighlightTarget,
}: InteractiveEquationProps) {
  const { t } = useI18n();
  const [activeId, setActiveId] = useState<string | null>(null);

  const terms = parts
    .filter((p): p is { kind: 'term'; term: EquationTerm } => p.kind === 'term')
    .map((p) => p.term);
  const activeTerm = terms.find((item) => item.id === activeId) ?? null;

  const select = (id: string | null) => {
    setActiveId(id);
    onHighlightTarget?.(id);
  };

  return (
    <div className="eq-inspector" onMouseLeave={() => select(null)}>
      <div className="eq-inspector-eyebrow">
        {title ?? t('equationInspector.eyebrow', 'Interactive Equation · Hover or click any term')}
      </div>
      <div className="eq-inspector-row" role="group" aria-label="Interactive equation terms">
        {parts.map((part, idx) =>
          part.kind === 'static' ? (
            <span key={idx} className="eq-static">
              <MathTex tex={part.tex} />
            </span>
          ) : (
            <button
              key={part.term.id}
              type="button"
              className={`eq-term-chip${activeId === part.term.id ? ' is-active' : ''}`}
              style={
                part.term.accent
                  ? ({ '--term-accent': part.term.accent } as React.CSSProperties)
                  : undefined
              }
              onMouseEnter={() => select(part.term.id)}
              onFocus={() => select(part.term.id)}
              onClick={() => select(activeId === part.term.id ? null : part.term.id)}
            >
              <MathTex tex={part.term.tex} />
            </button>
          )
        )}
      </div>
      <div className="eq-inspector-panel" aria-live="polite">
        {activeTerm ? (
          <div className="eq-inspector-detail">
            <div className="eq-inspector-detail-head">
              <strong
                style={{ color: activeTerm.accent || 'var(--zero)' }}
                dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(activeTerm.label) }}
              />
              {activeTerm.liveValue && (
                <span
                  className="eq-inspector-live"
                  dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(activeTerm.liveValue) }}
                />
              )}
            </div>
            <p
              className="eq-inspector-desc"
              dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(activeTerm.explanation) }}
            />
          </div>
        ) : (
          <p className="eq-inspector-placeholder">
            {t('equationInspector.defaultHint', 'Hover or click a highlighted symbol above to inspect its physical meaning.')}
          </p>
        )}
      </div>
    </div>
  );
}
