// Timeline ([data-timeline]): the section sticks while its steps pass, one
// step per 60% of a screen of scrolling. Its height in Webflow is a calc()
// that reads --timeline-steps, written here. The first step is the intro;
// the others are the CMS milestones (Timeline Steps), each a
// [data-timeline-step] in the Steps slot.
//
// The year buttons are not made here. They are a second Collection List of
// the same CMS items in the Years slot ([data-timeline-years]), bound to the
// Year field, so an editor sees and changes them in Webflow (PROJECT-RULES
// §2). Both lists sort by Order, so button n belongs to milestone n, which
// is step n + 1 (the intro has no button). This script only adds the clicks
// and the state: is-active, aria-pressed and the yellow line's width.
import { getLenis } from './lenis-instance';

export function initTimeline() {
  document.querySelectorAll<HTMLElement>('[data-timeline]').forEach((section) => {
    const steps = [...section.querySelectorAll<HTMLElement>('[data-timeline-step]')];
    const sticky = section.querySelector<HTMLElement>('.timeline-sticky') ?? (section.firstElementChild as HTMLElement | null);
    if (steps.length < 2 || !sticky || section.dataset.ready) return;
    section.dataset.ready = 'true';
    section.style.setProperty('--timeline-steps', String(steps.length));
    let at = -1;

    const yearButtons = [...section.querySelectorAll<HTMLButtonElement>('[data-timeline-years] [data-timeline-year]')];
    // buttons[i] is the button of steps[i]; the intro (step 0) has none.
    const buttons: (HTMLButtonElement | null)[] = steps.map((_, i) => (i === 0 ? null : yearButtons[i - 1] ?? null));
    buttons.forEach((b, i) => b?.addEventListener('click', () => go(i)));

    const room = () => section.offsetHeight - sticky.offsetHeight;
    const show = (i: number) => {
      if (i === at) return;
      at = i;
      steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      buttons.forEach((b, n) => {
        if (!b) return;
        b.classList.toggle('is-active', n === i);
        b.setAttribute('aria-pressed', String(n === i));
      });
    };
    // The yellow line ([data-timeline-fill]) runs from the row's left edge to
    // the middle of each year as its step comes, following the scroll.
    const fill = section.querySelector<HTMLElement>('[data-timeline-fill]');
    const paint = (pos: number) => {
      if (!fill?.parentElement) return;
      const left = fill.parentElement.getBoundingClientRect().left;
      const mids = [0, ...buttons.slice(1).map((b) => {
        if (!b) return 0;
        const r = b.getBoundingClientRect();
        return r.left + r.width / 2 - left;
      })];
      const k = Math.min(Math.floor(pos), mids.length - 1);
      const t = pos - k;
      const x = k >= mids.length - 1 ? mids[mids.length - 1] : mids[k] + (mids[k + 1] - mids[k]) * t;
      fill.style.width = `${Math.max(0, x)}px`;
    };
    const read = () => {
      const r = room();
      const done = r > 0 ? Math.min(1, Math.max(0, -section.getBoundingClientRect().top / r)) : 0;
      show(Math.round(done * (steps.length - 1)));
      // A step opens halfway between two points: the line meets its year then.
      const pos = done * (steps.length - 1);
      paint(Math.min(steps.length - 1, pos <= 0.5 ? pos * 2 : pos + 0.5));
    };
    const go = (i: number) => {
      const y = section.getBoundingClientRect().top + window.scrollY + (room() * i) / (steps.length - 1) + 1;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const lenis = getLenis();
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
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; read(); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    read();
  });
}
