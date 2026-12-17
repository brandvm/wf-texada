// Insight Demo ([data-insight]): /platform/'s "Turn your data into action
// with Texada Insight & Action", as live (ported from Discover Ascend). Once
// 35% of the card is on screen it plays by itself: types a suggested
// question into the ask field, draws its chart, taps the highlighted bar,
// opens the rows behind it, opens the first record, then moves on to the
// next question. Any click by the visitor takes over and stops the cycle.
//
// Every word and number is in the markup, in the Insight Question it
// belongs to ([data-insight-question]):
//   [data-insight-chip]      the suggested question (its text is typed)
//   [data-insight-answer]    the chart and everything under it
//   [data-insight-bar]       a bar: [data-insight-value] texts ("70%",
//                            "$48K"; the first number in each sets its
//                            height against the chart's largest),
//                            [data-insight-fill] the columns to size,
//                            [data-insight-current] the one that lights,
//                            [data-insight-label], and [data-insight-hot]
//                            inside the bar whose Highlight is on
//   [data-insight-legend]    the two column names, for the bars' labels
//   [data-insight-rows]      the rows behind the highlighted bar:
//                            [data-insight-head] column names,
//                            [data-insight-row] rows of [data-insight-cell],
//                            [data-insight-open] and an optional
//                            [data-insight-row-status] (its tone class is
//                            used too)
//   [data-insight-record]    the record the first row opens. Another row
//                            opens a copy filled from that row (its ID,
//                            status and cells; no lines or note), unless
//                            the question has [data-insight-same] (every
//                            row opens this record).
//   [data-insight-action]    a button and its message [data-insight-msg],
//                            shown in the toast [data-insight-toast]
//   [data-insight-close]     closes the record (scrim, x, Back to results)
// and on the demo: [data-insight-step] ×4, [data-insight-ask] (the field's
// text), [data-insight-caret], [data-insight-hint] (shown for a bar other
// than the highlighted one).
//
// Autoplay waits while the card is off screen, the tab is hidden or the
// keyboard focus is inside it, and goes on from where it was. Reduced
// motion: the first question is shown (no typing, no growing bars) and
// nothing plays by itself. Questions may sit in a Webflow slot div
// (display: contents): nothing here reads or sizes an item's parent.
const TYPE = 18, AFTER_TYPE = 250, TO_TAP = 2200, TAP = 900, TO_OPEN = 2400, OPEN = 700, TO_NEXT = 5200, TOAST = 2600;
const TONES = ['is-warning', 'is-error', 'is-success'];
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

type Question = {
  root: HTMLElement;
  chip: HTMLButtonElement;
  answer: HTMLElement;
  bars: HTMLElement[];
  hot: number;
  rows: HTMLElement | null;
  record: HTMLElement | null;
  same: boolean;
};

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
const number = (s: string) => { const m = s.replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : 0; };

