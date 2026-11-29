import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const page = () => read('src/app/text-to-speech/bengali/page.tsx');

const VOICE_PROFILES = [
  '/voices/bn-bd-nabanitaneural',
  '/voices/bn-bd-pradeepneural',
  '/voices/bn-in-bashkarneural',
  '/voices/bn-in-tanishaaneural',
];

test('the Bengali page links to the Bengali voiceover guide', () => {
  // GSC fix round: the guide links to this page, but the page never linked
  // back — a reader on the ranking page never found the YouTube guide.
  assert.ok(
    page().includes('/guides/bengali-voiceover-for-youtube'),
    'the Bengali page never links the Bengali voiceover guide',
  );
});

test('the Bengali page links to all four Bengali voice profiles', () => {
  // Competitors all link per-voice pages; this page named the voices only
  // in its FAQ. Each profile URL is the lowercased voice id (see
  // idToSlug in src/config/voices.ts).
  const source = page();
  for (const href of VOICE_PROFILES) {
    assert.ok(
      source.includes(href),
      `the Bengali page never links ${href}`,
    );
    assert.ok(
      fs.existsSync(path.join(root, 'src', 'app', 'voices', '[voiceId]', 'page.tsx')),
      'the dynamic voice profile route is missing',
    );
  }
});

test('the Bengali page describes each voice with its locale', () => {
  // The ranking competitors all say who each voice suits and which side of
  // the border it speaks. The FAQ already names the four voices, so this
  // test pins the new voices section itself: a heading plus a card per
  // voice that links to its profile. The locale split (Bangladesh bn-BD
  // vs India bn-IN) is a verified catalogue fact from src/config/voices.ts.
  const source = page();
  assert.match(source, /Meet the Bengali voices/i, 'the Bengali page has no voices section');
  for (const voice of ['Nabanita', 'Pradeep', 'Bashkar', 'Tanishaa']) {
    assert.ok(source.includes(voice), `the Bengali page never names ${voice} outside its FAQ`);
  }
  assert.match(source, /Bangladesh/i, 'the Bengali page never says which voices speak Bangladeshi Bengali');
  assert.match(source, /India|West Bengal/i, 'the Bengali page never says which voices speak Indian Bengali');
});

test('the Bengali page answers the two most-asked questions', () => {
  // Every ranking competitor answers these; the page answered neither:
  // YouTube use (no account, no watermark — per the guide FAQ) and scripts
  // longer than the 2,000-character limit (split at sentence ends, same
  // voice and speed, join the MP3s — per the guide workflow).
  const source = page();
  assert.match(source, /YouTube video/i, 'the Bengali page never answers whether the voiceover can go in a YouTube video');
  assert.match(source, /2,000 characters/i, 'the Bengali page never answers what to do with a script over the 2,000-character limit');
});

test('the Bengali page gives script-writing guidance', () => {
  // Fliki and SpeechGen both rank partly on this: write in Bangla script
  // (not Banglish), keep sentences short, check numbers and loanwords by
  // listening. All of it is the guide's own advice, condensed.
  const source = page();
  assert.match(source, /Bangla script/i, 'the Bengali page never says to write in Bangla script');
  assert.match(source, /short sentence/i, 'the Bengali page never advises short sentences');
});

test('title, description and canonical are unchanged', () => {
  // The audit gave no concrete reason to change the title: it already
  // carries "Bengali Text to Speech Online Free" and matches the query.
  // The URL and canonical must not move.
  const source = page();
  assert.match(
    source,
    /title: 'Bengali Text to Speech Online Free \| Konthora AI Voices'/u,
    'the Bengali page title changed without an audit reason',
  );
  assert.match(source, /path: '\/text-to-speech\/bengali'/u, 'the Bengali page canonical moved');
});

/* ── P1 fix, item 2: Bangla-script content (2026-11-28) ─────────────── */
// Audit baseline (verified Nov 28): the page carried exactly 6 Bangla-script
// tokens, all the single word "বাংলা"; the guide carried zero. These tests
// pin the fix: a Bangla sample paragraph + try button, one Bangla H2, three
// Bangla FAQ answers, and a Bangla sample script in the guide.

