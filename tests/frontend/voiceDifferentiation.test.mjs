import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getAllVoices,
  getVoiceBySlug,
  getVoiceBySlugOrId,
  getRelatedVoices,
  getLanguageVoicePages,
  getVoiceSampleText,
  getVoiceComparison,
  getVoiceDifferenceFaq,
  getVoicePageFaqs,
} from '../../src/config/voices.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

/**
 * P1 item 3 — differentiate the 129 voice pages.
 *
 * Baseline (2026-11-28, audit-style measurement over the page's own text):
 * worst same-language unique-word Jaccard 1.000, worst sentence-sharing
 * 0.833 (Emma vs EmmaMultilingual). The template change below adds, for
 * every voice, a sample script in the voice's own language, a comparison
 * against its related voices, and one FAQ that answers how this voice
 * differs from its closest alternative — all derived from catalogue data
 * already in voices.ts (language, gender, accent, engine, recommended,
 * related set). Nothing is invented: no tonal descriptors, no reviews,
 * no popularity claims. Nine high-traffic voices get hand-written copy
 * on top (see the slice tests at the bottom).
 *
 * The sentence-sharing metric is the honest judge here: unique-word
 * Jaccard is saturated because each page's related-voices block leaks the
 * other page's name/accent tokens, so it barely moves even when every
 * sentence on the page differs.
 */

function ownPageText(v) {
  return [
    v.heading,
    v.description,
    v.intro,
    ...v.useCases,
    ...getVoicePageFaqs(v).flatMap((f) => [f.question, f.answer]),
    getVoiceSampleText(v),
    ...getVoiceComparison(v),
  ].join(' ');
}

