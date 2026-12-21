// Scroll Scene ([data-scroll-scene]): /ascend-discovery/'s pinned scenes.
// The section is a tall track; its stage sticks while the track goes by, and
// the part of the track scrolled so far picks the active step. The script
// only moves things: it sets is-active on that step and a camera on the
// section (CSS custom properties the frames read), so the pictures glide,
// tilt and zoom by CSS transitions. Every word and picture is in the markup.
//
// Per step ([data-scene-step]), from its props:
//   data-scene-tilt="true"   the picture leans back
//   data-scene-zoom="true"   the camera centres and enlarges the highlight
//   data-scene-low="true"    the picture sits low under a hero heading
//   [data-scene-mark]        the highlight: data-left, data-top, data-width,
//                            data-height in % of the picture (also placed
//                            by this script, as style needs numbers)
// Webflow publishes a switch as "True" or "False" (capitalised; the
// prototype wrote lowercase): only "true", in any case, counts.
//
// Pinned only from 768px wide and 560px tall, without reduced motion. Else
// (and without the script, and on the Designer canvas) every step is a
// plain block with its caption and picture. Steps may sit in a Webflow slot
// div (display: contents): nothing here reads or sizes an item's parent.
import { getLenis } from './lenis-instance';

type Camera = { x: number; y: number; s: number; rx: number; ry: number; zoomed: boolean };

const on = (el: Element, name: string) => el.getAttribute(name)?.toLowerCase() === 'true';
const num = (el: Element, name: string) => parseFloat(el.getAttribute(name) ?? '') || 0;

export function initScrollScene() {
  document.querySelectorAll<HTMLElement>('[data-scroll-scene]').forEach((scene) => {
    const track = scene.querySelector<HTMLElement>('[data-scroll-scene-track]');
    const steps = [...scene.querySelectorAll<HTMLElement>('[data-scene-step]')];
    if (!track || !steps.length) return;

    // Highlights: place each box from its numbers (all widths, also stacked).
    scene.querySelectorAll<HTMLElement>('[data-scene-mark]').forEach((m) => {
      m.style.left = `${num(m, 'data-left')}%`;
      m.style.top = `${num(m, 'data-top')}%`;
      m.style.width = `${num(m, 'data-width')}%`;
      m.style.height = `${num(m, 'data-height')}%`;
    });

    const camera = (step: HTMLElement): Camera => {
      const c: Camera = { x: 0, y: 0, s: 1, rx: 0, ry: 0, zoomed: false };
      const tilt = on(step, 'data-scene-tilt');
      const mark = step.querySelector<HTMLElement>('[data-scene-mark]');
      if (on(step, 'data-scene-zoom') && mark) {
        const l = num(mark, 'data-left'), t = num(mark, 'data-top');
        const w = num(mark, 'data-width'), h = num(mark, 'data-height');
        c.s = Math.min(2.2, 0.62 / Math.max(w / 100, h / 100, 0.05));
        c.x = (50 - (l + w / 2)) * c.s;
        c.y = (50 - (t + h / 2)) * c.s;
        c.zoomed = true;
        if (tilt) { c.rx = 4; c.ry = -3; }
      } else if (tilt) {
        c.s = 0.88; c.rx = 10; c.ry = -14;
      }
      // Low: smaller, and its top just under the step's caption (measured,
      // as the heading's height changes with the width and the words).
      const cap = step.querySelector<HTMLElement>('[data-scene-caption]');
      const pic = step.querySelector<HTMLElement>('[data-scene-frame]');
      if (on(step, 'data-scene-low') && cap && pic && pic.offsetHeight) {
        c.s *= 0.82;
        const h = pic.offsetHeight;
        const ty = cap.offsetTop + cap.offsetHeight + 56 - (pic.offsetTop + h / 2) + (c.s * h) / 2;
        c.y += (ty / h) * 100;
      }
      return c;
    };

    const media = matchMedia('(min-width: 768px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
    let pinned = false, active = -1, frame = 0;

    const set = (i: number) => {
      if (i === active) return;
      active = i;
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      const c = camera(steps[i]);
      scene.style.setProperty('--scene-x', `${c.x}%`);
      scene.style.setProperty('--scene-y', `${c.y}%`);
      scene.style.setProperty('--scene-s', String(c.s));
      scene.style.setProperty('--scene-rx', `${c.rx}deg`);
      scene.style.setProperty('--scene-ry', `${c.ry}deg`);
      scene.classList.toggle('is-zoomed', c.zoomed);
    };

    const pin = (yes: boolean) => {
      if (yes === pinned) return;
      pinned = yes;
      scene.classList.toggle('is-pinned', yes);
      if (yes) scene.style.setProperty('--scene-steps', String(steps.length));
      else {
        active = -1;
        steps.forEach((s) => s.classList.remove('is-active'));
        scene.classList.remove('is-zoomed');
        ['--scene-steps', '--scene-x', '--scene-y', '--scene-s', '--scene-rx', '--scene-ry'].forEach((p) => scene.style.removeProperty(p));
      }
    };

    // Where in the track each step is centred, for keyboard focus.
    const stepY = (i: number) => {
      const r = track.getBoundingClientRect();
      const run = r.height - innerHeight;
      return scrollY + r.top + ((i + 0.5) / steps.length) * run;
    };

    const read = () => {
      frame = 0;
      pin(media.matches);
      if (!pinned) return;
      const r = track.getBoundingClientRect();
      const run = r.height - innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      set(Math.min(steps.length - 1, Math.floor(p * steps.length)));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(read); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', () => { active = -1; ask(); });
    media.addEventListener('change', ask);

    // A button or link in a step that is not in view gets the keyboard
    // focus: bring its step into view first, so nothing focused is unseen.
    scene.addEventListener('focusin', (e) => {
      if (!pinned) return;
      const i = steps.findIndex((s) => s.contains(e.target as Node));
      if (i < 0 || i === active) return;
      const y = stepY(i);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { immediate: true }); else scrollTo({ top: y, behavior: 'instant' });
      read();
    });

    read();
  });
}
