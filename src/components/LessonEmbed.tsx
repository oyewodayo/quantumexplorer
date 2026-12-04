import { useMemo, useState } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { useProgress } from '../hooks/useProgress.ts';
import {
  toggleLesson,
  answerQuizQuestion,
  clearQuizQuestion,
} from '../state/progress.ts';
import { switchToTab, applySub } from '../state/nav.ts';
import { tabToPath } from '../state/routes.ts';
import { ROADMAP_LESSONS, MINDMAP_NODE_BY_ID, type RoadmapLesson } from '../content/roadmapContent.ts';
import { GLOSSARY_TERMS, getQuestionsForLesson, type GlossaryEntry } from '../content/learningData.ts';
import { showBlochTooltip, hideBlochTooltip } from '../core/blochRenderer.ts';
import { hasInlineMath, renderInlineMathHtml } from './MathTex.tsx';

interface HtmlProps {
  as?: 'span' | 'p' | 'button';
  html: string;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  onClick?: () => void;
}

const Html = ({ as: Tag = 'span', html, ...rest }: HtmlProps) => (
  <Tag {...rest} dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(html) }} />
);

// Build a single compiled regex for inline glossary terms (longest phrases first)
const GLOSSARY_LOOKUP = new Map<string, GlossaryEntry>();
const GLOSSARY_PATTERNS: string[] = [];
GLOSSARY_TERMS.forEach((entry) => {
  const names = [entry.term, ...(entry.aliases ?? [])];
  names.forEach((n) => {
    GLOSSARY_LOOKUP.set(n.toLowerCase(), entry);
    GLOSSARY_PATTERNS.push(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  });
});
GLOSSARY_PATTERNS.sort((a, b) => b.length - a.length);
const GLOSSARY_REGEX = new RegExp(`\\b(${GLOSSARY_PATTERNS.join('|')})\\b`, 'gi');

function GlossaryBody({ text }: { text: string }) {
  const [pinned, setPinned] = useState<GlossaryEntry | null>(null);

  const segments = useMemo(() => {
    // If the localized text contains HTML tags or inline math expressions, render via Html + KaTeX/subscripts
    if (/<[a-z][\s\S]*>/i.test(text) || hasInlineMath(text)) return null;
    const out: Array<{ text: string; entry?: GlossaryEntry }> = [];
    const seen = new Set<string>();
    let lastIdx = 0;
    let m: RegExpExecArray | null;
    GLOSSARY_REGEX.lastIndex = 0;
    while ((m = GLOSSARY_REGEX.exec(text)) !== null) {
      const matched = m[0];
      const entry = GLOSSARY_LOOKUP.get(matched.toLowerCase());
      if (!entry || seen.has(entry.term)) continue;
      seen.add(entry.term);
      if (m.index > lastIdx) out.push({ text: text.slice(lastIdx, m.index) });
      out.push({ text: matched, entry });
      lastIdx = m.index + matched.length;
    }
    if (lastIdx < text.length) out.push({ text: text.slice(lastIdx) });
    return out;
  }, [text]);

  if (!segments) return <Html as="p" className="bit-explainer" html={text} />;

  return (
    <div>
      <p className="bit-explainer">
        {segments.map((seg, idx) =>
          seg.entry ? (
            <button
              key={idx}
              type="button"
              onClick={() => setPinned((cur) => (cur?.term === seg.entry!.term ? null : seg.entry!))}
              onMouseEnter={(e) =>
                showBlochTooltip(`${seg.entry!.term}: ${seg.entry!.definition}`, e.clientX, e.clientY)
              }
              onMouseLeave={hideBlochTooltip}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: '1.5px dotted var(--zero)',
                padding: 0,
                color: 'inherit',
                font: 'inherit',
                cursor: 'help',
                display: 'inline',
              }}
              title={seg.entry.definition}
            >
              {seg.text}
            </button>
          ) : (
            <span key={idx}>{seg.text}</span>
          )
        )}
      </p>
      {pinned && (
        <div
          style={{
            marginTop: 8,
            padding: '8px 12px',
            borderRadius: 8,
            background: 'var(--surface2)',
            border: '1px solid var(--border2)',
            fontSize: '0.84rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 10,
          }}
        >
          <span>
            <strong style={{ textTransform: 'capitalize' }}>{pinned.term}:</strong>{' '}
            <span dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(pinned.definition) }} />
          </span>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '2px 7px', fontSize: '0.72rem', flexShrink: 0 }}
            onClick={() => setPinned(null)}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

