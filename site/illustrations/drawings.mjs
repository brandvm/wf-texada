// All the drawings. Numbers come from the Figma layers named in `figma`.
// Titles and paragraphs of the cards are left out: in Webflow they are text.
import fs from 'node:fs';
import home2209 from './home-2209.mjs';
import rental2279 from './rental-2279.mjs';
import service2259 from './service-2259.mjs';
import financial2758 from './financial-2758.mjs';
import ecommerce2758 from './ecommerce-2758.mjs';
import rental2970 from './rental-2970.mjs';
import financial2970 from './financial-2970.mjs';
import ecommerce2970 from './ecommerce-2970.mjs';
import service2970 from './service-2970.mjs';
import integrations2106 from './integrations-2106.mjs';
import ascendPlatform from './ascend-platform.mjs';
import { Drawing, INK, GREY, BLUE, YEL, GREEN, AMBER, LINE, TINT, CREAM, textWidth } from './lib.mjs';

const list = [];
const make = (id, page, name, figma, w, h, opts, draw) => { const d = new Drawing(id, w, h, { ...opts, page, name, figma, alt: opts.alt }); draw(d); list.push(d); };
const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
const steps = (to, k = 10, f = Math.round) => Array.from({ length: k }, (_, i) => f(to * (1 - (1 - i / (k - 1)) ** 2)));
const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const ring = (cx, cy, r) => `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}Z`;
const warn = (d, x, y, w, sw) => d.p(`M${x + w / 2} ${y}L${x + w} ${y + w * 0.885}H${x}Z`, { s: BLUE, sw }) + d.p(`M${x + w / 2} ${y + w * 0.33}v${w * 0.21}M${x + w / 2} ${y + w * 0.715}v.01`, { s: BLUE, sw });
const cam = (d, x, y, k) => d.at(x, y, d.p('M0 1.4H2.1L3.1 0H7.9L9 1.4H11V9H0Z', { s: BLUE, sw: 1.4 }) + d.c(5.5, 4.8, 2.2, 'none', { s: BLUE, sw: 1.4 }), k);

/* Shared pieces */
const scan = (d, x, y, w, h, at, o = {}) => {
  const L = Math.min(w, h) * 0.3, sw = o.sw ?? 2, rx = o.rx ?? 6, C = o.c ?? YEL;
  return d.a('pop', at, 0.6, d.r(x, y, w, h, C, { rx, 'fill-opacity': o.fo ?? 0.15, s: C, sw }), { by: 1.7, ease: 'cubic-bezier(.16,1,.3,1)' })
    + d.only(at - 0.9, at - 0.1, d.clip(d.r(...o.photo, '#000'), d.move([[at - 0.9, 0, 0], [at, 0, o.photo[3]]], d.r(o.photo[0], o.photo[1] - 1, o.photo[2], 2, C) + d.r(o.photo[0], o.photo[1] - 34, o.photo[2], 34, d.grad([[0, C, 0], [1, C, 0.35]])))));
};
const wave = (d, x0, cy, hs, pitch, bw, on, colorOn, colorOff, at, dur) => {
  const bar = (i, c) => d.r(x0 + i * pitch, cy - hs[i] / 2, bw, hs[i], c, { rx: bw / 2 });
  let s = hs.map((_, i) => bar(i, colorOff)).join('');
  const n = on, st = dur / n;
  for (let i = 0; i < n; i++) s += d.a('fade', at + i * st, 0.12, d.loop('wave', 1.1 + (i % 4) * 0.15, bar(i, colorOn), { delay: -(i % 5) * 0.23 }));
  return s;
};
const status = (d, x, y, w, label, color, tx) => d.r(x, y, w, 18, color, { rx: 9, 'fill-opacity': 0.13 }) + d.loop('blink', 1.8, d.c(x + 9.5, y + 9, 2.5, color)) + d.t(x + (tx ?? 17), y + 3, label, 10, 600, color);

/* ------------------------------------------------ Home */
make('h1-check-in', 'Home', 'Check-in and damage rows', '726:14016', 332, 144, { T: 6, alt: 'Check-in photos done, new damage flagged' }, (d) => {
  const row = (y, at, icon, title, sub, w, label) => d.a('up', at, 0.7,
    d.card(14.3, y, 302.7, 51, 11, { sh: [2.2, 9, 0.07] }) + d.r(25.4, y + 10, 31, 31, TINT, { rx: 6.7 }) + icon + d.t(67.6, y + 11.4, title, 13, 600) + d.t(67.6, y + 29.6, sub, 8.3, 500, GREY, { ls: 0.06 })
    + d.a('pop', at + 0.7, 0.45, d.r(305.9 - w, y + 16.6, w, 17.7, CREAM, { rx: 9 }) + d.t(305.9 - w + 22.2, y + 20, label, 9.4, 600))
    + d.draw(at + 1.05, 0.35, `M${305.9 - w + 10} ${y + 25.5}l1.5 1.5l3-3`, { st: { s: BLUE, sw: 1.3 } }));
  d.add(row(17.5, 0.3, cam(d, 35.4, 38.5, 1), 'Check-in photos', 'VS CHECK-OUT PHOTOS', 56.9, 'Done'), row(75.5, 1.3, d.loop('pulse', 1.6, warn(d, 34.7, 95.5, 12.5, 1.4)), 'New damage', 'IN UNDER 3 MINUTES', 69.9, 'Flagged'));
});

make('h2-security', 'Home', 'Security list', '726:14066', 278, 190, { T: 8, alt: 'Security report, information security and cloud hosting, each checked' }, (d) => {
  const icons = [
    (x, y) => d.at(x, y, d.p('M4.7 0L9.5 2V5.4C9.5 8.4 7.4 10.8 4.7 12.2C2 10.8 0 8.4 0 5.4V2Z', { s: BLUE, sw: 1.4 }) + d.p('M2.7 6L4.1 7.4L6.8 4.7', { s: BLUE, sw: 1.4 })),
    (x, y) => d.at(x, y + 0.3, d.r(0, 4.8, 9.5, 6.8, 'none', { rx: 1.4, s: BLUE, sw: 1.4 }) + d.p('M2 4.8V2.7A2.7 2.7 0 0 1 7.5 2.7V4.8', { s: BLUE, sw: 1.4 })),
    (x, y) => d.at(x - 1.2, y + 2, d.p('M2 7.8H8.8C9.6 7.8 10.3 7.6 10.8 7.1C11.3 6.6 11.7 5.9 11.7 5.2C11.8 4.5 11.5 3.8 11 3.3C10.6 2.7 9.9 2.4 9.2 2.3C8.8 1.5 8.2.9 7.4.5C6.7 0 5.8 0 4.9 0C4 .1 3.2.5 2.6 1.1C2 1.8 1.6 2.6 1.4 3.4C1 3.6.5 3.9.3 4.4C0 4.8 0 5.3 0 5.8C0 6.4.3 6.8.7 7.2C1 7.5 1.5 7.7 2 7.8Z', { s: BLUE, sw: 1.4 })),
  ];
  const rows = [['SOC 2 Type II', 'SECURITY REPORT', 0], ['ISO/IEC 27001:2022', 'INFORMATION SECURITY', 1], ['Cloud hosted', 'HOSTING AND UPGRADES', 2]];
  const row = (y, i, at) => d.a('up', at, 0.7, d.card(14, y, 250, 50, 11, { sh: [2.2, 9, 0.07] }) + d.r(24.9, y + 9.8, 30.4, 30.4, TINT, { rx: 6.5 }) + icons[i](35.3, y + 18.9) + d.t(66.2, y + 10.9, rows[i][0], 13, 600) + d.t(66.2, y + 29.1, rows[i][1], 8.15, 500, GREY, { ls: 0.06 })
    + d.a('pop', at + 0.5, 0.45, d.c(242.1, y + 25, 10.9, CREAM)) + d.draw(at + 0.85, 0.35, `M239.1 ${y + 25.2}l2 2l4-4.1`, { st: { s: BLUE, sw: 1.2 } }), { by: 40 });
  d.add(d.mask(d.r(-100, 0, 478, 290, d.grad([[0, '#fff', 0], [0.22, '#fff', 1]])), row(7, 0, 0.3) + row(64.6, 1, 0.9) + row(122.2, 2, 1.5)));
});

make('h3-expertise', 'Home', '30+ years chart', '726:14103', 331, 140, { pad: [0, 3, 0, 3], T: 6.5, alt: 'A line that rises over 30 years' }, (d) => {
  const area = 'M0 136L31.7 119.3L63.5 105.5L95.2 100L127 86.1L158.7 75.1H190.5L222.2 58.5H254L282.9 33.6H308.9L331 17V136Z';
  const line = 'M0 136.5L43.3 128.1L86.6 117L127 108.7L158.7 94.8H196.3L228 81L259.8 81L288.6 61.5H314.6L331 50.5';
  const reveal = d.a('growX', 0.3, 2, d.r(0, 0, 331, 140, '#fff'));
  d.add(d.r(0, 44.7, 285, 1.2, '#d3d9df', { o: 0.4 }), d.r(0, 84.4, 285, 1.2, '#d3d9df', { o: 0.4 }));
  d.add(d.mask(reveal, d.p(area, { f: d.grad([[0, '#deebf4', 1], [1, '#deebf4', 0]]) })));
  d.add(d.draw(0.3, 2, line, { st: { s: d.grad([[0, BLUE, 0.1], [1, BLUE, 1]], { x1: 0, y1: 1, x2: 1, y2: 0 }), sw: 1.4 } }));
  d.add(d.a('pop', 1.7, 0.5, d.loop('ping', 2, d.c(229.3, 80.5, 5, YEL))), d.a('pop', 1.7, 0.5, d.c(229.3, 80.5, 5, YEL, { s: '#fff', sw: 2.5 })));
  d.add(d.a('up', 1.9, 0.6, d.card(80.3, 9, 156.8, 62, 12.4, { sh: [2.5, 10, 0.07] }) + d.count(1.9, 1.1, steps(30, 9), (v) => d.t(92.7, 22.4, v === 30 ? '30+ years' : `${v} years`, 15, 600)) + d.t(92.7, 46.6, 'OF INDUSTRY EXPERTISE', 9.3, 500, GREY, { ls: 0.06 })));
});

const inventory = (d, x, y, k, at) => d.at(x, y, d.card(0, 0, 328, 231, 8, { s: LINE, sh: [8, 28, 0.1] }) + d.p('M0 33V8Q0 0 8 0H320Q328 0 328 8V33Z', { f: '#f1f5fa' }) + d.p('M0 33H328', { s: '#e3e9f0' })
  + d.r(12, 11, 10, 12, 'none', { rx: 1.6, s: '#3b4656', sw: 1.4 }) + d.r(14.5, 9, 5, 3.4, '#3b4656', { rx: 1 }) + d.p('M14.5 15.5h5M14.5 18.8h5', { s: '#3b4656', sw: 1.1 }) + d.t(30, 10.5, 'INVENTORY', 10.5, 700, '#3b4656')
  + [[10, '#63d297', '#4db27e', 'IN', 14, 'Products coming in today', 0], [171, '#ea3d5a', '#ea3d5a', 'OUT', 8, 'Products going out today', 0.35]].map(([cx, bg, fg, l, v, cap, dl]) => d.a('up', at + dl, 0.6, d.r(cx, 46, 147, 134, '#fff', { rx: 5, s: LINE }) + d.p(`M${cx} 80V51Q${cx} 46 ${cx + 5} 46H${cx + 142}Q${cx + 147} 46 ${cx + 147} 51V80Z`, { f: bg }) + d.t(cx + 73.5, 54.5, l, 14, 700, '#fff', { a: 'm' }) + d.count(at + dl + 0.2, 1.1, steps(v, Math.min(v + 1, 10)), (n) => d.t(cx + 73.5, 92, String(n), 28, 700, fg, { a: 'm' })) + d.t(cx + 73.5, 129, cap, 9.6, 500, GREY, { a: 'm' }) + d.t(cx + 73.5, 152, 'View in Calendar', 10, 600, '#8a94a6', { a: 'm' }))).join('')
  + d.r(95, 192, 138, 28, '#cdd5e1', { rx: 5 }) + d.t(164, 199.7, 'View In/Out Calendar', 10, 600, '#fff', { a: 'm' }), k);
make('h4-inventory', 'Home', 'Inventory in and out', '726:14164', 380, 280, { T: 6, alt: 'Inventory: 14 products coming in, 8 going out' }, (d) => d.add(inventory(d, 26, 18, 1, 0.3)));

// The return inspection card (check-out against check-in), at x, y and scale k.
const compare = (d, x, y, k) => d.at(x, y, d.card(0, 0, 376, 321, 10, { s: LINE, sw: 1.6, sh: [12.5, 37, 0.1] })
  + d.a('up', 0.3, 0.6, d.img('excavator.webp', 23.5, 80, 158.2, 122.2, 9.4) + d.t(23.5, 211.6, 'Check-out', 17.2, 500, GREY)) + d.a('up', 0.6, 0.6, d.img('excavator.webp', 194.3, 80, 158.2, 122.2, 9.4) + d.t(194.3, 211.6, 'Check-in', 17.2, 500, GREY))
  + scan(d, 272.6, 127, 53.3, 40.7, 2.2, { sw: 3, rx: 4.7, photo: [194.3, 80, 158.2, 122.2] })
  + d.a('right', 2.6, 0.6, d.r(23.5, 23.5, 278.7, 37.7, CREAM, { rx: 19 }) + d.t(69.2, 30.4, 'New damage flagged', 19.4, 600)) + d.draw(3, 0.4, 'M44.1 42.5l3 3l6.1-6.2', { st: { s: BLUE, sw: 2.7 } })
  + d.r(23.5, 251.4, 133.2, 42.9, INK, { rx: 9.4 }) + d.t(37.6, 262.4, 'Bill damage', 17, 600, '#fff') + d.r(166.1, 251.4, 190.3, 42.9, '#fff', { rx: 9.4, s: LINE, sw: 1.6 }) + d.t(181.8, 262.4, 'Create work order', 17, 600)
  + d.only(3.9, 4.35, d.r(23.5, 251.4, 133.2, 42.9, '#fff', { rx: 9.4, 'fill-opacity': 0.25 })), k);
make('h5-compare', 'Home', 'Check-out against check-in', '726:14168', 424, 376, { T: 7.5, alt: 'Check-out and check-in photos side by side, new damage boxed' }, (d) => d.add(compare(d, 24, 18)));

make('h6-menu', 'Home', 'Reservations menu', '726:14189', 412, 352, { T: 7, alt: 'Reservations and contracts menu' }, (d) => {
  const rows = [['Reservations', 'RSRH01'], ['Create Reservation', 'RSRH01'], ['Log Reservation Deposit Reminder Calls', 'RSRH36'], ['Contracts', 'RSCH01B'], ['Create Contract', 'RSCH01B'], ['Rental Returns', 'RSCD04'], ['Add Deposits', 'RSCH15'], ['Consolidate Contracts', 'RSCH42']];
  const y = (i) => 55 + i * 29.5;
  d.add(d.at(26, 18, d.card(0, 0, 360, 302, 8, { s: LINE, sh: [10, 34, 0.1] }) + d.t(18, 16, 'RESERVATIONS & CONTRACTS', 13, 700) + d.p('M18 41H346', { s: '#eef1f4', sw: 1.4 })
    + d.only(2, 5.6, d.move([[2, 0, 0], [2.6, 0, 0], [3, 0, 88.5], [3.8, 0, 88.5], [4.2, 0, 118], [5.6, 0, 118]], d.r(10, y(0) - 4, 340, 27, TINT, { rx: 6 })))
    + rows.map(([l, c], i) => d.a('up', 0.3 + i * 0.1, 0.5, d.t(24, y(i) + 1.5, l, 11.8, 500, '#3b4656') + (() => { const w = textWidth(c, 8, 'mono') + 16; return d.r(338 - w, y(i), w, 18, '#eef4ff', { rx: 9, s: '#c6dbff' }) + d.t(346 - w, y(i) + 3.8, c, 8, 'mono', '#2f4fd6'); })())).join('')));
});

