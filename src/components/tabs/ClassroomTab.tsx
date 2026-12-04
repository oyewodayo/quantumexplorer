import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_GATE_TOKENS,
  BUILTIN_PROBLEM_SETS,
  decodeProblemSetParam,
  encodeProblemSetParam,
  encodeSingleChallengeParam,
  exportGradesCSV,
  gradeCircuitAgainstProblem,
  gradeSubmission,
  parseSubmissionJSON,
  simulateGatesOnN,
  starterQasmForQubits,
  type AllowedGateToken,
  type CircuitProblem,
  type GradedSubmissionReport,
  type ProblemSet,
  type StudentSubmission,
} from '../../core/classroom.ts';
import { parseOpenQASM, qubitCountToCircuitMode } from '../../core/circuitExport.ts';
import { MAX_CIRCUIT_QUBITS } from '../../core/nQubit.ts';
import { useNav } from '../../hooks/useNav.ts';
import { setAppMode, setNav, setTabSub, switchToTab } from '../../state/nav.ts';
import MathTex, { renderInlineMathHtml } from '../MathTex.tsx';

type ClassroomSubMode = 'solve' | 'studio' | 'grader';

const BUILTIN_SHORT_LABELS = [
  'PS1 · Entanglement',
  'PS2 · Reversible Logic',
  'PS3 · QEC & Syndromes',
];

function downloadTextFile(filename: string, content: string, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function makeSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'problem-set'
  );
}

function quickSnippetsForProblem(p: CircuitProblem): string[] {
  const allowed = new Set<AllowedGateToken>(
    p.allowedGates && p.allowedGates.length > 0 ? p.allowedGates : ALL_GATE_TOKENS
  );
  const chips: string[] = [];
  for (const g of ['H', 'X', 'Z', 'S', 'T'] as const) {
    if (allowed.has(g)) chips.push(`${g.toLowerCase()} q[0];`);
  }
  if (p.numQubits >= 2 && allowed.has('CNOT')) {
    chips.push('cx q[0], q[1];');
  }
  if (p.numQubits >= 3 && allowed.has('TOFFOLI')) {
    chips.push('ccx q[0], q[1], q[2];');
  }
  return chips.slice(0, 6);
}

