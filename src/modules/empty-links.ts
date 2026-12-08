// A link with nowhere to go yet (href="#" or "") does nothing: the page does
// not jump to the top. The same for a link to a page that is not built yet
// (data-unbuilt, set by the prototype's build-pages.mjs). On staging many
// links are still "#" (CMS items without a page yet); once every link has a
// page this does nothing.
export function initEmptyLinks() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a');
    if (a && (a.getAttribute('href') === '#' || a.getAttribute('href') === '' || a.hasAttribute('data-unbuilt'))) e.preventDefault();
  });
}
