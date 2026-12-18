// AI Story ([data-ai-story]): "Why AI in Texada" on /ai, played on scroll,
// as the scroll animation prototype the owner approved. The section is a
// tall track; its card ([data-ai-story-card]) sticks while the track goes
// by, and the part of the track scrolled so far (p, 0 to 1) picks the state:
//   p < 0.20   the title and its text ([data-ai-story-intro]), the tile and
//              its links unlit (is-intro on the card)
//   p ≥ 0.20   the summary ([data-ai-story-summary]), tile and links lit
//   p ≥ 0.27   the points ([data-ai-story-point]) come in one by one, one
//              every 0.09 (is-waiting on a point not shown yet)
//   p ≥ 0.78   each point gets its check, one every 0.035 (is-unchecked
//              on a point without it)
// The script only sets those three classes. Every word is in the markup,
// and without them (no script, the Designer, phones and tablets, where the
// track is not tall) the card is the finished picture its Webflow classes
// draw. A screen reader reads both texts in every state.
const SUMMARY = 0.2;
const POINTS = 0.27;
const POINT_STEP = 0.09;
const CHECKS = 0.78;
const CHECK_STEP = 0.035;

export function initAiStory() {
  document.querySelectorAll<HTMLElement>('[data-ai-story]').forEach((track) => {
    const card = track.querySelector<HTMLElement>('[data-ai-story-card]');
    if (!card) return;
    const points = [...card.querySelectorAll<HTMLElement>('[data-ai-story-point]')];
    const wide = matchMedia('(min-width: 992px)');

    const clear = () => {
      card.classList.remove('is-intro');
      points.forEach((pt) => pt.classList.remove('is-waiting', 'is-unchecked'));
    };
    const show = (p: number) => {
      const summary = p >= SUMMARY;
      card.classList.toggle('is-intro', !summary);
      const shown = summary ? Math.max(0, Math.min(points.length, Math.floor((p - POINTS) / POINT_STEP) + 1)) : 0;
      points.forEach((pt, i) => {
        pt.classList.toggle('is-waiting', i >= shown);
        pt.classList.toggle('is-unchecked', !(p >= CHECKS && p > CHECKS + i * CHECK_STEP));
      });
    };

    let frame = 0;
    const read = () => {
      frame = 0;
      if (!wide.matches) { clear(); return; }
      const r = track.getBoundingClientRect();
      const run = r.height - innerHeight;
      if (run <= 0) { clear(); return; }
      show(Math.min(1, Math.max(0, -r.top / run)));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(read); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    wide.addEventListener('change', ask);
    read();
  });
}
