// Service & Parts drawings, group C (see service-2259.mjs): the Preventive
// Maintenance row, the Machine history and Photos tabs, the AI damage card
// and the four Feature Cards. Numbers are Figma's (2259:6719), measured on
// 4x exports of each screen.
import { INK, GREY, BLUE, YEL, GREEN, LINE, TINT, CREAM, textWidth } from './lib.mjs';
import { MUTED, BAR, LINK, money, ease } from './rental-2279.mjs';

const RED = '#e5484d';
// The size at which a string is as wide as Figma draws it.
const fit = (str, w, wt = 500, ls = 0) => w / textWidth(str, 1, wt, ls);

export default function (make, { scan, inventory, win, warn, dmgRow, mid }) {
  // A text whose middle is at cy.
  const T = (d, x, cy, str, size, wt = 500, col = INK, o = {}) => d.t(x, mid(cy, size), str, size, wt, col, o);
  // The same, sized to Figma's width for it.
  const W = (d, x, cy, str, w, wt = 500, col = INK, o = {}) => T(d, x, cy, str, fit(str, w, wt, o.ls ?? 0), wt, col, o);
  // A window with a grey bar and three dots (Figma's "Window bar").
  const wnd = (d, x, y, w, h, body, o = {}) => {
    const bh = o.bar ?? 22, rx = o.rx ?? 10;
    return d.at(x, y, d.card(0, 0, w, h, rx, { s: LINE, sh: o.sh ?? [10, 30, 0.16] })
      + d.clip(d.r(0, 0, w, h, '#000', { rx }), (bh ? d.r(0, 0, w, bh, '#eff1f3') + [13, 23, 33].map((cx) => d.c(cx, bh / 2, 3, '#dfe2e6')).join('') : '') + body));
  };

  /* ---------------------------------------------- Preventive Maintenance row (2566:124753) */
  // The customer portal of a rental shop: Equipment Details and the unit's
  // work order history. Laid out in the screenshot's own pixels and scaled
  // to Figma's window (641 x 378), which runs past the picture on the right.
  make('v13-equipment-portal', 'Service', 'Customer portal: equipment details', '2566:124753', 560, 560, { crop: true, T: 8.5, alt: 'A customer portal’s Equipment Details for a 2-ton sheepsfoot roller, with three work orders in its history' }, (d) => {
    const k = 641 / 1958, NAVY = '#0c2d48', SEP = '#25465f', BG = '#f5f6f8', TEAL = '#40c1ac', BTN = '#3ba3dc', DK = '#333a40', VAL = '#555d66';
    const caret = (x, y, c = '#9fb0bf') => d.p(`M${x - 5} ${y - 2.5}l5 5l5-5Z`, { f: c });
    const wrench = (x, y, c = '#fff') => d.p(`M${x + 18} ${y - 13}a8 8 0 0 0 -10.5 9.8l-11 11a3 3 0 0 0 4.2 4.2l11-11a8 8 0 0 0 9.8-10.5l-5 5l-4-1l-1-4Z`, { f: c });
    const SIDE = [
      [385, 'Dashboard', (x, y) => d.r(x - 12, y - 12, 10, 14, '#fff') + d.r(x + 1, y - 12, 10, 8, '#fff') + d.r(x - 12, y + 5, 10, 8, '#fff') + d.r(x + 1, y - 1, 10, 14, '#fff'), 110],
      [458, 'Rentals', (x, y) => wrench(x - 14, y + 2), 75],
      [531, 'Invoices', (x, y) => d.p(`M${x - 10} ${y - 14}h12l8 8v20h-20Z`, { f: '#fff' }) + d.p(`M${x - 5} ${y + 1}h10M${x - 5} ${y + 6}h10`, { s: NAVY, sw: 2.2 }), 82],
      [603, 'Services', (x, y) => wrench(x - 14, y + 2), 83],
      [676, 'Equipments', (x, y) => wrench(x - 14, y + 2, TEAL), 123, TEAL],
      [821, 'Orders', (x, y) => d.p(`M${x - 14} ${y - 12}h5l4 16h16l4-11h-22`, { s: '#fff', sw: 3 }) + d.c(x - 2, y + 10, 2.6, '#fff') + d.c(x + 9, y + 10, 2.6, '#fff'), 69],
      [894, 'Tickets', (x, y) => d.p(`M${x - 14} ${y - 12}h18v13h-12l-6 5Z`, { f: '#fff' }) + d.p(`M${x + 7} ${y - 6}h7v17l-5-4h-11v-4`, { f: '#fff' }), 72],
    ];
    const NAV = [['Rent', 231, 52], ['Buy', 340, 43], ['Contact Us', 439, 119, 582], ['About Us', 628, 101, 753], ['Services', 799, 90, 913], ['Client Login', 960, 130]];
    const F = [
      [497, 'Equipment #:', 138, 799, 'C-0000000086', 131], [497, 'Customer Equipment ID:', 250, 799, '14-4930249', 108], [497, 'Equipment Description:', 241, 799, '2-Ton Sheepsfoot Roller', 218], [497, 'Serial #:', 81, 799, 'FG-29573128402', 154], [497, 'Model:', 68, 799, 'M-6704', 69],
      [1101, 'Manufacturer', 138, 1403, 'GENIE', 57], [1101, 'Purchase Date:', 153, 1403, 'Mar 13, 2024', 120], [1101, 'Warranty Expiration Date:', 260, 1403, 'Mar 13, 2027', 120], [1101, 'Extended Warranty:', 200, 1403, 'No', 27],
    ];
    const FY = [473, 515, 557, 599, 641];
    const COLS = [['Work Order #', 538, 139], ['Date', 722, 48], ['Address', 867, 84], ['Asset Number', 1277, 146], ['Division', 1485, 83], ['Location', 1617, 89], ['Meter Reading', 1751, 151], ['Parts', 1962, 54]];
    const ROWS = [['3765', '2024-03-18', '201'], ['3910', '2025-01-04', '303'], ['4093', '2025-09-05', '423']];
    const row = (y, [wo, date, meter]) => [[538, wo, wo.length * 10.4], [722, date, 107], [868, '400 QUEENSWAY 400 QUEENSWAY...', 372], [1278, 'C-0000000086', 150], [1487, '1', 8], [1619, '4', 12], [1752, meter, 34], [1962, '14-4930249', 113]]
      .map(([x, s, w]) => W(d, x, y, s, w, 400, '#4b5259')).join('');
    const c = d.r(0, 0, 2400, 1300, '#fff')
      // logo and the user's circle
      + d.r(222, 163, 243, 89, '#f6f6f6') + d.p('M228 222h60l10-8V198l22-28l12 6l-8 44', { s: '#111', sw: 7 }) + d.r(230, 202, 48, 18, '#111', { rx: 3 }) + d.r(224, 228, 76, 19, 'none', { rx: 9.5, s: '#111', sw: 6 })
      + [242, 260, 278].map((x) => d.c(x, 237.5, 4, '#111')).join('')
      + ['THE', 'RENTAL', 'SHOP'].map((s, i) => W(d, 336, 180 + i * 29, s, [62, 127, 92][i], 800, '#111')).join('')
      + d.c(2090, 209, 20, '#555') + d.c(2090, 202, 7, '#fff') + d.p('M2076 222c3-7 8-9 14-9s11 2 14 9', { f: '#fff' })
      // top nav
      + d.r(0, 262, 2400, 69, NAVY) + [311, 410, 599, 771, 931, 1118].map((x) => d.p(`M${x} 262V331`, { s: SEP, sw: 2 })).join('')
      + NAV.map(([l, x, w, cx]) => W(d, x, 296, l, w, 600, '#fff') + (cx ? caret(cx, 296) : '')).join('')
      + d.p('M1925 285c2 9 9 17 18 19l4-5c1-1 2-1 3 0l6 3c1 1 1 2 1 3l-2 6c-20 1-36-15-35-35l6-2c1 0 2 0 3 1l3 6c1 1 1 2 0 3Z', { f: '#fff' }) + W(d, 1975, 296, '905-123-1234', 152, 700, '#fff')
      // side bar
      + d.r(0, 331, 455, 1000, NAVY)
      + SIDE.map(([y, l, icon, w, col = '#fff']) => icon(237, y) + W(d, 268, y, l, w, 600, col)).join('')
      + W(d, 268, 720, 'Equipment List', 152, 500, '#fff') + W(d, 268, 756, 'Add Equipment', 158, 500, '#fff')
      // content
      + d.r(455, 331, 2000, 1000, BG)
      + W(d, 497, 381, 'Equipment Details / #C-0000000086', 593, 700, DK)
      + d.a('pop', 0.9, 0.45, d.r(1403, 355, 195, 52, BTN, { rx: 4 }) + W(d, 1421, 381, 'Edit Equipment', 159, 600, '#fff'), { by: 0.85 })
      + W(d, 1880, 374, 'Active', 62, 500, DK) + d.r(2057, 361, 70, 34, BTN, { rx: 17 }) + d.c(2110, 378, 12, '#fff')
      + F.map(([lx, l, lw, vx, v, vw], i) => d.a('up', 0.6 + (i % 5) * 0.12 + (i > 4 ? 0.2 : 0), 0.5, W(d, lx, FY[i % 5], l, lw, 600, DK) + W(d, vx, FY[i % 5], v, vw, 400, VAL), { by: 10 })).join('')
      // work order history
      + d.r(497, 697, 285, 61, '#fff') + W(d, 518, 728, 'WORK ORDER HISTORY', 244, 700, '#6b7177')
      + d.r(497, 757, 1653, 540, '#fff') + d.r(520, 781, 289, 52, '#fff', { rx: 3, s: '#d9dde1', sw: 2 }) + d.c(544, 804, 8, 'none', { s: '#444', sw: 3 }) + d.p('M550 810l7 7', { s: '#444', sw: 3 })
      + W(d, 570, 807, 'Search...', 78, 400, '#8a9096')
      + d.r(1778, 786, 262, 56, '#fff', { rx: 3 }) + d.p('M1792 815c6-8 12-11 13-11s7 3 13 11c-6 8-12 11-13 11s-7-3-13-11Z', { f: '#333' }) + d.c(1805, 815, 4, '#fff')
      + W(d, 1832, 802, 'Default View', 100, 400, '#8a9096') + W(d, 1832, 823, '(None Selected)', 160, 500, '#555') + caret(2025, 814, '#888')
      + d.p('M2064 801h14l7 7v20h-21v-9M2060 815h15m-5-5l5 5l-5 5', { s: '#333', sw: 2.2 }) + caret(2107, 814, '#888')
      + d.r(520, 847, 1574, 410, '#fff', { s: '#d9dde1', sw: 2 }) + d.r(2094, 847, 34, 410, '#f3f4f6', { s: '#d9dde1', sw: 2 })
      + `<g transform="translate(2100 918) rotate(90)">${W(d, 0, -8, 'Columns', 88, 500, '#9aa0a6')}</g><g transform="translate(2100 1132) rotate(90)">${W(d, 0, -8, 'Filters', 62, 500, '#9aa0a6')}</g>`
      + COLS.map(([l, x, w]) => W(d, x, 887, l, w, 700, DK)).join('')
      + [701, 846, 1255, 1463, 1595, 1729, 1940].map((x) => d.p(`M${x} 870V905`, { s: '#dde1e5', sw: 2 })).join('')
      + d.p('M520 925H2094', { s: '#d9dde1', sw: 2 })
      + d.only(3.4, 7.8, d.r(521, 1040, 1572, 54, YEL, { 'fill-opacity': 0.16 }))
      + ROWS.map((r, i) => d.a('up', 1.8 + i * 0.35, 0.55, row(955 + i * 56, r) + d.p(`M520 ${982 + i * 56}H2094`, { s: '#e6e9ed', sw: 2 }), { by: 16 })).join('');
    d.add(d.a('up', 0.1, 0.8, d.card(59, 91, 641, 378, 13, { sh: [16, 44, 0.22] }) + d.at(59, 91, d.clip(d.r(0, 0, 1958, 1156, '#000', { rx: 40 }), d.at(-207, -121, c)), k), { by: 24 }));
  });

  /* ---------------------------------------------- Tabs */
  // Machine history: the unit's repair history, one line (2417:3557).
  make('v14-repair-history', 'Service', 'Repair history window', '2417:3557', 520, 360, { T: 7, alt: 'A unit’s repair history: multiple maintenance on 2026-09-01, work order 1974' }, (d) => {
    const H = [['DATE', 12.5], ['TYPE', 106.5], ['REPAIR CODE', 258.75], ['WORK ORDER', 357.75]];
    const body = d.r(0, 22, 440, 23.5, '#f3f4f6') + d.p('M0 45.5H440', { s: LINE, sw: 0.6 }) + T(d, 7.75, 33.75, 'REPAIR HISTORY', 6.42, 700, '#2b333b', { ls: 0.1 })
      + d.r(8, 52.5, 440, 13, '#f2f3f5') + H.map(([l, x]) => T(d, x, 58.75, l, 5, 600, MUTED, { ls: 0.06 })).join('')
      + d.only(2.6, 6.5, d.r(8, 66, 432, 13, CREAM))
      + d.a('up', 1.2, 0.5, T(d, 12.5, 72.25, '2026-09-01', 6.08, 'mono', MUTED) + T(d, 106.5, 72.25, 'MULTIPLE MAINT.', 7.27, 400, MUTED) + T(d, 258.75, 72.25, '—', 7.3, 400, MUTED)
        + d.count(1.4, 1, ease(1974, 8).map(Math.round), (n) => T(d, 357.75, 72.25, String(n), 7.3, 400, MUTED)), { by: 5 });
    d.add(d.a('up', 0.1, 0.8, wnd(d, 40, 138, 440, 85, body), { by: 20 }));
  });

  // Photos: the return inspection card, check-out against check-in (2424:3544).
  // Home's card (h5) with the red "New damage flagged" of the Service page.
  make('v15-photos', 'Service', 'Return inspection photos', '2424:3544', 520, 360, { T: 7.5, alt: 'New damage flagged: check-out and check-in photos side by side, the damage boxed in red' }, (d) => {
    const ph = [194.3, 80, 158.2, 122.2], DR = '#a11d2b';
    const tri = (x, y, w) => d.p(`M${x + w / 2} ${y}L${x + w} ${y + w * 0.885}H${x}Z`, { s: RED, sw: 2.6 }) + d.p(`M${x + w / 2} ${y + w * 0.33}v${w * 0.24}M${x + w / 2} ${y + w * 0.715}v.01`, { s: RED, sw: 2.6 });
    const card = d.card(0, 0, 376, 321, 10, { s: LINE, sw: 1.6, sh: [12.5, 37, 0.1] })
      + d.a('up', 0.3, 0.6, d.img('excavator.webp', 23.5, 80, 158.2, 122.2, 9.4) + d.t(23.5, 211.6, 'Check-out', 17.2, 500, GREY)) + d.a('up', 0.6, 0.6, d.img('excavator.webp', ...ph, 9.4) + d.t(194.3, 211.6, 'Check-in', 17.2, 500, GREY))
      + scan(d, 272.6, 127, 53.3, 40.7, 2.2, { sw: 3, rx: 4.7, photo: ph, c: RED, fo: 0 })
      + d.a('right', 2.6, 0.6, d.r(23.5, 23.5, 278.7, 37.7, '#fde7e9', { rx: 19 }) + d.loop('pulse', 1.6, tri(38.6, 33, 19)) + d.t(69.2, 30.4, 'New damage flagged', 19.4, 600, DR))
      + d.r(23.5, 251.4, 133.2, 42.9, INK, { rx: 9.4 }) + d.t(37.6, 262.4, 'Bill damage', 17, 600, '#fff') + d.r(166.1, 251.4, 190.3, 42.9, '#fff', { rx: 9.4, s: LINE, sw: 1.6 }) + d.t(181.8, 262.4, 'Create work order', 17, 600)
      + d.only(3.9, 4.35, d.r(23.5, 251.4, 133.2, 42.9, '#fff', { rx: 9.4, 'fill-opacity': 0.25 }));
    d.add(d.at(16, 135, card, 236 / 376));
  });

  /* ---------------------------------------------- AI Damage Detection card (2259:7420) */
  // Rental's damage stack (r8), at its place on this card's photo. The media
  // box is 538 x 257 (both AI cards share it); Figma's frame is 532 wide, so
  // the stack moves right with the photo, 538 / 532.
  make('v16-ai-damage', 'Service', 'Damage detection card', '2259:7420', 538, 257, { T: 7.5, alt: 'New damage flagged in under 3 minutes on a check-in photo; 5% more damage found' }, (d) => {
    const P = [175.2, 136.3, 127.9, 63.3];
    const card = d.r(166.7, 127.8, 145, 119, '#fff', { rx: 6, s: '#dfe2e6', sw: 0.66, filter: d.shadow(8, 26, 0.18, '#272f36', [166.7, 127.8, 145, 119]) })
      + d.img('damage-telehandler.webp', ...P, 4.1)
      + scan(d, 244.4, 159.4, 39.5, 27.7, 1.6, { photo: P, rx: 1, sw: 0.6 })
      + d.a('pop', 2.1, 0.45, d.r(243.8, 145.6, 30.9, 9.6, YEL, { rx: 2.6 }) + d.t(259.25, 146.9, '< 3 min', 5.93, 700, INK, { a: 'm' }), { by: 0.5 })
      + d.a('up', 2.4, 0.5, d.r(175.2, 206.2, 14.5, 14.5, TINT, { rx: 3.1 }) + d.loop('pulse', 1.6, warn(d, 179.6, 210.9, 5.8, 0.65)) + d.t(196.3, 209, 'New damage flagged', 7.58, 600), { by: 4 })
      + d.a('up', 2.6, 0.5, d.t(175.2, 226.5, 'More damage found', 5.73, 500) + d.r(282.1, 223.1, 21, 13.8, TINT, { rx: 2.4 })
        + d.count(2.7, 0.9, [0, 1, 2, 3, 4, 5], (n) => d.t(292.6, 225.5, `+${n}%`, 7.25, 700, BLUE, { a: 'm' })), { by: 4 });
    d.add(d.at(371 * 538 / 532 - 166.7 - 2, 122 - 127.8 - 12, d.a('up', 0.1, 0.7, dmgRow(d, 178.5, 117, 122.8, 25.6, 0.91) + dmgRow(d, 171.9, 122.2, 135.9, 28.4, 1.09) + card, { by: 10 })));
  });

  /* ---------------------------------------------- Feature Cards (2259:7051, 7076, 7103, 7128) */
  // Each canvas is the card from y 215 to its foot (460), so the page puts it
  // at the card's bottom: a chip, a screen under it, and the white fade of
  // Figma's Rectangle 18059 over the screen's foot.
  const cardFor = (page) => (id, name, figma, alt, fade, body) => make(id, page, name, figma, 285, 245, { T: 7.5, alt }, (d) => {
    const [a, b] = fade;
    const m = d.r(-40, 0, 365, a, '#fff') + d.r(-40, a, 365, b - a, d.grad([[0, '#fff', 1], [1, '#fff', 0]]));
    d.add(d.mask(m, body(d)));
  });
  const card = cardFor('Service');
  // A chip: an icon tile, a title, a caption (one or two lines) and a status pill.
  const GR = '#1d7a4a';
  // o.tone: the pill's colours (green by default); o.tile: the icon tile's colour.
  const TONE = { green: ['#ddf2e6', '#2eb36b', GR], yellow: ['#fdf3d4', YEL, INK], blue: ['#e3edf8', '#0c3b66', '#0c3b66'] };
  const chip = (d, x, y, h, icon, title, sub, pill, pw, at, o = {}) => {
    const ty = pill ? 12.5 : 16, [pbg, pdot, pfg] = TONE[o.tone ?? 'green'];
    return d.a('up', at, 0.6, d.card(x, y, 237, h, 12, { s: '#e4e7eb', sw: 1, sh: [10, 28, 0.1] })
      + d.r(x + 12.5, y + ty, 32, 32, o.tile ?? TINT, { rx: 8 }) + d.at(x + 28.5, y + ty + 16, icon)
      + T(d, x + 54, y + (pill ? 21.75 : 20), title, 11.95, 600)
      + sub.map((s, i) => T(d, x + 54, y + (pill ? 37.5 : 35.5) + i * 10.25, s, 8.49, 500, GREY, { ls: 0.06 })).join('')
      + (pill ? d.a('right', at + 1, 0.5, d.r(x + 12.5, y + 52.5, pw, 20, pbg, { rx: 10 }) + d.loop('blink', 1.8, d.c(x + 23, y + 62.5, 3, pdot)) + T(d, x + 31.25, y + 62.5, pill, 9.95, 600, pfg), { by: 12 }) : ''), { by: 14 });
  };
  const S = { s: BLUE, sw: 2.2 };
  const ICON = {
    history: (d) => d.p('M-6.2-3.6A7.2 7.2 0 1 1 -7.2 0.4', S) + d.p('M-8.2-7.4l1.8 4.2l4.3-1.6', S) + d.p('M0-3.6V0.3l2.8 2', S),
    box: (d) => d.p('M0-7.6L6.6-3.8V3.8L0 7.6L-6.6 3.8V-3.8Z', S) + d.p('M-6.6-3.8L0 0L6.6-3.8M0 0V7.6', S),
    check: (d) => d.c(0, 0, 7.2, 'none', S) + d.p('M-3.2 0.2l2.2 2.2l4.2-4.4', S),
    receipt: (d) => d.p('M-5.4-7.8H5.4V7.4l-1.8-1.3l-1.8 1.3l-1.8-1.3l-1.8 1.3l-1.8-1.3l-1.8 1.3l-1.8-1.3Z', S) + d.p('M-2.6-3H2.6M-2.6 0.4H2.6', S),
  };

  card('v17-card-history', 'Unit chip and service summary', '2259:8978', 'Unit 2087, an excavator: last service and three past repairs; its service summary, 15,032 hours and $1,794.57 repair cost to date', [138, 224], (d) => {
    const R = [['Hours', 33.5, (r, y) => d.count(1.2, 1.3, ease(15032, 12).map(Math.round), (n) => T(d, r, y, String(n), 7.5, 600, INK, { a: 'e' })), 1], ['Last Hours Change', 46.5, '—'], ['Hour Readings', 60.25, '0'], ['Warranty', 81.5, 'Expired 2025-04-02'], ['Extended Warranty', 95.5, 'No'], ['Preventative Maintenance', 109, 'No'], ['Status', 123, 'Active'], ['Repairs', 144.5, '1'], ['Last Repair', 158.5, '2026-09-01'], ['Repair Cost to Date', 172, (r, y) => d.count(2.4, 1.1, ease(1794.57, 10), (n) => T(d, r, y, money(n), 7.5, 600, INK, { a: 'e' })), 1]];
    const body = d.r(0, 0, 234, 20, '#f2f3f5') + d.p('M0 20H234', { s: LINE, sw: 0.6 }) + T(d, 7, 9.75, 'SERVICE SUMMARY', 6.63, 700, '#2b333b', { ls: 0.1 })
      + [70, 132.75].map((y) => d.p(`M7 ${y}H229.5`, { s: '#e3e6ea', sw: 0.6 })).join('')
      + d.only(3.6, 6.9, d.r(0, 166, 234, 12, CREAM))
      + R.map(([l, y, v, b], i) => d.a('fade', 0.9 + i * 0.08, 0.35, T(d, 7, y, l, 7.5, b ? 600 : 400, b ? INK : MUTED) + (typeof v === 'function' ? v(229.5, y) : T(d, 229.5, y, v, 7.5, 400, MUTED, { a: 'e' })))).join('');
    return d.a('up', 0.5, 0.7, win(d, 29, 88, 234, 186, body, { bar: 0, rx: 8, sh: [12, 28, 0.14] }), { by: 16 })
      + chip(d, 24, 6, 64, ICON.history(d), 'Unit 2087 · Excavator', ['LAST SERVICE [DATE] · 3 PAST', 'REPAIRS'], null, 0, 0.1);
  });

  card('v18-card-parts', 'Part chip and product records', '2259:8988', 'A hydraulic filter, 12 in stock, added to work order 10482; the Product Records menu with each screen’s code', [149, 235], (d) => {
    const R = [['Sales Inventory', 'RSPF01'], ['Create Sales Product', 'RSPF01'], ['Rental Inventory', 'RSPF02'], ['Create Rental Product', 'RSPF02'], ['Power Kits', 'RSPK01'], ['Inventory Inquiry', 'RSRQ50C'], ['Detailed Inventory Inq…', 'RSPF60'], ['Telematic ID Inquiry', 'AEMP03']];
    const star = (cx, cy, r) => d.p(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`; }).join('') + 'Z', { f: '#f59e0b' });
    const body = d.r(0, 0, 237, 264, '#fff') + T(d, 15.5, 23.75, 'PRODUCT RECORDS', 11.15, 700, INK) + d.p('M15.5 37.5H221.75', { s: '#eef0f2', sw: 1 })
      + d.only(1.9, 7, d.r(10, 103.5, 216, 19, YEL, { rx: 4, 'fill-opacity': 0.18 }))
      + R.map(([l, code], i) => { const cy = 60.5 + i * 26.25, w = Math.max(textWidth(code, 6.9, 'mono') + 11, 38.75);
        return d.a('fade', 0.8 + i * 0.1, 0.4, T(d, 21.75, cy, l, 9.4, 400, INK) + d.r(196.75 - w, cy - 7.1, w, 14.25, '#eaf2fe', { rx: 7.1, s: '#b9d3f6', sw: 0.7 }) + T(d, 196.75 - w / 2, cy, code, 6.9, 'mono', '#1a5fe0', { a: 'm' })
          + (i === 2 ? d.a('pop', 2, 0.4, star(209, cy, 4.6)) : '')); }).join('');
    return d.a('up', 0.5, 0.7, win(d, 24, 108, 237, 264, body, { bar: 0, rx: 7, sh: [12, 28, 0.14] }), { by: 16 })
      + chip(d, 29, 6, 86, ICON.box(d), 'Hydraulic filter', ['IN STOCK, 12'], 'Added to WO 10482', 129.5, 0.1);
  });

  card('v19-card-ready', 'Unit chip and inventory', '2259:9001', 'Excavator 2087 goes from the shop to ready, back on rent; inventory today: 14 coming in, 8 going out', [159, 245], (d) =>
    d.a('up', 0.5, 0.7, inventory(d, 25, 116, 236 / 328, 0.8), { by: 16 })
    + chip(d, 24, 6, 86, ICON.check(d), '2087 Excavator', ['IN SHOP → READY'], 'Back on rent', 93.25, 0.1));

  card('v20-card-bill', 'Work order chip and totals', '2259:9014', 'Work order 10482: 3.5 hours of labour and $640.00 of parts, invoice sent; contract totals of $4,805.57', [124, 214], (d) => {
    // Rental's TOTALS window (r12), the same screen.
    const R = [['Rentals', 40.3, 0], ['Sales', 57, 4252.72], ['Services', 74.7, 0], ['Discounts', 91.7, 0], ['Damage Waiver', 109.6, 0], ['Taxes', 126, 552.85]];
    const body = d.r(0, 0, 237, 24, '#f3f5f7') + d.p('M0 24H237', { s: LINE, sw: 0.6 }) + d.t(9, mid(11, 7.6), 'TOTALS', 7.6, 700, MUTED, { ls: 0.12 })
      + R.map(([l, c, v], i) => d.a('fade', 0.9 + i * 0.1, 0.4, d.t(9, mid(c, 9.4), l, 9.4, 500, MUTED)
        + (v ? d.count(1.3 + i * 0.15, 1, ease(v, 10), (n) => d.t(230, mid(c, 9.4), money(n), 9.4, 500, INK, { a: 'e' })) : d.t(230, mid(c, 9.4), '$0.00', 9.4, 500, INK, { a: 'e' }))
        + (l === 'Taxes' ? d.t(188, mid(c, 6.8), 'details', 6.8, 500, LINK, { a: 'e' }) : ''))).join('')
      + d.a('fade', 2, 0.4, d.t(17.5, mid(142.7, 8), 'HST @ 13%', 8, 500, GREY) + d.t(230, mid(142.7, 8), '$552.85', 8, 500, GREY, { a: 'e' }))
      + d.p('M9 154H230', { s: LINE, sw: 0.7 })
      + d.t(9, mid(167, 10.2), 'Total Charges', 10.2, 500, MUTED) + d.count(2.2, 1.3, ease(4805.57, 12), (n) => d.t(230, mid(167, 10.2), money(n), 10.2, 600, MUTED, { a: 'e' }))
      + d.p('M9 183H230', { s: LINE, sw: 0.7 }) + d.t(9, mid(200, 9.4), 'Trade Discount %', 9.4, 500, MUTED) + d.r(172, 191, 57, 17, '#fff', { rx: 2, s: '#dfe3e8', sw: 0.6 }) + d.t(222, mid(200, 8.6), '0', 8.6, 500, MUTED, { a: 'e' })
      + d.t(9, mid(220, 9.4), 'Deposits', 9.4, 500, MUTED) + d.t(230, mid(220, 9.4), '$0.00', 9.4, 500, INK, { a: 'e' });
    return d.a('up', 0.5, 0.7, win(d, 25, 116, 237, 233, body, { bar: 0, rx: 8, sh: [12, 28, 0.16] }), { by: 16 })
      + chip(d, 25, 6, 86, ICON.receipt(d), 'WO 10482', ['LABOR 3.5 HRS · PARTS $640.00'], 'Invoice sent', 89.25, 0.1);
  });

  return { cardFor, chip, ICON, T, W, wnd };
}
