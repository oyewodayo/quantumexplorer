import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { useNav } from '../hooks/useNav.ts';
import { useProgress } from '../hooks/useProgress.ts';
import { goToNode, setAppMode, switchToTab } from '../state/nav.ts';
import {
  resetProgress,
  exportProgressJSON,
  importProgressJSON,
} from '../state/progress.ts';
import { showBlochTooltip, hideBlochTooltip } from '../core/blochRenderer.ts';
import {
  ROADMAP_LESSONS, MINDMAP_TREE, MINDMAP_NODE_TITLE_KEYS, MINDMAP_LEVEL1_COLORS, type MindmapNode,
} from '../content/roadmapContent.ts';
import {
  LEARNING_TRACKS,
  getQuestionsForLesson,
  getTotalQuizQuestionCount,
  type LearningTrack,
} from '../content/learningData.ts';
import { firstSentence } from '../content/text.ts';
import { layoutMindmap } from '../core/mindmapLayout.ts';
import ConfirmModal from './ConfirmModal.tsx';

const TOTAL_LAB_MISSIONS = 7;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useNodeTitle() {
  const { t } = useI18n();
  return (node: MindmapNode) => {
    const lesson = node.tab ? ROADMAP_LESSONS.find((l) => l.id === node.id) : null;
    return lesson
      ? t(`lessons.${lesson.id}.title`, lesson.title)
      : t(MINDMAP_NODE_TITLE_KEYS[node.id] || '', node.title);
  };
}

function LearningTracksBar({
  selectedTrackId,
  onSelect,
}: {
  selectedTrackId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const { completedLessons } = useProgress();
  const activeTrack: LearningTrack | undefined = LEARNING_TRACKS.find((tr) => tr.id === selectedTrackId);

  const startTrack = (track: LearningTrack) => {
    const nextLessonId = track.lessonIds.find((id) => !completedLessons.includes(id)) ?? track.lessonIds[0];
    const lesson = ROADMAP_LESSONS.find((l) => l.id === nextLessonId);
    setAppMode('sim');
    switchToTab(lesson ? lesson.tab : track.tabs[0]);
  };

  return (
    <div style={{ maxWidth: 820, margin: '0 auto 14px', padding: '0 12px' }}>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`preset-btn${selectedTrackId === null ? ' active' : ''}`}
          style={{ fontSize: '0.78rem', padding: '4px 11px' }}
          onClick={() => onSelect(null)}
        >
          All Topics
        </button>
        {LEARNING_TRACKS.map((tr) => {
          const done = tr.lessonIds.filter((id) => completedLessons.includes(id)).length;
          return (
            <button
              key={tr.id}
              type="button"
              className={`preset-btn${selectedTrackId === tr.id ? ' active' : ''}`}
              style={{ fontSize: '0.78rem', padding: '4px 11px' }}
              onClick={() => onSelect(selectedTrackId === tr.id ? null : tr.id)}
            >
              {tr.name} · {done}/{tr.lessonIds.length}
            </button>
          );
        })}
      </div>
      {activeTrack && (
        <div
          className="card"
          style={{
            marginTop: 10,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--zero)', fontWeight: 600 }}>
              {activeTrack.badge}
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text2)', marginTop: 2 }}>
              {activeTrack.description}
            </div>
          </div>
          <button
            type="button"
            className="btn-run"
            style={{ padding: '6px 14px', fontSize: '0.82rem', flexShrink: 0 }}
            onClick={() => startTrack(activeTrack)}
          >
            Continue track →
          </button>
        </div>
      )}
    </div>
  );
}