make('h7-help', 'Home', 'In-app help panel', '726:14198', 322, 350, { T: 8, alt: 'In-app help panel that scrolls' }, (d) => {
  const body = ['This page holds every Contract your business', 'has written, with the newest at the top. Counter', 'staff come here to find a Contract, check who it', 'is for, when it goes out and comes back and', 'what is owed on it.'];
  d.add(d.at(26, 18, d.card(0, 0, 270, 300, 10, { s: LINE, sh: [10, 34, 0.1] }) + d.clip(d.r(0, 0, 270, 300, '#000', { rx: 10 }),
    d.r(6, 4, 35, 19, '#eef2ff', { rx: 5 }) + d.t(13, 7.5, 'Help', 9.2, 700, '#3456c8') + d.t(49, 7.5, 'Assistant', 9.2, 500, GREY) + d.p('M219 10l-3.5 3l3.5 3M224 10l-3.5 3l3.5 3M239 13v-3.4h3.4M246 13v3.4h-3.4M256 10l6 6M262 10l-6 6', { s: GREY, sw: 1 }) + d.p('M0 27H270', { s: LINE })
    + d.t(12, 33, 'ON THIS PAGE', 6.8, 600, '#8a94a6', { ls: 0.08 }) + d.t(256, 32.5, 'Collapse all  ·  Expand all', 7.2, 500, GREY, { a: 'e' })
    + d.move([[0.2, 0, 0], [2, 0, 0], [2.5, 0, 16], [3.2, 0, 16], [3.7, 0, 32], [6.8, 0, 32], [7.4, 0, 0], [8, 0, 0]], d.r(8, 47, 252, 16, '#eef2ff', { rx: 4 }))
    + ['Introduction', 'How to Reach this Page', 'Contracts', '  Results Table', '  Common Tasks', 'Coming from Service, Rental, and Financials'].map((s, i) => d.a('up', 0.3 + i * 0.1, 0.5, d.t(s.startsWith(' ') ? 21 : 13, 49.5 + i * 16, s.trim(), 8.8, 500, i === 0 ? '#3456c8' : GREY))).join('')
    + d.p('M0 145H270', { s: LINE }) + d.t(13, 150.5, 'Introduction', 8.6, 700) + d.p('M0 167H270', { s: LINE })
    + d.clip(d.r(0, 168, 270, 132, '#000'), d.move([[0.2, 0, 0], [3.8, 0, 0], [4.9, 0, -26], [6.8, 0, -26], [7.4, 0, 0], [8, 0, 0]], d.t(13, 179, 'Contracts', 12.5, 700) + d.r(13, 203, 241, 140, '#fff', { rx: 6, s: LINE }) + d.t(23, 212, 'INTRODUCTION', 8.6, 700) + d.p('M233 215l2.8 2.8l2.8-2.8', { s: GREY, sw: 1 }) + d.p('M23 229H226', { s: LINE }) + body.map((s, i) => d.a('fade', 1 + i * 0.2, 0.6, d.t(23, 237 + i * 15, s, 8.9, 500, GREY))).join(''))))));
});

make('h8-yard', 'Home', 'Yard photo', '737:7570', 1440, 900, { T: 9, alt: 'An equipment yard seen from above, with a scan and live pins', bg: 'none' }, (d) => {
  const pin = (x, y, at) => d.a('pop', at, 0.5, d.loop('ping', 2.2, d.c(x, y, 20, YEL))) + d.a('pop', at, 0.5, d.c(x, y, 13, '#fff', { filter: d.shadow(4, 12, 0.35) }) + d.c(x, y, 7, YEL));
  d.add(d.clip(d.r(0, 0, 1440, 900, '#000', { rx: 20 }), d.img('yard.webp', 0, 0, 1440, 900) + d.r(0, 450, 1440, 450, d.grad([[0, '#12171c', 0], [1, '#12171c', 0.85]]))
    + d.only(0.4, 7.6, d.r(0, 0, 1440, 900, BLUE, { 'fill-opacity': 0.42 }))
    + d.only(0.6, 2.6, d.move([[0.6, 0, 0], [2.8, 0, 1000]], d.r(0, -200, 1440, 200, d.grad([[0, YEL, 0], [1, YEL, 0.4]])) + d.r(0, -2, 1440, 4, YEL)))
    + d.draw(4.2, 1.2, 'M905 520C905 640 1200 560 1200 690', { st: { s: YEL, sw: 4 } }) + pin(905, 520, 2.6) + pin(1200, 690, 3.6)));
});

const contracts = (d, w, at, rows) => d.r(0, 22, w, 265, '#f6f8fa') + d.r(0, 0, w, 22, '#f9f9fb') + [13, 23.5, 34].map((x) => d.c(x, 12, 3, LINE)).join('')
  + d.t(17, 34, 'Rent  /  Counter  /  Reservations & Contracts  /  Contracts', 9.3, 500, GREY) + d.t(17, 55, 'Contracts', 14.5, 700) + d.p('M112 58.6l1.7 3.5l3.8.5l-2.8 2.7l.7 3.8l-3.4-1.8l-3.4 1.8l.7-3.8l-2.8-2.7l3.8-.5Z', { f: '#5b656f' }) + d.c(144, 64.5, 5.2, 'none', { s: '#4da3dd', sw: 1.2 }) + d.t(144, 59.6, '?', 8, 600, '#4da3dd', { a: 'm' })
  + d.t(17, 117, 'Date Out', 9.8, 600, GREY) + [64, 187].map((x) => d.r(x, 111.5, 98, 23.5, '#fff', { rx: 4, s: '#dfe3e8' }) + d.t(x + 8, 117, 'yyyy-mm-dd', 9.6, 500, '#4a5560') + d.r(x + 83, 118.5, 8, 8, 'none', { rx: 1, s: INK, sw: 1.3 }) + d.p(`M${x + 83} 121h8`, { s: INK, sw: 1.6 })).join('') + d.t(171.5, 117, 'to', 9.6, 500, GREY, { a: 'm' }) + d.r(293, 111.5, 98, 23.5, '#fff', { rx: 4, s: '#dfe3e8' }) + d.t(303, 117, 'All Dates', 9.6, 500, '#4a5560') + d.p('M379 121.5l3 3l3-3', { s: INK, sw: 1.4 })
  + d.r(17, 146.5, 234, 23.5, '#fff', { rx: 4, s: '#dfe3e8' }) + d.type(at + 0.3, 1.8, 25, 152.2, 'Search by contract#, customer #, customer name', 9, 500, '#a3acb6', { cursor: INK })
  + d.r(428, 144, 86, 28, '#fff', { rx: 4, s: '#e9edf1' }) + d.p('M471 144v28', { s: '#e9edf1' }) + d.p('M435 158Q443 150 451 158Q443 166 435 158Z', { f: INK }) + d.c(443, 158, 2.6, '#fff') + d.c(443, 158, 1.4, INK) + d.p('M458 157l2.4 2.4l2.4-2.4M501 157l2.4 2.4l2.4-2.4', { s: GREY, sw: 1.2 }) + d.p('M482 152h6l3 3v9h-9ZM479 159h7m-2.2-2.2l2.2 2.2l-2.2 2.2', { s: INK, sw: 1.1 })
  + d.r(17, 181, 479, 110, '#fff') + [['Contract#', 26], ['Created', 153], ['Date Out', 263.5], ['Location', 384]].map(([s, x]) => d.t(x, 189.5, s, 10.5, 600) + [0, 4].map((dx) => [0, 4, 8].map((dy) => d.c(x + textWidth(s, 10.5, 600) + 12 + dx, 191.5 + dy, 1, '#b9c1ca')).join('')).join('')).join('')
  + d.p('M17 210.5H496', { s: LINE }) + rows.map((r, i) => d.a('up', at + 0.6 + i * 0.35, 0.6, d.t(26, 220.5 + i * 32.5, r[0], 10, 500, '#4a5560') + d.t(153, 220.5 + i * 32.5, r[1], 10, 500, '#4a5560') + d.t(263.5, 220.5 + i * 32.5, r[2], 10, 500, '#4a5560') + d.t(384, 220.5 + i * 32.5, r[3], 10, 500, '#4a5560') + d.p(`M17 ${243 + i * 32.5}H496`, { s: LINE }))).join('')
  + d.r(496, 181, 18, 110, '#f1f3f6') + [0, 3.5, 7].map((x) => d.r(500.5 + x, 205, 2.4, 7, '#a3acb6')).join('') + `<g transform="translate(502 220) rotate(90)">${d.t(0, -7, 'Columns', 9.5, 500, '#a3acb6')}</g>`;
const ROWS = [['10000248', '2026-11-01 22:30', '2026-11-01', '010 — Guelph'], ['10000247', '2026-11-01 01:28', '2026-10-31', '010 — Guelph']];
make('h9-rental', 'Home', 'Rental Management', '726:14245', 766, 371, { pad: [0, 2, 32, 0], T: 8, alt: 'Contracts list with an inventory card on top' }, (d) => d.add(
  d.a('up', 0.2, 0.8, d.card(33, 83, 536, 288, 10, { sh: [8, 30, 0.12] }) + d.clip(d.r(33, 83, 536, 288, '#000', { rx: 10 }), d.at(33, 83, contracts(d, 536, 0.6, ROWS))), { by: 40 }),
  d.a('pop', 2.1, 0.6, d.loop('float', 4, inventory(d, 521.5, 32, 0.6, 2.4), { by: 4 }), { by: 0.8 })));

make('h10-work-order', 'Home', 'Work order steps', '726:14265', 446, 290, { T: 8.5, alt: 'A work order moving from inspection to repair, with parts in stock and ordered' }, (d) => {
  const X = [59, 141.7, 224.3, 307], y = 96;
  const tick = (x, at) => d.a('pop', at, 0.45, d.c(x, y, 8, INK)) + d.draw(at + 0.3, 0.3, `M${x - 3.4} ${y}l2.3 2.3l4.5-4.7`, { st: { s: '#fff', sw: 1.6 } });
  d.add(d.card(33, 21, 300, 123, 12, { s: LINE, sh: [16, 40, 0.1] }), d.t(50, 37, 'Work order #4821', 13, 700), status(d, 219, 36, 97, 'IN PROGRESS', AMBER), d.t(50, 64, 'Telehandler 10K · Unit 118', 11, 500, GREY),
    d.r(68, 95, 230, 2, LINE), d.a('growX', 1, 0.6, d.r(68, 95, 64.7, 2, INK)), d.a('growX', 2, 0.6, d.r(150.7, 95, 64.7, 2, INK)),
    X.map((x) => d.c(x, y, 9.5, '#fff') + d.c(x, y, 7.5, '#fff', { s: '#c9ced4', 'stroke-dasharray': '2 2' })).join(''), tick(X[0], 0.5), tick(X[1], 1.6),
    d.a('pop', 2.6, 0.5, d.loop('ping', 2, d.c(X[2], y, 8, YEL)) + d.c(X[2], y, 8, YEL) + d.c(X[2], y, 3, INK)),
    d.t(50, 115, 'Inspection', 9.5, 500, GREY), d.t(129, 115, 'Parts ordered', 9.5, 500, GREY), d.t(222, 115, 'Repair', 9.5, 600), d.t(281, 115, 'Invoice', 9.5, 500, GREY),
    d.a('left', 3.2, 0.8, d.card(206, 146, 200, 97, 12, { s: LINE, sh: [16, 40, 0.12] }) + d.t(223, 161, 'Parts', 11, 500, GREY) + d.a('up', 3.6, 0.5, d.t(223, 184, 'Relay 24V', 13, 600) + d.t(389, 185.5, 'In stock · 6', 10.5, 600, GREEN, { a: 'e' })) + d.a('up', 3.9, 0.5, d.t(223, 210, 'Wiring harness', 13, 600) + d.t(389, 211.5, 'Ordered', 10.5, 600, AMBER, { a: 'e' })), { by: 60 }));
});

const store = (d, h, file, at) => {
  const press = at + 3, bone = (x, y, w, hh, rx = 4) => d.before(at + 1, d.r(x, y, w, hh, '#eef1f4', { rx }));
  return d.card(0, 0, 250, h, 12, { s: LINE, sh: [14, 36, 0.12] }) + [14, 25, 36].map((x) => d.c(x, 19.5, 3, LINE)).join('') + d.r(44, 11, 195, 17, '#f4f5f7', { rx: 6 }) + d.type(at, 0.9, 52, 14, 'rent.yourcompany.com', 9, 500, GREY, { hold: 0.3 })
    + d.r(11, 38, 228, 92, '#eef1f4', { rx: 8 }) + bone(17, 142, 108, 14) + bone(149, 140, 84, 18, 9)
    + d.a('fade', at + 0.4, 0.8, d.img(file, 11, 38, 228, 92, 8)) + d.a('up', at + 0.9, 0.6, d.t(17, 141, 'Telehandler 10K', 13, 700) + status(d, 149, 140, 84, 'AVAILABLE', GREEN), { by: 6 })
    + d.r(17, 164, 216, 27, '#fff', { rx: 6, s: LINE }) + d.before(at + 1.4, d.t(26, 171, 'Pick your dates', 11, 500, '#8a94a6')) + d.type(at + 1.7, 1, 26, 171, 'Mon 14 → Fri 18', 11, 500, INK, { hold: 0.2 })
    + d.r(17, 197, 216, 32, YEL, { rx: 7 }) + d.t(125, 205, 'Reserve online', 13, 600, INK, { a: 'm' }) + d.only(press, press + 0.35, d.r(17, 197, 216, 32, INK, { rx: 7, 'fill-opacity': 0.14 }))
    + d.only(press + 0.5, d.T - 1, d.r(17, 197, 216, 32, GREEN, { rx: 7 })) + d.only(press + 0.7, d.T - 1.2, d.tick(83, 208.5, 11, INK, 2) + d.t(133, 205, 'Reserved', 13, 600, INK, { a: 'm' }));
};
// The whole window, so its shadow is complete. The card in Webflow crops the bottom.
make('h11-storefront', 'Home', 'Online storefront', '726:14302', 306, 246, { pad: [28, 36, 60, 24], T: 8, alt: 'An online storefront where a telehandler is reserved' }, (d) => d.add(d.at(56, 0, store(d, 246, 'tele-228.webp', 0.4)),
  d.a('pop', 2, 0.5, d.loop('float', 4, d.card(0, 50, 119, 27, 8, { sh: [6, 18, 0.16] }) + d.t(10, 56, '24/7', 12, 700, BLUE) + d.t(44, 57, 'Rent online', 11, 500), { by: 4 }))));

