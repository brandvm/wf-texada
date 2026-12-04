// The style guide prints the variables' published values, so a change in the
// Variables panel shows up after the next publish, without editing this page.
// Webflow can't bind text to a variable, but its stylesheet holds every
// variable and may be read by the page. The text already on the page is the
// fallback (and what the Designer canvas shows: scripts don't run there).
//
//   [data-sg-var]             a row or swatch for one variable
//     inside [data-sg-modes]  a table: one cell per mode (base, 991, 767, 479, dark)
//   [data-var][data-fmt]      one value in a sentence: hex, rgb, px, em, %, num;
//                             data-bp for a breakpoint, data-also to follow a role
//   [data-contrast="fg bg"]   a contrast badge of two variables
//   [data-scale="1440"]       a row of the scaling table
// Names are not live: a renamed or deleted variable is marked, and a new one
// is added to its table with a "New" mark, so the page never hides a change.
type Values = Record<string, string>;
const BP = ['479', '767', '991'];

function readVariables() {
  const vars = new Map<string, Values>();
  const put = (rules: CSSRuleList, media: string) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSMediaRule) {
        const m = r.media.mediaText.match(/max-width:\s*(\d+)px/);
        if (m) put(r.cssRules, m[1]);
      } else if (r instanceof CSSStyleRule) {
        const where = /(^|,)\s*(:root|body)\s*(,|$)/.test(r.selectorText) ? media || 'base' : !media && /\.is-dark(?![\w-])/.test(r.selectorText) && !/[ >+~]/.test(r.selectorText.trim()) ? 'dark' : '';
        if (!where) continue;
        for (const k of Array.from(r.style)) if (k.startsWith('--_')) vars.set(k, { ...vars.get(k), [where]: r.style.getPropertyValue(k).trim() });
      }
    }
  };
  for (const s of Array.from(document.styleSheets)) { try { put(s.cssRules, ''); } catch { /* another site's stylesheet */ } }
  return vars;
}

