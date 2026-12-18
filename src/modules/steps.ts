// Steps ([data-steps]): How it works on Integrations. Once half the row is in
// view, the steps light in turn: the number turns yellow (is-active on
// [data-step-number]) and its line fills ([data-step-fill], a CSS transition).
// With reduced motion every step is lit at once. The first step is lit in
// the markup, so the row reads right without the script (and in Webflow's
// canvas). Forms with data-steps are Book a Demo's (demo-steps.ts), not ours.
//
// A row with data-steps-rotate (Picture Points) lights one step at a time
// instead and takes turns while it is in view: the step, its line and its
// picture ([data-step-picture]) are active, the others not. A pointer over
// the row or focus inside it holds the turn. With reduced motion the first
// step stays on (its picture shows) and nothing turns. A click (or Enter or
// Space) on a step shows it; links inside a step keep working.
const GAP = 1100;
const TURN = 6000;

export function initSteps() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLElement>('[data-steps]:not(form)').forEach((row) => {
    const steps = [...row.querySelectorAll<HTMLElement>('[data-step]')];
    if (!steps.length) return;
    // The marks can sit on the step itself (a Picture Point) or inside it (a Step).
    const marks = (s: HTMLElement, sel: string) => [s, ...s.querySelectorAll<HTMLElement>(sel)].filter((el) => el.matches(sel));
    const MARKS = '[data-step-number], [data-step-fill], [data-step-picture]';
    const light = (i: number) => {
      marks(steps[i], MARKS).forEach((el) => el.classList.add('is-active'));
    };

    if (row.hasAttribute('data-steps-rotate')) {
      const show = (i: number) => steps.forEach((s, n) => marks(s, MARKS).forEach((el) => el.classList.toggle('is-active', n === i)));
      show(0);
      if (steps.length < 2) return;
      let at = 0;
      let timer = 0;
      let seen = false;
      let held = false;
      const stop = () => { clearTimeout(timer); timer = 0; };
      const go = () => {
        stop();
        if (calm || !seen || held) return;
        timer = window.setTimeout(() => { at = (at + 1) % steps.length; show(at); go(); }, TURN);
      };
      const hold = (on: boolean) => { held = on; go(); };
      steps.forEach((s, n) => {
        s.tabIndex = 0;
        const pick = (e: Event) => {
          if ((e.target as HTMLElement).closest('a, button')) return;
          if (e instanceof KeyboardEvent) { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
          at = n; show(n); go();
        };
        s.addEventListener('click', pick);
        s.addEventListener('keydown', pick);
      });
      row.addEventListener('pointerenter', () => hold(true));
      row.addEventListener('pointerleave', () => hold(row.contains(document.activeElement)));
      row.addEventListener('focusin', () => hold(true));
      row.addEventListener('focusout', (e) => { if (!row.contains(e.relatedTarget as Node | null)) hold(row.matches(':hover')); });
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: 0.5 }).observe(row);
      return;
    }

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
