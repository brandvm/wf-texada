// Dictation Demo ([data-dictation]): "Give mechanics their wrench time back"
// on /ascend-discovery/, as live. Every text of every state is in the
// markup; this script only shows and hides them with classes on the card:
//   Play dictation ([data-dictation-play])  the Said Note comes out word by
//     word, the wave moves (has-said, is-playing). Words are wrapped in
//     spans once so they can show one at a time; nothing is rewritten.
//   Enhance ([data-dictation-enhance], enabled after a play)  the fillers
//     (italics in the Said Note) are struck out (is-marked), then the
//     Enhanced Note and its title take their place (is-enhanced) and the
//     switch button shows (is-done).
//   The switch ([data-dictation-switch])  back and forth between the two;
//     its two labels are both in the markup, CSS shows the right one.
// Reduced motion: no word by word, no wait before the enhanced note.
const WORD = [40, 85], MARK = 900, FADE = 300;

export function initDictation() {
  document.querySelectorAll<HTMLElement>('[data-dictation]').forEach((pane) => {
    const said = pane.querySelector<HTMLElement>('[data-dictation-said]');
    const notes = pane.querySelector<HTMLElement>('[data-dictation-notes]');
    const play = pane.querySelector<HTMLButtonElement>('[data-dictation-play]');
    const enhance = pane.querySelector<HTMLButtonElement>('[data-dictation-enhance]');
    const swap = pane.querySelector<HTMLButtonElement>('[data-dictation-switch]');
    if (!said || !play || !enhance) return;
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    let run = 0, words: HTMLElement[] | null = null;

    // Wrap each word of the Said Note (with its following space) in a span.
    const wrap = () => {
      if (words) return words;
      const walker = document.createTreeWalker(said, NodeFilter.SHOW_TEXT);
      const texts: Text[] = [];
      while (walker.nextNode()) texts.push(walker.currentNode as Text);
      texts.forEach((t) => {
        const parts = (t.textContent ?? '').match(/\S+\s*|\s+/g) ?? [];
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p.trim()) { frag.append(p); return; }
          const s = document.createElement('span');
          s.className = 'dictation-word';
          s.textContent = p;
          frag.append(s);
        });
        t.replaceWith(frag);
      });
      words = [...said.querySelectorAll<HTMLElement>('.dictation-word')];
      return words;
    };
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const states = ['has-said', 'is-playing', 'is-marked', 'is-enhanced', 'is-done', 'is-fading'];

    play.addEventListener('click', async () => {
      const id = ++run;
      const ws = wrap();
      pane.classList.remove(...states);
      enhance.disabled = true;
      ws.forEach((w) => w.classList.remove('is-shown'));
      pane.classList.add('has-said');
      if (!calm()) {
        play.disabled = true;
        notes?.setAttribute('aria-busy', 'true');
        pane.classList.add('is-playing');
        const caret = document.createElement('span');
        caret.className = 'dictation-caret';
        caret.setAttribute('aria-hidden', 'true');
        for (const w of ws) {
          if (id !== run) { caret.remove(); return; }
          w.classList.add('is-shown');
          w.after(caret);
          await wait(WORD[0] + Math.random() * (WORD[1] - WORD[0]));
        }
        caret.remove();
        pane.classList.remove('is-playing');
        notes?.removeAttribute('aria-busy');
        play.disabled = false;
      }
      enhance.disabled = false;
      // Keep the keyboard where it was: the play button was disabled.
      if (document.activeElement === document.body) play.focus();
    });

    enhance.addEventListener('click', async () => {
      const id = run;
      enhance.disabled = true;
      pane.classList.add('is-marked');
      if (!calm()) {
        await wait(MARK);
        if (id !== run) return;
        pane.classList.add('is-fading');
        await wait(FADE);
        if (id !== run) return;
      }
      pane.classList.remove('is-marked', 'is-fading');
      pane.classList.add('is-enhanced', 'is-done');
      if (document.activeElement === document.body || document.activeElement === enhance) swap?.focus();
    });

    swap?.addEventListener('click', () => pane.classList.toggle('is-enhanced'));
  });
}
