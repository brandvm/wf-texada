// Stage Ring ([data-stage-ring]): the Rental teams panel on /platform/. A
// ring of stages ([data-ring-stage], each a node [data-ring-node] and a
// panel [data-ring-panel] with its caption and demo card), a dot that
// travels the ring ([data-ring-dot]) and the arc behind it
// ([data-ring-progress]), the open stage's name in the centre
// ([data-ring-state], taken from the node's [data-ring-sub]), a Next button
// ([data-ring-next]) and chips that pick a stage ([data-ring-chip], by
// order). Every word is in the markup: this only places the nodes, shows a
// stage and wires the demos in it.
//   Reservation  [data-demo-convert] sets [data-demo-status-text] to the
//                status's data-done, then opens the next stage
//   Rates        [data-rate] buttons set [data-rate-total] to their
//                [data-rate-price]
//   Dispatch     [data-dispatch]: drag a [data-ticket] onto a [data-lane],
//                or pick it (click, Enter, Space) and then a lane; the
//                note [data-dispatch-note] reads the board's data-msg-*
//   Alerts       [data-alert-button] takes its data-done label, and its row
//                [data-alert] is-done
// A stage's demo starts over each time the stage opens, as live. Items may
// sit inside Webflow slot divs (display: contents): nothing here depends on
// a parent's box.
const R = 150, C = 2 * Math.PI * R, CX = 200, CY = 200, MOVE = 800;

type Demo = { reset: () => void };

export function initStageRing() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('[data-stage-ring]').forEach((root) => {
    const stages = [...root.querySelectorAll<HTMLElement>('[data-ring-stage]')];
    const nodes = stages.map((s) => s.querySelector<HTMLButtonElement>('[data-ring-node]'));
    const panels = stages.map((s) => s.querySelector<HTMLElement>('[data-ring-panel]'));
    if (stages.length < 2 || nodes.some((n) => !n) || panels.some((p) => !p)) return;
    const n = stages.length;
    const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-ring-chip]')];
    const state = root.querySelector<HTMLElement>('[data-ring-state]');
    const prog = root.querySelector<SVGCircleElement>('[data-ring-progress]');
    const dot = root.querySelector<SVGCircleElement>('[data-ring-dot]');
    let now = 0, angle = -90, frame = 0;

    // Round the ring from the top, clockwise: 37.5% of the ring's width
    // from its centre (the circle is r 150 in a 400 box).
    nodes.forEach((b, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      b!.style.marginLeft = `${(Math.cos(a) * 37.5).toFixed(3)}%`;
      b!.style.marginTop = `${(Math.sin(a) * 37.5).toFixed(3)}%`;
    });
    prog?.setAttribute('stroke-dasharray', String(C));

    const draw = (a: number) => {
      const r = (a * Math.PI) / 180;
      dot?.setAttribute('cx', (CX + Math.cos(r) * R).toFixed(2));
      dot?.setAttribute('cy', (CY + Math.sin(r) * R).toFixed(2));
      const frac = ((((a + 90) % 360) + 360) % 360) / 360;
      prog?.setAttribute('stroke-dashoffset', (C * (1 - frac)).toFixed(2));
    };
    // The dot always goes forward: to an earlier stage it goes on round.
    const travel = (i: number, wrap: boolean) => {
      let to = (i / n) * 360 - 90;
      if (wrap || to < angle - 1) to += 360;
      cancelAnimationFrame(frame);
      const from = angle;
      angle = (i / n) * 360 - 90;
      if (calm.matches) { draw(to); return; }
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / MOVE);
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; // power2.inOut
        draw(from + (to - from) * e);
        if (k < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const demos: (Demo | null)[] = panels.map((p, i) => wire(p!, calm, () => show((i + 1) % n, i === n - 1)));

    function show(i: number, wrap = false) {
      now = i;
      nodes.forEach((b, k) => {
        b!.classList.toggle('is-active', k === i);
        b!.classList.toggle('is-done', k < i);
        if (k === i) b!.setAttribute('aria-current', 'step'); else b!.removeAttribute('aria-current');
      });
      chips.forEach((c, k) => { c.classList.toggle('is-active', k === i); c.setAttribute('aria-pressed', String(k === i)); });
      panels.forEach((p, k) => { p!.classList.toggle('is-active', k === i); p!.inert = k !== i; });
      demos[i]?.reset();
      const sub = nodes[i]!.querySelector('[data-ring-sub]')?.textContent?.trim();
      if (state && sub) state.textContent = sub;
      travel(i, wrap);
    }

    nodes.forEach((b, i) => b!.addEventListener('click', () => show(i)));
    chips.forEach((c, i) => c.addEventListener('click', () => { if (i < n) show(i); }));
    root.querySelector('[data-ring-next]')?.addEventListener('click', () => show((now + 1) % n, now === n - 1));
    draw(angle);
    show(Math.max(0, nodes.findIndex((b) => b!.classList.contains('is-active'))));
  });
}

