// The yard ([data-yard]): an equipment yard seen from above, after the
// Challenges (Figma 737:7570, the owner's recording). It plays on scroll: the
// section sticks inside its track ([data-yard-track], a few screens tall) and
// the scroll through the track drives it, forward and back:
//   the yellow scan runs down the photo as it turns blue, the captions and
//   the tag come in, the headline types itself ([data-yard-type]);
//   then one unit's rental, step by step: [data-yard-step] elements, each
//   with data-yard-at (the steps it shows in, "0 1"), show on their steps:
//   booked, out on rent (the route draws), returned with damage, billed.
// The section sticks in the middle of the screen when it fits, or with its
// bottom on the screen's when it is taller (--yard-top). The page holds the
// finished picture: without the script, for reduced motion and on phones
// (767px and below; the track is then no taller than the section), that is
// what shows. Turning a phone or resizing across 767px switches between the
// two.
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
// Where each step starts, as a share of the scroll through the track.
const AT = [0.38, 0.52, 0.66, 0.8];

export function initYard() {
  document.querySelectorAll<HTMLElement>('[data-yard]').forEach((root) => {
    const track = root.closest<HTMLElement>('[data-yard-track]') ?? root.parentElement!;
    // In a style guide demo it is the finished picture, with no track to scroll.
    if (root.closest('[data-sg-demo], .sg-preview')) { track.style.height = 'auto'; root.style.position = 'relative'; return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const phone = matchMedia('(max-width: 767px)');
    const parts = Array.from(root.querySelectorAll<HTMLElement>('[data-yard-step]'));
    const title = root.querySelector<HTMLElement>('[data-yard-type]');
    const scan = root.querySelector<HTMLElement>('.yard-scan');

    // The headline's letters, each its own span so the text keeps its place
    // (and stays whole for screen readers: hidden letters are only see-through).
    const chars: HTMLElement[] = [];
    if (title) {
      const walk = (node: Node) => {
        for (const child of Array.from(node.childNodes)) {
          if (child.nodeType === Node.TEXT_NODE) {
            const frag = document.createDocumentFragment();
            for (const ch of child.textContent ?? '') {
              const s = document.createElement('span');
              s.className = 'yard-char';
              s.textContent = ch;
              frag.append(s);
              if (ch.trim()) chars.push(s);
            }
            child.replaceWith(frag);
          } else walk(child);
        }
      };
      walk(title);
    }
    const cursor = document.createElement('span');
    cursor.className = 'yard-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    title?.append(cursor);

    let top = 0, typed = -1, step = -2, frame = 0;
    const place = () => {
      const h = root.offsetHeight, vh = innerHeight;
      top = h <= vh ? Math.round((vh - h) / 2) : vh - h;
      root.style.setProperty('--yard-top', `${top}px`);
    };
    const show = (s: number) => parts.forEach((p) => p.classList.toggle('is-on', (p.dataset.yardAt ?? '').split(' ').includes(String(s))));
    const draw = () => {
      frame = 0;
      if (phone.matches) return;
      const run = track.offsetHeight - root.offsetHeight;
      const p = run > 0 ? clamp((top - track.getBoundingClientRect().top) / run) : 1;
      const sweep = span(p, 0, 0.14), band = scan?.offsetHeight ?? 160;
      root.style.setProperty('--yard-tint', span(p, 0.02, 0.16).toFixed(3));
      root.style.setProperty('--yard-scan-y', `${Math.round(-band + sweep * (root.offsetHeight + band))}px`);
      root.style.setProperty('--yard-scan-o', sweep > 0 && sweep < 1 ? '1' : '0');
      root.style.setProperty('--yard-label', span(p, 0.1, 0.17).toFixed(3));
      root.style.setProperty('--yard-route', span(p, AT[1] + 0.01, AT[1] + 0.09).toFixed(3));
      const t = span(p, 0.15, 0.36), n = Math.round(t * chars.length);
      if (n !== typed) {
        chars.forEach((c, i) => c.classList.toggle('is-on', i < n));
        typed = n;
        const last = chars[n - 1];
        // The cursor takes the size of the line it is on (big headline, then the h2 under it).
        if (last) { cursor.style.fontSize = getComputedStyle(last).fontSize; cursor.style.left = `${last.offsetLeft + last.offsetWidth}px`; cursor.style.top = `${last.offsetTop}px`; }
      }
      cursor.classList.toggle('is-on', t > 0 && t < 1);
      const s = AT.filter((a) => p >= a).length - 1;
      if (s !== step) { step = s; show(s); }
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    // Plays from 768px up; on phones the finished picture, as without the script.
    const mode = () => {
      const still = phone.matches;
      root.dataset.yard = still ? 'still' : 'playing';
      cursor.classList.remove('is-on');
      if (still) { root.style.removeProperty('--yard-top'); return; }
      typed = -1; step = -2; place(); draw();
    };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', () => { if (!phone.matches) { place(); typed = -1; ask(); } });
    phone.addEventListener('change', mode);
    document.fonts?.ready.then(() => { typed = -1; ask(); });
    mode();
  });
}
