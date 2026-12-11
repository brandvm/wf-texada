// No focus ring is cut off: pnpm check:rings
// Focuses every link, button and field where it is, in the closed and open
// menus too, and compares its ring with every box around it that cuts.
// Needs the dev server (pnpm dev). Takes Playwright from the repo.
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(root, 'package.json'))('@playwright/test');
const browser = await chromium.launch();
const bad = new Map();
let n = 0;
// Runs in the page. Scroll containers: the browser scrolls to what is focused.
const scan = async (sel) => {
  const name = (e) => String(e.className?.baseVal ?? e.className ?? '').slice(0, 46) || e.tagName;
  const ringOf = (x) => { const s = getComputedStyle(x); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && s.opacity !== '0' && x.getBoundingClientRect().width > 2 ? s : null; };
  const cut = (x) => {
    const s = ringOf(x); if (!s) return [];
    const q = x.getBoundingClientRect(), o = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset), out = [];
    for (let k = x.parentElement; k && k !== document.documentElement; k = k.parentElement) {
      const c = getComputedStyle(k), cont = /paint|strict|content/.test(c.contain), X = cont || c.overflowX !== 'visible', Y = cont || c.overflowY !== 'visible';
      if (k !== document.body && (X || Y)) {
        const z = k.getBoundingClientRect(), L = z.left + k.clientLeft, T = z.top + k.clientTop, R = L + k.clientWidth, B = T + k.clientHeight, m = [];
        if (X && L - (q.left - o) > 0.6) m.push('left'); if (X && q.right + o - R > 0.6) m.push('right');
        if (Y && T - (q.top - o) > 0.6) m.push('top'); if (Y && q.bottom + o - B > 0.6) m.push('bottom');
        if (m.length) out.push(`${name(x)} is cut ${m.join(', ')} by ${name(k)}`);
      }
      if (c.position === 'fixed') break;
    }
    if (q.left - o < -0.6 || q.right + o > document.documentElement.clientWidth + 0.6) out.push(`${name(x)} is off the screen`);
    return out;
  };
  document.documentElement.classList.remove('is-pointer');
  const out = []; let count = 0;
  for (const e of document.querySelectorAll(sel)) {
    if (!e.getClientRects().length || getComputedStyle(e).visibility === 'hidden' || e.disabled || e.closest('.sg-tiles')) continue;
    e.focus({ focusVisible: true });
    if (document.activeElement !== e) continue;
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, e.closest('.sg-sidebar') ? 60 : 4)));
    count++;
    const l = new Set([e, ...e.querySelectorAll('*'), ...(e.parentElement?.querySelectorAll('.is-focus') ?? [])]);
    const up = e.closest('.is-focus'); if (up) l.add(up);
    for (const x of l) if (!/button-color/.test(x.className)) out.push(...cut(x));
  }
  // the drawn samples of a focus ring
  for (const x of document.querySelectorAll('.sg-is-focus, .sg-is-focus *')) out.push(...cut(x));
  return { out, count };
};
const all = 'a[href], button, input, select, textarea, [tabindex="0"], [contenteditable]';
const note = (where, r) => { n += r.count; r.out.forEach((t) => bad.set(`${where}: ${t}`, true)); };
try {
  for (const w of [1440, 820, 390]) {
    for (const url of ['/', ...['overview', 'foundations', 'typography', 'components', 'sections', 'how-to-edit', 'other-classes'].map((s) => `/design/${s}`), '/design/menus', '/solutions/rental', '/request-demo', '/about', '/erp-integrations', '/blog', '/blog/rental-rewired-texada-dbs-integration', '/resources', '/news', '/news/soc2-iso27001-security-compliance-release', '/case-studies', '/case-studies/customer-stories-westrac-case-study', '/webinars', '/webinar/q1-product-showcase', '/ebooks/rental-report-2024', '/infographics/unmask-the-minute-thieves-at-your-dealership']) {
      const p = await (await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' })).newPage();
      await p.goto(`http://127.0.0.1:5317${url}`); await p.waitForTimeout(1500);
      note(`${w} ${url}`, await p.evaluate(scan, all));
      if (url === '/') { // the menus, open
        if (w > 991) for (const m of ['solutions', 'industries', 'partners', 'resources', 'about']) { await p.reload(); await p.waitForTimeout(900); await p.click(`[data-nav-trigger=${m}]`); await p.waitForTimeout(500); note(`${w} menu ${m}`, await p.evaluate(scan, '.g-nav-w a[href], .g-nav-w button')); }
        else { await p.reload(); await p.waitForTimeout(900); await p.click('[data-nav-burger]'); await p.waitForTimeout(400); for (const a of await p.locator('[data-nav-accordion]').all()) { await a.click(); await p.waitForTimeout(120); note(`${w} phone menu`, await p.evaluate(scan, '.g-nav-w a[href], .g-nav-w button')); } }
      }
      await p.context().close();
    }
  }
  assert.deepEqual([...bad.keys()], []);
  console.log(`${n} focus rings looked at, none cut off`);
} finally { await browser.close(); }
