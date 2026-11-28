import { useMemo, useState } from 'react';
import {
  CLASSICAL_CHSH_BOUND,
  TSIRELSON_BOUND,
  chshCorrelation,
  chshExpectation,
  simulateChshExperiment,
  type ChshResult,
} from '../../core/chsh.ts';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import InteractiveEquation from '../InteractiveEquation.tsx';
import LabMission from '../LabMission.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import MathTex from '../MathTex.tsx';

export default function ChshTab() {
  const { t } = useI18n();
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'chsh';

  const [a, setA] = useState(0);
  const [aPrime, setAPrime] = useState(90);
  const [b, setB] = useState(45);
  const [bPrime, setBPrime] = useState(135);
  const [experiment, setExperiment] = useState<ChshResult | null>(null);

  const exactS = useMemo(() => chshExpectation(a, aPrime, b, bPrime), [a, aPrime, b, bPrime]);
  const eAB = chshCorrelation(a, b);
  const eABp = chshCorrelation(a, bPrime);
  const eApB = chshCorrelation(aPrime, b);
  const eApBp = chshCorrelation(aPrime, bPrime);

  const displayedS = experiment ? experiment.sampledS : exactS;
  const violates = displayedS > CLASSICAL_CHSH_BOUND + 1e-6;
  const meterPct = Math.min(100, (displayedS / 3.0) * 100);
  const classicalMarkPct = (CLASSICAL_CHSH_BOUND / 3.0) * 100;
  const tsirelsonMarkPct = (TSIRELSON_BOUND / 3.0) * 100;

  function applyAngles(na: number, nap: number, nb: number, nbp: number) {
    setA(na);
    setAPrime(nap);
    setB(nb);
    setBPrime(nbp);
    setExperiment(null);
  }

  function runExperiment(pairsPerSetting = 150) {
    setExperiment(simulateChshExperiment(a, aPrime, b, bPrime, pairsPerSetting));
  }

  return (
    <section
      id="tab-chsh"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">{t('nav.chsh', 'Bell Inequality (CHSH)')}</h1>
        <p className="compare-subtitle">
          Rotate Alice and Bob’s measurement axes on entangled pairs to test local hidden variables and break the classical limit S ≤ 2 up to Tsirelson’s quantum bound 2√2 ≈ 2.83.
        </p>
      </div>

      <div className="adv-lab-layout">
        <LabMission
          missions={[
            {
              id: 'chsh-violate',
              title: 'Violate Bell’s classical bound (S > 2)',
              goal: 'Choose measurement angles and run an entangled-pair experiment that achieves S > 2.00 — proving no local hidden-variable theory can reproduce quantum mechanics.',
              hint: 'Try the "Tsirelson Optimal" preset (a=0°, a′=90°, b=45°, b′=135°) and click "Run 600-pair experiment".',
              check: () => experiment !== null && experiment.sampledS > 2.05,
            },
            {
              id: 'chsh-tsirelson',
              title: 'Reach near Tsirelson’s bound (S ≥ 2.70)',
              goal: 'Dial in angles so your experimental CHSH score S reaches at least 2.70 (the theoretical quantum maximum is 2√2 ≈ 2.828).',
              hint: 'Keep the 45° spacing between Alice and Bob’s axes and run the experiment.',
              check: () => experiment !== null && experiment.sampledS >= 2.7,
            },
          ]}
          onReset={() => applyAngles(0, 90, 45, 135)}
        />

        <div className="card">
          <div className="adv-meter-header">
            <div>
              <div className="card-title">CHSH Bell Parameter S</div>
              <div className="adv-big-score" style={{ color: violates ? 'var(--success)' : 'var(--zero)' }}>
                S = {displayedS.toFixed(3)}
                <span className={`adv-status-pill${violates ? ' is-success' : ''}`}>
                  {violates ? 'Bell inequality violated ✓' : 'Within classical bound (S ≤ 2)'}
                </span>
              </div>
            </div>
            <div className="adv-preset-row">
              <button type="button" className="preset-btn" onClick={() => applyAngles(0, 90, 45, 135)}>
                Tsirelson Optimal
              </button>
              <button type="button" className="preset-btn" onClick={() => applyAngles(0, 90, 0, 90)}>
                Classical Aligned (S = 2)
              </button>
              <button type="button" className="btn-run" onClick={() => runExperiment(150)}>
                ▶ Run 600-pair experiment
              </button>
            </div>
          </div>

          <div className="chsh-meter-wrap" style={{ marginTop: 18 }}>
            <div className="chsh-meter-track">
              <div
                className="chsh-meter-fill"
                style={{
                  width: `${meterPct}%`,
                  background: violates
                    ? 'linear-gradient(90deg, var(--zero), var(--success))'
                    : 'var(--zero)',
                }}
              />
              <div className="chsh-marker" style={{ left: `${classicalMarkPct}%` }}>
                <span>Classical limit (2.0)</span>
              </div>
              <div className="chsh-marker is-quantum" style={{ left: `${tsirelsonMarkPct}%` }}>
                <span>Quantum max (2√2)</span>
              </div>
            </div>
          </div>

          <div className="adv-four-grid" style={{ marginTop: 28 }}>
            {[
              { label: 'E(a, b)', exact: eAB, sampled: experiment?.settings[0].sampledE },
              { label: "E(a, b')", exact: eABp, sampled: experiment?.settings[1].sampledE },
              { label: "E(a', b)", exact: eApB, sampled: experiment?.settings[2].sampledE },
              { label: "E(a', b')", exact: eApBp, sampled: experiment?.settings[3].sampledE },
            ].map((item) => (
              <div key={item.label} className="adv-stat-box">
                <div className="adv-stat-label">{item.label}</div>
                <div className="adv-stat-val">
                  {(item.sampled ?? item.exact) >= 0 ? '+' : ''}
                  {(item.sampled ?? item.exact).toFixed(3)}
                </div>
                <div className="adv-stat-sub">
                  Theory: {item.exact >= 0 ? '+' : ''}{item.exact.toFixed(3)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="adv-two-grid">
          <div className="card">
            <div className="card-title">Alice’s Measurement Angles</div>
            <div className="slider-group">
              <div className="slider-row">
                <span className="slider-sym">a</span>
                <input type="range" min="0" max="180" value={a} onChange={(e) => { setA(Number(e.target.value)); setExperiment(null); }} />
                <span className="slider-val">{a}°</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">a′</span>
                <input type="range" min="0" max="180" value={aPrime} onChange={(e) => { setAPrime(Number(e.target.value)); setExperiment(null); }} />
                <span className="slider-val">{aPrime}°</span>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-title">Bob’s Measurement Angles</div>
            <div className="slider-group">
              <div className="slider-row">
                <span className="slider-sym">b</span>
                <input type="range" min="0" max="180" value={b} onChange={(e) => { setB(Number(e.target.value)); setExperiment(null); }} />
                <span className="slider-val">{b}°</span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">b′</span>
                <input type="range" min="0" max="180" value={bPrime} onChange={(e) => { setBPrime(Number(e.target.value)); setExperiment(null); }} />
                <span className="slider-val">{bPrime}°</span>
              </div>
            </div>
          </div>
        </div>

        <InteractiveEquation
          parts={[
            { kind: 'static', tex: 'S = \\bigl|' },
            {
              kind: 'term',
              term: {
                id: 'eab',
                tex: 'E(a,b)',
                label: 'Correlation E(a, b)',
                liveValue: `${eAB >= 0 ? '+' : ''}${eAB.toFixed(3)}`,
                explanation: 'Average product of Alice’s and Bob’s ±1 outcomes when measured at angles a and b. For |Φ⁺⟩, E(a,b) = cos(a − b).',
                accent: 'var(--zero)',
              },
            },
            { kind: 'static', tex: '-' },
            {
              kind: 'term',
              term: {
                id: 'eabp',
                tex: "E(a,b')",
                label: "Correlation E(a, b')",
                liveValue: `${eABp >= 0 ? '+' : ''}${eABp.toFixed(3)}`,
                explanation: 'Notice the minus sign in CHSH: when E(a, b′) is negative (anti-correlated at 135°), subtracting it adds positively to S.',
                accent: 'var(--one)',
              },
            },
            { kind: 'static', tex: '+' },
            {
              kind: 'term',
              term: {
                id: 'eapb',
                tex: "E(a',b)",
                label: "Correlation E(a', b)",
                liveValue: `${eApB >= 0 ? '+' : ''}${eApB.toFixed(3)}`,
                explanation: 'Correlation when Alice switches to axis a′ while Bob measures along axis b.',
                accent: 'var(--mm-phenomena)',
              },
            },
            { kind: 'static', tex: '+' },
            {
              kind: 'term',
              term: {
                id: 'eapbp',
                tex: "E(a',b')",
                label: "Correlation E(a', b')",
                liveValue: `${eApBp >= 0 ? '+' : ''}${eApBp.toFixed(3)}`,
                explanation: 'Correlation when both Alice and Bob use their primed measurement axes.',
                accent: 'var(--mm-protocols)',
              },
            },
            { kind: 'static', tex: '\\bigr| \\le 2\\sqrt{2}' },
          ]}
        />

        <div className="card">
          <div className="card-title">Why Classical Physics Cannot Exceed S = 2</div>
          <p className="bit-explainer">
            If particles carried pre-written classical instructions <MathTex tex="A(a), A(a'), B(b), B(b') \in \{-1, +1\}" />, then on every single pair, either <MathTex tex="B(b) + B(b') = 0" /> or <MathTex tex="B(b) - B(b') = 0" />, forcing the combination <MathTex tex="|A(a)(B(b)-B(b')) + A(a')(B(b)+B(b'))| = 2" />. Averaging over any hidden-variable distribution can never exceed 2 — yet entangled quantum pairs reliably reach <MathTex tex="2\sqrt{2} \approx 2.828" />, earning the 2022 Nobel Prize in Physics for Aspect, Clauser, and Zeilinger.
          </p>
        </div>
      </div>

      <LessonEmbed id="chsh" />
    </section>
  );
}
