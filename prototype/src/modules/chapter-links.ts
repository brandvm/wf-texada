// Chapter Links ([data-chapter-links]): a strip of links to a page's chapters
// (/ascend-discovery/). Each link's number, label and target are Webflow
// props; this only marks the chapter in view: Is Active and aria-current on
// its link, and on a narrow screen it scrolls the row (never the page) so
// that link shows. A chapter is in view once its section's top has passed
// just under the strip; before the first one, none is. The click itself is
// jump-links.ts (the strip carries data-jump).
export function initChapterLinks() {
  document.querySelectorAll<HTMLElement>('[data-chapter-links]').forEach((strip) => {
    const links = Array.from(strip.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    const pairs = links
      .map((a) => ({ a, to: a.hash.length > 1 ? document.getElementById(decodeURIComponent(a.hash.slice(1))) : null }))
      .filter((p): p is { a: HTMLAnchorElement; to: HTMLElement } => !!p.to);
    if (!pairs.length) return;
    const row = strip.querySelector<HTMLElement>('.chapter-links-scroll');
    let now = -2;

    const reveal = (a: HTMLElement) => {
      if (!row || row.scrollWidth <= row.clientWidth) return;
      const s = row.getBoundingClientRect(), r = a.getBoundingClientRect(), room = 12;
      if (r.left >= s.left + room && r.right <= s.right - room) return;
      row.scrollTo({ left: row.scrollLeft + r.left - s.left - (s.width - r.width) / 2 });
    };

    const update = () => {
      // The line: the strip's bottom when it sticks, else under the nav.
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-bottom')) || 0;
      const line = Math.max(nav, strip.getBoundingClientRect().bottom, 0) + 8;
      let i = -1;
      pairs.forEach((p, k) => { if (p.to.getBoundingClientRect().top <= line) i = k; });
      if (i === now) return;
      now = i;
      pairs.forEach((p, k) => {
        p.a.classList.toggle('is-active', k === i);
        if (k === i) p.a.setAttribute('aria-current', 'true');
        else p.a.removeAttribute('aria-current');
      });
      if (i >= 0) reveal(pairs[i].a);
    };

    let queued = false;
    const ask = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; update(); }); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    update();
  });
}
