// Writes the other CMS hubs and templates from the CMS import CSVs, for the
// prototype only (the Blog is gen-blog.mjs):
//   resources/            Resources hub: News, eBooks, White Papers and
//                         Infographics in one Finsweet List (combined lists)
//   news/ + news/<slug>/  News hub and the News template
//   case-studies/ + case-studies/<slug>/
//   webinars/ + webinar/<slug>/   (the hub is plural, items singular, as live)
//   ebooks/<slug>/, white-papers/<slug>/   gated: the item's own HubSpot form
//   infographics/<slug>/                   the PDF and its download link
// (eBooks, White Papers and Infographics have no hub: /resources lists them.)
//   node scripts/gen-resources.mjs [path/to/CMS Import]
// Content is the live site's, word for word; the look is the design system's.
// Covers: scripts/fetch-resource-images.mjs (public/images/<collection>/).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { csv as readCsv, esc, longDate, splitList, altOf, icon, button, page as shell, heroBanner, legacyCard, listFields, relatedHead, hsField, hsHidden, hubspotForm, conversationForm, shareLinks } from './lib/cms.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.resolve(process.argv[2] ?? path.join(root, '../../CMS Import'));
const csv = (file) => readCsv(path.join(src, file));
const page = (o) => shell({ ...o, generator: 'gen-resources.mjs' });
const LIVE = 'https://texadasoftware.com';

const cats = Object.fromEntries(csv('categories.csv').map((c) => [c.Slug, c.Name]));

// Each collection: its URL folder, its name on the Resources cards and filter.
const KINDS = {
  news: { dir: 'news', label: 'News', type: 'news' },
  ebooks: { dir: 'ebooks', label: 'eBook', type: 'ebook' },
  'white-papers': { dir: 'white-papers', label: 'White paper', type: 'white-paper' },
  infographics: { dir: 'infographics', label: 'Infographic', type: 'infographic' },
  'case-studies': { dir: 'case-studies', label: 'Case Study', type: 'case-study' },
  webinars: { dir: 'webinar', label: 'Webinar', type: 'webinar' },
};

const load = (collection) => csv(`${collection}.csv`).map((r) => {
  const kind = KINDS[collection];
  const categories = splitList(r.Categories);
  return {
    collection, kind,
    slug: r.Slug,
    href: `/${kind.dir}/${r.Slug}`,
    name: r.Name,
    metaTitle: r['Meta Title'] || r.Name,
    description: r['Meta Description'],
    iso: r['Date Published'].slice(0, 10),
    date: longDate(r['Date Published']),
    categories,
    // Resources' Category filter: the collection, and Press Release for the
    // news items that have that category (as the live filter counts them).
    types: [kind.type, ...(categories.includes('press-release') ? ['press-release'] : [])],
    alt: altOf(r['Cover Image Alt']),
    img: `/images/${collection}/${r.Slug}`,
    r,
  };
}).sort((a, b) => b.iso.localeCompare(a.iso));

const news = load('news');
const ebooks = load('ebooks');
const papers = load('white-papers');
const infographics = load('infographics');
const cases = load('case-studies');
const webinars = load('webinars');
const resources = [...news, ...ebooks, ...papers, ...infographics].sort((a, b) => b.iso.localeCompare(a.iso));

// ---------------------------------------------------------------- shared parts

const pageHero = ({ tag, title, text, photo }) => `
      <!-- sg:start section=page-sections | name=Page Hero | class=.section.hero.is-hub | note=A hub's hero: photo, Glass Tag, title and line (no buttons: the Actions slot is empty). Variant Hub: as tall as the Page Hero Banner of the Blog, Resources and Case Studies hubs (half a screen), not the full screen. -->
      <section class="section is-dark hero is-hub" id="top" data-nav-theme="dark" data-hero data-component="Page Hero" data-variant="Hub">
        <img data-parallax="0.3" class="hero-photo is-active" src="/images/hero/${photo}.webp" srcset="/images/hero/${photo}-800.webp 800w, /images/hero/${photo}-1400.webp 1400w, /images/hero/${photo}.webp 2560w" sizes="100vw" alt="" width="2560" height="1440" fetchpriority="high" data-prop="Photo">
        <div class="hero-shade" aria-hidden="true"></div>
        <div class="s-wrapper">
          <div class="hero-copy">
            <div class="glass-tag" data-component="Glass Tag"><div class="body-xs is-one-line" data-prop="Text">${esc(tag)}</div></div>
            <div class="hero-text">
              <h1 class="d3" data-prop="Title">${esc(title)}</h1>
              <p class="body-m" data-prop="Text">${esc(text)}</p>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`;

