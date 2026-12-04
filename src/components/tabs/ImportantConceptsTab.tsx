import { useEffect, useMemo, useRef, useState, type FocusEvent, type MouseEvent } from 'react';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import { openConceptPage, switchToTab } from '../../state/nav.ts';
import { tabToPath } from '../../state/routes.ts';
import {
  ALL_CONCEPTS,
  CONCEPT_GROUPS,
  conceptPath,
  getConceptBySlug,
  stripHtmlTags,
  type ConceptEntry,
} from '../../content/conceptsData.ts';
import { linkifyConceptsHtml } from '../../content/conceptLinker.ts';
import { buildConceptBibTeX, linkifyReferenceHtml } from '../../content/citationUtils.ts';
import MathTex, { renderInlineMathHtml } from '../MathTex.tsx';

function ExpandIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" y1="3" x2="14" y2="10" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </svg>
  );
}

/** Handles delegated clicks on Wikipedia-style inline concept links. */
function handleWikiLinkClick(e: MouseEvent<HTMLElement>, onBeforeNavigate?: () => void): boolean {
  const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a.concept-wiki-link');
  if (!anchor) return false;
  const slug = anchor.dataset.conceptSlug;
  if (!slug) return false;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    e.stopPropagation();
    return true;
  }
  e.preventDefault();
  e.stopPropagation();
  onBeforeNavigate?.();
  openConceptPage(slug);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  return true;
}

/** Renders text with inline math formatting and Wikipedia-style cross-links to other concepts. */
function formatLinkedHtml(text: string, currentSlug: string, linkedSet: Set<string>): string {
  return linkifyConceptsHtml(renderInlineMathHtml(text), currentSlug, linkedSet);
}

