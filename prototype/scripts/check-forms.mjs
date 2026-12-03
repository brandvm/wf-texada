// The custom form elements, with mouse, keyboard and touch: pnpm check:forms
// Needs the dev server (pnpm dev). Takes Playwright from the repo.
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(root, 'package.json'))('@playwright/test');
const { source: axe } = createRequire(path.join(root, 'package.json'))('axe-core');
const url = 'http://127.0.0.1:5317/design/style-guide?glass=blur';
const browser = await chromium.launch();
const errors = [];
let n = 0;
const ok = (t) => { n++; console.log(`  ok  ${t}`); };
const open = async (o = {}) => {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...o });
  const p = await c.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url); await p.waitForTimeout(1500);
  return p;
};
const row = async (p, name) => {
  const r = p.locator('#form-elements .sg-row', { has: p.locator('.sg-row-name', { hasText: new RegExp(`^${name}$`) }) }).first();
  await r.evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 120)); await p.waitForTimeout(300);
  return r;
};
const panels = (p) => p.locator('[popover].form-panel.is-open').count();

try {
  let p = await open();
  // select: mouse
  let r = await row(p, 'Select'); let b = r.locator('[role=combobox]').first(); let s = r.locator('select').first();
  const h0 = await p.evaluate(() => document.documentElement.scrollHeight); const y0 = await p.evaluate(() => scrollY);
  await r.locator('.label').first().locator('[data-label]').click(); assert.equal(await panels(p), 0); assert.ok(await b.evaluate((e) => e === document.activeElement), 'the label does not focus the field');
  await b.click(); await p.waitForTimeout(300); assert.equal(await panels(p), 1); assert.equal(await b.getAttribute('aria-expanded'), 'true');
  assert.ok(Math.abs((await p.locator('[popover].form-panel.is-open').boundingBox()).width - (await b.boundingBox()).width) < 1, 'the list is not as wide as the field');
  await p.locator('[popover].form-panel.is-open .form-option', { hasText: 'Crane' }).click(); await p.waitForTimeout(300);
  assert.equal(await s.inputValue(), 'Crane and lifting'); assert.match(await b.textContent(), /Crane/); assert.equal(await panels(p), 0);
  await b.click(); await p.waitForTimeout(250); await p.mouse.click(1380, 500); await p.waitForTimeout(300); assert.equal(await panels(p), 0);
  // keyboard
  await b.focus(); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(250); await p.keyboard.press('Home'); await p.keyboard.press('e'); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  assert.equal(await s.inputValue(), 'Crane and lifting'); assert.equal(await panels(p), 0);
  await p.keyboard.press('h'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(250); assert.equal(await s.inputValue(), 'Heavy equipment');
  await p.keyboard.press(' '); await p.waitForTimeout(200); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Tab'); await p.waitForTimeout(250); assert.equal(await s.inputValue(), 'Aerial and access');
  // the page does not move or grow, and the list follows its field
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight), h0); assert.equal(await p.evaluate(() => scrollY), y0);
  await b.click(); await p.waitForTimeout(250); await p.evaluate(() => scrollBy(0, 60)); await p.waitForTimeout(200);
  const gap = await p.evaluate(() => document.querySelector('[popover].form-panel.is-open').getBoundingClientRect().top - document.querySelector('.form-input.is-open').getBoundingClientRect().bottom); assert.ok(gap > 0 && gap < 12, `gap ${gap}`); await p.keyboard.press('Escape');
  ok('select: mouse, keyboard, letters, label, outside click; the page never moves');

  r = await row(p, 'Select with Search'); b = r.locator('[role=combobox]'); s = r.locator('select');
  await b.click(); await p.waitForTimeout(300); await p.keyboard.type('new y'); await p.waitForTimeout(150);
  assert.equal(await p.locator('[popover].form-panel.is-open .form-option:visible').count(), 1); await p.keyboard.press('Enter'); await p.waitForTimeout(250); assert.equal(await s.inputValue(), 'New York');
  await b.click(); await p.waitForTimeout(250); await p.keyboard.type('zzz'); await p.waitForTimeout(100); assert.ok(await p.locator('[popover].form-panel.is-open .form-empty').isVisible()); await p.keyboard.press('Escape'); await p.waitForTimeout(250); assert.equal(await s.inputValue(), 'New York'); assert.ok(await b.evaluate((e) => e === document.activeElement));
  const listY = await p.evaluate(() => scrollY); await b.click(); await p.waitForTimeout(250); const lb = await p.locator('[popover].form-panel.is-open .form-list').boundingBox(); await p.mouse.move(lb.x + 40, lb.y + 60); await p.mouse.wheel(0, -200); await p.waitForTimeout(700);
  assert.equal(await p.evaluate(() => scrollY), listY, 'the wheel over a list moved the page'); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  ok('select with search: finds, says when nothing is found, scrolls by itself');

  // date
  r = await row(p, 'Date'); let i = r.locator('input').first();
  await i.click(); await p.waitForTimeout(300); assert.equal(await panels(p), 1);
  assert.ok(await p.locator('[popover].form-panel.is-open .form-day.is-disabled').count() > 0, 'past days are not switched off');
  await p.locator('[popover].form-panel.is-open [aria-label="Next month"]').click(); await p.locator('[popover].form-panel.is-open .form-day:not(.is-out)', { hasText: /^15$/ }).click(); await p.waitForTimeout(300);
  assert.match(await i.inputValue(), /^[A-Z][a-z]{2} 15, \d{4}$/); assert.equal(await panels(p), 0);
  await i.fill('1/20/2031'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); assert.equal(await i.inputValue(), 'Jan 20, 2031');
  for (const [a, z] of [['2031-02-03', 'Feb 3, 2031'], ['4 march 2031', 'Mar 4, 2031'], ['Dec 5 31', 'Dec 5, 2031']]) { await i.fill(a); await i.blur(); await p.waitForTimeout(80); assert.equal(await i.inputValue(), z); await p.keyboard.press('Escape'); }
  await i.fill('2/31/2031'); await i.blur(); assert.equal(await i.evaluate((e) => e.validity.customError), true);
  await i.fill(''); await i.focus(); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(300); const d0 = await p.evaluate(() => Number(document.activeElement.dataset.day));
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); const d1 = await p.evaluate(() => Number(document.activeElement.dataset.day)); assert.equal(Math.round((d1 - d0) / 86400000), 8);
  await p.keyboard.press('PageDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); assert.match(await i.inputValue(), /\d{4}$/); assert.ok(await i.evaluate((e) => e === document.activeElement));
  i = r.locator('input').nth(1); await i.click(); await p.waitForTimeout(300); const day = (d) => p.locator('[popover].form-panel.is-open .form-day:not(.is-out)', { hasText: new RegExp(`^${d}$`) });
  await p.locator('[popover].form-panel.is-open [aria-label="Next month"]').click(); await day(10).click(); await day(14).hover(); assert.equal(await p.locator('[popover].form-panel.is-open .form-day.is-range').count(), 3); await day(14).click(); await p.waitForTimeout(300);
  assert.match(await i.inputValue(), /10, \d{4} – [A-Z][a-z]{2} 14, \d{4}$/);
  ok('date: calendar, typing in 4 ways, wrong dates, keyboard, two dates');

  // the rest
  r = await row(p, 'Number'); i = r.locator('input').first(); await r.locator('[data-number-step="1"]').first().click(); assert.equal(await i.inputValue(), '4%'); await i.focus(); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); assert.equal(await i.inputValue(), '2%'); await i.fill('250'); await i.blur(); assert.equal(await i.inputValue(), '100%');
  i = r.locator('input').nth(1); await r.locator('[data-number-step="1"]').nth(1).click(); assert.equal(await i.inputValue(), '$1,050');
  // the arrows' hover color stays inside the field's round corners
  for (const k of [0, 1]) {
    const st = r.locator('[data-number-step]').nth(k); await st.hover(); await p.waitForTimeout(250);
    const f = await r.locator('.form-input').first().boundingBox(); const cy = k ? f.y + f.height - 3 : f.y + 1;
    const shot = await p.screenshot({ clip: { x: f.x + f.width - 3, y: cy, width: 2, height: 2 } });
    const hit = await p.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = 2; c.height = 2; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, 2, 2).data; const bg = [240, 246, 250]; let n = 0; for (let q = 0; q < 16; q += 4) if (bg.every((v, j) => Math.abs(v - d[q + j]) < 3)) n++; return n; }, `data:image/png;base64,${shot.toString('base64')}`);
    assert.equal(hit, 0, `the hover color covers the ${k ? 'bottom' : 'top'} right corner`);
  }
  r = await row(p, 'Slider'); i = r.locator('input'); await i.focus(); await p.keyboard.press('ArrowRight'); assert.equal(await r.locator('[data-slider-value]').textContent(), '430 returns');
  const track = await r.locator('.form-slider').boundingBox(); await p.mouse.click(track.x + track.width * 0.75, track.y + track.height / 2); const th = await r.locator('.form-slider-thumb').boundingBox(); assert.ok(Math.abs(th.x + th.width / 2 - (track.x + track.width * 0.75)) < 4, 'the thumb is not under the mouse');
  r = await row(p, 'Checkbox'); i = r.locator('input').nth(1); await r.locator('.form-choice').nth(1).click(); assert.equal(await i.isChecked(), true); assert.ok(await r.locator('.form-check').nth(1).evaluate((e) => e.classList.contains('is-checked'))); await i.focus(); await p.keyboard.press(' '); assert.equal(await i.isChecked(), false);
  r = await row(p, 'Radio'); await r.locator('.form-choice').nth(1).click(); assert.deepEqual(await r.locator('.form-check').evaluateAll((l) => l.map((e) => e.classList.contains('is-checked'))), [false, true]); await p.keyboard.press('ArrowUp'); assert.deepEqual(await r.locator('.form-check').evaluateAll((l) => l.map((e) => e.classList.contains('is-checked'))), [true, false]);
  r = await row(p, 'Switch'); await r.locator('.form-choice').nth(1).click(); assert.ok(await r.locator('.form-switch').nth(1).evaluate((e) => e.classList.contains('is-checked')));
  r = await row(p, 'Chips'); await r.locator('.form-chip').nth(2).click(); assert.deepEqual(await r.locator('form').evaluate((f) => new FormData(f).getAll('Topics')), ['Rental Management', 'Financial Management']);
  r = await row(p, 'File'); await r.locator('input').setInputFiles([{ name: 'plan.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') }]); assert.equal((await r.locator('[data-file-list]').textContent()).trim(), 'plan.pdf');
  r = await row(p, 'Text Area'); i = r.locator('textarea'); assert.equal(await i.evaluate((e) => getComputedStyle(e).resize), 'none'); await i.fill('a\n'.repeat(12)); assert.match(await r.locator('[data-count]').textContent(), /^24 \/ 300$/);
  ok('number, slider, checkbox, radio, switch, chips, file and text area');

  // errors
  r = await row(p, 'Errors'); await r.locator('button[type=submit]').click(); await p.waitForTimeout(300);
  assert.equal(await r.locator('.form-error.is-open').count(), 5); assert.ok(await r.locator('input').first().evaluate((e) => e === document.activeElement));
  await r.locator('input').first().fill('Ann'); assert.equal(await r.locator('.form-error.is-open').count(), 4);
  await r.locator('input[type=email]').fill('ann'); await r.locator('button[type=submit]').click(); await p.waitForTimeout(200); assert.match(await r.locator('.form-error.is-open').first().textContent(), /name@company\.com/);
  await r.locator('input[type=email]').fill('ann@company.com'); await r.locator('button[role=combobox]').click(); await p.waitForTimeout(250); await p.locator('[popover].form-panel.is-open .form-option').first().click(); await p.waitForTimeout(250);
  await r.locator('input.is-date').fill('1/20/2031'); await r.locator('input.is-date').blur(); await p.keyboard.press('Escape'); await r.locator('.form-choice').click();
  assert.equal(await r.locator('.form-error.is-open').count(), 0); await r.locator('button[type=submit]').click(); await p.waitForTimeout(300); assert.match(await p.locator('.sg-note').textContent(), /Nothing was sent/);
  ok('errors: in words under the field, first one gets the focus, gone once fixed');

  // same font everywhere
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#form-elements input:not([type=checkbox], [type=radio], [type=file], [type=range]), #form-elements textarea, #form-elements select:not(.is-behind), #form-elements button:not(.sg-copy)')].filter((e) => !getComputedStyle(e).fontFamily.startsWith('Montserrat')).map((e) => e.className)), []);
  // every row on its own, so no panel is open
  await p.evaluate(axe);
  for (const set of ['light', 'open']) {
    if (set === 'open') { r = await row(p, 'Date'); await r.locator('input').first().click(); await p.waitForTimeout(400); }
    const a = await p.evaluate(() => window.axe.run(document.querySelector('#form-elements'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }));
    assert.deepEqual(a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((x) => x.target.join(' ')).join(' | ')} (${v.nodes.length})`), []);
  }
  await p.keyboard.press('Escape'); r = await row(p, 'Select'); await r.locator('[role=combobox]').first().click(); await p.waitForTimeout(300);
  const a2 = await p.evaluate(() => window.axe.run(document.querySelector('[popover].form-panel.is-open'), { runOnly: ['wcag2a', 'wcag2aa'] })); assert.deepEqual(a2.violations.map((v) => `${v.id} ${v.nodes[0].target}`), []);
  ok('accessibility: no automatic failures, closed or open; one font everywhere'); await p.context().close();

  // a small screen: lists and the calendar stay on it
  p = await open({ viewport: { width: 390, height: 700 } });
  for (const name of ['Select', 'Date']) { r = await row(p, name); await r.locator(name === 'Date' ? 'input' : '[role=combobox]').last().click(); await p.waitForTimeout(350); const q = await p.locator('[popover].form-panel.is-open').boundingBox(); assert.ok(q.x >= 0 && q.x + q.width <= 390 && q.y >= 0 && q.y + q.height <= 700, `${name}: ${JSON.stringify(q)}`); await p.keyboard.press('Escape'); await p.waitForTimeout(250); }
  ok('small screens: lists and the calendar stay on the screen'); await p.context().close();
  // a phone
  p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  r = await row(p, 'Select'); assert.equal(await r.locator('[role=combobox]').count(), 0); assert.equal(await r.locator('select').first().evaluate((e) => getComputedStyle(e).appearance), 'none'); assert.ok(await r.locator('.form-icon.is-end').first().isVisible());
  ok('phones: our look and icon, the phone’s own list');
  assert.deepEqual(errors, []);
  console.log(`${n} form checks passed`);
} finally { await browser.close(); }
