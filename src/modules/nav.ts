// The navbar (G | Nav W). Markup: the G | Nav W component (prototype:
// partials/nav.html); the module finds everything by data-nav-* attributes.
//   - Top of the page: a pill, 20px below the strip. After half a screen it
//     becomes a full-width white bar with its content in the container.
//   - The strip hides when scrolling down and comes back when scrolling up.
//     A nav without a strip (the Academy's) hides whole instead.
//   - Where the nav ends on screen is --nav-bottom on <html> (px), kept in
//     step frame by frame while the strip slides or the bar widens: what
//     sticks under the nav, or lands under it after a jump, reads it.
//   - A menu opens in two steps from the pill: full width first, then the
//     menu. It closes in two steps too: the menu, then back to a pill (only
//     when the page is still in its first half screen).
//   - While a menu is open the page does not scroll and an overlay covers
//     it. A click on the overlay, Escape, or leaving the nav with the
//     keyboard closes it.
// Every timer checks `turn`, so a click in the middle of a step wins.
import { getLenis } from './lenis-instance';

const WIDEN = 400;
const PANEL = 350;

export function initNav() {
  const root = document.querySelector<HTMLElement>('[data-nav]');
  const head = root?.querySelector<HTMLElement>('[data-nav-head]');
  const panel = root?.querySelector<HTMLElement>('[data-nav-panel]');
  const overlay = root?.querySelector<HTMLElement>('[data-nav-overlay]');
  if (!root || !head || !panel || !overlay) return;
  const all = <T extends HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
  const parts = all('[data-nav-part]').filter((e) => e !== overlay);
  const triggers = all<HTMLButtonElement>('[data-nav-trigger]');
  const menus = all('[data-nav-menu]');
  const burger = root.querySelector<HTMLButtonElement>('[data-nav-burger]');
  const small = matchMedia('(max-width: 991px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, calm.matches ? 0 : ms));

  let full = false;
  let open: string | null = null; // a menu's name, or "all" on small screens
  let turn = 0;
  let last = window.scrollY;
  let back: HTMLElement | null = null; // gets focus when the menu closes

  // The pill is dark glass with white text over a dark hero, and light with
  // dark text on a page that starts white (no hero, or a light one).
  // data-nav-theme="dark" or "light" on the hero says it outright.
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const light = !hero || (hero.dataset.navTheme ? hero.dataset.navTheme !== 'dark' : !hero.classList.contains('is-dark'));
  parts.forEach((e) => e.classList.toggle('is-light', light));
  const past = () => window.scrollY >= window.innerHeight * 0.5;
  const bar = root.querySelector<HTMLElement>('[data-nav-bar]');
  let follow = 0;
  const publish = () => { if (bar) document.documentElement.style.setProperty('--nav-bottom', `${Math.max(0, Math.round(bar.getBoundingClientRect().bottom))}px`); };
  // While the nav moves (the strip's 350ms, the bar's 400ms), every frame;
  // with reduced motion too, where one reading came too early and stayed wrong.
  const track = () => {
    const until = performance.now() + 650;
    cancelAnimationFrame(follow);
    const step = () => { publish(); if (performance.now() < until) follow = requestAnimationFrame(step); };
    step();
  };
  const setStrip = (hide: boolean) => {
    if (head.classList.contains('is-strip-hidden') === hide) return;
    head.classList.toggle('is-strip-hidden', hide);
    track();
  };
  const setFull = (on: boolean) => {
    const changed = full !== on;
    full = on;
    parts.forEach((e) => e.classList.toggle('is-full', on));
    head.classList.toggle('is-dark', !on && !light);
    if (changed) track();
  };
  const lock = (on: boolean) => {
    const bar = on ? window.innerWidth - document.documentElement.clientWidth : 0;
    document.documentElement.classList.toggle('is-nav-locked', on);
    if (on) getLenis()?.stop();
    else getLenis()?.start();
    document.body.style.paddingRight = root.style.paddingRight = bar ? `${bar}px` : '';
  };
  const mark = () => {
    triggers.forEach((t) => {
      const on = t.dataset.navTrigger === open;
      t.setAttribute('aria-expanded', String(on));
      t.querySelector('[data-nav-caret]')?.classList.toggle('is-open', on);
    });
    burger?.setAttribute('aria-expanded', String(open === 'all'));
    burger?.setAttribute('aria-label', open === 'all' ? 'Close menu' : 'Menu');
    // The menu icon turns into a close icon.
    all('[data-nav-burger-icon]').forEach((e) => e.classList.toggle('is-open', open === 'all'));
  };
  const size = () => {
    if (!open) return;
    const room = window.innerHeight - panel.getBoundingClientRect().top;
    const menu = menus.find((m) => m.dataset.navMenu === open);
    panel.style.height = `${open === 'all' ? room : Math.min(menu?.offsetHeight ?? 0, room)}px`;
    panel.style.overflowY = menu && menu.offsetHeight > room ? 'auto' : '';
  };
  const place = (m: HTMLElement | undefined, side: string) => {
    m?.classList.remove('is-left', 'is-right');
    if (side) m?.classList.add(side);
  };
  // The new menu comes in from the side its button is on; the old one
  // leaves the other way. The first menu just appears.
  const show = () => {
    const from = menus.findIndex((m) => m.classList.contains('is-active'));
    const to = menus.findIndex((m) => m.dataset.navMenu === open);
    const next = menus[to];
    if (from >= 0 && next && from !== to) {
      const right = to > from;
      if (getComputedStyle(next).opacity === '0') {
        next.style.transition = 'none';
        place(next, right ? 'is-right' : 'is-left');
        void next.offsetWidth;
        next.style.transition = '';
      }
      place(menus[from], right ? 'is-left' : 'is-right');
    }
    place(next, '');
    menus.forEach((m) => m.classList.toggle('is-active', m === next));
    panel.classList.add('is-open');
    size();
  };
  const hide = () => {
    panel.style.height = '0px';
    panel.classList.remove('is-open');
    menus.forEach((m) => { m.classList.remove('is-active'); place(m, ''); });
    all('[data-nav-body]').forEach((b) => { b.classList.remove('is-active'); b.style.height = b.style.overflow = ''; });
    all('[data-nav-accordion]').forEach((b) => { b.setAttribute('aria-expanded', 'false'); b.querySelector('[data-nav-caret]')?.classList.remove('is-open'); });
  };

  // A section of the phone menu opens and closes by its height. Open and at
  // rest it is as tall as its content, and nothing cuts a focus ring.
  const folding = new WeakMap<HTMLElement, number>();
  const fold = (body: HTMLElement, on: boolean) => {
    const my = (folding.get(body) ?? 0) + 1;
    folding.set(body, my);
    body.style.transition = calm.matches ? 'none' : ''; // no motion where none is wanted
    const from = body.offsetHeight;
    body.style.overflow = 'hidden';
    body.style.height = `${from}px`;
    body.classList.toggle('is-active', on);
    void body.offsetHeight;
    body.style.height = `${on ? body.scrollHeight : 0}px`;
    wait(PANEL).then(() => {
      if (folding.get(body) !== my || !on || !body.classList.contains('is-active')) return;
      body.style.height = 'auto';
      body.style.overflow = 'visible';
    });
  };

  async function openMenu(name: string, from: HTMLElement) {
    const mine = ++turn;
    open = name;
    back = from;
    mark();
    overlay!.classList.add('is-open');
    lock(true);
    if (!full) {
      setFull(true); // step 1
      await wait(WIDEN);
      if (mine !== turn) return;
    }
    show(); // step 2
  }
  async function closeMenu(focus = false) {
    if (!open) return;
    const mine = ++turn;
    open = null;
    mark();
    hide(); // step 1
    overlay!.classList.remove('is-open');
    if (focus) back?.focus({ preventScroll: true });
    await wait(PANEL);
    if (mine !== turn) return;
    lock(false);
    setFull(past()); // step 2
  }

  triggers.forEach((t) => {
    t.addEventListener('click', () => (open === t.dataset.navTrigger ? closeMenu() : openMenu(t.dataset.navTrigger!, t)));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' || open !== t.dataset.navTrigger) return;
      e.preventDefault();
      menus.find((m) => m.dataset.navMenu === open)?.querySelector<HTMLElement>('a[href]')?.focus();
    });
  });
  burger?.addEventListener('click', () => (open ? closeMenu() : openMenu('all', burger)));
  all<HTMLButtonElement>('[data-nav-accordion]').forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-expanded') !== 'true';
    all<HTMLButtonElement>('[data-nav-accordion]').forEach((x) => {
      const yes = on && x === b;
      x.setAttribute('aria-expanded', String(yes));
      x.querySelector('[data-nav-caret]')?.classList.toggle('is-open', yes);
      const body = x.parentElement?.querySelector<HTMLElement>('[data-nav-body]');
      if (body && body.classList.contains('is-active') !== yes) fold(body, yes);
    });
  }));
  overlay.addEventListener('click', () => closeMenu());
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); closeMenu(true); } });
  root.addEventListener('focusout', (e) => {
    const to = e.relatedTarget as Node | null;
    if (open && to && !root.contains(to)) closeMenu();
  });
  // A nav without a strip (Academy) hides whole, so focus anywhere in it brings it back.
  (root.querySelector('[data-nav-strip]') ?? root).addEventListener('focusin', () => setStrip(false));
  root.addEventListener('click', (e) => { if ((e.target as Element).closest('[data-nav-panel] a[href^="#"]')) closeMenu(); });

  const onScroll = () => {
    const y = Math.max(0, window.scrollY);
    if (!open && full !== past()) setFull(past());
    if (y < 8) setStrip(false);
    else if (Math.abs(y - last) > 6) setStrip(y > last);
    if (Math.abs(y - last) > 6 || y < 8) last = y;
  };
  window.addEventListener('scroll', () => { if (!document.documentElement.classList.contains('is-nav-locked')) onScroll(); }, { passive: true });
  window.addEventListener('resize', () => { if (open) size(); else setFull(past()); track(); });
  small.addEventListener('change', () => closeMenu());
  window.addEventListener('pageshow', (e) => { if (e.persisted) { turn++; open = null; mark(); hide(); overlay.classList.remove('is-open'); lock(false); setFull(past()); } });
  setFull(past());
  track();
  document.fonts?.ready.then(track);
}
