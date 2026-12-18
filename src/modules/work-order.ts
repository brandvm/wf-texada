// Offline Work Order ([data-work-order]): the Service and field teams panel
// on /platform/. Touch a step ([data-wo-step]) to finish it; the feature
// with the same data-wo-key ([data-wo-feature]) lights up. The step whose
// key matches the signature pad ([data-wo-sign]) opens the pad instead:
// draw on [data-wo-pad], Clear ([data-wo-clear]) or Confirm
// ([data-wo-confirm], which signs for you if the pad is empty). The network
// toggle ([data-wo-net], its own data-wo-key) goes offline: steps done then
// wait on the device, and going back online syncs them. Every message is in
// the markup: the toggle's data-online / data-offline, the sync line's
// data-online, data-offline, data-pending-one/-many, data-syncing-one/-many
// ({n} = the number of changes), and the toast's data-synced, data-signed.
// Nothing is sent anywhere.
const INK = '#12537f';

export function initWorkOrder() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('[data-work-order]').forEach((root) => {
    const steps = [...root.querySelectorAll<HTMLButtonElement>('[data-wo-step]')];
    if (!steps.length) return;
    const feats = [...root.querySelectorAll<HTMLElement>('[data-wo-feature]')];
    const net = root.querySelector<HTMLButtonElement>('[data-wo-net]');
    const netLabel = root.querySelector<HTMLElement>('[data-wo-net-label]');
    const sign = root.querySelector<HTMLElement>('[data-wo-sign]');
    const pad = root.querySelector<HTMLCanvasElement>('[data-wo-pad]');
    const sync = root.querySelector<HTMLElement>('[data-wo-sync]');
    const syncText = root.querySelector<HTMLElement>('[data-wo-sync-text]');
    const toast = root.querySelector<HTMLElement>('[data-wo-toast]');
    const toastText = toast?.querySelector<HTMLElement>('[data-wo-toast-text]') ?? toast;
    let offline = false, pending = 0, syncT = 0, toastT = 0;

    const fill = (s: string | undefined, k: number) => (s ?? '').replace('{n}', String(k));
    const light = (key: string | undefined) => feats.forEach((f) => f.classList.toggle('is-active', !!key && f.dataset.woKey === key));
    const say = (s: string) => {
      if (!toast || !toastText || !s) return;
      toastText.textContent = s;
      toast.classList.add('is-shown');
      clearTimeout(toastT);
      toastT = window.setTimeout(() => toast.classList.remove('is-shown'), 2600);
    };
    const showSync = () => {
      if (!sync || !syncText) return;
      sync.classList.remove('is-busy');
      sync.classList.toggle('is-offline', offline);
      const d = sync.dataset;
      syncText.textContent = !offline ? d.online ?? '' : pending ? fill(pending > 1 ? d.pendingMany : d.pendingOne, pending) : d.offline ?? '';
    };
    const finish = (b: HTMLButtonElement) => {
      b.classList.add('is-done');
      b.setAttribute('aria-pressed', 'true');
      if (offline) pending++;
      showSync();
      light(b.dataset.woKey);
    };

    steps.forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('is-done')) { light(b.dataset.woKey); return; }
      if (sign && b.dataset.woKey && b.dataset.woKey === sign.dataset.woKey) {
        sign.classList.add('is-open');
        light(b.dataset.woKey);
        return;
      }
      finish(b);
    }));

    net?.addEventListener('click', () => {
      offline = !offline;
      net.setAttribute('aria-pressed', String(offline));
      net.classList.toggle('is-offline', offline);
      if (netLabel) netLabel.textContent = (offline ? net.dataset.offline : net.dataset.online) ?? netLabel.textContent;
      light(net.dataset.woKey);
      clearTimeout(syncT);
      if (!offline && pending && sync && syncText) {
        sync.classList.remove('is-offline');
        sync.classList.add('is-busy');
        syncText.textContent = fill(pending > 1 ? sync.dataset.syncingMany : sync.dataset.syncingOne, pending);
        syncT = window.setTimeout(() => { pending = 0; showSync(); say(toast?.dataset.synced ?? ''); }, calm.matches ? 0 : 1200);
      } else showSync();
    });

    // Signature pad: the canvas keeps its own 560 × 160 drawing size and is
    // scaled by CSS, so points are mapped back.
    if (!pad || !sign) return;
    const ctx = pad.getContext('2d');
    if (!ctx) return;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    let drawing = false, inked = false;
    const at = (e: PointerEvent) => {
      const r = pad.getBoundingClientRect();
      return [((e.clientX - r.left) * pad.width) / r.width, ((e.clientY - r.top) * pad.height) / r.height] as const;
    };
    pad.addEventListener('pointerdown', (e) => {
      drawing = true;
      pad.setPointerCapture(e.pointerId);
      const [x, y] = at(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
    });
    pad.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const [x, y] = at(e);
      ctx.lineTo(x, y);
      ctx.stroke();
      inked = true;
    });
    const stop = () => { drawing = false; };
    pad.addEventListener('pointerup', stop);
    pad.addEventListener('pointercancel', stop);
    root.querySelector('[data-wo-clear]')?.addEventListener('click', () => { ctx.clearRect(0, 0, pad.width, pad.height); inked = false; });
    root.querySelector('[data-wo-confirm]')?.addEventListener('click', () => {
      if (!inked) {
        ctx.beginPath();
        ctx.moveTo(40, 110);
        for (let x = 40; x < 380; x += 6) ctx.lineTo(x, 100 + Math.sin(x / 14) * 22 * Math.cos(x / 50));
        ctx.stroke();
        inked = true;
      }
      sign.classList.remove('is-open');
      const step = steps.find((b) => b.dataset.woKey === sign.dataset.woKey);
      if (step && !step.classList.contains('is-done')) finish(step);
      say(toast?.dataset.signed ?? '');
    });
  });
}