export function initInsightDemo() {
  document.querySelectorAll<HTMLElement>('[data-insight]').forEach((demo) => {
    const qs: Question[] = [...demo.querySelectorAll<HTMLElement>('[data-insight-question]')].flatMap((root) => {
      const chip = root.querySelector<HTMLButtonElement>('[data-insight-chip]');
      const answer = root.querySelector<HTMLElement>('[data-insight-answer]');
      if (!chip || !answer) return [];
      const bars = [...root.querySelectorAll<HTMLElement>('[data-insight-bar]')];
      return [{
        root, chip, answer, bars,
        hot: Math.max(0, bars.findIndex((b) => b.querySelector('[data-insight-hot]'))),
        rows: root.querySelector<HTMLElement>('[data-insight-rows]'),
        record: root.querySelector<HTMLElement>('[data-insight-record]'),
        same: !!root.querySelector('[data-insight-same]'),
      }];
    });
    if (!qs.length) return;
    const steps = [...demo.querySelectorAll<HTMLElement>('[data-insight-step]')];
    const ask = demo.querySelector<HTMLElement>('[data-insight-ask]');
    const caret = demo.querySelector<HTMLElement>('[data-insight-caret]');
    const hint = demo.querySelector<HTMLElement>('[data-insight-hint]');
    const toastEl = demo.querySelector<HTMLElement>('[data-insight-toast]');
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    let run = 0, cur = 0, auto = !calm(), visible = false, held = false, started = false;
    let timer = 0, toastTimer = 0, pending: (() => void) | null = null;

    // The bars: heights from their own numbers, the highlighted one lit, and
    // a name for each that says what it shows ("North: 70% last month, 71%
    // this month", as live).
    qs.forEach((q) => {
      const legend = [...q.answer.querySelectorAll('[data-insight-legend]')].map((l) => text(l).toLowerCase());
      const values = q.bars.flatMap((b) => [...b.querySelectorAll('[data-insight-value]')].map((v) => number(text(v))));
      const max = Math.max(...values, 0) || 1;
      q.bars.forEach((b, j) => {
        const vs = [...b.querySelectorAll('[data-insight-value]')].map(text);
        b.querySelectorAll<HTMLElement>('[data-insight-fill]').forEach((f, k) => { f.style.height = `${(number(vs[k] ?? '0') / max) * 100}%`; });
        const two = vs.length > 1 && legend.length > 1;
        b.setAttribute('aria-label', `${text(b.querySelector('[data-insight-label]'))}: ${two ? `${vs[0]} ${legend[0]}, ${vs[1]} ${legend[1]}` : vs.join(', ')}`);
        const on = j === q.hot;
        b.querySelector('[data-insight-current]')?.classList.toggle('is-hot', on);
        b.querySelector('[data-insight-label]')?.classList.toggle('is-hot', on);
      });
    });

    const wait = (ms: number) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));
    const step = (n: number) => steps.forEach((s, i) => {
      s.classList.toggle('is-active', i === n);
      s.classList.toggle('is-done', i < n);
      if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
    });
    const pulse = (el: Element | null | undefined, iterations = 2, duration = 600) => {
      if (!el || calm()) return;
      el.animate([{ boxShadow: '0 0 0 0 #fccb3000' }, { boxShadow: '0 0 0 9px #fccb3059' }, { boxShadow: '0 0 0 0 #fccb3000' }], { duration, iterations });
    };
    const toast = (msg: string) => {
      if (!toastEl || !msg) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-active');
      clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toastEl.classList.remove('is-active'), TOAST);
    };
    // Run fn after ms while the demo is on screen and still playing by
    // itself; if it is off screen or holds keyboard focus, run it when that ends.
    const later = (fn: () => void, ms: number) => {
      clearTimeout(timer);
      if (!auto) return;
      timer = window.setTimeout(() => { if (!auto) return; if (visible && !held) fn(); else pending = fn; }, calm() ? 0 : ms);
    };
    const takeOver = () => {
      auto = false;
      clearTimeout(timer);
      pending = null;
      qs.forEach((q) => q.answer.setAttribute('aria-live', 'polite'));
    };
    const resume = () => {
      if (!pending || !auto || !visible || held) return;
      const fn = pending;
      pending = null;
      window.setTimeout(() => { if (auto && visible && !held) fn(); }, calm() ? 0 : 800);
    };

    const closeRecord = (q: Question) => {
      q.root.querySelectorAll('[data-insight-clone]').forEach((c) => c.remove());
      if (q.record) {
        q.record.classList.remove('is-active');
        q.record.querySelectorAll('*').forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      }
    };

    const grow = (q: Question) => {
      if (calm()) return;
      q.bars.forEach((b, j) => b.querySelectorAll<HTMLElement>('[data-insight-fill]').forEach((f, k, all) => {
        f.animate([{ height: '0%' }, { height: f.style.height }], { duration: 700, easing: EASE, delay: (j * all.length + k) * 40, fill: 'backwards' });
      }));
    };

    async function show(i: number) {
      const id = ++run, q = qs[i];
      cur = i;
      clearTimeout(timer);
      pending = null;
      qs.forEach((o, k) => {
        o.chip.classList.toggle('is-active', k === i);
        o.chip.setAttribute('aria-pressed', String(k === i));
        o.answer.classList.remove('is-active', 'is-waiting');
        o.rows?.classList.remove('is-active');
        o.root.querySelectorAll('[data-insight-row]').forEach((r) => r.classList.remove('is-active'));
        closeRecord(o);
      });
      hint?.classList.remove('is-active');
      q.answer.classList.add('is-active', 'is-waiting');
      step(0);
      const words = text(q.chip);
      if (ask) {
        ask.textContent = '';
        caret?.classList.add('is-active');
        for (const c of words) {
          if (id !== run) return;
          ask.textContent += c;
          if (!calm()) await new Promise((r) => setTimeout(r, TYPE));
        }
        caret?.classList.remove('is-active');
      }
      await wait(AFTER_TYPE);
      if (id !== run) return;
      step(1);
      q.answer.classList.remove('is-waiting');
      grow(q);
      // Autoplay: tap the highlighted bar for the visitor.
      later(() => {
        if (id !== run) return;
        pulse(q.bars[q.hot]?.querySelector('[data-insight-current]'));
        window.setTimeout(() => { if (id === run && auto) openRows(q, q.hot); }, calm() ? 0 : TAP);
      }, TO_TAP);
    }

    function openRows(q: Question, j: number) {
      if (j !== q.hot) {
        q.rows?.classList.remove('is-active');
        hint?.classList.add('is-active');
        return;
      }
      hint?.classList.remove('is-active');
      if (!q.rows) return;
      q.rows.classList.add('is-active');
      step(2);
      // Autoplay: open the first record (step 4), then the next question.
      later(() => {
        const row = q.root.querySelector<HTMLElement>('[data-insight-row]');
        row?.classList.add('is-active');
        pulse(row?.querySelector('[data-insight-open]'));
        window.setTimeout(() => {
          if (!auto) return;
          openRecord(q, 0, false);
          later(() => show((cur + 1) % qs.length), TO_NEXT);
        }, calm() ? 0 : OPEN);
      }, TO_OPEN);
    }

    // Step 4: the record opens in its own tab, ready to act on.
    function openRecord(q: Question, k: number, byVisitor: boolean) {
      if (!q.record) return;
      closeRecord(q);
      const rows = [...q.root.querySelectorAll<HTMLElement>('[data-insight-row]')];
      let rec = q.record;
      if (k > 0 && !q.same && rows[k]) {
        rec = q.record.cloneNode(true) as HTMLElement;
        rec.setAttribute('data-insight-clone', '');
        const cells = [...rows[k].querySelectorAll('[data-insight-cell]')].map(text);
        const heads = [...q.root.querySelectorAll('[data-insight-head]')].map(text);
        const oldId = text(q.record.querySelector('[data-insight-record-id]'));
        rec.querySelectorAll('[data-insight-record-id], [data-insight-record-tab]').forEach((el) => { el.textContent = cells[0]; });
        const card = rec.querySelector('[data-insight-record-card]');
        if (card) card.setAttribute('aria-label', (card.getAttribute('aria-label') ?? '').replace(oldId, cells[0]));
        const status = rec.querySelector('[data-insight-record-status]');
        const rowStatus = rows[k].querySelector('[data-insight-row-status]');
        if (status) {
          status.textContent = text(rowStatus) || cells[1] || '';
          // Webflow: the tone is a text prop on the row (data-insight-tone);
          // the prototype: a class on the row's status.
          const attr = rowStatus?.getAttribute('data-insight-tone')?.trim().toLowerCase();
          const tone = (attr && TONES.includes(`is-${attr}`) ? `is-${attr}` : undefined)
            ?? TONES.find((t) => rowStatus?.classList.contains(t)) ?? 'is-warning';
          status.classList.remove(...TONES);
          status.classList.add(tone);
        }
        const fields = [...rec.querySelectorAll('[data-insight-field]')];
        fields.forEach((f, n) => {
          if (n + 1 >= cells.length) { f.remove(); return; }
          const l = f.querySelector('[data-insight-field-label]'), v = f.querySelector('[data-insight-field-value]');
          if (l) l.textContent = heads[n + 1] ?? '';
          if (v) v.textContent = cells[n + 1];
        });
        rec.querySelectorAll('[data-insight-extra]').forEach((el) => el.remove());
        rec.querySelectorAll('[data-insight-msg]').forEach((m) => { m.textContent = text(m).replace(oldId, cells[0]); });
        q.record.after(rec);
      }
      step(3);
      rec.classList.add('is-active');
      if (!calm()) {
        rec.querySelector('[data-insight-record-card]')?.animate([{ opacity: 0, transform: 'translateY(30px) scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)' });
        rec.querySelector('[data-insight-close]')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      }
      const primary = rec.querySelector<HTMLElement>('[data-insight-primary]');
      if (auto) pulse(primary?.firstElementChild, Infinity, 2000);
      if (byVisitor) primary?.focus();
    }

    demo.addEventListener('click', (e) => {
      const t = e.target as Element;
      const q = qs.find((o) => o.root.contains(t));
      const chip = t.closest('[data-insight-chip]');
      if (chip && q) { takeOver(); show(qs.indexOf(q)); return; }
      if (!q) return;
      const bar = t.closest<HTMLElement>('[data-insight-bar]');
      if (bar) { takeOver(); openRows(q, q.bars.indexOf(bar)); return; }
      const open = t.closest('[data-insight-open]');
      if (open) {
        takeOver();
        const rows = [...q.root.querySelectorAll('[data-insight-row]')];
        // The row is marked, so closing its record brings focus back to it.
        rows.forEach((r) => r.classList.toggle('is-active', r.contains(open)));
        openRecord(q, rows.findIndex((r) => r.contains(open)), true);
        return;
      }
      if (t.closest('[data-insight-close]')) {
        takeOver();
        const wasRow = [...q.root.querySelectorAll<HTMLElement>('[data-insight-row]')].find((r) => r.classList.contains('is-active'));
        closeRecord(q);
        step(2);
        (wasRow?.querySelector<HTMLElement>('[data-insight-open]') ?? q.chip).focus({ preventScroll: true });
        return;
      }
      const action = t.closest('[data-insight-action]');
      if (action && t.closest('button')) { takeOver(); toast(text(action.querySelector('[data-insight-msg]'))); }
    });
    demo.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const q = qs[cur];
      if (q.root.querySelector('[data-insight-record].is-active')) (q.root.querySelector('[data-insight-record].is-active [data-insight-close]') as HTMLElement | null)?.click();
    });
    demo.addEventListener('focusin', (e) => {
      held = !root.classList.contains('is-pointer') && (e.target as HTMLElement).matches(':focus-visible');
      if (!held) resume();
    });
    demo.addEventListener('focusout', (e) => { if (!demo.contains(e.relatedTarget as Node | null)) { held = false; resume(); } });

    const onView = (isIn: boolean) => {
      visible = isIn;
      if (isIn && !started) { started = true; show(0); return; }
      if (isIn) resume();
    };
    new IntersectionObserver(([e]) => onView(e.isIntersecting), { threshold: 0.35 }).observe(demo);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) onView(false);
      else { const r = demo.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) onView(true); }
    });
  });
}
