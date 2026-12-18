export function initSidebars() {
  for (const layout of document.querySelectorAll('[data-docs-layout]')) {
    const sidebar = layout.querySelector('.docs-sidebar');
    const open = layout.querySelector('[data-sidebar-open]');
    const close = layout.querySelector('[data-sidebar-close]');
    if (!sidebar || !open || !close || layout.hasAttribute('data-sidebar-ready')) continue;
    layout.setAttribute('data-sidebar-ready', '');
    close.hidden = false;

    function setVisible(visible) {
      // Keep the current example in view when preceding media change height.
      const anchor = [...layout.querySelectorAll('.feature, [data-preview], [data-panel]')]
        .findLast(node => {
          const rect = node.getBoundingClientRect();
          return rect.bottom > 0 && rect.top <= window.innerHeight / 2;
        });
      const top = anchor?.getBoundingClientRect().top;
      sidebar.hidden = !visible;
      open.hidden = visible;
      layout.classList.toggle('docs-layout--wide', !visible);
      for (const button of [open, close]) button.setAttribute('aria-expanded', String(visible));
      if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - top);
      (visible ? close : open).focus({ preventScroll: true });
      if (visible) {
        const rect = close.getBoundingClientRect();
        if (rect.top < -1 || rect.bottom > window.innerHeight) sidebar.scrollIntoView({ block: 'start' });
      }
    }

    close.addEventListener('click', () => setVisible(false));
    open.addEventListener('click', () => setVisible(true));
  }
}
