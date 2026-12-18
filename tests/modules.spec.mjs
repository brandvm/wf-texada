import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

// The starter modules run from the built bundle, on markup as Webflow
// publishes it. Recipes are not in the bundle: they are compiled here the
// way a project's build would compile them once copied into src/modules/.
const js = readFileSync(new URL('../dist/index.js', import.meta.url), 'utf8');

async function recipe(dir, code) {
  const result = await esbuild.build({
    stdin: { contents: code, resolveDir: fileURLToPath(new URL(`../.claude/skills/webflow-build/recipes/${dir}/`, import.meta.url)), loader: 'ts' },
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2019',
  });
  return result.outputFiles[0].text;
}

// A site may switch a starter module off in src/index.ts: skip its test then.
const manifest = readFileSync(new URL('../src/index.ts', import.meta.url), 'utf8');
const on = (name) => new RegExp(`^\\s*run\\('${name}'`, 'm').test(manifest);

async function setup(page, body, { script = js, init } = {}) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  if (init) await page.addInitScript(init);
  await page.route('https://site.test/', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html><head></head><body>${body}<script>${script}</script></body></html>`,
  }));
  await page.goto('https://site.test/');
  return errors;
}

test('data-aria-role replaces the role Webflow publishes', async ({ page }) => {
  test.skip(!on('aria-roles'), 'aria-roles is switched off in src/index.ts');
  const errors = await setup(page, `<div class="w-dyn-list"><div role="list" class="w-dyn-items" data-aria-role="rowgroup">
    <div role="listitem" class="w-dyn-item" data-aria-role="row">One</div>
    <div role="listitem" class="w-dyn-item" data-aria-role=" ">Two</div></div></div>`);
  await expect(page.locator('.w-dyn-items')).toHaveAttribute('role', 'rowgroup');
  await expect(page.locator('.w-dyn-item').first()).toHaveAttribute('role', 'row');
  // An empty value leaves Webflow's role in place.
  await expect(page.locator('.w-dyn-item').last()).toHaveAttribute('role', 'listitem');
  expect(errors).toEqual([]);
});

test('smooth scroll reaches the end of a page that grew after load', async ({ page }) => {
  test.skip(!on('smooth-scroll'), 'smooth-scroll is switched off in src/index.ts');
  // webflow.css: html keeps the window's height, so only body shows the growth.
  const errors = await setup(page, `<style>html { height: 100%; } body { min-height: 100%; margin: 0; }</style>
    <div style="height: 2000px"></div><div id="late"></div>`);
  const gap = () => page.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight - scrollY));
  // Lenis measures once more 250ms after it starts: grow the page after that.
  await page.waitForTimeout(600);
  await page.evaluate(() => { document.querySelector('#late').style.height = '3000px'; });
  await page.mouse.move(200, 200);
  await expect(async () => {
    await page.mouse.wheel(0, 1000);
    expect(await gap()).toBeLessThanOrEqual(1);
  }).toPass({ intervals: [100], timeout: 10000 });
  expect(errors).toEqual([]);
});

test('a contents link shows its section and adds no step to Back', async ({ page }) => {
  test.skip(!on('post-toc'), 'post-toc is switched off in src/index.ts');
  const errors = await setup(page, `<nav data-toc="#text"><ol data-toc-list></ol></nav><div id="text">
    <h2>One</h2><div style="height:2000px"></div><h2>Two</h2><div style="height:2000px"></div><h2>Three</h2><div style="height:2000px"></div></div>`);
  const steps = await page.evaluate(() => history.length);
  for (const name of ['Three', 'Two']) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('link', { name }).click();
    await expect.poll(() => page.getByRole('heading', { name }).evaluate((h) => Math.abs(h.getBoundingClientRect().top - 24) < 12)).toBe(true);
  }
  await expect(page.getByRole('heading', { name: 'Two' })).toBeFocused();
  expect(await page.evaluate(() => location.hash)).toBe('#two');
  expect(await page.evaluate(() => history.length)).toBe(steps);
  expect(errors).toEqual([]);
});

test('data-placeholder becomes the field placeholder', async ({ page }) => {
  test.skip(!on('placeholders'), 'placeholders is switched off in src/index.ts');
  const errors = await setup(page, `<input id="name" placeholder="Designer" data-placeholder="Your name">
    <textarea id="message" data-placeholder="Tell us more"></textarea>
    <input id="empty" placeholder="Designer" data-placeholder="">`);
  await expect(page.locator('#name')).toHaveAttribute('placeholder', 'Your name');
  await expect(page.locator('#message')).toHaveAttribute('placeholder', 'Tell us more');
  await expect(page.locator('#empty')).toHaveAttribute('placeholder', 'Designer');
  expect(errors).toEqual([]);
});

// A filter as Webflow publishes it: radios in a Collection List that all
// carry the Designer id "radio".
const radio = (label, checked = '') => `<div class="w-dyn-item"><label class="w-radio">
  <div class="w-form-formradioinput w-radio-input"></div>
  <input type="radio" name="Category" id="radio" value="Radio" ${checked}>
  <span class="w-form-label" for="radio">${label}</span></label></div>`;

test('duplicate CMS radio ids become unique and labels follow', async ({ page }) => {
  test.skip(!on('unique-form-ids'), 'unique-form-ids is switched off in src/index.ts');
  const errors = await setup(page, `<form>${radio('All', 'checked')}${radio('Experiential')}${radio('Media Relations')}${radio('All')}</form>
    <input id="solo" type="text"><label for="solo">Solo</label>`);
  const ids = await page.$$eval('input[type=radio]', (els) => els.map((e) => e.id));
  expect(ids).toEqual(['radio-all', 'radio-experiential', 'radio-media-relations', 'radio-all-2']);
  const fors = await page.$$eval('.w-form-label', (els) => els.map((e) => e.getAttribute('for')));
  expect(fors).toEqual(ids);
  // Unique ids are left alone, and nothing else about the control changes.
  await expect(page.locator('#solo')).toHaveCount(1);
  await expect(page.locator('label[for=solo]')).toHaveCount(1);
  expect(await page.$eval('input[type=radio]', (e) => e.checked)).toBe(true);
  expect(errors).toEqual([]);
});

test('video recipe: refused autoplay starts on the first tap, not before', async ({ page }) => {
  const script = await recipe('video', "import { initAutoplayVideo } from './autoplay-video.ts'; initAutoplayVideo();");
  const errors = await setup(page, '<video autoplay muted loop playsinline style="width:320px;height:180px"></video>', {
    script,
    // iOS Low Power Mode: play() rejects until the visitor interacts.
    init: () => {
      window.__allow = false;
      window.__played = 0;
      HTMLMediaElement.prototype.play = function () {
        if (!window.__allow) return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
        window.__played++;
        return Promise.resolve();
      };
    },
  });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__played)).toBe(0);
  await page.evaluate(() => { window.__allow = true; });
  await page.mouse.click(600, 500);
  await expect.poll(() => page.evaluate(() => window.__played)).toBe(1);
  // The retry is one-shot: a second click does not play again.
  await page.mouse.click(600, 500);
  expect(await page.evaluate(() => window.__played)).toBe(1);
  expect(errors).toEqual([]);
});

test('form thank-you: shown after a send, inside Webflow\'s success box or beside the form', async ({ page }) => {
  test.skip(!on('form-send'), 'form-send is switched off in src/index.ts');
  const done = '<div class="thanks" tabindex="-1" role="status" data-form-done style="display:none">Thank you</div>';
  for (const inside of [true, false]) {
    const errors = await setup(page, `<div><div class="w-form"><form data-form-send><input></form>
      <div class="w-form-done" style="display:none">${inside ? done : 'Plain message'}</div></div>${inside ? '' : done}</div>`);
    // What webflow.js does to the page after a send. Nothing is sent.
    await page.evaluate(() => {
      document.querySelector('form').style.display = 'none';
      document.querySelector('.w-form-done').style.display = 'block';
    });
    await expect(page.locator('.thanks')).toBeVisible();
    await expect(page.locator('.thanks')).toBeFocused();
    await expect(page.getByText('Plain message')).toBeHidden();
    expect(errors).toEqual([]);
    await page.unrouteAll();
  }
});

test('quotes: a page with one customer shows that quote', async ({ page }) => {
  test.skip(!on('quotes'), 'quotes is off in src/index.ts');
  const errors = await setup(page, '<div data-quotes><div data-quote-bg></div><button data-quote-pick>A</button><div data-quote>One</div></div>', { script: js });
  for (const part of ['data-quote-bg', 'data-quote-pick', 'data-quote']) await expect(page.locator(`[${part}]`)).toHaveClass(/is-active/);
  expect(errors).toEqual([]);
});

test('Academy lesson: tabs, panels, slider and video are joined as Webflow publishes them', async ({ page }) => {
  test.skip(!on('onboarding'), 'onboarding is switched off in src/index.ts');
  await page.route('https://www.youtube.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '' }));
  const picture = (n) => `<div class="picture-slide"><button type="button" data-zoom-open="true" aria-label="Enlarge picture"><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Screen ${n}"></button></div>`;
  const errors = await setup(page, `<div class="lesson-w"><div data-tabs="true" data-lesson-tabs="true">
    <div role="tablist"><div><button type="button" role="tab" data-tab="true">One</button><button type="button" role="tab" data-tab="true">Two</button></div></div>
    <div class="lesson-panels"><div>
      <div class="lesson-panel"><iframe src="https://www.youtube.com/watch?v=ADoPR0ASoqY&amp;t=3s"></iframe></div>
      <div class="lesson-panel"><div data-picture-slider="true"><div data-picture-track="true"><div>${picture(1)}${picture(2)}</div></div><div data-picture-dots="true"></div></div></div>
    </div></div></div></div>`);
  const tabs = page.locator('[data-tab]'), panels = page.locator('.lesson-panel');
  await expect(panels.first()).toHaveClass(/is-active/);
  await expect(tabs.first()).toHaveAttribute('aria-controls', await panels.first().getAttribute('id'));
  await expect(page.locator('iframe')).toHaveAttribute('src', 'https://www.youtube.com/embed/ADoPR0ASoqY?rel=0&enablejsapi=1');
  await tabs.last().click();
  await expect(panels.last()).toHaveClass(/is-active/);
  await expect(panels.first()).not.toHaveClass(/is-active/);
  // The pictures sit one level deeper, in the slot's own div.
  await expect(page.locator('.picture-slider-dot')).toHaveCount(2);
  await expect(page.locator('[data-zoom-open]').first()).toHaveAttribute('aria-label', 'Enlarge picture: Screen 1');
  expect(errors).toEqual([]);
});