// The card of a resource in a list. listInstance: the Finsweet list it is in
// ('' = none, e.g. related lists).
const resourceCard = (x, { heading = 'h3', listInstance = '', tag = true, date = false, more = '', summary = '', media = '' } = {}) => legacyCard({
  href: x.href, img: `${x.img}-800.webp`, alt: x.alt, name: x.name, heading,
  tag: tag ? x.kind.label : '',
  tagAttr: 'data-field="Collection name"',
  date: date ? { iso: x.iso, text: x.date } : null,
  summary, more, media,
  nameAttrs: listInstance ? ' fs-list-field="name"' : '',
  fields: listFields({ instance: listInstance, iso: x.iso, groups: { type: x.types, category: x.categories } }),
});

// Related, at the foot of a template: the items of `pool` that share the most
// tags with `self` (related-posts.ts picks; newest fill in).
const related = ({ self, pool, title, href, label, card = (x) => resourceCard(x) }) => `
      <!-- sg:start section=page-sections | name=Related | class=.related-posts | note=The 3 items that share the most tags with this one (newest first on a tie; the newest fill in when fewer share one). A Collection List, newest first, limit 30, the item itself filtered out, and the item's own tags in a nested list (data-related-current); related-posts.ts picks. -->
      <section class="section is-alt related-posts" data-component="Related Posts">
        <div class="s-wrapper">
          <div class="related-posts-w">
            ${relatedHead(title, href, label)}
            <div class="related-current" aria-hidden="true" data-related-current>${self.categories.map((c) => `<div data-field="Categories › Slug">${c}</div>`).join('')}</div>
            <div class="w-dyn-list">
              <div class="blog-list resources-list w-dyn-items" role="list" data-related-list data-related-count="3">
${pool.filter((x) => x !== self).map((x) => `                ${card(x)}`).join('\n')}
              </div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`;

const postHead = ({ back, backLabel, name, date, cover }) => `
      <!-- sg:start section=page-sections | name=Post Head | class=.post-head | note=A template's head: back to the hub, title, the date (when the live page shows one) and the cover (when it shows one). -->
      <section class="section post-head" data-component="Post Head">
        <div class="s-wrapper">
          <div class="post-head-w">
            <a class="post-back" href="${back}">${icon('arrow-left')}<div class="body-xs is-semibold post-back-text">${esc(backLabel)}</div></a>
            <h1 class="d2 post-title" data-field="Name">${esc(name)}</h1>
            ${date ? `<div class="body-s post-meta"><time datetime="${date.iso}" data-field="Date Published">${date.text}</time></div>` : ''}
            ${cover ? `<img class="post-cover" src="${cover.src}" alt="${esc(cover.alt)}" width="1600" height="800" fetchpriority="high" data-field="Cover Image">` : ''}
          </div>
        </div>
      </section>
      <!-- sg:end -->
`;

const sel = (label, name, options, attrs) => `<div class="form-field blog-filter">
                  <label class="label"><div class="body-xs is-one-line" data-label="true">${label}</div><div class="form-control" data-select="list"><select class="form-input is-select" name="${name}" ${attrs}>${options.map(([v, t, q]) => `<option value="${v}"${q !== undefined ? ` data-query-value="${q}"` : ''}>${esc(t)}</option>`).join('')}</select><div class="form-icon is-end"><div class="form-icon-size">${icon('caret-down')}</div></div></div></label>
                </div>`;

const SORT = [['date-desc', 'Newest first', ''], ['date-asc', 'Oldest first', 'oldest'], ['name-asc', 'Title, A to Z', 'title']];

const pagination = (instance, label) => `<nav class="blog-pagination" aria-label="${label}" fs-list-element="pagination-wrapper" fs-list-instance="${instance}">
                <a class="blog-page-step" href="#" fs-list-element="pagination-previous" fs-list-instance="${instance}" aria-label="Previous page">${icon('arrow-left')}<div class="body-xs is-semibold">Previous</div></a>
                <div class="blog-pages"><a class="blog-page" href="#" fs-list-element="page-button" fs-list-instance="${instance}"><div class="body-xs is-semibold">1</div></a><div class="blog-page-dots body-xs" fs-list-element="page-dots" fs-list-instance="${instance}">…</div></div>
                <a class="blog-page-step" href="#" fs-list-element="pagination-next" fs-list-instance="${instance}" aria-label="Next page"><div class="body-xs is-semibold">Next</div>${icon('arrow-right')}</a>
              </nav>`;

