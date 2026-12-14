import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, CornerDownRight, ExternalLink, MessageSquareText, Search, Star } from 'lucide-react';
import WebflowBadge from './WebflowBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { inWebflow } from '@/lib/webflow';
import { cn } from '@/lib/utils';
import FigmaNotes from './FigmaNotes';
import { figmaFor } from '@/lib/figma';
import type { Row } from '@/lib/changes';
import { LIVE_SITE } from '@/lib/pages';
import { buildNavTree, buildTree, size, STATUSES, type TreeNode } from '@/lib/tree';

const BIG = 8;
const statusOf = (s: string) => STATUSES.find((x) => x.name === s);
/** Figma comments on a page, or on a navbar link that has no page yet. */
const commentsOf = (n: TreeNode) => figmaFor(n.page?.id ?? (n.kind === 'stub' ? `nav:${n.label}` : undefined));

/** Keys of nodes that start open: Home, the sections, and anything small that isn't CMS. */
function startOpen(root: TreeNode) {
  const open = new Set<string>();
  const walk = (n: TreeNode, depth: number) => {
    if (n.children.length && (depth < 2 || (n.children.length <= BIG && !n.cms))) open.add(n.key);
    n.children.forEach((c) => walk(c, depth + 1));
  };
  walk(root, 0);
  return open;
}

/** Keeps nodes that pass the test, with the nodes above them. */
function prune(n: TreeNode, test: (n: TreeNode) => boolean): TreeNode | null {
  const kids = n.children.map((c) => prune(c, test)).filter(Boolean) as TreeNode[];
  if (kids.length || (n.kind !== 'section' && test(n))) return { ...n, children: kids };
  return null;
}

const keys = (n: TreeNode, out: string[] = []) => { if (n.children.length) out.push(n.key); n.children.forEach((c) => keys(c, out)); return out; };
const countStatus = (n: TreeNode, s: string): number => (n.page && n.status === s ? 1 : 0) + n.children.reduce((t, c) => t + countStatus(c, s), 0);
const countPages = (n: TreeNode, test: (n: TreeNode) => boolean): number => (n.page && test(n) ? 1 : 0) + n.children.reduce((t, c) => t + countPages(c, test), 0);

