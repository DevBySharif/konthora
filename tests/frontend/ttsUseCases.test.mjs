import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TTS_USE_CASES, getTtsUseCase } from '../../src/config/ttsUseCases.ts';
import { getLastModified } from '../../src/config/freshness.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const SLUGS = [
  'text-to-speech-for-podcasts',
  'text-to-speech-for-youtube-videos',
  'text-to-speech-for-presentations',
  'text-to-speech-for-elearning',
  'text-to-speech-for-social-media',
  'text-to-speech-for-audiobooks',
];

test('every text-to-speech-for-* page has an entry and a thin wrapper', () => {
  assert.deepEqual(TTS_USE_CASES.map((c) => c.slug).sort(), [...SLUGS].sort());
  for (const slug of SLUGS) {
    assert.ok(getTtsUseCase(slug), `${slug} is missing from TTS_USE_CASES`);
    const source = read(`src/app/${slug}/page.tsx`);
    assert.match(source, /TtsUseCasePage/u, `${slug} does not use the shared renderer`);
    assert.ok(
      source.split('\n').length < 30,
      `${slug} is ${source.split('\n').length} lines; it should be a thin wrapper`,
    );
    // seoAudit greps for a literal path, so it cannot be interpolated.
    assert.match(source, new RegExp(`path: '/${slug}'`, 'u'), `${slug} must declare a literal path`);
  }
});

test('the six guides are genuinely differentiated, not template-swapped', () => {
  // The regression guard. These pages previously shared 84-93% of their tokens:
  // the same four H2s, the same five steps, the same three FAQs.
  const headings = TTS_USE_CASES.flatMap((c) => c.sections.map((s) => s.heading));
  assert.equal(
    new Set(headings).size,
    headings.length,
    'two guides share a section heading; that is the duplication pattern again'
  );

  const stepTitles = TTS_USE_CASES.flatMap((c) => c.steps.map((s) => s.title));
  assert.equal(
    new Set(stepTitles).size,
    stepTitles.length,
    'two guides share a workflow step title'
  );

  const questions = TTS_USE_CASES.flatMap((c) => c.faqs.map((f) => f.question));
  assert.equal(
    new Set(questions).size,
    questions.length,
    'two guides share an FAQ question'
  );

  const paragraphs = TTS_USE_CASES.flatMap((c) => c.sections.flatMap((s) => s.paragraphs));
  assert.equal(
    new Set(paragraphs).size,
    paragraphs.length,
    'two guides share a paragraph verbatim'
  );
});

test('titles, descriptions and ledes are unique', () => {
  for (const field of ['title', 'description', 'lede', 'howToName']) {
    const values = TTS_USE_CASES.map((c) => c[field]);
    assert.equal(
      new Set(values).size,
      values.length,
      `two guides share a ${field}, which collapses them in search results`
    );
  }
});

test('every guide has substantial unique body copy', () => {
  for (const content of TTS_USE_CASES) {
    const words = content.sections
      .flatMap((s) => s.paragraphs)
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
    assert.ok(words > 400, `${content.slug} has only ${words} words of body copy`);
  }
});

test('every guide states the 2,000-character limit', () => {
  // It is the hardest constraint on this site and it was never explained.
  for (const content of TTS_USE_CASES) {
    const all = [
      ...content.steps.map((s) => s.body),
      ...content.sections.flatMap((s) => s.paragraphs),
      ...content.faqs.map((f) => `${f.question} ${f.answer}`),
    ]
      .join(' ')
      .toLowerCase();
    assert.match(
      all,
      /2,000[- ]character/,
      `${content.slug} never explains the 2,000-character per-job limit`
    );
  }
});

test('every guide links to a genuinely different adjacent use case', () => {
  const siblings = new Set(SLUGS);
  for (const content of TTS_USE_CASES) {
    assert.ok(content.relatedNote.href.startsWith('/'), 'relatedNote needs an href');
    assert.ok(
      !siblings.has(content.relatedNote.href.slice(1)),
      `${content.slug} cross-links to a sibling TTS guide; it should point at the adjacent intent, ` +
        'otherwise the two pages duplicate each other rather than handing off'
    );
    assert.ok(
      fs.existsSync(path.join(root, 'src', 'app', content.relatedNote.href.slice(1), 'page.tsx')),
      `${content.slug} cross-links to ${content.relatedNote.href}, which has no page`
    );
  }
});

test('every guide is listed in the sitemap', () => {
  const sitemap = read('src/app/sitemap.ts');
  for (const slug of SLUGS) {
    assert.match(sitemap, new RegExp(`'/${slug}'`, 'u'), `${slug} is not in the sitemap`);
  }
});

test('the six guides are all listed in llms.txt', () => {
  // llms.txt previously covered 21 of 91 URLs and omitted every use-case guide,
  // which is exactly the content an AI engine needs for "narration for a
  // podcast".
  const llms = read('public/llms.txt');
  for (const slug of SLUGS) {
    assert.ok(llms.includes(slug), `llms.txt does not link ${slug}`);
  }
});

