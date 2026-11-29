import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getAllVoices } from '../../src/config/voices.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

// Language code in the catalogue -> display label used in the llms files.
// English spans en-US + en-GB; every other language is a single code.
const LANGUAGE_GROUPS = [
  { label: 'English', codes: ['en-US', 'en-GB'] },
  { label: 'Bengali', codes: ['bn-BD'] },
  { label: 'Hindi', codes: ['hi-IN'] },
  { label: 'Spanish', codes: ['es'] },
  { label: 'French', codes: ['fr-FR'] },
  { label: 'Italian', codes: ['it'] },
  { label: 'Portuguese', codes: ['pt-BR'] },
];

function engineOf(voice) {
  return voice.engine || 'kokoro';
}

test('llms.txt states the current voice totals, not the stale 41-voice count', () => {
  const llms = read('public/llms.txt');
  const voices = getAllVoices();
  assert.equal(voices.length, 129, 'the catalogue must hold 129 voices');
  assert.ok(
    llms.includes('129 neural voices across 7 languages'),
    'llms.txt must state 129 neural voices across 7 languages',
  );
  assert.ok(llms.includes('41 Kokoro'), 'llms.txt must state the 41 Kokoro voices');
  assert.ok(llms.includes('88 Edge'), 'llms.txt must state the 88 Edge voices');
  for (const stale of [
    '41 neural voices',
    'across 6 languages',
    '41 voices, 6 languages',
  ]) {
    assert.ok(!llms.includes(stale), `llms.txt still carries the stale phrase "${stale}"`);
  }
});

test('llms.txt names the Bengali voices and links the Bengali entry point', () => {
  const llms = read('public/llms.txt');
  const bengali = getAllVoices().filter((v) => v.language === 'bn-BD');
  assert.equal(bengali.length, 4, 'the catalogue must hold 4 Bengali voices');
  assert.ok(
    llms.includes('https://konthora.dev.bd/text-to-speech/bengali'),
    'llms.txt must link /text-to-speech/bengali',
  );
  for (const voice of bengali) {
    assert.ok(
      llms.includes(voice.shortName),
      `llms.txt never names Bengali voice ${voice.shortName}`,
    );
  }
});

test('llms.txt states the current verified limits', () => {
  const llms = read('public/llms.txt');
  for (const limit of [
    '2,000 characters per synthesis job',
    '100 MB and 10 minutes per transcription job',
    '30 text-to-speech jobs per hour',
    '15 transcription jobs per hour',
  ]) {
    assert.ok(llms.includes(limit), `llms.txt never states the limit "${limit}"`);
  }
});

test('llms-full.txt lists every voice in the catalogue by id and name', () => {
  const full = read('public/llms-full.txt');
  const voices = getAllVoices();
  assert.ok(
    full.includes('## Voice catalogue (129)'),
    'llms-full.txt must head the catalogue with the 129 total',
  );
  const missingIds = voices.filter((v) => !full.includes(v.id)).map((v) => v.id);
  assert.deepEqual(missingIds, [], `llms-full.txt omits voice ids: ${missingIds.join(', ')}`);
  const missingNames = voices.filter((v) => !full.includes(v.shortName)).map((v) => v.shortName);
  assert.deepEqual(
    [...new Set(missingNames)],
    [],
    `llms-full.txt omits voice names: ${[...new Set(missingNames)].join(', ')}`,
  );
});

test('llms-full.txt states the per-language counts with Kokoro/Edge splits', () => {
  const full = read('public/llms-full.txt');
  const voices = getAllVoices();
  for (const group of LANGUAGE_GROUPS) {
    const inGroup = voices.filter((v) => group.codes.includes(v.language));
    const kokoro = inGroup.filter((v) => engineOf(v) === 'kokoro').length;
    const edge = inGroup.filter((v) => engineOf(v) === 'edge').length;
    assert.ok(
      full.includes(`${group.label} (${inGroup.length})`),
      `llms-full.txt never states the ${group.label} total (${inGroup.length})`,
    );
    assert.ok(
      full.includes(`${group.label} (${inGroup.length}) — ${kokoro} Kokoro, ${edge} Edge`),
      `llms-full.txt never states the ${group.label} Kokoro/Edge split (${kokoro}/${edge})`,
    );
  }
  for (const stale of ['41 total across 6 languages', '## Voice catalogue (41)']) {
    assert.ok(!full.includes(stale), `llms-full.txt still carries the stale phrase "${stale}"`);
  }
});

test('llms-full.txt states the 129-voice total in its intro, with no stale 41', () => {
  const full = read('public/llms-full.txt');
  // The intro wraps across blockquote lines, so strip the "> " markers and
  // collapse whitespace before matching.
  const flat = full.replace(/^> /gmu, '').replace(/\s+/gu, ' ');
  assert.ok(
    flat.includes('129 neural voices across 7 languages'),
    'llms-full.txt intro must state 129 neural voices across 7 languages',
  );
  assert.ok(!full.includes('41 neural voices'), 'llms-full.txt intro still says 41 neural voices');
});

test('llms-full.txt links the Bengali entry point and states the limits', () => {
  const full = read('public/llms-full.txt');
  assert.ok(
    full.includes('/text-to-speech/bengali'),
    'llms-full.txt must link the Bengali entry point',
  );
  for (const voice of ['Nabanita', 'Pradeep', 'Bashkar', 'Tanishaa']) {
    assert.ok(full.includes(voice), `llms-full.txt never names Bengali voice ${voice}`);
  }
  for (const limit of [
    '2,000 characters per synthesis job',
    '100 MB and 10 minutes per transcription job',
    '30 TTS jobs/hour',
    '15 transcription jobs/hour',
  ]) {
    assert.ok(full.includes(limit), `llms-full.txt never states the limit "${limit}"`);
  }
});
