// Puts together what GitHub Pages serves, in _site/:
//   /                 dist/ (the staging bundles the Webflow site loads)
//   /, /list-of-pages/, /proof-of-concepts/, 404.html and the favicons: site/dist
//   /prototype/       prototype/dist, once PROTOTYPE=1 (its build must use
//                     the base /wf-texada/prototype/)
// Refuses to overwrite a file, so a page can never replace a bundle.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, '_site');
fs.rmSync(out, { recursive: true, force: true });

function add(from, to = '') {
  const src = path.join(root, from);
  if (!fs.existsSync(src)) { console.error(`${from}/ is missing: build it first.`); process.exit(1); }
  for (const f of fs.readdirSync(src, { recursive: true })) {
    const file = path.join(src, f);
    // ._name files are macOS metadata that drives such as exFAT write next to each file.
    if (path.basename(f).startsWith('._') || fs.statSync(file).isDirectory()) continue;
    const dest = path.join(out, to, f);
    if (fs.existsSync(dest)) { console.error(`${path.join(from, f)} would overwrite ${path.relative(out, dest)}.`); process.exit(1); }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(file, dest);
  }
}

add('dist');
add('site/dist');
if (process.env.PROTOTYPE === '1') add('prototype/dist', 'prototype');
for (const f of ['index.js', 'styles.css', 'index.html', '404.html', 'favicon-light.svg', 'favicon-dark.svg', 'list-of-pages/index.html', 'proof-of-concepts/index.html']) {
  if (!fs.existsSync(path.join(out, f))) { console.error(`_site/${f} is missing.`); process.exit(1); }
}

// Nothing on GitHub Pages may be indexed (project owner, 2026-12-04). Pages
// can't send headers, so every HTML page has to carry its own robots tag:
// the deploy stops here if one doesn't.
const robots = /<meta\s+name=["']robots["']\s+content=["'][^"']*\bnoindex\b[^"']*\bnofollow\b[^"']*["']/i;
const open = fs.readdirSync(out, { recursive: true })
  .filter((f) => /\.html?$/i.test(f) && !path.basename(f).startsWith('._') && !robots.test(fs.readFileSync(path.join(out, f), 'utf8')));
if (open.length) {
  console.error(`No noindex, nofollow robots tag in:\n  ${open.join('\n  ')}`);
  process.exit(1);
}
console.log('_site/ is ready: every page is noindex, nofollow.');