function SingleConceptView({ concept }: { concept: ConceptEntry }) {
  const { t, lang } = useI18n();
  const [copied, setCopied] = useState(false);
  const [showBibtex, setShowBibtex] = useState(false);
  const [copiedBibtex, setCopiedBibtex] = useState(false);

  const bibtexText = useMemo(() => buildConceptBibTeX(concept), [concept]);

  // Close BibTeX panel when navigating to another concept
  useEffect(() => {
    const id = window.setTimeout(() => {
      setShowBibtex(false);
      setCopiedBibtex(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [concept.slug]);

  const title = lang === 'en' ? concept.titleDefault : t(concept.titleKey, concept.titleDefault);
  const body = lang === 'en' ? concept.bodyDefault : t(concept.bodyKey, concept.bodyDefault);
  const groupTitle = t(concept.groupKey, concept.groupDefault);

  // Share one linkedSet across Definition → Explanation → Key Takeaways so each
  // referenced concept is linked cleanly on its first appearance (Wikipedia style).
  const rendered = useMemo(() => {
    const linked = new Set<string>();
    const defHtml = formatLinkedHtml(concept.definition, concept.slug, linked);
    const bodyHtml = formatLinkedHtml(body, concept.slug, linked);
    const keyPointsHtml = concept.keyPoints.map((kp) => formatLinkedHtml(kp, concept.slug, linked));
    return { defHtml, bodyHtml, keyPointsHtml };
  }, [concept.slug, concept.definition, concept.keyPoints, body]);

  const prevConcept = concept.index > 0 ? ALL_CONCEPTS[concept.index - 1] : null;
  const nextConcept = concept.index + 1 < ALL_CONCEPTS.length ? ALL_CONCEPTS[concept.index + 1] : null;

  const groupObj = CONCEPT_GROUPS.find((g) => g.groupKey === concept.groupKey);
  const related = (groupObj?.concepts ?? [])
    .filter((c) => c.slug !== concept.slug)
    .slice(0, 4);

  function copyShareUrl() {
    const shareUrl = `${window.location.origin}${conceptPath(concept.slug)}`;
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  }

  function copyBibtex() {
    navigator.clipboard?.writeText(bibtexText).then(() => {
      setCopiedBibtex(true);
      setTimeout(() => setCopiedBibtex(false), 1800);
    }).catch(() => {});
  }

  function downloadBibtex() {
    const blob = new Blob([`${bibtexText}\n`], { type: 'application/x-bibtex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantumexplorer-${concept.slug}.bib`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="concept-page-wrap">
      <nav className="concept-breadcrumb" aria-label="Concept breadcrumb">
        <a
          href="/concepts"
          className="concept-back-link"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            switchToTab('important-concepts');
          }}
        >
          ← All Concepts
        </a>
        <span className="concept-crumb-sep">/</span>
        <span className="concept-crumb-group">{groupTitle}</span>
      </nav>

      <article
        className="card concept-article-card"
        onClick={(e) => {
          handleWikiLinkClick(e);
        }}
      >
        <div className="concept-article-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="concept-category-pill">{groupTitle}</span>
            {concept.lastReviewed && (
              <span
                style={{
                  fontSize: '0.74rem',
                  color: 'var(--text3)',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                Reviewed {concept.lastReviewed}
              </span>
            )}
          </div>
          <div className="concept-article-actions">
            <button
              type="button"
              className={`btn-secondary concept-share-btn${showBibtex ? ' is-open' : ''}`}
              aria-expanded={showBibtex}
              onClick={() => setShowBibtex((v) => !v)}
            >
              {copiedBibtex ? '✓ BibTeX Copied' : '❝ Cite (BibTeX)'}
            </button>
            <button type="button" className="btn-secondary concept-share-btn" onClick={copyShareUrl}>
              {copied ? '✓ Link Copied' : '🔗 Share Concept'}
            </button>
          </div>
        </div>

        {showBibtex && (
          <div className="concept-bibtex-panel" role="region" aria-label="BibTeX citation">
            <div className="concept-bibtex-header">
              <span className="concept-section-eyebrow" style={{ marginBottom: 0 }}>
                BibTeX Citation
              </span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-run"
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={copyBibtex}
                >
                  {copiedBibtex ? '✓ Copied' : 'Copy BibTeX'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={downloadBibtex}
                >
                  Download .bib
                </button>
              </div>
            </div>
            <pre className="concept-bibtex-pre">{bibtexText}</pre>
          </div>
        )}

        <h1
          className="concept-article-title"
          dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(title) }}
        />

        {/* 1. Formal Encyclopedic Definition */}
        <div className="concept-def-box">
          <div className="concept-section-eyebrow">Definition</div>
          <p
            className="concept-def-text"
            dangerouslySetInnerHTML={{ __html: rendered.defHtml }}
          />
        </div>

        {/* 2. Canonical Mathematical Formulation (when applicable) */}
        {concept.formula && (
          <div className="concept-section">
            <div className="concept-section-eyebrow">Mathematical Formulation</div>
            <div className="concept-formula-box">
              <MathTex display tex={concept.formula} />
            </div>
          </div>
        )}

        {/* 3. Explanation & Context */}
        <div className="concept-section">
          <div className="concept-section-eyebrow">Explanation &amp; Context</div>
          <div
            className="bit-explainer concept-article-body"
            dangerouslySetInnerHTML={{ __html: rendered.bodyHtml }}
          />
        </div>

        {/* 4. Key Takeaways */}
        {rendered.keyPointsHtml.length > 0 && (
          <div className="concept-section">
            <div className="concept-section-eyebrow">Key Takeaways</div>
            <ul className="concept-keypoints-list">
              {rendered.keyPointsHtml.map((kpHtml, idx) => (
                <li key={idx} dangerouslySetInnerHTML={{ __html: kpHtml }} />
              ))}
            </ul>
          </div>
        )}

        {/* 4b. Primary References (auto-linked DOIs, arXiv IDs & HTTPS URLs) */}
        {concept.references && concept.references.length > 0 && (
          <div className="concept-section">
            <div className="concept-section-eyebrow">Primary References</div>
            <ul className="concept-keypoints-list concept-references-list">
              {concept.references.map((ref, idx) => (
                <li key={idx} dangerouslySetInnerHTML={{ __html: linkifyReferenceHtml(ref) }} />
              ))}
            </ul>
          </div>
        )}

        {/* 5. Interactive Simulation Banner */}
        {concept.simTab && (
          <div className="concept-sim-banner">
            <div>
              <div className="concept-sim-banner-eyebrow">Interactive Lab</div>
              <div className="concept-sim-banner-text">
                Experiment with <strong dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(title) }} /> live in the{' '}
                {concept.simLabel ?? concept.simTab} simulation.
              </div>
            </div>
            <a
              href={tabToPath(concept.simTab)}
              className="btn-run"
              style={{ textDecoration: 'none', flexShrink: 0 }}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                switchToTab(concept.simTab!);
              }}
            >
              Launch {concept.simLabel ?? concept.simTab} →
            </a>
          </div>
        )}
      </article>

      {related.length > 0 && (
        <div className="concept-related-section">
          <div className="section-label">Related Concepts in {groupTitle}</div>
          <div className="concept-related-grid">
            {related.map((rel) => {
              const relTitle = lang === 'en' ? rel.titleDefault : t(rel.titleKey, rel.titleDefault);
              const relSnippet = stripHtmlTags(rel.definition);
              return (
                <a
                  key={rel.slug}
                  href={conceptPath(rel.slug)}
                  className="card concept-related-card"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    openConceptPage(rel.slug);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <div className="concept-card-head">
                    <div className="card-title" style={{ marginBottom: 0 }}>
                      <b dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(relTitle) }} />
                    </div>
                    <span className="concept-expand-icon-static" aria-hidden="true">
                      <ExpandIcon />
                    </span>
                  </div>
                  <p
                    className="bit-explainer"
                    style={{ marginTop: 6 }}
                    dangerouslySetInnerHTML={{
                      __html: renderInlineMathHtml(
                        relSnippet.length > 135 ? `${relSnippet.slice(0, 132)}…` : relSnippet
                      ),
                    }}
                  />
                </a>
              );
            })}
          </div>
        </div>
      )}

      <div className="concept-pager">
        {prevConcept ? (
          <a
            href={conceptPath(prevConcept.slug)}
            className="btn-secondary"
            style={{ textDecoration: 'none' }}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              openConceptPage(prevConcept.slug);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            ← {lang === 'en' ? prevConcept.titleDefault : t(prevConcept.titleKey, prevConcept.titleDefault)}
          </a>
        ) : (
          <span />
        )}
        {nextConcept && (
          <a
            href={conceptPath(nextConcept.slug)}
            className="btn-run"
            style={{ textDecoration: 'none' }}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              openConceptPage(nextConcept.slug);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            {lang === 'en' ? nextConcept.titleDefault : t(nextConcept.titleKey, nextConcept.titleDefault)} →
          </a>
        )}
      </div>
    </div>
  );
}

