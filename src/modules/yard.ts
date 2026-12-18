// The yard ([data-yard]): One connected platform, an equipment yard seen from
// above (Figma Yard story v3 · 02–07). It plays on scroll: the section sticks
// inside its track ([data-yard-track], a few screens tall) and the scroll
// through the track drives it, forward and back:
//   02  the photo turns dark blue;
//   03  the loop, its six stages ([data-yard-chip], all pending) and the hub
//       lay out, the tag comes in and the headline types itself;
//   04–06  one line of the headline at a time ([data-yard-phrase]) lights
//       while its arcs of the loop ([data-yard-arc]) draw from stop to stop;
//       a dot ([data-yard-runner]) carries the head of the line; each stage
//       turns active as the line reaches it and done as it leaves;
//   07  the last arc closes the loop, the headline gives way to the second
//       title, which types itself, the AI badge pops and the dot keeps
//       running round the loop.
// The scroll is smoothed (the play eases after the wheel), each arc eases
// into its stop, and the states (lines, stages) fade by time in the CSS, so
// a hand-off reads the same at any scroll speed.
// The section sticks in the middle of the screen when it fits, or with its
// bottom on the screen's when it is taller (--yard-top). The page holds the
// finished picture (07): without the script and for reduced motion that is
// what shows.
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// The play, as shares of the scroll through the track.
const TINT: [number, number] = [0, 0.1];
// The yard zooms out a little (112% → 100%) as it turns blue, easing to rest.
const ZOOM: [number, number] = [0, 0.17];
const LAY: [number, number] = [0.06, 0.17];
// The loop lays out as a perfect circle, seen straight on, then tilts back
// into Figma's flat oval (its height 600 → 420), the stages riding along.
const TILT: [number, number] = [0.18, 0.27];
const RX = 300, RY = 210, CX = 1050, CY = 440;
// Each stage's angle round the loop, Reservation first, clockwise on screen.
const ANGLES = [150, 90, 30, -30, -90, -150].map((a) => (a * Math.PI) / 180);
const TYPE: [number, number] = [0.12, 0.26];
// When each line of the headline lights, and when they all light (the loop closing).
const LINES = [0.29, 0.45, 0.61];
const ALL_LINES = 0.78;
// Where each arc draws: Reservation → Return; Return → Quote, Quote → Cash;
// Cash → Work order, Work order → Invoice; Invoice → Reservation (the close).
const ARCS: [number, number][] = [[0.31, 0.4], [0.47, 0.535], [0.535, 0.6], [0.63, 0.695], [0.695, 0.76], [0.8, 0.86]];
const SWAP: [number, number] = [0.86, 0.91];
const TYPE_2: [number, number] = [0.89, 0.97];
// One lap of the dot round the closed loop, in ms.
const LAP = 9000;

