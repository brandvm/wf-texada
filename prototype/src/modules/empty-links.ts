// A link with nowhere to go yet (href="#" or "") does nothing: the page does
// not jump to the top. The same for a link to a page that is not built yet
// (data-unbuilt, set by scripts/build-pages.mjs). Prototype only; on the site
// every link has a page.
export function initEmptyLinks() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a');
    if (a && (a.getAttribute('href') === '#' || a.getAttribute('href') === '' || a.hasAttribute('data-unbuilt'))) e.preventDefault();
  });
}
