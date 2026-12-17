// Integrations & APIs, Figma 2106:6156 (2026-12-17). The hero's tiles, the
// pictures in the three Ways to connect cards, the partner cards (telematics,
// tax, payments), the developer code window, the DMS photo's two overlays,
// the SalesLink window on the data integrations photo and the security hub.
// Logos are the files in the Figma layers, cut with Figma's crop (img/*.webp).
import fs from 'node:fs';
import { INK, GREY, BLUE, YEL, GREEN, LINE, textWidth } from './lib.mjs';

export default function integrations2106(make) {
  const PAGE = 'Integrations';
  const SH = [8, 24, 0.1, '#262e36'], WPAD = [10, 40, 40, 40];
  const art = (d, file, x, y, w, h, fill) => { const s = fs.readFileSync(new URL(`./img/${file}`, import.meta.url), 'utf8'); const [, , vw, vh] = s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    const k = Math.min(w / vw, h / vh), inner = s.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, ''); return d.at(x + (w - vw * k) / 2, y + (h - vh * k) / 2, fill ? inner.replace(/fill="#f[ef]f[ef]f[ef]"/g, `fill="${fill}"`) : inner, k); };
  const synced = (d, x, y, at) => { const w = 8 + 6 + 5 + textWidth('Synced', 13, 500) + 8; return d.a('pop', at, 0.45, d.r(x - w, y, w, 26, GREEN, { rx: 13, 'fill-opacity': 0.12 }) + d.loop('blink', 1.8, d.c(x - w + 11, y + 13, 3, GREEN)) + d.t(x - w + 19, y + 3, 'Synced', 13, 500, GREEN, { lh: 20.28 })); };
  // The Texada hub: a dark glass disc with the mark (Figma "Hub · Texada mark").
  const hub = (d, x, y, s, markX, markY, markH, sh) => d.loop('pulse', 3, d.c(x + s / 2, y + s / 2, s / 2, d.grad([[0, '#33383d', 0.85], [1, '#14171a', 0.85]]), { s: '#fff', 'stroke-opacity': 0.16, sw: s / 112, filter: d.shadow(sh[0], sh[1], 0.6, '#000', [x, y, s, s]) }) + d.mark(markX, markY, markH));

  /* ---------------------------------------------- Hero tiles (523 × 523, 2106:6201) */
  make('i8-hero-tiles', PAGE, 'Hero partner tiles', '2106:6201', 523, 523, { pad: [2, 2, 2, 2], T: 8, dark: true, alt: 'Texada in the middle of the systems it connects to: Microsoft Dynamics, Caterpillar DBS, Trackunit, Avalara, HAPN and Vizalogix' }, (d) => {
    const S = 161.56, R = 24.64, C = 180.72;
    const glass = (flip) => d.grad([[0, '#12171c', flip ? 0.5 : 0.2], [1, '#12171c', flip ? 0.2 : 0.5]], { x1: 0, y1: 0, x2: 1, y2: 0 });
    const glow = (c) => d.grad([[0, c, 0.2], [0.45, c, 0.11], [1, c, 0]], { radial: true, cx: 0.5, cy: 0.5, r: 0.5 });
    const edge = d.grad([[0, '#fff', 0.2], [0.48, '#fff', 0.02], [1, '#fff', 0]], { x1: 0, y1: 0, x2: 0.88, y2: 1 });
    // x, y, glass flipped, glow colour and its centre in the tile, border, logo
    const T = [
      [90.36, 0, false, '#6548e3', [125.03, 125.43], true, (x, y) => d.img('dynamics.webp', x + 29.47, y + 29.58, 101.76, 101.76)],
      [270.92, 0, false, '#f2c10e', [36.47, 125.43], true, (x, y) => art(d, 'caterpillar.svg', x + 25.08, y + 62.07, 114.47, 19.48) + d.t(x + 120.58, y + 84.25, 'DBS', 16.35, 600, '#fff', { a: 'm' })],
      [361.45, 180.72, false, '#ff6600', [21.33, 80.78], true, (x, y) => d.img('avalara.webp', x + 44.55, y + 53.95, 72, 53)],
      [271.08, 361.44, false, '#00eaff', [37.16, 36.36], 'edge', (x, y) => d.img('vizalogix.webp', x + 50.92, y + 32.23, 60, 97)],
      [90, 361, true, '#4b44f4', [140.22, 36.8], true, (x, y) => d.img('hapn.webp', x + 34, y + 27.67, 93, 106, 0, { fit: 'xMidYMid meet' })],
      [0, 180.72, true, '#f9423a', [124.4, 80.08], false, (x, y) => d.img('trackunit.webp', x + 55, y + 53.95, 52, 54)],
    ];
    T.forEach(([x, y, flip, c, [gx, gy], border, inner], i) => { const box = d.r(x, y, S, S, '#fff', { rx: R });
      d.add(d.a('pop', 0.8 + i * 0.16, 0.6, d.r(x, y, S, S, glass(flip), { rx: R }) + d.clip(box, d.loop('glow', 4, d.c(x + gx, y + gy, 132, glow(c)), { delay: -i * 0.6 }))
        + (border ? d.r(x + 0.5, y + 0.5, S - 1, S - 1, 'none', { rx: R - 0.5, s: border === 'edge' ? edge : '#fff', 'stroke-opacity': border === 'edge' ? undefined : 0.2 }) : '')
        + d.a('fade', 1.6 + i * 0.25, 0.6, inner(x, y)), { by: 0.75, ease: 'cubic-bezier(.16,1,.3,1)' })); });
    const glowHub = d.grad([[0, BLUE, 0.8], [1, BLUE, 0]], { radial: true, cx: 0.5, cy: 0.5, r: 0.5 });
    d.add(d.a('pop', 0.2, 0.7, d.r(C, C, S, S, '#12171c', { rx: R }) + d.clip(d.r(C, C, S, S, '#fff', { rx: R }), d.loop('glow', 3, d.c(C + S / 2, C + S / 2, 104, glowHub)))
      + d.r(C + 0.5, C + 0.5, S - 1, S - 1, 'none', { rx: R - 0.5, s: '#fff', 'stroke-opacity': 0.2 })
      + hub(d, 215.35, 215.35, 92.29, 243.23, 235.06, 52.49, [15.38, 38.46]), { by: 0.8, ease: 'cubic-bezier(.16,1,.3,1)' }));
  });

  /* ---------------------------------------------- Ways to connect: the three cards' pictures (330 × 300) */
  // Partner integrations (2106:6437): three partners join into Texada.
  make('i9-partner-flow', PAGE, 'Partner integrations flow', '2106:6437', 330, 300, { T: 7, pad: WPAD, alt: 'Trackunit, Global Payments and Avalara joined to Texada' }, (d) => {
    const P = [['trackunit-card.webp', 21, 44, 'Trackunit'], ['global-payments-card.webp', 142, 165, 'Global Payments'], ['avalara-card.webp', 263, 286, 'Avalara']];
    P.forEach(([f, x, cx, label], i) => d.add(d.a('pop', 0.3 + i * 0.2, 0.5, d.img(f, x, 69.67, 46, 46, 8), { by: 0.7 }), d.a('up', 0.5 + i * 0.2, 0.5, d.t(cx, 123.67, label, 13, 600, INK, { a: 'm' }), { by: 8 })));
    const st = { s: BLUE, 'stroke-opacity': 0.3, 'stroke-dasharray': '2 2', 'stroke-linecap': 'butt' };
    const fork = 'M41.5 151.67V171.67Q41.5 174.67 44.5 174.67H285Q288 174.67 288 171.67V151.67M164.5 151.67V222.67';
    d.add(d.a('fade', 1.3, 0.6, d.p(fork, st)));
    // a dot runs down each branch to Texada, again and again
    ['M41.5 151.67V174.67H164.5V222', 'M164.5 151.67V222', 'M288 151.67V174.67H164.5V222'].forEach((p, i) => d.add(d.follow(p, 2.4, 2.4 + i * 0.8, d.c(0, 0, 2.5, YEL), { travel: 70 })));
    d.add(d.a('pop', 2, 0.5, d.card(111.5, 222.67, 107, 42, 12, { sh: SH }) + d.r(118.5, 229.67, 28, 28, '#12171c', { rx: 8 }) + d.mark(126.5, 235.67, 15.88) + d.t(156.5, 235.67, 'Texada', 13, 600, INK), { by: 0.85 }));
  });

  // Open API (2106:6417): the card runs out of the frame and fades, as in Figma.
  make('i10-api-card', PAGE, 'Open API response card', '2106:6417', 330, 300, { T: 7, pad: WPAD, alt: 'A GET request to /api/[endpoint] answered 200 OK, with its JSON: customer, unit and status synced' }, (d) => {
    const x = 7, y = 77, w = 314, h = 268, ok = 65;
    const L = [['{', GREY], ['  "customer": "{id}",', INK], ['  "unit": "{id}",', INK], ['  "status": "synced"', INK], ['}', GREY]];
    const fade = d.grad([[0, '#fff'], [0.781, '#fff'], [1, '#fff', 0]], { gradientUnits: 'userSpaceOnUse', x1: 0, y1: -100, x2: 0, y2: 310.67 });
    const card = d.a('up', 0.3, 0.6, d.card(x, y, w, h, 12, { sh: SH }) + d.clip(d.r(x, y, w, h, '#fff', { rx: 12 }), d.r(x, y, w, 50, '#f4f5f7')) + d.r(x + 14, y + 15, 36, 20, BLUE, { rx: 6 }) + d.t(x + 22, y + 18, 'GET', 11, 'mono', '#fff'))
      + d.type(0.9, 0.75, x + 58, y + 18, '/api/[endpoint]', 11, 'mono', INK, { cursor: BLUE })
      + d.a('pop', 1.8, 0.45, d.r(x + w - 14 - ok, y + 12, ok, 26, GREEN, { rx: 13, 'fill-opacity': 0.12 }) + d.t(x + w - 14 - ok / 2, y + 15, '200 OK', 13, 500, GREEN, { a: 'm', lh: 20.28 }))
      + L.map(([s, c], i) => d.a('right', 2.2 + i * 0.22, 0.45, d.t(x + 14, y + 64 + i * 20, s, 11, 'mono', c), { by: 8 })).join('');
    d.add(d.mask(d.r(-100, -100, 530, 410.67, fade), card));
  });

  // Dealer management systems (2106:6382): DBS and Microsoft Dynamics, synced.
  make('i11-dms-rows', PAGE, 'Dealer management systems list', '2106:6382', 330, 300, { T: 7, pad: WPAD, alt: 'DBS and Microsoft Dynamics, each synced with Texada' }, (d) => {
    d.add(d.a('up', 0.3, 0.6, d.card(9, 60.67, 310, 46, 12, { sh: SH }) + d.img('cat-row.webp', 23.98, 73.67, 37.27, 20) + d.t(72, 75.67, 'DBS', 13, 600, INK)), synced(d, 307, 70.67, 1.4));
    d.add(d.a('up', 0.6, 0.6, d.card(9, 116.67, 310, 48, 12, { sh: SH }) + d.img('dynamics-row.webp', 24.25, 127.46, 23.25, 26.42) + d.t(57, 132.67, 'Microsoft Dynamics', 13, 600, INK)), synced(d, 307, 127.67, 1.75));
  });

  /* ---------------------------------------------- Partner cards (560 × 560, dark) */
  // The dark panel: dots that fade in towards the edges, a blue glow and the dashed orbits.
  const panel = (d, glows) => {
    const pid = d.uid('p'); d.defs += `<pattern id="${pid}" width="7.67" height="7.67" patternUnits="userSpaceOnUse" x="-1.3" y="-1.3"><circle cx="1.13" cy="1.13" r="1.13" fill="#7893b7"/></pattern>`;
    const ring = d.grad([[0, '#fff', 0], [0.49, '#fff', 1], [1, '#fff', 0]], { radial: true, gradientUnits: 'userSpaceOnUse', cx: 272, cy: 356, r: 736 });
    return d.r(0, 0, 560, 560, '#12171c', { rx: 20 }) + d.clip(d.r(0, 0, 560, 560, '#fff', { rx: 20 }), d.mask(d.r(-100, -100, 760, 760, ring), d.r(0, 0, 560, 560, `url(#${pid})`, { o: 0.084 })) + glows) + d.r(0.5, 0.5, 559, 559, 'none', { rx: 19.5, s: LINE });
  };
  const blueGlow = (d, cx, cy, r) => d.loop('glow', 4, d.c(cx, cy, r, d.grad([[0, '#268cd9', 0.35], [1, '#268cd9', 0]], { radial: true, cx: 0.5, cy: 0.5, r: 0.5 })));
  const orbits = (d) => [[278.52, 279.5, 116.25, 60], [278.52, 279.5, 166.25, 90], [280, 279.17, 213, 120]].map(([cx, cy, r, s]) => d.loop('spin', s, d.c(cx, cy, r, 'none', { s: '#fff', 'stroke-opacity': 0.14, 'stroke-dasharray': '3 5' }), { ease: 'linear' })).join('');
  const hubDisc = (d) => d.a('pop', 0.2, 0.7, hub(d, 222, 223.17, 112, 260, 252.17, 54.6, [16, 40]), { by: 0.7, ease: 'cubic-bezier(.16,1,.3,1)' });
  // A logo tile with its label under it: x, y of the tile, label centre, logo, delay.
  const tile = (d, x, y, label, lx, logo, at, o = {}) => { const s = o.s ?? 56, rx = o.rx ?? 8;
    return d.a('pop', at, 0.55, d.r(x, y, s, s, o.f ?? '#12171c', { rx, 'fill-opacity': o.f ? undefined : 0.85, filter: d.shadow(s * 0.143, s * 0.43, 0.4, '#000', [x, y, s, s]) }) + d.clip(d.r(x, y, s, s, '#fff', { rx }), logo(x, y)) + d.r(x + 0.5, y + 0.5, s - 1, s - 1, 'none', { rx: rx - 0.5, s: '#fff', 'stroke-opacity': 0.18, sw: o.sw ?? 1 }), { by: 0.6, ease: 'cubic-bezier(.16,1,.3,1)' })
      + d.a('up', at + 0.2, 0.5, d.t(lx, y + s + 6, label, 13, 500, '#fff', { a: 'm', o: 0.75 }), { by: 6 }); };
  const logo = (f, dx, dy, w, h, fit) => (d) => (x, y) => d.img(f, x + dx, y + dy, w, h, 0, fit ? { fit: 'xMidYMid meet' } : {});

  // Telematics (2863:13554): ten providers around Texada.
  make('i12-telematics', PAGE, 'Telematics partners', '2863:13554', 560, 560, { T: 9, dark: true, alt: 'Texada in the middle of its telematics partners: Trackunit, Samsara, Cellutrak, DPL Telematics, HAPN, Gauge, Inauro, One View, Think Wireless and Vizalogix' }, (d) => {
    d.add(panel(d, blueGlow(d, 280.02, 279.5, 213)), orbits(d), hubDisc(d));
    const L = [
      ['Trackunit', 252.01, 41.33, 280.01, logo('trackunit.webp', 12.99, 12.33, 30, 32)],
      ['Samsara', 331.36, 132.12, 359.36, (dd) => (x, y) => art(dd, 'samsara-mark.svg', x - 0.36, y - 0.45, 56, 56)],
      ['Cellutrak', 442.22, 179.53, 470.22, logo('cellutrak.webp', 6.78, 6.14, 43, 43)],
      ['DPL Telematics', 380.41, 283.05, 408.41, logo('dpl-telematics.webp', 10.59, 5.62, 35, 45)],
      ['HAPN', 369.57, 403.14, 397.57, logo('hapn.webp', 8.43, 4.53, 41, 47)],
      ['Gauge', 252.01, 376.33, 280.01, logo('gauge.webp', 5.99, 4.33, 45, 48)],
      ['Inauro', 134.45, 403.14, 162.45, logo('inauro.webp', 4.55, 3.53, 45, 48)],
      ['One View', 123.62, 283.05, 151.62, logo('one-view.webp', 12.38, 11.62, 32, 33)],
      ['Think Wireless', 61.8, 179.53, 89.8, (dd) => (x, y) => dd.r(x + 9.2, y + 9.14, 38, 38, '#fff', { rx: 6 }) + dd.img('think-wireless.webp', x + 14.6, y + 14.52, 27.6, 27.23)],
      ['Vizalogix', 172.66, 132.12, 200.66, logo('vizalogix.webp', 11.34, 0.55, 34, 55)],
    ];
    L.forEach(([label, x, y, lx, f], i) => d.add(tile(d, x, y, label, lx, f(d), 0.8 + i * 0.22)));
  });

  // Accounting and tax (2863:13673): Avalara, Vertex, Billtrust and Integrim.
  make('i13-tax', PAGE, 'Accounting and tax partners', '2863:13673', 560, 560, { T: 8, dark: true, alt: 'Texada in the middle of its accounting and tax partners: Avalara, Vertex, Billtrust and Integrim' }, (d) => {
    d.add(panel(d, blueGlow(d, 280.02, 279.5, 213)), orbits(d), hubDisc(d));
    const L = [
      ['Avalara', 135.34, 124.66, 163.34, logo('avalara.webp', 5.66, 12.01, 44, 32)],
      ['Vertex', 368.68, 124.66, 396.68, logo('vertex.webp', 8.32, 6.01, 39, 44)],
      ['Billtrust', 368.68, 358.01, 396.68, logo('billtrust.webp', 13.32, 12.66, 29, 31)],
      ['Integrim', 135.34, 358.01, 163.34, logo('integrim.webp', -2.34, -23.34, 48, 104), { f: '#53c2ba' }],
    ];
    L.forEach(([label, x, y, lx, f, o], i) => d.add(tile(d, x, y, label, lx, f(d), 0.8 + i * 0.25, o)));
  });

  // Payments (2863:13725): Texada Pay joined to Global Payments.
  make('i14-payments', PAGE, 'Payment partners', '2863:13725', 560, 560, { T: 7, dark: true, alt: 'Texada Pay connected to Global Payments' }, (d) => {
    const soft = (c) => d.grad([[0, c, 0.3], [0.45, c, 0.14], [1, c, 0]], { radial: true, cx: 0.5, cy: 0.5, r: 0.5 });
    d.add(panel(d, d.loop('glow', 4, d.c(-38.5, 279.5, 330, soft('#fccb30'))) + d.loop('glow', 4, d.c(585.5, 279.5, 330, soft('#268cd9')), { delay: -2 })));
    const st = { s: '#fff', 'stroke-opacity': 0.14, 'stroke-dasharray': '3 5', 'stroke-linecap': 'butt' };
    const A = 'M208 284.67H256.65L292.15 262.67H350', B = 'M208 273.67H251.65L287.15 251.67H349';
    d.add(d.a('growX', 1.2, 0.9, d.p(A, st) + d.p(B, st), { org: 'left' }));
    d.add(d.follow(A, 2.2, 2.2, d.c(0, 0, 6, YEL, { 'fill-opacity': 0.25 }) + d.c(0, 0, 2.5, YEL), { travel: 60 }), d.follow(B, 2.2, 3.3, d.c(0, 0, 2, '#fff', { 'fill-opacity': 0.7 }), { travel: 60 }));
    d.add(tile(d, 136, 232.67, 'Texada Pay', 174, (x, y) => d.r(x, y, 71.67, 71.67, d.grad([[0, '#33383d', 0.2], [1, '#14171a', 0.2]])) + d.mark(x + 24.71, y + 17.92, 35.57), 0.3, { s: 71.67, rx: 10.24, sw: 1.28 }));
    d.add(tile(d, 349.54, 232.67, 'Global Payments', 384.5, logo('global-payments.webp', -0.01, 0.43, 71.67, 71.67)(d), 0.6, { s: 71.67, rx: 10.24, sw: 1.28 }));
  });

  /* ---------------------------------------------- Developer code window (772.94 × 555.21, 2106:6519) */
  // In Figma the window runs off the CTA card's right and bottom edges (566 × 549 shown).
  make('i15-code', PAGE, 'API code window', '2106:6519', 773, 555, { T: 9, dark: true, alt: 'A request to /api/[endpoint] typed in a code window, with its JSON answer and a link to the API docs' }, (d) => {
    const fs_ = 14.968932, lh = 29.887;
    const L = [['GET /api/[endpoint]', YEL, 1], ['{', '#fff', 0.85], ['  "customer": "{id}",', '#fff', 0.85], ['  "unit": "{id}",', '#fff', 0.85], ['  "status": "synced"', '#fff', 0.85], ['}', '#fff', 0.85], ['// Docs: use.api.texadasoftware.com', GREY, 1]];
    const edge = d.grad([[0, '#fff', 0.2], [1, '#fff', 0.06]]);
    d.add(d.r(0, 0, 772.94, 555.21, '#12171c', { rx: 27.22 }), d.clip(d.r(0, 0, 772.94, 555.21, '#fff', { rx: 27.22 }), d.r(1.36, 1.36, 770.22, 62.55, '#fff', { 'fill-opacity': 0.04 })),
      d.r(0.68, 0.68, 771.58, 553.85, 'none', { rx: 26.54, s: edge, sw: 1.36 }),
      [35.38, 59.88, 84.38].map((x) => d.c(x, 32.64, 6.8, '#fff', { 'fill-opacity': 0.2 })).join(''), d.t(102.06, 23.13, '  request.json', fs_, 'mono', '#fff', { o: 0.5 }));
    let t = 0.5; const stops = [];
    L.forEach(([s, c, o], i) => { const x = 39.46, y = 96.57 + i * lh, w = textWidth(s, fs_, 'mono'), dur = Math.max(0.2, s.length * 0.035), id = d.uid('c');
      d.defs += `<clipPath id="${id}"><rect class="${d.rule(`0%,${d.pc(t)}{transform:scaleX(0);animation-timing-function:steps(${Math.max(2, s.length)})}${d.pc(t + dur)},${d.pc(d.T - 0.2)}{transform:scaleX(1)}${d.pc(d.T - 0.19)},100%{transform:scaleX(0)}`, d.T, 'transform-box:fill-box;transform-origin:left')}" x="${x}" y="${y - 3}" width="${(w + 4).toFixed(2)}" height="26"/></clipPath>`;
      d.add(`<g clip-path="url(#${id})">${d.t(x, y, s, fs_, 'mono', c, { o })}</g>`); stops.push([t, x, y], [t + dur, x + w + 3, y]); t += dur + 0.15; });
    d.add(d.move([...stops, [8.7, stops.at(-1)[1], stops.at(-1)[2]]], d.loop('blink', 0.9, d.r(0, 0, 8, 19, YEL)), { ease: 'linear', hide: true }));
  });

  /* ---------------------------------------------- DMS photo overlays (2106:6354, 2794:3914) */
  // "DBS ↔ TEXADA" and a yellow tick before each thing that syncs.
  const overlay = (id, figma, w, h, a, b, gap, rows, alt) => make(id, PAGE, `DMS overlay (${a})`, figma, w, h, { T: 6.5, alt }, (d) => {
    const x1 = 25 + textWidth(a + gap, 11, 500, 0.02), aw = 8.9, ax = x1 + 1.2, my = 31.6;
    d.add(d.r(0.5, 0.5, w - 1, h - 1, '#fff', { rx: 15.5, s: LINE }), d.t(25, 25, a, 11, 500, BLUE, { ls: 0.02 }),
      d.a('fade', 0.3, 0.5, d.p(`M${ax + 1.6} ${my - 1.7}L${ax} ${my}L${ax + 1.6} ${my + 1.7}M${ax} ${my}H${ax + aw - 2.4}M${ax + aw - 4} ${my - 1.7}L${ax + aw - 2.4} ${my}L${ax + aw - 4} ${my + 1.7}`, { s: BLUE, sw: 0.9 })),
      d.t(x1 + aw, 25, gap + 'TEXADA', 11, 500, BLUE, { ls: 0.02 }));
    rows.forEach((s, i) => d.add(d.a('pop', 0.7 + i * 0.5, 0.45, d.c(35, 61.5 + i * 35, 8.33, YEL)), d.draw(1 + i * 0.5, 0.3, `M31.4 ${61.7 + i * 35}l2.6 2.6l4.8-4.9`, { st: { s: '#fff', sw: 1.7 } }), d.a('right', 0.8 + i * 0.5, 0.5, d.t(55, 50 + i * 35, s, 15, 500, INK, { ls: -0.03, lh: 23.4 }), { by: 10 })));
  });
  overlay('i16-dbs-sync', '2106:6354', 366, 203, 'DBS', 'TEXADA', '  ', ['Customers and contacts sync from DBS', 'Rental invoices post back to DBS', 'Credit status at the rental counter', 'Rental history inside Equipment CRM'], 'DBS and Texada: customers and contacts sync from DBS, rental invoices post back to DBS, credit status at the rental counter, rental history inside Equipment CRM');
  overlay('i17-dynamics-sync', '2794:3914', 433, 168, 'MICROSOFT DYNAMICS', 'TEXADA', ' ', ['Customers and contacts sync from Dynamics', 'Equipment records shared with Equipment CRM', 'Orders post back to Dynamics'], 'Microsoft Dynamics and Texada: customers and contacts sync from Dynamics, equipment records shared with Equipment CRM, orders post back to Dynamics');

  /* ---------------------------------------------- Data integrations picture (1200 × 535, 2863:17873) */
  // The blurred job-site photo (Figma blurs it with a shader; this is a zoom blur
  // made once, img/data-bg.webp) and the SalesLink window rising onto it. The
  // strip along the bottom blurs whatever is under it, as Figma's backdrop blur.
  make('i18-saleslink', PAGE, 'SalesLink window on a job site', '2863:17873', 1200, 535, { crop: true, T: 8, alt: 'Equipment CRM’s SalesLink: an opportunity for Apple Construction, a new backhoe, with its delivery date, revenue and industry code' }, (d) => {
    const b64 = (f) => `data:image/webp;base64,${fs.readFileSync(new URL(`./img/${f}`, import.meta.url)).toString('base64')}`;
    const bg = d.uid('bg'), pane = d.uid('pane'), blur = d.uid('b');
    d.defs += `<filter id="${blur}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6"/></filter>`;
    const win = d.r(162, 55.67, 859, 589, '#fff', { rx: 12.06, s: LINE, 'stroke-opacity': 0.1, sw: 7.24, filter: d.shadow(9.65, 28.95, 0.08, INK, [162, 55.67, 859, 589]) })
      + d.clip(d.r(162, 55.67, 859, 589, '#fff', { rx: 12.06 }), d.r(162, 54.67, 877, 28, '#fafbfc') + `<image x="162" y="82.67" width="859" height="454" preserveAspectRatio="xMidYMid slice" href="${b64('ui-saleslink.webp')}"/>`)
      + [178.5, 191.28, 204.05].map((x) => d.c(x, 69.37, 3.72, LINE)).join('');
    // The strip reuses the photo and the still window, and moves its own copy of
    // the window: a <use> of the moving one would keep its animation even with
    // reduced motion on, as the page's CSS doesn't reach a <use> copy.
    d.add(`<image id="${bg}" x="0" y="0" width="1200" height="535" preserveAspectRatio="none" href="${b64('data-bg.webp')}"/>${d.a('up', 0.2, 1, `<g id="${pane}">${win}</g>`, { by: 60 })}`);
    d.add(d.clip(d.r(0, 467.67, 1200, 70), `<g filter="url(#${blur})"><use href="#${bg}"/>${d.a('up', 0.2, 1, `<use href="#${pane}"/>`, { by: 60 })}</g>`) + d.r(0, 467.67, 1200, 70, '#d9d9d9', { 'fill-opacity': 0.01 }));
    d.body = d.clip(d.r(0, 0, 1200, 535, '#fff', { rx: 20 }), d.body);
  });

  /* ---------------------------------------------- Security hub (2863:17602) */
  // The shield and the lines down to the three cards. The frame spans the cards'
  // row (1160 wide) from the shield's top to the cards' top; the room above is for
  // the shield's glow. The dark section and its dots are the page's own.
  make('i19-shield', PAGE, 'Security shield hub', '2863:17602', 1160, 174.66, { T: 8, pad: [70, 0, 0, 0], dark: true, alt: 'A shield joined to three security cards' }, (d) => {
    const st = { s: '#fff', 'stroke-opacity': 0.16 };
    const R = 'M640 69.5H821.75C833.75 69.5 843.75 73.5 851.75 81.5L966.65 173.7', Lp = 'M520 69.5H338.25C326.25 69.5 316.25 73.5 308.25 81.5L193.35 173.7', V = 'M580 122V174';
    d.add(d.draw(0.9, 1.1, R, { st }), d.draw(0.9, 1.1, Lp, { st }), d.draw(0.9, 0.5, V, { st }));
    d.add([[779.75, 69.5, 1.4], [380.25, 69.5, 1.4], [580, 150.5, 1.2]].map(([x, y, at]) => d.a('pop', at, 0.4, d.c(x, y, 2.5, YEL))).join(''));
    // The dots run into the cards' tops, the frame's bottom edge: cut them there.
    d.add(d.clip(d.r(0, -70, 1160, 244.66), [R, Lp, V].map((p, i) => d.follow(p, 3, 2.4 + i * 0.5, d.c(0, 0, 5, YEL, { 'fill-opacity': 0.2 }) + d.c(0, 0, 2, YEL), { travel: 55 })).join('')));
    const fill = d.grad([[0, '#ffd659'], [1, '#fa9e14']], { x1: 0, y1: 0, x2: 1, y2: 1 });
    d.add(d.a('pop', 0.2, 0.7, d.loop('glow', 3, d.r(520, 0, 120, 120, '#ffb226', { rx: 32, filter: d.shadow(0, 50, 0.45, '#ffb226', [520, 0, 120, 120]) })) + d.r(520, 0, 120, 120, fill, { rx: 32 })
      + d.at(559, 34.33, d.p('M21 0L40.17 4.26C41.24 4.5 42 5.44 42 6.54V29.84C42 34.52 39.66 38.89 35.77 41.49L21 51.33L6.23 41.49C2.34 38.89 0 34.52 0 29.84V6.54C0 5.44 .76 4.5 1.83 4.26L21 0ZM21 4.78L4.67 8.41V29.84C4.67 32.96 6.23 35.88 8.82 37.61L21 45.72L33.18 37.61C35.77 35.88 37.33 32.96 37.33 29.84V8.41L21 4.78ZM31.39 16.85L34.69 20.15L19.84 35L9.94 25.1L13.24 21.8L19.84 28.4L31.39 16.85Z', { f: '#fff' })), { by: 0.7, ease: 'cubic-bezier(.16,1,.3,1)' }));
  });
}
