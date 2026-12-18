// Rental Management, Page 14 rebuild, Figma 2970:7157 (2026-12-17). The cards
// on the five step rows (Quote, Reserve, Check out, Deliver, Return). Each
// canvas is the whole 560 × 560 picture (the photo is a separate image on the
// page), so a card sits where Figma puts it. Numbers are Figma's, card by card.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INK, GREY, YEL, GREEN, LINE, textWidth } from './lib.mjs';

const RED = '#e23d45', FIELD = '#f4f5f7';
const here = path.dirname(fileURLToPath(import.meta.url));

// One photo used several times in a drawing: its data goes in once (in defs)
// and each copy is a <use> of it, clipped to its own rounded box.
const photo = (d, file, w, h) => {
  const id = d.uid('p'), data = fs.readFileSync(path.join(here, 'img', file)).toString('base64');
  d.defs += `<image id="${id}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" href="data:image/webp;base64,${data}"/>`;
  return (x, y, rx) => d.clip(d.r(x, y, w, h, '#000', { rx }), `<use href="#${id}" x="${x}" y="${y}"/>`);
};

export default function rental2970(make, { scan }) {
  // Text with Figma's box height, so it sits as in the design.
  const T = (d, x, y, str, size, w, fill, h, o = {}) => d.t(x, y, str, size, w, fill, { lh: h, ...o });
  // The cards: white, 17 radius, a thin line and Figma's soft shadow.
  const shell = (d, x, y, w, h, body, o = {}) => d.card(x, y, w, h, o.rx ?? 17, { s: LINE, sw: o.sw ?? 0.85, sh: o.sh ?? [13.6, 34, 0.16, '#0f1729'] }) + d.at(x, y, body);
  // A title, a grey line under it and a status pill on the right.
  const head = (d, title, sub, pill, color) => T(d, 17.9, 17.9, title, 12.75, 700, INK, 16) + T(d, 17.9, 35.6, sub, 9.35, 500, GREY, 11)
    + d.a('pop', pill.at, 0.45, d.r(322.2 - pill.w, 23.3, pill.w, 17.8, color, { rx: 8.9, 'fill-opacity': 0.14 }) + T(d, 322.2 - pill.w / 2, 26.7, pill.label, 9.35, 600, color, 11, { a: 'm' }), { by: 0.7 })
    + d.r(17.9, 58.5, 304.3, 0.9, LINE);
  const button = (d, y, label, at, o = {}) => d.a('pop', at, 0.5, d.loop('pulse', 1.8, d.r(17.9, y, 304.3, 31.7, YEL, { rx: 8.5 }) + T(d, 170, y + 9.3, label, 11.05, 600, INK, 13, { a: 'm' }), { delay: o.delay ?? 0.6 }), { by: 0.85 });
  const dot = (d, x, y, c, s = 6.8) => d.c(x + s / 2, y + s / 2, s / 2, c);
  const tick = (d, x, y, at) => d.draw(at, 0.35, `M${x} ${y + 4}l2.6 2.6l5.4-6`, { st: { s: GREEN, sw: 1.3 } });

  /* ---------------------------------------------- Quote (2970:7301) */
  make('r26-quote', 'Rental', 'Quote from live rates', '2970:7301', 560, 560, { T: 8, alt: 'Quote #Q-2048 from live rates: a telehandler, a scissor lift and a light tower with the units available at each branch, $1,950 before tax, then Convert to reservation' }, (d) => {
    const L = [['Telehandler 10K', '$1,250', 'Guelph · 3 available', '1 week', 71.2], ['Scissor lift 19\'', '$390', 'Guelph · 5 available', '3 days', 110.5], ['Light tower', '$310', 'Toronto · 2 available', '1 week', 149.8]];
    const rows = L.map(([name, price, where, len, y], i) => d.a('up', 0.6 + i * 0.3, 0.5, T(d, 17.9, y, name, 10.2, 600, INK, 12) + T(d, 322.2, y, price, 10.2, 600, INK, 12, { a: 'e' })
      + d.loop('blink', 1.8, dot(d, 17.9, y + 18, GREEN), { delay: i * 0.3 }) + T(d, 31.5, y + 15.9, where, 9.35, 500, GREY, 11) + T(d, 322.2, y + 15.4, len, 10.2, 600, GREY, 12, { a: 'e' }), { by: 6 })).join('');
    const total = d.r(17.9, 189.1, 304.3, 0.9, LINE) + d.a('fade', 1.5, 0.4, T(d, 17.9, 201.9, 'Total (before tax)', 10.2, 500, GREY, 12))
      + d.count(1.6, 1, [0, 1250, 1640, 1950].map((v) => '$' + v.toLocaleString('en-US')), (s) => T(d, 322.2, 201.9, s, 10.2, 600, INK, 12, { a: 'e' }));
    d.add(d.a('up', 0.1, 0.8, shell(d, 110, 180, 340, 275, head(d, 'Quote #Q-2048', 'Created from live rates', { w: 51, label: 'DRAFT', at: 0.5 }, GREY) + rows + total + button(d, 225.8, 'Convert to reservation', 2.8)), { by: 24 }));
  });

  /* ---------------------------------------------- Reserve (2970:7354) */
  make('r27-reserve', 'Rental', 'Availability at every branch', '2970:7354', 560, 560, { T: 8, alt: 'A telehandler from Monday to Friday, live availability at each branch: Guelph 3 available, Toronto 1 available, Calgary on rent, Edmonton in service, then Hold and stage unit' }, (d) => {
    const B = [['Guelph', '3 available', GREEN, 71.2, 32.5], ['Toronto', '1 available', GREEN, 115.6, 30], ['Calgary', 'On rent', GREY, 157.5, 30], ['Edmonton', 'In service', RED, 199.5, 30]];
    const rows = B.map(([name, st, c, y, h], i) => {
      const sx = 310.8 - textWidth(st, 10.2, 500) - 13.6;
      return d.a('up', 0.6 + i * 0.25, 0.5, d.r(17.9, y, 304.3, h, FIELD, { rx: 8.5 })
        + (i === 0 ? d.a('fade', 1.9, 0.4, d.r(17.9, y, 304.3, h, '#fff') + d.r(17.9, y, 304.3, h, YEL, { rx: 8.5, 'fill-opacity': 0.16, s: YEL, sw: 1.275 })) : '')
        + T(d, i ? 28.1 : 29.3, y + (h - 13) / 2 + 0.5, name, 11.05, 600, INK, 13)
        + d.loop('blink', 1.8, dot(d, sx, y + h / 2 - 3.4, c), { delay: i * 0.2 }) + T(d, sx + 13.6, y + h / 2 - 6, st, 10.2, 500, GREY, 12), { by: 6 });
    }).join('');
    d.add(d.a('up', 0.1, 0.8, shell(d, 110, 133, 340, 291, head(d, 'Telehandler 10K', 'Mon 14 → Fri 18 · live availability', { w: 133, label: 'NO DOUBLE BOOKINGS', at: 1.6 }, GREEN) + rows + button(d, 241.4, 'Hold & stage unit', 2.5)), { by: 24 }));
  });

  /* ---------------------------------------------- Check out (2970:7436) */
  make('r28-check-out', 'Rental', 'Contract ready to sign', '2970:7436', 560, 560, { T: 8.5, alt: 'Contract #3031 for Blue Ribbon Construction, ready: customer details and rates carried over, check-out photos saved to the unit, the customer’s signature, then Sign and check out' }, (d) => {
    const L = [['Customer details carried over', 71.2], ['Rates & terms carried over', 95.1], ['Check-out photos saved to unit', 119]];
    const lines = L.map(([s, y], i) => d.a('up', 0.6 + i * 0.3, 0.5, T(d, 17.9, y, s, 10.2, 500, INK, 12), { by: 5 }) + tick(d, 313.6, y + 2, 0.9 + i * 0.3)).join('');
    const ex = photo(d, 'checkout-excavators.webp', 96.9, 61.2);
    const photos = [17.9, 121.6, 225.3].map((x, i) => d.a('pop', 1.7 + i * 0.15, 0.5, ex(x, 142.9, 6.8), { by: 0.85 })).join('');
    const sig = d.a('fade', 2.3, 0.4, d.r(17.9, 216, 304.3, 55.2, FIELD, { rx: 8.5 }) + T(d, 28.1, 224.5, 'Customer signature', 9.35, 500, GREY, 11))
      + d.at(29.7, 242.3, d.draw(2.6, 1.2, 'M0 14.62C2.1 19.55 10.08 17.08 12.7 9.68C15.33 2.29 16.91-5.11 19.01 4.75C21.11 14.62 23.74 24.48 25.84 14.62C27.94 4.75 30.04 19.55 32.67 17.08C34.77 14.62 36.35 12.15 37.4 9.68', { st: { s: INK, sw: 1.7 } }));
    d.add(d.a('up', 0.1, 0.8, shell(d, 110, 113, 340, 333, head(d, 'Contract #3031', 'Blue Ribbon Construction', { w: 51, label: 'READY', at: 4 }, GREEN) + lines + photos + sig + button(d, 283.1, 'Sign & check out', 3.9)), { by: 24 }));
  });

  /* ---------------------------------------------- Deliver (2970:7468, 2970:7474) */
  // The phone is Figma's own mockup and map screen (img/delivery-phone.webp, the
  // part inside the picture, at 2x).
  make('r29-deliver', 'Rental', 'Delivery stop on a phone', '2970:7464', 560, 560, { T: 8, alt: 'A driver’s route map on a phone, and delivery stop 2 of 5: telehandler to the job site, dropped off at 10:42 AM, signed by the site lead' }, (d) => {
    const ticket = T(d, 13.3, 13.3, 'Delivery · Stop 2 of 5', 11.76, 700, INK, 14) + T(d, 13.3, 28.9, 'Telehandler 10K → Job site', 8.62, 500, GREY, 11)
      + d.a('fade', 1.8, 0.4, d.loop('blink', 1.8, dot(d, 13.3, 50.1, GREEN, 6.3)) + T(d, 25.9, 47.7, 'Dropped off', 9.41, 500, INK, 11))
      + d.count(1.8, 0.8, ['10:39 AM', '10:40 AM', '10:41 AM', '10:42 AM'], (s) => T(d, 182.6, 47.7, s, 9.41, 600, GREY, 11, { a: 'e' }))
      + d.a('fade', 2.7, 0.4, T(d, 13.3, 66.6, 'Signed by site lead', 9.41, 500, INK, 11)) + d.draw(3, 0.35, 'M175 71l2.4 2.4l5-5.6', { st: { s: GREEN, sw: 1.2 } });
    d.add(d.a('up', 0.1, 0.9, d.img('delivery-phone.webp', 143, 151, 274, 409, 0, { fit: 'xMidYMin slice' }), { by: 40 }),
      d.a('right', 1.1, 0.7, shell(d, 56, 358, 196, 91, ticket, { rx: 6.27, sw: 0.78, sh: [12.5, 31.4, 0.16, '#0f1729'] }), { by: 30 }));
  });

  /* ---------------------------------------------- Return (2970:7545) */
  make('r30-return', 'Rental', 'Check-in compared with check-out', '2970:7545', 560, 560, { T: 8.5, alt: 'Check-in of a telehandler compared with its check-out photo, new damage boxed in red, then Add to invoice or Create work order; status available at all branches' }, (d) => {
    const out = [17.9, 58.5, 147.9, 93.5], inn = [174.3, 58.5, 147.9, 93.5];
    const ld = photo(d, 'checkin-loader.webp', 147.9, 93.5);
    const photos = d.a('fade', 0.6, 0.5, ld(out[0], out[1], 8.5) + T(d, 17.9, 157.1, 'Check-out', 9.35, 500, GREY, 11))
      + d.a('fade', 0.9, 0.5, ld(inn[0], inn[1], 8.5) + T(d, 174.3, 157.1, 'Check-in', 9.35, 500, GREY, 11))
      + scan(d, 255.9, 97.6, 47.6, 34, 2.2, { photo: inn, c: RED, fo: 0, sw: 0, rx: 5.1 })
      + d.a('pop', 2.2, 0.5, d.r(255.9, 97.6, 47.6, 34, 'none', { rx: 5.1, s: RED, sw: 1.7, 'stroke-dasharray': '5.1 3.4', 'stroke-linecap': 'butt' }), { by: 1.6 });
    const actions = d.a('up', 3, 0.5, d.r(17.9, 180, 147.9, 31.7, INK, { rx: 8.5 }) + T(d, 91.85, 189.3, 'Add to invoice', 11.05, 600, '#fff', 13, { a: 'm' })
      + d.r(172.6, 180, 149.6, 33.4, '#fff', { rx: 8.5, s: LINE, sw: 0.85 }) + T(d, 247.4, 190.2, 'Create work order', 11.05, 600, INK, 13, { a: 'm' }), { by: 6 })
      + d.a('fade', 3.4, 0.4, d.loop('blink', 1.8, dot(d, 17.9, 227.9, GREEN)) + T(d, 31.5, 225.3, 'Status: Available', 10.2, 600, INK, 12) + T(d, 322.2, 225.3, 'All branches', 10.2, 600, GREY, 12, { a: 'e' }));
    d.add(d.a('up', 0.1, 0.8, shell(d, 110, 152, 340, 255, head(d, 'Check-in · Telehandler 10K', 'Compared with check-out', { w: 88, label: 'NEW DAMAGE', at: 2.7 }, RED) + photos + actions), { by: 24 }));
  });
}

