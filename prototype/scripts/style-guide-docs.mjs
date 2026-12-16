// Writes the documentation rows of the style guide, design/style-guide/docs/
// (GENERATED: edit this file). Numbers come from the tokens, so the page
// can't say something the CSS doesn't. Run by `pnpm style-guide`.
import fs from 'node:fs';
import path from 'node:path';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const row = (name, note, demo, cls = '') => `            <div class="sg-row${cls}">
              <div class="sg-row-meta"><div class="sg-row-name">${name}</div>${note ? `<div class="sg-row-note">${note}</div>` : ''}</div>
              <div class="sg-row-demo">${demo}</div>
            </div>`;
const table = (head, rows, attrs = []) => `<div class="sg-table"><div class="sg-table-row is-head">${head.map((h, i) => `<div class="${i ? 'sg-table-cell' : 'sg-table-key'}">${h}</div>`).join('')}</div>${rows.map((r, n) => `<div class="sg-table-row"${attrs[n] ? ` ${attrs[n]}` : ''}>${r.map((c, i) => `<div class="${i ? 'sg-table-cell' : 'sg-table-key'}">${c}</div>`).join('')}</div>`).join('')}</div>`;
const copy = (v, label = v) => `<button class="sg-copy" type="button" data-copy="${esc(v)}">${esc(label)}</button>`;
const doDont = (items) => `<div class="sg-dos">${items.map(([ok, title, text, demo]) => `<div class="sg-do${ok ? '' : ' is-dont'}"><div class="sg-do-demo" data-sg-demo="true">${demo}</div><div class="sg-do-title"><div class="sg-do-mark">${icon(ok ? 'check' : 'x')}</div><div>${ok ? 'Do' : 'Don’t'}: ${title.charAt(0).toLowerCase()}${title.slice(1)}</div></div><div class="sg-do-text">${text}</div></div>`).join('')}</div>`;
const list = (items) => `<ul class="sg-list">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (hex) => { const [r, g, b] = rgb(hex).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const grade = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'Large only' : 'Fails');
const badge = (r, pair = '') => `<span class="sg-grade${r >= 4.5 ? '' : r >= 3 ? ' is-mid' : ' is-bad'}"${pair ? ` data-contrast="${pair}"` : ''}>${r.toFixed(1)} · ${grade(r)}</span>`;
const SECOND = 'w-variant-e13de0db-430f-b667-aee3-d545b7e6faea', SMALL = 'w-variant-59642798-b49d-486d-53fd-1f7e1042710d';
const icon = (n, w = 'ph') => `<div class="icon"><i class="icon-glyph ${w} ph-${n}" aria-hidden="true">&nbsp;</i></div>`;
const button = (label, { second, small, arrow, calc, force = '' } = {}) => `<a class="button${force ? ` ${force}` : ''}" href="#"${force ? ' tabindex="-1"' : ''}><div class="button-color${second ? ` ${SECOND}` : ''}"><div class="button-size${small ? ` ${SMALL}` : ''}"><div class="button-content${small ? ' is-small' : ''}">${calc ? `<div class="button-icon ${small ? 'is-calculator-small' : 'is-calculator'}">${icon('calculator', 'ph-fill')}</div>` : ''}<div>${label}</div>${arrow ? `<div class="button-icon${small ? ' is-small' : ''}">${icon('arrow-right')}</div>` : ''}</div></div></div></a>`;

export function writeDocs(root, V) {
  const own = (w) => { const d = path.join(root, '../icons', w); return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort() : []; };
  const OWN = own('regular');
  const OWN_FILL = new Set(own('fill'));
  const coll = (c) => V.find((x) => x.collection === c);
  const get = (c, n) => coll(c).variables.find((v) => v.name === n);
  const hex = (n) => get('Colors', n).values.Base;
  const px = (v) => Math.round(v.value * 16 * 100) / 100;
  const css = (c, n) => get(c, n).cssName;
  const C = (n) => css('Colors', n);
  const pairBadge = (a, b) => badge(ratio(hex(a), hex(b)), `${C(a)} ${C(b)}`);
  // A value that follows its variable: live-values.ts rewrites it.
  const live = (name, fmt, fallback, bp = 'base') => `<span data-var="${name}" data-fmt="${fmt}" data-bp="${bp}">${esc(fallback)}</span>`;
  const copyLive = (name, fmt, fallback) => `<button class="sg-copy" type="button" data-copy="${esc(fallback)}" data-var="${name}" data-fmt="${fmt}">${esc(fallback)}</button>`;
  const layout = (n, bp = 'base', i = 0) => live(css('Layout', n), 'px', `${lay(n)[i]}px`, bp);
  const lay = (n) => ['Base', 'Tablet', 'Mobile Landscape', 'Mobile'].map((m) => px(get('Layout', n).values[m]));
  const D = {};

  // ---------------------------------------------------------------- overview
  D.overview = [
    row('What is settled', 'Where each part stands today.', table(['Part', 'Status', 'Source'], [
      ['Colors, text styles, buttons', '<span class="sg-grade">Matches Figma</span>', 'Design system board'],
      ['Navbar and mega menus', '<span class="sg-grade">Built</span>', 'Figma and the project owner'],
      ['Tablet and phone sizes', '<span class="sg-grade is-mid">Proposed</span>', 'Figma has desktop only'],
      ['Hover, pressed and focus', '<span class="sg-grade is-mid">Proposed</span>', 'Figma shows the resting state'],
      ['Icons', '<span class="sg-grade is-mid">Not decided</span>', 'Phosphor here, Remix in Figma'],
      ['Forms, cards, other sections', '<span class="sg-grade is-bad">Not started</span>', 'Built with their pages'],
    ])),
    row('Always up to date', 'Colors, sizes, gaps and contrast on this page are read from the published variables.', list(['Change a variable in Webflow and publish: the numbers here change with it.', 'A variable added later shows up with a <b>New</b> mark. One that was renamed or deleted is marked too.', 'Names and sentences are typed text, so they don’t change by themselves.', 'Inside the Webflow Designer you see the last saved numbers. The published page is always current.'])),
    row('How names work', 'The same pattern everywhere, so a name can be guessed.', table(['Thing', 'Pattern', 'Example'], [
      ['Color', 'Group / Name', copy('Brand/Yellow')],
      ['Theme role', 'What it is for', copy('Text/Secondary')],
      ['Class', 'Component, then part', copy('Nav Bar')],
      ['Variant', 'Starts with Is', copy('Is Full')],
      ['Size', 'Its size at the 1440 frame', copy('Size/38')],
    ])),
    row('Where things live', 'Most changes never need code.', `<div class="sg-cards"><div class="sg-card"><div class="sg-card-title">Webflow</div><div class="sg-card-text">Layout, colors, text, components, content and states. Anyone with access can change these.</div></div><div class="sg-card"><div class="sg-card-title">Code</div><div class="sg-card-text">Behaviour only: the navbar steps, the hero’s scenes, the grid overlay. Styles stay out of it unless Webflow can’t do them.</div></div></div>`),
  ];

  // ------------------------------------------------------------------ colors
  const USE = { 'Brand/Yellow': 'Main buttons and small accents. One per screen area.', 'Brand/Ink': 'Text on light, and text on yellow.', 'Brand/Blue': 'Links, focus rings and small accents on light.', 'Brand/White': 'Page background, and text on dark.', 'Brand/Green': 'Positive status in product pictures. Not for text.', 'Neutral/Gray': 'Secondary text on white.', 'Neutral/Dark BG': 'Dark sections, the strip and the footer.', 'Neutral/Border': 'Lines and card edges on light.', 'Neutral/Surface': 'Cards, icon tiles and quiet panels.', 'Neutral/Surface Alt': 'Large quiet backgrounds behind cards.', 'Tint/Blue Tint': 'Hover on light, and information panels.', 'Tint/Yellow Tint': 'Highlights and notes.' };
  const names = Object.keys(USE);
  D.colors = [
    row('The palette', 'The 12 colors of the design. Click a value to copy it.', `<div class="sg-palette">${names.map((n) => { const h = hex(n); return `<div class="sg-tone"><div class="sg-tone-color ${`is-${n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} sg-swatch-color"></div><div class="sg-tone-name">${n.split('/')[1]}</div><div class="sg-tone-use">${USE[n]}</div><div class="sg-tone-values">${copyLive(C(n), 'hex', h.toUpperCase())}${copyLive(C(n), 'rgb', `rgb(${rgb(h).join(', ')})`)}${copy(`var(${get('Colors', n).cssName})`, 'CSS variable')}</div><div class="sg-tone-contrast"><div>On white ${pairBadge(n, 'Brand/White')}</div><div>On dark ${pairBadge(n, 'Neutral/Dark BG')}</div></div></div>`; }).join('')}</div>`, ' is-wide'),
    row('Which text on which background', 'Contrast of each pair. Normal text needs 4.5, large text needs 3.', table(['Background', 'Ink', 'White', 'Gray', 'Blue', 'Yellow'], ['Brand/White', 'Neutral/Surface', 'Neutral/Surface Alt', 'Tint/Blue Tint', 'Tint/Yellow Tint', 'Brand/Yellow', 'Brand/Blue', 'Brand/Ink', 'Neutral/Dark BG'].map((b) => [b.split('/')[1], ...['Brand/Ink', 'Brand/White', 'Neutral/Gray', 'Brand/Blue', 'Brand/Yellow'].map((t) => (t === b ? '<span class="sg-none">same</span>' : pairBadge(t, b)))])), ' is-wide'),
    row('Using color well', '', doDont([
      [true, 'Ink on yellow', `${pairBadge('Brand/Ink', 'Brand/Yellow')} Easy to read.`, button('Book a demo')],
      [false, 'White on yellow', `${pairBadge('Brand/White', 'Brand/Yellow')} Nobody can read it in the sun.`, '<div class="sg-bad-white">Book a demo</div>'],
      [true, 'One yellow button', 'The eye goes to the main action.', `${button('Book a demo')}${button('Talk to an expert', { second: true, arrow: true })}`],
      [false, 'Two yellow buttons', 'Two main actions is none.', `${button('Book a demo')}${button('Talk to an expert')}`],
    ]), ' is-wide'),
  ];

  // ------------------------------------------------------------------ themes
  const ROLE = { 'Background/Page': 'The section itself', 'Background/Surface': 'Cards and quiet panels', 'Background/Surface Alt': 'Large quiet areas', 'Background/Highlight': 'A note worth seeing', 'Background/Info': 'Neutral information', 'Background/Overlay': 'Over a picture or the page', 'Text/Primary': 'Headings and body text', 'Text/Secondary': 'Intros, captions, labels', 'Text/Accent': 'Small accents and links', 'Border/Subtle': 'Lines and card edges', 'Button/Background': 'Main button', 'Button/Text': 'Text on the main button', 'Button/Background Hover': 'Main button, hover', 'Button/Secondary Background': 'Second button', 'Button/Secondary Text': 'Text on the second button', 'Button/Secondary Border': 'Edge of the second button', 'Button/Secondary Background Hover': 'Second button, hover', 'Button/Secondary Pressed': 'Outlined button while pressed', 'Form/Focus': 'Focus ring', 'Link/Hover': 'Link, hover', 'Status/Success': 'It worked', 'Status/Warning': 'Careful', 'Status/Error': 'It failed' };
  const sample = `<div class="sg-theme-sample"><div class="label-text text-secondary">Rental management</div><div class="d3">Put every machine to work</div><p class="body-l text-secondary">Rental, service, parts and finance on one platform.</p><div class="sg-theme-actions">${button('Book a demo')}${button('Talk to an expert', { second: true, arrow: true })}</div></div>`;
  D.themes = [
    row('Same content, two themes', 'Nothing inside changes. Only the section’s theme does.', `<div class="sg-two" data-sg-demo="true"><div class="section sg-compact is-tall">${sample}</div><div class="section is-dark sg-compact is-tall">${sample}</div></div>`, ' is-wide'),
    row('What each role is for', 'Always pick a role. Pick a raw color only when no role fits.', table(['Role', 'Use it for'], coll('Colors Semantic').variables.map((v) => [v.name, ROLE[v.name] ?? '']))),
    row('Choosing a theme', '', list(['<b>Light</b> is the normal page: lists, forms, long text.', '<b>Dark</b> is for the moments that matter: the hero, AI, the calculator, the closing call to action, the footer.', 'Never two dark sections in a row, unless they are one story.', 'A picture behind text needs the dark theme and a shade, so the text keeps its contrast.'])),
  ];

  // -------------------------------------------------------------- typography
  const role = coll('Typography Role');
  const alias = (n, m = 'Base') => role.variables.find((v) => v.name === n).alias[m].split('/').pop();
  const num = (n) => get('Typography Scale', n).values.Base;
  // [shown name, role, class, what for, from]. From: Figma, or why it is new.
  const STYLES = [
    ['Display L', 'Display', '.d0', 'One big number, like the calculator’s', 'Figma: Display'],
    ['Display M', 'Display M', '.d0-m', 'A very large title on a campaign page', 'New'],
    ['Display S', 'Display S', '.d0-s', 'A large title, or a number in a row of numbers', 'New'],
    ['H1', 'H1', '.d1', 'The one big headline on a story page', 'Figma: Heading/H1'],
    ['H2', 'H2', '.d2', 'Section titles', 'Figma: Heading/H2'],
    ['H3', 'H3', '.d3', 'Hero, stats, quotes, feature titles', 'Figma: Heading/H3'],
    ['H4', 'H4', '.d4', 'Card titles, tabs, list titles', 'Figma: Heading/H4, 22px there'],
    ['H5', 'H5', '.d5', 'Titles in a list, as on Rental', 'New, from 8 titles in Figma'],
    ['H6', 'H6', '.d6', 'Small titles, as the support list on Home', 'New, from 5 titles in Figma, 17px there'],
    ['Body L', 'Body Large', '.body-l', 'Section intros', 'Figma: Body/L'],
    ['Body M', 'Body', '.body-m', 'Card text, menu items. Also every plain paragraph', 'Figma: Body/M'],
    ['Body S', 'Body Small', '.body-s', 'Nav links, short paragraphs', 'Figma: Body/S'],
    ['Body XS', 'Body Extra Small', '.body-xs', 'Captions, small notes', 'Figma: Body/XS'],
    ['Button', 'Button', '.button-size', 'Large buttons, stat labels', 'Figma: Label/L · Button L'],
    ['Button Small', 'Button Small', '.button-text-small', 'Small buttons, badges, phone', 'Figma: Label/S · Button S'],
    ['Label', 'Label', '.label-text', 'Section tags, in capitals', 'Figma: Label/Eyebrow'],
    ['Mono', 'Mono', '.mono-text', 'Slider scales, step numbers', 'Figma: Mono'],
  ];
  const COMBOS = [['', 'Medium', 'the normal weight'], ['is-regular', 'Is Regular', ''], ['is-semibold', 'Is Semibold', ''], ['is-bold', 'Is Bold', ''], ['is-one-line', 'Is One Line', 'less line height']];
  D.typography = [
    row('Two families', 'Montserrat says everything. IBM Plex Mono only counts.', `<div class="sg-two"><div class="sg-family"><div class="sg-family-glyph">Aa</div><div class="d4">Montserrat</div><div class="body-s text-secondary">Regular 400 · Medium 500 · SemiBold 600 · Bold 700</div></div><div class="sg-family"><div class="sg-family-glyph is-mono">01</div><div class="d4">IBM Plex Mono</div><div class="body-s text-secondary">Regular 400. Numbers on scales and steps.</div></div></div>`),
    row('The text styles', 'The class to use. Base size is desktop; the next table has the other screens.', table(['Style', 'Class', 'Base size', 'Weight', 'Line', 'Spacing', 'Use it for'], STYLES.map(([f, r, c, u, from]) => { const ls = num(`Letter Spacing/${alias(`Letter Spacing/${r}`)}`); const lh = num(`Line Height/${alias(`Line Height/${r}`)}`); const role1 = (k) => role.variables.find((v) => v.name === `${k}/${r}`).cssName; return [f, copy(c), live(role1('Size'), 'px', `${alias(`Size/${r}`)}px`), live(role1('Weight'), 'num', num(`Weight/${alias(`Weight/${r}`)}`)), live(role1('Line Height'), '%', `${Math.round(lh * 100)}%`), live(role1('Letter Spacing'), '%', `${Math.round(ls.value * 1000) / 10}%`), `<div>${u}<div class="sg-from">${from}</div></div>`]; })), ' is-wide'),
    row('Sizes on each screen', 'Base size is desktop. A size that changes is bold.', table(['Style', 'Base (desktop)', 'Tablet', 'Phone, sideways', 'Phone'], [['Screen width', '992px and up', '768 to 991px', '480 to 767px', 'Up to 479px'].map((x, k) => (k ? `<span class="sg-from">${x}</span>` : x)), ...STYLES.map(([f, r]) => { const v = role.variables.find((x) => x.name === `Size/${r}`).cssName; const sizes = [['Base', 'base'], ['Tablet', '991'], ['Mobile Landscape', '767'], ['Mobile', '479']].map(([m, bp]) => [alias(`Size/${r}`, m), bp]); return [f, ...sizes.map(([n, bp], k) => { const s = live(v, 'px', `${n}px`, bp); return k && n !== sizes[k - 1][0] ? `<b>${s}</b>` : s; })]; })]), ' is-wide'),
    row('Another weight', 'Text is Medium. A combo class changes the weight, or the line height of text that stays on one line.', `<div class="sg-weights">${[['body-l', 'Body L'], ['body-m', 'Body M'], ['body-s', 'Body S'], ['body-xs', 'Body XS']].map(([c, n]) => `<div class="sg-weight-row"><div class="sg-weight-key">${n}</div>${COMBOS.map(([k, label, note]) => `<div class="sg-weight"><div class="sg-weight-text"><div class="${c}${k ? ` ${k}` : ''}">Equipment</div></div><div class="sg-weight-name">${label}${note ? `, ${note}` : ''}</div></div>`).join('')}</div>`).join('')}<div class="sg-weight-row"><div class="sg-weight-key">Body S</div><div class="sg-weight is-pair"><div class="sg-weight-text"><div class="body-s is-regular is-one-line">Equipment</div></div><div class="sg-weight-name">Is Regular and Is One Line: menus, footer links, form text</div></div></div></div>`, ' is-wide'),
    row('Where two Figma styles went', 'They were the same size as a Body style, so they are a combo now.', table(['Figma', 'In Webflow', 'Used for'], [['Text/Regular', 'Body S + Is Regular + Is One Line', 'Menu labels, footer links, form text'], ['Text/Small', 'Body XS + Is One Line', 'Form labels, roles, details']])),
    row('How to use a combo', '', list(['Add it right after the text class: <b>Body S</b>, then <b>Is Bold</b>.', 'One combo on an element. The only pair is Is Regular with Is One Line, on Body S.', 'Never on an element that a component variant changes: the variant would do nothing.', 'Headings keep their weight. Pick another size instead.'])),
    row('Try a style', 'Pick a style and type over the text.', `<div class="sg-tester" data-type-test><div class="sg-tester-bar">${STYLES.filter(([, , c]) => c !== '.button-size').map(([f, , c], i) => `<button class="sg-tester-pick${i === 2 ? ' is-on' : ''}" type="button" data-type-class="${c.slice(1)}" aria-pressed="${i === 2}">${f}</button>`).join('')}</div><div class="sg-tester-text"><div class="d2" contenteditable="plaintext-only" role="textbox" aria-label="Sample text" spellcheck="false" data-type-text>Equipment rental software</div></div></div>`, ' is-wide'),
    row('How styles go together', 'A tag, a title and an intro. This is the top of almost every section.', `<div class="sg-demo is-flat" data-sg-demo="true"><div class="sg-stack"><div class="label-text text-accent">One platform</div><div class="d2">One platform for sales, service, and rental</div><p class="body-l text-secondary">We connect every part of your business so you can move faster and boost productivity.</p></div></div>`),
    row('Rules', '', list(['One H1 on a page, then H2 for sections and H3 inside them. Never skip a level to get a size: pick another size class, and the level stays.', 'Titles are sentence case, two lines at most.', 'Lines of text stay under 75 characters.', 'Text at 11px is for tags and scales only, never a sentence.', 'Never put one text class inside another: sizes multiply.'])),
  ];

  // ----------------------------------------------------------------- spacing
  const SP = { None: 'No gap', Hairline: 'Fine lines', 2: 'Between an icon and a tiny label', 4: 'Inside tags and badges', 8: 'Between buttons, icon and text', 12: 'Inside small cards and the login pill', 16: 'Between lines of a card', 20: 'The grid gap, between cards', 24: 'Inside cards', 32: 'Between a title block and its content', 40: 'Page sides on desktop', 48: 'Between blocks', 64: 'Between columns', 80: 'Between text and a picture', 96: 'Large breaks', 112: 'Above and below a section', 128: 'The largest break' };
  const RAD = { None: 'Full-width bars, the mega menu', 2: 'Tiny marks', 4: 'Checkboxes', 8: 'Icon tiles, nav links', 12: 'Cards, menu pictures', 16: 'Panels', 20: 'Large dark cards', 24: 'Extra large cards', Pill: 'Buttons, tags, the nav pill' };
  D.spacing = [
    row('What each gap is for', 'Pick by purpose, not by eye.', table(['Step', 'Size', 'Use it for'], coll('Spacing').variables.slice().sort((a, b) => px(a.values.Base) - px(b.values.Base)).map((v) => [v.name, live(v.cssName, 'px', `${px(v.values.Base)}px`), SP[v.name] ?? '']))),
    row('What each corner is for', '', table(['Step', 'Size', 'Use it for'], coll('Radius').variables.slice().sort((a, b) => px(a.values.Base) - px(b.values.Base)).map((v) => [v.name, v.name === 'Pill' ? 'Fully round' : live(v.cssName, 'px', `${px(v.values.Base)}px`), RAD[v.name] ?? '']))),
    row('The rhythm of a section', 'Space inside a section, at the 1440 frame.', `<div class="sg-rhythm"><div class="sg-rhythm-pad">${layout('Section/Padding V')} above</div><div class="sg-rhythm-body"><div class="sg-rhythm-head">Title block</div><div class="sg-rhythm-gap">Content gap</div><div class="sg-rhythm-content">Content, ${layout('Container/Max Width')} wide</div></div><div class="sg-rhythm-pad">${layout('Section/Padding V')} below</div></div>`),
  ];

  // -------------------------------------------------------------------- grid
  const gap = lay('Grid/Gap'), side = lay('Section/Padding H'), vert = lay('Section/Padding V');
  const cols = (spans) => `<div class="sg-spans">${spans.map((s) => `<div class="sg-span is-${s}">${s}</div>`).join('')}</div>`;
  const scale = (w) => { const body = (Math.max(Math.min(1440, Math.max(1200, w)), Math.min(w * 1440 / 1920, 1680)) / 1440) * 16; return [`${w}px`, `${body.toFixed(1)}px`, `${Math.round(75 * body)}px`, `${(1.25 * body).toFixed(1)}px`, `${Math.round((w - 75 * body) / 2)}px`]; };
  D.grid = [
    row('The grid', 'Press <b>Shift + G</b> on any page to see it over the design. The dashed lines are the edges of the 1440 frame.', `<div class="sg-frame-demo"><div class="g-grid-w is-still"><div class="g-grid-frame"></div><div class="g-grid">${'<div class="g-grid-col"></div>'.repeat(12)}</div></div></div>`, ' is-wide'),
    row('On each screen', '', table(['Screen', 'Columns', 'Gap', 'Page sides', 'Section top and bottom'], [['Desktop', 12], ['Tablet', 8], ['Mobile landscape', 4], ['Mobile', 4]].map(([n, c], i) => [n, c, ...['Grid/Gap', 'Section/Padding H', 'Section/Padding V'].map((k) => layout(k, ['base', '991', '767', '479'][i], i))]))),
    row('How it grows', 'Everything is measured in em, so the whole page scales together. It grows from 1200 to 1440, keeps the 1440 size on screens up to 1920 wide, then grows again on bigger screens until it reaches the 1680 size, at 2240.', table(['Screen', 'Text base', 'Container', 'Gap', 'Space at each side'], [1200, 1280, 1440, 1536, 1680, 1920, 2240, 2560].map(scale), [1200, 1280, 1440, 1536, 1680, 1920, 2240, 2560].map((w) => `data-scale="${w}"`))),
    row('Common splits', 'Numbers are columns.', `<div class="sg-stack is-full">${cols([6, 6])}${cols([4, 4, 4])}${cols([8, 4])}${cols([5, 7])}${cols([3, 3, 3, 3])}</div>`, ' is-wide'),
    row('Rules', '', list([`A section is full width. Its content sits in S Wrapper, ${layout('Container/Max Width')} at most.`, `Cards in a row use the ${layout('Grid/Gap')} gap. Text beside a picture uses ${live(css('Spacing', '80'), 'px', '80px')}, as in Figma.`, 'Only pictures, dark cards and the navbar may be wider than the container.'])),
  ];

  // ------------------------------------------------------------------- icons
  const ICONS = { Menu: ['calendar-blank', 'wrench', 'currency-circle-dollar', 'map-pin', 'shopping-cart', 'chart-bar', 'code', 'warehouse', 'storefront', 'cube', 'file-text', 'broadcast', 'book-open', 'identification-card', 'squares-four', 'users', 'user-plus', 'newspaper', 'play-circle', 'briefcase', 'calculator', 'info', 'user-check', 'envelope-simple', 'headset'], Interface: ['arrow-right', 'arrow-up-right', 'caret-down', 'x', 'list', 'check', 'plus', 'minus', 'magnifying-glass', 'user-circle', 'phone'], Equipment: ['crane', 'crane-tower', 'bulldozer', 'tractor', 'truck', 'truck-trailer', 'hard-hat', 'engine', 'gas-pump', 'hammer', 'barcode'] };
  D.icons = [
    row('How to use an icon', 'Phosphor Icons, and our own for what Phosphor lacks. Both go in the same Icon component.', list(['Type the icon’s class in the component’s Icon property: <b>ph ph-truck</b>.', 'For a filled icon type <b>ph-fill ph-truck</b>.', 'Phosphor’s names are on phosphoricons.com. Ours are below.', 'Logos of other companies are not icons: upload their own SVG.'])),
    row('Our own icons', 'Drawn on Phosphor’s grid, with its line. Click one to copy its class.', `<div class="sg-icons">${OWN.flatMap((n) => [['ph', n, ''], ...(OWN_FILL.has(n) ? [['ph-fill', n, ', filled']] : [])]).map(([w, n, s]) => `<button class="sg-icon" type="button" data-copy="${w} ph-${n}"><div class="sg-icon-glyph"><div class="icon"><i class="icon-glyph ${w} ph-${n}" aria-hidden="true">&nbsp;</i></div></div><div class="sg-icon-name">${n}${s}</div></button>`).join('')}</div>`, ' is-wide'),
    row('Beside Phosphor’s', 'Ours and Phosphor’s in one row, at three sizes.', `<div class="sg-icon-mix">${[16, 20, 32].map((s) => `<div class="sg-icon-line is-${s}">${['truck', 'forklift', 'tractor', 'excavator', 'bulldozer', 'wheel-loader', 'crane', 'boom-lift', 'hard-hat', 'scissor-lift'].map((n) => icon(n)).join('')}</div>`).join('')}</div>`),
    row('From Figma to Phosphor', 'Figma uses Remix names. These take their place.', table(['Figma (Remix)', 'On the site'], [['calculator', 'calculator'], ['check-fill', 'check'], ['checkbox-circle-fill', 'check-circle, filled'], ['play-fill', 'play, filled'], ['color-filter-fill', 'intersect-three'], ['color-filter-ai-fill', 'intersect-three-ai (ours)'], ['mic-2-ai-fill', 'microphone-ai, filled (ours)'], ['scan-2-line', 'scan'], ['user-line', 'user'], ['account-circle-fill', 'user-circle, filled'], ['phone-fill', 'phone, filled'], ['mail-unread-fill', 'envelope-simple, filled'], ['briefcase-line', 'briefcase'], ['connector-fill', 'plugs-connected, filled'], ['router-fill', 'wifi-high'], ['sketching', 'signature'], ['image-fill', 'image, filled'], ['sticky-note-fill', 'note, filled']])),
    ...Object.entries(ICONS).map(([g, l]) => row(g, 'Click one to copy what to type into the icon property.', `<div class="sg-icons">${l.map((n) => `<button class="sg-icon" type="button" data-copy="ph ph-${n}"><div class="sg-icon-glyph">${icon(n)}</div><div class="sg-icon-name">${n}</div></button>`).join('')}</div>`, ' is-wide')),
    row('Sizes', 'An icon takes the color and scale of the text around it.', table(['Where', 'Size'], [['In a small or large button', '16px, calculator 18px'], ['In the nav strip', '16 to 20px'], ['In a menu tile', '20px in a 36px tile'], ['Beside a heading', '24 or 32px']])),
  ];

  // ----------------------------------------------------------------- buttons
  const state = (label, force, o = {}) => `<div class="sg-state"><div data-sg-demo="true">${button('Book a demo', { ...o, force })}</div><div class="sg-state-name">${label}</div></div>`;
  const states = (o) => ['Rest|', 'Hover|sg-is-hover', 'Pressed|sg-is-pressed', 'Focus|sg-is-focus'].map((s) => state(...s.split('|'), o)).join('');
  D.buttons = [
    row('Anatomy', 'Three layers, so a color, a size or an icon can change alone.', `<div class="sg-anatomy">${[['Button Color', 'Fill, edge and text color'], ['Button Size', 'Height, sides and text size'], ['Button Content', 'Label and icon, 8px apart']].map(([n, t], i) => `<div class="sg-anatomy-layer is-${i + 1}"><div class="sg-anatomy-name">${n}</div><div class="sg-anatomy-text">${t}</div></div>`).join('')}</div>`),
    row('Every state', 'Rest, hover, pressed and keyboard focus. There is no disabled look.', `<div class="sg-states">${states({})}</div><div class="sg-states">${states({ second: true, arrow: true })}</div><div class="section is-dark sg-compact"><div class="sg-states">${states({})}</div><div class="sg-states">${states({ second: true, arrow: true })}</div></div>`, ' is-wide'),
    row('Sizes', '', table(['Size', 'Height', 'Sides', 'Text', 'Use it in'], [['Large', '46px', '22px', '15px SemiBold', 'Hero and sections'], ['Small', '40px', '18px', '13px SemiBold', 'Navbar and menus']])),
    row('Which one', '', table(['Button', 'Use it for', 'How many'], [['Primary', 'The one thing we want people to do', 'One per area'], ['Secondary with arrow', 'The next best thing', 'One, beside the primary'], ['Secondary with calculator', 'Opening the ROI calculator', 'One'], ['Text link', 'Going somewhere inside a sentence', 'Any']])),
    row('Writing a button', '', doDont([[true, 'Say what happens', 'Starts with a verb, two to four words.', button('Book a demo')], [false, 'Say nothing', 'People should know before they click.', button('Click here')]]), ' is-wide'),
  ];

  // ------------------------------------------------------------------- forms
  D.forms = [row('How these work', 'Every element is ours, drawn over a normal field.', list(['Editors set names, options and “required” in Webflow’s own field settings. Nothing here needs code.', 'Every field has a visible label above it.', 'An error says what to fix, under the field, not only in red.', 'The keyboard works everywhere: arrows, letters, Enter and Escape.', 'On phones a select opens the phone’s own list, which is easier to use there.', 'You can use every field below. Sending is switched off.']))];

  // -------------------------------------------------------------- components
  const frame = (src, title, cls = '') => `<div class="sg-live-w${cls}" data-live><iframe class="sg-live" src="${src}" title="${title}" loading="lazy" tabindex="-1"></iframe><button class="sg-live-start" type="button" data-live-start>Click to try it</button><button class="sg-live-stop" type="button" data-live-stop>Done</button></div>`;
  const assetBar = (f, n) => `<div class="sg-asset-bar"><div class="sg-asset-group"><div class="sg-asset-label">Copy</div><button class="sg-copy" type="button" data-copy-file="/images/brand/${f}.svg" aria-label="Copy the SVG: ${n}">SVG</button><button class="sg-copy" type="button" data-copy-file="/images/brand/${f}.png" aria-label="Copy the PNG: ${n}">PNG</button></div><div class="sg-asset-group"><div class="sg-asset-label">Download</div>${['svg', 'webp', 'png'].map((e) => `<a class="sg-copy" href="/images/brand/${f}.${e}" download="texada-${f}.${e}" aria-label="Download the ${e === 'webp' ? 'WebP' : e.toUpperCase()}: ${n}">${e === 'webp' ? 'WebP' : e.toUpperCase()}</a>`).join('')}</div></div>`;
  // The real footer, without its id (the page has one already).
  const footerFile = fs.readFileSync(path.join(root, 'partials/footer.html'), 'utf8');
  const footerHtml = (c) => footerFile.slice(footerFile.indexOf('<div class="g-footer-w"'), footerFile.indexOf('<!-- G | Grid W')).replace('class="g-footer-w"', `class="g-footer-w${c}"`).replace(' id="contact"', '').replace(/<(\/?)footer/g, '<$1div').replace(/<nav class="footer-columns" aria-label="Footer">/g, '<div class="footer-columns">').replace(/<\/nav>/g, '</div>').trim();
  D.components = [
    row('Logo', 'An SVG, so it is sharp at any size. Two versions, by what is behind it. The PNG and WebP are 4800 × 800 with a clear background.', `<div class="sg-two">${[['logo-on-light', '', 'Texada logo for light backgrounds'], ['logo-on-dark', ' is-dark', 'Texada logo for dark backgrounds']].map(([f, c, n]) => `<div class="sg-asset"><div class="sg-logo${c}"><img src="/images/${f}.svg" alt="${n}" width="1200" height="200"></div>${assetBar(f, n)}</div>`).join('')}</div>`, ' is-wide'),
    row('Favicon and webclip', 'The small icon in a browser tab (PNG and WebP: 512px), and the icon on a phone’s home screen (1024px). The site uses the dark webclip.', `<div class="sg-brand-icons">${[['favicon-light', '', 'Favicon, light', 32], ['favicon-dark', ' is-dark', 'Favicon, dark', 32], ['webclip-light', ' is-clip', 'Webclip, light', 96], ['webclip-dark', ' is-clip', 'Webclip, dark', 96]].map(([f, c, n, s]) => `<div class="sg-asset"><div class="sg-brand-box${c}"><img src="/images/brand/${f}.svg" alt="" width="${s}" height="${s}"></div><div class="sg-asset-name">${n}</div>${assetBar(f, n)}</div>`).join('')}</div>`, ' is-wide'),
    row('Footer', 'One component with two variants. <b>Base</b> has no space above its card. <b>Top Space</b> has as much above it as beside it: use it when the section above would touch the card.', `<div class="sg-footers">${[['', 'Base'], [' is-top-space', 'Top Space']].map(([c, n]) => `<div class="sg-footer-block"><div class="sg-asset-name">${n}</div><div class="sg-footer-frame" data-sg-demo="true"><div class="sg-footer-above">The section above</div>${footerHtml(c)}</div></div>`).join('')}</div>`, ' is-wide'),
    row('Navbar', 'Click the frame, then scroll inside it and open a menu. Press <b>Done</b> or click outside to stop.', frame('/?embed=1', 'The navbar on Home'), ' is-wide'),
    row('Navbar: the four states', '', table(['State', 'When', 'What it looks like'], [['Pill', 'First half screen of a page with a dark hero', '1182 × 58px, Figma’s 22px blur, white text, 20px below the strip'], ['Full width', 'After half a screen, or on a page with no hero', 'White bar, 60px, content in the 1200px container'], ['Menu open', 'A menu was clicked', 'Full width, with the menu under it and the page dimmed'], ['Small screens', '991px and narrower', 'Logo, Book a demo and one menu button']])),
    row('Navbar: opening and closing', 'Two steps each way, so it never jumps.', `<div class="sg-steps"><div class="sg-step"><div class="sg-step-n">1</div><div>The pill grows to full width<div class="sg-step-time">400 ms</div></div></div><div class="sg-step"><div class="sg-step-n">2</div><div>The menu slides open<div class="sg-step-time">350 ms</div></div></div><div class="sg-step"><div class="sg-step-n">3</div><div>Closing: the menu slides shut<div class="sg-step-time">350 ms</div></div></div><div class="sg-step"><div class="sg-step-n">4</div><div>Back to a pill, if still at the top<div class="sg-step-time">400 ms</div></div></div></div>`),
    row('Navbar: rules', '', list(['It is fixed, with z-index 99999 on <b>G | Nav W</b>.', 'The strip hides when scrolling down and returns when scrolling up.', 'While a menu is open the page doesn’t scroll. A click on the dimmed page closes it.', 'Other menus open in place: no closing in between.'])),
    row('Navbar: keyboard', '', table(['Key', 'Does'], [['Tab', 'Moves through the bar and the open menu'], ['Enter or Space', 'Opens or closes a menu'], ['Down arrow', 'Goes into the open menu'], ['Escape', 'Closes the menu and returns to its button'], ['Tab past the end', 'Closes the menu']])),
    row('Navbar on a phone', 'The same menu, folded into sections.', frame('/?embed=1', 'The navbar on a phone', ' is-phone')),
  ];

  // ------------------------------------------------------------------ motion
  const mo = [['Bar and menu steps', '400 ms and 350 ms', 'cubic-bezier(0.4, 0, 0.2, 1)', 'is-bar'], ['Fades', '250 to 300 ms', 'ease', 'is-fade'], ['Hover colors', '200 ms', 'ease', 'is-hover']];
  D.motion = [
    row('Timing', 'Press play to see each one.', `<div class="sg-motions">${mo.map(([n, d, e, c]) => `<div class="sg-motion"><div class="sg-motion-track"><div class="sg-motion-dot ${c}"></div></div><div class="sg-motion-name">${n}</div><div class="sg-motion-text">${d} · ${e}</div><button class="sg-play" type="button" data-play>Play</button></div>`).join('')}</div>`, ' is-wide'),
    row('Rules', '', list(['Motion explains what changed. If it explains nothing, it goes.', 'Nothing moves for longer than half a second.', 'A click always wins over a running animation.', 'With “reduce motion” on, everything changes at once and looks the same at the end.'])),
  ];

  // ----------------------------------------------------------- accessibility
  D.accessibility = [
    row('Every page must pass', '', list(['Contrast: 4.5 for text, 3 for large text and icons.', 'Everything works with the keyboard, and focus is always visible.', 'Buttons and links are at least 24px, and 40px in the navbar.', 'One H1, no skipped heading levels.', 'Pictures that say something have a description. Decoration has an empty one.', 'Motion respects the visitor’s setting.'])),
    row('Focus ring', 'Tab into the buttons to see it.', `<div class="sg-two" data-sg-demo="true"><div class="section sg-compact">${button('On light')}${button('Second', { second: true })}</div><div class="section is-dark sg-compact">${button('On dark')}${button('Second', { second: true })}</div></div>`),
    row('Known problems in the design', 'To settle with the designer.', table(['Where', 'Contrast', 'What we did'], [['Gray text on Surface', pairBadge('Neutral/Gray', 'Neutral/Surface'), 'Use Gray on white, Ink on Surface'], ['Gray “Call” on the dark strip', pairBadge('Neutral/Gray', 'Neutral/Dark BG'), 'Lighter gray'], ['Green as text on white', pairBadge('Brand/Green', 'Brand/White'), 'Use Status/Success'], ['Yellow as text on white', pairBadge('Brand/Yellow', 'Brand/White'), 'Never']])),
  ];

  // ----------------------------------------------------------------- editing
  D.editing = [
    row('What you can change', 'Without touching the design.', table(['You want to', 'Do this'], [['Change words, a link or a picture', 'Click it on the page and edit its property'], ['Show or hide a part', 'Flip its switch in the component’s properties'], ['Make a section dark or light', 'Choose its theme'], ['Change an icon', 'Type its name into the icon property'], ['Add a blog post', 'Add it in the CMS'], ['Show the newest blog posts', 'Put Latest Posts in the Cards slot of the Resources section. It updates itself when a post is published'], ['Pick which resources to show', 'Empty the Cards slot, add three cards from the Resource Cards group, and choose the item in each one'], ['Give a resource card a better photo', 'Add a Card Photo to the webinar, e-book, white paper or infographic in the CMS. Without one, the card shows the Cover Image'], ['Show a quote on Home', 'In the CMS, type #home in the quote’s Show On. The Testimonials section on Home shows the quotes whose Show On is exactly #home, in their Order. One tag per quote: Show On #home #about would match neither page'], ['Make a plain text page, like a policy or terms', 'Add Legal Title and Legal Text, then paste the text. Make each section’s title a Heading 2: the contents list fills itself'], ['Make a short text page without a contents list', 'Set the variant of Legal Text to No Contents'], ['Put a title and buttons in the middle of the screen', 'Set the variant of Legal Title to Center, turn on Show Buttons and add buttons in its slot'], ['Open a product page with a centred paragraph', 'Add Intro Text. Turn on Show Tag or Show Title when it needs them'], ['Put a small label above a row’s title', 'Turn on Show Tag in the Text Feature Row and type the label'], ['Show a YouTube video in a row instead of a picture', 'Set the variant of Text Feature Row to Video and paste the video’s ID (the part after v= in its address)'], ['Keep the picture in view beside a long text', 'Set the variant of Text Feature Row to Sticky Picture'], ['Use lists, bold words or links in a tab', 'Type them in the Tab Panel’s Text, as in any rich text'], ['Put tabs on the dark panel', 'Set the Tabs section’s theme to Dark and each Tab Panel’s variant to White'], ['Show four resource cards in a row, with no button', 'Set the variant of Resources to Four, then pick four cards from the Resource Cards group']])),
    row('Make a new page', 'This is the goal of the build. It works once the components are in Webflow.', `<div class="sg-steps">${['Start from a page template', 'Add sections from the component list', 'Fill in the words, links and pictures', 'Choose the theme of each section', 'Check it on a phone, then publish'].map((t, i) => `<div class="sg-step"><div class="sg-step-n">${i + 1}</div><div>${t}</div></div>`).join('')}</div>`, ' is-wide'),
    row('Please don’t', '', list(['Don’t set a color, size or gap by hand. Ask for a variant.', 'Don’t copy a component’s insides. Insert the component.', 'Don’t upload a picture smaller than twice the size it is shown.'])),
  ];

  const dir = path.join(root, 'design/style-guide/docs');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [id, rows] of Object.entries(D)) fs.writeFileSync(path.join(dir, `${id}.html`), `<!-- GENERATED by scripts/style-guide-docs.mjs -->\n${rows.join('\n')}\n`);
  console.log(`docs: ${Object.values(D).flat().length} rows in ${Object.keys(D).length} sections`);
}
