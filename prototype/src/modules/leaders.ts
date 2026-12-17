// Leadership ([data-leaders]): one person is open at a time ([data-leader],
// is-active). The name's button opens its person; with a mouse, hovering the
// row does too. Each person's panel (photo and short bio) stands in the same
// place. Full bio ([data-leader-more]) opens the whole bio on the card
// ([data-leader-full], is-bio-open); the round button, Escape or opening
// another person closes it. While it is shut, its links and button are out of
// the tab order.
const mouse = matchMedia('(hover: hover) and (pointer: fine)');

export function initLeaders() {
  document.querySelectorAll<HTMLElement>('[data-leaders]').forEach((list) => {
    const people = [...list.querySelectorAll<HTMLElement>('[data-leader]')];
    if (!people.length || list.dataset.ready) return;
    list.dataset.ready = 'true';

    const setBio = (p: HTMLElement, show: boolean, focus = false) => {
      const full = p.querySelector<HTMLElement>('[data-leader-full]');
      const more = p.querySelector<HTMLElement>('[data-leader-more]');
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
      p.querySelector('[data-leader-more]')?.addEventListener('click', () => setBio(p, true, true));
      p.querySelector('[data-leader-close]')?.addEventListener('click', () => setBio(p, false, true));
      p.querySelector('[data-leader-full]')?.addEventListener('keydown', (e) => {
        if ((e as KeyboardEvent).key === 'Escape') setBio(p, false, true);
      });
    });
    if (!people.some((p) => p.classList.contains('is-active'))) open(people[0]);
  });
}
