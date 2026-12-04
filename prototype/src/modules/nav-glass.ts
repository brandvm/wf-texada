// Nav Glass: liquidGL as the layer behind the nav bar.
// [data-nav-glass] on the layer. It starts as the plain CSS blur and only
// becomes liquid glass when the browser can afford it, so the nav never
// waits for it and never looks broken without it:
//   - a mouse (not a phone or tablet), a window 992px or wider;
//   - no "reduce motion" or "save data" setting, 4 or more cores;
//   - Chrome, Edge or Firefox. Safari keeps the blur: liquidGL's own notes
//     say it can be unstable there when the pane is wider than half the
//     window, and this one is.
// The library is a separate file, loaded after the page is idle. It draws
// only the element named in data-nav-glass-source (the hero), never the
// whole page: a long page is larger than a graphics card's texture limit.
//
// The glass is there only while the bar is a pill at rest. The library draws
// on its own canvas, as big as the window, which does not fade with the
// layer, so this module hides it:
//   - the bar starts to widen: the glass is gone in 100ms and draws nothing;
//   - the bar is a pill again and has settled (SETTLE): it fades back in;
//   - the bar has been wide for FREE: the canvas, the textures and the
//     library's frame loop are thrown away, and made again when needed;
//   - a page opened further down does not load it until the pill shows.
type Lens = { destroy?: () => void; renderer?: { canvas?: HTMLCanvasElement; captureSnapshot?: () => Promise<unknown> } };

const HIDE = 100;
const SETTLE = 450; // the bar's own 400ms, and a little
const FREE = 4000;

const wants = () =>
  matchMedia('(hover: hover) and (pointer: fine) and (min-width: 992px)').matches &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData &&
  (navigator.hardwareConcurrency ?? 2) >= 4 &&
  !(/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent));

export function initNavGlass() {
  const layer = document.querySelector<HTMLElement>('[data-nav-glass]');
  const source = layer?.dataset.navGlassSource;
  if (!layer || !source || !document.querySelector(source)) return;
  const force = new URLSearchParams(location.search).get('glass');
  if (force === 'blur' || force === 'solid') {
    layer.classList.toggle('is-blur', force === 'blur');
    layer.classList.toggle('is-solid', force === 'solid');
    return;
  }
  if (force !== 'liquid' && !wants()) return;

  // ?frost=… and the others try a value on the comparison page.
  const q = new URLSearchParams(location.search);
  const num = (name: string, fallback: number) => (q.has(name) ? Number(q.get(name)) : fallback);

  let lens: Lens | null = null;
  let building = false;
  let timer = 0;
  let free = 0;
  const pill = () => !layer.classList.contains('is-full');
  const idle = (cb: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 3000 }) : setTimeout(cb, 1200));

  // The hero shows another photo (modules/hero.ts): take its picture again,
  // halfway through the fade and after it. Hidden glass waits until it is back.
  let stale = false;
  const look = () => { stale = false; lens?.renderer?.captureSnapshot?.(); };
  addEventListener('hero-scene', () => {
    if (!lens) return;
    if (document.documentElement.dataset.glass !== 'on') { stale = true; return; }
    [400, 950].forEach((ms) => setTimeout(() => { if (document.documentElement.dataset.glass === 'on') look(); else stale = true; }, ms));
  });

  const drop = () => {
    stale = false;
    lens?.destroy?.();
    lens = null;
    layer.style.display = '';
    layer.classList.add('is-blur');
    document.documentElement.dataset.glass = 'off';
  };
  const hide = () => {
    const canvas = lens?.renderer?.canvas;
    if (!lens || !canvas) return;
    canvas.style.transition = `opacity ${HIDE}ms linear`;
    canvas.style.opacity = '0';
    layer.style.opacity = '0';
    document.documentElement.dataset.glass = 'hidden';
    // No box, nothing to draw: the library skips the frame.
    timer = window.setTimeout(() => { layer.style.display = 'none'; }, HIDE);
    free = window.setTimeout(drop, FREE);
  };
  const show = () => {
    const canvas = lens?.renderer?.canvas;
    if (!canvas) return;
    layer.style.display = '';
    layer.style.opacity = '';
    if (stale) look();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!pill()) return;
      canvas.style.transition = 'opacity 200ms ease';
      canvas.style.opacity = '1';
      document.documentElement.dataset.glass = 'on';
    }));
  };
  const build = async () => {
    if (lens || building || !pill()) return;
    building = true;
    const t0 = performance.now();
    try {
      const { default: liquidGL } = await import('liquid-gl');
      if (!pill()) return;
      lens = (await liquidGL({
        target: '[data-nav-glass]',
        snapshot: source,
        resolution: num('resolution', 2),
        refraction: num('refraction', 0.02),
        bevelDepth: num('bevelDepth', 0.08),
        bevelWidth: num('bevelWidth', 0.1),
        frost: num('frost', 2),
        shadow: false,
        specular: false,
        reveal: 'fade',
        tint: q.get('tint') ?? (layer.classList.contains('is-light') ? 'rgba(255, 255, 255, 0.5)' : 'rgba(18, 23, 28, 0.35)'),
        on: {
          init: () => {
            layer.classList.remove('is-blur');
            document.documentElement.dataset.glassReady = `${Math.round(performance.now() - t0)}`;
            document.documentElement.dataset.glass = 'on';
          },
        },
      })) as Lens;
      if (!pill()) hide(); // it widened while the glass was being made
    } catch (error) {
      console.warn('[nav-glass] kept the CSS blur', error);
    } finally {
      building = false;
    }
  };
  let was = pill();
  const change = () => {
    if (pill() === was) return;
    was = pill();
    clearTimeout(timer);
    clearTimeout(free);
    if (!was) hide();
    else timer = window.setTimeout(() => { if (lens) show(); else idle(build); }, SETTLE);
  };
  new MutationObserver(change).observe(layer, { attributes: true, attributeFilter: ['class'] });
  addEventListener('pagehide', (e) => { if (!e.persisted) drop(); });
  if (document.readyState === 'complete') idle(build);
  else addEventListener('load', () => idle(build), { once: true });
}
