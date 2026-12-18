import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import Twig from 'twig';

function render(name, data) {
  const base = resolve(import.meta.dirname, '../src/components');
  return Twig.twig({ path: resolve(base, name, name + '.twig'), base, async: false }).render(data);
}

test('Gallery keeps controls and escaped data local to each instance', () => {
  for (const id of ['one', 'two']) {
    const html = render('gallery', { gallery: {
      id, label: 'Photos', slidesDesktop: 2, images: [{ src: '/a.jpg', alt: '"<test>' }]
    } });
    assert.ok(html.includes('id="' + id + '"'));
    assert.match(html, /data-slides-desktop="2"/);
    assert.match(html, /swiper-button-prev/);
    assert.match(html, /swiper-button-next/);
    assert.doesNotMatch(html, /documentation-section|<h2|<test>|data-gsap/);
  }
});

test('Footer uses only the supplied name and escapes plain text', () => {
  const html = render('footer', { footer: { name: 'A & B' }, page: { name: 'Docs' } });
  assert.match(html, /A &amp; B/);
  assert.doesNotMatch(html, /Docs/);
});

test('Header keeps its dedicated root and the brand fallback without a menu', () => {
  const html = render('header', { site: { name: 'Example', url: '/' } });
  assert.match(html, /<header class="site-header-wrapper">/);
  assert.match(html, /Example/);
  assert.doesNotMatch(html, /<nav|<img/);
});
