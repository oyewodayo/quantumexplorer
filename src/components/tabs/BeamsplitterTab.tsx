import { lazy, Suspense, useRef, useState } from 'react';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import Explainer from '../Explainer.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import type { BeamSplitter3DHandle } from '../three/BeamSplitter3D.tsx';

const BeamSplitter3D = lazy(() => import('../three/BeamSplitter3D.tsx'));

export default function BeamsplitterTab() {
  const { t } = useI18n();
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'beamsplitter';

  const [countA, setCountA] = useState(0);
  const [countB, setCountB] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [resultText, setResultText] = useState('—');
  const [explainer, setExplainer] = useState(
    'A photon is about to launch toward the 50/50 glass beam splitter. Fire it, drag the 3D bench to inspect the apparatus, and watch which detector clicks.'
  );

  const sceneRef = useRef<BeamSplitter3DHandle | null>(null);

  function firePhoton() {
    if (animating || !sceneRef.current) return;
    setAnimating(true);
    setResultText('traveling…');

    sceneRef.current.fire((isA) => {
      if (isA) setCountA((c) => c + 1);
      else setCountB((c) => c + 1);

      setResultText(isA ? 'Detector A clicked' : 'Detector B clicked');
      setExplainer(
        isA
          ? "Detector A clicked — the photon reflected. Fire again and it could just as easily transmit through to B; each photon's path is decided fresh, not by any pattern in what came before."
          : "Detector B clicked — the photon transmitted straight through. Fire again and it could just as easily reflect to A; each photon's path is decided fresh, not by any pattern in what came before."
      );
      setAnimating(false);
    });
  }

  function fireBurst(n: number) {
    if (animating) return;
    let a = 0;
    let b = 0;
    for (let i = 0; i < n; i++) {
      if (Math.random() < 0.5) a++;
      else b++;
    }
    setCountA((c) => c + a);
    setCountB((c) => c + b);
    setResultText(`+${a} A, +${b} B`);
    setExplainer(
      `Fired ${n} single photons one after another: ${a} reflected to Detector A and ${b} transmitted to Detector B. As the count grows, the ratio converges toward 50% / 50%.`
    );
  }

  function resetBeamSplitter() {
    sceneRef.current?.clearMarks();
    setCountA(0);
    setCountB(0);
    setResultText('—');
    setExplainer('A photon is about to launch toward the 50/50 glass beam splitter. Fire it and watch which detector clicks.');
  }

  const total = countA + countB;
  const pA = total ? (countA / total) * 100 : 0;
  const pB = total ? (countB / total) * 100 : 0;

  return (
    <section
      id="tab-beamsplitter"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">{t('beamsplitter.title', 'Beam Splitter')}</h1>
        <p className="compare-subtitle">
          {t(
            'beamsplitter.subtitle',
            'A single photon hits a 50/50 beam splitter and is randomly reflected to detector A or transmitted to detector B — one photon, one random outcome, never a photon split in half'
          )}
        </p>
      </div>
      <div className="beamsplitter-layout">
        <div className="beamsplitter-canvas-card">
          <Suspense fallback={<div style={{ height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>Loading 3D optics bench…</div>}>
            <BeamSplitter3D ref={sceneRef} />
          </Suspense>
          <div className="beamsplitter-actions">
            <button className="btn-run" id="btn-fire-photon" disabled={animating} onClick={firePhoton}>
              {t('beamsplitter.firePhoton', 'Fire photon')}
            </button>
            <button
              className="btn-secondary"
              disabled={animating}
              onClick={() => fireBurst(20)}
            >
              Fire 20×
            </button>
            <span className="muted-text" id="beamsplitter-result">
              {resultText}
            </span>
          </div>
        </div>
        <div className="beamsplitter-controls-grid">
          <div className="card">
            <div className="card-title">
              <span>{t('beamsplitter.detectorTally', 'Detector Tally')}</span>
              <span className="muted-text" id="beamsplitter-trial-count">
                {total ? `· ${total} photons` : ''}
              </span>
            </div>
            <div className="histogram">
              <div className="hist-col">
                <div className="hist-track">
                  <div className="hist-bar zero-fill" id="bs-hist-a" style={{ height: `${pA}%` }} />
                </div>
                <span className="ket zero-color">A</span>
                <span className="pct" id="bs-pct-a">
                  {total ? `${Math.round(pA)}%` : '—'}
                </span>
              </div>
              <div className="hist-col">
                <div className="hist-track">
                  <div className="hist-bar one-fill" id="bs-hist-b" style={{ height: `${pB}%` }} />
                </div>
                <span className="ket one-color">B</span>
                <span className="pct" id="bs-pct-b">
                  {total ? `${Math.round(pB)}%` : '—'}
                </span>
              </div>
            </div>
            <button className="btn-secondary" id="btn-reset-beamsplitter" onClick={resetBeamSplitter}>
              {t('common.reset', 'Reset')}
            </button>
          </div>
          <div className="card explainer-card">
            <div className="card-title">{t('common.whatJustHappened', 'What just happened')}</div>
            <Explainer id="beamsplitter-explainer" html={explainer} />
          </div>
        </div>
      </div>
      <LessonEmbed id="beamsplitter" />
    </section>
  );
}
