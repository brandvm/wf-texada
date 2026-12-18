// Leadership ([data-leaders]): one person is open at a time ([data-leader],
// is-active). The name's button opens its person; with a mouse, hovering the
// row does too. Each person's panel (photo and short bio) stands in the same
// place. Full bio ([data-leader-more]) opens the whole bio on the card
// ([data-leader-full], is-bio-open); the round button, Escape or opening
// another person closes it. While it is shut, its links and button are out of
// the tab order.
//
// Everything a visitor reads comes from the Leaders CMS collection. The
// script adds only behaviour, state and accessibility text that Webflow
// can't hold:
// - ids and aria-controls: one CMS item gives two panels (card and full
//   bio), and Webflow can't join a field with a suffix in an id;
// - labels such as "Matt Harris on LinkedIn": Webflow can't join a CMS field
//   with words in an attribute;
// - target _blank on the LinkedIn links: the API can't set "open in new
//   tab" on a link bound to a CMS field (checked 2026-12-17);
// - is-no-photo when the Photo field is empty (Webflow marks the image
//   w-dyn-bind-empty), for the dark card with the name on it.
// Full bio is the site's C | Button, which publishes as a link to #, so its
// click is taken here (stopPropagation too: webflow.js scrolls to any # link).
const mouse = matchMedia('(hover: hover) and (pointer: fine)');

const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function initLeaders() {
  document.querySelectorAll<HTMLElement>('[data-leaders]').forEach((list) => {
    const people = [...list.querySelectorAll<HTMLElement>('[data-leader]')];
    if (!people.length || list.dataset.ready) return;
    list.dataset.ready = 'true';

    const moreOf = (p: HTMLElement) => {
      const box = p.querySelector<HTMLElement>('[data-leader-more]');
      return box?.matches('a, button') ? box : box?.querySelector<HTMLElement>('a, button') ?? null;
    };

    people.forEach((p, i) => {
      const name = p.querySelector('[data-leader-button]')?.textContent?.trim() || `Leader ${i + 1}`;
      const id = `leader-${slug(name) || i + 1}`;
      const panel = p.querySelector<HTMLElement>('[data-leader-panel]');
      const full = p.querySelector<HTMLElement>('[data-leader-full]');
      const more = moreOf(p);
      if (panel) {
        panel.id = id;
        p.querySelector('[data-leader-button]')?.setAttribute('aria-controls', id);
      }
      if (full) {
        full.id = `${id}-full`;
        full.setAttribute('aria-label', `${name}, full bio`);
        full.querySelectorAll<HTMLElement>('a, button').forEach((el) => { el.tabIndex = -1; });
      }
      if (more) {
        more.setAttribute('role', 'button');
        more.setAttribute('aria-expanded', 'false');
        if (full) more.setAttribute('aria-controls', full.id);
      }
      p.querySelectorAll<HTMLAnchorElement>('[data-leader-linkedin]').forEach((a) => {
        a.setAttribute('aria-label', `${name} on LinkedIn`);
        a.target = '_blank';
        a.rel = 'noopener';
      });
      p.querySelector('[data-leader-close]')?.setAttribute('aria-label', `Close ${name}’s full bio`);
      const photo = p.querySelector<HTMLImageElement>('.leader-photo');
      p.classList.toggle('is-no-photo', !photo || photo.classList.contains('w-dyn-bind-empty') || !photo.getAttribute('src'));
    });

    const setBio = (p: HTMLElement, show: boolean, focus = false) => {
      const full = p.querySelector<HTMLElement>('[data-leader-full]');
      const more = moreOf(p);
      if (!full) return;
      if (!show && !p.classList.contains('is-bio-open')) return;
      p.classList.toggle('is-bio-open', show);
      more?.setAttribute('aria-expanded', String(show));
      full.querySelectorAll<HTMLElement>('a, button').forEach((el) => { el.tabIndex = show ? 0 : -1; });
      if (!focus) return;
      if (show) full.querySelector<HTMLElement>('[data-leader-close]')?.focus({ preventScroll: true });
      else more?.focus({ preventScroll: true });
    };

    const open = (p: HTMLElement) => people.forEach((q) => {
      if (q !== p) setBio(q, false);
      q.classList.toggle('is-active', q === p);
      q.querySelector('[data-leader-button]')?.setAttribute('aria-expanded', String(q === p));
    });

    people.forEach((p) => {
      p.querySelector('[data-leader-button]')?.addEventListener('click', () => open(p));
      p.querySelector('.leader-row')?.addEventListener('pointerenter', (e) => {
        // A person's open bio stays while the mouse passes over other names.
        if (people.some((q) => q.classList.contains('is-bio-open'))) return;
        if ((e as PointerEvent).pointerType === 'mouse' && mouse.matches) open(p);
      });
      moreOf(p)?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setBio(p, true, true);
      });
      // A link with role=button opens on Space too, as a button would.
      moreOf(p)?.addEventListener('keydown', (e) => {
        if ((e as KeyboardEvent).key !== ' ') return;
        e.preventDefault();
        setBio(p, true, true);
      });
      p.querySelector('[data-leader-close]')?.addEventListener('click', () => setBio(p, false, true));
      p.querySelector('[data-leader-full]')?.addEventListener('keydown', (e) => {
        if ((e as KeyboardEvent).key === 'Escape') setBio(p, false, true);
      });
    });
    if (!people.some((p) => p.classList.contains('is-active'))) open(people[0]);
  });
}
