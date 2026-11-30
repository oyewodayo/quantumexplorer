import fs from 'node:fs';
import path from 'node:path';
import { ROUTES, SITE_URL, tabToPath, type RouteMeta } from '../src/state/routes.ts';
import { ROADMAP_LESSONS, ROADMAP_QUIZ } from '../src/content/roadmapContent.ts';
import {
  ALL_CONCEPTS,
  CONCEPT_GROUPS,
  conceptPath,
  stripHtmlTags,
  type ConceptEntry,
} from '../src/content/conceptsData.ts';
import { linkifyConceptsHtml } from '../src/content/conceptLinker.ts';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteBody(route: RouteMeta): string {
  const lessons = route.lessonIds
    .map((id) => ROADMAP_LESSONS.find((l) => l.id === id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l));

  const quizzes = route.lessonIds
    .map((id) => ROADMAP_QUIZ.find((q) => q.lessonId === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const heading = route.title.replace(/\s*·\s*Quantum Explorer$/, '');
  const lessonSections = lessons
    .map(
      (l) =>
        `<article><h2>${escapeHtml(l.title)}</h2><p>${escapeHtml(l.body)}</p></article>`
    )
    .join('\n');

  const quizSections = quizzes
    .map(
      (q) =>
        `<section><h3>${escapeHtml(q.q)}</h3><p><strong>Answer:</strong> ${escapeHtml(q.options[q.correct])}. ${escapeHtml(q.explanation)}</p></section>`
    )
    .join('\n');

  const conceptDirectory =
    route.slug === 'concepts'
      ? `<section><h2>All Quantum Concepts</h2><ul>${ALL_CONCEPTS.map(
          (c) => `<li><a href="${conceptPath(c.slug)}">${escapeHtml(c.titleDefault)}</a> — ${escapeHtml(c.groupDefault)}</li>`
        ).join('\n')}</ul></section>`
      : '';

  const navLinks = ROUTES.map(
    (r) => `<li><a href="/${r.slug}">${escapeHtml(r.title.replace(/\s*·\s*Quantum Explorer$/, ''))}</a></li>`
  ).join('\n');

  return `<main class="seo-fallback" style="max-width:760px;margin:40px auto;padding:0 16px;font-family:system-ui,sans-serif">
        <p><a href="/">← Quantum Explorer Home</a></p>
        <h1>${escapeHtml(heading)}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${lessonSections}
        ${quizSections}
        ${conceptDirectory}
        <nav aria-label="All Quantum Explorer topics"><h2>Explore more quantum simulations</h2><ul>${navLinks}</ul></nav>
        <noscript>Quantum Explorer needs JavaScript to run its interactive simulations.</noscript>
      </main>`;
}

function buildJsonLd(route: RouteMeta, canonicalUrl: string): string {
  const heading = route.title.replace(/\s*·\s*Quantum Explorer$/, '');
  const quizzes = route.lessonIds
    .map((id) => ROADMAP_QUIZ.find((q) => q.lessonId === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'LearningResource',
      name: heading,
      url: canonicalUrl,
      image: `${SITE_URL}/og-preview.jpg`,
      author: { '@type': 'Person', name: 'Temidayo Oyewo' },
      creator: { '@type': 'Person', name: 'Temidayo Oyewo' },
      description: route.description,
      learningResourceType: 'Interactive simulation',
      educationalLevel: 'Beginner to intermediate',
      inLanguage: ['en', 'fr', 'es'],
      isAccessibleForFree: true,
      isPartOf: {
        '@type': 'WebSite',
        name: 'Quantum Explorer',
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (quizzes.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: quizzes.map((q) => ({
        '@type': 'Question',
        name: q.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${q.options[q.correct]} — ${q.explanation}`,
        },
      })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function buildConceptBody(concept: ConceptEntry): string {
  const linked = new Set<string>();
  const defHtml = linkifyConceptsHtml(escapeHtml(concept.definition), concept.slug, linked);
  const bodyHtml = linkifyConceptsHtml(escapeHtml(stripHtmlTags(concept.bodyDefault)), concept.slug, linked);
  const keyPointsHtml = concept.keyPoints.length
    ? `<section><h2>Key Takeaways</h2><ul>${concept.keyPoints
        .map((kp) => `<li>${linkifyConceptsHtml(escapeHtml(kp), concept.slug, linked)}</li>`)
        .join('\n')}</ul></section>`
    : '';
  const groupObj = CONCEPT_GROUPS.find((g) => g.groupKey === concept.groupKey);
  const related = (groupObj?.concepts ?? [])
    .filter((c) => c.slug !== concept.slug)
    .slice(0, 6);

  const simCta = concept.simTab
    ? `<p><a href="${tabToPath(concept.simTab)}">Try ${escapeHtml(concept.titleDefault)} in the interactive ${escapeHtml(concept.simLabel ?? concept.simTab)} simulation →</a></p>`
    : '';

  const relatedHtml = related.length
    ? `<section><h2>Related Concepts in ${escapeHtml(concept.groupDefault)}</h2><ul>${related
        .map((r) => `<li><a href="${conceptPath(r.slug)}">${escapeHtml(r.titleDefault)}</a></li>`)
        .join('\n')}</ul></section>`
    : '';

  return `<main class="seo-fallback" style="max-width:760px;margin:40px auto;padding:0 16px;font-family:system-ui,sans-serif">
        <p><a href="/concepts">← All Quantum Concepts</a> · ${escapeHtml(concept.groupDefault)}</p>
        <article>
          <h1>${escapeHtml(concept.titleDefault)}</h1>
          <section><h2>Definition</h2><p>${defHtml}</p></section>
          <section><h2>Explanation &amp; Context</h2><p>${bodyHtml}</p></section>
          ${keyPointsHtml}
          ${simCta}
        </article>
        ${relatedHtml}
        <noscript>Quantum Explorer needs JavaScript to run its interactive simulations.</noscript>
      </main>`;
}

function buildConceptJsonLd(concept: ConceptEntry, canonicalUrl: string, plainDesc: string): string {
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'DefinedTerm',
      name: concept.titleDefault,
      description: plainDesc,
      url: canonicalUrl,
      image: `${SITE_URL}/og-preview.jpg`,
      inDefinedTermSet: `${SITE_URL}/concepts`,
    },
    {
      '@type': 'Article',
      headline: concept.titleDefault,
      description: plainDesc,
      url: canonicalUrl,
      image: `${SITE_URL}/og-preview.jpg`,
      author: { '@type': 'Person', name: 'Temidayo Oyewo' },
      creator: { '@type': 'Person', name: 'Temidayo Oyewo' },
      publisher: { '@type': 'Organization', name: 'Quantum Explorer', url: `${SITE_URL}/` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Quantum Explorer', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Concepts', item: `${SITE_URL}/concepts` },
        { '@type': 'ListItem', position: 3, name: concept.titleDefault, item: canonicalUrl },
      ],
    },
  ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function injectMetaAndBody(
  baseHtml: string,
  opts: {
    title: string;
    description: string;
    canonicalUrl: string;
    ogType?: 'website' | 'article';
    jsonLd: string;
    bodyHtml: string;
  }
): string {
  const safeTitle = escapeHtml(opts.title);
  const safeDesc = escapeHtml(opts.description);
  const ogType = opts.ogType ?? 'website';
  let html = baseHtml;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${opts.canonicalUrl}" />`
  );
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/>/,
    `<meta property="og:type" content="${ogType}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${opts.canonicalUrl}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta name="twitter:url" content="[^"]*"\s*\/>/,
    `<meta name="twitter:url" content="${opts.canonicalUrl}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${opts.jsonLd}</script>`
  );
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>\s*<script/,
    `<div id="root">${opts.bodyHtml}</div>\n    <script`
  );
  return html;
}

function prerender(): void {
  if (!fs.existsSync(BASE_HTML_PATH)) {
    throw new Error(`Expected built index.html at ${BASE_HTML_PATH}`);
  }
  const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');

  // 1. Prerender all primary simulation & glossary routes
  for (const route of ROUTES) {
    const canonicalUrl = `${SITE_URL}/${route.slug}`;
    const html = injectMetaAndBody(baseHtml, {
      title: route.title,
      description: route.description,
      canonicalUrl,
      jsonLd: buildJsonLd(route, canonicalUrl),
      bodyHtml: buildRouteBody(route),
    });
    const outDir = path.join(DIST_DIR, route.slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }

  // 2. Prerender every standalone concept page (/concepts/<slug>)
  for (const concept of ALL_CONCEPTS) {
    const slugPath = `concepts/${concept.slug}`;
    const canonicalUrl = `${SITE_URL}/${slugPath}`;
    const plainDef = stripHtmlTags(concept.definition);
    const shortDesc = plainDef.length > 160 ? `${plainDef.slice(0, 157)}…` : plainDef;
    const html = injectMetaAndBody(baseHtml, {
      title: `${concept.titleDefault} · Quantum Concepts · Quantum Explorer`,
      description: shortDesc,
      canonicalUrl,
      ogType: 'article',
      jsonLd: buildConceptJsonLd(concept, canonicalUrl, plainDef),
      bodyHtml: buildConceptBody(concept),
    });
    const outDir = path.join(DIST_DIR, 'concepts', concept.slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }

  // 3. Static canonical redirect for legacy /important-concepts URL
  const legacyDir = path.join(DIST_DIR, 'important-concepts');
  fs.mkdirSync(legacyDir, { recursive: true });
  fs.writeFileSync(
    path.join(legacyDir, 'index.html'),
    `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>Quantum Concepts · Quantum Explorer</title><link rel="canonical" href="${SITE_URL}/concepts" /><meta http-equiv="refresh" content="0;url=/concepts" /></head><body><p>Moved permanently to <a href="/concepts">/concepts</a>.</p></body></html>`,
    'utf8'
  );

  // 4. Write complete sitemap.xml covering Home + main routes + all individual concept pages
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, priority: '1.0' },
    ...ROUTES.map((r) => ({ loc: `${SITE_URL}/${r.slug}`, priority: '0.85' })),
    ...ALL_CONCEPTS.map((c) => ({ loc: `${SITE_URL}${conceptPath(c.slug)}`, priority: '0.72' })),
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');
  console.log(
    `Prerendered ${ROUTES.length} routes + ${ALL_CONCEPTS.length} concept pages (${urls.length} sitemap URLs) into dist/.`
  );
}

prerender();
