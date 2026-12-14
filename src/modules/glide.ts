// Glide to an element so its top lands a gap under whatever covers the top
// of the screen: the nav (--nav-bottom, from nav.ts), and any sticky strip
// passed in `under`. The nav changes on the way (its strip hides going down
// and comes back going up, the pill widens past half a screen), so the
// glide aims again on every frame and ends in the right place: no
// correction afterwards, no snap. Scrolling or a key gives the page back.
// Used by the style guide's sections and Home's challenges. Bundled into
// both index.js and style-guide.js; getLenis() reads the one instance
// index.js made (lenis-instance.ts).
import { getLenis } from './lenis-instance';

let chase = 0;
const release = () => { cancelAnimationFrame(chase); chase = 0; };
for (const t of ['wheel', 'touchstart', 'keydown']) window.addEventListener(t, release, { passive: true });

const navBottom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-bottom')) || 0;

export function glideTo(target: HTMLElement, { gap = 1.5, under = null as HTMLElement | null, glide = true } = {}) {
  const cover = () => Math.max(navBottom(), under && getComputedStyle(under).flexDirection === 'row' ? under.getBoundingClientRect().bottom : 0);
  const off = () => target.getBoundingClientRect().top - cover() - gap * parseFloat(getComputedStyle(document.body).fontSize);
  release();
  const lenis = getLenis();
  // No Lenis (touch, reduced motion): jump, then follow the nav while it
  // changes (0.4s), or the target ends too low. Only onwards, never back:
  // a step back turns the nav's strip round, and the two chase each other.
  if (!lenis) {
    const start = performance.now();
    const first = off();
    const way = Math.sign(first);
    window.scrollBy({ top: first, behavior: 'instant' });
    const follow = () => {
      const d = off();
      if (d * way >= 0.5) window.scrollBy({ top: d, behavior: 'instant' });
      chase = performance.now() - start < 800 ? requestAnimationFrame(follow) : 0;
    };
    follow();
    return;
  }
  const t0 = performance.now();
  let still = 0;
  const step = () => {
    const d = off();
    still = Math.abs(d) < 0.5 ? still + 1 : 0;
    // A long way is a quick glide (lerp), and never longer than 2.5s.
    lenis.scrollTo(window.scrollY + d, glide ? { lerp: 0.16, force: true } : { immediate: true, force: true });
    if (still < 12 && performance.now() - t0 < 2500) chase = requestAnimationFrame(step); else chase = 0;
  };
  step();
}
