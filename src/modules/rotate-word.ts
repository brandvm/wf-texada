// Rotating Word: a few words in a heading that take turns (the campaign
// Page Hero, "Drive Real Sales / Service / Rental Results").
//
// Markup, as Webflow publishes it from Page Hero:
//   <span class="rotate-word" data-rotate-word>
//     <span class="rotate-word-item" data-rotate-item>Sales</span> …
//   </span>
// Each word is a text property in Webflow; this script only swaps which one
// shows (a state the visitor's time on the page causes, PROJECT-RULES §2).
// A word left empty is skipped. Every 2.5 s the shown word slides down and
// out (Is Out) while the next comes in (Is Active); after two rounds it
// stops on the first word. The look is on the classes in Webflow; the
// reduced-motion rule is in src/styles.css.
const STEP_MS = 2500;
const OUT_MS = 650;

export function initRotateWord() {
  document.querySelectorAll<HTMLElement>('[data-rotate-word]').forEach((box) => {
    if (box.dataset.ready) return;
    const all = Array.from(box.querySelectorAll<HTMLElement>('[data-rotate-item]'));
    const items = all.filter((item) => item.textContent?.trim());
    // An empty word takes no turn and no room.
    all.filter((item) => !items.includes(item)).forEach((item) => { item.hidden = true; });
    if (!items.length) return;
    box.dataset.ready = 'true';
    items.forEach((item, i) => item.classList.toggle('is-active', i === 0));
    if (items.length < 2) return;

    let at = 0;
    let steps = items.length * 2;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const was = items[at];
      const next = (at + 1) % items.length;
      was.classList.remove('is-active');
      was.classList.add('is-out');
      window.setTimeout(() => was.classList.remove('is-out'), OUT_MS);
      items[next].classList.add('is-active');
      at = next;
      if (--steps <= 0) window.clearInterval(timer);
    }, STEP_MS);
  });
}
