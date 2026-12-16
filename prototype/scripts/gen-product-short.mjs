// Template 2, the short product pages, as live: the text word for word from
// docs/content/product-short.json. The prototype holds the master
// (/equipment-monitoring) and the most different page (/spe); the other four
// are built in Webflow from the same file. Run: node scripts/gen-product-short.mjs
// (--all writes all six, to test).
//
// Parts: Page Hero (photo only), Intro Text (new: a centred Section Head with
// rich text), Feature Rows of Text Feature Rows (Template 1's rich text row,
// with a Tag and a Photo, or a Video), Tabs with rich text panels, Text Cards,
// Testimonials, Form Section, Resources with picked cards.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const { pages } = JSON.parse(readFileSync(resolve(root, '../docs/content/product-short.json'), 'utf8'));
const KEEP = ['/equipment-monitoring/', '/spe/'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const unp = (h) => h.replace(/^<p>([\s\S]*)<\/p>$/, '$1');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const href = (h) => (h.startsWith('/') && h.length > 1 ? h.replace(/\/$/, '') : h);
const rich = (h) => h.replace(/href="(\/[^"]+)\/"/g, 'href="$1"');

const button = (b) => `<a class="button" href="${esc(href(b.href))}"><div class="button-color"><div class="button-size"><div class="button-content"><div data-prop="Button Label">${esc(b.label)}</div></div></div></div></a>`;
const tag = (t) => (t ? `<div class="tag"><div class="label-text" data-prop="Tag">${esc(t)}</div></div>` : '');

function hero(p) {
  const h = p.hero;
  return `
      <section class="section is-dark hero is-drawing is-wide" id="top" data-nav-theme="dark" data-hero data-component="Page Hero">
        <img class="hero-photo is-active is-product" src="${h.photo}" alt="" width="1920" height="500" fetchpriority="high" data-prop="Photo">
        <div class="s-wrapper">
          <div class="hero-split is-wide">
            <div class="hero-copy">
              <div class="glass-tag"><div class="body-xs" data-prop="Tag">${esc(h.tag)}</div></div>
              <div class="hero-text"><h1 class="d3" data-prop="Title">${esc(h.title)}</h1>${h.text ? `<p class="body-s" data-prop="Text">${unp(rich(h.text))}</p>` : ''}</div>${h.button ? `
              <div class="hero-actions">${button(h.button)}</div>` : ''}
            </div>
          </div>
        </div>
      </section>`;
}

let introNo = 0;
function intro(s) {
  introNo += 1;
  const first = introNo === 1;
  return `
${first ? '      <!-- sg:start section=page-sections | name=Intro Text | class=.section-head.is-center | note=Short product pages: a centred paragraph of rich text (links, bold) on the tinted band, with an optional Tag and Heading above it. -->\n' : ''}      <section class="section is-alt" data-component="Intro Text">
        <div class="s-wrapper">
          <div class="section-head is-center" data-component="Section Head">${s.tag ? `
            ${tag(s.tag)}` : ''}
            <div class="section-head-text">${s.title ? `<div class="section-head-title"><h2 class="d2" data-prop="Title">${esc(s.title)}</h2></div>` : ''}<div class="section-head-intro"><div class="card-text body-l is-intro" data-prop="Text">${rich(s.html)}</div></div></div>
          </div>
        </div>
      </section>${first ? '\n      <!-- sg:end -->' : ''}`;
}

