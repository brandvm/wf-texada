// Service & Parts Management: Page 14 rebuild, Figma 2970 (2026-12-17).
// The Service Tech Assistant AI card (2970:19239): a voice note plays, then
// becomes a written note and a "Work order note ready" badge.
import { INK, YEL, BLUE, TINT } from './lib.mjs';

export default function service2970(make) {
  make('v21-voice-ai', 'Service', 'Voice note card, AI card', '2970:19347', 538, 257, { T: 8, alt: 'A technician voice note, 18 seconds, written up as: faulty relay replaced, wiring repaired. Work order note ready.' }, (d) => {
    const H = [3, 8, 11, 6, 9, 13, 5, 12, 15, 8, 10, 5, 12, 16, 9, 6, 11, 14, 9, 5, 10, 13, 7, 10, 5, 12, 9, 4, 9, 12, 7, 5, 10, 8, 4, 7, 11, 5];
    const bars = (c, o) => H.map((h, i) => d.r(52 + i * 3.72, 66.5 - h / 2, 1.6, h, c, { rx: 0.8, 'fill-opacity': o })).join('');
    const played = d.a('growX', 0.9, 2.6, bars(YEL, 1), { soft: true, ease: 'linear' });
    // the two frosted cards stacked behind it, as Figma draws them
    const back = (x, y, w, h) => d.r(x, y, w, h, '#fff', { rx: 7, 'fill-opacity': 0.82, s: '#dfe2e6', sw: 0.6 });
    const card = d.r(10, 26, 213, 113, '#fff', { rx: 7, s: '#dfe2e6', sw: 0.8, filter: d.shadow(8, 22, 0.18, '#272f36', [10, 26, 213, 113]) })
      + d.t(20, 36, 'Technician voice note', 9.06, 600) + d.count(0.9, 2.6, ['0:00', '0:03', '0:06', '0:09', '0:12', '0:15', '0:18'], (s) => d.t(212, 36, s, 9.06, 500, INK, { a: 'e' }))
      + d.c(31, 67, 11, YEL) + d.r(28, 63, 2, 8, INK, { rx: 0.5 }) + d.r(32, 63, 2, 8, INK, { rx: 0.5 })
      + bars(INK, 0.2) + played
      + d.a('up', 3.7, 0.5, d.r(20, 87, 17, 17, TINT, { rx: 3.6 }) + d.p('M28.5 91.4l.95 2.65l2.65.95l-2.65.95l-.95 2.65l-.95-2.65l-2.65-.95l2.65-.95Z', { f: BLUE }), { by: 3 })
      + d.type(4, 1.6, 45, 91, 'Faulty relay replaced, wiring repaired.', 7.85, 500, INK)
      + d.a('pop', 5.9, 0.45, d.r(20, 113, 96, 15, 'rgb(46,179,107)', { rx: 7.5, 'fill-opacity': 0.16 }) + d.c(29, 120.5, 2, 'rgb(46,179,107)') + d.t(35, 117, 'Work order note ready', 6.29, 600, 'rgb(26,128,77)'), { by: 0.8 });
    // moved 24 to the right of Figma's place, so the card's shadow stays inside the frame
    d.add(`<g transform="translate(24 0)">${d.a('up', 0.1, 0.7, back(28, 10, 178, 37) + back(18, 18, 197, 41) + card, { by: 10 })}</g>`);
  });
}
