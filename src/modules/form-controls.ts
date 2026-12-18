// The small form controls. The browser's own input stays in place, see-through
// and on top, so mouse, keyboard, screen readers and sending all work as
// usual; these only set state classes on what is drawn.
//   [data-check]    checkbox, radio, switch or chip
//   [data-number]   a text field with two arrows: data-min, data-max, data-step,
//                   data-before ("$"), data-after ("%")
//   [data-slider]   a range input: data-before, data-after for its value;
//                   an optional [data-slider-bubble] rides above the thumb,
//                   kept inside the slider at both ends
//   [data-file]     choose or drop files
//   [data-count]    shows how many characters are left of a maxlength
//   form            error messages under the field instead of the browser's bubble
const keyboard = (e: Element) => e.matches(':focus-visible') && !document.documentElement.classList.contains('is-pointer');

export function initFormControls() {
  document.querySelectorAll<HTMLElement>('[data-check]').forEach((box) => {
    const input = box.querySelector<HTMLInputElement>('input');
    if (!input || box.dataset.ready) return;
    box.dataset.ready = 'true';
    const parts = [box, ...box.querySelectorAll<HTMLElement>('[data-check-part]')];
    const draw = () => parts.forEach((x) => x.classList.toggle('is-checked', input.checked));
    const group = () => (input.type === 'radio' ? (input.form ?? document).querySelectorAll<HTMLInputElement>(`input[type=radio][name="${CSS.escape(input.name)}"]`) : []);
    input.addEventListener('change', () => { draw(); group().forEach((r) => r !== input && r.dispatchEvent(new Event('sync'))); });
    input.addEventListener('sync', draw);
    input.addEventListener('focus', () => box.classList.toggle('is-focus', keyboard(input)));
    input.addEventListener('blur', () => box.classList.remove('is-focus'));
    input.form?.addEventListener('reset', () => setTimeout(draw));
    draw();
  });

  document.querySelectorAll<HTMLElement>('[data-number]').forEach((box) => {
    const input = box.querySelector<HTMLInputElement>('input');
    if (!input || box.dataset.ready) return;
    box.dataset.ready = 'true';
    const { before = '', after = '' } = box.dataset;
    const num = (s: string | undefined, f: number) => (s === undefined || s === '' ? f : Number(s));
    const [min, max, step] = [num(box.dataset.min, -Infinity), num(box.dataset.max, Infinity), num(box.dataset.step, 1)];
    const read = () => { const v = parseFloat(input.value.replace(/[^\d.-]/g, '')); return Number.isFinite(v) ? v : NaN; };
    const write = (v: number) => {
      const x = Math.min(max, Math.max(min, Math.round(v / step) * step));
      const t = `${before}${x.toLocaleString('en-US', { maximumFractionDigits: 4 })}${after}`;
      input.setAttribute('aria-valuenow', String(x));
      input.setAttribute('aria-valuetext', t);
      if (input.value === t) return;
      input.value = t;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    input.inputMode = 'decimal';
    input.setAttribute('role', 'spinbutton');
    if (Number.isFinite(min)) input.setAttribute('aria-valuemin', String(min));
    if (Number.isFinite(max)) input.setAttribute('aria-valuemax', String(max));
    const by = (n: number) => { const v = read(); write((Number.isNaN(v) ? (Number.isFinite(min) ? min - n : 0) : v) + n); };
    input.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); by(e.key === 'ArrowUp' ? step : -step); } });
    input.addEventListener('change', () => { const v = read(); if (Number.isNaN(v)) input.value = ''; else write(v); });
    box.querySelectorAll<HTMLElement>('[data-number-step]').forEach((b) => {
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', (e) => { e.preventDefault(); by(Number(b.dataset.numberStep) * step); });
    });
    if (!Number.isNaN(read())) write(read());
  });

  document.querySelectorAll<HTMLElement>('[data-slider]').forEach((box) => {
    const input = box.querySelector<HTMLInputElement>('input[type=range]');
    const fill = box.querySelector<HTMLElement>('[data-slider-fill]');
    const thumb = box.querySelector<HTMLElement>('[data-slider-thumb]');
    if (!input || !fill || !thumb || box.dataset.ready) return;
    box.dataset.ready = 'true';
    const out = box.parentElement?.querySelector<HTMLElement>('[data-slider-value]') ?? box.closest('.form-field')?.querySelector<HTMLElement>('[data-slider-value]');
    const bubble = box.querySelector<HTMLElement>('[data-slider-bubble]');
    let r = 0;
    const ride = () => {
      if (!bubble) return;
      const em = parseFloat(getComputedStyle(box).fontSize), w = box.clientWidth, half = bubble.offsetWidth / 2;
      bubble.style.left = `${Math.min(w - half, Math.max(half, 0.625 * em + (w - 1.25 * em) * r))}px`;
    };
    const draw = () => {
      r = (Number(input.value) - Number(input.min || 0)) / (Number(input.max || 100) - Number(input.min || 0));
      // The middle of the thumb, which stays inside the track at both ends.
      const x = `calc(0.625em + (100% - 1.25em) * ${r})`;
      fill.style.width = x;
      thumb.style.left = x;
      const t = `${box.dataset.before ?? ''}${Number(input.value).toLocaleString('en-US')}${box.dataset.after ?? ''}`;
      if (out) out.textContent = t;
      input.setAttribute('aria-valuetext', t);
      ride();
    };
    input.addEventListener('input', draw);
    if (bubble) new ResizeObserver(ride).observe(box);
    input.addEventListener('focus', () => thumb.classList.toggle('is-focus', keyboard(input)));
    input.addEventListener('keydown', () => thumb.classList.add('is-focus'));
    input.addEventListener('pointerdown', () => thumb.classList.remove('is-focus'));
    input.addEventListener('blur', () => thumb.classList.remove('is-focus'));
    input.form?.addEventListener('reset', () => setTimeout(draw));
    draw();
  });

  document.querySelectorAll<HTMLElement>('[data-file]').forEach((box) => {
    const input = box.querySelector<HTMLInputElement>('input[type=file]');
    const list = box.querySelector<HTMLElement>('[data-file-list]');
    if (!input || !list || box.dataset.ready) return;
    box.dataset.ready = 'true';
    const first = list.textContent ?? '';
    const draw = () => { list.textContent = input.files?.length ? Array.from(input.files).map((f) => f.name).join(', ') : first; };
    input.addEventListener('change', draw);
    input.addEventListener('focus', () => box.classList.toggle('is-focus', keyboard(input)));
    input.addEventListener('blur', () => box.classList.remove('is-focus'));
    ['dragenter', 'dragover'].forEach((n) => input.addEventListener(n, () => box.classList.add('is-active')));
    ['dragleave', 'drop', 'dragend'].forEach((n) => input.addEventListener(n, () => box.classList.remove('is-active')));
    input.form?.addEventListener('reset', () => setTimeout(draw));
  });

  document.querySelectorAll<HTMLElement>('[data-count]').forEach((out) => {
    const field = out.closest('.form-field')?.querySelector<HTMLTextAreaElement | HTMLInputElement>('[maxlength]');
    if (!field) return;
    const draw = () => { out.textContent = `${field.value.length} / ${field.maxLength}`; };
    field.addEventListener('input', draw);
    field.form?.addEventListener('reset', () => setTimeout(draw));
    draw();
  });

  // Error messages: under the field, in words, instead of the browser's bubble.
  document.querySelectorAll<HTMLElement>('[data-form-error]').forEach((error, i) => {
    const field = error.closest('.form-field');
    const input = field?.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input[name], select[name], textarea[name]');
    if (!field || !input) return;
    error.id ||= `form-error-${i}`;
    const text = error.querySelector<HTMLElement>('[data-form-error-text]') ?? error;
    const drawn = () => field.querySelectorAll<HTMLElement>('.form-input, [data-check].form-check');
    const set = (message: string) => {
      error.classList.toggle('is-open', !!message);
      text.textContent = message;
      drawn().forEach((e) => e.classList.toggle('is-error', !!message));
      [input, field.querySelector('[role=combobox]:not([data-select-label] *)')].forEach((e) => { if (!e) return; if (message) { e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-describedby', error.id); } else { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); } });
    };
    input.addEventListener('invalid', (e) => {
      e.preventDefault();
      const v = input.validity;
      const name = (field.querySelector('[data-label]')?.textContent ?? 'This').replace(/\*/g, '').trim();
      set(error.dataset.formError || (v.customError ? input.validationMessage : v.valueMissing ? (input.type === 'checkbox' ? 'Tick this box to go on.' : input instanceof HTMLSelectElement ? `Choose one: ${name}.` : `${name} is missing.`) : v.typeMismatch && input.type === 'email' ? 'Use an email like name@company.com.' : v.typeMismatch && input.type === 'url' ? 'Use a link like https://company.com.' : input.validationMessage));
      const form = input.form;
      if (form && form.querySelector(':invalid') === input) (field.querySelector<HTMLElement>('[role=combobox]:not([data-select-label] *)') ?? input).focus();
    });
    const clear = () => { if (error.classList.contains('is-open') && input.validity.valid) set(''); };
    input.addEventListener('input', clear);
    input.addEventListener('change', clear);
    input.form?.addEventListener('reset', () => set(''));
  });
}
