// FAQ ([data-faq]): questions that open their answers, one at a time.
//   [data-faq-item]    an item; Is Open on the open one
//   [data-faq-toggle]  its question, a button (aria-expanded)
//   [data-faq-panel]   its answer, opened by height (CSS, js-state)
// A click opens an item and shuts the one that was open; a click on the open
// one shuts it. The list keeps its scroll anchor off, so the page does not
// jump while one shuts above another that opens.
export function initFaq() {
  document.querySelectorAll<HTMLElement>('[data-faq]').forEach((root) => {
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-faq-item]'));
    const set = (it: HTMLElement, on: boolean) => {
      it.classList.toggle('is-open', on);
      it.querySelector('[data-faq-toggle]')?.setAttribute('aria-expanded', String(on));
    };
    // As in the prototype, the first answer starts open. In Webflow no item
    // carries Is Open in its markup, so the script opens it.
    // data-faq="closed", or the Start Closed switch (data-faq-closed="true",
    // any case: Webflow publishes "false" when off), keeps them all shut.
    const closed = root.dataset.faq === 'closed' || /^true$/i.test(root.dataset.faqClosed?.trim() ?? '');
    if (!closed && items.length && !items.some((it) => it.classList.contains('is-open'))) set(items[0], true);
    items.forEach((it) => it.querySelector('[data-faq-toggle]')?.addEventListener('click', () => {
      const on = !it.classList.contains('is-open');
      items.forEach((o) => set(o, o === it ? on : false));
    }));
  });
}
