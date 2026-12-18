// Module Orbit ([data-orbit]): /platform/'s "Everything you run, in one
// platform". The Orbit Modules ([data-orbit-node], each a button
// [data-orbit-pick] with its icon [data-orbit-icon], name [data-orbit-name],
// a hidden description [data-orbit-text] and an optional badge
// [data-orbit-badge]; [data-orbit-mark] on the icon box, which is-active
// lights with the button and the name) stand on a ring round a centre card [data-orbit-hub].
//
// - From 768px up the modules are placed on the ring from how many there
//   are (the first at the top, clockwise), and an SVG draws the ring and a
//   line from the centre to each; the picked one's line is lit. On phones
//   the CSS lays them out as a grid and nothing is placed.
// - Picking a module copies its own words into the centre card (icon class,
//   name, description, badge): the words live in the modules only.
// - While at least 30% of the stage is on screen the next module is picked
//   every 5 s, as live. Hover, keyboard focus inside the stage, a hidden tab
//   and the pause button ([data-orbit-pause], C | Icon Button: its label
//   comes from data-label-pause / data-label-play, its icon swaps between
//   ph-pause and ph-play) hold it. A click picks one and the turns go on
//   from there. Reduced motion: no turns, and the pause button is hidden.
// - Items may sit in a Webflow slot div (display: contents): nothing here
//   reads or sizes an item's parent.
const TIME = 5000;
const VIEW = 720, RING = 292; // the live drawing's box and ring, in its own units
const SVG = 'http://www.w3.org/2000/svg';

export function initModuleOrbit() {
  document.querySelectorAll<HTMLElement>('[data-orbit]').forEach((root) => {
    const stage = root.querySelector<HTMLElement>('[data-orbit-stage]');
    const hub = root.querySelector<HTMLElement>('[data-orbit-hub]');
    const nodes = [...root.querySelectorAll<HTMLElement>('[data-orbit-node]')];
    if (!stage || !hub || nodes.length < 2) return;
    const picks = nodes.map((n) => n.querySelector<HTMLButtonElement>('[data-orbit-pick]'));
    if (picks.some((p) => !p)) return;
    const hubIcon = hub.querySelector<HTMLElement>('[data-orbit-hub-icon]');
    const hubName = hub.querySelector<HTMLElement>('[data-orbit-hub-name]');
    const hubText = hub.querySelector<HTMLElement>('[data-orbit-hub-text]');
    const hubBadge = hub.querySelector<HTMLElement>('[data-orbit-hub-badge]');
    const pause = root.querySelector<HTMLButtonElement>('[data-orbit-pause]');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const wide = matchMedia('(min-width: 768px)');
    const root2 = document.documentElement;
    let now = 0, timer = 0, paused = false, hover = false, focus = false, seen = false;

    // The ring and the lines, in the stage's own square.
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'orbit-lines');
    svg.setAttribute('viewBox', `0 0 ${VIEW} ${VIEW}`);
    svg.setAttribute('aria-hidden', 'true');
    const ring = document.createElementNS(SVG, 'circle');
    ring.setAttribute('class', 'orbit-ring');
    for (const [k, v] of [['cx', VIEW / 2], ['cy', VIEW / 2], ['r', RING]] as const) ring.setAttribute(k, String(v));
    svg.append(ring);
    const lines = nodes.map((_, i) => {
      const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
      const x = VIEW / 2 + Math.cos(a) * RING, y = VIEW / 2 + Math.sin(a) * RING;
      const l = document.createElementNS(SVG, 'line');
      l.setAttribute('class', 'orbit-line');
      for (const [k, v] of [['x1', VIEW / 2], ['y1', VIEW / 2], ['x2', x], ['y2', y]] as const) l.setAttribute(k, v.toFixed(1));
      svg.append(l);
      return { l, x: (x / VIEW) * 100, y: (y / VIEW) * 100 };
    });
    stage.prepend(svg);

    const place = () => nodes.forEach((n, i) => {
      n.style.left = wide.matches ? `${lines[i].x.toFixed(3)}%` : '';
      n.style.top = wide.matches ? `${lines[i].y.toFixed(3)}%` : '';
    });

    const iconClass = (n: HTMLElement) => [...(n.querySelector('[data-orbit-icon]')?.classList ?? [])].find((c) => c.startsWith('ph-')) ?? '';

    const show = (i: number) => {
      now = i;
      nodes.forEach((n, k) => {
        const on = k === i;
        picks[k]!.classList.toggle('is-active', on);
        picks[k]!.setAttribute('aria-pressed', String(on));
        n.querySelectorAll('[data-orbit-mark], [data-orbit-name]').forEach((m) => m.classList.toggle('is-active', on));
        lines[k].l.classList.toggle('is-active', on);
      });
      const n = nodes[i];
      if (hubIcon) {
        [...hubIcon.classList].filter((c) => c.startsWith('ph-')).forEach((c) => hubIcon.classList.remove(c));
        const c = iconClass(n);
        if (c) hubIcon.classList.add(c);
      }
      if (hubName) hubName.textContent = n.querySelector('[data-orbit-name]')?.textContent?.trim() ?? '';
      if (hubText) hubText.textContent = n.querySelector('[data-orbit-text]')?.textContent?.trim() ?? '';
      if (hubBadge) {
        const b = n.querySelector('[data-orbit-badge]')?.textContent?.trim() ?? '';
        hubBadge.textContent = b;
        hubBadge.classList.toggle('is-active', !!b);
      }
      if (!calm.matches) [...hub.children].forEach((c) => c.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease' }));
    };

    const schedule = () => {
      clearTimeout(timer);
      if (calm.matches || paused || hover || focus || !seen || document.hidden) return;
      timer = window.setTimeout(() => { show((now + 1) % nodes.length); schedule(); }, TIME);
    };

    picks.forEach((p, i) => p!.addEventListener('click', () => {
      hub.setAttribute('aria-live', 'polite'); // a visitor's own pick is announced; the turns are not
      show(i);
      schedule();
    }));
    stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
    stage.addEventListener('pointerleave', () => { hover = false; schedule(); });
    stage.addEventListener('focusin', (e) => {
      const t = e.target as HTMLElement;
      focus = !root2.classList.contains('is-pointer') && t.matches(':focus-visible');
      schedule();
    });
    stage.addEventListener('focusout', (e) => { if (!stage.contains(e.relatedTarget as Node | null)) { focus = false; schedule(); } });
    document.addEventListener('visibilitychange', schedule);

    if (pause) {
      const icon = pause.querySelector('i');
      // In Webflow the labels sit on the [data-orbit] root (C | Icon Button can't carry them).
      const label = (on: boolean) => (on ? pause.dataset.labelPlay ?? root.dataset.labelPlay : pause.dataset.labelPause ?? root.dataset.labelPause) || pause.getAttribute('aria-label') || '';
      const render = () => {
        pause.setAttribute('aria-label', label(paused));
        icon?.classList.toggle('ph-pause', !paused);
        icon?.classList.toggle('ph-play', paused);
        pause.style.display = calm.matches ? 'none' : '';
      };
      pause.addEventListener('click', () => { paused = !paused; render(); schedule(); });
      calm.addEventListener('change', render);
      render();
    }

    new IntersectionObserver(([e]) => { seen = e.isIntersecting; schedule(); }, { threshold: 0.3 }).observe(stage);
    wide.addEventListener('change', place);
    calm.addEventListener('change', schedule);
    place();
    show(Math.max(0, picks.findIndex((p) => p!.classList.contains('is-active'))));
  });
}
