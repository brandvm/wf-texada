// The navbar, in a real browser: pnpm check:nav [--shots folder]
// Needs the dev server (pnpm dev). Takes Playwright from the repo.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(root, 'package.json'))('@playwright/test');
const { source: axe } = createRequire(path.join(root, 'package.json'))('axe-core');
const url = 'http://127.0.0.1:5317/design/navbar?glass=blur';
const dir = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const browser = await chromium.launch();
const errors = [];
const open = async (o = {}) => {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...o });
  const p = await c.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url);
  await p.waitForFunction(() => document.querySelector('[data-nav-head]'));
  await p.waitForTimeout(300);
  return p;
};
const shot = async (p, n) => { if (dir) { fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, `${n}.png`) }); } };
const st = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s); const r = (s) => q(s).getBoundingClientRect(); const cs = (s) => getComputedStyle(q(s));
  return { full: q('.nav-bar').classList.contains('is-full'), open: q('.nav-panel').classList.contains('is-open'), panel: Math.round(r('.nav-panel').height), overlay: +cs('.nav-overlay').opacity, locked: cs('html').overflowY === 'hidden', strip: Math.round(r('.nav-strip').top), barTop: Math.round(r('.nav-bar').top), barW: Math.round(r('.nav-bar').width), barH: Math.round(r('.nav-bar').height), y: scrollY, z: cs('.g-nav-w').zIndex, pos: cs('.g-nav-w').position, expanded: [...document.querySelectorAll('[data-nav-trigger][aria-expanded=true]')].map((e) => e.dataset.navTrigger).join() };
});
const go = async (p, y) => { const from = await p.evaluate(() => scrollY); for (let i = 1; i <= 8; i++) { await p.evaluate((v) => scrollTo(0, v), from + ((y - from) * i) / 8); await p.waitForTimeout(30); } await p.waitForTimeout(600); };
const a11y = async (p, name) => { await p.evaluate(axe); const r = await p.evaluate(() => window.axe.run('.g-nav-w', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })); assert.deepEqual(r.violations.map((v) => `${name}: ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`), []); };
let n = 0;
const ok = (t) => { n++; console.log(`  ok  ${t}`); };