interface WikiPreviewState {
  slug: string;
  left: number;
  top: number;
  placement: 'above' | 'below';
  arrowLeft: number;
}

const POPOVER_WIDTH = 368;

function computePopoverPosition(anchor: HTMLElement): Omit<WikiPreviewState, 'slug'> {
  const rect = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const width = Math.min(POPOVER_WIDTH, vw - 24);
  const centerX = rect.left + rect.width / 2;
  const left = Math.max(12, Math.min(vw - width - 12, centerX - width / 2));
  const arrowLeft = Math.max(18, Math.min(width - 18, centerX - left));

  const spaceAbove = rect.top;
  const spaceBelow = window.innerHeight - rect.bottom;
  const placement: 'above' | 'below' = spaceAbove >= 230 || spaceAbove > spaceBelow ? 'above' : 'below';
  const top = placement === 'above' ? rect.top - 10 : rect.bottom + 10;

  return { left, top, placement, arrowLeft };
}

export default function ImportantConceptsTab() {
  const { t, lang } = useI18n();
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'important-concepts';

  const [query, setQuery] = useState('');
  const [zoomedSlug, setZoomedSlug] = useState<string | null>(null);
  const [zoomVisible, setZoomVisible] = useState(false);
  const [hoverPreview, setHoverPreview] = useState<WikiPreviewState | null>(null);

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const activeSingleConcept = nav.conceptSlug ? getConceptBySlug(nav.conceptSlug) ?? null : null;
  const zoomedConcept = zoomedSlug ? getConceptBySlug(zoomedSlug) ?? null : null;
  const previewConcept = hoverPreview ? getConceptBySlug(hoverPreview.slug) ?? null : null;
  const normalizedQuery = query.trim().toLowerCase();

  function clearPreviewTimers() {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function hidePreviewNow() {
    clearPreviewTimers();
    setHoverPreview(null);
  }

  function schedulePreviewOpen(anchor: HTMLAnchorElement, immediate = false) {
    const slug = anchor.dataset.conceptSlug;
    if (!slug || !getConceptBySlug(slug)) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    const show = () => {
      const pos = computePopoverPosition(anchor);
      setHoverPreview({ slug, ...pos });
    };
    if (immediate) {
      show();
    } else {
      openTimerRef.current = window.setTimeout(show, 160);
    }
  }

  function schedulePreviewClose() {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setHoverPreview(null);
      closeTimerRef.current = null;
    }, 220);
  }

  function handleSectionMouseOver(e: MouseEvent<HTMLElement>) {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.concept-wiki-popover')) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      return;
    }
    const anchor = target?.closest<HTMLAnchorElement>('a.concept-wiki-link');
    if (!anchor) return;
    const related = e.relatedTarget as HTMLElement | null;
    if (related && anchor.contains(related)) return;
    schedulePreviewOpen(anchor);
  }

  function handleSectionMouseOut(e: MouseEvent<HTMLElement>) {
    const target = e.target as HTMLElement | null;
    const related = e.relatedTarget as HTMLElement | null;
    const leavingAnchor = target?.closest<HTMLAnchorElement>('a.concept-wiki-link');
    const leavingPopover = target?.closest('.concept-wiki-popover');
    if (!leavingAnchor && !leavingPopover) return;
    if (leavingAnchor && related && leavingAnchor.contains(related)) return;
    if (leavingPopover && related && leavingPopover.contains(related)) return;
    if (related?.closest('.concept-wiki-popover') || related?.closest('a.concept-wiki-link')) return;
    schedulePreviewClose();
  }

  function handleSectionFocus(e: FocusEvent<HTMLElement>) {
    const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a.concept-wiki-link');
    if (anchor) schedulePreviewOpen(anchor, true);
  }

  function handleSectionBlur(e: FocusEvent<HTMLElement>) {
    const leavingAnchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a.concept-wiki-link');
    if (!leavingAnchor) return;
    const next = e.relatedTarget as HTMLElement | null;
    if (next?.closest('.concept-wiki-popover')) return;
    schedulePreviewClose();
  }

  useEffect(() => {
    const onScroll = () => {
      setHoverPreview(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHoverPreview(null);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onKey);
    return () => {
      clearPreviewTimers();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setHoverPreview(null), 0);
    return () => window.clearTimeout(id);
  }, [nav.conceptSlug, isActive]);

  useEffect(() => {
    if (!zoomedSlug) {
      setZoomVisible(false);
      return undefined;
    }
    const raf = requestAnimationFrame(() => setZoomVisible(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeZoom();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
    };
  }, [zoomedSlug]);

  function closeZoom() {
    setZoomVisible(false);
    setZoomedSlug(null);
  }

  // Precompute linked card definitions once (stable across renders)
  const cardDefHtmlBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of ALL_CONCEPTS) {
      map.set(c.slug, formatLinkedHtml(c.definition, c.slug, new Set()));
    }
    return map;
  }, []);

  // Precompute linked content for the active quick-peek zoom modal
  const zoomedRendered = useMemo(() => {
    if (!zoomedConcept) return null;
    const title = lang === 'en' ? zoomedConcept.titleDefault : t(zoomedConcept.titleKey, zoomedConcept.titleDefault);
    const body = lang === 'en' ? zoomedConcept.bodyDefault : t(zoomedConcept.bodyKey, zoomedConcept.bodyDefault);
    const linked = new Set<string>();
    const defHtml = formatLinkedHtml(zoomedConcept.definition, zoomedConcept.slug, linked);
    const bodyHtml = formatLinkedHtml(body, zoomedConcept.slug, linked);
    const keyPointsHtml = zoomedConcept.keyPoints.map((kp) =>
      formatLinkedHtml(kp, zoomedConcept.slug, linked)
    );
    return { title, defHtml, bodyHtml, keyPointsHtml };
  }, [zoomedConcept, lang, t]);

  let totalVisible = 0;
  const groupsWithVisibility = CONCEPT_GROUPS.map((group) => {
    let groupVisible = 0;
    const items = group.concepts.map((c) => {
      const title = lang === 'en' ? c.titleDefault : t(c.titleKey, c.titleDefault);
      const body = lang === 'en' ? c.bodyDefault : t(c.bodyKey, c.bodyDefault);
      const plain = `${title} ${c.definition} ${stripHtmlTags(body)} ${c.keyPoints.join(' ')}`.toLowerCase();
      const matches = !normalizedQuery || plain.includes(normalizedQuery);
      if (matches) {
        groupVisible++;
        totalVisible++;
      }
      return { ...c, title, body, matches };
    });
    return { ...group, groupVisible, items };
  });

  return (
    <section
      id="tab-important-concepts"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
      onMouseOver={handleSectionMouseOver}
      onMouseOut={handleSectionMouseOut}
      onFocus={handleSectionFocus}
      onBlur={handleSectionBlur}
    >
      {activeSingleConcept ? (
        <SingleConceptView concept={activeSingleConcept} />
      ) : (
        <>
          <div className="compare-header">
            <h1 className="compare-title">{t('concepts.title', 'Quantum Concepts')}</h1>
            <p className="compare-subtitle">
              {t(
                'concepts.subtitle',
                'An encyclopedic reference of quantum mechanics, quantum computing, and physical qubit hardware — click any card to preview, follow blue linked terms, or expand into a shareable page.'
              )}
            </p>
          </div>
          <div className="concept-search-wrap">
            <svg className="concept-search-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              id="concept-search"
              className="concept-search-input"
              autoComplete="off"
              spellCheck={false}
              placeholder={t('concepts.searchPlaceholder', 'Filter concepts…')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="button"
              className="concept-search-clear"
              id="concept-search-clear"
              aria-label="Clear search"
              style={{ display: normalizedQuery ? undefined : 'none' }}
              onClick={() => setQuery('')}
            >
              ✕
            </button>
          </div>
          <p
            className="concept-search-empty"
            id="concept-search-empty"
            style={{ display: totalVisible === 0 ? undefined : 'none' }}
          >
            {totalVisible === 0
              ? t('concepts.searchNoResults', 'No concepts match "{query}".').replace('{query}', query.trim())
              : ''}
          </p>
          <div className="intro-layout" style={{ maxWidth: '1080px' }}>
            {groupsWithVisibility.map((g, gi) => (
              <div key={g.groupKey} style={{ display: 'contents' }}>
                <div
                  className={`section-label${g.groupVisible === 0 ? ' concept-hidden' : ''}`}
                  style={gi > 0 ? { marginTop: '22px' } : undefined}
                >
                  {t(g.groupKey, g.groupDefault)}
                </div>
                <div className={`intro-glossary-grid${g.groupVisible === 0 ? ' concept-hidden' : ''}`}>
                  {g.items.map((item) => (
                    <div
                      key={item.slug}
                      className={`card concept-grid-card${!item.matches ? ' concept-hidden' : ''}`}
                      onClick={(e) => {
                        if (handleWikiLinkClick(e)) return;
                        setZoomedSlug(item.slug);
                      }}
                    >
                      <div className="concept-card-head">
                        <div className="card-title" style={{ marginBottom: 0 }}>
                          <b dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(item.title) }} />
                        </div>
                        <a
                          href={conceptPath(item.slug)}
                          className="concept-expand-btn"
                          title={`Open ${item.title} as full page (${conceptPath(item.slug)})`}
                          aria-label={`Open ${item.title} as standalone page`}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            e.stopPropagation();
                            openConceptPage(item.slug);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <ExpandIcon />
                        </a>
                      </div>
                      <div
                        className="bit-explainer concept-card-def"
                        style={{ marginTop: 8 }}
                        dangerouslySetInnerHTML={{
                          __html: cardDefHtmlBySlug.get(item.slug) ?? renderInlineMathHtml(item.definition),
                        }}
                      />
                      {item.simTab && (
                        <a
                          href={tabToPath(item.simTab)}
                          className="concept-sim-link"
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            e.stopPropagation();
                            switchToTab(item.simTab!);
                          }}
                        >
                          Try in {item.simLabel ?? item.simTab} →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {zoomedConcept && zoomedRendered && (
        <div
          className={`concept-zoom-backdrop${zoomVisible ? ' visible' : ''}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeZoom();
          }}
        >
          <div
            className="concept-zoom-card"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              handleWikiLinkClick(e, closeZoom);
            }}
          >
            <div className="concept-zoom-actions">
              <a
                href={conceptPath(zoomedConcept.slug)}
                className="concept-zoom-expand"
                title={`Open standalone page (${conceptPath(zoomedConcept.slug)})`}
                aria-label={`Open ${zoomedRendered.title} as standalone page`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  const slug = zoomedConcept.slug;
                  closeZoom();
                  openConceptPage(slug);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <ExpandIcon />
              </a>
              <button
                className="concept-zoom-close"
                type="button"
                aria-label="Close"
                data-zoom-close=""
                onClick={closeZoom}
              >
                ✕
              </button>
            </div>
            <div className="concept-zoom-body">
              <div className="card-title" style={{ paddingRight: 76 }}>
                <b>{zoomedRendered.title}</b>
              </div>

              <div className="concept-def-box concept-def-box--compact">
                <div className="concept-section-eyebrow">Definition</div>
                <p
                  className="concept-def-text"
                  dangerouslySetInnerHTML={{ __html: zoomedRendered.defHtml }}
                />
              </div>

              {zoomedConcept.formula && (
                <div className="concept-formula-box concept-formula-box--compact">
                  <MathTex display tex={zoomedConcept.formula} />
                </div>
              )}

              <div className="concept-section-eyebrow" style={{ marginTop: 14 }}>
                Explanation
              </div>
              <div
                className="bit-explainer"
                dangerouslySetInnerHTML={{ __html: zoomedRendered.bodyHtml }}
              />

              <div className="concept-zoom-footer">
                {zoomedConcept.simTab && (
                  <a
                    href={tabToPath(zoomedConcept.simTab)}
                    className="concept-sim-link concept-sim-link--zoom"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      const tab = zoomedConcept.simTab!;
                      closeZoom();
                      switchToTab(tab);
                    }}
                  >
                    Open {zoomedConcept.simLabel ?? zoomedConcept.simTab} Simulation →
                  </a>
                )}
                <a
                  href={conceptPath(zoomedConcept.slug)}
                  className="concept-fullpage-link"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    const slug = zoomedConcept.slug;
                    closeZoom();
                    openConceptPage(slug);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Read Full Page ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Wikipedia-style hover preview card for inline .concept-wiki-link terms */}
      {hoverPreview && previewConcept && (
        <div
          className={`concept-wiki-popover is-${hoverPreview.placement}`}
          role="tooltip"
          style={{
            left: `${hoverPreview.left}px`,
            top: `${hoverPreview.top}px`,
            ['--popover-arrow-left' as string]: `${hoverPreview.arrowLeft}px`,
          }}
        >
          <div className="concept-wiki-popover-eyebrow">
            {t(previewConcept.groupKey, previewConcept.groupDefault)}
          </div>
          <div
            className="concept-wiki-popover-title"
            dangerouslySetInnerHTML={{
              __html: renderInlineMathHtml(
                lang === 'en' ? previewConcept.titleDefault : t(previewConcept.titleKey, previewConcept.titleDefault)
              ),
            }}
          />
          <p
            className="concept-wiki-popover-def"
            dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(previewConcept.definition) }}
          />
          {previewConcept.formula && (
            <div className="concept-wiki-popover-formula">
              <MathTex tex={previewConcept.formula} />
            </div>
          )}
          <div className="concept-wiki-popover-footer">
            <a
              href={conceptPath(previewConcept.slug)}
              className="concept-wiki-popover-link"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                const targetSlug = previewConcept.slug;
                hidePreviewNow();
                closeZoom();
                openConceptPage(targetSlug);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Read full concept →
            </a>
            {previewConcept.simTab && (
              <a
                href={tabToPath(previewConcept.simTab)}
                className="concept-wiki-popover-sim"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  const targetTab = previewConcept.simTab!;
                  hidePreviewNow();
                  closeZoom();
                  switchToTab(targetTab);
                }}
              >
                {previewConcept.simLabel ?? previewConcept.simTab} Lab ↗
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