// Rental's online rentals banner (Page 14, 2758:6732): the same storefront, the
// size Figma gives it (400 wide), with the banner's crane photo.
make('r25-storefront-banner', 'Rental', 'Online storefront, banner', '2758:6732', 464, 450, { T: 8, alt: 'An online storefront: a telehandler available Monday 14 to Friday 18, reserved online' }, (d) => d.add(d.at(44, 25, store(d, 239, 'crane-760.webp', 0.4), 1.5)));

make('h12-financial', 'Home', 'Paid against invoiced', '726:14347', 326, 140, { T: 6.5, alt: 'Bars for paid and invoiced amounts in April' }, (d) => {
  const bars = [[229.5, 254.2], [205.6, 283], [265.4, 265.4], [229.5, 254.2], [242.2, 281.6], [204.9, 281.6], [223.2, 223.2], [244.3, 254.2], [223.2, 244.3]];
  const pid = d.uid('p'); d.defs += `<pattern id="${pid}" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#d3f3fb"/><rect width="1.4" height="3" fill="#bcecf7"/></pattern>`;
  ['$1M', '$500K', '$200K', '$0'].forEach((s, i) => d.add(d.t(0, i * 30.4 - 0.3 + 1, s, 8, 500, '#3b4656'), d.p(`M30 ${6.6 + i * 30.3}H326`, { s: '#a9c6d8', sw: 0.7, 'stroke-dasharray': '6 5' })));
  bars.forEach(([a, b], i) => { const x = 35 + i * 33.1, base = 105.2, f = (v) => v - 199; const top = f(a), mid = f(b);
    d.add(top < mid ? d.a('growY', 0.3 + i * 0.09, 0.7, d.r(x, top, 19, base - top, `url(#${pid})`, { rx: 3 })) : '', d.a('growY', 0.9 + i * 0.09, 0.7, d.r(x, mid, 19, base - mid, BLUE, { rx: 3 }))); });
  d.add(d.t(0, 123, 'Paid vs invoiced · April', 9.8, 500, '#5b656f'), d.count(1, 1.4, steps(350, 10), (v) => d.t(228.5, 123, `$${v}K`, 9.8, 600, INK, { a: 'e' })), d.t(235, 123, '/', 9.8, 500), d.count(1, 1.4, steps(640, 10), (v) => d.t(277.4, 123, `$${v}K`, 9.8, 600, INK, { a: 'e' })));
});

make('h13-route', 'Home', 'Sales route map', '726:14411', 414, 250, { T: 8, alt: 'A sales route drawn on a map, a visit logged' }, (d) => {
  const o = (y) => y - 150, route = `M90 ${o(300)}C130 ${o(290)} 150 ${o(250)} 200 ${o(246)}C250 ${o(242)} 270 ${o(300)} 300 ${o(340)}`;
  const m = d.uid('m'); d.defs += `<mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="414" height="250">${d.draw(0.6, 2.2, route, { st: { s: '#fff', sw: 8 }, ease: 'cubic-bezier(.5,0,.3,1)' })}</mask>`;
  d.add(d.mask(d.r(0, 0, 414, 250, d.grad([[0, '#fff', 0], [0.27, '#fff', 1]])), d.p(`M-10 ${o(220)}C80 ${o(210)} 120 ${o(270)} 220 ${o(260)}C320 ${o(250)} 340 ${o(210)} 400 ${o(230)}M60 ${o(140)}L90 ${o(410)}M250 ${o(140)}C240 ${o(230)} 290 ${o(300)} 280 ${o(410)}`, { s: '#dde1e6', sw: 10 }) + d.p(`M-10 ${o(330)}L400 ${o(310)}M160 ${o(140)}L170 ${o(410)}M330 ${o(140)}L350 ${o(410)}`, { s: '#e9ecef', sw: 5 })),
    `<g mask="url(#${m})">${d.p(route, { s: BLUE, sw: 2.5, 'stroke-dasharray': '5 5' })}</g>`, d.c(90, o(300), 7, INK), d.c(90, o(300), 3, '#fff'),
    d.a('pop', 2.6, 0.5, d.loop('ping', 2, d.c(300, o(340), 14, YEL))), d.a('pop', 2.6, 0.5, d.c(300, o(340), 14, YEL, { 'fill-opacity': 0.25 }) + d.c(300, o(340), 8, YEL) + d.c(300, o(340), 3, INK)),
    d.a('up', 1.8, 0.7, d.card(150, o(220), 190, 80, 12, { s: LINE, sh: [16, 40, 0.12] }) + d.t(167, o(232.5), 'Visit logged', 12, 700) + d.a('pop', 2.4, 0.5, status(d, 271, o(231), 52, 'NEW', AMBER)) + d.t(167, o(255), 'ABC Construction · 2:40 pm', 10.5, 500, GREY) + d.a('right', 3.2, 0.6, d.t(167, o(274), 'Next: quote follow-up', 10.5, 600, BLUE), { by: 10 })));
});

