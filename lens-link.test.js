import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const readme = readFileSync(join(root, 'README.md'), 'utf8');

const LENS_URL = 'https://jjoljjol.github.io/kiosk-lens/';
const LENS_TEXT = '키오스크 화면이 어려우면 사진으로 읽어 보기 → kiosk-lens';

function section(id) {
  const start = html.indexOf(`id="${id}"`);
  assert.ok(start >= 0, `${id} section is missing`);
  const next = html.indexOf('</section>', start);
  return html.slice(start, next);
}

test('kiosk-lens reverse link exists on the home view', () => {
  const home = section('home-view');
  assert.ok(home.includes(`href="${LENS_URL}"`), 'home view must link to kiosk-lens');
  assert.ok(home.includes(LENS_TEXT), 'home view must show the kiosk-lens link text');
});

test('kiosk-lens reverse link exists on the complete view', () => {
  const complete = section('complete-view');
  assert.ok(complete.includes(`href="${LENS_URL}"`), 'complete view must link to kiosk-lens');
  assert.ok(complete.includes(LENS_TEXT), 'complete view must show the kiosk-lens link text');
});

test('kiosk-lens links are plain anchors that open the live app', () => {
  const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)]
    .filter((m) => m[1] === LENS_URL);
  assert.equal(links.length, 2, 'exactly two kiosk-lens links (home + complete)');
  for (const m of links) {
    assert.equal(m[2].trim(), LENS_TEXT);
  }
  assert.equal(/kiosk-lens[^"]*target="_blank"/.test(html), false, 'same-tab navigation, no popup');
});

test('practice screen keeps zero ads; only the hidden scenario-list ad slot exists', () => {
  const practice = section('practice-view');
  assert.equal(/ad-slot|adsbygoogle|data-ad-slot/.test(practice), false, 'practice view must have no ad slot');
  const slots = [...html.matchAll(/<aside[^>]*data-ad-slot="([^"]+)"[^>]*>/g)];
  assert.equal(slots.length, 1, 'exactly one ad slot');
  const tag = slots[0][0];
  assert.match(tag, /hidden/, 'the single ad slot must stay hidden');
  assert.ok(tag.includes('below-scenario-list'), 'ad slot stays below the scenario list');
  assert.equal(/adsbygoogle\.push|data-ad-client/.test(html), false, 'no live ad units');
});

test('service worker cache version is bumped for the new link', () => {
  const m = sw.match(/const CACHE = 'aiorsi-kiosk-practice-v(\d+)\.(\d+)\.(\d+)';/);
  assert.ok(m, 'CACHE constant is missing');
  const [major, minor, patch] = [Number(m[1]), Number(m[2]), Number(m[3])];
  assert.ok(major > 0 || minor > 2 || (minor === 2 && patch >= 1), `CACHE must be newer than v0.2.0, got v${m[1]}.${m[2]}.${m[3]}`);
  assert.ok(sw.includes("'./index.html'") && sw.includes("'./app.js'"), 'shell still caches the app files');
});

test('README mentions the kiosk-lens sibling link', () => {
  assert.ok(readme.includes('https://jjoljjol.github.io/kiosk-lens/'));
});
