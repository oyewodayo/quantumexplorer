import { useI18n } from '../hooks/useI18n.ts';
import { useNav } from '../hooks/useNav.ts';
import { useProgress } from '../hooks/useProgress.ts';
import { setAppMode, switchToTab } from '../state/nav.ts';
import { tabToPath } from '../state/routes.ts';
import { ROADMAP_LESSONS } from '../content/roadmapContent.ts';
import { TOTAL_LAB_MISSIONS } from '../content/learningData.ts';

interface FooterLink {
  tab: string;
  key: string;
  fallback: string;
}

const FOUNDATIONS_LINKS: FooterLink[] = [
  { tab: 'introduction', key: 'nav.introduction', fallback: 'Introduction' },
  { tab: 'qubit', key: 'nav.bitsQubits', fallback: 'Bits & Qubits' },
  { tab: 'mathsconcept', key: 'nav.mathsConcept', fallback: 'Maths Concept' },
  { tab: 'gates', key: 'nav.gates', fallback: 'Gates' },
  { tab: 'circuit', key: 'nav.circuits', fallback: 'Circuits' },
];

const PHENOMENA_LINKS: FooterLink[] = [
  { tab: 'measure', key: 'nav.measure', fallback: 'Measure' },
  { tab: 'entangle', key: 'nav.entangle', fallback: 'Entangle' },
  { tab: 'bellstates', key: 'nav.bellStates', fallback: 'Bell States' },
  { tab: 'interference', key: 'nav.interference', fallback: 'Interference' },
  { tab: 'sterngerlach', key: 'nav.sternGerlach', fallback: 'Stern–Gerlach' },
];

const PROTOCOLS_LINKS: FooterLink[] = [
  { tab: 'teleport', key: 'nav.teleport', fallback: 'Teleport' },
  { tab: 'grover', key: 'nav.grover', fallback: "Grover's Search" },
  { tab: 'chsh', key: 'nav.chsh', fallback: 'Bell Inequality (CHSH)' },
  { tab: 'bb84', key: 'nav.bb84', fallback: 'Quantum Crypto (BB84)' },
  { tab: 'qec', key: 'nav.qec', fallback: 'Error Correction' },
];

export default function AppFooter() {
  const { t } = useI18n();
  const nav = useNav();
  const { completedLessons, completedMissions } = useProgress();
  const year = new Date().getFullYear();

  const onTabClick = (tab: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    switchToTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setAppMode('roadmap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderColumn = (title: string, dotClass: string, links: FooterLink[]) => (
    <div className="app-footer-col">
      <div className="app-footer-col-title">
        <span className={`app-footer-dot ${dotClass}`} aria-hidden="true" />
        {title}
      </div>
      <ul className="app-footer-list">
        {links.map((item) => (
          <li key={item.tab}>
            <a
              href={tabToPath(item.tab)}
              className={`app-footer-navlink${nav.mode === 'sim' && nav.tab === item.tab ? ' is-current' : ''}`}
              onClick={(e) => onTabClick(item.tab, e)}
            >
              {t(item.key, item.fallback)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className={`app-footer${nav.mode === 'sim' ? ' in-sim' : ''}`}>
      <div className="app-footer-inner">
        <div className="app-footer-grid">
          <div className="app-footer-brand-col">
            <a href="/" className="app-footer-brand" onClick={onHomeClick}>
              <span className="logo-badge app-footer-badge">
                <img className="logo-badge-img" src="/icons/quantum-explorer.svg" alt="Quantum Explorer" />
              </span>
              <div>
                <div className="app-footer-title">Quantum Explorer</div>
                <div className="app-footer-subtitle">{t('footer.subtitle', 'Interactive Quantum Sandbox')}</div>
              </div>
            </a>
            <p className="app-footer-tagline">
              {t('footer.tagline', 'An interactive platform for learning quantum computing, quantum mechanics & quantum information')}
            </p>
            <div className="app-footer-actions">
              <a href="/" className="app-footer-cta" onClick={onHomeClick}>
                {t('footer.exploreMap', 'Open Concept Map')}
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
                  <path d="M3.5 8h9m0 0-3.5-3.5M12.5 8 9 11.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <span className="app-footer-stat">
                {completedLessons.length}/{ROADMAP_LESSONS.length} {t('footer.lessons', 'lessons')} · {completedMissions.length}/{TOTAL_LAB_MISSIONS} {t('footer.labs', 'labs')}
              </span>
            </div>
          </div>

          {renderColumn(t('footer.foundations', 'Foundations'), 'dot-blue', FOUNDATIONS_LINKS)}
          {renderColumn(t('footer.phenomena', 'Quantum Phenomena'), 'dot-teal', PHENOMENA_LINKS)}
          {renderColumn(t('footer.protocols', 'Protocols & Labs'), 'dot-gold', PROTOCOLS_LINKS)}
        </div>

        <div className="app-footer-bottom">
          <span id="footer-copyright" className="app-footer-copy">
            {t('footer.copyright', 'Copyright © {year} Quantum Explorer').replace('{year}', String(year))}
          </span>
          <div className="app-footer-meta">
            <span className="app-footer-pill">{t('footer.metaBadge', '20 Interactive Simulations · EN / FR / ES')}</span>
            <button
              type="button"
              className="app-footer-top-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                <path d="M8 12.5v-9m0 0L4.25 7.25M8 3.5l3.75 3.75" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t('footer.backToTop', 'Back to top')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
