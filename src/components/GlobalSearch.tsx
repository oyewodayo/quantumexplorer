import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n.ts';
import { openConceptPage, switchToTab } from '../state/nav.ts';
import { ROUTES, tabToPath } from '../state/routes.ts';
import { SIDEBAR_ITEMS } from './sidebarItems.ts';
import { conceptPath, stripHtmlTags, type ConceptEntry } from '../content/concepts/types.ts';
import { getLoadedConcepts, loadConceptsData } from '../content/conceptsLoader.ts';

interface SearchResult {
  id: string;
  kind: 'sim' | 'concept';
  title: string;
  subtitle: string;
  href: string;
  badge: string;
  action: () => void;
}

export default function GlobalSearch() {
  const { t, lang } = useI18n();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [concepts, setConcepts] = useState<ConceptEntry[]>(() => getLoadedConcepts() ?? []);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const q = query.trim().toLowerCase();

  // Lazy-load the concept encyclopedia chunk only when the user interacts with search
  useEffect(() => {
    if ((!open && !mobileOpen && !q) || concepts.length > 0) return;
    let cancelled = false;
    void loadConceptsData().then((mod) => {
      if (!cancelled) setConcepts(mod.ALL_CONCEPTS);
    });
    return () => {
      cancelled = true;
    };
  }, [open, mobileOpen, q, concepts.length]);

  const results: SearchResult[] = useMemo(() => {
    if (!q) return [];

    const simMatches: Array<{ score: number; item: SearchResult }> = [];
    for (const side of SIDEBAR_ITEMS) {
      const route = ROUTES.find((r) => r.tab === side.tab);
      const label = t(side.key, side.label);
      const routeTitle = route?.title.replace(/\s*·\s*Quantum Explorer$/, '') ?? label;
      const desc = route?.description ?? '';
      const haystack = `${label} ${routeTitle} ${desc} ${side.tab}`.toLowerCase();
      if (!haystack.includes(q)) continue;
      const titleHit = label.toLowerCase().includes(q) || routeTitle.toLowerCase().includes(q);
      simMatches.push({
        score: titleHit ? 3 : 1,
        item: {
          id: `sim-${side.tab}`,
          kind: 'sim',
          title: label,
          subtitle: routeTitle !== label ? routeTitle : desc.slice(0, 72),
          href: tabToPath(side.tab),
          badge: side.badge,
          action: () => switchToTab(side.tab),
        },
      });
    }
    simMatches.sort((a, b) => b.score - a.score);

    const conceptMatches: Array<{ score: number; item: SearchResult }> = [];
    for (const c of concepts) {
      const title = lang === 'en' ? c.titleDefault : t(c.titleKey, c.titleDefault);
      const group = t(c.groupKey, c.groupDefault);
      const body = stripHtmlTags(lang === 'en' ? c.bodyDefault : t(c.bodyKey, c.bodyDefault));
      const aliasText = c.aliases ? c.aliases.join(' ') : '';
      const haystack = `${title} ${group} ${aliasText} ${c.definition} ${body} ${c.keyPoints.join(' ')} ${c.slug}`.toLowerCase();
      if (!haystack.includes(q)) continue;
      const titleHit =
        title.toLowerCase().includes(q) ||
        (c.aliases?.some((a) => a.toLowerCase().includes(q)) ?? false);
      conceptMatches.push({
        score: titleHit ? 2 : 0.5,
        item: {
          id: `concept-${c.slug}`,
          kind: 'concept',
          title,
          subtitle: group,
          href: conceptPath(c.slug),
          badge: '✦',
          action: () => openConceptPage(c.slug),
        },
      });
    }
    conceptMatches.sort((a, b) => b.score - a.score);

    return [
      ...simMatches.slice(0, 5).map((m) => m.item),
      ...conceptMatches.slice(0, 6).map((m) => m.item),
    ];
  }, [q, t, lang, concepts]);

  useEffect(() => {
    setActiveIdx(0);
  }, [q]);

  // Global Ctrl+K / Cmd+K and '/' shortcut + click-outside close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMobileOpen(true);
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
        return;
      }
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        setMobileOpen(true);
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  function selectResult(item: SearchResult) {
    setOpen(false);
    setMobileOpen(false);
    setQuery('');
    inputRef.current?.blur();
    item.action();
  }

  function closeMobileSearch() {
    setMobileOpen(false);
    setOpen(false);
    inputRef.current?.blur();
  }

  function toggleMobileSearch() {
    setMobileOpen((prev) => {
      const next = !prev;
      if (next) {
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      } else {
        setOpen(false);
      }
      return next;
    });
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      closeMobileSearch();
      return;
    }
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIdx] ?? results[0];
      if (target) selectResult(target);
    }
  }

  return (
    <div className={`global-search${mobileOpen ? ' is-mobile-open' : ''}`} ref={wrapRef}>
      <button
        type="button"
        className="theme-toggle global-search-mobile-btn"
        aria-label={mobileOpen ? 'Close search' : 'Open search'}
        aria-expanded={mobileOpen}
        title="Search labs & concepts"
        onClick={toggleMobileSearch}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </button>

      <div className="global-search-panel">
        <div className="global-search-field">
          <svg className="global-search-icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            id="global-search-input"
            className="global-search-input"
            autoComplete="off"
            spellCheck={false}
            placeholder={t('header.searchPlaceholder', 'Search labs & concepts…')}
            aria-label="Search Quantum Explorer simulations and concepts"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onKeyDown={handleInputKeyDown}
          />
          {query ? (
            <button
              type="button"
              className="global-search-clear"
              aria-label="Clear global search"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              ✕
            </button>
          ) : (
            <kbd className="global-search-kbd" aria-hidden="true">Ctrl K</kbd>
          )}
          <button
            type="button"
            className="global-search-mobile-close"
            aria-label="Close search bar"
            onClick={closeMobileSearch}
          >
            ✕
          </button>
        </div>

        {open && q.length > 0 && (
          <div className="global-search-dropdown" role="listbox" aria-label="Search results">
            {results.length === 0 ? (
              <div className="global-search-empty">
                No simulations or concepts match &ldquo;{query.trim()}&rdquo;.
              </div>
            ) : (
              results.map((item, idx) => (
                <a
                  key={item.id}
                  href={item.href}
                  role="option"
                  aria-selected={idx === activeIdx}
                  className={`global-search-item${idx === activeIdx ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    selectResult(item);
                  }}
                >
                  <span className={`global-search-badge global-search-badge--${item.kind}`}>
                    {item.badge}
                  </span>
                  <span className="global-search-meta">
                    <span className="global-search-title">{item.title}</span>
                    <span className="global-search-sub">{item.subtitle}</span>
                  </span>
                  <span className={`global-search-type global-search-type--${item.kind}`}>
                    {item.kind === 'sim' ? 'Lab' : 'Concept'}
                  </span>
                </a>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
