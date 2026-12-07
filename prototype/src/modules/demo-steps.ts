// Request a Demo: one form in steps.
//   form[data-steps]          the form; each fieldset[data-step="Name"] is a step
//   [data-step-next|back]     move between steps; Next checks the step first
//   [data-step-label|bar]     "Step N of 4 · Name" and the progress bars
//   [data-step-title]         focused when its step opens
//   [data-group-required]     on the first checkbox of a group: at least one
//   [data-booking]            prototype only: a calendar of the next 30
//                             weekdays and the times in data-times. In Webflow
//                             the HubSpot scheduler takes its place.
//   [data-steps-done]         shown after the last step, [data-summary] filled
// Nothing is sent: in Webflow, steps 3 and 4 are HubSpot's.
import { glideTo } from './glide';
import { icon, make } from './form-panel';

const keyboard = (e: Element) => e.matches(':focus-visible') && !document.documentElement.classList.contains('is-pointer');
const same = (a: Date, b: Date | null) => !!b && a.toDateString() === b.toDateString();
const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function initDemoSteps() {
  document.querySelectorAll<HTMLFormElement>('form[data-steps]').forEach((form) => {
    const steps = [...form.querySelectorAll<HTMLElement>('[data-step]')];
    if (!steps.length || form.dataset.ready) return;
    form.dataset.ready = 'true';
    form.noValidate = true;
    const label = form.querySelector<HTMLElement>('[data-step-label]');
    const bars = [...form.querySelectorAll<HTMLElement>('[data-step-bar]')];
    const done = form.parentElement?.querySelector<HTMLElement>('[data-steps-done]');
    const section = form.closest<HTMLElement>('section') ?? form;
    let at = 0;

    const booking = form.querySelector<HTMLElement>('[data-booking]');
    const date = booking?.querySelector<HTMLInputElement>('[data-booking-date]');
    const picked = { day: null as Date | null, time: '' };

    // A checkbox group, or the booking, says what is missing in words.
    const groups = () => form.querySelectorAll<HTMLInputElement>('[data-group-required]').forEach((first) => {
      const any = [...form.querySelectorAll<HTMLInputElement>(`input[name="${first.name}"]`)].some((b) => b.checked);
      first.setCustomValidity(any ? '' : first.dataset.groupRequired ?? 'Choose at least one.');
    });
    // The booking's message follows what is still missing (the day, then the time).
    const when = () => {
      if (!date) return;
      date.setCustomValidity(!picked.day ? 'Choose a day, then a time.' : !picked.time ? 'Choose a time.' : '');
      const open = booking?.querySelector('.form-error.is-open [data-form-error-text]');
      if (open && date.validationMessage) open.textContent = date.validationMessage;
    };

    const show = (i: number, focus = true) => {
      at = i;
      steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      bars.forEach((b, n) => b.classList.toggle('is-done', n <= i));
      if (label) label.textContent = `Step ${i + 1} of ${steps.length} · ${steps[i].dataset.step}`;
      if (!focus) return;
      if (section.getBoundingClientRect().top < 0) glideTo(section, { gap: 0, glide: !matchMedia('(prefers-reduced-motion: reduce)').matches });
      steps[i].querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true });
    };

    // Checks the step: every field's message shows; the first wrong one gets focus.
    const check = (step: HTMLElement) => {
      groups();
      when();
      const seen = new Set<string>();
      let first: HTMLElement | null = null;
      step.querySelectorAll<HTMLInputElement>('input[name], select[name], textarea[name]').forEach((f) => {
        if (seen.has(f.name)) return;
        seen.add(f.name);
        if (!f.checkValidity() && !first) first = f;
      });
      if (first) {
        const f = first as HTMLInputElement;
        const target = f === date ? booking?.querySelector<HTMLElement>('.form-day[tabindex="0"]') : f.closest('.form-field')?.querySelector<HTMLElement>('[role=combobox]') ?? f;
        target?.focus();
      }
      return !first;
    };

    // A change anywhere clears that field's message once it is right.
    form.addEventListener('change', () => {
      groups();
      when();
      form.querySelectorAll<HTMLElement>('.form-error.is-open').forEach((e) => {
        const f = e.closest('.form-field')?.querySelector<HTMLInputElement>('input[name], select[name], textarea[name]');
        if (f?.validity.valid) f.dispatchEvent(new Event('input', { bubbles: false }));
      });
    });

    form.querySelectorAll<HTMLElement>('[data-step-next]').forEach((b) => b.addEventListener('click', () => { if (check(steps[at]) && at < steps.length - 1) show(at + 1); }));
    form.querySelectorAll<HTMLElement>('[data-step-back]').forEach((b) => b.addEventListener('click', () => { if (at > 0) show(at - 1); }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!check(steps[at])) return;
      if (at < steps.length - 1) { show(at + 1); return; }
      const data = new FormData(form);
      done?.querySelectorAll<HTMLElement>('[data-summary]').forEach((out) => {
        const key = out.dataset.summary!;
        if (key === 'when') out.textContent = picked.day ? `${picked.day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${picked.time} ET` : '';
        else out.textContent = data.getAll(key).join(', ') || '—';
      });
      if (!done) return;
      form.style.display = 'none';
      done.style.display = 'flex';
      if (section.getBoundingClientRect().top < 0) glideTo(section, { gap: 0 });
      done.focus({ preventScroll: true });
    });

    if (booking && date) drawBooking(booking, date, picked, () => form.dispatchEvent(new Event('change')));
    show(0, false);
  });
}

