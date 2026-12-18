// Rebuild the preview from an allowlist. Never pass editable innerHTML to Twig.
function escapeText(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function safeLink(value) {
  const href = value?.trim();
  if (!href || /[\u0000-\u001f\\]/.test(href)) return '';
  try {
    const url = new URL(href, 'https://example.invalid/');
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? href : '';
  } catch {
    return '';
  }
}

function serialize(node) {
  if (node.nodeType === 3) return escapeText(node.textContent).replaceAll('\n', '<br>');
  if (node.nodeType !== 1) return '';
  const tag = node.tagName;
  if (['SCRIPT', 'STYLE', 'SVG', 'MATH', 'IFRAME'].includes(tag)) return '';
  if (tag === 'BR') return '<br>';
  const body = Array.from(node.childNodes, serialize).join('');
  if (tag === 'P' || tag === 'DIV') return '<p>' + body + '</p>';
  if (tag === 'STRONG' || tag === 'B') return '<strong>' + body + '</strong>';
  if (tag === 'EM' || tag === 'I') return '<em>' + body + '</em>';
  if (tag === 'A') {
    const href = safeLink(node.getAttribute('href'));
    if (href) return '<a href="' + escapeText(href) + '">' + body + '</a>';
  }
  return body;
}

export function readRichText(editor) {
  if (!editor.textContent.trim()) return '';
  const html = Array.from(editor.childNodes, serialize).join('');
  return html.includes('<p>') ? html : '<p>' + html + '</p>';
}

export function initRichText(editor, options) {
  // Native editing commands preserve the browser's selection and undo history.
  editor.addEventListener('paste', event => {
    event.preventDefault();
    document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
  }, options);
  editor.addEventListener('drop', event => event.preventDefault(), options);
}
