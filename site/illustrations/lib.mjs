// Draws an animated SVG from plain numbers. Every file stands alone: text is
// outlined, photos are inside, the motion is CSS. With animation off (reduced
// motion, or the "still" copy) the drawing is the finished Figma design.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';
import wawoff from 'wawoff2';
import { WEDGE, ARROW, LETTERS } from './logo.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);
const dir = (p) => path.join(path.dirname(req.resolve(`${p}/package.json`)), 'files');
const load = async (p, f) => fontkit.create(Buffer.from(await wawoff.decompress(fs.readFileSync(path.join(dir(p), f)))));
const mont = await load('@fontsource-variable/montserrat', 'montserrat-latin-wght-normal.woff2');
const mono = await load('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2');
const weights = {};
const font = (w) => (w === 'mono' ? mono : (weights[w] ??= mont.getVariation({ wght: w })));
const n = (v, d = 2) => String(+(+v).toFixed(d));
export const INK = '#272f36', GREY = '#6b7580', BLUE = '#12537f', YEL = '#fccb30', GREEN = '#2eb36b', AMBER = '#b7860b', LINE = '#e6e9ed', TINT = '#f0f6fa', CREAM = '#fff6da';
const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => ` ${k}="${typeof v === 'number' ? n(v) : v}"`).join('');

