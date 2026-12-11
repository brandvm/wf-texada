// Blog Post: Related Blogs. Webflow's Collection List holds the other posts,
// newest first; this keeps the ones that share the most tags with the post
// being read (the newest first on a tie) and removes the rest. When fewer
// than the count share a tag, the newest posts fill the row.
//
// Markup: [data-related-current] holding the post's own tag slugs
// ([data-field="Categories › Slug"], a nested Collection List in Webflow);
// [data-related-list] (data-related-count="3") whose items hold their tag
// slugs the same way.

const slugs = (el: Element) => new Set([...el.querySelectorAll('[data-field="Categories › Slug"]')].map((x) => x.textContent!.trim()).filter(Boolean));

export function initRelatedPosts() {
  document.querySelectorAll<HTMLElement>('[data-related-list]').forEach((list) => {
    const current = list.closest('section')?.querySelector('[data-related-current]');
    const mine = current ? slugs(current) : new Set<string>();
    const count = Number(list.dataset.relatedCount) || 3;
    // The list holds every newest post, the one being read too: drop it.
    const here = location.pathname.replace(/\/$/, '');
    [...list.children].forEach((item) => {
      const href = item.querySelector('a[href]')?.getAttribute('href') ?? '';
      if (href && !href.startsWith('#') && new URL(href, location.href).pathname.replace(/\/$/, '') === here) item.remove();
    });
    const items = [...list.children].map((item, order) => {
      const theirs = slugs(item);
      let shared = 0;
      theirs.forEach((s) => { if (mine.has(s)) shared++; });
      return { item, order, shared };
    });
    const keep = new Set([...items].sort((a, b) => b.shared - a.shared || a.order - b.order).slice(0, count).map((x) => x.item));
    items.forEach(({ item }) => { if (!keep.has(item)) item.remove(); });
    // Keep the chosen ones in score order.
    [...keep].forEach((item) => list.append(item));
  });
}
