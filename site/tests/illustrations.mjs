// The start page, the 404 page, the proof of concepts page and every drawing, in a real browser, from _site/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const pw = createRequire(path.join(root, 'package.json'))('@playwright/test');
const { source: axe } = createRequire(path.join(root, 'package.json'))('axe-core');
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const engine = process.argv.includes('--engine') ? process.argv[process.argv.indexOf('--engine') + 1] : 'chromium';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/wf-texada/, '');
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, '_site', path.normalize(p));
  if (!fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const url = `http://127.0.0.1:${server.address().port}/wf-texada/proof-of-concepts/`;
const rows = JSON.parse(fs.readFileSync(path.join(root, 'site/src/data/illustrations.json'), 'utf8'));
const dir = path.join(root, '_site/proof-of-concepts');
const browser = await pw[engine].launch();
let n = 0; const ok = (s) => { n++; console.log(`  ok  ${s}`); };
try {
  // Files: alone, safe, and named so that two on one page never clash.
  const ids = new Set();
  for (const r of rows) for (const still of [false, true]) {
    const s = fs.readFileSync(path.join(dir, still ? 'still' : '', `${r.id}.svg`), 'utf8').replace(/base64,[^"]+/g, 'base64,');
    const odd = s.match(/<script|<text|<foreignObject|NaN|undefined|(href|src)="(?!data:|#)/);
    assert.equal(odd, null, `${r.id}: ${odd}`);
    for (const [, id] of s.matchAll(/\bid="([^"]+)"/g)) { assert.ok(id === r.id || id.startsWith(`${r.id}-`), `${r.id}: id ${id}`); if (!still) { assert.ok(!ids.has(id), `twice: ${id}`); ids.add(id); } }
    for (const [, id] of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(s.includes(`id="${id}"`), `${r.id}: missing ${id}`);
    assert.equal(/@keyframes/.test(s), !still, `${r.id} still=${still}`);
    if (!still) assert.match(s, /prefers-reduced-motion/);
  }
  ok(`${rows.length} files stand alone, with a still copy each`);

  // Motion: something changes, and with reduced motion it equals the still copy.
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  const bad = [];
  // Card stacks (h16, h31 to h33) deal from layers hidden at rest, so their still copy is drawn apart.
  for (const r of rows) {
    const f = fs.readFileSync(path.join(dir, `${r.id}.svg`), 'utf8');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setContent(`<body style="margin:0;background:${r.dark ? '#12171c' : '#f4f5f7'}">${f}`);
    const at = async (t) => { await page.evaluate((ms) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; } }, t * 1000); return page.locator('svg').screenshot(); };
    const frames = []; for (const k of [0.1, 0.25, 0.4, 0.6]) frames.push((await at(r.seconds * k)).toString('base64'));
    if (new Set(frames).size < 2) bad.push(`${r.id} does not move`);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const calm = (await page.locator('svg').screenshot()).toString('base64');
    await page.setContent(`<body style="margin:0;background:${r.dark ? '#12171c' : '#f4f5f7'}">${fs.readFileSync(path.join(dir, 'still', `${r.id}.svg`), 'utf8')}`);
    if (!r.id.endsWith('-stack') && calm !== (await page.locator('svg').screenshot()).toString('base64')) bad.push(`${r.id}: reduced motion is not the finished design`);
  }
  assert.deepEqual(bad, []);
  ok('every drawing moves, and stands still when motion is off');

  // Cut edges: nothing, shadows included, may be drawn outside the file's frame.
  const cut = [], P = 100;
  await page.setViewportSize({ width: 1700, height: 1200 }); await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const r of rows) for (const k of ['still', 0.15, 0.3, 0.5, 0.7]) {
    await page.setContent(`<style>body{margin:0;background:transparent}svg{position:absolute;left:${P}px;top:${P}px;overflow:visible!important}</style>${fs.readFileSync(path.join(dir, k === 'still' ? 'still' : '', `${r.id}.svg`), 'utf8')}`);
    if (k !== 'still') await page.evaluate((ms) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; } }, r.seconds * 1000 * k);
    const png = (await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: r.w + P * 2, height: r.h + P * 2 } })).toString('base64');
    const over = await page.evaluate(async ([d, w, h, p]) => {
      const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode();
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
      const a = x.getImageData(0, 0, i.width, i.height).data; let count = 0;
      for (let y = 0; y < i.height; y++) for (let q = 0; q < i.width; q++) if ((y < p - 1 || q < p - 1 || y > p + h || q > p + w) && a[(y * i.width + q) * 4 + 3] > 2) count++;
      return count;
    }, [png, r.w, r.h, P]);
    if (over) { cut.push(`${r.id} at ${k}`); break; }
  }
  assert.deepEqual(cut, []);
  ok('nothing is cut off at the edges, shadows included');

  for (const [name, width] of [['desktop', 1440], ['tablet', 820], ['phone', 390]]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', ...(engine === 'chromium' && { permissions: ['clipboard-read', 'clipboard-write'] }) });
    const p = await ctx.newPage(); const errors = [];
    p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await p.goto(url);
    await p.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.decode())); });
    assert.equal(await p.locator('[data-card]').count(), rows.length);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${name} scrolls sideways`);
    assert.deepEqual(await p.evaluate(() => [...document.images].filter((i) => { const b = i.getBoundingClientRect(), c = i.parentElement.getBoundingClientRect(); return b.width < 20 || b.width > c.width || b.height > c.height; }).map((i) => i.src)), []);
    if (shots) { fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, `poc-${name}.png`), fullPage: true }); }
    if (width === 1440) {
      assert.equal(await p.locator('meta[name=robots]').getAttribute('content'), 'noindex, nofollow');
      await p.evaluate(axe);
      const a = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }));
      assert.deepEqual(a.violations.map((v) => `${v.id} ${v.nodes[0].target}`), []);
      // Motion off in the visitor's settings: the page starts paused.
      assert.ok((await p.locator('[data-card] img').first().getAttribute('src')).includes('/still/'));
      await p.getByRole('button', { name: 'Play all' }).click();
      assert.ok(!(await p.locator('[data-card] img').first().getAttribute('src')).includes('/still/'));
      await p.getByRole('button', { name: 'Pause all' }).click();
      assert.ok((await p.locator('[data-card] img').first().getAttribute('src')).includes('/still/'));
      const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('link', { name: 'Download Availability card as SVG' }).click()]);
      assert.equal(dl.suggestedFilename(), 'c1-availability.svg');
      if (engine === 'chromium') { await p.getByRole('button', { name: 'Copy the code of Availability card' }).click(); await p.getByText('Copied').first().waitFor(); assert.ok((await p.evaluate(() => navigator.clipboard.readText())).startsWith('<svg')); }
      const zip = await p.request.get(url + 'texada-illustrations.zip'); assert.equal(zip.status(), 200);
    }
    assert.deepEqual(errors, []); await ctx.close(); ok(`page at ${width}px`);
  }
  // Start page and 404 page: links, favicons, no sideways scroll.
  const root0 = url.replace('proof-of-concepts/', '');
  for (const f of ['', '404.html', 'list-of-pages/', 'proof-of-concepts/']) {
    const p = await browser.newPage({ viewport: { width: 390, height: 800 } });
    await p.goto(root0 + f);
    const icons = await p.locator('link[rel=icon], link[rel=apple-touch-icon]').evaluateAll((l) => l.map((x) => x.href));
    assert.equal(icons.length, 3, `${f}: favicons`);
    for (const i of icons) assert.equal((await p.request.get(i)).status(), 200, i);
    if (f === '' || f === '404.html') {
      assert.deepEqual(await p.locator('main a').evaluateAll((l) => l.map((x) => x.getAttribute('href'))), ['list-of-pages', 'proof-of-concepts', 'prototype'].map((x) => `/wf-texada/${x}/`));
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await p.evaluate(axe); assert.deepEqual(await p.evaluate(async () => (await window.axe.run()).violations.filter((v) => v.tags.some((t) => t.startsWith('wcag'))).map((v) => v.id)), []);
      if (shots && !f) { await p.setViewportSize({ width: 1440, height: 700 }); await p.screenshot({ path: path.join(shots, 'start.png') }); }
    }
    await p.close();
  }
  ok('start page, 404 page and favicons');
  console.log(`${n} checks passed (${engine})`);
} finally { await browser.close(); server.close(); }
