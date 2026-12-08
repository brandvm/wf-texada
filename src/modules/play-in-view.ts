// Play in view (img[data-play-in-view]): an animated SVG whose intro plays
// once (the Integrations hub) starts when the image loads, often before
// anyone has scrolled to it. Below the screen it waits unseen; once a third
// of it is in view it is put back fresh (a clone: same file, no new
// download), so its intro plays there. Already on screen at load, or with
// reduced motion, it is left as it is.
export function initPlayInView() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLImageElement>('img[data-play-in-view]').forEach((img) => {
    const r = img.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return;
    img.style.opacity = '0';
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio < 0.3) return;
      io.disconnect();
      const fresh = img.cloneNode() as HTMLImageElement;
      fresh.style.opacity = '';
      img.replaceWith(fresh);
    }, { threshold: [0, 0.3] });
    io.observe(img);
  });
}
