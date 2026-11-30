import { useEffect, useRef } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { useNav } from '../hooks/useNav.ts';
import { useProgress } from '../hooks/useProgress.ts';
import { setNav, switchToTab, applySub } from '../state/nav.ts';
import { tabToPath } from '../state/routes.ts';
import { ROADMAP_LESSONS } from '../content/roadmapContent.ts';
import { SIDEBAR_ITEMS, type SidebarItem, type TabSubMode } from './sidebarItems.ts';

const subIsActive = (mode: TabSubMode, current: TabSubMode = {}) => {
  const keys = Object.keys(mode) as Array<keyof TabSubMode>;
  return keys.length > 0 && keys.every((k) => mode[k] === current[k]);
};

function isTabCompleted(tab: string, completedLessons: string[]): boolean {
  const lessons = ROADMAP_LESSONS.filter((l) => l.tab === tab);
  if (lessons.length === 0) return false;
  return lessons.every((l) => completedLessons.includes(l.id));
}

export default function Sidebar() {
  const { t } = useI18n();
  const nav = useNav();
  const { completedLessons } = useProgress();
  const asideRef = useRef<HTMLElement | null>(null);

  // Auto-center the active pill in the mobile horizontal nav strip (revealing both
  // previous and upcoming pills) and keep the active item visible in the desktop rail.
  useEffect(() => {
    if (nav.mode !== 'sim') return;
    const aside = asideRef.current;
    if (!aside) return;

    const raf = requestAnimationFrame(() => {
      const activeEl = aside.querySelector<HTMLElement>('.tab.active');
      if (!activeEl) return;

      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
      const asideRect = aside.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();

      if (aside.scrollWidth > aside.clientWidth + 4) {
        const targetLeft =
          aside.scrollLeft + (elRect.left - asideRect.left) - (asideRect.width - elRect.width) / 2;
        aside.scrollTo({ left: Math.max(0, targetLeft), behavior });
      } else if (aside.scrollHeight > aside.clientHeight + 4) {
        const pad = 24;
        if (elRect.top < asideRect.top + pad || elRect.bottom > asideRect.bottom - pad) {
          const targetTop =
            aside.scrollTop + (elRect.top - asideRect.top) - (asideRect.height - elRect.height) / 2;
          aside.scrollTo({ top: Math.max(0, targetTop), behavior });
        }
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [nav.mode, nav.tab]);

  const openTab = (item: SidebarItem, e: React.MouseEvent<HTMLAnchorElement>) => {
    // Allow Ctrl/Cmd/Shift-click or middle-click to open route in a new tab natively
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    switchToTab(item.tab);
    if (item.subs) setNav({ openGroup: item.tab });
  };

  const tabLink = (item: SidebarItem, chevron: boolean) => {
    const done = isTabCompleted(item.tab, completedLessons);
    const active = nav.tab === item.tab;
    const isOpen = nav.openGroup === item.tab;
    return (
      <a
        href={tabToPath(item.tab)}
        className={`tab${active ? ' active' : ''}${done ? ' is-done' : ''}${chevron ? ' has-chevron' : ''}`}
        data-tab={item.tab}
        style={{ textDecoration: 'none' }}
        onClick={(e) => openTab(item, e)}
      >
        <span className="tab-badge">{item.badge}</span>
        <span className="tab-label">{t(item.key, item.label)}</span>
        {done && !chevron && <span className="tab-done-dot" aria-label="Completed" />}
        {chevron && (
          <span
            className="tab-chevron"
            role="button"
            tabIndex={0}
            aria-label={isOpen ? 'Collapse subtopics' : 'Expand subtopics'}
            aria-expanded={isOpen}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setNav({ openGroup: isOpen ? null : item.tab });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                setNav({ openGroup: isOpen ? null : item.tab });
              }
            }}
          >
            <svg
              className="tab-chevron-icon"
              viewBox="0 0 16 16"
              width="13"
              height="13"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 3.75L10.25 8L6 12.25"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )}
      </a>
    );
  };

  return (
    <aside ref={asideRef} id="tab-sidebar" style={{ display: nav.mode === 'sim' ? undefined : 'none' }} aria-label="Simulation navigation">
      {SIDEBAR_ITEMS.map((item) => {
        if (!item.subs) return <span key={item.tab} style={{ display: 'contents' }}>{tabLink(item, false)}</span>;
        return (
          <div key={item.tab} className={`tab-group${nav.openGroup === item.tab ? ' open' : ''}`}>
            {tabLink(item, true)}
            <div className="tab-subnav-wrap">
              <div className="tab-subnav">
                {item.subs.map((sub) => (
                  <button
                    key={sub.key}
                    type="button"
                    className={`tab-sub${nav.tab === item.tab && subIsActive(sub.mode, nav.sub[item.tab]) ? ' active' : ''}`}
                    data-tab={item.tab}
                    onClick={() => { switchToTab(item.tab); applySub(sub.mode); }}
                  >
                    {t(sub.key, sub.label)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </aside>
  );
}
