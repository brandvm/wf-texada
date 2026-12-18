// Picture Slider ([data-picture-slider]): pictures in a row that scrolls
// sideways and snaps, so a swipe or a trackpad works by itself.
//   [data-picture-track]  the row with the pictures (.picture-slide)
//   [data-picture-prev], [data-picture-next]  the arrows; they go round
//   [data-picture-dots]   filled here, one dot per picture (Is Active)
//   [data-picture-status] tells screen readers which picture is shown
// Only the picture in view can be reached with the Tab key.
export function initPictureSlider() {
  document.querySelectorAll<HTMLElement>('[data-picture-slider]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-picture-track]');
    const dots = root.querySelector<HTMLElement>('[data-picture-dots]');
    const status = root.querySelector<HTMLElement>('[data-picture-status]');
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>('.picture-slide'));
    const n = slides.length;
    if (n < 2) {
      const bar = root.querySelector<HTMLElement>('.picture-slider-controls');
      if (bar) bar.style.display = 'none';
      return;
    }
    let now = -1;
    const marks = slides.map(() => {
      const d = document.createElement('div');
      d.className = 'picture-slider-dot';
      return d;
    });
    dots?.replaceChildren(...marks);
    const show = (i: number) => {
      if (i === now) return;
      const first = now < 0;
      now = i;
      marks.forEach((d, k) => d.classList.toggle('is-active', k === i));
      slides.forEach((s, k) => { s.inert = k !== i; });
      if (status && !first) status.textContent = `Picture ${i + 1} of ${n}`;
    };
    const go = (i: number) => {
      const to = (i + n) % n;
      track.scrollTo({ left: slides[to].offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      show(to);
      aim = to;
    };
    // While an arrow's own scroll runs, the pictures passing by don't count.
    let aim = -1;
    track.addEventListener('scroll', () => {
      if (!track.clientWidth) return;
      const at = Math.round(track.scrollLeft / track.clientWidth);
      if (aim >= 0) { if (Math.abs(track.scrollLeft - slides[aim].offsetLeft) < 2) aim = -1; return; }
      show(Math.max(0, Math.min(n - 1, at)));
    }, { passive: true });
    for (const e of ['pointerdown', 'wheel', 'touchstart']) track.addEventListener(e, () => { aim = -1; }, { passive: true });
    root.querySelector('[data-picture-prev]')?.addEventListener('click', () => go(now - 1));
    root.querySelector('[data-picture-next]')?.addEventListener('click', () => go(now + 1));
    show(0);
  });
}
