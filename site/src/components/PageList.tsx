import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ExternalLink, Filter, Plus, Search, Undo2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { AddPage, ChangesBar } from './Changes';
import FigmaNotes from './FigmaNotes';
import SiteTree from './SiteTree';
import WebflowBadge from './WebflowBadge';
import { cn } from '@/lib/utils';
import { listChanges, merge, setField, show, undoPage, type Field, type Row, type Value } from '@/lib/changes';
import { figmaFor, figmaText } from '@/lib/figma';
import { DECISIONS, LIVE_SITE, liveGroup, PAGES, VERSION } from '@/lib/pages';
import { useStore } from '@/lib/useStore';
import { inWebflow } from '@/lib/webflow';

type SortKey = 'page' | 'decision' | 'source' | 'live';
type Facet = 'type' | 'source' | 'live' | 'hidden' | 'webflow';
const FACETS: { key: Facet; label: string }[] = [
  { key: 'type', label: 'Type' },
  { key: 'source', label: 'Decided in' },
  { key: 'live', label: 'Live today' },
  { key: 'hidden', label: 'Hidden from Google' },
  { key: 'webflow', label: 'In Webflow' },
];
const facetOf = (r: Row, f: Facet) => (f === 'hidden' ? show(r.hidden) : f === 'webflow' ? show(!!inWebflow(r.url)) : f === 'live' ? liveGroup(r.live) : r[f]);
const SIZE = 50;
const dot = (d: string) => DECISIONS.find((x) => x.name === d)?.dot ?? 'bg-slate-300';
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const niceDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-CA', { day: 'numeric', month: 'long', year: 'numeric' });