const empty = (instance) => `<div class="blog-empty" fs-list-element="empty" fs-list-instance="${instance}">
                <div class="blog-empty-icon">${icon('magnifying-glass')}</div>
                <div class="d5">No results found</div>
              </div>`;

// ---------------------------------------------------------------- Resources

// The live hub's lists, in its order. Videos (0 items) is left out.
const RES_TYPES = [['ebook', 'eBook'], ['infographic', 'Infographic'], ['news', 'News'], ['press-release', 'Press Release'], ['white-paper', 'White paper']];
const RES_TAGS = ['a-i-for-leaders', 'a-i-for-teams', 'dealer-digest-2024', 'dealer-digest-2025', 'dealership-growth', 'digitization-for-rental', 'industry-best-practices', 'industry-news', 'navigating-tariffs', 'rental-growth', 'rental-report-2024', 'rental-report-2025', 'service-optimization', 'technician-productivity', 'texada-news', 'thought-leadership'];
const RES_PER_PAGE = 12;

// One Collection List per collection; Finsweet combines them into the first
// (fs-list-combine), then filters, sorts and pages them as one.
const SOURCES = [['ebooks', ebooks], ['white-papers', papers], ['infographics', infographics]];

const resourcesHub = page({
  title: 'Resources - Texada Software | Equipment Growth Platform',
  description: '',
  body: `${heroBanner('Resources & News')}
      <!-- sg:start section=page-sections | name=Resources List | class=.blog-list-w | note=News, eBooks, White Papers and Infographics in one list: four Collection Lists, combined by Finsweet into the first (fs-list-combine), then searched, filtered by category (the collection, or Press Release) and tag, sorted and paged ${RES_PER_PAGE} at a time. The address keeps the choice: ?search=, ?type=, ?category=, ?sort=, ?page=. -->
      <section class="section blog-list-section" data-component="Resources List">
        <div class="s-wrapper">
          <div class="blog-list-w" data-list-query-top="resources">
            <form class="form blog-filters" action="#" aria-label="Filter resources" fs-list-element="filters" fs-list-instance="resources" data-list-query="resources">
              <div class="blog-filter-group">
                ${sel('Category', 'Category', [['', 'All Categories'], ...RES_TYPES], 'fs-list-field="type" data-query="type" data-query-applied')}
                ${sel('Tags', 'Tags', [['', 'All Tags'], ...RES_TAGS.map((c) => [c, cats[c]])], 'fs-list-field="category" data-query="category" data-query-applied data-multiple')}
                ${sel('Sort', 'Sort', SORT, 'fs-list-element="sort-trigger" fs-list-instance="resources" data-query="sort"')}
              </div>
              <div class="form-field blog-filter is-search">
                <label class="label"><div class="body-xs is-one-line" data-label="true">Search</div><div class="form-control"><input class="form-input is-icon-start" type="search" name="Search" placeholder="Search …" autocomplete="off" fs-list-field="name" data-query="search" data-query-applied><div class="form-icon"><div class="form-icon-size">${icon('magnifying-glass')}</div></div></div></label>
              </div>
            </form>
            <div class="blog-applied" data-list-applied="resources">
              <div class="body-xs blog-applied-label">Filtered by:</div>
              <div class="blog-applied-list" data-list-applied-list aria-live="polite"></div>
              <a class="blog-reset" href="#" data-query-clear="resources">${icon('arrow-counter-clockwise')}<div class="body-xs is-semibold blog-reset-text">Reset Your Search</div></a>
            </div>
            <div class="w-dyn-list blog-list-wrap" data-collection="News">
              <div class="blog-list resources-list w-dyn-items" role="list" fs-list-element="list" fs-list-instance="resources" fs-list-combine="${SOURCES.map(([c]) => `resources-${c}`).join(', ')}" fs-list-load="pagination" fs-list-duration="250" fs-list-itemsperpage="${RES_PER_PAGE}">
${news.map((x) => `                ${resourceCard(x, { heading: 'h2', listInstance: 'resources' })}`).join('\n')}
              </div>
              ${empty('resources')}
              ${pagination('resources', 'Pages of resources')}
            </div>
${SOURCES.map(([c, items]) => `            <div class="w-dyn-list list-source" data-collection="${KINDS[c].label}s">
              <div class="w-dyn-items" role="list" fs-list-element="list" fs-list-instance="resources-${c}">
${items.map((x) => `                ${resourceCard(x, { heading: 'h2', listInstance: `resources-${c}` })}`).join('\n')}
              </div>
            </div>`).join('\n')}
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
});

// ---------------------------------------------------------------- News

const NEWS_PER_LOAD = 9;
const newsHub = page({
  title: 'Texada Software News: Stay Updated on Company Insights',
  description: '',
  body: `${pageHero({ tag: 'What’s new', title: 'Texada News & Press Releases', text: 'Stay up to date with the latest news from Texada Software.', photo: 'yard' })}
      <!-- sg:start section=page-sections | name=News List | class=.blog-list-w | note=Every News item, newest first, ${NEWS_PER_LOAD} at a time with Load more (Finsweet List, fs-list-load="more" fs-list-duration="250"). Cards show the date and "Read more", as live. -->
      <section class="section blog-list-section" data-component="News List">
        <div class="s-wrapper">
          <div class="blog-list-w">
            <div class="w-dyn-list blog-list-wrap" data-collection="News">
              <div class="blog-list resources-list w-dyn-items" role="list" fs-list-element="list" fs-list-instance="news" fs-list-load="more" fs-list-duration="250" fs-list-itemsperpage="${NEWS_PER_LOAD}">
${news.map((x) => `                ${resourceCard(x, { heading: 'h2', tag: false, date: true, more: 'Read more' })}`).join('\n')}
              </div>
              <div class="list-more"><a class="button" href="#" fs-list-element="pagination-next" fs-list-instance="news"><div class="button-color w-variant-e13de0db-430f-b667-aee3-d545b7e6faea"><div class="button-size"><div class="button-content"><div data-prop="Button Label">Load more</div><div class="button-icon">${icon('arrow-down')}</div></div></div></div></a></div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
});

