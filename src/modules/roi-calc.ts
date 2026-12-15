// ROI Calculator ([data-roi-calc]): the campaign pages' Rental ROI
// Calculator, with the live page's sums, counted when Calculate ROI is
// pressed, as on the live page. Every word (title, labels, the button, the
// empty-fields note) is a component property in Webflow; this only works out
// the numbers, which Webflow can't do.
//   [data-roi-in="fleet|revenue|cost"]          the three money fields
//   [data-roi-out="current|new|revenue|gain"]   where each number goes
//   [data-roi-wait]        the note, shown when pressed with a field empty:
//                          hidden by its class in Webflow (Calc Note › Is Wait),
//                          shown with the Is Shown combo (Webflow drops `hidden`)
//   [data-roi-gain-label]  the big number's label, read out with it
//   [data-roi-say]         a polite live region: the gain, after each press
// current % = revenue ÷ (fleet value + maintenance) × 100; new % = current + 10;
// new revenue = new % × (fleet value + maintenance); gain = new revenue − revenue.
// The form never sends anywhere.
export function initRoiCalc() {
  document.querySelectorAll<HTMLElement>('[data-roi-calc]').forEach((root) => {
    const form = root.querySelector<HTMLFormElement>('form');
    if (!form) return;
    const wait = root.querySelector<HTMLElement>('[data-roi-wait]');
    const say = root.querySelector<HTMLElement>('[data-roi-say]');
    const gainLabel = root.querySelector<HTMLElement>('[data-roi-gain-label]');
    const val = (k: string) => {
      const t = (root.querySelector<HTMLInputElement>(`[data-roi-in="${k}"]`)?.value ?? '').replace(/[^\d.]/g, '');
      return t === '' ? NaN : parseFloat(t);
    };
    const out = (k: string, s: string) => root.querySelectorAll<HTMLElement>(`[data-roi-out="${k}"]`).forEach((o) => { o.textContent = s; });
    const money = (v: number) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const count = () => {
      const x = val('fleet'), y = val('revenue'), z = val('cost');
      const ok = [x, y, z].every(Number.isFinite) && x + z > 0;
      if (wait) { wait.hidden = ok; wait.classList.toggle('is-shown', !ok); }
      if (!ok) { ['current', 'new', 'revenue', 'gain'].forEach((k) => out(k, '–')); if (say) say.textContent = wait?.textContent?.trim() ?? ''; return; }
      const current = (y / (x + z)) * 100;
      const next = current + 10;
      const revenue = (next / 100) * (x + z);
      const gain = money(revenue - y);
      out('current', `${current.toFixed(2)}%`);
      out('new', `${next.toFixed(2)}%`);
      out('revenue', money(revenue));
      out('gain', gain);
      if (say) say.textContent = `${gainLabel?.textContent?.trim() ?? ''} ${gain}`;
    };
    form.addEventListener('submit', (e) => { e.preventDefault(); e.stopPropagation(); count(); });
  });
}
