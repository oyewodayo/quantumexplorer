import { useEffect, useState } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { useProgress } from '../hooks/useProgress.ts';
import { completeMission } from '../state/progress.ts';
import { renderInlineMathHtml } from './MathTex.tsx';

export interface MissionDef {
  id: string;
  title: string;
  goal: string;
  hint: string;
  check: () => boolean;
}

interface LabMissionProps {
  missions: MissionDef[];
  onReset?: () => void;
}

/**
 * Interactive simulator challenge bar. Evaluates the user's live quantum state
 * against concrete lab objectives and records mastery in progress state.
 */
export default function LabMission({ missions, onReset }: LabMissionProps) {
  const { t } = useI18n();
  const { completedMissions } = useProgress();
  const [activeIdx, setActiveIdx] = useState(() => {
    const firstUnsolved = missions.findIndex((m) => !completedMissions.includes(m.id));
    return firstUnsolved === -1 ? 0 : firstUnsolved;
  });
  const [showHint, setShowHint] = useState(false);

  const mission = missions[activeIdx] ?? missions[0];
  const isSolvedNow = mission ? mission.check() : false;
  const isCompleted = mission ? completedMissions.includes(mission.id) || isSolvedNow : false;

  useEffect(() => {
    if (mission && isSolvedNow && !completedMissions.includes(mission.id)) {
      completeMission(mission.id);
    }
  }, [mission, isSolvedNow, completedMissions]);

  if (!mission) return null;

  const solvedCount = missions.filter((m) => completedMissions.includes(m.id)).length;

  return (
    <div
      className="card"
      style={{
        maxWidth: 820,
        margin: '0 auto 16px',
        borderColor: isCompleted ? 'color-mix(in srgb, var(--success) 55%, var(--border))' : 'var(--border2)',
        background: isCompleted
          ? 'color-mix(in srgb, var(--success) 7%, var(--surface))'
          : 'var(--surface)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              padding: '3px 9px',
              borderRadius: 999,
              background: isCompleted ? 'var(--success-dim)' : 'var(--zero-dim)',
              color: isCompleted ? 'var(--success)' : 'var(--zero)',
            }}
          >
            {isCompleted
              ? t('labMission.complete', 'Mission Complete ✓')
              : `${t('labMission.label', 'Lab Mission')} ${activeIdx + 1}/${missions.length}`}
          </span>
          <strong
            style={{ fontSize: '0.92rem' }}
            dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(mission.title) }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {missions.map((m, idx) => {
            const done = completedMissions.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                className={`preset-btn${idx === activeIdx ? ' active' : ''}`}
                style={{
                  padding: '3px 9px',
                  fontSize: '0.75rem',
                  borderColor: done ? 'var(--success)' : undefined,
                }}
                onClick={() => {
                  setActiveIdx(idx);
                  setShowHint(false);
                }}
                title={m.title}
              >
                {done ? `✓ ${idx + 1}` : idx + 1}
              </button>
            );
          })}
          <span style={{ fontSize: '0.76rem', color: 'var(--text2)', marginLeft: 4 }}>
            {solvedCount}/{missions.length}
          </span>
        </div>
      </div>

      <p
        className="bit-explainer"
        style={{ marginTop: 8, marginBottom: 0 }}
        dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(mission.goal) }}
      />

      {showHint && !isCompleted && (
        <p
          className="bit-explainer"
          style={{
            marginTop: 8,
            marginBottom: 0,
            padding: '7px 11px',
            borderRadius: 8,
            background: 'var(--surface2)',
            fontSize: '0.84rem',
          }}
          dangerouslySetInnerHTML={{
            __html: `<strong>${t('labMission.hintPrefix', 'Hint:')}</strong> ${renderInlineMathHtml(mission.hint)}`,
          }}
        />
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        {!isCompleted && (
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '4px 11px', fontSize: '0.78rem' }}
            onClick={() => setShowHint((h) => !h)}
          >
            {showHint ? t('labMission.hideHint', 'Hide hint') : t('labMission.showHint', 'Show hint')}
          </button>
        )}
        {onReset && (
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '4px 11px', fontSize: '0.78rem' }}
            onClick={onReset}
          >
            {t('labMission.resetSimulator', 'Reset simulator')}
          </button>
        )}
        {isCompleted && activeIdx + 1 < missions.length && (
          <button
            type="button"
            className="btn-run"
            style={{ padding: '4px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              setActiveIdx(activeIdx + 1);
              setShowHint(false);
            }}
          >
            {t('labMission.nextMission', 'Next mission →')}
          </button>
        )}
      </div>
    </div>
  );
}