// The calendar and the times (prototype only).
function drawBooking(box: HTMLElement, date: HTMLInputElement, picked: { day: Date | null; time: string }, changed: () => void) {
  const cal = box.querySelector<HTMLElement>('[data-booking-calendar]');
  const dayOut = box.querySelector<HTMLElement>('[data-booking-day]');
  const times = box.querySelector<HTMLElement>('[data-booking-times]');
  if (!cal || !times) return;
  const slots = (box.dataset.times ?? '').split(',').map((t) => t.trim()).filter(Boolean);

  const today = new Date();
  const open: Date[] = [];
  for (let d = plus(new Date(today.getFullYear(), today.getMonth(), today.getDate()), 1); open.length < 30; d = plus(d, 1)) if (d.getDay() % 6) open.push(d);
  const isOpen = (d: Date) => open.some((o) => same(d, o));
  const firstMonth = new Date(open[0].getFullYear(), open[0].getMonth(), 1);
  const lastMonth = new Date(open[open.length - 1].getFullYear(), open[open.length - 1].getMonth(), 1);
  let month = firstMonth;
  let cursor = open[0];

  const head = make('div', 'form-calendar-head');
  const title = make('div', 'body-m is-semibold');
  title.setAttribute('aria-live', 'polite');
  const arrows = make('div', 'demo-calendar-arrows');
  const arrow = (name: string, text: string, by: number) => {
    const b = make('button', 'form-calendar-button');
    b.type = 'button';
    b.setAttribute('aria-label', text);
    b.append(icon(name));
    b.addEventListener('click', () => { month = new Date(month.getFullYear(), month.getMonth() + by, 1); const o = open.find((d) => d.getMonth() === month.getMonth()); if (o) cursor = o; draw(); });
    arrows.append(b);
    return b;
  };
  const prev = arrow('caret-left', 'Previous month', -1);
  const next = arrow('caret-right', 'Next month', 1);
  head.append(title, arrows);
  const week = make('div', 'form-calendar-grid');
  week.setAttribute('aria-hidden', 'true');
  ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach((d) => week.append(make('div', 'form-calendar-week body-xs', d)));
  const grid = make('div', 'form-calendar-grid');
  grid.setAttribute('role', 'group');
  cal.append(head, week, grid);

  const pickDay = (d: Date) => {
    picked.day = d;
    picked.time = '';
    cursor = d;
    date.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (dayOut) dayOut.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const had = grid.contains(document.activeElement);
    draw();
    drawTimes();
    if (had) grid.querySelector<HTMLElement>('.is-selected')?.focus();
    changed();
  };

  const draw = () => {
    title.textContent = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    grid.setAttribute('aria-label', title.textContent);
    prev.disabled = month <= firstMonth;
    next.disabled = month >= lastMonth;
    grid.textContent = '';
    const first = plus(month, -month.getDay());
    for (let i = 0; i < 42; i++) {
      const d = plus(first, i);
      if (i >= 35 && d.getMonth() !== month.getMonth()) break;
      const b = make('button', 'form-day', String(d.getDate()));
      b.type = 'button';
      b.dataset.day = String(d.getTime());
      b.setAttribute('aria-label', d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));
      const on = isOpen(d) && d.getMonth() === month.getMonth();
      b.classList.toggle('is-out', d.getMonth() !== month.getMonth());
      b.classList.toggle(on ? 'is-open' : 'is-off', true);
      b.classList.toggle('is-today', same(d, today));
      b.classList.toggle('is-selected', same(d, picked.day));
      b.setAttribute('aria-pressed', String(same(d, picked.day)));
      b.tabIndex = on && same(d, cursor) ? 0 : -1;
      if (on) b.addEventListener('click', () => pickDay(d));
      else b.setAttribute('aria-disabled', 'true');
      grid.append(b);
    }
    if (!grid.querySelector('[tabindex="0"]')) grid.querySelector<HTMLElement>('.is-open')?.setAttribute('tabindex', '0');
  };

  // Arrow keys move between open days; the month follows.
  grid.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    const from = new Date(Number((document.activeElement as HTMLElement)?.dataset.day ?? cursor.getTime()));
    let d = plus(from, by);
    for (let n = 0; n < 14 && !isOpen(d); n++) d = plus(d, by > 0 ? 1 : -1);
    if (!isOpen(d)) return;
    cursor = d;
    month = new Date(d.getFullYear(), d.getMonth(), 1);
    draw();
    grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  });

  const drawTimes = () => {
    times.textContent = '';
    if (!picked.day) { times.append(make('div', 'body-s demo-times-empty', 'Choose a day to see the times.')); return; }
    slots.forEach((t) => {
      const l = make('label', 'demo-time body-xs is-semibold');
      l.dataset.check = 'true';
      const input = make('input', 'form-native');
      input.type = 'radio';
      input.name = 'Time';
      input.value = t;
      input.addEventListener('change', () => {
        picked.time = t;
        times.querySelectorAll('.demo-time').forEach((x) => x.classList.toggle('is-checked', x === l));
        changed();
      });
      input.addEventListener('focus', () => l.classList.toggle('is-focus', keyboard(input)));
      input.addEventListener('blur', () => l.classList.remove('is-focus'));
      l.append(input, document.createTextNode(t));
      times.append(l);
    });
  };

  draw();
  drawTimes();
}
