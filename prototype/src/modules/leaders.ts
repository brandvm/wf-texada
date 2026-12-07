// Leadership ([data-leaders]): one person is open at a time ([data-leader],
// is-active). The name's button opens its person; with a mouse, hovering the
// row does too. Each person's panel (photo and bio) stands in the same place.
const mouse = matchMedia('(hover: hover) and (pointer: fine)');

export function initLeaders() {
  document.querySelectorAll<HTMLElement>('[data-leaders]').forEach((list) => {
    const people = [...list.querySelectorAll<HTMLElement>('[data-leader]')];
    if (!people.length || list.dataset.ready) return;
    list.dataset.ready = 'true';
    const open = (p: HTMLElement) => people.forEach((q) => {
      q.classList.toggle('is-active', q === p);
      q.querySelector('[data-leader-button]')?.setAttribute('aria-expanded', String(q === p));
    });
    people.forEach((p) => {
      p.querySelector('[data-leader-button]')?.addEventListener('click', () => open(p));
      p.querySelector('.leader-row')?.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType === 'mouse' && mouse.matches) open(p); });
    });
    if (!people.some((p) => p.classList.contains('is-active'))) open(people[0]);
  });
}
