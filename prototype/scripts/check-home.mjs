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
const open = async (o = {}, q = '') => {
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
  // Figma, at 1440 × 841: sizes and places (the sides follow the hero's container: 1200, or 1360 with S Wrapper Is Wide)
  const b = await p.evaluate(() => { const r = (s, i = 0) => { const q = document.querySelectorAll(s)[i].getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map((v) => Math.round(v)); }; return { wrap: r('.hero .s-wrapper'), hero: r('.hero'), title: r('.hero h1'), pill: r('.hero-pill'), cta: r('.hero-actions .button'), tab: r('.hero-tab'), last: r('.hero-tab', 3), card: r('.hero-card'), h1: getComputedStyle(document.querySelector('.hero h1')).fontSize, one: document.querySelectorAll('main h1').length }; });
  assert.equal(b.hero[3], 841); assert.deepEqual([b.title[0], b.title[2], b.title[3], b.h1, b.one], [b.wrap[0], 546, 74, '32px', 1]);
  assert.ok(Math.abs(b.pill[1] - 520) <= 2 && // the confirmed copy (867:3391): three lines of text under the title
     Math.abs(b.cta[1] + b.cta[3] - 801) <= 1, `pill ${b.pill} buttons ${b.cta}`);
  assert.deepEqual([b.tab[2], b.tab[3], b.last[0] + b.last[2], b.tab[1] + b.tab[3]], [128, 77, b.wrap[0] + b.wrap[2], 801]);
  // the first scene's drawing (Rental period, Figma 2209:11855): its white card starts 10 and 6 of its 354 units in, 334 wide
  const k = b.card[2] / 354; assert.ok(Math.abs(b.card[0] + 10 * k - 981) <= 3 && Math.abs(b.card[1] + 6 * k - 349) <= 3, `card ${b.card}`); assert.ok(Math.abs(334 * k - 334) <= 1);
  ok('hero at 1440: title, pill, buttons, tabs and card as in Figma, on the hero\'s container');
  // the card grows and moves with the photo, on every desktop screen
  for (const [w, h] of [[1200, 800], [1440, 700], [1680, 1050], [1920, 1080], [2560, 1440]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
    const c = await p.evaluate(() => { const i = document.querySelector('.hero-photo.is-active'), r = i.getBoundingClientRect(), s = Math.max(r.width / 1440, r.height / 841), k = document.querySelector('.hero-card-w.is-active').getBoundingClientRect(); return { s, w: k.width * 334 / 354, x: k.left + k.width * 10 / 354 - (r.left + r.width / 2), y: k.top + k.width * 6 / 354 - (r.top + r.height / 2), right: k.right <= innerWidth }; });
    assert.ok(Math.abs(c.w / c.s - 334) < 4 && Math.abs(c.x / c.s - 261) < 6 && Math.abs(c.y / c.s + 71.5) < 6 && c.right, `${w} × ${h}: ${JSON.stringify(c)}`);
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
  assert.deepEqual([f.w, f.gap, f.cols, f.links, f.names.length], [1392, 24, 6, 28, 3]); assert.ok(Math.abs(f.h - 626) <= 8, `card ${f.h}`); // Figma 867:4758: 651, less the draft-copy note left out
  ok(`footer at 1440: card 1392 × ${f.h}, 24px from the edges, 6 columns, 28 links (Privacy Policy in the base line)`);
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

  // Logo strip: the customers' logos, optically even, inside the container, faded at both ends; they drift,
  // follow the page's scroll both ways, can be dragged and thrown, ease to a stop under the mouse, and only move when dragged for reduced motion
  p = await open(); await p.evaluate(() => scrollTo(0, 400)); await p.waitForTimeout(800);
  const ls = await p.evaluate(() => {
    const s = document.querySelector('[data-logo-strip]'), t = s.querySelector('[data-logo-track]'), w = s.querySelector('[data-logo-window]'), [a, b] = t.children;
    const em = parseFloat(getComputedStyle(s).fontSize);
    const logos = [...a.querySelectorAll('[data-logo] img')].map((i) => { const k = { Smaller: 0.94, Normal: 1, Larger: 1.1 }[i.closest('[data-logo]').dataset.size] ?? 1; return [i.getBoundingClientRect().height, 2.49 * em * (i.naturalWidth / i.naturalHeight) ** -0.4 * k, i.complete && i.naturalWidth > 0]; });
    const wrap = s.querySelector('.s-wrapper').getBoundingClientRect(), win = w.getBoundingClientRect(), label = s.querySelector('[data-prop=Label]').getBoundingClientRect();
    return { n: a.querySelectorAll('[data-logo]').length, copy: [b?.getAttribute('aria-hidden'), b?.inert, b?.querySelectorAll('[data-logo]').length], logos, mask: getComputedStyle(w).maskImage, edges: [Math.round(label.left - wrap.left), Math.round(wrap.right - win.right), Math.round(win.left - label.right)], h: Math.round(s.getBoundingClientRect().height) };
  });
  assert.equal(ls.n, 9); assert.deepEqual(ls.copy, ['true', true, 9]);
  ls.logos.forEach(([h, want, ok], i) => assert.ok(ok && Math.abs(h - want) < 1, `logo ${i + 1}: ${h.toFixed(1)}px, should be ${want.toFixed(1)}`));
  assert.match(ls.mask, /linear-gradient/); assert.deepEqual(ls.edges, [0, 0, 40], `label, window and container edges: ${ls.edges}`); assert.ok(Math.abs(ls.h - 74) <= 2, `strip ${ls.h}px`);
  const xOf = () => p.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('[data-logo-track]')).transform).m41);
  // x lives within one list's width, so compare moves with the wrap taken out
  const listW = await p.evaluate(() => document.querySelector('[data-logo-track]').firstElementChild.getBoundingClientRect().width);
  const moved = (a, b) => { let d = b - a; if (d > listW / 2) d -= listW; if (d < -listW / 2) d += listW; return d; };
  let x0 = await xOf(); await p.waitForTimeout(1000); let d = moved(x0, await xOf()); assert.ok(d < -25 && d > -40, `it drifts left at 32px a second (${d.toFixed(1)})`);
  x0 = await xOf(); await p.evaluate(() => scrollBy(0, 200)); await p.waitForTimeout(60); d = moved(x0, await xOf()); assert.ok(d < -60, `scrolling down pushes it left (${d.toFixed(1)})`);
  await p.evaluate(() => scrollBy(0, -300)); await p.waitForTimeout(1600); x0 = await xOf(); await p.waitForTimeout(800); d = moved(x0, await xOf()); assert.ok(d > 15, `after scrolling up it drifts right (${d.toFixed(1)})`);
  const wb = await p.locator('[data-logo-window]').boundingBox(); const cy = wb.y + wb.height / 2;
  x0 = await xOf(); await p.mouse.move(wb.x + 500, cy); await p.mouse.down(); await p.mouse.move(wb.x + 400, cy, { steps: 4 }); await p.mouse.move(wb.x + 200, cy, { steps: 4 });
  d = moved(x0, await xOf()); assert.ok(d < -250 && d > -340, `dragged 300px left, it moved ${d.toFixed(1)}`);
  assert.equal(await p.evaluate(() => document.querySelector('[data-logo-window]').classList.contains('is-dragging')), true);
  await p.mouse.up(); await p.mouse.move(10, 10); await p.waitForTimeout(1500); x0 = await xOf(); await p.waitForTimeout(800); d = moved(x0, await xOf()); assert.ok(d < -15, `thrown left, it drifts left (${d.toFixed(1)})`);
  await p.mouse.move(wb.x + 300, cy); await p.waitForTimeout(1500); x0 = await xOf(); await p.waitForTimeout(600); d = moved(x0, await xOf()); assert.ok(Math.abs(d) < 2, `it should stand still under the mouse (${d.toFixed(1)})`);
  await p.mouse.move(10, 10); await axeRun(p, '[data-logo-strip]'); await p.context().close();
  p = await open({ reducedMotion: 'reduce' }); await p.evaluate(() => scrollTo(0, 300)); await p.waitForTimeout(500);
  x0 = await xOf(); await p.evaluate(() => scrollBy(0, 150)); await p.waitForTimeout(900); d = moved(x0, await xOf());
  const first = await p.evaluate(() => { const w = document.querySelector('[data-logo-window]').getBoundingClientRect(); const imgs = [...document.querySelectorAll('[data-logo-track] img')].map((i) => i.getBoundingClientRect()).filter((r) => r.right > w.left && r.left < w.right); return Math.min(...imgs.map((r) => r.left)) - w.left; });
  assert.ok(Math.abs(d) < 0.5 && first >= 60, `reduced motion: still (${d.toFixed(1)}), the first logo clear of the fade (${first.toFixed(0)}px)`);
  await p.context().close();
  ok('logo strip: 9 logos sized by shape and Size, in the container with masks; it drifts, follows scroll and drag both ways, stops under the mouse; still for reduced motion');

  // Stat cards: three in a row on the 1200 container (on tablets lying down, on phones standing), each with its moving drawing
  for (const [w, h, layout] of [[1440, 900, 'row'], [820, 1180, 'side'], [390, 844, 'stack']]) {
    p = await open({ viewport: { width: w, height: h } }); await p.locator('.stat-cards-list').scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
    const sc = await p.evaluate(() => { const l = document.querySelector('.stat-cards-list'), wrap = l.closest('.s-wrapper').getBoundingClientRect(); return { cards: [...l.querySelectorAll('.stat-card')].map((c) => { const b = c.getBoundingClientRect(), d = c.querySelector('.stat-card-drawing').getBoundingClientRect(), t = c.querySelector('.stat-card-text').getBoundingClientRect(), i = c.querySelector('img'); return { left: b.left, top: b.top, w: b.width, h: b.height, img: i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width <= d.width + 0.5, drawingRight: d.left > t.left, value: getComputedStyle(c.querySelector('[data-prop=Value]')).color }; }), wrap: [wrap.left, wrap.width] }; });
    assert.equal(sc.cards.length, 3); sc.cards.forEach((c, i) => { assert.ok(c.img, `${w}: card ${i + 1}'s drawing`); assert.equal(c.value, 'rgb(18, 83, 127)'); });
    if (layout === 'row') { assert.ok(sc.cards.every((c) => Math.abs(c.top - sc.cards[0].top) < 1) && Math.abs(sc.cards[0].left - 120) < 1 && Math.abs(sc.cards[2].left + sc.cards[2].w - 1320) < 1, JSON.stringify(sc)); assert.ok(sc.cards.every((c) => Math.abs(c.h - 346) <= 14), `card heights ${sc.cards.map((c) => c.h)} (Figma 346)`); }
    else { assert.ok(sc.cards.every((c, i) => !i || c.top > sc.cards[i - 1].top) && sc.cards.every((c) => Math.abs(c.w - sc.wrap[1]) < 1)); assert.equal(sc.cards[0].drawingRight, layout === 'side'); }
    if (w === 1440) await axeRun(p, '.stat-cards-list');
    await p.context().close();
  }
  ok('stat cards: three in a row as in Figma, lying down on tablets, standing on phones; drawings load and fit');

  // the hero's photos move at 30% of the scroll (in Webflow: an Interaction), and not at all for reduced motion
  for (const rm of ['no-preference', 'reduce']) {
    p = await open({ reducedMotion: rm });
    const got = []; for (const y of [0, 200, 500]) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(200); got.push(await p.evaluate(() => ['.hero-photo.is-active', '.hero-card-w.is-active'].map((q) => parseFloat(getComputedStyle(document.querySelector(q)).translate.split(' ')[1] ?? '0') || 0).map(Math.round))); }
    assert.deepEqual(got, rm === 'reduce' ? [[0, 0], [0, 0], [0, 0]] : [[0, 0], [60, 30], [150, 75]], `${rm}: ${JSON.stringify(got)}`);
    await p.context().close();
  }
  ok('hero: the photos move at 30% of the scroll and the drawing card at 15%; nothing for reduced motion');

  // the yard plays on scroll at every width: the loop draws stop to stop and closes; with reduced motion it is the finished picture
  const yard = (pg, at) => pg.evaluate(async (at) => { const y = document.querySelector('[data-yard]'), t = y.closest('[data-yard-track]'), cs = getComputedStyle(y); if (at !== undefined) { scrollTo({ top: t.getBoundingClientRect().top + scrollY + (t.offsetHeight - y.offsetHeight) * at, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 1500)); } return { mode: y.dataset.yard ?? '', pos: cs.position, extra: Math.round(t.offsetHeight - y.offsetHeight), closed: 'yardClosed' in y.dataset, chips: [...y.querySelectorAll('.yard-chip')].map((c) => (c.classList.contains('is-done') ? 'D' : c.classList.contains('is-active') ? 'A' : '-')).join(''), lines: [...y.querySelectorAll('.yard-phrase.is-on')].length, chars: [...y.querySelectorAll('.yard-char.is-on')].length, all: [...y.querySelectorAll('.yard-char')].filter((c) => c.textContent.trim()).length }; }, at);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    p = await open({ viewport });
    let y = await yard(p, 0.42);
    assert.ok(y.mode === 'playing' && y.pos === 'sticky' && y.extra > 1000 && y.chips === 'DA----' && y.lines === 1 && !y.closed, `${viewport.width} step 1: ${JSON.stringify(y)}`);
    y = await yard(p, 0.62); assert.equal(y.chips, 'DDDA--', `${viewport.width} step 2`);
    y = await yard(p, 0.99); assert.ok(y.closed && y.chips === 'DDDDDD' && y.chars === y.all, `${viewport.width} closed: ${JSON.stringify(y)}`);
    y = await yard(p, 0.2); assert.ok(!y.closed && y.chips === '------', `${viewport.width} back: ${JSON.stringify(y)}`);
    await p.context().close();
  }
  p = await open({ reducedMotion: 'reduce' }); const still = await yard(p);
  assert.ok(still.mode === '' && still.pos === 'relative' && still.extra === 0, `reduced: ${JSON.stringify(still)}`); await p.context().close();
  ok('yard: plays on scroll at 1440 and 390, stage by stage until the loop closes, and back; reduced motion is the finished picture');

  assert.deepEqual(errors, []);
  console.log(`${n} home checks passed`);
} finally { await browser.close(); }
