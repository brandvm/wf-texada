// Edits people make in their own browser: what changed, the text they send,
// and reading that text back. No browser code here, so it can be tested.
export const FIELDS = ['title', 'decision', 'outcome', 'hidden', 'note'] as const;
export type Field = (typeof FIELDS)[number];
export type Value = string | boolean;

export interface Page {
  id: string; url: string; title: string; type: string; decision: string; outcome: string;
  to: string; hidden: boolean; source: string; live: string; note: string; question: string;
}
export interface Edit { from: Value; to: Value }
export interface Store {
  v: 1;
  name: string;
  edits: Record<string, Partial<Record<Field, Edit>>>;
  added: Page[];
}
export interface Row extends Page { base?: Page; changed: Field[]; isNew: boolean }

export const LABELS: Record<Field, string> = {
  title: 'Page name', decision: 'Decision', outcome: 'Final outcome', hidden: 'Hidden from Google', note: 'Notes and answers',
};
export const MARKER = '--- For the update. Please leave this part in. ---';

export const emptyStore = (): Store => ({ v: 1, name: '', edits: {}, added: [] });

/** Reads a saved store; anything unreadable becomes an empty one. */
export function readStore(text: string | null): Store {
  if (!text) return emptyStore();
  try {
    const s = JSON.parse(text);
    if (s?.v !== 1 || typeof s.edits !== 'object' || !s.edits || !Array.isArray(s.added)) return emptyStore();
    return { v: 1, name: typeof s.name === 'string' ? s.name : '', edits: s.edits, added: s.added };
  } catch { return emptyStore(); }
}

export function setField(store: Store, page: Page, field: Field, value: Value): Store {
  if (store.added.some((p) => p.id === page.id)) {
    return { ...store, added: store.added.map((p) => (p.id === page.id ? { ...p, [field]: value } : p)) };
  }
  const row = { ...store.edits[page.id] };
  if (page[field] === value) delete row[field];
  else row[field] = { from: page[field], to: value };
  const edits = { ...store.edits };
  if (Object.keys(row).length) edits[page.id] = row;
  else delete edits[page.id];
  return { ...store, edits };
}

export function undoPage(store: Store, id: string): Store {
  const edits = { ...store.edits };
  delete edits[id];
  return { ...store, edits, added: store.added.filter((p) => p.id !== id) };
}

/** Drops edits the list has since taken over. Every other edit is kept. */
export function prune(store: Store, pages: Page[]): Store {
  const byId = new Map(pages.map((p) => [p.id, p]));
  const edits: Store['edits'] = {};
  for (const [id, row] of Object.entries(store.edits)) {
    const page = byId.get(id);
    const left = Object.entries(row).filter(([f, e]) => !page || page[f as Field] !== e!.to);
    if (left.length) edits[id] = Object.fromEntries(left);
  }
  const urls = new Set(pages.map((p) => p.url).filter(Boolean));
  return { ...store, edits, added: store.added.filter((p) => !p.url || !urls.has(p.url)) };
}

export function merge(pages: Page[], store: Store): Row[] {
  const rows: Row[] = pages.map((base) => {
    const row = store.edits[base.id];
    if (!row) return { ...base, changed: [], isNew: false };
    const out: Row = { ...base, base, changed: Object.keys(row) as Field[], isNew: false };
    for (const [f, e] of Object.entries(row)) Object.assign(out, { [f]: e!.to });
    return out;
  });
  return [...store.added.map((p): Row => ({ ...p, changed: [], isNew: true })), ...rows];
}

export interface Change { id: string; url: string; title: string; isNew: boolean; fields: { field: Field; from: Value; to: Value; stale: boolean }[] }

export function listChanges(pages: Page[], store: Store): Change[] {
  const byId = new Map(pages.map((p) => [p.id, p]));
  const edited = Object.entries(store.edits).map(([id, row]): Change => {
    const page = byId.get(id);
    return {
      id, url: page?.url ?? id, title: page?.title ?? id, isNew: false,
      fields: FIELDS.filter((f) => row[f]).map((f) => ({
        field: f, ...row[f]!, stale: !page || page[f] !== row[f]!.from,
      })),
    };
  });
  const added = store.added.map((p): Change => ({
    id: p.id, url: p.url, title: p.title, isNew: true,
    fields: FIELDS.filter((f) => p[f] !== '' && p[f] !== false).map((f) => ({ field: f, from: '', to: p[f], stale: false })),
  }));
  return [...edited, ...added];
}

