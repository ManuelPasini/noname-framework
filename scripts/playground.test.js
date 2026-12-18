import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Twig from 'twig';
import { pageDefaults } from '../docs/content/site.js';
import { registerTemplates, updateValue, mountPlayground } from '../docs/js/playground.js';

const demos = pageDefaults.sections.flatMap(section => section.features).filter(f => f.playground);
const sources = {};
for (const feature of demos) {
  const file = feature.template.replace('../components/', './components/');
  sources[file] = readFileSync(resolve(import.meta.dirname, '../docs', file), 'utf8');
}
for (const name of ['editorial', 'image', 'full-screen', 'text']) {
  const file = '../src/components/' + name + '/' + name + '.twig';
  sources[file] = readFileSync(resolve(import.meta.dirname, file), 'utf8');
}
const render = registerTemplates(Twig, sources);

test('inline Twig includes match the static file renderer for every demo and variant', () => {
  for (const feature of demos) {
    const template = Twig.twig({
      path: resolve(import.meta.dirname, '../docs/templates', feature.template),
      base: resolve(import.meta.dirname, '../src/components'), async: false, rethrow: true
    });
    const { defaults, variants = [] } = feature.playground;
    for (const component of [defaults, ...variants]) {
      const html = render(feature.template, component);
      assert.equal(html, template.render({ component }));
      if (feature.id === 'editorial') assert.ok(html.replaceAll('&#x2F;', '/').includes(component.image.src));
      if (feature.id === 'full-screen') {
        assert.match(html, /class="full-screen w-full/);
        assert.ok(html.includes(component.text.title));
      }
    }
  }
});

test('nested edits preserve other instances, media and trusted defaults', () => {
  const feature = demos.find(f => f.id === 'full-screen');
  const { defaults, controls } = feature.playground;
  const data = structuredClone(defaults);
  const edit = (path, input) => updateValue(data, controls.find(c => c.path === path), input);
  assert.equal(edit('text.alignment', { value: 'left" onclick="bad' }), false);
  assert.equal(data.text.alignment, 'center');
  edit('text.embedded', { checked: false });
  edit('text.title', { value: '<svg onload=alert(1)>' });
  edit('text.rich_text', { value: '<script>bad()</script> &\nLine\n\nNext' });
  assert.equal(data.text.embedded, false);
  assert.equal(defaults.text.embedded, true);
  assert.equal(defaults.text.rich_text, '');
  assert.deepEqual(data.background_image, defaults.background_image);
  const html = render(feature.template, data);
  assert.doesNotMatch(html, /<script|<svg/);
  assert.match(html, /&lt;script&gt;bad\(\)&lt;\/script&gt; &amp;<br>Line<\/p><p>Next/);
});

test('number controls retain numeric types, validate bounds and address indexed properties', () => {
  const data = { items: [{ count: 1 }] };
  const control = { type: 'number', path: 'items.0.count' };
  for (const [valueAsNumber, valid] of [[0, true], [NaN, true], [-1, false]]) {
    updateValue(data, control, { valueAsNumber, validity: { valid } });
    assert.equal(data.items[0].count, 0);
  }
  assert.throws(() => updateValue(data, { path: '__proto__.x', type: 'text' }, { value: 'x' }));
});

test('mount is idempotent and disposes each preview before replacement and on teardown', t => {
  const log = [];
  const element = () => Object.assign(new EventTarget(), { textContent: '' });
  const reset = element();
  const panel = Object.assign(element(), {
    querySelector: selector => selector === '[data-reset]' ? reset : element()
  });
  const preview = { replaceChildren: () => log.push('replace') };
  const root = {
    dataset: { index: '0' },
    querySelector: selector => selector === '[data-panel]' ? panel : preview
  };
  globalThis.document = { createElement: () => ({ content: { querySelectorAll: () => [] } }) };
  t.after(() => { delete globalThis.document; });
  const feature = { playground: {
    defaults: {}, controls: [],
    init(node) {
      assert.equal(node, preview);
      log.push('init');
      return () => log.push('cleanup');
    }
  } };
  const mount = () => mountPlayground(root, feature, () => '', '/');
  const dispose = mount();
  assert.equal(mount(), dispose);
  reset.dispatchEvent(new Event('click'));
  dispose();
  reset.dispatchEvent(new Event('click'));
  assert.deepEqual(log, ['replace', 'init', 'cleanup', 'replace', 'init', 'cleanup']);
});
