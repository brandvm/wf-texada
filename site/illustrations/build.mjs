// node illustrations/build.mjs  → public/proof-of-concepts/*.svg (animated, and
// still in /still), plus src/data/illustrations.json for the page.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { optimize } from 'svgo';
import list from './drawings.mjs';
const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(site, 'public/proof-of-concepts');
fs.mkdirSync(path.join(out, 'still'), { recursive: true });
const min = (s) => optimize(s, { multipass: false, floatPrecision: 2, plugins: ['convertPathData', 'cleanupNumericValues', 'removeComments'] }).data;
const rows = [];
for (const d of list) {
  const anim = min(d.svg());
  const keep = d.body; if (d.stillBody) d.body = d.stillBody;
  const still = min(d.svg(true)); d.body = keep;
  fs.writeFileSync(path.join(out, `${d.id}.svg`), anim); fs.writeFileSync(path.join(out, 'still', `${d.id}.svg`), still);
  const [code] = d.id.split('-');
  rows.push({ id: d.id, code: code.toUpperCase(), name: d.name, page: d.page, figma: d.figma, w: Math.round(d.w + (d.pad?.[1] ?? 0) + (d.pad?.[3] ?? 0)), h: Math.round(d.h + (d.pad?.[0] ?? 0) + (d.pad?.[2] ?? 0)), seconds: d.T, v: createHash('sha1').update(anim + still).digest('hex').slice(0, 8), dark: !!d.dark, alt: d.alt, kb: +(anim.length / 1024).toFixed(1), gz: +(zlib.gzipSync(anim, { level: 9 }).length / 1024).toFixed(1) });
}
// One zip with everything. -X and a fixed date keep it the same when nothing changed.
fs.rmSync(path.join(out, 'texada-illustrations.zip'), { force: true });
const files = rows.flatMap((r) => [`${r.id}.svg`, `still/${r.id}.svg`]);
for (const f of files) fs.utimesSync(path.join(out, f), new Date('2026-01-01T12:00:00'), new Date('2026-01-01T12:00:00'));
execFileSync('zip', ['-Xq9', 'texada-illustrations.zip', ...files], { cwd: out });
fs.mkdirSync(path.join(site, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(site, 'src/data/illustrations.json'), JSON.stringify(rows, null, 1) + '\n');
console.log(rows.length, 'drawings,', Math.round(rows.reduce((a, r) => a + r.gz, 0)), 'KB compressed in all');
for (const r of rows) console.log(r.id, r.kb, r.gz);
