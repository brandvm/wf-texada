// The Home hero's scenes: [data-hero-scene] holds a photo, a card and a tab.
// Click a tab to see its scene; the tab of the scene that is on pauses and
// plays. The scenes change by themselves every seven seconds, as long as the
// hero is on screen and nobody points at the tabs or reached them with the
// keyboard. No motion where none is wanted. Numbers come from the order, so
// an added scene needs nothing.
const TIME = 7000;

export function initHero() {
  document.querySelectorAll<HTMLElement>('[data-hero-scenes]').forEach((box) => {
    const scenes = Array.from(box.querySelectorAll<HTMLElement>('[data-hero-scene]'));
    const tabs = scenes.map((s) => s.querySelector<HTMLButtonElement>('[data-hero-tab]')!);
    if (!scenes.length || tabs.some((t) => !t)) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const name = (i: number) => (scenes[i].querySelector('[data-hero-name]')?.textContent ?? '').trim();
    const two = (i: number) => String(i + 1).padStart(2, '0');
    tabs.forEach((t, i) => { const n = t.querySelector('[data-hero-number]'); if (n) n.textContent = two(i); });

    let now = Math.max(0, scenes.findIndex((s) => s.querySelector('.is-active')));
    let wants = !calm.matches && scenes.length > 1; // the visitor has not paused it
    const holds = new Set<string>();
    let bar: Animation | null = null;
    const play = () => {
      if (!bar) return;
      if (wants && !holds.size) bar.play();
      else bar.pause();
    };
    const label = () => tabs.forEach((t, i) => {
      const on = i === now;
      t.setAttribute('aria-pressed', String(on));
      t.setAttribute('aria-label', `${two(i)} ${name(i)}${on && scenes.length > 1 ? (wants ? ': pause' : ': play') : ''}`);
      t.querySelector('[data-hero-pause]')?.classList.toggle('is-active', on && wants);
      t.querySelector('[data-hero-play]')?.classList.toggle('is-active', on && !wants);
    });
    const show = (i: number) => {
      const moved = i !== now;
      now = i;
      scenes.forEach((s, k) => s.querySelectorAll('[data-hero-part]').forEach((e) => e.classList.toggle('is-active', k === i)));
      tabs.forEach((t, k) => t.classList.toggle('is-active', k === i));
      label();
      bar?.cancel();
      const fill = tabs[i].querySelector<HTMLElement>('[data-hero-fill]');
      bar = fill ? fill.animate([{ transform: 'scale(0, 1)' }, { transform: 'scale(1, 1)' }], { duration: TIME, fill: 'forwards' }) : null;
      if (bar) bar.onfinish = () => show((now + 1) % scenes.length);
      play();
      // The glass of the nav shows the hero: it has to look again.
      if (moved) window.dispatchEvent(new CustomEvent('hero-scene'));
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => {
      if (i === now) { wants = !wants; label(); play(); return; }
      wants = false; // a chosen scene stays
      show(i);
    }));
    const hold = (why: string, on: boolean) => { if (on) holds.add(why); else holds.delete(why); play(); };
    tabs.forEach((t) => {
      t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold('mouse', true); });
      t.addEventListener('pointerleave', () => hold('mouse', false));
      t.addEventListener('focus', () => hold('focus', t.matches(':focus-visible')));
      t.addEventListener('blur', () => hold('focus', false));
    });
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    new IntersectionObserver(([e]) => hold('away', e.intersectionRatio < 0.5), { threshold: [0, 0.5, 1] }).observe(box.closest('[data-hero]') ?? box);
    calm.addEventListener('change', () => { if (calm.matches) { wants = false; label(); play(); } });
    show(now);
  });
}