test('Academy lesson: nothing scrolls behind an open picture, and a nav without a strip comes back on focus', async ({ page }) => {
  test.skip(!on('onboarding') || !on('nav'), 'onboarding or nav is switched off in src/index.ts');
  const errors = await setup(page, `<div data-nav="true" style="position:fixed;top:0;left:0"><div class="nav-head" data-nav-head="true"><div data-nav-bar="true"><a href="#x">Course home</a></div><div data-nav-panel="true"></div></div><div data-nav-overlay="true"></div></div>
    <div class="lesson-w" style="height:4000px;padding-top:900px"><div class="lesson-panel is-active"><button type="button" data-zoom-open="true"><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Screen"></button></div></div>
    <div data-zoom="true" style="position:fixed;inset:0;display:none"><div data-zoom-stage="true" style="height:300px"><img class="picture-popup-image" alt=""></div><div data-zoom-controls="true"><div data-zoom-thumbs="true"><button type="button"><img alt=""></button></div></div><button type="button" data-zoom-close="true">Close</button></div>`);
  await page.addStyleTag({ content: '[data-zoom].is-open{display:block!important}' });
  const head = page.locator('[data-nav-head]'), y = () => page.evaluate(() => Math.round(scrollY));
  await page.mouse.move(400, 400);
  await page.mouse.wheel(0, 500);
  await expect.poll(y).toBe(500);
  await expect(head).toHaveClass(/is-strip-hidden/);
  await page.locator('[data-nav] a').evaluate((a) => a.focus({ preventScroll: true }));
  await expect(head).not.toHaveClass(/is-strip-hidden/);
  await page.locator('[data-zoom-open]').evaluate((b) => b.click());
  await expect(page.locator('[data-zoom-close]')).toBeFocused();
  const before = await y();
  await page.mouse.wheel(0, 400);
  for (const key of ['PageDown', 'End', 'ArrowDown']) await page.keyboard.press(key);
  await page.waitForTimeout(600);
  expect(await y()).toBe(before);
  await page.keyboard.press('Escape');
  await page.mouse.wheel(0, 400);
  await expect.poll(y).toBeGreaterThan(before);
  expect(errors).toEqual([]);
});