function Mindmap({ visible, highlightTabs }: { visible: boolean; highlightTabs: Set<string> | null }) {
  const { t } = useI18n();
  const { completedLessons } = useProgress();
  const nodeTitle = useNodeTitle();
  const ref = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [size, setSize] = useState({ w: 900, h: 420 });
  const reduceMotion = useMemo(prefersReducedMotion, []);

  const layout = useMemo(() => layoutMindmap({ ...size, expanded }), [size, expanded]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !visible) return undefined;
    const measure = () => {
      el.style.height = '';
      el.style.maxHeight = '';
      const rect = el.getBoundingClientRect();
      setSize((prev) => {
        const next = { w: rect.width || 900, h: rect.height || 420 };
        return prev.w === next.w && prev.h === next.h ? prev : next;
      });
    };
    measure();
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => { clearTimeout(timer); timer = setTimeout(measure, 150); };
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(timer); window.removeEventListener('resize', onResize); };
  }, [visible, expanded]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !visible) return;
    if (layout.height > size.h) {
      el.style.height = `${layout.height}px`;
      el.style.maxHeight = 'none';
    }
  }, [layout, size.h, visible]);

  const toggle = (id: string) => setExpanded((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const hit = target?.closest<HTMLElement>('[data-tooltip]');
    if (hit && hit.dataset.tooltip) showBlochTooltip(hit.dataset.tooltip, e.clientX, e.clientY);
    else hideBlochTooltip();
  };

  const centerTip = t('roadmap.centerTooltip', '{count} core quantum computing concepts, from a single qubit to entanglement and wave interference — click any topic to explore it.')
    .replace('{count}', String(ROADMAP_LESSONS.length));

  return (
    <div className="roadmap-mindmap" id="roadmap-mindmap" ref={ref} onMouseMove={onMouseMove} onMouseLeave={hideBlochTooltip}>
      <svg>
        {layout.branches.map((b) => (
          <g key={b.key}>
            <path d={b.d} fill={b.color} opacity="0.92" />
            {!reduceMotion && (
              <>
                <path id={`mindmap-branch-path-${b.key}`} d={b.center} fill="none" stroke="none" />
                {[0, 0.5].map((phase) => {
                  const dur = Math.max(1.2, b.dist / 120);
                  return (
                    <circle key={phase} r="2.6" fill={b.color} style={{ filter: `drop-shadow(0 0 3px ${b.color})` }}>
                      <animateMotion dur={`${dur.toFixed(2)}s`} begin={`${(-phase * dur).toFixed(2)}s`} repeatCount="indefinite">
                        <mpath href={`#mindmap-branch-path-${b.key}`} />
                      </animateMotion>
                    </circle>
                  );
                })}
              </>
            )}
          </g>
        ))}
      </svg>
      <div className="mindmap-center" data-tooltip={centerTip} style={{ left: layout.cx, top: layout.cy }}>
        {t('mindmap.quantumWorld', 'Quantum World')}
      </div>
      {layout.nodes.map(({ node, x, y, depth, color }) => {
        const lesson = node.tab ? ROADMAP_LESSONS.find((l) => l.id === node.id) : null;
        const done = lesson ? completedLessons.includes(lesson.id) : false;
        const dimmed = highlightTabs !== null && node.tab ? !highlightTabs.has(node.tab) : false;
        const title = nodeTitle(node);
        const label = node.number ? `${node.number}. ${title}` : title;
        const tip = lesson
          ? `${label}${done ? ` — ${t('roadmap.read', 'read')}` : ''}: ${firstSentence(t(`lessons.${lesson.id}.body`, lesson.body))}`
          : label;
        const cls = ['mindmap-node'];
        if (depth > 0) cls.push('mindmap-node--sub');
        if (done) cls.push('is-done');
        if (!node.tab) cls.push('mindmap-node--static');
        return (
          <button
            key={node.id}
            className={cls.join(' ')}
            data-tooltip={tip}
            style={{
              left: x,
              top: y,
              opacity: dimmed ? 0.36 : 1,
              '--branch-color': color,
            } as React.CSSProperties}
            onClick={() => node.tab && goToNode(node.id)}
          >
            {label}
            {done && <> <span className="mindmap-done-mark">✓</span></>}
            {node.children && (
              <span
                className="mindmap-toggle"
                onClick={(e) => { e.stopPropagation(); toggle(node.id); }}
              >
                {expanded.has(node.id) ? '−' : '+'}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function MindmapFallback() {
  const { t } = useI18n();
  const { completedLessons } = useProgress();
  const nodeTitle = useNodeTitle();
  const navigable = MINDMAP_TREE.filter((n) => n.tab).sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
  return (
    <div className="roadmap-mindmap-fallback" id="roadmap-mindmap-fallback">
      {navigable.map((node) => {
        const done = completedLessons.includes(node.id);
        return (
          <button
            key={node.id}
            className={`mindmap-fallback-item${done ? ' is-done' : ''}`}
            style={{ '--branch-color': MINDMAP_LEVEL1_COLORS[node.id] } as React.CSSProperties}
            onClick={() => goToNode(node.id)}
          >
            {node.number}. {nodeTitle(node)}{done ? ` — ${t('roadmap.read', 'read')}` : ''}
          </button>
        );
      })}
    </div>
  );
}

function ProgressPanel() {
  const { t } = useI18n();
  const { completedLessons, quizHistory, completedMissions } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalLessons = ROADMAP_LESSONS.length;
  const doneLessons = completedLessons.length;
  const pct = Math.round((100 * doneLessons) / totalLessons);

  const totalQuestions = useMemo(
    () => getTotalQuizQuestionCount(ROADMAP_LESSONS.map((l) => l.id)),
    []
  );

  let answeredTotal = 0;
  let correctTotal = 0;
  const missedLessons: Array<{ lessonId: string; title: string; tab: string }> = [];

  ROADMAP_LESSONS.forEach((lesson) => {
    const qs = getQuestionsForLesson(lesson.id);
    const ansMap = quizHistory[lesson.id] ?? {};
    let hasMiss = false;
    qs.forEach((q, idx) => {
      if (ansMap[idx] !== undefined) {
        answeredTotal++;
        if (ansMap[idx] === q.correct) correctTotal++;
        else hasMiss = true;
      }
    });
    if (hasMiss) missedLessons.push({ lessonId: lesson.id, title: lesson.title, tab: lesson.tab });
  });

  const missionPct = Math.round((100 * Math.min(completedMissions.length, TOTAL_LAB_MISSIONS)) / TOTAL_LAB_MISSIONS);

  function handleExport() {
    const blob = new Blob([exportProgressJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantum-explorer-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importProgressJSON(String(reader.result || ''));
      setImportMsg(res.ok ? 'Progress restored successfully.' : res.error || 'Import failed.');
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div id="roadmap-progress-panel" className="roadmap-panel">
      <div className="card">
        <div className="card-title">{t('roadmap.lessonsCompleted', 'Lessons Completed')}</div>
        <div className="progress-row">
          <div className="track">
            <div className={`fill${doneLessons === 0 ? ' zero-fill' : ''}`} id="roadmap-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="pct" id="roadmap-progress-pct">{doneLessons}/{totalLessons}</span>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-title">Hands-On Lab Missions</div>
        <div className="progress-row">
          <div className="track">
            <div className={`fill${completedMissions.length === 0 ? ' zero-fill' : ''}`} style={{ width: `${missionPct}%` }} />
          </div>
          <span className="pct">{completedMissions.length}/{TOTAL_LAB_MISSIONS}</span>
        </div>
        <p className="bit-explainer" style={{ marginTop: 6 }}>
          Solve live challenges inside the Bits &amp; Qubits, Gates, and Circuits simulators to earn mastery.
        </p>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-title">{t('roadmap.quickCheckScore', 'Quiz Mastery')}</div>
        <p className="bit-explainer" id="roadmap-quiz-score-text">
          {answeredTotal === 0
            ? t('roadmap.notAttempted', 'Not attempted yet.')
            : `${correctTotal} / ${answeredTotal} answered correctly (${totalQuestions} questions across all concepts).`}
        </p>
        {missedLessons.length > 0 && (
          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>
              Questions to review:
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {missedLessons.map((m) => (
                <button
                  key={m.lessonId}
                  type="button"
                  className="preset-btn"
                  style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                  onClick={() => {
                    setAppMode('sim');
                    switchToTab(m.tab);
                  }}
                >
                  Review {m.title} →
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-title">{t('roadmap.lessonChecklist', 'Lesson Checklist')}</div>
        <div className="roadmap-lesson-checklist" id="roadmap-checklist">
          {ROADMAP_LESSONS.map((l) => {
            const qs = getQuestionsForLesson(l.id);
            const ans = quizHistory[l.id] ?? {};
            const mastered = qs.length > 0 && qs.every((q, i) => ans[i] === q.correct);
            return (
              <label className="roadmap-checklist-row" key={l.id}>
                <input type="checkbox" disabled checked={completedLessons.includes(l.id)} readOnly />
                <span dangerouslySetInnerHTML={{ __html: t(`lessons.${l.id}.title`, l.title) }} />
                {mastered && (
                  <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#059669', fontWeight: 600 }}>
                    Mastered
                  </span>
                )}
              </label>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn-secondary" onClick={handleExport}>
            Export progress (JSON)
          </button>
          <button type="button" className="btn-secondary" onClick={() => fileInputRef.current?.click()}>
            Import progress
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
          <button type="button" className="btn-secondary" onClick={() => setConfirming(true)}>
            {t('roadmap.resetProgress', 'Reset progress')}
          </button>
        </div>
        {importMsg && (
          <p className="bit-explainer" style={{ marginTop: 8 }}>
            {importMsg}
          </p>
        )}
      </div>

      {confirming && (
        <ConfirmModal
          title={t('roadmap.resetConfirmTitle', 'Reset all progress?')}
          message={t('roadmap.resetConfirmMessage', 'This clears every lesson\'s "read" status, quiz answers, and lab missions. This can\'t be undone.')}
          confirmLabel={t('roadmap.resetProgress', 'Reset progress')}
          danger
          onConfirm={() => { resetProgress(); setConfirming(false); }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

export default function RoadmapView() {
  const { t } = useI18n();
  const nav = useNav();
  const [subMode, setSubMode] = useState<'map' | 'progress'>('map');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const active = nav.mode === 'roadmap';

  const highlightTabs = useMemo(() => {
    const tr = LEARNING_TRACKS.find((item) => item.id === selectedTrackId);
    return tr ? new Set(tr.tabs) : null;
  }, [selectedTrackId]);

  return (
    <section id="roadmap-view" className={active ? 'active' : ''}>
      <div className={`roadmap-hero${subMode === 'map' ? ' roadmap-hero--full' : ''}`} id="roadmap-hero">
        <div className="compare-header">
          <h1 className="compare-title">{t('roadmap.title', 'Quantum Concepts')}</h1>
          <p className="compare-subtitle">{t('roadmap.subtitle', 'Click any concept to open its simulation')}</p>
        </div>
        <div className="mode-grid roadmap-mode-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', maxWidth: 480, margin: '0 auto 16px' }}>
          <button className={`preset-btn mode-btn${subMode === 'map' ? ' active' : ''}`} onClick={() => setSubMode('map')}>
            {t('roadmap.conceptMap', 'Concept Map')}
          </button>
          <button className="preset-btn mode-btn" onClick={() => { setAppMode('sim'); switchToTab('important-concepts'); }}>
            {t('nav.importantConcepts', 'Important Concepts')}
          </button>
          <button className={`preset-btn mode-btn${subMode === 'progress' ? ' active' : ''}`} onClick={() => setSubMode('progress')}>
            {t('roadmap.myProgress', 'My Progress')}
          </button>
        </div>
        {subMode === 'map' && (
          <LearningTracksBar selectedTrackId={selectedTrackId} onSelect={setSelectedTrackId} />
        )}
        {subMode === 'map' && <Mindmap visible={active} highlightTabs={highlightTabs} />}
        {subMode === 'map' && <MindmapFallback />}
      </div>
      {subMode === 'progress' && <ProgressPanel />}
    </section>
  );
}
