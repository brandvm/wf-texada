// Scroll Story: Feature Rows with its Scroll Story switch on. On desktop the
// rows' copy scrolls on the left while one card stays pinned on the right; the
// row whose copy is at the middle of the screen is Is Active, so its drawing
// shows in the card and plays (play-in-view restarts a drawing whose ancestor
// turns Is Active) and the other rows' copy dims. The layout is CSS
// (`[data-scroll-story]`, min-width 992px); below that the rows stand as they
// are, each with its own drawing. Only the state is set here: text, drawings
// and order are the rows' own properties in Webflow.
//   [data-scroll-story]   Feature Rows' root; Webflow publishes the bound
//                         switch as "True"/"False", so "false" (any case) is off
//   .feature-row          one step: its copy and its drawing
//   [data-story-dots]     decorative step dots (aria-hidden, no clicks): the
//                         dot of the row in view is Is Active; dots are added
//                         or dropped to match the number of rows
// The pinned card also stops where the rows end: --story-tail is the height of
// whatever follows the rows in the grid (the More Banner), measured here.
const ON = 'is-active';

export function initScrollStory() {
  document.querySelectorAll<HTMLElement>('[data-scroll-story]').forEach((root) => {
    if ((root.getAttribute('data-scroll-story') ?? '').toLowerCase() === 'false') return;
    const rows = [...root.querySelectorAll<HTMLElement>('.feature-row')];
    if (rows.length < 2) return;
    root.style.setProperty('--story-rows', String(rows.length)); // the pinned card spans the rows only
    const dotsBox = root.querySelector<HTMLElement>('[data-story-dots]');
    if (dotsBox && dotsBox.children.length) {
      while (dotsBox.children.length < rows.length) dotsBox.appendChild(dotsBox.lastElementChild!.cloneNode(true));
      while (dotsBox.children.length > rows.length) dotsBox.lastElementChild!.remove();
    }
    const tail = () => {
      let h = 0;
      root.querySelectorAll<HTMLElement>(':scope > :not(.feature-row, .slot-contents, .feature-tabs, .story-dots), :scope > .slot-contents > :not(.feature-row)').forEach((el) => {
        h += el.offsetHeight + (parseFloat(getComputedStyle(el).marginTop) || 0);
      });
      root.style.setProperty('--story-tail', `${h}px`);
    };
    const cardH = () => {
      const card = rows[0].querySelector<HTMLElement>('.feature-visual');
      if (card) root.style.setProperty('--story-card-h', `${card.offsetHeight}px`);
    };
    tail();
    cardH();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => { tail(); cardH(); });
      rows.forEach((r) => { const c = r.querySelector<HTMLElement>('.feature-visual'); if (c) ro.observe(c); });
      root.querySelectorAll<HTMLElement>(':scope > :not(.feature-row, .slot-contents, .feature-tabs, .story-dots), :scope > .slot-contents > :not(.feature-row)').forEach((el) => ro.observe(el));
    }
    const copy = (row: HTMLElement) => row.querySelector<HTMLElement>('.feature-row-copy') ?? row;
    let cur = -1;
    const pick = () => {
      const mid = innerHeight / 2;
      let best = 0;
      let gap = Infinity;
      rows.forEach((row, i) => {
        const r = copy(row).getBoundingClientRect();
        const d = Math.abs(Math.min(Math.max(mid, r.top), r.bottom) - mid);
        if (d < gap) { gap = d; best = i; }
      });
      if (best === cur) return;
      cur = best;
      rows.forEach((row, i) => row.classList.toggle(ON, i === best));
      if (dotsBox) [...dotsBox.children].forEach((d, i) => d.classList.toggle(ON, i === best));
    };
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; pick(); });
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    pick();
  });
}
