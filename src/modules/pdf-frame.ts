// Infographic PDF viewer on a CMS template.
//
// Webflow can't bind a CMS File field to an attribute, so the frame takes
// its address from the Download button next to it, which can be bound:
//   [data-pdf-link] a      the link to the item's PDF (Download File)
//   iframe[data-pdf-frame] gets that address, opened to the page width
// Without a PDF viewer in the browser the frame stays blank and the poster
// image under it shows (`.infographic-poster`).
export function initPdfFrame() {
  const frames = document.querySelectorAll<HTMLIFrameElement>('iframe[data-pdf-frame]');
  if (!frames.length) return;
  const link = document.querySelector<HTMLAnchorElement>('[data-pdf-link] a[href]');
  const href = link?.getAttribute('href') ?? '';
  if (!href || href === '#') return;
  frames.forEach((frame) => {
    if (!frame.getAttribute('src')) frame.src = `${href}#view=FitH`;
  });
}
