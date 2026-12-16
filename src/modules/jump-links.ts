// Jump links ([data-jump]): in-page links inside it (a Demo Library Hero's
// contents list and its "Start Your Tour" button) glide their target to just
// under the nav. The browser's own jump aims once, before the nav changes
// height on the way, and lands the row under the nav (glide.ts).
// The links and their targets stay in Webflow: the link is the Jump Link's
// Link property, the target the row's Anchor ID. This only moves the page.
import { glideTo } from './glide';

export function initJumpLinks() {
  document.querySelectorAll<HTMLElement>('[data-jump]').forEach((box) => {
    box.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || a.hash.length < 2) return;
      const to = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!to) return;
      e.preventDefault();
      e.stopPropagation(); // webflow.js scrolls to in-page links by itself
      history.replaceState(history.state, '', a.hash); // Back leaves the page, not the anchor
      // Tab goes on from the row, as after a normal jump; no ring on it.
      if (!to.hasAttribute('tabindex')) to.tabIndex = -1;
      to.style.outline = 'none';
      to.focus({ preventScroll: true });
      glideTo(to);
    });
  });
}
