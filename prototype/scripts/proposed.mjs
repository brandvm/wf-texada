// The Texada design over the starter's values, in one place.
//   node scripts/proposed.mjs css     writes src/css/proposed.css
//   node scripts/proposed.mjs guide   css, then the style guide page
//   node scripts/proposed.mjs check   the style guide check
// webflow-snapshot/ stays what Webflow has today (pnpm check:drift compares
// it with staging). Each block below (P1, P2…) is one change to approve
// before it is made in Webflow. The style guide generator only reads a
// snapshot, so `guide` gives it a merged copy in .proposed/ (not in git).
// When a block is made in Webflow and the snapshot is refreshed, delete it.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { writeDocs } from './style-guide-docs.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const V = read('webflow-snapshot/variables.json');
const S = read('webflow-snapshot/styles.json');
const BP = [['Base', null], ['Tablet', 991], ['Mobile Landscape', 767], ['Mobile', 479]];
const em = (px) => ({ value: Math.round((px / 16) * 10000) / 10000, unit: 'em' });
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cssName = (c, name) => `--_${slug(c)}---${name.split('/').map(slug).join('--')}`;
const coll = (c) => V.find((x) => x.collection === c);

// Each change: [collection, name, type, values per mode or one value]. A
// string "→Collection/Name" points at another variable. Arrays are per
// breakpoint (Base, Tablet, Mobile Landscape, Mobile) or per theme (Base, Dark).
const P = [];
const block = (id, title, changes, css = '') => P.push({ id, title, changes, css });

block('P1', 'Colors: the 12 colours of the Figma design system, plus the see-through ones its buttons use', [
  ['Colors', 'Brand/Ink', 'Color', '#272f36'],
  ['Colors', 'Brand/Accent', 'Color', '#fccb30', { rename: 'Brand/Yellow' }],
  ['Colors', 'Brand/Paper', 'Color', '#ffffff', { rename: 'Brand/White' }],
  ['Colors', 'Brand/Blue', 'Color', '#12537f'],
  ['Colors', 'Brand/Green', 'Color', '#2eb36b'],
  ['Colors', 'Neutral/Gray', 'Color', '#6b7580'],
  ['Colors', 'Neutral/Dark BG', 'Color', '#12171c'],
  ['Colors', 'Neutral/Border', 'Color', '#e6e9ed'],
  ['Colors', 'Neutral/Surface', 'Color', '#f4f5f7'],
  ['Colors', 'Neutral/Surface Alt', 'Color', '#f9f9fb'],
  ['Colors', 'Tint/Blue Tint', 'Color', '#f0f6fa'],
  ['Colors', 'Tint/Yellow Tint', 'Color', '#fff6da'],
  ['Colors', 'Alpha/Blue 20', 'Color', '#12537f33'],
  ['Colors', 'Alpha/Black 16', 'Color', '#00000029'],
  ['Colors', 'Alpha/White 10', 'Color', '#ffffff1a'],
  ['Colors', 'Alpha/White 20', 'Color', '#ffffff33'],
  ['Colors', 'State/Yellow Hover', 'Color', '#f2bd14'],
  ['Colors', 'State/Red', 'Color', '#b42318'],
  ['Colors', 'State/Red Light', 'Color', '#ff9b8f'],
  ['Colors', 'Neutral/Field Border', 'Color', '#d3d9df'],
  ['Colors', 'Neutral/Dark Raised', 'Color', '#1e262d'],
  ...[['4', '0a'], ['12', '1f'], ['24', '3d'], ['48', '7a'], ['64', 'a3']].map(([n, a]) => ['Colors', `Ink Tint/Ink ${n}`, 'Color', `#272f36${a}`]),
]);