const newsPage = (n) => {
  const url = `${LIVE}/news/${n.slug}/`;
  const more = news.filter((x) => x !== n).slice(0, 3);
  const extra = (heading, field, html) => (html.trim() ? `<div class="post-extra" data-field="${field}"><h2 class="d5">${heading}</h2><div class="rich-text w-richtext">${html}</div></div>` : '');
  return page({
    title: n.metaTitle,
    description: n.description,
    body: `${postHead({ back: '/news', backLabel: 'All news', name: n.name, date: { iso: n.iso, text: n.date } })}
      <!-- sg:start section=page-sections | name=News Body | class=.post-layout | note=News template: the item's Post Body, then About Texada and Media Contact (rich text fields, each hidden when empty), with More News (the 3 newest, as live) and share links beside it. -->
      <section class="section post-body-section" data-component="News Body">
        <div class="s-wrapper">
          <div class="post-layout">
            <aside class="post-aside">
              <nav class="post-more" aria-labelledby="more-news-title">
                <div class="label-text post-aside-label" id="more-news-title">More News</div>
                <div class="w-dyn-list"><ul class="post-more-list w-dyn-items" role="list">
${more.map((x) => `                  <li class="w-dyn-item" role="listitem"><a class="post-more-link" href="${x.href}"><div class="body-s is-semibold" data-field="Name">${esc(x.name)}</div><time class="body-xs post-more-date" datetime="${x.iso}" data-field="Date Published">${x.date}</time></a></li>`).join('\n')}
                </ul></div>
              </nav>
              ${shareLinks(url)}
            </aside>
            <div class="post-article">
              <article class="rich-text w-richtext" id="post-body" data-field="Post Body">
${n.r['Post Body']}
              </article>
              ${extra('About Texada', 'About Texada', n.r['About Texada'])}
              ${extra('Media Contact', 'Media Contact', n.r['Media Contact'])}
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
${related({ self: n, pool: resources, title: 'Related Resources', href: '/resources', label: 'View All Resources' })}`,
  });
};

// ---------------------------------------------------------------- Case Studies

