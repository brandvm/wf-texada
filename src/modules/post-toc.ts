// Blog Post: the "On this page" outline, made from the Rich Text's headings
// (its h2s, or its h3s when a post has no h2), with the heading in view
// marked; and the share buttons' "Copy the link". When the list is taller
// than its room (the aside stops at the window), it scrolls: its foot fades
// while more is below (is-more), and the marked entry is kept in view.
//
// Markup: nav[data-toc="<selector of the Rich Text>"] holding
// [data-toc-list]; [data-share="copy"] and [data-share-note].
//
// A click glides the heading to just under the nav (glide.ts). The browser's
// own jump aims once, before the nav changes height on the way, so it stopped
// short and the entry above was marked.
import { glideTo } from './glide';

const slugify = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

export function initPostToc() {
  document.querySelectorAll<HTMLElement>('[data-toc]').forEach((nav) => {
    const body = document.querySelector<HTMLElement>(nav.dataset.toc!);
    const list = nav.querySelector<HTMLElement>('[data-toc-list]');
    if (!body || !list) return;
    let heads = [...body.querySelectorAll<HTMLHeadingElement>(':scope > h2')];
    if (heads.length < 2) heads = [...body.querySelectorAll<HTMLHeadingElement>(':scope > h3')];
    heads = heads.filter((h) => h.textContent?.trim());
    if (heads.length < 2) { nav.classList.add('is-empty'); return; }

    const used = new Set<string>();
    const links = heads.map((h) => {
      let id = h.id || slugify(h.textContent!) || 'section';
      for (let i = 2; used.has(id) || (!h.id && document.getElementById(id)); i++) id = `${slugify(h.textContent!)}-${i}`;
      used.add(id);
      h.id = id;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'post-toc-link';
      a.href = `#${id}`;
      a.textContent = h.textContent!.trim();
      a.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab
        e.preventDefault();
        e.stopPropagation(); // webflow.js scrolls to in-page links by itself
        history.replaceState(history.state, '', a.hash); // Back leaves the page, not the anchor
        // Tab goes on from the heading, as after a normal jump; a heading is
        // no control, so it shows no ring.
        h.tabIndex = -1;
        h.style.outline = 'none';
        h.focus({ preventScroll: true });
        glideTo(h);
      });
      li.append(a);
      list.append(li);
      return a;
    });

    const fade = () => list.classList.toggle('is-more', list.scrollTop + list.clientHeight < list.scrollHeight - 2);
    list.addEventListener('scroll', fade, { passive: true });
    // A link reached with Tab sits clear of the list's edges, so its ring shows.
    list.addEventListener('focusin', (e) => { const a = (e.target as Element).closest<HTMLElement>('.post-toc-link'); if (a) reveal(a); });
    new ResizeObserver(fade).observe(list);
    let shown = -1;
    // Scrolls the list only, never the page.
    const reveal = (a: HTMLElement) => {
      const top = a.offsetTop - list.offsetTop, room = list.clientHeight;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (top + a.offsetHeight > list.scrollTop + room - 32) list.scrollTop = top + a.offsetHeight - room + 32;
    };

    const mark = () => {
      const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-bottom')) || 96) + 32;
      let current = 0;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top <= line) current = i; });
      links.forEach((a, i) => {
        a.classList.toggle('is-current', i === current);
        if (i === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      if (current !== shown) { shown = current; reveal(links[current]); }
    };
    let frame = 0;
    addEventListener('scroll', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(mark); }, { passive: true });
    mark();
  });

  // Share links carry the network's bare share address in Webflow; the
  // page's own address (its canonical when there is one) is added here.
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  const page = encodeURIComponent(canonical || location.href.split('#')[0]);
  const shareUrl: Record<string, string> = {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${page}`,
    x: `https://x.com/intent/post?url=${page}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${page}`,
  };
  document.querySelectorAll<HTMLAnchorElement>('a[data-share]').forEach((a) => {
    const href = shareUrl[a.dataset.share!];
    if (href) a.href = href;
  });

  document.querySelectorAll<HTMLButtonElement>('[data-share="copy"]').forEach((button) => {
    const note = button.closest('.post-share')?.querySelector<HTMLElement>('[data-share-note]');
    button.addEventListener('click', async () => {
      const url = location.href.split('#')[0];
      try {
        await navigator.clipboard.writeText(url);
        if (note) note.textContent = 'Link copied';
      } catch {
        if (note) note.textContent = url;
      }
      setTimeout(() => { if (note) note.textContent = ''; }, 3000);
    });
  });
}
