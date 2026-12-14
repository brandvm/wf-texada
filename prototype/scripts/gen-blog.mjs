// Writes the Blog hub (blog/index.html) and one Blog Post page per post
// (blog/<slug>/index.html) from the CMS import CSVs, for the prototype only,
// and the three newest posts in Home's Resources section (index.html).
//   node scripts/gen-blog.mjs [path/to/CMS Import]
// In Webflow the hub is a static page with a Collection List of Blog Posts
// and the post page is the Blog Posts collection template: the markup here is
// what each item, field and Finsweet attribute becomes there. Covers are in
// public/images/blog/ (<slug>.webp, <slug>-800.webp), downloaded once.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { csv as readCsv, esc, icon, button, page as shell, heroBanner, legacyCard, listFields, relatedHead, conversationForm, shareLinks } from './lib/cms.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.resolve(process.argv[2] ?? path.join(root, '../../CMS Import'));

// The posts in the prototype: 15 of the 129, newest first, chosen to cover
// every body part the template must handle (h2 and h3 outlines, images,
// YouTube, a table, lists, quotes) and the topics the filter offers.
const PICK = [
  'introducing-document-designer-full-control-over-your-templates-right-inside-texada',
  'texada-field-sales-tracker',
  'projects-in-crm-turn-every-job-site-into-a-revenue-engine',
  'why-your-sales-reps-are-leaving-service-contracts-behind',
  'ai-damage-detection',
  '2025-year-in-review',
  'the-crm-built-for-growth-minded-dealerships',
  'ecommerce-storefront-benefits',
  'rental-rewired-texada-dbs-integration',
  'talk-dont-type-meet-sales-assistant-by-texada',
  'equipment-maintenance-software-overcomes-challenges',
  'driving-business-growth-ai-solutions',
  'heavy-equipment-rental-edge-ai',
  '5-steps-to-crm-success',
  'equipment-companies-achieve-roi-in-ar-automation',
];
// The tags the live hub's "All Tags" list offers, in its order (a Category
// switch "Show in blog filter" in Webflow). The live site adds a post count to
// each; that is left out here.
const FILTER = ['crm', 'customer-success', 'dealership-growth', 'ecommerce', 'fleet-management', 'industry-best-practices', 'payment-processing', 'productivity', 'rental-growth', 'rental-management', 'service-features', 'service-optimization', 'software-utilization', 'texada-products', 'texada-update', 'thought-leadership', 'trade-shows'];
const PER_PAGE = 9;

const csv = (file) => readCsv(path.join(src, file));
const cats = Object.fromEntries(csv('categories.csv').map((c) => [c.Slug, c.Name]));
const authors = Object.fromEntries(csv('authors.csv').map((a) => [a.Slug, a.Name]));
const all = csv('blog-posts.csv');
const posts = PICK.map((slug) => {
  const p = all.find((x) => x.Slug === slug);
  if (!p) throw new Error(`No post ${slug} in blog-posts.csv`);
  const categories = p.Categories.split(';').map((c) => c.trim()).filter(Boolean);
  const date = new Date(p['Date Published']);
  return {
    slug,
    name: p.Name,
    excerpt: p['Meta Description'] || p.Excerpt.replace(/…$/, '').trim(),
    body: p['Post Body'],
    metaTitle: p['Meta Title'] || p.Name,
    categories,
    author: authors[p.Author] ?? p.Author,
    iso: p['Date Published'].slice(0, 10),
    date: date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
    alt: /^#|^$/.test(p['Cover Image Alt']) ? '' : p['Cover Image Alt'],
  };
}).sort((a, b) => b.iso.localeCompare(a.iso));

// One post in a list: Legacy Resources Card, the live site's card (cover,
// first category over its corner, title under it) in the design system's
// parts. The hidden fields hold what Finsweet filters and sorts on: every
// category's slug (a nested Collection List of the post's Categories: Finsweet
// reads every value only from a nested list with the same fs-list-instance) and the
// publish date.
const card = (p, heading = 'h3') => legacyCard({
  href: `/blog/${p.slug}`, img: `/images/blog/${p.slug}-800.webp`, alt: p.alt, name: p.name, heading,
  tag: cats[p.categories[0]] ?? p.categories[0], tagAttr: 'data-field="Categories › Name (first)"',
  nameAttrs: ' fs-list-field="name"',
  fields: listFields({ instance: 'blog', iso: p.iso, groups: { category: p.categories } }),
});

const page = (o) => shell({ ...o, generator: 'gen-blog.mjs' });

