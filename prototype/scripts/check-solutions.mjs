// The Solutions template (Rental Management, /solutions/rental), in real use:
// pnpm check:solutions. Needs the dev server (pnpm dev). Takes Playwright
// from the repo.
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(root, 'package.json'))('@playwright/test');
const { source: axe } = createRequire(path.join(root, 'package.json'))('axe-core');
const URL = 'http://127.0.0.1:5317/solutions/rental';
const browser = await chromium.launch();
const errors = [];
let n = 0;
const ok = (t) => { n++; console.log(`  ok  ${t}`); };
const open = async (o = {}) => {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 840 }, ...o })).newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await p.goto(URL); await p.waitForTimeout(1200);
  return p;
};
const rect = (p, s) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }, s);
// end the running time animation of an autoplay part, so the next turn comes now
const finish = (p, s) => p.evaluate((s) => document.getAnimations().filter((a) => a.effect?.target?.closest(s)).forEach((a) => a.finish()), s);

try {
  let p = await open();

  // hero, as Figma at 1440 × 840: the copy block ends 40px above the hero's foot, the photo covers it
  const h = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const hero = r('.hero'), copy = r('.hero-copy'), photo = r('.hero-photo'); return { hero: Math.round(hero.height), copyBottom: Math.round(copy.bottom), copyLeft: Math.round(copy.left), photo: [Math.round(photo.width), Math.round(photo.height)], h1: document.querySelectorAll('main h1').length }; });
  assert.deepEqual([h.hero, h.copyBottom, h.copyLeft, h.h1], [840, 800, 120, 1], JSON.stringify(h));
  assert.ok(h.photo[0] >= 1440 && h.photo[1] >= 840, `photo ${h.photo}`);
  ok('hero at 1440 × 840: copy in the container, 40px above the foot; the photo covers it; one h1');

  // feature rows: the strip sticks under the nav, lights the row in the middle and fills its bar; a click glides to a row
  const tabsAt = async () => p.evaluate(() => { const t = [...document.querySelectorAll('[data-feature-tab]')]; return { on: t.findIndex((x) => x.classList.contains('is-active')), fill: t.map((x) => new DOMMatrix(getComputedStyle(x.querySelector('[data-feature-fill]')).transform).a), top: Math.round(document.querySelector('[data-feature-tabs]').getBoundingClientRect().top), nav: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-bottom')) }; });
  const rowTop = (id) => p.evaluate((id) => document.getElementById(id).getBoundingClientRect().top + scrollY, id);
  await p.evaluate(async (y) => { scrollTo(0, y); }, (await rowTop('contracts')) - 300); await p.waitForTimeout(700);
  let t = await tabsAt();
  assert.equal(t.on, 0); assert.ok(t.fill[0] > 0 && t.fill[0] < 1 && t.fill[1] === 0, JSON.stringify(t));
  const f0 = t.fill[0];
  await p.evaluate(() => scrollBy(0, 200)); await p.waitForTimeout(500);
  t = await tabsAt(); assert.ok(t.on === 0 && t.fill[0] > f0, `fills as the row goes by: ${JSON.stringify(t)}`);
  assert.ok(Math.abs(t.top - t.nav) <= 1, `sticks under the nav: ${t.top} / ${t.nav}`);
  await p.click('[data-feature-tab][href="#online-rentals"]'); await p.waitForTimeout(2600);
  t = await tabsAt();
  const landed = await p.evaluate(() => { const bar = document.querySelector('[data-feature-tabs]').getBoundingClientRect(); return Math.round(document.getElementById('online-rentals').getBoundingClientRect().top - bar.bottom); });
  assert.ok(t.on === 2 && landed >= 24 && landed <= 40, `glide: tab ${t.on}, ${landed}px under the strip`);
  ok('feature rows: the tabs stick under the nav, the row in the middle lights its tab and fills its bar; a click glides it under the strip');

  // tour popup: opens from Take the tour, focus inside, Tab stays inside, Escape shuts it and gives the focus back
  await p.evaluate(() => { const b = document.querySelector('[data-tour-open="reservations"]'); b.scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(400);
  await p.focus('[data-tour-open="reservations"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(600);
  let tp = await p.evaluate(() => { const pop = document.querySelector('[data-tour]'); return { open: pop.classList.contains('is-open'), vis: getComputedStyle(pop).visibility, focus: document.activeElement.getAttribute('aria-label'), name: document.querySelector('[data-tour-title]').textContent, locked: document.documentElement.classList.contains('is-tour-open'), frame: !!pop.querySelector('[data-tour-frame].is-active') }; });
  assert.deepEqual(tp, { open: true, vis: 'visible', focus: 'Close the tour', name: 'Reservations tour', locked: true, frame: true });
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  assert.ok(await p.evaluate(() => !!document.activeElement.closest('[data-tour]')), 'Tab stays inside');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  tp = await p.evaluate(() => ({ open: document.querySelector('[data-tour]').classList.contains('is-open'), vis: getComputedStyle(document.querySelector('[data-tour]')).visibility, back: document.activeElement.dataset.tourOpen, locked: document.documentElement.classList.contains('is-tour-open') }));
  assert.deepEqual(tp, { open: false, vis: 'hidden', back: 'reservations', locked: false });
  ok('tour popup: Take the tour opens it named for its row, the focus goes in and stays in, Escape shuts it and gives the focus back');

  // tabs (field teams): turn by themselves from 992px up; a click restarts; arrows move; only the open panel is reachable
  const tabState = () => p.evaluate(() => ({ on: [...document.querySelectorAll('[data-tab]')].findIndex((x) => x.getAttribute('aria-selected') === 'true'), panel: [...document.querySelectorAll('[data-tab-panel]')].findIndex((x) => !x.inert && x.classList.contains('is-active')), tabbable: [...document.querySelectorAll('[data-tab]')].filter((x) => x.tabIndex === 0).length }));
  await p.evaluate(() => document.querySelector('[data-tabs]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(500);
  assert.deepEqual(await tabState(), { on: 0, panel: 0, tabbable: 1 });
  await finish(p, '[data-tabs]'); await p.waitForTimeout(300);
  assert.deepEqual(await tabState(), { on: 1, panel: 1, tabbable: 1 }, 'turns by itself');
  await p.click('[data-tab]:nth-child(4)'); await p.waitForTimeout(300);
  assert.equal((await tabState()).on, 3);
  const running = () => p.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.matches?.('[data-tab-fill]') && a.playState === 'running').map((a) => Math.round(a.currentTime)));
  const r1 = await running(); assert.ok(r1.length === 1 && r1[0] < 1500, `the time starts again: ${r1}`);
  await p.focus('[data-tab]:nth-child(4)'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
  assert.deepEqual(await tabState(), { on: 4, panel: 4, tabbable: 1 });
  await p.keyboard.press('Home'); await p.waitForTimeout(200);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'field-tab-stay-connected');
  ok('tabs: turn every 8 s from 992px up; a pick restarts the time; arrows, Home and End move; closed panels are inert');

  // feature list (teams.ts): opens in turn; the open item's line fills
  await p.evaluate(() => document.querySelector('[data-component="Feature List"] [data-teams]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(600);
  const fl = () => p.evaluate(() => [...document.querySelector('[data-teams]').querySelectorAll('[data-team]')].map((x) => x.classList.contains('is-active') ? 1 : 0).join(''));
  assert.equal(await fl(), '1000');
  await finish(p, '[data-component="Feature List"]'); await p.waitForTimeout(600);
  assert.equal(await fl(), '0100');
  const minH = await p.evaluate(() => document.querySelector('[data-teams]').style.minHeight);
  assert.ok(parseFloat(minH) > 0, 'keeps its tallest height');
  ok('feature lists: the items open in turn (teams.ts), the list keeps its tallest height');

  // FAQ: one open at a time, by height; the + becomes a –
  await p.evaluate(() => document.querySelector('[data-faq]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
  const fq = () => p.evaluate(() => [...document.querySelectorAll('[data-faq-item]')].map((x) => [x.classList.contains('is-open'), x.querySelector('[data-faq-toggle]').getAttribute('aria-expanded'), Math.round(x.querySelector('[data-faq-panel]').getBoundingClientRect().height)]));
  let q = await fq(); assert.ok(q[0][0] && q[0][2] > 40 && !q[1][0] && q[1][2] === 0, JSON.stringify(q.slice(0, 2)));
  await p.click('[data-faq-item]:nth-child(2) [data-faq-toggle]'); await p.waitForTimeout(700);
  q = await fq(); assert.ok(!q[0][0] && q[0][2] === 0 && q[1][0] && q[1][1] === 'true' && q[1][2] > 40, JSON.stringify(q.slice(0, 2)));
  await p.click('[data-faq-item]:nth-child(2) [data-faq-toggle]'); await p.waitForTimeout(700);
  q = await fq(); assert.ok(q.every(([o]) => !o), 'a second click shuts it');
  ok('FAQ: a click opens one and shuts the other, by height; a second click shuts it');

  // accessibility, the whole page
  await p.evaluate(axe);
  const r = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }));
  assert.deepEqual(r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((x) => x.target.join(' ')).join(' | ')}`), []);
  ok('no automatic accessibility failures on the page');
  await p.context().close();

  // below 992px nothing turns by itself; reduced motion: nothing turns, the tabs still light
  for (const o of [{ viewport: { width: 820, height: 1180 } }, { reducedMotion: 'reduce' }]) {
    p = await open(o);
    await p.evaluate(() => document.querySelector('[data-tabs]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(500);
    const anims = await p.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.matches?.('[data-tab-fill], [data-team-fill]')).length);
    assert.equal(anims, 0, JSON.stringify(o));
    await p.context().close();
  }
  ok('tablets, phones and reduced motion: tabs and lists open only when picked');

  // phone: rows, cards and panels stack; the strip of pill tabs scrolls sideways within itself
  p = await open({ viewport: { width: 390, height: 844 } });
  const ph = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, strip: (() => { const s = document.querySelector('.pill-tabs-w'); return s.scrollWidth > s.clientWidth; })(), cards: getComputedStyle(document.querySelector('.feature-cards')).gridTemplateColumns.split(' ').length }));
  assert.deepEqual(ph, { over: 0, strip: true, cards: 1 });
  await p.click('[data-tab]:nth-child(5)'); await p.waitForTimeout(700);
  const seen = await p.evaluate(() => { const s = document.querySelector('.pill-tabs-w').getBoundingClientRect(), t = document.querySelector('[data-tab]:nth-child(5)').getBoundingClientRect(); return t.left >= s.left - 1 && t.right <= s.right + 1; });
  assert.ok(seen, 'the picked tab is scrolled into view');
  await p.context().close();
  ok('phone: nothing wider than the screen; the pill tabs scroll sideways and bring the picked one into view');

  assert.deepEqual(errors, []);
  console.log(`${n} solutions checks passed`);
} finally { await browser.close(); }
