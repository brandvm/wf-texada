// Integration roll ([data-roll]): the kinds of integrations (Integration Type
// components, [data-roll-item]) stand on top of each other in the card's
// middle, like a wheel seen from the side. The middle one is raised (Is
// Active); the others get smaller and fainter the further they are from it.
// Every few seconds the next one rolls up into the middle; the one that
// leaves the top fades out and comes back in at the bottom.
// Places come from Figma's 600px card (offset from the middle, scale,
// opacity); everything scales with the card, so it fits a phone too.
// It starts with the middle item of the list in the middle (Figma's look),
// waits off screen, in a hidden tab and under the mouse, and stands still
// for reduced motion. Without it (the Designer) the items stand in a column.
const PLACES = [
  { y: 0, s: 1, o: 1 },
  { y: 4, s: 0.93, o: 0.9 },
  { y: 7.625, s: 0.84, o: 0.75 },
  { y: 11.125, s: 0.74, o: 0.45 },
  { y: 14.125, s: 0.64, o: 0 }, // out of sight, where items wait
];
const CARD = 37.5; // the card's width in Figma, em
const EVERY = 2600; // ms between rolls
const MOVE = 700; // ms, as the transition in styles.css

export function initIntegrationRoll() {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('[data-roll]').forEach((roll) => {
    const items = [...roll.querySelectorAll<HTMLElement>('[data-roll-item]')];
    const n = items.length;
    if (!n) return;
    let active = Math.floor((n - 1) / 2);
    let seen = false, hover = false, timer = 0;

    // d: places from the middle, within -n/2 … n/2.
    const offset = (i: number) => {
      let d = (i - active) % n;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      return d;
    };
    const place = (item: HTMLElement, d: number) => {
      const em = parseFloat(getComputedStyle(roll).fontSize);
      const k = Math.min(1, roll.clientWidth / (CARD * em));
      const p = PLACES[Math.min(Math.abs(d), PLACES.length - 1)];
      const y = Math.sign(d) * p.y * k;
      item.style.transform = `translate(-50%, -50%) translateY(${y.toFixed(3)}em) scale(${(p.s * k).toFixed(4)})`;
      item.style.opacity = String(p.o);
      item.style.zIndex = String(10 - Math.abs(d));
      item.classList.toggle('is-active', d === 0);
    };
    const draw = () => items.forEach((item, i) => place(item, offset(i)));

    const step = () => {
      const before = items.map((_, i) => offset(i));
      active = (active + 1) % n;
      items.forEach((item, i) => {
        const d = offset(i);
        if (d - before[i] <= 1) { place(item, d); return; }
        // It wrapped from the top to the bottom: out through the top, then in from below.
        const far = PLACES.length - 1;
        item.style.transitionDuration = `${MOVE / 2}ms`;
        place(item, -far);
        setTimeout(() => {
          item.style.transitionDuration = '';
          item.dataset.jumping = '';
          place(item, far);
          void item.offsetWidth;
          delete item.dataset.jumping;
          place(item, offset(i));
        }, MOVE / 2);
      });
    };
    const tick = () => {
      timer = 0;
      if (!seen || hover || document.hidden || still.matches) return;
      step();
      timer = window.setTimeout(tick, EVERY);
    };
    const go = () => { if (!timer && seen && !hover && !still.matches) timer = window.setTimeout(tick, EVERY); };

    roll.dataset.rolling = '';
    draw();
    new ResizeObserver(draw).observe(roll);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: 0.3 }).observe(roll);
    document.addEventListener('visibilitychange', go);
    still.addEventListener('change', go);
    roll.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
    roll.addEventListener('pointerleave', () => { hover = false; go(); });
  });
}
