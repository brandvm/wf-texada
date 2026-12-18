// Home, Figma 2209:11847 (the final Home, 2026-12-08). Twelve drawings that
// replace the earlier ones where the design changed. Each canvas is the area
// the drawing fills on the page, so it shows at Figma's size.
import { INK, GREY, BLUE, YEL, GREEN, LINE, TINT, CREAM, textWidth } from './lib.mjs';

const RED = '#d0393b', PINK = '#fde8e8', MUTED = '#3b4656', SKY = '#2f8fc8';
const money = (v, c = 2) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: c, maximumFractionDigits: c });
const ease = (to, k = 10) => Array.from({ length: k }, (_, i) => to * (1 - (1 - i / (k - 1)) ** 2));

export default function home2209(make, { scan }) {
  // Stat card 2: the two certificates as their badges.
  make('h20-security', 'Home', 'Security badges', '2209:11966', 331, 144, { T: 7, alt: 'SOC 2 Type II security report and ISO/IEC 27001:2022 information security, each checked' }, (d) => {
    const row = (y, at, file, bw, title, sub, tx) => d.a('up', at, 0.7, d.card(39.7, y, 250, 53.6, 11, { sh: [2.2, 9, 0.07] })
      + d.a('pop', at + 0.3, 0.5, d.img(file, 50.6, y + 9.8, bw, 34, 0, { fit: 'xMidYMid meet' })) + d.t(39.7 + tx, y + 12.7, title, 13, 600) + d.t(39.7 + tx, y + 30.9, sub, 8.15, 500, GREY, { ls: 0.06 })
      + d.a('pop', at + 0.6, 0.45, d.c(267.9, y + 26.8, 10.9, CREAM)) + d.draw(at + 0.95, 0.35, `M264.9 ${y + 27}l2 2l4-4.1`, { st: { s: BLUE, sw: 1.2 } }));
    d.add(row(7, 0.3, 'soc2-badge.webp', 28, 'SOC 2 Type II', 'SECURITY REPORT', 49.7), row(68.2, 1.1, 'iso-badge.webp', 31, 'ISO/IEC 27001:2022', 'INFORMATION SECURITY', 52.7));
  });

  // Stat card 3: the Capterra rating over a customer's words.
  const STAR = 'M2.55 12.17L3.9 8.16L.64 5.98H4.63L6.05 1.68L7.5 5.98H11.46L8.21 8.16L9.58 12.17L6.05 9.61Z';
  const HALF = 'M2.55 12.17L3.9 8.16L.64 5.98H4.63L6.05 1.68V9.61Z';
  const capterra = (d, x, y, s) => d.at(x, y, d.p('M2 82L150 28V82Z', { f: '#ff9d28' }) + d.p('M150 28L218 0L150 220Z', { f: '#68c5ed' }) + d.p('M98 82H150V220Z', { f: '#044d80' }) + d.p('M2 82H98L106 116Z', { f: '#e54747' }), s);
  make('h21-capterra', 'Home', 'Capterra rating', '2209:11982', 331, 153, { crop: true, T: 7, alt: 'Rated 4.4 out of 5 on Capterra, with a customer quote' }, (d) => {
    d.add(d.a('up', 0.3, 0.7, d.card(25.3, 57, 281, 77.5, 10, { sh: [3, 12, 0.08] }) + d.c(57.6, 89.3, 18.7, '#e3f0f8') + d.c(57.6, 85.4, 4.6, 'none', { s: '#8fc0e0', sw: 1.2 }) + d.p('M50 98.5a7.6 6.2 0 0 1 15.2 0', { s: '#8fc0e0', sw: 1.2 })
      + d.lines(90, 70.6, ['“Customer support and the rapport', 'built with staff over the years”'], 10.2, 500, INK, 16) + d.t(90, 108.9, '— Will, Ops Mgr in Canada', 7.8, 500, GREY)));
    d.add(d.a('pop', 1, 0.6, d.loop('float', 4, d.card(187.3, 14, 143.5, 49, 9, { sh: [4, 14, 0.1] }) + d.r(196.6, 22.3, 32.3, 32.3, '#fff', { rx: 7, s: LINE }) + capterra(d, 200.4, 26.1, 0.103)
      + [0, 1, 2, 3, 4].map((i) => d.a('pop', 1.5 + i * 0.12, 0.4, i < 4 ? d.at(238 + i * 12.3, 22, d.p(STAR, { f: '#ffd54a' })) : d.at(238 + i * 12.3, 22, d.p(STAR, { f: '#b1becd' }) + d.p(HALF, { f: '#ffd54a' })), { by: 0.2 })).join('')
      + d.count(1.5, 1, ease(4.4, 8), (v) => d.t(238.6, 41.5, v.toFixed(1), 9, 700)) + d.t(238.6 + textWidth('4.4', 9, 700) + 3, 41.5, 'on Capterra', 9, 500), { by: 3 }), { by: 0.8 }));
  });

  // Challenge 2: the damage card, now red where damage is found.
  make('h22-damage', 'Home', 'New damage flagged', '2209:12059', 424, 376, { T: 7.5, alt: 'Check-out and check-in photos side by side, new damage boxed in red' }, (d) => d.add(d.at(24, 18, d.card(0, 0, 376, 321, 10, { s: LINE, sw: 1.6, sh: [12.5, 37, 0.1] })
    + d.a('up', 0.3, 0.6, d.img('excavator.webp', 23.5, 80, 158.2, 122.2, 9.4) + d.t(23.5, 211.6, 'Check-out', 17.2, 500, GREY)) + d.a('up', 0.6, 0.6, d.img('excavator.webp', 194.3, 80, 158.2, 122.2, 9.4) + d.t(194.3, 211.6, 'Check-in', 17.2, 500, GREY))
    + scan(d, 255, 104, 75.6, 64.6, 2.2, { sw: 2, rx: 2, c: RED, fo: 0.3, photo: [194.3, 80, 158.2, 122.2] })
    + d.a('right', 2.6, 0.6, d.r(23.5, 23.5, 278.7, 37.7, PINK, { rx: 19 }) + d.p('M51.6 32.7L60.6 48.2H42.6Z', { s: RED, sw: 1.8 }) + d.p('M51.6 38.2v4.2M51.6 45.3v.01', { s: RED, sw: 1.8 }) + d.t(69.2, 30.4, 'New damage flagged', 19.4, 600, RED))
    + d.r(23.5, 251.4, 133.2, 42.9, INK, { rx: 9.4 }) + d.t(37.6, 262.4, 'Bill damage', 17, 600, '#fff') + d.r(166.1, 251.4, 190.3, 42.9, '#fff', { rx: 9.4, s: LINE, sw: 1.6 }) + d.t(181.8, 262.4, 'Create work order', 17, 600)
    + d.only(3.9, 4.35, d.r(23.5, 251.4, 133.2, 42.9, '#fff', { rx: 9.4, 'fill-opacity': 0.25 })))));

  // Challenge 3: one search finds every Contract task.
  make('h23-search', 'Home', 'Search across modules', '2209:12090', 412, 330, { T: 7.5, alt: 'A search for Contract: 75 results across Rent, Inventory, Reports and Admin' }, (d) => {
    const chips = [['All', 75, 1], ['Rent', 32], ['Service', 0], ['Sales', 0], ['Inventory', 1], ['Reports', 10], ['Admin', 32]];
    let x = 44, cs = '';
    chips.forEach(([l, n, on], i) => {
      const lw = textWidth(l, 8.2, 600), nw = textWidth(String(n), 7, 700) + 8, w = lw + nw + 17;
      if (x + w > 352) return;
      const faded = n === 0;
      cs += d.a('pop', 1.3 + i * 0.08, 0.4, d.r(x, 49, w, 19, on ? '#2148f5' : faded ? '#fff' : '#f1f2f4', { rx: 9.5, s: on ? undefined : '#e3e5e8' })
        + d.t(x + 8, 53.5, l, 8.2, 600, on ? '#fff' : faded ? '#b4bac1' : MUTED) + d.r(x + lw + 11, 52.5, nw, 12, on ? '#5b78ff' : faded ? '#f4f5f6' : '#e2e4e7', { rx: 6 })
        + d.t(x + lw + 11 + nw / 2, 54.6, String(n), 7, 700, on ? '#fff' : faded ? '#c3c8ce' : MUTED, { a: 'm' }), { by: 0.7 });
      x += w + 5;
    });
    const rows = [['Contracts', 'Counter', 'Reservations & Contracts'], ['Contracts', 'Counter', 'Reservations & Contracts'], ['Create Contract', 'Counter', 'Reservations & Contracts'], ['Consolidate Contracts', 'Counter', 'Reservations & Contracts'], ['Contract Check-Out Slip Report', 'Counter', 'Transactions']];
    const ry = (i) => 98 + i * 32;
    d.add(d.at(26, 18, d.card(0, 0, 360, 280, 10, { s: LINE, sh: [10, 34, 0.1] }) + d.clip(d.r(0, 0, 360, 280, '#000', { rx: 10 }),
      d.c(19.5, 19.5, 4.6, 'none', { s: GREY, sw: 1.3 }) + d.p('M23 23l3.6 3.6', { s: GREY, sw: 1.3 })
      + d.before(0.3, d.t(34, 13.5, 'Search functions…', 12, 500, '#a3acb6')) + d.type(0.3, 0.8, 34, 13.5, 'Contract', 12, 500, INK, { hold: 0.3 })
      + d.r(314, 12, 32, 16, '#f6f7f8', { rx: 4, s: '#d7dadf' }) + d.t(330, 16.5, 'ESC', 6.8, 600, GREY, { a: 'm' }) + d.p('M0 40H360', { s: LINE })
      + d.t(14, 54, 'Filter:', 8.2, 500, GREY) + cs + d.p('M0 78H360', { s: LINE }) + d.a('fade', 1.7, 0.4, d.t(14, 86, 'RENT', 6.8, 700, '#b98a5a', { ls: 0.12 })) + d.p('M0 98H360', { s: LINE })
      + d.only(3.4, 6.6, d.move([[3.4, 0, 0], [4.4, 0, 0], [4.8, 0, 64], [6.6, 0, 64]], d.r(0, ry(0), 352, 32, TINT)))
      + rows.map(([t, a, b], i) => d.a('up', 1.8 + i * 0.15, 0.5, d.t(14, ry(i) + 6, t, 9.6, 500, INK) + d.t(14, ry(i) + 19.5, `${a}  ›  ${b}`, 7.6, 500, '#8a939c')
        + d.r(314, ry(i) + 9, 32, 14, '#e4f3ea', { rx: 3 }) + d.t(330, ry(i) + 12.4, 'Rent', 7.2, 700, '#2b6e48', { a: 'm' }) + d.p(`M0 ${ry(i) + 32}H352`, { s: LINE }), { by: 8 })).join('')
      + d.r(353, 102, 3, 44, '#c9ced4', { rx: 1.5 }) + d.r(0, 258, 360, 22, '#fff') + d.p('M0 258H360', { s: LINE }) + d.count(1.8, 0.8, ease(75, 8).map(Math.round), (v) => d.t(14, 264.5, `${v} results`, 7.8, 500, '#8a939c')))));
  });

  // Challenge 4: the assistant answers from the help pages.
  make('h24-assistant', 'Home', 'Help assistant', '2209:12096', 378, 450, { T: 9, alt: 'The help assistant answers how to find a Contract by the customer’s name' }, (d) => {
    const Q = [['How do I find a Contract when I only', 'know the Customer’s name?'], ['How do I show only the Contracts that', 'are still open?'], ['How do I list only the Contracts that', 'went out in the last 30 days?']];
    const chip = (y, lines, i) => { const w = Math.max(...lines.map((l) => textWidth(l, 8.2, 600))) + 18; return d.a('up', 1 + i * 0.25, 0.5, d.r(10, y, w, 30, '#fff', { rx: 5, s: '#6bb6de' }) + d.lines(19, y + 4.5, lines, 8.2, 600, SKY, 11)
      + (i === 0 ? d.only(3, 3.7, d.r(10, y, w, 30, '#eaf5fb', { rx: 5, s: '#6bb6de' }) + d.lines(19, y + 4.5, lines, 8.2, 600, SKY, 11)) : '')); };
    const uw = Math.max(...Q[0].map((l) => textWidth(l, 8.2, 500))) + 20;
    d.add(d.at(54, 18, d.card(0, 0, 270, 400, 10, { s: LINE, sh: [10, 34, 0.1] }) + d.clip(d.r(0, 0, 270, 400, '#000', { rx: 10 }),
      d.t(12, 8.5, 'Help', 9, 600, GREY) + d.r(38, 4, 58, 18, '#e6eef4', { rx: 5 }) + d.t(67, 8.5, 'Assistant', 9, 700, '#1d4f73', { a: 'm' })
      + d.p('M225 10l3 3l-3 3M239 10v-1.5h1.5M245 8.5h1.5V10M246.5 16v1.5H245M240.5 17.5H239V16M255 9.5l6 6M261 9.5l-6 6', { s: GREY, sw: 1 }) + d.p('M0 26H270', { s: LINE })
      + d.r(0, 26, 270, 22, '#f8f9fa') + d.c(16, 37, 3.8, 'none', { s: GREY, sw: 0.9 }) + d.p('M16 35v2.2l1.4 1', { s: GREY, sw: 0.9 }) + d.t(24, 33.4, 'Context', 7.6, 500, GREY)
      + d.r(58, 30.5, textWidth('rentals-contracts.screen.contracts', 7, 500) + 10, 13, '#eceef0', { rx: 3 }) + d.t(63, 33.4, 'rentals-contracts.screen.contracts', 7, 500, '#5b656f') + d.p('M0 48H270', { s: LINE })
      + d.a('up', 0.3, 0.6, d.r(10, 58, 238, 46, '#f4f6f8', { rx: 8, s: '#e8ebee' }) + d.lines(19, 64, ['I can answer from the documentation for this', 'page and what relates to it, and show which', 'page the answer came from.'], 8.2, 500, INK, 11.5))
      // The first question is asked; the answer comes from the Contracts page.
      + d.a('up', 3.8, 0.5, d.r(250 - uw, 116, uw, 32, SKY, { rx: 8 }) + d.lines(260 - uw, 121, Q[0], 8.2, 500, '#fff', 11), { by: 8 })
      + d.only(4.3, 5, [0, 1, 2].map((i) => d.loop('blink', 0.9, d.c(24 + i * 8, 170, 2.4, '#a3acb6'), { delay: i * 0.15 })).join(''))
      + d.a('up', 5, 0.6, d.r(10, 160, 238, 60, '#f4f6f8', { rx: 8, s: '#e8ebee' }) + d.lines(19, 166, ['Type it in the search box of the Contracts', 'page: it finds contract #, customer # and', 'customer name.'], 8.2, 500, INK, 11.5)
        + d.r(19, 204, textWidth('Source · Contracts', 7, 600) + 10, 11, '#e6eef4', { rx: 3 }) + d.t(24, 206, 'Source · Contracts', 7, 600, '#1d4f73'), { by: 8 })
      + chip(246, Q[0], 0) + chip(282, Q[1], 1) + chip(318, Q[2], 2) + d.p('M0 352H270', { s: LINE })
      + d.r(10, 362, 222, 26, '#fff', { rx: 7, s: '#dfe2e6' }) + d.t(19, 370.5, 'Ask about this page…', 8.2, 500, '#9aa3ad') + d.c(249, 375, 11, '#eceef0') + d.t(249, 370, '→', 9, 600, '#9aa3ad', { a: 'm' }))));
  });

  // Bento: Rental Management, the Counter page of the Rent module.
  const MENU1 = [['Drafts', 'RSRQ04'], ['Create Draft', 'RSRQ04'], ['Quotations', 'RSQH01'], ['Create Quote', 'RSQH01']];
  const MENU2 = [['Reservations', 'RSRH01'], ['Create Reservation', 'RSRH01'], ['Log Reservation Deposit Reminder Calls', 'RSRH36'], ['Contracts', 'RSCH01B'], ['Create Contract', 'RSCH01B'], ['Rental Returns', 'RSCD04'], ['Add Deposits', 'RSCH15']];
  const TABS = [['Counter', 17], ['Deliveries', 69], ['Exchanges & Returns', 127], ['Billing', 228], ['Rates & Discounts', 272], ['Documents', 362], ['Reports', 427], ['Setup & Utilities', 477]];
  const code = (d, x, y, c) => { const w = textWidth(c, 5.6, 'mono') + 9; return d.r(x - w, y, w, 11, '#eef4ff', { rx: 5.5, s: '#c6dbff', sw: 0.7 }) + d.t(x - w + 4.5, y + 2.4, c, 5.6, 'mono', '#2f4fd6'); };
  const panel = (d, x, w, title, rows, at, endX) => d.r(x, 74, w, 300, '#fff', { rx: 4, s: '#e9ecef' }) + d.t(x + 13, 87, title, 8, 700) + d.p(`M${x + 13} 102H${x + w - 13}`, { s: '#e9ecef' })
    + rows.map(([l, c], i) => d.a('up', at + i * 0.08, 0.5, d.t(x + 18, 113 + i * 21.5, l, 8, 500, MUTED) + code(d, endX, 111 + i * 21.5, c), { by: 6 })).join('');
  const inventory = (d, x, y, k, at) => d.at(x, y, d.card(0, 0, 328, 231, 8, { s: LINE, sh: [8, 28, 0.1] }) + d.p('M0 33V8Q0 0 8 0H320Q328 0 328 8V33Z', { f: '#f1f5fa' }) + d.p('M0 33H328', { s: '#e3e9f0' })
    + d.r(12, 11, 10, 12, 'none', { rx: 1.6, s: MUTED, sw: 1.4 }) + d.r(14.5, 9, 5, 3.4, MUTED, { rx: 1 }) + d.p('M14.5 15.5h5M14.5 18.8h5', { s: MUTED, sw: 1.1 }) + d.t(30, 10.5, 'INVENTORY', 10.5, 700, MUTED)
    + [[10, '#63d297', '#4db27e', 'IN', 14, 'Products coming in today', 0], [171, '#ea3d5a', '#ea3d5a', 'OUT', 8, 'Products going out today', 0.35]].map(([cx, bg, fg, l, v, cap, dl]) => d.a('up', at + dl, 0.6, d.r(cx, 46, 147, 134, '#fff', { rx: 5, s: LINE }) + d.p(`M${cx} 80V51Q${cx} 46 ${cx + 5} 46H${cx + 142}Q${cx + 147} 46 ${cx + 147} 51V80Z`, { f: bg }) + d.t(cx + 73.5, 54.5, l, 14, 700, '#fff', { a: 'm' }) + d.count(at + dl + 0.2, 1.1, ease(v, Math.min(v + 1, 10)).map(Math.round), (n) => d.t(cx + 73.5, 92, String(n), 28, 700, fg, { a: 'm' })) + d.t(cx + 73.5, 129, cap, 9.6, 500, GREY, { a: 'm' }) + d.t(cx + 73.5, 152, 'View in Calendar', 10, 600, '#8a94a6', { a: 'm' }))).join('')
    + d.r(95, 192, 138, 28, '#cdd5e1', { rx: 5 }) + d.t(164, 199.7, 'View In/Out Calendar', 10, 600, '#fff', { a: 'm' }), k);
  make('h25-counter', 'Home', 'Rent module, Counter', '2209:12128', 766, 357, { T: 8, alt: 'The Counter page of the Rent module, with the inventory card on top: 14 in, 8 out' }, (d) => {
    const win = d.card(0, 0, 558, 300, 8, { sh: [8, 30, 0.12] }) + d.clip(d.r(0, 0, 558, 300, '#000', { rx: 8 }), d.r(0, 0, 558, 300, '#f5f7f9') + d.r(0, 0, 558, 22.4, '#fff') + [13.4, 23.7, 34.1].map((x) => d.c(x, 11.6, 3, '#dfe3e8')).join('') + d.p('M0 22.4H558', { s: LINE })
      + TABS.map(([l, x], i) => d.t(x, 37, l, 8, i ? 500 : 600, i ? '#5b656f' : INK)).join('') + d.p('M0 54H558', { s: '#e3e6ea' }) + d.a('growX', 0.6, 0.5, d.r(8, 53, 48, 2, INK))
      + panel(d, 8, 265, 'DRAFTS & QUOTES', MENU1, 0.8, 239) + panel(d, 286, 266, 'RESERVATIONS & CONTRACTS', MENU2, 1.1, 518)
      + d.only(3.4, 6.6, d.move([[3.4, 0, 0], [4.2, 0, 0], [4.6, 0, 21.5], [6.6, 0, 21.5]], d.r(291, 172.5, 256, 17, TINT, { rx: 3, 'fill-opacity': 0.9 })))
      + d.only(3.4, 6.6, d.move([[3.4, 0, 0], [4.2, 0, 0], [4.6, 0, 21.5], [6.6, 0, 21.5]], d.t(304, 177, 'Contracts', 8, 600, BLUE))));
    d.add(d.mask(d.r(0, 0, 766, 357, d.grad([[0, '#fff', 1], [0.6, '#fff', 1], [1, '#fff', 0]])), d.a('up', 0.2, 0.8, d.at(33, 82, win), { by: 40 })),
      d.a('pop', 2.1, 0.6, d.loop('float', 4, inventory(d, 521, 30, 0.604, 2.4), { by: 4 }), { by: 0.8 }));
  });

  // Bento: Service & Parts, a unit's service summary.
  make('h26-service', 'Home', 'Service summary', '2209:12142', 414, 276, { T: 7.5, alt: 'A unit’s service summary: 15,032 hours, warranty expired, one repair, $1,794.57 repair cost to date' }, (d) => {
    const R = [['Hours', 27, 600], ['Last Hours Change', 41, '—'], ['Hour Readings', 55, '0'], ['Warranty', 76, 'Expired 2025-04-02'], ['Extended Warranty', 90, 'No'], ['Preventative Maintenance', 103, 'No'], ['Status', 117, 'Active'], ['Repairs', 138, '1'], ['Last Repair', 152, '2026-09-01'], ['Repair Cost to Date', 166]];
    d.add(d.at(33, 26, d.card(0, 0, 352, 184, 6, { s: LINE, sh: [10, 30, 0.1] }) + d.clip(d.r(0, 0, 352, 184, '#000', { rx: 6 }), d.r(0, 0, 352, 18, '#f3f5f7') + d.p('M0 18H352', { s: LINE }) + d.t(8, 5.6, 'SERVICE SUMMARY', 6.6, 700, MUTED, { ls: 0.1 })
      + d.only(4.2, 6.9, d.r(0, 162.5, 352, 15, '#fff6da'))
      + R.map(([l, y, v], i) => d.a('up', 0.4 + i * 0.12, 0.5, d.t(8, y, l, 7.6, i === 0 ? 600 : i === 9 ? 700 : 500, i === 9 ? INK : MUTED)
        + (i === 0 ? d.count(0.5, 1.4, ease(15032, 12).map(Math.round), (n) => d.t(345, y, String(n), 7.6, 500, MUTED, { a: 'e' }))
          : i === 9 ? d.count(2.8, 1.2, ease(1794.57, 10), (n) => d.t(345, y, money(n), 7.6, 700, INK, { a: 'e' }))
            : d.t(345, y, v, 7.6, 500, MUTED, { a: 'e' })), { by: 5 })).join('')
      + [68, 129].map((y) => d.p(`M8 ${y}H344`, { s: '#eef0f2' })).join(''))));
  });

  // Bento: eCommerce, the storefront on a laptop and a phone.
  make('h27-devices', 'Home', 'Storefront on laptop and phone', '2209:12182', 373, 272, { crop: true, T: 7, alt: 'The online storefront on a laptop and a phone, open 24/7' }, (d) => d.add(
    d.a('up', 0.2, 0.9, d.img('storefront-devices.webp', 27.2, 32.3, 389.4, 210.5, 0, { fit: 'xMidYMid meet' }), { by: 30 }),
    d.a('pop', 1.6, 0.5, d.loop('float', 4, d.card(16, 8, 119, 27, 8, { sh: [6, 18, 0.16] }) + d.t(26, 14, '24/7', 12, 700, BLUE) + d.t(60, 15, 'Rent online', 11, 500), { by: 4 }))));

  // Bento: Financial Management, the totals of a contract.
  make('h28-totals', 'Home', 'Contract totals', '2209:12242', 373, 240, { T: 7.5, alt: 'Contract totals: sales $4,252.72, taxes $552.85, total charges $4,805.57' }, (d) => {
    const R = [['Rentals', 25, 0], ['Sales', 37, 4252.72], ['Services', 50, 0], ['Discounts', 63, 0], ['Damage Waiver', 76, 0], ['Taxes', 89, 552.85]];
    d.add(d.at(23, 9.6, d.card(0, 0, 327, 170, 6, { s: LINE, sh: [10, 30, 0.1] }) + d.clip(d.r(0, 0, 327, 170, '#000', { rx: 6 }), d.r(0, 0, 327, 16, '#f3f5f7') + d.p('M0 16H327', { s: LINE }) + d.t(7, 4.8, 'TOTALS', 6.4, 700, MUTED, { ls: 0.1 })
      + R.map(([l, y, v], i) => d.a('up', 0.3 + i * 0.1, 0.5, d.t(7, y, l, 7.4, 500, MUTED) + (v ? d.count(0.9 + i * 0.1, 1, ease(v, 9), (n) => d.t(320, y, money(n), 7.4, 500, MUTED, { a: 'e' })) : d.t(320, y, '$0.00', 7.4, 500, MUTED, { a: 'e' }))
        + (l === 'Taxes' ? d.t(287, y + 0.5, 'details', 6.6, 500, '#2f8fc8', { a: 'e' }) : ''), { by: 5 })).join('')
      + d.a('up', 0.9, 0.5, d.t(13, 101, 'HST @ 13%', 6.6, 500, GREY) + d.t(320, 101, '$552.85', 6.6, 500, GREY, { a: 'e' }), { by: 5 }) + d.p('M7 113H320', { s: '#e3e6ea' })
      + d.only(2.4, 6.9, d.r(0, 115, 327, 16, '#fff6da')) + d.a('up', 1.2, 0.5, d.t(7, 119, 'Total Charges', 7.8, 600, INK) + d.count(1.8, 1.1, ease(4805.57, 10), (n) => d.t(320, 119, money(n), 7.8, 700, INK, { a: 'e' })), { by: 5 }) + d.p('M7 133H320', { s: '#e3e6ea' })
      + d.a('up', 1.4, 0.5, d.t(7, 144, 'Trade Discount %', 7.4, 500, MUTED) + d.r(277, 141, 43, 12, '#fff', { rx: 2, s: '#d7dbe0' }) + d.t(315, 143.5, '0', 7, 500, MUTED, { a: 'e' }), { by: 5 })
      + d.a('up', 1.5, 0.5, d.t(7, 159, 'Deposits', 7.4, 500, MUTED) + d.t(320, 159, '$0.00', 7.4, 500, MUTED, { a: 'e' }), { by: 5 }))));
  });

  // Bento: Sales Management, Field Sales Tracker on a phone.
  make('h29-phone', 'Home', 'Field Sales Tracker map', '2209:12311', 414, 250, { crop: true, T: 8, alt: 'Field Sales Tracker on a phone: customers on a map of Texas and a daily route' }, (d) => {
    const k = 139.3 / 798, X = (x) => 137.4 + x * k, Y = (y) => 17.9 + y * k;
    const route = `M${X(395)} ${Y(348)}C${X(380)} ${Y(520)} ${X(330)} ${Y(600)} ${X(342)} ${Y(700)}C${X(330)} ${Y(800)} ${X(270)} ${Y(830)} ${X(243)} ${Y(889)}`;
    d.add(d.a('up', 0.2, 0.8, d.r(130.3, 13, 153.5, 294, '#12171c', { rx: 24, filter: d.shadow(16, 40, 0.2) }) + d.img('map-phone.webp', 137.4, 20.1, 139.3, 279.8, 18)
      + d.draw(1.2, 1.6, route, { st: { s: '#0aa66b', sw: 1.6, 'stroke-opacity': 0.8 } })
      + [[395, 348, 0.9], [342, 712, 1.6]].map(([x, y, dl]) => d.loop('ripple', 2.8, d.c(X(x), Y(y), 5, '#11a36b', { 'fill-opacity': 0.3 }), { by: 2.6, delay: dl })).join('')
      + [[243, 889, '#f39314', 2.6], [629, 843, '#11a36b', 3.1]].map(([x, y, c, dl]) => d.loop('ripple', 2.4, d.c(X(x), Y(y), 7.5, c, { 'fill-opacity': 0.25 }), { by: 2.4, delay: dl })).join('')
      + d.only(3.8, 4.25, d.r(X(37), Y(985), 313 * k, 87 * k, '#000', { rx: 43 * k, 'fill-opacity': 0.18 })), { by: 30 }));
  });

  // Bento: AI in Texada Ascend, the assistant beside a product page.
  make('h30-ascend', 'Home', 'AI in Texada Ascend', '2209:12418', 588, 300, { crop: true, T: 8.5, dark: true, alt: 'Texada Ascend with AI: the assistant answers why the Multiple Tags box is greyed out on a rental product' }, (d) => {
    const Q = [['Quantity On Hand', '1'], ['On P.O', '0'], ['On Contract', '0'], ['On Reservation', '0'], ['Date Last Move', '2026-08-31'], ['Avg Cost Each', '$9,000.00'], ['LCF', '1'], ['Landed PO Cost', '$0.00']];
    d.add(d.a('fade', 0.2, 0.6, d.r(149, 28, 290, 50, '#fff', { rx: 25, 'fill-opacity': 0.05, s: '#fff', 'stroke-opacity': 0.2 }) + d.logo(168, 45, 16) + d.r(292, 43, 1, 20, '#fff', { 'fill-opacity': 0.3 })
        + d.t(305, 40.5, 'Ascend', 19.5, 600, '#fff') + d.a('pop', 0.9, 0.45, d.r(393, 43.5, 27, 19, YEL, { rx: 5 }) + d.t(406.5, 47.5, 'AI', 9.5, 700, INK, { a: 'm' }))),
      d.a('up', 0.5, 0.8, d.r(74, 104, 440, 250, '#fff', { rx: 8, filter: d.shadow(18, 40, 0.45, '#000') }) + d.clip(d.r(74, 104, 440, 250, '#000', { rx: 8 }), d.r(74, 104, 440, 22, '#f3f4f6') + [['#ff5f57', 87.5], ['#febc2e', 98.5], ['#28c840', 109.5]].map(([c, x]) => d.c(x, 115, 3.5, c)).join('') + d.img('ascend-asset.webp', 74, 126, 440, 228))
        + d.a('pop', 4, 0.5, d.r(316, 252, 52, 18, YEL, { rx: 3, 'fill-opacity': 0.16, s: YEL, sw: 1.4 }), { by: 1.3 }), { by: 30 }),
      d.a('right', 1.2, 0.7, d.card(31, 191, 204, 92, 6, { s: LINE, sh: [10, 26, 0.35, '#000'] }) + d.clip(d.r(31, 191, 204, 92, '#000', { rx: 6 }), d.r(31, 191, 204, 15, '#f3f5f7') + d.t(37, 196, 'QUANTITIES & COSTS', 5.4, 700, MUTED, { ls: 0.1 })
        + Q.map(([l, v], i) => d.t(38, 210 + i * 8.6, l, 5.8, i ? 500 : 600, MUTED) + d.t(228, 210 + i * 8.6, v, 5.8, 500, MUTED, { a: 'e' })).join(''))),
      d.a('pop', 1.8, 0.6, d.card(350, 78, 214, 182, 10, { sh: [14, 36, 0.45, '#000'] }) + d.p('M370 91.5q.8 5.7 6.5 6.5q-5.7.8-6.5 6.5q-.8-5.7-6.5-6.5q5.7-.8 6.5-6.5Z', { f: BLUE }) + d.t(383, 91.6, 'Assistant', 10, 600, BLUE)
        + d.r(363, 113, 188, 52, '#f4f6f8', { rx: 8 }) + d.lines(373, 120, ['I can answer from the', 'documentation for this page and', 'what relates to it.'], 8.2, 500, INK, 12)
        + d.a('up', 2.8, 0.5, d.r(363, 173, 188, 38, '#fff', { rx: 7, s: '#3d7fc4', sw: 1.2 }) + d.lines(372, 179, ['Why is the Multiple Tags box', 'greyed out?'], 8.2, 500, '#1f5fbf', 12), { by: 6 })
        + d.only(3.5, 4, d.r(363, 173, 188, 38, '#3d7fc4', { rx: 7, 'fill-opacity': 0.12 }))
        + d.r(363, 219, 188, 28, '#fff', { rx: 7, s: '#dfe2e6' }) + d.t(372, 227.5, 'Ask about this page…', 7.8, 500, '#9aa3ad'), { by: 0.85 }));
  });

  // Hero, Counter scene: the rental period, set in months and weeks.
  // Job site scene (Figma 2209:14695): the rep's map, the next stop marked, from the Field Sales Tracker screenshot
  make('c6-route', 'Hero cards', 'Route map', '2209:14695', 178, 169, { pad: [6, 10, 16, 10], crop: true, T: 6, alt: 'A map with the next stop marked: Cowtown Dirt Works' }, (d) => {
    const cw = textWidth('Cowtown Dirt Works', 7.4, 600) + 26;
    d.add(d.card(0, 0, 178, 169, 12, { s: '#e6e9ed', sh: [6, 18, 0.16] }) + d.img('map-route.webp', 0, 0, 178, 169, 12)
      + d.loop('ripple', 2.4, d.c(86, 88.5, 4, '#f39314', { 'fill-opacity': 0.35 }), { by: 3.2, delay: 0.8 })
      + d.a('up', 1.2, 0.6, d.card(8, 141, cw, 19, 9.5, { sh: [3, 10, 0.14] }) + d.c(17.5, 150.5, 5, '#f39314') + d.t(17.5, 147.3, '1', 6.2, 700, '#fff', { a: 'm' }) + d.t(26.5, 146.3, 'Cowtown Dirt Works', 7.4, 600)));
  });
  make('c5-rental-period', 'Hero cards', 'Rental period', '2209:11855', 334, 82, { pad: [6, 10, 16, 10], crop: true, T: 7, alt: 'A rental period from 11/13/2026 to 06/18/2027: 7 months and 1 week' }, (d) => {
    // Laid out on one grid: 12 at both sides, each row's text centred in its row, labels on the values' baseline.
    const k = 0.348, fit = (str, w, wt = 500, ls = 0) => (12 * w * k) / textWidth(str, 12, wt, ls);
    const fs = fit('11/13/2026 07:00 AM', 250), ls = fit('Month', 70), hs = fit('RENTAL PERIOD', 128, 600, 0.08), P = 12, R = 334 - P;
    const top = (y, h, size) => y + (h - 1.219 * size) / 2, base = (y, h, size) => top(y, h, size) + 0.968 * size;
    const box = (x, y, w, h, o = {}) => d.r(x, y, w, h, '#fff', { rx: 1.4, s: o.s ?? '#c5cad0', sw: o.sw ?? 0.6 });
    const MONTHS = ['11/20/2026', '12/18/2026', '01/18/2027', '02/18/2027', '03/18/2027', '04/18/2027', '05/18/2027', '06/18/2027'];
    // Row 1: the field's name, and Indefinite at the right
    const y1 = 11, h1 = 11, hw = textWidth('RENTAL PERIOD', hs, 600, 0.08), iw = textWidth('Indefinite', fs, 500, 0), cb = 7.4;
    const row1 = d.t(P, top(y1, h1, hs), 'RENTAL PERIOD', hs, 600, '#8f959c', { ls: 0.08 }) + d.t(P + hw + 1, top(y1, h1, hs) - 0.6, '*', hs * 1.35, 700, RED)
      + d.r(R - iw - 4.5 - cb, y1 + (h1 - cb) / 2, cb, cb, 'none', { rx: 1.2, s: MUTED, sw: 0.8 }) + d.t(R, top(y1, h1, fs), 'Indefinite', fs, 500, MUTED, { a: 'e' });
    // Row 2: start and end, two equal fields
    const y2 = 28, h2 = 16.6, w2 = (R - P - 6) / 2, cal = (x) => { const cy = y2 + h2 / 2 - 2.25; return d.r(x, cy, 4.9, 4.5, 'none', { rx: 1, s: MUTED, sw: 0.7 }) + d.r(x, cy, 4.9, 1.2, MUTED); };
    const row2 = box(P, y2, w2, h2) + d.t(P + 6, top(y2, h2, fs), '11/13/2026 07:00 AM', fs, 500, MUTED) + cal(P + w2 - 10.9)
      + box(R - w2, y2, w2, h2) + d.count(0.6, 2.8, MONTHS, (v) => d.t(R - w2 + 6, top(y2, h2, fs), `${v} 07:00 AM`, fs, 500, MUTED)) + cal(R - 10.9);
    // Row 3: four equal number fields, each after its label
    const y3 = 50, h3 = 15, gap = 3.5, G = 8, L = ['Month', 'Week', 'Day', 'Hour'], lw = L.map((l) => textWidth(l, ls, 500, 0));
    const bw = (R - P - lw.reduce((a, b) => a + b, 0) - 4 * gap - 3 * G) / 4, lb = base(y3, h3, fs);
    let x = P, row3 = '', mx = 0;
    L.forEach((l, i) => {
      row3 += d.t(x, lb - 0.968 * ls, l, ls, 500, MUTED); x += lw[i] + gap;
      row3 += box(x, y3, bw, h3, i ? {} : { s: INK, sw: 0.9 });
      if (i) row3 += d.t(x + 4.5, top(y3, h3, fs), i === 1 ? '1' : '0', fs, 500, MUTED); else mx = x;
      x += bw + G;
    });
    // Month has the focus: its value counts up with the spinner, the caret after it
    const cx = mx + bw - 5, cy = y3 + h3 / 2, up = (f) => d.p(`M${cx - 2.1} ${cy - 0.7}l2.1 -2.1l2.1 2.1Z`, { f });
    row3 += d.count(0.6, 2.8, [0, 1, 2, 3, 4, 5, 6, 7], (v) => d.t(mx + 4.5, top(y3, h3, fs), String(v), fs, 500, INK))
      + d.r(mx + 4.5 + textWidth('0', fs, 500, 0) + 0.8, cy - 3.6, 0.6, 7.2, INK)
      + up(MUTED) + d.p(`M${cx - 2.1} ${cy + 0.7}l2.1 2.1l2.1 -2.1Z`, { f: MUTED })
      + [0, 1, 2, 3, 4, 5, 6].map((i) => d.only(0.6 + i * 0.4, 0.75 + i * 0.4, up(BLUE))).join('');
    d.add(d.card(0, 0, 334, 82, 8, { s: '#e6e9ed', sh: [6, 18, 0.16] }), row1 + row2 + row3);
  });
}
