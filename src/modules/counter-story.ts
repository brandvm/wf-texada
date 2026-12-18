// Counter Story ([data-story]): the live /platform/ "7 AM at the rental
// counter". Both panels ([data-story-panel]) play side by side, once when the
// panels are a third in view and again on [data-story-replay].
// Every word is in the markup; the script only reveals and moves it.
//   [data-story-clock]     the panel's clock; its text ("7:00 AM") is the start
//                          time and gives the hour and the suffix
//   [data-story-step]      a log line, data-at = seconds after the start. The
//                          clock runs to it over 1 s, the line shows, its effects
//                          apply, then 0.8 s before the next step
//   [data-story-outcome]   data-at: the clock jumps there and the outcome shows
//   [data-story-fx]        an effect, inside a step or the outcome, never shown:
//     data-branch="a b"    the branches ([data-story-branch]) it changes
//     text + data-tone     their tag ([data-story-tag], words in
//                          [data-story-tag-text]) gets the text and tone
//     data-look            lit | lost | missed: the branch's look (is-<look>)
//     data-units (+ data-rerent-slot) units in the yard (+ one re-rent slot)
//     data-rerent          show | booked: the re-rent line ([data-story-rerent])
//     data-panel="moving"  the truck drives the road
//     data-delay           ms before it applies
// Branch units start from data-units, tags from their markup. Without the
// script (and in the Designer) everything shows: the script hides it at
// start. With reduced motion the story jumps to its end on each play.
const TICK = 1000, PAUSE = 800;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
// The tag's words sit in [data-story-tag-text] (a text class inside the tag).
const tagText = (t: HTMLElement | null) => t?.querySelector<HTMLElement>('[data-story-tag-text]') ?? t;

export function initCounterStory() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLElement>('[data-story]').forEach((root) => {
    const panels = [...root.querySelectorAll<HTMLElement>('[data-story-panel]')];
    if (!panels.length) return;
    let run = 0;

    const setup = panels.map((panel) => {
      const clock = panel.querySelector<HTMLElement>('[data-story-clock]');
      const m = clock?.textContent?.trim().match(/^(\d+):(\d\d)(.*)$/);
      const start = m ? Number(m[1]) * 60 + Number(m[2]) : 0;
      const suffix = m ? m[3] : '';
      const fmt = (s: number) => { const t = start + Math.floor(s / 60); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}${suffix}`; };
      const branches = [...panel.querySelectorAll<HTMLElement>('[data-story-branch]')];
      const tags = branches.map((b) => { const t = b.querySelector<HTMLElement>('[data-story-tag]'); return { t, text: tagText(t)?.textContent ?? '', tone: t?.dataset.tone ?? '' }; });
      const steps = [...panel.querySelectorAll<HTMLElement>('[data-story-step]')];
      const outcome = panel.querySelector<HTMLElement>('[data-story-outcome]');
      const rerent = panel.querySelector<HTMLElement>('[data-story-rerent]');
      return { panel, clock, fmt, branches, tags, steps, outcome, rerent };
    });
    type Panel = (typeof setup)[number];

    const setUnits = (b: HTMLElement, n: number, extra = false) => {
      b.querySelectorAll<HTMLElement>('[data-story-slot]').forEach((s, i) => {
        s.classList.toggle('is-unit', i < n);
        s.classList.toggle('is-rerent', extra && i === n);
      });
    };
    const setTag = (b: HTMLElement, text: string, tone?: string) => {
      const t = b.querySelector<HTMLElement>('[data-story-tag]');
      if (!t) return;
      const el = tagText(t);
      if (text && el) el.textContent = text;
      if (tone) t.dataset.tone = tone;
    };
    const reveal = (el: HTMLElement) => {
      el.hidden = false;
      if (!calm) el.animate([{ opacity: 0, transform: 'translateY(0.5em)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease' });
    };

    const reset = (p: Panel) => {
      if (p.clock) p.clock.textContent = p.fmt(0);
      p.steps.forEach((s) => (s.hidden = true));
      if (p.outcome) p.outcome.hidden = true;
      if (p.rerent) { p.rerent.hidden = true; p.rerent.classList.remove('is-booked'); }
      p.panel.classList.remove('is-moving');
      p.branches.forEach((b, i) => {
        b.classList.remove('is-lit', 'is-lost', 'is-missed');
        const { t, text, tone } = p.tags[i];
        if (t) { const el = tagText(t); if (el) el.textContent = text; t.dataset.tone = tone; }
        setUnits(b, Number(b.dataset.units) || 0);
      });
    };

    const apply = (p: Panel, holder: HTMLElement, id: number) => {
      holder.querySelectorAll<HTMLElement>('[data-story-fx]').forEach((fx) => {
        const go = () => {
          if (id !== run) return;
          const d = fx.dataset;
          const keys = (d.branch ?? '').split(/\s+/).filter(Boolean);
          const text = fx.textContent?.trim() ?? '';
          p.branches.filter((b) => keys.includes(b.dataset.storyBranch ?? '')).forEach((b) => {
            if (text || d.tone) setTag(b, text, d.tone);
            if (d.look) b.classList.add(`is-${d.look}`);
            // Webflow publishes data-units="" and data-rerent-slot="false"/"False"
            // on every effect: empty means no change, "false" means off.
            if (d.units) setUnits(b, Number(d.units), d.rerentSlot !== undefined && !/^false$/i.test(d.rerentSlot.trim()));
          });
          if (d.rerent === 'show' && p.rerent) reveal(p.rerent);
          if (d.rerent === 'booked') p.rerent?.classList.add('is-booked');
          if (d.panel) p.panel.classList.add(`is-${d.panel}`);
        };
        const delay = calm ? 0 : Number(fx.dataset.delay) || 0;
        if (delay) setTimeout(go, delay); else go();
      });
    };

    const tickTo = (p: Panel, from: number, to: number, id: number) => new Promise<void>((done) => {
      const t0 = performance.now(), dur = calm ? 0 : TICK;
      const frame = (now: number) => {
        if (id !== run) return done();
        const k = dur ? Math.min(1, (now - t0) / dur) : 1;
        if (p.clock) p.clock.textContent = p.fmt(from + (to - from) * k);
        if (k < 1) requestAnimationFrame(frame); else done();
      };
      requestAnimationFrame(frame);
    });

    const playPanel = async (p: Panel, id: number) => {
      let shown = 0;
      for (const step of p.steps) {
        const at = Number(step.dataset.at) || 0;
        await tickTo(p, shown, at, id);
        if (id !== run) return;
        shown = at;
        reveal(step);
        apply(p, step, id);
        await wait(calm ? 0 : PAUSE);
        if (id !== run) return;
      }
      if (!p.outcome) return;
      if (p.clock && p.outcome.dataset.at) p.clock.textContent = p.fmt(Number(p.outcome.dataset.at));
      reveal(p.outcome);
      apply(p, p.outcome, id);
    };

    const play = () => {
      const id = ++run;
      setup.forEach(reset);
      setup.forEach((p) => playPanel(p, id));
    };

    setup.forEach(reset);
    const watch = root.querySelector<HTMLElement>('[data-story-panels]') ?? panels[0];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      play();
    }, { threshold: 0.35 });
    io.observe(watch);
    root.querySelector('[data-story-replay]')?.addEventListener('click', play);
  });
}
