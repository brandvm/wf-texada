// Book a Demo, step 4 in the site's own design (Demo Booking › Use Our Calendar).
// The times come from the booking service (workers/demo-booking), which asks
// HubSpot's scheduler with Texada's key; this file never sees the key.
//   [data-own-calendar]       on the step: Webflow publishes the switch as
//                             "True"/"False" (any case)
//   [data-booking-endpoint]   on the step: the service's address; empty = off
//   [data-booking]            our calendar block, hidden by its class until it
//                             gets Is Shown; the HubSpot frame waits hidden
//                             (styles.css)
//   [data-booking-calendar]   the month is drawn here from the free days
//   [data-booking-day]        the picked day; its text in Webflow is the prompt
//   [data-booking-zone]       the visitor's time zone, from the browser
//   [data-booking-times]      the free times of the picked day, as radios
//   [data-booking-empty]      its text in Webflow is shown when there are no times
//   [data-booking-error]      Form Error, opened (Is Open) when a booking fails
//   [data-booking-confirm]    books the picked time
// Words are the component's properties; only the dates, times and the time
// zone (data from HubSpot and the browser) are written here.
// If the switch is off, the address is empty or the service doesn't answer,
// startBooking() resolves false and the HubSpot frame is used as before.
// Preview With Sample Times (staging only) shows the calendar with made-up
// times for review; Confirm then opens the done step and sends nothing.

type Slot = { start: number; end: number };
type Visitor = Record<string, string>;
const day = (t: number | Date) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const same = (a: Date | null, b: Date | null) => !!a && !!b && a.getTime() === b.getTime();
const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
  const el = document.createElement(tag);
  el.className = cls;
  if (text != null) el.textContent = text;
  return el;
};
const long = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const time = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const icon = (name: string) => {
  const w = make('div', 'icon');
  const i = make('i', `icon-glyph ph ph-${name}`);
  i.setAttribute('aria-hidden', 'true');
  w.append(i);
  return w;
};

const PREVIEW = 'preview';
const STAGING = /(^|\.)(webflow\.io|github\.io)$|^localhost$|^127\./;
const isTrue = (el: HTMLElement, name: string) => (el.getAttribute(name) ?? '').toLowerCase() === 'true';

// The booking service's address; "preview" for sample times; "" for HubSpot.
// Preview With Sample Times works on staging only (webflow.io, github.io,
// localhost): the live site keeps HubSpot's calendar whatever the switch says.
export function bookingWanted(step: HTMLElement | null): string {
  if (!step) return '';
  const endpoint = (step.getAttribute('data-booking-endpoint') ?? '').trim().replace(/\/+$/, '');
  if (isTrue(step, 'data-own-calendar') && endpoint) return endpoint;
  if (isTrue(step, 'data-booking-preview') && STAGING.test(location.hostname)) return PREVIEW;
  return '';
}

// Sample free times for the preview: weekdays for three weeks from the day
// after tomorrow, a few times each morning and afternoon. Not HubSpot's.
function sampleSlots(): Slot[] {
  const slots: Slot[] = [];
  const first = plus(day(Date.now()), 2);
  for (let d = 0; d < 21; d++) {
    const date = plus(first, d);
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    [9, 9.5, 10.5, 11, 13, 14, 15.5].forEach((h, i) => {
      if ((d + i) % 4 === 3) return; // some times already taken, as in a real week
      const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(h), (h % 1) * 60).getTime();
      slots.push({ start, end: start + 30 * 60e3 });
    });
  }
  return slots;
}

