// Customer Portal & eCommerce, Figma 2758:14251 (2026-12-16). The screens on
// the page's photos and the three Feature Cards. The portal's rentals list,
// its service request form and the online store are the product's own
// screenshots (img/ui-*.webp, cut with Figma's crop); the invoices and the
// Reservations & Contracts menu are Rental's screens (rental-2279.mjs).
import { INK, GREY, BLUE, YEL, TINT, textWidth } from './lib.mjs';

export default function ecommerce2758(make, shared) {
  const { win, menu, invoicesScreen, T } = shared;
  const PAGE = 'eCommerce';
  const SH = [18, 44, 0.22];

  /* ---------------------------------------------- Module features (560 × 560, 2758:14341) */
  // Rentals & job sites (2758:14516): the customer's open rentals.
  make('e1-portal-rentals', PAGE, 'Portal rentals window', '2758:14516', 560, 560, { crop: true, T: 8, alt: 'The customer portal’s rentals: contracts, products, dates out and due, and which are on or off rent' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, win(d, 78, 170, 404, 221, d.r(0, 22, 404, 199, '#fff') + d.img('ui-portal-rentals.webp', -11, 22, 432, 191), { bar: 22, rx: 12, sh: SH }), { by: 24 }));
  });
  // Invoices & billing (2758:14571): every invoice, paid and owed.
  make('e2-portal-invoices', PAGE, 'Portal invoices window', '2758:14571', 560, 560, { crop: true, T: 8, alt: 'The customer portal’s invoices: amount, paid and balance for each one, three still owed' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, win(d, 62, 189, 437, 183, d.r(0, 22, 437, 161, '#fff') + d.at(-1, 22 - 250 * 437 / 1645, invoicesScreen(d), 437 / 1645), { bar: 22, rx: 12, sh: SH }), { by: 24 }));
  });
  // Service & support (2758:14639): a service request sent from the portal.
  make('e3-service-request', PAGE, 'Service request window', '2758:14639', 560, 560, { crop: true, T: 8, alt: 'A service request from the portal: ABC Construction’s sheepsfoot roller, on site, from September 16, with the symptoms described' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, win(d, 65, 95, 430, 370, d.img('ui-service-request.webp', 0, 22, 430, 348), { bar: 22, rx: 12, sh: SH }), { by: 24 }));
  });

  /* ---------------------------------------------- Store tabs, Online store (520 × 360, 2758:14908) */
  // The store's screenshot runs off the panel's right and bottom, as in Figma.
  make('e4-storefront', PAGE, 'Online store', '2758:14920', 520, 360, { crop: true, T: 8, alt: 'An online rental store: air compressors with daily, weekly and monthly rates and an add to cart button' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, d.card(87, 75, 549, 317, 10, { sh: SH }) + d.img('ui-storefront.webp', 87, 75, 549, 317, 10), { by: 24 }));
  });

  /* ---------------------------------------------- Less admin (652 × 628, 2758:15101) */
  // Reservations & Contracts: portal requests arrive as reservations.
  make('e5-reservations', PAGE, 'Reservations and contracts menu', '2758:15116', 652, 628, { T: 8, alt: 'The Reservations and Contracts menu, each screen with its code' }, (d) => {
    const R = [['Reservations', 'RSRH01'], ['Create Reservation', 'RSRH01'], ['Log Reservation Deposit Reminder Calls', 'RSRH36'], ['Contracts', 'RSCH01B'], ['Create Contract', 'RSCH01B'], ['Rental Returns', 'RSCD04'], ['Add Deposits', 'RSCH15'], ['Consolidate Contracts', 'RSCH42']];
    d.add(d.a('up', 0.1, 0.8, win(d, 154, 152, 344, 324, d.r(0, 22, 344, 302, '#fff') + d.at(0, 22, menu(d, 'RESERVATIONS & CONTRACTS', 35, 458, R, 0.4, 0), 344 / 518), { bar: 22, rx: 8, sh: [11, 33, 0.08] }), { by: 24 }));
  });

  /* ---------------------------------------------- Access control cards (387 × 243, 2758:14704) */
  // Each canvas is the card from the chip's top (217) to its foot (460): a
  // chip, and a screen under it that fades out.
  const card = (id, name, figma, alt, body) => make(id, PAGE, name, figma, 387, 243, { T: 7.5, alt }, (d) => {
    const m = d.r(-40, 0, 467, 150, '#fff') + d.r(-40, 150, 467, 86, d.grad([[0, '#fff', 1], [1, '#fff', 0]]));
    d.add(d.mask(m, body(d)));
  });
  const S = { s: BLUE, sw: 1.8 };
  const ICON = {
    building: (d) => d.p('M-6.5 7V-6.5H1.5V7M1.5-2H6.5V7M-8 7H8', S) + d.p('M-3.8-3.5h2.6M-3.8 0h2.6M-3.8 3.5h2.6', S),
    users: (d) => d.c(-2.2, -2.6, 3.2, 'none', S) + d.p('M-8 6.6c0-3.4 2.6-5.4 5.8-5.4s5.8 2 5.8 5.4M3.6-5.6a3.2 3.2 0 0 1 0 6M5.6 1.6c1.6.7 2.6 2.4 2.6 5', S),
    user: (d) => d.c(0, -2.8, 3.4, 'none', S) + d.p('M-6.2 7c0-3.6 2.8-5.8 6.2-5.8S6.2 3.4 6.2 7', S),
  };
  const PILL = { green: ['#ddf2e6', '#2eb36b'], yellow: ['#fdf3d4', YEL], blue: ['#d9e6f2', '#12537f'] };
  // A chip 329 × 94: an icon tile, a title, a caption and its pills.
  const chip = (d, icon, title, sub, pills) => d.a('up', 0.1, 0.6, d.card(29, 0, 329, 94, 12, { s: '#e4e7eb', sw: 1, sh: [10, 28, 0.1] })
    + d.r(43, 14, 32, 32, TINT, { rx: 8 }) + d.at(59, 30, icon)
    + T(d, 85, 23, title, 13, 600) + T(d, 85, 39, sub, 9.5, 500, GREY, { ls: 0.06 })
    + pillRow(d, pills), { by: 14 });
  const pillRow = (d, pills) => {
    let x = 43;
    return pills.map(([label, tone], i) => {
      const [bg, dot] = PILL[tone], w = textWidth(label, 12.5, 600) + 32, s = d.a('right', 1.1 + i * 0.25, 0.5, d.r(x, 56, w, 24, bg, { rx: 12 }) + d.loop('blink', 1.8, d.c(x + 12, 68, 3, dot)) + T(d, x + 21, 68, label, 12.5, 600, INK), { by: 12 });
      x += w + 6; return s;
    }).join('');
  };
  const toggle = (d, x, cy, on) => d.r(x, cy - 8, 32, 16, on ? '#1d4f7c' : '#c9cfd6', { rx: 8 }) + d.c(x + (on ? 24 : 8), cy, 6, '#fff');
  const box = (d, h, body) => d.a('up', 0.5, 0.7, d.card(29, 110, 329, h, 10, { s: '#e4e7eb', sw: 1, sh: [10, 28, 0.08] }) + d.clip(d.r(29, 110, 329, h, '#000', { rx: 10 }), body), { by: 16 });

  card('e6-card-permissions', 'Company chip and permissions', '2758:14705', 'Ridgeline Contractors: rentals on, pay invoice on, request pickup on; a switch for each permission', (d) =>
    chip(d, ICON.building(d), 'Ridgeline Contractors', 'RENTALS: ON · PAY INVOICE: ON', [['Request pickup: On', 'green']])
    + box(d, 166, [['Rentals', 1], ['Pay invoice', 1], ['Request pickup', 1], ['Availability', 0]].map(([l, on], i) => { const cy = 130.5 + i * 41;
      return d.a('fade', 0.8 + i * 0.12, 0.4, T(d, 46, cy, l, 13, 500, INK) + T(d, 300, cy, on ? 'ON' : 'OFF', 9.5, 500, GREY, { a: 'e', ls: 0.06 }) + toggle(d, 309, cy, on))
        + (i < 3 ? d.p(`M29 ${cy + 20.5}H358`, { s: '#eceef1', sw: 1 }) : ''); }).join('')));

  card('e7-card-admin', 'Company admin chip and accounts', '2758:14770', 'A company administrator with 8 users and 3 child accounts, inviting a user', (d) =>
    chip(d, ICON.users(d), 'Company admin', '8 USERS · 3 CHILD ACCOUNTS', [['Invite user', 'yellow']])
    + box(d, 104, [['8', 'users'], ['3', 'child accounts']].map(([n, l], i) => { const cy = 135.5 + i * 51;
      return d.a('fade', 0.8 + i * 0.15, 0.4, T(d, 46, cy, n, 20, 700, BLUE) + T(d, 46 + textWidth(n, 20, 700) + 8, cy, l, 13, 500, INK) + d.p(`M339 ${cy - 4.5}l4.5 4.5l-4.5 4.5`, { s: '#6b7580', sw: 1.6 }))
        + (i === 0 ? d.p(`M29 ${cy + 25.5}H358`, { s: '#eceef1', sw: 1 }) : ''); }).join('')));

  card('e8-card-sales-rep', 'Sales rep chip and customer list', '2758:14825', 'A sales rep’s view of 24 accounts with open rentals and unpaid invoices; the customer list', (d) => {
    const dots = (x, y) => [0, 5].map((dx) => [0, 4, 8].map((dy) => d.c(x + dx, y + dy, 1.1, '#b9c1ca')).join('')).join('');
    const rows = [['—', 'UNASSIGNED'], ['1', 'ABC CONSTRUCTION LTD.'], ['2', 'BLUE RIBBON CONSTRUCTION'], ['3', 'CARTER EXCAVATING']];
    return chip(d, ICON.user(d), 'Sales rep view', '24 ACCOUNTS', [['Open rentals', 'blue'], ['Unpaid invoices', 'yellow']])
      + box(d, 198, d.r(29, 110, 329, 42, '#f7f8fa') + T(d, 46, 131, 'Customer #', 11, 600, GREY) + d.p('M124 135V127m-3.4 3.4L124 127l3.4 3.4', { s: GREY, sw: 1.3 }) + dots(135, 127)
        + T(d, 192, 131, 'Name', 11, 600, GREY) + d.p('M224 128h9M224 131.5h7M224 135h5', { s: '#9aa3ad', sw: 1.2 }) + dots(243, 127) + d.p('M29 152H358', { s: '#e4e7eb', sw: 1 })
        + rows.map(([n, name], i) => { const cy = 169 + i * 33;
          return d.a('fade', 0.8 + i * 0.12, 0.4, T(d, 46, cy, n, 10.5, 500, GREY) + T(d, 192, cy, name, 10.5, 500, INK)) + d.p(`M29 ${cy + 16.5}H358`, { s: '#eceef1', sw: 1 }); }).join(''));
  });
}