make('h14-utilization', 'Home', 'Fleet utilization', '726:14473', 588, 260, { T: 7.5, alt: 'Fleet utilization rising to 78 percent in July' }, (d) => {
  const C = [[0, 252.2], 'C0 252.2 133.3 136 156 136.6C178.6 137.2 195 165.5 204.3 165.5C213.7 165.5 265.2 166.8 284.7 165.5C304.2 164.2 329.1 118.5 348.6 115.5C368.1 112.5 478.1 118.5 489.8 115.5C501.5 112.5 635.7 0 635.7 0'];
  const line = `M0 252.2${C[1]}`, pid = d.uid('p');
  d.defs += `<pattern id="${pid}" width="5.36" height="10" patternUnits="userSpaceOnUse"><rect width="2" height="10" fill="#fff"/></pattern>`;
  const g = d.grad([[0, '#c4d9e8'], [1, '#c9cffb', 0.85]], { x1: 0, y1: 0, x2: 1, y2: 0.3 });
  const reveal = d.a('growX', 0.3, 2.2, d.r(-20, 0, 660, 320, '#fff'));
  d.add(d.clip(d.r(0, 0, 588, 260, '#000', {}), d.at(-18.8, 4, d.mask(reveal, `<g><rect x="0" y="0" width="0" height="0"/>${(() => { const id = d.uid('m'); d.defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="0" width="680" height="320"><rect x="-20" width="680" height="320" fill="url(#${pid})"/></mask>`; return `<g mask="url(#${id})"><path d="${line}V310.6H0Z" fill="${g}"/></g>`; })()}</g>`) + d.draw(0.3, 2.2, line, { st: { s: BLUE, sw: 3.1 } })
    + d.a('fade', 2, 0.6, d.p('M425.4 120V251', { s: d.grad([[0, BLUE, 1], [1, BLUE, 0]], { gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: 120, y2: 251 }), sw: 3.1 })) + d.a('pop', 2, 0.5, d.loop('ping', 2.2, d.c(425.4, 115, 8, BLUE)) + d.c(425.4, 115, 6.4, '#fff', { s: BLUE, sw: 3.1 }))
    + d.a('up', 2.2, 0.6, d.card(274.8, 26, 187.2, 61.2, 9, { sh: [2.3, 9, 0.08] }) + d.t(289.4, 35, 'Fleet utilization · July', 11, 500, '#6f7780') + d.count(2.3, 1.2, steps(78, 10), (v) => d.t(289.4, 51, `${v}%`, 18, 500)) + d.a('pop', 3.3, 0.45, d.r(336, 51.5, 54, 22.5, '#e0f0e4', { rx: 4.5 }) + d.t(363, 54.5, '+3.4%', 13, 600, '#2f7636', { a: 'm' }))))));
});

const HS = [5.6, 14, 19.6, 11.2, 16.8, 23.8, 9.8, 21, 26.6, 14, 18.2, 8.4, 22.4, 28, 16.8, 11.2, 19.6, 25.2, 15.4, 8.4, 18.2, 23.8, 12.6, 18.2, 9.8, 21, 15.4, 7, 16.8, 22.4, 12.6, 8.4, 18.2, 14];
make('h15-ascend', 'Home', 'Ascend AI', '726:14487', 540, 272, { pad: [0, 8, 26, 0], T: 8.5, dark: true, alt: 'A voice note becomes a written note, and a return inspection flags new damage' }, (d) => d.add(
  d.r(6, 62, 296, 161, '#fff', { rx: 12, 'fill-opacity': 0.04, s: '#fff', 'stroke-opacity': 0.12 }), d.t(25, 79, 'Technician voice note', 13, 600, '#fff', { o: 0.9 }), d.t(283, 80.5, '0:18', 11, 500, '#fff', { a: 'e', o: 0.55 }),
  d.loop('pulse', 1.4, d.c(39, 124.4, 14, YEL) + d.r(35, 119.4, 3, 10, INK, { rx: 1 }) + d.r(40, 119.4, 3, 10, INK, { rx: 1 })), d.clip(d.r(62, 100, 226, 50, '#000'), wave(d, 65, 124.4, HS.slice(0, 32), 7, 2.8, 30, YEL, '#4a5157', 0.3, 2.6)),
  d.a('up', 3, 0.6, d.r(25, 153.8, 258, 50, '#fff', { rx: 8, 'fill-opacity': 0.06 }) + d.r(37, 171.3, 22, 15, YEL, { rx: 4, 'fill-opacity': 0.18 }) + d.t(48, 173.3, 'AI', 9, 700, YEL, { a: 'm' })), d.type(3.4, 1.2, 69, 163.8, 'Faulty relay replaced, wiring', 12, 500, '#fff', { o: 0.88, cursor: YEL, hold: 0.02 }), d.type(4.86, 0.4, 69, 178.8, 'repaired.', 12, 500, '#fff', { o: 0.88, cursor: YEL, hold: 0.8 }),
  d.r(294, 16, 220, 235, '#1c2126', { rx: 12, s: '#393e42', filter: d.shadow(14, 30, 0.45, '#000') }), d.t(307, 29.5, 'Return inspection', 12, 700, '#fff'), d.r(476, 29, 25, 16, YEL, { rx: 8, 'fill-opacity': 0.16 }), d.t(488.5, 31, 'AI', 9.5, 700, YEL, { a: 'm' }),
  d.img('tele-194.webp', 307, 55, 194, 96, 8), scan(d, 412, 90, 60, 42, 2.2, { photo: [307, 55, 194, 96], rx: 5 }), d.a('pop', 2.6, 0.45, d.r(411, 69, 47, 15, YEL, { rx: 4 }) + d.t(417, 71, '< 3 min', 9, 700)),
  d.a('right', 3, 0.5, d.t(307, 161, 'New damage flagged', 11.5, 600, '#fff', { o: 0.92 }), { by: 10 }), d.t(307, 185, 'More damage found', 10.5, 500, '#fff', { o: 0.55 }), d.count(3.2, 0.7, [0, 1, 2, 3, 4, 5], (v) => d.t(501, 185, `+${v}%`, 11, 700, YEL, { a: 'e' })),
  d.r(307, 208, 194, 28, YEL, { rx: 7 }), d.t(404, 215, 'Bill damage', 11.5, 600, INK, { a: 'm' }), d.only(4.8, 5.15, d.r(307, 208, 194, 28, INK, { rx: 7, 'fill-opacity': 0.16 }))));

// A stack of three row cards on a photo: the front card drops away and the
// others step forward. All four AI Card stacks share one width (SW), so one
// CSS width fits all of them.
const SW = 340;
const stack = (d, card) => {
  const T = d.T;
  // Three places: back, middle, front. The front card drops away, the rest step forward.
  const B = [18.3, -14.5 + 2.6, 0.817, 1], M = [9.6, -6, 0.905, 1], F = [0, 0, 1, 1], OUT = [0, 16, 1, 0], IN = [26, -17, 0.73, 0];
  const track = (i) => { // T split in 3 turns of 2s
    const pts = []; let cur = 2 - i; // i=0 back,1 middle,2 front
    const pos = [F, M, B]; pts.push([0, ...pos[cur]]);
    for (let k = 0; k < 3; k++) { const t = k * 2; pts.push([t + 1.4, ...pos[cur]]); if (cur === 0) { pts.push([t + 1.7, ...OUT], [t + 1.71, ...IN], [t + 2, ...B]); cur = 2; } else { cur -= 1; pts.push([t + 2, ...pos[cur]]); } }
    return d.rule(pts.map(([t, x, y, s, op]) => `${d.pc(t)}{transform:translate(${x}px,${y}px) scale(${s});opacity:${op};animation-timing-function:cubic-bezier(.6,0,.2,1)}`).join(''), T);
  };
  const base = [B, M, F];
  // Paint order cannot change in CSS, so each turn has its own order.
  d.add(`<g transform="translate(16 12)">`, [0, 1, 2].map((i) => `<g transform="translate(${base[i][0]} ${base[i][1]}) scale(${base[i][2]})" opacity="${base[i][3]}">${card(i)}</g>`).join(''), '</g>');
  const still = d.body; d.body = '';
  const moving = [0, 1, 2].map((i) => `<g class="${track(i)}">${card(i)}</g>`);
  // The order changes while the leaving card is invisible, so it comes back behind.
  const S = 1.705, on = (f, t) => (f === 0 ? `0%,${d.pc(S)}{opacity:1}${d.pc(S + 0.001)},${d.pc(4 + S)}{opacity:0}${d.pc(4 + S + 0.001)},100%{opacity:1}` : `0%,${d.pc(f)}{opacity:0}${d.pc(f + 0.001)},${d.pc(t)}{opacity:1}${d.pc(t + 0.001)},100%{opacity:0}`);
  const show = (k) => d.rule(on(k ? (k - 1) * 2 + S : 0, (k - 1) * 2 + S + 2), T);
  // Orders, back to front: turn 1 = B M F, turn 2 = F→back...
  const orders = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];
  d.add('<g transform="translate(16 12)">', orders.map((o, k) => `<g class="${show(k)}"${k ? ' opacity="0"' : ''}>${o.map((i) => moving[i]).join('')}</g>`).join(''), '</g>');
  d.stillBody = still;
};
const AI_IC = {
  mic: '<path d="M6.5 1.08C7.4 1.08 8.12 1.81 8.12 2.71V5.96C8.12 6.86 7.4 7.58 6.5 7.58C5.6 7.58 4.87 6.86 4.87 5.96V2.71C4.87 1.81 5.6 1.08 6.5 1.08Z" stroke="#125380" stroke-width="1.09" fill="none"/><path d="M2.71 5.42V5.96C2.71 6.96 3.11 7.93 3.82 8.64C4.53 9.35 5.49 9.75 6.5 9.75M6.5 9.75C7.51 9.75 8.47 9.35 9.18 8.64C9.89 7.93 10.29 6.96 10.29 5.96V5.42M6.5 9.75V11.92M6.5 11.92H4.33M6.5 11.92H8.67" stroke="#125380" stroke-width="1.09" stroke-linecap="round" fill="none"/>',
  help: '<path d="M11.38 6.5C11.37 7.35 11.14 8.18 10.72 8.91C10.29 9.65 9.69 10.26 8.95 10.69C8.22 11.11 7.39 11.34 6.54 11.35C5.69 11.35 4.86 11.14 4.12 10.73L1.63 11.38L2.28 8.88C1.9 8.23 1.68 7.51 1.63 6.76C1.59 6.01 1.71 5.26 2 4.57C2.29 3.88 2.74 3.26 3.3 2.77C3.87 2.28 4.54 1.93 5.27 1.74C5.99 1.55 6.75 1.53 7.48 1.68C8.22 1.83 8.91 2.15 9.5 2.61C10.09 3.07 10.57 3.66 10.89 4.33C11.22 5.01 11.38 5.75 11.38 6.5Z" stroke="#125380" stroke-width="1.09" stroke-linejoin="round" fill="none"/><path d="M5.2 5.04C5.32 4.75 5.53 4.52 5.81 4.37C6.08 4.23 6.39 4.18 6.7 4.24C7 4.29 7.27 4.45 7.48 4.69C7.68 4.92 7.79 5.22 7.8 5.53C7.8 6.45 6.5 6.72 6.5 7.31" stroke="#125380" stroke-width="1.09" stroke-linecap="round" fill="none"/><circle cx="6.5" cy="8.99" r=".6" fill="#125380"/>',
  chart: '<path d="M1.63 1.63V11.38H11.38" stroke="#125380" stroke-width="1.09" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M3.79 8.13L5.96 5.96L7.58 7.58L10.29 4.33" stroke="#125380" stroke-width="1.09" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M10.02 1.35L10.4 2.33L11.38 2.71L10.4 3.09L10.02 4.06L9.64 3.09L8.67 2.71L9.64 2.33Z" fill="#FCCB30"/>',
};
// One row card per item: [title, caption, badge]. The badge is cream (a draft)
// or green (a good answer). Every card of a stack has the widest item's width.
const rows = (d, ic, items, green) => {
  const bw = (b) => textWidth(b, 7.4, 600) + 12.4;
  const tw = Math.max(...items.map(([a, b]) => Math.max(textWidth(a, 9.57, 600), textWidth(b, 6.5, 500, 0.06))));
  const W = 42.6 + tw + 10 + Math.max(...items.map(([, , c]) => bw(c))) + 9.5;
  return (i) => { const [a, b, c] = items[i % items.length], w = bw(c), x = W - 9.5 - w;
    return d.card(0, 14.5, W, 41.7, 8.7, { s: '#dfe2e6', sw: 0.9, sh: [1.7, 7, 0.07] }) + d.r(9.6, 23.1, 24.3, 24.3, TINT, { rx: 5.2 }) + `<g transform="translate(15.25 28.75)">${AI_IC[ic]}</g>`
      + d.t(42.6, 24.5, a, 9.57, 600) + d.t(42.6, 38.2, b, 6.5, 500, GREY, { ls: 0.06 })
      + (green ? d.r(x, 28.2, w, 14.2, GREEN, { rx: 7, 'fill-opacity': 0.16 }) + d.t(x + 6.2, 30.8, c, 7.4, 600, GREEN) : d.r(x, 28.2, w, 14.2, CREAM, { rx: 7 }) + d.t(x + 6.2, 30.8, c, 7.4, 600)); };
};

make('h16-stack', 'Home', 'Damage card stack', '726:14679', SW, 78, { T: 6, alt: 'New damage cards dealt to the front of a stack' }, (d) => {
  const card = () => d.card(0, 14.5, 200, 41.7, 8.7, { s: '#dfe2e6', sw: 0.9, sh: [1.7, 7, 0.07] }) + d.r(9.6, 23.1, 24.3, 24.3, TINT, { rx: 5.2 }) + warn(d, 16.8, 31, 9.8, 1.1) + d.t(42.6, 24.5, 'New damage', 9.57, 600) + d.t(42.6, 38.2, 'IN UNDER 3 MINUTES', 6.5, 500, GREY, { ls: 0.06 }) + d.r(135, 28.2, 55.5, 14.2, CREAM, { rx: 7 }) + d.tick(142.8, 34.2, 3.5, BLUE, 1) + d.t(152.3, 30.8, 'Flagged', 7.4, 600);
  stack(d, card);
});

make('h31-voice-stack', 'Home', 'Voice note stack', '2209:13762', SW, 78, { T: 6, alt: 'Voice notes turned into drafted work orders, one after another' }, (d) => stack(d, rows(d, 'mic', [
  ['Voice note \u2192 work order', 'HANDS-FREE \u00b7 WO #1974', 'Drafted'], ['Voice note \u2192 work order', 'HANDS-FREE \u00b7 WO #1975', 'Drafted'], ['Voice note \u2192 work order', 'HANDS-FREE \u00b7 WO #1976', 'Drafted']])));

make('h32-help-stack', 'Home', 'Help answer stack', '2209:13920', SW, 78, { T: 6, alt: 'Questions about Texada answered from its guides, with sources' }, (d) => stack(d, rows(d, 'help', [
  ['Why is the Multiple Tags box greyed out?', 'ANSWER FROM TEXADA GUIDES', 'Sources'], ['How do I split a rental invoice?', 'ANSWER FROM TEXADA GUIDES', 'Sources'], ['Where do I set a damage waiver?', 'ANSWER FROM TEXADA GUIDES', 'Sources']], true)));

make('h33-insight-stack', 'Home', 'Fleet insight stack', '2209:14080', SW, 78, { T: 6, alt: 'Answers from live data: fleet utilization, idle units and time on rent' }, (d) => stack(d, rows(d, 'chart', [
  ['Fleet utilization \u00b7 July: 78%', 'FROM LIVE DATA \u00b7 OPEN ROWS \u2192', '+3.4%'], ['Idle units \u00b7 Branch 010: 12', 'FROM LIVE DATA \u00b7 OPEN ROWS \u2192', '\u22124'], ['Days on rent \u00b7 July: 21.6', 'FROM LIVE DATA \u00b7 OPEN ROWS \u2192', '+1.2']], true)));

make('h17-calculator', 'Home', 'Damage calculator', '726:14871', 1000, 360, { pad: [0, 14, 0, 16], T: 8, dark: true, alt: 'Damage you could bill each year, rising to 151,200 dollars as the slider moves' }, (d) => {
  const X = (v) => 20 + ((v - 50) / 1950) * 960, vals = [60, 100, 140, 180, 220, 260, 300, 340, 380, 420], end = X(420) , g = d.grad([[0, '#fff', 1], [1, '#fff', 0.35]], { gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: 40, y2: 170 });
  const y = 250;
  d.add(d.t(500, 6, 'DAMAGE YOU COULD BILL EACH YEAR', 12, 600, '#fff', { a: 'm', ls: 0.12, o: 0.55 }), d.count(0.6, 2.4, vals, (v) => d.t(478, 28, money(v * 360), 132, 600, g, { a: 'm', ls: -0.04 })), d.t(744, 133, '/yr', 24, 600, '#fff', { o: 0.5 }),
    d.r(20, y, 960, 4, '#fff', { rx: 2, 'fill-opacity': 0.12 }), d.a('growX', 0.6, 2.4, d.r(20, y, end - 20, 4, d.grad([[0, YEL, 0.35], [1, YEL, 1]], { x2: 1, y2: 0 }), { rx: 2 }), { ease: 'linear' }),
    ['50', '500', '1,000', '1,500', '2,000'].map((s, i) => { const x = X([50, 500, 1000, 1500, 2000][i]); return d.r(Math.min(x, 979), y + 12, 1, 6, '#fff', { 'fill-opacity': 0.25 }) + d.t(x, y + 26, s, 11, 'mono', '#fff', { a: i === 0 ? 's' : i === 4 ? 'e' : 'm', o: 0.5 }); }).join(''),
    `<g transform="translate(${end} 0)">`, d.move([[0.6, X(60) - end, 0], [3, 0, 0], [7.4, 0, 0], [7.9, X(60) - end, 0]], d.loop('pulse', 1.8, d.c(0, y + 2, 10, '#fff', { s: YEL, sw: 4, filter: d.shadow(0, 16, 0.5, YEL) })) + d.r(-81, y - 46, 163, 30, '#1f2b35', { rx: 15, s: '#fff', 'stroke-opacity': 0.16 }) + d.count(0.6, 2.4, vals, (v) => { const a = textWidth(String(v), 13, 700), b = textWidth(' returns a month', 13, 500), s = -(a + b) / 2; return d.t(s, y - 39, String(v), 13, 700, YEL) + d.t(s + a, y - 39, ' returns a month', 13, 500, '#fff'); }), { ease: 'linear' }), '</g>',
    d.t(194, 314, 'Returns with unbilled damage', 14, 400, '#fff', { o: 0.62 }), d.r(418, 306, 64, 32, '#fff', { rx: 8, 'fill-opacity': 0.05, s: '#fff', 'stroke-opacity': 0.16 }), d.t(431, 313, '3%', 15, 600, '#fff'), d.p('M462.5 320.5l3-3l3 3M462.5 323.5l3 3l3-3', { s: '#8b9196' }), d.t(505, 314, 'Average repair cost', 14, 400, '#fff', { o: 0.62 }), d.r(651, 306, 91, 32, '#fff', { rx: 8, 'fill-opacity': 0.05, s: '#fff', 'stroke-opacity': 0.16 }), d.t(664, 313, '$1,000', 15, 600, '#fff'), d.p('M722.5 320.5l3-3l3 3M722.5 323.5l3 3l3-3', { s: '#8b9196' }));
});

make('h18-faces', 'Home', 'Team faces', '736:7425', 262, 112, { pad: [0, 4, 6, 2], T: 6.5, alt: 'Three team members and the Texada mark' }, (d) => d.add(d.at(8, 6, [[0, 'face-1.webp'], [67, 'face-2.webp'], [134, 'face-3.webp']].map(([x, f], i) => d.a('right', 0.3 + i * 0.25, 0.8, d.c(x + 43.5, 43.5, 43.5, '#faf7ff') + d.img(f, x + 4, 4, 79, 79, 39.5), { by: 46 })).join('')
  + d.a('pop', 1.4, 0.6, d.loop('pulse', 2.4, d.c(221.3, 66.7, 20.3, d.grad([[0, '#333d47'], [1, INK]]), { filter: d.shadow(6.8, 15, 0.3) }) + d.mark(221.3 - 7.53, 56.7, 20)), { by: 0.3 }))));

// The intro plays once (the drawing is made with { once: true }); then only
// the loops run: a dot along every line, data in to Texada from the three
// systems on each side, and rings that spread from the Texada mark. Still: the finished hub.
make('h19-hub', 'Home', 'Integration hub', '726:15140', 966, 430, { pad: [2, 40, 4, 40], T: 2.4, once: true, dark: true, alt: 'Texada in the middle, with no trade-off: deep equipment workflows, industry-specific features and breadth across the business from legacy systems; cloud-native, AI-ready and easy to learn from new entrants' }, (d) => {
  const P = ['M95.8 64H277.5C289.5 64 299.5 68 307.5 76L422.5 168.2', 'M185.8 214.5H407.5', 'M95.8 364H277.5C289.5 364 299.5 360 307.5 352L422.5 259.8', 'M875.2 64H693.5C681.5 64 671.5 68 663.5 76L548.6 168.2', 'M782.7 214H563.5', 'M875.7 364H693.5C681.5 364 671.5 360 663.5 352L548.6 259.8'];
  const N = [[65.5, 64], [155.5, 214], [65.5, 364], [906, 64], [815.5, 214], [905.5, 364]];
  const H = [485.5, 214], LOOP = 2.2; // the hub; when the loops start
  // What each side brings (Figma 874:10881): Texada has both, no trade-off.
  const NAMES = ['Deep equipment workflows', 'Industry-specific features', 'Breadth across the business', 'Cloud-native', 'AI-ready', 'Easy to learn'];
  const fill = d.grad([[0, '#33383d'], [1, '#14171a']]);
  const ic = [(x, y) => d.at(x - 7, y - 6.5, d.p('M0 5.5H14M4 0V4M10 0V4M0 2.5H14V12.5H0Z', { s: '#fff', sw: 1.3, 'stroke-opacity': 0.85 })), (x, y) => d.at(x - 6.5, y - 6.5, d.p('M9.41 0C8.14 0 7 .72 6.14 1.66C5.43 2.6 5.34 4.05 5.61 5.3L.41 10.5C0 11 0 12 .41 12.5C1 13 2 13 2.41 12.5L7.61 7.3C8.86 7.6 10.2 7.4 11.24 6.76C12.3 5.9 12.91 4.8 12.91 3.5L10.61 5.8L8.41 5.2L7.81 3Z', { s: '#fff', sw: 1.3, 'stroke-opacity': 0.85 })), (x, y) => d.at(x - 5, y - 8, d.p('M3 4H7M3 7H7M0 0H10V16L8 14.7L6.3 16L5 14.7L3.6 16L2 14.7L0 16Z', { s: '#fff', sw: 1.3, 'stroke-opacity': 0.85 })), (x, y) => d.img('lg-a.webp', x - 17, y - 17, 34, 34), (x, y) => d.img('lg-b.webp', x - 17, y - 17, 34, 34), (x, y) => d.img('lg-c.webp', x - 19, y - 19, 38, 38)];
  d.add(
    // intro: the glow, the rings, the hub
    d.a('fade', 0, 0.9, d.c(...H, 200, d.grad([[0, BLUE, 1], [1, BLUE, 0]], { radial: true }))),
    [150, 112, 78].map((r, i) => d.a('pop', 0.1 + (2 - i) * 0.1, 0.8, d.c(...H, r, '#fff', { 'fill-opacity': [0, 0.03, 0.04][i], s: '#fff', 'stroke-opacity': [0.06, 0.07, 0.1][i] }), { by: 0.85 })).join(''),
    // loops: rings that spread from the hub, one after another, for good
    [0, 1, 2].map((k) => d.loop('ripple', 3.6, d.c(...H, 48, BLUE, { 'fill-opacity': 0.12, s: '#fff', 'stroke-opacity': 0.3 }), { by: 4.2, delay: LOOP - 0.4 + k * 1.2 })).join(''),
    // intro: the lines draw in, from every outer node to the hub
    P.map((p, i) => d.draw(0.5 + (i % 3) * 0.15, 0.9, p, { st: { s: '#fff', 'stroke-opacity': 0.18 } })).join(''),
    // loops: a dot along every line, from its system in to the hub
    P.map((p, i) => d.follow(p, 3.2, LOOP + i * 0.5, d.c(0, 0, 6, YEL, { 'fill-opacity': 0.25 }) + d.c(0, 0, 2.5, YEL), { travel: 62 })).join(''),
    N.map(([x, y], i) => d.a('pop', 0.9 + (i % 3) * 0.15, 0.6, d.c(x, y, 30, fill, { s: '#fff', 'stroke-opacity': 0.18, filter: d.shadow(10, 26, 0.3, '#000') }) + ic[i](x, y)) + d.a('fade', 1.3 + (i % 3) * 0.15, 0.5, d.t(x, y + 43, NAMES[i], 14, 400, '#fff', { a: 'm' }))).join(''),
    d.a('pop', 0.2, 0.7, d.c(...H, 48, fill, { s: '#fff', 'stroke-opacity': 0.18, filter: d.shadow(16, 40, 0.5, '#000') }) + d.loop('pulse', 3, d.mark(H[0] - 16.57, 192, 44), { delay: LOOP })),
    d.a('fade', 1.2, 0.6, d.t(H[0], H[1] + 62, 'NO TRADE-OFF', 14, 500, '#fff', { a: 'm', ls: 0.04 })),
    d.a('fade', 1.4, 0.6, d.t(64.5, 0, 'LEGACY SYSTEMS', 11, 'mono', YEL, { a: 'm', ls: 0.06 }) + d.t(906, 0, 'NEW ENTRANTS', 11, 'mono', YEL, { a: 'm', ls: 0.06 })));
});

home2209(make, { scan });

/* ------------------------------------------------ Solutions */
const tour = (id, name, figma, title, lines, btn, alt) => make(id, 'Solutions', name, figma, 452, 274, { T: 6, alt }, (d) => d.add(d.a('pop', 0.2, 0.7, d.card(26, 18, 398, 221, 10, { s: LINE, sh: [8, 28, 0.1] }) + d.t(225, 46, title, 23, 700, '#1b1545', { a: 'm' }) + lines.map(([s, w], i) => d.a('up', 0.6 + i * 0.15, 0.5, d.t(225, 90 + i * 22, s, 14.2, w, '#1b1545', { a: 'm' }))).join(''), { by: 0.9, ease: 'cubic-bezier(.16,1,.3,1)' }),
  d.a('up', 1.2, 0.6, d.r(175, 177, 100, 37, '#8d3fe0', { rx: 5 }) + d.t(225, 187, btn, 14, 600, '#fff', { a: 'm' })), d.only(3, 3.4, d.r(175, 177, 100, 37, '#1b1545', { rx: 5, 'fill-opacity': 0.25 })),
  d.only(1.9, 4.2, d.move([[1.9, 330, 258], [2.8, 236, 200], [4.2, 236, 200]], d.p('M0 0V17L4.4 13L7.2 19.6L10 18.4L7.2 12H13Z', { f: INK, s: '#fff', sw: 1.4 })))));
tour('s1-contract-tour', 'Contract tour card', '699:12487', 'Welcome', [['Experience how Texada’s software simplifies', 500], ['equipment rental, tracking, and customer', 500], ['management in this interactive tour.', 500]], 'Start Demo', 'Welcome card that starts a demo');
tour('s2-pay-tour', 'Texada Pay tour card', '699:12492', 'Texada Pay', [['Welcome to Your E-Commerce Storefront:', 700], ['Experience how easy it is for your customers to', 500], ['rent from you online 24/7.', 500]], 'Start Tour', 'Texada Pay card that starts a tour');

make('s3-storefront', 'Solutions', 'Storefront, large', '699:12530', 560, 560, { T: 8, alt: 'An online storefront where a telehandler is reserved' }, (d) => d.add(d.at(60, 36, store(d, 246, 'tele-401.webp', 0.4), 1.76)));

make('s4-accounts', 'Solutions', 'Account cards', '699:12619', 285, 290, { pad: [40, 160, 50, 20], T: 7, alt: 'Two customer account cards fanning out' }, (d) => {
  const g = d.grad([[0, '#3d4a54'], [0.6, '#262e36'], [1, '#12171c']], { x1: 0, y1: 0, x2: 1, y2: 1 }), sh = d.grad([[0, '#fff', 0], [0.5, '#fff', 0.16], [1, '#fff', 0]], { x2: 1, y2: 0 });
  const card = (name, acct) => d.r(0, 0, 230, 145, g, { rx: 14, s: '#fff', 'stroke-opacity': 0.14, filter: d.shadow(14, 40, 0.3) }) + d.clip(d.r(0, 0, 230, 145, '#000', { rx: 14 }), d.only(2.2, 4, d.move([[2.2, -140, 0], [3.7, 320, 0]], d.p('M0 0H60L20 145H-40Z', { f: sh })))) + d.logo(18, 20, 15) + d.t(18, 91, 'CUSTOMER ACCOUNT', 8, 'mono', '#fff', { ls: 0.08, o: 0.6 }) + d.t(18, 104, name, 13, 600, '#fff') + d.t(18, 124, acct, 9, 'mono', '#fff', { o: 0.65 }) + d.c(198, 114, 13, YEL, { 'fill-opacity': 0.9 }) + d.c(184, 114, 13, '#fff', { 'fill-opacity': 0.35 });
  const put = (x, y, at, by, s) => `<g transform="translate(${x} ${y}) rotate(-38)">${d.a('turn', at, 0.9, d.a('up', at, 0.9, s, { by: 60 }), { by, org: '0% 100%' })}</g>`;
  d.add(put(120, 160, 0.6, 22, card('Holt Equipment', 'ACCT 20931')), put(40, 120, 0.3, -12, card('ABC Construction', 'ACCT 10482')));
});

make('s5-contract', 'Solutions', 'Contract lines', '699:12644', 285, 280, { T: 7, alt: 'Contract lines added one by one, with a total' }, (d) => {
  const item = (y, at, name, price) => d.a('up', at, 0.7, d.card(24, y, 237, 92, 12, { sh: [8, 24, 0.1] }) + d.r(38, y + 16, 36, 36, INK, { rx: 8 }) + d.mark(56 - 7.55, y + 24, 20) + d.t(84, y + 18, name, 13, 600) + d.t(84, y + 38, price, 9, 'mono', GREY, { ls: 0.06 }) + d.a('pop', at + 0.6, 0.5, d.r(84, y + 58, 77, 18, GREEN, { rx: 9 }) + d.loop('blink', 1.8, d.c(95, y + 67, 5, '#fff')) + d.t(105, y + 61, 'Available', 10, 600, '#fff')));
  d.add(d.mask(d.r(-100, 0, 485, 280, d.grad([[0.76, '#fff', 1], [1, '#fff', 0]])), item(16, 0.3, 'Telehandler 10K', '$420 / DAY · LIVE') + item(120, 1.2, 'Scissor lift 26′', '$180 / DAY · LIVE') + d.a('up', 2.1, 0.7, d.card(24, 224, 237, 56, 12, { sh: [8, 24, 0.1] }) + d.t(40, 244, 'Contract total', 12, 500, GREY) + d.count(2.2, 1.4, steps(3000, 11, (v) => Math.round(v / 10) * 10), (v) => d.t(245, 242, `${money(v)}.00`, 15, 700, INK, { a: 'e' })))));
});

make('s6-swap', 'Solutions', 'Equipment swap', '699:12671', 285, 260, { T: 7, alt: 'Excavator 2087 is down and swapped for 2091' }, (d) => d.add(d.card(24, 20, 237, 150, 12, { sh: [8, 24, 0.1] }), d.t(42, 40, 'Replacement', 14, 600), d.a('pop', 2.6, 0.5, d.r(168, 38, 79, 18, YEL, { rx: 9 }) + d.c(179, 47, 5, INK) + d.t(189, 41, 'Swapped', 10, 600)),
  d.t(42, 100, '2087', 17, 700), d.t(42, 124, 'EXCAVATOR · DOWN', 8, 'mono', GREY), d.a('fade', 2.2, 0.5, d.t(243, 100, '2091', 17, 700, INK, { a: 'e' }) + d.t(243, 124, 'EXCAVATOR · READY', 8, 'mono', GREY, { a: 'e' })),
  d.p('M99 111H186', { s: LINE, sw: 1.5 }), d.a('growX', 0.8, 1.2, d.r(99, 110.2, 87, 1.6, YEL)), d.c(99, 111, 3.5, YEL), d.only(0.8, 2.1, d.move([[0.8, 99, 111], [2, 186, 111]], d.c(0, 0, 7, YEL, { 'fill-opacity': 0.3 }) + d.c(0, 0, 4, YEL), { ease: 'cubic-bezier(.65,0,.2,1)' })), d.a('pop', 1.9, 0.5, d.loop('ping', 2, d.c(186, 111, 5, YEL)) + d.c(186, 111, 3.5, YEL)),
  d.mask(d.r(-100, 0, 485, 360, d.grad([[0.5, '#fff', 1], [1, '#fff', 0.4]])), d.a('up', 3, 0.7, d.card(24, 186, 237, 52, 12, { sh: [8, 24, 0.1] }) + d.r(38, 202, 101, 18, GREEN, { rx: 9 }) + d.loop('blink', 1.8, d.c(49, 211, 5, '#fff')) + d.t(59, 205, 'No downtime', 10, 600, '#fff') + d.t(149, 204.5, 'On schedule', 11, 500, GREY)))));

make('s7-quote', 'Solutions', 'Instant quote', '699:12696', 285, 280, { T: 7.5, alt: 'A quote is written and sent in 2 minutes' }, (d) => d.add(d.mask(d.r(-100, -100, 485, 380, d.grad([[0.7, '#fff', 1], [1, '#fff', 0]])), d.card(24, 24, 237, 48, 12, { sh: [8, 24, 0.1] }) + d.c(49, 48, 9, 'none', { s: '#f3e6bd', sw: 1.6 }) + d.draw(0.4, 2.8, ring(49, 48, 9), { st: { s: YEL, sw: 1.8 }, ease: 'linear' }) + d.a('pop', 3.2, 0.5, d.only(3.2, 6.8, d.c(49, 48, 9, GREEN) + d.tick(44.6, 45.2, 8.8, '#fff', 1.8))) + d.before(3.2, d.t(68, 40, 'Writing the quote', 12, 500)) + d.a('fade', 3.3, 0.4, d.t(68, 40, 'Quote sent in 2 minutes', 12, 500))
  + d.card(24, 86, 237, 220, 12, { sh: [8, 24, 0.1] }) + d.t(42, 108, 'Quote', 15, 500) + d.t(243, 106, 'TOTAL', 8, 'mono', GREY, { ls: 0.08, a: 'e' }) + d.count(0.6, 2.4, steps(3840, 11, (v) => Math.round(v / 10) * 10), (v) => d.t(243, 120, `${money(v)}.00`, 13, 600, INK, { a: 'e' })) + d.a('fade', 2.6, 0.5, d.t(42, 134, 'IN STOCK · 6 UNITS', 8, 'mono', GREEN)) + [[172, 90.4], [194, 180.9], [216, 180.9], [238, 140.7]].map(([y, w], i) => d.a('growX', 0.6 + i * 0.5, 0.5, d.r(42, y, w, 12, '#e8ebf0', { rx: 3 }))).join(''))));

make('s8-damage', 'Solutions', 'Damage card, light', '699:12907', 240, 204, { pad: [2, 4, 6, 4], T: 6.5, alt: 'New damage flagged on a photo' }, (d) => d.add(d.at(23, 12, d.card(0, 0, 193, 158.4, 8, { s: '#dfe2e6', sw: 0.9, sh: [12, 30, 0.18] }) + d.img('tele-194.webp', 11.4, 11.4, 170.2, 84.2, 5.4) + scan(d, 103.5, 42.1, 52.6, 36.8, 1.6, { photo: [11.4, 11.4, 170.2, 84.2], sw: 1.2, rx: 4.3 }) + d.a('pop', 2, 0.45, d.r(102.6, 23.7, 40.5, 13.5, YEL, { rx: 3.5 }) + d.t(107.9, 25.4, '< 3 min', 7.9, 700)) + d.a('right', 2.4, 0.5, d.r(11.4, 104.4, 19.3, 19.3, TINT, { rx: 4.1 }) + warn(d, 17.2, 110.4, 7.8, 0.9) + d.t(39.5, 108.1, 'New damage flagged', 10.1, 600), { by: 10 }) + d.t(11.4, 131.6, 'More damage found', 7.6, 500) + d.r(153.7, 126.9, 27.9, 18.4, TINT, { rx: 3.2 }) + d.count(2.8, 0.8, [0, 1, 2, 3, 4, 5], (v) => d.t(167.6, 130.1, `+${v}%`, 9.65, 700, BLUE, { a: 'm' })))));

const HL = [3.5, 8.6, 12.1, 6.9, 10.4, 14.7, 6, 13, 16.4, 8.6, 11.2, 5.2, 13.8, 17.3, 10.4, 6.9, 12.1, 15.5, 9.5, 5.2, 11.2, 14.7, 7.8, 11.2, 6, 13, 9.5, 4.3, 10.4, 13.8, 7.8, 5.2, 11.2, 8.6, 3.5, 7.8, 12.1, 6];
make('s9-voice', 'Solutions', 'Voice note, light', '699:12968', 250, 112, { T: 7, alt: 'A technician voice note turned into text' }, (d) => d.add(d.at(6.5, 6, d.card(0, 0, 237, 98.4, 8, { s: '#dfe2e6', sh: [3, 8, 0.06] }) + d.t(11.5, 11.5, 'Technician voice note', 10.1, 600) + d.t(225.5, 11.5, '0:18', 10.1, 500, INK, { a: 'e' }) + d.loop('pulse', 1.4, d.c(23.5, 45.5, 12, YEL) + d.r(20.1, 41.2, 2.6, 8.6, INK, { rx: 0.9 }) + d.r(24.4, 41.2, 2.6, 8.6, INK, { rx: 0.9 })) + wave(d, 47.5, 45.5, HL, 4.25, 1.75, 23, YEL, '#d5dae0', 0.3, 2.4) + d.a('pop', 2.8, 0.5, d.r(11.5, 67.5, 19.3, 19.3, TINT, { rx: 4.1 }) + d.at(16.5, 72.5, d.p('M4.12 7.24L4.5 6.37C4.84 5.6 5.44 4.98 6.2 4.65L7.24 4.18C7.57 4.04 7.57 3.55 7.24 3.41L6.23 2.96C5.46 2.61 4.84 1.98 4.51 1.18L4.12.25C3.98-.08 3.51-.08 3.36.25L2.98 1.18C2.65 1.98 2.03 2.61 1.25 2.96L.24 3.41C-.08 3.55-.08 4.04.24 4.18L1.29 4.65C2.04 4.98 2.65 5.6 2.99 6.37L3.37 7.24C3.51 7.57 3.97 7.57 4.12 7.24ZM7.91 9.35L8.02 9.1C8.21 8.67 8.55 8.32 8.98 8.13L9.31 7.99C9.48 7.91 9.48 7.65 9.31 7.57L9 7.43C8.56 7.24 8.21 6.88 8.02 6.43L7.91 6.17C7.84 5.98 7.58 5.98 7.51 6.17L7.4 6.43C7.21 6.88 6.86 7.24 6.42 7.43L6.11 7.57C5.94 7.65 5.94 7.91 6.11 7.99L6.44 8.13C6.87 8.32 7.21 8.67 7.4 9.1L7.51 9.35C7.59 9.53 7.83 9.53 7.91 9.35Z', { f: BLUE }))) + d.type(3.2, 1.5, 38.9, 72.7, 'Faulty relay replaced, wiring repaired.', 7.6, 500, INK, { cursor: BLUE }))));

make('s10-calendar', 'Solutions', 'Fleet calendar', '699:13077', 552, 528, { T: 8, alt: 'A day calendar with reservations, deliveries, pickups and tasks' }, (d) => {
  const cols = [['Reservations', '#2fa58f', '4/16'], ['Deliveries', '#d11c5b', '4/10'], ['Pickups', '#0a9dba', '3/12'], ['Tasks', '#d9760a', '2/9']], X = (i) => 80 + i * 131;
  const slots = [[[149, 62, 1], [211, 62, 1], [273, 42, 1], [318, 52, 1], [381, 41, 0], [424, 52, 0]], [[149, 43, 1], [192, 43, 1], [235, 50, 1], [318, 42, 1], [381, 62, 2], [444, 40, 0]], [[149, 43, 1], [192, 62, 1], [254, 52, 1], [318, 62, 2], [381, 41, 0]], [[149, 62, 1], [211, 43, 1], [254, 43, 1], [318, 62, 2], [381, 62, 2], [444, 50, 1]]];
  const pid = d.uid('p'); d.defs += `<pattern id="${pid}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="12" fill="#fff" fill-opacity=".22"/></pattern>`;
  const ev = (x, y, h, c, kind, t) => { const on = kind !== 0, fg = on ? '#fff' : c; let s = d.r(x, y, 122, h - 3, on ? c : '#fff', { rx: 3, s: c, sw: 1.6 }); if (kind === 2) s += d.r(x, y, 122, h - 3, `url(#${pid})`, { rx: 3 }); s += d.t(x + 18, y + 4, '236235-004', 7.5, 700, fg) + d.r(x + 6, y + 5.5, 7, 7, 'none', { rx: 1.5, s: fg, sw: 1.2 }) + d.t(x + 116, y + 4, t, 7.5, 700, fg, { a: 'e' }); if (h > 45) s += d.t(x + 6, y + 18, '1011   Scissor Lift 20′ Platform', 6.6, 600, fg); if (h > 55) s += d.t(x + 6, y + 29, 'BL04   Boom Lift 30′', 6.6, 600, fg); return s + d.t(x + 18, y + h - 17, 'ABC Construction Ltd.', 6.8, 600, fg) + d.c(x + 9.5, y + h - 13, 3, 'none', { s: fg, sw: 1.1 }); };
  d.add(d.clip(d.r(0, 0, 552, 528, '#000', { rx: 14 }), d.r(0, 0, 552, 528, '#fff') + d.t(13, 10, 'Calendar', 12, 700) + d.r(0, 38, 552, 490, '#f6f7f9') + d.r(13, 92, 560, 436, '#fff') + d.r(13, 53, 106, 26, '#fff', { rx: 3 }) + d.t(21, 60, 'Aug 29, 2021', 10, 500) + d.r(130, 53, 27, 26, '#e3e6ea', { rx: 3 }) + d.p('M148 66h-9m3.5-3.5l-3.5 3.5l3.5 3.5', { s: '#a3acb6', sw: 1.6 }) + d.r(162, 53, 27, 26, '#fff', { rx: 3 }) + d.p('M171 66h9m-3.5-3.5l3.5 3.5l-3.5 3.5', { s: INK, sw: 1.6 }) + d.r(198, 53, 50, 26, '#fff', { rx: 3 }) + d.t(223, 60, 'Today', 10, 700, INK, { a: 'm' }) + d.r(253, 53, 124, 26, '#fff', { rx: 3 }) + d.c(266, 65, 3.8, 'none', { s: INK, sw: 1.6 }) + d.p('M269 68l3 3', { s: INK, sw: 1.8 }) + d.t(280, 60, 'Search...', 10, 500, '#8a94a6') + d.r(388, 53, 104, 26, '#fff', { rx: 3 }) + d.t(395, 60, 'Division(s)...', 10, 500, '#8a94a6') + d.p('M479 64.5l3 3l3-3', { s: INK, sw: 1.5 })
    + [['8:00 AM', 149], ['9:00 AM', 318], ['10:00 AM', 381], ['11:00 AM', 486]].map(([s, y]) => d.t(58, y - 6, s, 10, 500, '#4a5560', { a: 'e' })).join('')
    + cols.map(([n, c, k], i) => d.r(X(i) + 5, 100, 14, 14, c, { rx: 3 }) + d.tick(X(i) + 8.5, 104, 7, '#fff', 1.5) + d.t(X(i) + 26, 101, n, 10.5, 600, '#4a5560') + d.t(X(i) + 8, 132, 'Completed', 6.4, 700) + d.t(X(i) + 122, 132, k, 6.4, 700, INK, { a: 'e' })).join('')
    + slots.map((s, i) => s.map(([y, h, kind], j) => d.a('down', 0.3 + j * 0.28 + i * 0.12, 0.5, ev(X(i), y, h, cols[i][1], kind, ['8:00 AM', '8:30 AM', '8:45 AM', '9:30 AM', '10:00 AM', '10:45 AM'][j]), { by: 18 })).join('')).join('')
    + d.only(2.6, 7, d.move([[2.6, 0, 149], [6.8, 0, 500]], d.p('M66 0H560', { s: '#e5484d', sw: 1.5 }) + d.c(66, 0, 4, '#e5484d'), { ease: 'linear' }))));
});

make('s11-contracts', 'Solutions', 'Contracts window', '699:13082', 600, 350, { T: 7, alt: 'A window with a list of contracts' }, (d) => d.add(d.at(32, 22, d.r(-6, -6, 547, 297, '#33343f', { rx: 14, filter: d.shadow(10, 30, 0.14) }) + d.clip(d.r(0, 0, 535, 285, '#000', { rx: 9 }), contracts(d, 535, 0.2, ROWS) + d.only(2.4, 5.6, d.move([[2.4, 0, 0], [3.6, 0, 0], [4, 0, 32.5], [5.6, 0, 32.5]], d.r(17, 211, 479, 32, BLUE, { 'fill-opacity': 0.08 })))))));


// Rental Management, Figma 2279 (2026-12-10): the cards on the field, AI, fleet and billing photos.
export const rentalParts = rental2279(make, { scan, inventory });

// Service & Parts Management, Figma 2259:6719 (2026-12-16).
const serviceParts = service2259(make, { scan, inventory, compare, ...rentalParts });

// Financial Management, Figma 2758:12219 (2026-12-16).
const financialParts = financial2758(make, { ...rentalParts, ...serviceParts });
ecommerce2758(make, { ...rentalParts, ...serviceParts });

// Page 14 rebuild, Figma 2970 (2026-12-17).
rental2970(make, { scan, inventory, ...rentalParts, ...serviceParts });
financial2970(make, { ...rentalParts, ...serviceParts, ...financialParts });
ecommerce2970(make, { ...rentalParts, ...serviceParts });
service2970(make, { ...rentalParts, ...serviceParts });

/* ------------------------------------------------ Hero cards */
const hero = (d, s) => d.add(d.at(36, 26, d.card(0, 0, 320, 260, 18, { sh: [20, 50, 0.1] }) + s));
const heroHead = (d, a, b, w, label, color) => d.t(24, 22, a, 12, 400, GREY) + d.t(24, 40, b, 16, 700) + d.r(296 - w, 24, w, 18, color, { rx: 9, 'fill-opacity': 0.12 }) + d.loop('blink', 1.8, d.c(296 - w + 11, 33, 3, color)) + d.t(296 - w + 19, 27, label, 10, 600, color);
make('c1-availability', 'Hero cards', 'Availability card', '775:7859', 392, 336, { pad: [2, 2, 4, 2], T: 7, alt: 'Two telehandlers available at branch B' }, (d) => hero(d, heroHead(d, 'Telehandler 10K', 'Availability', 50, 'LIVE', GREEN) + d.count(0.8, 0.7, [0, 1, 2], (v) => d.t(24, 86, String(v), 56, 700)) + d.a('up', 1.4, 0.6, d.t(24, 160, 'units at Branch B · 12 km', 12, 500, GREY)) + d.a('right', 2.4, 0.6, d.t(24, 180, '↗ Quote sent', 12, 600, BLUE), { by: 10 })
  + d.p('M190 196H300M190 148H300', { s: LINE, 'stroke-dasharray': '3 4' }) + d.a('growY', 0.4, 0.6, d.r(194, 190, 24, 6, LINE, { rx: 3 })) + d.a('growY', 0.6, 0.9, d.r(233, 118, 24, 78, YEL, { rx: 8 })) + d.a('growY', 0.8, 0.7, d.r(272, 158, 24, 38, '#d3e0ea', { rx: 8 })) + d.a('pop', 1.4, 0.5, d.loop('ping', 2, d.c(245, 118, 6, INK)) + d.c(245, 118, 5, '#fff', { s: INK, sw: 2 }))
  + d.t(206, 212, 'A', 11, 500, GREY, { a: 'm' }) + d.t(245, 212, 'B', 11, 600, INK, { a: 'm' }) + d.t(284, 212, 'C', 11, 500, GREY, { a: 'm' }) + d.t(24, 232, '00:42 · Updated live', 10, 400, GREY, { o: 0.8 })));
make('c2-close-out', 'Hero cards', 'Job close-out ring', '775:7879', 392, 336, { pad: [2, 2, 4, 2], T: 7.5, alt: 'A job closed out: photos and signature done, hour meter next' }, (d) => hero(d, heroHead(d, 'Contract close-out', 'Closed out on the job', 69, 'MOBILE', AMBER) + d.c(84, 152, 48, 'none', { s: '#eef1f4', sw: 12 })
  + d.draw(0.5, 2.4, 'M84 104A48 48 0 1 1 42.4 176', { st: { s: YEL, sw: 12 } }) + d.draw(2.6, 0.5, 'M71 153L80 162L98 143', { st: { s: INK, sw: 4 } })
  + [['Photos', 117, 1], ['Signature', 151, 1.8]].map(([s, y, at]) => d.p(ring(177, y, 7.5), { s: '#c9ced4', 'stroke-dasharray': '2 2' }) + d.a('pop', at, 0.45, d.c(177, y, 8, INK)) + d.draw(at + 0.3, 0.3, `M173.5 ${y + 0.2}l2.3 2.3l4.6-4.8`, { st: { s: '#fff', sw: 1.6 } }) + d.t(194, y - 8.5, s, 13, 600)).join('') + d.loop('spin', 9, d.c(177, 185, 7.5, 'none', { s: '#c9ced4', 'stroke-dasharray': '2.4 2.3' })) + d.t(194, 176, 'Hour meter', 13, 500, GREY) + d.t(24, 232, 'Synced to the office', 10, 400, GREY, { o: 0.8 })));
make('c3-damage', 'Hero cards', 'Damage flagged', '775:7901', 392, 336, { pad: [2, 2, 4, 2], T: 7, alt: 'New damage flagged on a return photo in under 3 minutes' }, (d) => hero(d, heroHead(d, 'Return inspection', 'New damage flagged', 38, 'AI', AMBER) + d.img('tele-272.webp', 24, 80, 272, 116, 12) + scan(d, 177, 121, 72, 52, 1.6, { photo: [24, 80, 272, 116] }) + d.a('pop', 2, 0.45, d.r(176, 94, 58, 21, YEL, { rx: 6 }) + d.t(184, 98, '< 3 min', 11, 700)) + d.r(24, 210, 99, 29, INK, { rx: 8 }) + d.t(36, 217, 'Bill damage', 12, 600, '#fff') + d.only(3.4, 3.8, d.r(24, 210, 99, 29, '#fff', { rx: 8, 'fill-opacity': 0.25 })) + d.t(296, 219, 'Contract 10000248', 10, 400, GREY, { a: 'e', o: 0.8 })));
const HV = [10, 26, 34, 22, 30, 40, 18, 36, 44, 24, 30, 16, 38, 46, 28, 20, 34, 42, 26, 14, 32, 40, 22, 30, 18, 36, 26];
make('c4-voice', 'Hero cards', 'Voice note to clean note', '775:7915', 392, 336, { pad: [2, 2, 4, 2], T: 7.5, alt: 'A voice note becomes a clean written note' }, (d) => hero(d, heroHead(d, 'Work order', 'Voice note → clean note', 38, 'AI', AMBER) + d.loop('pulse', 1.4, d.c(35, 112, 11, YEL) + d.p('M32.5 107.5V116.5L39.5 112Z', { f: INK })) + wave(d, 56, 112, HV, 8.5, 4, 15, INK, '#d5dae0', 0.4, 2.6) + d.count(0.4, 2.6, [0, 3, 6, 9, 12, 15, 18], (v) => d.t(296, 146, `0:${String(v).padStart(2, '0')}`, 11, 600, GREY, { a: 'e' })) + d.r(24, 168, 272, 44, '#f7f8fa', { rx: 10 }) + d.type(3, 1, 38, 175, 'Faulty relay replaced,', 11, 500, INK, { hold: 0.2 }) + d.type(4, 0.7, 38, 190, 'wiring repaired.', 11, 500, INK, { hold: 0.2 }) + d.a('pop', 4.8, 0.45, d.c(274, 190, 9, INK)) + d.draw(5.1, 0.3, 'M270.2 190.2l2.6 2.6l4.8-5', { st: { s: '#fff', sw: 1.6 } }) + d.t(24, 232, 'Goes on the work order', 10, 400, GREY, { o: 0.8 })));

/* ------------------------------------------------ Integrations */
// Traced logo files in img/ (one or two flat colours), placed by their viewBox.
const art = (d, file, x, y, w, h, fill) => { const s = fs.readFileSync(new URL(`./img/${file}`, import.meta.url), 'utf8'); const [, , vw, vh] = s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const k = Math.min(w / vw, h / vh), inner = s.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, ''); return d.at(x + (w - vw * k) / 2, y + (h - vh * k) / 2, fill ? inner.replace(/fill="#f[ef]f[ef]f[ef]"/g, `fill="${fill}"`) : inner, k); };
const GEAR = 'M23.1631 10.667L30.1142 3.71602C31.1555 2.67461 32.844 2.67461 33.8854 3.71602L40.8363 10.667H50.6664C52.1392 10.667 53.3331 11.8609 53.3331 13.3336V23.1637L60.284 30.1147C61.3254 31.1561 61.3254 32.8446 60.284 33.8859L53.3331 40.8369V50.667C53.3331 52.1398 52.1392 53.3337 50.6664 53.3337H40.8363L33.8854 60.2846C32.844 61.3259 31.1555 61.3259 30.1142 60.2846L23.1631 53.3337H13.333C11.8603 53.3337 10.6664 52.1398 10.6664 50.667V40.8369L3.71543 33.8859C2.67402 32.8446 2.67402 31.1561 3.71543 30.1147L10.6664 23.1637V13.3336C10.6664 11.8609 11.8603 10.667 13.333 10.667H23.1631ZM31.9998 40.0003C36.4179 40.0003 39.9998 36.4185 39.9998 32.0003C39.9998 27.5819 36.4179 24.0003 31.9998 24.0003C27.5814 24.0003 23.9997 27.5819 23.9997 32.0003C23.9997 36.4185 27.5814 40.0003 31.9998 40.0003Z';
const AI_ICON = 'M86.6647 73.4762C87.5834 73.8733 88.5031 74.2681 89.4175 74.6749C89.3485 74.8514 89.2754 75.026 89.1982 75.1983C84.4309 75.6255 79.9156 78.0706 77.0122 82.1725C71.0102 81.5464 66.3328 76.513 66.3328 70.3966C66.3328 63.8567 71.6803 58.5551 78.2768 58.5551C81.7635 58.5551 84.9015 60.0363 87.0849 62.3986C84.7393 63.4126 83.0549 65.4142 83.0549 68.0282C83.0549 70.3812 84.4911 72.5366 86.6647 73.4762ZM81.0345 98.6889C83.0454 94.3819 83.1672 89.2817 81.0357 84.7377C84.5835 79.8978 91.3181 78.3987 96.6607 81.4568C102.373 84.727 104.331 91.9686 101.032 97.6322C97.7342 103.296 90.4292 105.237 84.7166 101.967C83.2238 101.112 81.9876 99.9867 81.0345 98.6889ZM64.5969 79.9335C67.3539 83.8136 71.748 86.468 76.7834 86.9099C79.2367 92.3762 77.1787 98.9082 71.8361 101.966C66.1233 105.236 58.8184 103.296 55.5202 97.6322C52.2219 91.9684 54.1792 84.7261 59.892 81.4561C61.3849 80.6016 62.9865 80.1029 64.5969 79.9335ZM89.9259 69.7178L88.5745 69.1339C87.5853 68.7065 87.5853 67.3499 88.5745 66.9226L89.9259 66.3386C92.3352 65.2978 94.2537 63.423 95.3031 61.0836L96.1103 59.2846C96.5467 58.3119 97.9745 58.3119 98.4109 59.2846L99.1727 60.983C100.249 63.3826 102.239 65.2909 104.73 66.3139L106.155 66.9136C107.172 67.3315 107.172 68.725 106.155 69.1429L104.73 69.7425C102.239 70.7655 100.249 72.6739 99.1727 75.0735L98.4109 76.7718C97.9745 77.7448 96.5467 77.7448 96.1103 76.7718L95.3031 74.9728C94.2537 72.6335 92.3352 70.7587 89.9259 69.7178Z';
make('i1-partners', 'Integrations', 'Partner tiles', '2106:6201', 523, 523, { pad: [2, 2, 2, 2], T: 8, dark: true, alt: 'Texada in the middle of the ERPs it connects to: Caterpillar DBS, Microsoft Dynamics, AGCO and CAT' }, (d) => {
  const S = 161.56, R = 24.64, C = 180.72;
  const glass = (flip) => d.grad([[0, '#12171c', flip ? 0.2 : 0.5], [1, '#12171c', flip ? 0.5 : 0.2]], { x1: 0, y1: 0, x2: 1, y2: 0 });
  const glow = (c) => d.grad([[0, c, 0.2], [0.45, c, 0.11], [1, c, 0]], { radial: true, cx: 0.5, cy: 0.5, r: 0.5 });
  const edge = d.grad([[0, '#fff', 0.2], [0.48, '#fff', 0.02], [1, '#fff', 0]], { x1: 0, y1: 0, x2: 0.88, y2: 1 });
  // x, y, glass flipped, glow colour and centre (in the tile), border, contents
  const T = [
    [90.36, 0, false, '#2f7fd8', [125, 125.4], true, (x, y) => d.img('dynamics.webp', x + 29.47, y + 29.58, 101.76, 101.76)],
    [270.92, 0, false, '#f2c10e', [35.5, 125.4], true, (x, y) => art(d, 'caterpillar.svg', x + 25.08, y + 62.07, 114.47, 19.48) + d.t(x + 120.58, y + 84.25, 'DBS', 16.35, 600, '#fff', { a: 'm' })],
    [361.44, 180.72, false, '#ef2921', [21.3, 80.8], true, (x, y) => art(d, 'agco-mark.svg', x + 45.6, y + 39.4, 69.81, 57.98) + art(d, 'agco-word.svg', x + 45.6, y + 99.7, 69.81, 21.3)],
    [271.08, 361.44, false, '#00d0ff', [37.2, 36.4], 'edge', (x, y) => d.at(x, y, d.p(AI_ICON, { f: d.grad([[0, '#53b8cf'], [1, '#006992']]) }))],
    [90.36, 361.28, true, '#f2c10e', [140.2, 36.8], true, (x, y) => art(d, 'cat.svg', x + 28.4, y + 28.71, 104.13, 104.13)],
    [0, 180.72, true, '#e57335', [125.4, 79.1], false, (x, y) => d.at(x + S / 2 - 32.14, y + S / 2 - 32.22, d.p(GEAR, { f: d.grad([[0, '#e57335'], [1, '#9d3c07']]) }))],
  ];
  T.forEach(([x, y, flip, c, [gx, gy], border, inner], i) => { const box = d.r(x, y, S, S, '#fff', { rx: R });
    d.add(d.a('pop', 0.8 + i * 0.16, 0.6, d.r(x, y, S, S, glass(flip), { rx: R }) + d.clip(box, d.loop('glow', 4, d.c(x + gx, y + gy, 132, glow(c))))
      + (border ? d.r(x + 0.5, y + 0.5, S - 1, S - 1, 'none', { rx: R - 0.5, s: border === 'edge' ? edge : '#fff', 'stroke-opacity': border === 'edge' ? undefined : 0.2 }) : '')
      + d.a('fade', 1.6 + i * 0.25, 0.6, inner(x, y)), { by: 0.75, ease: 'cubic-bezier(.16,1,.3,1)' })); });
  const hub = d.grad([[0, BLUE, 0.8], [1, BLUE, 0]], { radial: true, cx: 0.5, cy: 0.5, r: 0.5 });
  d.add(d.a('pop', 0.2, 0.7, d.r(C, C, S, S, '#12171c', { rx: R }) + d.clip(d.r(C, C, S, S, '#fff', { rx: R }), d.loop('glow', 3, d.c(C + S / 2, C + S / 2, 104, hub)))
    + d.r(C + 0.5, C + 0.5, S - 1, S - 1, 'none', { rx: R - 0.5, s: '#fff', 'stroke-opacity': 0.2 })
    + d.loop('pulse', 3, d.c(C + 79.78, C + 79.78, 46.15, d.grad([[0, '#33383d', 0.85], [1, '#14171a', 0.85]]), { s: '#fff', 'stroke-opacity': 0.16, sw: 0.96, filter: d.shadow(15.4, 38.5, 0.6, '#000', [C + 33.63, C + 33.63, 92.3, 92.3]) }) + d.mark(C + 33.63 + 26.92, C + 33.63 + 18.75, 52.49)), { by: 0.8, ease: 'cubic-bezier(.16,1,.3,1)' }));
});

