// Calculator ([data-calc]): a yearly sum that is the product of its fields,
// each times its own factor. Two uses share it:
//   Home, damage: returns a month × 12 × share with damage % × repair cost
//   Rental, idle units: units × daily rate × utilization gain % × 365
// Each field is an input with [data-calc-in]; data-calc-scale is its factor
// (12, 365, 0.01 for a percentage; 1 when absent). The older hooks still
// work: [data-calc-returns] × 12, [data-calc-rate] × 0.01, [data-calc-cost].
//   [data-calc-total]    the yearly sum: it counts to each new value
//   [data-calc-say]      a quiet live region: the label and the sum, once the
//                        visitor stops ([data-calc-label] gives the words)
// Sliders and number fields are drawn by form-controls.ts. The form never
// sends: Enter in a field only updates the sum. The counting is skipped for
// reduced motion.
const COUNT = 450; // ms
const OLD: [string, number][] = [['[data-calc-returns]', 12], ['[data-calc-rate]', 0.01], ['[data-calc-cost]', 1]];

export function initCalc() {
  document.querySelectorAll<HTMLElement>('[data-calc]').forEach((root) => {
    const fields: [HTMLInputElement, number][] = [];
    root.querySelectorAll<HTMLInputElement>('[data-calc-in]').forEach((i) => fields.push([i, parseFloat(i.dataset.calcScale ?? '1') || 1]));
    if (!fields.length) for (const [sel, k] of OLD) { const i = root.querySelector<HTMLInputElement>(sel); if (i) fields.push([i, k]); }
    const total = root.querySelector<HTMLElement>('[data-calc-total]');
    const say = root.querySelector<HTMLElement>('[data-calc-say]');
    if (!fields.length || !total) return;
    const label = root.querySelector<HTMLElement>('[data-calc-label]')?.textContent?.trim() || 'Each year';
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const num = (i: HTMLInputElement) => { const v = parseFloat(i.value.replace(/[^\d.]/g, '')); return Number.isFinite(v) ? v : 0; };
    // The sum keeps the look of the number typed in [data-calc-total]: with a
    // "$" it is money ($156,250), without one a plain count (Financial's
    // billing hours, 1,800, with "hrs/yr" beside it).
    const cur = /^\s*\$/.test(total.textContent ?? '') ? '$' : '';
    const money = (v: number) => `${cur}${Math.round(v).toLocaleString('en-US')}`;
    const sum = () => fields.reduce((a, [i, k]) => a * num(i) * k, 1);
    let shown = sum();
    let frame = 0, quiet = 0;

    const update = () => {
      const target = sum();
      cancelAnimationFrame(frame);
      clearTimeout(quiet);
      if (say) quiet = window.setTimeout(() => { say.textContent = `${label}: ${money(target)}`; }, 700);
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
    for (const [i] of fields) i.addEventListener('input', update);
    root.querySelector('form')?.addEventListener('submit', (e) => { e.preventDefault(); update(); });
    total.textContent = money(shown);
  });
}
