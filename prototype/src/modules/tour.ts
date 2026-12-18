// Tour Popup ([data-tour]): the product tour over the page. A button with
// data-tour-open="<id>" opens it at the frame [data-tour-frame="<id>"], or the
// first frame when there is none for that id (one still stands in for all
// three tours until the client's tours exist).
//   [data-tour-card]   the card that rises in
//   [data-tour-close]  the backdrop and the close button
//   [data-tour-title]  the dialog's name: the Feature Row's tag (or title) + "tour"
//   iframe[data-src]   a tour tool's frame, loaded on open and unloaded on
//                      close, so a tour's sound stops with the popup
// Opening locks the page (Lenis stops, html Is Tour Open) and moves the focus
// to the close button; Tab stays inside the card; Escape, the backdrop or the
// close button shut it, and the focus goes back to the button that opened it.
import { lenis } from './smooth-scroll';

export function initTour() {
  const pop = document.querySelector<HTMLElement>('[data-tour]');
  if (!pop) return;
  const card = pop.querySelector<HTMLElement>('[data-tour-card]') ?? pop;
  const frames = Array.from(pop.querySelectorAll<HTMLElement>('[data-tour-frame]'));
  const title = pop.querySelector<HTMLElement>('[data-tour-title]');
  const focusable = () => Array.from(card.querySelectorAll<HTMLElement>('a[href], button, iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter((e) => !e.closest('[data-tour-frame]:not(.is-active)'));
  let opener: HTMLElement | null = null;

  const lock = (on: boolean) => {
    const gap = on ? innerWidth - document.documentElement.clientWidth : 0;
    document.documentElement.classList.toggle('is-tour-open', on);
    document.body.style.paddingRight = gap ? `${gap}px` : '';
    if (on) lenis?.stop(); else lenis?.start();
  };
  const open = (id: string, from: HTMLElement) => {
    opener = from;
    const pick = frames.find((f) => f.dataset.tourFrame === id) ?? frames[0];
    frames.forEach((f) => f.classList.toggle('is-active', f === pick));
    // A tour tool's iframe waits in data-src until its tour is opened.
    pick?.querySelectorAll<HTMLIFrameElement>('iframe[data-src]').forEach((i) => { if (i.getAttribute('src') !== i.dataset.src) i.src = i.dataset.src ?? ''; });
    const row = from.closest('[data-feature-row], [data-component="Text Feature Row"]');
    const name = row?.querySelector('[data-prop="Tag"]')?.textContent?.trim() || row?.querySelector('[data-prop="Title"]')?.textContent?.trim();
    if (title) title.textContent = name ? `${name} tour` : 'Product tour';
    pop.classList.add('is-open');
    lock(true);
    requestAnimationFrame(() => pop.querySelector<HTMLElement>('button[data-tour-close]')?.focus({ preventScroll: true }));
  };
  const close = () => {
    if (!pop.classList.contains('is-open')) return;
    pop.classList.remove('is-open');
    // Unload the tour tool's frame: hiding it keeps it playing, sound and all.
    pop.querySelectorAll<HTMLIFrameElement>('iframe[data-src]').forEach((i) => { if (i.getAttribute('src')) i.src = 'about:blank'; });
    lock(false);
    opener?.focus({ preventScroll: true });
  };

  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-tour-open]');
    if (!b || b.closest('[data-sg-demo], .sg-preview')) return;
    e.preventDefault();
    open(b.dataset.tourOpen ?? '', b);
  });
  pop.querySelectorAll('[data-tour-close]').forEach((c) => c.addEventListener('click', close));
  pop.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusable();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
