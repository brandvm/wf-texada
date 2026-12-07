// Parallax ([data-parallax]: the rate, 0.3 by default): as its section scrolls
// away, the element moves down at that share of the scroll, so it seems to
// sit further back. In the hero the photos move at 0.3 and the drawing card
// at 0.15: three depths, with the copy in front. It sets the `translate`
// property, so an element's own `transform` (the card's) still works.
// Prototype only. In Webflow it is an Interaction on the hero (MANUAL-TODO C;
// the card's moves a div around it, since an Interaction sets `transform`),
// so the client's team can change it in the Designer; do not port this file.
// Nothing moves for reduced motion.
export function initParallax() {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
  if (!items.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const holder = (e: HTMLElement) => e.closest<HTMLElement>('section') ?? e.parentElement ?? e;
  let frame = 0;
  const update = () => {
    frame = 0;
    for (const e of items) {
      const box = holder(e).getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) continue;
      const rate = parseFloat(e.dataset.parallax ?? '') || 0.3;
      e.style.translate = `0 ${(Math.max(0, -box.top) * rate).toFixed(1)}px`;
    }
  };
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', update);
  update();
}
