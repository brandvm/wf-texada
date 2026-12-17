// Card Carousel ([data-carousel]): a track ([data-carousel-track]) of items
// ([data-carousel-item]) that scrolls sideways with scroll snap, as the live
// /platform/ carousels do.
//   [data-carousel-prev] / [data-carousel-next]   back and next, disabled at the ends
//   [data-carousel-first] [data-carousel-last] [data-carousel-total]
//                          the count: "1–3 of 7", or "1 of 4" when one shows
//                          ([data-carousel-range] holds the "–3" and is hidden)
//   [data-carousel-bar]    the progress bar: as wide as the share in view
//   [data-carousel-pause]  pause button (aria-pressed)
//   data-carousel-auto="5000" on the track: moves on every 5 s while at least
//     40% of it is on screen and the tab is shown. Keyboard focus in the track
//     or the controls pauses it (a mouse click does not), the pause button
//     stops it, and a pointer down on the track holds it 12 s. Back and next
//     start the 5 s again. At the end it goes back to the first. Nothing moves
//     by itself with reduced motion, and the pause button is hidden then.
//   data-carousel-slides on the track: one item at a time; every item but the
//     one shown is inert.
// Arrow keys move it while the track has focus. Items are found anywhere in
// the track, so they may sit in a Webflow slot div (display: contents), and
// positions are measured, never read from offsetParent.
const HOLD = 12000;

export function initCardCarousel() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-carousel-track]');
    if (!track) return;
    const items = [...track.querySelectorAll<HTMLElement>('[data-carousel-item]')];
    if (!items.length) return;
    const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s);
    const prev = q<HTMLButtonElement>('[data-carousel-prev]');
    const next = q<HTMLButtonElement>('[data-carousel-next]');
    const pauseBtn = q<HTMLButtonElement>('[data-carousel-pause]');
    const controls = q<HTMLElement>('[data-carousel-controls]');
    const first = q<HTMLElement>('[data-carousel-first]');
    const last = q<HTMLElement>('[data-carousel-last]');
    const range = q<HTMLElement>('[data-carousel-range]');
    const total = q<HTMLElement>('[data-carousel-total]');
    const bar = q<HTMLElement>('[data-carousel-bar]');
    // Webflow writes a bound switch as "true"/"false" (any case), so "false"
    // means off; the prototype's bare attribute means on.
    const slidesAttr = track.getAttribute('data-carousel-slides');
    const slides = slidesAttr !== null && slidesAttr.trim().toLowerCase() !== 'false';
    if (total) total.textContent = String(items.length);

    const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
    // An item's left edge in the track's scroll coordinates.
    const left = (el: HTMLElement) => el.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    const step = () => (items.length > 1 ? left(items[1]) - left(items[0]) : track.clientWidth) || track.clientWidth;
    const perView = () => Math.max(1, Math.round(track.clientWidth / step()));
    const maxIndex = () => Math.max(0, items.length - perView());
    const index = () => {
      const max = maxIndex();
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return max;
      return clamp(Math.round(track.scrollLeft / step()), 0, max);
    };
    let current = -1;
    const go = (i: number) => {
      const to = clamp(i, 0, maxIndex());
      track.scrollTo({ left: left(items[to]) - left(items[0]), behavior: calm ? 'auto' : 'smooth' });
    };

    const update = () => {
      const i = index(), pv = perView(), max = maxIndex();
      if (prev) prev.disabled = i <= 0;
      if (next) next.disabled = i >= max;
      if (first) first.textContent = String(i + 1);
      if (last) last.textContent = String(Math.min(items.length, i + pv));
      if (range) range.hidden = pv <= 1;
      if (bar) {
        const w = Math.min(1, pv / items.length);
        bar.style.width = `${w * 100}%`;
        bar.style.transform = `translateX(${max > 0 ? (i / max) * (1 / w - 1) * 100 : 0}%)`;
      }
      if (i === current) return;
      current = i;
      if (slides) items.forEach((it, k) => { it.inert = k !== i; });
    };

    let settle = 0;
    track.addEventListener('scroll', () => { clearTimeout(settle); settle = window.setTimeout(update, 60); }, { passive: true });
    addEventListener('resize', () => { current = -1; update(); });
    prev?.addEventListener('click', () => go(current - 1));
    next?.addEventListener('click', () => go(current + 1));
    track.addEventListener('keydown', (e) => {
      if (e.target !== track) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    });
    update();

    const delay = Number(track.dataset.carouselAuto) || 0;
    if (!delay || calm || items.length < 2) {
      if (pauseBtn) pauseBtn.hidden = true;
      return;
    }
    let focusIn = false, visible = false, paused = false, holdUntil = 0, timer = 0;
    const running = () => !focusIn && visible && !paused && !document.hidden;
    const schedule = () => {
      clearTimeout(timer);
      if (!running()) return;
      timer = window.setTimeout(() => {
        go(current >= maxIndex() ? 0 : current + 1);
        schedule();
      }, Math.max(delay, holdUntil - Date.now()));
    };
    // Keyboard focus pauses it; focus from a mouse click does not.
    for (const el of [track, controls]) {
      if (!el) continue;
      el.addEventListener('focusin', (e) => { focusIn = (e.target as Element).matches(':focus-visible'); schedule(); });
      el.addEventListener('focusout', () => { focusIn = false; schedule(); });
    }
    // Back and next start the count again.
    for (const b of [prev, next]) b?.addEventListener('click', (e) => { if (e.detail) b.blur(); schedule(); });
    // Someone using the track by hand gets 12 s before it moves on.
    track.addEventListener('pointerdown', () => { holdUntil = Date.now() + HOLD; schedule(); }, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    pauseBtn?.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      schedule();
    });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: 0.4 }).observe(track);
  });
}
