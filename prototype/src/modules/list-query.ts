// Keeps a Finsweet List's filters, sort and page in the address, in plain
// words: /blog?category=crm&search=quote&sort=oldest&page=2. (Finsweet's own
// fs-list-showquery writes `blog_category_equal=…`; it stays off.) Also shows
// the filters in use, each with a way to remove it, and Reset.
//
// Markup: the filters form has data-list-query="<fs-list-instance>"; each
// field that belongs in the address has data-query="<param>" (radios of one
// group share it). A select's option or a radio may say
// data-query-value="<word>" to use another word in the address than its value
// ("" = leave the parameter out, for the default). Fields with
// data-query-applied show in the applied row:
//   [data-list-applied="<instance>"]   the row, is-active while a filter is in use
//   [data-list-applied-list]           where the filters in use are listed
//   [data-query-clear="<instance>"]    Reset (clears every field)
// A click on the pagination glides back to [data-list-query-top="<instance>"]
// (the filters), under the nav: Finsweet's own scroll anchor lands under the
// nav's strip, which comes back while the page moves up.
import { glideTo } from './glide';

type Ref<T> = { value: T };
type ListInstance = {
  instance?: string;
  currentPage: Ref<number>;
  totalPages: Ref<number>;
  watch: (source: Ref<unknown>, cb: () => void) => () => void;
  triggerHook: (hook: 'filter' | 'sort' | 'pagination') => Promise<unknown>;
};

type FsQueue = { push: (...items: [string, (result: unknown) => void][]) => void };
const onFinsweet = (name: string, callback: (result: unknown) => void) => {
  const w = window as typeof window & { FinsweetAttributes?: FsQueue };
  (w.FinsweetAttributes ||= [] as unknown as FsQueue).push([name, callback]);
};

