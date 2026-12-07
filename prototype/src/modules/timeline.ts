// Timeline ([data-timeline]): the section sticks while its steps pass, one
// step per 60% of a screen of scrolling (the CSS height reads
// --timeline-steps, written here). The first step is the intro; the others
// are the CMS milestones, each with data-timeline-year (not data-year: the footer writes the current year into those). The year buttons are made
// here from the milestones ([data-timeline-years]); a button glides to its
// step. Without this script only the intro shows.
import { lenis } from './smooth-scroll';

export function initTimeline() {
  document.querySelectorAll<HTMLElement>('[data-timeline]').forEach((section) => {
    const steps = [...section.querySelectorAll<HTMLElement>('[data-timeline-step]')];
    const row = section.querySelector<HTMLElement>('[data-timeline-years]');
    const sticky = section.firstElementChild as HTMLElement | null;
    if (steps.length < 2 || !sticky || section.dataset.ready) return;
    section.dataset.ready = 'true';
    section.style.setProperty('--timeline-steps', String(steps.length));
    let at = -1;

    const buttons = steps.map((step, i) => {
      if (!step.dataset.timelineYear || !row) return null;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'timeline-year mono-text';
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="timeline-year-dot" aria-hidden="true"></span>';
      b.append(step.dataset.timelineYear);
      b.addEventListener('click', () => go(i));
      row.append(b);
      return b;
    });

    const room = () => section.offsetHeight - sticky.offsetHeight;
    const show = (i: number) => {
      if (i === at) return;
      at = i;
      steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      buttons.forEach((b, n) => { if (!b) return; b.classList.toggle('is-active', n === i); b.setAttribute('aria-pressed', String(n === i)); });
    };
    const read = () => {
      const r = room();
      const done = r > 0 ? Math.min(1, Math.max(0, -section.getBoundingClientRect().top / r)) : 0;
      show(Math.round(done * (steps.length - 1)));
    };
    const go = (i: number) => {
      const y = section.getBoundingClientRect().top + window.scrollY + (room() * i) / (steps.length - 1) + 1;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (lenis) lenis.scrollTo(y, { immediate: still, force: true });
      else window.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
      show(i);
    };

    // Hidden steps would load their photos only when shown: load them all
    // once the section is a screen away.
    const near = new IntersectionObserver((seen) => {
      if (!seen.some((e) => e.isIntersecting)) return;
      section.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
      near.disconnect();
    }, { rootMargin: '100% 0px' });
    near.observe(section);

    let queued = false;
    const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; read(); }); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    read();
  });
}
