// A lesson's tabs ([data-lesson-tabs], on the same element as data-tabs;
// tabs.ts opens the panels). After a pick:
//   - a video playing in the panel that closed is paused (YouTube's own
//     message; its address needs enablejsapi=1);
//   - on a phone with many tabs, where the panel would open out of sight below
//     them, the page scrolls to it.
// Arrow keys only move between the tabs, so they never scroll the page.
import { getLenis } from './lenis-instance';

export function initLessonTabs() {
  document.querySelectorAll<HTMLElement>('[data-lesson-tabs]').forEach((root) => {
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-tab-panel]'));
    root.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((tab, i) => tab.addEventListener('click', () => {
      panels.forEach((p, k) => {
        if (k !== i) p.querySelectorAll('iframe').forEach((f) => f.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":[]}', 'https://www.youtube.com'));
      });
      const panel = panels[i];
      if (!panel || panel.getBoundingClientRect().top < innerHeight * 0.7) return;
      const header = document.querySelector<HTMLElement>('[data-nav-bar]')?.offsetHeight ?? 0;
      const top = panel.getBoundingClientRect().top + scrollY - header - 16;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(top);
      else scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
  });
}
