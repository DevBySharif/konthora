import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { GUIDES, getGuide } from '../../src/config/guides.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const GUIDE_SLUGS = [
  'guides/bengali-voiceover-for-youtube',
  'guides/kokoro-vs-edge',
  'guides/podcast-transcription',
];

test('every guides/* slug has a page and a data entry', () => {
  assert.deepEqual(
    GUIDES.map((g) => g.slug).sort(),
    [...GUIDE_SLUGS].sort(),
    'the guide data and the on-disk pages must agree',
  );
  for (const slug of GUIDE_SLUGS) {
    assert.ok(
      fs.existsSync(path.join(root, 'src', 'app', slug, 'page.tsx')),
      `${slug} has no page.tsx`,
    );
    assert.ok(getGuide(slug), `${slug} is missing from GUIDES`);
    assert.equal(getGuide(`no-such-guide`), undefined, 'getGuide must return undefined for unknown slugs');
  }
});

test('every page delegates to the shared renderer', () => {
  // The guides are thin wrappers around GuidePage, like the /transcribe-*
  // pages around TranscribeGuidePage. A content fix lands in one place.
  for (const slug of GUIDE_SLUGS) {
    const source = read(`src/app/${slug}/page.tsx`);
    assert.match(source, /GuidePage/u, `${slug} does not use the shared renderer`);
    assert.match(source, /getGuide\('/u, `${slug} does not load its guide data`);
    assert.ok(
      source.split('\n').length < 30,
      `${slug} is ${source.split('\n').length} lines; it should be a thin wrapper`,
    );
  }
});

test('the h1 reads as a complete phrase, not a bare noun', () => {
  for (const guide of GUIDES) {
    assert.ok(guide.h1.length > 15, `${guide.slug} h1 is suspiciously short: "${guide.h1}"`);
    assert.match(
      guide.h1,
      /^[A-Z]/u,
      `${guide.slug} h1 must start with a capital letter`,
    );
    assert.doesNotMatch(
      guide.h1,
      /^(How to (Transcribe a Podcast|a Podcast))|Text to Speech for YouTube Videos$/u,
      `${guide.slug} h1 "${guide.h1}" duplicates an existing page's h1`,
    );
  }
});

test('every page has a literal canonical path matching its route', () => {
  // seoAudit greps the source for `path:`, so the value cannot be interpolated
  // from the guide data. A wrong literal is a wrong canonical on a live page.
  for (const slug of GUIDE_SLUGS) {
    const source = read(`src/app/${slug}/page.tsx`);
    assert.match(
      source,
      new RegExp(`path: '/${slug}'`, 'u'),
      `${slug} must declare the literal path: '/${slug}'`,
    );
  }
});

test('guides are genuinely differentiated, not template-swapped', () => {
  // Regression guard for the "Crawled - currently not indexed" report: the
  // old /transcribe-* pages shared headings, steps and FAQs and differed only
  // in the nouns, so Google treated them as one page attempted seven times.
  const headings = GUIDES.flatMap((g) => g.sections.map((s) => s.heading));
  assert.equal(
    new Set(headings).size,
    headings.length,
    'two guides share a section heading; that is the duplication pattern again',
  );

  const questions = GUIDES.flatMap((g) => g.faqs.map((f) => f.question));
  assert.equal(
    new Set(questions).size,
    questions.length,
    'two guides share an FAQ question; Google sees duplicate questions',
  );

  const stepTitles = GUIDES.flatMap((g) => g.steps.map((s) => s.title));
  assert.equal(
    new Set(stepTitles).size,
    stepTitles.length,
    'two guides share a workflow step title',
  );

  const paragraphs = GUIDES.flatMap((g) => g.sections.flatMap((s) => s.paragraphs));
  assert.equal(
    new Set(paragraphs).size,
    paragraphs.length,
    'two guides share a paragraph verbatim',
  );
});

test('each guide has substantial unique body copy', () => {
  for (const guide of GUIDES) {
    const words = guide.sections
      .flatMap((s) => s.paragraphs)
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
    assert.ok(
      words > 400,
      `${guide.slug} has only ${words} words of body copy; that reads as thin content`,
    );
  }
});

test('titles, descriptions and metadata are unique across guides', () => {
  for (const field of ['title', 'description', 'lede', 'howToName', 'h1']) {
    const values = GUIDES.map((g) => g[field]);
    assert.equal(
      new Set(values).size,
      values.length,
      `two guides share a ${field}, which collapses them in search results`,
    );
  }
});

test('the Kokoro vs Edge guide states the verified engine numbers', () => {
  // 41 Kokoro + 88 Edge = 129 total, 7 languages, 2,000 chars per job,
  // 30 generations an hour. These are the facts the comparison turns on;
  // a comparison that fudges them is worse than no comparison.
  const guide = getGuide('guides/kokoro-vs-edge');
  const all = [
    ...guide.sections.flatMap((s) => s.paragraphs),
    ...guide.steps.map((s) => s.body),
    ...guide.faqs.map((f) => `${f.question} ${f.answer}`),
    ...(guide.comparison?.rows.flatMap((r) => [r.feature, r.kokoro, r.edge]) ?? []),
  ].join(' ');
  for (const fact of ['41', '88', '129', '2,000', '30']) {
    assert.ok(all.includes(fact), `kokoro-vs-edge never states ${fact}`);
  }
  assert.ok(guide.comparison, 'kokoro-vs-edge must carry a comparison table');
  assert.ok(
    guide.comparison.rows.length >= 5,
    `kokoro-vs-edge comparison has only ${guide.comparison.rows.length} rows`,
  );
  for (const row of guide.comparison.rows) {
    assert.ok(row.feature && row.kokoro && row.edge, 'comparison row is missing a cell');
  }
});

test('the Bengali guide names the Bangla voices and the Edge caveat', () => {
  // Bengali has no Kokoro voice at all: all four Bangla voices are Edge
  // (Microsoft neural), so they disappear from the picker when Edge is
  // unreachable. A guide that omits that sets the reader up for confusion.
  const guide = getGuide('guides/bengali-voiceover-for-youtube');
  const all = [
    ...guide.sections.flatMap((s) => s.paragraphs),
    ...guide.steps.map((s) => s.body),
    ...guide.faqs.map((f) => `${f.question} ${f.answer}`),
  ].join(' ');
  for (const voice of ['Nabanita', 'Pradeep']) {
    assert.ok(all.includes(voice), `bengali guide never names ${voice}`);
  }
  assert.match(
    all,
    /disappear|unreachable|not available/i,
    'bengali guide never warns that the Bangla voices vanish when Edge is unreachable',
  );
});

test('the podcast guide states the 10-minute limit and never promises a long file in one go', () => {
  // A "2-hour podcast" transcribed in one file is impossible: the hard limit
  // is 10 minutes and 100 MB per file. The guide must say so and show the
  // split, not imply a long episode goes through whole.
  const guide = getGuide('guides/podcast-transcription');
  const body = [
    ...guide.sections.flatMap((s) => s.paragraphs),
    ...guide.steps.map((s) => s.body),
  ].join(' ');
  const all = [
    body,
    ...guide.faqs.map((f) => `${f.question} ${f.answer}`),
  ].join(' ');
  assert.match(all, /10-minute|ten-minute/, 'podcast guide never explains the 10-minute limit');
  assert.match(all, /split/, 'podcast guide never says how to handle media over the limit');
  assert.doesNotMatch(
    body,
    /(2-hour|two-hour|60-minute|90-minute)[^.]{0,80}in one (go|file)/i,
    'podcast guide implies a long episode can be transcribed in one file',
  );
  // The "in one go" question is legitimate to ask — but its answer must be No.
  const wholeEpisodeFaq = guide.faqs.find((f) => /in one go/i.test(f.question));
  assert.ok(wholeEpisodeFaq, 'podcast guide never answers whether a whole episode goes through in one go');
  assert.match(
    wholeEpisodeFaq.answer,
    /^No\./,
    'podcast guide must answer the whole-episode question with a plain No',
  );
  assert.match(all, /60-minute|60 minutes/, 'podcast guide does not warn about the 60-minute retention window');
});

test('internal links inside guide copy point at real routes', () => {
  const known = new Set([
    'audio-to-text',
    'video-to-text',
    'speech-to-text',
    'text-to-speech',
    'text-to-speech/bengali',
    'entity/kokoro',
    'formats',
    'voices',
    'transcribe-podcast',
    'transcribe-interview',
    'transcribe-meeting',
    'transcribe-lecture',
    'transcribe-video',
    'transcribe-voice-memo',
    'transcribe-webinar',
    'guides/bengali-voiceover-for-youtube',
    'guides/kokoro-vs-edge',
    'guides/podcast-transcription',
  ]);

  for (const guide of GUIDES) {
    const paragraphs = guide.sections.flatMap((s) => s.paragraphs);
    for (const paragraph of paragraphs) {
      for (const match of paragraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/gu)) {
        const href = match[2];
        assert.ok(
          href.startsWith('/') && known.has(href.slice(1)),
          `${guide.slug} links to unknown route ${href}`,
        );
      }
    }
    if (guide.related) {
      assert.ok(
        known.has(guide.related.href.slice(1)),
        `${guide.slug} related link points at unknown route ${guide.related.href}`,
      );
    }
  }
});

test('the Kokoro vs Edge guide links to the voice catalogue, the Kokoro entity page and the Bengali workspace', () => {
  // GSC fix round: the guide compared the two engines without linking to
  // the catalogue it counts, the entity page that explains Kokoro, or the
  // one language that exists only on Edge.
  const guide = getGuide('guides/kokoro-vs-edge');
  const all = [
    ...guide.sections.flatMap((s) => s.paragraphs),
    ...guide.steps.map((s) => s.body),
  ].join(' ');
  assert.match(all, /\[129 voices\]\(\/voices\)/u, 'kokoro-vs-edge never links the /voices catalogue');
  assert.match(all, /\]\(\/entity\/kokoro\)/u, 'kokoro-vs-edge never links the /entity/kokoro page');
  assert.match(
    all,
    /\]\(\/text-to-speech\/bengali\)/u,
    'kokoro-vs-edge never links the Bengali workspace where Edge-only Bengali bites',
  );
});

