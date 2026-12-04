// Research-grade citation formatting utilities:
// 1. Auto-linking doi:, arXiv:, and https:// identifiers inside Primary References
// 2. Generating clean, Overleaf/Zotero-ready BibTeX entries for standalone concept pages

import { SITE_URL } from '../state/routes.ts';
import { conceptPath, type ConceptDef } from './concepts/types.ts';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Safely HTML-escapes a citation string and converts `doi:...`, `arXiv:...`, and
 * `https://...` identifiers into clickable external links opening in a new tab.
 */
export function linkifyReferenceHtml(ref: string): string {
  const escaped = escapeHtml(ref);

  // Match either an https:// URL, a doi: identifier, or an arXiv: identifier in a single pass
  // so already-created href="..." attributes are never double-linked.
  const tokenRe =
    /(https:\/\/[^\s<>"')]+)|(doi:(10\.\d{4,9}\/[^\s<>"')]+))|(arXiv:((?:[a-z-]+(?:\.[A-Z]{2})?\/\d{7})|(?:\d{4}\.\d{4,5}(?:v\d+)?)))/gi;

  return escaped.replace(tokenRe, (fullMatch, httpsUrl, doiFull, doiId, arxivFull, arxivId) => {
    const stripTrailing = (raw: string): { core: string; trail: string } => {
      let core = raw;
      let trail = '';
      while (core.length > 0 && /[.,;:]$/.test(core)) {
        trail = core.slice(-1) + trail;
        core = core.slice(0, -1);
      }
      return { core, trail };
    };

    if (httpsUrl) {
      const { core, trail } = stripTrailing(httpsUrl);
      return `<a href="${core}" target="_blank" rel="noopener noreferrer" class="concept-ref-link">${core}</a>${trail}`;
    }
    if (doiFull && doiId) {
      const { core, trail } = stripTrailing(doiId);
      return `<a href="https://doi.org/${core}" target="_blank" rel="noopener noreferrer" class="concept-ref-link">doi:${core}</a>${trail}`;
    }
    if (arxivFull && arxivId) {
      const { core, trail } = stripTrailing(arxivId);
      return `<a href="https://arxiv.org/abs/${core}" target="_blank" rel="noopener noreferrer" class="concept-ref-link">arXiv:${core}</a>${trail}`;
    }
    return fullMatch;
  });
}

function escapeBibTex(str: string): string {
  return str
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/&/g, '\\&')
    .replace(/%/g, '\\%')
    .replace(/#/g, '\\#')
    .replace(/_/g, '\\_')
    .replace(/–/g, '--')
    .replace(/—/g, '---');
}

/**
 * Generates a ready-to-paste BibTeX `@misc` citation for a Quantum Explorer concept page.
 */
export function buildConceptBibTeX(
  concept: Pick<ConceptDef, 'slug' | 'titleDefault' | 'lastReviewed'>,
  siteUrl: string = SITE_URL
): string {
  const citeKey = `quantumexplorer_${concept.slug.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '')}`;
  const reviewed = concept.lastReviewed ?? '2026-12-03';
  const year = reviewed.slice(0, 4);
  const url = `${siteUrl.replace(/\/$/, '')}${conceptPath(concept.slug)}`;
  const safeTitle = escapeBibTex(concept.titleDefault);

  return [
    `@misc{${citeKey},`,
    `  author       = {{Quantum Explorer}},`,
    `  title        = {{${safeTitle}}},`,
    `  howpublished = {Quantum Explorer Encyclopedia},`,
    `  year         = {${year}},`,
    `  url          = {${url}},`,
    `  note         = {Last reviewed: ${reviewed}}`,
    `}`,
  ].join('\n');
}
