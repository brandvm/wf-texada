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
// Safari keeps one clock per image address, so a clone joins the animation
// where it is, mostly at its end: there each play gets a copy of the file at an
// address of its own (a blob). On phones and tablets nothing plays: the same
// copy, held at its last frame, shows the full picture.
// With reduced motion nothing is restarted (the files have their own still).
const NAME = /(^|[/_])[a-z]\d+-[a-z0-9-]+\.svg([?#]|$)/i;
const AGAIN = 5000; // ms before a hover may replay a drawing
const ON = 'is-active';
const STILL = 200; // ms after a scroll in which the pointer can't hover
const END = '*{animation-delay:-1000s!important}'; // every animation at its last frame

type Drawing = { img: HTMLImageElement; src: string; t: number; waiting: boolean; turn: number };

const files = new Map<string, Promise<string>>();
const read = (src: string) => {
  let file = files.get(src);
  if (!file) {
    file = fetch(src).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${r.status} ${src}`))));
    files.set(src, file);
  }
  return file;
};

// Put a copy of the file in the drawing's place, from its first frame or held
// at its last. The old image stays until the copy has loaded, so the place is
// never empty. Without the file (blocked, offline) the old image just shows.
async function swap(d: Drawing, held: boolean) {
  const turn = ++d.turn;
  try {
    const text = await read(d.src);
    const url = URL.createObjectURL(new Blob([held ? text.replace('</style>', `${END}</style>`) : text], { type: 'image/svg+xml' }));
    const fresh = d.img.cloneNode() as HTMLImageElement;
    fresh.style.removeProperty('opacity');
    fresh.loading = 'eager';
    await new Promise((done, fail) => {
      fresh.onload = done;
      fresh.onerror = fail;
      fresh.src = url;
    }).finally(() => URL.revokeObjectURL(url));
    if (turn !== d.turn) return;
    d.img.replaceWith(fresh);
    d.img = fresh;
  } catch {
    if (turn === d.turn) d.img.style.removeProperty('opacity');
  }
}

export function initPlayInView() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const drawings: Drawing[] = Array.from(document.querySelectorAll<HTMLImageElement>('img'))
    .filter((img) => img.hasAttribute('data-play-in-view') || NAME.test(img.getAttribute('src') ?? ''))
    .map((img) => ({ img, src: img.currentSrc || img.src, t: performance.now(), waiting: false, turn: 0 }));
  if (!drawings.length) return;

  // Phones and tablets: the full picture, ready a screen before it is seen.
  if (matchMedia('(hover: none) and (pointer: coarse)').matches) {
    const near = new IntersectionObserver((entries) => entries.forEach((e) => {
      const d = e.isIntersecting && drawings.find(({ img }) => img === e.target);
      if (!d) return;
      near.unobserve(e.target);
      void swap(d, true);
    }), { rootMargin: '100%' });
    drawings.forEach(({ img }) => {
      img.style.opacity = '0';
      near.observe(img);
    });
    return;
  }
  const safari = 'GestureEvent' in window;

  // Copies of one file share one animation in the browser, also under
  // another #fragment: restarting one restarted every copy on the page
  // (Rental's rows use one drawing four times, and a row went blank as the
  // next came in). Each copy after the first gets an address of its own.
  const seen = new Map<string, number>();
  drawings.forEach(({ img }) => {
    const src = img.getAttribute('src') ?? '';
    const n = (seen.get(src) ?? 0) + 1;
    seen.set(src, n);
    if (n > 1 && !safari) img.src = `${src}${src.includes('?') ? '&' : '?'}copy=${n}`;
  });

  const restart = (d: Drawing) => {
    if (safari) {
      io.unobserve(d.img);
      d.t = performance.now();
      d.waiting = false;
      void swap(d, false);
      return;
    }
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