const casesHub = page({
  title: 'Case Studies - Texada Software | Equipment Growth Platform',
  description: '',
  body: `${heroBanner('Case Studies')}
      <!-- sg:start section=page-sections | name=Case Study List | class=.blog-list-w | note=Every Case Study, newest first. No filters (the live hub has none). -->
      <section class="section blog-list-section" data-component="Case Study List">
        <div class="s-wrapper">
          <div class="blog-list-w">
            <div class="w-dyn-list" data-collection="Case Studies">
              <div class="blog-list resources-list w-dyn-items" role="list">
${cases.map((x) => `                ${resourceCard(x, { heading: 'h2' })}`).join('\n')}
              </div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
});

const casePage = (c) => {
  const url = `${LIVE}/case-studies/${c.slug}/`;
  return page({
    title: c.metaTitle,
    description: c.description,
    body: `${postHead({ back: '/case-studies', backLabel: 'All case studies', name: c.name, cover: { src: `${c.img}.webp`, alt: c.alt } })}
      <!-- sg:start section=page-sections | name=Post Body | class=.post-layout | note=Case Study template: as the Blog Post's (Table of Contents, "Continue the Conversation", share links, the Rich Text). -->
      <section class="section post-body-section" data-component="Post Body">
        <div class="s-wrapper">
          <div class="post-layout">
            <aside class="post-aside">
              <nav class="post-toc" aria-label="Table of Contents" data-toc="#post-body">
                <div class="label-text post-aside-label">Table of Contents</div>
                <ol class="post-toc-list" data-toc-list></ol>
              </nav>
              ${conversationForm()}
              ${shareLinks(url, 'Share the Case Study:')}
            </aside>
            <article class="rich-text w-richtext" id="post-body" data-field="Post Body">
${c.r['Post Body']}
            </article>
          </div>
        </div>
      </section>
      <!-- sg:end -->
${related({ self: c, pool: cases, title: 'Related Case Study', href: '/case-studies', label: 'View All Case Studies' })}`,
  });
};

// ---------------------------------------------------------------- Webinars

const youtubeId = (u) => (u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || [])[1];

const webinarsHub = page({
  title: 'Explore Texada Software\'s Webinars for Industry Insights',
  description: '',
  body: `${pageHero({ tag: 'Texada Webinars', title: 'Get Equipped for Success with Texada Webinars', text: 'Stay on top of the latest insight for equipment business management with Texada webinars available on-demand.', photo: 'counter' })}
      <!-- sg:start section=page-sections | name=Webinar List | class=.webinar-list-w | note=Webinars hub: every Webinar, newest first, two a row on a dark section (as live). A card is a Legacy Resources Card with the 16:9 webinar art (media Is Video), the summary and "Watch now". -->
      <section class="section is-dark webinar-list-section" data-nav-theme="dark" data-component="Webinar List">
        <div class="s-wrapper">
          <div class="webinar-list-w">
            <div class="section-head" data-component="Section Head"><div class="section-head-text"><div class="section-head-title"><h2 class="d2" data-prop="Title">On-Demand Webinars</h2></div></div></div>
            <div class="w-dyn-list" data-collection="Webinars">
              <div class="blog-list resources-list webinar-list w-dyn-items" role="list">
${webinars.map((x) => `                ${resourceCard(x, { tag: false, summary: x.r.Summary, more: 'Watch now', media: 'is-video' })}`).join('\n')}
              </div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
});

// The webinar form's fields as the live page shows them (HubSpot form
// 9837e13e…; its three role and timing questions are not shown live).
const webinarFields = () => [
  `<div class="form-row">${hsField('0-1/firstname', 'First name*', { auto: 'given-name' })}${hsField('0-1/lastname', 'Last name*', { auto: 'family-name' })}</div>`,
  hsField('0-1/email', 'Email*', { type: 'email', auto: 'email' }),
  hsField('0-1/phone', 'Phone number', { type: 'tel', required: false, auto: 'tel' }),
  hsField('0-1/company', 'Company Name*', { auto: 'organization' }),
];

