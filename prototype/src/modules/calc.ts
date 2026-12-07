// Damage calculator ([data-calc]): what a fleet could bill each year for
// damage nobody spotted: returns a month × 12 × the share of returns with
// unbilled damage × the average repair.
//   [data-calc-returns]  the range input (form-controls.ts draws the slider)
//   [data-calc-rate]     the % field, [data-calc-cost] the $ field (number
//                        fields, form-controls.ts)
//   [data-calc-total]    the yearly sum: it counts to each new value
//   [data-calc-say]      a quiet live region: the sum, once the visitor stops
// The form never sends: Enter in a field only updates the sum. The counting
// is skipped for reduced motion.
const COUNT = 450; // ms

export function initCalc() {
  document.querySelectorAll<HTMLElement>('[data-calc]').forEach((root) => {
    const returns = root.querySelector<HTMLInputElement>('[data-calc-returns]');
    const rate = root.querySelector<HTMLInputElement>('[data-calc-rate]');
    const cost = root.querySelector<HTMLInputElement>('[data-calc-cost]');
    const total = root.querySelector<HTMLElement>('[data-calc-total]');
    const say = root.querySelector<HTMLElement>('[data-calc-say]');
    if (!returns || !rate || !cost || !total) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const num = (i: HTMLInputElement) => { const v = parseFloat(i.value.replace(/[^\d.]/g, '')); return Number.isFinite(v) ? v : 0; };
    const money = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;
    let shown = num(returns) * 12 * (num(rate) / 100) * num(cost);
    let frame = 0, quiet = 0;

    const update = () => {
      const target = num(returns) * 12 * (num(rate) / 100) * num(cost);
      cancelAnimationFrame(frame);
      clearTimeout(quiet);
      if (say) quiet = window.setTimeout(() => { say.textContent = `Damage you could bill each year: ${money(target)}`; }, 700);
      if (calm.matches) { shown = target; total.textContent = money(target); return; }
      const from = shown, t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / COUNT), e = 1 - (1 - k) ** 3;
        shown = from + (target - from) * e;
        total.textContent = money(shown);
        if (k < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    for (const i of [returns, rate, cost]) i.addEventListener('input', update);
    root.querySelector('form')?.addEventListener('submit', (e) => { e.preventDefault(); update(); });
    total.textContent = money(shown);
  });
}
