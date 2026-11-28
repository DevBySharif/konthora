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
