import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { discoverPages } from './discover-pages.js';
import { pageDefaults } from '../docs/content/site.js';
import './render-pages.js';

const pages = new Map(discoverPages().map(({ output }) => [
  output, readFileSync(new URL('../docs/' + output, import.meta.url), 'utf8')
]));

test('each page renders only its own features and one active navigation link', () => {
  for (const section of pageDefaults.sections) {
    const html = pages.get(section.output);
    assert.ok(html, section.output);
    const features = [...html.matchAll(/<section class="feature [^"]*" id="([^"]+)"/g)];
    assert.deepEqual(features.map(match => match[1]), section.features.map(feature => feature.id));
    const active = [...html.matchAll(/<a href="([^"]+)" aria-current="page">/g)];
    assert.deepEqual(active.map(match => match[1]), [section.output]);
    for (const feature of section.features) assert.ok(html.includes('href="#' + feature.id + '"'));
    for (const output of pages.keys()) assert.ok(html.includes('href="' + output + '"'));
  }
});

test('relative documentation links and anchors resolve without JavaScript', () => {
  for (const [file, html] of pages) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, file);
    for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
      const [target, anchor] = href.replaceAll('&#x23;', '#').split('#');
      if (/^[a-z]+:/i.test(target)) continue;
      const destination = pages.get(target || file);
      assert.ok(destination, file + ' → ' + href);
      if (anchor) assert.ok(destination.includes('id="' + anchor + '"'), file + ' → ' + href);
    }
  }
});

test('the manifesto stays on Framework and the workflow and playgrounds stay on Components', () => {
  const home = pages.get('index.html');
  const library = pages.get('components.html');
  assert.match(home, /docs-hero__statement/);
  assert.doesNotMatch(home, /data-playground=|wordpress-workflow-title/);
  assert.doesNotMatch(library, /docs-hero__statement|data-gallery/);
  assert.match(library, /wordpress-workflow-title/);
  const demos = [...library.matchAll(/data-playground="([^"]+)" data-index="(\d+)"/g)];
  assert.deepEqual(demos.map(match => match.slice(1)), [
    ['text', '0'], ['full-screen', '0'], ['editorial', '0']
  ]);
});

test('all three Body editors follow the other controls and have bold labels', () => {
  for (const panel of pages.get('components.html').split('data-panel hidden').slice(1)) {
    const fields = [...panel.matchAll(/<(input|select|textarea|div)\b[^>]*data-path=/g)];
    assert.match(fields.at(-1)[0], /contenteditable="true"/);
    assert.doesNotMatch(panel, /data-format=/);
    assert.equal(panel.match(/<span class="weight-700">/g).length, fields.length);
  }
});
