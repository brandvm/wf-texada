// Who we serve ([data-teams]): the teams, one CMS collection listed twice,
// matched by order: the list on the left ([data-team], each an open-and-shut
// row) and the photos on the right ([data-team-photo], in a column that
// slides so the open team's photo is at the top).
//   [data-team-tab]    the row's button: opens its team
//   [data-team-panel]  what opens: text, points, buttons
//   [data-team-fill]   the bar along the open card's bottom: the time left
//   [data-team-track]  the column of photos
//   [data-team-scene]  or: a picture per team anywhere in the same section
//                      (a Feature List's photo and drawing); the open
//                      team's turns Is Active, the rest are inert
// From 992px up the teams open one after another every eight seconds (below
// it the list grows and shrinks as a team opens, which would move the page
// under a reader, so a team opens only when tapped). Picking a team opens it
// and starts its bar again; the turns go on from there. The bar waits while
// the section is off screen or the tab is hidden. Nothing moves by itself
// for reduced motion. Only the open team's photo is a link; the rest are
// inert, the ones above it gone (Is Past), the ones below it faint. The
// list keeps the height of its tallest open team, so the page below never
// moves as the teams turn.
const TIME = 8000;

export function initTeams() {
  document.querySelectorAll<HTMLElement>('[data-teams]').forEach((root) => {
    const teams = Array.from(root.querySelectorAll<HTMLElement>('[data-team]'));
    const photos = Array.from(root.querySelectorAll<HTMLElement>('[data-team-photo]'));
    const scenes = Array.from((root.closest('section') ?? root).querySelectorAll<HTMLElement>('[data-team-scene]'));
    const track = root.querySelector<HTMLElement>('[data-team-track]');
    const tabs = teams.map((t) => t.querySelector<HTMLButtonElement>('[data-team-tab]'));
    if (!teams.length || tabs.some((t) => !t)) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const wide = matchMedia('(min-width: 992px)');
    let now = Math.max(0, teams.findIndex((t) => t.classList.contains('is-active')));
    let wants = false;
    const decide = () => { wants = !calm.matches && wide.matches && teams.length > 1; };
    decide();
    const holds = new Set<string>();
    let bar: Animation | null = null;

    // the box around the teams: in Webflow they sit in a slot's own div,
    // which is display: contents and so can't hold a height
    let list = teams[0].parentElement;
    while (list && list !== root && getComputedStyle(list).display === 'contents') list = list.parentElement;
    const keep = () => { // the list's height with its tallest team open
      if (!list) return;
      list.style.minHeight = '';
      const inner = (t: HTMLElement) => t.querySelector<HTMLElement>('[data-team-panel] > * > *')?.offsetHeight ?? 0;
      const open = teams[now];
      list.style.minHeight = `${list.offsetHeight - inner(open) + Math.max(...teams.map(inner))}px`;
    };
    const play = () => { if (bar) { if (wants && !holds.size) bar.play(); else bar.pause(); } };
    const slide = () => {
      if (!track || !photos[now]) return;
      track.style.transform = `translateY(${-(photos[now].offsetTop - photos[0].offsetTop)}px)`;
    };
    const show = (i: number) => {
      now = i;
      teams.forEach((t, k) => {
        t.classList.toggle('is-active', k === i);
        tabs[k]!.setAttribute('aria-expanded', String(k === i));
      });
      photos.forEach((p, k) => { p.classList.toggle('is-active', k === i); p.classList.toggle('is-past', k < i); p.inert = k !== i; });
      scenes.forEach((p, k) => { p.classList.toggle('is-active', k === i); p.inert = k !== i; });
      slide();
      bar?.cancel();
      const fill = teams[i].querySelector<HTMLElement>('[data-team-fill]');
      bar = fill && wants ? fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: TIME }) : null;
      if (bar) bar.onfinish = () => show((now + 1) % teams.length);
      play();
    };
    tabs.forEach((t, i) => t!.addEventListener('click', () => {
      show(i); // its bar starts again; the turns go on from it
    }));
    const hold = (why: string, on: boolean) => { if (on) holds.add(why); else holds.delete(why); play(); };
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    new IntersectionObserver(([e]) => hold('away', e.intersectionRatio < 0.4), { threshold: [0, 0.4, 1] }).observe(root);
    for (const m of [calm, wide]) m.addEventListener('change', () => { decide(); show(now); });
    addEventListener('resize', () => { slide(); keep(); });
    show(now);
    keep();
    document.fonts?.ready.then(keep);
    // measure again once a panel has finished opening: in Webflow the first
    // team opens here, by script, so at start its panel is still shut
    teams.forEach((t) => t.querySelector('[data-team-panel]')?.addEventListener('transitionend', (e) => {
      if (e.target === e.currentTarget && t === teams[now]) keep();
    }));
  });
}
