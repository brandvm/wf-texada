// Challenges ([data-challenges]): the challenges stay beside their cards
// while the cards go by (the side is sticky in CSS).
//   [data-challenge-entry]   a challenge in the list (a link to its card)
//   [data-challenge-card]    its card, in the same order (the same CMS
//                            collection, listed twice)
//   [data-challenge-ring]    the entry's ring; --challenge-progress fills it
//   [data-challenge-drawing] the drawing on a card
// The side sticks in the middle of the space below the nav when it has room
// (CSS, from --nav-bottom and --sticky-h, the side's height, written here as
// it changes: an entry opening changes it). The card at the middle of the
// screen is the open one: its entry opens and
// its ring fills as the card goes by; the card gets its shadow. A click on
// an entry glides to its card. A drawing's width follows its own file
// against the 620px card of the design, so a new drawing needs nothing.
import { glideTo } from './glide';

const CARD = 620; // the card's width in the design, in px

export function initChallenges() {
  document.querySelectorAll<HTMLElement>('[data-challenges]').forEach((root) => {
    const entries = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-challenge-entry]'));
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-challenge-card]'));
    if (!cards.length) return;
    // Webflow: both lists are Collection Lists, and a Collection Item has no
    // ID setting (GOTCHAS), so the cards publish without ids and the entries
    // with href="#" (MANUAL-TODO AG(4)). Each carries its item's slug in
    // data-slug: the card gets id challenge-<slug> and its entry links to it,
    // so a link or a reload with #challenge-<slug> lands on the card. Ids and
    // links already set (the prototype) are kept.
    cards.forEach((card) => { if (!card.id && card.dataset.slug) card.id = `challenge-${card.dataset.slug}`; });
    entries.forEach((e, k) => {
      const card = (e.dataset.slug && cards.find((c) => c.dataset.slug === e.dataset.slug)) || cards[k];
      const href = e.getAttribute('href');
      if (card?.id && (!href || href === '#')) e.setAttribute('href', `#${card.id}`);
    });
    const side = root.querySelector<HTMLElement>('[data-challenges-side]');
    if (side) new ResizeObserver(() => side.style.setProperty('--sticky-h', `${side.offsetHeight}px`)).observe(side);

    cards.forEach((card) => {
      const img = card.querySelector<HTMLImageElement>('[data-challenge-drawing]');
      if (!img) return;
      const set = () => { if (img.naturalWidth) img.style.width = `${((img.naturalWidth / CARD) * 100).toFixed(2)}%`; };
      if (img.complete) set();
      else img.addEventListener('load', set, { once: true });
    });

    let open = -1, frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      let i = 0;
      cards.forEach((c, k) => { if (c.getBoundingClientRect().top <= mid) i = k; });
      const r = cards[i].getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      if (i !== open) {
        open = i;
        entries.forEach((e, k) => {
          e.classList.toggle('is-active', k === i);
          if (k === i) e.setAttribute('aria-current', 'true');
          else e.removeAttribute('aria-current');
          if (k !== i) e.style.setProperty('--challenge-progress', k < i ? '1' : '0');
        });
        cards.forEach((c, k) => c.classList.toggle('is-active', k === i));
      }
      entries[i]?.style.setProperty('--challenge-progress', p.toFixed(3));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    update();

    // In a style guide demo a click only opens the entry: the page itself
    // must not move or change its address.
    const demo = !!root.closest('[data-sg-demo], .sg-preview');
    entries.forEach((e, k) => e.addEventListener('click', (ev) => {
      const card = cards[k];
      if (!card) return;
      ev.preventDefault();
      // webflow.js smooth-scrolls every in-page link from a click handler on
      // the document and ignores preventDefault: it would fight the glide and
      // put the card under the nav. Keep the click from reaching it.
      ev.stopPropagation();
      if (demo) {
        open = k;
        entries.forEach((x, j) => { x.classList.toggle('is-active', j === k); if (j === k) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
        cards.forEach((c, j) => c.classList.toggle('is-active', j === k));
        return;
      }
      glideTo(card, { gap: 2.5 });
      history.replaceState(null, '', `#${card.id}`);
    }));
  });
}
