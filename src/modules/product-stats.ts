// Product Stats ([data-stats]): three numbers beside a product's phone that
// light up in turn as the section passes. Each [data-stat] is lit (Is
// Active) once its top is above 65% of the window, and only the last one
// lit stays bright; the first is lit until then. The dimming waits for
// [data-stats-ready], which this adds, so with no script (and on the
// Designer canvas) all three show. Nothing dims for reduced motion.
// A second phone screen ([data-stats-screen], an optional Product Stats
// picture, hidden by its own switch when off) fades in (Is Active, fade is
// set in Webflow) while the last number is lit. Only the swap's trigger is
// code; the picture itself is a component property.
export function initProductStats() {
  document.querySelectorAll<HTMLElement>('[data-stats]').forEach((root) => {
    const stats = Array.from(root.querySelectorAll<HTMLElement>('[data-stat]'));
    if (stats.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const screen = root.querySelector<HTMLElement>('[data-stats-screen]');
    let frame = 0, now = -1;
    const pick = () => {
      frame = 0;
      const line = innerHeight * 0.65;
      let i = 0;
      stats.forEach((s, k) => { if (s.getBoundingClientRect().top < line) i = k; });
      if (i === now) return;
      now = i;
      stats.forEach((s, k) => s.classList.toggle('is-active', k === i));
      screen?.classList.toggle('is-active', i === stats.length - 1);
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(pick); };
    root.setAttribute('data-stats-ready', '');
    pick();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
  });
}