block('P2', 'Colors Semantic: light (Base) and dark themes', [
  ['Background/Page', '→Colors/Brand/White', '→Colors/Neutral/Dark BG'],
  ['Background/Surface', '→Colors/Neutral/Surface', '→Colors/Alpha/White 10'],
  ['Background/Surface Alt', '→Colors/Neutral/Surface Alt', '→Colors/Alpha/White 10'],
  ['Background/Highlight', '→Colors/Tint/Yellow Tint', '→Colors/Alpha/White 10'],
  ['Background/Info', '→Colors/Tint/Blue Tint', '→Colors/Alpha/White 10'],
  ['Text/Primary', '→Colors/Brand/Ink', '→Colors/Brand/White'],
  ['Text/Secondary', '→Colors/Neutral/Gray', '→Colors/Paper Tint/Paper 64'],
  ['Text/Accent', '→Colors/Brand/Blue', '→Colors/Brand/Yellow'],
  ['Border/Subtle', '→Colors/Neutral/Border', '→Colors/Alpha/White 20'],
  ['Button/Background', '→Colors/Brand/Yellow', '→Colors/Brand/Yellow'],
  ['Button/Text', '→Colors/Brand/Ink', '→Colors/Brand/Ink'],
  ['Button/Background Hover', '→Colors/State/Yellow Hover', '→Colors/State/Yellow Hover'],
  ['Button/Secondary Background', '→Colors/Brand/White', '→Colors/Alpha/White 10'],
  ['Button/Secondary Text', '→Colors/Brand/Ink', '→Colors/Brand/White'],
  ['Button/Secondary Border', '→Colors/Alpha/Blue 20', '→Colors/Alpha/White 20'],
  ['Button/Secondary Background Hover', '→Colors/Tint/Blue Tint', '→Colors/Alpha/White 20'],
  ['Button/Secondary Pressed', '→Colors/Alpha/Black 16', '→Colors/Alpha/White 20'],
  ['Form/Focus', '→Colors/Brand/Blue', '→Colors/Brand/Yellow'],
  ['Form/Background', '→Colors/Brand/White', '→Colors/Alpha/White 10'],
  ['Form/Border', '→Colors/Neutral/Field Border', '→Colors/Alpha/White 20'],
  ['Form/Placeholder', '→Colors/Neutral/Gray', '→Colors/Paper Tint/Paper 64'],
  ['Form/Panel', '→Colors/Brand/White', '→Colors/Neutral/Dark Raised'],
  ['Form/Hover', '→Colors/Tint/Blue Tint', '→Colors/Alpha/White 10'],
  ['Form/Selected', '→Colors/Brand/Ink', '→Colors/Brand/Yellow'],
  ['Form/Selected Text', '→Colors/Brand/White', '→Colors/Brand/Ink'],
  ['Form/Selected Mark', '→Colors/Brand/Yellow', '→Colors/Brand/Ink'],
  ['Form/Error', '→Colors/State/Red', '→Colors/State/Red Light'],
  ['Link/Hover', '→Colors/Brand/Blue', '→Colors/Brand/Yellow'],
].map(([n, light, dark]) => ['Colors Semantic', n, 'Color', [light, dark]]));

block('P3', 'Typography Scale: Montserrat and IBM Plex Mono, and the sizes, line heights and spacing of the text styles', [
  ['Typography Scale', 'Family/Base', 'FontFamily', 'Montserrat'],
  ['Typography Scale', 'Family/Mono', 'FontFamily', 'IBM Plex Mono'],
  ...[11, 13, 15, 28, 38, 44, 52, 72, 132].map((n) => ['Typography Scale', `Size/${n}`, 'Size', em(n)]),
  ['Typography Scale', 'Line Height/Tight', 'Number', 1.02],
  ['Typography Scale', 'Line Height/Heading', 'Number', 1.15],
  ['Typography Scale', 'Line Height/Relaxed', 'Number', 1.56],
  ['Typography Scale', 'Line Height/Loose', 'Number', 1.6],
  ['Typography Scale', 'Line Height/Auto', 'Number', 1.22],
  ['Typography Scale', 'Line Height/Auto Mono', 'Number', 1.3],
  ['Typography Scale', 'Letter Spacing/Tight', 'Size', { value: -0.04, unit: 'em' }],
  ['Typography Scale', 'Letter Spacing/Body', 'Size', { value: -0.03, unit: 'em' }],
  ['Typography Scale', 'Letter Spacing/Heading', 'Size', { value: -0.015, unit: 'em' }],
  ['Typography Scale', 'Letter Spacing/Slight', 'Size', { value: -0.005, unit: 'em' }],
  ['Typography Scale', 'Letter Spacing/Wide', 'Size', { value: 0.02, unit: 'em' }],
], 'body { font-feature-settings: normal; } /* ss03 and ss08 are Geist’s */');

