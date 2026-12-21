import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { discoverPages } from './discover-pages.js';
import './render-pages.js';

const pages = new Map(discoverPages().map(({ output }) => [
  output, readFileSync(new URL('../docs/' + output, import.meta.url), 'utf8')
]));

test('two pages share one main navigation and group their local links by architectural level', () => {
  const expected = {
    'index.html': {
      foundations: ['typography', 'spacing', 'grid'],
      primitives: ['images', 'video']
    },
    'components.html': {
      components: ['header', 'text', 'editorial', 'full-screen', 'listing-post', 'gallery']
    }
  };
  assert.equal(pages.size, 2);
  for (const [file, groups] of Object.entries(expected)) {
    const html = pages.get(file);
    const nav = [...html.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/g)];
    const destinations = [...nav[0][1].matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    const resolved = destinations.map(href =>
      new URL(href.replace('%BASE_URL%', '/UncalledFor/'), 'https://manuel-pasini.vercel.app/UncalledFor').pathname
    );
    assert.deepEqual(resolved, ['/UncalledFor/index.html', '/UncalledFor/components.html']);
    assert.equal(html.match(/aria-label="On this page"/g).length, 1);
    const links = Object.entries(groups).flatMap(([id, features]) => [id, ...features]);
    if (file === 'components.html') links.push('wordpress');
    assert.deepEqual([...nav[1][1].matchAll(/href="#([^"]+)"/g)].map(m => m[1]), links);
    const sections = html.split('<section class="docs-section--').slice(1);
    assert.equal(sections.length, Object.keys(groups).length);
    for (const [index, [id, ids]] of Object.entries(groups).entries()) {
      assert.ok(sections[index].startsWith(id));
      const features = [...sections[index].matchAll(/<section class="feature [^"]*" id="([^"]+)"/g)];
      assert.deepEqual(features.map(match => match[1]), ids);
    }
    const active = [...html.matchAll(/<a href="([^"]+)" aria-current="page">/g)];
    assert.deepEqual(active.map(match => match[1]), ['%BASE_URL%' + file]);
  }
});

test('sidebar links remain available and both toggle buttons start hidden without JavaScript', () => {
  for (const html of pages.values()) {
    const sidebar = html.match(/<nav[^>]*id="docs-sidebar"[^>]*>/)[0];
    assert.doesNotMatch(sidebar, /\bhidden\b/);
    for (const action of ['open', 'close']) {
      const button = html.match(new RegExp('<button[^>]*data-sidebar-' + action + '[^>]*>'))[0];
      assert.match(button, /\bhidden\b/);
      assert.match(button, /aria-controls="docs-sidebar"/);
      assert.match(button, /aria-label="(Show|Hide) sidebar"/);
    }
  }
});

test('relative documentation links and anchors resolve without JavaScript', () => {
  for (const [file, html] of pages) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, file);
    for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
      const [target, anchor] = href.replace('%BASE_URL%', '').replaceAll('&#x23;', '#').split('#');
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
  assert.doesNotMatch(home, /data-playground=|wordpress-workflow-title|data-gallery/);
  assert.doesNotMatch(library, /docs-hero__statement/);
  assert.match(library, /data-gallery/);
  assert.match(library, /wordpress-workflow-title/);
  const demos = [...library.matchAll(/data-playground="([^"]+)" data-index="(\d+)"/g)];
  assert.deepEqual(demos.map(match => match.slice(1)), [
    ['text', '0'], ['editorial', '0'], ['full-screen', '0']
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
