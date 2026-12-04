// The footer is one file here, so a page picks its variant on main:
// data-footer="top-space". Prototype only: in Webflow it is the component's
// Variant property.
export function initFooterVariant() {
  const want = document.querySelector<HTMLElement>('main[data-footer]')?.dataset.footer;
  if (want) document.querySelectorAll('.g-main-w > .g-footer-w').forEach((f) => f.classList.add(`is-${want}`));
}
