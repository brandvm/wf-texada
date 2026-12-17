// Texada Ascend platform page (/platform/, 2026-12-17). No Figma frame: the
// live page (texadasoftware.com/platform/) is the source. Its words are kept
// word for word; the look is ours. The Venn of #tradeoff (light, beside the
// text in a Feature Row) and the four pictures at the top of the dark AI
// cards in #ai (540 x 260 at 1440, transparent: the card is the background).
// The live phone and help screens are drawn, not embedded (the phone shot is
// 349 px wide, not crisp at 2x).
import { INK, GREY, BLUE, YEL, LINE, TINT, textWidth } from './lib.mjs';

const RED = '#e5484d', DARK = '#12171c';
// Splits a string into lines no wider than max.
const wrap = (str, size, wt, max) => {
  const out = []; let cur = '';
  for (const w of str.split(' ')) { const t = cur ? `${cur} ${w}` : w; if (cur && textWidth(t, size, wt) > max) { out.push(cur); cur = w; } else cur = t; }
  return [...out, cur];
};

export default function ascendPlatform(make) {
  const PAGE = 'Platform';
  // Icons on a 16px box, stroked (Phosphor-like), at x, y (top left), scale k.
  const ic = (d, x, y, k, body) => d.at(x, y, body, k);
  const st = (c, sw = 1.5) => ({ s: c, sw });
  const camera = (d, x, y, k, c) => ic(d, x, y, k, d.p('M2 4.5H4.6L5.9 2.5H10.1L11.4 4.5H14V13H2Z', st(c)) + d.c(8, 8.6, 2.4, 'none', st(c)));
  const mic = (d, x, y, k, c) => ic(d, x, y, k, d.r(5.6, 1.5, 4.8, 8, 'none', { rx: 2.4, ...st(c) }) + d.p('M3.2 8A4.8 4.8 0 0 0 12.8 8M8 12.8V14.8', st(c)));
  const link = (d, x, y, k, c) => ic(d, x, y, k, d.p('M7 10.6L5.6 12A2.6 2.6 0 0 1 1.9 8.3L4.4 5.8A2.6 2.6 0 0 1 8 5.8M9 5.4L10.4 4A2.6 2.6 0 0 1 14.1 7.7L11.6 10.2A2.6 2.6 0 0 1 8 10.2', st(c)));
  const search = (d, x, y, k, c) => ic(d, x, y, k, d.c(7, 7, 4.6, 'none', st(c)) + d.p('M10.4 10.4L14 14', st(c)));
  const clock = (d, x, y, k, c) => ic(d, x, y, k, d.c(8, 8, 6, 'none', st(c)) + d.p('M8 4.8V8H11', st(c)));

  /* ---------------------------------------------- p1 · The trade-off Venn (498 x 332, light) */
  // Live: the circles slide together over a dashed "Pick one?" gap, the overlap
  // (Texada Ascend) pops in yellow and glows. The three captions under it are
  // text in the page's markup, not in the drawing. The frame is cropped to the
  // circles (the negative pad): 498 x 332.
  make('p1-venn', PAGE, 'Trade-off Venn', 'live #tradeoff', 560, 350, { pad: [-9, -31, -9, -31], T: 7, alt: 'Two circles, proven depth (older systems) and modern speed (newer apps), slide together. Where they overlap is Texada Ascend: no trade-off.' }, (d) => {
    const R = 165, CY = 175, LX = 197.5, RX = 362.5, MID = 280, TOP = CY - Math.sqrt(R * R - 82.5 * 82.5), BOT = 2 * CY - TOP;
    // A circle group that starts smaller and apart, then slides into place (fades with the rest when it loops).
    const slide = (dx, s) => {
      const out = d.T - 0.6, from = `translate(${dx}px,0px) scale(.68)`, to = 'translate(0px,0px) scale(1)', e = 'cubic-bezier(.65,0,.25,1)';
      const body = `0%,${d.pc(0.5)}{transform:${from};opacity:1;animation-timing-function:${e}}${d.pc(1.8)},${d.pc(out)}{transform:${to};opacity:1}${d.pc(out + 0.4)}{transform:${to};opacity:0}${d.pc(out + 0.41)},100%{transform:${from};opacity:1}`;
      return d.wrap(d.rule(body, d.T, 'transform-box:fill-box;transform-origin:center'), s);
    };
    const left = d.c(LX, CY, R, BLUE, { 'fill-opacity': 0.14 }), right = d.c(RX, CY, R, INK, { 'fill-opacity': 0.08 });
    const ring = (cx, c) => d.c(cx, CY, R, 'none', { s: c, sw: 2 });
    const label = (cx, a, b, sub) => d.t(cx, 126, a, 28, 600, INK, { a: 'm' }) + d.t(cx, 158, b, 28, 600, INK, { a: 'm' }) + d.t(cx, 200, sub, 15, 500, GREY, { a: 'm' });
    // Before: the dashed gap between the two smaller circles.
    d.add(d.before(0.9, d.p(`M${MID} 120V250`, { s: '#b5bcc3', sw: 2, 'stroke-dasharray': '5 6', 'stroke-linecap': 'butt' }) + d.t(MID, 262, 'Pick one?', 14, 600, '#8a939c', { a: 'm' })));
    d.add(slide(-48, left + label(118, 'Proven', 'depth', 'Older systems')), slide(48, right + label(442, 'Modern', 'speed', 'Newer apps')));
    // The overlap: a soft glow, the yellow lens and its words.
    const lens = `M${MID} ${TOP}A${R} ${R} 0 0 1 ${MID} ${BOT}A${R} ${R} 0 0 1 ${MID} ${TOP}Z`;
    const blur = d.uid('b'); d.defs += `<filter id="${blur}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>`;
    d.add(d.a('fade', 1.7, 0.6, d.loop('glow', 2.6, d.p(lens, { f: YEL, 'fill-opacity': 0.5, filter: `url(#${blur})` }))));
    d.add(d.a('pop', 1.6, 0.7, d.p(lens, { f: YEL }) + d.t(MID, 138, 'Texada', 20, 700, INK, { a: 'm' }) + d.t(MID, 162, 'Ascend', 20, 700, INK, { a: 'm' }) + d.t(MID, 196, 'No trade-off', 13.5, 600, INK, { a: 'm' })));
    // The outlines on top, so they cross the lens as on the live page.
    d.add(slide(-48, ring(LX, BLUE)), slide(48, ring(RX, GREY)));
  });

  /* ---------------------------------------------- The four AI cards (540 x 260, dark, cropped) */
  const W = 540, H = 260;
  // The live chips: dark glass, a yellow edge all round, a yellow icon.
  const chip = (d, xr, y, icon, label, at) => {
    const tw = textWidth(label, 14, 600), w = 14 + 16 + 8 + tw + 16, x = xr - w;
    return d.a('pop', at, 0.5, d.loop('float', 3, d.r(x, y, w, 36, '#0a1016', { rx: 18, 'fill-opacity': 0.85, s: YEL, 'stroke-opacity': 0.6, sw: 1.2 }) + icon(d, x + 14, y + 10, 1, YEL) + d.t(x + 38, y + 18 - 14 * 0.61, label, 14, 600, '#fff'), { by: 3 }), { by: 0.7 });
  };

  // p2 · AI Damage Detection: a phone checks a unit in; the photo is scanned, the damage boxed, "Damage flagged".
  make('p2-damage', PAGE, 'AI damage detection phone', 'live #ai card 1', W, H, { crop: true, T: 7, dark: true, alt: 'A phone checking a unit in: Damage Detected on the check-in photo, and a Damage flagged chip' }, (d) => {
    const PW = 176, PH = 350, SW = PW - 14;
    const P = [10, 124, 126, 70]; // the photo in the modal, in screen coordinates
    const screen = d.r(0, 0, SW, PH - 14, '#fff', { rx: 23 })
      // app: menu, title, bell
      + d.p('M10 13H20M10 17H20M10 21H20', st(INK, 1.3)) + d.t(SW / 2, 11, 'Check - In', 9.5, 600, INK, { a: 'm' })
      + d.p('M147 21.5H155M148.5 21.5V16.5A2.5 2.5 0 0 1 153.5 16.5V21.5M150 23.5H152', st(INK, 1.3))
      // tabs
      + d.t(42, 32, 'Check - In', 9, 600, BLUE, { a: 'm' }) + d.t(120, 30, 'Check - Out', 9, 500, GREY, { a: 'm' }) + d.r(0, 47, SW, 1, LINE) + d.r(6, 45.5, 72, 2, BLUE, { rx: 1 })
      // search
      + d.r(8, 54, 122, 18, '#f4f5f7', { rx: 4, s: LINE }) + search(d, 12, 58, 0.62, GREY) + d.t(24, 58.6, 'Search Customer...', 7, 500, GREY)
      + d.r(136, 54, 18, 18, '#f4f5f7', { rx: 4 }) + d.p('M140 58V68M142.5 58V68M145 58V68M147 58V68M150 58V68', st(INK, 1))
      + d.t(14, 78, 'Search by customer name, contract', 7.8, 500, INK);
    // The modal over the dimmed app.
    const [px, py, pw, ph] = P, BOX = [px + 33, py + 22, 42, 30];
    const modal = d.r(0, 0, SW, PH - 14, DARK, { rx: 23, 'fill-opacity': 0.4 })
      + d.r(4, 90, SW - 8, 250, '#fff', { rx: 10, filter: d.shadow(6, 18, 0.25, '#000', [4, 90, SW - 8, 250]) })
      + d.t(px, 100, 'Damage Detected', 9.5, 600, INK)
      + d.r(px, py - 8, pw, ph + 24, '#0b0d0f') + d.img('damage-telehandler.webp', px, py, pw, ph)
      + d.t(px + pw - 3, py + ph + 4.5, '02/26/2026 10:30AM', 6.2, 600, YEL, { a: 'e' })
      + d.t(px + pw, py + ph + 24, 'Okay', 8.5, 600, BLUE, { a: 'e' });
    // The scan: a band runs down the photo, then the damage is boxed.
    const scanBand = d.only(1.7, 2.5, d.clip(d.r(px, py, pw, ph, '#000'), d.move([[1.7, 0, 0], [2.5, 0, ph]], d.r(px, py - 22, pw, 22, d.grad([[0, YEL, 0], [1, YEL, 0.45]])) + d.r(px, py - 1, pw, 1.5, YEL))));
    const box = d.a('pop', 2.5, 0.5, d.r(...BOX, RED, { rx: 2, 'fill-opacity': 0.25, s: RED, sw: 1.4 }), { by: 1.4 });
    const phone = d.r(0, 0, PW, PH, '#05080b', { rx: 30, filter: d.shadow(20, 48, 0.55, '#000', [0, 0, PW, PH]) }) + d.r(0.5, 0.5, PW - 1, PH - 1, 'none', { rx: 29.5, s: '#fff', 'stroke-opacity': 0.12 })
      + d.at(7, 7, d.clip(d.r(0, 0, SW, PH - 14, '#000', { rx: 23 }), screen + d.a('up', 1, 0.6, modal, { by: 30 }) + scanBand + box));
    d.add(d.a('up', 0.2, 0.8, `<g transform="translate(162 16) rotate(-6 ${PW / 2} 0)">${phone}</g>`, { by: 30 }));
    d.add(chip(d, 522, 178, camera, 'Damage flagged', 3));
  });

  // p3 · Service Tech Assistant: the spoken note, an arrow, the clean work order note.
  make('p3-voice-note', PAGE, 'Voice note to work order note', 'live #ai card 2', W, H, { crop: true, T: 8, dark: true, alt: 'A spoken note, “so uh unit 4417 came back, won’t go up all the way, fluid was low, there’s a leak at the cylinder fitting…”, becomes a work order note: platform not reaching full height; low hydraulic fluid from a leak at the lift cylinder fitting; tightened fitting, replaced O-ring, topped off 2 qt AW32.' }, (d) => {
    const X = 20, BW = 500, S = 14, LH = 20;
    const said = wrap('“so uh unit 4417 came back, won’t go up all the way, fluid was low, there’s a leak at the cylinder fitting…”', S, 500, BW - 76);
    const sh = 24 + said.length * LH, sy = 16;
    // the bubble: rounded, its lower left corner tighter (a speech bubble)
    const bub = `M${X + 14} ${sy}H${X + BW - 14}Q${X + BW} ${sy} ${X + BW} ${sy + 14}V${sy + sh - 14}Q${X + BW} ${sy + sh} ${X + BW - 14} ${sy + sh}H${X + 4}Q${X} ${sy + sh} ${X} ${sy + sh - 4}V${sy + 14}Q${X} ${sy} ${X + 14} ${sy}Z`;
    d.add(d.a('up', 0.2, 0.6, d.p(bub, { f: '#fff', 'fill-opacity': 0.08, s: '#fff', 'stroke-opacity': 0.14 })
      + d.loop('pulse', 1.4, d.c(X + 30, sy + 26, 15, YEL) + mic(d, X + 21, sy + 17, 1.1, INK))));
    let t = 0.8; said.forEach((l, i) => { const dur = l.length * 0.032; d.add(d.type(t, dur, X + 58, sy + 12 + i * LH, l, S, 500, '#fff', { lh: LH, o: 0.78, cursor: YEL })); t += dur + 0.08; });
    const ay = sy + sh + 8;
    d.add(d.draw(t + 0.1, 0.4, `M${W / 2} ${ay}V${ay + 18}`, { st: st(YEL, 2.2) }), d.draw(t + 0.4, 0.3, `M${W / 2 - 6} ${ay + 12}L${W / 2} ${ay + 18}L${W / 2 + 6} ${ay + 12}`, { st: st(YEL, 2.2) }));
    const note = wrap('Platform not reaching full height. Low hydraulic fluid from a leak at the lift cylinder fitting. Tightened fitting, replaced O-ring, topped off 2 qt AW32.', S, 500, BW - 32);
    const ny = ay + 28, nh = 40 + note.length * LH + 12, at = t + 0.7;
    d.add(d.a('up', at, 0.6, d.card(X, ny, BW, nh, 14, { sh: [14, 30, 0.35, '#000'] }) + d.t(X + 16, ny + 14, 'Work order note', 13, 600, BLUE)
      + note.map((l, i) => d.a('fade', at + 0.4 + i * 0.25, 0.4, d.t(X + 16, ny + 36 + i * LH, l, S, 500, INK, { lh: LH }))).join(''), { by: 16 }));
  });

  // p4 · Integrated Help Assistant: the assistant panel over a screen of the app.
  make('p4-help', PAGE, 'Help assistant panel', 'live #ai card 3', W, H, { crop: true, T: 7.5, dark: true, alt: 'The Help Assistant panel over a screen: context inventory-products.screen.create-rental-product, and the answer “I can answer from the documentation for this page and what relates to it, and show which page the answer came from.”' }, (d) => {
    // The app behind, dimmed, without words.
    const bars = (x, y, ws) => ws.map((w, i) => d.r(x, y + i * 22, w, 8, '#fff', { rx: 4, 'fill-opacity': 0.08 })).join('');
    d.add(d.a('fade', 0.1, 0.6, d.r(36, 30, 468, 280, '#1e262d', { rx: 12, s: '#fff', 'stroke-opacity': 0.1 }) + d.r(36.5, 30.5, 467, 26, '#fff', { 'fill-opacity': 0.04 })
      + [50, 62, 74].map((x) => d.c(x, 43, 3.5, '#fff', { 'fill-opacity': 0.18 })).join('') + bars(52, 76, [56, 48, 60, 44, 52, 40, 50]) + d.r(122, 56, 1, 254, '#fff', { 'fill-opacity': 0.08 })
      + bars(140, 76, [140, 300, 260, 320, 220, 280, 300]) + bars(430, 76, [58, 58, 58, 58, 58, 58, 58])));
    const PX = 120, PY = 14, PW = 300, PH = 300;
    const tw = textWidth('Assistant', 12.5, 600);
    const ctx = 'inventory-products.screen.create-rental-product';
    const answer = wrap('I can answer from the documentation for this page and what relates to it, and show which page the answer came from.', 13, 500, PW - 64);
    const bh = 24 + answer.length * 20, at = 2.9;
    const panel = d.card(0, 0, PW, PH, 16, { sh: [20, 48, 0.55, '#000'] }) + d.r(0.5, 0.5, PW - 1, PH - 1, 'none', { rx: 15.5, s: '#fff', 'stroke-opacity': 0.2 })
      + d.t(18, 22 - 12.5 * 0.61, 'Help', 12.5, 500, GREY)
      + d.a('pop', 0.9, 0.45, d.r(54, 9, tw + 22, 26, TINT, { rx: 7 }), { by: 0.8 }) + d.t(65, 22 - 12.5 * 0.61, 'Assistant', 12.5, 600, BLUE)
      + d.p(`M${PW - 64} 18.5L${PW - 67.5} 22L${PW - 64} 25.5`, st(GREY, 1.4)) + d.p(`M${PW - 46} 19V17H${PW - 44}M${PW - 38} 17H${PW - 36}V19M${PW - 36} 25V27H${PW - 38}M${PW - 44} 27H${PW - 46}V25`, st(GREY, 1.3)) + d.p(`M${PW - 24} 18L${PW - 16} 26M${PW - 16} 18L${PW - 24} 26`, st(GREY, 1.4))
      + d.r(0, 44, PW, 1, LINE)
      + d.a('fade', 1.3, 0.5, clock(d, 16, 54, 0.82, GREY) + d.t(32, 61.5 - 11.5 * 0.61, 'Context', 11.5, 500, GREY)
        + d.clip(d.r(84, 50, PW - 96, 23, '#000', { rx: 5 }), d.r(84, 50, PW - 96, 23, '#f1f3f5') + d.t(92, 61.5 - 11 * 0.61, ctx, 11, 500, GREY))
        + d.r(PW - 40, 50, 28, 23, d.grad([[0, '#f1f3f5', 0], [1, '#f1f3f5', 1]], { x1: 0, y1: 0, x2: 1, y2: 0 })))
      + d.r(0, 80, PW, 1, LINE)
      // typing dots, then the answer
      + d.only(1.9, at, d.r(18, 96, 52, 26, '#f6f7f9', { rx: 12, s: LINE }) + [32, 44, 56].map((x, i) => d.loop('blink', 0.9, d.c(x, 109, 3, GREY), { delay: i * 0.2 })).join(''))
      + d.a('up', at, 0.5, d.r(18, 96, PW - 36, bh, '#f6f7f9', { rx: 12, s: LINE }) + answer.map((l, i) => d.t(32, 108 + i * 20, l, 13, 500, INK, { lh: 20 })).join(''), { by: 8 });
    d.add(d.a('up', 0.4, 0.7, d.at(PX, PY, panel), { by: 30 }));
  });

  // p5 · Texada Insight & Action: a plain-English question, the answer as bars, "Open the record".
  make('p5-insight', PAGE, 'Insight question and chart', 'live #ai card 4', W, H, { crop: true, T: 7.5, dark: true, alt: 'Which customers are more than 60 days overdue? Bars of $48K, $31K, $22K and $12K, the largest highlighted, and Open the record' }, (d) => {
    d.add(d.a('up', 0.2, 0.6, d.card(20, 16, 500, 44, 12, { sh: [10, 24, 0.35, '#000'] }) + search(d, 36, 30, 1, GREY)));
    d.add(d.type(0.6, 1.4, 62, 26, 'Which customers are more than 60 days overdue?', 15, 600, INK, { lh: 24, cursor: BLUE }));
    const B = 244, MAX = 126, BW = 60, GAP = 18;
    [[1, '$48K'], [0.65, '$31K'], [0.46, '$22K'], [0.25, '$12K']].forEach(([k, v], i) => {
      const x = 22 + i * (BW + GAP), h = MAX * k, at = 2.3 + i * 0.15, hot = i === 0;
      d.add(d.a('growY', at, 0.7, (hot ? d.r(x - 4, B - h - 4, BW + 8, h + 8, YEL, { rx: 10, 'fill-opacity': 0.3 }) : '') + d.r(x, B - h, BW, h, hot ? YEL : '#fff', { rx: 7, 'fill-opacity': hot ? undefined : 0.28 })));
      d.add(d.a('up', at + 0.45, 0.45, d.t(x + BW / 2, B - h - (hot ? 26 : 22), v, 13, 700, hot ? YEL : '#fff', { a: 'm', o: hot ? undefined : 0.85 }), { by: 6 }));
    });
    d.add(chip(d, 520, 184, link, 'Open the record', 3.4));
  });
}
