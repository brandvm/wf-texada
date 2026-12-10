// Our own icons, as an icon font that works like Phosphor's: pnpm icons
//   icons/regular/<name>.svg   the line version (needed)
//   icons/fill/<name>.svg      the filled version (if left out: the line one)
// In Webflow the Icon component takes them like any other:
//   ph ph-forklift        ph-fill ph-forklift
// How to draw one: 256 × 256, lines 16 wide with round ends and corners, black,
// about 24 free on each side (Phosphor's own rules). path, circle, rect, and g
// with a matrix. data-cut="true" takes a shape away from what is under it.
// Writes src/custom-icons.css, with the font inside (no request), and the same
// file for the prototype. icons/codepoints.json keeps each icon's number for
// good: never edit it, or a page could show another icon.
// Then: pnpm build. A name Phosphor has too is refused.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const svg2ttf = require('svg2ttf');
const wawoff2 = require('wawoff2');
const pathkit = require.resolve('pathkit-wasm/bin/pathkit.js');
// The file is passed in: in Node 18 and later the package tries to fetch it.
const PathKit = await require(pathkit)({ wasmBinary: fs.readFileSync(path.join(path.dirname(pathkit), 'pathkit.wasm')) });
const FAMILY = 'Texada Icons';
const dir = path.join(root, 'icons');
const list = (w) => (fs.existsSync(path.join(dir, w)) ? fs.readdirSync(path.join(dir, w)).filter((f) => f.endsWith('.svg') && !f.startsWith('._')).map((f) => f.slice(0, -4)).sort() : []);
const names = list('regular');
const filled = new Set(list('fill'));
for (const n of filled) if (!names.includes(n)) throw new Error(`icons/fill/${n}.svg has no icons/regular/${n}.svg`);
const phosphor = fs.readFileSync(path.join(root, 'src/phosphor.css'), 'utf8');
for (const n of names) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n)) throw new Error(`"${n}": use small letters, numbers and single hyphens`);
  if (new RegExp(`\\.ph-${n}:(before|after)`).test(phosphor)) throw new Error(`Phosphor already has "${n}": use it, or pick another name`);
}

// Codepoints: regular from e900, fill 0x100 further. Never reused.
const cpFile = path.join(dir, 'codepoints.json');
const cps = fs.existsSync(cpFile) ? JSON.parse(fs.readFileSync(cpFile, 'utf8')) : {};
for (const n of names) if (!cps[n]) cps[n] = Math.max(0xe8ff, ...Object.values(cps)) + 1;
fs.writeFileSync(cpFile, `${JSON.stringify(cps, null, 2)}\n`);