test('ROI calculator: counts on Calculate ROI and asks for empty fields', async ({ page }) => {
  test.skip(!on('roi-calc'), 'roi-calc is switched off in src/index.ts');
  const field = (k) => `<label><div>${k}</div><input type="text" data-roi-in="${k}"></label>`;
  const errors = await setup(page, `<section><div data-roi-calc>
    <div data-roi-gain-label>Estimated Annual Gain:</div><div data-roi-out="gain">–</div>
    <div data-roi-out="current">–</div><div data-roi-out="new">–</div><div data-roi-out="revenue">–</div>
    <form action="#">${field('fleet')}${field('revenue')}${field('cost')}
      <div><button type="submit">Calculate ROI</button><style>.is-wait{display:none}.is-wait.is-shown{display:block}</style><div class="is-wait" data-roi-wait><p>Please fill in all required fields.</p></div></div>
    </form><div data-roi-say aria-live="polite"></div></div></section>`);
  await page.getByRole('button', { name: 'Calculate ROI' }).click();
  await expect(page.locator('[data-roi-wait]')).toBeVisible();
  await page.locator('[data-roi-in="fleet"]').fill('1,000,000');
  await page.locator('[data-roi-in="revenue"]').fill('500000');
  await page.locator('[data-roi-in="cost"]').fill('$100,000');
  await page.getByRole('button', { name: 'Calculate ROI' }).click();
  await expect(page.locator('[data-roi-wait]')).toBeHidden();
  await expect(page.locator('[data-roi-out="gain"]')).toHaveText('$110,000.00');
  await expect(page.locator('[data-roi-out="current"]')).toHaveText('45.45%');
  await expect(page.locator('[data-roi-out="new"]')).toHaveText('55.45%');
  await expect(page.locator('[data-roi-out="revenue"]')).toHaveText('$610,000.00');
  await expect(page.locator('[data-roi-say]')).toHaveText('Estimated Annual Gain: $110,000.00');
  expect(page.url()).toBe('https://site.test/');
  expect(errors).toEqual([]);
});

