// The pictures of the onboarding example pages, from live at full size, as
// WebP: public/images/onboarding/<name>.webp (at most 2400 wide, never scaled
// up) and <name>-800.webp. sizes.json holds live address → file and size, for
// gen-onboarding.mjs. Screenshots are kept sharp (quality 0.9).
//   node scripts/fetch-onboarding-images.mjs      files already there are kept
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { EXAMPLES } from './gen-onboarding.mjs';

const root = path.resolve(import.meta.dirname, '..'), dir = path.join(root, 'public/images/onboarding'), at = path.join(dir, 'sizes.json');
const { chromium } = createRequire(path.join(root, '../package.json'))('@playwright/test');
const { pages } = JSON.parse(fs.readFileSync(path.join(root, 'content/onboarding.json'), 'utf8'));
const LIVE = 'https://texadasoftware.com/wp-content/uploads/';
const want = new Map([[`${LIVE}2023/07/595342ff-7b96-49b9-a981-5d3308736769-copy.webp`, 'iso'], [`${LIVE}2023/07/595342ff-7b96-49b9-a981-5d3308736769.webp`, 'soc']]);
const NAMES = { iso: 'iso-27001', soc: 'soc-2' };
const walk = (l) => { for (const i of l) { if (Array.isArray(i)) { walk(i); continue; } if (i.k === 'image' && i.src) want.set(i.full ?? i.src); if (i.k === 'carousel') i.items.forEach((s) => want.set(s.full ?? s.src)); if (i.html) for (const m of i.html.matchAll(/<img [^>]*src="([^"]+)"/g)) want.set(m[1]); if (i.items && i.k !== 'carousel') walk(i.items); } };
for (const p of pages) if (EXAMPLES.includes(p.path) && p.path.split('/').length > 2) walk(p.main);
fs.mkdirSync(dir, { recursive: true });
const sizes = fs.existsSync(at) ? JSON.parse(fs.readFileSync(at, 'utf8')) : {};
const browser = await chromium.launch(), page = await browser.newPage();
const taken = new Set(Object.values(sizes).map((s) => s.file));
for (const [url, key] of want) {
  if (sizes[key ?? url]) continue;
  // The uploaded original, when WordPress' address is a smaller copy of it.
  let res, from;
  for (const u of [url.replace(/-\d+x\d+(?=\.\w+$)/, ''), url.replace(/-\d+x\d+\.webp$/, '-png.webp'), url]) { res = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }); from = u; if (res.ok) break; }
  if (!res.ok) { console.warn(`! ${res.status} ${url}`); continue; }
  const bytes = Buffer.from(await res.arrayBuffer()).toString('base64');
  const r = await page.evaluate(async ({ bytes, type }) => {
    const i = new Image(); i.src = `data:${type};base64,${bytes}`; await i.decode();
    const enc = (w) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(i.naturalHeight * w / i.naturalWidth); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return { w: c.width, h: c.height, d: c.toDataURL('image/webp', 0.9).split(',')[1] }; };
    return { full: enc(Math.min(2400, i.naturalWidth)), small: i.naturalWidth > 1100 ? enc(800) : null };
  }, { bytes, type: res.headers.get('content-type') || 'image/png' });
  let name = NAMES[key] ?? decodeURIComponent(from.split('/').pop()).replace(/\.\w+$/, '').replace(/-(png|jpg|jpeg)$/, '').replace(/[^\w-]+/g, '-').toLowerCase();
  while (taken.has(`/images/onboarding/${name}.webp`)) name += '-b';
  const file = `/images/onboarding/${name}.webp`; taken.add(file);
  fs.writeFileSync(path.join(dir, `${name}.webp`), Buffer.from(r.full.d, 'base64'));
  const out = { file, w: r.full.w, h: r.full.h };
  if (r.small) { out.small = `/images/onboarding/${name}-800.webp`; fs.writeFileSync(path.join(dir, `${name}-800.webp`), Buffer.from(r.small.d, 'base64')); }
  sizes[key ?? url] = out;
  console.log(`${out.w}x${out.h} ${name}`);
}
await browser.close();
fs.writeFileSync(at, JSON.stringify(sizes, null, 1));