function sentences(t) {
  return t
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function worstSameLanguageSentenceSharing() {
  const all = getAllVoices();
  const byLang = {};
  for (const v of all) (byLang[v.language] ??= []).push(v);
  let worst = { share: 0, a: '', b: '' };
  for (const vs of Object.values(byLang)) {
    for (let i = 0; i < vs.length; i++) {
      for (let j = i + 1; j < vs.length; j++) {
        const A = sentences(ownPageText(vs[i]));
        const B = new Set(sentences(ownPageText(vs[j])));
        const share = A.filter((s) => B.has(s)).length / A.length;
        if (share > worst.share) worst = { share, a: vs[i].id, b: vs[j].id };
      }
    }
  }
  return worst;
}

// ── Sample script ──────────────────────────────────────────────────────────

test('every voice has a non-empty sample script in its own language', () => {
  for (const v of getAllVoices()) {
    const sample = getVoiceSampleText(v);
    assert.ok(sample && sample.length > 40, `${v.id} has no sample script`);
  }
  // Bengali voices demo Bengali text, never an English paragraph.
  assert.match(
    getVoiceSampleText(getVoiceBySlug('bn-bd-nabanitaneural')),
    /[\u0980-\u09ff]/,
    'Bengali sample must contain Bengali script'
  );
  assert.match(
    getVoiceSampleText(getVoiceBySlug('af-heart')),
    /Welcome to Konthora/,
    'English sample must be the workspace demo text'
  );
  // One sample per supported language, not one per voice: 7 distinct texts.
  const distinct = new Set(getAllVoices().map((v) => getVoiceSampleText(v)));
  assert.equal(distinct.size, 7, `expected 7 per-language samples, got ${distinct.size}`);
});

test('voice sample texts match the TTS workspace demo texts verbatim', () => {
  // The workspace (TtsWorkspace.tsx SAMPLE_TEXTS) is the source of truth
  // for demo text; the voice pages must not drift into a second wording.
  const workspace = fs.readFileSync(
    path.join(rootDir, 'src/components/tools/TtsWorkspace.tsx'),
    'utf8'
  );
  for (const v of getAllVoices()) {
    const sample = getVoiceSampleText(v);
    assert.ok(
      workspace.includes(sample),
      `${v.id} sample text is not verbatim in TtsWorkspace.tsx SAMPLE_TEXTS`
    );
  }
});

// ── Comparison ─────────────────────────────────────────────────────────────

test('every voice gets a comparison naming its related voices and its set size', () => {
  for (const v of getAllVoices()) {
    const lines = getVoiceComparison(v);
    assert.ok(lines.length >= 2, `${v.id} comparison has fewer than 2 sentences`);
    const joined = lines.join(' ');
    const related = getRelatedVoices(v);
    assert.ok(
      related.some((r) => joined.includes(r.shortName)),
      `${v.id} comparison names none of its related voices`
    );
    assert.ok(
      joined.includes(String(getLanguageVoicePages(v.language).length)),
      `${v.id} comparison does not state its language-set size`
    );
    // The comparison is about THIS voice, not a generic paragraph.
    assert.ok(joined.includes(v.shortName), `${v.id} comparison never names ${v.shortName}`);
  }
});

test('comparisons differ between same-language voices', () => {
  const nabanita = getVoiceBySlug('bn-bd-nabanitaneural');
  const pradeep = getVoiceBySlug('bn-bd-pradeepneural');
  assert.notDeepEqual(getVoiceComparison(nabanita), getVoiceComparison(pradeep));
  const ava = getVoiceBySlug('en-us-avaneural');
  const emma = getVoiceBySlug('en-us-emmaneural');
  assert.notDeepEqual(getVoiceComparison(ava), getVoiceComparison(emma));
});

// ── Difference FAQ ─────────────────────────────────────────────────────────

test('difference FAQ is unique per voice and names a real attribute difference', () => {
  const seen = new Set();
  for (const v of getAllVoices()) {
    const faq = getVoiceDifferenceFaq(v);
    assert.ok(faq.question.includes(v.shortName), `${v.id} FAQ question omits the voice`);
    assert.ok(!seen.has(faq.question), `duplicate difference-FAQ question: ${faq.question}`);
    seen.add(faq.question);
    const related = getRelatedVoices(v)[0];
    assert.ok(
      faq.answer.includes(related.shortName),
      `${v.id} FAQ answer never names the compared voice ${related.shortName}`
    );
    assert.ok(faq.answer.length > 40, `${v.id} FAQ answer is too short to be useful`);
  }
  assert.equal(seen.size, 129, 'every voice needs its own difference-FAQ question');
});

test('getVoicePageFaqs appends exactly one difference FAQ to the existing FAQs', () => {
  for (const v of getAllVoices()) {
    const faqs = getVoicePageFaqs(v);
    assert.equal(faqs.length, v.faqs.length + 1, `${v.id} FAQ count`);
    assert.deepEqual(faqs.slice(0, v.faqs.length), v.faqs, `${v.id} base FAQs changed`);
    assert.deepEqual(faqs.at(-1), getVoiceDifferenceFaq(v), `${v.id} last FAQ is not the difference FAQ`);
  }
});

// ── Page template renders the new sections ─────────────────────────────────

test('voice page renders the sample script, comparison and combined FAQs', () => {
  const page = fs.readFileSync(
    path.join(rootDir, 'src/app/voices/[voiceId]/page.tsx'),
    'utf8'
  );
  assert.ok(page.includes('getVoiceSampleText'), 'page must render the per-voice sample script');
  assert.ok(page.includes('getVoiceComparison'), 'page must render the per-voice comparison');
  assert.ok(page.includes('getVoicePageFaqs'), 'page must use the combined FAQ list');
  assert.ok(page.includes('Sample script'), 'page must have a sample-script section heading');
  assert.ok(page.includes('compares'), 'page must have a comparison section heading');
  // The FAQPage JSON-LD must cover the same FAQs the page renders.
  assert.ok(
    page.includes('pageFaqs.map'),
    'faqSchema must be built from the combined FAQ list, not voice.faqs'
  );
  assert.ok(!page.includes('voice.faqs.map'), 'faqSchema must not use voice.faqs directly');
});

// ── Measured differentiation ───────────────────────────────────────────────

test('worst same-language sentence-sharing drops below 0.70 (baseline 0.833)', () => {
  const worst = worstSameLanguageSentenceSharing();
  assert.ok(
    worst.share < 0.7,
    `worst pair ${worst.a} vs ${worst.b} still shares ${worst.share.toFixed(3)} of sentences`
  );
});

test('every voice has at least 3 sentences no other voice page shares', () => {
  const all = getAllVoices();
  const counts = new Map();
  const perVoice = all.map((v) => sentences(ownPageText(v)));
  for (const ss of perVoice) {
    for (const s of new Set(ss)) counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  for (let i = 0; i < all.length; i++) {
    const unique = [...new Set(perVoice[i])].filter((s) => counts.get(s) === 1);
    assert.ok(
      unique.length >= 3,
      `${all[i].id} has only ${unique.length} page-unique sentences`
    );
  }
});

// ── Hand-differentiated slice (9 voices) ───────────────────────────────────

const SLICE = [
  'bn-BD-NabanitaNeural',
  'bn-BD-PradeepNeural',
  'bn-IN-BashkarNeural',
  'bn-IN-TanishaaNeural',
  'en-US-AndrewNeural',
  'am_eric',
  'en-US-EricNeural',
  'bm_daniel',
  'am_liam',
];

test('the 4 Bengali voices have pairwise-distinct intros and use cases', () => {
  const bn = [
    'bn-BD-NabanitaNeural',
    'bn-BD-PradeepNeural',
    'bn-IN-BashkarNeural',
    'bn-IN-TanishaaNeural',
  ].map((id) => getVoiceBySlugOrId(id));
  const intros = new Set(bn.map((v) => v.intro));
  assert.equal(intros.size, 4, 'Bengali intros are not all distinct');
  const useCases = new Set(bn.flatMap((v) => v.useCases));
  assert.ok(useCases.size >= 10, `Bengali use cases share too much: ${useCases.size} distinct of 12`);
  // Accent truth: Bangladesh vs India Bengali must not be swapped.
  assert.match(getVoiceBySlugOrId('bn-BD-NabanitaNeural').intro, /Bangladesh/);
  assert.match(getVoiceBySlugOrId('bn-BD-PradeepNeural').intro, /Bangladesh/);
  assert.match(getVoiceBySlugOrId('bn-IN-BashkarNeural').intro, /India/);
  assert.match(getVoiceBySlugOrId('bn-IN-TanishaaNeural').intro, /India/);
});

test('Nabanita is the default Bengali voice and Pradeep its male counterpart', () => {
  const nabanita = getVoiceBySlugOrId('bn-BD-NabanitaNeural');
  assert.match(nabanita.intro, /default Bengali voice/);
  const pradeep = getVoiceBySlugOrId('bn-BD-PradeepNeural');
  assert.match(pradeep.intro, /male counterpart/);
  assert.notEqual(nabanita.intro, pradeep.intro);
});

test('top-traffic slice voices each carry distinct copy grounded in their attributes', () => {
  const andrew = getVoiceBySlugOrId('en-US-AndrewNeural');
  assert.match(andrew.intro, /recommended/);
  assert.match(andrew.intro, /Edge/);
  const ericKokoro = getVoiceBySlugOrId('am_eric');
  const ericEdge = getVoiceBySlugOrId('en-US-EricNeural');
  assert.notEqual(ericKokoro.intro, ericEdge.intro);
  assert.match(ericKokoro.intro, /Kokoro/);
  assert.match(ericEdge.intro, /Edge/);
  const daniel = getVoiceBySlugOrId('bm_daniel');
  assert.match(daniel.intro, /British/);
  const liam = getVoiceBySlugOrId('am_liam');
  assert.notEqual(liam.intro, ericKokoro.intro);
  assert.notEqual(liam.intro, daniel.intro);
  for (const id of SLICE) {
    const v = getVoiceBySlugOrId(id);
    assert.ok(v, `slice voice ${id} missing from catalogue`);
    assert.ok(v.intro.length > 80, `${id} slice intro too short`);
    assert.ok(v.useCases.length >= 3, `${id} needs at least 3 use cases`);
  }
});