test('Organization schema is emitted site-wide, not only on the homepage', () => {
  // It was on 2 of 91 pages, so an AI answer engine had no entity markup to
  // resolve "Konthora" against on most of the site.
  const layout = read('src/app/layout.tsx');
  assert.match(layout, /constructOrganizationSchema/u, 'the layout must emit Organization schema');
  assert.match(layout, /<JsonLd schema=\{organizationSchema\}/u, 'it must be rendered into the page');
});

test('the entity pages cross-link to both products', () => {
  // Each entity page previously converted only one product, leaving half the
  // topical authority unused on the site's strongest entity pages.
  const whisper = read('src/app/entity/whisper/page.tsx');
  const kokoro = read('src/app/entity/kokoro/page.tsx');

  assert.ok(
    whisper.includes('"/audio-to-text"') && whisper.includes('"/transcribe-video"'),
    '/entity/whisper must link the transcription paths'
  );
  assert.ok(
    kokoro.includes('"/text-to-speech"') && kokoro.includes('"/voices"'),
    '/entity/kokoro must link the speech paths'
  );
});

test('the Kokoro entity page links to the Kokoro vs Edge guide', () => {
  // GSC fix round: the guide links to /entity/kokoro, so the entity page
  // should link back — a reader on the strongest Kokoro page is the reader
  // choosing between the two engines.
  const kokoro = read('src/app/entity/kokoro/page.tsx');
  assert.ok(
    kokoro.includes('"/guides/kokoro-vs-edge"'),
    '/entity/kokoro never links the Kokoro vs Edge guide',
  );
});

test('the sitemap uses per-route freshness rather than one date for the site', () => {
  // A single lastModified across 91 URLs spends the freshness signal: the date
  // carries no information about which content is actually current.
  const sitemap = read('src/app/sitemap.ts');
  assert.match(sitemap, /getLastModifiedDate/u, 'the sitemap must use per-route dates');
  assert.doesNotMatch(
    sitemap,
    /const CONTENT_LAST_MODIFIED = new Date\(/u,
    'the hardcoded site-wide date must be gone'
  );

  const freshness = read('src/config/freshness.ts');
  assert.match(freshness, /getLastModified/u);
  assert.match(freshness, /2026-10-01/u, 'the SEO pass routes must be stamped');
});

test('per-route freshness dates are valid ISO and in the past', () => {
  // A malformed or future date is worse than no date: it is a false signal.
  const source = read('src/config/freshness.ts');
  const dates = [...source.matchAll(/'(\d{4}-\d{2}-\d{2})'/g)].map((m) => m[1]);
  assert.ok(dates.length > 0, 'no dates found in the freshness registry');
  const today = new Date();
  // Date-only comparison: a stamp of today is current, not future.
  today.setUTCHours(0, 0, 0, 0);
  for (const date of dates) {
    const parsed = new Date(date);
    assert.ok(!Number.isNaN(parsed.getTime()), `${date} is not a valid date`);
    assert.ok(parsed <= today, `${date} is in the future`);
  }
});

test('per-voice pages carry the catalogue-change date, not the site default', () => {
  // Nov 15 2026: all 129 /voices/* pages still stamped 2026-08-01 in the
  // sitemap even though their content changed twice since — 41 → 129 voices
  // on Nov 14, Multilingual labels on Nov 15. The prefix rule stamps them
  // with the catalogue change instead of 129 registry entries.
  assert.equal(getLastModified('/voices/af-heart'), '2026-11-15');
  assert.equal(getLastModified('/voices/bn-bd-nabanitaneural'), '2026-11-15');
  assert.equal(getLastModified('/voices/american-english-voices'), '2026-11-15');
  assert.equal(getLastModified('/'), '2026-11-15');
  assert.equal(getLastModified('/voices'), '2026-11-15');
  // Unlisted routes still fall back to the site-wide default.
  assert.equal(getLastModified('/formats/mp3-vs-wav'), '2026-08-01');
});

test('voice picker shows Edge voices first and never labels them "Edge"', () => {
  // Nov 15 2026: Nemo asked for Edge voices on top of the picker and for the
  // "· Edge" text next to voice names to go (the engine is an implementation
  // detail; "(Recommended)" stays). Default-voice resolution is upstream and
  // must not change with this display order.
  const picker = read('src/components/tools/VoicePicker.tsx');
  assert.ok(!picker.includes("' · Edge'"), 'picker must not render a "· Edge" label');
  assert.ok(!picker.includes('" · Edge"'), 'picker must not render a "· Edge" label');
  // The sort lives in src/lib/voicePicker.ts now (shared helper); the picker
  // must use it, and the helper must put Edge voices first.
  assert.ok(picker.includes('sortVoicesByEngine'), 'picker must sort via sortVoicesByEngine');
  const voicePickerLib = read('src/lib/voicePicker.ts');
  assert.match(
    voicePickerLib,
    /\(a\.engine === 'edge' \? 0 : 1\) - \(b\.engine === 'edge' \? 0 : 1\)/,
    'sortVoicesByEngine must sort Edge voices before the rest',
  );
  assert.ok(picker.includes("(Recommended)"), 'the (Recommended) marker must be kept');
});
