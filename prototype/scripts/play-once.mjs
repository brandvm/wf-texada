// play-once: an animated drawing (an SVG with CSS keyframes, used as an
// <img>) plays once and stops on its full picture, instead of looping for as
// long as it is on screen (each loop repaints it every frame: 10 to 60% of a
// core on Home, 2026-12-08).
//
// The drawings loop the same way: a cycle of C seconds brings the parts in,
// holds the full picture, fades it out and starts again; shorter animations
// (a pulse, a blinking dot) run beside it. The full picture is on screen
// just before the first part starts to fade: that is the hold time H.
// Every looping animation gets a fractional iteration count, so it stops on
// its own frame at H and keeps it (fill: both). A short animation that ends
// where it starts (a pulse) stops after whole runs instead, at rest. A file
// whose intro already runs once (the hub) plays each ripple and travelling
// dot once, whole, around its intro.
//
// The page restarts a drawing when it comes into view, when its scene or tab
// opens and on hover (src/modules/drawings.ts).
//
//   node scripts/play-once.mjs [--write] [files…]
// Without files: every SVG under public/images that loops. Without --write
// it only prints what it would do. Already converted files are skipped.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MARK = '/* play-once */';
const args = process.argv.slice(2);
const write = args.includes('--write');
let files = args.filter((a) => !a.startsWith('--'));
if (!files.length) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/images');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('._')) return [];
    const p = path.join(d, e.name);
    return e.isDirectory() ? walk(p) : p.endsWith('.svg') ? [p] : [];
  });
  files = walk(root).filter((f) => /infinite/.test(fs.readFileSync(f, 'utf8')));
}

// Split "a{b{c}}d{e}" into top-level [prelude, body] pairs.
function blocks(css) {
  const out = [];
  let depth = 0, start = 0, head = '';
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') { if (depth === 0) { head = css.slice(start, i).trim(); start = i + 1; } depth++; }
    else if (ch === '}') { depth--; if (depth === 0) { out.push([head, css.slice(start, i)]); start = i + 1; } }
  }
  return out;
}
const decl = (body) => Object.fromEntries(body.split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
  const k = d.indexOf(':');
  return [d.slice(0, k).trim(), d.slice(k + 1).trim()];
}));
// A frame's look, without its easing (which only says how to leave it).
const look = (props) => JSON.stringify(Object.fromEntries(Object.entries(props).filter(([k]) => k !== 'animation-timing-function')));
const secs = (t) => (t.endsWith('ms') ? parseFloat(t) / 1000 : parseFloat(t));
const round = (n) => Math.round(n * 10000) / 10000;

