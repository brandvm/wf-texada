// Drawings: the animated SVGs used as images (h9-rental.svg, c1-…, s3-…,
// i2-…: a letter, a number, a name; or any img[data-play-in-view]). Each
// file plays once and stops on its full picture (prototype/scripts/
// play-once.mjs), so a drawing costs nothing once it has played. This module
// decides when one plays (re)starting it from the beginning: an image put
// back fresh (a clone: same file, no new download) starts over.
//   - In view: one below the screen at load waits unseen and starts once a
//     third of it is in view. One already on screen plays from its load.
//   - Shown: when an element around it turns Is Active (a hero scene, a tab
//     panel, a challenge, a team), so a scene that opens shows it playing.
//   - Hover: pointing at its card with a mouse plays it again, at most once
//     every few seconds. Only a mouse that moves counts: scrolling slides
//     cards under a still pointer, and the browser reports that as an
//     enter, which restarted drawings while the page went by.
// With reduced motion nothing is restarted (the files have their own still).
const NAME = /(^|[/_])[a-z]\d+-[a-z0-9-]+\.svg([?#]|$)/i;
const AGAIN = 5000; // ms before a hover may replay a drawing
const ON = 'is-active';
const STILL = 200; // ms after a scroll in which the pointer can't hover

type Drawing = { img: HTMLImageElement; t: number; waiting: boolean };

export function initPlayInView() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const drawings: Drawing[] = Array.from(document.querySelectorAll<HTMLImageElement>('img'))
    .filter((img) => img.hasAttribute('data-play-in-view') || NAME.test(img.getAttribute('src') ?? ''))
    .map((img) => ({ img, t: performance.now(), waiting: false }));
  if (!drawings.length) return;

  // Copies of one file share one animation in the browser, also under
  // another #fragment: restarting one restarted every copy on the page
  // (Rental's rows use one drawing four times, and a row went blank as the
  // next came in). Each copy after the first gets an address of its own.
  const seen = new Map<string, number>();
  drawings.forEach(({ img }) => {
    const src = img.getAttribute('src') ?? '';
    const n = (seen.get(src) ?? 0) + 1;
    seen.set(src, n);
    if (n > 1) img.src = `${src}${src.includes('?') ? '&' : '?'}copy=${n}`;
  });

  const restart = (d: Drawing) => {
    const fresh = d.img.cloneNode() as HTMLImageElement;
    fresh.style.removeProperty('opacity');
    io.unobserve(d.img);
    d.img.replaceWith(fresh);
    d.img = fresh;
    d.t = performance.now();
    d.waiting = false;
  };

  // In view.
  const byImg = new Map<Element, Drawing>();
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    const d = byImg.get(e.target);
    if (!d || !d.waiting || e.intersectionRatio < 0.3) return;
    restart(d);
  }), { threshold: [0, 0.3] });
  drawings.forEach((d) => {
    const r = d.img.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return;
    d.waiting = true;
    d.img.style.opacity = '0';
    byImg.set(d.img, d);
    io.observe(d.img);
  });

  // Shown: watch the drawings' ancestors for Is Active.
  const under = new Map<Element, Drawing[]>();
  drawings.forEach((d) => {
    for (let el = d.img.parentElement; el && el !== document.body; el = el.parentElement) {
      under.set(el, (under.get(el) ?? []).concat(d));
    }
  });
  const mo = new MutationObserver((records) => {
    const hit = new Set<Drawing>();
    records.forEach((m) => {
      const el = m.target as Element;
      if (!el.classList.contains(ON) || (m.oldValue ?? '').split(/\s+/).includes(ON)) return;
      under.get(el)?.forEach((d) => hit.add(d));
    });
    hit.forEach(restart);
  });
  under.forEach((_, el) => mo.observe(el, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));

  let scrolled = 0;
  addEventListener('scroll', () => { scrolled = performance.now(); }, { passive: true });

  // Hover: on the nearest card around it (a class ending in -card), or its
  // parent.
  drawings.forEach((d) => {
    let card: HTMLElement | null = d.img.parentElement;
    for (let el = d.img.parentElement; el && el !== document.body; el = el.parentElement) {
      if (Array.from(el.classList).some((c) => c === 'card' || c.endsWith('-card'))) { card = el; break; }
    }
    let inside = false;
    card?.addEventListener('pointerleave', () => { inside = false; });
    card?.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || inside || (!e.movementX && !e.movementY)) return;
      inside = true;
      if (d.waiting || performance.now() - scrolled < STILL || performance.now() - d.t < AGAIN) return;
      restart(d);
    });
  });
}
