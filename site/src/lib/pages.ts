import list from '../data/pages.json';
import type { Page } from './changes';

export const VERSION: string = list.version;
export const PAGES: Page[] = list.pages;
export const LIVE_SITE = 'https://texadasoftware.com';

/** Every decision, with its dot colour and what it means. */
export const DECISIONS: { name: string; dot: string; means: string }[] = [
  { name: 'Keep as is', dot: 'bg-slate-400', means: 'The page stays as it is.' },
  { name: 'Keep', dot: 'bg-sky-600', means: 'The page keeps its URL. The outcome says what it becomes.' },
  { name: 'New page', dot: 'bg-emerald-500', means: 'Not on the live site today.' },
  { name: 'Redirect', dot: 'bg-amber-500', means: 'The old URL sends people to another page.' },
  { name: 'Delete', dot: 'bg-red-600', means: 'The page is removed.' },
  { name: 'Leave alone', dot: 'bg-slate-300', means: 'Not part of this move.' },
  { name: 'Not decided', dot: 'bg-red-400', means: 'Neither the Search Plan nor the Excel says what happens to this page.' },
];
const FIRST = ['Page', 'Landing page'];
export const TYPES = [...FIRST, ...new Set(PAGES.map((p) => p.type).filter((t) => !FIRST.includes(t)))];
/** "Redirects to /x/" groups as "Redirects". */
export const liveGroup = (live: string) => (live.startsWith('Redirects') ? 'Redirects' : live);
