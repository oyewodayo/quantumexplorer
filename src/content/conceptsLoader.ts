// Lazy loader for the full concept encyclopedia so non-encyclopedia routes
// do not download ~200 KB of concept text in the main entry JS bundle.

import type { ConceptEntry } from './concepts/types.ts';

type ConceptsModule = typeof import('./conceptsData.ts');

let cachedMod: ConceptsModule | null = null;
let inflight: Promise<ConceptsModule> | null = null;

export function loadConceptsData(): Promise<ConceptsModule> {
  if (cachedMod) return Promise.resolve(cachedMod);
  if (!inflight) {
    inflight = import('./conceptsData.ts').then((mod) => {
      cachedMod = mod;
      return mod;
    });
  }
  return inflight;
}

export function getLoadedConcepts(): ConceptEntry[] | null {
  return cachedMod ? cachedMod.ALL_CONCEPTS : null;
}

export function getLoadedConceptBySlug(slug: string): ConceptEntry | undefined {
  return cachedMod?.getConceptBySlug(slug);
}