export const show = (v: Value) => (v === true ? 'Yes' : v === false ? 'No' : v === '' ? '(empty)' : v);

export function toText(pages: Page[], store: Store, version: string, date: string): string {
  const changes = listChanges(pages, store);
  const by = store.name.trim();
  const head = `Texada list of pages: ${changes.length} ${changes.length === 1 ? 'page' : 'pages'} changed${by ? ` by ${by}` : ''}, ${date}`;
  const body = changes.map((c, i) => [
    `${i + 1}. ${c.title}${c.url ? ` (${c.url})` : ''}${c.isNew ? ' [new page]' : ''}`,
    ...c.fields.map((f) => (c.isNew ? `   ${LABELS[f.field]}: ${show(f.to)}` : `   ${LABELS[f.field]}: ${show(f.from)} -> ${show(f.to)}`)),
  ].join('\n'));
  const data = { list: version, by, date, edits: store.edits, added: store.added };
  return [head, '', body.join('\n\n'), '', MARKER, JSON.stringify(data)].join('\n');
}

/** The data part of a sent text. Copes with lines an email program wrapped. */
export function fromText(text: string): { list: string; by: string; date: string; edits: Store['edits']; added: Page[] } {
  const at = text.lastIndexOf(MARKER);
  const rest = at >= 0 ? text.slice(at + MARKER.length) : text;
  const start = rest.indexOf('{');
  const end = rest.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('No changes found in this text. The last part may be missing.');
  const data = JSON.parse(rest.slice(start, end + 1).replace(/\r?\n/g, ' ').replace(/[“”]/g, '"'));
  return { list: data.list ?? '', by: data.by ?? '', date: data.date ?? '', edits: data.edits ?? {}, added: data.added ?? [] };
}

/** Applies sent changes to the list. A value that changed since is a conflict and is left alone. */
export function apply(pages: Page[], sent: { edits: Store['edits']; added: Page[] }) {
  const done: string[] = [];
  const conflicts: string[] = [];
  const out = pages.map((p) => ({ ...p }));
  const byId = new Map(out.map((p) => [p.id, p]));
  for (const [id, row] of Object.entries(sent.edits)) {
    const page = byId.get(id);
    for (const [k, e] of Object.entries(row)) {
      const f = k as Field;
      if (!FIELDS.includes(f) || !e) { conflicts.push(`${id}: unknown field "${k}"`); continue; }
      if (!page) { conflicts.push(`${id}: not in the list any more`); continue; }
      if (typeof e.to !== typeof page[f]) { conflicts.push(`${id}: ${LABELS[f]} has the wrong kind of value`); continue; }
      if (page[f] === e.to) continue;
      if (page[f] !== e.from) { conflicts.push(`${id}: ${LABELS[f]} is now "${show(page[f])}", they changed "${show(e.from)}" to "${show(e.to)}"`); continue; }
      Object.assign(page, { [f]: e.to });
      done.push(`${id}: ${LABELS[f]} -> ${show(e.to)}`);
    }
  }
  for (const p of sent.added) {
    if (out.some((o) => o.id === p.id || (p.url && o.url === p.url))) { conflicts.push(`${p.url || p.title}: already in the list`); continue; }
    out.push({ id: p.url || p.id, url: String(p.url ?? ''), title: String(p.title ?? ''), type: String(p.type ?? 'Page'), decision: String(p.decision ?? 'Not decided'), outcome: String(p.outcome ?? ''), to: '', hidden: p.hidden === true, source: String(p.source ?? ''), live: String(p.live ?? 'Not checked'), note: String(p.note ?? ''), question: '' });
    done.push(`${p.url || p.title}: added`);
  }
  return { pages: out, done, conflicts };
}
