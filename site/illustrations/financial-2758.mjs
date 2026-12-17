// Financial Management, Figma 2758:12219 (2026-12-16). The screens on the
// page's photos and the four Feature Cards. The screens are Rental's
// (rental-2279.mjs: invoices, payables report, totals, contracts,
// transactions) placed where Figma puts them; the payables report is drawn
// whole here, header and first columns included, from the same screenshot.
import { INK, BLUE, textWidth } from './lib.mjs';
import { RED } from './rental-2279.mjs';

export default function financial2758(make, shared) {
  const { win, menu, summary, totalsRows, contractsScreen, invoicesScreen, payablesScreen, T, cardFor, chip } = shared;
  const PAGE = 'Financial';

  /* ---------------------------------------------- The payables report, whole */
  // Screenshot 2558 × 1391 px (the same as Rental's r22): the app's top bar,
  // the breadcrumb and title, the filters, then the table. payablesScreen()
  // draws the table from INV DATE on; this adds what is left of it.
  const H = '#2f353b', S = 15;
  const VENDORS = [['1', 'SUNBELT RENTALS', 'INVOICE'], ['1', 'SUNBELT RENTALS', 'INVOICE'], ['1', 'SUNBELT RENTALS', 'CHECK'], ['1', 'SUNBELT RENTALS', 'CHECK'], ['2', 'HERTZ EQUIPMENT LTD.', 'INVOICE'], ['2', 'HERTZ EQUIPMENT LTD.', 'INVOICE'], ['2', 'HERTZ EQUIPMENT LTD.', 'INVOICE'], ['2', 'HERTZ EQUIPMENT LTD.', 'CHECK'], ['2', 'HERTZ EQUIPMENT LTD.', 'CHECK'], ['2', 'HERTZ EQUIPMENT LTD.', 'CHECK'], ['3', 'UNITED RENTALS', 'INVOICE'], ['3', 'UNITED RENTALS', 'CHECK'], ['3', 'UNITED RENTALS', 'CHECK'], ['3', 'UNITED RENTALS', 'INVOICE'], ['3', 'UNITED RENTALS', 'CHECK']];
  const payablesPage = (d) => {
    const L = '#5b6570', box = (x, y, w, h) => d.r(x, y, w, h, '#fff', { rx: 3, s: '#c9cfd6', sw: 1.2 });
    const label = (x, cy, s, req) => T(d, x, cy, s, 14.5, 700, H) + (req ? T(d, x + textWidth(s, 14.5, 700) + 2, cy - 4, '*', 14, 700, RED) : '');
    const cal = (x, cy) => d.r(x, cy - 6, 12, 11, 'none', { rx: 1.5, s: INK, sw: 1.5 }) + d.p(`M${x} ${cy - 2.5}H${x + 12}`, { s: INK, sw: 1.5 });
    const radio = (cx, cy, on) => d.c(cx, cy, 8.5, '#fff', { s: on ? '#3a9fd8' : '#6b7178', sw: 1.6 }) + (on ? d.c(cx, cy, 4.5, '#3a9fd8') : '');
    return d.r(240, 87, 1526, 1075, '#f4f6f8') + d.r(240, 87, 1526, 53, '#fff') + d.p('M240 140H1766', { s: '#e3e6ea', sw: 1.2 })
      + T(d, 259, 112, 'UAT - ASCEND - DEALERCONFIG - BASE', 13.5, 700, '#20262c')
      + T(d, 264, 174, 'Financials  /  Payables  /  A/P Reports  /  Accounts Payable Activity Report', 14, 500, L)
      + T(d, 264, 209, 'Accounts Payable Activity Report', 19.5, 700, '#20262c')
      + d.p('M637 201l2.4 5l5.4.7l-4 3.8l1 5.4l-4.8-2.6l-4.8 2.6l1-5.4l-4-3.8l5.4-.7Z', { s: '#9aa3ad', sw: 1.2 }) + d.c(678, 209, 7.5, 'none', { s: '#3b4148', sw: 1.6 }) + T(d, 678, 209, '?', 10, 700, '#3b4148', { a: 'm' })
      + d.r(264, 237, 1502, 207, '#fff', { rx: 4, s: '#dfe3e7', sw: 1.2 })
      + label(289, 275, 'Division, "ALL" Or "SEL"') + label(289, 314, 'From Date', 1) + label(289, 353, 'Report Type', 1)
      + box(474, 262, 206, 32) + T(d, 485, 278, 'ALL — All Divisions', 14.5, 500, INK) + d.p('M657 275l5 5l5-5', { s: INK, sw: 1.8 })
      + box(474, 302, 148, 32) + T(d, 485, 318, '09/01/2026', 14.5, 500, INK) + cal(596, 318)
      + radio(486, 354, 1) + T(d, 507, 354, 'Detail', 17, 500, '#3b4148') + radio(592, 354) + T(d, 613, 354, 'Vendor Summary', 17, 500, '#3b4148') + radio(785, 354) + T(d, 806, 354, 'Division Summary', 17, 500, '#3b4148')
      + label(735, 275, 'Starting Vendor Name') + box(921, 262, 182, 32) + label(735, 314, 'To Date', 1) + box(921, 302, 148, 32) + T(d, 932, 318, '12/31/2026', 14.5, 500, INK) + cal(1043, 318)
      + label(1182, 275, 'Ending Vendor Name') + box(1367, 262, 420, 32) + label(1182, 314, 'Print Products') + d.r(1371, 305, 17, 17, '#fff', { rx: 2, s: '#3b4148', sw: 1.6 })
      + payablesScreen(d)
      + d.r(264, 462, 290, 700, '#fff')
      + [['VENDOR #', 276], ['VENDOR NAME', 396], ['DOC TYPE', 596]].map(([l, x]) => T(d, x, 481, l, S, 700, H)).join('') + d.p('M264 501H554', { s: '#e3e6ea', sw: 1.5 })
      + d.only(3.2, 6.8, d.r(264, 677, 290, 44, '#f2c94c', { 'fill-opacity': 0.18 }))
      + VENDORS.map(([n, name, doc], i) => { const y = 523 + i * 44;
        return d.a('fade', 0.6 + i * 0.07, 0.4, T(d, 276, y, n, S, 500, H) + T(d, 396, y, name, S, 500, H) + T(d, 596, y, doc, S, 500, H)) + d.p(`M264 ${y + 22}H554`, { s: '#eceef1', sw: 1.2 }); }).join('');
  };

  /* ---------------------------------------------- Feature Rows (560 × 560, 2758:12309) */
  // Billing (2758:12437): every invoice, in a 480 × 166 window.
  make('f1-invoices', PAGE, 'Invoices window', '2758:12437', 560, 560, { crop: true, T: 8, alt: 'Invoices, all: amount, paid and balance for each invoice, three still owed' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, win(d, 40, 196.8, 480, 166, d.at(-1, 22, invoicesScreen(d), 480 / 1645), { bar: 22, rx: 12, sh: [18, 44, 0.22] }), { by: 24 }));
  });
  // Payments (2758:12453): the contract's totals, $4,805.57.
  make('f2-totals', PAGE, 'Totals window', '2758:12453', 560, 560, { crop: true, T: 8, alt: 'Contract totals: sales $4,252.72, taxes $552.85, total charges $4,805.57' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, win(d, 108, 147, 344.9, 266, d.at(0, 22.3, summary(d, 426, 'TOTALS', 30, totalsRows(d), 13, 0.5), 0.809), { bar: 22.3, rx: 12.1, sh: [18, 45, 0.22] }), { by: 24 })
      + d.only(3.2, 7.3, d.r(108, 147 + 22.3 + 200 * 0.809, 344.9, 18 * 0.809, '#f2c94c', { 'fill-opacity': 0.18 })));
  });
  // Accounting (2758:12498): the payables report, filters and table.
  make('f3-payables', PAGE, 'Payables report window', '2758:12498', 560, 560, { crop: true, T: 8, alt: 'The accounts payable activity report for all divisions: invoices and checks for Sunbelt Rentals and Hertz Equipment in Guelph' }, (d) => {
    const k = 964 / 2558;
    d.add(d.a('up', 0.1, 0.8, win(d, 39, 135, 482, 291, d.at(-1 - 240 * k, 21 - 184 * k, payablesPage(d), k), { bar: 22, rx: 12, sh: [18, 44, 0.22] }), { by: 24 }));
  });

  /* ---------------------------------------------- Feature Lists (652 × 628) */
  // Unified financials, See every branch at once (2758:12793): the report, from the app's top bar.
  make('f4-branches', PAGE, 'Payables report, all divisions', '2758:12793', 652, 628, { T: 8, alt: 'The accounts payable activity report for all divisions, from the Financials menu: vendors, invoices and amounts by branch' }, (d) => {
    const k = 527 / 1527;
    d.add(d.a('up', 0.1, 0.8, win(d, 63, 175, 526, 279, d.at(-1 - 240 * k, 22 - 87 * k, payablesPage(d), k), { bar: 22, rx: 12, sh: [18, 44, 0.22] }), { by: 24 }));
  });
  // Texada Pay, Every way your customers pay (2758:12978): the totals the payment settles.
  make('f5-pay-totals', PAGE, 'Totals window, Texada Pay', '2758:12978', 652, 628, { T: 8, alt: 'Contract totals: sales $4,252.72, taxes $552.85, total charges $4,805.57' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, win(d, 153.6, 181.5, 344.9, 266, d.at(0, 22.3, summary(d, 426, 'TOTALS', 30, totalsRows(d), 13, 0.5), 0.809), { bar: 22.3, rx: 12.1, sh: [18, 45, 0.22] }), { by: 24 })
      + d.only(3.2, 7.3, d.r(153.6, 181.5 + 22.3 + 200 * 0.809, 344.9, 18 * 0.809, '#f2c94c', { 'fill-opacity': 0.18 })));
  });

  /* ---------------------------------------------- Feature Cards (285 × 245, 2758:12562) */
  // As Service's cards (service-c.mjs): a chip, and a screen under it that fades out.
  const card = cardFor(PAGE);
  // The pill as wide as its words.
  const pw = (str) => textWidth(str, 9.95, 600) + 29;
  const SB = { s: BLUE, sw: 2.2 };
  const ICON = {
    cycle: (d) => d.p('M-6.6-1.6A6.8 6.8 0 0 1 5.4-4.4M6.6 1.6A6.8 6.8 0 0 1-5.4 4.4', SB) + d.p('M5.8-8.2L5.6-4.2L1.7-4.6M-5.8 8.2L-5.6 4.2L-1.7 4.6', SB),
    bank: (d) => d.p('M-7.6-3.2L0-7.6L7.6-3.2Z', { ...SB, 'stroke-linejoin': 'round' }) + d.p('M-4.8-1V4.6M-1.6-1V4.6M1.6-1V4.6M4.8-1V4.6M-7.8 7.2H7.8', SB),
    notice: (d) => d.r(-5.8, -7.6, 11.6, 15.2, 'none', { rx: 1.6, ...SB }) + d.p('M0-3.6V0.8M0 3.6v.01', SB),
    warn: (d) => d.p('M0-7.4L7.8 6.4H-7.8Z', { s: RED, sw: 2.2, 'stroke-linejoin': 'round' }) + d.p('M0-2V1.8M0 3.9v.01', { s: RED, sw: 2.2 }),
  };

  card('f6-card-cycle', 'Cycle billing chip and contracts', '2758:12593', 'Cycle billing, monthly: 128 contracts, invoices ready to send; the Contracts list', [150, 235], (d) =>
    d.a('up', 0.5, 0.7, win(d, 24, 116, 237, 213, d.at(0, 0, contractsScreen(d), 237 / 880), { bar: 0, rx: 8, sh: [12, 28, 0.14] }), { by: 16 })
    + chip(d, 24, 6, 86, ICON.cycle(d), 'Cycle billing · Monthly', ['128 CONTRACTS'], 'Invoices ready to send', pw('Invoices ready to send'), 0.1, { tone: 'yellow' }));

  card('f7-card-close', 'Daily close chip and transactions', '2758:12635', 'Daily close for branch 2: $18,420.00 in deposits, cash balanced; the Transactions menu', [150, 235], (d) => {
    const R = [['Missed Rental Transactions', 'RSMR01'], ['Counter Payment', 'ARPC01'], ['In Yard Return Slip Reprint', 'RSSWH10']];
    return d.a('up', 0.5, 0.7, win(d, 24, 116, 237, 174, d.r(0, 0, 237, 174, '#fff') + d.at(0, 0, menu(d, 'TRANSACTIONS', 35, 458, R, 0.8, 0), 237 / 485), { bar: 0, rx: 8, sh: [12, 28, 0.14] }), { by: 16 })
      + chip(d, 24, 6, 86, ICON.bank(d), 'Daily close · Branch 2', ['DEPOSITS $18,420.00'], 'Cash balanced', pw('Cash balanced'), 0.1);
  });

  card('f8-card-collections', 'Overdue customer chip and balances', '2758:12673', 'ABC Construction, 45 days overdue with $6,240.00 owed, statement sent; invoices with what is paid and what is still owed', [150, 235], (d) => {
    const k = 237 / 676;
    return d.a('up', 0.5, 0.7, win(d, 24, 116, 237, 164, d.r(0, 0, 237, 164, '#fff') + d.at(-819 * k, -196 * k, invoicesScreen(d), k), { bar: 0, rx: 8, sh: [12, 28, 0.14] }), { by: 16 })
      + chip(d, 24, 6, 86, ICON.notice(d), 'ABC Construction', ['OVERDUE · 45 DAYS · $6,240.00'], 'Statement sent', pw('Statement sent'), 0.1, { tone: 'blue' });
  });

  card('f9-card-damage', 'Damage charge chip and totals', '2758:12708', 'A damage charge for a 10K telehandler, $1,150.00, added to the invoice; the contract totals', [150, 235], (d) =>
    d.a('up', 0.5, 0.7, win(d, 24, 116, 237, 233, d.r(0, 0, 237, 233, '#fff') + d.at(0, 0, summary(d, 426, 'TOTALS', 30, totalsRows(d), 13, 0.8), 237 / 426), { bar: 0, rx: 8, sh: [12, 28, 0.14] }), { by: 16 })
    + chip(d, 24, 6, 86, ICON.warn(d), 'Damage charge', ['TELEHANDLER 10K · $1,150.00'], 'Added to invoice', pw('Added to invoice'), 0.1, { tile: '#fde8e8' }));

  // The whole payables report, for the Page 14 screens (financial-2970.mjs).
  return { payablesPage };
}