export function initYard() {
  document.querySelectorAll<HTMLElement>('[data-yard]').forEach((root) => {
    const track = root.closest<HTMLElement>('[data-yard-track]') ?? root.parentElement!;
    // In a style guide demo it is the finished picture, with no track to scroll.
    if (root.closest('[data-sg-demo], .sg-preview')) { track.style.height = 'auto'; root.style.position = 'relative'; return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // In Webflow the headline is one text property (Title): its sentences
    // become the lines (Yard Phrase), one per line, as the prototype writes them.
    const first = root.querySelector<HTMLElement>('[data-yard-type]');
    if (first && !first.querySelector('[data-yard-phrase]')) {
      const parts = (first.textContent ?? '').trim().split(/(?<=[.!?])\s+/).filter(Boolean);
      first.replaceChildren(...parts.flatMap((text, i) => {
        const s = document.createElement('span');
        s.className = 'yard-phrase';
        s.dataset.yardPhrase = '';
        s.textContent = text;
        return i ? [document.createTextNode(' '), s] : [s];
      }));
    }
    const arcs = Array.from(root.querySelectorAll<SVGPathElement>('[data-yard-arc]'));
    const chips = Array.from(root.querySelectorAll<HTMLElement>('[data-yard-chip]'));
    const phrases = Array.from(root.querySelectorAll<HTMLElement>('[data-yard-phrase]'));
    const runner = root.querySelector<SVGGElement>('[data-yard-runner]');
    const loop = root.querySelector<SVGEllipseElement>('.yard-loop');
    const title = root.querySelector<HTMLElement>('.yard-title');
    const [head, line] = Array.from(root.querySelectorAll<HTMLElement>('[data-yard-type]'));
    if (!title || !head || !line || arcs.length !== 6) return;

    // The letters of both titles, each its own span so the text keeps its
    // place (and stays whole for screen readers: hidden letters are only
    // see-through).
    const split = (el: HTMLElement) => {
      const out: HTMLElement[] = [];
      const walk = (node: Node) => {
        for (const child of Array.from(node.childNodes)) {
          if (child.nodeType === Node.TEXT_NODE) {
            const frag = document.createDocumentFragment();
            for (const ch of child.textContent ?? '') {
              const s = document.createElement('span');
              s.className = 'yard-char';
              s.textContent = ch;
              frag.append(s);
              if (ch.trim()) out.push(s);
            }
            child.replaceWith(frag);
          } else walk(child);
        }
      };
      walk(el);
      return out;
    };
    const chars = [split(head), split(line)];
    const cursor = document.createElement('span');
    cursor.className = 'yard-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    title.append(cursor);

    // The loop's shape for a height (ry): the ellipse, the arcs between the
    // stages and the stages on it; lengths measured again for the dot.
    let ry = -1, lens: number[] = [], loopLen = 0, atReservation = 0;
    const shape = (r: number) => {
      if (Math.abs(r - ry) < 0.05) return;
      ry = r;
      const pts = ANGLES.map((a) => [CX + RX * Math.cos(a), CY - r * Math.sin(a)]);
      loop?.setAttribute('ry', r.toFixed(2));
      arcs.forEach((a, i) => { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % 6]; a.setAttribute('d', `M${x1.toFixed(2)} ${y1.toFixed(2)}A${RX} ${r.toFixed(2)} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`); });
      chips.forEach((c, i) => { c.style.top = `${((pts[i][1] / 900) * 100).toFixed(3)}%`; });
      lens = arcs.map((a) => a.getTotalLength());
      // The loop starts at its right end and runs clockwise, as the arcs do: the
      // Reservation stop is half the Quote → Cash arc and the last three arcs on.
      loopLen = loop?.getTotalLength() ?? lens.reduce((a, b) => a + b, 0);
      atReservation = lens[2] / 2 + lens[3] + lens[4] + lens[5];
    };

    let top = 0, cur = -1, target = 0, frame = 0, last = 0, closedAt = 0, lap = 0, inView = false;
    const typed = [-1, -1];
    let heights = [0, 0];
    const place = () => {
      const h = root.offsetHeight, vh = innerHeight;
      top = h <= vh ? Math.round((vh - h) / 2) : vh - h;
      root.style.setProperty('--yard-top', `${top}px`);
      heights = [head.offsetHeight, line.offsetHeight];
    };
    const read = () => {
      const run = track.offsetHeight - root.offsetHeight;
      return run > 0 ? clamp((top - track.getBoundingClientRect().top) / run) : 1;
    };
    const type = (k: 0 | 1, t: number) => {
      const list = chars[k], n = Math.round(t * list.length);
      if (n === typed[k]) return;
      list.forEach((c, i) => c.classList.toggle('is-on', i < n));
      typed[k] = n;
    };
    const point = (el: SVGGeometryElement, at: number) => { const pt = el.getPointAtLength(at); runner?.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`); };

    const render = (p: number, now: number) => {
      root.style.setProperty('--yard-tint', span(p, ...TINT).toFixed(3));
      root.style.setProperty('--yard-zoom', easeOut(span(p, ...ZOOM)).toFixed(4));
      const lay = easeOut(span(p, ...LAY));
      root.style.setProperty('--yard-lay', lay.toFixed(3));
      root.style.setProperty('--yard-label', span(p, LAY[0], LAY[0] + 0.06).toFixed(3));
      shape(RX - (RX - RY) * ease(span(p, ...TILT)));
      chips.forEach((c, i) => c.style.setProperty('--yard-in', easeOut(span(p, LAY[0] + 0.03 + i * 0.012, LAY[0] + 0.07 + i * 0.012)).toFixed(3)));

      // The arcs, and how far the line has come round the loop (0–6 stops).
      let reached = 0, headArc = -1, headAt = 0;
      arcs.forEach((a, i) => {
        const d = ease(span(p, ...ARCS[i]));
        a.style.setProperty('--yard-draw', d.toFixed(4));
        if (d > 0) { headArc = i; headAt = d; }
        if (d > 0.995) reached = i + 1;
      });
      // A stage is active from when the line reaches it (the first from the
      // start of the first arc) and done once the line has left it.
      chips.forEach((c, i) => {
        const done = reached > i;
        const active = !done && (i === 0 ? p >= ARCS[0][0] - 0.02 : reached >= i);
        c.classList.toggle('is-done', done || (i === 0 && reached >= 6));
        c.classList.toggle('is-active', active);
      });
      phrases.forEach((ph, i) => ph.classList.toggle('is-on', p >= ALL_LINES ? p < SWAP[1] : p >= LINES[i] && (LINES[i + 1] === undefined || p < LINES[i + 1])));

      // The headline types, then gives way to the second title, which types.
      const t1 = span(p, ...TYPE), t2 = span(p, ...TYPE_2), swap = ease(span(p, ...SWAP));
      type(0, t1); type(1, t2);
      root.style.setProperty('--yard-swap', swap.toFixed(3));
      root.style.setProperty('--yard-title-h', `${Math.round(heights[0] + (heights[1] - heights[0]) * swap)}px`);
      const k = t1 > 0 && t1 < 1 ? 0 : t2 > 0 && t2 < 1 ? 1 : -1;
      cursor.classList.toggle('is-on', k >= 0);
      if (k >= 0) {
        const c = chars[k][Math.max(0, typed[k] - 1)];
        if (c) {
          const r = c.getBoundingClientRect(), base = title.getBoundingClientRect();
          cursor.style.fontSize = getComputedStyle(c).fontSize;
          cursor.style.left = `${r.left - base.left + (typed[k] > 0 ? r.width : 0)}px`;
          cursor.style.top = `${r.top - base.top}px`;
        }
      }

      // The dot: it waits at the start, carries the head of the line, and once
      // the loop is closed keeps running round it.
      const closed = reached >= 6;
      if (closed && !closedAt) { closedAt = now; root.dataset.yardClosed = ''; }
      if (!closed && closedAt) { closedAt = 0; delete root.dataset.yardClosed; }
      root.style.setProperty('--yard-run', span(p, LINES[0], LINES[0] + 0.02).toFixed(3));
      if (closed && loop) {
        // Easing into its lap, so it leaves the Reservation stop as the line arrived.
        const s = (now - closedAt) / LAP, eased = s < 0.25 ? 2 * s * s : s - 0.125;
        lap = (atReservation + eased * loopLen) % loopLen;
        point(loop, lap);
      } else if (headArc >= 0) point(arcs[headArc], headAt * lens[headArc]);
      else point(arcs[0], 0);
      return closed;
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(64, now - last) : 16.7;
      last = now;
      // Smooth the scroll: the play follows it a little behind, the same at any frame rate.
      cur = cur < 0 ? target : cur + (target - cur) * (1 - Math.pow(1 - 0.14, dt / 16.7));
      if (Math.abs(target - cur) < 0.0004) cur = target;
      const closed = render(cur, now);
      if (cur !== target || (closed && inView)) frame = requestAnimationFrame(tick);
      else last = 0;
    };
    const ask = () => { target = read(); if (!frame) frame = requestAnimationFrame(tick); };
    const reset = () => { place(); typed[0] = typed[1] = -1; ask(); };

    root.dataset.yard = 'playing';
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) ask(); }).observe(root);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', reset);
    document.fonts?.ready.then(reset);
    place();
    target = read();
    cur = target;
    render(cur, performance.now());
  });
}
