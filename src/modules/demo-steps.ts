// Book a Demo (Demo Booking): one form in steps, then HubSpot's calendar.
//   form[data-steps]           the form; each fieldset[data-step="Name"] is a step
//   [data-step-next|back]      move between steps; Next checks the step first
//   [data-step-label|bar]      "Step N of 4 · Name" and the progress bars, in
//                              the section (outside the form)
//   [data-step-title]          focused when its step opens
//   [data-group-required]      on the first checkbox of a group: at least one
//   [data-form-done]           hubspot-form.ts shows it after the send; it holds
//                              the last step (the calendar) and the done block
//   iframe[data-meeting-frame] the HubSpot calendar; its link gets the visitor's
//                              name, email, company and phone, so they don't type them again
//   [data-steps-done]          shown once the calendar says the meeting is
//                              booked; [data-summary="<field name>"] filled
// With Use Our Calendar on (and a booking address), step 4 is our own calendar
// instead (demo-booking.ts); if the booking service doesn't answer, the
// HubSpot frame shows as before (the step gets Is Fallback).
// Sending is hubspot-form.ts's job (dry run on staging). Every word, the form
// id and the calendar link are properties of the Webflow component; this only
// moves between steps and writes the label from each step's data-step.
import { glideTo } from './glide';
import { bookingWanted, startBooking } from './demo-booking';