function QuickCheck({ lesson }: { lesson: RoadmapLesson }) {
  const { t } = useI18n();
  const { quizHistory } = useProgress();
  const questions = useMemo(() => getQuestionsForLesson(lesson.id), [lesson.id]);
  const [qIdx, setQIdx] = useState(0);

  if (questions.length === 0) return null;

  const safeIdx = Math.min(qIdx, questions.length - 1);
  const q = questions[safeIdx];
  const lessonAnswers = quizHistory[lesson.id] ?? {};
  const answered = lessonAnswers[safeIdx];

  const key = `quiz.${lesson.id}`;
  // Preserve i18n translations for question 0; extra questions use English copy
  const qText = safeIdx === 0 ? t(`${key}.q`, q.q) : q.q;
  const options = q.options.map((opt, i) => (safeIdx === 0 ? t(`${key}.options.${i}`, opt) : opt));
  const explanation = safeIdx === 0 ? t(`${key}.explanation`, q.explanation) : q.explanation;

  const correctTotal = questions.filter((item, idx) => lessonAnswers[idx] === item.correct).length;
  const allMastered = correctTotal === questions.length;
  const isCorrect = answered !== undefined && answered === q.correct;

  return (
    <div className="roadmap-quickcheck">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <div className="roadmap-quickcheck-label">
          {t('roadmap.quickCheck', 'Quick check')}
          {questions.length > 1 ? ` (${safeIdx + 1}/${questions.length})` : ''}
          {answered !== undefined
            ? ` — ${isCorrect ? t('roadmap.correct', 'correct') : t('roadmap.review', 'review')}`
            : ''}
          {allMastered ? ' · Mastered ✓' : ''}
        </div>
        {questions.length > 1 && (
          <div style={{ display: 'flex', gap: 5 }}>
            {questions.map((item, idx) => {
              const ans = lessonAnswers[idx];
              const ok = ans === item.correct;
              const wrong = ans !== undefined && !ok;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`preset-btn${idx === safeIdx ? ' active' : ''}`}
                  style={{
                    padding: '2px 8px',
                    fontSize: '0.72rem',
                    borderColor: ok
                      ? 'rgba(16,185,129,0.6)'
                      : wrong
                      ? 'rgba(239,68,68,0.6)'
                      : undefined,
                  }}
                  onClick={() => setQIdx(idx)}
                >
                  {ok ? `✓ Q${idx + 1}` : wrong ? `✕ Q${idx + 1}` : `Q${idx + 1}`}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Html as="p" className="roadmap-quickcheck-q" html={qText} />

      {answered === undefined ? (
        <div className="roadmap-quiz-options" data-quickcheck-lesson={lesson.id}>
          {options.map((opt, i) => (
            <Html
              as="button"
              key={i}
              className="preset-btn"
              html={opt}
              onClick={() => answerQuizQuestion(lesson.id, safeIdx, i, i === q.correct)}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="roadmap-quiz-options">
            {options.map((opt, i) => {
              let cls = 'preset-btn';
              if (i === q.correct) cls += ' quiz-correct';
              else if (i === answered) cls += ' quiz-incorrect';
              return <Html as="button" key={i} className={cls} disabled html={opt} />;
            })}
          </div>
          <Html as="p" className="bit-explainer" style={{ marginTop: 8 }} html={explanation} />
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            {!isCorrect && (
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                onClick={() => clearQuizQuestion(lesson.id, safeIdx)}
              >
                {t('roadmap.tryAgain', 'Try again')}
              </button>
            )}
            {safeIdx + 1 < questions.length && (
              <button
                type="button"
                className="btn-run"
                style={{ padding: '4px 12px', fontSize: '0.78rem' }}
                onClick={() => setQIdx(safeIdx + 1)}
              >
                {t('roadmap.nextQuestion', 'Next question →')}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function navigateToLesson(target: RoadmapLesson) {
  switchToTab(target.tab);
  const node = MINDMAP_NODE_BY_ID[target.id];
  if (node?.mathsSection) applySub({ mathsSection: node.mathsSection });
}

/** The lesson text (with inline glossary), "Mark as read" button, retryable
 *  multi-question quick check, and Previous / Next lesson navigation. */
export default function LessonEmbed({ id }: { id: string }) {
  const { t } = useI18n();
  const { completedLessons } = useProgress();
  const lessonIdx = ROADMAP_LESSONS.findIndex((l) => l.id === id);
  const lesson = lessonIdx >= 0 ? ROADMAP_LESSONS[lessonIdx] : undefined;
  if (!lesson) return null;

  const done = completedLessons.includes(id);
  const prevLesson = lessonIdx > 0 ? ROADMAP_LESSONS[lessonIdx - 1] : null;
  const nextLesson = lessonIdx + 1 < ROADMAP_LESSONS.length ? ROADMAP_LESSONS[lessonIdx + 1] : null;

  return (
    <div className="lesson-embed" id={`lesson-embed-${id}`}>
      <div className="card">
        <div className="card-title">
          <Html html={t(`lessons.${id}.title`, lesson.title)} />
          {done ? ` — ${t('roadmap.read', 'read')}` : ''}
        </div>
        <GlossaryBody text={t(`lessons.${id}.body`, lesson.body)} />
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <button className={`btn-secondary${done ? ' is-done' : ''}`} onClick={() => toggleLesson(id)}>
            {done ? t('roadmap.markUnread', 'Mark unread') : t('roadmap.markAsRead', 'Mark as read')}
          </button>
        </div>
        <QuickCheck lesson={lesson} />

        {(prevLesson || nextLesson) && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginTop: 16,
              paddingTop: 12,
              borderTop: '1px solid var(--border)',
              flexWrap: 'wrap',
            }}
          >
            {prevLesson ? (
              <a
                href={tabToPath(prevLesson.tab)}
                className="btn-secondary"
                style={{ textDecoration: 'none', fontSize: '0.82rem' }}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigateToLesson(prevLesson);
                }}
              >
                ← {t(`lessons.${prevLesson.id}.title`, prevLesson.title)}
              </a>
            ) : (
              <span />
            )}
            {nextLesson && (
              <a
                href={tabToPath(nextLesson.tab)}
                className="btn-run"
                style={{ textDecoration: 'none', fontSize: '0.82rem' }}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigateToLesson(nextLesson);
                }}
              >
                {t('roadmap.nextLessonPrefix', 'Next:')} {t(`lessons.${nextLesson.id}.title`, nextLesson.title)} →
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