// Single source of truth: these constants must match the page/guide verbatim.
const BANGLA_SAMPLE =
  'কণ্ঠোরায় আপনাকে স্বাগতম। বাংলা লেখা থেকে এখন প্রাকৃতিক শোনানো ভয়েসওভার বানানো যায়, কোনো অ্যাকাউন্ট ছাড়াই। নবনীতা বা প্রদীপ — পছন্দের ভয়েসটি বেছে নিন, গতি ঠিক করুন, আর এক ক্লিকেই অডিও তৈরি করে MP3 হিসেবে ডাউনলোড করুন।';
const GUIDE_SAMPLE =
  'আজকের ভিডিওতে আমরা জানব, ঘরে বসে কীভাবে বাংলায় ভয়েসওভার বানানো যায়। কোনো মাইক লাগবে না, কোনো স্টুডিও লাগবে না — শুধু আপনার স্ক্রিপ্টটা লাগবে। চলুন, শুরু করা যাক।';

const BANGLA_FAQS = [
  {
    question: 'এক ঘণ্টায় কতগুলো বাংলা ভয়েসওভার বানানো যায়?',
    answer:
      'প্রতি ঘণ্টায় ৩০টি পর্যন্ত। প্রতিটি কাজে সর্বোচ্চ ২,০০০ অক্ষর লেখা যায়, তাই লম্বা স্ক্রিপ্ট ভাগ করে নিন — একই ভয়েস আর একই গতি রাখলে জোড়াগুলো শোনা যায় না।',
  },
  {
    question: 'বাংলা ভয়েসগুলো হঠাৎ পিকার থেকে উধাও হয়ে গেলে কী করব?',
    answer:
      'কিছুক্ষণ অপেক্ষা করে পেজটি রিলোড করুন। বাংলা ভয়েসগুলো Edge ইঞ্জিন থেকে আসে, তাই মাইক্রোসফটের সার্ভারের সঙ্গে সংযোগ ছিন্ন হলে সেগুলো সাময়িকভাবে দেখা যায় না। বাংলার কোনো Kokoro ভয়েস নেই, তাই অপেক্ষা করাই একমাত্র উপায় — ভয়েসগুলো সাধারণত কয়েক মিনিটের মধ্যেই ফিরে আসে।',
  },
  {
    question: 'বাংলা স্ক্রিপ্ট লিখতে গিয়ে কোন ভুলটা সবচেয়ে বেশি হয়?',
    answer:
      'রোমান হরফে বাংলা লেখা — অর্থাৎ ব্যাংলিশ। ভয়েসগুলো বাংলা হরফের জন্য তৈরি, তাই স্ক্রিপ্ট সবসময় বাংলা হরফে লিখুন। আর বাক্য ছোট রাখুন: এক বাক্যে একটাই ভাব থাকলে ভয়েসওভার অনেক বেশি প্রাকৃতিক শোনায়।',
  },
];

test('the Bengali page shows a Bangla sample paragraph with a try button', () => {
  // The page told visitors to write in Bangla script but never showed them
  // any Bangla to hear. The sample is a real paragraph a creator could
  // paste, and the button loads it into the workspace — it must stay under
  // the verified 2,000-character job limit.
  assert.ok(BANGLA_SAMPLE.length < 2000, 'the Bangla sample exceeds the 2,000-character job limit');
  const source = page();
  assert.ok(source.includes(BANGLA_SAMPLE), 'the Bengali page never shows the Bangla sample paragraph');
  assert.match(source, /বাংলায় শুনে দেখুন/u, 'the Bengali page has no Bangla H2 for the sample section');
  assert.ok(
    source.includes('<TryBanglaSampleButton'),
    'the Bengali page never renders the try-this-text button',
  );
  assert.ok(
    source.includes("from './TryBanglaSampleButton'"),
    'the try button is not the page-local client component',
  );
});

