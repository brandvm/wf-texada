// AI Story ([data-ai-story]): "Why AI in Texada" on /ai, played on scroll.
// The section is a tall track; its card ([data-ai-story-card]) sticks while
// the track goes by, and the part of the track scrolled so far picks a step:
//   1  the title and its text ([data-ai-story-intro])
//   2  the summary ([data-ai-story-summary]) in their place
//   3  the tile lights and the first two points ([data-ai-story-point]) show
//   4  every point
// The script only sets is-step-1 … is-step-4 on the card. Every word is in the
// markup, and without a step class (no script, the Designer, phones and
// tablets, where the track is not tall) the card is the finished picture:
// step 4, with the intro under the summary on phones. A screen reader reads
// both texts in every step: the title is the section's heading.
const STEPS = 4;

export function initAiStory() {
  document.querySelectorAll<HTMLElement>('[data-ai-story]').forEach((track) => {
    const card = track.querySelector<HTMLElement>('[data-ai-story-card]');
    if (!card) return;
    const wide = matchMedia('(min-width: 992px)');
    let step = 0;

    const set = (n: number) => {
      if (n === step) return;
      step = n;
      for (let i = 1; i <= STEPS; i++) card.classList.toggle(`is-step-${i}`, i === n);
    };
    const clear = () => {
      step = 0;
      for (let i = 1; i <= STEPS; i++) card.classList.remove(`is-step-${i}`);
    };

    let frame = 0;
    const read = () => {
      frame = 0;
      if (!wide.matches) { clear(); return; }
      const r = track.getBoundingClientRect();
      const run = r.height - innerHeight;
      if (run <= 0) { clear(); return; }
      const p = Math.min(1, Math.max(0, -r.top / run));
      set(Math.min(STEPS, 1 + Math.floor(p * STEPS)));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(read); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    wide.addEventListener('change', ask);
    read();
  });
}