test('ROI calculator: the Service and Damage Detection sums, picked by the fields', async ({ page }) => {
  test.skip(!on('roi-calc'), 'roi-calc is switched off in src/index.ts');
  const field = (k) => `<label><div>${k}</div><input type="text" data-roi-in="${k}"></label>`;
  const calc = (keys, outs) => `<div data-roi-calc><div data-roi-gain-label>Big:</div>${outs.map((o) => `<div data-roi-out="${o}">–</div>`).join('')}
    <form action="#">${keys.map(field).join('')}<button type="submit">Calculate ROI</button><div data-roi-wait><p>Please fill in all fields.</p></div></form><div data-roi-say></div></div>`;
  const errors = await setup(page, `<section>${calc(['wage', 'rate', 'techs'], ['revenue-year', 'hours', 'wage-month', 'revenue-month', 'wage-year'])}${calc(['returns'], ['damage-year', 'missed', 'damage-month'])}</section>`);
  const [svc, dmg] = [page.locator('[data-roi-calc]').nth(0), page.locator('[data-roi-calc]').nth(1)];
  await svc.locator('[data-roi-in="wage"]').fill('30');
  await svc.locator('[data-roi-in="rate"]').fill('$120');
  await svc.locator('[data-roi-in="techs"]').fill('10');
  await svc.getByRole('button').click();
  await expect(svc.locator('[data-roi-out="hours"]')).toHaveText('66.7 hours');
  await expect(svc.locator('[data-roi-out="wage-month"]')).toHaveText('$2,000.00');
  await expect(svc.locator('[data-roi-out="revenue-month"]')).toHaveText('$8,000.00');
  await expect(svc.locator('[data-roi-out="wage-year"]')).toHaveText('$24,000.00');
  await expect(svc.locator('[data-roi-out="revenue-year"]')).toHaveText('$96,000.00');
  await expect(svc.locator('[data-roi-say]')).toHaveText('Big: $96,000.00');
  await dmg.locator('[data-roi-in="returns"]').fill('400');
  await dmg.getByRole('button').click();
  await expect(dmg.locator('[data-roi-out="missed"]')).toHaveText('10.0');
  await expect(dmg.locator('[data-roi-out="damage-month"]')).toHaveText('$10,000');
  await expect(dmg.locator('[data-roi-out="damage-year"]')).toHaveText('$120,000');
  expect(errors).toEqual([]);
});

test('tour popup: its name comes from the row\'s Tour Title, or stays Product tour', async ({ page }) => {
  test.skip(!on('tour'), 'tour is switched off in src/index.ts');
  const row = (id, name) => `<div data-feature-row><div class="tag">${id}</div><div data-tour-open="${id}"${name ? ` data-tour-name="${name}"` : ''} class="slot-contents"><a href="#">Take the tour</a></div></div>`;
  const errors = await setup(page, `${row('quote', 'Quote tour')}${row('reserve', '')}
    <div data-tour role="dialog" aria-labelledby="t"><div data-tour-close></div><div data-tour-card>
      <h2 id="t" data-tour-title>Product tour</h2><button type="button" aria-label="Close the tour" data-tour-close>x</button>
      <div data-tour-frame="quote"></div></div></div>`);
  const name = () => page.locator('[data-tour-title]').textContent();
  await page.locator('[data-tour-open="quote"] a').click();
  expect(await name()).toBe('Quote tour');
  await page.keyboard.press('Escape');
  await page.locator('[data-tour-open="reserve"] a').click();
  expect(await name()).toBe('Product tour');
  expect(errors).toEqual([]);
});