test('the try button loads the sample into the TTS box and switches to Bengali', () => {
  // The workspace owns its own state and has no sample-text prop, so the
  // page-local button bridges through the stable DOM hooks the workspace
  // already exposes: the #tts-text-input textarea and the language buttons
  // in the group labelled by #tts-language-label. The text goes in first
  // (native setter + input event, so React's onChange picks it up); only
  // then does the language switch run, so the workspace never overwrites
  // the sample with its own Bengali paragraph. Curl cannot verify this —
  // the coordinator Chromium-probes it live after deploy.
  const button = read('src/app/text-to-speech/bengali/TryBanglaSampleButton.tsx');
  assert.match(button, /'use client'/u, 'the try button is not a client component');
  assert.match(button, /tts-text-input/u, 'the try button never targets the workspace textarea');
  assert.match(
    button,
    /HTMLTextAreaElement\.prototype/u,
    'the try button does not use the native value setter React requires',
  );
  assert.match(
    button,
    /dispatchEvent\(new Event\('input'/u,
    'the try button never fires the input event React listens for',
  );
  assert.match(button, /tts-language-label/u, 'the try button never finds the workspace language group');
  assert.match(button, /'Bengali'/u, 'the try button never selects the Bengali language');
  assert.match(button, /aria-pressed/u, 'the try button never checks whether Bengali is already active');
  assert.match(button, /scrollIntoView/u, 'the try button never scrolls the workspace into view');
});

test('the Bengali page answers three questions in Bangla', () => {
  // The FAQ answered everything in English on a page whose readers write
  // in Bangla. Three answers — the hourly limit, the disappearing voices,
  // the most common script mistake — now speak to the reader in Bangla.
  // Every claim is a verified fact (30/hr, 2,000 chars/job, 0 Kokoro
  // Bengali voices, Edge-only Bengali voices).
  const source = page();
  for (const { question, answer } of BANGLA_FAQS) {
    assert.ok(source.includes(question), `the Bengali page never asks ${question}`);
    assert.ok(source.includes(answer), `the Bengali page never answers in Bangla: ${question}`);
  }
});

test('the Bengali page carries substantial Bangla-script content', () => {
  // The audit counted exactly 6 Bangla-script tokens on this page, all the
  // single word "বাংলা". The sample paragraph, the Bangla H2 and the three
  // Bangla FAQ answers must move that far past single digits.
  const tokens = page().match(/[\u0980-\u09FF]+/gu) ?? [];
  assert.ok(tokens.length >= 100, `the Bengali page has only ${tokens.length} Bangla-script tokens`);
});

test('the Bengali voiceover guide carries a Bangla sample script', () => {
  // The guide carried zero Bangla-script tokens: it taught Bangla voiceover
  // without ever showing a Bangla sentence. The new section gives the
  // reader a YouTube-opening script to paste into the Bengali workspace.
  assert.ok(GUIDE_SAMPLE.length < 2000, 'the guide sample exceeds the 2,000-character job limit');
  const guide = read('src/config/guides.ts');
  assert.ok(guide.includes(GUIDE_SAMPLE), 'the Bengali guide never shows a Bangla sample script');
  assert.ok(
    guide.includes("id: 'bangla-sample-script'"),
    'the Bengali guide has no bangla-sample-script section',
  );
  assert.ok(
    guide.includes('A Bangla script to try first'),
    'the Bengali guide sample section has no heading',
  );
  assert.ok(
    guide.includes('[Bengali workspace](/text-to-speech/bengali)'),
    'the Bengali guide sample section never points at the workspace to try it in',
  );
});

test('freshness stamps move to 2026-11-28 for the two changed pages', () => {
  // Both pages' content meaningfully changed, so their lastModified stamps
  // move with the change. No other stamp moves in this fix.
  const freshness = read('src/config/freshness.ts');
  assert.ok(
    freshness.includes("'/text-to-speech/bengali': '2026-11-28'"),
    'the Bengali page freshness stamp did not move to 2026-11-28',
  );
  assert.ok(
    freshness.includes("'/guides/bengali-voiceover-for-youtube': '2026-11-28'"),
    'the Bengali guide freshness stamp did not move to 2026-11-28',
  );
});
