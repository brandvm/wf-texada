// Financial Management, Page 14 rebuild, Figma 2970:21297 (2026-12-17). The
// screens on the new photos of the Unified financials and Texada Pay lists
// (side frames 2970:23126, 23189, 22944, 23008, 23074). Each canvas is the
// scene's picture area, 652 × 628, and each window sits where Figma puts it.
// The screens are the product's own, already drawn for Rental and Service
// (payables report, invoices, Transactions menu, Rental Returns), placed and
// cropped as Figma crops its screenshots. Reconcile with confidence
// (2970:23240) has no screen: Figma hides it, so the photo stands alone.
import { INK, GREY, LINE, textWidth } from './lib.mjs';
import { MUTED, RED } from './rental-2279.mjs';

const PAGE = 'Financial', SH = [18, 44, 0.22];
const B = '#3a9fd8';
// The size that makes `s` as wide as `w`.
const fit = (s, w, wt = 500, ls = 0) => w / textWidth(s, 1, wt, ls);

export default function financial2970(make, { win, menu, invoicesScreen, payablesPage, mid, T }) {
  const W = (d, x, y, w, h, body, at, by = 24) => d.a('up', at, 0.8, win(d, x, y, w, h, body, { bar: 22, rx: 12, sh: SH }), { by });
  const tx = (d, x, c, s, size, wt = 500, fill = INK, o = {}) => d.t(x, mid(c, size), s, size, wt, fill, o);

  /* ---------------------------------------------- Unified financials */
  // 2 Close the month faster (2970:23183): the payables report, title, filters and table.
  // Screenshot 2558 × 1391, Figma shows x 246 to 1402, y 181 to 896, 34 below the window's top.
  make('f10-close', PAGE, 'Payables report, month end', '2970:23183', 652, 628, { T: 8, alt: 'The accounts payable activity report from 09/01/2026 to 12/31/2026 for all divisions: invoices and checks by vendor' }, (d) => {
    const k = 382 / 1155.8;
    d.add(W(d, 135, 178, 382, 271, d.r(0, 22, 382, 249, '#fff') + d.clip(d.r(0, 34, 382, 237, '#000'), d.at(-246.3 * k, 34 - 180.7 * k, payablesPage(d), k)), 0.1));
  });

  // 3 Pay vendors on time (2970:23234): the report's table, from DOC TYPE to CHECK #.
  // Screenshot x 562 to 1852, y 452 to 1201. payablesPage() ends at 1766:
  // this adds the CHECK # column and the 16th row the window also shows.
  make('f11-vendors', PAGE, 'Payables report, checks', '2970:23234', 652, 628, { T: 8, alt: 'Accounts payable for Guelph: vendor invoices with their amounts and balances, and the checks that paid them' }, (d) => {
    const k = 515 / 1289.9, H = '#2f353b', S = 15;
    const CHECKS = ['—', '—', '142', '142', '—', '—', '—', '135', '140', '136', '—', '137', '141', '138', '138'];
    // The vendor names end before the window's left edge in the screenshot.
    const more = d.r(554, 502, 40, 660, '#fff') + d.r(1766, 456, 100, 760, '#fff') + d.r(264, 1162, 1602, 50, '#fff') + T(d, 1776, 481, 'CHECK #', S, 700, H) + d.p('M1766 501H1866', { s: '#e3e6ea', sw: 1.5 })
      + d.only(3.2, 6.8, d.r(1766, 677, 100, 44, '#fccb30', { 'fill-opacity': 0.18 }))
      + CHECKS.map((c, i) => { const y = 523 + i * 44; return d.a('fade', 0.6 + i * 0.07, 0.4, T(d, 1776, y, c, S, 500, H)) + d.p(`M1766 ${y + 22}H1866`, { s: '#eceef1', sw: 1.2 }); }).join('')
      + d.a('fade', 1.65, 0.4, [['CHECK', 596], ['01/30/2026', 716], ['01/30/2026', 843], ['010', 970], ['Guelph', 1090], ['651321964', 1290], ['138', 1776]].map(([s, x]) => T(d, x, 1183, s, S, 500, H)).join('') + T(d, 1411, 1183, 'U', S, 600, '#2b6cb0'));
    d.add(W(d, 69, 149, 515, 330, d.r(0, 22, 515, 308, '#fff') + d.clip(d.r(0, 22, 515, 299, '#000'), d.at(-562.2 * k, 22 - 452.1 * k, payablesPage(d) + more, k)), 0.1));
  });

  /* ---------------------------------------------- Texada Pay */
  // 2 Cards on file (2970:22960, 2970:22966): Rental Returns, and the contract's actions with Deposit.
  // The Rental Returns page is Service's (service-b.mjs, v12-fleet-help), in the same
  // units, scaled to this window (screenshot 1920 × 912, x 300 to 1423, y 64 to 912).
  const returnsPage = (d) => {
    const LB = '#2f9fd8', PG = '#f6f7f9', AM = '#f0a020';
    const fs = fit('Contract Out', 31.5, 500), ph = fit('Type to search...', 33.5), bt = fit('In-Yard Return', 31.5, 500);
    const btn = (x0, x1, c, l, kind) => d.r(x0, c - 5.4, x1 - x0, 10.8, kind === 'fill' ? '#134b74' : '#fff', { rx: 1.5, s: kind === 'off' ? '#dfe3e8' : kind === 'fill' ? '#134b74' : LB, sw: 0.5 })
      + tx(d, (x0 + x1) / 2, c, l, bt, 500, kind === 'off' ? '#c5ccd4' : kind === 'fill' ? '#fff' : LB, { a: 'm' });
    const input = (x0, y0, x1, y1, fill) => d.r(x0, y0, x1 - x0, y1 - y0, fill ?? '#fff', { rx: 1.5, s: fill ? 'none' : '#c9cfd6', sw: 0.5 });
    const glass = (x, c) => d.c(x, c - 0.6, 2.2, 'none', { s: INK, sw: 0.7 }) + d.p(`M${x + 1.6} ${c + 1}l1.7 1.7`, { s: INK, sw: 0.7 });
    const dash = (x, c) => d.p(`M${x} ${c + 1.5}h5`, { s: MUTED, sw: 0.5 });
    const star = (x, c, r) => d.p(`M${x} ${c - r}l${r * 0.29} ${r * 0.6}l${r * 0.66} ${r * 0.1}l${-r * 0.48} ${r * 0.46}l${r * 0.12} ${r * 0.66}l${-r * 0.59} ${-r * 0.31}l${-r * 0.59} ${r * 0.31}l${r * 0.12} ${-r * 0.66}l${-r * 0.48} ${-r * 0.46}l${r * 0.66} ${-r * 0.1}Z`, { s: '#8a94a0', sw: 0.5 });
    const req = (x, c, l) => tx(d, x, c, l, fs, 500, INK) + tx(d, x + textWidth(l, fs) + 0.6, c - 1, '*', fs * 1.4, 700, RED);
    const L = [['Division Out', 146], ['Contract Out', 157.5], ['P.O. #', 170]], R = [['Customer', 132.25], ['Location Out', 146], ['Time Out', 157.5], ['Customer Comments', 169]];
    return d.r(0, 22, 303, 247, PG) + d.r(0, 40.5, 303, 11.5, '#fff') + d.p('M0 52H303', { s: '#e3e6ea', sw: 0.5, 'stroke-dasharray': '1 1' })
      + d.r(258.75, 42.5, 38.25, 7.75, '#fff', { rx: 1, s: '#dfe3e8', sw: 0.5 }) + d.r(277.75, 43, 19, 6.75, '#134b74', { rx: 1 }) + tx(d, 268, 46.4, 'Classic', 3.6, 500, MUTED, { a: 'm' }) + tx(d, 287.25, 46.4, 'Ascend', 3.6, 600, '#fff', { a: 'm' })
      + tx(d, 6.5, 65.25, 'Rental Returns', fit('Rental Returns', 52.5, 700), 700, INK) + star(67, 65.25, 3) + d.c(78.5, 65.25, 2.8, 'none', { s: '#2563eb', sw: 0.6 }) + tx(d, 78.5, 65.25, '?', 3.8, 700, '#2563eb', { a: 'm' })
      + d.c(10.5, 91, 4, '#1d4ed8') + tx(d, 10.5, 91, '1', 4.2, 600, '#fff', { a: 'm' }) + tx(d, 17.25, 91, 'Return Info', fit('Return Info', 24), 500, '#1d4ed8')
      + d.p('M45.5 91H56.25', { s: '#c5ccd4', sw: 0.5 }) + d.c(65.75, 91, 3.8, '#fff', { s: '#c5ccd4', sw: 0.5 }) + tx(d, 65.75, 91, '2', 3.8, 500, GREY, { a: 'm' }) + tx(d, 72.75, 91, 'Return Items', fit('Return Items', 26.25), 500, GREY)
      + d.r(6.75, 100.75, 286.25, 89.25, '#fff', { rx: 2, s: '#eceef1', sw: 0.5 }) + tx(d, 12.25, 111.5, 'Contract', fit('Contract', 23.75, 600), 600, INK)
      + btn(183.5, 211, 111.5, 'Pickups') + btn(214.25, 252.25, 111.5, 'In-Yard Return') + btn(255.75, 288, 111.5, 'Comments', 'off')
      + d.r(12.25, 121, 275.25, 63.5, '#fff', { rx: 2, s: '#e3e6ea', sw: 0.5 })
      + req(20.5, 133, 'Contract #') + L.map(([l, c]) => tx(d, 20.5, c, l, fs, 500, INK)).join('')
      + input(75.75, 129.5, 145.5, 139.75) + glass(81, 134.6) + tx(d, 88.5, 134.6, 'Type to search...', ph, 500, '#9aa3ad')
      + d.loop('blink', 1.8, d.p('M133.75 131.8l2.4 4.2h-4.8Z', { f: AM })) + dash(75.75, 146) + dash(75.75, 157.5) + input(75.75, 165.75, 145.5, 176)
      + R.map(([l, c]) => tx(d, 154, c, l, fs, 500, INK) + dash(209.5, c)).join('')
      + d.r(6.75, 196.25, 286.25, 80, '#fff', { rx: 2, s: '#eceef1', sw: 0.5 }) + tx(d, 12.25, 205.75, 'Return Info', fit('Return Info', 31.5, 600), 600, INK)
      + d.r(12.25, 214, 275.25, 60, '#fff', { rx: 2, s: '#e3e6ea', sw: 0.5 })
      + req(20.5, 226.25, 'Return Date') + input(75.75, 222.25, 145.5, 232.75, '#f1f3f5') + tx(d, 79.5, 227.5, 'mm/dd/yyyy', ph, 500, '#9aa3ad')
      + req(154, 226.25, 'Return Time') + input(209.25, 222.25, 279.25, 232.75, '#f1f3f5')
      + tx(d, 20.5, 239.75, 'Invoice Division', fs, 500, INK) + input(75.75, 235.75, 145.5, 246, '#f1f3f5') + glass(81, 241) + tx(d, 88.5, 241, 'Type to search...', ph, 500, '#9aa3ad')
      + tx(d, 154, 238.75, 'Invoice Division', fs, 500, INK) + tx(d, 154, 245.5, 'Name', fs, 500, INK) + dash(209.5, 243.5)
      + d.r(0, 250.25, 303, 19, '#fff') + d.p('M0 250.25H303', { s: LINE, sw: 0.5 })
      + tx(d, 6.5, 260, 'Mode:', 3.9, 500, GREY) + tx(d, 19.75, 260, 'Change', 3.9, 700, INK) + tx(d, 38, 260, '|   RENTAL RETURN - RSCD04', 3.9, 500, GREY)
      + btn(97.5, 140.75, 260, 'Print Worksheet') + btn(143.5, 170.5, 260, 'Reverse', 'off') + btn(173, 207.5, 260, 'FIFO Return') + btn(223, 250.5, 260, 'Cancel') + btn(253, 293.25, 260, 'Process Return', 'fill');
  };
  // The contract's action bar (screenshot 1475 × 80, laid out in its pixels).
  const actions = (d, at) => {
    const S = { s: B, sw: 2.6 }, RS = { s: '#e0393e', sw: 2.6 };
    const btn = (x0, x1, label, lx, lw, icon, red) => d.r(x0, 9.5, x1 - x0, 57, '#fff', { rx: 6, s: red ? '#eba3a3' : '#8cc8e8', sw: 2 }) + icon + T(d, lx, 39, label, fit(label, lw, 500), 500, red ? '#e0393e' : B);
    const pdf = d.p('M561 31v20h-22v-22h10M553 25h10v10M563 25l-12 12', S);
    const mail = d.r(739, 28, 33, 22, B, { rx: 2 }) + d.p('M740 30l16 11l16-11', { s: '#fff', sw: 2.4 });
    const pen = d.p('M906 48l18-18l5 5l-18 18h-5Z', S) + d.p('M902 57c5-3 8 1 12-1s6 2 10 0', { s: B, sw: 2 });
    const dep = d.r(1049, 22, 29, 36, 'none', { rx: 3, ...S }) + d.p('M1063 29v22M1068 33.5c-1.5-2-8-2.5-9 .5s9 3 9 6.5-7.5 3-9.5.5', { s: B, sw: 2.2 });
    const plus = d.p('M1249 27v24M1237 39h24', RS);
    return d.r(0, 0, 1475, 80, '#fff')
      + T(d, 36, 39, 'Mode:', fit('Mode:', 62), 500, '#555b61') + T(d, 107, 39, 'Add', fit('Add', 40, 700), 700, INK) + d.p('M167 29v20', { s: '#c9cfd6', sw: 1.6 })
      + T(d, 188, 39, 'ENTER CONTRACTS · RSCH01B', fit('ENTER CONTRACTS · RSCH01B', 319), 500, '#555b61')
      + btn(520, 711, 'View PDF', 584, 101, pdf) + btn(722, 871, 'Email', 788, 58, mail) + btn(883, 1020, 'Sign', 949, 46, pen)
      + d.loop('pulse', 1.6, btn(1031, 1205, 'Deposit', 1097, 81, dep), { delay: at })
      + btn(1216, 1462, 'Missed Rental', 1283, 154, plus, 1);
  };
  make('f12-cards', PAGE, 'Rental Returns and contract actions', '2970:22944', 652, 628, { T: 8, alt: 'Rental Returns: find the contract and return it; above it, the contract’s actions: View PDF, Email, Sign, Deposit and Missed Rental' }, (d) => {
    const k = 0.326 * 3.697;
    const cust = d.r(0, 22, 366, 289, '#fff') + d.clip(d.r(0, 35, 366, 276, '#000'), d.at(1.6, -12.6, returnsPage(d), k));
    d.add(W(d, 107, 208, 366, 311, cust, 0.1),
      W(d, 169, 193, 440, 46, d.at(-1.25, 22, actions(d, 2.4), 0.3), 1.3, 16));
  });

  // 3 Easy reconciliation (2970:23024, 2970:23032): invoices, and the Transactions menu.
  // Figma shows the invoices screenshot (1645 × 823) from x 21 to 1506 in three slices,
  // closing up two gaps; here it is one piece, scaled to the window's width.
  make('f13-reconcile', PAGE, 'Invoices and transactions', '2970:23008', 652, 628, { T: 8, alt: 'Invoices with what is paid and what is still owed, and the Transactions menu: missed rental transactions, counter payment and in-yard return slips' }, (d) => {
    const k = 491 / 1485;
    const TR = [['Missed Rental Transactions', 'RSMR01'], ['Counter Payment', 'ARPC01'], ['In Yard Return Slip Reprint', 'RSSWH10']];
    d.add(W(d, 81, 265, 491, 205, d.r(0, 22, 491, 183, '#fff') + d.clip(d.r(0, 22, 491, 176, '#000'), d.at(-21 * k, 22 - 184.6 * k, invoicesScreen(d), k)), 0.1),
      W(d, 326, 165, 270, 156, d.r(0, 22, 270, 134, '#fff') + d.at(-0.44, 30, menu(d, 'TRANSACTIONS', 35, 458, TR, 1.6, 1), 0.56), 1.3, 20));
  });

  // 4 Pay online, any time (2970:23078): the customer's invoices, whole.
  make('f14-pay-online', PAGE, 'Invoices, all', '2970:23078', 652, 628, { T: 8, alt: 'Invoices, all: amount, paid and balance for each invoice, three still owed' }, (d) => {
    d.add(W(d, 67, 174, 520, 282, d.r(0, 22, 520, 260, '#fff') + d.at(0, 22, invoicesScreen(d), 520 / 1645), 0.1));
  });
}

