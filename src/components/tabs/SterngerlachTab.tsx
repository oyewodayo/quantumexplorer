import { lazy, Suspense, useRef, useState } from 'react';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import Explainer from '../Explainer.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import MathTex from '../MathTex.tsx';
import type { SternGerlach3DHandle } from '../three/SternGerlach3D.tsx';

const SternGerlach3D = lazy(() => import('../three/SternGerlach3D.tsx'));

function sgProbUp(theta: number): number {
  return Math.cos(theta / 2) ** 2;
}

export default function SterngerlachTab() {
  const { t } = useI18n();
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'sterngerlach';

  const [magnetCount, setMagnetCount] = useState<1 | 2>(1);
  const [thetaRaw, setThetaRaw] = useState(1570);
  const [axis2, setAxis2] = useState<'z' | 'x'>('z');
  const [countA, setCountA] = useState(0);
  const [countB, setCountB] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [resultText, setResultText] = useState('—');
  const [explainer, setExplainer] = useState(
    t('sterngerlach.explainerDefault', 'An atom is about to enter the inhomogeneous magnet. Fire it, drag to orbit the 3D apparatus, and watch which discrete spot lights up.')
  );

  const sceneRef = useRef<SternGerlach3DHandle | null>(null);

  const theta = thetaRaw / 1000;
  const pUp = sgProbUp(theta) * 100;
  const pDown = 100 - pUp;

  function defaultExplainer(n: 1 | 2, ax: 'z' | 'x'): string {
    if (n === 1) {
      return t('sterngerlach.explainerDefault', 'An atom is about to enter the magnet. Fire it and watch which detector clicks.');
    }
    return ax === 'z'
      ? t('sterngerlach.sequentialExplainerZ', 'Same axis as before — fire an atom to confirm it always lands the same way.')
      : t('sterngerlach.sequentialExplainerX', 'A different axis this time (magnet rotated 90°) — fire an atom to see what happens to a spin that was already definite along Z.');
  }

  function changeMagnetCount(n: 1 | 2) {
    sceneRef.current?.clearMarks();
    setMagnetCount(n);
    setCountA(0);
    setCountB(0);
    setResultText('—');
    setExplainer(defaultExplainer(n, axis2));
  }

  function changeAxis2(ax: 'z' | 'x') {
    sceneRef.current?.clearMarks();
    setAxis2(ax);
    setCountA(0);
    setCountB(0);
    setResultText('—');
    setExplainer(defaultExplainer(magnetCount, ax));
  }

  function resetSternGerlach() {
    sceneRef.current?.clearMarks();
    setCountA(0);
    setCountB(0);
    setResultText('—');
    setExplainer(defaultExplainer(magnetCount, axis2));
  }

  function sampleOutcome(): boolean {
    return magnetCount === 1
      ? Math.random() < sgProbUp(theta)
      : axis2 === 'z'
        ? true
        : Math.random() < 0.5;
  }

  function fireSGAtom() {
    if (animating || !sceneRef.current) return;
    setAnimating(true);
    setResultText(t('sterngerlach.resultTravelling', 'traveling…'));

    const isUp = sampleOutcome();
    sceneRef.current.fire(isUp, () => {
      if (isUp) setCountA((c) => c + 1);
      else setCountB((c) => c + 1);

      if (magnetCount === 1) {
        setResultText(
          isUp ? t('sterngerlach.resultUp', 'Up detector clicked') : t('sterngerlach.resultDown', 'Down detector clicked')
        );
        setExplainer(
          isUp
            ? t(
                'sterngerlach.explainerUp',
                'Up detector clicked — one of exactly two possible outcomes, never a partial deflection. Fire again and the same atom state can still land Down; only the odds are fixed, not any single result.'
              )
            : t(
                'sterngerlach.explainerDown',
                'Down detector clicked — one of exactly two possible outcomes, never a partial deflection. Fire again and the same atom state can still land Up; only the odds are fixed, not any single result.'
              )
        );
      } else {
        setResultText(
          isUp
            ? t('sterngerlach.result2Plus', '"+" detector clicked')
            : t('sterngerlach.result2Minus', '"−" detector clicked')
        );
        setExplainer(
          axis2 === 'z'
            ? t(
                'sterngerlach.explainer2Z',
                'Same axis (Z): every atom that came out Up from magnet 1 lands Up in magnet 2 — 100% repeatable.'
              )
            : t(
                'sterngerlach.explainer2X',
                'Rotated axis (X): a state that was 100% definite along Z is an equal 50/50 superposition along X — measuring along X randomizes the outcome.'
              )
        );
      }
      setAnimating(false);
    });
  }

  function fireBurst(n: number) {
    if (animating) return;
    let up = 0;
    let down = 0;
    for (let i = 0; i < n; i++) {
      if (sampleOutcome()) up++;
      else down++;
    }
    setCountA((c) => c + up);
    setCountB((c) => c + down);
    setResultText(`+${up} ${symUp}, +${down} ${symDown}`);
    setExplainer(`Fired ${n} silver atoms: ${up} landed at ${symUp} and ${down} landed at ${symDown} — always in two discrete spots, never a smear in between.`);
  }

  const total = countA + countB;
  const pA = total ? (countA / total) * 100 : 0;
  const pB = total ? (countB / total) * 100 : 0;
  const symUp = magnetCount === 2 && axis2 === 'x' ? '+' : '↑';
  const symDown = magnetCount === 2 && axis2 === 'x' ? '−' : '↓';

  return (
    <section
      id="tab-sterngerlach"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">{t('sterngerlach.title', 'Stern–Gerlach Experiment')}</h1>
        <p className="compare-subtitle">
          {t(
            'sterngerlach.subtitle',
            'Silver atoms pass through an inhomogeneous magnet and split into two discrete spots — direct experimental proof that quantum spin is quantized'
          )}
        </p>
      </div>
      <div className="sterngerlach-layout">
        <div className="sterngerlach-canvas-card">
          <Suspense fallback={<div style={{ height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>Loading 3D magnet apparatus…</div>}>
            <SternGerlach3D ref={sceneRef} theta={theta} magnetCount={magnetCount} axis2={axis2} />
          </Suspense>
          <div className="sterngerlach-actions">
            <button className="btn-run" id="btn-fire-atom" disabled={animating} onClick={fireSGAtom}>
              {t('sterngerlach.fireAtom', 'Fire atom')}
            </button>
            <button className="btn-secondary" disabled={animating} onClick={() => fireBurst(20)}>
              Fire 20×
            </button>
            <span className="muted-text" id="sg-result">
              {resultText}
            </span>
          </div>
        </div>
        <div className="sterngerlach-controls-grid">
          <div className="card">
            <div className="card-title">{t('sterngerlach.magnetCountTitle', 'Number of Magnets')}</div>
            <div className="mode-grid" style={{ gridTemplateColumns: '1fr 1fr', margin: '6px 0 12px' }}>
              <button
                className={`preset-btn mode-btn${magnetCount === 1 ? ' active' : ''}`}
                data-sg-magnets="1"
                onClick={() => changeMagnetCount(1)}
              >
                {t('sterngerlach.oneMagnet', '1 magnet')}
              </button>
              <button
                className={`preset-btn mode-btn${magnetCount === 2 ? ' active' : ''}`}
                data-sg-magnets="2"
                onClick={() => changeMagnetCount(2)}
              >
                {t('sterngerlach.twoMagnets', '2 magnets (sequential)')}
              </button>
            </div>
            <div id="sg-theta-block" style={{ display: magnetCount === 1 ? undefined : 'none' }}>
              <div className="muted-text">{t('sterngerlach.inputSpinTitle', 'Input Spin Angle')}</div>
              <div className="slider-group" style={{ margin: '6px 0 10px' }}>
                <div className="slider-row">
                  <span className="slider-sym">θ</span>
                  <input
                    type="range"
                    id="sg-theta-slider"
                    min="0"
                    max="3141"
                    value={thetaRaw}
                    onChange={(e) => setThetaRaw(parseInt(e.target.value, 10))}
                  />
                  <span className="slider-val" id="sg-theta-val">
                    {Math.round((theta * 180) / Math.PI)}°
                  </span>
                </div>
              </div>
              <p className="bit-explainer">
                {t(
                  'sterngerlach.inputSpinBody',
                  'Same θ as the Bloch sphere — θ = 0° prepares spin certainly up, θ = 180° certainly down, and anything in between is a genuine superposition of the two.'
                )}
              </p>
              <div className="prob-rows" style={{ marginTop: '8px' }}>
                <div className="prob-row">
                  <span className="ket zero-color">↑</span>
                  <div className="track">
                    <div className="fill zero-fill" id="sg-fill-up" style={{ width: `${pUp}%` }} />
                  </div>
                  <span className="pct" id="sg-pct-up-live">
                    {Math.round(pUp)}%
                  </span>
                </div>
                <div className="prob-row">
                  <span className="ket one-color">↓</span>
                  <div className="track">
                    <div className="fill one-fill" id="sg-fill-down" style={{ width: `${pDown}%` }} />
                  </div>
                  <span className="pct" id="sg-pct-down-live">
                    {Math.round(pDown)}%
                  </span>
                </div>
              </div>
            </div>
            <div id="sg-axis-block" style={{ display: magnetCount === 2 ? undefined : 'none' }}>
              <div className="muted-text">{t('sterngerlach.sequentialTitle', 'Measuring Twice: Why Order Matters')}</div>
              <p className="bit-explainer" style={{ marginTop: '4px' }}>
                {t(
                  'sterngerlach.sequentialIntro',
                  'The atom above already has a definite spin — it\'s the "up" output of a first magnet (not shown), with the "down" half physically blocked. Choose this magnet\'s axis to watch the 3D magnet rotate 90° and see whether measuring again disturbs that spin.'
                )}
              </p>
              <div className="mode-grid" style={{ gridTemplateColumns: '1fr 1fr', margin: '10px 0 4px' }}>
                <button
                  className={`preset-btn mode-btn${axis2 === 'z' ? ' active' : ''}`}
                  data-sg-axis="z"
                  onClick={() => changeAxis2('z')}
                >
                  {t('sterngerlach.sameAxis', 'Same axis (Z)')}
                </button>
                <button
                  className={`preset-btn mode-btn${axis2 === 'x' ? ' active' : ''}`}
                  data-sg-axis="x"
                  onClick={() => changeAxis2('x')}
                >
                  {t('sterngerlach.differentAxis', 'Different axis (X)')}
                </button>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-title">
              <span>{t('sterngerlach.detectorTally', 'Detector Tally')}</span>
              <span className="muted-text" id="sg-trial-count">
                {total ? t('sterngerlach.trialCount', '· {count} atoms').replace('{count}', String(total)) : ''}
              </span>
            </div>
            <div className="histogram">
              <div className="hist-col">
                <div className="hist-track">
                  <div className="hist-bar zero-fill" id="sg-hist-up" style={{ height: `${pA}%` }} />
                </div>
                <span className="ket zero-color" id="sg-tally-sym-up">
                  {symUp}
                </span>
                <span className="pct" id="sg-pct-up">
                  {total ? `${Math.round(pA)}%` : '—'}
                </span>
              </div>
              <div className="hist-col">
                <div className="hist-track">
                  <div className="hist-bar one-fill" id="sg-hist-down" style={{ height: `${pB}%` }} />
                </div>
                <span className="ket one-color" id="sg-tally-sym-down">
                  {symDown}
                </span>
                <span className="pct" id="sg-pct-down">
                  {total ? `${Math.round(pB)}%` : '—'}
                </span>
              </div>
            </div>
            <button className="btn-secondary" id="btn-reset-sterngerlach" onClick={resetSternGerlach}>
              {t('common.reset', 'Reset')}
            </button>
          </div>
          <div className="card explainer-card">
            <div className="card-title">{t('common.whatJustHappened', 'What just happened')}</div>
            <Explainer id="sg-explainer" html={explainer} />
          </div>
        </div>
        <div className="card mt-14">
          <div className="card-title">{t('sterngerlach.whyTwoSpotsTitle', 'Why Only Two Spots?')}</div>
          <p className="bit-explainer">
            The deflecting force comes from the magnetic field&apos;s <em>gradient</em>, not just its strength. A uniform field exerts zero net force, which is why the South pole above is sculpted into a sharp wedge while the North pole is broad — creating an inhomogeneous field gradient.
          </p>
          <div className="math-formula-block">
            <MathTex display tex="F_z \approx \mu_z \frac{\partial B_z}{\partial z}, \qquad \frac{\partial B_z}{\partial z} = 0 \implies F_z = 0" />
          </div>
          <p className="bit-explainer" style={{ marginTop: '10px' }}>
            Classically, randomly oriented magnetic dipoles should smear continuously across the detector screen. In 1922, Stern and Gerlach observed exactly two discrete silver spots — direct physical evidence that spin, like a qubit measurement, is quantized into two eigenstates along any measurement axis.
          </p>
        </div>
      </div>
      <LessonEmbed id="sterngerlach" />
    </section>
  );
}