export default function PageList() {
  const { store, update, ready, saved } = useStore();
  const [editing, setEditing] = useState(false);
  const [q, setQ] = useState('');
  const [decisions, setDecisions] = useState<string[]>([]);
  const [facets, setFacets] = useState<Record<Facet, string[]>>({ type: [], source: [], live: [], hidden: [], webflow: [] });
  const [questions, setQuestions] = useState(false);
  const [figma, setFigma] = useState(false);
  const [mine, setMine] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; up: boolean } | null>(null);
  const [page, setPage] = useState(0);
  const [phone, setPhone] = useState(false);
  const [view, setView] = useState<'list' | 'tree' | 'nav'>('list');
  const top = useRef<HTMLDivElement>(null);

  // Filters live in the address, so a filtered list can be shared.
  useEffect(() => {
    const u = new URLSearchParams(location.search);
    setQ(u.get('q') ?? '');
    setDecisions(u.getAll('decision'));
    setFacets({ type: u.getAll('type'), source: u.getAll('source'), live: u.getAll('live'), hidden: u.getAll('hidden'), webflow: u.getAll('webflow') });
    setQuestions(u.has('questions'));
    setFigma(u.has('figma'));
    const v = u.get('view');
    if (v === 'tree' || v === 'nav') setView(v);
    const m = matchMedia('(max-width: 1239px)');
    const on = () => setPhone(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const u = new URLSearchParams();
    if (q) u.set('q', q);
    decisions.forEach((d) => u.append('decision', d));
    FACETS.forEach(({ key }) => facets[key].forEach((v) => u.append(key, v)));
    if (questions) u.set('questions', '1');
    if (figma) u.set('figma', '1');
    if (view !== 'list') u.set('view', view);
    history.replaceState(null, '', u.size ? `?${u}` : location.pathname);
  }, [ready, q, decisions, facets, questions, figma, view]);

  const rows = useMemo(() => merge(PAGES, store), [store]);
  const changes = useMemo(() => listChanges(PAGES, store), [store]);
  const changedRow = (r: Row) => r.isNew || r.changed.length > 0;

  // Counts on the decision buttons follow the other filters.
  const pool = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return rows.filter((r) => {
      if (questions && !r.question) return false;
      if (figma && !figmaFor(r.id).length) return false;
      if (mine && !changedRow(r)) return false;
      if (!FACETS.every(({ key }) => !facets[key].length || facets[key].includes(facetOf(r, key)))) return false;
      if (!words.length) return true;
      const text = `${r.title} ${r.url} ${r.type} ${r.decision} ${r.outcome} ${r.note} ${r.question} ${r.source} ${r.live} ${figmaText(r.id)}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [rows, q, facets, questions, figma, mine]);
  const found = useMemo(() => {
    const list = decisions.length ? pool.filter((r) => decisions.includes(r.decision)) : pool;
    if (!sort) return list;
    const val = (r: Row) => (sort.key === 'page' ? r.url || r.title : r[sort.key]);
    return [...list].sort((a, b) => val(a).localeCompare(val(b)) * (sort.up ? 1 : -1));
  }, [pool, decisions, sort]);

  const pages = Math.max(1, Math.ceil(found.length / SIZE));
  const at = Math.min(page, pages - 1);
  const shown = found.slice(at * SIZE, (at + 1) * SIZE);
  useEffect(() => setPage(0), [q, decisions, facets, questions, figma, mine, sort]);
  const go = (n: number) => { setPage(n); top.current?.scrollIntoView({ block: 'start' }); };

  const set = (r: Row, f: Field, v: Value) => update((s) => setField(s, r.base ?? r, f, v));
  const undo = (id: string) => update((s) => undoPage(s, id));
  const filtered = !!(q || decisions.length || questions || figma || mine || FACETS.some(({ key }) => facets[key].length));
  const clear = () => { setQ(''); setDecisions([]); setFacets({ type: [], source: [], live: [], hidden: [], webflow: [] }); setQuestions(false); setFigma(false); setMine(false); };
  const toSort = (key: SortKey) => setSort((s) => (s?.key !== key ? { key, up: true } : s.up ? { key, up: false } : null));
  const openQuestions = rows.filter((r) => r.question).length;
  const withFigma = rows.filter((r) => figmaFor(r.id).length).length;

  return (
    <div className={cn('mx-auto max-w-[1600px] px-4 pt-6 sm:px-6 lg:px-8', changes.length ? 'pb-32' : 'pb-12')}>
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Texada: list of pages</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Every page on texadasoftware.com, what the sitemap sheet decided, and what happens to it in the new site. List of {niceDate(VERSION)}.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-lg border px-3 py-2">
          <Switch id="edit" checked={editing} onCheckedChange={setEditing} disabled={!ready} />
          <Label htmlFor="edit" className="cursor-pointer">Edit mode</Label>
        </div>
      </header>

      {editing && (
        <p className="mt-4 rounded-lg border border-brand bg-brand-tint px-3 py-2 text-sm" role="status">
          Change decisions, outcomes and notes below, or add a page. Your edits stay in this browser only. When you are done, use <b>Copy changes</b> at the bottom and send them to the project team.
        </p>
      )}
      {!saved && (
        <p className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm" role="alert">
          This browser isn't letting the page save your edits. Copy them before you close this tab.
        </p>
      )}

      <div className="mt-6 inline-flex rounded-lg border p-1" role="group" aria-label="View">
        {(['list', 'tree', 'nav'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
            className={cn('h-8 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50', view === v ? 'bg-foreground text-background' : 'hover:bg-muted')}>
            {v === 'list' ? 'List of pages' : v === 'tree' ? 'New site' : 'New site by navbar'}
          </button>
        ))}
      </div>

      {view !== 'list' ? <SiteTree key={view} rows={rows} mode={view === 'nav' ? 'navbar' : 'sitemap'} /> : <>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by decision">
        <Chip on={!decisions.length} onClick={() => setDecisions([])} count={pool.length}>All</Chip>
        {DECISIONS.map((d) => {
          const n = pool.filter((r) => r.decision === d.name).length;
          return (
            <Chip key={d.name} on={decisions.includes(d.name)} onClick={() => setDecisions((l) => toggle(l, d.name))} count={n} dot={d.dot} title={d.means} faint={!n}>
              {d.name}
            </Chip>
          );
        })}
      </div>

      <div ref={top} className="mt-4 flex scroll-mt-4 flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages, URLs, notes, comments" aria-label="Search" className="h-9 pl-8" />
        </div>
        {FACETS.map(({ key, label }) => (
          <FacetMenu key={key} label={label} rows={rows} facet={key} picked={facets[key]} onPick={(v) => setFacets((f) => ({ ...f, [key]: v }))} />
        ))}
        <Button variant={questions ? 'default' : 'outline'} size="lg" aria-pressed={questions} onClick={() => setQuestions((v) => !v)}>
          Needs an answer <span className="tabular-nums opacity-70">{openQuestions}</span>
        </Button>
        <Button variant={figma ? 'default' : 'outline'} size="lg" aria-pressed={figma} onClick={() => setFigma((v) => !v)} title="Pages with Figma comments about them. For reference only.">
          Figma comments <span className={cn('tabular-nums', !figma && 'opacity-70')}>{withFigma}</span>
        </Button>
        {(changes.length > 0 || mine) && (
          <Button variant={mine ? 'default' : 'outline'} size="lg" aria-pressed={mine} onClick={() => setMine((v) => !v)}>
            My changes <span className="tabular-nums opacity-70">{changes.length}</span>
          </Button>
        )}
        {filtered && <Button variant="ghost" size="lg" onClick={clear}><X aria-hidden /> Clear filters</Button>}
        {editing && <AddPage rows={rows} onAdd={(p) => update((s) => ({ ...s, added: [p, ...s.added] }))}><Button variant="outline" size="lg" className="ml-auto"><Plus aria-hidden /> Add a page</Button></AddPage>}
      </div>

      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {found.length === 0 ? 'No pages match.' : pages === 1 ? `${found.length} ${found.length === 1 ? 'page' : 'pages'}` : `${at * SIZE + 1} to ${at * SIZE + shown.length} of ${found.length} pages`}
      </p>

      {found.length === 0 ? (
        <div className="mt-3 rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No pages match these filters. <Button variant="link" className="px-1" onClick={clear}>Clear filters</Button>
        </div>
      ) : phone ? (
        <ul className="mt-3 grid items-start gap-3 md:grid-cols-2">
          {shown.map((r) => <Card key={r.id} r={r} editing={editing} set={set} undo={undo} />)}
        </ul>
      ) : (
        <div className="mt-3 rounded-lg border">
          <table className="w-full table-fixed border-collapse text-sm">
            <colgroup><col className="w-[20%]" /><col className="w-[15%]" /><col className="w-[24%]" /><col className="w-[19%]" /><col className="w-[11%]" /><col className="w-[11%]" /></colgroup>
            <thead>
              <tr>
                <Th k="page" sort={sort} onSort={toSort}>Page</Th>
                <Th k="decision" sort={sort} onSort={toSort}>Decision</Th>
                <Th>Final outcome</Th>
                <Th>Notes and answers</Th>
                <Th k="source" sort={sort} onSort={toSort}>Decided in</Th>
                <Th k="live" sort={sort} onSort={toSort}>Live today</Th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} data-id={r.id} className={cn('border-t align-top', changedRow(r) && 'bg-brand-tint/60')}>
                  <td className={cn('p-3', changedRow(r) && 'shadow-[inset_3px_0_0_var(--brand)]')}><PageCell r={r} undo={undo} /></td>
                  <td className="p-3"><DecisionCell r={r} editing={editing} set={set} /></td>
                  <td className="p-3"><TextCell r={r} f="outcome" editing={editing} set={set} /></td>
                  <td className="p-3"><NotesCell r={r} editing={editing} set={set} /></td>
                  <td className="p-3 text-xs break-words text-muted-foreground">{r.source}</td>
                  <td className="p-3 text-xs break-words text-muted-foreground">{r.live}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-end gap-2" aria-label="More pages of the list">
          <Button variant="outline" size="lg" disabled={at === 0} onClick={() => go(at - 1)}><ChevronLeft aria-hidden /> Back</Button>
          <span className="px-2 text-sm text-muted-foreground tabular-nums">{at + 1} of {pages}</span>
          <Button variant="outline" size="lg" disabled={at >= pages - 1} onClick={() => go(at + 1)}>Next <ChevronRight aria-hidden /></Button>
        </nav>
      )}

      </>}

      {changes.length > 0 && <ChangesBar store={store} update={update} changes={changes} />}
    </div>
  );
}

type Set = (r: Row, f: Field, v: Value) => void;
interface CellProps { r: Row; editing: boolean; set: Set }

function Chip({ on, onClick, count, dot, title, faint, children }: { on: boolean; onClick: () => void; count: number; dot?: string; title?: string; faint?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} title={title}
      className={cn('inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        on ? 'border-foreground bg-foreground text-background' : 'bg-background hover:bg-muted', faint && !on && 'text-muted-foreground')}>
      {dot && <span className={cn('size-2 rounded-full', dot)} aria-hidden />}
      {children}
      <span className={cn('text-xs tabular-nums', on ? 'opacity-80' : 'text-muted-foreground')}>{count}</span>
    </button>
  );
}

function FacetMenu({ label, rows, facet, picked, onPick }: { label: string; rows: Row[]; facet: Facet; picked: string[]; onPick: (v: string[]) => void }) {
  const counts = new Map<string, number>();
  rows.forEach((r) => counts.set(facetOf(r, facet), (counts.get(facetOf(r, facet)) ?? 0) + 1));
  const options = [...counts].sort((a, b) => b[1] - a[1]);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="lg" className={cn(picked.length > 0 && 'border-foreground')}>
          <Filter aria-hidden /> {label}
          {picked.length > 0 && <Badge className="tabular-nums">{picked.length}</Badge>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-80 w-72 gap-1 overflow-auto p-2">
        {options.map(([v, n]) => (
          <label key={v} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
            <Checkbox checked={picked.includes(v)} onCheckedChange={() => onPick(toggle(picked, v))} />
            <span className="flex-1">{v}</span>
            <span className="text-xs text-muted-foreground tabular-nums">{n}</span>
          </label>
        ))}
        {picked.length > 0 && <Button variant="ghost" className="mt-1 w-full" onClick={() => onPick([])}>Clear</Button>}
      </PopoverContent>
    </Popover>
  );
}

function Th({ k, sort, onSort, children }: { k?: SortKey; sort?: { key: SortKey; up: boolean } | null; onSort?: (k: SortKey) => void; children: React.ReactNode }) {
  const on = k && sort?.key === k;
  const Icon = !on ? ArrowUpDown : sort!.up ? ArrowUp : ArrowDown;
  return (
    <th scope="col" aria-sort={on ? (sort!.up ? 'ascending' : 'descending') : undefined}
      className="sticky top-0 z-10 border-b bg-muted p-0 text-left text-xs font-semibold first:rounded-tl-lg last:rounded-tr-lg">
      {k ? (
        <button type="button" onClick={() => onSort!(k)} className="flex w-full items-center gap-1.5 px-3 py-2.5 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
          {children} <Icon className={cn('size-3.5', !on && 'opacity-40')} aria-hidden />
        </button>
      ) : <span className="block px-3 py-2.5">{children}</span>}
    </th>
  );
}

function PageCell({ r, undo }: { r: Row; undo: (id: string) => void }) {
  const changed = r.isNew || r.changed.length > 0;
  return (
    <div className="min-w-0">
      <div className="font-semibold break-words">{r.title}</div>
      {r.url && (
        <a href={LIVE_SITE + r.url} target="_blank" rel="noopener noreferrer nofollow"
          className="mt-0.5 inline-flex items-start gap-1 text-xs break-all text-[#12537f] underline-offset-2 hover:underline">
          {r.url} <ExternalLink className="mt-0.5 size-3 shrink-0" aria-hidden /><span className="sr-only">(opens the live page in a new tab)</span>
        </a>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{r.type}<WebflowBadge url={r.url} title={r.title} /></div>
      {changed && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge className="bg-brand text-foreground">{r.isNew ? 'Added by you' : 'Changed by you'}</Badge>
          <Button variant="outline" size="xs" onClick={() => undo(r.id)} aria-label={`Undo changes to ${r.title}`}><Undo2 aria-hidden /> Undo</Button>
        </div>
      )}
    </div>
  );
}

function Was({ r, f }: { r: Row; f: Field }) {
  if (!r.base || !r.changed.includes(f)) return null;
  return <p className="mt-1 text-xs break-words text-muted-foreground">Was: {show(r.base[f])}</p>;
}

function DecisionCell({ r, editing, set }: CellProps) {
  if (!editing) {
    return (
      <div>
        <span className="inline-flex items-center gap-2 font-medium"><span className={cn('size-2 shrink-0 rounded-full', dot(r.decision))} aria-hidden />{r.decision}</span>
        {r.hidden && <div className="mt-1.5"><Badge variant="secondary">Hidden from Google</Badge></div>}
        <Was r={r} f="decision" /><Was r={r} f="hidden" />
      </div>
    );
  }
  return (
    <div>
      <Select value={r.decision} onValueChange={(v) => set(r, 'decision', v)}>
        <SelectTrigger className="w-full" aria-label={`Decision for ${r.title}`}><SelectValue /></SelectTrigger>
        <SelectContent>{DECISIONS.map((d) => <SelectItem key={d.name} value={d.name}><span className={cn('size-2 rounded-full', d.dot)} aria-hidden />{d.name}</SelectItem>)}</SelectContent>
      </Select>
      <Was r={r} f="decision" />
      <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs">
        <Checkbox checked={r.hidden} onCheckedChange={(v) => set(r, 'hidden', v === true)} /> Hidden from Google
      </label>
      <Was r={r} f="hidden" />
    </div>
  );
}

function TextCell({ r, f, editing, set, placeholder }: CellProps & { f: 'outcome' | 'note'; placeholder?: string }) {
  return (
    <div>
      {editing
        ? <Textarea value={r[f]} onChange={(e) => set(r, f, e.target.value)} placeholder={placeholder} rows={2} className="min-h-0 text-sm" aria-label={`${f === 'note' ? 'Notes and answers' : 'Final outcome'} for ${r.title}`} />
        : r[f] && <p className="break-words whitespace-pre-line">{r[f]}</p>}
      <Was r={r} f={f} />
    </div>
  );
}

function NotesCell(props: CellProps) {
  const { r } = props;
  return (
    <div className="grid gap-2">
      {r.question && <p className="rounded-md bg-brand-tint px-2 py-1.5 text-xs [overflow-wrap:anywhere]"><b className="font-semibold">Needs an answer:</b> {r.question}</p>}
      <TextCell {...props} f="note" placeholder={r.question ? 'Type the answer' : 'Add a note'} />
      <FigmaNotes id={r.id} />
    </div>
  );
}

function Card({ r, editing, set, undo }: CellProps & { undo: (id: string) => void }) {
  const changed = r.isNew || r.changed.length > 0;
  return (
    <li data-id={r.id} className={cn('grid gap-3 rounded-lg border p-4', changed && 'border-brand bg-brand-tint/60')}>
      <PageCell r={r} undo={undo} />
      <DecisionCell r={r} editing={editing} set={set} />
      <div><h3 className="mb-1 text-xs font-semibold text-muted-foreground">Final outcome</h3><TextCell r={r} f="outcome" editing={editing} set={set} /></div>
      {(editing || r.note || r.question || figmaFor(r.id).length > 0) && <div><h3 className="mb-1 text-xs font-semibold text-muted-foreground">Notes and answers</h3><NotesCell r={r} editing={editing} set={set} /></div>}
      <p className="text-xs text-muted-foreground">{r.source} · {r.live}</p>
    </li>
  );
}
