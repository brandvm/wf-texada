// In the prototype the footer is one file, so a page picks its variant on
// main: data-footer="top-space". In Webflow it is the component's Variant
// property and main carries no data-footer, so this is a no-op there.
export function initFooterVariant() {
  const want = document.querySelector<HTMLElement>('main[data-footer]')?.dataset.footer;
  if (want) document.querySelectorAll('.g-main-w > .g-footer-w').forEach((f) => f.classList.add(`is-${want}`));
}
