// Testimonials ([data-quotes]): one CMS collection listed three times,
// matched by order: the card's photos behind ([data-quote-bg], each fades in
// with its quote), the people's photos in the pill ([data-quote-pick],
// buttons) and their words ([data-quote]). The quotes turn every nine
// seconds; the ring
// round the open quote's photo fills with the time (--quote-progress).
// Picking a photo opens its quote and starts its ring again; the turns go on
// from there. The ring waits while the card is off screen or the tab is
// hidden. Nothing turns by itself for reduced motion.
const TIME = 9000;

export function initQuotes() {
  document.querySelectorAll<HTMLElement>('[data-quotes]').forEach((root) => {
    const picks = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-quote-pick]'));
    const quotes = Array.from(root.querySelectorAll<HTMLElement>('[data-quote]'));
    const bgs = Array.from(root.querySelectorAll<HTMLElement>('[data-quote-bg]'));
    if (!quotes.length || picks.length !== quotes.length) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const holds = new Set<string>();
    let now = Math.max(0, quotes.findIndex((q) => q.classList.contains('is-active')));
    let start = 0, done = 0, frame = 0;

    const show = (i: number) => {
      now = i; done = 0; start = performance.now();
      quotes.forEach((q, k) => { q.classList.toggle('is-active', k === i); q.inert = k !== i; });
      bgs.forEach((b, k) => b.classList.toggle('is-active', k === i));
      picks.forEach((p, k) => {
        p.classList.toggle('is-active', k === i);
        p.setAttribute('aria-pressed', String(k === i));
        p.style.setProperty('--quote-progress', '0');
      });
    };
    const tick = (t: number) => {
      frame = requestAnimationFrame(tick);
      if (calm.matches) return;
      if (holds.size) { start = t - done; return; } // the ring waits
      done = t - start;
      picks[now].style.setProperty('--quote-progress', Math.min(1, done / TIME).toFixed(4));
      if (done >= TIME) show((now + 1) % quotes.length);
    };
    // One quote (a page that filters the list): show it, nothing to turn or pick.
    if (quotes.length === 1) { show(0); picks[0].inert = true; return; }
    picks.forEach((p, i) => p.addEventListener('click', () => show(i)));
    const hold = (why: string, on: boolean) => { if (on) holds.add(why); else holds.delete(why); };
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    new IntersectionObserver(([e]) => {
      hold('away', e.intersectionRatio < 0.4);
      if (e.intersectionRatio > 0 && !frame) { start = performance.now() - done; frame = requestAnimationFrame(tick); }
      if (!e.isIntersecting && frame) { cancelAnimationFrame(frame); frame = 0; }
    }, { threshold: [0, 0.4, 1] }).observe(root);
    show(now);
  });
}