// The checklist on the ERP photo, one per connector (the tab's name → Texada).
const checklist = (id, name, figma) => make(id, 'Integrations', `Connector checklist (${name})`, figma, 280, 200, { T: 6, alt: `${name} to Texada: three things that sync` }, (d) => { const ax = 25 + textWidth(name, 11, 500, 0.02) + 9;
  d.add(d.at(12, 10, d.card(0, 0, 256, 168, 16, { s: LINE, sh: [6, 18, 0.07] }) + d.t(25, 25, name, 11, 500, BLUE, { ls: 0.02 }) + d.a('right', 0.4, 0.6, d.t(ax, 25, '→', 11, 500, BLUE), { by: 10 }) + d.t(ax + 20, 25, 'TEXADA', 11, 500, BLUE, { ls: 0.02 }) + ['Customers and accounts', 'Equipment and units', 'Invoices and payments'].map((s, i) => d.a('pop', 0.7 + i * 0.6, 0.45, d.c(35, 61.5 + i * 35, 8.3, YEL)) + d.draw(1 + i * 0.6, 0.3, `M31.4 ${61.7 + i * 35}l2.7 2.6l4.9-5`, { st: { s: INK, sw: 1.7 } }) + d.a('right', 0.8 + i * 0.6, 0.5, d.t(55, 50 + i * 35, s, 15, 500, INK, { ls: -0.03, lh: 23 }), { by: 10 })).join(''))); });