const num = (s, d = 0) => (s === undefined ? d : Number(s));
const K = 0.5522847498;
const shape = (tag, a) => {
  if (tag === 'path') return a.d;
  if (tag === 'circle') { const [x, y, r] = [num(a.cx), num(a.cy), num(a.r)]; const k = r * K; return `M${x + r} ${y}C${x + r} ${y + k} ${x + k} ${y + r} ${x} ${y + r}C${x - k} ${y + r} ${x - r} ${y + k} ${x - r} ${y}C${x - r} ${y - k} ${x - k} ${y - r} ${x} ${y - r}C${x + k} ${y - r} ${x + r} ${y - k} ${x + r} ${y}Z`; }
  if (tag === 'rect') { const [x, y, w, h] = [num(a.x), num(a.y), num(a.width), num(a.height)]; const r = Math.min(num(a.rx), w / 2, h / 2); const k = r * (1 - K); return r ? `M${x + r} ${y}H${x + w - r}C${x + w - k} ${y} ${x + w} ${y + k} ${x + w} ${y + r}V${y + h - r}C${x + w} ${y + h - k} ${x + w - k} ${y + h} ${x + w - r} ${y + h}H${x + r}C${x + k} ${y + h} ${x} ${y + h - k} ${x} ${y + h - r}V${y + r}C${x} ${y + k} ${x + k} ${y} ${x + r} ${y}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`; }
  throw new Error(`<${tag}> is not supported`);
};
function outline(file) {
  const text = fs.readFileSync(file, 'utf8');
  let all = PathKit.NewPath();
  let matrix = null;
  const svg = Object.fromEntries([...text.match(/<svg[^>]*>/)[0].matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  if (svg.viewBox !== '0 0 256 256') throw new Error(`${file}: the viewBox must be 0 0 256 256`);
  for (const m of text.matchAll(/<(\/?)(g|path|circle|rect)\b([^>]*?)\/?>/g)) {
    const a = Object.fromEntries([...m[3].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    if (m[2] === 'g') { matrix = m[1] ? null : (a.transform?.match(/matrix\(([^)]+)\)/)?.[1].split(/[ ,]+/).map(Number) ?? null); continue; }
    const base = PathKit.FromSVGString(shape(m[2], a));
    if (matrix) base.transform(matrix[0], matrix[2], matrix[4], matrix[1], matrix[3], matrix[5], 0, 0, 1);
    const parts = [];
    if ((a.fill ?? 'none') !== 'none') parts.push(base.copy());
    if ((a.stroke ?? svg.stroke ?? 'none') !== 'none') parts.push(base.copy().stroke({ width: num(a['stroke-width'] ?? svg['stroke-width'], 1), join: PathKit.StrokeJoin.ROUND, cap: PathKit.StrokeCap.ROUND, precision: 0.1 }));
    for (const q of parts) all.op(q, a['data-cut'] ? PathKit.PathOp.DIFFERENCE : PathKit.PathOp.UNION);
  }
  all.simplify();
  // 256 units, y down → 1024 units, y up, on Phosphor's lines (960 up, 64 down)
  all.transform(4, 0, 0, 0, -4, 960, 0, 0, 1);
  return winding(all.toSVGString());
}
// A font fills by direction: an outline inside another one has to run the
// other way to be a hole. Each outline is turned by how many contain it.
function winding(d) {
  const contours = [];
  for (const m of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const v = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number);
    const c = contours.at(-1);
    const at = () => (c.segs.length ? c.segs.at(-1).at(-1) : c.start);
    const pts = (k) => Array.from({ length: k }, (_, i) => [v[i * 2], v[i * 2 + 1]]);
    if (m[1] === 'M') contours.push({ start: [v[0], v[1]], segs: [] });
    else if (m[1] === 'L') for (let i = 0; i < v.length; i += 2) c.segs.push([[v[i], v[i + 1]]]);
    else if (m[1] === 'H') c.segs.push([[v[0], at()[1]]]);
    else if (m[1] === 'V') c.segs.push([[at()[0], v[0]]]);
    else if (m[1] === 'Q') c.segs.push(pts(2));
    else if (m[1] === 'C') c.segs.push(pts(3));
  }
  const all = contours.filter((c) => c.segs.length > 1 || c.segs[0]?.length > 1).map((c) => {
    const poly = [c.start];
    let p = c.start;
    for (const s of c.segs) {
      const n = s.length === 1 ? 1 : 12;
      for (let i = 1; i <= n; i++) {
        const q = i / n, r = 1 - q;
        const b = s.length === 1 ? s[0] : s.length === 2 ? [0, 1].map((k) => r * r * p[k] + 2 * r * q * s[0][k] + q * q * s[1][k]) : [0, 1].map((k) => r ** 3 * p[k] + 3 * r * r * q * s[0][k] + 3 * r * q * q * s[1][k] + q ** 3 * s[2][k]);
        poly.push(b);
      }
      p = s.at(-1);
    }
    const area = poly.reduce((a, [x, y], i) => { const [u, w] = poly[(i + 1) % poly.length]; return a + x * w - u * y; }, 0) / 2;
    return { ...c, poly, area };
  }).filter((c) => Math.abs(c.area) > 60); // specks the union leaves behind
  const inside = ([x, y], poly) => { let k = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) k = !k; } return k; };
  const n1 = (x) => String(Math.round(x * 10) / 10);
  const P = (p) => `${n1(p[0])} ${n1(p[1])}`;
  return all.map((c) => {
    // a point just inside the outline, so a shared edge does not count
    const [a, b] = [c.poly[0], c.poly[1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const side = c.area > 0 ? 1 : -1;
    const probe = [(a[0] + b[0]) / 2 - (side * (b[1] - a[1])) / len, (a[1] + b[1]) / 2 + (side * (b[0] - a[0])) / len];
    const depth = all.filter((o) => o !== c && Math.abs(o.area) > Math.abs(c.area) && inside(probe, o.poly)).length;
    let { start, segs } = c;
    if (c.area < 0 !== (depth % 2 === 0)) { // turn it round
      const stops = [start, ...segs.map((s) => s.at(-1))];
      start = stops.at(-1);
      segs = segs.map((s, i) => [...s.slice(0, -1).reverse(), stops[i]]).reverse();
    }
    return `M${P(start)}${segs.map((s) => ['L', 'Q', 'C'][s.length - 1] + s.map(P).join(' ')).join('')}Z`;
  }).join('');
}
const glyphs = names.flatMap((n) => [[n, cps[n], 'regular'], ...(filled.has(n) ? [[`${n}-fill`, cps[n] + 0x100, 'fill']] : [])].map(([g, cp, w]) => `<glyph glyph-name="${g}" unicode="&#x${cp.toString(16)};" horiz-adv-x="1024" d="${outline(path.join(dir, w, `${n}.svg`))}"/>`));
const font = `<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><defs><font id="texada-icons" horiz-adv-x="1024"><font-face font-family="${FAMILY}" units-per-em="1024" ascent="960" descent="-64"/><missing-glyph horiz-adv-x="1024"/>${glyphs.join('')}</font></defs></svg>`;
const ttf = Buffer.from(svg2ttf(font, { ts: 0, version: '1.0' }).buffer);
const woff2 = Buffer.from(await wawoff2.compress(ttf));
const hex = (n) => `\\${n.toString(16)}`;
const others = ':is(.ph, .ph-thin, .ph-light, .ph-bold, .ph-duotone)';
const css = `/* repo-css: designer-cant — our own icons, an icon font (@font-face and ::before).
   GENERATED by \`pnpm icons\` from icons/*.svg: do not edit. Used like Phosphor:
   "ph ph-<name>", filled "ph-fill ph-<name>".
${names.join(' ').replace(/(.{1,72})(?: |$)/g, '   $1\n').trimEnd()} */
@font-face { font-family: "${FAMILY}"; src: url("data:font/woff2;base64,${woff2.toString('base64')}") format("woff2"); font-weight: normal; font-style: normal; font-display: block; }
${names.map((n) => `${others}.ph-${n}, .ph-fill.ph-${n}`).join(',\n')} { font-family: "${FAMILY}" !important; }
${names.map((n) => `${others}.ph-${n}:before${filled.has(n) ? '' : `, .ph-fill.ph-${n}:before`} { content: "${hex(cps[n])}"; }${filled.has(n) ? `\n.ph-fill.ph-${n}:before { content: "${hex(cps[n] + 0x100)}"; }` : ''}`).join('\n')}
`;
fs.writeFileSync(path.join(root, 'src/custom-icons.css'), css);
const proto = path.join(root, 'prototype/src/css');
if (fs.existsSync(proto)) fs.writeFileSync(path.join(proto, 'custom-icons.css'), css);
console.log(`icons: ${names.length} (${filled.size} also filled) → src/custom-icons.css, ${(woff2.length / 1024).toFixed(1)} KB of font. Run pnpm build.`);
