// Steps ([data-steps]): How it works on Integrations. Once half the row is in
// view, the steps light in turn: the number turns yellow (is-active on
// [data-step-number]) and its line fills ([data-step-fill], a CSS transition).
// With reduced motion every step is lit at once. The first step is lit in
// the markup, so the row reads right without the script (and in Webflow's
// canvas). Forms with data-steps are Book a Demo's (demo-steps.ts), not ours.
const GAP = 1100;

export function initSteps() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLElement>('[data-steps]:not(form)').forEach((row) => {
    const steps = [...row.querySelectorAll<HTMLElement>('[data-step]')];
    if (!steps.length) return;
    // The marks can sit on the step itself (a Picture Point) or inside it (a Step).
    const marks = (s: HTMLElement, sel: string) => [s, ...s.querySelectorAll<HTMLElement>(sel)].filter((el) => el.matches(sel));
    const light = (i: number) => {
      marks(steps[i], '[data-step-number], [data-step-fill]').forEach((el) => el.classList.add('is-active'));
    };
    if (calm) { steps.forEach((_, i) => light(i)); return; }
    steps.forEach((s, i) => { if (i) marks(s, '[data-step-number]').forEach((el) => el.classList.remove('is-active')); });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      steps.forEach((_, i) => setTimeout(() => light(i), 200 + i * GAP));
    }, { threshold: 0.5 });
    io.observe(row);
  });
}
