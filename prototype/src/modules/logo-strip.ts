// Logo Strip ([data-logo-strip]): the customers' logos drift by beside the
// label, and follow the visitor's hand.
//   [data-logo-window] the part that shows them (faded at both ends in CSS)
//   [data-logo-track]  the row that moves; its first child is the CMS list
//   [data-logo]        a logo (a Collection Item); data-size is its Size
//                      field: Smaller, Normal or Larger
// Sizes: a logo's height grows as it gets more compact (its width ÷ height,
// to the power −0.4), so a wide wordmark and a round badge look as big as
// each other. Size is for ink: a filled box looks bigger than thin letters
// of the same size. A new logo in the CMS gets its size from its own file.
// Motion: the row drifts on its own (SPEED). Scrolling the page pushes it
// along, to the left going down and to the right going up, and it keeps
// drifting that way. It can be dragged, and glides on in the direction it
// was thrown. It eases to a stop under the mouse and stops off screen. For
// reduced motion it only moves when dragged. The list is copied, hidden from
// screen readers, so the row never runs out.
const SIZE: Record<string, number> = { Smaller: 0.94, Normal: 1, Larger: 1.1 };
const SPEED = 32; // px a second at the 1440 frame; it follows the page's scale
const SCROLL = 0.35; // px of drift per px of page scroll
const EASE = 3; // how quickly the speed returns to the drift, per second

export function initLogoStrip() {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('[data-logo-strip]').forEach((strip) => {
    const view = strip.querySelector<HTMLElement>('[data-logo-window]');
    const track = strip.querySelector<HTMLElement>('[data-logo-track]');
    const list = track?.firstElementChild as HTMLElement | null;
    if (!view || !track || !list) return;
    const scale = () => parseFloat(getComputedStyle(strip).fontSize) / 16;

    const size = (item: HTMLElement) => {
      const img = item.querySelector('img');
      if (!img) return;
      img.draggable = false;
      const set = () => {
        if (!img.naturalWidth || !img.naturalHeight) return;
        const k = (img.naturalWidth / img.naturalHeight) ** -0.4 * (SIZE[item.dataset.size ?? ''] ?? 1);
        item.style.setProperty('--logo-k', k.toFixed(4));
      };
      if (img.complete) set();
      else img.addEventListener('load', set, { once: true });
    };
    // Enough copies that the row always covers the window.
    let width = 0; // one list, with the gap after it
    const fill = () => {
      width = list.getBoundingClientRect().width;
      while (width > 0 && track.children.length < 2 + Math.ceil(view.clientWidth / width)) {
        const copy = list.cloneNode(true) as HTMLElement;
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        copy.removeAttribute('data-collection');
        track.append(copy);
        copy.querySelectorAll<HTMLElement>('[data-logo]').forEach(size);
      }
    };
    list.querySelectorAll<HTMLElement>('[data-logo]').forEach(size);

    // x: how far the row is moved (always within one list's width, to the
    // left); v: its speed, px a second; dir: the drift's way, -1 left, 1 right.
    let x = 0, v = 0, dir = -1, hover = false, seen = false, last = 0, frame = 0;
    let drag: { id: number; at: number; t: number } | null = null;
    const draw = () => {
      if (width > 0) x = (((x % width) + width) % width) - width;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    };
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (!drag) {
        const drift = still.matches || hover || !seen ? 0 : dir * SPEED * scale();
        v += (drift - v) * Math.min(1, dt * EASE);
        x += v * dt;
      }
      draw();
      frame = seen || drag || Math.abs(v) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const go = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };

    new ResizeObserver(() => { fill(); draw(); }).observe(view);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); }).observe(strip);
    // The first logo starts clear of the left fade.
    requestAnimationFrame(() => { fill(); x = 4 * parseFloat(getComputedStyle(view).fontSize); draw(); });

    let y = window.scrollY;
    window.addEventListener('scroll', () => {
      const dy = window.scrollY - y;
      y = window.scrollY;
      if (!seen || still.matches || !dy) return;
      x -= dy * SCROLL;
      dir = dy > 0 ? -1 : 1;
      go();
    }, { passive: true });

    view.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
    view.addEventListener('pointerleave', () => { hover = false; go(); });
    view.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, at: e.clientX, t: performance.now() };
      v = 0;
      view.setPointerCapture(e.pointerId);
      view.classList.add('is-dragging');
      go();
    });
    view.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now(), dx = e.clientX - drag.at, dt = Math.max(1, now - drag.t) / 1000;
      x += dx;
      v = v * 0.6 + (dx / dt) * 0.4;
      drag.at = e.clientX;
      drag.t = now;
    });
    const end = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      // A throw keeps its speed and sets the drift's way; a still release keeps the way.
      if (performance.now() - drag.t > 80) v = 0;
      if (Math.abs(v) > 20) dir = v < 0 ? -1 : 1;
      drag = null;
      view.classList.remove('is-dragging');
      go();
    };
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
  });
}
