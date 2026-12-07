// The style guide's pages can be used without affecting the page: pnpm check:guide
// Needs the dev server (pnpm dev). Takes Playwright from the repo.
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(root, 'package.json'))('@playwright/test');
const { source: axe } = createRequire(path.join(root, 'package.json'))('axe-core');
const BASE = 'http://127.0.0.1:5317';
const GUIDE = ['overview', 'foundations', 'typography', 'components', 'sections', 'how-to-edit', 'other-classes'].map((s) => `/design/${s}`);
const url = BASE + GUIDE[0];
const browser = await chromium.launch();
const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
const p = await c.newPage();
const errors = [];
const left = [];
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
p.on('framenavigated', (f) => f === p.mainFrame() && left.push(f.url()));
p.on('popup', (x) => left.push(`popup ${x.url()}`));
const go = async (page, wait = 1500) => { await p.goto(BASE + page); await p.waitForTimeout(wait); left.length = 0; };
await go(GUIDE[0]);
let n = 0;
const ok = (t) => { n++; console.log(`  ok  ${t}`); };
const here = () => p.evaluate(() => ({ y: Math.round(scrollY), h: document.documentElement.scrollHeight, hash: location.hash, hist: history.length, path: location.pathname }));

try {
  // every link and button inside the content, on every page: click it, nothing moves
  let used = 0, pressed = 0;
  for (const page of GUIDE) {
  await go(page, 1200);
  const links = p.locator('.sg-content a');
  const total = await links.count();
  for (let i = 0; i < total; i++) {
    const a = links.nth(i);
    if (!(await a.isVisible())) continue;
    await a.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(20);
    const before = await here();
    await a.evaluate((e) => e.click());
    await p.waitForTimeout(15);
    assert.deepEqual(await here(), before, `${page}: link ${i} "${(await a.textContent()).trim().slice(0, 30)}" changed the page`);
    used++;
  }
  assert.deepEqual(left, [], page);
  const buttons = p.locator('.sg-content button:not([data-live-start]):not([data-live-stop])');
  for (let i = 0; i < await buttons.count(); i++) {
    const b = buttons.nth(i);
    if (!(await b.isVisible())) continue;
    await b.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(15);
    const before = await here();
    await b.evaluate((e) => e.click());
    await p.waitForTimeout(15);
    const after = await here();
    // Sending an empty form shows messages under its fields: the page may grow there, and nothing else.
    if (await b.evaluate((e) => e.type === 'submit' && !!e.form?.querySelector('[required]'))) { assert.deepEqual([after.y, after.hist], [before.y, before.hist], `button ${i} moved the page`); await b.evaluate((e) => e.form.reset()); await p.waitForTimeout(40); assert.equal((await here()).h, before.h, 'the messages did not go away'); continue; }
    assert.deepEqual([after.y, after.h, after.hist], [before.y, before.h, before.hist], `${page}: button ${i} moved the page`);
    pressed++;
  }
  }
  ok(`${GUIDE.length} pages: ${used} links clicked, no jump, no new address, no page opened`);
  ok(`${pressed} buttons clicked: the page keeps its place and its height`);

  await go('/design/foundations');
  await p.locator('[data-copy="#FCCB30"]').first().click();
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), '#FCCB30');
  ok('a color copies');

  // the logo: copy the code, copy the picture, download three kinds
  await go('/design/components');
  await p.locator('[data-copy-file$="logo-on-light.svg"]').click(); await p.waitForTimeout(400);
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /^<svg[^>]*viewBox="0 0 1200 200"/);
  await p.locator('[data-copy-file$="logo-on-dark.png"]').click(); await p.waitForTimeout(900);
  assert.deepEqual(await p.evaluate(async () => { const i = (await navigator.clipboard.read())[0]; const b = await createImageBitmap(await i.getType('image/png')); return [b.width, b.height]; }), [4800, 800]);
  for (const e of ['svg', 'webp', 'png']) { const [d] = await Promise.all([p.waitForEvent('download'), p.locator(`a[download="texada-logo-on-light.${e}"]`).click()]); assert.equal(d.suggestedFilename(), `texada-logo-on-light.${e}`); }
  const files = await p.evaluate(() => Promise.all([...document.querySelectorAll('.sg-asset-bar a[download], [data-copy-file]')].map(async (e) => { const u = e.getAttribute('href') ?? e.dataset.copyFile; const r = await fetch(u); return [u, r.ok && /image\//.test(r.headers.get('content-type') ?? '')]; })));
  assert.equal(files.length, 30); assert.deepEqual(files.filter((f) => !f[1]), []);
  ok('the logo, favicon and webclip copy (SVG, PNG) and download (SVG, WebP, PNG)');

  const form = p.locator('.sg-content form').first();
  if (await form.count()) {
    await form.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    const field = form.locator('input:not([type=submit]), textarea').first();
    await field.fill('Test');
    const before = await here();
    await form.evaluate((f) => { f.noValidate = true; f.requestSubmit(); });
    await p.waitForTimeout(100);
    assert.deepEqual(await here(), before);
    assert.equal(await field.inputValue(), 'Test');
    ok('a form can be filled in, and sends nothing');
  }

  await go('/design/typography');
  const t = p.locator('[data-type-text]');
  await t.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const h1 = await here();
  await p.locator('[data-type-class=d0]').click();
  await t.click(); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type('A very long line of text that has to wrap more than once in the box'); await p.keyboard.press('Enter');
  assert.equal((await here()).h, h1.h);
  for (const s of await p.locator('[data-type-class]').evaluateAll((l) => l.map((e) => e.dataset.typeClass))) {
    await p.locator(`[data-type-class=${s}]`).click();
    const r = await t.evaluate((e) => { const b = e.parentElement; b.scrollTop = 0; const top = e.getBoundingClientRect().top - b.getBoundingClientRect().top; b.scrollTop = b.scrollHeight; const bottom = b.getBoundingClientRect().bottom - e.getBoundingClientRect().bottom; b.scrollTop = 0; return [top, bottom]; });
    assert.ok(r[0] >= 0 && r[1] >= -1, `${s}: text out of reach (${r})`);
  }
  ok('the type tester shows all its text in every style, and never changes the page’s height');

  // rings: never for a mouse, always for the keyboard
  const ring = () => p.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0; });
  for (const [page, s] of [['typography', '[data-type-class=d2]'], ['foundations', '[data-sg-nav] a[href="/design/foundations#colors"]'], ['components', '#buttons .sg-demo a.button'], ['components', '.sg-content form textarea'], ['components', '.sg-content form input:not([type=submit])']]) {
    if (!p.url().endsWith(`/design/${page}`) && !p.url().includes(`/design/${page}#`)) await go(`/design/${page}`, 1000);
    const e = p.locator(s).first(); await e.scrollIntoViewIfNeeded(); await e.click(); await p.waitForTimeout(60);
    assert.equal(await ring(), false, `${s}: a ring after a mouse click`);
  }
  await p.locator('.sg-content form input:not([type=submit])').first().click(); await p.keyboard.type('abc'); assert.equal(await ring(), false, 'typing brings a ring back');
  await p.keyboard.press('Tab'); await p.waitForTimeout(60); assert.equal(await ring(), true, 'no ring after Tab');
  left.length = 0; // the section link above changed the address on purpose
  ok('focus rings show for the keyboard, never for a mouse');

  await go('/design/components');
  const frame = p.locator('[data-live]').first();
  await frame.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(1500);
  let before = await here();
  const box = await frame.boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.wheel(0, 300); await p.waitForTimeout(1000); // Lenis is at rest
  assert.ok((await here()).y > before.y, 'the page did not scroll over an idle frame');
  ok('an idle frame does not catch the page’s scroll');
  await frame.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
  await frame.locator('[data-live-start]').click();
  before = await here();
  const inner = p.frameLocator('[data-live] >> nth=0 >> iframe');
  await inner.locator('[data-nav-trigger=solutions]').click(); await p.waitForTimeout(1200);
  assert.equal(await inner.locator('.nav-panel.is-open').count(), 1);
  await inner.locator('.nav-item').first().click(); await p.waitForTimeout(400);
  await p.keyboard.press('Escape'); await p.waitForTimeout(1200);
  assert.deepEqual(await here(), before); assert.deepEqual(left, []);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  assert.equal(await frame.evaluate((e) => e.classList.contains('is-on')), false);
  ok('a frame works after a click, its links stay put, and Escape gives the page back');

  // the sidebar: the same on every page, this page marked; a section of this
  // page is a jump that leaves Back alone; another page opens at its section
  const bars = [];
  for (const page of GUIDE) { await go(page, 600); bars.push(await p.evaluate(() => ({ links: [...document.querySelectorAll('[data-sg-nav] a')].map((a) => a.getAttribute('href')), current: [...document.querySelectorAll('[data-sg-nav] a[aria-current=page]')].map((a) => a.getAttribute('href')) }))); }
  bars.forEach((b, i) => { assert.deepEqual(b.links, bars[0].links, GUIDE[i]); assert.deepEqual(b.current, [GUIDE[i]]); });
  // the links keep apart; the list fits a 1920 × 1080 screen, and on a lower one it scrolls inside itself to its last link
  const bar = async () => p.evaluate(() => { const n = document.querySelector('[data-sg-nav]'); const l = [...n.querySelectorAll('a')].map((a) => a.getBoundingClientRect()); const fits = n.scrollHeight <= n.clientHeight + 1; n.scrollTop = n.scrollHeight; const last = n.lastElementChild.getBoundingClientRect(), box = n.getBoundingClientRect(); const out = { fits, gap: Math.min(...l.slice(1).map((r, i) => r.top - l[i].bottom)), reach: last.bottom <= box.bottom + 1 && box.bottom <= innerHeight }; n.scrollTop = 0; return out; });
  let sb = await bar(); assert.ok(sb.gap >= 3, `links ${sb.gap}px apart`); assert.ok(sb.fits || sb.reach, 'the sidebar cuts off its last link at 1440 × 900');
  await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(300); sb = await bar(); await p.setViewportSize({ width: 1440, height: 900 });
  assert.ok(sb.fits, 'the sidebar is taller than a 1920 × 1080 screen');
  await go('/design/foundations');
  const y0 = (await here()).hist;
  for (const id of ['utilities', 'themes', 'icons']) { await p.locator(`[data-sg-nav] a[href="/design/foundations#${id}"]`).click(); let was = -1; for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); const y = (await here()).y; if (y === was) break; was = y; } }
  assert.equal((await here()).hist, y0); assert.equal((await here()).hash, '#icons');
  // a section's heading lands 1.5em under where the nav ends (--nav-bottom, from nav.ts)
  const under = (id) => p.evaluate((x) => { const h = document.getElementById(x).querySelector('.sg-section-head').getBoundingClientRect().top; return (h - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-bottom'))) / parseFloat(getComputedStyle(document.body).fontSize); }, id);
  await p.waitForTimeout(800);
  let u = await under('icons'); assert.ok(Math.abs(u - 1.5) < 0.25, `the heading lands ${u.toFixed(2)}em under the nav`);
  await p.locator('[data-sg-nav] a[href="/design/foundations#colors"]').click(); await p.waitForTimeout(2200);
  u = await under('colors'); assert.ok(Math.abs(u - 1.5) < 0.25, `going up, the heading lands ${u.toFixed(2)}em under the nav`);
  // no snap: once the glide has slowed down, the page never moves more than a few pixels in one frame
  await p.evaluate(() => { window.__y = []; const t0 = performance.now(); const f = () => { window.__y.push(scrollY); if (performance.now() - t0 < 2400) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.locator('[data-sg-nav] a[href="/design/foundations#grid"]').click(); await p.waitForTimeout(2600);
  const ys = await p.evaluate(() => window.__y); const steps = ys.slice(1).map((y, i) => Math.abs(y - ys[i]));
  const slow = steps.findIndex((d, i) => i > 3 && d < 6); const late = slow < 0 ? [] : steps.slice(slow).filter((d) => d > 8);
  assert.deepEqual(late, [], `the page snapped after the glide: ${late.map(Math.round)}px`);
  u = await under('grid'); assert.ok(Math.abs(u - 1.5) < 0.25, `the heading lands ${u.toFixed(2)}em under the nav`);
  // on a phone the strip of links sticks under the nav: the heading lands under the strip
  const phone = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await phone.goto(BASE + '/design/foundations'); await phone.waitForTimeout(1500);
  for (const id of ['icons', 'themes']) {
    await phone.locator(`[data-sg-nav] a[href="/design/foundations#${id}"]`).evaluate((x) => x.click()); await phone.waitForTimeout(2400);
    const gapPx = await phone.evaluate((x) => document.getElementById(x).querySelector('.sg-section-head').getBoundingClientRect().top - document.querySelector('[data-sg-nav]').getBoundingClientRect().bottom, id);
    assert.ok(Math.abs(gapPx - 24) < 4, `phone: the heading lands ${gapPx.toFixed(0)}px under the strip`);
  }
  await phone.context().close();
  assert.equal(await p.locator('[data-sg-nav] a.w--current.is-section').getAttribute('href'), '/design/foundations#grid');
  await p.locator('[data-sg-nav] a[href="/design/components#form-elements"]').click(); await p.waitForURL((u) => u.pathname === '/design/components' && u.hash === '#form-elements'); await p.waitForTimeout(1500);
  u = await under('form-elements'); assert.ok(Math.abs(u - 1.5) < 0.25, `from another page, the heading lands ${u.toFixed(2)}em under the nav`);
  // nothing sticky slips under the nav: down, then back up while the strip slides in
  await go('/design/foundations', 1200); await p.mouse.move(900, 500);
  const gaps = [];
  for (const dy of [1600, 600, -400, -300, 2400, -500]) {
    await p.evaluate(() => { window.__g = []; const t0 = performance.now(); const bar = document.querySelector('[data-nav-bar]'); const f = () => { const b = bar.getBoundingClientRect().bottom; const stuck = [document.querySelector('.sg-sidebar'), ...document.querySelectorAll('.sg-row-meta')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && Math.abs(r.top - parseFloat(getComputedStyle(e).top)) < 1.5; }).map((e) => e.getBoundingClientRect()); window.__g.push(Math.min(...stuck.map((r) => r.top - b), 99)); if (performance.now() - t0 < 1400) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await p.mouse.wheel(0, dy); await p.waitForTimeout(1500);
    gaps.push(Math.min(...await p.evaluate(() => window.__g)));
  }
  assert.ok(Math.min(...gaps) > 4, `a sticky part came within ${Math.min(...gaps).toFixed(0)}px of the nav (${gaps.map((g) => g.toFixed(0))})`);
  await go(GUIDE[0]); await p.locator('.sg-hero-link.is-main').click(); await p.waitForURL((u) => u.pathname === '/design/foundations' && u.hash === '#colors'); left.length = 0;
  ok('one sidebar on every page, this page marked, links apart, whole at 1920 × 1080 and reachable at 1440 × 900; headings land 1.5em under the nav (under the strip on a phone) with no snap, Back is left alone; nothing sticky slips under the nav');
  await p.locator('.sg-back').click(); await p.waitForTimeout(700);
  assert.equal(new URL(p.url()).pathname, '/');
  ok('Back to home goes home');

  // Lenis: as far as the browser's own scroll, at rest soon, no jump after a pause
  await go('/design/foundations', 2000); await p.mouse.move(900, 500);
  assert.ok(await p.evaluate(() => document.documentElement.classList.contains('lenis')), 'Lenis is off');
  for (const pause of [0, 4000]) {
    await p.waitForTimeout(pause);
    await p.evaluate(() => { const s = (window.__s = []); const t0 = performance.now(); const f = () => { s.push([performance.now() - t0, scrollY]); if (performance.now() - t0 < 1800) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await p.mouse.wheel(0, 400); await p.waitForTimeout(1900);
    const s = await p.evaluate(() => window.__s);
    const [from, to] = [s[0][1], s.at(-1)[1]];
    assert.equal(Math.round(to - from), 400, 'a wheel tick moves another distance');
    const rest = s.find((x) => Math.abs(x[1] - to) < 1)[0];
    assert.ok(rest < 900, `at rest after ${Math.round(rest)}ms`);
    const step = Math.max(...s.slice(1).map((x, i) => x[1] - s[i][1]));
    assert.ok(step < 220, `a jump of ${Math.round(step)}px in one frame`);
  }
  await p.locator('.sg-table').first().evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  const tb = await p.locator('.sg-table').first().boundingBox(); const ty = (await here()).y;
  await p.mouse.move(tb.x + 60, tb.y + Math.min(60, tb.height / 2)); await p.mouse.wheel(0, 200); await p.waitForTimeout(900);
  assert.equal((await here()).y, ty + 200, 'a table caught the page’s scroll');
  ok('Lenis: same distance as the browser, at rest in under 0.9 s, no jump after a pause');

  // Live values: same as typed at load on every page; a change, a new and a deleted variable all show
  let matched = 0;
  for (const page of GUIDE) {
  await go(page, 1000);
  const drift = await p.evaluate(async () => {
    const d = new DOMParser().parseFromString(await (await fetch(location.href)).text(), 'text/html');
    const get = (r) => [...r.querySelectorAll('.sg-content .sg-swatch-value, .sg-content .sg-table-cell, .sg-content [data-var], .sg-content [data-contrast]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim());
    const [a, b] = [get(d), get(document)];
    return { n: a.length, bad: a.filter((x, i) => x !== b[i]), counts: a.length === b.length };
  });
  assert.ok(drift.counts, page); assert.deepEqual(drift.bad, [], page);
  matched += drift.n;
  }
  assert.ok(matched > 500, `${matched} values`);
  await go('/design/foundations', 1000);
  const shown = await p.evaluate(() => {
    const set = (name, fn) => { for (const s of document.styleSheets) { let l; try { l = s.cssRules; } catch { continue; } for (const r of l) if (r.style && /(^|,)\s*(:root|body)/.test(r.selectorText) && r.style.getPropertyValue(name)) fn(r.style); } };
    const add = document.createElement('style'); add.textContent = ':root { --_colors---brand--accent: #ff0000; --_spacing---24: 2em; --_spacing---9001: 1em; }'; document.head.append(add);
    const gone = document.querySelector('[data-sg-modes] [data-sg-var^="--_radius"], .sg-swatch[data-sg-var^="--_radius"]').dataset.sgVar;
    set(gone, (st) => st.removeProperty(gone));
    dispatchEvent(new Event('sg-refresh'));
    const text = (s) => document.querySelector(s)?.textContent.trim() ?? null;
    return {
      swatch: text('.sg-swatch[data-sg-var="--_colors---brand--accent"] .sg-swatch-value'),
      hex: text('[data-var="--_colors---brand--accent"][data-fmt="hex"]'), copy: document.querySelector('[data-var="--_colors---brand--accent"][data-fmt="hex"]').dataset.copy,
      contrast: text('[data-contrast="--_colors---brand--accent --_colors---brand--paper"]'),
      spacing: text('[data-sg-var="--_spacing---24"] .sg-table-cell'),
      added: text('[data-sg-var="--_spacing---9001"] .sg-flag'), gone: text(`[data-sg-var="${gone}"] .sg-flag`),
    };
  });
  assert.equal(shown.swatch, '#ff0000'); assert.equal(shown.hex, '#FF0000'); assert.equal(shown.copy, '#FF0000');
  assert.match(shown.contrast, /^4\.0/); assert.match(shown.spacing, /32px/); assert.equal(shown.added, 'New'); assert.equal(shown.gone, 'Renamed or deleted');
  ok(`live values: ${matched} match at load; a changed, a new and a deleted variable show`);

  for (const page of GUIDE) {
    await go(page, 1200); await p.evaluate(axe);
    // Left out: samples shown smaller than they are (the real hero and footer are in check:home).
    const r = await p.evaluate(() => window.axe.run({ exclude: [['iframe'], ['.sg-do.is-dont'], ['.sg-tiles'], ['.sg-footer-frame'], ['.sg-preview']] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }));
    const bad = r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((x) => x.target.join(' ')).join(' | ')} (${v.nodes.length})`);
    assert.deepEqual(bad, [], page);
  }
  ok(`accessibility: no automatic failures on the ${GUIDE.length} pages`);
  for (const page of [GUIDE[0], '/design/foundations']) {
  await go(page, 800);
  for (const w of [1200, 1440, 1680]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(300);
    const g = await p.evaluate(() => {
      const o = document.querySelector('[data-grid-overlay]'); o.classList.add('is-visible');
      const c = [...o.querySelectorAll('.g-grid-col')].map((e) => e.getBoundingClientRect()); o.classList.remove('is-visible');
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const row = document.querySelector('.sg-content .sg-row:not(.is-wide)');
      return { col: [c[0].left, c[3].left, c[6].left, c[11].right], page: [r('.sg-sidebar-title').left, r('.sg-content').left, row.querySelector('.sg-row-demo').getBoundingClientRect().left, r('.sg-content').right], hero: document.querySelector('.sg-hero-title, .sg-title').getBoundingClientRect().left, nav: r('.nav-strip-w').left };
    });
    g.col.forEach((x, i) => assert.ok(Math.abs(x - g.page[i]) < 1, `${page} at ${w}: edge ${i} is ${g.page[i]}, the grid says ${x}`));
    assert.ok(Math.abs(g.hero - g.col[page === GUIDE[0] ? 0 : 1]) < 1 && Math.abs(g.nav - g.col[0]) < 1, `${page} at ${w}: title or nav off the grid`);
  }
  }
  ok('the pages sit on the 12 columns of the 1200 container, with the hero, the titles and the navbar');
  // Scaling (project owner, 2026-12-04): grows 1200 to 1440, holds to 1920, grows again to the 1680 size at 2240
  for (const [w, px] of [[991, 16], [1000, 13.333], [1200, 13.333], [1320, 14.667], [1440, 16], [1680, 16], [1920, 16], [2080, 17.333], [2240, 18.667], [2560, 18.667]]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(300);
    const s = await p.evaluate(() => ({ body: parseFloat(getComputedStyle(document.body).fontSize), table: [...document.querySelectorAll('[data-scale]')].map((r) => [r.dataset.scale, r.querySelector('.sg-table-cell').textContent]) }));
    assert.ok(Math.abs(s.body - px) < 0.01, `${w}: text base ${s.body}, expected ${px}`);
    if (w === 2560) assert.deepEqual(Object.fromEntries(s.table), { 1200: '13.3px', 1280: '14.2px', 1440: '16.0px', 1536: '16.0px', 1680: '16.0px', 1920: '16.0px', 2240: '18.7px', 2560: '18.7px' });
  }
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(300);
  ok('scaling: grows to 1440, holds to 1920, grows to the 1680 size at 2240; the table says the same');
  // Our own icons: drawn by our font, in Phosphor's box, none empty
  await p.evaluate(() => document.fonts.ready);
  const ic = await p.evaluate(() => {
    const ink = (cls) => { const e = document.createElement('i'); e.className = cls; e.style.cssText = 'position:fixed;top:0;left:0;font-size:64px'; document.body.append(e); const s = getComputedStyle(e, '::before'); const r = e.getBoundingClientRect(); const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = `64px ${getComputedStyle(e).fontFamily}`; g.textBaseline = 'alphabetic'; g.fillText(s.content.replace(/"/g, ''), 0, 60); const d = g.getImageData(0, 0, 64, 64).data; let n = 0; for (let q = 3; q < d.length; q += 4) n += d[q] / 255; const o = { cls, font: getComputedStyle(e).fontFamily, w: r.width, h: r.height, ink: n / 4096 }; e.remove(); return o; };
    const own = [...document.querySelectorAll('#icons .sg-icon[data-copy]')].map((b) => b.dataset.copy).filter((x) => /forklift|excavator|loader|steer|-lift|-ai|texada/.test(x));
    return { own: own.map(ink), truck: ink('ph ph-truck') };
  });
  assert.ok(ic.own.length >= 16, `${ic.own.length} own icons on the page`);
  for (const o of ic.own) { assert.match(o.font, /Texada Icons/, o.cls); assert.deepEqual([o.w, o.h], [ic.truck.w, ic.truck.h], o.cls); assert.ok(o.ink > 0.1 && o.ink < 0.55, `${o.cls}: ${o.ink.toFixed(2)} of its box is drawn`); }
  for (const n of ['forklift', 'excavator', 'boom-lift']) { const l = ic.own.find((o) => o.cls === `ph ph-${n}`), f = ic.own.find((o) => o.cls === `ph-fill ph-${n}`); assert.ok(f.ink > l.ink * 1.05, `${n}: the filled icon is not fuller`); }
  ok(`${ic.own.length} own icons: our font, Phosphor's box, none empty or filled in by mistake`);
  // Type: every heading is smaller than the one before, on every screen; combos work
  for (const w of [1440, 820, 600, 390]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(300);
    const type = await p.evaluate(() => {
      const read = (c) => { const e = document.createElement('div'); e.className = c; e.textContent = 'x'; document.body.append(e); const s = getComputedStyle(e); const r = { size: parseFloat(s.fontSize), weight: s.fontWeight, line: parseFloat(s.lineHeight) / parseFloat(s.fontSize) }; e.remove(); return r; };
      return { heads: ['d0', 'd0-m', 'd0-s', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6'].map((c) => read(c).size), body: ['body-l', 'body-m', 'body-s', 'body-xs'].map((c) => ({ c, base: read(c), regular: read(`${c} is-regular`).weight, semibold: read(`${c} is-semibold`).weight, bold: read(`${c} is-bold`).weight, line: read(`${c} is-one-line`).line })), pair: read('body-s is-regular is-one-line') };
    });
    type.heads.forEach((x, i) => assert.ok(!i || x < type.heads[i - 1], `${w}: heading ${i} is not smaller than the one before (${type.heads})`));
    type.body.forEach((b) => { assert.deepEqual([b.base.weight, b.regular, b.semibold, b.bold], ['500', '400', '600', '700'], `${w}: ${b.c}`); assert.ok(Math.abs(b.line - 1.22) < 0.01 && b.line < b.base.line); });
    assert.ok(type.pair.weight === '400' && Math.abs(type.pair.line - 1.22) < 0.01);
  }
  ok('9 heading sizes step down on every screen; weight and one-line combos work on every body size');
  // The footer starts below the first screen: on every page, on tall and wide screens, on an empty page
  for (const page of ['/', '/start.html', '/design/menus', '/design/overview', '/design/sections']) {
    await p.goto(`http://127.0.0.1:5317${page}`); await p.waitForTimeout(500);
    for (const [w, h] of [[2560, 1440], [1440, 900], [1280, 1600], [820, 1180], [390, 844], [844, 390]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(60);
      const f = await p.evaluate(() => { scrollTo(0, 0); const top = () => document.querySelector('.g-main-w > .g-footer-w').getBoundingClientRect().top + scrollY; const full = top(); const main = document.querySelector('main'); const keep = [...main.children]; keep.forEach((e) => { e.style.display = 'none'; }); const empty = top(); keep.forEach((e) => { e.style.display = ''; }); return [full, empty]; });
      assert.ok(f.every((y) => y >= h - 0.5), `${page} at ${w} × ${h}: the footer starts at ${f}`);
    }
  }
  ok('the footer starts below the first screen on every page, also on an empty one');
  for (const page of GUIDE) { await go(page, 600); for (const w of [1680, 820, 390]) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(300); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${page} at ${w}: sideways scroll`); } }
  ok(`no sideways scroll at 1680, 820 and 390 on the ${GUIDE.length} pages`);
  assert.deepEqual(errors, []);
  console.log(`${n} style guide checks passed`);
} finally { await browser.close(); }
