import data from '../data/figma-comments.json';

// Figma comments that touch a page: for reference only, they decide nothing
// (PROJECT-RULES §6). Shown in the public list with the owner's OK, 2026-12-08 (§8).
export interface FigmaComment { who: string; date: string; status: 'Open' | 'Resolved'; text: string; link: string }

const byKey = new Map<string, FigmaComment[]>();
for (const c of data.comments) {
  const item: FigmaComment = { who: c.who, date: c.date, status: c.status as FigmaComment['status'], text: c.text, link: `${data.file}#${c.thread}` };
  for (const key of c.on) byKey.set(key, [...(byKey.get(key) ?? []), item]);
}
for (const list of byKey.values()) list.sort((a, b) => b.date.localeCompare(a.date));

/** Comments for a page id, or for a navbar link with no page (`nav:<label>`). */
export const figmaFor = (key: string | undefined): FigmaComment[] => (key ? byKey.get(key) ?? [] : []);
export const figmaText = (key: string) => figmaFor(key).map((c) => `${c.who} ${c.text}`).join(' ');
export const shortDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-CA', { day: 'numeric', month: 'short' });
