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
import {
  ROADMAP_LESSONS,
  MINDMAP_TREE,
  MINDMAP_NODE_TITLE_KEYS,
  MINDMAP_NODE_CATEGORY,
  MINDMAP_CATEGORY_COLOR,
  type MindmapCategory,
  type MindmapNode,
} from '../content/roadmapContent.ts';
import {
  LEARNING_TRACKS,
  TOTAL_LAB_MISSIONS,
  computeTrackSummary,
  getQuestionsForLesson,
  getTotalQuizQuestionCount,
  type LearningTrack,
} from '../content/learningData.ts';
import { firstSentence } from '../content/text.ts';
import { layoutMindmap } from '../core/mindmapLayout.ts';
import ConfirmModal from './ConfirmModal.tsx';

const EXPANDABLE_TOP_IDS = MINDMAP_TREE.filter((n) => n.children && n.children.length > 0).map((n) => n.id);

const CATEGORY_META: Array<{ id: MindmapCategory; labelKey: string; label: string; subtitleKey: string; subtitle: string; color: string }> = [
  {
    id: 'foundations',
    labelKey: 'roadmap.phaseFoundations',
    label: 'Foundations',
    subtitleKey: 'roadmap.phaseFoundationsSub',
    subtitle: 'Bits, qubits, linear algebra, gates, and circuits',
    color: MINDMAP_CATEGORY_COLOR.foundations,
  },
  {
    id: 'phenomena',
    labelKey: 'roadmap.phasePhenomena',
    label: 'Quantum Phenomena',
    subtitleKey: 'roadmap.phasePhenomenaSub',
    subtitle: 'Measurement, entanglement, tunneling, interference, and experiments',
    color: MINDMAP_CATEGORY_COLOR.phenomena,
  },
  {
    id: 'protocols',
    labelKey: 'roadmap.phaseProtocols',
    label: 'Protocols, Noise & Algorithms',
    subtitleKey: 'roadmap.phaseProtocolsSub',
    subtitle: 'Teleportation, superdense coding, QKD, error correction, and Grover search',
    color: MINDMAP_CATEGORY_COLOR.protocols,
  },
];

const TRACK_COLORS: Record<string, string> = {
  foundations: 'var(--mm-phenomena)',
  algorithms: 'var(--mm-foundations)',
  hardware: '#D97706',
  qec: 'var(--mm-protocols)',
};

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

function getLessonSummary(
  node: MindmapNode,
  t: (key: string, fallback?: string) => string,
): string {
  const direct = ROADMAP_LESSONS.find((l) => l.id === node.id);
  if (direct) return firstSentence(t(`lessons.${direct.id}.body`, direct.body));
  if (node.id === 'introduction') {
    return t(
      'intro.subtitle',
      'New to quantum computing? Start here — no physics or programming background needed.',
    );
  }
  if (node.id === 'mathsconcept') {
    return t(
      'maths.subtitle',
      'The mathematical language behind qubits — complex numbers, vectors, matrices, state vectors, Dirac notation, and tensor products.',
    );
  }
  if (node.tab) {
    const tabLesson = ROADMAP_LESSONS.find((l) => l.tab === node.tab);
    if (tabLesson) return firstSentence(t(`lessons.${tabLesson.id}.body`, tabLesson.body));
  }
  return '';
}

function flattenLeaves(children: MindmapNode[]): MindmapNode[] {
  const out: MindmapNode[] = [];
  for (const child of children) {
    if (child.children && child.children.length > 0) {
      out.push(...flattenLeaves(child.children));
    } else {
      out.push(child);
    }
  }
  return out;
}

function isNodeCompleted(node: MindmapNode, completedLessons: string[]): boolean {
  if (completedLessons.includes(node.id)) return true;
  if (node.id === 'mathsconcept') {
    const mathIds = ['maths-complex', 'maths-vectors', 'maths-matrices', 'maths-statevector', 'maths-dirac', 'maths-tensor'];
    return mathIds.every((id) => completedLessons.includes(id));
  }
  return false;
}

