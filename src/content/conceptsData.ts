// Single source of truth for all Quantum Explorer concepts (/concepts and /concepts/<slug>).
// Individual topic groups live in src/content/concepts/*.ts for clean editing and PR review.
// Consumed by ImportantConceptsTab.tsx, GlobalSearch.tsx (lazy), scripts/prerender.ts, and tests/run.ts.

import { MECHANICS_GROUP } from './concepts/mechanics.ts';
import { COMPUTING_GROUP } from './concepts/computing.ts';
import { INFORMATION_GROUP } from './concepts/information.ts';
import { ADVANCED_GROUP } from './concepts/advanced.ts';
import { HARDWARE_GROUP } from './concepts/hardware.ts';
import { QEC_GROUP } from './concepts/qec.ts';
import { conceptPath, stripHtmlTags, type ConceptDef, type ConceptEntry, type ConceptGroup } from './concepts/types.ts';

export { conceptPath, stripHtmlTags };
export type { ConceptDef, ConceptEntry, ConceptGroup };

export const CONCEPT_GROUPS: ConceptGroup[] = [
  MECHANICS_GROUP,
  COMPUTING_GROUP,
  INFORMATION_GROUP,
  ADVANCED_GROUP,
  HARDWARE_GROUP,
  QEC_GROUP,
];

export const ALL_CONCEPTS: ConceptEntry[] = CONCEPT_GROUPS.flatMap((group) =>
  group.concepts.map((c) => ({
    ...c,
    groupKey: group.groupKey,
    groupDefault: group.groupDefault,
    index: 0,
  }))
).map((c, index) => ({ ...c, index }));

const CONCEPT_BY_SLUG = new Map(ALL_CONCEPTS.map((c) => [c.slug, c]));

export function getConceptBySlug(slug: string): ConceptEntry | undefined {
  return CONCEPT_BY_SLUG.get(slug.toLowerCase());
}