// Wires the demo in one stage's panel; returns how to start it over.
function wire(panel: HTMLElement, calm: MediaQueryList, next: () => void): Demo | null {
  const resets: (() => void)[] = [];

  // Reservation: Convert to contract.
  const convert = panel.querySelector<HTMLButtonElement>('[data-demo-convert]');
  const status = panel.querySelector<HTMLElement>('[data-demo-status]');
  const statusText = panel.querySelector<HTMLElement>('[data-demo-status-text]');
  if (convert && status && statusText) {
    const first = statusText.textContent ?? '';
    let t = 0;
    convert.addEventListener('click', () => {
      statusText.textContent = status.dataset.done ?? first;
      status.classList.add('is-ok');
      clearTimeout(t);
      t = window.setTimeout(next, calm.matches ? 0 : 700);
    });
    resets.push(() => { clearTimeout(t); statusText.textContent = first; status.classList.remove('is-ok'); });
  }

  // Rates: Day, Week, Month set the total.
  const rates = [...panel.querySelectorAll<HTMLButtonElement>('[data-rate]')];
  const total = panel.querySelector<HTMLElement>('[data-rate-total]');
  if (rates.length && total) {
    const pick = (b: HTMLButtonElement) => {
      rates.forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      total.textContent = b.querySelector('[data-rate-price]')?.textContent ?? total.textContent;
    };
    // Webflow publishes aria-pressed="false" on every option: start on the one
    // whose price is the total the editor typed, then on a pressed one.
    const now = total.textContent?.trim();
    const start = rates.find((b) => b.querySelector('[data-rate-price]')?.textContent?.trim() === now)
      ?? rates.find((b) => /^true$/i.test(b.getAttribute('aria-pressed') ?? '')) ?? rates[0];
    rates.forEach((b) => b.addEventListener('click', () => pick(b)));
    resets.push(() => pick(start));
  }

  // Dispatch: drag a ticket onto a truck, or pick it and then a truck.
  const board = panel.querySelector<HTMLElement>('[data-dispatch]');
  if (board) {
    const lanes = [...board.querySelectorAll<HTMLElement>('[data-lane]')];
    const tickets = [...board.querySelectorAll<HTMLElement>('[data-ticket]')];
    const note = board.querySelector<HTMLElement>('[data-dispatch-note]');
    const box = (lane: HTMLElement) => lane.querySelector<HTMLElement>('[data-lane-tickets]') ?? lane;
    const home = tickets.map((t) => t.parentElement!);
    const first = note?.textContent ?? '';
    let picked: HTMLElement | null = null, dragged: HTMLElement | null = null;
    const say = (s: string) => { if (note) note.textContent = s; };
    const place = (t: HTMLElement, lane: HTMLElement) => {
      box(lane).append(t);
      t.classList.remove('is-picked', 'is-dragging');
      picked = null;
      const pool = lane === lanes[0];
      t.classList.toggle('is-assigned', !pool);
      const name = lane.querySelector('[data-lane-name]')?.textContent?.trim() ?? '';
      say(pool ? board.dataset.msgPool ?? '' : (board.dataset.msgAssigned ?? '').replace('{lane}', name));
      if (!calm.matches) t.animate([{ transform: 'scale(0.92)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(0.34, 1.8, 0.64, 1)' });
    };
    const pick = (t: HTMLElement) => {
      tickets.forEach((x) => x.classList.remove('is-picked'));
      picked = t;
      t.classList.add('is-picked');
      say(board.dataset.msgPick ?? '');
    };
    tickets.forEach((t) => {
      t.addEventListener('dragstart', (e) => { dragged = t; e.dataTransfer?.setData('text/plain', ''); t.classList.add('is-dragging'); });
      t.addEventListener('dragend', () => { dragged = null; t.classList.remove('is-dragging'); });
      t.addEventListener('click', (e) => { e.stopPropagation(); pick(t); });
      t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(t); } });
    });
    lanes.forEach((lane) => {
      lane.addEventListener('dragover', (e) => { if (!dragged) return; e.preventDefault(); lane.classList.add('is-over'); });
      lane.addEventListener('dragleave', (e) => { if (!lane.contains(e.relatedTarget as Node)) lane.classList.remove('is-over'); });
      lane.addEventListener('drop', (e) => { e.preventDefault(); lane.classList.remove('is-over'); if (dragged) place(dragged, lane); });
      lane.addEventListener('click', () => { if (picked) place(picked, lane); });
    });
    resets.push(() => {
      tickets.forEach((t, i) => { home[i].append(t); t.classList.remove('is-picked', 'is-assigned', 'is-dragging'); });
      lanes.forEach((l) => l.classList.remove('is-over'));
      picked = null;
      say(first);
    });
  }

  // Service alerts: Schedule becomes Scheduled.
  panel.querySelectorAll<HTMLButtonElement>('[data-alert-button]').forEach((b) => {
    // In Webflow the label sits inside the nested Button Color, which can't
    // carry the hook: fall back to its text element.
    const label = b.querySelector<HTMLElement>('[data-alert-label]') ?? buttonLabel(b);
    const row = b.closest<HTMLElement>('[data-alert]') ?? b.parentElement!;
    const first = label?.textContent ?? '';
    b.addEventListener('click', () => {
      if (b.disabled) return;
      if (label) label.textContent = b.dataset.done ?? first;
      row.classList.add('is-done');
      b.disabled = true;
    });
    resets.push(() => { if (label) label.textContent = first; row.classList.remove('is-done'); b.disabled = false; });
  });

  return resets.length ? { reset: () => resets.forEach((r) => r()) } : null;
}

/** The text element of a C | Button / Button Color (its non-icon child). */
function buttonLabel(b: Element): HTMLElement | null {
  const box = b.querySelector('.button-content');
  return [...(box?.children ?? [])].find((c): c is HTMLElement => c instanceof HTMLElement && c.tagName !== 'I' && !/\b(ph|icon)\b/.test(c.className) && !!c.textContent?.trim()) ?? null;
}
