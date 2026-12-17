// Tabs ([data-tabs]): a row of tabs ([data-tab], role tab) and their panels
// ([data-tab-panel], role tabpanel), matched by order.
//   [data-tab-fill]  inside each tab: the time left, filling the open pill
// From 992px up the tabs turn every eight seconds, as Who we serve does
// (teams.ts); picking one opens it and starts its time again, and the turns
// go on from there. Mouse and keyboard never pause them; off screen or a
// hidden tab do. Below 992px a tab opens only when picked. Nothing turns by
// itself for reduced motion. Arrow keys, Home and End move between the tabs
// (and open them), as a tab list should; only the open tab is in the Tab
// order, and the closed panels are inert. On a narrow screen the row of tabs
// scrolls sideways, and the open tab is scrolled into view within it.
const TIME = 8000;

export function initTabs() {
  document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-tab]'));
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-tab-panel]'));
    if (tabs.length < 2 || tabs.length !== panels.length) return;
    const strip = tabs[0].closest<HTMLElement>('[role="tablist"]')?.parentElement ?? null;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const wide = matchMedia('(min-width: 992px)');
    const holds = new Set<string>();
    let now = Math.max(0, tabs.findIndex((t) => t.classList.contains('is-active')));
    let wants = false, bar: Animation | null = null;
    const decide = () => { wants = !calm.matches && wide.matches; };

    const play = () => { if (bar) { if (wants && !holds.size) bar.play(); else bar.pause(); } };
    // Scroll the row of tabs, never the page, so a tab and its focus ring
    // (12px round it) are in view: centred after a pick, at once on focus.
    const reveal = (t: HTMLElement, instant = false) => {
      if (!strip || strip.scrollWidth <= strip.clientWidth) return;
      const s = strip.getBoundingClientRect(), r = t.getBoundingClientRect(), room = 12;
      if (r.left >= s.left + room && r.right <= s.right - room) return;
      strip.scrollTo({ left: strip.scrollLeft + r.left - s.left - (s.width - r.width) / 2, behavior: instant || calm.matches ? 'auto' : 'smooth' });
    };
    const show = (i: number) => {
      now = i;
      tabs.forEach((t, k) => {
        t.classList.toggle('is-active', k === i);
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
      });
      panels.forEach((p, k) => { p.classList.toggle('is-active', k === i); p.inert = k !== i; });
      bar?.cancel();
      const fill = tabs[i].querySelector<HTMLElement>('[data-tab-fill]');
      bar = fill && wants ? fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: TIME }) : null;
      if (bar) bar.onfinish = () => show((now + 1) % tabs.length);
      play();
      reveal(tabs[i]);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('focus', () => reveal(t, true));
      t.addEventListener('keydown', (e) => {
        const n = tabs.length;
        const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        show(to);
        tabs[to].focus();
      });
    });
    const hold = (why: string, on: boolean) => { if (on) holds.add(why); else holds.delete(why); play(); };
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    // A panel with data-tab-hold holds a demo: no turn while the mouse is over it, focus is in it,
    // or for 12 s after someone uses it.
    panels.forEach((p) => {
      if (!p.hasAttribute('data-tab-hold')) return;
      let t = 0;
      const used = () => { hold('use', true); clearTimeout(t); t = window.setTimeout(() => hold('use', false), 12000); };
      p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold('over', true); });
      p.addEventListener('pointerleave', () => hold('over', false));
      p.addEventListener('focusin', () => hold('focus', true));
      p.addEventListener('focusout', (e) => { if (!p.contains(e.relatedTarget as Node)) hold('focus', false); });
      p.addEventListener('pointerdown', used);
      p.addEventListener('keydown', used);
    });
    new IntersectionObserver(([e]) => hold('away', e.intersectionRatio < 0.4), { threshold: [0, 0.4, 1] }).observe(root);
    for (const m of [calm, wide]) m.addEventListener('change', () => { decide(); show(now); });
    decide();
    show(now);
  });
}
