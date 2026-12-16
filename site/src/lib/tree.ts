import type { Page } from './changes';
import sitemap from '../data/sitemap.json';
import navbar from '../data/navbar.json';

/** Decisions that leave no page on the new site. */
export const GONE = ['Redirect', 'Delete', 'Leave alone'];

/** Kinds of page that are CMS items in Webflow (a collection template), not static pages. */
export const CMS_TYPES = ['Blog post', 'News post', 'Webinar', 'Ebook or paper', 'Case study'];

/** What happens to a page in the new site, as the tree shows it. */
export const STATUSES: { name: string; dot: string; means: string; tag?: string }[] = [
  { name: 'Designed by us', dot: 'bg-yellow-400', means: 'One of the pages we design and develop new.', tag: 'border-yellow-400 bg-yellow-300 font-semibold text-black' },
  { name: 'New Designed by us', dot: 'bg-orange-400', means: 'Added to the redesign later (the sitemap sheet\'s NEW REDESIGN column): we design and develop it new.', tag: 'border-orange-400 bg-orange-300 font-semibold text-black' },
  { name: 'Keep as is', dot: 'bg-slate-400', means: 'Moves to the new site as it is, same URL.' },
  { name: 'Keep as is with CMS', dot: 'bg-violet-500', means: 'Moves as it is, same URL, as a CMS collection in Webflow or an item in one.' },
  { name: 'Keep as is, hidden', dot: 'bg-zinc-300', means: 'Moves as it is, same URL, hidden from Google search (ad, onboarding, referral, review site and demo library pages).' },
  { name: 'Open question', dot: 'bg-red-400', means: 'Still waiting on an answer; see the details.' },
];

export interface TreeNode {
  key: string;
  /** stub: a navbar link with no page in the list yet. */
  kind: 'page' | 'group' | 'section' | 'stub';
  label: string;
  url: string;
  status: string;
  /** The sitemap sheet's own status for the item. */
  plan?: string;
  page?: Page;
  /** Old URLs that redirect to this page. */
  redirectsFrom: string[];
  /** A CMS collection or an item in one (Webflow), not a static page. */
  cms?: 'item' | 'collection';
  children: TreeNode[];
}

interface Item { name: string; url?: string; id?: string; status: string; plan: string; prefixes?: string[]; urls?: string[]; types?: string[] }

const norm = (u: string) => (u && !u.endsWith('/') && !u.includes('.') ? `${u}/` : u);
const depth = (u: string) => u.split('/').filter(Boolean).length;

/**
 * The new site as the sitemap sheet draws it: Home, then its clusters,
 * then their pages. Pages the Full Sitemap tab doesn't name one by one are
 * placed by URL prefix or kind (sitemap.json); any page still unplaced lands
 * in "Not placed yet", so every page that stays or is new is in the tree.
 */
