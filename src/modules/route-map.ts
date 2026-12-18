// Route Map ([data-route-map]): the Sales teams panel on /platform/. The
// stops are the Route Stops in the markup ([data-route-stop], data-x and
// data-y on the 400 × 300 map; the branch is the root's data-start-x/-y).
// This draws the route ([data-route-line]) and its numbered pins
// ([data-route-pins]) in the stops' order, numbers the list
// ([data-route-num]) and works out the drive time ([data-route-drive],
// "{h}" "{mm}" in its data-text). Optimize ([data-route-optimize]) puts the
// stops in the shortest order and turns into its data-reset label; Reset
// puts them back. When the panel opens on screen the route is drawn as
// given, then optimized 1.8 s later, as live. Log a voice note
// ([data-route-voice]) types out the sentence in [data-route-said] and then
// shows the follow-up ([data-route-task]). Every word is in the markup.
const NS = 'http://www.w3.org/2000/svg';
const WAIT = 1800, WORD = 90;

export function initRouteMap() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('[data-route-map]').forEach((root) => {
    const stops = [...root.querySelectorAll<HTMLElement>('[data-route-stop]')];
    const line = root.querySelector<SVGPathElement>('[data-route-line]');
    if (stops.length < 2 || !line) return;
    const pins = root.querySelector<SVGGElement>('[data-route-pins]');
    const sub = root.querySelector<HTMLElement>('[data-route-sub]');
    const drive = root.querySelector<HTMLElement>('[data-route-drive]');
    const button = root.querySelector<HTMLButtonElement>('[data-route-optimize]');
    // In Webflow the label sits inside the nested Button Color: fall back to its text element.
    const label = root.querySelector<HTMLElement>('[data-route-optimize-label]')
      ?? [...(button?.querySelector('.button-content')?.children ?? [])].find((c): c is HTMLElement => c instanceof HTMLElement && c.tagName !== 'I' && !/\b(ph|icon)\b/.test(c.className) && !!c.textContent?.trim()) ?? null;
    const firstLabel = label?.textContent ?? '';
    const start: [number, number] = [Number(root.dataset.startX ?? 40), Number(root.dataset.startY ?? 250)];
    const pts = stops.map((s) => [Number(s.dataset.x), Number(s.dataset.y)] as [number, number]);
    const given = stops.map((_, i) => i);
    let order = given, optimized = false, seen = false, timer = 0;

    const length = (o: number[]) => {
      let d = 0, p = start;
      o.forEach((i) => { d += Math.hypot(pts[i][0] - p[0], pts[i][1] - p[1]); p = pts[i]; });
      return d;
    };
    const draw = () => {
      line.setAttribute('d', `M${[start, ...order.map((i) => pts[i])].map((p) => p.join(',')).join(' L')}`);
      if (pins) {
        pins.replaceChildren(...order.map((i, k) => {
          const g = document.createElementNS(NS, 'g');
          g.setAttribute('transform', `translate(${pts[i][0]} ${pts[i][1]})`);
          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('r', '13');
          c.setAttribute('fill', '#fccb30');
          c.setAttribute('stroke', '#272f36');
          c.setAttribute('stroke-width', '2');
          const t = document.createElementNS(NS, 'text');
          t.setAttribute('y', '5');
          t.setAttribute('text-anchor', 'middle');
          t.setAttribute('fill', '#272f36');
          t.setAttribute('font-size', '13');
          t.setAttribute('font-weight', '700');
          t.setAttribute('font-family', 'inherit');
          t.textContent = String(k + 1);
          g.append(c, t);
          return g;
        }));
      }
      // The list follows the route: the stops are moved within their own
      // parent (a slot's div in Webflow), and numbered.
      order.forEach((i, k) => {
        stops[i].parentElement?.append(stops[i]);
        const num = stops[i].querySelector('[data-route-num]');
        if (num) num.textContent = String(k + 1);
      });
      const mins = Math.round(length(order) * 0.11) + 40;
      if (drive?.dataset.text) drive.textContent = drive.dataset.text.replace('{h}', String(Math.floor(mins / 60))).replace('{mm}', String(mins % 60).padStart(2, '0'));
      if (sub) sub.textContent = ((optimized ? sub.dataset.textOptimized : sub.dataset.text) ?? '{n}').replace('{n}', String(stops.length));
      if (label) label.textContent = optimized ? button?.dataset.reset ?? firstLabel : firstLabel;
      if (!calm.matches && seen) {
        const L = line.getTotalLength();
        line.animate([{ strokeDasharray: `${L}`, strokeDashoffset: `${L}` }, { strokeDasharray: `${L}`, strokeDashoffset: '0' }], { duration: 1000, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' });
      }
    };
    // Every order of the stops; fine for the handful a route shows.
    const best = () => {
      let top = given, d = Infinity;
      const walk = (left: number[], o: number[]) => {
        if (!left.length) { const l = length(o); if (l < d) { d = l; top = o; } return; }
        left.forEach((v, k) => walk(left.filter((_, j) => j !== k), [...o, v]));
      };
      if (stops.length <= 8) walk(given, []);
      return top;
    };
    const optimize = () => { order = best(); optimized = true; draw(); };
    const reset = () => { order = given; optimized = false; draw(); };

    button?.addEventListener('click', () => { clearTimeout(timer); if (optimized) reset(); else optimize(); });

    // Open and on screen: show the route as given, then optimize it.
    const panel = root.closest<HTMLElement>('[data-tab-panel]');
    let onScreen = false;
    const check = () => {
      const now = onScreen && !(panel && (panel.inert || !panel.classList.contains('is-active')));
      if (now === seen) return;
      seen = now;
      clearTimeout(timer);
      if (!seen) return;
      if (optimized) { order = given; optimized = false; }
      draw();
      timer = window.setTimeout(() => { if (!optimized) optimize(); }, calm.matches ? 0 : WAIT);
    };
    // On screen: half the map in view.
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; check(); }, { threshold: 0.5 }).observe(line.ownerSVGElement ?? root);
    if (panel) new MutationObserver(check).observe(panel, { attributes: true, attributeFilter: ['class', 'inert'] });
    draw();

    // Voice note: the sentence is typed out word by word, then the
    // follow-up appears.
    const voice = root.querySelector<HTMLButtonElement>('[data-route-voice]');
    const out = root.querySelector<HTMLElement>('[data-route-voice-out]');
    const said = root.querySelector<HTMLElement>('[data-route-said]');
    const wave = root.querySelector<HTMLElement>('[data-route-wave]');
    const task = root.querySelector<HTMLElement>('[data-route-task]');
    if (!voice || !out || !said) return;
    const sentence = (said.textContent ?? '').trim();
    voice.addEventListener('click', async () => {
      voice.disabled = true;
      out.classList.add('is-shown');
      task?.classList.remove('is-shown');
      wave?.classList.add('is-live');
      said.textContent = '';
      for (const w of sentence.split(/\s+/)) {
        said.textContent += `${w} `;
        if (!calm.matches) await new Promise((r) => setTimeout(r, WORD));
      }
      said.textContent = sentence;
      wave?.classList.remove('is-live');
      if (task) {
        task.classList.add('is-shown');
        if (!calm.matches) task.animate([{ opacity: 0, transform: 'translateY(0.75em)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
      }
      voice.disabled = false;
    });
  });
}
