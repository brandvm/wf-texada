// A custom dropdown over a normal select: [data-select] around the select.
//   data-select="search"  a search box on top, for long lists
//   data-select-label="…"  its own name, when it shares a label with another
//     field (the country code of a phone field); its list is then as wide as
//     both. data-short on an option is what the closed field shows, data-image
//     a small picture in front of it.
// The options are the select's own (in Webflow: the field's settings), so an
// editor never touches this. The select keeps the value and sends it. On
// phones and tablets the phone's own picker opens: it is easier to use there.
//   data-multiple on the select (an attribute in Webflow, which has no
//   setting for it) lets visitors tick several options; the panel stays
//   open, and the first, empty option clears them all. It keeps this
//   dropdown on touch screens too: a phone's own multiple picker shows a
//   count, not the field's look.
import { icon, id, make, optionImage, panel } from './form-panel';

// What the closed field says when several options are ticked.
const several = (picked: HTMLOptionElement[]) => `${picked[0].textContent?.trim()} +${picked.length - 1}`;

export function initFormSelect() {
  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
  document.querySelectorAll<HTMLSelectElement>('select[data-multiple]').forEach((select) => {
    if (select.multiple) return;
    select.multiple = true;
    [...select.options].forEach((o) => { o.selected = false; });
  });
  document.querySelectorAll<HTMLElement>('[data-select]').forEach((box) => {
    const select = box.querySelector('select');
    if (!select || box.dataset.ready) return;
    const multi = select.multiple && select.hasAttribute('data-multiple');
    if (select.multiple && !multi) return;
    if (touch && !multi) return;
    box.dataset.ready = 'true';
    const search = box.dataset.select === 'search';
    const own = box.dataset.selectLabel;
    const label = own ? null : box.closest('label');
    const caption = label?.querySelector<HTMLElement>('[data-label]') ?? label?.firstElementChild as HTMLElement | null;
    const key = id('select');
    if (caption && caption !== box) caption.id ||= `${key}-label`;

    const button = make('button', select.className);
    button.type = 'button';
    const value = make('div', 'form-value');
    value.id = `${key}-value`;
    button.append(value);
    button.setAttribute('role', 'combobox');
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', `${key}-list`);
    if (!own) button.setAttribute('aria-labelledby', `${caption && caption !== box ? `${caption.id} ` : ''}${value.id}`);
    select.before(button);
    select.className = 'form-native is-behind';
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    const caret = box.querySelector('.form-icon.is-end');

    const p = panel(box, (own && box.parentElement) || button, '', {
      match: true,
      onClose: () => { button.setAttribute('aria-expanded', 'false'); button.removeAttribute('aria-activedescendant'); button.classList.remove('is-open'); caret?.classList.remove('is-open'); },
    });
    if (own) p.el.classList.add('is-wide');
    let find: HTMLInputElement | null = null;
    if (search) {
      const w = make('div', 'form-search');
      find = make('input', 'form-input is-icon-start');
      find.type = 'text';
      find.placeholder = 'Search';
      find.autocomplete = 'off';
      find.setAttribute('aria-label', 'Search the list');
      find.setAttribute('aria-controls', `${key}-list`);
      const i = make('div', 'form-icon');
      const s = make('div', 'form-icon-size');
      s.append(icon('magnifying-glass'));
      i.append(s);
      w.append(find, i);
      p.el.append(w);
    }
    const list = make('div', 'form-list');
    list.id = `${key}-list`;
    list.setAttribute('role', 'listbox');
    if (multi) list.setAttribute('aria-multiselectable', 'true');
    list.setAttribute('aria-label', own || caption?.textContent?.trim() || 'Options');
    list.tabIndex = -1;
    const none = make('div', 'form-empty body-s', 'Nothing found');
    none.hidden = true;
    none.style.display = 'none';
    p.el.append(list, none);

    let rows: { el: HTMLElement; option: HTMLOptionElement }[] = [];
    let active = -1;
    let typed = '';
    let typedAt = 0;
    const shown = () => rows.filter((r) => r.el.style.display !== 'none' && !r.option.disabled);
    const sync = () => {
      const picked = [...select.selectedOptions].filter((x) => x.value !== '');
      const o = multi ? (picked.length ? picked[0] : select.options[0]) : select.selectedOptions[0];
      value.textContent = (multi && picked.length > 1 ? several(picked) : o?.dataset.short || o?.textContent?.trim()) || ' ';
      const pic = !multi && o ? optionImage(o) : null;
      if (pic) value.prepend(pic);
      if (own) button.setAttribute('aria-label', `${own}: ${o?.textContent?.trim() ?? ''}`);
      value.classList.toggle('is-filled', !!o && o.value !== '');
      rows.forEach((r) => {
        // The empty option clears the field, so it only shows once there is
        // something to clear.
        if (r.option.value === '') r.el.style.display = select.value === '' ? 'none' : '';
        const on = (multi ? r.option.selected : r.option === o) && r.option.value !== '';
        r.el.classList.toggle('is-selected', on);
        r.el.querySelector('.form-option-mark')?.classList.toggle('is-selected', on);
        r.el.setAttribute('aria-selected', String(on));
      });
      button.disabled = select.disabled;
    };
    const build = () => {
      list.textContent = '';
      rows = [];
      const add = (option: HTMLOptionElement) => {
        // The first empty option is the field's hint, not a choice, when the
        // field has to be filled in.
        if (option.value === '' && select.required) return;
        const el = make('div', 'form-option');
        el.id = `${key}-${rows.length}`;
        el.setAttribute('role', 'option');
        const pic = optionImage(option);
        if (pic) el.append(pic);
        el.append(make('div', 'form-option-text', option.textContent?.trim() ?? ''));
        const mark = make('div', 'form-option-mark');
        mark.append(icon('check'));
        el.append(mark);
        if (option.disabled) { el.classList.add('is-disabled'); el.setAttribute('aria-disabled', 'true'); }
        el.addEventListener('pointermove', () => { if (!option.disabled) go(rows.findIndex((r) => r.el === el), false); });
        el.addEventListener('click', () => { if (!option.disabled) pick(option); });
        rows.push({ el, option });
        list.append(el);
      };
      Array.from(select.children).forEach((c) => {
        if (c instanceof HTMLOptGroupElement) {
          const g = make('div', 'form-group body-xs', c.label);
          g.setAttribute('role', 'presentation');
          list.append(g);
          Array.from(c.children).forEach((o) => add(o as HTMLOptionElement));
        } else if (c instanceof HTMLOptionElement) add(c);
      });
      sync();
    };
    const go = (i: number, scroll = true) => {
      active = i;
      rows.forEach((r, k) => r.el.classList.toggle('is-active', k === i));
      const target = find && document.activeElement === find ? find : button;
      const el = rows[i]?.el;
      if (!el) { target.removeAttribute('aria-activedescendant'); return; }
      target.setAttribute('aria-activedescendant', el.id);
      if (scroll) list.scrollTop = Math.max(Math.min(list.scrollTop, el.offsetTop - list.offsetTop - 4), el.offsetTop - list.offsetTop + el.offsetHeight - list.clientHeight + 4);
    };
    const step = (by: number, from = active) => {
      const s = shown();
      if (!s.length) return go(-1);
      const at = s.findIndex((r) => rows.indexOf(r) === from);
      const to = at < 0 ? (by > 0 ? 0 : s.length - 1) : Math.max(0, Math.min(s.length - 1, at + by));
      go(rows.indexOf(s[to]));
    };
    const filter = () => {
      const q = (find?.value ?? '').trim().toLowerCase();
      rows.forEach((r) => { r.el.style.display = r.option.value === '' ? 'none' : !q || r.option.textContent!.toLowerCase().includes(q) ? '' : 'none'; });
      list.querySelectorAll<HTMLElement>('.form-group').forEach((g) => { g.style.display = q ? 'none' : ''; });
      const any = shown().length > 0;
      none.hidden = any;
      none.style.display = any ? 'none' : '';
      go(any ? rows.indexOf(shown()[0]) : -1);
      p.place();
    };
    const open = () => {
      if (p.isOpen() || select.disabled) return;
      if (find) { find.value = ''; rows.forEach((r) => { r.el.style.display = ''; }); sync(); none.hidden = true; none.style.display = 'none'; }
      typed = '';
      p.open();
      button.setAttribute('aria-expanded', 'true');
      button.classList.add('is-open');
      caret?.classList.add('is-open');
      find?.focus({ preventScroll: true });
      const now = rows.findIndex((r) => r.option === [...select.selectedOptions].find((x) => !multi || x.value !== ''));
      if (now >= 0) go(now); else step(1, -1);
    };
    const close = (focus = true) => { if (focus && p.el.contains(document.activeElement)) button.focus({ preventScroll: true }); p.close(); };
    const pick = (option: HTMLOptionElement) => {
      if (multi) {
        // Tick or untick, and keep the panel open; the empty option clears.
        const had = [...select.selectedOptions].some((x) => x.value !== '');
        if (option.value === '') [...select.options].forEach((x) => { x.selected = false; });
        else option.selected = !option.selected;
        sync();
        button.focus({ preventScroll: true });
        if (option.value === '') { p.close(); if (!had) return; }
        else p.place();
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      const changed = !option.selected;
      option.selected = true;
      sync();
      button.focus({ preventScroll: true });
      p.close();
      if (changed) { select.dispatchEvent(new Event('input', { bubbles: true })); select.dispatchEvent(new Event('change', { bubbles: true })); }
    };
    const type = (k: string) => {
      const now = Date.now();
      typed = now - typedAt > 700 ? k : typed + k;
      typedAt = now;
      const s = shown();
      const start = s.findIndex((r) => rows.indexOf(r) === active);
      const same = typed.split('').every((c) => c === typed[0]);
      const q = same ? typed[0] : typed;
      const order = [...s.slice(start + (same ? 1 : 0)), ...s.slice(0, start + (same ? 1 : 0))];
      const hit = order.find((r) => r.option.textContent!.trim().toLowerCase().startsWith(q));
      if (hit) go(rows.indexOf(hit));
    };
    const keys = (e: KeyboardEvent) => {
      const opened = p.isOpen();
      const stop = () => { e.preventDefault(); e.stopPropagation(); };
      if (!opened) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { stop(); open(); }
        else if (!find && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { stop(); open(); type(e.key.toLowerCase()); }
        return;
      }
      if (e.key === 'Escape') { stop(); close(); }
      else if (e.key === 'ArrowDown') { stop(); step(1); }
      else if (e.key === 'ArrowUp') { stop(); step(-1); }
      else if (e.key === 'PageDown') { stop(); step(8); }
      else if (e.key === 'PageUp') { stop(); step(-8); }
      else if (e.key === 'Home' && e.target !== find) { stop(); step(-9999); }
      else if (e.key === 'End' && e.target !== find) { stop(); step(9999); }
      else if (e.key === 'Enter' || (e.key === ' ' && e.target !== find)) { stop(); const r = rows[active]; if (r && r.el.style.display !== 'none') pick(r.option); else close(); }
      else if (e.key === 'Tab') { const r = rows[active]; if (!multi && r && r.el.style.display !== 'none') pick(r.option); else close(false); }
      else if (e.target !== find && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { stop(); type(e.key.toLowerCase()); }
    };
    button.addEventListener('keydown', keys);
    find?.addEventListener('keydown', keys);
    find?.addEventListener('input', filter);
    button.addEventListener('click', (e) => { e.preventDefault(); if (p.isOpen()) close(); else open(); });
    // A press in the list must not take the focus from the button.
    list.addEventListener('mousedown', (e) => e.preventDefault());
    label?.addEventListener('click', (e) => { if (!button.contains(e.target as Node) && !p.el.contains(e.target as Node)) { e.preventDefault(); button.focus(); } });
    select.addEventListener('focus', () => button.focus({ preventScroll: true }));
    select.addEventListener('change', sync);
    select.form?.addEventListener('reset', () => setTimeout(sync));
    new MutationObserver(build).observe(select, { childList: true, subtree: true });
    new MutationObserver(sync).observe(select, { attributes: true, attributeFilter: ['disabled'] });
    button.addEventListener('blur', () => setTimeout(() => { if (p.isOpen() && !p.el.contains(document.activeElement) && document.activeElement !== button) p.close(); }));
    find?.addEventListener('blur', () => setTimeout(() => { if (p.isOpen() && !p.el.contains(document.activeElement) && document.activeElement !== button) p.close(); }));
    build();
  });
}
