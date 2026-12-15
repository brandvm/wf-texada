// Feature Rows ([data-feature-rows]): a product's modules, one Feature Row
// each ([data-feature-row], with an id), and a strip of tabs that sticks
// under the nav ([data-feature-tabs]; its links point at the rows' ids).
//   [data-feature-tab]   a tab: lit (Is Active) while its row holds the middle
//                        of the space below the strip
//   [data-feature-fill]  its bar: how far that middle line has gone through
//                        the row, so it fills as the row goes by
// On a phone the strip scrolls sideways when its tabs don't fit; the lit tab
// is kept in view.
// A click glides to the row, landing under the strip (glide.ts), and
// Webflow's own anchor scroll is kept out. In a style
// guide demo a click only lights the tab. Nothing waits on a timer, so
// reduced motion changes nothing but the glide, which jumps.
import { glideTo } from './glide';

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function initFeatureTabs() {
  document.querySelectorAll<HTMLElement>('[data-feature-rows]').forEach((root) => {
    const bar = root.querySelector<HTMLElement>('[data-feature-tabs]');
    const tabs = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-feature-tab]'));
    const rows = tabs.map((t) => document.getElementById(decodeURIComponent(t.hash.slice(1))));
    if (!bar || !tabs.length || rows.some((r) => !r)) return;
    const fills = tabs.map((t) => t.querySelector<HTMLElement>('[data-feature-fill]'));
    const demo = !!root.closest('[data-sg-demo], .sg-preview');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let now = -1, frame = 0;
    // On a phone the strip scrolls sideways: bring a tab to its middle.
    const show = (t: HTMLElement, instant = false) => {
      if (bar.scrollWidth <= bar.clientWidth + 1) return;
      const b = bar.getBoundingClientRect(), r = t.getBoundingClientRect();
      bar.scrollTo({ left: bar.scrollLeft + r.left - b.left - (b.width - r.width) / 2, behavior: instant || calm.matches ? 'auto' : 'smooth' });
    };

    const light = (i: number) => {
      if (i === now) return;
      now = i;
      tabs.forEach((t, k) => {
        t.classList.toggle('is-active', k === i);
        if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
      });
      show(tabs[i]);
    };
    const draw = () => {
      frame = 0;
      if (demo) return;
      const mid = (bar.getBoundingClientRect().bottom + innerHeight) / 2;
      let i = 0;
      rows.forEach((r, k) => { if (r!.getBoundingClientRect().top <= mid) i = k; });
      const r = rows[i]!.getBoundingClientRect();
      const p = clamp((mid - r.top) / r.height);
      light(i);
      fills.forEach((f, k) => { if (f) f.style.transform = `scaleX(${k === i ? p.toFixed(4) : 0})`; });
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };

    tabs.forEach((t, k) => t.addEventListener('click', (e) => {
      e.preventDefault();
      // Webflow's own anchor scroll (on document) would land the row behind
      // the nav and the strip, and win over the glide.
      e.stopPropagation();
      if (demo) { light(k); return; }
      glideTo(rows[k]!, { under: bar, gap: 2, glide: !calm.matches });
    }));
    bar.addEventListener('focusin', (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>('[data-feature-tab]'); if (t) show(t, true); });
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    if (demo) light(0); else draw();
  });
}