// role: [sizes per breakpoint, weight, line height, letter spacing, family]
const ROLES = {
  Display: [[132, 96, 72, 64], 'Semibold', 'Auto', 'Tight'],
  'Display M': [[96, 72, 64, 52], 'Semibold', 'Tight', 'Tight'],
  'Display S': [[72, 64, 52, 44], 'Semibold', 'Tight', 'Tight'],
  H1: [[52, 44, 38, 32], 'Bold', 'Tight', 'Tight'],
  H2: [[38, 32, 32, 28], 'Bold', 'Heading', 'Heading'],
  H3: [[32, 28, 28, 24], 'Bold', 'Heading', 'Heading'],
  H4: [[24, 24, 20, 20], 'Bold', 'Snug', 'Slight'], // 22 in Figma; 24 is the project owner’s
  H5: [[20, 20, 18, 18], 'Semibold', 'Auto', 'Slight'], // Figma’s 8 list titles (line height 120% there, 122% here)
  H6: [[18, 18, 16, 16], 'Semibold', 'Auto', 'Normal'], // 17 in Figma’s 5 support titles; 18 is the project owner’s
  Body: [[15, 15, 15, 15], 'Medium', 'Relaxed', 'Body'],
  'Body Large': [[18, 18, 18, 18], 'Medium', 'Normal', 'Normal'],
  'Body Small': [[14, 14, 14, 14], 'Medium', 'Loose', 'Normal'],
  'Body Extra Small': [[13, 13, 13, 13], 'Medium', 'Relaxed', 'Normal'],
  Label: [[11, 11, 11, 11], 'Medium', 'Auto', 'Wide'],
  Button: [[15, 15, 15, 15], 'Semibold', 'Auto', 'Normal'],
  'Button Small': [[13, 13, 13, 13], 'Semibold', 'Auto', 'Normal'],
  Mono: [[11, 11, 11, 11], 'Regular', 'Auto Mono', 'Normal', 'Mono'],
};
const NEW_ROLES = Object.keys(ROLES).filter((r) => !coll('Typography Role').variables.some((v) => v.name === `Size/${r}`));
const all4 = (x) => [x, x, x, x];
block('P4', 'Typography Role: Figma’s text styles, plus Display M and Display S, and H5 and H6 from its unstyled titles. Desktop is Figma’s; tablet and phone sizes are ours, approved 2026-12-03 (Figma has none). Text/Regular and Text/Small are Body S and Body XS with combos', Object.entries(ROLES).flatMap(([r, [sizes, w, lh, ls, fam]]) => [
  ['Typography Role', `Family/${r}`, 'FontFamily', all4(`→Typography Scale/Family/${fam ?? 'Base'}`)],
  ['Typography Role', `Size/${r}`, 'Size', sizes.map((n) => `→Typography Scale/Size/${n}`)],
  ['Typography Role', `Weight/${r}`, 'Number', all4(`→Typography Scale/Weight/${w}`)],
  ['Typography Role', `Line Height/${r}`, 'Number', all4(`→Typography Scale/Line Height/${lh}`)],
  ['Typography Role', `Letter Spacing/${r}`, 'Size', all4(`→Typography Scale/Letter Spacing/${ls}`)],
]));

block('P5', 'Layout: 1200px container, 12-column grid with a 20px gap, 112px section padding, 58px nav bar', [
  ['Layout', 'Section/Padding V', 'Size', [em(112), em(96), em(80), em(64)]],
  ['Layout', 'Section/Padding H', 'Size', [em(40), em(40), em(24), em(20)]],
  ['Layout', 'Container/Max Width', 'Size', all4(em(1200))],
  ['Layout', 'Container/Max Width Wide', 'Size', all4(em(1360))],
  ['Layout', 'Frame/Width', 'Size', all4(em(1440))],
  ['Layout', 'Grid/Gap', 'Size', [em(20), em(20), em(16), em(16)]],
  ['Layout', 'Nav/Height', 'Size', all4(em(107))],
  ['Layout', 'Nav/Bar Height', 'Size', all4(em(58))],
  ['Layout', 'Nav/Padding H', 'Size', [em(40), em(40), em(24), em(20)]],
  ['Layout', 'Button/Height', 'Size', all4({ value: 3.0667, unit: 'em' })],
]);

block('P6', 'Spacing and Radius: the steps Figma uses that the starter lacks', [
  ...[20, 40, 80, 112].map((n) => ['Spacing', String(n), 'Size', em(n)]),
  ...[12, 16, 20, 24].map((n) => ['Radius', String(n), 'Size', em(n)]),
]);