try {
  let p = await open();
  let s = await st(p);
  assert.deepEqual([s.z, s.pos, s.full, s.barW, s.barH], ['99999', 'fixed', false, 1182, 58]);
  assert.equal(s.barTop - (s.strip + 47), 20);
  await shot(p, '1-pill');
  ok('top of the page: pill 1182 × 58, 20px below the strip, z-index 99999 on g-nav-w');

  await go(p, 400); s = await st(p); assert.equal(s.full, false);
  await go(p, 455); s = await st(p); assert.equal(s.full, true); assert.deepEqual([s.barW, s.barH], [1200, 60]);
  assert.equal(s.strip, -47); assert.equal(s.barTop, 0);
  await shot(p, '2-full');
  ok('past half a screen: full width, 1200 container, strip hidden on the way down');
  await go(p, 420); s = await st(p); assert.equal(s.strip, 0); assert.equal(s.full, false);
  await go(p, 700); await go(p, 600); s = await st(p); assert.equal(s.strip, 0); assert.equal(s.full, true);
  await shot(p, '3-full-strip');
  ok('scrolling up brings the strip back');

  await go(p, 0);
  await p.click('[data-nav-trigger=solutions]'); await p.waitForTimeout(150); s = await st(p);
  assert.deepEqual([s.full, s.open, s.locked, s.expanded], [true, false, true, 'solutions']);
  await p.waitForTimeout(1000); s = await st(p);
  assert.equal(s.open, true); assert.ok(s.panel > 300); assert.equal(s.overlay, 1);
  await shot(p, '4-solutions'); await a11y(p, 'menu open');
  ok('from the pill a menu opens in two steps: full width, then the menu');
  await p.mouse.move(700, 800); await p.mouse.wheel(0, 900); await p.waitForTimeout(300); assert.equal((await st(p)).y, 0);
  ok('the page does not scroll while a menu is open');
  // menus slide the way their button sits
  const side = (m) => p.evaluate((x) => { const e = document.querySelector(`[data-nav-menu=${x}]`); return new DOMMatrix(getComputedStyle(e).transform).m41; }, m);
  await p.click('[data-nav-trigger=resources]'); await p.waitForTimeout(110);
  assert.ok((await side('resources')) > 5, 'comes from the right'); assert.ok((await side('solutions')) < -5, 'leaves to the left');
  await p.waitForTimeout(600); assert.equal(await side('resources'), 0);
  await p.click('[data-nav-trigger=industries]'); await p.waitForTimeout(110);
  assert.ok((await side('industries')) < -5, 'comes from the left'); assert.ok((await side('resources')) > 5, 'leaves to the right');
  await p.waitForTimeout(600);
  ok('menus slide left or right, by the place of their button');
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.nav-panel')).borderBottomLeftRadius), '0px');
  await p.click('[data-nav-trigger=solutions]'); await p.waitForTimeout(600);
  const h = {};
  for (const m of ['industries', 'partners', 'resources', 'about']) { await p.click(`[data-nav-trigger=${m}]`); await p.waitForTimeout(600); s = await st(p); h[m] = s.panel; assert.equal(s.expanded, m); assert.equal(s.full, true); await shot(p, `5-${m}`); }
  ok(`menus swap in place (heights ${Object.values(h).join(', ')})`);
  await p.mouse.click(700, 860); await p.waitForTimeout(150); s = await st(p); assert.deepEqual([s.open, s.full], [false, true]);
  await p.waitForTimeout(1000); s = await st(p); assert.deepEqual([s.full, s.locked, s.overlay, s.panel <= 1], [false, false, 0, true]);
  ok('a click on the overlay closes in two steps: the menu, then back to a pill');

  await go(p, 800); await p.click('[data-nav-trigger=about]'); await p.waitForTimeout(700); await p.keyboard.press('Escape'); await p.waitForTimeout(800); s = await st(p);
  assert.deepEqual([s.full, s.open, s.y], [true, false, 800]);
  assert.equal(await p.evaluate(() => document.activeElement.dataset.navTrigger), 'about');
  ok('further down the page it stays full width after closing; Escape returns focus');

  await go(p, 0);
  for (let i = 0; i < 6; i++) { await p.click('[data-nav-trigger=solutions]'); await p.waitForTimeout(60 + i * 40); }
  await p.waitForTimeout(1500); s = await st(p); assert.equal(s.open, false); assert.equal(s.locked, false); assert.equal(s.full, false);
  await p.click('[data-nav-trigger=solutions]'); await p.waitForTimeout(120); await p.click('[data-nav-trigger=resources]'); await p.waitForTimeout(1200); s = await st(p); assert.deepEqual([s.open, s.expanded], [true, 'resources']);
  await p.keyboard.press('Escape'); await p.waitForTimeout(1000);
  ok('fast clicks never leave it stuck');

  await p.focus('[data-nav-trigger=solutions]'); await p.keyboard.press('Enter'); await p.waitForTimeout(1000); await p.keyboard.press('ArrowDown');
  assert.equal(await p.evaluate(() => document.activeElement.textContent.trim()), 'Rental Management');
  const hidden = await p.evaluate(() => [...document.querySelectorAll('[data-nav-menu]:not(.is-active) a')].filter((a) => getComputedStyle(a).visibility !== 'hidden').length); assert.equal(hidden, 0);
  for (let i = 0; i < 30 && (await st(p)).expanded; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(20); }
  await p.waitForTimeout(1000); s = await st(p); assert.equal(s.expanded, ''); assert.equal(s.locked, false);
  ok('keyboard: Enter opens, the down arrow enters the menu, Tab past the end closes it');
  await p.context().close();

  p = await open({ viewport: { width: 1280, height: 600 } }); await p.click('[data-nav-trigger=industries]'); await p.waitForTimeout(1200);
  assert.ok(await p.evaluate(() => { const e = document.querySelector('.nav-panel'); return e.getBoundingClientRect().bottom <= innerHeight + 1; })); await shot(p, '6-short');
  ok('a tall menu fits a short screen and scrolls by itself'); await p.context().close();

  for (const [w, hh] of [[390, 844], [820, 1180]]) {
    p = await open({ viewport: { width: w, height: hh }, hasTouch: true });
    await p.click('[data-nav-burger]'); await p.waitForTimeout(1200); s = await st(p); assert.equal(s.open, true); assert.equal(s.locked, true);
    const icons = () => p.evaluate(() => [...document.querySelectorAll('[data-nav-burger-icon]')].map((e) => [e.querySelector('i').className.includes('ph-x') ? 'close' : 'menu', getComputedStyle(e).opacity]));
    assert.deepEqual(await icons(), [['menu', '0'], ['close', '1']]); assert.equal(await p.getAttribute('[data-nav-burger]', 'aria-label'), 'Close menu');
    await p.locator('[data-nav-menu=solutions] [data-nav-accordion]').click(); await p.waitForTimeout(300);
    assert.ok(await p.locator('[data-nav-menu=solutions] .nav-item').first().isVisible()); await shot(p, `7-menu-${w}`); await a11y(p, `menu ${w}`);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.click('[data-nav-burger]'); await p.waitForTimeout(1200); s = await st(p); assert.deepEqual([s.open, s.locked, s.full], [false, false, false]); assert.deepEqual(await icons(), [['menu', '1'], ['close', '0']]); await p.context().close();
  }
  ok('phone and tablet: one menu with sections that fold open, and a button that turns into Close');

  p = await open(); await p.goto('http://127.0.0.1:5317/design/navbar?glass=blur&landing=white'); await p.waitForTimeout(500); s = await st(p);
  assert.deepEqual([s.full, s.barW, s.barH], [false, 1182, 58]);
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.nav-bar')).color), 'rgb(39, 47, 54)'); await a11y(p, 'light pill'); await shot(p, '8-light-pill');
  await p.click('[data-nav-trigger=solutions]'); await p.waitForTimeout(1200); assert.equal((await st(p)).full, true); await p.keyboard.press('Escape'); await p.waitForTimeout(1200); s = await st(p); assert.equal(s.full, false);
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.nav-bar')).color), 'rgb(39, 47, 54)'); await p.context().close();
  ok('on a white page it is still a pill, with dark text and the dark logo');

  p = await open(); assert.deepEqual(await p.evaluate(() => { const r = document.querySelector('.nav-strip-w').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(document.querySelector('.nav-strip').getBoundingClientRect().width)]; }), [120, 1200, 1440]); await p.context().close();
  ok('the strip is full width with its content in the 1200 container');

  p = await open({ reducedMotion: 'reduce' }); await p.click('[data-nav-trigger=about]'); await p.waitForTimeout(120); s = await st(p); assert.equal(s.open, true); await p.context().close();
  ok('reduced motion: the same steps, without the wait');
  // the glass: only under a pill at rest
  p = await open(); await p.goto('http://127.0.0.1:5317/design/style-guide?glass=liquid'); await p.waitForTimeout(4500);
  const glass = () => p.evaluate(() => document.documentElement.dataset.glass ?? null);
  if ((await glass()) === 'on') {
    await p.mouse.move(900, 600);
    const watch = (ms) => p.evaluate((ms) => new Promise((done) => {
      const bad = []; let since = performance.now(); let was = null; const t0 = since;
      const f = (now) => {
        const l = document.querySelector('[data-nav-glass]'); const full = l.classList.contains('is-full');
        if (full !== was) { was = full; since = now; }
        const c = document.querySelector('.g-nav-w canvas'); const seen = c && c.style.visibility !== 'hidden' ? Number(getComputedStyle(c).opacity) : 0;
        const layer = getComputedStyle(l).display === 'none' ? 0 : Number(getComputedStyle(l).opacity);
        if (full && now - since > 200 && Math.max(seen, layer) > 0.02) bad.push(['full', Math.round(now - since), seen, layer]);
        if (!full && was === full && now - since > 30 && now - since < 350 && window.__wasFull && Math.max(seen, layer) > 0.02) bad.push(['early', Math.round(now - since), seen, layer]);
        window.__wasFull = window.__wasFull || full;
        if (now - t0 < ms) requestAnimationFrame(f); else done(bad.slice(0, 6));
      };
      requestAnimationFrame(f);
    }), ms);
    const w = watch(5200);
    for (let i = 0; i < 20; i++) { await p.mouse.wheel(0, i % 2 ? -900 : 900); await p.waitForTimeout(240); }
    assert.deepEqual(await w, []);
    ok('scrolling up and down fast: the glass never shows behind the white bar');
    await p.mouse.wheel(0, 2500); await p.waitForTimeout(1200); assert.equal(await glass(), 'hidden');
    await p.waitForTimeout(4200); assert.equal(await glass(), 'off'); assert.equal(await p.locator('.g-nav-w canvas').count(), 0);
    await p.mouse.wheel(0, -6000); await p.waitForTimeout(4500); assert.equal(await glass(), 'on'); assert.equal(await p.locator('.g-nav-w canvas').count(), 1);
    ok('further down the page the glass is thrown away, and made again at the top');
  } else console.log('  --  no graphics card here: glass checks left out');
  await p.context().close();
  // the strip: words on tablet and up, two icon buttons on a phone, both with a name
  for (const w of [1440, 820, 768, 767, 390, 360]) {
    p = await open({ viewport: { width: w, height: 800 } });
    const s3 = await p.evaluate(() => [...document.querySelectorAll('.nav-strip-link')].map((a) => { const r = a.getBoundingClientRect(); return { name: a.getAttribute('aria-label') ?? a.innerText.trim(), words: a.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height), l: r.left, r: r.right, href: a.getAttribute('href') }; }));
    assert.equal(s3.length, 3); assert.match(s3[0].name, /Call 1-888-583-9232/); assert.match(s3[1].name, /sales@/); assert.match(s3[0].href, /^tel:/); assert.match(s3[1].href, /^mailto:/);
    if (w < 768) { assert.equal(s3[0].words, ''); assert.deepEqual([s3[0].w, s3[0].h, s3[1].w, s3[1].h], [30, 30, 30, 30], `${w}`); } else assert.match(s3[0].words, /1-888/);
    s3.forEach((a, i) => assert.ok(a.l >= 0 && a.r <= w && (!i || a.l >= s3[i - 1].r + 6), `${w}: link ${i} touches its neighbor or the edge`));
    if (w === 390) { await a11y(p, 'phone strip'); await shot(p, '10-phone-strip'); } await p.context().close();
  }
  ok('strip: words from tablet up, icon buttons with names on phones');
  // phone: a section opens and closes smoothly, one at a time, and never sticks
  p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true }); await p.click('[data-nav-burger]'); await p.waitForTimeout(1200);
  const heights = (menu, ms) => p.evaluate(([menu, ms]) => new Promise((done) => { const b = document.querySelector(`[data-nav-menu=${menu}] [data-nav-body]`); const l = []; const t0 = performance.now(); const f = () => { l.push(Math.round(b.getBoundingClientRect().height)); if (performance.now() - t0 < ms) requestAnimationFrame(f); else done(l); }; requestAnimationFrame(f); }), [menu, ms]);
  const acc = (m) => p.locator(`[data-nav-menu=${m}] [data-nav-accordion]`);
  let hs = heights('solutions', 600); await acc('solutions').click(); hs = await hs; const full = hs.at(-1);
  assert.ok(full > 200, `open: ${full}px`); assert.ok(new Set(hs.filter((h) => h > 5 && h < full - 5)).size >= 6, `no motion on opening: ${[...new Set(hs)]}`); hs.forEach((h, i) => assert.ok(!i || h >= hs[i - 1] - 1, 'it jumps back while opening'));
  hs = heights('solutions', 600); await acc('industries').click(); hs = await hs; assert.equal(hs.at(-1), 0); assert.ok(new Set(hs.filter((h) => h > 5 && h < full - 5)).size >= 6, 'no motion on closing');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('[data-nav-accordion]')].map((b) => b.getAttribute('aria-expanded'))), ['false', 'true', 'false', 'false', 'false']);
  for (let i = 0; i < 7; i++) { await acc('resources').click(); await p.waitForTimeout(60); }
  await p.waitForTimeout(700); assert.ok(await p.evaluate(() => { const b = document.querySelector('[data-nav-menu=resources] [data-nav-body]'); return b.style.height === 'auto' && Math.abs(b.offsetHeight - b.firstElementChild.offsetHeight) < 2; }), 'stuck after fast taps');
  assert.equal(await p.evaluate(() => [...document.querySelectorAll('[data-nav-menu=about] a')].filter((a) => getComputedStyle(a).visibility !== 'hidden').length), 0, 'links of a closed section can be reached');
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(800); await p.click('[data-nav-trigger=resources]'); await p.waitForTimeout(1200); assert.ok(await p.evaluate(() => document.querySelector('[data-nav-menu=resources] .mega-menu').getBoundingClientRect().height > 200)); await p.context().close();
  ok('phone: sections open and close smoothly, one at a time, also with fast taps');
  // one source: names, links and lists are the same on a desktop, on a phone and on the menus page
  p = await open();
  const props = await p.evaluate(() => { const o = {}; for (const e of document.querySelectorAll('.g-nav-w [data-prop$=" Label"], .g-nav-w [data-prop="AI Link"]')) (o[e.dataset.prop] ??= []).push(e.dataset.prop === 'AI Link' ? e.getAttribute('href') : e.textContent.trim()); return o; });
  for (const k of ['Solutions', 'Industries', 'Partners', 'Resources', 'About', 'AI']) { const v = props[`${k} Label`]; assert.equal(v?.length, 2, `${k}: desktop and phone`); assert.equal(v[0], v[1]); }
  assert.equal(new Set(props['AI Link']).size, 1);
  const inNav = await p.evaluate(() => [...document.querySelectorAll('.g-nav-w .mega-menu')].map((e) => e.outerHTML));
  await p.goto('http://127.0.0.1:5317/design/menus'); await p.waitForTimeout(1200);
  const onPage = await p.evaluate(() => [...document.querySelectorAll('main .mega-menu')].map((e) => e.outerHTML));
  assert.equal(onPage.length, 5); assert.deepEqual(onPage, inNav);
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('main .mega-menu')].map((e) => { const s = getComputedStyle(e); return [s.visibility, s.opacity, e.offsetHeight > 200]; })), Array(5).fill(['visible', '1', true]));
  assert.equal(await p.evaluate(() => [...document.querySelectorAll('[id]')].map((e) => e.id).filter((x, i, l) => l.indexOf(x) !== i).length), 0, 'an id is used twice');
  const w = await p.evaluate(() => Math.round(document.querySelector('main .mega-menu').offsetWidth)); assert.equal(w, 1200); await a11y(p, 'menus page'); await shot(p, '9-menus-page');
  assert.ok(await p.evaluate(() => document.querySelector('.menu-page-head').getBoundingClientRect().top > document.querySelector('.nav-bar').getBoundingClientRect().bottom)); await p.context().close();
  ok('menus page: the same five menus as in the navbar, open; names and links come from one place');
  assert.deepEqual(errors, []);
  console.log(`${n} nav checks passed`);
} finally { await browser.close(); }
