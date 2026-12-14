// The box that opens under a field (a select's list, a calendar). It sits in
// the browser's top layer (popover), so no section or card can cut it off,
// and it follows its field while the page scrolls.
export type Panel = { el: HTMLElement; open: () => void; close: () => void; place: () => void; isOpen: () => boolean };

const WAIT = 160;
export const icon = (name: string, cls = 'icon') => {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = `<i class="icon-glyph ph ph-${name}" aria-hidden="true">&nbsp;</i>`;
  return d;
};
export const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '') => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
};
// An option's small picture (a country's flag), from its data-image.
export const optionImage = (o: HTMLOptionElement) => {
  if (!o.dataset.image) return null;
  const i = make('img', 'form-option-image');
  i.alt = '';
  i.loading = 'lazy';
  i.src = o.dataset.image;
  return i;
};
let n = 0;
export const id = (prefix: string) => `${prefix}-${++n}`;

const all = new Set<Panel>();
document.addEventListener('pointerdown', (e) => all.forEach((p) => {
  if (p.isOpen() && !p.el.contains(e.target as Node) && !(p as Panel & { field: HTMLElement }).field.contains(e.target as Node)) p.close();
}), true);

export function panel(field: HTMLElement, anchor: HTMLElement, cls: string, opts: { match: boolean; onClose?: () => void }): Panel {
  const el = make('div', `form-panel${cls ? ` ${cls}` : ''}`);
  el.setAttribute('popover', 'manual');
  el.setAttribute('data-lenis-prevent', 'true');
  (field.closest<HTMLElement>('.form-field') ?? field).append(el);
  // A click in the panel must not reach a label around the field.
  el.addEventListener('click', (e) => e.preventDefault());
  let open = false;
  let timer = 0;
  const place = () => {
    const a = anchor.getBoundingClientRect();
    if (opts.match) el.style.width = `${a.width}px`;
    const h = el.offsetHeight;
    const below = window.innerHeight - a.bottom;
    const up = below < h + 12 && a.top > below;
    const left = Math.max(8, Math.min(a.left, document.documentElement.clientWidth - el.offsetWidth - 8));
    el.style.inset = 'auto';
    el.style.left = `${left}px`;
    el.style.top = `${Math.max(8, up ? a.top - h - 6 : Math.min(a.bottom + 6, window.innerHeight - h - 8))}px`;
    // The field has left the screen.
    if (a.bottom < 0 || a.top > window.innerHeight) p.close();
  };
  const follow = () => { if (open) place(); };
  const p = {
    el,
    field,
    place,
    isOpen: () => open,
    open: () => {
      if (open) return;
      all.forEach((x) => x !== p && x.close());
      clearTimeout(timer);
      open = true;
      el.style.display = 'flex';
      try { el.showPopover(); } catch { /* an old browser, or already open: position fixed does the job */ }
      place();
      void el.offsetWidth;
      el.classList.add('is-open');
      window.addEventListener('scroll', follow, { passive: true, capture: true });
      window.addEventListener('resize', follow);
    },
    close: () => {
      if (!open) return;
      open = false;
      el.classList.remove('is-open');
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
      timer = window.setTimeout(() => { try { el.hidePopover(); } catch { /* see above */ } el.style.display = 'none'; }, WAIT);
      opts.onClose?.();
    },
  };
  el.style.display = 'none';
  all.add(p);
  return p;
}