const SEC = '.button-color:where(.w-variant-e13de0db-430f-b667-aee3-d545b7e6faea)';
const SMALL = '.button-size:where(.w-variant-59642798-b49d-486d-53fd-1f7e1042710d)';
block('P7', 'Button: Figma’s two sizes (46 and 40px high) and the outlined Secondary. em is on the button’s own text size', [], `
.button-size { padding-right: 1.4667em; padding-left: 1.4667em; } /* 22px at 15px */
${SMALL} {
  --_typography-styles---size: var(--_typography-role---size--button-small);
  --_typography-styles---weight: var(--_typography-role---weight--button-small);
  --_typography-styles---line-height: var(--_typography-role---line-height--button-small);
  height: 3.0769em; padding-right: 1.3846em; padding-left: 1.3846em; font-size: var(--_typography-styles---size); /* 40px, 18px at 13px */
}
.button-content { white-space: nowrap; grid-row-gap: 0.5333em; grid-column-gap: 0.5333em; } /* 8px at 15px */
.button-icon { font-size: 1.0667em; } /* 16px at 15px */
${SEC} {
  background-color: var(--_colors-semantic---button--secondary-background);
  color: var(--_colors-semantic---button--secondary-text);
  border-width: 0px; padding-right: 1px; padding-left: 1px; /* Figma's stroke counts in the width, not the height */
  outline: 1px solid var(--_colors-semantic---button--secondary-border); outline-offset: -1px;
}
${SEC}:hover { background-color: var(--_colors-semantic---button--secondary-background-hover); }
${SEC}:active { box-shadow: inset 0 0 0 100em var(--_colors-semantic---button--secondary-pressed); }`);

block('P8', 'All Paragraphs tag style: Body/M, 15px. The body itself stays at 16px, the base every em is counted from', [], 'p { font-size: var(--_typography-role---size--body); letter-spacing: var(--_typography-role---letter-spacing--body); }');

block('P9', 'G | Nav W: fixed over the page at z-index 99999. Empty parts let clicks through to the page', [], '.g-nav-w { position: fixed; z-index: 99999; display: block; height: auto; padding-right: 0px; padding-left: 0px; pointer-events: none; }');

block('P10', 'Form fields: Figma’s form (45px high, 14px text, 8px corners). The label stacks its text over the field; a text area can’t be resized and grows with its text', [], `
.label { display: flex; flex-direction: column; grid-column-gap: 0.375em; grid-row-gap: 0.375em; font-weight: inherit; }
.form-field { position: relative; width: 100%; }
.form { display: flex; flex-direction: column; grid-column-gap: 1.125em; grid-row-gap: 1.125em; width: 100%; }
.form-input {
  width: 100%; height: 3.2143em; padding: 0 1em; background-color: var(--_colors-semantic---form--background);
  border-top-color: var(--_colors-semantic---form--border); border-right-color: var(--_colors-semantic---form--border); border-bottom-color: var(--_colors-semantic---form--border); border-left-color: var(--_colors-semantic---form--border);
  font-family: inherit; font-size: var(--_typography-role---size--body-small); line-height: var(--_typography-scale---line-height--auto); font-weight: var(--_typography-scale---weight--regular); letter-spacing: 0em;
  transition: border-color 200ms ease, background-color 200ms ease;
}
.form-input::placeholder { color: var(--_colors-semantic---form--placeholder); }
.form-input:hover { border-top-color: var(--_colors-semantic---form--placeholder); border-right-color: var(--_colors-semantic---form--placeholder); border-bottom-color: var(--_colors-semantic---form--placeholder); border-left-color: var(--_colors-semantic---form--placeholder); }
.form-input:focus { border-top-color: var(--_colors-semantic---form--focus); border-right-color: var(--_colors-semantic---form--focus); border-bottom-color: var(--_colors-semantic---form--focus); border-left-color: var(--_colors-semantic---form--focus); }
.form-input.is-textarea { height: auto; min-height: 8em; max-height: 22em; padding-top: 0.93em; padding-bottom: 0.93em; line-height: var(--_typography-role---line-height--body-small); resize: none; field-sizing: content; }`);

block('P11', 'G | Main: at least one full screen high, so the footer always starts below the first screen, on short pages too. lvh, so it stays below when a phone hides its address bar', [], '.g-main { min-height: 100lvh; }');

block('P12', 'G | Footer W: white, 24px around the dark footer card', [], '.g-footer-w { padding: 0 1.5em 1.5em; }\n@media screen and (max-width: 767px) { .g-footer-w { padding: 0 0.75em 0.75em; } }');

