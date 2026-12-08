// Card stack ([data-card-stack]): cards that stick under the nav and stack
// as the page scrolls. Each card slides over the one before; that one lifts
// and shrinks, so its top stays in view above the new card (Figma 726:14564:
// the card behind shows 43.6px of 514, at 964/1078 of the width).
//   [data-stack-card]  a card; sticky in CSS, so the stack works without
//                      this script, only flat.
// Where they stick is CSS, from --nav-bottom (nav.ts, so they follow the nav
// as it changes) and --sticky-h, the tallest card, which this writes on the
// stack: the stacked cards sit in the middle of the space below the nav when
// they have room, just under it when not, and a card taller than the screen
// sticks higher, so it is read to its end before the next one covers it. After the last card the stack has an end (an empty block the
// size of the section's padding), so the stacked cards hold for a moment
// before they leave together. Nothing lifts or shrinks for reduced motion,
// or where the cards are not sticky (phones). Any number of cards: a card
// further back lifts once per card in front of it.
const LIFT = 2.725; // em, 43.6px at 16px
const SCALE = 0.894;

export function initCardStack() {
  document.querySelectorAll<HTMLElement>('[data-card-stack]').forEach((stack) => {
    const cards = Array.from(stack.querySelectorAll<HTMLElement>('[data-stack-card]'));
    if (!cards.length) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const measure = () => {
      stack.style.setProperty('--sticky-h', `${Math.max(...cards.map((c) => c.offsetHeight))}px`);
      // how far the cards behind lift once all are stacked: the CSS centres the whole stack
      stack.style.setProperty('--stack-lift', `${still.matches ? 0 : LIFT * (cards.length - 1)}em`);
    };
    const update = () => {
      frame = 0;
      const em = parseFloat(getComputedStyle(cards[0]).fontSize);
      const css = getComputedStyle(cards[0]);
      const t = parseFloat(css.top) || 0; // where the cards stick, in px
      const moving = !still.matches && css.position === 'sticky';
      // How far each card has come over the one before: 0 below it, 1 on it.
      const came = cards.map((c, i) => {
        const prev = cards[i - 1];
        if (!i || !moving) return 0;
        return Math.min(1, Math.max(0, (t + prev.offsetHeight - c.getBoundingClientRect().top) / prev.offsetHeight));
      });
      cards.forEach((c, i) => {
        const depth = came.slice(i + 1).reduce((a, b) => a + b, 0);
        c.style.transform = depth ? `translateY(${(-LIFT * em * depth).toFixed(1)}px) scale(${(SCALE ** depth).toFixed(4)})` : '';
      });
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(update); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    still.addEventListener('change', () => { measure(); ask(); });
    new ResizeObserver(() => { measure(); ask(); }).observe(cards[0]);
    measure();
    update();
  });
}
