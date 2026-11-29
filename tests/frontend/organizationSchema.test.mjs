import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

// P1 fix (ACTION-PLAN.md item 4): the homepage emitted TWO top-level
// Organization JSON-LD blocks — one from the shared layout (with dateModified)
// and one of its own (without). Exactly one Organization block must exist
// site-wide, in the shared layout, with dateModified. Nested references
// (WebSite.publisher, TechArticle.publisher/author, Service.provider,
// AudioObject.author) are NOT standalone Organization blocks and are left
// alone — this test counts only blocks whose own @type is Organization.

/** All JSON-LD objects emitted by one built HTML page. */
function getJsonLdBlocks(html) {
  const blocks = [];
  for (const match of html.matchAll(
    /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    blocks.push(JSON.parse(match[1]));
  }
  return blocks;
}

/** Top-level Organization blocks only — nested publisher/author nodes excluded. */
function getOrganizationBlocks(html) {
  return getJsonLdBlocks(html).filter((block) => block['@type'] === 'Organization');
}

function readBuiltHtml(relPath) {
  const htmlDir = path.join(rootDir, '.next/server/app');
  const file = path.join(htmlDir, relPath);
  assert.ok(
    fs.existsSync(file),
    `Production build HTML must exist (${relPath}) — run npm run build first`,
  );
  return fs.readFileSync(file, 'utf8');
}

// One page per schema family, so a regression in any renderer is caught:
// homepage (own WebSite/SoftwareApplication/FAQPage), a plain page, a tool
// page, an explainer page, and a dynamic voice page.
const SAMPLED_PAGES = [
  { route: '/', file: 'index.html' },
  { route: '/about', file: 'about.html' },
  { route: '/text-to-speech', file: 'text-to-speech.html' },
  { route: '/speech-to-text', file: 'speech-to-text.html' },
  { route: '/voices/af-heart', file: 'voices/af-heart.html' },
];

test('Homepage emits exactly one top-level Organization JSON-LD block', () => {
  const html = readBuiltHtml('index.html');
  const orgBlocks = getOrganizationBlocks(html);
  assert.equal(
    orgBlocks.length,
    1,
    `Homepage must emit exactly one Organization block, found ${orgBlocks.length}`,
  );
});

test('Sampled pages each emit exactly one top-level Organization JSON-LD block', () => {
  for (const page of SAMPLED_PAGES) {
    const html = readBuiltHtml(page.file);
    const orgBlocks = getOrganizationBlocks(html);
    assert.equal(
      orgBlocks.length,
      1,
      `${page.route} must emit exactly one Organization block, found ${orgBlocks.length}`,
    );
  }
});

test('The single Organization block carries dateModified on every sampled page', () => {
  for (const page of SAMPLED_PAGES) {
    const html = readBuiltHtml(page.file);
    const orgBlocks = getOrganizationBlocks(html);
    assert.equal(orgBlocks.length, 1, `${page.route} must have exactly one Organization block`);
    const org = orgBlocks[0];
    assert.ok(
      typeof org.dateModified === 'string' && org.dateModified.length > 0,
      `${page.route} Organization block must carry dateModified`,
    );
    // The kept block is the shared-layout one: full identity, not a bare stub.
    assert.equal(org.name, 'Konthora', `${page.route} Organization block must name Konthora`);
    assert.equal(
      org.url,
      'https://konthora.dev.bd',
      `${page.route} Organization block must carry the canonical site URL`,
    );
    assert.ok(
      Array.isArray(org.sameAs) && org.sameAs.length > 0,
      `${page.route} Organization block must carry sameAs links`,
    );
  }
});

function getSourceFiles(dir, results = []) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      getSourceFiles(full, results);
    } else if (/\.(tsx?|mts)$/.test(item)) {
      results.push(full);
    }
  }
  return results;
}

test('Only the shared layout declares an Organization block (source-level guard)', () => {
  // constructOrganizationSchema may appear in exactly two places: its
  // definition in src/lib/schema.ts and its single call site in
  // src/app/layout.tsx. Any other reference (e.g. a page declaring its own
  // Organization block) reintroduces the duplicate.
  const callers = [];
  for (const file of getSourceFiles(path.join(rootDir, 'src'))) {
    const content = fs.readFileSync(file, 'utf8');
    if (!content.includes('constructOrganizationSchema')) continue;
    const rel = path.relative(rootDir, file);
    if (rel === 'src/lib/schema.ts') continue; // the definition
    callers.push(rel);
  }
  assert.deepEqual(
    callers,
    ['src/app/layout.tsx'],
    `constructOrganizationSchema must be called only from the shared layout, found in: ${JSON.stringify(callers)}`,
  );
});

test('The shared layout Organization block carries dateModified (source-level guard)', () => {
  const layout = fs.readFileSync(path.join(rootDir, 'src/app/layout.tsx'), 'utf8');
  assert.ok(
    layout.includes('constructOrganizationSchema'),
    'layout.tsx must emit the Organization schema',
  );
  assert.ok(
    layout.includes('dateModified'),
    'layout.tsx Organization schema must carry dateModified',
  );
  // The stale justification for the homepage duplicate must be gone.
  assert.ok(
    !layout.includes('duplicate Organization node is harmless'),
    'layout.tsx must not carry the stale duplicate-justification comment',
  );
});

test('The homepage declares no Organization schema of its own (source-level guard)', () => {
  const homepage = fs.readFileSync(path.join(rootDir, 'src/app/page.tsx'), 'utf8');
  assert.ok(
    !homepage.includes('constructOrganizationSchema'),
    'src/app/page.tsx must not call constructOrganizationSchema',
  );
  assert.ok(
    !homepage.includes('organizationSchema'),
    'src/app/page.tsx must not declare an organizationSchema',
  );
});
