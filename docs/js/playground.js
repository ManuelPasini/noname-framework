import { initRichText, readRichText } from './rich-text.js';

// Only paths declared by the demo can be written. Numeric segments also address array items.
function property(data, path) {
  const keys = path.split('.');
  let owner = data;
  for (const key of keys.slice(0, -1)) {
    if (!Object.hasOwn(owner, key)) throw new Error('Unknown field: ' + path);
    owner = owner[key];
  }
  const key = keys.at(-1);
  if (!Object.hasOwn(owner, key)) throw new Error('Unknown field: ' + path);
  return { owner, key };
}

export function updateValue(data, control, input) {
  const { owner, key } = property(data, control.path);
  let value = input.value;
  switch (control.type) {
    case 'rich_text':
      value = readRichText(input);
      break;
    case 'checkbox':
      value = input.checked;
      break;
    case 'number':
      if (!input.validity.valid || !Number.isFinite(input.valueAsNumber)) return false;
      value = input.valueAsNumber;
      break;
    case 'select':
      if (!control.options.includes(value)) return false;
      break;
    case 'text':
    case 'textarea':
      break;
    default:
      return false;
  }
  owner[key] = value;
  return true;
}

export function registerTemplates(Twig, sources) {
  const engine = Twig.factory();
  const templates = new Map();
  for (const [path, data] of Object.entries(sources)) {
    const id = path.replace(/^\.\.\/src\/components\//, '').replace(/^\.\/components\//, '../components/');
    templates.set(id, engine.twig({ id, data, allowInlineIncludes: true, rethrow: true }));
  }
  return (id, component) => templates.get(id).render({ component });
}

const mounted = new WeakMap();

export function mountPlayground(root, feature, render, base) {
  if (mounted.has(root)) return mounted.get(root);
  const { defaults, variants = [], controls, init } = feature.playground;
  const initial = [defaults, ...variants][Number(root.dataset.index)];
  const panel = root.querySelector('[data-panel]');
  const preview = root.querySelector('[data-preview]');
  const json = panel.querySelector('[data-json]');
  const status = panel.querySelector('[data-status]');
  const fields = new Map(controls.map(control => [
    panel.querySelector('[data-path="' + control.path + '"]'), control
  ]));
  const events = new AbortController();
  let data;
  let cleanup;

  function showData() {
    json.textContent = JSON.stringify(data, null, 2);
    status.textContent = '';
  }

  function refresh() {
    const fragment = document.createElement('template');
    fragment.innerHTML = render(feature.template, data);
    // Vite rewrites public URLs in static HTML, but not in Twig rendered at runtime.
    for (const media of fragment.content.querySelectorAll('[src^="/"], [poster^="/"]')) {
      for (const attr of ['src', 'poster']) {
        const url = media.getAttribute(attr);
        if (url?.startsWith('/') && !url.startsWith('//')) media.setAttribute(attr, base + url.slice(1));
      }
    }
    cleanup?.();
    preview.replaceChildren(fragment.content);
    cleanup = init?.(preview);
    showData();
  }

  function reset() {
    data = structuredClone(initial);
    for (const [input, control] of fields) {
      const { owner, key } = property(data, control.path);
      if (control.type === 'checkbox') input.checked = owner[key];
      else if (control.type === 'rich_text') input.innerHTML = owner[key]; // Trusted demo defaults only.
      else input.value = owner[key];
    }
    refresh();
  }

  reset();
  const options = { signal: events.signal };
  for (const [input, control] of fields) {
    if (control.type === 'rich_text') initRichText(input, options);
  }
  panel.addEventListener('input', event => {
    const control = fields.get(event.target);
    if (control && updateValue(data, control, event.target)) refresh();
  }, options);
  panel.querySelector('[data-reset]').addEventListener('click', reset, options);
  panel.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(json.textContent);
      status.textContent = 'Copied';
    } catch {
      status.textContent = 'Copy unavailable. Select the JSON above.';
    }
  }, options);
  panel.hidden = false;
  const dispose = () => {
    events.abort();
    cleanup?.();
    panel.hidden = true;
    mounted.delete(root);
  };
  mounted.set(root, dispose);
  return dispose;
}
