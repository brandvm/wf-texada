// The built prototype, served the way GitHub Pages serves it.
//   pnpm check:built            dist/ on this computer (run pnpm build:pages first)
//   pnpm check:built <address>  the live one, e.g. https://brandvm.github.io/wf-texada/prototype/
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(root, '../package.json'))('@playwright/test');
const BASE = '/wf-texada/prototype/';
let at = process.argv[2];
let server;
if (!at) {
  const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain' };
  server = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x');
    if (!u.pathname.startsWith(BASE)) { r.writeHead(404).end('outside'); return; }
    let f = path.join(root, 'dist', decodeURIComponent(u.pathname.slice(BASE.length)));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!u.pathname.endsWith('/')) { r.writeHead(301, { location: `${u.pathname}/${u.search}` }).end(); return; } f = path.join(f, 'index.html'); }
    if (!fs.existsSync(f)) { r.writeHead(404).end('no file'); return; }
    r.writeHead(200, { 'content-type': types[path.extname(f).slice(1)] ?? 'application/octet-stream' }).end(fs.readFileSync(f));
  }).listen(0);
  at = `http://127.0.0.1:${server.address().port}${BASE}`;
}
const browser = await chromium.launch();
const errors = [];
let n = 0;
const ok = (t) => { n++; console.log(`  ok  ${t}`); };
try {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await c.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  p.on('requestfailed', (r) => !/ERR_ABORTED/.test(r.failure()?.errorText ?? '') && errors.push(`failed ${r.url()}`));
  for (const page of ['', 'start/', ...['overview', 'foundations', 'typography', 'components', 'sections', 'how-to-edit', 'other-classes'].map((x) => `design/${x}/`), 'design/menus/']) {
    await p.goto(at + page); await p.waitForTimeout(2500);
    const s = await p.evaluate(() => ({ title: document.title, robots: document.querySelector('meta[name=robots]')?.content, loading: document.documentElement.classList.contains('is-loading'), font: document.fonts.check('16px Montserrat'), family: getComputedStyle(document.querySelector('h1')).fontFamily, broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src')).map((i) => i.src), bar: document.querySelector('.nav-bar').getBoundingClientRect().height, z: getComputedStyle(document.querySelector('.g-nav-w')).zIndex, wide: document.documentElement.scrollWidth > innerWidth, outside: [...document.querySelectorAll('a[href^="/"]:not([data-unbuilt])')].map((a) => a.getAttribute('href')).filter((h) => !h.startsWith('/wf-texada/prototype/')) }));
    assert.match(s.robots, /noindex/); assert.equal(s.loading, false); assert.ok(s.font && s.family.startsWith('Montserrat'), s.family); assert.deepEqual(s.broken, []); assert.equal(s.z, '99999'); assert.equal(s.wide, false); assert.deepEqual(s.outside, []); assert.ok(s.bar > 50 && s.bar < 62);
    ok(`${page || 'Home'}: "${s.title}", fonts, pictures and scripts load, not for search engines`);
  }
  await p.goto(at); await p.waitForTimeout(1500);
  await p.locator('[data-hero-tab]').nth(2).click(); await p.waitForTimeout(1300);
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.hero-photo')].map((i) => Number(getComputedStyle(i).opacity) > 0.99 && i.naturalWidth > 1000)), [false, false, true, false]);
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('.hero-card')].every((i) => i.complete && i.naturalWidth > 0)));
  const fy = await p.evaluate(() => document.querySelector('.g-main-w > .g-footer-w').getBoundingClientRect().top + scrollY); assert.ok(fy >= 900);
  ok('Home: the scenes change, all photos and drawings load, the footer is below the first screen');
  await p.goto(`${at}start/`); await p.waitForTimeout(800);
  await p.locator('a.start-step', { has: p.locator('.d6', { hasText: /^Design system$/ }) }).click(); await p.waitForURL('**/design/overview/**'); await p.waitForTimeout(1200);
  // its sidebar opens the other pages of the guide
  await p.locator('[data-sg-nav] a', { hasText: 'Components' }).first().click(); await p.waitForURL('**/design/components/'); await p.waitForTimeout(2000);
  const g = await p.evaluate(() => ({ live: Number(document.querySelector('.sg-content').dataset.sgLiveVars), lenis: document.documentElement.classList.contains('lenis'), frames: [...document.querySelectorAll('iframe')].map((f) => f.getAttribute('src')), combo: document.querySelectorAll('#form-elements [role=combobox]').length, flags: [...document.querySelectorAll('.sg-flag')].map((e) => e.parentElement.textContent) }));
  assert.ok(g.live > 200, `${g.live} variables read`); assert.equal(g.lenis, true); assert.ok(g.combo > 8); assert.deepEqual(g.flags, []);
  for (const f of g.frames.filter((x) => x?.startsWith('/'))) assert.equal((await p.request.get(new URL(f, at).href)).status(), 200, f);
  ok(`style guide: its sidebar opens Components; ${g.live} live values, smooth scroll, ${g.combo} custom fields, frames load`);
  await p.locator('[data-copy-file$="logo-on-light.svg"]').click(); await p.waitForTimeout(700);
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /^<svg/);
  for (const e of ['svg', 'webp', 'png']) { const [d] = await Promise.all([p.waitForEvent('download'), p.locator(`a[download="texada-logo-on-dark.${e}"]`).click()]); assert.equal(await d.failure(), null); }
  ok('the logo copies and downloads');
  await p.goto(at); await p.waitForTimeout(1500); await p.click('[data-nav-trigger=solutions]'); await p.waitForTimeout(1300);
  assert.equal(await p.locator('.nav-panel.is-open').count(), 1); const before = p.url(); await p.locator('[data-nav-menu=solutions] a[data-unbuilt]').first().click(); await p.waitForTimeout(500); assert.equal(p.url(), before);
  ok('the menu opens; a link to a page that is not built does nothing');
  await p.goto(`${at}design/overview/`); await p.waitForTimeout(1200); await p.locator('.sg-back').click(); await p.waitForURL((u) => u.pathname === BASE); assert.equal(await p.locator('[data-hero-scenes]').count(), 1); ok('Back to home goes to Home');
  const m = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
  for (const page of ['', 'start/', ...['overview', 'foundations', 'typography', 'components', 'sections', 'how-to-edit', 'other-classes'].map((x) => `design/${x}/`), 'design/menus/']) { await m.goto(at + page); await m.waitForTimeout(1200); assert.equal(await m.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, page); }
  ok('phone: no sideways scroll');
  assert.deepEqual(errors, []);
  console.log(`${n} checks of ${at} passed`);
} finally { await browser.close(); server?.close(); }