function LearningTracksBar({
  selectedTrackId,
  onSelect,
  viewStyle,
  onViewStyleChange,
}: {
  selectedTrackId: string | null;
  onSelect: (id: string | null) => void;
  viewStyle: 'map' | 'grid';
  onViewStyleChange: (next: 'map' | 'grid') => void;
}) {
  const { t } = useI18n();
  const { completedLessons } = useProgress();
  const activeTrack: LearningTrack | undefined = LEARNING_TRACKS.find((tr) => tr.id === selectedTrackId);

  const startTrack = (track: LearningTrack) => {
    const nextLessonId = track.lessonIds.find((id) => !completedLessons.includes(id)) ?? track.lessonIds[0];
    const lesson = ROADMAP_LESSONS.find((l) => l.id === nextLessonId);
    setAppMode('sim');
    switchToTab(lesson ? lesson.tab : track.tabs[0]);
  };

  return (
    <div className="home-tracks-wrap">
      <div className="home-toolbar-row">
        <div className="home-tracks-pills" role="group" aria-label="Learning tracks">
          <button
            type="button"
            className={`track-pill${selectedTrackId === null ? ' is-active' : ''}`}
            onClick={() => onSelect(null)}
          >
            <span>{t('roadmap.allTopics', 'All Topics')}</span>
            <span className="track-pill-count">{MINDMAP_TREE.length}</span>
          </button>
          {LEARNING_TRACKS.map((tr) => {
            const done = tr.lessonIds.filter((id) => completedLessons.includes(id)).length;
            const active = selectedTrackId === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                className={`track-pill${active ? ' is-active' : ''}`}
                style={{ '--track-accent': TRACK_COLORS[tr.id] || 'var(--zero)' } as React.CSSProperties}
                onClick={() => onSelect(active ? null : tr.id)}
              >
                <span className="track-pill-dot" aria-hidden="true" />
                <span>{t(`tracks.${tr.id}.name`, tr.name)}</span>
                <span className="track-pill-count">
                  {done}/{tr.lessonIds.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="home-view-switch" role="group" aria-label="Concept layout view">
          <button
            type="button"
            className={`home-view-btn${viewStyle === 'map' ? ' is-active' : ''}`}
            onClick={() => onViewStyleChange('map')}
            title={t('roadmap.conceptMap', 'Concept Map')}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="2.3" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="2.5" cy="4" r="1.5" fill="currentColor" />
              <circle cx="2.5" cy="12" r="1.5" fill="currentColor" />
              <circle cx="13.5" cy="4" r="1.5" fill="currentColor" />
              <circle cx="13.5" cy="12" r="1.5" fill="currentColor" />
              <path d="M4 4.8L6.2 6.8M4 11.2L6.2 9.2M12 4.8L9.8 6.8M12 11.2L9.8 9.2" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span>{t('roadmap.viewMap', 'Map')}</span>
          </button>
          <button
            type="button"
            className={`home-view-btn${viewStyle === 'grid' ? ' is-active' : ''}`}
            onClick={() => onViewStyleChange('grid')}
            title={t('roadmap.viewGrid', 'Grid')}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
              <rect x="9" y="2" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
              <rect x="2" y="9" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
              <rect x="9" y="9" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span>{t('roadmap.viewGrid', 'Grid')}</span>
          </button>
        </div>
      </div>

      {activeTrack && (
        <div
          className="track-spotlight"
          style={{ '--track-accent': TRACK_COLORS[activeTrack.id] || 'var(--zero)' } as React.CSSProperties}
        >
          <div className="track-spotlight-main">
            <div className="track-spotlight-badge">
              {t(`tracks.${activeTrack.id}.badge`, activeTrack.badge)} · {activeTrack.role}
            </div>
            <div className="track-spotlight-desc">{t(`tracks.${activeTrack.id}.description`, activeTrack.description)}</div>
          </div>
          <div className="track-spotlight-actions">
            {(() => {
              const done = activeTrack.lessonIds.filter((id) => completedLessons.includes(id)).length;
              const pct = Math.round((100 * done) / activeTrack.lessonIds.length);
              return (
                <div className="track-spotlight-progress">
                  <div className="track-mini-bar">
                    <div className="track-mini-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span>{done}/{activeTrack.lessonIds.length}</span>
                </div>
              );
            })()}
            <button
              type="button"
              className="btn-run track-spotlight-cta"
              onClick={() => startTrack(activeTrack)}
            >
              {activeTrack.lessonIds.some((id) => completedLessons.includes(id))
                ? t('roadmap.continueTrack', 'Continue track →')
                : t('roadmap.startTrack', 'Start track →')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Mindmap({
  visible,
  highlightTabs,
}: {
  visible: boolean;
  highlightTabs: Set<string> | null;
}) {
  const { t } = useI18n();
  const { completedLessons } = useProgress();
  const nodeTitle = useNodeTitle();
  const ref = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [hovered, setHovered] = useState<{ node: MindmapNode; rootId: string; color: string } | null>(null);
  const [size, setSize] = useState({ w: 1080, h: 460 });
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
        const next = { w: rect.width || 1080, h: Math.max(440, rect.height || 460) };
        return prev.w === next.w && prev.h === next.h ? prev : next;
      });
    };
    measure();
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 140);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [visible, expanded]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !visible) return;
    if (layout.height > size.h) {
      el.style.height = `${layout.height}px`;
      el.style.maxHeight = 'none';
    }
  }, [layout, size.h, visible]);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const anyExpanded = expanded.size > 0;
  const toggleAllExpanded = () => {
    if (anyExpanded) setExpanded(new Set());
    else setExpanded(new Set(EXPANDABLE_TOP_IDS));
  };

  const hoveredSummary = hovered ? getLessonSummary(hovered.node, t) : '';
  const hoveredDone = hovered ? isNodeCompleted(hovered.node, completedLessons) : false;

  return (
    <div className="mindmap-stage">
      <div className="mindmap-stage-bar">
        <span className="mindmap-stage-hint">
          {highlightTabs
            ? t('roadmap.showingTrackTopics', 'Showing {count} topics in selected track').replace('{count}', String(highlightTabs.size))
            : t('roadmap.interactiveSimHint', '{count} interactive simulations · click any topic to launch').replace('{count}', String(MINDMAP_TREE.length))}
        </span>
        <button
          type="button"
          className="mindmap-expand-all-btn"
          onClick={toggleAllExpanded}
        >
          {anyExpanded
            ? t('roadmap.collapseSubtopics', 'Collapse subtopics')
            : t('roadmap.expandSubtopics', 'Expand subtopics')}
        </button>
      </div>

      <div
        className="roadmap-mindmap"
        id="roadmap-mindmap"
        ref={ref}
        onMouseLeave={() => setHovered(null)}
      >
        <svg aria-hidden="true">
          <g className="mindmap-hub-orbit" transform={`translate(${layout.cx}, ${layout.cy})`}>
            <ellipse rx="116" ry="44" fill="none" stroke="var(--mm-protocols)" strokeWidth="1" strokeDasharray="3 5" opacity="0.48" />
            <ellipse rx="132" ry="56" fill="none" stroke="var(--zero)" strokeWidth="1" opacity="0.18" />
          </g>

          {layout.branches.map((b) => {
            const trackDimmed = highlightTabs !== null && b.tab ? !highlightTabs.has(b.tab) : false;
            const hoverActive = hovered !== null && hovered.rootId === b.rootId;
            const hoverDimmed = hovered !== null && hovered.rootId !== b.rootId;
            const opacity = trackDimmed ? 0.14 : hoverActive ? 0.98 : hoverDimmed ? 0.26 : 0.68;
            const showPulse = !reduceMotion && !trackDimmed && (!hovered || hoverActive);

            return (
              <g key={b.key} style={{ transition: 'opacity 0.18s ease', opacity }}>
                <path d={b.d} fill={b.color} />
                {showPulse && (
                  <>
                    <path id={`mindmap-branch-path-${b.key}`} d={b.center} fill="none" stroke="none" />
                    {[0, 0.52].map((phase) => {
                      const dur = Math.max(1.8, b.dist / 95);
                      return (
                        <circle
                          key={phase}
                          r={hoverActive ? '3.1' : '2.2'}
                          fill={b.color}
                          style={{ filter: `drop-shadow(0 0 4px ${b.color})` }}
                        >
                          <animateMotion
                            dur={`${dur.toFixed(2)}s`}
                            begin={`${(-phase * dur).toFixed(2)}s`}
                            repeatCount="indefinite"
                          >
                            <mpath href={`#mindmap-branch-path-${b.key}`} />
                          </animateMotion>
                        </circle>
                      );
                    })}
                  </>
                )}
              </g>
            );
          })}
        </svg>

        <div
          className="mindmap-center"
          style={{ left: layout.cx, top: layout.cy }}
        >
          <span className="mindmap-center-title">
            {t('mindmap.quantumWorld', 'Quantum World')}
          </span>
          <span className="mindmap-center-meta">
            {completedLessons.length}/{ROADMAP_LESSONS.length} {t('roadmap.lessonsWord', 'lessons')}
          </span>
        </div>

        {layout.nodes.map(({ node, rootId, x, y, depth, color }) => {
          const done = isNodeCompleted(node, completedLessons);
          const trackDimmed = highlightTabs !== null && node.tab ? !highlightTabs.has(node.tab) : false;
          const isHoveredBranch = hovered?.rootId === rootId;
          const hoverDimmed = hovered !== null && !isHoveredBranch;
          const title = nodeTitle(node);
          const isOpen = expanded.has(node.id);

          const cls = ['mindmap-node'];
          if (depth > 0) cls.push('mindmap-node--sub');
          if (done) cls.push('is-done');
          if (!node.tab) cls.push('mindmap-node--static');
          if (isHoveredBranch && hovered?.node.id === node.id) cls.push('is-hovered');

          const opacity = trackDimmed ? 0.28 : hoverDimmed ? 0.55 : 1;

          return (
            <button
              key={node.id}
              type="button"
              className={cls.join(' ')}
              style={{
                left: x,
                top: y,
                opacity,
                '--branch-color': color,
              } as React.CSSProperties}
              onMouseEnter={() => setHovered({ node, rootId, color })}
              onFocus={() => setHovered({ node, rootId, color })}
              onClick={() => node.tab && goToNode(node.id)}
            >
              {node.number !== undefined && (
                <span className="mindmap-num">{String(node.number).padStart(2, '0')}</span>
              )}
              <span className="mindmap-label">{title}</span>
              {done && <span className="mindmap-done-mark" aria-label="Completed">✓</span>}
              {node.children && (
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={isOpen ? `Collapse ${title} subtopics` : `Expand ${title} subtopics`}
                  aria-expanded={isOpen}
                  className={`mindmap-toggle${isOpen ? ' is-open' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(node.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      toggle(node.id);
                    }
                  }}
                >
                  {isOpen ? '−' : '+'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mindmap-stage-footer" aria-live="polite">
        {hovered ? (
          <div className="mindmap-preview">
            <span className="mindmap-preview-dot" style={{ background: hovered.color }} />
            <div className="mindmap-preview-copy">
              <div className="mindmap-preview-head">
                <strong className="mindmap-preview-title">
                  {hovered.node.number ? `${hovered.node.number}. ` : ''}
                  {nodeTitle(hovered.node)}
                </strong>
                {hoveredDone && <span className="mindmap-preview-badge">{t('roadmap.completedBadge', 'Completed ✓')}</span>}
              </div>
              {hoveredSummary && <p className="mindmap-preview-desc">{hoveredSummary}</p>}
            </div>
            <span className="mindmap-preview-action">{t('roadmap.openLab', 'Open lab →')}</span>
          </div>
        ) : (
          <div className="mindmap-legend">
            <div className="mindmap-legend-items">
              {CATEGORY_META.map((cat) => (
                <span key={cat.id} className="mindmap-legend-item">
                  <span className="mindmap-legend-dot" style={{ background: cat.color }} />
                  {t(cat.labelKey, cat.label)}
                </span>
              ))}
            </div>
            <span className="mindmap-legend-tip">
              {t('roadmap.legendTip', 'Hover a topic to preview · click + to explore subtopics')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function TopicGrid({
  highlightTabs,
  fallbackOnly = false,
}: {
  highlightTabs: Set<string> | null;
  fallbackOnly?: boolean;
}) {
  const { t } = useI18n();
  const { completedLessons } = useProgress();
  const nodeTitle = useNodeTitle();

  return (
    <div
      className={fallbackOnly ? 'roadmap-mindmap-fallback' : 'home-topic-grid-wrap'}
      id={fallbackOnly ? 'roadmap-mindmap-fallback' : undefined}
    >
      {CATEGORY_META.map((cat) => {
        const nodes = MINDMAP_TREE.filter((n) => MINDMAP_NODE_CATEGORY[n.id] === cat.id);
        return (
          <div key={cat.id} className="topic-phase-section">
            <div className="topic-phase-header">
              <span className="topic-phase-dot" style={{ background: cat.color }} />
              <h2 className="topic-phase-title">{t(cat.labelKey, cat.label)}</h2>
              <span className="topic-phase-sub">{t(cat.subtitleKey, cat.subtitle)}</span>
            </div>
            <div className="topic-cards-grid">
              {nodes.map((node) => {
                const done = isNodeCompleted(node, completedLessons);
                const dimmed = highlightTabs !== null && node.tab ? !highlightTabs.has(node.tab) : false;
                const title = nodeTitle(node);
                const summary = getLessonSummary(node, t);
                const subtopics = node.children ? flattenLeaves(node.children) : [];

                return (
                  <div
                    key={node.id}
                    className={`topic-card${done ? ' is-done' : ''}${dimmed ? ' is-dimmed' : ''}`}
                    style={{ '--branch-color': cat.color } as React.CSSProperties}
                  >
                    <button
                      type="button"
                      className="topic-card-main"
                      onClick={() => node.tab && goToNode(node.id)}
                    >
                      <div className="topic-card-top">
                        <span className="topic-card-num">
                          {node.number !== undefined ? String(node.number).padStart(2, '0') : '··'}
                        </span>
                        <span className="topic-card-title">{title}</span>
                        {done ? (
                          <span className="topic-card-status is-done">✓</span>
                        ) : (
                          <span className="topic-card-arrow" aria-hidden="true">→</span>
                        )}
                      </div>
                      {summary && <p className="topic-card-desc">{summary}</p>}
                    </button>

                    {subtopics.length > 0 && (
                      <div className="topic-card-chips">
                        {subtopics.map((child) => (
                          <button
                            key={child.id}
                            type="button"
                            className="topic-sub-chip"
                            onClick={() => goToNode(child.id)}
                          >
                            {nodeTitle(child)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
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
    [],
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

  const missionCount = Math.min(completedMissions.length, TOTAL_LAB_MISSIONS);
  const missionPct = Math.round((100 * missionCount) / TOTAL_LAB_MISSIONS);
  const quizPct = answeredTotal > 0 ? Math.round((100 * correctTotal) / answeredTotal) : 0;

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
      <div className="progress-kpi-grid">
        <div className="card progress-kpi-card">
          <div className="card-title">{t('roadmap.lessonsCompleted', 'Lessons Completed')}</div>
          <div className="progress-kpi-value" id="roadmap-progress-pct">
            {doneLessons}
            <span className="progress-kpi-denom">/{totalLessons}</span>
          </div>
          <div className="progress-row">
            <div className="track">
              <div
                className={`fill${doneLessons === 0 ? ' zero-fill' : ''}`}
                id="roadmap-progress-fill"
                style={{ width: `${pct}%`, background: 'var(--zero)' }}
              />
            </div>
            <span className="pct">{pct}%</span>
          </div>
        </div>

        <div className="card progress-kpi-card">
          <div className="card-title">{t('roadmap.labMissionsTitle', 'Hands-On Lab Missions')}</div>
          <div className="progress-kpi-value">
            {missionCount}
            <span className="progress-kpi-denom">/{TOTAL_LAB_MISSIONS}</span>
          </div>
          <div className="progress-row">
            <div className="track">
              <div
                className="fill"
                style={{ width: `${missionPct}%`, background: 'var(--mm-phenomena)' }}
              />
            </div>
            <span className="pct">{missionPct}%</span>
          </div>
        </div>

        <div className="card progress-kpi-card">
          <div className="card-title">{t('roadmap.quickCheckScore', 'Quiz Mastery')}</div>
          <div className="progress-kpi-value">
            {answeredTotal === 0 ? '—' : `${correctTotal}`}
            {answeredTotal > 0 && <span className="progress-kpi-denom">/{answeredTotal}</span>}
          </div>
          <p className="progress-kpi-sub" id="roadmap-quiz-score-text">
            {answeredTotal === 0
              ? `${totalQuestions} questions across all concepts`
              : `${quizPct}% accuracy · ${totalQuestions} total questions`}
          </p>
        </div>
      </div>

      {/* Role-Based Learning Pathways Completion Summary */}
      <div className="card" style={{ marginTop: 14 }}>
        <div className="progress-checklist-header">
          <div className="card-title" style={{ marginBottom: 0 }}>
            Role-Based Learning Pathways
          </div>
          <span className="progress-checklist-hint">4 curated tracks · self-paced progress</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 12,
            marginTop: 10,
          }}
        >
          {LEARNING_TRACKS.map((tr) => {
            const sum = computeTrackSummary(tr, completedLessons, quizHistory);
            const accent = TRACK_COLORS[tr.id] || 'var(--zero)';
            return (
              <div
                key={tr.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 11,
                  padding: '12px 14px',
                  background: 'var(--surface2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: accent, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {t(`tracks.${tr.id}.badge`, tr.badge)}
                  </span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.76rem', fontWeight: 700, color: 'var(--text)' }}>
                    {sum.percent}%
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text)' }}>
                  {t(`tracks.${tr.id}.name`, tr.name)}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text3)' }}>{tr.role}</div>
                <div className="track" style={{ height: 6, marginTop: 2 }}>
                  <div className="fill" style={{ width: `${sum.percent}%`, background: accent }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, gap: 6 }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text2)', fontFamily: "'JetBrains Mono', monospace" }}>
                    {sum.lessonsDone}/{sum.lessonsTotal} labs · {sum.quizzesCorrect}/{sum.quizzesTotal} quiz
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                    onClick={() => {
                      setAppMode('sim');
                      switchToTab(sum.nextTab);
                    }}
                  >
                    {sum.lessonsDone > 0 ? 'Continue →' : 'Start →'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {missedLessons.length > 0 && (
        <div className="card" style={{ marginTop: 14 }}>
          <div className="card-title">Questions to Review</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {missedLessons.map((m) => (
              <button
                key={m.lessonId}
                type="button"
                className="track-pill"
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

      <div className="card" style={{ marginTop: 14 }}>
        <div className="progress-checklist-header">
          <div className="card-title" style={{ marginBottom: 0 }}>
            {t('roadmap.lessonChecklist', 'Lesson Checklist')}
          </div>
          <span className="progress-checklist-hint">{t('roadmap.checklistHint', 'Click any lesson to open its simulator')}</span>
        </div>
        <div className="roadmap-lesson-checklist" id="roadmap-checklist">
          {ROADMAP_LESSONS.map((l) => {
            const done = completedLessons.includes(l.id);
            const qs = getQuestionsForLesson(l.id);
            const ans = quizHistory[l.id] ?? {};
            const mastered = qs.length > 0 && qs.every((q, i) => ans[i] === q.correct);
            return (
              <button
                type="button"
                className={`roadmap-checklist-row${done ? ' is-done' : ''}`}
                key={l.id}
                onClick={() => {
                  setAppMode('sim');
                  switchToTab(l.tab);
                }}
              >
                <span className={`checklist-check${done ? ' is-done' : ''}`} aria-hidden="true">
                  {done ? '✓' : ''}
                </span>
                <span
                  className="checklist-title"
                  dangerouslySetInnerHTML={{ __html: t(`lessons.${l.id}.title`, l.title) }}
                />
                {mastered ? (
                  <span className="checklist-badge is-mastered">{t('roadmap.masteredBadge', 'Mastered')}</span>
                ) : done ? (
                  <span className="checklist-badge is-read">{t('roadmap.readBadge', 'Read')}</span>
                ) : (
                  <span className="checklist-go" aria-hidden="true">→</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="progress-actions-row">
          <button type="button" className="btn-secondary" onClick={handleExport}>
            {t('roadmap.exportJson', 'Export progress (JSON)')}
          </button>
          <button type="button" className="btn-secondary" onClick={() => fileInputRef.current?.click()}>
            {t('roadmap.importProgress', 'Import progress')}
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
          <p className="bit-explainer" style={{ marginTop: 10 }}>
            {importMsg}
          </p>
        )}
      </div>

      {confirming && (
        <ConfirmModal
          title={t('roadmap.resetConfirmTitle', 'Reset all progress?')}
          message={t(
            'roadmap.resetConfirmMessage',
            'This clears every lesson\'s "read" status, quiz answers, and lab missions. This can\'t be undone.',
          )}
          confirmLabel={t('roadmap.resetProgress', 'Reset progress')}
          danger
          onConfirm={() => {
            resetProgress();
            setConfirming(false);
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

export default function RoadmapView() {
  const { t } = useI18n();
  const nav = useNav();
  const { completedLessons } = useProgress();
  const [subMode, setSubMode] = useState<'map' | 'progress'>('map');
  const [viewStyle, setViewStyle] = useState<'map' | 'grid'>('map');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const active = nav.mode === 'roadmap';

  const highlightTabs = useMemo(() => {
    const tr = LEARNING_TRACKS.find((item) => item.id === selectedTrackId);
    return tr ? new Set(tr.tabs) : null;
  }, [selectedTrackId]);

  const nextLesson = useMemo(
    () => ROADMAP_LESSONS.find((l) => !completedLessons.includes(l.id)) ?? null,
    [completedLessons],
  );

  const handlePrimaryCta = () => {
    if (completedLessons.length === 0) {
      goToNode('introduction');
    } else if (nextLesson) {
      setAppMode('sim');
      switchToTab(nextLesson.tab);
    } else {
      goToNode('circuit');
    }
  };

  const primaryCtaLabel =
    completedLessons.length === 0
      ? t('roadmap.startWithIntro', 'Start with Introduction →')
      : nextLesson
        ? `${t('roadmap.continuePrefix', 'Continue:')} ${t(`lessons.${nextLesson.id}.title`, nextLesson.title)} →`
        : t('roadmap.openCircuitLab', 'Open Circuit Lab →');

  return (
    <section id="roadmap-view" className={active ? 'active' : ''}>
      <div className={`roadmap-hero${subMode === 'map' ? ' roadmap-hero--full' : ''}`} id="roadmap-hero">
        <div className="home-header">
          <div className="home-header-copy">
            <div className="home-eyebrow">
              <span className="home-eyebrow-dot" aria-hidden="true" />
              <span>
                {t('roadmap.eyebrowLab', 'Interactive Quantum Lab')} · {completedLessons.length}/{ROADMAP_LESSONS.length}{' '}
                {t('roadmap.lessonsWord', 'lessons')}
              </span>
            </div>
            <h1 className="home-title">{t('roadmap.title', 'Quantum Concepts')}</h1>
            <p className="home-subtitle">
              {t('roadmap.subtitle', 'Click any concept to open its simulation')}
            </p>
          </div>

          <div className="home-header-actions">
            <button type="button" className="home-primary-cta" onClick={handlePrimaryCta}>
              {primaryCtaLabel}
            </button>
          </div>
        </div>

        <div className="home-nav-row">
          <div className="mode-grid roadmap-mode-grid">
            <button
              type="button"
              className={`preset-btn mode-btn${subMode === 'map' ? ' active' : ''}`}
              onClick={() => setSubMode('map')}
            >
              {t('roadmap.conceptMap', 'Concept Map')}
            </button>
            <button
              type="button"
              className="preset-btn mode-btn"
              onClick={() => {
                setAppMode('sim');
                switchToTab('important-concepts');
              }}
            >
              {t('nav.importantConcepts', 'Important Concepts')}
            </button>
            <button
              type="button"
              className={`preset-btn mode-btn${subMode === 'progress' ? ' active' : ''}`}
              onClick={() => setSubMode('progress')}
            >
              {t('roadmap.myProgress', 'My Progress')}
            </button>
            <button
              type="button"
              className="preset-btn mode-btn"
              onClick={() => {
                setAppMode('sim');
                switchToTab('classroom');
              }}
            >
              {t('nav.classroom', 'Classroom & Grading')}
            </button>
          </div>
        </div>

        {subMode === 'map' && (
          <LearningTracksBar
            selectedTrackId={selectedTrackId}
            onSelect={setSelectedTrackId}
            viewStyle={viewStyle}
            onViewStyleChange={setViewStyle}
          />
        )}

        {subMode === 'map' && viewStyle === 'map' && (
          <>
            <Mindmap visible={active} highlightTabs={highlightTabs} />
            <TopicGrid highlightTabs={highlightTabs} fallbackOnly />
          </>
        )}

        {subMode === 'map' && viewStyle === 'grid' && (
          <TopicGrid highlightTabs={highlightTabs} />
        )}
      </div>

      {subMode === 'progress' && <ProgressPanel />}
    </section>
  );
}