// ---- merge into a copy of the snapshot
const mv = structuredClone(V);
const renames = new Map(); // "Colors/Brand/Paper" → "Colors/Brand/White"
for (const { changes } of P) for (const [c, n, , , o] of changes) if (o?.rename) renames.set(`${c}/${n}`, `${c}/${o.rename}`);
const oldNameOf = new Map([...renames].map(([a, b]) => [b, a]));
const find = (ref) => { // → the variable's css name, by its new or old name
  const old = oldNameOf.get(ref) ?? ref;
  const [c, ...r] = old.split('/');
  return coll(c)?.variables.find((v) => v.name === r.join('/'))?.cssName ?? cssName(c, r.join('/'));
};
const list = []; // every change with old and new, for the CSS and the report
for (const { id, changes } of P) for (const [c, n, type, value, o] of changes) {
  const mc = mv.find((x) => x.collection === c);
  let v = mc.variables.find((x) => x.name === n);
  const isNew = !v;
  if (!v) mc.variables.push(v = { name: n, type, cssName: cssName(c, n) });
  const modes = Array.isArray(value) ? mc.modes : ['Base'];
  const before = isNew ? null : JSON.stringify([v.values, v.alias]);
  v.values = {}; v.alias = {};
  modes.forEach((m, i) => {
    const x = Array.isArray(value) ? value[i] : value;
    if (typeof x === 'string' && x.startsWith('→')) v.alias[m] = x.slice(1);
    else v.values[m] = x;
  });
  if (!Object.keys(v.alias).length) delete v.alias;
  if (!Object.keys(v.values).length) delete v.values;
  const after = JSON.stringify([v.values, v.alias]);
  list.push({ id, c, n, v, isNew, changed: isNew || before !== after, rename: o?.rename });
  if (o?.rename) v.name = o.rename;
}
for (const c of mv) for (const v of c.variables) for (const m of Object.keys(v.alias ?? {})) v.alias[m] = renames.get(v.alias[m]) ?? v.alias[m];
const bad = mv.flatMap((c) => c.variables.flatMap((v) => Object.values(v.alias ?? {}).filter((a) => {
  const [cc, ...r] = a.split('/');
  return !mv.find((x) => x.collection === cc)?.variables.some((x) => x.name === r.join('/'));
}).map((a) => `${c.collection}/${v.name} → ${a}`)));
if (bad.length) { console.error(`Aliases that point nowhere:\n${bad.join('\n')}`); process.exit(1); }

// Typography Styles: one new mode per new role; a class per mode.
const ts = mv.find((c) => c.collection === 'Typography Styles');
for (const r of NEW_ROLES) { ts.modes.splice(r.startsWith('Display') ? ts.modes.indexOf(r === 'Display S' ? 'Display M' : 'Display') + 1 : ts.modes.length, 0, r); for (const v of ts.variables) v.alias[r] = `Typography Role/${v.name}/${r}`; }
const PROPS = { 'font-family': 'var:Typography Styles/Family', 'font-size': 'var:Typography Styles/Size', 'line-height': 'var:Typography Styles/Line Height', 'font-weight': 'var:Typography Styles/Weight', 'letter-spacing': 'var:Typography Styles/Letter Spacing' };
const TYPE_CLASSES = [['D0 M', '.d0-m', 'Display M'], ['D0 S', '.d0-s', 'Display S'], ['Body M', '.body-m', 'Base'], ['Body XS', '.body-xs', 'Body Extra Small'], ['Button Text Small', '.button-text-small', 'Button Small'], ['Mono Text', '.mono-text', 'Mono']];
const ms = structuredClone(S);
for (const [name, selector, mode] of TYPE_CLASSES) ms.push({ name, selector, properties: { main: PROPS }, variableModes: { main: { 'Typography Styles': mode } } });
delete ms.find((x) => x.selector === 'body').properties.main['font-feature-settings'];

