// Industries ([data-industries]): cards side by side, one open and wide, the
// others narrow with a + ([data-industry-open]) that opens them. Opening one
// closes the one that was open; its words show once it has grown. Reached by
// the keyboard, the opened card's button takes the focus, since the + goes
// away. Below 768px every card is open (CSS) and the + is hidden.
//   [data-industry]       a card; Is Open on the open one
//   [data-industry-start] the card's Start Open switch. Webflow publishes it
//                         on every card as "True" or "False" (any case), so
//                         only "true" counts. The first card switched on opens
//                         at load; with none, a card marked Is Open, else the
//                         first card.
//   [data-industry-open]  its + button
//   [data-industry-link]  the button in its words
export function initIndustries() {
  document.querySelectorAll<HTMLElement>('[data-industries]').forEach((root) => {
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-industry]'));
    const opens = cards.map((c) => c.querySelector<HTMLButtonElement>('[data-industry-open]'));
    if (cards.length < 2) return;
    const show = (i: number) => cards.forEach((c, k) => {
      c.classList.toggle('is-open', k === i);
      opens[k]?.setAttribute('aria-expanded', String(k === i));
    });
    opens.forEach((b, i) => b?.addEventListener('click', () => {
      const keys = b.matches(':focus-visible');
      show(i);
      if (keys) setTimeout(() => cards[i].querySelector<HTMLElement>('[data-industry-link]')?.focus(), 450);
    }));
    const on = (c: HTMLElement) => c.dataset.industryStart?.toLowerCase() === 'true';
    const start = cards.findIndex(on);
    show(start >= 0 ? start : Math.max(0, cards.findIndex((c) => c.classList.contains('is-open'))));
  });
}
