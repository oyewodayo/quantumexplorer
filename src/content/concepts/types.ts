// Core TypeScript types and helpers for Quantum Explorer's concept encyclopedia.

export interface ConceptDef {
  slug: string;
  titleKey: string;
  titleDefault: string;
  /** Formal, encyclopedic definition stated clearly before any explanation. */
  definition: string;
  /** Canonical LaTeX expression rendered in display mode when applicable. */
  formula?: string;
  bodyKey: string;
  /** Detailed physical explanation, historical/experimental context, and practical significance. */
  bodyDefault: string;
  /** Concise, structured takeaways displayed on the standalone concept page. */
  keyPoints: string[];
  /** Additional search & Wikipedia-style auto-link phrases pointing to this concept. */
  aliases?: string[];
  /** Primary peer-reviewed papers, textbooks, or canonical citations. */
  references?: string[];
  /** ISO date (YYYY-MM-DD) when this entry was last reviewed for accuracy. */
  lastReviewed?: string;
  isHtml?: boolean;
  simTab?: string;
  simLabel?: string;
}

export interface ConceptGroup {
  groupKey: string;
  groupDefault: string;
  concepts: ConceptDef[];
}

export interface ConceptEntry extends ConceptDef {
  groupKey: string;
  groupDefault: string;
  index: number;
}

export function conceptPath(slug: string): string {
  return `/concepts/${slug}`;
}

export function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