export function initLiveValues() {
  const guide = document.querySelector('.sg-content');
  if (!guide) return;
  let vars = new Map<string, Values>();

  // The value as written, for a mode: the smallest breakpoint that has one.
  const raw = (name: string, mode = 'base'): string | undefined => {
    const v = vars.get(name);
    if (!v) return undefined;
    if (mode === 'dark') return v.dark ?? v.base;
    if (mode === 'base') return v.base;
    for (const b of BP.slice(BP.indexOf(mode))) if (v[b] !== undefined) return v[b];
    return v.base;
  };
  const target = (value: string | undefined) => value?.match(/^var\((--[\w-]+)\)$/)?.[1];
  const resolve = (name: string, mode = 'base', depth = 0): string | undefined => {
    const v = raw(name, mode);
    const to = target(v);
    return to && depth < 8 ? resolve(to, mode, depth + 1) : v;
  };
  const names = new Map<string, string>();
  const words = (slug: string) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  const title = (css: string) => names.get(css) ?? css.replace(/^--_[\w-]*?---/, '').split('--').map(words).join(' / ');

  const round = (n: number, d = 2) => String(Math.round(n * 10 ** d) / 10 ** d);
  const probe = document.createElement('i');
  probe.hidden = true;
  document.body.append(probe);
  const color = (v: string) => {
    probe.style.color = '';
    probe.style.color = v;
    const m = getComputedStyle(probe).color.match(/[\d.]+/g)?.map(Number);
    return probe.style.color && m ? { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 } : null;
  };
  const isColor = (v: string) => /^(#|rgb|hsl|oklch|color)/i.test(v);
  const hex = (v: string) => { const c = color(v); return c ? `#${[c.r, c.g, c.b, ...(c.a < 1 ? [Math.round(c.a * 255)] : [])].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}` : v; };
  const text = (v: string) => {
    if (isColor(v)) return hex(v);
    const em = v.match(/^(-?[\d.]+)(em|rem)$/);
    return em ? `${round(+em[1], 4)}${em[2]} · ${round(+em[1] * 16)}px` : v.replace(/["']/g, '');
  };
  const format = (v: string, fmt: string) => {
    const n = parseFloat(v);
    if (fmt === 'hex') return hex(v).toUpperCase();
    if (fmt === 'rgb') { const c = color(v); return c ? `rgb(${c.r}, ${c.g}, ${c.b})` : v; }
    if (fmt === 'px') return `${round(n * (/em$/.test(v) ? 16 : 1))}px`;
    if (fmt === '%') return `${round(n * 100, 1)}%`;
    return text(v);
  };
  const lum = (v: string) => { const c = color(v); if (!c) return 0; const [r, g, b] = [c.r, c.g, c.b].map((x) => { const s = x / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

  const write = (el: Element | null | undefined, s: string) => {
    if (!el || el.textContent === s) return;
    el.textContent = s;
    (el as HTMLElement).dataset.sgLive = 'changed';
  };
  const mark = (row: Element, kind: string, label: string) => {
    row.classList.toggle('is-flagged', !!label);
    let tag = row.querySelector('.sg-flag');
    if (!label) return tag?.remove();
    if (!tag) { tag = document.createElement('span'); (row.querySelector('.sg-table-key, .sg-swatch-name') ?? row).append(tag); }
    tag.className = `sg-flag is-${kind}`;
    tag.textContent = label;
  };

  function refresh() {
    vars = readVariables();
    if (!vars.size) return;
    const rows = Array.from(guide!.querySelectorAll<HTMLElement>('[data-sg-var]'));
    rows.forEach((r) => { if (!r.dataset.sgNew) names.set(r.dataset.sgVar!, (r.querySelector('.sg-table-key, .sg-swatch-name')?.firstChild?.textContent ?? '').trim()); });
    const groups = new Map<string, string>(); // colour swatches carry the last part of their name only
    guide!.querySelectorAll<HTMLElement>('.sg-swatch[data-sg-var]').forEach((s) => groups.set(s.dataset.sgVar!, s.closest('.sg-row')?.querySelector('.sg-row-name')?.textContent?.split(' / ').pop() ?? ''));

    for (const r of rows) {
      const name = r.dataset.sgVar!;
      const there = vars.has(name);
      mark(r, 'gone', there ? '' : 'Renamed or deleted');
      if (!there) continue;
      const swatch = r.querySelector('.sg-swatch-value');
      if (swatch) { const v = resolve(name); if (v) write(swatch, text(v)); continue; }
      const modes = r.closest<HTMLElement>('[data-sg-modes]')?.dataset.sgModes?.split(',') ?? ['base'];
      Array.from(r.querySelectorAll('.sg-table-cell')).slice(0, modes.length).forEach((cell, i) => {
        const v = raw(name, modes[i]);
        if (v === undefined) return;
        const to = target(v);
        const label = to ? (groups.get(to) ? `${groups.get(to)} / ${title(to)}` : title(to)) : text(v);
        const d = cell.querySelector<HTMLElement>('.sg-dot .sg-swatch-color');
        const shown = cell.querySelector(':scope > div:last-child');
        // A role that points at another colour now: show the new one's dot too.
        if (d && to) { const c = resolve(name, modes[i]); if (c && hex(c) !== hex(getComputedStyle(d).backgroundColor)) d.style.backgroundColor = c; }
        if (shown && shown.firstElementChild === null) write(shown, label);
      });
    }

    // Variables added since this page was made.
    guide!.querySelectorAll<HTMLElement>('[data-sg-modes]').forEach((t) => {
      const list = Array.from(t.querySelectorAll<HTMLElement>('[data-sg-var]'));
      const prefix = list[0]?.dataset.sgVar?.match(/^--_[\w-]*?---/)?.[0];
      if (!prefix) return;
      const modes = t.dataset.sgModes!.split(',');
      list.filter((r) => r.dataset.sgNew && !vars.has(r.dataset.sgVar!)).forEach((r) => r.remove());
      for (const name of vars.keys()) {
        if (!name.startsWith(prefix) || guide!.querySelector(`[data-sg-var="${name}"]`)) continue;
        const row = list[list.length - 1].cloneNode(true) as HTMLElement;
        row.dataset.sgVar = name;
        row.dataset.sgNew = 'true';
        row.querySelector('.sg-table-key')!.textContent = title(name);
        row.querySelectorAll('.sg-table-cell').forEach((c, i) => { c.textContent = ''; if (i < modes.length) { const d = document.createElement('div'); d.textContent = text(resolve(name, modes[i]) ?? ''); c.append(d); } });
        mark(row, 'new', 'New');
        list[list.length - 1].after(row);
      }
    });

    guide!.querySelectorAll<HTMLElement>('[data-var]').forEach((e) => {
      const v = resolve(e.dataset.var!, e.dataset.bp);
      if (v === undefined) return;
      const s = format(v, e.dataset.fmt ?? '');
      write(e, s);
      if (e.dataset.copy !== undefined) e.dataset.copy = s;
    });
    guide!.querySelectorAll<HTMLElement>('[data-contrast]').forEach((e) => {
      const [a, b] = e.dataset.contrast!.split(' ').map((n) => (n.startsWith('--') ? resolve(n) : n));
      if (!a || !b) return;
      const r = ratio(a, b);
      write(e, `${r.toFixed(1)} · ${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'Large only' : 'Fails'}`);
      e.classList.toggle('is-mid', r < 4.5 && r >= 3);
      e.classList.toggle('is-bad', r < 3);
    });
    // The scaling numbers are the repo's, the container and gap are Webflow's.
    const root = getComputedStyle(document.documentElement);
    const size = (n: string) => parseFloat(root.getPropertyValue(n));
    const [ideal, min, max, unit, wide, wideMax] = ['--size-container-ideal', '--size-container-min', '--size-container-max', '--size-unit', '--size-container-wide', '--size-container-wide-max'].map(size);
    if (ideal) guide!.querySelectorAll<HTMLElement>('[data-scale]').forEach((r) => {
      const w = +r.dataset.scale!;
      // the same curve as styles.css §01; wide screens grow again, if set
      const frame = Math.max(Math.min(max, Math.max(min, w)), wide ? Math.min((w * ideal) / wide, wideMax) : 0);
      const base = (frame / ideal) * unit;
      const em = (n: string) => parseFloat(resolve(n) ?? '0') * base;
      const c = r.querySelectorAll('.sg-table-cell');
      const box = Math.min(em('--_layout---container--max-width'), w);
      [`${base.toFixed(1)}px`, `${Math.round(box)}px`, `${em('--_layout---grid--gap').toFixed(1)}px`, `${Math.round((w - box) / 2)}px`].forEach((s, i) => write(c[i], s));
    });
    // Type specimens: what is drawn on this screen.
    guide!.querySelectorAll<HTMLElement>('.sg-row-demo [data-sg-type]').forEach((e) => {
      const note = e.closest('.sg-row')?.querySelector('.sg-row-note');
      if (!note) return;
      const c = getComputedStyle(e);
      const f = parseFloat(c.fontSize);
      const body = parseFloat(getComputedStyle(document.body).fontSize);
      const ls = c.letterSpacing === 'normal' ? 0 : (parseFloat(c.letterSpacing) / f) * 100;
      const first = note.getAttribute('data-sg-note') ?? (note.textContent ?? '').split('. Size')[0].replace(/\.$/, '');
      note.setAttribute('data-sg-note', first);
      write(note, `${first}. Now ${round((f / body) * 16, 1)}px, line ${Math.round((parseFloat(c.lineHeight) / f) * 100)}%, spacing ${round(ls, 1)}%, weight ${c.fontWeight}.`);
    });
    guide!.setAttribute('data-sg-live-vars', String(vars.size));
  }
  refresh();
  window.addEventListener('load', refresh);
  window.addEventListener('sg-refresh', refresh);
  let t = 0;
  window.addEventListener('resize', () => { clearTimeout(t); t = window.setTimeout(refresh, 250); });
}
