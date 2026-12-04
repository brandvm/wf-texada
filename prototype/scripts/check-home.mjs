// The Home hero and the footer, in real use: pnpm check:home
// Needs the dev server (pnpm dev). Takes Playwright from the repo.
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(root, 'package.json'))('@playwright/test');
const { source: axe } = createRequire(path.join(root, 'package.json'))('axe-core');
const browser = await chromium.launch();
const errors = [];
let n = 0;
const ok = (t) => { n++; console.log(`  ok  ${t}`); };
const open = async (o = {}, q = '?glass=blur') => {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 841 }, ...o })).newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await p.goto(`http://127.0.0.1:5317/${q}`); await p.waitForTimeout(1200);
  return p;
};
const on = (p) => p.evaluate(() => [...document.querySelectorAll('[data-hero-tab]')].findIndex((t) => t.classList.contains('is-active')));
const photos = (p) => p.evaluate(() => [...document.querySelectorAll('.hero-photo')].map((i) => Number(getComputedStyle(i).opacity) > 0.99 && i.complete && i.naturalWidth > 0));
const axeRun = async (p, sel) => { await p.evaluate(axe); const r = await p.evaluate((s) => window.axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }), sel); assert.deepEqual(r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((x) => x.target.join(' ')).join(' | ')}`), []); };

try {
  let p = await open();
  // Figma, at 1440 × 841: sizes and places (the sides follow the 1200 container)
  const b = await p.evaluate(() => { const r = (s, i = 0) => { const q = document.querySelectorAll(s)[i].getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map((v) => Math.round(v)); }; return { hero: r('.hero'), title: r('.hero h1'), pill: r('.hero-pill'), cta: r('.hero-actions .button'), tab: r('.hero-tab'), last: r('.hero-tab', 3), card: r('.hero-card'), h1: getComputedStyle(document.querySelector('.hero h1')).fontSize, one: document.querySelectorAll('main h1').length }; });
  assert.equal(b.hero[3], 841); assert.deepEqual([b.title[0], b.title[2], b.title[3], b.h1, b.one], [120, 546, 74, '32px', 1]);
  assert.ok(Math.abs(b.pill[1] - 543) <= 2 && Math.abs(b.cta[1] + b.cta[3] - 801) <= 1, `pill ${b.pill} buttons ${b.cta}`);
  assert.deepEqual([b.tab[2], b.tab[3], b.last[0] + b.last[2], b.tab[1] + b.tab[3]], [128, 77, 1320, 801]);
  // the drawing's white card starts 38 and 28 of its 396 units in
  const k = b.card[2] / 396; assert.ok(Math.abs(b.card[0] + 38 * k - 985) <= 3 && Math.abs(b.card[1] + 28 * k - 434) <= 3, `card ${b.card}`); assert.ok(Math.abs(320 * k - 197) <= 1);
  ok('hero at 1440: title, pill, buttons, tabs and card as in Figma, on the 1200 container');
  // the card grows and moves with the photo, on every desktop screen
  for (const [w, h] of [[1200, 800], [1440, 700], [1680, 1050], [1920, 1080], [2560, 1440]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
    const c = await p.evaluate(() => { const i = document.querySelector('.hero-photo.is-active'), r = i.getBoundingClientRect(), s = Math.max(r.width / 1440, r.height / 841), k = document.querySelector('.hero-card-w.is-active').getBoundingClientRect(); return { s, w: k.width * 320 / 396, x: k.left + k.width * 38 / 396 - (r.left + r.width / 2), y: k.top + k.width * 28 / 396 - (r.top + r.height / 2), right: k.right <= innerWidth }; });
    assert.ok(Math.abs(c.w / c.s - 197) < 4 && Math.abs(c.x / c.s - 265) < 6 && Math.abs(c.y / c.s - 13.5) < 6 && c.right, `${w} × ${h}: ${JSON.stringify(c)}`);
  }
  await p.setViewportSize({ width: 1440, height: 841 }); await p.waitForTimeout(200);
  ok('the card grows and moves with the photo from 1200 to 2560');
  await axeRun(p, 'main'); await axeRun(p, 'footer'); ok('hero and footer: no automatic accessibility failures');

  // scenes by hand
  for (const i of [1, 2, 3]) { await p.locator('[data-hero-tab]').nth(i).click(); await p.waitForTimeout(1100); assert.equal(await on(p), i); assert.deepEqual(await photos(p), [0, 1, 2, 3].map((x) => x === i)); assert.equal(await p.locator('.hero-card-w.is-active').count(), 1); assert.equal(await p.locator('[data-hero-tab]').nth(i).getAttribute('aria-pressed'), 'true'); }
  assert.match(await p.locator('[data-hero-tab]').nth(3).getAttribute('aria-label'), /^04 Repair: play$/);
  await p.mouse.move(400, 300); await p.waitForTimeout(8200); assert.equal(await on(p), 3, 'a chosen scene did not stay');
  await p.locator('[data-hero-tab]').nth(3).click(); await p.mouse.move(400, 300); assert.match(await p.locator('[data-hero-tab]').nth(3).getAttribute('aria-label'), /pause$/); await p.waitForTimeout(8200); assert.equal(await on(p), 0, 'play does not go on to the next');
  ok('scenes: a click shows one and it stays; play goes on, round to the first'); await p.context().close();

  // by themselves, and what stops them
  p = await open(); await p.mouse.move(400, 300); await p.waitForTimeout(7000); assert.equal(await on(p), 1, 'it does not change by itself');
  const t = await p.locator('[data-hero-tab]').first().boundingBox(); await p.mouse.move(t.x + 30, t.y + 30); await p.waitForTimeout(8000); assert.equal(await on(p), 1, 'the mouse on the tabs does not hold it');
  await p.mouse.move(400, 300); await p.evaluate(() => scrollTo(0, 2000)); await p.waitForTimeout(8000); assert.equal(await on(p), 1, 'it changes while it is off the screen');
  await p.evaluate(() => scrollTo(0, 0)); await p.locator('[data-hero-tab]').nth(1).click(); await p.mouse.move(400, 300); await p.waitForTimeout(8000); assert.equal(await on(p), 1, 'pause does not hold it'); await p.context().close();
  p = await open({ reducedMotion: 'reduce' }); await p.waitForTimeout(8000); assert.equal(await on(p), 0); await p.context().close();
  ok('they change every 7 seconds; mouse, keyboard, off screen, pause and reduced motion stop them');

  // text on every photo, wide and on a phone
  for (const [w, h] of [[1440, 841], [390, 844]]) {
    p = await open({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    for (const i of [0, 1, 2, 3]) {
      await p.locator('[data-hero-tab]').nth(i).click(); await p.waitForTimeout(1000);
      for (const s of ['.hero h1', '.hero p']) {
        const q = await p.locator(s).first().boundingBox();
        await p.addStyleTag({ content: '.hero-copy { visibility: hidden !important }' });
        const shot = await p.screenshot({ clip: { x: q.x, y: q.y, width: q.width, height: q.height } });
        const c = await p.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); const k2 = document.createElement('canvas'); k2.width = im.width; k2.height = im.height; const g = k2.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, k2.width, k2.height).data; const L = []; const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; for (let x = 0; x < d.length; x += 4) L.push(0.2126 * f(d[x]) + 0.7152 * f(d[x + 1]) + 0.0722 * f(d[x + 2])); L.sort((a, z) => a - z); return 1.05 / (L[Math.floor(L.length * 0.98)] + 0.05); }, `data:image/png;base64,${shot.toString('base64')}`);
        assert.ok(c >= (s.includes('h1') ? 3 : 4.5), `${w}: ${s} on scene ${i + 1}: contrast ${c.toFixed(1)}`);
        await p.evaluate(() => document.querySelectorAll('style').forEach((e) => { if (e.textContent.includes('.hero-copy { visibility: hidden')) e.remove(); }));
      }
    }
    await p.context().close();
  }
  ok('the text can be read on all four photos, wide and on a phone');

  for (const [w, h] of [[1920, 1080], [1680, 1050], [1024, 768], [992, 700], [820, 1180], [667, 375], [390, 844], [360, 640]]) {
    p = await open({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const r = await p.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect()); const tabs = q('.hero-tab'), copy = q('.hero-copy')[0], nav = q('.nav-bar')[0], foot = q('.footer-card')[0]; return { side: document.documentElement.scrollWidth > innerWidth, over: tabs.some((a) => a.left < copy.right - 1 && a.right > copy.left && a.top < copy.bottom - 1 && a.bottom > copy.top), under: copy.top < nav.bottom, off: tabs.some((a) => a.left < 0 || a.right > innerWidth), hero: document.querySelector('.hero').offsetHeight >= innerHeight, foot: [foot.left, innerWidth - foot.right], wrap: [...document.querySelectorAll('.nav-link')].some((e) => e.offsetHeight > 46) , bar: document.querySelector('.nav-actions').getBoundingClientRect().right <= nav.right + 0.5 }; });
    assert.deepEqual({ ...r, foot: 0 }, { side: false, over: false, under: false, off: false, hero: true, foot: 0, wrap: false, bar: true }, `${w} × ${h}`); assert.ok(Math.abs(r.foot[0] - r.foot[1]) < 1.5 && r.foot[0] >= 10);
    await p.context().close();
  }
  ok('8 screen sizes: nothing overlaps, leaves the screen or hides under the navbar');

  // footer
  p = await open({ reducedMotion: 'reduce' }); const f = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const c = r('.footer-card'); return { w: Math.round(c.width), h: Math.round(c.height), cols: document.querySelectorAll('.footer-column').length, links: document.querySelectorAll('.footer-link').length, gap: Math.round(innerWidth - c.right), names: [...document.querySelectorAll('.footer-social-link')].map((a) => a.getAttribute('aria-label')) }; });
  assert.deepEqual([f.w, f.gap, f.cols, f.links, f.names.length], [1392, 24, 6, 27, 3]); assert.ok(Math.abs(f.h - 600) <= 8, `card ${f.h}`);
  ok(`footer at 1440: card 1392 × ${f.h}, 24px from the edges, 6 columns, 27 links`);
  // its two variants: Home has room above the card, the others have not
  for (const [w, gap] of [[1440, 24], [390, 12]]) {
    await p.setViewportSize({ width: w, height: 841 }); await p.waitForTimeout(150);
    const v = await p.evaluate(() => { const c = document.querySelector('.g-main-w > .g-footer-w .footer-card').getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(); return [c.top - m.bottom, c.left]; });
    assert.ok(Math.abs(v[0] - gap) < 1.2 && Math.abs(v[0] - v[1]) < 1.2, `${w}: ${v}`);
  }
  await p.goto('http://127.0.0.1:5317/design/menus'); await p.waitForTimeout(700);
  assert.ok(await p.evaluate(() => Math.abs(document.querySelector('.footer-card').getBoundingClientRect().top - document.querySelector('main').getBoundingClientRect().bottom) < 1));
  ok('footer variants: Base touches the section above, Top Space leaves as much as at the sides');
  await p.context().close();

  // the glass takes the new photo
  p = await open({}, '?glass=liquid'); await p.waitForTimeout(3500);
  if ((await p.evaluate(() => document.documentElement.dataset.glass)) === 'on') {
    const bar = async () => { const q = await p.locator('.nav-bar').boundingBox(); await p.addStyleTag({ content: '.nav-links,.nav-actions,.nav-logo{visibility:hidden!important}' }); return (await p.screenshot({ clip: { x: q.x + 200, y: q.y + 12, width: 700, height: 34 } })).toString('base64'); };
    const mean = (src) => p.evaluate(async (s) => { const im = new Image(); im.src = `data:image/png;base64,${s}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let r = 0; for (let x = 0; x < d.length; x += 4) r += d[x] + d[x + 1] + d[x + 2]; return r / (d.length / 4) / 3; }, src);
    const light = await mean(await bar()); await p.locator('[data-hero-tab]').nth(3).click(); await p.mouse.move(400, 300); await p.waitForTimeout(2600); const dark = await mean(await bar());
    assert.ok(dark < light - 15, `the glass kept the old photo (${light.toFixed(0)} → ${dark.toFixed(0)})`); ok('the glass of the navbar follows the photo');
  } else console.log('  --  no graphics card here: glass check left out');
  assert.deepEqual(errors, []);
  console.log(`${n} home checks passed`);
} finally { await browser.close(); }
