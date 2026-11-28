import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getAllVoices,
  getVoiceBySlug,
  getVoiceUrl,
} from '../../src/config/voices.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');
const read = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

/**
 * GSC fix round, 2026-11-28 (Worker A — technical diagnosis).
 *
 * GSC reported, on domain property sc-domain:konthora.dev.bd:
 *  - 1 "Crawled - currently not indexed" real page:
 *    /voices/es-hn-carlosneural (crawled Nov 24)
 *  - 3 "Discovered - currently not indexed" voice pages, never crawled:
 *    /voices/es-co-salomeneural, /voices/es-ec-luisneural,
 *    /voices/it-it-elsaneural
 *  - 4x `?voice=` parameter URLs of /text-to-speech (crawled, not indexed)
 *  - 4 woff2 fonts, 2 favicon.ico variants, opengraph-image x2,
 *    twitter-image (crawled, not indexed — non-HTML resources)
 *
 * Diagnosis (verified live 2026-11-28, see
 * ~/workspace/konthora-gsc-fix-round/worker-a-technical.md): NO repo defect
 * in any of the three jobs. Every flagged voice page is in the catalogue, in
 * the sitemap, served HTTP 200 with a self-referencing canonical and
 * robots index,follow, and linked from the /voices index and the homepage
 * footer. The ?voice= URLs canonicalize to the clean studio URL and are
 * absent from the sitemap. The fonts/favicon/OG images are Next.js static
 * assets / metadata routes, not pages, and are absent from the sitemap; the
 * OG/Twitter images additionally send X-Robots-Tag: noindex.
 *
 * These tests are characterization guards, not bug-fix tests: they pin the
 * verified-correct behaviour so a future change that WOULD create the GSC
 * finding (dropping a voice from the catalogue/sitemap, leaking a parameter
 * or asset URL into the sitemap, noindexing a voice page) fails loudly.
 * They passed on first run because no defect existed; no production code
 * was changed for this round.
 */

// GSC-flagged voice slugs, Nov 28 2026 round.
const FLAGGED_VOICE_SLUGS = [
  'es-hn-carlosneural', // crawled Nov 24, not indexed
  'es-co-salomeneural', // discovered, never crawled
  'es-ec-luisneural', // discovered, never crawled
  'it-it-elsaneural', // discovered, never crawled
];

test('GSC round: the four flagged voice pages exist in the catalogue with sitemap URLs', () => {
  for (const slug of FLAGGED_VOICE_SLUGS) {
    const voice = getVoiceBySlug(slug);
    assert.ok(voice, `${slug} must exist in the voice catalogue`);
    assert.equal(
      getVoiceUrl(slug),
      `/voices/${slug}`,
      `${slug} must resolve to its own /voices/ URL`,
    );
    // Same content shape as an indexed sibling (e.g. en-us-andrewneural):
    // intro, use cases and FAQs all present, title/description in limits.
    assert.ok(voice.intro.length > 0, `${slug} intro must not be empty`);
    assert.ok(voice.useCases.length >= 3, `${slug} must have use cases`);
    assert.ok(voice.faqs.length >= 3, `${slug} must have FAQs`);
    assert.ok(voice.title.length <= 65, `${slug} title is ${voice.title.length} chars`);
    assert.ok(
      voice.description.length <= 155,
      `${slug} description is ${voice.description.length} chars`,
    );
  }
  // The sitemap derives its voice routes from this same list, so a voice
  // present here cannot go missing from the sitemap (pinned in
  // voicePages.test.mjs; re-asserted here for the flagged slugs).
  const sitemap = read('src/app/sitemap.ts');
  assert.ok(
    sitemap.includes('getAllVoices().map((voice) => getVoiceUrl(voice.slug))'),
    'sitemap.ts must build its voice routes from getAllVoices()',
  );
  assert.equal(getAllVoices().length, 129, 'catalogue must still hold 129 voices');
});

test('GSC round: the sitemap emits no query-string URLs and no static-asset URLs', () => {
  const sitemap = read('src/app/sitemap.ts');
  // Every route-like string literal in the file: all sitemap entries are
  // plain paths. A '?' here would be a ?voice= (or other parameter) URL
  // leaking into the sitemap; an asset extension would be a font, favicon
  // or image exposed as an indexable page.
  const routeLiterals = [...sitemap.matchAll(/'(\/[^']*)'/g)].map((m) => m[1]);
  assert.ok(routeLiterals.length > 50, `expected dozens of sitemap routes, got ${routeLiterals.length}`);
  for (const route of routeLiterals) {
    assert.ok(!route.includes('?'), `sitemap must not contain a query-string URL: ${route}`);
    assert.ok(
      !/\.(woff2?|ico|png|jpe?g|svg|webp|avif|css|js|map)$/u.test(route),
      `sitemap must not expose a static asset as a page: ${route}`,
    );
  }
  assert.ok(!sitemap.includes('voice='), 'sitemap.ts must never mention a ?voice= parameter');
});

test('GSC round: voice pages cannot noindex themselves — canonical is self-referencing, robots default index,follow', () => {
  const metadata = read('src/lib/metadata.ts');
  assert.match(
    metadata,
    /canonical:\s*url/u,
    'constructMetadata must emit a self-referencing canonical',
  );
  assert.ok(
    metadata.includes('index: true') && metadata.includes('follow: true'),
    'constructMetadata must default robots to index,follow',
  );
  const voicePage = read('src/app/voices/[voiceId]/page.tsx');
  assert.match(
    voicePage,
    /path:\s*getVoiceUrl\(voice\.slug\)/u,
    'voice page metadata must use its own /voices/<slug> path as canonical',
  );
  assert.ok(
    !voicePage.includes('noIndex'),
    'voice page must never pass noIndex to constructMetadata',
  );
});
