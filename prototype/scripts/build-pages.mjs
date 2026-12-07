// The prototype as GitHub Pages serves it, in dist/: pnpm build:pages
// Built for /wf-texada/prototype/, so every path that starts at the site's
// root gets that in front. start.html, the list of parts, goes to /start/.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const BASE = '/wf-texada/prototype/';

execFileSync(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build', '--base', BASE, '--outDir', dist, '--emptyOutDir'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
fs.mkdirSync(path.join(dist, 'start'), { recursive: true });
fs.renameSync(path.join(dist, 'start.html'), path.join(dist, 'start/index.html'));
// An address that moved: a page that forwards to the new one (the dev
// server redirects instead, vite.config.js › MOVED). Not a page of the site.
for (const [from, to] of [['design/style-guide', 'design/overview']]) {
  fs.mkdirSync(path.join(dist, from), { recursive: true });
  fs.writeFileSync(path.join(dist, from, 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Moved</title>
<meta http-equiv="refresh" content="0; url=${BASE}${to}/"><link rel="canonical" href="${BASE}${to}/"></head>
<body><p><a href="${BASE}${to}/">This page has moved.</a></p></body></html>
`);
}

// ._name files are macOS metadata that drives such as exFAT write next to each file: not pages.
const files = fs.readdirSync(dist, { recursive: true }).map(String).filter((f) => !path.basename(f).startsWith('._'));
const pages = files.filter((f) => f.endsWith('.html'));
const missing = new Set();
for (const f of pages) {
  const file = path.join(dist, f);
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<(\w+)((?:\s[^<>]*?)?)\s(href|src|data-copy-file|poster)="(\/(?!\/)[^"]*)"/g, (all, tag, before, attr, url) => {
    if (url.startsWith(BASE)) return all;
    const [, p, rest] = url.match(/^([^?#]*)(.*)$/);
    const rel = decodeURIComponent(p.slice(1));
    const page = rel === '' ? 'index.html' : path.join(rel, 'index.html');
    if (pages.includes(page)) return `<${tag}${before} ${attr}="${BASE}${rel ? `${rel.replace(/\/$/, '')}/` : ''}${rest}"`;
    if (files.includes(rel)) return `<${tag}${before} ${attr}="${BASE}${rel}${rest}"`;
    if (tag === 'a') { missing.add(p); return `<${tag}${before} data-unbuilt="true" ${attr}="${url}"`; } // a page of the site that is not built yet
    throw new Error(`${f}: ${attr}="${url}" has no file`);
  });
  // A tag may hold two such attributes: once more for the second.
  if (/\s(src|data-copy-file|poster)="\/(?!wf-texada\/)/.test(html)) throw new Error(`${f}: a path still starts at the site's root`);
  if (!/<meta name="robots" content="noindex/.test(html)) throw new Error(`${f}: no noindex`);
  fs.writeFileSync(file, html);
}
console.log(`prototype: ${pages.length} pages in dist/ for ${BASE}; links to ${missing.size} pages that are not built yet do nothing`);