function buildDemoSubmissions(pset: ProblemSet): Array<{ fileName: string; submission: StudentSubmission }> {
  const now = new Date().toISOString();

  const ans1: StudentSubmission['answers'] = {};
  for (const p of pset.problems) {
    ans1[p.id] = { qasm: p.referenceQasm };
  }

  const ans2: StudentSubmission['answers'] = {};
  pset.problems.forEach((p, idx) => {
    if (idx === 1) {
      ans2[p.id] = {
        qasm: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[${p.numQubits}];\nh q[0];`,
      };
    } else {
      ans2[p.id] = { qasm: p.referenceQasm };
    }
  });

  const ans3: StudentSubmission['answers'] = {};
  pset.problems.forEach((p) => {
    ans3[p.id] = {
      qasm: `${p.referenceQasm}\nx q[0];\nx q[0];\nx q[0];\nx q[0];`,
    };
  });

  return [
    {
      fileName: 'ada_lovelace.qesub.json',
      submission: {
        version: 1,
        problemSetId: pset.id,
        problemSetTitle: pset.title,
        studentName: 'Ada Lovelace',
        studentId: 'STU-1042',
        submittedAt: now,
        answers: ans1,
      },
    },
    {
      fileName: 'richard_feynman.qesub.json',
      submission: {
        version: 1,
        problemSetId: pset.id,
        problemSetTitle: pset.title,
        studentName: 'Richard Feynman',
        studentId: 'STU-1089',
        submittedAt: now,
        answers: ans2,
      },
    },
    {
      fileName: 'emmy_noether.qesub.json',
      submission: {
        version: 1,
        problemSetId: pset.id,
        problemSetTitle: pset.title,
        studentName: 'Emmy Noether',
        studentId: 'STU-1105',
        submittedAt: now,
        answers: ans3,
      },
    },
  ];
}

export default function ClassroomTab() {
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'classroom';

  const [subMode, setSubMode] = useState<ClassroomSubMode>('solve');
  const [problemSet, setProblemSet] = useState<ProblemSet>(() => BUILTIN_PROBLEM_SETS[0]);

  // Student solver state
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Grader state
  const [loadedSubs, setLoadedSubs] = useState<Array<{ fileName: string; submission: StudentSubmission }>>([]);
  const [graderErrors, setGraderErrors] = useState<string[]>([]);
  const [expandedStudentIdx, setExpandedStudentIdx] = useState<number | null>(null);
  const [graderDragOver, setGraderDragOver] = useState(false);

  const psetInputRef = useRef<HTMLInputElement | null>(null);
  const subsInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!nav.sharedProblemSetParam) return;
    const decoded = decodeProblemSetParam(nav.sharedProblemSetParam);
    if (decoded) {
      setProblemSet(decoded);
      setSubMode('solve');
    }
  }, [nav.sharedProblemSetParam]);

  const getAnswerQasm = (p: CircuitProblem): string =>
    answers[p.id] !== undefined ? answers[p.id] : starterQasmForQubits(p.numQubits);

  const liveStudentGrades = useMemo(
    () =>
      problemSet.problems.map((p) => {
        const starter = starterQasmForQubits(p.numQubits);
        const qasm = answers[p.id] !== undefined ? answers[p.id] : starter;
        const isUntouched = answers[p.id] === undefined || qasm.trim() === starter.trim();
        return {
          problem: p,
          qasm,
          isUntouched,
          grade: gradeCircuitAgainstProblem(p, qasm),
        };
      }),
    [problemSet, answers]
  );

  const studentTotalEarned = liveStudentGrades.reduce((s, x) => s + x.grade.earnedPoints, 0);
  const studentTotalMax = liveStudentGrades.reduce((s, x) => s + x.grade.maxPoints, 0);

  const gradedReports: GradedSubmissionReport[] = useMemo(
    () => loadedSubs.map(({ fileName, submission }) => gradeSubmission(problemSet, submission, fileName)),
    [loadedSubs, problemSet]
  );

  const classStats = useMemo(() => {
    if (gradedReports.length === 0) return null;
    const avgPct = gradedReports.reduce((s, r) => s + r.percent, 0) / gradedReports.length;
    const perfectCount = gradedReports.filter((r) => r.totalEarned === r.totalMax && r.totalMax > 0).length;
    const perProblemPass = problemSet.problems.map((p) => {
      const passed = gradedReports.filter((r) => r.results.find((x) => x.problemId === p.id)?.passed).length;
      return {
        id: p.id,
        title: p.title,
        passed,
        total: gradedReports.length,
        pct: Math.round((100 * passed) / gradedReports.length),
      };
    });
    return { avgPct, perfectCount, perProblemPass };
  }, [gradedReports, problemSet]);

  function flashCopy(msg: string) {
    setCopyFeedback(msg);
    setTimeout(() => setCopyFeedback(null), 2600);
  }

  async function copyProblemSetLink() {
    const encoded = encodeProblemSetParam(problemSet);
    const url = `${location.origin}/classroom?pset=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      flashCopy('Shareable Problem Set URL copied to clipboard.');
    } catch {
      flashCopy('Copy failed — use Export Set instead.');
    }
  }

  async function copySingleChallengeLink(p: CircuitProblem) {
    const encoded = encodeSingleChallengeParam(p);
    const url = `${location.origin}/quantum-circuits?challenge=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      flashCopy(`Slide challenge link copied for "${p.title}".`);
    } catch {
      flashCopy('Copy failed.');
    }
  }

  function openProblemInCircuitBuilder(p: CircuitProblem) {
    const encoded = encodeSingleChallengeParam(p);
    setNav({ sharedChallengeParam: encoded });
    setTabSub('circuit', {
      circuitDomain: 'quantum',
      circuitMode: qubitCountToCircuitMode(p.numQubits),
    });
    setAppMode('sim');
    switchToTab('circuit');
  }

  function appendQuickGate(p: CircuitProblem, snippet: string) {
    const cur = getAnswerQasm(p).trimEnd();
    setAnswers((prev) => ({ ...prev, [p.id]: `${cur}\n${snippet}` }));
  }

  function handleExportSubmission() {
    const sub: StudentSubmission = {
      version: 1,
      problemSetId: problemSet.id,
      problemSetTitle: problemSet.title,
      studentName: studentName.trim() || 'Student',
      studentId: studentId.trim() || 'UNSPECIFIED',
      submittedAt: new Date().toISOString(),
      answers: Object.fromEntries(
        problemSet.problems.map((p) => [p.id, { qasm: getAnswerQasm(p) }])
      ),
    };
    const fname = `${makeSlug(sub.studentName)}_${makeSlug(problemSet.id)}.qesub.json`;
    downloadTextFile(fname, JSON.stringify(sub, null, 2));
    flashCopy(`Downloaded ${fname} — ready to upload to Canvas, Moodle, or Gradescope.`);
  }

  function handleImportProblemSetFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ProblemSet;
        if (parsed && Array.isArray(parsed.problems) && parsed.problems.length > 0) {
          setProblemSet({ ...parsed, version: 1 });
          flashCopy(`Loaded "${parsed.title}" (${parsed.problems.length} problems).`);
        } else {
          flashCopy('Invalid problem set file.');
        }
      } catch {
        flashCopy('Could not read problem set file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  async function ingestSubmissionFiles(files: FileList | File[]) {
    const list = Array.from(files);
    const nextSubs: Array<{ fileName: string; submission: StudentSubmission }> = [];
    const nextErrs: string[] = [];

    for (const file of list) {
      try {
        const text = await file.text();
        const res = parseSubmissionJSON(text);
        if (res.ok) {
          nextSubs.push({ fileName: file.name, submission: res.submission });
        } else {
          nextErrs.push(`${file.name}: ${res.error}`);
        }
      } catch {
        nextErrs.push(`${file.name}: Failed to read file.`);
      }
    }

    if (nextSubs.length > 0) setLoadedSubs((prev) => [...prev, ...nextSubs]);
    if (nextErrs.length > 0) setGraderErrors((prev) => [...prev, ...nextErrs]);
  }

  function updateProblem(idx: number, patch: Partial<CircuitProblem>) {
    setProblemSet((prev) => ({
      ...prev,
      problems: prev.problems.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));
  }

  function toggleAllowedGate(idx: number, token: AllowedGateToken) {
    const p = problemSet.problems[idx];
    const current = new Set<AllowedGateToken>(
      p.allowedGates && p.allowedGates.length > 0 ? p.allowedGates : ALL_GATE_TOKENS
    );
    if (current.has(token)) {
      if (current.size > 1) current.delete(token);
    } else {
      current.add(token);
    }
    const arr = ALL_GATE_TOKENS.filter((t) => current.has(t));
    updateProblem(idx, {
      allowedGates: arr.length === ALL_GATE_TOKENS.length ? undefined : arr,
    });
  }

  function addNewProblem() {
    const nextIdx = problemSet.problems.length + 1;
    const newProb: CircuitProblem = {
      id: `p${nextIdx}-${Date.now().toString(36).slice(-4)}`,
      title: `Problem ${nextIdx}: Custom Quantum State`,
      prompt: 'Construct the target quantum state using valid gates.',
      numQubits: 2,
      points: 10,
      targetMode: 'statevector',
      referenceQasm: 'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\nh q[0];\ncx q[0],q[1];',
      fidelityThreshold: 0.999,
      maxGates: 4,
    };
    setProblemSet((prev) => ({ ...prev, problems: [...prev.problems, newProb] }));
  }

  function removeProblem(idx: number) {
    if (problemSet.problems.length <= 1) return;
    setProblemSet((prev) => ({
      ...prev,
      problems: prev.problems.filter((_, i) => i !== idx),
    }));
  }

  return (
    <section
      id="tab-classroom"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">Quantum Classroom &amp; Auto-Grader</h1>
        <p className="compare-subtitle">
          Author shareable problem sets, solve constrained circuit challenges with live exact statevector verification, and bulk auto-grade student submissions for Canvas or Moodle.
        </p>
      </div>

      <div className="classroom-layout">
        {/* Clean 3-tab mode bar (same pattern as QEC & Algorithms labs) */}
        <div className="qec-mode-bar" role="tablist" aria-label="Classroom Mode">
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'solve'}
            className={`preset-btn qec-mode-btn${subMode === 'solve' ? ' active' : ''}`}
            onClick={() => setSubMode('solve')}
          >
            Solve Problem Set
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'studio'}
            className={`preset-btn qec-mode-btn${subMode === 'studio' ? ' active' : ''}`}
            onClick={() => setSubMode('studio')}
          >
            Instructor Studio
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'grader'}
            className={`preset-btn qec-mode-btn${subMode === 'grader' ? ' active' : ''}`}
            onClick={() => setSubMode('grader')}
          >
            Bulk Auto-Grader
          </button>
        </div>

        {/* Sleek Problem Set Toolbar */}
        <div className="classroom-set-bar">
          <div className="classroom-set-group">
            <span className="classroom-set-label">Templates</span>
            {BUILTIN_PROBLEM_SETS.map((ps, i) => (
              <button
                key={ps.id}
                type="button"
                className={`preset-btn${problemSet.id === ps.id ? ' active' : ''}`}
                style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                onClick={() => setProblemSet(ps)}
              >
                {BUILTIN_SHORT_LABELS[i] ?? `PS${i + 1}`}
              </button>
            ))}
          </div>

          <div className="classroom-set-group">
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '5px 11px', fontSize: '0.78rem' }}
              onClick={() => psetInputRef.current?.click()}
            >
              Import Set
            </button>
            <input
              ref={psetInputRef}
              type="file"
              accept="application/json,.json,.qeset.json"
              style={{ display: 'none' }}
              onChange={handleImportProblemSetFile}
            />
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '5px 11px', fontSize: '0.78rem' }}
              onClick={() =>
                downloadTextFile(`${makeSlug(problemSet.id)}.qeset.json`, JSON.stringify(problemSet, null, 2))
              }
            >
              Export Set
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '5px 11px', fontSize: '0.78rem' }}
              onClick={() => void copyProblemSetLink()}
            >
              Share Link
            </button>
          </div>
        </div>

        {copyFeedback && <div className="classroom-toast">{copyFeedback}</div>}

        {/* ─── MODE 1: STUDENT PROBLEM SET SOLVER ─── */}
        {subMode === 'solve' && (
          <>
            <div className="card classroom-hero-card">
              <div className="classroom-hero-top">
                <div>
                  {problemSet.course && (
                    <div className="classroom-course-tag">
                      {problemSet.course}
                      {problemSet.instructor ? ` · ${problemSet.instructor}` : ''}
                    </div>
                  )}
                  <h2 className="classroom-set-title">{problemSet.title}</h2>
                  {problemSet.description && (
                    <p className="classroom-set-desc">{problemSet.description}</p>
                  )}
                </div>

                <div
                  className={`classroom-score-pill${
                    studentTotalEarned === studentTotalMax && studentTotalMax > 0 ? ' is-perfect' : ''
                  }`}
                >
                  <div className="classroom-score-label">Live Score</div>
                  <div className="classroom-score-val">
                    {studentTotalEarned} / {studentTotalMax}
                  </div>
                  <div className="classroom-score-sub">
                    {studentTotalMax > 0 ? `${Math.round((100 * studentTotalEarned) / studentTotalMax)}%` : '0%'}
                  </div>
                </div>
              </div>

              <div className="classroom-submit-row">
                <input
                  type="text"
                  className="classroom-input"
                  placeholder="Student Name (e.g. Ada Lovelace)"
                  aria-label="Student Name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  style={{ flex: '1 1 210px' }}
                />
                <input
                  type="text"
                  className="classroom-input"
                  placeholder="Student ID / Email (optional)"
                  aria-label="Student ID"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  style={{ flex: '1 1 180px' }}
                />
                <button type="button" className="btn-run" onClick={handleExportSubmission}>
                  Download Submission
                </button>
              </div>
            </div>

            {liveStudentGrades.map(({ problem, qasm, isUntouched, grade }, idx) => {
              const showErr = !isUntouched && !grade.passed;
              const quickChips = quickSnippetsForProblem(problem);
              return (
                <div
                  key={problem.id}
                  className={`card classroom-problem-card${grade.passed ? ' is-passed' : ''}`}
                >
                  <div className="classroom-problem-head">
                    <div className="classroom-problem-title-row">
                      <span className="classroom-problem-num">{grade.passed ? '✓' : idx + 1}</span>
                      <span
                        className="classroom-problem-title"
                        dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(problem.title) }}
                      />
                      <span className={`classroom-pts-badge${grade.passed ? ' is-passed' : ''}`}>
                        {grade.passed ? `${problem.points} / ${problem.points} pts` : `0 / ${problem.points} pts`}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                        onClick={() => openProblemInCircuitBuilder(problem)}
                      >
                        Build Visually →
                      </button>
                      {problem.hint && (
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                          onClick={() =>
                            setShownHints((prev) => ({ ...prev, [problem.id]: !prev[problem.id] }))
                          }
                        >
                          {shownHints[problem.id] ? 'Hide Hint' : 'Hint'}
                        </button>
                      )}
                    </div>
                  </div>

                  <p
                    className="classroom-problem-prompt"
                    dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(problem.prompt) }}
                  />

                  <div className="classroom-meta-pills">
                    <span className="classroom-meta-pill">
                      {problem.numQubits} {problem.numQubits === 1 ? 'Qubit' : 'Qubits'}
                    </span>
                    <span className="classroom-meta-pill">
                      {problem.targetMode === 'statevector' ? 'Exact State Fidelity' : 'Probabilities'} ≥{' '}
                      {(problem.fidelityThreshold * 100).toFixed(1)}%
                    </span>
                    {problem.maxGates && (
                      <span className="classroom-meta-pill">Max {problem.maxGates} gates</span>
                    )}
                    {problem.allowedGates && (
                      <span className="classroom-meta-pill">Allowed: {problem.allowedGates.join(', ')}</span>
                    )}
                  </div>

                  {problem.hint && shownHints[problem.id] && (
                    <div className="classroom-hint-box">
                      <strong>Hint:</strong>{' '}
                      <span dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(problem.hint) }} />
                    </div>
                  )}

                  <div className="classroom-quick-gates">
                    <span className="classroom-set-label" style={{ marginRight: 2 }}>
                      Quick insert
                    </span>
                    {quickChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className="classroom-quick-gate-btn"
                        onClick={() => appendQuickGate(problem, chip)}
                      >
                        + {chip}
                      </button>
                    ))}
                    {!isUntouched && (
                      <button
                        type="button"
                        className="classroom-quick-gate-btn"
                        style={{ marginLeft: 'auto' }}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [problem.id]: starterQasmForQubits(problem.numQubits),
                          }))
                        }
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <textarea
                    aria-label={`OpenQASM 2.0 solution for ${problem.title}`}
                    className="classroom-code-editor"
                    value={qasm}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [problem.id]: e.target.value }))
                    }
                    rows={5}
                    spellCheck={false}
                  />

                  <div
                    className={`classroom-status-bar${
                      grade.passed ? ' is-passed' : showErr ? ' is-error' : ''
                    }`}
                  >
                    {isUntouched ? (
                      <span style={{ color: 'var(--text3)' }}>
                        Add gates above (or click <strong>Build Visually →</strong>) to verify your circuit live.
                      </span>
                    ) : (
                      <>
                        <span className="classroom-status-metrics">
                          Fidelity: <strong>{(grade.stateFidelity * 100).toFixed(2)}%</strong> · Prob Acc:{' '}
                          <strong>{(grade.probAccuracy * 100).toFixed(2)}%</strong> · Gates:{' '}
                          <strong>{grade.gateCount}</strong>
                        </span>
                        {grade.passed ? (
                          <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                            All physics &amp; gate constraints satisfied ✓
                          </span>
                        ) : (
                          <span style={{ color: 'var(--danger)', fontWeight: 500 }}>
                            {grade.violations.join(' ')}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* ─── MODE 2: INSTRUCTOR STUDIO ─── */}
        {subMode === 'studio' && (
          <>
            <div className="card" style={{ padding: '20px 22px' }}>
              <div className="card-title">Problem Set Details</div>
              <div className="adv-two-grid" style={{ gap: 12 }}>
                <label className="classroom-field">
                  <span>Title</span>
                  <input
                    type="text"
                    className="classroom-input"
                    value={problemSet.title}
                    onChange={(e) =>
                      setProblemSet((p) => ({ ...p, title: e.target.value, id: makeSlug(e.target.value) }))
                    }
                  />
                </label>
                <label className="classroom-field">
                  <span>Course &amp; Term</span>
                  <input
                    type="text"
                    className="classroom-input"
                    value={problemSet.course ?? ''}
                    onChange={(e) => setProblemSet((p) => ({ ...p, course: e.target.value }))}
                  />
                </label>
                <label className="classroom-field">
                  <span>Instructor</span>
                  <input
                    type="text"
                    className="classroom-input"
                    value={problemSet.instructor ?? ''}
                    onChange={(e) => setProblemSet((p) => ({ ...p, instructor: e.target.value }))}
                  />
                </label>
                <label className="classroom-field">
                  <span>Description</span>
                  <input
                    type="text"
                    className="classroom-input"
                    value={problemSet.description ?? ''}
                    onChange={(e) => setProblemSet((p) => ({ ...p, description: e.target.value }))}
                  />
                </label>
              </div>
            </div>

            {problemSet.problems.map((p, idx) => {
              const refParsed = parseOpenQASM(p.referenceQasm);
              const targetTex = refParsed.ok
                ? simulateGatesOnN(p.numQubits, refParsed.gates).getLatexFormula()
                : null;
              return (
                <div key={p.id} className="card classroom-problem-card">
                  <div className="classroom-problem-head">
                    <div className="classroom-problem-title-row">
                      <span className="classroom-problem-num">{idx + 1}</span>
                      <span className="classroom-problem-title">Problem {idx + 1}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                        onClick={() => void copySingleChallengeLink(p)}
                      >
                        Copy Slide Link
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={problemSet.problems.length <= 1}
                        style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                        onClick={() => removeProblem(idx)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="adv-two-grid" style={{ gap: 12 }}>
                    <label className="classroom-field">
                      <span>Problem Title</span>
                      <input
                        type="text"
                        className="classroom-input"
                        value={p.title}
                        onChange={(e) => updateProblem(idx, { title: e.target.value })}
                      />
                    </label>
                    <div className="classroom-studio-grid-4">
                      <label className="classroom-field">
                        <span>Qubits</span>
                        <input
                          type="number"
                          className="classroom-input"
                          min={1}
                          max={MAX_CIRCUIT_QUBITS}
                          value={p.numQubits}
                          onChange={(e) =>
                            updateProblem(idx, {
                              numQubits: Math.max(1, Math.min(MAX_CIRCUIT_QUBITS, parseInt(e.target.value, 10) || 1)),
                            })
                          }
                        />
                      </label>
                      <label className="classroom-field">
                        <span>Points</span>
                        <input
                          type="number"
                          className="classroom-input"
                          min={1}
                          max={500}
                          value={p.points}
                          onChange={(e) =>
                            updateProblem(idx, { points: Math.max(1, parseInt(e.target.value, 10) || 10) })
                          }
                        />
                      </label>
                      <label className="classroom-field">
                        <span>Max Gates</span>
                        <input
                          type="number"
                          className="classroom-input"
                          min={0}
                          max={24}
                          value={p.maxGates ?? ''}
                          placeholder="Any"
                          onChange={(e) => {
                            const v = parseInt(e.target.value, 10);
                            updateProblem(idx, { maxGates: v > 0 ? v : undefined });
                          }}
                        />
                      </label>
                      <label className="classroom-field">
                        <span>Grading</span>
                        <select
                          className="classroom-select"
                          value={p.targetMode}
                          onChange={(e) =>
                            updateProblem(idx, {
                              targetMode: e.target.value === 'probabilities' ? 'probabilities' : 'statevector',
                            })
                          }
                        >
                          <option value="statevector">Exact |ψ⟩</option>
                          <option value="probabilities">Probs only</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  <label className="classroom-field">
                    <span>Prompt</span>
                    <textarea
                      rows={2}
                      className="classroom-textarea"
                      value={p.prompt}
                      onChange={(e) => updateProblem(idx, { prompt: e.target.value })}
                    />
                  </label>

                  <div>
                    <div className="classroom-set-label" style={{ marginBottom: 6 }}>
                      Allowed Gates
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {ALL_GATE_TOKENS.map((tok) => {
                        const checked = !p.allowedGates || p.allowedGates.includes(tok);
                        return (
                          <button
                            key={tok}
                            type="button"
                            className={`preset-btn${checked ? ' active' : ''}`}
                            style={{ padding: '4px 10px', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace" }}
                            onClick={() => toggleAllowedGate(idx, tok)}
                          >
                            {tok}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="adv-two-grid" style={{ gap: 12, alignItems: 'start' }}>
                    <label className="classroom-field">
                      <span>Reference OpenQASM 2.0 Solution</span>
                      <textarea
                        rows={5}
                        spellCheck={false}
                        className="classroom-code-editor"
                        value={p.referenceQasm}
                        onChange={(e) => updateProblem(idx, { referenceQasm: e.target.value })}
                      />
                    </label>
                    <div
                      style={{
                        padding: 14,
                        borderRadius: 10,
                        background: 'var(--surface2)',
                        border: '1px solid var(--border)',
                        overflowX: 'auto',
                      }}
                    >
                      <div className="classroom-set-label" style={{ marginBottom: 8 }}>
                        Exact Target State Preview
                      </div>
                      {targetTex ? (
                        <MathTex display tex={targetTex} />
                      ) : (
                        <div style={{ color: 'var(--danger)', fontSize: '0.82rem' }}>
                          {refParsed.error ?? 'Invalid reference OpenQASM'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn-run" onClick={addNewProblem}>
                + Add Problem
              </button>
              <button type="button" className="btn-secondary" onClick={() => setSubMode('solve')}>
                Preview as Student →
              </button>
            </div>
          </>
        )}

        {/* ─── MODE 3: BULK PHYSICS AUTO-GRADER ─── */}
        {subMode === 'grader' && (
          <>
            <div className="card" style={{ padding: '20px 22px' }}>
              <div className="classroom-problem-head" style={{ marginBottom: 14 }}>
                <div>
                  <div className="classroom-course-tag">Exact Physics Re-Simulation</div>
                  <h2 className="classroom-set-title" style={{ marginBottom: 4 }}>
                    Bulk Auto-Grader — {problemSet.title}
                  </h2>
                  <p className="classroom-set-desc">
                    Every submitted OpenQASM circuit is re-simulated locally from scratch on the exact statevector engine — self-reported scores are never trusted.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '6px 12px' }}
                    onClick={() => {
                      setLoadedSubs(buildDemoSubmissions(problemSet));
                      setGraderErrors([]);
                    }}
                  >
                    Load 3 Sample Submissions
                  </button>
                  {loadedSubs.length > 0 && (
                    <>
                      <button
                        type="button"
                        className="btn-run"
                        style={{ fontSize: '0.78rem', padding: '6px 12px' }}
                        onClick={() => {
                          const csv = exportGradesCSV(problemSet, gradedReports);
                          downloadTextFile(`${makeSlug(problemSet.id)}_grades.csv`, csv, 'text/csv;charset=utf-8');
                          flashCopy('Exported grades.csv for Canvas, Moodle, or Excel.');
                        }}
                      >
                        Export grades.csv
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ fontSize: '0.78rem', padding: '6px 10px' }}
                        onClick={() => {
                          setLoadedSubs([]);
                          setGraderErrors([]);
                          setExpandedStudentIdx(null);
                        }}
                      >
                        Clear
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div
                className={`classroom-dropzone${graderDragOver ? ' is-dragover' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setGraderDragOver(true);
                }}
                onDragLeave={() => setGraderDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setGraderDragOver(false);
                  if (e.dataTransfer.files?.length) void ingestSubmissionFiles(e.dataTransfer.files);
                }}
                onClick={() => subsInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') subsInputRef.current?.click();
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: 4, color: 'var(--text)' }}>
                  Drop student submission files here (1 or 100+ at once)
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text3)' }}>
                  Click to browse a Canvas or Moodle bulk-download folder
                </div>
                <input
                  ref={subsInputRef}
                  type="file"
                  multiple
                  accept="application/json,.json,.qesub.json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files?.length) void ingestSubmissionFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </div>

              {graderErrors.length > 0 && (
                <div style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--danger)' }}>
                  {graderErrors.map((err, i) => (
                    <div key={i}>{err}</div>
                  ))}
                </div>
              )}
            </div>

            {classStats && (
              <div className="adv-three-grid">
                <div className="adv-stat-box">
                  <div className="adv-stat-label">Submissions Graded</div>
                  <div className="adv-stat-val">{gradedReports.length}</div>
                  <div className="adv-stat-sub">Re-simulated locally</div>
                </div>
                <div className="adv-stat-box">
                  <div className="adv-stat-label">Class Average</div>
                  <div className="adv-stat-val">{classStats.avgPct.toFixed(1)}%</div>
                  <div className="adv-stat-sub">
                    {classStats.perfectCount} of {gradedReports.length} perfect score
                  </div>
                </div>
                <div className="adv-stat-box">
                  <div className="adv-stat-label">Per-Problem Pass Rate</div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 3,
                      marginTop: 4,
                      fontSize: '0.76rem',
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                  >
                    {classStats.perProblemPass.map((pp, i) => (
                      <div key={pp.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <span>P{i + 1}</span>
                        <strong>
                          {pp.passed}/{pp.total} ({pp.pct}%)
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {gradedReports.length > 0 && (
              <div className="card" style={{ padding: 18 }}>
                <div className="truth-table-wrap">
                  <table className="truth-table" style={{ marginTop: 0 }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left' }}>Student</th>
                        <th>ID</th>
                        {problemSet.problems.map((p, i) => (
                          <th key={p.id} title={p.title}>
                            P{i + 1} ({p.points})
                          </th>
                        ))}
                        <th>Total</th>
                        <th>Audit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gradedReports.map((rep, idx) => (
                        <tr key={`${rep.studentId}-${idx}`}>
                          <td style={{ textAlign: 'left', fontWeight: 600 }}>{rep.studentName}</td>
                          <td>{rep.studentId}</td>
                          {rep.results.map((r) => (
                            <td
                              key={r.problemId}
                              style={{
                                color: r.passed ? 'var(--success)' : 'var(--danger)',
                                fontWeight: 700,
                              }}
                              title={`Fidelity ${(r.stateFidelity * 100).toFixed(2)}% · ${r.violations.join('; ') || 'Passed'}`}
                            >
                              {r.earnedPoints}
                            </td>
                          ))}
                          <td style={{ fontWeight: 700 }}>
                            {rep.totalEarned}/{rep.totalMax} ({rep.percent.toFixed(0)}%)
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                              onClick={() => setExpandedStudentIdx(expandedStudentIdx === idx ? null : idx)}
                            >
                              {expandedStudentIdx === idx ? 'Hide' : 'Inspect'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {expandedStudentIdx !== null && gradedReports[expandedStudentIdx] && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: 14,
                      borderRadius: 10,
                      background: 'var(--surface2)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>
                      Physics Audit — {gradedReports[expandedStudentIdx].studentName} (
                      {gradedReports[expandedStudentIdx].studentId})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {gradedReports[expandedStudentIdx].results.map((r) => (
                        <div
                          key={r.problemId}
                          style={{
                            padding: '9px 12px',
                            borderRadius: 8,
                            background: 'var(--surface)',
                            border: `1px solid ${r.passed ? 'var(--success)' : 'var(--danger)'}`,
                            fontSize: '0.82rem',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                            <strong>{r.problemTitle}</strong>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.77rem' }}>
                              F = {(r.stateFidelity * 100).toFixed(2)}% · ProbAcc = {(r.probAccuracy * 100).toFixed(2)}% · {r.gateCount} gates
                            </span>
                          </div>
                          {r.violations.length > 0 && (
                            <div style={{ marginTop: 4, color: 'var(--danger)' }}>
                              {r.violations.join(' ')}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
