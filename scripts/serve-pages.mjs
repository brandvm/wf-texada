// Everything GitHub Pages serves, on this computer: pnpm pages
//   http://127.0.0.1:5320/wf-texada/   start page, list of pages, proof of
//   concepts and the prototype, built the way the staging workflow builds them.
// Builds first (about half a minute), then serves _site/ under /wf-texada/.
// For live changes, use the prototype's own server (pnpm dev in prototype/).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT ?? 5320);
const env = { ...process.env, PROTOTYPE: '1' };
const step = (cmd, args, cwd) => { console.log(`> ${cmd} ${args.join(' ')} (${path.relative(root, cwd) || '.'})`); execFileSync(cmd, args, { cwd, env, stdio: ['ignore', 'ignore', 'inherit'] }); };
if (!process.argv.includes('--no-build')) {
  // node, not pnpm: a launcher may bring another pnpm version, which pnpm refuses.
  step('node', ['build.mjs'], root);
  step('node', ['node_modules/astro/bin/astro.mjs', 'build'], path.join(root, 'site'));
  step('node', ['scripts/build-pages.mjs'], path.join(root, 'prototype'));
  step('node', ['scripts/pages-site.mjs'], root);
}
const site = path.join(root, '_site');
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', json: 'application/json', txt: 'text/plain', zip: 'application/zip', ico: 'image/x-icon' };
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/' || u.pathname === '/wf-texada') { r.writeHead(302, { location: '/wf-texada/' }).end(); return; }
  if (!u.pathname.startsWith('/wf-texada/')) { r.writeHead(404).end('Not here: try /wf-texada/'); return; }
  let f = path.join(site, decodeURIComponent(u.pathname.slice('/wf-texada/'.length)));
  if (!f.startsWith(site)) { r.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!u.pathname.endsWith('/')) { r.writeHead(301, { location: `${u.pathname}/${u.search}` }).end(); return; }
    f = path.join(f, 'index.html');
  }
  const ok = fs.existsSync(f);
  const file = ok ? f : path.join(site, '404.html');
  r.writeHead(ok ? 200 : 404, { 'content-type': types[path.extname(file).slice(1)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(fs.readFileSync(file));
}).listen(PORT, '127.0.0.1', () => console.log(`Serving at http://127.0.0.1:${PORT}/wf-texada/`));