export function initDemoSteps() {
  document.querySelectorAll<HTMLFormElement>('form[data-steps]').forEach((form) => {
    if (form.dataset.stepsReady) return;
    const section = form.closest<HTMLElement>('section') ?? form.parentElement!;
    const steps = [...section.querySelectorAll<HTMLElement>('[data-step]')];
    const inForm = steps.filter((s) => form.contains(s));
    if (!inForm.length) return;
    form.dataset.stepsReady = 'true';
    const label = section.querySelector<HTMLElement>('[data-step-label]');
    const bars = [...section.querySelectorAll<HTMLElement>('[data-step-bar]')];
    const progress = section.querySelector<HTMLElement>('[data-steps-progress]');
    const sent = section.querySelector<HTMLElement>('[data-form-done]');
    const done = section.querySelector<HTMLElement>('[data-steps-done]');
    const frame = section.querySelector<HTMLIFrameElement>('iframe[data-meeting-frame]');
    const calendar = frame?.getAttribute('src') ?? '';
    let at = 0;

    const lift = () => { if (section.getBoundingClientRect().top < 0) glideTo(section, { gap: 0, glide: !matchMedia('(prefers-reduced-motion: reduce)').matches }); };

    const show = (i: number, focus = true) => {
      at = i;
      steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      bars.forEach((b, n) => b.classList.toggle('is-done', n <= i));
      if (label) label.textContent = `Step ${i + 1} of ${steps.length} · ${steps[i].dataset.step ?? ''}`;
      if (!focus) return;
      lift();
      steps[i].querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true });
    };

    // A checkbox group says what is missing in words (form-controls.ts shows it).
    const groups = () => form.querySelectorAll<HTMLInputElement>('[data-group-required]').forEach((first) => {
      const any = [...form.querySelectorAll<HTMLInputElement>(`input[name="${CSS.escape(first.name)}"]`)].some((b) => b.checked);
      first.setCustomValidity(any ? '' : first.dataset.groupRequired || 'Choose at least one.');
    });

    // Checks one step: every wrong field shows its message, the first gets focus.
    const check = (step: HTMLElement) => {
      groups();
      const seen = new Set<string>();
      let first: HTMLInputElement | null = null;
      step.querySelectorAll<HTMLInputElement>('input[name], select[name], textarea[name]').forEach((f) => {
        if (f.type === 'hidden' || seen.has(f.name)) return;
        seen.add(f.name);
        if (!f.checkValidity() && !first) first = f;
      });
      if (first) {
        const f = first as HTMLInputElement;
        (f.closest('.form-field')?.querySelector<HTMLElement>('[role=combobox]:not([data-select-label] *)') ?? f).focus();
      }
      return !first;
    };

    form.addEventListener('change', () => {
      groups();
      form.querySelectorAll<HTMLElement>('.form-error.is-open').forEach((e) => {
        const f = e.closest('.form-field')?.querySelector<HTMLInputElement>('input[name], select[name], textarea[name]');
        if (f?.validity.valid) f.dispatchEvent(new Event('input'));
      });
    });

    form.querySelectorAll<HTMLElement>('[data-step-next]').forEach((b) => b.addEventListener('click', () => {
      if (check(inForm[at]) && at < inForm.length - 1) show(at + 1);
    }));
    form.querySelectorAll<HTMLElement>('[data-step-back]').forEach((b) => b.addEventListener('click', () => { if (at > 0) show(at - 1); }));

    // The send button (and Enter in a field, which clicks it) checks the step
    // the same way first, so the browser never sends with a field missing.
    // hubspot-form.ts takes the submit event itself.
    form.querySelectorAll<HTMLButtonElement>('[type="submit"]').forEach((b) => b.addEventListener('click', (e) => {
      if (!check(inForm[at])) e.preventDefault();
    }));

    // After the send: the calendar step, with the visitor's name and email.
    const toCalendar = () => {
      const i = steps.findIndex((s) => !form.contains(s));
      const step = i >= 0 ? steps[i] : null;
      if (step && bookingWanted(step)) {
        const data = new FormData(form);
        const visitor: Record<string, string> = {};
        ['firstname', 'lastname', 'email', 'company', 'phone'].forEach((k) => { visitor[k] = String(data.get(k) ?? '').trim(); });
        startBooking(step, visitor, (when) => finish(when)).then((ok) => { if (!ok) { step.classList.add('is-fallback'); hubspot(); } });
      } else hubspot();
      if (i >= 0) show(i);
    };
    const hubspot = () => {
      if (frame && calendar) {
        const data = new FormData(form);
        const url = new URL(calendar, location.href);
        // HubSpot's prefill keys: firstName, lastName, email, then contact
        // property names. Fields it already knows are filled or skipped.
        const prefill: Record<string, string> = { firstname: 'firstName', lastname: 'lastName', email: 'email', company: 'company', phone: 'phone' };
        for (const [field, key] of Object.entries(prefill)) {
          const v = String(data.get(field) ?? '').trim();
          if (v) url.searchParams.set(key, v);
        }
        frame.src = url.href;
      }
    };
    if (sent) {
      new MutationObserver(() => {
        if (sent.style.display && sent.style.display !== 'none' && !sent.dataset.stepsShown) {
          sent.dataset.stepsShown = 'true';
          toCalendar();
        }
      }).observe(sent, { attributes: true, attributeFilter: ['style'] });
    }

    // The calendar says the meeting is booked: the summary.
    window.addEventListener('message', (e) => {
      let host = '';
      try { host = new URL(e.origin).hostname; } catch { return; }
      if (!/(^|\.)hubspot\.com$/.test(host) || !(e.data as { meetingBookSucceeded?: boolean })?.meetingBookSucceeded) return;
      finish();
    });

    // Booked (HubSpot's frame or our calendar): the summary.
    function finish(when = '') {
      if (!done) return;
      const data = new FormData(form);
      done.querySelectorAll<HTMLElement>('[data-summary]').forEach((out) => {
        const key = out.dataset.summary!;
        out.textContent = key === 'when' ? when || out.textContent : data.getAll(key).map(String).filter(Boolean).join(', ') || '—';
      });
      steps.forEach((s) => s.classList.remove('is-active'));
      done.classList.add('is-active');
      if (progress) progress.style.display = 'none';
      lift();
      done.focus({ preventScroll: true });
    }

    show(0, false);
  });
}