// Arrows and ticks the font file does not have, drawn on a 1em box.
const DRAWN = {
  '→': [0.82, (s) => `M${n(0.1 * s)} ${n(-0.34 * s)}H${n(0.72 * s)}M${n(0.52 * s)} ${n(-0.54 * s)}L${n(0.72 * s)} ${n(-0.34 * s)}L${n(0.52 * s)} ${n(-0.14 * s)}`],
  '↗': [0.75, (s) => `M${n(0.1 * s)} ${n(-0.08 * s)}L${n(0.6 * s)} ${n(-0.58 * s)}M${n(0.2 * s)} ${n(-0.58 * s)}H${n(0.6 * s)}V${n(-0.18 * s)}`],
  '′': [0.22, (s) => `M${n(0.12 * s)} ${n(-0.7 * s)}L${n(0.08 * s)} ${n(-0.48 * s)}`],
};
function layout(str, size, weight, ls) {
  const f = font(weight), k = size / f.unitsPerEm;
  let x = 0; const out = [];
  for (const part of str.split(/([→↗′])/)) {
    if (DRAWN[part]) { out.push({ x, part }); x += DRAWN[part][0] * size + ls * size; continue; }
    if (!part) continue;
    const run = f.layout(part);
    run.glyphs.forEach((g, i) => { const p = run.positions[i]; out.push({ x: x + p.xOffset * k, g, k }); x += p.xAdvance * k + ls * size; });
  }
  return { out, width: x - ls * size };
}
export const textWidth = (str, size, weight = 500, ls = 0) => layout(str, size, weight, ls).width;
function glyphPath(g, k, x, y) {
  let d = '';
  for (const { command, args } of g.path.commands) {
    const p = args.map((v, i) => n(i % 2 ? y - v * k : x + v * k));
    d += { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[command] + p.join(' ');
  }
  return d;
}

export class Drawing {
  constructor(id, w, h, opts = {}) { Object.assign(this, { id, w, h, T: 7, css: new Map(), defs: '', extra: '', k: 0, body: '' }, opts); }
  add(...s) { this.body += s.join(''); return this; }
  uid(p) { return `${this.id}-${p}${this.k++}`; }
  // Shapes
  r(x, y, w, h, fill = 'none', o = {}) { const { rx, s, sw, o: op, ...rest } = o; return `<rect${attrs({ x, y, width: w, height: h, rx: rx && Math.min(rx, w / 2, h / 2), fill, stroke: s, 'stroke-width': s ? sw ?? 1 : undefined, opacity: op, ...rest })}/>`; }
  c(cx, cy, r, fill = 'none', o = {}) { const { s, sw, o: op, ...rest } = o; return `<circle${attrs({ cx, cy, r, fill, stroke: s, 'stroke-width': s ? sw ?? 1 : undefined, opacity: op, ...rest })}/>`; }
  p(d, o = {}) { const { f = 'none', s, sw, o: op, ...rest } = o; return `<path${attrs({ d, fill: f, stroke: s, 'stroke-width': s ? sw ?? 1 : undefined, 'stroke-linecap': s ? 'round' : undefined, 'stroke-linejoin': s ? 'round' : undefined, opacity: op, ...rest })}/>`; }
  at(x, y, s, sc) { return `<g transform="translate(${n(x)} ${n(y)})${sc ? ` scale(${n(sc, 4)})` : ''}">${s}</g>`; }
  img(file, x, y, w, h, rx = 0, o = {}) {
    const data = fs.readFileSync(path.join(here, 'img', file)).toString('base64');
    const id = this.uid('c'); this.defs += `<clipPath id="${id}"><rect${attrs({ x, y, width: w, height: h, rx })}/></clipPath>`;
    return `<g clip-path="url(#${id})"><image${attrs({ x, y, width: w, height: h, preserveAspectRatio: o.fit ?? 'xMidYMid slice', href: `data:image/webp;base64,${data}` })}/></g>`;
  }
  // Text: x, top of the Figma text box, string, size, weight, colour.
  t(x, y, str, size, weight = 500, fill = INK, o = {}) {
    const f = weight === 'mono' ? [1.025, 1.3] : [0.968, 1.219];
    const { out, width } = layout(str, size, weight, o.ls ?? 0);
    const base = y + (o.lh ? (o.lh - f[1] * size) / 2 : 0) + f[0] * size;
    const x0 = o.a === 'm' ? x - width / 2 : o.a === 'e' ? x - width : x;
    let d = '', st = '';
    for (const g of out) g.part ? (st += `<path transform="translate(${n(x0 + g.x)} ${n(base)})" d="${DRAWN[g.part][1](size)}" fill="none" stroke="${fill}" stroke-width="${n(size * (weight >= 600 ? 0.11 : 0.08))}" stroke-linecap="round" stroke-linejoin="round"/>`) : (d += glyphPath(g.g, g.k, x0 + g.x, base));
    return `<path${attrs({ d, fill, opacity: o.o })}/>${st}`;
  }
  lines(x, y, arr, size, weight, fill, lh, o = {}) { return arr.map((s, i) => this.t(x, y + i * lh, s, size, weight, fill, { lh, ...o })).join(''); }
  // Shared parts
  // The shadow gets a region in pixels, so a short shape does not cut its own shadow.
  shadow(dy, blur, a, color = '#272f36', box) {
    const m = blur * 1.6, key = `s${dy}-${blur}-${a}-${color}-${box ?? ''}`; this.sh ??= {};
    if (!this.sh[key]) {
      const id = this.uid('s'); this.sh[key] = id;
      const area = box ? `filterUnits="userSpaceOnUse" x="${n(box[0] - m)}" y="${n(box[1] - m + Math.min(0, dy))}" width="${n(box[2] + m * 2)}" height="${n(box[3] + m * 2 + dy)}"` : 'x="-150%" y="-150%" width="400%" height="400%"';
      this.defs += `<filter id="${id}" ${area}><feDropShadow dx="0" dy="${dy}" stdDeviation="${n(blur / 2)}" flood-color="${color}" flood-opacity="${a}"/></filter>`;
    }
    return `url(#${this.sh[key]})`;
  }
  card(x, y, w, h, rx = 12, o = {}) { const [dy, bl, al, c] = o.sh ?? [12, 32, 0.1]; return this.r(x, y, w, h, o.f ?? '#fff', { rx, s: o.s, sw: o.sw, filter: this.shadow(dy, bl, al, c, [x, y, w, h]) }); }
  grad(stops, o = {}) { const id = this.uid('g'); const { radial, ...a } = o; const tag = radial ? 'radialGradient' : 'linearGradient'; this.defs += `<${tag} id="${id}"${attrs(radial ? a : { x1: 0, y1: 0, x2: 0, y2: 1, ...a })}>${stops.map(([p, c, op]) => `<stop${attrs({ offset: p, 'stop-color': c, 'stop-opacity': op })}/>`).join('')}</${tag}>`; return `url(#${id})`; }
  clip(shape, s) { const id = this.uid('c'); this.defs += `<clipPath id="${id}">${shape}</clipPath>`; return `<g clip-path="url(#${id})">${s}</g>`; }
  mask(shape, s) { const id = this.uid('m'); this.defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="${this.w + 200}" height="${this.h + 200}">${shape}</mask>`; return `<g mask="url(#${id})">${s}</g>`; }
  tick(x, y, w, color, sw) { return this.p(`M${n(x)} ${n(y + w * 0.35)}L${n(x + w * 0.34)} ${n(y + w * 0.69)}L${n(x + w)} ${n(y)}`, { s: color, sw }); }
  pill(x, y, w, h, dot, label, size, color, bg, o = {}) { return this.r(x, y, w, h, bg, { rx: h / 2 }) + (o.blink === false ? this.c(x + o.dx, y + h / 2, dot, color) : this.loop('blink', 1.8, this.c(x + o.dx, y + h / 2, dot, color))) + this.t(x + o.tx, y + h / 2 - size * 0.61, label, size, 600, color); }
  // The official mark and logo: x and y are the top left corner, h the height.
  mark(x, y, h, color = '#fff') { const k = h / 159; return this.at(x - 11.63 * k, y - 21 * k, `<path d="${WEDGE}" fill="${YEL}"/><path d="${ARROW}" fill="${color}"/>`, k); }
  logo(x, y, h, color = '#fff') { const k = h / 159; return this.at(x - 11.63 * k, y - 21 * k, `<path d="${WEDGE}" fill="${YEL}"/><path d="${ARROW}${LETTERS}" fill="${color}"/>`, k); }

  // Motion. Every timed effect shares the loop length T and ends with a fade,
  // so the drawing resets quietly.
  // once: plays one time and keeps its last frame (an intro, in a drawing
  // made with { once: true }); otherwise it repeats.
  rule(body, dur, extra = '', attr = '', once = false) {
    const key = body + dur + extra + once;
    if (!this.css.has(key)) { const k = `${this.id}-a${this.css.size}`; this.css.set(key, { k, css: `@keyframes ${k}{${body}}.${k}{animation:${k} ${n(dur)}s linear ${once ? 1 : 'infinite'} both;${extra}}` }); }
    return this.css.get(key).k;
  }
  wrap(cls, s, attr = '') { return `<g class="${cls}"${attr}>${s}</g>`; }
  pc(t) { return `${n((Math.max(0, Math.min(this.T, t)) / this.T) * 100)}%`; }
  a(fx, at, dur, s, o = {}) {
    const FX = {
      fade: ['', ''], up: [`translateY(${o.by ?? 14}px)`, 'translateY(0)'], down: [`translateY(${-(o.by ?? 14)}px)`, 'translateY(0)'],
      left: [`translateX(${o.by ?? 24}px)`, 'translateX(0)'], right: [`translateX(${-(o.by ?? 24)}px)`, 'translateX(0)'],
      pop: [`scale(${o.by ?? 0.6})`, 'scale(1)'], growY: ['scaleY(0)', 'scaleY(1)'], growX: ['scaleX(0)', 'scaleX(1)'], turn: [`rotate(${o.by ?? -20}deg)`, 'rotate(0)'],
    }[fx];
    const ease = o.ease ?? (fx === 'pop' ? 'cubic-bezier(.34,1.5,.64,1)' : /grow/.test(fx) ? 'cubic-bezier(.65,0,.2,1)' : 'cubic-bezier(.16,1,.3,1)');
    const off = /grow/.test(fx) && !o.soft ? 1 : 0;
    const st = (tr, op) => `${tr ? `transform:${tr};` : ''}opacity:${op}`;
    const [h, v] = FX, out = o.out ?? this.T - 0.6;
    const body = this.once ? `0%,${this.pc(at)}{${st(h, off)};animation-timing-function:${ease}}${this.pc(at + dur)},100%{${st(v, 1)}}`
      : `0%,${this.pc(at)}{${st(h, off)};animation-timing-function:${ease}}${this.pc(at + dur)},${this.pc(out)}{${st(v, 1)}}${this.pc(out + 0.4)}{${st(v, 0)}}${this.pc(out + 0.41)},100%{${st(h, 0)}}`;
    const org = o.org ?? (fx === 'growY' ? 'bottom' : fx === 'growX' ? 'left' : 'center');
    return this.wrap(this.rule(body, this.T, `transform-box:fill-box;transform-origin:${org}`, '', this.once), s);
  }
  // Draws a line from its start.
  draw(at, dur, d, o = {}) {
    const out = o.out ?? this.T - 0.6;
    const start = `0%,${this.pc(at)}{stroke-dashoffset:1;opacity:0}${this.pc(at + 0.01)}{stroke-dashoffset:1;opacity:1;animation-timing-function:${o.ease ?? 'cubic-bezier(.65,0,.35,1)'}}`;
    const body = this.once ? `${start}${this.pc(at + dur)},100%{stroke-dashoffset:0;opacity:1}` : `${start}${this.pc(at + dur)},${this.pc(out)}{stroke-dashoffset:0;opacity:1}${this.pc(out + 0.4)},100%{stroke-dashoffset:0;opacity:0}`;
    return this.p(d, { ...o.st, pathLength: 1, 'stroke-dasharray': '1.02 2', class: this.rule(body, this.T, '', '', this.once) });
  }
  // Types a line one letter at a time, with a cursor. `at` to `at + dur`.
  type(at, dur, x, y, str, size, weight = 500, fill = INK, o = {}) {
    const { out, width } = layout(str, size, weight, o.ls ?? 0), pad = 2, full = width + pad;
    const ends = [0, ...out.slice(1).map((g) => g.x), full], step = dur / (ends.length - 1), k = 'animation-timing-function:step-end';
    const at2 = (i) => at + i * step, close = this.T - 0.1;
    const reveal = `0%,${this.pc(at)}{transform:scaleX(0);${k}}${ends.slice(1).map((e, i) => `${this.pc(at2(i + 1))}{transform:scaleX(${n(e / full, 4)});${k}}`).join('')}${this.pc(close)},100%{transform:scaleX(0)}`;
    const id = this.uid('t');
    this.defs += `<clipPath id="${id}"><rect class="${this.rule(reveal, this.T, 'transform-box:fill-box;transform-origin:left')}" x="${n(x)}" y="${n(y - size * 0.3)}" width="${n(full)}" height="${n(size * 1.9)}"/></clipPath>`;
    const tail = o.hold ?? 0.5, cur = `0%,${this.pc(at - 0.25)}{transform:translateX(0px);opacity:0;${k}}${this.pc(at - 0.24)}{transform:translateX(0px);opacity:1;${k}}${ends.slice(1).map((e, i) => `${this.pc(at2(i + 1))}{transform:translateX(${n(e)}px);opacity:1;${k}}`).join('')}${this.pc(at + dur + tail)},100%{transform:translateX(${n(full)}px);opacity:0}`;
    return this.a('fade', 0, 0.01, `<g clip-path="url(#${id})">${this.t(x, y, str, size, weight, fill, o)}</g>`) + `<g class="${this.rule(cur, this.T)}" opacity="0">${this.r(x, y + size * 0.05, Math.max(1, size * 0.1), size * 1.15, o.cursor ?? fill, { rx: 0.4 })}</g>`;
  }
  // Shown only between two times (used for old states). Hidden when still.
  only(from, to, s) {
    const body = `0%,${this.pc(from)}{opacity:0}${this.pc(from + 0.15)},${this.pc(to)}{opacity:1}${this.pc(to + 0.15)},100%{opacity:0}`;
    return `<g class="${this.rule(body, this.T)}" opacity="0">${s}</g>`;
  }
  before(to, s) { const body = `0%,${this.pc(to)}{opacity:1}${this.pc(to + 0.2)},${this.pc(this.T - 0.5)}{opacity:0}${this.pc(this.T - 0.1)},100%{opacity:1}`; return `<g class="${this.rule(body, this.T)}" opacity="0">${s}</g>`; }
  // Moves through [time, x, y] stops; hidden copy stays at 0,0 when still.
  move(stops, s, o = {}) {
    const body = stops.map(([t, x, y, op], i) => `${i === 0 ? `0%,${this.pc(t)}` : i === stops.length - 1 ? `${this.pc(t)},100%` : this.pc(t)}{transform:translate(${n(x)}px,${n(y)}px);${op === undefined ? '' : `opacity:${op};`}animation-timing-function:${o.ease ?? 'cubic-bezier(.65,0,.35,1)'}}`).join('');
    return `<g class="${this.rule(body, this.T)}"${o.hide ? ' opacity="0"' : ''}>${s}</g>`;
  }
  // A counter: one frame after another, the last one stays.
  count(at, dur, frames, render, o = {}) {
    const f = dur / (frames.length - 1), out = this.T - 0.6;
    return frames.map((v, i) => {
      const last = i === frames.length - 1, s = at + (i - 1) * f, e = at + i * f;
      const a = i === 0 ? `0%,${this.pc(e)}{opacity:1}${this.pc(e + 0.001)},${this.pc(this.T - 0.1)}{opacity:0}100%{opacity:1}`
        : last ? `0%,${this.pc(s)}{opacity:0}${this.pc(s + 0.001)},${this.pc(out)}{opacity:1}${this.pc(out + 0.4)},100%{opacity:0}`
          : `0%,${this.pc(s)}{opacity:0}${this.pc(s + 0.001)},${this.pc(e)}{opacity:1}${this.pc(e + 0.001)},100%{opacity:0}`;
      return `<g class="${this.rule(a, this.T, 'animation-timing-function:step-end')}"${last ? '' : ' opacity="0"'}>${render(v)}</g>`;
    }).join('');
  }
  // Follows a path again and again.
  // o.travel: the share of each turn spent on the way (the rest it waits).
  follow(d, dur, delay, s, o = {}) {
    const tr = o.travel ?? 50, body = `0%{offset-distance:0%;opacity:0}${n(tr * 0.16)}%{opacity:1}${n(tr * 0.84)}%{opacity:1}${n(tr)}%,100%{offset-distance:100%;opacity:0}`;
    return `<g class="${this.rule(body, dur, `offset-path:path('${d}');offset-rotate:0deg;animation-delay:${n(delay)}s;animation-timing-function:${o.ease ?? 'ease-in-out'}`)}" opacity="0">${s}</g>`;
  }
  loop(kind, dur, s, o = {}) {
    const K = {
      blink: '0%,100%{opacity:1}50%{opacity:.35}', ping: '0%{transform:scale(1);opacity:.6}80%,100%{transform:scale(2.2);opacity:0}',
      pulse: '0%,100%{transform:scale(1)}50%{transform:scale(1.08)}', float: `0%,100%{transform:translateY(0)}50%{transform:translateY(-${o.by ?? 5}px)}`,
      wave: '0%,100%{transform:scaleY(1)}30%{transform:scaleY(.45)}60%{transform:scaleY(1.15)}', spin: '0%{transform:rotate(0)}100%{transform:rotate(360deg)}', glow: '0%,100%{opacity:1}50%{opacity:.55}',
      // a ring that spreads out and fades, o.by times its size; hidden when still
      ripple: `0%{transform:scale(1);opacity:0}8%{opacity:1}100%{transform:scale(${o.by ?? 4});opacity:0}`,
    }[kind];
    return this.wrap(this.rule(K, dur, `transform-box:fill-box;transform-origin:${o.org ?? 'center'};animation-timing-function:${o.ease ?? (kind === 'ripple' ? 'cubic-bezier(.2,.6,.35,1)' : 'ease-in-out')};animation-delay:${n(o.delay ?? 0)}s`), s, kind === 'ping' ? ' opacity=".35"' : kind === 'ripple' ? ' opacity="0"' : '');
  }
  svg(still = false) {
    let b = this.body;
    const [T, R, B, L] = this.pad ?? [0, 0, 0, 0];
    const css = still ? '' : `<style>${[...this.css.values()].map((v) => v.css).join('')}@media (prefers-reduced-motion:reduce){#${this.id} *{animation:none!important}}</style>`;
    if (still) b = b.replace(/ class="[^"]*"/g, '');
    // crop: the design bleeds past the frame (Figma clips it), so the file clips there too.
    // An <img> cuts at the frame anyway; this keeps the file within it when shown inline.
    if (this.crop) b = `<g clip-path="url(#${this.id}-crop)">${b}</g>`;
    const defs = this.crop ? `${this.defs}<clipPath id="${this.id}-crop"><rect x="${n(-L)}" y="${n(-T)}" width="${n(this.w + L + R)}" height="${n(this.h + T + B)}"/></clipPath>` : this.defs;
    return `<svg xmlns="http://www.w3.org/2000/svg" id="${this.id}" viewBox="${n(-L)} ${n(-T)} ${n(this.w + L + R)} ${n(this.h + T + B)}" width="${n(this.w + L + R)}" height="${n(this.h + T + B)}" fill="none" role="img" aria-label="${this.alt}">${css}<defs>${defs}</defs>${b}</svg>\n`;
  }
}