const webinarPage = (w) => {
  const id = youtubeId(w.r['Video URL']);
  const more = webinars.filter((x) => x !== w).slice(0, 4);
  return page({
    title: w.metaTitle,
    description: w.description,
    body: `
      <!-- sg:start section=page-sections | name=Webinar Head | class=.webinar-head | note=Webinar template, dark as live: the Eyebrow, the title, the recording (a Video element bound to Video URL) and the summary beside it. -->
      <section class="section is-dark webinar-head" id="top" data-nav-theme="dark" data-hero data-component="Webinar Head">
        <div class="s-wrapper">
          <div class="webinar-head-w">
            <a class="post-back" href="/webinars">${icon('arrow-left')}<div class="body-xs is-semibold post-back-text">All webinars</div></a>
            <div class="webinar-title">
              <div class="tag"><div class="label-text" data-field="Eyebrow">${esc(w.r.Eyebrow || 'Webinar')}</div></div>
              <h1 class="d2" data-field="Name">${esc(w.name)}</h1>
            </div>
            <div class="webinar-media">
              ${id ? `<div class="webinar-video w-video w-embed" data-field="Video URL"><iframe class="embedly-embed" src="https://www.youtube.com/embed/${id}?rel=0" title="${esc(w.name)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>` : `<img class="webinar-cover" src="${w.img}.webp" alt="${esc(w.alt)}" width="1600" height="900" data-field="Cover Image">`}
              <div class="webinar-summary">
                <p class="body-l" data-field="Summary">${esc(w.r.Summary)}</p>
                ${w.r.Body.trim() ? `<div class="rich-text w-richtext" data-field="Body">${w.r.Body}</div>` : ''}
              </div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->

      <!-- sg:start section=page-sections | name=Webinar Follow-up | class=.webinar-follow | note=Webinar template: "Continue the Conversation" (the item's HubSpot Form ID) and More Webinars (the 4 newest others). -->
      <section class="section is-dark webinar-follow" data-nav-theme="dark" data-component="Webinar Follow-up">
        <div class="s-wrapper">
          <div class="webinar-follow-w">
            ${hubspotForm({ id: 'webinar-form-title', formId: w.r['HubSpot Form ID'], heading: w.r['Form Heading'] || 'Continue the Conversation', submit: 'Submit', headingTag: 'h2', headingClass: 'd4', fields: webinarFields() })}
            <div class="webinar-more">
              <h2 class="d4">More Webinars:</h2>
              <div class="w-dyn-list"><div class="webinar-more-list w-dyn-items" role="list">
${more.map((x) => `                <div class="w-dyn-item" role="listitem"><a class="webinar-more-item" href="${x.href}"><h3 class="d6" data-field="Name">${esc(x.name)}</h3><p class="body-s webinar-more-text" data-field="Summary">${esc(x.r.Summary)}</p><div class="webinar-more-link"><div class="body-s is-semibold">Watch now</div>${icon('arrow-right')}</div></a></div>`).join('\n')}
              </div></div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
  });
};


// ---------------------------------------------------------------- eBooks and White Papers (gated)

// The form's heading, button label and thank-you page, and a Page Heading
// where the page's title differs from the Name, are CMS fields. The fields
// are one set for every item; hubspot-form.ts fits them to each HubSpot form
// on load (which are required, phone or not, the company property, hidden
// fields), since the forms differ.
const gatedFields = () => [
  `<div class="form-row">${hsField('0-1/firstname', 'First Name*', { auto: 'given-name', role: 'firstname' })}${hsField('0-1/lastname', 'Last Name*', { auto: 'family-name', role: 'lastname' })}</div>`,
  hsField('0-1/email', 'Email*', { type: 'email', auto: 'email', role: 'email' }),
  hsField('0-1/phone', 'Phone number', { type: 'tel', required: false, auto: 'tel', role: 'phone' }),
  hsField('0-1/company', 'Company Name*', { auto: 'organization', role: 'company' }),
  hsHidden('0-1/form_submit_type', 'Download - eBook'),
];

const gatedPage = (x) => {
  return page({
    title: x.metaTitle,
    description: x.description,
    body: `
      <!-- sg:start section=page-sections | name=Gated Resource | class=.gated-head | note=eBook and White Paper templates, dark as live: the Eyebrow, the title, the Preview Image, the Intro and Highlights (rich text, each hidden when empty) and the item's own HubSpot form (HubSpot Form ID; its fields fitted to that form on load by hubspot-form.ts; button label and thank-you page are CMS fields). After a send, HubSpot's thank-you page opens; the resource goes out by email. -->
      <section class="section is-dark gated-head" id="top" data-nav-theme="dark" data-hero data-component="Gated Resource">
        <div class="s-wrapper">
          <div class="gated-w">
            <a class="post-back" href="/resources">${icon('arrow-left')}<div class="body-xs is-semibold post-back-text">All resources</div></a>
            <div class="gated-title">
              <div class="tag"><div class="label-text" data-field="Eyebrow">${esc(x.r.Eyebrow)}</div></div>
              <h1 class="d2" data-field="Page Heading, else Name">${esc(x.r['Page Heading'] || x.name)}</h1>
            </div>
            <div class="gated-layout">
              <img class="gated-preview" src="${x.img}-preview.webp" srcset="${x.img}-preview-800.webp 800w, ${x.img}-preview.webp 1545w" sizes="(max-width: 767px) 70vw, 30vw" alt="${esc(altOf(x.r['Preview Image Alt']))}" width="1545" height="2000" data-field="Preview Image">
              <div class="gated-copy">
                ${x.r.Intro.trim() ? `<div class="rich-text w-richtext" data-field="Intro">${x.r.Intro}</div>` : ''}
                ${x.r.Highlights.trim() ? `<div class="rich-text w-richtext gated-highlights" data-field="Highlights">${x.r.Highlights}</div>` : ''}
              </div>
              ${hubspotForm({ id: 'gated-form-title', formId: x.r['HubSpot Form ID'], heading: x.r['Form Heading'], submit: x.r['Form Button Label'] || 'Submit', redirect: x.r['Thank-you Page'], adapt: true, done: 'Thank you, your resource is on its way to your inbox!', headingTag: 'h2', headingClass: 'd5', fields: gatedFields() })}
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
${related({ self: x, pool: resources, title: 'Related Resources', href: '/resources', label: 'View All Resources' })}`,
  });
};

// ---------------------------------------------------------------- Infographics

const infographicPage = (x) => {
  const file = x.r['Download File'];
  return page({
    title: x.metaTitle,
    description: x.description,
    body: `
      <!-- sg:start section=page-sections | name=Infographic | class=.infographic-head | note=Infographic template, dark as live: the title and Summary, the PDF (Download File, a File field) in the browser's own viewer, and a link to download it. Not gated. -->
      <section class="section is-dark infographic-head" id="top" data-nav-theme="dark" data-hero data-component="Infographic">
        <div class="s-wrapper">
          <div class="gated-w">
            <a class="post-back" href="/resources">${icon('arrow-left')}<div class="body-xs is-semibold post-back-text">All resources</div></a>
            <div class="infographic-layout">
              <div class="infographic-copy">
                <div class="tag"><div class="label-text">Infographic</div></div>
                <h1 class="d3" data-field="Name">${esc(x.name)}</h1>
                <p class="body-m infographic-text" data-field="Summary">${esc(x.r.Summary)}</p>
                ${button(file, 'Download this Infographic', { iconName: 'download-simple', attrs: ' target="_blank" rel="noopener" data-field="Download File"' })}
              </div>
              <div class="infographic-view">
                <img class="infographic-poster" src="${x.img}.webp" alt="" width="1600" height="800" loading="lazy">
                <iframe class="infographic-frame" src="${file}#view=FitH" title="${esc(x.name)} (PDF)" loading="lazy" data-field="Download File, in an Embed"></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
${related({ self: x, pool: resources, title: 'Related Resources', href: '/resources', label: 'View All Resources' })}`,
  });
};

// ---------------------------------------------------------------- write

const write = (dir, html) => {
  fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, dir, 'index.html'), html);
};
const clear = (dir) => {
  const d = path.join(root, dir);
  if (fs.existsSync(d)) fs.rmSync(d, { recursive: true });
};
['resources', 'news', 'case-studies', 'webinars', 'webinar', 'ebooks', 'white-papers', 'infographics'].forEach(clear);
write('resources', resourcesHub);
write('news', newsHub);
news.forEach((n) => write(`news/${n.slug}`, newsPage(n)));
write('case-studies', casesHub);
cases.forEach((c) => write(`case-studies/${c.slug}`, casePage(c)));
write('webinars', webinarsHub);
webinars.forEach((w) => write(`webinar/${w.slug}`, webinarPage(w)));
[...ebooks, ...papers].forEach((x) => write(`${x.kind.dir}/${x.slug}`, gatedPage(x)));
infographics.forEach((x) => write(`infographics/${x.slug}`, infographicPage(x)));
console.log(`resources: ${resources.length} items; news ${news.length}, case studies ${cases.length}, webinars ${webinars.length}, ebooks ${ebooks.length}, white papers ${papers.length}, infographics ${infographics.length}`);
