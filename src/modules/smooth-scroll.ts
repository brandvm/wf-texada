// Lenis: smooth scrolling that keeps up with the hand. From the template's
// recipe (recipes/smooth-scroll), without GSAP until a page needs it.
//   - lerp 0.2: a wheel tick comes to rest in about half a second. The
//     library's 0.1 takes twice as long and feels slow.
//   - The distance per tick is the browser's own (wheelMultiplier 1).
//   - Touch stays native: phones and tablets scroll as they always do.
//   - Off with reduced motion, in the Designer canvas and in the Editor.
//   - autoRaf is Lenis's own frame loop. It stops when nothing moves, so a
//     still page costs nothing. Don't write one here: after a pause the first
//     frame counts the whole pause as time passed, and the page jumps.
//   - Lenis watches <html> for a new page height, but webflow.css gives <html>
//     height: 100%, so it never changes size. Body does: watch it too, or the
//     page stops short once lazy images have made it longer. Only the
//     dimensions: lenis.resize() would also end a scroll that is under way.
// Read the instance with getLenis() (lenis-instance.ts): it is null when off,
// and the same object in index.js and style-guide.js.
import Lenis from 'lenis';
import { getLenis, setLenis } from './lenis-instance';

export function initSmoothScroll(): Lenis | null {
  const had = getLenis();
  if (had) return had;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return null;
  if (document.documentElement.classList.contains('wf-design-mode') || document.querySelector('.w-editor')) return null;
  const lenis = new Lenis({ lerp: 0.2, wheelMultiplier: 1, allowNestedScroll: true, autoRaf: true });
  setLenis(lenis);
  new ResizeObserver(() => lenis.dimensions.resize()).observe(document.body);
  return lenis;
}