let pointNo = 0;
function row(r, i) {
  const reverse = r.media === 'left' ? ' is-reverse' : '';
  // A long text (more than 8 points) keeps its picture beside it: top, sticky.
  const sticky = (r.html.match(/<li>/g) || []).length > 8;
  const points = r.points ? `
              <div class="feature-accordion" data-faq>${r.points.map((pt) => {
    pointNo += 1;
    return `
                <div class="faq-item is-small" data-faq-item data-component="Small Accordion Item">
                  <div class="faq-q" role="heading" aria-level="3"><button class="faq-toggle is-small" type="button" aria-expanded="false" aria-controls="point-${pointNo}" data-faq-toggle><div class="body-s is-semibold" data-prop="Title">${esc(pt.title)}</div><div class="faq-icon" aria-hidden="true"><div class="faq-icon-bar"></div><div class="faq-icon-bar is-v"></div></div></button></div>
                  <div class="faq-panel" id="point-${pointNo}" data-faq-panel><div class="faq-panel-clip"><div class="faq-panel-inner is-small"><p class="body-s is-regular" data-prop="Text">${pt.text}</p></div></div></div>
                </div>`;
  }).join('')}
              </div>` : '';
  const media = r.video
    ? `<div class="feature-visual is-video"><div class="webinar-video w-video w-embed" data-prop="Video"><iframe src="https://www.youtube.com/embed/${r.video.youtube}?rel=0" title="${esc(r.video.title)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div></div>`
    : `<div class="feature-visual${sticky ? ' is-sticky' : ''}"><img class="feature-visual-photo" src="${r.picture}" alt="${esc(r.alt && !r.alt.startsWith('#') ? r.alt : '')}" loading="lazy" data-prop="Picture"></div>`;
  return `
          <div class="feature-row${r.points || sticky ? " is-top" : ""}${reverse}" data-component="Text Feature Row">
            <div class="feature-row-copy">
              ${tag(r.tag)}
              <div class="feature-row-text"><h2 class="d3" data-prop="Title">${esc(r.title)}</h2>${r.html ? `<div class="card-text body-m" data-prop="Text">${rich(r.html)}</div>` : ''}${points}</div>
            </div>
            ${media}
          </div>`;
}

function rows(s) {
  return `
      <section class="section" data-component="Feature Rows">
        <div class="s-wrapper">
          <div class="feature-rows">${s.rows.map(row).join('')}
          </div>
        </div>
      </section>`;
}

function tabs(s, p) {
  const id = (t) => `${p.slug}-${slugify(t.label)}`;
  return `
      <!-- sg:start section=page-sections | name=Tabs with Rich Text | class=.tab-panel | note=Tabs whose panels hold a title, rich text (lists, bold, links) and a picture: the short product pages. -->
      <section class="section is-dark compare-panel" data-component="Tabs">
        <div class="s-wrapper">
          <div class="tabs-w" data-tabs>
            <div class="section-head is-center" data-component="Section Head">
              <div class="section-head-text"><div class="section-head-title"><h2 class="d2" data-prop="Title">${esc(s.title)}</h2></div></div>
            </div>
            <div class="pill-tabs-w"><div class="pill-tabs" role="tablist" aria-label="${esc(s.title)}">${s.tabs.map((t, i) => `<button class="pill-tab${i ? '' : ' is-active'}" type="button" role="tab" id="tab-${id(t)}" aria-selected="${!i}" aria-controls="${id(t)}" tabindex="${i ? -1 : 0}" data-tab data-component="Pill Tab"><div class="pill-tab-fill" data-tab-fill></div><div class="body-m is-semibold is-one-line" data-prop="Label">${esc(t.label)}</div></button>`).join('')}</div></div>
            <div class="tab-panels">${s.tabs.map((t, i) => `
              <div class="tab-panel is-white${i ? '' : ' is-active'}" role="tabpanel" id="${id(t)}" aria-labelledby="tab-${id(t)}"${i ? ' inert="true"' : ''} data-tab-panel data-component="Tab Panel">
                <div class="tab-panel-copy"><h3 class="d3" data-prop="Title">${esc(t.title)}</h3><div class="card-text body-m" data-prop="Text">${rich(t.html)}</div></div>
                <div class="tab-panel-visual"><img class="tab-panel-photo" src="${t.picture}" alt="${esc(t.alt)}" loading="lazy" data-prop="Photo"></div>
              </div>`).join('')}
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->`;
}

const cards = (s) => `
      <section class="section" data-component="Text Cards">
        <div class="s-wrapper">
          <div class="text-cards-w">
            <div class="section-head is-center is-wide" data-component="Section Head"><div class="section-head-text"><div class="section-head-title"><h2 class="d2" data-prop="Title">${esc(s.title)}</h2></div></div></div>
            <div class="badge-cards is-two">${s.cards.map((c) => `
              <div class="badge-card" data-component="Text Card"><h3 class="d4" data-prop="Title">${esc(c.title)}</h3><div class="card-text body-m" data-prop="Text">${rich(c.html)}</div></div>`).join('')}
            </div>
          </div>
        </div>
      </section>`;

