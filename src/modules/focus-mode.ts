// Focus rings for the keyboard only. Browsers also show them on a click in a
// text field, and after a script moves focus, so :focus-visible alone is not
// enough. html.is-pointer is set by a mouse, trackpad, pen or finger, and
// removed by the keys people move around with. The CSS is in styles.css §07
// (repo-css: js-state). Webflow's own focus-visible polyfill marks elements
// [data-wf-focus-visible]; they are focused, so the :focus rule covers them.
export function initFocusMode() {
  const root = document.documentElement;
  const pointer = () => root.classList.add('is-pointer');
  ['pointerdown', 'mousedown', 'touchstart'].forEach((t) => window.addEventListener(t, pointer, { capture: true, passive: true }));
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const el = e.target as HTMLElement | null;
    const typing = !!el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName));
    if (e.key === 'Tab' || (!typing && /^(Arrow|Home$|End$|Page)/.test(e.key))) root.classList.remove('is-pointer');
  }, true);
}
