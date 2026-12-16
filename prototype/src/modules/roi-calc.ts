// ROI Calculator ([data-roi-calc]): the live ROI calculators, with the live
// pages' sums, counted when Calculate ROI is pressed, as on the live pages.
// Every word (title, labels, the button, the notes) is a component property
// in Webflow; this only works out the numbers, which Webflow can't do. The
// look (variant) decides which fields are there, and the fields decide the sums:
//   Rental (campaign pages)                      [data-roi-in="fleet|revenue|cost"]
//     current % = revenue ÷ (fleet value + maintenance) × 100; new % = current + 10;
//     new revenue = new % × (fleet value + maintenance); gain = new revenue − revenue.
//     out: current, new, revenue, gain
//   Service (/dealer-growth-platform-solution)   [data-roi-in="wage|rate|techs"]
//     20 minutes (a third of an hour) saved per technician per day, 20 days a month.
//     out: hours (a month), wage-month, revenue-month, wage-year, revenue-year
//   Damage Detection (/ai-damage-detection)      [data-roi-in="returns"]
//     2.5% of returns have unbilled damage, $1,000 each.
//     out: missed (a month), damage-month, damage-year
//   [data-roi-out="…"]     where each number goes; the big one is in .calc-total
//                          (or the first)
//   [data-roi-wait]        the note, shown when pressed with a field empty:
//                          hidden by its class in Webflow (Calc Note › Is Wait),
//                          shown with the Is Shown combo (Webflow drops `hidden`)
//   [data-roi-gain-label]  the big number's label, read out with it
//   [data-roi-say]         a polite live region: the big number, after each press
// The form never sends anywhere.
type Sums = { keys: string[]; ok: (v: number[]) => boolean; count: (v: number[]) => Record<string, string> };

const money = (v: number, cents = 2) => `$${v.toLocaleString('en-US', { minimumFractionDigits: cents, maximumFractionDigits: cents })}`;

const SUMS: Sums[] = [
  {
    keys: ['fleet', 'revenue', 'cost'],
    ok: ([x, , z]) => x + z > 0,
    count: ([x, y, z]) => {
      const current = (y / (x + z)) * 100;
      const next = current + 10;
      const revenue = (next / 100) * (x + z);
      return { current: `${current.toFixed(2)}%`, new: `${next.toFixed(2)}%`, revenue: money(revenue), gain: money(revenue - y) };
    },
  },
  {
    keys: ['wage', 'rate', 'techs'],
    ok: () => true,
    count: ([wage, rate, techs]) => {
      const wageMonth = (wage / 3) * techs * 20;
      const revenueMonth = (rate / 3) * techs * 20;
      return {
        hours: `${((techs * 20) / 3).toFixed(1)} hours`,
        'wage-month': money(wageMonth), 'revenue-month': money(revenueMonth),
        'wage-year': money(wageMonth * 12), 'revenue-year': money(revenueMonth * 12),
      };
    },
  },
  {
    keys: ['returns'],
    ok: () => true,
    count: ([returns]) => {
      const missed = returns * 0.025;
      return { missed: missed.toFixed(1), 'damage-month': money(missed * 1000, 0), 'damage-year': money(missed * 1000 * 12, 0) };
    },
  },
];

export function initRoiCalc() {
  document.querySelectorAll<HTMLElement>('[data-roi-calc]').forEach((root) => {
    const form = root.querySelector<HTMLFormElement>('form');
    if (!form) return;
    const sums = SUMS.find((s) => s.keys.every((k) => root.querySelector(`[data-roi-in="${k}"]`)));
    if (!sums) return;
    const wait = root.querySelector<HTMLElement>('[data-roi-wait]');
    const say = root.querySelector<HTMLElement>('[data-roi-say]');
    const gainLabel = root.querySelector<HTMLElement>('[data-roi-gain-label]');
    const big = root.querySelector<HTMLElement>('.calc-total [data-roi-out]') ?? root.querySelector<HTMLElement>('[data-roi-out]');
    const outs = Array.from(root.querySelectorAll<HTMLElement>('[data-roi-out]'));
    const val = (k: string) => {
      const t = (root.querySelector<HTMLInputElement>(`[data-roi-in="${k}"]`)?.value ?? '').replace(/[^\d.]/g, '');
      return t === '' ? NaN : parseFloat(t);
    };
    const count = () => {
      const v = sums.keys.map(val);
      const ok = v.every(Number.isFinite) && sums.ok(v);
      if (wait) { wait.hidden = ok; wait.classList.toggle('is-shown', !ok); }
      if (!ok) { outs.forEach((o) => { o.textContent = '–'; }); if (say) say.textContent = wait?.textContent?.trim() ?? ''; return; }
      const r = sums.count(v);
      outs.forEach((o) => { o.textContent = r[o.dataset.roiOut ?? ''] ?? '–'; });
      if (say) say.textContent = `${gainLabel?.textContent?.trim() ?? ''} ${big?.textContent ?? ''}`;
    };
    form.addEventListener('submit', (e) => { e.preventDefault(); e.stopPropagation(); count(); });
  });
}
