// The list of pages in a real browser, from _site/ at the address GitHub
// Pages uses. Run after scripts/pages-site.mjs: node site/tests/browser.mjs [--shots folder]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { fromText } from '../src/lib/changes.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(root, 'package.json'))('@playwright/test');
const { source: axe } = createRequire(path.join(root, 'package.json'))('axe-core');
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/wf-texada/, '');
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, '_site', path.normalize(p));
  if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const url = `${origin}/wf-texada/list-of-pages/`;
const list = JSON.parse(fs.readFileSync(path.join(root, 'site/src/data/pages.json'), 'utf8')).pages;

const browser = await chromium.launch();
const errors = [];
async function open(context, query = '') {
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url + query);
  await page.locator('#edit:enabled').waitFor();
  return page;
}
const shot = async (page, name, full = false) => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: full }); } };
const a11y = async (page, name) => {
  await page.evaluate(axe);
  const r = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }));
  assert.deepEqual(r.violations.map((v) => `${name}: ${v.id} ${v.nodes[0].target}`), []);
};
const count = async (page) => (await page.locator('p[aria-live]').textContent()).trim();
let n = 0;
const ok = (what) => { n++; console.log(`  ok  ${what}`); };

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  let page = await open(context);
  assert.equal(await count(page), `1 to 50 of ${list.length} pages`);
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex, nofollow');
  assert.equal(await page.locator('tbody textarea').count(), 0);
  ok('opens read-only with every page, hidden from search engines');
  await shot(page, 'desktop');
  await a11y(page, 'reading');

  await page.getByRole('group', { name: 'Filter by decision' }).getByRole('button', { name: /^Redirect/ }).click();
  const redirects = list.filter((p) => p.decision === 'Redirect').length;
  assert.match(await count(page), new RegExp(`of ${redirects} pages`));
  await page.getByLabel('Search').fill('bobcat');
  assert.match(await count(page), /^2 pages/);
  assert.match(page.url(), /decision=Redirect/);
  const shared = await open(context, new URL(page.url()).search);
  assert.match(await count(shared), /^2 pages/);
  await shared.close();
  ok('decision filter and search work, and the address can be shared');

  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByRole('button', { name: 'Type' }).click();
  await page.locator('[data-slot=popover-content]').getByText('Partner page', { exact: true }).click();
  await page.keyboard.press('Escape');
  const partners = list.filter((p) => p.type === 'Partner page').length;
  assert.match(await count(page), new RegExp(`(^|of )${partners} pages`));
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByRole('button', { name: 'Page', exact: true }).click();
  assert.equal(await page.locator('th[aria-sort=ascending]').count(), 1);
  await page.getByRole('button', { name: 'Page', exact: true }).click();
  await page.getByRole('button', { name: 'Page', exact: true }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  assert.match(await count(page), /^51 to 100/);
  ok('type filter, sorting and paging work');

  await page.getByLabel('Search').fill('/analytics/');
  await page.getByLabel('Edit mode').click();
  const row = page.locator('[data-id="/analytics/"]');
  await row.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Redirect' }).click();
  await row.getByLabel(/Final outcome/).fill('Redirects to Home (/)');
  await row.getByLabel(/Notes and answers/).fill('Agreed on the call');
  await row.getByText('Hidden from Google').click();
  const before = list.find((p) => p.id === '/analytics/').decision;
  assert.match(await row.textContent(), new RegExp(`Was: ${before}`));
  await shot(page, 'editing');
  await a11y(page, 'editing');
  ok('decision, outcome, note and hidden can be edited, with the old value shown');

  await page.reload();
  await page.locator('#edit:enabled').waitFor();
  await page.getByRole('button', { name: /My changes/ }).click();
  await page.getByLabel('Search').fill('');
  assert.match(await count(page), /^1 page$/);
  assert.match(await page.locator('[data-id="/analytics/"]').textContent(), /Redirects to Home/);
  ok('edits survive a reload');

  await page.getByLabel('Edit mode').click();
  await page.getByRole('button', { name: 'Add a page' }).click();
  await page.getByLabel('Page name').fill('Extra page');
  await page.getByLabel('URL, if it has one').fill('https://texadasoftware.com/about/');
  await page.getByRole('button', { name: 'Add page' }).click();
  assert.match(await page.getByRole('dialog').textContent(), /already in the list/);
  await page.getByLabel('URL, if it has one').fill('extra-page');
  await page.getByRole('button', { name: 'Add page' }).click();
  await page.locator('tbody').getByText('/extra-page/').waitFor();
  ok('a missing page can be added, a double is refused');

  await page.getByRole('button', { name: 'Copy changes' }).click();
  await page.getByLabel('Your name').fill('Sam');
  await page.waitForTimeout(400);
  await shot(page, 'copy');
  await a11y(page, 'copy dialog');
  await page.getByRole('button', { name: 'Copy to clipboard' }).click();
  await page.getByText('Copied. Now paste it and send it.').waitFor();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(text, /2 pages changed by Sam/);
  const sent = fromText(text);
  assert.deepEqual(Object.keys(sent.edits), ['/analytics/']);
  assert.deepEqual(Object.keys(sent.edits['/analytics/']).sort(), ['decision', 'hidden', 'note', 'outcome']);
  assert.equal(sent.added[0].url, '/extra-page/');
  await page.keyboard.press('Escape');
  ok('copy gives readable text that reads back as the same changes');

  const second = await open(context);
  await second.getByText('2 pages changed.').waitFor();
  await page.locator('[data-id="/analytics/"]').getByRole('button', { name: /Undo/ }).click();
  await second.getByText('1 page changed.').waitFor();
  await second.close();
  ok('undo works for one page, and other tabs follow');

  await page.getByRole('button', { name: 'Reset all' }).click();
  await page.getByRole('button', { name: 'Keep my changes' }).click();
  await page.getByRole('alertdialog').waitFor({ state: 'detached' });
  assert.equal(await page.getByText('1 page changed.').count(), 1);
  await page.getByRole('button', { name: 'Reset all' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Reset all' }).click();
  await page.getByText('1 page changed.').waitFor({ state: 'detached' });
  await page.reload();
  await page.locator('#edit:enabled').waitFor();
  assert.equal(await count(page), `1 to 50 of ${list.length} pages`);
  ok('reset asks first, then removes every change for good');
  await context.close();

  const noStore = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await noStore.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  page = await open(noStore, '?q=/analytics/');
  await page.getByLabel('Edit mode').click();
  await page.locator('[data-id="/analytics/"]').getByLabel(/Final outcome/).fill('x');
  await page.getByRole('alert').waitFor();
  ok('a browser that blocks saving gets a warning, not a crash');
  await noStore.close();

  for (const [w, h] of [[390, 844], [820, 1180], [1024, 768], [1240, 820], [1920, 1080]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h } });
    page = await open(c);
    for (const edit of [false, true]) {
      if (edit) await page.getByLabel('Edit mode').click();
      if (edit) await page.getByLabel('Search').fill('');
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${w}px ${edit ? 'editing' : 'reading'}: ${over}px sideways scroll`);
      const cut = await page.evaluate(() => [...document.querySelectorAll('td, td *, li *')].filter((e) => e.offsetParent && !e.closest('.sr-only') && e.getBoundingClientRect().right > (e.closest('td,li').getBoundingClientRect().right + 1)).length);
      const boxes = await page.evaluate(() => [...document.querySelectorAll('[data-slot=select-trigger] [data-slot=select-value]')].filter((e) => e.scrollWidth > e.clientWidth + 1).length);
      assert.equal(boxes, 0, `${w}px: ${boxes} decision boxes cut their text`);
      assert.equal(cut, 0, `${w}px: ${cut} items run out of their cell`);
    }
    await shot(page, `w${w}`);
    if (w === 390) await a11y(page, 'phone');
    await c.close();
  }
  ok('no sideways scroll or cut-off text at 390, 820, 1024, 1240 and 1920');
  assert.deepEqual(errors, []);
  ok('no errors in the console');
  console.log(`${n} checks passed`);
} finally {
  await browser.close();
  server.close();
}