const filterCats = FILTER;
const hub = page({
  title: 'Blog - Texada Software | Equipment Growth Platform',
  description: '',
  noDescription: 'No meta description: the live page\'s is broken (the filter\'s text). Write one before launch.',
  body: `
${heroBanner('Blog')}
      <!-- sg:start section=page-sections | name=Blog List | class=.blog-list-w | note=Every post, from the Blog Posts collection: search, a topic, a sort and ${PER_PAGE} posts a page, all by Finsweet List. The address keeps the choice: ?search=, ?category=, ?sort=, ?page=. -->
      <section class="section blog-list-section" data-component="Blog List">
        <div class="s-wrapper">
          <div class="blog-list-w" data-list-query-top="blog">
            <form class="form blog-filters" action="#" aria-label="Filter posts" fs-list-element="filters" fs-list-instance="blog" data-list-query="blog">
              <div class="blog-filter-group">
                <div class="form-field blog-filter">
                  <label class="label"><div class="body-xs is-one-line" data-label="true">Tags</div><div class="form-control" data-select="list"><select class="form-input is-select" name="Tags" fs-list-field="category" data-query="category" data-query-applied data-multiple><option value="">All Tags</option>${filterCats.map((c) => `<option value="${c}">${esc(cats[c])}</option>`).join('')}</select><div class="form-icon is-end"><div class="form-icon-size">${icon('caret-down')}</div></div></div></label>
                </div>
                <div class="form-field blog-filter">
                  <label class="label"><div class="body-xs is-one-line" data-label="true">Sort</div><div class="form-control" data-select="list"><select class="form-input is-select" name="Sort" fs-list-element="sort-trigger" fs-list-instance="blog" data-query="sort"><option value="date-desc" data-query-value="">Newest first</option><option value="date-asc" data-query-value="oldest">Oldest first</option><option value="name-asc" data-query-value="title">Title, A to Z</option></select><div class="form-icon is-end"><div class="form-icon-size">${icon('caret-down')}</div></div></div></label>
                </div>
              </div>
              <div class="form-field blog-filter is-search">
                <label class="label"><div class="body-xs is-one-line" data-label="true">Search</div><div class="form-control"><input class="form-input is-icon-start" type="search" name="Search" placeholder="Search …" autocomplete="off" fs-list-field="name" data-query="search" data-query-applied><div class="form-icon"><div class="form-icon-size">${icon('magnifying-glass')}</div></div></div></label>
              </div>
            </form>
            <div class="blog-applied" data-list-applied="blog">
              <div class="body-xs blog-applied-label">Filtered by:</div>
              <div class="blog-applied-list" data-list-applied-list aria-live="polite"></div>
              <a class="blog-reset" href="#" data-query-clear="blog">${icon('arrow-counter-clockwise')}<div class="body-xs is-semibold blog-reset-text">Reset Your Search</div></a>
            </div>
            <div class="w-dyn-list blog-list-wrap" data-collection="Blog Posts">
              <div class="blog-list resources-list w-dyn-items" role="list" fs-list-element="list" fs-list-instance="blog" fs-list-load="pagination" fs-list-duration="250" fs-list-itemsperpage="${PER_PAGE}">
${posts.map((p) => `                ${card(p, 'h2')}`).join('\n')}
              </div>
              <div class="blog-empty" fs-list-element="empty" fs-list-instance="blog">
                <div class="blog-empty-icon">${icon('magnifying-glass')}</div>
                <div class="d5">No results found</div>
              </div>
              <nav class="blog-pagination" aria-label="Pages of posts" fs-list-element="pagination-wrapper" fs-list-instance="blog">
                <a class="blog-page-step" href="#" fs-list-element="pagination-previous" fs-list-instance="blog" aria-label="Previous page">${icon('arrow-left')}<div class="body-xs is-semibold">Previous</div></a>
                <div class="blog-pages"><a class="blog-page" href="#" fs-list-element="page-button" fs-list-instance="blog"><div class="body-xs is-semibold">1</div></a><div class="blog-page-dots body-xs" fs-list-element="page-dots" fs-list-instance="blog">…</div></div>
                <a class="blog-page-step" href="#" fs-list-element="pagination-next" fs-list-instance="blog" aria-label="Next page"><div class="body-xs is-semibold">Next</div>${icon('arrow-right')}</a>
              </nav>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
});

const postPage = (p) => {
  // Every other post, newest first, as Webflow's Collection List gives them
  // (limit it to the 30 newest there); related-posts.ts keeps the 3 that
  // share the most tags with this one. Not a Finsweet list here.
  const more = posts.filter((x) => x !== p);
  const relatedCard = (x) => card(x).replace(' fs-list-element="list" fs-list-instance="blog"', '').replaceAll(' fs-list-field="category"', '').replace(' fs-list-field="name"', '').replace(' fs-list-field="date" fs-list-fieldtype="date"', '');
  const url = `https://texadasoftware.com/blog/${p.slug}/`;
  return page({
    title: p.metaTitle,
    description: p.excerpt,
    body: `
      <!-- sg:start section=page-sections | name=Post Head | class=.post-head | note=Blog Post template: back to the hub, title, date and author, and the cover. -->
      <section class="section post-head" data-component="Post Head">
        <div class="s-wrapper">
          <div class="post-head-w">
            <a class="post-back" href="/blog">${icon('arrow-left')}<div class="body-xs is-semibold post-back-text">All posts</div></a>
            <h1 class="d2 post-title" data-field="Name">${esc(p.name)}</h1>
            <div class="body-s post-meta"><time datetime="${p.iso}" data-field="Date Published">${p.date}</time><span aria-hidden="true">·</span><span data-field="Author › Name">${esc(p.author)}</span></div>
            <img class="post-cover" src="/images/blog/${p.slug}.webp" alt="${esc(p.alt)}" width="1000" height="500" fetchpriority="high" data-field="Cover Image">
          </div>
        </div>
      </section>
      <!-- sg:end -->

      <!-- sg:start section=page-sections | name=Post Body | class=.post-layout | note=Blog Post template: the post's Rich Text, with its Table of Contents (made by a script from the headings), the "Continue the Conversation" HubSpot form and share links beside it. -->
      <section class="section post-body-section" data-component="Post Body">
        <div class="s-wrapper">
          <div class="post-layout">
            <aside class="post-aside">
              <nav class="post-toc" aria-label="Table of Contents" data-toc="#post-body">
                <div class="label-text post-aside-label">Table of Contents</div>
                <ol class="post-toc-list" data-toc-list></ol>
              </nav>
              ${conversationForm()}
              ${shareLinks(url)}
            </aside>
            <article class="rich-text w-richtext" id="post-body" data-field="Post Body">
${p.body}
            </article>
          </div>
        </div>
      </section>
      <!-- sg:end -->

      <!-- sg:start section=page-sections | name=Related Posts | class=.related-posts | note=Blog Post template: the 3 posts that share the most tags with this one (newest first on a tie; the newest fill in when fewer share a tag). A Collection List of Blog Posts, newest first, limit 30, the post itself filtered out, and the post's own tags in a nested list (data-related-current); related-posts.ts picks. -->
      <section class="section is-alt related-posts" data-component="Related Posts">
        <div class="s-wrapper">
          <div class="related-posts-w">
            ${relatedHead('Related Blogs', '/blog', 'View All Blogs')}
            <div class="related-current" aria-hidden="true" data-related-current>${p.categories.map((c) => `<div data-field="Categories › Slug">${c}</div>`).join('')}</div>
            <div class="w-dyn-list" data-collection="Blog Posts">
              <div class="blog-list resources-list w-dyn-items" role="list" data-related-list data-related-count="3">
${more.map((x) => `                ${relatedCard(x)}`).join('\n')}
              </div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
  });
};

const out = path.join(root, 'blog');
fs.mkdirSync(out, { recursive: true });
for (const d of fs.readdirSync(out)) if (fs.statSync(path.join(out, d)).isDirectory()) fs.rmSync(path.join(out, d), { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), hub);
for (const p of posts) {
  fs.mkdirSync(path.join(out, p.slug), { recursive: true });
  fs.writeFileSync(path.join(out, p.slug, 'index.html'), postPage(p));
}
console.log(`blog: hub + ${posts.length} posts, ${filterCats.length} topics in the filter`);

// Home › Resources: the three newest of all posts, between the two comments in
// index.html. In Webflow a Collection List of Blog Posts, Date Published
// newest first, limit 3 (the Latest Posts component). The tag is the post's Main
// Category, a single Reference field filled with its first category.
const newest = [...all].sort((a, b) => b['Date Published'].localeCompare(a['Date Published'])).slice(0, 3).map((p) => {
  const post = posts.find((x) => x.slug === p.Slug);
  if (!post) throw new Error(`Home needs ${p.Slug}, one of the three newest posts: add it to PICK and its cover to public/images/blog/`);
  return post;
});
const homeCard = (p) => `                <div class="w-dyn-item" role="listitem"><a class="resource-card" href="/blog/${p.slug}"><img class="resource-card-img is-right" src="/images/blog/${p.slug}.webp" alt="" width="1000" height="500" loading="lazy" data-field="Cover Image"><div class="resource-card-shade"></div><div class="resource-card-foot"><div class="tag is-light"><div class="label-text" data-field="Main Category › Name">${esc(cats[p.categories[0]] ?? p.categories[0])}</div></div><h3 class="d4" data-field="Name">${esc(p.name)}</h3></div></a></div>`;
const homeFile = path.join(root, 'index.html');
const home = fs.readFileSync(homeFile, 'utf8');
const slot = /(<!-- newest-posts:[^>]*-->\n)[\s\S]*?( *<!-- \/newest-posts -->)/;
if (!slot.test(home)) throw new Error('index.html: the newest-posts comments are missing');
fs.writeFileSync(homeFile, home.replace(slot, (_, a, b) => `${a}${newest.map(homeCard).join('\n')}\n${b}`));
console.log(`home: ${newest.map((p) => p.slug).join(', ')}`);