// Shows our calendar for the step. Resolves false when the service can't be
// reached, so the caller falls back to HubSpot's frame.
export async function startBooking(step: HTMLElement, visitor: Visitor, booked: (when: string) => void): Promise<boolean> {
  const endpoint = bookingWanted(step);
  const box = step.querySelector<HTMLElement>('[data-booking]');
  const cal = box?.querySelector<HTMLElement>('[data-booking-calendar]');
  const times = box?.querySelector<HTMLElement>('[data-booking-times]');
  const confirm = box?.querySelector<HTMLButtonElement>('[data-booking-confirm]');
  if (!endpoint || !box || !cal || !times || !confirm) return false;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';

  let slots: Slot[] = [];
  let duration = 0;
  const preview = endpoint === PREVIEW;
  const load = async () => {
    if (preview) { slots = sampleSlots(); duration = 30 * 60e3; return; }
    const r = await fetch(`${endpoint}/availability?timezone=${encodeURIComponent(zone)}`, { headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error(`availability ${r.status}`);
    const data = (await r.json()) as { slots?: Slot[]; duration?: number };
    slots = (data.slots ?? []).filter((s) => s.start > Date.now()).sort((a, b) => a.start - b.start);
    duration = data.duration ?? 0;
  };
  try { await load(); } catch (e) { console.warn('[demo-booking] falling back to the HubSpot calendar', e); return false; }
  if (!slots.length) return false;

  const dayOut = box.querySelector<HTMLElement>('[data-booking-day]');
  const prompt = dayOut?.textContent ?? '';
  const zoneOut = box.querySelector<HTMLElement>('[data-booking-zone]');
  const emptyEl = times.querySelector<HTMLElement>('[data-booking-empty]');
  const emptyText = emptyEl?.textContent ?? '';
  const error = box.querySelector<HTMLElement>('[data-booking-error]');
  if (zoneOut) zoneOut.textContent = new Intl.DateTimeFormat('en-US', { timeZoneName: 'long' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? zone;

  const picked: { day: Date | null; slot: Slot | null } = { day: null, slot: null };
  const openDays = () => [...new Set(slots.map((s) => day(s.start).getTime()))].map((t) => new Date(t));
  let open = openDays();
  const isOpen = (d: Date) => open.some((o) => same(o, d));
  let month = new Date(open[0].getFullYear(), open[0].getMonth(), 1);
  let cursor = open[0];

  cal.textContent = '';
  const head = make('div', 'form-calendar-head');
  const title = make('div', 'body-m is-semibold');
  title.setAttribute('aria-live', 'polite');
  const arrows = make('div', 'demo-calendar-arrows');
  const arrow = (name: string, label: string, by: number) => {
    const b = make('button', 'form-calendar-button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.append(icon(name));
    b.addEventListener('click', () => {
      month = new Date(month.getFullYear(), month.getMonth() + by, 1);
      cursor = open.find((d) => d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear()) ?? cursor;
      draw();
    });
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

  const showError = (on: boolean) => error?.classList.toggle('is-open', on);

  const draw = () => {
    const first = new Date(open[0].getFullYear(), open[0].getMonth(), 1);
    const last = new Date(open[open.length - 1].getFullYear(), open[open.length - 1].getMonth(), 1);
    title.textContent = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    grid.setAttribute('aria-label', title.textContent);
    prev.disabled = month <= first;
    next.disabled = month >= last;
    grid.textContent = '';
    const start = plus(month, -month.getDay());
    const today = day(Date.now());
    for (let i = 0; i < 42; i++) {
      const d = plus(start, i);
      if (i >= 35 && d.getMonth() !== month.getMonth()) break;
      const b = make('button', 'form-day', String(d.getDate()));
      b.type = 'button';
      b.dataset.day = String(d.getTime());
      b.setAttribute('aria-label', long(d));
      const on = isOpen(d) && d.getMonth() === month.getMonth();
      b.classList.toggle('is-out', d.getMonth() !== month.getMonth());
      b.classList.add(on ? 'is-open' : 'is-off');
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

  const drawTimes = () => {
    times.textContent = '';
    const list = picked.day ? slots.filter((s) => same(day(s.start), picked.day)) : [];
    if (!list.length) {
      times.append(emptyEl ?? make('div', 'demo-times-empty', emptyText));
      return;
    }
    list.forEach((s) => {
      const l = make('label', 'demo-time body-xs is-semibold');
      const input = make('input', 'form-native');
      input.type = 'radio';
      input.name = 'Demo Time';
      input.value = String(s.start);
      input.addEventListener('change', () => {
        picked.slot = s;
        showError(false);
        times.querySelectorAll('.demo-time').forEach((x) => x.classList.toggle('is-checked', x === l));
      });
      input.addEventListener('focus', () => l.classList.toggle('is-focus', input.matches(':focus-visible')));
      input.addEventListener('blur', () => l.classList.remove('is-focus'));
      l.append(input, document.createTextNode(time(s.start)));
      times.append(l);
    });
  };

  const pickDay = (d: Date) => {
    picked.day = d;
    picked.slot = null;
    cursor = d;
    showError(false);
    if (dayOut) dayOut.textContent = long(d);
    const had = grid.contains(document.activeElement);
    draw();
    drawTimes();
    if (had) grid.querySelector<HTMLElement>('.is-selected')?.focus();
  };

  // Arrow keys move between free days; the month follows.
  grid.addEventListener('keydown', (e) => {
    const by = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[e.key];
    if (!by) return;
    e.preventDefault();
    let d = plus(new Date(Number((document.activeElement as HTMLElement)?.dataset.day ?? cursor.getTime())), by);
    for (let n = 0; n < 14 && !isOpen(d); n++) d = plus(d, by > 0 ? 1 : -1);
    if (!isOpen(d)) return;
    cursor = d;
    month = new Date(d.getFullYear(), d.getMonth(), 1);
    draw();
    grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  });

  let busy = false;
  confirm.addEventListener('click', async () => {
    if (busy) return;
    if (!picked.slot) {
      showError(false);
      (times.querySelector<HTMLElement>('input') ?? grid.querySelector<HTMLElement>('[tabindex="0"]'))?.focus();
      return;
    }
    busy = true;
    confirm.setAttribute('aria-busy', 'true');
    confirm.disabled = true;
    const slot = picked.slot;
    try {
      if (preview) { booked(`${long(day(slot.start))} at ${time(slot.start)}`); return; } // preview: nothing is sent
      const r = await fetch(`${endpoint}/book`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ start: slot.start, duration: duration || slot.end - slot.start, timezone: zone, ...visitor }),
      });
      if (!r.ok) throw new Error(`book ${r.status}`);
      booked(`${long(day(slot.start))} at ${time(slot.start)}`);
    } catch (e) {
      console.warn('[demo-booking]', e);
      showError(true);
      // The time may have been taken: load the free times again.
      try { await load(); open = openDays(); } catch { /* keep the old list */ }
      if (open.length) { picked.slot = null; draw(); drawTimes(); }
    } finally {
      busy = false;
      confirm.removeAttribute('aria-busy');
      confirm.disabled = false;
    }
  });

  if (dayOut) dayOut.textContent = prompt;
  draw();
  drawTimes();
  box.classList.add('is-shown');
  step.classList.add('is-own');
  return true;
}
