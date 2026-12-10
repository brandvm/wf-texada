// Rental Management, Figma 2279:5420 (Page 14, 2026-12-10). The cards that
// lie on the photos of the field panels, the AI cards, the fleet and the
// billing lists. Each canvas is the whole picture area (the photo is a
// separate image on the page), so the card sits where Figma puts it.
import { INK, GREY, BLUE, YEL, LINE, TINT, CREAM, textWidth } from './lib.mjs';

const MUTED = '#3b4656', BAR = '#f3f5f7', SKY = '#2f8fc8', RED = '#d0393b', LINK = '#3d8fc6';
const money = (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ease = (to, k = 10) => Array.from({ length: k }, (_, i) => to * (1 - (1 - i / (k - 1)) ** 2));

export default function rental2279(make, { scan }) {
  // A window: a bar with three dots, then the content, clipped to the corners.
  const win = (d, x, y, w, h, body, o = {}) => {
    const bh = o.bar ?? 14, rx = o.rx ?? 7;
    return d.at(x, y, d.card(0, 0, w, h, rx, { s: LINE, sh: o.sh ?? [10, 30, 0.14] })
      + d.clip(d.r(0, 0, w, h, '#000', { rx }), (bh ? d.r(0, 0, w, bh, '#f7f8fa') + [7, 13.5, 20].map((cx) => d.c(cx * (bh / 14), bh / 2, 1.9 * (bh / 14), '#d9dde2')).join('') + d.p(`M0 ${bh}H${w}`, { s: LINE, sw: 0.6 }) : '') + body));
  };
  // A grey title band, as the product draws a panel's head.
  const band = (d, y, w, h, label, size) => d.r(0, y, w, h, BAR) + d.p(`M0 ${y + h}H${w}`, { s: LINE, sw: 0.6 }) + d.t(8, y + (h - size * 1.22) / 2, label, size, 700, MUTED, { ls: 0.08 });
  // The warning triangle of the damage rows.
  const warn = (d, x, y, s, sw) => d.p(`M${x + s / 2} ${y}L${x + s} ${y + s * 0.88}H${x}Z`, { s: BLUE, sw }) + d.p(`M${x + s / 2} ${y + s * 0.36}v${s * 0.2}M${x + s / 2} ${y + s * 0.7}v.01`, { s: BLUE, sw });
  // A "New damage" row, the cards stacked behind an AI graphic.
  const dmgRow = (d, x, y, w, h, k) => d.r(x, y, w, h, '#fff', { rx: 5.4 * k, 'fill-opacity': 0.82, s: '#dfe2e6', sw: 0.5 })
    + d.r(x + 6 * k, y + 5.5 * k, 15 * k, 15 * k, TINT, { rx: 3.2 * k }) + warn(d, x + 10.5 * k, y + 9.8 * k, 6 * k, 0.65)
    + d.t(x + 26.5 * k, y + 6.5 * k, 'New damage', 5.9 * k, 600) + d.t(x + 26.5 * k, y + 14.6 * k, 'IN UNDER 3 MINUTES', 4.05 * k, 500, GREY, { ls: 0.06 })
    + d.r(x + w - 40 * k, y + 8.4 * k, 34.5 * k, 9.3 * k, CREAM, { rx: 4.6 * k }) + d.t(x + w - 29.4 * k, y + 10.1 * k, 'Flagged', 4.6 * k, 600);

  /* ---------------------------------------------- Field teams, the five panels */
  // 1 Stay Connected: a unit's service summary.
  make('r1-service', 'Rental', 'Service summary window', '2279:5932', 520, 360, { T: 7.5, alt: 'A unit’s service summary: 15,032 hours, warranty expired, one repair, $1,794.57 repair cost to date' }, (d) => {
    const R = [['Hours', 59, null, 600], ['Last Hours Change', 74, '—'], ['Hour Readings', 90, '0'], ['Warranty', 114, 'Expired 2025-04-02'], ['Extended Warranty', 130, 'No'], ['Preventative Maintenance', 145, 'No'], ['Status', 161, 'Active'], ['Repairs', 185, '1'], ['Last Repair', 200, '2026-09-01'], ['Repair Cost to Date', 216, null, 700]];
    const body = band(d, 14, 316, 26, 'SERVICE SUMMARY', 7.4)
      + d.only(4.2, 6.9, d.r(0, 211, 316, 18, CREAM))
      + R.map(([l, y, v, w], i) => d.a('up', 0.4 + i * 0.12, 0.5, d.t(8, y - 4, l, 8.6, w ?? 500, w ? INK : MUTED)
        + (i === 0 ? d.count(0.5, 1.4, ease(15032, 12).map(Math.round), (n) => d.t(308, y - 4, String(n), 8.6, 600, INK, { a: 'e' }))
          : i === 9 ? d.count(2.8, 1.2, ease(1794.57, 10), (n) => d.t(308, y - 4, money(n), 8.6, 700, INK, { a: 'e' }))
            : d.t(308, y - 4, v, 8.6, 500, MUTED, { a: 'e' })), { by: 5 })).join('')
      + [104, 175].map((y) => d.p(`M8 ${y}H308`, { s: '#eef0f2', sw: 0.8 })).join('');
    d.add(d.a('up', 0.1, 0.8, win(d, 102, 64, 316, 232, body), { by: 24 }));
  });

  // 2 Work Orders: the equipment record, field by field.
  make('r2-equipment', 'Rental', 'Equipment window', '2279:6745', 520, 360, { T: 8, alt: 'An equipment record: a Bobcat S66 skid steer loader, model D9, 15,032 hours' }, (d) => {
    const L = [['EQUIPMENT ID', 'C-0000000005'], ['DESCRIPTION', 'LARGE DOZER, 4K TON'], ['PRODUCT DESCRIPTION', 'BOBCAT S66 SKID STEER LOADER'], ['EQUIPMENT TYPE', '9789484604'], ['MODEL', 'D9', 1], ['HOURS', '15032']];
    const R = [['EXTERNAL/CUSTOMER ID', '9879510645'], ['PRODUCT NUMBER', '9401002 — BOBCAT S66 SKID STEER LOA…'], ['SERIAL NUMBER', '987962132165'], ['MANUFACTURER', 'CATERPILLAR'], ['DATE MANUFACTURED', '—', 1], ['INACTIVE', 'No']];
    const help = (x, y) => d.c(x + 3, y + 3.3, 2.9, 'none', { s: '#8a94a0', sw: 0.5 }) + d.t(x + 3, y + 1.2, '?', 4.2, 600, '#8a94a0', { a: 'm' });
    const HELP = ['EQUIPMENT ID', 'PRODUCT NUMBER', 'HOURS'];
    const field = (x, y, [l, v, req], at) => d.a('up', at, 0.5, d.t(x, y, l, 5.4, 600, '#8a94a0', { ls: 0.06 }) + (HELP.includes(l) ? help(x + textWidth(l, 5.4, 600, 0.06) + 2.5, y - 0.4) : '') + (req ? d.t(x + textWidth(l, 5.4, 600, 0.06) + 1.5, y - 0.5, '*', 6, 700, RED) : '')
      + d.t(x, y + 8.5, v, 7.4, 500, INK), { by: 5 });
    const body = band(d, 14, 352, 25, 'EQUIPMENT', 6.8)
      + L.map((f, i) => field(8, 46 + i * 25.4, f, 0.5 + i * 0.16)).join('') + R.map((f, i) => field(182, 46 + i * 25.4, f, 0.58 + i * 0.16)).join('')
      + d.only(2.6, 7.1, d.r(4, 168, 170, 22, CREAM, { rx: 3 }) + d.t(8, 171, 'MODEL', 5.4, 600, '#8a94a0', { ls: 0.06 }) + d.t(8 + textWidth('MODEL', 5.4, 600, 0.06) + 1.5, 170.5, '*', 6, 700, RED) + d.t(8, 179.5, 'D9', 7.4, 500, INK))
      + d.only(2.6, 7.1, d.a('pop', 2.7, 0.4, d.c(166, 179, 5, BLUE) + d.tick(163.6, 177.4, 4.8, '#fff', 1.1)));
    d.add(d.a('up', 0.1, 0.8, win(d, 88, 81, 352, 202, body), { by: 24 }));
  });

  // 3 Signatures: the rental period is set, then the contract goes out to sign.
  make('r3-sign', 'Rental', 'Rental period and sign', '2279:6905', 520, 360, { T: 8, alt: 'A rental period from 11/13/2026 to 06/18/2027, seven months, then View PDF, Email and Sign' }, (d) => {
    const box = (x, y, w, h, o = {}) => d.r(x, y, w, h, '#fff', { rx: 2.5, s: o.s ?? '#cfd4da', sw: o.sw ?? 0.6 });
    const cal = (x, y) => d.r(x, y, 5.4, 5, 'none', { rx: 0.8, s: INK, sw: 0.8 }) + d.p(`M${x} ${y + 1.8}H${x + 5.4}`, { s: INK, sw: 0.8 });
    const unit = (x, l, bx, v, at) => d.t(x, 59.8, l, 6.6, 500, MUTED) + box(bx, 56.6, 31, 13) + d.a('fade', at, 0.3, d.t(bx + 15.5, 59.3, v, 7, 500, MUTED, { a: 'm' }));
    const month = d.t(6, 59.8, 'Month', 6.6, 500, MUTED) + box(31, 56.6, 30, 13, { s: INK, sw: 1.1 })
      + d.count(1.7, 1.2, [1, 2, 3, 4, 5, 6, 7], (n) => d.t(50, 59.3, String(n), 7, 600, INK, { a: 'e' }))
      + d.p('M55 59.8l1.7-1.8l1.7 1.8Z', { f: MUTED }) + d.p('M55 64.6l1.7 1.8l1.7-1.8Z', { f: MUTED });
    const period = d.t(6, 21, 'RENTAL PERIOD', 5.3, 600, '#8a94a0', { ls: 0.06 }) + d.t(6 + textWidth('RENTAL PERIOD', 5.3, 600, 0.06) + 1.2, 20.5, '*', 6, 700, RED)
      + d.r(237, 18.5, 7.5, 7.5, '#fff', { rx: 1, s: INK, sw: 0.8 }) + d.t(250, 19, 'Indefinite', 7.4, 500, INK)
      + box(6, 36, 141, 15) + d.type(0.5, 0.9, 12, 39.5, '11/13/2026 07:00 AM', 7.2, 500, INK) + cal(137, 41)
      + box(152, 36, 140, 15) + d.type(1.1, 0.9, 158, 39.5, '06/18/2027 07:00 AM', 7.2, 500, INK) + cal(282, 41)
      + month + unit(68, 'Week', 90, '1', 3) + unit(128, 'Day', 142, '0', 3.1) + unit(180, 'Hour', 200, '0', 3.2);
    const btn = (x, w, label, icon, at, hot) => d.a('pop', at, 0.45, d.r(x, 17, w, 21, hot ? '#eef6fc' : '#fff', { rx: 3, s: '#4aa3d6', sw: 0.9 }) + icon + d.t(x + w / 2 + 6, 22.6, label, 7.8, 600, '#2f8fc8', { a: 'm' }), { by: 0.8 });
    const pdf = d.p('M10.6 23.6h-2.6v8.6h8.6v-2.6M13 21.6h5v5M18 21.6l-5.4 5.4', { s: '#2f8fc8', sw: 0.9 });
    const mail = d.r(85, 23.4, 9, 7, '#2f8fc8', { rx: 0.8 }) + d.p('M85.5 24l4 3l4-3', { s: '#fff', sw: 0.8 });
    const pen = d.p('M144 31.6l7-7l1.8 1.8l-7 7h-1.8Z', { s: '#2f8fc8', sw: 0.9 }) + d.p('M142.5 35.6c2-1.6 3.4.6 5-.6s2.4.8 4 0', { s: '#2f8fc8', sw: 0.8 });
    const actions = btn(3, 72, 'View PDF', pdf, 3.6) + btn(79, 56, 'Email', mail, 3.75) + d.loop('pulse', 1.6, btn(139, 51, 'Sign', pen, 3.9, true), { delay: 0.4 });
    d.add(d.a('up', 0.1, 0.8, win(d, 76, 110, 298, 82, period, { bar: 13, rx: 5 }), { by: 18 }),
      d.a('up', 3.4, 0.6, win(d, 249, 206, 194, 43, actions, { bar: 11, rx: 5 }), { by: 14 }));
  });

  // 5 Notes: the assistant answers from the documentation for the page.
  make('r5-assistant', 'Rental', 'Assistant window', '2279:7225', 520, 360, { T: 8, alt: 'The assistant on the contracts page, with three questions to ask it' }, (d) => {
    const Q = [['How do I find a Contract when I only know the Customer’s name?', 104], ['How do I show only the Contracts that are still open?', 124.5], ['How do I list only the Contracts that went out in the last 30 days?', 145]];
    const body = d.t(10, 22, 'Help', 6.8, 500, MUTED) + d.r(30, 19, 40, 13, '#e8f1f8', { rx: 2.5 }) + d.t(36, 22, 'Assistant', 6.8, 600, BLUE)
      + d.p('M260 23.5l2.2 2.2l-2.2 2.2M273 22.5v-1.5h1.5M278 21h1.5v1.5M279.5 28v1.5H278M274.5 29.5H273V28M286 22.5l5 5M291 22.5l-5 5', { s: MUTED, sw: 0.7 })
      + d.p('M0 37H300', { s: LINE, sw: 0.6 }) + d.c(13, 47, 2.9, 'none', { s: GREY, sw: 0.6 }) + d.p('M13 45.4V47l1 .7', { s: GREY, sw: 0.6 }) + d.t(19, 44.4, 'Context', 5.7, 500, GREY)
      + d.r(45, 42.4, 108, 9.5, '#eef0f2', { rx: 2 }) + d.t(49, 44.6, 'rentals-contracts.screen.contracts', 5.2, 500, GREY) + d.p('M0 57H300', { s: LINE, sw: 0.6 })
      + d.a('up', 0.5, 0.6, d.r(8, 64, 262, 33, '#f4f5f7', { rx: 5 }) + d.lines(15, 69.5, ['I can answer from the documentation for this page and what relates', 'to it, and show which page the answer came from.'], 6.7, 500, INK, 10.5), { by: 6 })
      + Q.map(([q, y], i) => { const w = textWidth(q, 6.7, 500) + 12; const chip = d.r(8, y, w, 15, '#fff', { rx: 2.5, s: '#9cc7e6', sw: 0.8 }) + d.t(14, y + 3.6, q, 6.7, 500, SKY);
        return d.a('up', 1.1 + i * 0.25, 0.5, i === 1 ? chip + d.only(3.2, 7, d.r(8, y, w, 15, '#e8f1f8', { rx: 2.5, s: SKY, sw: 0.9 }) + d.t(14, y + 3.6, q, 6.7, 600, BLUE)) : chip, { by: 6 }); }).join('')
      + d.p('M0 166H300', { s: LINE, sw: 0.6 }) + d.r(8, 173, 268, 19, '#fff', { rx: 3, s: '#dfe3e8', sw: 0.7 })
      + d.before(3.3, d.t(14, 179.5, 'Ask about this page…', 6.3, 500, '#9aa3ad'))
      + d.type(3.4, 1.5, 14, 179.5, 'Show only open contracts', 6.6, 500, INK)
      + d.c(287.5, 182.5, 6.5, '#eef0f2') + d.p('M285 182.5h5m-2-2l2 2l-2 2', { s: GREY, sw: 0.8 })
      + d.only(5.1, 7, d.c(287.5, 182.5, 6.5, YEL) + d.p('M285 182.5h5m-2-2l2 2l-2 2', { s: INK, sw: 0.9 }));
    d.add(d.a('up', 0.1, 0.8, win(d, 110, 80, 300, 200, body), { by: 24 }));
  });

  /* ---------------------------------------------- AI cards: the graphics on the photos */
  // Insight & Action: a question, a bar for each branch, an answer.
  make('r6-insight', 'Rental', 'Insight & Action chart', '2279:6125', 337, 257, { T: 7.5, alt: 'Which branch needs more excavators? Excavator utilization: Toronto 94%, Guelph 78%, Calgary 61%, Edmonton 48%' }, (d) => {
    const B = [['Toronto', 51.3, 58.1, 94, YEL, 600, INK], ['Guelph', 60.1, 48, 78, BLUE, 500, GREY], ['Calgary', 69, 37.9, 61, BLUE, 500, GREY], ['Edmonton', 77.8, 29.7, 48, BLUE, 500, GREY]];
    const card = d.card(16, 16, 129, 88.9, 7.6, { sh: [6.3, 17.7, 0.2] }) + d.r(22.3, 22.3, 116.4, 13.9, '#f4f5f7', { rx: 5 })
      + d.p('M30.55 26.6l.55 1.6l1.6.55l-1.6.55l-.55 1.6l-.55-1.6l-1.6-.55l1.6-.55Z', { f: BLUE })
      + d.type(0.4, 1.1, 37.5, 26.6, 'Which branch needs more excavators?', 4.73, 600, INK)
      + d.a('fade', 1.6, 0.4, d.t(22.3, 41.3, 'Excavator utilization', 4.42, 500, GREY) + d.t(138.7, 41.3, 'Last 30 days', 4.1, 500, GREY, { a: 'e' }))
      + B.map(([l, y, w, v, c, wt, vc], i) => d.a('fade', 1.8 + i * 0.12, 0.3, d.t(22.3, y + 0.4, l, 4.1, wt, INK) + d.r(50.1, y + 0.9, 61.9, 3.8, '#f4f5f7', { rx: 1.9 })
        + d.a('growX', 1.9 + i * 0.12, 0.8, d.r(50.1, y + 0.9, w, 3.8, c, { rx: 1.9, 'fill-opacity': c === BLUE ? 0.55 : 1 }))
        + d.count(1.9 + i * 0.12, 0.8, ease(v, 8).map(Math.round), (n) => d.t(115.7, y + 0.3, `${n}%`, 4.1, 600, vc)))).join('')
      + d.a('up', 3.1, 0.5, d.lines(22.3, 88.5, ['Toronto is running at 94%. Calgary has 4 idle units to', 'transfer.'], 4.42, 500, INK, 5.4), { by: 3 });
    d.add(d.a('up', 0.1, 0.7, card, { by: 10 }));
  });

  // Service Tech Assistant: a voice note plays, then becomes a written note.
  make('r7-voice', 'Rental', 'Voice note card', '2279:6197', 337, 257, { T: 8, alt: 'A technician voice note, 18 seconds, written up as: faulty relay replaced, wiring repaired' }, (d) => {
    const H = [2.4, 6, 8.3, 4.8, 7.1, 10.1, 4.2, 8.9, 11.3, 6, 7.7, 3.6, 9.5, 11.9, 7.1, 4.8, 8.3, 10.7, 6.5, 3.6, 7.7, 10.1, 5.4, 7.7, 4.2, 8.9, 6.5, 3, 7.1, 9.5, 5.4, 3.6, 7.7, 6, 2.4, 5.4, 8.3, 4.2];
    const bars = (c, o) => H.map((h, i) => d.r(48.8 + i * 2.93, 56.7 - h / 2, 1.2, h, c, { rx: 0.6, 'fill-opacity': o })).join('');
    // the yellow part grows from left to right while the note plays
    const played = d.a('growX', 0.9, 2.6, bars(YEL, 1), { soft: true, ease: 'linear' });
    const card = d.r(16, 25.6, 163.3, 67.5, '#fff', { rx: 5.5, s: '#dfe2e6', sw: 0.69, filter: d.shadow(6, 18, 0.18, '#272f36', [16, 25.6, 163.3, 67.5]) })
      + d.t(23.9, 33.5, 'Technician voice note', 6.95, 600) + d.count(0.9, 2.6, ['0:00', '0:03', '0:06', '0:09', '0:12', '0:15', '0:18'], (s) => d.t(171.3, 33.5, s, 6.95, 500, INK, { a: 'e' }))
      + d.c(32.15, 56.65, 8.25, YEL) + d.r(29.9, 53.8, 1.8, 5.9, INK) + d.r(32.8, 53.8, 1.8, 5.9, INK)
      + bars(INK, 0.2) + played
      + d.a('up', 3.7, 0.5, d.r(23.9, 71.9, 13.3, 13.3, TINT, { rx: 2.9 }) + d.p('M30.55 75.3l.75 2.1l2.1.75l-2.1.75l-.75 2.1l-.75-2.1l-2.1-.75l2.1-.75Z', { f: BLUE }), { by: 3 })
      + d.type(4, 1.6, 42.8, 75.5, 'Faulty relay replaced, wiring repaired.', 5.26, 500, INK);
    d.add(d.a('up', 0.1, 0.7, dmgRow(d, 30.4, 15.9, 135.1, 23.4, 0.9) + dmgRow(d, 22.8, 20.7, 150.2, 26.2, 1) + card, { by: 10 }));
  });

  // AI Damage Detection: the scan finds new damage on the check-in photo.
  make('r8-damage', 'Rental', 'Damage detection card', '2279:6291', 337, 257, { T: 7.5, alt: 'New damage flagged in under 3 minutes on a check-in photo; 5% more damage found' }, (d) => {
    const P = [175.2, 136.3, 127.9, 63.3];
    const card = d.r(166.7, 127.8, 145, 119, '#fff', { rx: 6, s: '#dfe2e6', sw: 0.66, filter: d.shadow(10.5, 40, 0.2, '#272f36', [166.7, 127.8, 145, 119]) })
      + d.img('damage-telehandler.webp', ...P, 4.1)
      + scan(d, 244.4, 159.4, 39.5, 27.7, 1.6, { photo: P, rx: 1, sw: 0.6 })
      + d.a('pop', 2.1, 0.45, d.r(243.8, 145.6, 30.9, 9.6, YEL, { rx: 2.6 }) + d.t(259.25, 146.9, '< 3 min', 5.93, 700, INK, { a: 'm' }), { by: 0.5 })
      + d.a('up', 2.4, 0.5, d.r(175.2, 206.2, 14.5, 14.5, TINT, { rx: 3.1 }) + d.loop('pulse', 1.6, warn(d, 179.6, 210.9, 5.8, 0.65)) + d.t(196.3, 209, 'New damage flagged', 7.58, 600), { by: 4 })
      + d.a('up', 2.6, 0.5, d.t(175.2, 226.5, 'More damage found', 5.73, 500) + d.r(282.1, 223.1, 21, 13.8, TINT, { rx: 2.4 })
        + d.count(2.7, 0.9, [0, 1, 2, 3, 4, 5], (n) => d.t(292.6, 225.5, `+${n}%`, 7.25, 700, BLUE, { a: 'm' })), { by: 4 });
    d.add(d.a('up', 0.1, 0.7, dmgRow(d, 178.5, 117, 122.8, 25.6, 0.91) + dmgRow(d, 171.9, 122.2, 135.9, 28.4, 1.09) + card, { by: 10 }));
  });

  /* ---------------------------------------------- Fleet and billing: the windows on the photos */
  // Fleet: quantities and costs of a unit, and its stock by location.
  make('r9-quantities', 'Rental', 'Quantities and stock', '2279:6365', 652, 628, { T: 8, alt: 'Quantities and costs of a unit: one on hand, none on contract or reservation; stock by location: one at 010 Guelph' }, (d) => {
    const R = [['Quantity On Hand', '1', 1], ['On P.O', '0'], ['On Contract', '0'], ['On Reservation', '0'], ['Date Last Move', '2026-08-31'], ['Avg Cost Each', '$9,000.00'], ['LCF', '1'], ['Landed PO Cost', '$0.00']];
    const qty = band(d, 0, 432, 29, 'QUANTITIES & COSTS', 8.4) + d.p('M10 42H422', { s: LINE, sw: 0.8 })
      + d.only(3, 7.3, d.r(0, 50, 432, 15, CREAM))
      + R.map(([l, v, b], i) => d.a('up', 0.5 + i * 0.1, 0.5, d.t(10, 51 + i * 17.6, l, 9.5, b ? 700 : 500, b ? INK : MUTED) + d.t(422, 51 + i * 17.6, v, 9.5, b ? 700 : 500, b ? INK : MUTED, { a: 'e' }), { by: 5 })).join('');
    const C = [['LOC', 14.6], ['ON HAND', 250, 'e'], ['BIN #', 260], ['ON CON.', 412, 'e']];
    const stock = band(d, 0, 432, 28, 'STOCK BY LOCATION', 7) + d.r(6, 63, 420, 15, '#f3f5f7')
      + C.map(([l, x, a]) => d.t(x, 66.5, l, 6, 600, MUTED, { a })).join('')
      + d.a('up', 2.3, 0.5, d.t(14.6, 84.5, '010 — Guelph', 6, 'mono', MUTED) + d.t(250, 83.5, '1', 7.6, 500, MUTED, { a: 'e' }) + d.t(260, 83.5, '—', 7.6, 500, MUTED) + d.t(412, 83.5, '0', 7.6, 500, MUTED, { a: 'e' }), { by: 4 })
      + d.only(2.9, 7.3, d.r(6, 79, 420, 17, YEL, { 'fill-opacity': 0.14, rx: 2 }));
    d.add(d.a('up', 0.1, 0.8, win(d, 110, 152, 432, 198, qty, { bar: 0, rx: 8 }), { by: 24 }),
      d.a('up', 1.8, 0.7, win(d, 110, 374, 432, 103, stock, { bar: 0, rx: 8 }), { by: 20 }));
  });

  // Billing: a contract, its grand total and its contract info.
  make('r10-contract', 'Rental', 'View Contract window', '2279:6387', 652, 628, { T: 8, alt: 'Contract 3031 for Blue Ribbon Construction: rental period 2026-10-19 to 2027-05-03, grand total $4,805.57, open' }, (d) => {
    const k = 0.752, X = (v) => v * k;
    const TABS = [['Overview', 16], ['Products', 95, '1'], ['Services', 194], ['Additional Info', 267], ['Comments', 378, '1'], ['Inspections', 489], ['Attachments', 582]];
    const head = d.p(`M${X(18)} ${22 + X(19)}h${X(-9)}m${X(3.5)}-${X(3.5)}l-${X(3.5)} ${X(3.5)}l${X(3.5)} ${X(3.5)}`, { s: MUTED, sw: 0.8 })
      + d.t(X(33), 22 + X(10), 'View Contract / #3031', X(16.5), 700) + d.t(X(33) + textWidth('View Contract / #3031', X(16.5), 700) + 6, 22 + X(10.5), 'BLUE RIBBON CONSTRUCTION INC #2', X(15), 500, MUTED)
      + [['RENTAL PERIOD', 5, '2026-10-19 → 2027-05-03'], ['GRAND TOTAL', 175], ['STATUS', 266, 'Open']].map(([l, x, v], i) => d.t(X(x), 22 + X(42), l, X(8.6), 600, GREY, { ls: 0.06 })
        + (i === 1 ? d.count(1, 1.4, ease(4805.57, 12), (n) => d.t(X(x), 22 + X(55), money(n), X(12.4), 500, LINK)) : i === 2 ? d.a('pop', 2.5, 0.4, d.t(X(x), 22 + X(55), v, X(12.4), 600, INK)) : d.t(X(x), 22 + X(55), v, X(12.4), 500, INK))).join('')
      + d.p(`M0 ${22 + X(80)}H418`, { s: LINE, sw: 0.7 })
      + TABS.map(([l, x, n], i) => d.t(X(x), 22 + X(89), l, X(12.4), 500, i ? MUTED : INK) + (n ? d.r(X(x) + textWidth(l, X(12.4)) + 3, 22 + X(88.5), 9, 9, '#e8ebee', { rx: 4.5 }) + d.t(X(x) + textWidth(l, X(12.4)) + 7.5, 22 + X(89.8), n, 6, 600, MUTED, { a: 'm' }) : '')).join('')
      + d.a('growX', 0.6, 0.5, d.r(X(4), 22 + X(111), X(77), 1.6, LINK)) + d.p(`M0 ${22 + X(113)}H418`, { s: LINE, sw: 0.7 });
    const F = [['DIVISION', 12, 162, '010 — Guelph', 1], ['LOCATION', 282, 162, '010 — Guelph', 1], ['STATUS', 12, 201, 'Open'], ['SALESPERSON', 282, 201, 'TM — TODD MCGOWAN'], ['P.O. NUMBER', 12, 240, '123'], ['CREATED', 12, 295, '2026-10-19 16:06:07']];
    const info = d.r(X(2), 22 + X(125), X(546), 260, '#fff', { rx: 5, s: LINE, sw: 0.7 }) + d.clip(d.r(X(2), 22 + X(125), X(546), 260, '#000', { rx: 5 }), d.r(X(2), 22 + X(125), X(546), X(30), BAR)
      + d.t(X(13), 22 + X(134), 'CONTRACT INFO', X(10.4), 700, MUTED, { ls: 0.08 }) + d.t(X(538), 22 + X(134), 'Dated 2026-10-19', X(10.2), 500, MUTED, { a: 'e' }))
      + F.map(([l, x, y, v, req], i) => d.a('up', 1.3 + i * 0.13, 0.5, d.t(X(x), 22 + X(y), l, X(8.6), 600, GREY, { ls: 0.06 }) + (req ? d.t(X(x) + textWidth(l, X(8.6), 600, 0.06) + 2, 22 + X(y) - 0.4, '*', 6.5, 700, RED) : '') + d.t(X(x), 22 + X(y + 13), v, X(12.4), 500, INK), { by: 4 })).join('')
      + [282, 340].map((y) => d.p(`M${X(12)} ${22 + X(y)}H${X(538)}`, { s: '#eef0f2', sw: 0.7 })).join('') + d.t(X(12), 22 + X(355), 'IDENTIFICATION', X(8.6), 600, GREY, { ls: 0.06 });
    d.add(d.a('up', 0.1, 0.8, win(d, 117, 161, 418, 307, head + info, { bar: 22, rx: 8 }), { by: 24 }));
  });
}