for (const file of files) {
  let svg = fs.readFileSync(file, 'utf8');
  if (svg.includes(MARK)) { console.log(`skip ${path.basename(file)} (done)`); continue; }
  const m = svg.match(/<style[^>]*>([\s\S]*?)<\/style>/);
  if (!m) continue;
  const css = m[1];

  // Keyframes: name -> [{at: [pcts], props}]
  const frames = {};
  for (const [head, body] of blocks(css)) {
    const k = head.match(/^@keyframes\s+([\w-]+)/);
    if (!k) continue;
    frames[k[1]] = blocks(body).map(([sel, b]) => ({ at: sel.split(',').map((s) => (s.trim() === 'from' ? 0 : s.trim() === 'to' ? 100 : parseFloat(s))), props: decl(b) }));
  }
  // Animated rules: selector -> {name, dur, delay, count}
  const anims = [];
  for (const [head, body] of blocks(css)) {
    if (head.startsWith('@')) continue;
    const d = decl(body);
    if (!d.animation) continue;
    const parts = d.animation.split(/\s+/);
    const name = parts.find((p) => frames[p]);
    if (!name) continue;
    const times = parts.filter((p) => /^-?[\d.]+m?s$/.test(p)).map(secs);
    const count = parts.includes('infinite') ? Infinity : Number(parts.find((p) => /^[\d.]+$/.test(p)) ?? 1);
    const delay = d['animation-delay'] != null ? secs(d['animation-delay']) : times[1] ?? 0;
    anims.push({ sel: head, name, dur: times[0], delay, count, body });
  }
  const loops = anims.filter((a) => a.count === Infinity);
  if (!loops.length) continue;
  // The story's cycle: the most common loop length (a spinner beside it may
  // be longer).
  const tally = {};
  loops.forEach((a) => { tally[a.dur] = (tally[a.dur] ?? 0) + 1; });
  const cycle = Number(Object.entries(tally).sort((x, y) => y[1] - x[1] || y[0] - x[0])[0][0]);

  // Where each full-cycle animation starts to fade out: the last keyframe
  // before the final run of opacity 0.
  const op = (f) => (f.props.opacity == null ? null : parseFloat(f.props.opacity));
  const fadeAt = (a) => {
    const list = frames[a.name].flatMap((f) => f.at.map((p) => ({ p, o: op(f) }))).sort((x, y) => x.p - y.p);
    const last = list[list.length - 1];
    if (!last || last.o !== 0) return null;
    let i = list.length - 1;
    while (i > 0 && list[i - 1].o === 0) i--;
    const before = list.slice(0, i).filter((x) => x.o != null && x.o > 0);
    if (!before.length) return null;
    return a.delay + (a.dur * before[before.length - 1].p) / 100;
  };
  // Or, for parts that leave without fading (shrinking to nothing): where the
  // last run of frames equal to the first one begins.
  const resetAt = (a) => {
    const list = frames[a.name].flatMap((f) => f.at.map((p) => ({ p, s: look(f.props) }))).sort((x, y) => x.p - y.p);
    const first = list.find((x) => x.p === 0)?.s, end = list[list.length - 1];
    if (first == null || end.p !== 100 || end.s !== first) return null;
    let i = list.length - 1;
    while (i > 0 && list[i - 1].s === first) i--;
    if (i === 0) return null;
    return a.delay + (a.dur * list[i - 1].p) / 100;
  };
  const story = loops.filter((a) => a.dur === cycle);
  let fades = story.map(fadeAt).filter((t) => t != null && t > 0);
  if (!fades.length) fades = story.map(resetAt).filter((t) => t != null && t > 0);
  const intros = anims.filter((a) => a.count !== Infinity).map((a) => a.delay + a.dur * a.count);
  // Parts that leave earlier are steps of the story (a typed line, a swapped
  // screen); the end fade is the last group, within a tenth of the cycle.
  const last = fades.length ? Math.max(...fades) : 0;
  // A drawing whose intro already plays once (the Integrations hub) loops
  // only its ripples and travelling dots, each gone by the end of its run:
  // they play whole runs, at least one, around the intro.
  const ambient = intros.length > 0;
  const hold = ambient ? Math.max(...intros) : fades.length ? Math.min(...fades.filter((t) => t >= last - cycle / 10)) : cycle;

  const same = (a) => {
    const f = frames[a.name];
    const at = (p) => f.find((x) => x.at.includes(p))?.props;
    return look(at(0) ?? {}) === look(at(100) ?? {});
  };
  const plan = loops.map((a) => {
    const n = Math.max(0, (hold - a.delay) / a.dur);
    const count = ambient ? Math.max(1, Math.round(n)) : a.dur < cycle && same(a) ? Math.max(1, Math.floor(n)) : round(n);
    return { ...a, newCount: count };
  });
  const ends = plan.map((a) => a.delay + a.dur * a.newCount).concat(intros);
  console.log(`${path.basename(file)}: cycle ${cycle}s, hold ${round(hold)}s, ends ${round(Math.max(...ends))}s; ` +
    plan.map((a) => `${a.name.replace(/^.*-a/, 'a')} ${a.dur}s→${a.newCount}`).join(', '));

  if (!write) continue;
  let out = css;
  for (const a of plan) {
    const body = a.body.replace(/\binfinite\b/, String(a.newCount));
    out = out.replace(`${a.sel}{${a.body}}`, `${a.sel}{${body}}`);
  }
  svg = svg.replace(css, MARK + out);
  fs.writeFileSync(file, svg);
}
