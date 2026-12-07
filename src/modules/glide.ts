// Glide to an element so its top lands a gap under whatever covers the top
// of the screen: the nav (--nav-bottom, written by the nav module once it is
// ported; 0 until then), and any sticky strip passed in `under`. The nav
// changes on the way, so the glide aims again on every frame and ends in
// the right place: no correction afterwards, no snap. Scrolling or a key
// gives the page back.
// The prototype drives this through Lenis; Lenis is not in this bundle yet,
// so each frame closes a share of the distance itself (the same 0.16).
// When smooth scrolling is ported, use lenis.scrollTo here as the prototype does.
let chase = 0;
const release = () => { cancelAnimationFrame(chase); chase = 0; };
for (const t of ['wheel', 'touchstart', 'keydown']) window.addEventListener(t, release, { passive: true });

const navBottom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-bottom')) || 0;

export function glideTo(target: HTMLElement, { gap = 1.5, under = null as HTMLElement | null, glide = true } = {}) {
  const cover = () => Math.max(navBottom(), under && getComputedStyle(under).flexDirection === 'row' ? under.getBoundingClientRect().bottom : 0);
  const off = () => target.getBoundingClientRect().top - cover() - gap * parseFloat(getComputedStyle(document.body).fontSize);
  release();
  if (!glide || matchMedia('(prefers-reduced-motion: reduce)').matches) { window.scrollBy(0, off()); return; }
  const t0 = performance.now();
  let still = 0;
  const step = () => {
    const d = off();
    still = Math.abs(d) < 0.5 ? still + 1 : 0;
    window.scrollTo(0, window.scrollY + (Math.abs(d) < 1 ? d : d * 0.16));
    if (still < 12 && performance.now() - t0 < 2500) chase = requestAnimationFrame(step); else chase = 0;
  };
  step();
}