test('tour: a Tour Picture opens its tour, which loads on open and unloads on close', async ({ page }) => {
  test.skip(!on('tour'), 'tour is switched off in src/index.ts');
  // Like Storylane, the tour takes the keyboard focus by itself once it loads.
  await page.route('https://tours.test/**', (r) => r.fulfill({ contentType: 'text/html', body: '<button>tour</button><script>setTimeout(() => { window.focus(); document.querySelector("button").focus(); }, 300)</script>' }));
  const frame = (id) => `<div class="f" data-tour-frame="${id}"><div><iframe data-src="https://tours.test/${id}" title="${id} demo" loading="lazy"></iframe></div></div>`;
  const errors = await setup(page, `<section><div class="feature-visual"><button type="button" data-tour-open="b" data-tour-name="B demo" aria-label="Watch the B Demo"><img alt=""></button></div></section>
    <style>[data-tour]{display:none}[data-tour].is-open{display:block}</style>
    <div data-tour role="dialog" aria-modal="true" aria-labelledby="t"><div data-tour-close></div><div data-tour-card>
      <h2 id="t" data-tour-title>Product tour</h2><button type="button" aria-label="Close the tour" data-tour-close>x</button>
      <div style="display:contents">${frame('a')}${frame('b')}</div></div></div>`);
  const src = (id) => page.locator(`[data-tour-frame="${id}"] iframe`).getAttribute('src');
  expect(await src('a')).toBeNull();
  await page.getByRole('button', { name: 'Watch the B Demo' }).click();
  await expect(page.locator('[data-tour-frame="b"]')).toHaveClass(/is-active/);
  expect(await src('b')).toBe('https://tours.test/b');
  expect(await src('a')).toBeNull();
  await expect(page.locator('[data-tour-title]')).toHaveText('B demo');
  await expect(page.getByRole('button', { name: 'Close the tour' })).toBeFocused();
  await page.waitForTimeout(900);
  await expect(page.getByRole('button', { name: 'Close the tour' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-tour]')).not.toHaveClass(/is-open/);
  expect(await src('b')).toBe('about:blank');
  await expect(page.getByRole('button', { name: 'Watch the B Demo' })).toBeFocused();
  expect(errors).toEqual([]);
});

test('rotating word: words take turns, skip an empty one, and stop on the first', async ({ page }) => {
  test.skip(!on('rotate-word'), 'rotate-word is off in src/index.ts');
  await page.clock.install();
  const errors = await setup(page, '<h1 data-rotate-title>Drive Real <span class="rotate-word" data-rotate-word><span class="rotate-word-item" data-rotate-item>Sales</span><span class="rotate-word-item" data-rotate-item>Service</span><span class="rotate-word-item" data-rotate-item></span></span> Results</h1>');
  const items = page.locator('[data-rotate-item]');
  await expect(items.nth(0)).toHaveClass(/is-active/);
  await expect(items.nth(2)).toBeHidden();
  await page.clock.runFor(2500);
  await expect(items.nth(1)).toHaveClass(/is-active/);
  await expect(items.nth(0)).toHaveClass(/is-out/);
  await page.clock.runFor(2500 * 10);
  await expect(items.nth(0)).toHaveClass(/is-active/);
  await expect(page.locator('.is-active')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('industries: Start Open picks the first card, as Webflow publishes it', async ({ page }) => {
  test.skip(!on('industries'), 'industries is off in src/index.ts');
  const card = (start) => `<article data-industry data-industry-start="${start}"><button data-industry-open aria-expanded="false">+</button></article>`;
  const errors = await setup(page, `<div data-industries id="a">${card('False')}${card('True')}${card('False')}</div><div data-industries id="b">${card('False')}${card('')}</div>`);
  await expect(page.locator('#a [data-industry]').nth(1)).toHaveClass(/is-open/);
  await expect(page.locator('#a .is-open')).toHaveCount(1);
  await expect(page.locator('#b [data-industry]').first()).toHaveClass(/is-open/);
  expect(errors).toEqual([]);
});
