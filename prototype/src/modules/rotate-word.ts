// Rotating Word ([data-rotate-word]): a heading's word that swaps through its
// items ([data-rotate-item], one text property each in Webflow) every 2.5 s,
// as on the live /branded-texada/ hero. The words are content, so they live
// in Webflow; this only moves which one shows (Is Active, Is Out), which
// Webflow can't loop. It stops after two rounds on the first word, so nothing
// moves on the page for long (WCAG 2.2.2), and pauses while the tab is hidden.
export function initRotateWord() {
  document.querySelectorAll<HTMLElement>('[data-rotate-word]').forEach((box) => {
    const items = Array.from(box.querySelectorAll<HTMLElement>('[data-rotate-item]'));
    if (items.length < 2 || box.dataset.ready) return;
    box.dataset.ready = 'true';
    let at = 0;
    let steps = items.length * 2;
    items.forEach((w, i) => w.classList.toggle('is-active', i === 0));
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const next = (at + 1) % items.length;
      items[at].classList.remove('is-active');
      items[at].classList.add('is-out');
      const was = items[at];
      window.setTimeout(() => was.classList.remove('is-out'), 650);
      items[next].classList.add('is-active');
      at = next;
      if (--steps <= 0) window.clearInterval(timer);
    }, 2500);
  });
}