// The CMS's own words for the quote (Testimonials, Tim Brakefield).
const quote = () => `
      <section class="section" data-component="Testimonials">
        <div class="s-wrapper">
          <div class="section is-dark quotes" data-quotes>
            <div class="quotes-bgs w-dyn-list" data-collection="Testimonials" aria-hidden="true"><div class="quotes-bgs-list w-dyn-items" role="list"><div class="quotes-bg-item w-dyn-item is-active" role="listitem" data-quote-bg><img class="quotes-bg" src="/images/home/quotes-bg-1.webp" alt="" width="1594" height="906" loading="lazy" data-field="Background"><img class="quotes-bg is-blur-1" src="/images/home/quotes-bg-1.webp" alt="" width="1594" height="906" loading="lazy" data-field="Background"><img class="quotes-bg is-blur-2" src="/images/home/quotes-bg-1.webp" alt="" width="1594" height="906" loading="lazy" data-field="Background"><img class="quotes-bg is-blur-3" src="/images/home/quotes-bg-1.webp" alt="" width="1594" height="906" loading="lazy" data-field="Background"><img class="quotes-bg is-blur-4" src="/images/home/quotes-bg-1.webp" alt="" width="1594" height="906" loading="lazy" data-field="Background"></div></div></div>
            <div class="quotes-shade"></div>
            <div class="w-dyn-list" data-collection="Testimonials"><div class="quotes-picks w-dyn-items" role="list" aria-label="Customers"><div class="w-dyn-item" role="listitem"><button class="quote-pick is-active" type="button" aria-pressed="true" aria-label="Quote from Tim Brakefield" data-quote-pick><div class="quote-pick-photo"><img class="quote-pick-img" src="/images/home/avatar-tim-brakefield.webp" alt="" width="132" height="132" data-field="Photo"></div><div class="quote-pick-ring"></div></button></div></div></div>
            <div class="w-dyn-list" data-collection="Testimonials">
              <div class="quotes-list w-dyn-items" role="list">
                  <div class="quote-item w-dyn-item is-active" role="listitem" data-quote><figure class="quote">
                    <div class="quote-body"><img class="quote-mark" src="/images/home/quote-mark.svg" alt="" width="99" height="79"><blockquote class="quote-text"><p class="d3" data-field="Quote">“One of the things I love about Texada is any kind of report that I’ve ever had to put together myself, Texada will spit it out. Texada is worth its weight in gold, to be able to do that.”</p></blockquote><figcaption class="quote-who"><div class="body-m is-semibold" data-field="Name">Tim Brakefield</div><div class="quote-where"><div class="body-l" data-field="Company">Southside Lifts &amp; Rentals</div></div></figcaption></div>
                  </figure></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;

// Template 1's Form Section, the same HubSpot form as the live pages.
const formTemplate = readFileSync(resolve(root, 'texada-vs-point-of-rental/index.html'), 'utf8').match(/      <!-- sg:start section=page-sections \| name=Form Section[\s\S]*?<!-- sg:end -->\n/)[0]
  .replace(/^ *<!-- sg:(start|end)[^\n]*\n/gm, '');
const form = (s) => '\n' + formTemplate
  .replace(/(data-prop="Title">)[^<]*/, `$1${esc(s.title)}`)
  .replace(/(<div class="body-m is-regular is-rich is-form-text" data-prop="Text">)[\s\S]*?(<\/div>)/, (m, a, b) => `${a}${s.text ? `<p>${esc(s.text)}</p>` : ''}${b}`)
  .trimEnd();

// Resource cards: each picks one CMS item; the card shows the item's own
// name, category and picture.
const CMS = {
  '/case-studies/customer-stories-southside-case-study/': ['Case Study', 'How the Right Solution Leveled-Up Southside Lifts & Rentals', '/images/case-studies/customer-stories-southside-case-study.webp', ' is-right'],
  '/webinar/mastering-rental-fleet-mix-webinar/': ['Webinar', 'Mastering the Art of Your Rental Fleet Mix', '/images/webinars/mastering-rental-fleet-mix-webinar.webp'],
  '/webinar/how-ai-is-impacting-the-rental-industry-today-tomorrow-and-beyond/': ['Webinar', 'How AI is Impacting the Rental Industry Today, Tomorrow, and Beyond', '/images/webinars/how-ai-is-impacting-the-rental-industry-today-tomorrow-and-beyond.webp'],
  '/webinar/realistic-expectations-where-the-real-return-lies-in-crm/': ['Webinar', 'Realistic Expectations & Where the Real Return Lies in CRM', '/images/webinars/realistic-expectations-where-the-real-return-lies-in-crm.webp'],
  '/ebooks/dealer-digest-2024/': ['E-book', '2024 Dealer Digest', '/images/ebooks/dealer-digest-2024.webp'],
  '/infographics/unmask-the-minute-thieves-at-your-dealership/': ['Infographic', 'Unmask the Minute Thieves at Your Dealership', '/images/infographics/unmask-the-minute-thieves-at-your-dealership.webp'],
};
function resources(s) {
  const list = s.cards.map((c) => {
    const m = CMS[c.href];
    if (!m) return `
                <!-- Not in the CMS: "${c.title}" (${c.href}). Waits for the owner. -->`;
    return `
                <div class="w-dyn-item" role="listitem"><a class="resource-card" href="${href(c.href)}"><img class="resource-card-img${m[3] || ''}" src="${m[2]}" alt="" loading="lazy" data-field="Cover Image"><div class="resource-card-shade"></div><div class="resource-card-foot"><div class="tag is-light"><div class="label-text" data-field="Category">${m[0]}</div></div><h3 class="d4" data-field="Name">${esc(m[1])}</h3></div></a></div>`;
  }).join('');
  return `
      <!-- sg:start section=page-sections | name=Resources Four | class=.resources-list.is-four | note=Resources with four picked cards in a row and no button: the short product pages. -->
      <section class="section is-alt" data-component="Resources">
        <div class="s-wrapper">
          <div class="resources-w">
            <div class="resources-head">
              <div class="section-head" data-component="Section Head">
                <div class="section-head-text"><div class="section-head-title"><h2 class="d2" data-prop="Title">${esc(s.title)}</h2></div></div>
              </div>
            </div>
            <div class="w-dyn-list">
              <div class="resources-list is-four w-dyn-items" role="list">${list}
              </div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->`;
}

const KIND = { intro, rows, tabs, cards, quote, form, resources };

for (const p of pages) {
  if (!KEEP.includes(p.path) && !process.argv.includes('--all')) continue;
  introNo = 0; pointNo = 0;
  const body = p.sections.map((s) => KIND[s.type](s, p)).join('\n');
  const last = p.sections.at(-1)?.type;
  const html = `<!doctype html>
<html lang="en" class="is-loading">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">${p.noindex ? '\n<!-- Live site: hidden from Google (pages.json). In Webflow: Page settings › Sitemap indexing off, and noindex. -->' : ''}
<title>${esc(p.seoTitle)}</title>
<meta name="description" content="${esc(p.description)}">
<!-- @include partials/head.html -->
<script type="module" src="/src/main.ts"></script>
</head>
<body>
<!-- GENERATED by scripts/gen-product-short.mjs from docs/content/product-short.json: edit those, not this file. -->
<div class="g-page-w">
  <a class="skip-link" href="#main">Skip to content</a>

  <!-- @include partials/nav.html -->

  <div class="g-main-w">
    <main class="g-main" id="main"${['resources', 'intro'].includes(last) ? ' data-footer="top-space"' : ''}>
${hero(p)}
${body}
    </main>

    <!-- @include partials/footer.html -->
  </div>
</div>
</body>
</html>
`;
  mkdirSync(resolve(root, p.slug), { recursive: true });
  writeFileSync(resolve(root, p.slug, 'index.html'), html);
  console.log(`wrote ${p.slug}`);
}
