// Which pages of the list are built in Webflow: reads every page that stays or
// is new from the Webflow staging site and keeps the ones with content. An
// empty page (navbar and footer only) is not built yet.
//   node site/scripts/webflow-pages.mjs     writes site/src/data/webflow.json
// Run it after a publish to staging, then rebuild the list of pages.
import { readFileSync, writeFileSync } from 'node:fs';

const STAGING = 'https://wf-texada.webflow.io';
const data = (f) => new URL(`../src/data/${f}`, import.meta.url);
const { pages } = JSON.parse(readFileSync(data('pages.json'), 'utf8'));
const urls = [...new Set(pages.filter((p) => ['Keep', 'Keep as is', 'New page'].includes(p.decision) && p.url).map((p) => p.url))];

const built = [];
const failed = [];
async function check(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(STAGING + (url.replace(/\/$/, '') || '/'), { signal: AbortSignal.timeout(30000) });
      if (res.status === 404) return;
      if (!res.ok) throw new Error(res.status);
      const main = (await res.text()).match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
      if (/<section/.test(main)) built.push(url);
      return;
    } catch (e) {
      if (i === 2) failed.push(`${url} (${e.message})`);
    }
  }
}
const queue = [...urls];
await Promise.all(Array.from({ length: 10 }, async () => { while (queue.length) await check(queue.shift()); }));

if (failed.length) {
  console.error(`Nothing written. No answer from ${failed.length} pages:\n${failed.join('\n')}`);
  process.exit(1);
}
const checked = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
writeFileSync(data('webflow.json'), `${JSON.stringify({ staging: STAGING, checked, built: built.sort() }, null, 2)}\n`);
console.log(`${built.length} of ${urls.length} pages are built in Webflow.`);
