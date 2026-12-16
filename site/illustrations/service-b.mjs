// Service & Parts drawings, group B (see service-2259.mjs): the windows on
// the photos of the Parts management and Fleet maintenance lists, one
// picture per item (Figma 2427:4670…5253, 2259:7537). Each canvas is the
// scene's picture area, 652 × 628, and each window sits where Figma puts it.
// Positions inside a window are measured on Figma's screenshots, in the
// window's own units (the bar is 22 high); a text's size is set so it is as
// wide as the screenshot's.
import { INK, GREY, BLUE, YEL, LINE, TINT, textWidth } from './lib.mjs';
import { MUTED, BAR, LINK, RED, money, ease } from './rental-2279.mjs';

const LABEL = '#8a94a0', RULE = '#eef0f2', PAGE = '#f6f7f9', BTN = '#2f9fd8', AMBER = '#f0a020';
// The size that makes `s` as wide as `w`.
const fit = (s, w, wt = 500, ls = 0) => w / textWidth(s, 1, wt, ls);

export default function (make, { win, menu, summary, countTo, mid }) {
  const bento = (id, name, figma, alt, body) => make(id, 'Service', name, figma, 652, 628, { T: 8, alt }, (d) => d.add(body(d)));
  // A window that rises into place: bar 22, corners 12, Figma's shadow.
  const W = (d, x, y, w, h, body, at, by = 24) => d.a('up', at, 0.8, win(d, x, y, w, h, body, { bar: 22, rx: 12, sh: [15, 36, 0.22] }), { by });
  // Text by its centre line.
  const tx = (d, x, c, s, size, wt = 500, fill = INK, o = {}) => d.t(x, mid(c, size), s, size, wt, fill, o);
  // A panel with a grey title band, as the product draws one.
  const panel = (d, x, y, w, h, band, title, size, o = {}) => d.r(x, y, w, h, '#fff', { rx: 3, s: LINE, sw: 0.6 })
    + d.clip(d.r(x, y, w, h, '#000', { rx: 3 }), d.r(x, y, w, band, BAR) + d.p(`M${x} ${y + band}H${x + w}`, { s: LINE, sw: 0.6 }))
    + tx(d, x + (o.tx ?? 4.5), y + band / 2, title, size, 700, MUTED, { ls: o.ls ?? 0.12 });
  const help = (d, x, c, r) => d.c(x + r, c, r, 'none', { s: '#8a94a0', sw: 0.45 }) + tx(d, x + r, c, '?', r * 1.35, 600, '#8a94a0', { a: 'm' });
  const star = (d, x, c, r) => d.p(`M${x} ${c - r}l${r * 0.29} ${r * 0.6}l${r * 0.66} ${r * 0.1}l${-r * 0.48} ${r * 0.46}l${r * 0.12} ${r * 0.66}l${-r * 0.59} ${-r * 0.31}l${-r * 0.59} ${r * 0.31}l${r * 0.12} ${-r * 0.66}l${-r * 0.48} ${-r * 0.46}l${r * 0.66} ${-r * 0.1}Z`, { s: '#8a94a0', sw: 0.5 });

  // A repair history table: title band, a grey header row, one repair.
  const repair = (d, w, o, at) => {
    const head = fit('TYPE', o.type, 600, 0.04), date = o.date / (10 * 0.6), val = fit('MULTIPLE MAINT.', o.maint);
    return d.r(0, 22, w, o.band - 22, BAR) + d.p(`M0 ${o.band}H${w}`, { s: LINE, sw: 0.6 })
      + tx(d, o.x, (22 + o.band) / 2, 'REPAIR HISTORY', fit('REPAIR HISTORY', o.title, 700, 0.12), 700, INK, { ls: 0.12 })
      + d.r(o.x - 0.5, o.h0, w, o.h1 - o.h0, '#f1f3f5')
      + o.cols.map(([l, x]) => tx(d, x, (o.h0 + o.h1) / 2, l, head, 600, MUTED, { ls: 0.04 })).join('')
      + d.a('up', at, 0.5, tx(d, o.cols[0][1], o.row, '2026-09-01', date, 'mono', MUTED) + tx(d, o.cols[1][1], o.row, 'MULTIPLE MAINT.', val, 500, MUTED)
        + (o.cols[2] ? tx(d, o.cols[2][1], o.row, '—', val, 500, MUTED) + tx(d, o.cols[3][1], o.row, '1974', val, 500, MUTED) : ''), { by: 4 })
      + d.only(at + 0.6, 7.3, d.r(o.x - 0.5, o.h1, w, o.foot - o.h1 - 3, YEL, { 'fill-opacity': 0.16 }))
      + d.p(`M0 ${o.foot}H${w}`, { s: LINE, sw: 0.6 });
  };

  /* ---------------------------------------------- Parts 1, Know what’s in stock (2427:4911) */
  // The Availability menu, as on Rental (r15), in a window of its own.
  bento('v6-parts-stock', 'Availability menu', '2427:4911', 'The Availability menu: current rental and sales inventory, requirements inquiry, recalculate availability, each with its screen code', (d) => {
    const A = [['Current Rental Inventory', 'RSEQ10R'], ['Current Sales Inventory', 'RSEQ10S'], ['Requirements Inquiry By Product/Group', 'RSRQ15'], ['Recalculate Inventory Availability', 'RSRQ91']];
    return W(d, 143, 213, 365, 202, d.at(0, 22, menu(d, 'AVAILABILITY', 35, 525, A, 0.4, 0), 0.667), 0.1);
  });

  /* ---------------------------------------------- Parts 2, Add parts to the job (2427:4712) */
  // The equipment record beside its customer, and the repair the parts go on.
  bento('v7-parts-job', 'Equipment and repair history', '2427:4712', 'An equipment record, a Bobcat S66 skid steer loader for Blue Willow Nursery, and its repair history: multiple maintenance on work order 1974', (d) => {
    const ls = fit('PRODUCT DESCRIPTION', 54.75, 600, 0.06), vs = fit('BOBCAT S66 SKID STEER LOADER', 86.75), ts = fit('EQUIPMENT', 33.25, 700, 0.12);
    const LC = [43.75, 61.25, 79, 96.25, 114, 131.5], VC = [51, 69, 86.5, 104, 121.5, 139.25];
    const field = (x, i, l, v, o = {}) => d.a('up', 0.5 + i * 0.1 + (o.dl ?? 0), 0.5, tx(d, x, o.lc ?? LC[i], l, ls, 600, LABEL, { ls: 0.06 })
      + (o.help ? help(d, x + textWidth(l, ls, 600, 0.06) + 1.6, o.lc ?? LC[i], 2.9) : '') + (o.req ? tx(d, x + textWidth(l, ls, 600, 0.06) + 0.4, (o.lc ?? LC[i]) - 1.3, '*', ls * 1.3, 700, RED) : '')
      + tx(d, x, o.vc ?? VC[i], v, vs, 500, INK), { by: 4 });
    const L = [['EQUIPMENT ID', 'C-0000000005', { help: 1 }], ['DESCRIPTION', 'LARGE DOZER, 4K TON'], ['PRODUCT DESCRIPTION', 'BOBCAT S66 SKID STEER LOADER'], ['EQUIPMENT TYPE', '9789484604'], ['MODEL', 'D9', { req: 1 }], ['HOURS', '15032', { help: 1 }]];
    const R = [['EXTERNAL/CUSTOMER ID', '9879510645'], ['PRODUCT NUMBER', '9401002 — BOBCAT S66 SKID STEER LOA…', { help: 1 }], ['SERIAL NUMBER', '987962132165'], ['MANUFACTURER', 'CATERPILLAR'], ['DATE MANUFACTURED', '—', { req: 1 }], ['INACTIVE', 'No']];
    const C = [['CUSTOMER', '27 — BLUE WILLOW NURSERY INC.', { req: 1 }], ['GLOBAL SITE', 'No'], ['SITE NAME', '—']], CN = [['CUSTOMER NAME', 'BLUE WILLOW NURSERY INC.'], ['LOCATION/SITE', '—']];
    const S = [['FULL SERVICE CONTRACT', '—', 122, 130], ['PREVENTATIVE MAINTENANCE', 'No', 140, 147.25]];
    const equip = panel(d, 0.5, 22, 245.75, 126.5, 14, 'EQUIPMENT', ts, { tx: 5 })
      + L.map(([l, v, o], i) => field(5.5, i, l, v, o)).join('') + R.map(([l, v, o], i) => field(126.75, i, l, v, { ...o, dl: 0.05 })).join('')
      + panel(d, 252, 22, 246, 73.5, 14, 'CUSTOMER', ts, { tx: 5 })
      + C.map(([l, v, o], i) => field(257, i, l, v, { ...o, dl: 0.3 })).join('') + CN.map(([l, v], i) => field(378.25, i, l, v, { dl: 0.35 })).join('')
      + panel(d, 252, 101.25, 246, 60, 13.5, 'SERVICE CONTRACTS', ts, { tx: 5 })
      + S.map(([l, v, lc, vc], i) => field(257, i, l, v, { lc, vc, dl: 0.6 })).join('') + field(378.25, 0, 'PM CONTRACT', '—', { lc: 122, vc: 130, dl: 0.65 });
    const rep = repair(d, 460, { band: 45.25, x: 7.75, title: 65, h0: 52.25, h1: 65, row: 71.75, foot: 85.75, type: 14.75 * 0.955, date: 36.5, maint: 64.25, cols: [['DATE', 12.5], ['TYPE', 106.5], ['REPAIR CODE', 258.75], ['WORK ORDER', 357.75]] }, 2.3);
    return W(d, 40, 80, 500, 153, equip, 0.1) + W(d, 150, 360, 460, 90, rep, 1.7, 20);
  });

  /* ---------------------------------------------- Parts 3, Sell parts at the counter (2427:4769) */
  // Product records (Rental Inventory starred) and the customer list.
  bento('v8-parts-counter', 'Product records and customers', '2427:4769', 'The Product Records menu, each screen with its code, and the customer list: ABC Construction, Blue Ribbon Construction, Sanderson Contracting, Langford Construction', (d) => {
    const P = [['Sales Inventory', 'RSPF01'], ['Create Sales Product', 'RSPF01'], ['Rental Inventory', 'RSPF02'], ['Create Rental Product', 'RSPF02'], ['Power Kits', 'RSPK01'], ['Inventory Inquiry', 'RSRQ50C'], ['Detailed Inventory Inq…', 'RSPF60'], ['Telematic ID Inquiry', 'AEMP03']];
    const k = 0.775, starAt = 1.4;
    const parts = d.at(0, 22, menu(d, 'PRODUCT RECORDS', 35, 321, P, 0.4, 2), k)
      + d.a('pop', starAt, 0.4, d.p('M265 158.6l1.72 3.5l3.86.56l-2.79 2.72l.66 3.84l-3.45-1.81l-3.45 1.81l.66-3.84l-2.79-2.72l3.86-.56Z', { f: AMBER }), { by: 0.4 });
    const hs = fit('Customer #', 66, 600), rs = fit('BLUE RIBBON CONSTRUCTION', 167);
    const dots = (x, c) => [0, 3].map((dx) => [-3, 0, 3].map((dy) => d.c(x + dx, c + dy, 0.9, '#c5ccd4')).join('')).join('');
    const ROWS = [['—', 'UNASSIGNED', 77.75], ['1', 'ABC CONSTRUCTION LTD.', 116.75], ['2', 'BLUE RIBBON CONSTRUCTION', 155.25], ['3', 'SANDERSON CONTRACTING', 194.25], ['4', 'LANGFORD CONSTRUCTION', 233]];
    const cust = tx(d, 21.25, 39.5, 'Customer #', hs, 600, '#5b6570') + d.p('M107.3 44.5v-10M103.3 38.5l4-4l4 4', { s: INK, sw: 1.1 }) + dots(124.5, 39.5)
      + tx(d, 189, 39.5, 'Name', hs, 600, '#5b6570') + d.p('M232 35.5h12.5M232 39.5h12.5M232 43.5h8', { s: '#9aa3ad', sw: 0.9 }) + dots(256.5, 39.5)
      + d.p('M0 56.75H380', { s: '#dfe3e8', sw: 0.7 })
      + d.only(3.6, 7.3, d.r(0, 135, 380, 38, YEL, { 'fill-opacity': 0.16 }))
      + ROWS.map(([n, name, c], i) => d.a('up', 2 + i * 0.12, 0.5, tx(d, 21.25, c, n, rs, 500, INK) + tx(d, 189, c, name, rs, 500, INK)
        + (i < 4 ? d.p(`M0 ${c + 18}H380`, { s: '#dfe3e8', sw: 0.6 }) : ''), { by: 5 })).join('');
    return W(d, 40, 60, 300, 352, parts, 0.1) + W(d, 230, 300, 380, 251, cust, 1.6, 20);
  });

  /* ---------------------------------------------- Parts 4, No double entry (2427:4826) */
  // The contract the parts were billed on, and its totals.
  bento('v9-parts-totals', 'Contract and totals', '2427:4826', 'Contract 3031 for Blue Ribbon Construction, grand total $4,805.57, and its totals: sales $4,252.72, taxes $552.85, total charges $4,805.57', (d) => {
    const lab = fit('RENTAL PERIOD', 29, 600, 0.06), val = fit('2026-10-19 → 2027-05-03', 56), tab = fit('Associated Documents', 50.25);
    const fl = fit('SALESPERSON', 25, 600, 0.06), fv = fit('TM — TODD MCGOWAN', 53.75), bs = fit('CONTRACT INFO', 38.5, 700, 0.1);
    const TABS = [['Overview', 5.5], ['Products', 35.25, '1'], ['Services', 72.5], ['Additional Info', 100], ['Comments', 142, '1'], ['Inspections', 183.75], ['Attachments', 218.25], ['Associated Documents', 256], ['Billing History', 315.75], ['Audit Log', 355.5]];
    const head = d.p('M8 29.25h-4.5m2-2l-2 2l2 2', { s: '#9aa3ad', sw: 0.6 })
      + tx(d, 12.25, 29.25, 'View Contract / #3031', fit('View Contract / #3031', 68.75, 700), 700) + tx(d, 85.25, 29.25, 'BLUE RIBBON CONSTRUCTION INC #2', fit('BLUE RIBBON CONSTRUCTION INC #2', 117.75), 500, GREY)
      + star(d, 211, 29.25, 3) + help(d, 221.6, 29.25, 2.9)
      + [['RENTAL PERIOD', 1.25], ['GRAND TOTAL', 65.5], ['STATUS', 99.75]].map(([l, x]) => tx(d, x, 39.5, l, lab, 600, LABEL, { ls: 0.06 })).join('')
      + tx(d, 1.25, 45.5, '2026-10-19 → 2027-05-03', val, 500, INK) + d.count(0.8, 1.3, ease(4805.57, 12), (n) => tx(d, 65.5, 45.5, money(n), val, 500, LINK)) + tx(d, 99.75, 45.5, 'Open', val, 600, INK)
      + d.p('M0 51.75H480', { s: LINE, sw: 0.6 })
      + TABS.map(([l, x, n], i) => tx(d, x, 57.75, l, tab, 500, i ? MUTED : INK) + (n ? d.c(x + textWidth(l, tab) + 4, 57.75, 2.6, '#e3e6ea') + tx(d, x + textWidth(l, tab) + 4, 57.75, n, 3.4, 600, MUTED, { a: 'm' }) : '')).join('')
      + d.a('growX', 0.5, 0.5, d.r(1.25, 63.75, 28.75, 1, LINK)) + d.p('M0 64.75H480', { s: LINE, sw: 0.6 });
    const F = [['DIVISION', 4.25, 87.5, '010 — Guelph', 1], ['LOCATION', 105.75, 87.5, '010 — Guelph', 1], ['STATUS', 4.25, 102.25, 'Open'], ['SALESPERSON', 105.75, 102.25, 'TM — TODD MCGOWAN'], ['P.O. NUMBER', 4.25, 117, '123'], ['CREATED', 4.25, 137.5, '2026-10-19 16:06:07']];
    const info = panel(d, 1, 69.25, 204.75, 110, 11.75, 'CONTRACT INFO', bs, { tx: 3.25, ls: 0.1 }) + tx(d, 201.75, 75.1, 'Dated 2026-10-19', fit('Dated 2026-10-19', 33.5), 500, MUTED, { a: 'e' })
      + F.map(([l, x, c, v, req], i) => d.a('up', 1 + i * 0.1, 0.5, tx(d, x, c, l, fl, 600, LABEL, { ls: 0.06 }) + (req ? tx(d, x + textWidth(l, fl, 600, 0.06) + 1.5, c - 0.3, '*', fl * 1.5, 700, RED) : '') + tx(d, x, c + 6, v, fv, 500, INK), { by: 3 })).join('')
      + d.p('M4.25 131H201.75M4.25 151.5H201.75', { s: RULE, sw: 0.6 }) + tx(d, 4.25, 158.25, 'IDENTIFICATION', fl, 600, LABEL, { ls: 0.06 });
    const cs = fit('BLUE RIBBON CONSTRUCTION INC', 78.5, 600), cv = fit('7995 WINSTON CHURCHILL BLD', 70.75);
    const cust = panel(d, 210.75, 69.25, 205.75, 110, 11.75, 'CUSTOMER', bs, { tx: 4, ls: 0.1 })
      + d.r(214.75, 85.5, 197.25, 12.25, '#fff', { rx: 1.5, s: '#cfd5dc', sw: 0.5 }) + d.c(221.5, 91, 2.2, 'none', { s: BLUE, sw: 0.7 }) + d.p('M223.1 92.6l1.6 1.6', { s: BLUE, sw: 0.7 })
      + d.type(1.4, 0.9, 228.25, mid(91.6, cs), 'BLUE RIBBON CONSTRUCTION INC', cs, 600, INK)
      + d.a('pop', 2.4, 0.4, d.r(393.5, 89.25, 15.5, 5.5, '#e2f4ea', { rx: 1 }) + tx(d, 401.25, 92, 'ACTIVE', 3.4, 700, '#2a7a45', { a: 'm' }))
      + d.a('up', 2.4, 0.5, tx(d, 214.75, 104.5, 'BLUE RIBBON CONSTRUCTION INC', fit('BLUE RIBBON CONSTRUCTION INC', 78.75, 700), 700, INK) + tx(d, 295.5, 104.8, '#2', 3.4, 500, LABEL)
        + tx(d, 214.75, 110.75, '416-555-2399', fit('416-555-2399', 25.75), 500, GREY)
        + d.r(214.75, 117, 197.25, 33.25, '#f5f6f8', { rx: 2 }) + tx(d, 218.25, 122.5, 'BILL TO', fl, 600, LABEL, { ls: 0.06 })
        + ['BLUE RIBBON CONSTRUCTION INC', '7995 WINSTON CHURCHILL BLD', 'BRAMPTON, ON L6Y 5Z4'].map((s, i) => tx(d, 218.25, 129.5 + i * 6.75, s, cv, 500, INK)).join(''), { by: 4 })
      + d.p('M214.75 153.75H412', { s: RULE, sw: 0.6 }) + tx(d, 214.75, 162.25, 'Ship To', cv, 500, INK)
      + d.r(255.5, 159, 25.5, 8, '#c9cfd6', { rx: 1 }) + tx(d, 268.25, 162.8, 'Use billing', 3.6, 500, '#fff', { a: 'm' })
      + d.r(281, 159, 57.5, 8, '#fff', { s: '#dfe3e8', sw: 0.5 }) + tx(d, 297, 162.8, 'Customer site', 3.6, 500, '#b9c1ca', { a: 'm' }) + tx(d, 325.75, 162.8, 'Global site', 3.6, 500, '#b9c1ca', { a: 'm' });
    const ss = fit('Damage Waiver', 34.75);
    const tot = panel(d, 421.25, 69.25, 70, 110, 11.75, 'TOTALS', bs, { tx: 4, ls: 0.1 })
      + [['Rentals', 88.25], ['Sales', 96.25], ['Services', 104.5], ['Discounts', 112.25], ['Damage Waiver', 120.75], ['Taxes', 128.5]].map(([l, c]) => tx(d, 425.25, c, l, ss, 500, MUTED)).join('')
      + tx(d, 429.25, 136.25, 'HST @ 13%', fit('HST @ 13%', 21.25), 500, GREY) + d.p('M425.25 141.5H491M425.25 154.5H491', { s: LINE, sw: 0.6 })
      + tx(d, 425.25, 147.75, 'Total Charges', fit('Total Charges', 31.25, 700), 700, INK) + tx(d, 425.25, 162.75, 'Trade Discount %', ss, 500, MUTED);
    const ws = fit('Damage Waiver', 55.25), vs = fit('$4,252.72', 34.25), bv = fit('$4,805.57', 39.25, 700);
    const T = [['Rentals', 52, 0], ['Sales', 64.75, 4252.72], ['Services', 78, 0], ['Discounts', 90.75, 0], ['Damage Waiver', 104, 0], ['Taxes', 116.5, 552.85]];
    const totals = d.r(0, 22, 330, 18.25, BAR) + d.p('M0 40.25H330', { s: LINE, sw: 0.6 }) + tx(d, 7, 31.1, 'TOTALS', fit('TOTALS', 28.5, 700, 0.12), 700, INK, { ls: 0.12 })
      + T.map(([l, c, v], i) => d.a('fade', 2.2 + i * 0.1, 0.4, tx(d, 7, c, l, ws, 500, MUTED)
        + (v ? d.count(2.5 + i * 0.12, 1, ease(v, 10), (n) => tx(d, 323, c, money(n), vs, 500, INK, { a: 'e' })) : tx(d, 323, c, '$0.00', vs, 500, INK, { a: 'e' }))
        + (l === 'Taxes' ? tx(d, 291.75, c + 0.6, 'details', fit('details', 16.5), 500, LINK, { a: 'e' }) : ''))).join('')
      + d.a('fade', 2.9, 0.4, tx(d, 13.5, 129, 'HST @ 13%', fit('HST @ 13%', 34), 500, GREY) + tx(d, 323, 129, '$552.85', fit('$552.85', 24), 500, GREY, { a: 'e' }))
      + d.p('M7 137.25H323', { s: '#d9dee3', sw: 0.6 })
      + d.only(4.2, 7.3, d.r(3, 140.5, 324, 14, YEL, { rx: 2, 'fill-opacity': 0.18 }))
      + tx(d, 7, 147.25, 'Total Charges', fit('Total Charges', 49.75, 700), 700, INK) + d.count(3, 1.3, ease(4805.57, 12), (n) => tx(d, 323, 147.25, money(n), bv, 700, INK, { a: 'e' }))
      + d.p('M7 159.25H323', { s: RULE, sw: 0.6 })
      + tx(d, 7, 172, 'Trade Discount %', ws, 500, MUTED) + d.r(279.5, 165.25, 43.5, 13.25, '#f3f5f7', { rx: 1.5, s: '#c9cfd6', sw: 0.5 }) + tx(d, 308.5, 172, '0', vs, 500, INK, { a: 'm' })
      + tx(d, 7, 187.75, 'Deposits', ws, 500, MUTED) + tx(d, 323, 187.75, '$0.00', vs, 500, INK, { a: 'e' });
    return W(d, 40, 70, 480, 165, head + info + cust + tot, 0.1) + W(d, 280, 280, 330, 194, totals, 1.9, 20);
  });

  /* ---------------------------------------------- Fleet 1, See what’s down and what’s ready (2259:7537) */
  // What comes in and goes out today, filling the window.
  bento('v10-fleet-inventory', 'Inventory in and out', '2259:7537', 'Inventory today: 14 products coming in, 8 going out', (d) => {
    const cap = fit('Products coming in today', 126.25), link = fit('View in Calendar', 91.75, 600);
    const box = (x, w, bg, fg, l, v, label, at) => d.a('up', at, 0.6, d.r(x, 79.25, w, 159.25, '#fff', { rx: 4, s: '#e3e8ee', sw: 0.6 })
      + d.p(`M${x} 120.25V83.25Q${x} 79.25 ${x + 4} 79.25H${x + w - 4}Q${x + w} 79.25 ${x + w} 83.25V120.25Z`, { f: bg })
      + tx(d, x + w / 2, 100.25, l, fit(l === 'IN' ? 'IN' : 'OUT', l === 'IN' ? 18 : 34.5, 700), 700, '#fff', { a: 'm' })
      + d.count(at + 0.2, 1.1, ease(v, Math.min(v + 1, 10)).map(Math.round), (n) => tx(d, x + w / 2, 156.5, String(n), 33, 700, fg, { a: 'm' }))
      + tx(d, x + w / 2, 185.25, label, cap, 500, GREY, { a: 'm' }) + tx(d, x + w / 2, 214, 'View in Calendar', link, 600, '#8a94a6', { a: 'm' }));
    const body = d.r(0, 22, 400, 41, '#f1f5fa') + d.p('M0 63H400', { s: '#e3e9f0', sw: 0.8 })
      + d.r(18.25, 35.75, 11.5, 13.5, 'none', { rx: 1.8, s: '#3b4656', sw: 1.4 }) + d.r(21.25, 33.75, 5.5, 3.5, '#3b4656', { rx: 1 }) + d.p('M21 41.5h1M24 41.5h3.5M21 45h1M24 45h3.5', { s: '#3b4656', sw: 1.1 })
      + tx(d, 40.5, 43.75, 'INVENTORY', fit('INVENTORY', 70.75, 700, 0.04), 700, '#3b4656', { ls: 0.04 })
      + box(16.25, 175.75, '#00cf8b', '#12a874', 'IN', 14, 'Products coming in today', 0.5) + box(208, 175, '#ff2156', '#ff2156', 'OUT', 8, 'Products going out today', 0.85)
      + d.a('fade', 1.8, 0.5, d.r(118, 254.25, 163, 32.75, '#cdd5e1', { rx: 4 }) + tx(d, 199.5, 271.5, 'View In/Out Calendar', fit('View In/Out Calendar', 117.5, 600), 600, '#fff', { a: 'm' }))
      + d.only(3.6, 4.1, d.r(118, 254.25, 163, 32.75, '#fff', { rx: 4, 'fill-opacity': 0.3 }));
    return W(d, 117, 161, 400, 304, body, 0.1);
  });

  /* ---------------------------------------------- Fleet 3, Know every unit’s story (2427:5184) */
  // The unit's service summary, and the repair behind it.
  bento('v11-fleet-history', 'Service summary and repair history', '2427:5184', 'A unit’s service summary: 15,032 hours, warranty expired, one repair on 2026-09-01, $1,794.57 repair cost to date; the repair: multiple maintenance', (d) => {
    const S = [['Hours', countTo(d, 0.7, 15032, 1, 1), 51, 1], ['Last Hours Change', '—', 73], ['Hour Readings', '0', 94], ['-', 0, 109], ['Warranty', 'Expired 2025-04-02', 127], ['Extended Warranty', 'No', 149], ['Preventative Maintenance', 'No', 170], ['Status', 'Active', 192], ['-', 0, 207], ['Repairs', '1', 225], ['Last Repair', '2026-09-01', 247], ['Repair Cost to Date', countTo(d, 1.2, 1794.57, 1), 269, 1]];
    const k = 0.757, w = 420 / k;
    const serv = d.at(0, 22, summary(d, w, 'SERVICE SUMMARY', 32, S, 12.5, 0.5), k) + d.only(3.2, 7.3, d.r(0, 22 + 237 * k, 420, 20 * k, YEL, { 'fill-opacity': 0.16 }));
    const rep = repair(d, 228, { band: 46, x: 6.25, title: 69.75, h0: 54, h1: 67.75, row: 74.75, foot: 90, type: 14.75, date: 38.75, maint: 69.25, cols: [['DATE', 11.25], ['TYPE', 112]] }, 2.4);
    return W(d, 107, 175, 420, 242, serv, 0.1) + W(d, 317, 359, 228, 95, rep, 1.8, 20);
  });

  /* ---------------------------------------------- Fleet 4, Get new techs up to speed (2427:5253) */
  // The Rental Returns screen, and the guide's steps beside it.
  bento('v12-fleet-help', 'Rental Returns and its guide', '2427:5253', 'The Rental Returns screen, and the guide beside it: the sequence for selling a rental unit, five steps with links to each screen', (d) => {
    const fs = fit('Contract Out', 31.5, 500), ph = fit('Type to search...', 33.5), bt = fit('In-Yard Return', 31.5, 500);
    const btn = (x0, x1, c, l, kind) => d.r(x0, c - 5.4, x1 - x0, 10.8, kind === 'fill' ? '#134b74' : '#fff', { rx: 1.5, s: kind === 'off' ? '#dfe3e8' : kind === 'fill' ? '#134b74' : BTN, sw: 0.5 })
      + tx(d, (x0 + x1) / 2, c, l, bt, 500, kind === 'off' ? '#c5ccd4' : kind === 'fill' ? '#fff' : BTN, { a: 'm' });
    const input = (x0, y0, x1, y1, fill) => d.r(x0, y0, x1 - x0, y1 - y0, fill ?? '#fff', { rx: 1.5, s: fill ? 'none' : '#c9cfd6', sw: 0.5 });
    const glass = (x, c) => d.c(x, c - 0.6, 2.2, 'none', { s: INK, sw: 0.7 }) + d.p(`M${x + 1.6} ${c + 1}l1.7 1.7`, { s: INK, sw: 0.7 });
    const dash = (x, c) => d.p(`M${x} ${c + 1.5}h5`, { s: MUTED, sw: 0.5 });
    const L = [['Contract #', 133, 1], ['Division Out', 146], ['Contract Out', 157.5], ['P.O. #', 170]], R = [['Customer', 132.25], ['Location Out', 146], ['Time Out', 157.5], ['Customer Comments', 169]];
    const page = d.r(0, 22, 303, 247, PAGE) + d.r(0, 22, 303, 30, '#fff') + d.p('M0 40.5H303', { s: LINE, sw: 0.5 }) + d.p('M0 52H303', { s: '#e3e6ea', sw: 0.5, 'stroke-dasharray': '1 1' })
      + tx(d, 5.25, 31.25, 'UAT - ASCEND (WITH CLASSIC)', fit('UAT - ASCEND (WITH CLASSIC)', 67, 600), 600, INK)
      + d.r(258.75, 42.5, 38.25, 7.75, '#fff', { rx: 1, s: '#dfe3e8', sw: 0.5 }) + d.r(277.75, 43, 19, 6.75, '#134b74', { rx: 1 }) + tx(d, 268, 46.4, 'Classic', 3.6, 500, MUTED, { a: 'm' }) + tx(d, 287.25, 46.4, 'Ascend', 3.6, 600, '#fff', { a: 'm' })
      + tx(d, 6.5, 65.25, 'Rental Returns', fit('Rental Returns', 52.5, 700), 700, INK) + star(d, 67, 65.25, 3) + d.c(78.5, 65.25, 2.8, 'none', { s: '#2563eb', sw: 0.6 }) + tx(d, 78.5, 65.25, '?', 3.8, 700, '#2563eb', { a: 'm' })
      + d.c(10.5, 91, 4, '#1d4ed8') + tx(d, 10.5, 91, '1', 4.2, 600, '#fff', { a: 'm' }) + tx(d, 17.25, 91, 'Return Info', fit('Return Info', 24), 500, '#1d4ed8')
      + d.p('M45.5 91H56.25', { s: '#c5ccd4', sw: 0.5 }) + d.c(65.75, 91, 3.8, '#fff', { s: '#c5ccd4', sw: 0.5 }) + tx(d, 65.75, 91, '2', 3.8, 500, GREY, { a: 'm' }) + tx(d, 72.75, 91, 'Return Items', fit('Return Items', 26.25), 500, GREY)
      // Contract
      + d.r(6.75, 100.75, 286.25, 89.25, '#fff', { rx: 2, s: '#eceef1', sw: 0.5 }) + tx(d, 12.25, 111.5, 'Contract', fit('Contract', 23.75, 600), 600, INK)
      + btn(183.5, 211, 111.5, 'Pickups') + btn(214.25, 252.25, 111.5, 'In-Yard Return') + btn(255.75, 288, 111.5, 'Comments', 'off')
      + d.r(12.25, 121, 275.25, 63.5, '#fff', { rx: 2, s: '#e3e6ea', sw: 0.5 })
      + L.map(([l, c, req]) => tx(d, 20.5, c, l, fs, 500, INK) + (req ? tx(d, 20.5 + textWidth(l, fs) + 0.6, c - 1, '*', fs * 1.4, 700, RED) : '')).join('')
      + input(75.75, 129.5, 145.5, 139.75) + glass(81, 134.6) + tx(d, 88.5, 134.6, 'Type to search...', ph, 500, '#9aa3ad')
      + d.loop('blink', 1.8, d.p('M133.75 131.8l2.4 4.2h-4.8Z', { f: AMBER })) + dash(75.75, 146) + dash(75.75, 157.5) + input(75.75, 165.75, 145.5, 176)
      + R.map(([l, c]) => tx(d, 154, c, l, fs, 500, INK) + dash(209.5, c)).join('')
      // Return info
      + d.r(6.75, 196.25, 286.25, 80, '#fff', { rx: 2, s: '#eceef1', sw: 0.5 }) + tx(d, 12.25, 205.75, 'Return Info', fit('Return Info', 31.5, 600), 600, INK)
      + d.r(12.25, 214, 275.25, 60, '#fff', { rx: 2, s: '#e3e6ea', sw: 0.5 })
      + tx(d, 20.5, 226.25, 'Return Date', fs, 500, INK) + tx(d, 20.5 + textWidth('Return Date', fs) + 0.6, 225.25, '*', fs * 1.4, 700, RED)
      + input(75.75, 222.25, 145.5, 232.75, '#f1f3f5') + tx(d, 79.5, 227.5, 'mm/dd/yyyy', ph, 500, '#9aa3ad')
      + tx(d, 154, 226.25, 'Return Time', fs, 500, INK) + tx(d, 154 + textWidth('Return Time', fs) + 0.6, 225.25, '*', fs * 1.4, 700, RED) + input(209.25, 222.25, 279.25, 232.75, '#f1f3f5')
      + tx(d, 20.5, 239.75, 'Invoice Division', fs, 500, INK) + input(75.75, 235.75, 145.5, 246, '#f1f3f5') + glass(81, 241) + tx(d, 88.5, 241, 'Type to search...', ph, 500, '#9aa3ad')
      + tx(d, 154, 238.75, 'Invoice Division', fs, 500, INK) + tx(d, 154, 245.5, 'Name', fs, 500, INK) + dash(209.5, 243.5)
      // footer
      + d.r(0, 250.25, 303, 19, '#fff') + d.p('M0 250.25H303', { s: LINE, sw: 0.5 })
      + tx(d, 6.5, 260, 'Mode:', 3.9, 500, GREY) + tx(d, 19.75, 260, 'Change', 3.9, 700, INK) + tx(d, 38, 260, '|   RENTAL RETURN - RSCD04', 3.9, 500, GREY)
      + btn(97.5, 140.75, 260, 'Print Worksheet') + btn(143.5, 170.5, 260, 'Reverse', 'off') + btn(173, 207.5, 260, 'FIFO Return') + btn(223, 250.5, 260, 'Cancel') + btn(253, 293.25, 260, 'Process Return', 'fill');
    // The guide: five steps, links in blue.
    const gs = fit('machine they were renting, or transfer rental', 162.5, 400), LB = '#3d6fd8';
    const line = (c, parts) => { let x = 29.5; return parts.map(([s, blue]) => { const o = tx(d, x, c, s, gs, 400, blue ? LB : MUTED); x += textWidth(s, gs, 400); return o; }).join(''); };
    const STEPS = [
      [59.75, [[59.5, [['For a sale, either dispose through Rental']]], [70.25, [['Returns where the Customer buys the']]], [81, [['machine they were renting, or transfer rental']]], [92, [['to sale (J-23) and sell it as stock.']]],
        [103, [['Go there: '], ['Rental Returns · Transfer Rental To', 1]]], [113.75, [['Sale', 1]]], [125, [['Follow: '], ['J-23 · Moving stock between sale and', 1]]], [135.75, [['rental', 1]]]]],
      [151.75, [[151.25, [['Run Allocate Bulk Disposals to allocate the']]], [162.25, [['disposal across the bulk item’s tags.']]]]],
      [178.5, [[178, [['Run Daily Close 3: Post Invoices to post the']]], [189, [['bulk disposals.']]], [200, [['Go there: '], ['Daily Close 3: Post Invoices', 1]]]]],
      [216, [[215.5, [['Print the Disposal Transactions Report for']]], [226.5, [['the month.']]], [237.5, [['Go there: '], ['Disposal Transactions Report', 1]]]]],
      [253.5, [[253.25, [['Confirm the gain or loss in the GL.']]]]],
    ];
    const guide = tx(d, 14.5, 39.25, 'THE SEQUENCE', fit('THE SEQUENCE', 58, 700, 0.1), 700, INK, { ls: 0.1 }) + d.p('M186.5 38l1.8 1.8l1.8-1.8', { s: '#b9c1ca', sw: 0.6 })
      + d.p('M14.5 48.25H179.25', { s: RULE, sw: 0.6 })
      + d.a('growY', 2.6, 0.6, d.r(10, 54.5, 1.3, 86.5, '#1d4ed8', { rx: 0.6 }), { org: 'top' })
      + STEPS.map(([c, lines], i) => d.a('up', 2.2 + i * 0.25, 0.5, d.c(19.5, c, 4, TINT) + tx(d, 19.5, c, String(i + 1), 4.2, 600, '#1d4ed8', { a: 'm' })
        + lines.map(([lc, parts]) => line(lc, parts)).join(''), { by: 5 })).join('');
    return W(d, 147, 138, 303, 269, page, 0.1) + W(d, 298, 225, 207, 274, guide, 1.8, 20);
  });
}
