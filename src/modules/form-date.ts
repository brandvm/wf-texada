// A custom date picker over a normal text field: [data-date] around it.
//   data-date="range"   two dates, a start and an end
//   data-date-min, data-date-max   a date (2026-12-03) or "today"
//   data-date-week="1"  weeks start on Monday (Sunday if left out)
// The field can be typed in too. It sends what it shows: Dec 3, 2026.
import { icon, id, make, panel } from './form-panel';

const at = (y: number, m: number, d: number) => new Date(y, m, d);
const plus = (d: Date, days: number) => at(d.getFullYear(), d.getMonth(), d.getDate() + days);
const same = (a: Date | null, b: Date | null) => !!a && !!b && a.toDateString() === b.toDateString();
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const valid = (y: number, m: number, d: number) => {
  const x = at(y, m, d);
  return x.getFullYear() === y && x.getMonth() === m && x.getDate() === d ? x : null;
};
export function parseDate(text: string): Date | null {
  const t = text.trim().toLowerCase().replace(/,/g, ' ').replace(/\s+/g, ' ');
  if (!t) return null;
  if (t === 'today') { const n = new Date(); return at(n.getFullYear(), n.getMonth(), n.getDate()); }
  const year = (s: string) => (s.length === 2 ? 2000 + +s : +s);
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return valid(+m[1], +m[2] - 1, +m[3]);
  m = t.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{2}|\d{4})$/); // month first, as in the US
  if (m) return valid(year(m[3]), +m[1] - 1, +m[2]);
  m = t.match(/^([a-z]{3,9}) (\d{1,2})(?: (\d{2}|\d{4}))?$/);
  const n = m ? [m[1], m[2], m[3]] : (t.match(/^(\d{1,2}) ([a-z]{3,9})(?: (\d{2}|\d{4}))?$/) ?? []).slice(1).map((x, i, l) => (i === 0 ? l[1] : i === 1 ? l[0] : x));
  const month = n.length ? MONTHS.indexOf(n[0].slice(0, 3)) : -1;
  return month < 0 ? null : valid(n[2] ? year(n[2]) : new Date().getFullYear(), month, +n[1]);
}

