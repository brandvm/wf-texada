// The style guide's demos can be used, and never affect the page.
//   [data-sg-demo]   links don't leave or jump, forms don't send
//   [data-live]      a framed page: it catches the mouse and the wheel only
//                    after a click, until Done, Escape or a click outside
//   [data-copy]      copies its value
//   [data-copy-file] copies a file: an SVG’s code, or a PNG as a picture
//   [data-type-test] type over a text style
//   [data-play]      plays a motion sample
import { lenis } from './smooth-scroll';

export function initStyleGuideDemos() {
  const guide = document.querySelector<HTMLElement>('.sg-content');
  if (!guide) return;

  // One quiet message, fixed in the corner, so nothing on the page moves.
  const note = document.createElement('div');
  note.className = 'sg-note';
  note.setAttribute('role', 'status');
  document.body.append(note);
  let timer = 0;
  const say = (text: string) => {
    note.textContent = text;
    note.classList.add('is-on');
    clearTimeout(timer);
    timer = window.setTimeout(() => note.classList.remove('is-on'), 1800);
  };

  const DEMO = '[data-sg-demo], .sg-preview, .sg-theme-frame, .sg-ramp, .sg-tiles, .sg-row-demo > p, .sg-row-demo > [data-sg-type]';
  guide.addEventListener('click', (e) => {
    const t = e.target as Element;
    const a = t.closest('a');
    if (a?.closest(DEMO)) {
      e.preventDefault();
      const to = a.getAttribute('href') ?? '';
      say(!to || to.startsWith('#') ? 'Works. This is a demo, so nothing opens.' : `On the site this opens ${to}`);
    }
    const c = t.closest<HTMLElement>('[data-copy]');
    if (c) {
      const v = c.dataset.copy!;
      const done = () => say(`Copied ${v}`);
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, () => say(v));
      else say(v);
    }
    const file = t.closest<HTMLElement>('[data-copy-file]');
    if (file) {
      // An SVG is copied as its code, a PNG as a picture. The promise goes in
      // the clipboard item itself: Safari drops a copy made after a wait.
      const url = file.dataset.copyFile!;
      const svg = url.endsWith('.svg');
      const get = fetch(url).then(async (r) => { if (!r.ok) throw new Error(String(r.status)); return svg ? new Blob([await r.text()], { type: 'text/plain' }) : new Blob([await r.arrayBuffer()], { type: 'image/png' }); });
      navigator.clipboard.write([new ClipboardItem({ [svg ? 'text/plain' : 'image/png']: get })]).then(() => say(svg ? 'SVG code copied' : 'PNG copied'), () => say('This browser can’t copy it. Use Download.'));
    }
    const pick = t.closest<HTMLElement>('[data-type-class]');
    if (pick) {
      const box = pick.closest('[data-type-test]')!;
      box.querySelectorAll('[data-type-class]').forEach((b) => { const on = b === pick; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      box.querySelector('[data-type-text]')!.className = pick.dataset.typeClass!;
    }
    const play = t.closest('[data-play]');
    if (play) {
      const dot = play.parentElement!.querySelector('.sg-motion-dot')!;
      dot.classList.remove('is-playing');
      void (dot as HTMLElement).offsetWidth;
      dot.classList.add('is-playing');
    }
  });
  guide.addEventListener('submit', (e) => { e.preventDefault(); say('Works. Nothing was sent.'); });
  guide.querySelectorAll('[data-sg-demo] input, [data-sg-demo] textarea').forEach((i) => i.setAttribute('autocomplete', 'off'));
  // Enter would add lines, and a paste could bring styles.
  guide.querySelectorAll<HTMLElement>('[data-type-text]').forEach((x) => {
    x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); x.blur(); } });
    x.addEventListener('paste', (e) => { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData?.getData('text/plain') ?? '').replace(/\s+/g, ' ')); });
    const first = x.textContent;
    x.addEventListener('blur', () => { if (!x.textContent?.trim()) x.textContent = first; });
  });

  // Framed pages.
  const frames = Array.from(guide.querySelectorAll<HTMLElement>('[data-live]'));
  const stop = (f: HTMLElement) => { f.classList.remove('is-on'); f.querySelector('iframe')!.tabIndex = -1; };
  frames.forEach((f) => {
    const frame = f.querySelector('iframe')!;
    f.querySelector('[data-live-start]')!.addEventListener('click', () => {
      frames.forEach((x) => x !== f && stop(x));
      f.classList.add('is-on');
      frame.tabIndex = 0;
      frame.focus({ preventScroll: true });
    });
    f.querySelector('[data-live-stop]')!.addEventListener('click', () => { stop(f); f.querySelector<HTMLElement>('[data-live-start]')!.focus({ preventScroll: true }); });
  });
  document.addEventListener('pointerdown', (e) => frames.forEach((f) => { if (f.classList.contains('is-on') && !f.contains(e.target as Node)) stop(f); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') frames.forEach(stop); });
  // Escape pressed inside a frame, when the frame itself had nothing to close.
  window.addEventListener('message', (e) => { if (e.origin === location.origin && e.data === 'sg-live-stop') frames.forEach(stop); });

  // The list of sections: jump without filling the Back button's history.
  document.querySelectorAll<HTMLAnchorElement>('[data-sg-nav] a[href^="#"], .sg-hero-link').forEach((a) => a.addEventListener('click', (e) => {
    const to = document.getElementById(a.hash.slice(1));
    if (!to) return;
    e.preventDefault();
    const margin = parseFloat(getComputedStyle(to).scrollMarginTop) || 0;
    // A long way is a jump with a short glide, so it never takes long.
    if (lenis) lenis.scrollTo(to.getBoundingClientRect().top + window.scrollY - margin, { duration: 0.8 });
    else to.scrollIntoView();
    history.replaceState(null, '', a.hash);
    to.tabIndex = -1;
    to.focus({ preventScroll: true });
  }));
}
