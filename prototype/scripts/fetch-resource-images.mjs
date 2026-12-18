// Downloads the covers of News, Case Studies, Webinars, eBooks, White Papers
// and Infographics from the CMS import CSVs and writes them as WebP, for the
// prototype only (in Webflow the CMS import re-hosts them):
//   public/images/<collection>/<slug>.webp      at most 1600 wide, never scaled up
//   public/images/<collection>/<slug>-800.webp  800 wide, for cards
//   …-preview.webp, …-preview-800.webp         eBooks' and White Papers' Preview Image
// Chromium does the decoding (PNG, JPEG, WebP, AVIF) and the WebP encoding,
// so no image library is needed.
//   node scripts/fetch-resource-images.mjs [path/to/CMS Import]
// Files that are already there are kept; delete one to fetch it again.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { csv } from './lib/cms.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.resolve(process.argv[2] ?? path.join(root, '../../CMS Import'));
const { chromium } = createRequire(path.join(root, '../package.json'))('@playwright/test');

const COLLECTIONS = ['news', 'case-studies', 'webinars', 'ebooks', 'white-papers', 'infographics'];
// Files the site refuses to scripts (403), with the same picture at another address.
const ALT = { 'Rental-Report-2025-png.avif': 'Rental-Report-2025.png', '2025-Rental-Report-Promotional-2-png.avif': '2025-Rental-Report-Promotional-2.png' };

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<canvas></canvas>');
let made = 0, kept = 0;
for (const name of COLLECTIONS) {
  const dir = path.join(root, 'public/images', name);
  fs.mkdirSync(dir, { recursive: true });
  // The cover, and for eBooks and White Papers the Preview Image (<slug>-preview).
  for (const item of csv(path.join(src, `${name}.csv`))) for (const [field, suffix] of [['Cover Image', ''], ['Preview Image', '-preview']]) {
    let url = item[field];
    if (!url) continue;
    const file = url.split('/').pop();
    if (ALT[file]) url = url.replace(file, ALT[file]);
    const full = path.join(dir, `${item.Slug}${suffix}.webp`), small = path.join(dir, `${item.Slug}${suffix}-800.webp`);
    if (fs.existsSync(full) && fs.existsSync(small)) { kept++; continue; }
    // The site answers 429 when asked too fast: wait and try again.
    let res;
    for (let i = 0; i < 4; i++) {
      res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (res.status !== 429) break;
      await new Promise((r) => setTimeout(r, 4000 * (i + 1)));
    }
    if (!res.ok) { console.warn(`! ${name}/${item.Slug}${suffix}: ${res.status} ${url}`); continue; }
    const bytes = Buffer.from(await res.arrayBuffer()).toString('base64');
    const type = res.headers.get('content-type') || 'image/png';
    const out = await page.evaluate(async ({ bytes, type }) => {
      const img = new Image();
      img.src = `data:${type};base64,${bytes}`;
      await img.decode();
      const encode = (w) => {
        const width = Math.min(w, img.naturalWidth);
        const height = Math.round((img.naturalHeight * width) / img.naturalWidth);
        const c = document.createElement('canvas');
        c.width = width; c.height = height;
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(img, 0, 0, width, height);
        return { data: c.toDataURL('image/webp', 0.86).split(',')[1], width, height };
      };
      return { full: encode(1600), small: encode(800), w: img.naturalWidth, h: img.naturalHeight };
    }, { bytes, type });
    fs.writeFileSync(full, Buffer.from(out.full.data, 'base64'));
    fs.writeFileSync(small, Buffer.from(out.small.data, 'base64'));
    made++;
    console.log(`${name}/${item.Slug}${suffix}: ${out.w}×${out.h}`);
  }
}
await browser.close();
console.log(`images: ${made} made, ${kept} kept`);