// ---- proposed.css
const txt = (v, m) => { const a = v.alias?.[m]; if (a) return `var(${find(a)})`; const x = v.values?.[m] ?? v.values?.Base; return x && typeof x === 'object' ? `${x.value}${x.unit}` : x; };
const quote = (v, t) => (v.type === 'FontFamily' && !String(t).startsWith('var(') ? `"${t}"` : t);
function writeCss() {
  const out = ['/* GENERATED by `pnpm proposed` from scripts/proposed.mjs: edit that file.', '   Each block is one change to approve before it is made in Webflow. */', ''];
  for (const b of P) {
    const rows = list.filter((r) => r.id === b.id && r.changed);
    const nu = rows.filter((r) => r.isNew).length;
    out.push(`/* ${b.id} · ${b.title}.`, `   ${rows.length - nu} changed, ${nu} new${list.filter((r) => r.id === b.id && r.rename).map((r) => `; rename ${r.n} to ${r.rename}`).join('')}. */`);
    const vars = list.filter((r) => r.id === b.id);
    if (vars.length) {
      out.push(':root, body {', ...vars.map(({ v }) => `  ${v.cssName}: ${quote(v, txt(v, 'Base'))};`), '}');
      const dark = vars.filter((r) => r.c === 'Colors Semantic');
      if (dark.length) out.push(`${S.filter((s) => s.variableModes?.main?.['Colors Semantic'] === 'Dark').map((s) => s.selector).join(', ')} {`, ...dark.map(({ v }) => `  ${v.cssName}: ${txt(v, 'Dark')};`), '}');
      for (const [m, px] of BP.slice(1)) {
        const per = vars.filter(({ v }) => v.alias?.[m] || v.values?.[m]);
        if (per.length) out.push(`@media screen and (max-width: ${px}px) {`, '  :root, body {', ...per.map(({ v }) => `    ${v.cssName}: ${quote(v, txt(v, m))};`), '  }', '}');
      }
    }
    if (b.css) out.push(b.css.trim());
    out.push('');
  }
  fs.writeFileSync(path.join(root, 'src/css/proposed.css'), out.join('\n'));
  const n = list.filter((r) => r.changed);
  console.log(`proposed: ${P.length} blocks · ${n.filter((r) => !r.isNew).length} variables changed · ${n.filter((r) => r.isNew).length} new · ${renames.size} renamed · ${NEW_ROLES.length} text roles and ${TYPE_CLASSES.length} text classes added`);
}

// ---- the merged copy the style guide scripts read
const tmp = path.join(root, '.proposed');
function merged() {
  fs.rmSync(tmp, { recursive: true, force: true });
  for (const d of ['src', 'design', 'partials']) fs.cpSync(path.join(root, d), path.join(tmp, d), { recursive: true });
  // pages: top-level .html files and every folder that holds a page at any depth (solutions/rental/index.html)
  const hasPage = (dir) => fs.readdirSync(dir, { withFileTypes: true }).some((x) => (x.isFile() && x.name === 'index.html') || (x.isDirectory() && hasPage(path.join(dir, x.name))));
  for (const e of fs.readdirSync(root, { withFileTypes: true })) if (e.name.endsWith('.html') || (e.isDirectory() && !e.name.startsWith('.') && !['node_modules', 'dist', 'public', 'src', 'scripts', 'webflow-snapshot', 'design', 'partials'].includes(e.name) && hasPage(path.join(root, e.name)))) fs.cpSync(path.join(root, e.name), path.join(tmp, e.name), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'webflow-snapshot'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'webflow-snapshot/variables.json'), JSON.stringify(mv, null, 1));
  fs.writeFileSync(path.join(tmp, 'webflow-snapshot/styles.json'), JSON.stringify(ms, null, 1));
}
const skill = (script) => execFileSync(process.execPath, [path.join(root, 'scripts/skill.mjs'), 'webflow-style-guide', script, '--root', tmp], { cwd: root, stdio: 'inherit' });

const cmd = process.argv[2] ?? 'css';
if (cmd !== 'check') writeCss();
if (cmd === 'guide') {
  writeDocs(root, mv);
  merged();
  skill('gen-style-guide.mjs');
  // the guide's pages (design/<slug>/index.html, marked GENERATED) and its stylesheet
  const generated = (dir) => fs.readdirSync(path.join(dir, 'design')).filter((d) => fs.existsSync(path.join(dir, 'design', d, 'index.html')) && fs.readFileSync(path.join(dir, 'design', d, 'index.html'), 'utf8').split('\n')[1]?.startsWith('<!-- GENERATED by `pnpm style-guide`')).map((d) => `design/${d}/index.html`);
  for (const f of generated(root)) if (!fs.existsSync(path.join(tmp, f))) fs.rmSync(path.join(root, f));
  for (const f of [...generated(tmp), 'src/css/style-guide.css']) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.copyFileSync(path.join(tmp, f), path.join(root, f)); }
}
if (cmd === 'check') { merged(); try { skill('check-style-guide.mjs'); } catch { process.exitCode = 1; } }