export function buildTree(pages: Page[]): { root: TreeNode; count: number } {
  const kept = pages.filter((p) => !GONE.includes(p.decision));
  const from = new Map<string, string[]>();
  for (const p of pages) if (p.decision === 'Redirect' && p.to) {
    const k = norm(p.to);
    from.set(k, [...(from.get(k) ?? []), p.url || p.title]);
  }
  const placed = new Set<string>();
  const byUrl = new Map(kept.filter((p) => p.url).map((p) => [norm(p.url), p]));
  const byId = new Map(kept.map((p) => [p.id, p]));

  const pageNode = (p: Page, status: string, label = p.title, plan?: string): TreeNode => {
    placed.add(p.id);
    return { key: p.id, kind: 'page', label, url: p.url, status, plan, page: p, redirectsFrom: p.url ? from.get(norm(p.url)) ?? [] : [], children: [] };
  };
  const childStatus = (p: Page, _parent: string) => (p.decision === 'Not decided' ? 'Open question' : 'Keep as is');

  /** Nests pages under the deepest page whose URL starts theirs. */
  const nest = (list: Page[], parentStatus: string, top: TreeNode[]) => {
    const nodes = new Map<string, TreeNode>();
    for (const p of [...list].sort((a, b) => depth(a.url) - depth(b.url) || a.url.localeCompare(b.url))) {
      const n = pageNode(p, childStatus(p, parentStatus));
      const u = norm(p.url);
      const parent = [...nodes.keys()].filter((k) => u !== k && u.startsWith(k)).sort((a, b) => b.length - a.length)[0];
      (parent ? nodes.get(parent)!.children : top).push(n);
      if (u) nodes.set(u, n);
    }
  };

  const homePage = byUrl.get('/');
  const root: TreeNode = homePage
    ? pageNode(homePage, sitemap.home.status, 'Home', sitemap.home.plan)
    : { key: '/', kind: 'page', label: 'Home', url: '/', status: sitemap.home.status, redirectsFrom: [], children: [] };

  // Every item's own page is claimed first, so no rule takes it as a child.
  const own = new Map<Item, Page | undefined>();
  for (const s of sitemap.sections) for (const it of s.items as Item[]) {
    const p = it.url ? byUrl.get(norm(it.url)) : it.id ? byId.get(it.id) : undefined;
    own.set(it, p);
    if (p) placed.add(p.id);
  }

  for (const s of sitemap.sections) {
    const section: TreeNode = { key: `section:${s.name}`, kind: 'section', label: s.name, url: '', status: '', redirectsFrom: [], children: [] };
    for (const it of s.items as Item[]) {
      const p = own.get(it);
      const node: TreeNode = p
        ? pageNode(p, it.status, it.name, it.plan)
        : { key: `item:${s.name}:${it.name}`, kind: 'group', label: it.name, url: it.url ?? '', status: it.status, plan: it.plan, redirectsFrom: [], children: [] };
      const mine = kept.filter((r) => !placed.has(r.id) && (
        it.urls?.some((u) => norm(u) === norm(r.url)) ||
        it.prefixes?.some((x) => r.url.startsWith(x)) ||
        it.types?.includes(r.type)));
      nest(mine, it.status, node.children);
      section.children.push(node);
    }
    root.children.push(section);
  }

  const rest = kept.filter((p) => !placed.has(p.id));
  if (rest.length) {
    const section: TreeNode = { key: 'section:rest', kind: 'section', label: 'Not placed yet', url: '', status: '', redirectsFrom: [], children: [] };
    nest(rest, 'Keep as is', section.children);
    root.children.push(section);
  }
  const isItem = (x: TreeNode) => !!x.page && CMS_TYPES.includes(x.page.type);
  const mark = (n: TreeNode) => {
    n.cms = isItem(n) ? 'item' : n.children.some(isItem) ? 'collection' : undefined;
    if (n.cms && n.status === 'Keep as is') n.status = 'Keep as is with CMS';
    if (n.status === 'Keep as is' && n.page?.hidden) n.status = 'Keep as is, hidden';
    n.children.forEach(mark);
    if (n.kind === 'group' && n.status === 'Keep as is' && n.children.length && n.children.every((c) => c.status === 'Keep as is, hidden')) n.status = 'Keep as is, hidden';
  };
  mark(root);
  return { root, count: kept.length };
}

/** Number of pages under a node, itself not counted. */
export const size = (n: TreeNode): number => n.children.reduce((s, c) => s + (c.page ? 1 : 0) + size(c), 0);

interface NavLink { label?: string; url?: string; id?: string; group?: string; links?: NavLink[] }

/**
 * The same pages as buildTree, arranged as the navbar: Home, then one column
 * per menu with its links (and the bar's buttons). A link takes its page from
 * the sitemap tree, with the pages under it, statuses and redirects. Pages no
 * menu links to follow in "Not in the navbar", by sitemap section, so every
 * page is still in the tree once.
 */
export function buildNavTree(pages: Page[]): { root: TreeNode; count: number } {
  const { root: site, count } = buildTree(pages);
  const byUrl = new Map<string, TreeNode>();
  const byId = new Map<string, TreeNode>();
  const walk = (n: TreeNode) => { if (n.page) { byId.set(n.page.id, n); if (n.page.url) byUrl.set(norm(n.page.url), n); } n.children.forEach(walk); };
  walk(site);
  const used = new Set<string>();

  const link = (l: NavLink, path: string): TreeNode => {
    if (l.group) return { key: `nav:${path}:${l.group}`, kind: 'group', label: l.group, url: '', status: '', redirectsFrom: [], children: (l.links ?? []).map((c) => link(c, `${path}:${l.group}`)) };
    const n = l.url ? byUrl.get(norm(l.url)) : l.id ? byId.get(l.id) : undefined;
    if (!n) return { key: `nav:${path}:${l.label}`, kind: 'stub', label: l.label ?? '', url: l.url ?? '', status: '', redirectsFrom: [], children: [] };
    used.add(n.key);
    return { ...n, key: `nav:${n.key}`, label: l.label ?? n.label };
  };

  const root: TreeNode = { ...site, children: [] };
  for (const c of navbar.columns) {
    root.children.push({ key: `section:nav:${c.name}`, kind: 'section', label: c.name, url: '', status: '', redirectsFrom: [], children: (c.links as NavLink[]).map((l) => link(l, c.name)) });
  }
  const rest: TreeNode = { key: 'section:nav:rest', kind: 'section', label: 'Not in the navbar', url: '', status: '', redirectsFrom: [], children: [] };
  for (const s of site.children) {
    const left = s.children.filter((n) => !used.has(n.key));
    if (left.length) rest.children.push({ key: `nav:rest:${s.key}`, kind: 'group', label: s.label, url: '', status: '', redirectsFrom: [], children: left, cms: undefined });
  }
  if (rest.children.length) root.children.push(rest);
  return { root, count };
}
