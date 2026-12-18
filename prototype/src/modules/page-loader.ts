// Page loader: Home's loading screen (Figma Page 14, "Loading screen · A ·
// Line under logo", 2970:13682). It shows on the first visit to Home in a
// browser tab only: the tab remembers it in sessionStorage, and on a later
// visit the Embed inside the loader removes it before the first paint.
//
// The line and the percentage follow what has loaded (the page, its fonts,
// then the window's load event), with a short minimum so it never flickers
// and a cap so a slow image never keeps the page waiting. Then the loader
// fades and is removed. Text, logo and look are in Webflow (Loader
// component); this module only moves the line and the number, which a
// visitor's load causes (PROJECT-RULES §2: behaviour, not content).
//
// Markup: [data-page-loader] holds [data-loader-fill] (scaled on X) and
// [data-loader-count] (the number). Classes the module adds: Is Loader Open
// on <html> while it shows (page does not scroll), Is Done on the loader
// to fade it.

const KEY = 'texada-loader-seen';
const MIN_MS = 1200; // never shorter, so it doesn't flash
const MAX_MS = 3000; // never longer, whatever is still loading
const FADE_MS = 700; // fallback if transitionend doesn't come

export function initPageLoader() {
  const loader = document.querySelector<HTMLElement>('[data-page-loader]');
  if (!loader) return;
  try {
    if (sessionStorage.getItem(KEY)) { loader.remove(); return; }
    sessionStorage.setItem(KEY, '1');
  } catch { /* storage blocked: show it this time */ }

  const root = document.documentElement;
  const fill = loader.querySelector<HTMLElement>('[data-loader-fill]');
  const count = loader.querySelector<HTMLElement>('[data-loader-count]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  root.classList.add('is-loader-open');

  // How far loading has got: the DOM is ready when this runs.
  let target = 40;
  const raise = (n: number) => { target = Math.max(target, n); };
  document.fonts?.ready.then(() => raise(75));
  if (document.readyState === 'complete') raise(100);
  else window.addEventListener('load', () => raise(100), { once: true });

  let shown = 0;
  const draw = (n: number) => {
    if (fill) fill.style.transform = `scaleX(${n / 100})`;
    if (count) count.textContent = `${Math.round(n)}%`;
  };

  const finish = () => {
    draw(100);
    loader.classList.add('is-done');
    root.classList.remove('is-loader-open');
    let gone = false;
    const remove = () => { if (!gone) { gone = true; loader.remove(); } };
    loader.addEventListener('transitionend', (e) => { if (e.target === loader) remove(); });
    setTimeout(remove, FADE_MS + 100);
  };

  const tick = (now: number) => {
    const time = now - start;
    if (time >= MAX_MS) raise(100);
    // Hold short of the end until the minimum time is up.
    const goal = time < MIN_MS ? Math.min(target, 90) : target;
    shown = reduced ? goal : shown + Math.max((goal - shown) * 0.08, goal > shown ? 0.4 : 0);
    shown = Math.min(shown, goal);
    draw(shown);
    if (shown >= 100) { finish(); return; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