export function initFormDate() {
  const lang = document.documentElement.lang || 'en';
  const show = (d: Date) => d.toLocaleDateString(lang, { month: 'short', day: 'numeric', year: 'numeric' });
  const long = (d: Date) => d.toLocaleDateString(lang, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  document.querySelectorAll<HTMLElement>('[data-date]').forEach((box) => {
    const input = box.querySelector('input');
    if (!input || box.dataset.ready) return;
    box.dataset.ready = 'true';
    const range = box.dataset.date === 'range';
    const week = Number(box.dataset.dateWeek ?? 0);
    const limit = (s?: string) => (s ? parseDate(s) : null);
    const [min, max] = [limit(box.dataset.dateMin), limit(box.dataset.dateMax)];
    const off = (d: Date) => (!!min && d < min) || (!!max && d > max);
    const today = parseDate('today')!;
    input.autocomplete = 'off';
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-haspopup', 'dialog');
    input.setAttribute('aria-expanded', 'false');

    let start: Date | null = null;
    let end: Date | null = null;
    let hover: Date | null = null;
    let month = at(today.getFullYear(), today.getMonth(), 1);
    let cursor = today;

    const p = panel(box, input, 'is-calendar', { match: false, onClose: () => { input.setAttribute('aria-expanded', 'false'); input.classList.remove('is-open'); } });
    p.el.id = id('date');
    p.el.setAttribute('role', 'dialog');
    p.el.setAttribute('aria-label', range ? 'Choose a start and an end date' : 'Choose a date');
    input.setAttribute('aria-controls', p.el.id);
    const head = make('div', 'form-calendar-head');
    const arrow = (name: string, label: string, by: number) => {
      const b = make('button', 'form-calendar-button');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.append(icon(name));
      b.addEventListener('click', () => { month = at(month.getFullYear(), month.getMonth() + by, 1); cursor = month; draw(); });
      return b;
    };
    const title = make('div', 'body-m is-semibold');
    title.setAttribute('aria-live', 'polite');
    head.append(arrow('caret-left', 'Previous month', -1), title, arrow('caret-right', 'Next month', 1));
    const weeks = make('div', 'form-calendar-grid');
    weeks.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 7; i++) weeks.append(make('div', 'form-calendar-week body-xs', at(2023, 0, 1 + ((i + week) % 7)).toLocaleDateString(lang, { weekday: 'short' }).slice(0, 2)));
    const grid = make('div', 'form-calendar-grid');
    grid.setAttribute('role', 'group');
    const foot = make('div', 'form-calendar-foot');
    const link = (text: string, run: () => void) => { const b = make('button', 'form-calendar-link', text); b.type = 'button'; b.addEventListener('click', run); foot.append(b); return b; };
    p.el.append(head, weeks, grid, foot);

    const write = () => {
      input.value = start ? (range && end ? `${show(start)} – ${show(end)}` : show(start)) : '';
      input.setCustomValidity('');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const done = () => { input.focus({ preventScroll: true }); p.close(); };
    const pick = (d: Date) => {
      if (off(d)) return;
      if (!range) { start = d; write(); return done(); }
      if (!start || end || d < start) { start = d; end = null; hover = null; draw(); return; }
      end = d;
      write();
      done();
    };
    const go = (d: Date) => {
      if (min && d < min) d = min;
      if (max && d > max) d = max;
      cursor = d;
      month = at(d.getFullYear(), d.getMonth(), 1);
      draw();
      grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
    };
    const paint = () => grid.querySelectorAll<HTMLElement>('.form-day').forEach((b) => {
      const d = new Date(Number(b.dataset.day));
      const to = end ?? (start && hover && hover > start ? hover : null);
      const on = same(d, start) || same(d, end);
      b.classList.toggle('is-selected', on);
      b.classList.toggle('is-range', !on && range && !!start && !!to && d > start && d < to);
      b.setAttribute('aria-pressed', String(on));
    });
    const draw = () => {
      title.textContent = month.toLocaleDateString(lang, { month: 'long', year: 'numeric' });
      grid.setAttribute('aria-label', title.textContent);
      grid.textContent = '';
      const first = plus(month, -((month.getDay() - week + 7) % 7));
      for (let i = 0; i < 42; i++) {
        const d = plus(first, i);
        const b = make('button', 'form-day', String(d.getDate()));
        b.type = 'button';
        b.dataset.day = String(d.getTime());
        b.setAttribute('aria-label', long(d));
        b.tabIndex = same(d, cursor) ? 0 : -1;
        b.classList.toggle('is-out', d.getMonth() !== month.getMonth());
        b.classList.toggle('is-today', same(d, today));
        if (same(d, today)) b.setAttribute('aria-current', 'date');
        if (off(d)) { b.classList.add('is-disabled'); b.setAttribute('aria-disabled', 'true'); }
        b.addEventListener('click', () => pick(d));
        b.addEventListener('pointerenter', () => { if (range && start && !end) { hover = d; paint(); } });
        grid.append(b);
      }
      paint();
      if (p.isOpen()) p.place();
    };
    const read = () => {
      const [a, b] = input.value.split(/\s+(?:–|-|to)\s+/);
      start = parseDate(a ?? '');
      end = range ? parseDate(b ?? '') : null;
      if (start && end && end < start) end = null;
      const bad = input.value.trim() !== '' && (!start || off(start) || (range && (!end || off(end))));
      input.setCustomValidity(bad ? (start && off(start) ? 'This date can’t be picked.' : range ? 'Use two dates, like Dec 3, 2026 – Dec 10, 2026.' : 'Use a date like Dec 3, 2026.') : '');
      return !bad;
    };
    const open = () => {
      if (p.isOpen() || input.disabled) return;
      read();
      cursor = start ?? (min && today < min ? min : today);
      month = at(cursor.getFullYear(), cursor.getMonth(), 1);
      hover = null;
      draw();
      p.open();
      input.setAttribute('aria-expanded', 'true');
      input.classList.add('is-open');
    };
    link('Today', () => { if (range) go(today); else pick(today); });
    link('Clear', () => { start = end = null; write(); done(); });

    input.addEventListener('click', open);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); open(); go(cursor); }
      else if (e.key === 'Escape' && p.isOpen()) { e.preventDefault(); e.stopPropagation(); p.close(); }
      else if (e.key === 'Enter' && p.isOpen()) { e.preventDefault(); if (read() && start) { write(); p.close(); } }
      else if (e.key === 'Tab' && !e.shiftKey && p.isOpen()) { e.preventDefault(); go(cursor); }
    });
    input.addEventListener('change', () => { if (read() && start) { const v = range && end ? `${show(start)} – ${show(end)}` : show(start); if (input.value !== v && (!range || end)) input.value = v; } });
    p.el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return done(); }
      if (e.key === 'Tab') {
        const stops = Array.from(p.el.querySelectorAll<HTMLElement>('button')).filter((b) => b.tabIndex === 0);
        const i = stops.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i === 0) { e.preventDefault(); input.focus(); } else if (!e.shiftKey && i === stops.length - 1) p.close();
        return;
      }
      if (!(e.target as Element).closest('.form-day')) return;
      const by: Record<string, () => Date> = {
        ArrowLeft: () => plus(cursor, -1), ArrowRight: () => plus(cursor, 1), ArrowUp: () => plus(cursor, -7), ArrowDown: () => plus(cursor, 7),
        Home: () => plus(cursor, -((cursor.getDay() - week + 7) % 7)), End: () => plus(cursor, 6 - ((cursor.getDay() - week + 7) % 7)),
        PageUp: () => at(cursor.getFullYear(), cursor.getMonth() - (e.shiftKey ? 12 : 1), cursor.getDate()), PageDown: () => at(cursor.getFullYear(), cursor.getMonth() + (e.shiftKey ? 12 : 1), cursor.getDate()),
      };
      if (by[e.key]) { e.preventDefault(); e.stopPropagation(); go(by[e.key]()); }
    });
    // A press in the calendar keeps the field's focus for the mouse.
    p.el.addEventListener('mousedown', (e) => e.preventDefault());
    input.form?.addEventListener('reset', () => setTimeout(() => { start = end = null; input.setCustomValidity(''); }));
  });
}