export default function SiteTree({ rows, mode = 'sitemap' }: { rows: Row[]; mode?: 'sitemap' | 'navbar' }) {
  const { root, count } = useMemo(() => (mode === 'navbar' ? buildNavTree(rows) : buildTree(rows)), [rows, mode]);
  const [open, setOpen] = useState(() => startOpen(root));
  const [q, setQ] = useState('');
  const [only, setOnly] = useState('');
  const box = useRef<HTMLDivElement>(null);
  // The chart is wider than most screens: open it centred on Home.
  useEffect(() => { const b = box.current; if (b) b.scrollLeft = (b.scrollWidth - b.clientWidth) / 2; }, []);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || !!only;
  const test = (n: TreeNode) => (!only || n.status === only) && words.every((w) => `${n.label} ${n.url} ${n.page?.title ?? ''}`.toLowerCase().includes(w));
  const shown = useMemo(() => (filtering ? prune(root, test) ?? { ...root, children: [] } : root), [root, q, only]);
  const found = filtering ? countPages(root, test) : count;
  const toggle = (k: string) => setOpen((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });

  return (
    <TooltipProvider delayDuration={150}>
      <section className="mt-6" aria-labelledby="tree-title">
        <h2 id="tree-title" className="text-lg font-semibold">{mode === 'navbar' ? 'The new site, as the navbar links it' : 'Final list of pages in the new site'}</h2>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          {mode === 'navbar'
            ? <>The same {count} pages, arranged as the prototype's navbar: Home, then each menu and its links, then the bar's buttons. Pages no menu links to are under "Not in the navbar", by sitemap section. A link marked "No page yet" has no page in the list.</>
            : <>{count} pages, arranged as the sitemap sheet: Home, then its clusters.</>}{' '}
          Click a card for the page's details. Redirected and deleted pages are not drawn; the arrow badge on a page lists the old URLs that redirect to it.
        </p>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Show only one status">
          <button type="button" aria-pressed={!only} onClick={() => setOnly('')}
            className={cn('inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              !only ? 'border-foreground bg-foreground text-background' : 'bg-background hover:bg-muted')}>
            All pages <span className={cn('text-xs tabular-nums', !only ? 'opacity-80' : 'text-muted-foreground')}>{count}</span>
          </button>
          {STATUSES.map((s) => {
            const n = countStatus(root, s.name);
            if (!n) return null;
            return (
              <Tooltip key={s.name}>
                <TooltipTrigger asChild>
                  <button type="button" aria-pressed={only === s.name} onClick={() => setOnly((o) => (o === s.name ? '' : s.name))}
                    className={cn('inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                      only === s.name ? 'border-foreground bg-foreground text-background' : 'bg-background hover:bg-muted')}>
                    <span className={cn('size-2 rounded-full', s.dot)} aria-hidden />{s.name}
                    <span className={cn('text-xs tabular-nums', only === s.name ? 'opacity-80' : 'text-muted-foreground')}>{n}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent>{s.means}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a page" aria-label="Find a page" className="h-9 pl-8" />
          </div>
          <Button variant="outline" size="lg" onClick={() => setOpen(new Set(keys(root)))} disabled={filtering}>Expand all</Button>
          <Button variant="outline" size="lg" onClick={() => setOpen(new Set([root.key, ...root.children.map((g) => g.key)]))} disabled={filtering}>Collapse all</Button>
          {filtering && <p className="text-sm text-muted-foreground" aria-live="polite">{found ? `${found} ${found === 1 ? 'page' : 'pages'}` : 'No pages match.'}</p>}
        </div>

        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span><span className="font-medium text-violet-700">Purple titles</span> and the CMS tag are CMS in Webflow: a collection, or an item in one. The others are static pages.</span><span>Scroll sideways to see every section.</span></p>
        <div ref={box} className="mt-2 mx-[calc(50%-50vw)] w-screen overflow-x-auto border-y bg-muted/30 px-4 py-6 sm:px-6 lg:px-8">
          <div className="org" role="tree" aria-label="Pages of the new site">
            <div className="flex flex-col items-center" role="treeitem" aria-expanded aria-level={1}>
              <Title n={root} big />
              {shown.children.length > 0 && <span className="org-stem" aria-hidden />}
              <ul className="org-row" role="group">
                {shown.children.map((g) => (
                  <li key={g.key} className="org-col" role="treeitem" aria-expanded aria-level={2}>
                    <div className="flex w-full items-baseline justify-between gap-2 rounded-lg border bg-background px-3 py-2 shadow-sm">
                      <span className="text-sm font-semibold">{g.label}</span>
                      <span className="text-xs text-muted-foreground tabular-nums">{size(g)}</span>
                    </div>
                    <ul className="tree-list w-64" role="group">
                      {g.children.map((c) => <Node key={c.key} n={c} open={open} toggle={toggle} all={filtering} depth={3} />)}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </TooltipProvider>
  );
}

function Node({ n, open, toggle, all, depth }: { n: TreeNode; open: Set<string>; toggle: (k: string) => void; all: boolean; depth: number }) {
  const has = n.children.length > 0;
  const isOpen = has && (all || open.has(n.key));
  return (
    <li className="tree-item" role="treeitem" aria-expanded={has ? isOpen : undefined} aria-level={depth}>
      <div className="flex min-h-9 items-start gap-2 py-1.5">
        {has ? (
          <button type="button" onClick={() => toggle(n.key)} disabled={all} aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${n.label}, ${size(n)} pages`}
            className="mt-1.5 grid size-6 shrink-0 place-items-center rounded-md border bg-background outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60">
            <ChevronRight className={cn('size-4 transition-transform', isOpen && 'rotate-90')} aria-hidden />
          </button>
        ) : <span className="mt-1.5 flex size-6 shrink-0 items-center" aria-hidden><span className="h-px w-3.5 bg-muted-foreground/45" /></span>}
        <div className="min-w-0 flex-1"><Title n={n} /></div>
      </div>
      {isOpen && (
        <ul className="tree-list" role="group">
          {n.children.map((c) => <Node key={c.key} n={c} open={open} toggle={toggle} all={all} depth={depth + 1} />)}
        </ul>
      )}
    </li>
  );
}

/** A page as a card: the title (the whole card opens the details), its path, then its tags. */
function Title({ n, big }: { n: TreeNode; big?: boolean }) {
  const s = statusOf(n.status);
  const comments = commentsOf(n).length;
  const path = n.page ? n.page.url || 'URL not set yet' : n.kind === 'stub' ? 'No page yet' : '';
  const url = n.page?.url ?? '';
  const tags = !!(s || inWebflow(url) || n.cms || comments || n.redirectsFrom.length);
  return (
    <div className={cn('group relative rounded-lg border bg-background text-left shadow-xs transition-[border-color,box-shadow] hover:border-foreground/40 hover:shadow-md has-[button[data-card]:focus-visible]:ring-3 has-[button[data-card]:focus-visible]:ring-ring/50',
      big ? 'min-w-64 border-2 border-foreground px-5 py-3 text-center' : 'px-2.5 py-2', n.kind === 'stub' && 'border-dashed bg-muted/40 shadow-none')}>
      <Popover>
        <PopoverTrigger asChild>
          <button type="button" data-card aria-label={`${n.label}: details`}
            className={cn('flex w-full items-start gap-1 text-left outline-none after:absolute after:inset-0 after:rounded-lg after:content-[\'\']', big ? 'justify-center text-lg font-bold' : 'text-sm font-semibold leading-snug', n.cms && 'text-violet-700')}>
            <span className="min-w-0 break-words underline-offset-2 group-hover:underline">{n.label}</span>
            {!big && <ChevronRight className="mt-0.5 ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-80 text-sm" align="start">
          <Details n={n} />
        </PopoverContent>
      </Popover>
      {path && (
        <p className={cn('mt-0.5 font-mono text-[11px] leading-tight break-all text-muted-foreground', big && 'text-center', n.page && !n.page.url && 'italic')}>{path}</p>
      )}
      {tags && (
        <div className={cn('mt-2 flex flex-wrap items-center gap-1', big && 'justify-center')}>
          {s && (
            <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2 py-px text-xs whitespace-nowrap', s.tag ?? 'bg-background')}>
              {s.tag ? <Star className="size-3 fill-current" aria-hidden /> : <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden />}{s.name}
            </span>
          )}
          <WebflowBadge url={url} title={n.label} className="relative z-10" />
          {n.cms && (
            <span className="inline-flex items-center rounded-full border border-violet-300 bg-violet-100 px-2 py-px text-xs font-medium whitespace-nowrap text-violet-800"
              title={n.cms === 'collection' ? 'A CMS collection in Webflow' : 'An item in a CMS collection in Webflow'}>
              {n.cms === 'collection' ? 'CMS collection' : 'CMS'}
            </span>
          )}
          {comments > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-dashed bg-background px-1.5 py-px text-xs text-muted-foreground tabular-nums"
              title={`${comments} Figma ${comments === 1 ? 'comment' : 'comments'} about this page. Click the card to read them.`}>
              <MessageSquareText className="size-3" aria-hidden />{comments}<span className="sr-only"> Figma {comments === 1 ? 'comment' : 'comments'}</span>
            </span>
          )}
          {n.redirectsFrom.length > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label={`${n.redirectsFrom.length === 1 ? '1 old URL redirects' : `${n.redirectsFrom.length} old URLs redirect`} here: ${n.redirectsFrom.join(', ')}`}
                  className="relative z-10 inline-flex items-center gap-1 rounded-full border bg-background px-1.5 py-px text-xs text-muted-foreground tabular-nums outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
                  <CornerDownRight className="size-3" aria-hidden />{n.redirectsFrom.length}
                </button>
              </TooltipTrigger>
              <TooltipContent className="block max-w-sm">
                <p className="font-semibold">{n.redirectsFrom.length === 1 ? '1 old URL redirects here' : `${n.redirectsFrom.length} old URLs redirect here`}</p>
                <ul className="mt-1 font-mono">
                  {n.redirectsFrom.slice(0, 12).map((u) => <li key={u} className="break-all">{u}</li>)}
                  {n.redirectsFrom.length > 12 && <li className="font-sans opacity-80">and {n.redirectsFrom.length - 12} more (click the card for all)</li>}
                </ul>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      )}
    </div>
  );
}

function Details({ n }: { n: TreeNode }) {
  const p = n.page;
  const s = statusOf(n.status);
  const pages = size(n);
  const live = p?.url && p.decision !== 'New page' ? `${LIVE_SITE}${p.url}` : '';
  const rows: [string, React.ReactNode][] = [];
  rows.push(['URL', p ? (p.url ? <span className="font-mono text-xs break-all">{p.url}</span> : 'Not set yet') : n.kind === 'stub' ? 'This menu link has no page in the list of pages yet. Its link in the prototype is #.' : 'A group of pages, not a page']);
  if (s) rows.push(['Status', `${s.name}. ${s.means}`]);
  if (n.plan) rows.push(['Sitemap sheet', n.plan]);
  if (p?.outcome) rows.push(['What happens', p.outcome]);
  if (p?.title && p.title !== n.label) rows.push(['Title today', p.title]);
  if (p) rows.push(['Google', p.hidden === true ? 'Hidden from Google' : 'Shown in Google']);
  if (pages) rows.push(['Pages under it', String(pages)]);
  if (n.redirectsFrom.length) rows.push(['Redirects here', <ul className="max-h-40 overflow-auto font-mono text-xs">{n.redirectsFrom.map((u) => <li key={u} className="break-all">{u}</li>)}</ul>]);
  if (p?.note) rows.push(['Note', p.note]);
  if (p?.question) rows.push(['Open question', p.question]);
  return (
    <div>
      <p className="font-semibold">{n.label}</p>
      <dl className="mt-2 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5">
        {rows.flatMap(([k, v]) => [<dt key={`${k}-t`} className="text-xs text-muted-foreground">{k}</dt>, <dd key={`${k}-d`} className="min-w-0">{v}</dd>])}
      </dl>
      <FigmaNotes list={commentsOf(n)} className="mt-3 max-h-72 overflow-auto" />
      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        {live && <a href={live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">Open the live page <ExternalLink className="size-3" aria-hidden /></a>}
        {p && <a href={`?q=${encodeURIComponent(p.url || p.title)}`} className="underline underline-offset-2">Find it in the list of pages</a>}
      </div>
    </div>
  );
}
