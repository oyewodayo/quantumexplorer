// Saved learning progress: lessons read, multi-question quiz answers,
// and hands-on lab missions completed. Persisted in localStorage.
const STORAGE_KEY = 'qe-roadmap-progress';

export interface ProgressState {
  completedLessons: string[];
  /** Legacy Q0 answer per lesson (kept in sync for backwards compatibility). */
  quizAnswers: Record<string, number>;
  /** Multi-question answers: lessonId -> questionIndex -> chosen option index. */
  quizHistory: Record<string, Record<number, number>>;
  /** IDs of hands-on simulator lab missions solved. */
  completedMissions: string[];
}

function normalize(raw: unknown): ProgressState {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
  const completedLessons = Array.isArray(obj?.completedLessons)
    ? (obj!.completedLessons.filter((x) => typeof x === 'string') as string[])
    : [];

  const quizAnswers: Record<string, number> = {};
  if (obj && typeof obj.quizAnswers === 'object' && obj.quizAnswers !== null) {
    Object.entries(obj.quizAnswers as Record<string, unknown>).forEach(([k, v]) => {
      if (typeof v === 'number' && Number.isInteger(v) && v >= 0) quizAnswers[k] = v;
    });
  }

  const quizHistory: Record<string, Record<number, number>> = {};
  if (obj && typeof obj.quizHistory === 'object' && obj.quizHistory !== null) {
    Object.entries(obj.quizHistory as Record<string, unknown>).forEach(([lessonId, map]) => {
      if (map && typeof map === 'object') {
        const cleanMap: Record<number, number> = {};
        Object.entries(map as Record<string, unknown>).forEach(([qIdx, choice]) => {
          const n = Number(qIdx);
          if (Number.isInteger(n) && n >= 0 && typeof choice === 'number' && Number.isInteger(choice) && choice >= 0) {
            cleanMap[n] = choice;
          }
        });
        if (Object.keys(cleanMap).length > 0) quizHistory[lessonId] = cleanMap;
      }
    });
  }
  // Backfill legacy quizAnswers into quizHistory[lessonId][0]
  Object.entries(quizAnswers).forEach(([lessonId, choice]) => {
    if (!quizHistory[lessonId]) quizHistory[lessonId] = {};
    if (quizHistory[lessonId][0] === undefined) quizHistory[lessonId][0] = choice;
  });

  const completedMissions = Array.isArray(obj?.completedMissions)
    ? (obj!.completedMissions.filter((x) => typeof x === 'string') as string[])
    : [];

  return { completedLessons, quizAnswers, quizHistory, completedMissions };
}

function load(): ProgressState {
  try {
    const item = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    return normalize(item ? JSON.parse(item) : null);
  } catch {
    return normalize(null);
  }
}

let state: ProgressState = load();
const listeners = new Set<() => void>();

function commit(next: ProgressState): void {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* private mode */ }
  listeners.forEach((fn) => fn());
}

export const getProgress = (): ProgressState => state;

export function subscribeProgress(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function toggleLesson(id: string): void {
  const done = state.completedLessons.includes(id);
  commit({
    ...state,
    completedLessons: done
      ? state.completedLessons.filter((x) => x !== id)
      : [...state.completedLessons, id],
  });
}

/** Records a quiz answer. Only auto-marks the lesson read when answered correctly. */
export function answerQuizQuestion(
  lessonId: string,
  questionIdx: number,
  choice: number,
  isCorrect: boolean
): void {
  const prevLessonMap = state.quizHistory[lessonId] ?? {};
  const nextHistory = {
    ...state.quizHistory,
    [lessonId]: { ...prevLessonMap, [questionIdx]: choice },
  };
  const nextAnswers =
    questionIdx === 0 ? { ...state.quizAnswers, [lessonId]: choice } : state.quizAnswers;
  const nextCompleted =
    isCorrect && !state.completedLessons.includes(lessonId)
      ? [...state.completedLessons, lessonId]
      : state.completedLessons;

  commit({
    ...state,
    completedLessons: nextCompleted,
    quizAnswers: nextAnswers,
    quizHistory: nextHistory,
  });
}

/** Legacy helper for single-question callers. */
export function answerQuiz(id: string, choice: number, isCorrect = true): void {
  answerQuizQuestion(id, 0, choice, isCorrect);
}

/** Clears one question's answer so the learner can retry it. */
export function clearQuizQuestion(lessonId: string, questionIdx: number): void {
  const prevLessonMap = state.quizHistory[lessonId];
  if (!prevLessonMap || prevLessonMap[questionIdx] === undefined) return;
  const nextLessonMap = { ...prevLessonMap };
  delete nextLessonMap[questionIdx];

  const nextHistory = { ...state.quizHistory };
  if (Object.keys(nextLessonMap).length === 0) delete nextHistory[lessonId];
  else nextHistory[lessonId] = nextLessonMap;

  const nextAnswers = { ...state.quizAnswers };
  if (questionIdx === 0) delete nextAnswers[lessonId];

  commit({
    ...state,
    quizAnswers: nextAnswers,
    quizHistory: nextHistory,
  });
}

/** Marks a hands-on simulator lab mission as completed. */
export function completeMission(missionId: string): void {
  if (state.completedMissions.includes(missionId)) return;
  commit({
    ...state,
    completedMissions: [...state.completedMissions, missionId],
  });
}

export function exportProgressJSON(): string {
  return JSON.stringify(
    {
      app: 'Quantum Explorer',
      version: 2,
      exportedAt: new Date().toISOString(),
      progress: state,
    },
    null,
    2
  );
}

export function importProgressJSON(rawText: string): { ok: boolean; error?: string } {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const payload = parsed && typeof parsed === 'object' && 'progress' in parsed ? parsed.progress : parsed;
    const normalized = normalize(payload);
    commit(normalized);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Invalid JSON file. Please select a Quantum Explorer progress backup.' };
  }
}

export function resetProgress(): void {
  commit({ completedLessons: [], quizAnswers: {}, quizHistory: {}, completedMissions: [] });
}
