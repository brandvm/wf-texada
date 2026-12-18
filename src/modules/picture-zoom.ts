// Pictures opened large ([data-zoom], the Tour Popup without its box), with the other
// pictures of the same tab, list item or gallery ([data-zoom-group]) as thumbnails under it.
//   [data-zoom-open]  a button round a picture; opens the picture's own file
//   [data-zoom-stage]    the large pictures, on top of each other; holds one
//                        picture as the model, the rest are copies of it
//   [data-zoom-controls] the arrows and thumbnails; gone for a single picture
//   [data-zoom-thumbs]   the thumbnails; holds one as the model
//   [data-zoom-prev], [data-zoom-next]  the arrows; they go round
//   [data-zoom-status]   tells screen readers which picture is shown
//   [data-zoom-close]    the close button
// Left and right arrow keys and a swipe change the picture too. The page stays
// still behind it; Escape, the button and a click
// beside the picture shut it. A slider on the
// page moves along to the last picture seen, which gets the focus back.
import { getLenis } from './lenis-instance';

const GROUP = '[data-faq-item], .lesson-panel, [data-zoom-group]';

export function initPictureZoom() {
  const pop = document.querySelector<HTMLElement>('[data-zoom]');
  const stage = pop?.querySelector<HTMLElement>('[data-zoom-stage]');
  const thumbs = pop?.querySelector<HTMLElement>('[data-zoom-thumbs]');
  const controls = pop?.querySelector<HTMLElement>('[data-zoom-controls]');
  const status = pop?.querySelector<HTMLElement>('[data-zoom-status]');
  const button = pop?.querySelector<HTMLElement>('button[data-zoom-close]');
  const imageModel = stage?.querySelector('img');
  const thumbModel = thumbs?.querySelector('button');
  if (!pop || !stage || !thumbs || !controls || !button || !imageModel || !thumbModel) return;
  let list: HTMLElement[] = [];
  let now = 0;
  const lock = (on: boolean) => {
    const gap = on ? innerWidth - document.documentElement.clientWidth : 0;
    document.documentElement.classList.toggle('is-tour-open', on);
    document.body.style.paddingRight = gap ? `${gap}px` : '';
    if (on) getLenis()?.stop(); else getLenis()?.start();
  };
  const show = (i: number, say = true) => {
    now = (i + list.length) % list.length;
    Array.from(stage.children).forEach((e, k) => {
      e.classList.toggle('is-active', k === now);
      e.setAttribute('aria-hidden', String(k !== now));
    });
    Array.from(thumbs.children).forEach((e, k) => {
      e.classList.toggle('is-active', k === now);
      if (k === now) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current');
    });
    if (status) status.textContent = say ? `Picture ${now + 1} of ${list.length}` : '';
  };
  const fill = () => {
    stage.replaceChildren(...list.map((b) => {
      const from = b.querySelector('img');
      const im = imageModel.cloneNode() as HTMLImageElement;
      // The picture's shape is known before it loads, so nothing jumps.
      const w = from?.naturalWidth || from?.width || 16, h = from?.naturalHeight || from?.height || 9;
      im.style.setProperty('--picture-ratio', String(w / h));
      im.addEventListener('load', () => im.style.setProperty('--picture-width', `${im.naturalWidth}px`));
      im.alt = from?.alt ?? '';
      im.src = from?.src ?? '';
      return im;
    }));
    thumbs.replaceChildren(...list.map((b, k) => {
      const t = thumbModel.cloneNode(true) as HTMLElement;
      const im = t.querySelector('img'), from = b.querySelector('img');
      if (im && from) im.src = from.currentSrc || from.src;
      t.setAttribute('aria-label', `Picture ${k + 1} of ${list.length}${from?.alt ? `: ${from.alt}` : ''}`);
      t.addEventListener('click', () => show(k));
      return t;
    }));
    for (const e of [stage, controls]) e.classList.toggle('is-single', list.length < 2);
  };
  const close = () => {
    if (!pop.classList.contains('is-open')) return;
    pop.classList.remove('is-open');
    lock(false);
    const b = list[now];
    const slide = b.closest<HTMLElement>('.picture-slide');
    b.closest('[data-picture-track]')?.scrollTo({ left: slide?.offsetLeft ?? 0, behavior: 'auto' });
    // The slider lets its new picture take the focus once it has scrolled.
    setTimeout(() => b.focus({ preventScroll: true }), 80);
  };
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-zoom-open]');
    if (!b) return;
    const group = b.closest(GROUP);
    list = group ? Array.from(group.querySelectorAll<HTMLElement>('[data-zoom-open]')).filter((x) => x.closest(GROUP) === group) : [b];
    fill();
    show(list.indexOf(b), false);
    pop.classList.add('is-open');
    lock(true);
    requestAnimationFrame(() => button.focus({ preventScroll: true }));
  });
  pop.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.picture-popup-image, [data-zoom-controls]')) close();
  });
  pop.querySelector('[data-zoom-prev]')?.addEventListener('click', () => show(now - 1));
  pop.querySelector('[data-zoom-next]')?.addEventListener('click', () => show(now + 1));
  pop.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (/^(Page(Up|Down)|Home|End|Arrow(Up|Down))$/.test(e.key)) e.preventDefault();
    if (list.length > 1 && e.key === 'ArrowLeft') show(now - 1);
    if (list.length > 1 && e.key === 'ArrowRight') show(now + 1);
    if (e.key === 'Tab') {
      const stops = Array.from(pop.querySelectorAll<HTMLElement>('button')).filter((x) => x.getClientRects().length);
      const at = stops.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      stops[(at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length]?.focus();
    }
  });
  // Nothing moves while it is open: not the page behind it, not the popup.
  // iPhones drag the page along even when it is locked, so the drag itself is
  // stopped. Two fingers still zoom, and one moves a zoomed picture.
  pop.addEventListener('wheel', (e) => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
  pop.addEventListener('touchmove', (e) => {
    if (e.cancelable && e.touches.length === 1 && (visualViewport?.scale ?? 1) <= 1.01) e.preventDefault();
  }, { passive: false });
  let x0 = 0, y0 = 0, one = false;
  stage.addEventListener('touchstart', (e) => { one = e.touches.length === 1; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (one && list.length > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(now + (dx < 0 ? 1 : -1));
  });
}