// The applied row opens and shuts in a short glide (height, the parent's
// gap above it, opacity), so the list under it moves instead of jumping.
// With reduced motion it switches at once.
const rowAnims = new WeakMap<HTMLElement, Animation>();
function showRow(row: HTMLElement, on: boolean, glide = true) {
  if (row.classList.contains('is-active') === on && !rowAnims.has(row)) return;
  rowAnims.get(row)?.cancel();
  rowAnims.delete(row);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  row.classList.add('is-active');
  const parent = row.parentElement;
  const gap = parent ? parseFloat(getComputedStyle(parent).rowGap) || 0 : 0;
  const cs = getComputedStyle(row);
  const open = { height: `${row.offsetHeight}px`, marginTop: '0px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, borderTopWidth: cs.borderTopWidth, opacity: 1 };
  const shut = { height: '0px', marginTop: `${-gap}px`, paddingTop: '0px', paddingBottom: '0px', borderTopWidth: '0px', opacity: 0 };
  if (still || !glide) { row.classList.toggle('is-active', on); return; }
  row.style.overflow = 'hidden';
  const anim = row.animate(on ? [shut, open] : [open, shut], { duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  rowAnims.set(row, anim);
  anim.onfinish = () => {
    rowAnims.delete(row);
    row.style.overflow = '';
    row.classList.toggle('is-active', on);
  };
}

type Field = HTMLInputElement | HTMLSelectElement;

const fire = (el: Field) => {
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
};

// A select's first option is its default and stays out of the address when
// it says nothing itself: Webflow can't put attributes on options.
const wordOf = (el: HTMLOptionElement | HTMLInputElement) =>
  el.dataset.queryValue ?? (el instanceof HTMLOptionElement && el.index === 0 ? '' : el.value);

// One address parameter: a text field, a select, a group of radios, or a
// select with several options ticked (data-multiple, form-select.ts): its
// words go in the address joined by commas, and each gets its own chip.
class Param {
  constructor(readonly name: string, readonly fields: Field[]) {}
  get radios() { return this.fields.filter((f): f is HTMLInputElement => f instanceof HTMLInputElement && f.type === 'radio'); }
  get applied() { return this.fields.some((f) => f.hasAttribute('data-query-applied')); }
  get search() { return this.fields[0] instanceof HTMLInputElement && this.fields[0].type === 'search'; }
  get multi() { const f = this.fields[0]; return f instanceof HTMLSelectElement && f.multiple ? f : null; }
  // The ticked options of a multiple select, the empty one left out.
  get picked() { return this.multi ? [...this.multi.selectedOptions].filter((o) => wordOf(o)) : []; }
  // One entry per chip: its label and how to remove it.
  chips(): { label: string; remove: () => void }[] {
    const m = this.multi;
    if (m) return this.picked.map((o) => ({ label: o.textContent?.trim() ?? '', remove: () => { o.selected = false; fire(m); } }));
    return this.word() ? [{ label: this.label(), remove: () => this.clear() }] : [];
  }
  word() {
    const f = this.fields[0];
    if (this.radios.length) { const r = this.radios.find((x) => x.checked); return r ? wordOf(r) : ''; }
    if (this.multi) return this.picked.map(wordOf).join(',');
    if (f instanceof HTMLSelectElement) { const o = f.selectedOptions[0]; return o ? wordOf(o) : ''; }
    return f.value.trim();
  }
  // What the applied row shows for it: the chosen radio's or option's label, or the typed words.
  label() {
    const f = this.fields[0];
    if (this.radios.length) return this.radios.find((x) => x.checked)?.closest('label')?.textContent?.trim() ?? '';
    if (f instanceof HTMLSelectElement) return f.selectedOptions[0]?.textContent?.trim() ?? '';
    return `“${f.value.trim()}”`;
  }
  // Set from a word; returns the element to fire, or null when nothing matched or changed.
  set(word: string): Field | null {
    const f = this.fields[0];
    if (this.radios.length) {
      const r = this.radios.find((x) => wordOf(x) === word);
      if (!r || r.checked) return null;
      r.checked = true;
      return r;
    }
    if (this.multi) {
      const want = new Set(word.split(',').filter(Boolean));
      let changed = false;
      [...this.multi.options].forEach((o) => { const on = !!wordOf(o) && want.has(wordOf(o)); if (o.selected !== on) { o.selected = on; changed = true; } });
      return changed ? f : null;
    }
    if (f instanceof HTMLSelectElement) {
      const o = [...f.options].find((x) => wordOf(x) === word);
      if (!o || f.value === o.value) return null;
      f.value = o.value;
      return f;
    }
    if (f.value === word) return null;
    f.value = word;
    return f;
  }
  clear() {
    const f = this.fields[0];
    const el = this.radios.length ? this.set(wordOf(this.radios[0])) : this.multi ? this.set('') : f instanceof HTMLSelectElement ? this.set(wordOf(f.options[0])) : this.set('');
    if (el) fire(el);
  }
}

export function initListQuery() {
  document.querySelectorAll<HTMLFormElement>('form[data-list-query]').forEach((form) => {
    const name = form.dataset.listQuery!;
    const byName = new Map<string, Field[]>();
    form.querySelectorAll<Field>('[data-query]').forEach((f) => byName.set(f.dataset.query!, [...(byName.get(f.dataset.query!) ?? []), f]));
    const params = [...byName].map(([n, fs]) => new Param(n, fs));
    const row = document.querySelector<HTMLElement>(`[data-list-applied="${name}"]`);
    const rowList = row?.querySelector<HTMLElement>('[data-list-applied-list]');
    form.addEventListener('submit', (e) => e.preventDefault());

    // Finsweet loads in its own file (finsweet-loader.ts); its standard
    // queue hands over the List instances once they exist.
    onFinsweet('list', (result) => {
      const lists = (Array.isArray(result) ? result : []) as ListInstance[];
      const list = lists.find((l) => l.instance === name) ?? lists[0];
      if (!list) return;

      // The applied row: one removable chip per filter in use.
      const drawApplied = (glide = true) => {
        if (!row || !rowList) return;
        const used = params.filter((p) => p.applied).flatMap((p) => p.chips());
        // Shutting: the old chips stay while the row glides away (it is hidden
        // after). Opening: the chips go in first, so the height is right.
        if (!used.length) { showRow(row, false, glide); return; }
        rowList.replaceChildren(...used.map((p) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'form-chip is-checked list-applied-chip';
          b.setAttribute('aria-label', `Remove ${p.label}`);
          b.innerHTML = '<div class="body-xs is-one-line"></div><div class="form-chip-mark is-checked"><div class="icon"><i class="icon-glyph ph ph-x" aria-hidden="true">&nbsp;</i></div></div>';
          b.querySelector('.body-xs')!.textContent = p.label;
          b.addEventListener('click', async () => {
            p.remove();
            await settle();
            update();
            // The chip is gone: keep the keyboard in the row.
            (rowList.querySelector<HTMLElement>('button') ?? row.querySelector<HTMLElement>('[data-query-clear]'))?.focus();
          });
          return b;
        }));
        showRow(row, true, glide);
      };

      let applying = true;
      const write = () => {
        if (applying) return;
        const url = new URL(location.href);
        params.forEach((p) => {
          const word = p.word();
          if (word) url.searchParams.set(p.name, word);
          else url.searchParams.delete(p.name);
        });
        const page = list.currentPage.value;
        if (page > 1) url.searchParams.set('page', String(page));
        else url.searchParams.delete('page');
        // Several tags read better as crm,productivity than crm%2Cproductivity.
        url.search = url.search.replace(/%2C/gi, ',');
        if (url.href !== location.href) history.replaceState(history.state, '', url);
      };
      const update = () => { write(); drawApplied(); };
      // Removing the last chip collapses the applied row, which slides the
      // cards up under a still pointer; their hover transitions then start,
      // and Finsweet waits for running transitions before it redraws (about
      // 0.6 s: the chip went, then the cards changed). So a chip or Reset
      // lets Finsweet redraw first, and the row changes after.
      const settle = () => list.triggerHook('filter').catch(() => undefined);

      // Read the address once, after Finsweet has read the list.
      const query = new URLSearchParams(location.search);
      params.forEach((p) => {
        const word = query.get(p.name);
        const el = word ? p.set(word) : null;
        if (el) fire(el);
      });
      drawApplied(false);
      const page = Number(query.get('page'));
      // Filters render on the next frames; the page is set once they have.
      // Finsweet skips a page change while a filter or sort is still running,
      // so the page is drawn here once they are done.
      setTimeout(async () => {
        if (page > 1) {
          list.currentPage.value = Math.min(page, Math.max(1, list.totalPages.value));
          await list.triggerHook('pagination');
        }
        applying = false;
        write();
      }, 150);

      let typing = 0;
      params.forEach((p) => p.fields.forEach((f) => {
        f.addEventListener(p.search ? 'input' : 'change', () => {
          clearTimeout(typing);
          typing = window.setTimeout(update, p.search ? 400 : 0);
        });
      }));
      list.watch(list.currentPage as Ref<unknown>, write);

      const top = document.querySelector<HTMLElement>(`[data-list-query-top="${name}"]`);
      document.querySelectorAll<HTMLElement>(`[fs-list-element="pagination-wrapper"][fs-list-instance="${name}"]`).forEach((pages) => {
        pages.addEventListener('click', (e) => {
          if (!top || !(e.target as Element).closest('a, button')) return;
          requestAnimationFrame(() => { if (top.getBoundingClientRect().top < 0) glideTo(top); });
        });
      });

      document.querySelectorAll<HTMLElement>(`[data-query-clear="${name}"]`).forEach((el) => {
        el.addEventListener('click', async (e) => {
          e.preventDefault();
          params.forEach((p) => p.clear());
          list.currentPage.value = 1;
          await settle();
          update();
          form.querySelector<HTMLElement>('input, select')?.focus();
        });
      });
    });
  });
}
