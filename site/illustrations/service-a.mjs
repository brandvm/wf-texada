// Service & Parts drawings, group a (see service-2259.mjs): the phone screens.
// The phone is drawn on a 320 × 661 body (Figma's iPhone Air mockup, 2566:124746)
// and scaled to its place. Each screen is laid out in the pixels of Figma's
// screenshot of it (3x copies of the mockups) and scaled into the phone, so the
// numbers below are read straight off those pictures.
import { INK, YEL, textWidth } from './lib.mjs';

const mid = (c, s) => c - 0.61 * s;
const TEAL = '#22b496', RED = '#d41f2c', ORANGE = '#f39019', AZURE = '#1d97c4';

export default function (make) {
  // Text sized so it spans w, as measured in the screenshot.
  const fit = (str, w, weight) => w / textWidth(str, 1, weight);
  const tx = (d, x, cy, str, w, weight, fill, o = {}) => { const s = o.size ?? fit(str, w, weight); return d.t(x, mid(cy, s), str, s, weight, fill, o); };

  // The phone: body, side buttons, the screen (clipped) and the island.
  const phone = (d, x, y, w, screen, o = {}) => {
    const k = w / 320;
    const side = [[-1.6, 132, 25], [-1.6, 182, 45], [-1.6, 235, 52], [318.6, 197, 46]].map(([sx, sy, h]) => d.r(sx, sy, 3, h, '#3a4148', { rx: 1.5 })).join('');
    const body = side + d.r(0, 0, 320, 661, '#1b2025', { rx: 57, filter: d.shadow(18, 46, o.sh ?? 0.35, '#000') }) + d.r(1.3, 1.3, 317.4, 658.4, 'none', { rx: 56, s: '#8d949b', sw: 2 })
      + d.r(6, 5, 308, 651, 'none', { rx: 52, s: '#0a0c0e', sw: 4 })
      + d.clip(d.r(13, 10.5, 294, 640, '#000', { rx: 46 }), d.r(13, 10.5, 294, 640, '#fff') + screen)
      + d.r(116, 25, 88, 25, '#000', { rx: 12.5 }) + d.c(130, 37.5, 3, '#15202c');
    return d.at(x, y, body, k);
  };
  // Status bar icons, right side, in phone units.
  const status = (d, color, time, tx0, tw) => tx(d, tx0, 33, time, tw, 600, color)
    + [0, 1, 2, 3].map((i) => d.r(224 + i * 3.8, 37.7 - (3 + i * 1.9), 2.6, 3 + i * 1.9, color, { rx: 0.6 })).join('')
    + d.p('M244.5 32.3a9 9 0 0 1 11.8 0M246.6 34.5a6 6 0 0 1 7.6 0', { s: color, sw: 1.5 }) + d.c(250.4, 37, 1.3, color)
    + d.r(261.7, 30.2, 17.4, 7.6, 'none', { rx: 2.4, s: color, sw: 1, 'stroke-opacity': 0.5 }) + d.r(263.2, 31.7, 14.4, 4.6, color, { rx: 1.4 }) + d.r(279.8, 32.6, 1.3, 2.8, color, { rx: 0.6, 'fill-opacity': 0.5 });

  /* ---------------------------------------------- Work Orders (2566:124745, 2446:6065) */
  // Screenshot at 3x of the phone: 960 × 1984 px.
  const workOrders = (d) => {
    const G = '#5d6166', L = '#707478', H = '#333638';
    const card = (dy, no, noW, noC, st, stX, stW, stC, icon, title, titleW, date, dateW, code, codeW, who, whoW, addr, addrW, at) => d.a('up', at, 0.6,
      tx(d, 73, 590 + dy, no, noW, 700, noC) + tx(d, stX, 589 + dy, st, stW, 600, stC) + icon
      + tx(d, 75, 655 + dy, title, titleW, 600, H) + tx(d, 886, 655 + dy, date, dateW, 500, G, { a: 'e' })
      + tx(d, 73, 700 + dy, code, codeW, 500, '#555a5e') + tx(d, 73, 753 + dy, who, whoW, 500, L) + tx(d, 73, 787 + dy, addr, addrW, 500, L), { by: 30 });
    const person = d.c(859, 582, 9.5, '#1f7fd1') + d.p('M843 606c0-10 7-15 16-15s12 3 14 6', { f: '#1f7fd1' }) + d.p('M866 600l6 6l11-12', { s: '#1f7fd1', sw: 4 });
    const glass = d.loop('pulse', 1.8, d.p('M852 876h24M852 914h24M855 876c0 13 18 13 18 19s-18 6-18 19M873 876c0 13-18 13-18 19s18 6 18 19', { s: ORANGE, sw: 4.5 }));
    const pause = d.r(853, 1181, 8, 27, RED, { rx: 2 }) + d.r(870, 1181, 8, 27, RED, { rx: 2 });
    const truck = d.p('M93 1826h28v22H93ZM121 1832h10l6 8v8h-16Z', { f: '#9a9ea3' }) + d.c(101, 1851, 5, '#9a9ea3', { s: '#fff', sw: 2 }) + d.c(129, 1851, 5, '#9a9ea3', { s: '#fff', sw: 2 });
    const tools = d.p('M300 1803l36 36M336 1803l-36 36', { s: H, sw: 5 }) + d.c(300, 1803, 6, 'none', { s: H, sw: 4 }) + d.c(336, 1839, 5, H);
    const undo = d.p('M504 1828a14 14 0 1 1 6 24M504 1828v-10M504 1828h10', { s: '#9a9ea3', sw: 4.5 });
    const cal = d.r(657, 1823, 38, 34, 'none', { rx: 4, s: '#9a9ea3', sw: 4.5 }) + d.p('M657 1834h38M666 1817v10M686 1817v10', { s: '#9a9ea3', sw: 4.5 });
    const bell = d.p('M840 1820c-8 0-13 6-13 14v12l-4 5h34l-4-5v-12c0-8-5-14-13-14ZM835 1855a5 5 0 0 0 10 0', { f: '#9a9ea3' });
    return d.at(0, 0, d.r(40, 530, 880, 1255, '#fff') + d.r(40, 1440, 880, 345, '#f4f5f7')
      + d.at(0, 0, status(d, '#111', '9:41', 55, 24), 3)
      + d.r(40, 165, 880, 3, '#f0f1f3')
      + d.a('fade', 0.4, 0.5, d.p('M74 211h36M74 222.5h36M74 234h36', { s: H, sw: 4 }) + tx(d, 173, 222, 'Work Orders', 232, 600, H)
        + d.p('M855 207l11 4l11-4v31l-11 4l-11-4ZM866 211v31', { f: H }) + d.p('M866 211v31', { s: '#fff', sw: 2 })
        + tx(d, 181, 336, 'Assigned', 157, 600, TEAL) + tx(d, 655, 336, 'Open', 91, 500, '#5d6166'))
      + d.r(40, 396, 880, 4, '#e4e6e9') + d.a('growX', 0.6, 0.5, d.r(40, 391, 440, 5, TEAL))
      + d.a('fade', 0.7, 0.5, d.r(71, 422, 703, 83, '#eef0f4', { rx: 12 }) + d.c(113, 459, 12.5, 'none', { s: H, sw: 5 }) + d.p('M122 468l10 10', { s: H, sw: 5 })
        + tx(d, 165, 464, 'Search...', 128, 500, '#7a7e83')
        + d.r(795, 422, 93, 83, '#eef0f4', { rx: 12 }) + d.p('M815 452v-8h9M859 444h9v8M815 474v8h9M859 482h9v-8', { s: H, sw: 3 })
        + [823, 828, 834, 838, 843, 849, 853, 858].map((bx, i) => d.r(bx, 449, i % 3 ? 2.4 : 3.6, 28, H)).join(''))
      + d.r(40, 529, 880, 2, '#e1e3e6') + d.r(40, 839, 880, 2, '#e1e3e6') + d.r(40, 1141, 880, 2, '#e1e3e6') + d.r(40, 1439, 880, 2, '#e1e3e6')
      + card(0, '15688', 126, RED, 'Assigned', 699, 121, '#1f7fd1', d.a('pop', 2.4, 0.45, person), 'Diesel Air Compressor 185 CFM', 532, 'Jan 4, 2020', 174, '1206-89', 114, 'Bonneville Construction', 339, '648 Highland St. Kitchener, ON N8M 6S9', 565, 0.9)
      + card(305, '46555', 136, ORANGE, 'In Progress', 677, 143, ORANGE, glass, 'Skid Steer Loader', 304, 'Jan 3, 2020', 171, '1113-01', 93, 'Smith & Sons Renovations', 366, '11715 Woodlawn Ave. Guelph, ON N2S 8J9', 573, 1.15)
      + card(605, '26580', 137, H, 'Paused', 730, 91, RED, pause, 'Boom Lift 20’', 227, 'Jan 3, 2020', 171, '1008-03', 117, 'Contech Ltd.', 176, '53-9280 St. Toronto, ON N9K 1M8', 455, 1.4)
      + d.only(2.6, 7.3, d.r(40, 531, 880, 308, '#1f7fd1', { 'fill-opacity': 0.05 }))
      + d.a('pop', 2, 0.5, d.c(826, 1547, 56, TEAL, { filter: d.shadow(8, 14, 0.25, '#000') }) + d.p('M826 1531v32M810 1547h32', { s: '#fff', sw: 4 }))
      + d.r(40, 1782, 880, 2, '#e8eaed') + d.r(40, 1784, 880, 170, '#fff')
      + truck + tools + tx(d, 233, 1863, 'Work Orders', 171, 500, H) + undo + cal + bell
      + d.r(333, 1921, 294, 11, '#000', { rx: 5.5 }), 1 / 3);
  };

  make('v1-work-orders', 'Service', 'Work Orders on a phone, large', '2566:124745', 560, 560, { crop: true, T: 8, alt: 'Work orders on a phone: 15688 Diesel Air Compressor 185 CFM assigned, 46555 Skid Steer Loader in progress, 26580 Boom Lift 20’ paused' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, phone(d, 120, 64, 320, workOrders(d)), { by: 30 }));
  });
  make('v2-work-orders-tab', 'Service', 'Work Orders on a phone', '2446:6065', 520, 360, { crop: true, T: 8, alt: 'Work orders on a phone: 15688 Diesel Air Compressor 185 CFM assigned, 46555 Skid Steer Loader in progress, 26580 Boom Lift 20’ paused' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, phone(d, 155, 49, 210, workOrders(d)), { by: 24 }));
  });

  /* ---------------------------------------------- Sign Check-In (2446:6051) */
  // Screenshot at 3x of a 210 px phone: 629 × 1300 px.
  const sign = (d) => {
    const g = 629 / 320, F = '#2b3138', GR = '#d7dade';
    const corner = (x, y, sx, sy) => d.p(`M${x} ${y + sy * 47}V${y}H${x + sx * 48}`, { s: '#5a5f64', sw: 3 });
    const sig = ['M258 512L290 437L318 420L336 418L340 432L330 466L304 496L270 488L224 500L180 525L146 556L130 580L132 603L158 604L204 590L250 560L288 520L305 498',
      'M282 488L320 496L345 516',
      'M304 596L318 556L327 534L338 522L345 514L338 540L318 556L312 548',
      'M342 572L376 534L404 506L432 486L454 470L462 468L467 492'];
    let at = 1.3;
    const strokes = sig.map((p, i) => { const dur = [1, 0.3, 0.45, 0.5][i]; const s = d.draw(at, dur, p, { st: { s: '#6f7377', sw: 4.2 } }); at += dur + 0.1; return s; }).join('');
    return d.at(0, 0, d.r(0, 0, 629, 1300, '#fff') + d.r(0, 0, 629, 152, F)
      + tx(d, 64, 62, '1:58', 45, 600, '#fff') + d.p('M118 66l14-10l-5 15l-2-6Z', { f: '#fff' })
      + [0, 1, 2, 3].map((i) => d.r(478 + i * 6.5, 70 - (5 + i * 3), 4.4, 5 + i * 3, '#fff', { rx: 1 })).join('') + tx(d, 510, 62, '5G', 28, 600, '#fff')
      + d.r(546, 53, 32, 17, 'none', { rx: 5, s: '#fff', sw: 1.6, 'stroke-opacity': 0.6 }) + d.r(549, 56, 26, 11, '#fff', { rx: 3 })
      + d.p('M70 110l-11 11l11 11', { s: '#fff', sw: 4 }) + tx(d, 233, 121, 'Sign Check - In', 166, 600, '#fff')
      + d.a('fade', 0.5, 0.5, tx(d, 49, 210, 'TM', 29, 500, '#444') + d.r(49, 238, 532, 2, GR)
        + tx(d, 49, 282, 'Send email to:', 119, 500, '#6b6f73') + tx(d, 49, 318, 'Select email(s)', 154, 500, '#a3a7ab') + d.p('M560 314h20l-10 9Z', { f: '#333' }) + d.r(49, 341, 532, 2, GR))
      + d.a('fade', 0.8, 0.4, corner(49, 394, 1, 1) + corner(581, 394, -1, 1) + corner(49, 683, 1, -1) + corner(581, 683, -1, -1) + d.r(77, 618, 476, 2, GR))
      + strokes
      + d.a('fade', 3.6, 0.5, tx(d, 49, 726, 'By signing, I agree to the', 219, 500, '#222') + tx(d, 283, 726, 'Terms and Conditions', 199, 500, '#1a7fe0'))
      + d.a('pop', 3.9, 0.45, d.r(49, 768, 187, 55, '#e5484d', { rx: 4 }) + tx(d, 142.5, 796, 'Clear Signature', 162, 600, '#fff', { a: 'm' }))
      + d.a('up', 4.3, 0.5, d.r(43, 1179, 544, 65, '#27b49e', { rx: 32.5 }) + tx(d, 315, 1211, 'Complete Check - In', 225, 600, '#fff', { a: 'm' }))
      + d.only(5.4, 5.85, d.r(43, 1179, 544, 65, '#000', { rx: 32.5, 'fill-opacity': 0.15 }))
      + d.r(232, 1282, 166, 6, '#000', { rx: 3 }), 1 / g);
  };
  make('v3-sign', 'Service', 'Sign Check-In on a phone', '2446:6051', 520, 360, { crop: true, T: 8, alt: 'Sign Check-In on a phone: the customer signs, then Complete Check-In' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, phone(d, 272, 49, 210, sign(d)), { by: 24 }));
  });

  /* ---------------------------------------------- Work Order Comments, Review Enhancements (2446:6046, 2442:3550) */
  // Screenshot at 3x of a 181 px phone: 542 × 1120 px.
  const review = (d) => {
    const f = 542 / 320, B = '#1e2a36', TL = '#1f9fae', LH = 22.5;
    const AI = ['We resolved a complaint regarding the', 'equipment not turning over. After thorough', 'investigation, we identified a faulty relay and', 'damaged wiring. We repaired the wiring and', 'replaced the relay, and the issue is now', 'resolved.'];
    const OR = ['We got the site to resolve a complaint about I’m', 'not turning over it took us forever to figure it all', 'out but instantly you would turn it to be a bad', 'relay and some bad wiring which we repaired', 'and replaced the relay fixed the wire and now', 'it works.'];
    const sAI = fit(AI[0], 323, 500), sOR = fit(OR[0], 402, 500);
    const spark = (x, y, s) => d.p(`M${x} ${y - s}q${s * 0.15} ${s * 0.85} ${s} ${s}q${-s * 0.85} ${s * 0.15} ${-s} ${s}q${-s * 0.15} ${-s * 0.85} ${-s} ${-s}q${s * 0.85} ${-s * 0.15} ${s} ${-s}Z`, { f: '#f5c13d' });
    const sparks = (x, y) => spark(x + 6, y + 3, 8) + spark(x - 4, y - 7, 3.5) + spark(x - 4, y + 9, 2.5);
    const chev = (x, y) => d.p(`M${x - 8} ${y + 4}l8-8l8 8`, { s: '#333', sw: 3 });
    const btn = (y, label, lw, icon, at) => d.a('up', at, 0.45, d.r(63, y, 417, 55, '#fff', { rx: 4, s: '#c9cdd1', sw: 2 }) + icon + tx(d, 271 + (icon ? 16 : 0), y + 27.5, label, lw, 600, AZURE, { a: 'm' }), { by: 10 });
    const behind = d.r(0, 0, 542, 1120, '#fff')
      + tx(d, 40, 119, 'JOHN HAZZARD', 140, 700, '#333') + tx(d, 40, 150, 'Sep 29, 2025, 2:10 PM', 158, 500, '#555') + tx(d, 392, 135, 'Internal', 59, 600, '#d23a3a')
      + d.r(463, 118, 38, 35, '#fff', { rx: 6, s: '#9aa0a6', sw: 1.6 }) + d.p('M473 143l3-9l14-14l6 6l-14 14Z', { f: '#2f8fd0' })
      + tx(d, 40, 182, 'Upon arriving at the site, we diagnosed the', 381, 500, '#222') + tx(d, 40, 205, 'equipment failure to be a bad relay that caused and', 420, 500, '#222')
      + [[268, 52], [400, 50], [505, 50], [636, 50]].map(([y, h]) => d.r(30, y, 476, h, '#fff', { rx: 10, s: '#d5d9dd', sw: 2 }) + d.r(40, y + 14, 9, 9, '#666', { rx: 2 })).join('')
      + d.r(30, 706, 476, 166, '#fff', { rx: 10, s: '#d5d9dd', sw: 2 }) + d.c(494, 670, 13, 'none', { s: '#2f8fd0', sw: 2 })
      + d.c(66, 912, 25, '#1b8fb0') + d.r(160, 887, 158, 50, '#1b8fb0', { rx: 25 }) + d.c(358, 912, 25, '#1b8fb0') + d.c(477, 912, 25, '#2db37a')
      + d.r(0, 0, 542, 118, B) + tx(d, 161, 100, 'Work Order Comments', 220, 500, '#fff') + d.p('M52 92l-9 9l9 9', { s: '#fff', sw: 3.5 })
      + tx(d, 70, 45, '2:12', 42, 600, '#c9ced4') + d.r(455, 36, 31, 18, '#fff', { rx: 4 }) + tx(d, 470.5, 45, '67', 18, 700, B, { a: 'm' })
      + [0, 1, 2, 3].map((i) => d.r(385 + i * 7, 52 - (5 + i * 3), 4.6, 5 + i * 3, '#fff', { rx: 1 })).join('') + d.p('M424 41a17 17 0 0 1 22 0M429 46a10 10 0 0 1 12 0', { s: '#fff', sw: 3 });
    const modal = d.r(45, 205, 453, 707, '#fff', { rx: 16, filter: d.shadow(10, 30, 0.25, '#000') })
      + tx(d, 63, 240, 'Review Enhancements', 248, 600, '#333')
      + sparks(75, 293) + tx(d, 93, 293, 'AI ENHANCED', 139, 700, '#333') + chev(464, 293)
      + AI.map((l, i) => d.a('fade', 1.9 + i * 0.32, 0.35, d.t(70, mid(341 + i * LH, sAI), l, sAI, 500, TL))).join('')
      + d.r(63, 479, 417, 2, '#b9bdc1')
      + tx(d, 63, 516, 'ORIGINAL', 96, 700, '#333') + chev(464, 516)
      + d.clip(d.r(45, 540, 453, 127, '#000'), OR.map((l, i) => d.t(70, mid(565 + i * LH, sOR), l, sOR, 500, '#222')).join(''))
      + btn(689, 'Keep Original', 114, '', 3.9) + btn(758, 'Regenerate', 99, sparks(219, 786), 4.05)
      + d.a('up', 4.2, 0.45, d.r(63, 828, 417, 56, '#1ea6d6', { rx: 4 }) + tx(d, 272, 856, 'Apply Changes', 128, 600, '#fff', { a: 'm' }), { by: 10 })
      + d.only(5.2, 5.6, d.r(63, 828, 417, 56, '#000', { rx: 4, 'fill-opacity': 0.15 }));
    return d.at(0, 0, behind + d.a('fade', 0.8, 0.5, d.r(0, 0, 542, 1120, '#000', { 'fill-opacity': 0.42 })) + d.a('up', 1.1, 0.6, modal, { by: 30 })
      + d.r(183, 1085, 177, 7, '#000', { rx: 3.5 }), 1 / f);
  };
  make('v4-voice-notes', 'Service', 'Review Enhancements on a phone', '2446:6046', 520, 360, { crop: true, T: 8.5, alt: 'A technician’s work order note on a phone, rewritten by AI: faulty relay and damaged wiring found and repaired' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, phone(d, 34, 36, 181, review(d)), { by: 24 }));
  });
  /* ---------------------------------------------- Rental, Page 14 (2758:7517, 2758:7851) */
  // Work Orders, placed as Rental's frame has it (a little bigger than Service's).
  make('r23-work-orders-phone', 'Rental', 'Work Orders on a phone', '2758:7517', 520, 360, { crop: true, T: 8, alt: 'Work orders on a phone: 15688 Diesel Air Compressor 185 CFM assigned, 46555 Skid Steer Loader in progress, 26580 Boom Lift 20’ paused' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, phone(d, 147, 60, 225, workOrders(d)), { by: 24 }));
  });

  // Check-In: a contract's items ticked off one by one. Laid out in the
  // pixels of Figma's screenshot of the screen (1185 × 2576 as read here),
  // which fills the phone's screen (13, 10.5, 294 × 640).
  const checkIn = (d) => {
    const F = '#2b3138', BL = '#3aa6dd', H = '#4a4f54', G = '#5d6267';
    const box = (y, at) => d.a('fade', at - 0.9, 0.4, d.r(25, y, 82, 82, BL, { rx: 9 })) + d.a('pop', at, 0.35, d.tick(43, y + 27, 46, '#fff', 9));
    const done = (cy, at) => d.a('pop', at, 0.4, d.c(1098, cy, 28, BL) + d.tick(1085, cy - 7, 26, '#fff', 5.5));
    const row = (y, title, tw, code, cw, at) => d.a('up', at, 0.5, d.r(0, y, 1185, 226, '#fff') + d.p(`M0 ${y + 226}H1185`, { s: '#e4e7ea', sw: 2 })
      + tx(d, 150, y + 78, title, tw, 700, H) + tx(d, 150, y + 143, code, cw, 500, G)
      + tx(d, 1027, y + 80, '1 / 1', 82, 700, H, { a: 'e' }) + tx(d, 1027, y + 150, 'Rental', 140, 500, '#6b7076', { a: 'e' }), { by: 20 })
      + box(y + 74, at + 0.9) + done(y + 115, at + 1.1);
    const s = d.r(0, 0, 1185, 2576, '#f4f6f9') + d.r(0, 0, 1185, 295, F)
      + tx(d, 92, 108, '1:50', 93, 600, '#fff') + d.p('M203 116l30-20l-10 32l-4-12Z', { f: '#fff' })
      + [0, 1, 2, 3].map((i) => d.r(907 + i * 14, 124 - (12 + i * 7), 10, 12 + i * 7, '#fff', { rx: 2 })).join('') + tx(d, 983, 108, '5G', 50, 600, '#fff')
      + d.r(1057, 92, 68, 33, 'none', { rx: 9, s: '#fff', sw: 3, 'stroke-opacity': 0.6 }) + d.r(1063, 98, 56, 21, '#fff', { rx: 5 })
      + d.p('M64 210l-26 24l26 24', { s: '#fff', sw: 8 }) + tx(d, 592, 232, 'Check - In', 222, 600, '#fff', { a: 'm' })
      + d.a('fade', 0.4, 0.5, d.r(0, 295, 1185, 135, '#eceef1') + tx(d, 150, 362, 'CONTRACT #', 300, 700, '#555b60') + tx(d, 484, 362, '2547', 119, 600, '#444a50')
        + d.r(851, 333, 309, 60, '#fff', { rx: 30 }) + tx(d, 890, 363, '- TRS - Guelph', 238, 500, '#555b60'))
      + row(430, '20 YARD BIN', 307, 'BIN20Y-000', 250, 0.7) + row(656, 'OPERATING MANUAL - EXAV...', 727, '6099-M1', 173, 1.0)
      + box(322, 2.5)
      + d.a('up', 3, 0.5, d.r(35, 2400, 1112, 127, '#3cc6b0', { rx: 63.5 }) + tx(d, 592, 2463, 'Review Check - In', 407, 600, '#fff', { a: 'm' }))
      + d.only(4.2, 4.65, d.r(35, 2400, 1112, 127, '#000', { rx: 63.5, 'fill-opacity': 0.15 }));
    return d.at(13, 10.5, s, 294 / 1185);
  };
  make('r24-check-in', 'Rental', 'Check-In on a phone', '2758:7851', 520, 360, { crop: true, T: 8, alt: 'Check-In on a phone: contract 2547, a 20 yard bin and an operating manual, both ticked, then Review Check-In' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, phone(d, 37, 143, 210, checkIn(d)), { by: 24 }));
  });

  make('v5-tech-assistant', 'Service', 'Review Enhancements on a phone, AI card', '2442:3550', 538, 257, { crop: true, T: 8.5, alt: 'A technician’s work order note on a phone, rewritten by AI: faulty relay and damaged wiring found and repaired' }, (d) => {
    d.add(d.a('up', 0.1, 0.8, phone(d, 206.75, 0, 124.5, review(d), { sh: 0.5 }), { by: 20 }));
  });
}