checklist('i2-checklist', 'DBS', '2106:6354');
checklist('i2-dynamics', 'DYNAMICS', '2106:6354');
checklist('i2-cat', 'CAT', '2106:6354');
checklist('i2-agco', 'AGCO', '2106:6354');

make('i3-steps', 'Integrations', 'Setup steps', '764:1631', 1200, 60, { T: 9, alt: 'Four setup steps filling one after another' }, (d) => [0, 1, 2, 3].forEach((i) => { const x = 10 + i * 301, at = 0.4 + i * 1.5;
  d.add(d.r(x + 52, 29, 233, 2, LINE), d.c(x + 20, 30, 20, '#f4f5f7'), i === 0 ? '' : d.t(x + 20, 21, String(i + 1), 15, 600, INK, { a: 'm' }));
  const lit = d.c(x + 20, 30, 20, YEL) + d.t(x + 20, 21, String(i + 1), 15, 600, INK, { a: 'm' });
  if (i === 0) d.add(d.a('pop', at, 0.5, lit)); else d.add(d.only(at, 8.2, lit));
  d.add(d.only(at + 0.4, 8.2, d.a('growX', at + 0.4, 1.1, d.r(x + 52, 29, 233, 2, YEL)))); }));

make('i4-code', 'Integrations', 'API code window', '764:1679', 568, 292, { T: 8.5, alt: 'An API request typed in a code window' }, (d) => {
  const L = [['GET /api/rental-products/2005-03', YEL, 1, 28], ['{', '#fff', 0.9, 28], ['"product": "2005-03",', '#fff', 0.9, 41.2], ['"description": "Air compressor 185 CFM",', '#fff', 0.9, 41.2], ['"on_hand": [', '#fff', 0.9, 41.2], ['{ "branch": "Guelph", "units": 1 }', '#fff', 0.9, 54.4], [']', '#fff', 0.9, 41.2], ['}', '#fff', 0.9, 28], ['// Texada open API', '#8b959e', 1, 28]];
  d.add(d.r(0, 0, 568, 292, '#12171c', { rx: 20 }), d.p('M0 46V20Q0 0 20 0H548Q568 0 568 20V46Z', { f: '#fff', 'fill-opacity': 0.04 }), [25, 43, 61].map((x) => d.c(x, 23, 5, '#fff', { 'fill-opacity': 0.2 })).join(''), d.t(87.5, 16, 'request.json', 11, 'mono', '#fff', { o: 0.6 }));
  let t = 0.4; const stops = [];
  L.forEach(([s, c, o, x], i) => { const y = 70 + i * 22, w = s.length * 6.6, dur = Math.max(0.2, s.length * 0.03), id = d.uid('c');
    d.defs += `<clipPath id="${id}"><rect class="${d.rule(`0%,${d.pc(t)}{transform:scaleX(0);animation-timing-function:steps(${Math.max(2, s.length)})}${d.pc(t + dur)},${d.pc(d.T - 0.2)}{transform:scaleX(1)}${d.pc(d.T - 0.19)},100%{transform:scaleX(0)}`, d.T, 'transform-box:fill-box;transform-origin:left')}" x="${x}" y="${y - 2}" width="${w + 3}" height="20"/></clipPath>`;
    d.add(`<g clip-path="url(#${id})">${d.t(x, y, s, 11, 'mono', c, { o })}</g>`); stops.push([t, x, y], [t + dur, x + w + 2, y]); t += dur + 0.12; });
  d.add(d.move([...stops, [8.3, stops.at(-1)[1], stops.at(-1)[2]]], d.loop('blink', 0.9, d.r(0, 0, 6, 14, YEL)), { ease: 'linear', hide: true }));
});