test('the voice catalogue index links to the Kokoro vs Edge guide', () => {
  // The guide links to /voices, so the catalogue should link back: a reader
  // browsing 129 voices is exactly the reader choosing between engines.
  const voices = read('src/app/voices/page.tsx');
  assert.ok(
    voices.includes('"/guides/kokoro-vs-edge"'),
    '/voices never links the Kokoro vs Edge guide',
  );
});

test('CTA targets exist as routes', () => {
  for (const guide of GUIDES) {
    assert.ok(
      fs.existsSync(path.join(root, 'src', 'app', guide.ctaHref.slice(1), 'page.tsx')),
      `${guide.slug} CTA points at ${guide.ctaHref}, which has no page`,
    );
  }
});

test('every guide page is listed in the sitemap', () => {
  const sitemap = read('src/app/sitemap.ts');
  for (const slug of GUIDE_SLUGS) {
    assert.match(
      sitemap,
      new RegExp(`'/${slug}'`, 'u'),
      `${slug} is not in the sitemap, so it will not be discovered`,
    );
  }
});

test('every guide page is stamped fresh in the sitemap', () => {
  // answerPages.test.mjs enforces the same rule for its pages: a sitemap
  // route with no freshness entry is a page crawlers cannot date.
  const freshness = read('src/config/freshness.ts');
  for (const slug of GUIDE_SLUGS) {
    assert.ok(
      freshness.includes(`'/${slug}':`),
      `/${slug} is missing a lastModified stamp in the freshness registry`,
    );
  }
});

test('the guides are listed in llms.txt for AI answer engines', () => {
  const llms = read('public/llms.txt');
  for (const slug of GUIDE_SLUGS) {
    assert.ok(
      llms.includes(`https://konthora.dev.bd/${slug}`),
      `llms.txt does not link /${slug}`,
    );
  }
});
