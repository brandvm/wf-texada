// Customer Portal & eCommerce, Page 14 rebuild, Figma 2970:23317 (2026-12-17).
// The screens on the photos of the Online store tabs 2 to 5 and the Less admin
// items 2 to 4. The menus and the contracts list are Rental's screens drawn
// again (rental-2279.mjs); the specials cards and the service request email
// are the product's own screenshots (img/ui-special-*.webp,
// img/ui-email-receipt.webp, cut with Figma's crop).
import { INK, GREY } from './lib.mjs';

export default function ecommerce2970(make, shared) {
  const { win, menu, contractsScreen, T } = shared;
  const PAGE = 'eCommerce';
  const SH = [18, 44, 0.22];

  /* ---------------------------------------------- Store tabs (520 × 360, the panel's Visual) */
  // A product menu in a window 275 wide, as Figma's "Window · real UI" frames.
  const menuWin = (id, name, figma, alt, title, rows, y, h, xr) => make(id, PAGE, name, figma, 520, 360, { crop: true, T: 8, alt }, (d) => {
    const k = 275 / (xr + 40);
    d.add(d.a('up', 0.1, 0.8, win(d, 123, y, 275, h, d.at(0, 22, menu(d, title, 35, xr, rows, 0.4, 0), k), { bar: 22, rx: 8, sh: SH }), { by: 24 }));
  });

  // Live availability (2970:24877).
  menuWin('e9-availability', 'Availability menu', '2970:24919', 'The Availability menu: current rental and sales inventory, requirements inquiry and recalculate availability, each with its code',
    'AVAILABILITY', [['Current Rental Inventory', 'RSEQ10R'], ['Current Sales Inventory', 'RSEQ10S'], ['Requirements Inquiry By Product/Group', 'RSRQ15'], ['Recalculate Inventory Availability', 'RSRQ91']], 93, 175, 525);

  // Your specials (2970:25067): product cards from the store, one leaving the panel at the right.
  make('e10-specials', PAGE, 'Store product cards', '2970:25097', 520, 360, { crop: true, T: 8, alt: 'Store product cards with daily, weekly and monthly rates: air compressors from $78.00 a day, each with an add to cart button' }, (d) => {
    const C = [[1, 88, 90.7, 193, 0.1], [2, 249, 90.7, 193, 0.35], [3, 410, 43.7, 193, 0.6], [4, 410, 268.7, 116, 0.75]];
    d.add(...C.map(([n, x, y, h, at]) => d.a('up', at, 0.7, d.card(x, y, 129, h, 4, { sh: [10, 26, 0.18] }) + d.img(`ui-special-${n}.webp`, x, y, 129, h, 4), { by: 18 })));
  });

  // Rent, buy or quote (2970:25254).
  menuWin('e11-quotes', 'Drafts and quotes menu', '2970:25296', 'The Drafts and Quotes menu: drafts, create draft, quotations and create quote, each with its code',
    'DRAFTS & QUOTES', [['Drafts', 'RSRQ04'], ['Create Draft', 'RSRQ04'], ['Quotations', 'RSQH01'], ['Create Quote', 'RSQH01']], 93, 175, 458);

  // Pay online (2970:25443).
  menuWin('e12-transactions', 'Transactions menu', '2970:25485', 'The Transactions menu: missed rental transactions, counter payment and in yard return slip reprint, each with its code',
    'TRANSACTIONS', [['Missed Rental Transactions', 'RSMR01'], ['Counter Payment', 'ARPC01'], ['In Yard Return Slip Reprint', 'RSSWH10']], 104, 152, 458);

  /* ---------------------------------------------- Less admin (652 × 628) */
  // Automatic emails (2970:24685): the service request receipt the customer gets.
  make('e13-email', PAGE, 'Service request email', '2970:24744', 652, 628, { T: 8, alt: 'The email a customer gets for a service request: a 2-ton sheepsfoot roller, the issue, contract 2340, who asked and the site' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, win(d, 146, 83, 360, 463, d.r(0, 22, 360, 441, '#f7f8f9') + d.img('ui-email-receipt.webp', 0, 25.2, 360, 425), { bar: 22, rx: 12, sh: SH }), { by: 24 }));
  });

  // Accounts link automatically (2970:24750): the customer list, a company per account.
  make('e14-accounts', PAGE, 'Customer list', '2970:24804', 652, 628, { T: 8, alt: 'The customer list: unassigned, ABC Construction Ltd., Blue Ribbon Construction and Sanderson Contracting' }, (d) => {
    const dots = (x, cy) => [0, 3.4].map((dx) => [-3, 0, 3].map((dy) => d.c(x + dx, cy + dy, 0.8, '#b9c1ca')).join('')).join('');
    const rows = [['—', 'UNASSIGNED'], ['1', 'ABC CONSTRUCTION LTD.'], ['2', 'BLUE RIBBON CONSTRUCTION'], ['3', 'SANDERSON CONTRACTING']];
    const body = d.r(0, 22, 346, 193, '#fff')
      + T(d, 19, 51, 'Customer #', 10.5, 600, GREY) + d.p('M96.5 55V47m-3 3l3-3l3 3', { s: INK, sw: 1.1 }) + dots(113, 51)
      + T(d, 172, 51, 'Name', 10.5, 600, GREY) + d.p('M199 47.5h8M199 51h6M199 54.5h4', { s: '#9aa3ad', sw: 1 }) + dots(232, 51) + d.p('M0 67H346', { s: '#e4e7eb', sw: 1 })
      + rows.map(([n, name], i) => { const cy = 85 + i * 35.2;
        return d.a('fade', 0.7 + i * 0.15, 0.4, T(d, 19, cy, n, 10, 500, INK) + T(d, 172, cy, name, 10, 500, INK)) + (i < 3 ? d.p(`M0 ${cy + 17.6}H346`, { s: '#e4e7eb', sw: 1 }) : ''); }).join('')
      + d.only(2.2, 7.2, d.r(0, 102.6, 346, 35.2, '#ffcd34', { 'fill-opacity': 0.16 }));
    d.add(d.a('up', 0.1, 0.8, win(d, 153, 206, 346, 215, body, { bar: 22, rx: 8, sh: SH }), { by: 24 }));
  });

  // Set it up your way (2970:24810): the contracts list with its table view.
  // The window runs to the picture's foot, as in Figma.
  make('e15-contracts', PAGE, 'Contracts list', '2970:24864', 652, 628, { crop: true, T: 8, alt: 'The Contracts screen with its table view: contracts 10000238 to 10000248, created, date out and location 010 Guelph' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, win(d, 108, 162, 436, 480, d.r(0, 22, 436, 458, '#f6f7f9') + d.at(3, 36, contractsScreen(d), 424 / 880), { bar: 22, rx: 12, sh: SH }), { by: 24 }));
  });
}