// Ways to connect: the pictures in the three cards (330 × 300 at 1440). The
// frame has room around it for the cards' shadows.
const SH = [8, 24, 0.1, '#262e36'], WPAD = [10, 40, 40, 40];
const synced = (d, x, y, at) => { const w = 8 + 6 + 5 + textWidth('Synced', 13, 500) + 8; return d.a('pop', at, 0.45, d.r(x - w, y, w, 26.3, GREEN, { rx: 13.15, 'fill-opacity': 0.12 }) + d.loop('blink', 1.8, d.c(x - w + 11, y + 13.15, 3, GREEN)) + d.t(x - w + 19, y + 3, 'Synced', 13, 500, GREEN, { lh: 20.3 })); };
make('i5-connectors', 'Integrations', 'ERP connectors list', '2106:6382', 330, 300, { T: 7, pad: WPAD, alt: 'DBS, Microsoft Dynamics, CAT and AGCO, each synced with Texada' }, (d) => ['DBS', 'Microsoft Dynamics', 'CAT', 'AGCO'].forEach((s, i) => { const y = 62 + i * 58;
  d.add(d.a('up', 0.3 + i * 0.3, 0.6, d.card(9, y, 310, 48, 12, { sh: SH }) + d.r(21, y + 10, 28, 28, '#f4f5f7', { rx: 8 }) + d.t(59, y + 16.1, s, 13, 600, INK)), synced(d, 307, y + 10.85, 1.7 + i * 0.35)); }));
make('i6-api', 'Integrations', 'API response card', '2106:6417', 330, 300, { T: 7, pad: WPAD, alt: 'A GET request to the API answered 200 OK, with its JSON' }, (d) => { const x = 34, y = 42, w = 260, gw = textWidth('GET', 11, 'mono') + 16, ok = textWidth('200 OK', 13, 500) + 16;
  const L = [['{', GREY], ['  "contract": "10000248",', INK], ['  "branch": "Guelph",', INK], ['  "status": "synced"', INK], ['}', GREY]];
  d.add(d.a('up', 0.3, 0.6, d.card(x, y, w, 177.5, 12, { sh: SH }) + d.clip(d.r(x, y, w, 177.5, '#fff', { rx: 12 }), d.r(x, y, w, 50, '#f4f5f7')) + d.r(x + 14, y + 15, gw, 20.3, BLUE, { rx: 6 }) + d.t(x + 22, y + 18, 'GET', 11, 'mono', '#fff') + d.t(x + 22 + gw, y + 18, '/api/contracts', 11, 'mono', INK)),
    d.a('pop', 1.3, 0.45, d.r(x + w - 14 - ok, y + 12, ok, 26.3, GREEN, { rx: 13.15, 'fill-opacity': 0.12 }) + d.t(x + w - 14 - ok / 2, y + 15, '200 OK', 13, 500, GREEN, { a: 'm', lh: 20.3 })),
    L.map(([s, c], i) => d.a('right', 1.7 + i * 0.25, 0.45, d.t(x + 14, y + 64 + i * 20.3, s, 11, 'mono', c), { by: 8 })).join('')); });
make('i7-custom', 'Integrations', 'Custom connector flow', '2106:6438', 330, 300, { T: 7, pad: WPAD, alt: 'Your system connects to Texada through a custom connector' }, (d) => { const cx = 164;
  const box = (y, label, tile, at) => { const w = 14 + 28 + 10 + textWidth(label, 13, 600) + 14, x = cx - w / 2; return d.a('pop', at, 0.5, d.card(x, y, w, 52, 12, { sh: SH }) + tile(x + 14, y + 12) + d.t(x + 52, y + 18.1, label, 13, 600, INK), { by: 0.85 }); };
  const line = (y, at) => d.a('growY', at, 0.4, d.p(`M${cx} ${y + 2}V${y + 26}`, { s: YEL, sw: 2, 'stroke-dasharray': '3 4', 'stroke-linecap': 'butt' }), { org: 'top' });
  const cw = textWidth('Custom connector', 13, 600) + 24;
  d.add(box(56, 'Your system', (x, y) => d.r(x, y, 28, 28, '#f4f5f7', { rx: 8 }), 0.3), line(108, 0.9), d.a('pop', 1.3, 0.5, d.r(cx - cw / 2, 136, cw, 28, YEL, { rx: 14 }) + d.t(cx, 142, 'Custom connector', 13, 600, INK, { a: 'm' })), line(164, 1.8), box(192, 'Texada', (x, y) => d.r(x, y, 28, 28, '#12171c', { rx: 8 }) + d.mark(x + 8, y + 6, 15.88), 2.2)); });

// Integrations & APIs, Figma 2106:6156 (2026-12-17).
integrations2106(make);
ascendPlatform(make);

/* ------------------------------------------------ Request a Demo */
make('d1-progress', 'Request a Demo', 'Step progress bar', '786:8684', 570, 30, { T: 9, alt: 'Step 1 of 4' }, (d) => { const N = ['STEP 1 OF 4 · INTERESTS', 'STEP 2 OF 4 · YOUR BUSINESS', 'STEP 3 OF 4 · YOUR DETAILS', 'STEP 4 OF 4 · PICK A TIME'];
  [0, 1, 2, 3].forEach((i) => { d.add(d.r(i * 144, 24, 138, 4, '#eef0f3', { rx: 2 })); const bar = d.r(i * 144, 24, 138, 4, YEL, { rx: 2 }); d.add(i === 0 ? d.a('growX', 0.3, 0.8, bar) : d.only(0.3 + i * 2, 8.4, d.a('growX', 0.3 + i * 2, 0.8, bar)), i === 0 ? d.before(2.2, '') + `<g class="${d.rule(`0%,${d.pc(2.15)}{opacity:1}${d.pc(2.3)},${d.pc(8.6)}{opacity:0}${d.pc(8.8)},100%{opacity:1}`, d.T)}">${d.t(0, 0, N[0], 11, 500, GREY, { ls: 0.02 })}</g>` : d.only(0.2 + i * 2, i === 3 ? 8.5 : 2.1 + i * 2, d.t(0, 0, N[i], 11, 500, GREY, { ls: 0.02 }))); }); });
make('d2-choices', 'Request a Demo', 'Choice boxes', '786:8694', 570, 240, { T: 7, alt: 'Interests to choose from, two of them ticked' }, (d) => { const N = ['Rental Management', 'Service & Parts Management', 'Financial Management', 'Sales Management', 'eCommerce & Customer Portal', 'Integrations & APIs', 'AI in Texada', 'Not sure yet'];
  N.forEach((s, i) => { const x = (i % 2) * 291 + 1, y = Math.floor(i / 2) * 63 + 1; d.add(d.r(x, y, 277, 49, '#fff', { rx: 14, s: LINE }), d.r(x + 16, y + 14.5, 20, 20, '#fff', { rx: 6, s: LINE, sw: 1.5 }));
    if (i === 0 || i === 2) { const at = i === 0 ? 1 : 2.4; d.add(d.a('fade', at, 0.35, d.r(x, y, 277, 49, CREAM, { rx: 14, s: YEL, sw: 1.5 })), d.a('pop', at, 0.45, d.r(x + 16, y + 14.5, 20, 20, INK, { rx: 6 })), d.draw(at + 0.3, 0.3, `M${x + 21.5} ${y + 24.8}l3.2 3.2l5.8-6.4`, { st: { s: '#fff', sw: 2 } })); }
    d.add(d.t(x + 48, y + 16.5, s, 13, 600)); }); });

/* ------------------------------------------------ About */
// A1 to A4 are the whole photo frame (285 × 360) with nothing but the cards:
// the image lies over the pillar's photo, so the photo stays a CMS image.
// Icons are Figma's own outlines (exported SVG), placed on their 16px box.
const icon = (d, x, y, inner, k = 1) => d.at(x, y, inner, k);
const IC = {
  sparkle: '<path d="M7.08 11.86C6.85 12.38 6.14 12.38 5.91 11.86L5.33 10.52C4.81 9.33 3.87 8.38 2.7 7.86L1.09 7.15C.58 6.92.58 6.18 1.09 5.95L2.65 5.26C3.85 4.72 4.8 3.74 5.32 2.51L5.91 1.08C6.13.55 6.86.55 7.08 1.08L7.67 2.51C8.19 3.74 9.14 4.72 10.34 5.26L11.9 5.95C12.41 6.18 12.41 6.92 11.9 7.15L10.29 7.86C9.12 8.38 8.18 9.33 7.66 10.52ZM3.03 6.55C4.55 7.22 5.79 8.34 6.49 9.87C7.2 8.34 8.44 7.22 9.96 6.55C8.42 5.86 7.18 4.7 6.49 3.14C5.81 4.7 4.57 5.86 3.03 6.55ZM12.93 15.13L13.1 14.75C13.39 14.08 13.92 13.54 14.58 13.25L15.09 13.02C15.36 12.9 15.36 12.5 15.09 12.38L14.61 12.17C13.93 11.87 13.39 11.31 13.11 10.62L12.94 10.21C12.82 9.93 12.43 9.93 12.31 10.21L12.14 10.62C11.85 11.31 11.31 11.87 10.64 12.17L10.16 12.38C9.88 12.5 9.88 12.9 10.16 13.02L10.67 13.25C11.32 13.54 11.85 14.08 12.15 14.75L12.31 15.13C12.43 15.4 12.81 15.4 12.93 15.13Z" fill="#12537F"/>',
  truck: '<path d="M9.33 11.33V3.33H1.33V11.33H2.67M9.33 6H12L14.67 8.67V11.33H13.33M6 11.33H10" stroke="#272F36" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4.33" cy="11.67" r="1.33" stroke="#272F36" stroke-width="1.2"/><circle cx="11.67" cy="11.67" r="1.33" stroke="#272F36" stroke-width="1.2"/>',
  wrench: '<path d="M9.8 4.2C9.68 4.32 9.61 4.49 9.61 4.67C9.61 4.84 9.68 5.01 9.8 5.13L10.87 6.2C10.99 6.32 11.16 6.39 11.34 6.39C11.51 6.39 11.68 6.32 11.8 6.2L14.34 3.67C14.66 4.4 14.75 5.22 14.6 6.01C14.45 6.8 14.07 7.53 13.5 8.1C12.93 8.66 12.2 9.05 11.41 9.2C10.62 9.35 9.81 9.25 9.07 8.93L4.47 13.53C4.2 13.8 3.84 13.95 3.47 13.95C3.09 13.95 2.73 13.8 2.47 13.53C2.2 13.27 2.05 12.91 2.05 12.53C2.05 12.16 2.2 11.8 2.47 11.53L7.07 6.93C6.75 6.2 6.65 5.38 6.8 4.59C6.95 3.8 7.34 3.07 7.91 2.5C8.47 1.93 9.2 1.55 9.99 1.4C10.78 1.25 11.6 1.34 12.34 1.67Z" stroke="#272F36" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  cart: '<circle cx="5.5" cy="14.44" r=".69" stroke="#272F36" stroke-width="1.2"/><circle cx="13.06" cy="14.44" r=".69" stroke="#272F36" stroke-width="1.2"/><path d="M1.41 1.41H2.79L4.61 9.95C4.68 10.26 4.85 10.54 5.11 10.74C5.36 10.94 5.67 11.04 5.99 11.03H12.71C13.03 11.03 13.33 10.93 13.57 10.73C13.82 10.53 13.99 10.26 14.05 9.96L15.19 4.85H3.52" stroke="#272F36" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  dollar: '<path d="M8 1.33V14.67M11.33 3.33H6.33C5.71 3.33 5.12 3.58 4.68 4.02C4.25 4.45 4 5.05 4 5.67C4 6.29 4.25 6.88 4.68 7.32C5.12 7.75 5.71 8 6.33 8H9.67C10.29 8 10.88 8.25 11.32 8.68C11.75 9.12 12 9.71 12 10.33C12 10.95 11.75 11.55 11.32 11.98C10.88 12.42 10.29 12.67 9.67 12.67H4" stroke="#272F36" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  target: '<circle cx="8" cy="8" r="6" stroke="#272F36" stroke-width="1.24"/><circle cx="8" cy="8" r="3.33" stroke="#272F36" stroke-width="1.24"/><circle cx="8" cy="8" r=".67" stroke="#272F36" stroke-width="1.24"/>',
  pie: '<path d="M6 1.64V3.05C4.04 3.85 2.67 5.76 2.67 8C2.67 10.95 5.05 13.33 8 13.33C10.24 13.33 12.15 11.95 12.94 10H14.36C13.51 12.7 10.98 14.67 8 14.67C4.32 14.67 1.33 11.68 1.33 8C1.33 5.01 3.29 2.49 6 1.64ZM8 1.33C11.68 1.33 14.67 4.32 14.67 8C14.67 8.22 14.65 8.45 14.63 8.67H7.33V1.37C7.55 1.34 7.77 1.33 8 1.33ZM8.67 2.71V7.33H13.29C12.99 4.92 11.08 3.01 8.67 2.71Z" fill="#272F36"/>',
};
const glass = (d, x, y, w, h, rx = 11) => d.card(x, y, w, h, rx, { sh: [10, 30, 0.12] });

make('a1-ai-note', 'About', 'AI note on a photo', '2106:8711', 285, 360, { T: 7, alt: 'An AI note: return inspection, new damage flagged in under 3 minutes' }, (d) => d.add(d.a('up', 0.3, 0.7,
  glass(d, 25, 138, 236, 86) + d.a('pop', 0.8, 0.5, d.r(42, 153, 30, 30, TINT, { rx: 7 }) + d.loop('pulse', 2.2, icon(d, 49, 160, IC.sparkle)))
  + d.t(80, 160, 'Return inspection', 13, 600)
  + d.type(1.4, 1.5, 42, 189, 'New damage flagged · < 3 min', 13, 500, GREY, { lh: 20, cursor: BLUE }), { by: 18 })));

make('a2-modules', 'About', 'Module pills on a photo', '2106:8724', 285, 360, { T: 8, alt: 'Rental, Service, eCommerce, Finance, Sales and Insights' }, (d) => {
  const P = [[22, 0, 109, 'truck', 'Rental'], [19, 44, 115, 'wrench', 'Service'], [0, 88, 154, 'cart', 'eCommerce', 1], [17, 132, 120, 'dollar', 'Finance'], [28, 176, 98, 'target', 'Sales'], [17, 220, 120, 'pie', 'Insights']];
  P.forEach(([dx, dy, w, ic, label, wide], i) => { const x = 76 + dx, y = 52 + dy, at = 0.3 + i * 0.22, lit = 2.2 + i * 0.75;
    d.add(d.a('up', at, 0.6, glass(d, x, y, w, 36, 18)
      + d.only(lit, lit + 0.7, d.r(x, y, w, 36, CREAM, { rx: 18, s: YEL, sw: 1.2 }))
      + icon(d, x + 15, y + 10, IC[ic], wide ? 17 / 16 : 1) + d.t(x + (wide ? 40 : 39), y + 9, label, 15, 600), { by: 12 })); });
});

make('a3-years', 'About', '40+ years card on a photo', '2106:8765', 285, 360, { T: 6.5, alt: '40+ years in heavy equipment' }, (d) => d.add(d.a('up', 0.3, 0.7,
  glass(d, 26, 123, 234, 115) + d.count(0.6, 1.4, steps(40, 11), (v) => d.t(143, 142, v === 40 ? '40+' : String(v), 52, 700, INK, { a: 'm', lh: 53 }))
  + d.t(143, 197, 'years in heavy equipment', 14, 500, GREY, { a: 'm', lh: 22 }), { by: 18 })));

make('a4-security', 'About', 'Security badges on a photo', '2106:8774', 285, 360, { T: 7, alt: 'ISO/IEC 27001:2022 and SOC 2 badges' }, (d) => {
  const badge = (x, y, w, label, at) => d.a('right', at, 0.7, d.r(x, y, w, 48, '#fff', { rx: 11 }) + d.r(x + 9, y + 9, 30, 30, TINT, { rx: 7 })
    + d.draw(at + 0.4, 0.7, `M${x + 24} ${y + 16.9}L${x + 29.25} ${y + 19.1}V${y + 23.56}C${x + 29.25} ${y + 27.11} ${x + 26.89} ${y + 29.78} ${x + 24} ${y + 31.11}C${x + 21.11} ${y + 29.78} ${x + 18.75} ${y + 27.11} ${x + 18.75} ${y + 23.56}V${y + 19.1}Z`, { st: { s: BLUE, sw: 1.6 } })
    + d.draw(at + 1, 0.35, `M${x + 21.81} ${y + 24}L${x + 23.39} ${y + 25.6}L${x + 26.45} ${y + 22.22}`, { st: { s: BLUE, sw: 1.6 } })
    + d.t(x + 47, y + 16, label, 13, 600), { by: 20 });
  d.add(badge(51, 128, 182, 'ISO/IEC 27001:2022', 0.3), badge(89, 184, 106, 'SOC 2®', 0.8));
});

make('a5-careers', 'About', 'Open jobs window', '2106:9176', 337, 270, { T: 7.5, pad: [28, 36, 46, 36], alt: 'A list of open jobs: Demand Gen and ABM Manager, Renewals Manager, Sales Development Representative, Senior Manager, Revenue Operations' }, (d) => {
  const meta = (x, y) => d.p(`M${x + 2} ${y + 4.6}c-1.2-1.4-1.8-2.3-1.8-3a1.8 1.8 0 0 1 3.6 0c0 .7-.6 1.6-1.8 3Z`, { f: '#6b6b6b' }) + d.t(x + 6, y, 'ON, CA', 5.6, 500, '#6b6b6b')
    + d.p(`M${x} ${y + 10.4}a3.2 3.2 0 0 1 4 0M${x + .9} ${y + 11.5}a1.8 1.8 0 0 1 2.2 0`, { s: '#6b6b6b', sw: 0.7 }) + d.c(x + 2, y + 12.6, 0.5, '#6b6b6b') + d.t(x + 6, y + 9, 'Hybrid (Remote And In Person)', 5.6, 500, '#6b6b6b')
    + d.r(x + 12 + textWidth('Hybrid (Remote And In Person)', 5.6), y + 9.6, 3.6, 4.4, '#6b6b6b', { rx: 0.4 }) + d.t(x + 18 + textWidth('Hybrid (Remote And In Person)', 5.6), y + 9, 'Full-Time', 5.6, 500, '#6b6b6b');
  const row = (y, title, at, hi) => d.a('up', at, 0.6, (hi ? d.r(17, y - 7, 297, 50, '#f7f7f7', { rx: 2, s: '#ececec' }) : '')
    + d.t(26, y, title, 7.4, 500, '#333') + meta(26, y + 12)
    + (hi ? d.loop('pulse', 1.8, d.r(271, y + 1, 37, 15, YEL, { rx: 2 }) + d.t(289.5, y + 4.4, 'Apply', 6.4, 500, '#fff', { a: 'm' }), { delay: -0.4 })
      : d.r(271, y + 1, 37, 15, '#666', { rx: 2 }) + d.t(289.5, y + 4.4, 'Apply', 6.4, 500, '#fff', { a: 'm' })), { by: 10 });
  d.add(d.card(0, 0, 337, 270, 10, { sh: [8, 23, 0.14] }), d.clip(d.r(0, 0, 337, 270, '#000', { rx: 10 }), d.r(0, 0, 337, 22, '#f9f9fb')), [13, 24, 34].map((cx) => d.c(cx, 12, 3, LINE)).join(''));
  d.add(row(50, 'Demand Gen & ABM Manager', 0.3, true), row(109, 'Renewals Manager', 0.7), row(155, 'Sales Development Representative', 0.95), row(202, 'Senior Manager, Revenue Operations', 1.2));
});

export default list;
