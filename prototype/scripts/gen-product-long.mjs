// Template 3, the long product pages, as live: the text word for word from
// docs/content/product-long.json. The prototype holds the master (/crm-core)
// and the most different page (/cat-texada); the other five are built in
// Webflow from the same file. Run: node scripts/gen-product-long.mjs
// (--all writes every page in the file, to test).
//
// Parts, all existing unless marked new (approved 2026-12-15):
//   Page Hero with Picture, with Button 2 that can open a tour (new, A)
//   Feature Rows (head: Title) of Text Feature Rows (tag, rich text, points,
//     buttons, a picture or a tour picture)
//   Tabs on the Dark Panel with Tab Panels, Text Only look (new, B)
//   Intro Text, with Show Video (new, C) and an Anchor ID
//   Text Cards with Tag (new, D), Text Card with Button and Points (new, D)
//   Logo Strip (picked logos), Testimonials, Thank You Awards, Form Section
//   Tour Popup with this page's Storylane tours
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const { pages } = JSON.parse(readFileSync(resolve(root, '../docs/content/product-long.json'), 'utf8'));
const KEEP = ['/crm-core/', '/cat-texada/'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const href = (h) => (h.startsWith('/') && h.length > 1 ? h.replace(/\/$/, '') : h);
const rich = (h) => h.replace(/href="(\/[^"]+)\/"/g, 'href="$1"');
const SECONDARY = ' w-variant-e13de0db-430f-b667-aee3-d545b7e6faea';
const SMALL = ' w-variant-59642798-b49d-486d-53fd-1f7e1042710d';

const inner = (label, size = '') => `<div class="button-color{C}"><div class="button-size${size}"><div class="button-content"><div data-prop="Button Label">${esc(label)}</div></div></div></div>`;
const button = (b, { secondary = false, size = '' } = {}) => {
  const body = inner(b.label, size).replace('{C}', secondary ? SECONDARY : '');
  if (b.tour) return `<button class="button" type="button" data-tour-open="${b.tour}" data-tour-name="${esc(b.label)}">${body}</button>`;
  return `<a class="button" href="${esc(href(b.href))}"${b.newTab ? ' target="_blank" rel="noopener"' : ''}>${body}</a>`;
};
const tag = (t, prop = 'Tag') => (t ? `<div class="tag"><div class="label-text" data-prop="${prop}">${esc(t)}</div></div>` : '');

let sgDone = new Set();
const sg = (name, cls, note) => { if (sgDone.has(name)) return ['', '']; sgDone.add(name); return [`      <!-- sg:start section=page-sections | name=${name} | class=${cls} | note=${note} -->\n`, '\n      <!-- sg:end -->']; };

function hero(p) {
  const h = p.hero;
  const [a, z] = h.button2 ? sg('Page Hero with Picture: Two Buttons', '.hero-actions', 'Long product pages: Page Hero with Picture with Show Button 2 (the outline button). Button 2 opens a product tour when Button 2 Tour is set, else goes to its link.') : ['', ''];
  return `
${a}      <section class="section is-dark hero is-drawing is-wide" id="top" data-nav-theme="dark" data-hero data-component="Page Hero with Picture">
        <img class="hero-photo is-active" src="${h.photo}" alt="" width="1440" height="585" fetchpriority="high" data-prop="Photo">${h.darken ? '\n        <div class="hero-shade is-even" data-prop="Darken Photo"></div>' : ''}${h.h1Note ? `\n        <!-- ${esc(h.h1Note)} -->` : ''}
        <div class="s-wrapper">
          <div class="hero-split is-wide">
            <div class="hero-copy">${h.tag ? `
              <div class="glass-tag"><div class="body-xs" data-prop="Tag">${esc(h.tag)}</div></div>` : ''}
              <div class="hero-text"><h1 class="d3" data-prop="Title">${esc(h.title)}</h1>${h.text ? `<p class="body-s" data-prop="Text">${esc(h.text)}</p>` : ''}</div>
              <div class="hero-actions">${button(h.button)}${h.button2 ? button(h.button2, { secondary: true }) : ''}</div>
            </div>${h.picture ? `
            <div class="hero-drawing-w is-wide"><img class="hero-drawing" src="${h.picture}" alt="${esc(h.pictureAlt || '')}" width="788" height="509" data-prop="Picture"></div>` : ''}
          </div>
        </div>
      </section>${z}`;
}

let pointNo = 0;
const points = (list, level = 3) => `
              <div class="feature-accordion" data-faq>${list.map((pt) => {
  pointNo += 1;
  return `
                <div class="faq-item is-small" data-faq-item data-component="Small Accordion Item">
                  <div class="faq-q" role="heading" aria-level="${level + 1}"><button class="faq-toggle is-small" type="button" aria-expanded="false" aria-controls="point-${pointNo}" data-faq-toggle><div class="body-s is-semibold" data-prop="Title">${esc(pt.title)}</div><div class="faq-icon" aria-hidden="true"><div class="faq-icon-bar"></div><div class="faq-icon-bar is-v"></div></div></button></div>
                  <div class="faq-panel" id="point-${pointNo}" data-faq-panel><div class="faq-panel-clip"><div class="faq-panel-inner is-small"><p class="body-s is-regular" data-prop="Text">${pt.text}</p></div></div></div>
                </div>`;
}).join('')}
              </div>`;

function row(r, level) {
  const reverse = r.media === 'left' ? ' is-reverse' : '';
  const H = `h${level}`;
  const actions = r.button || r.button2 ? `<div class="feature-row-actions">${r.button ? button(r.button) : ''}${r.button2 ? button(r.button2, { secondary: true }) : ''}</div>` : '';
  const media = r.tour
    ? `<div class="feature-visual is-plain"><button class="feature-visual-tour${r.tour.tall ? ' is-portrait' : ''}" type="button" aria-label="${esc(r.tour.label)}" data-tour-open="${r.tour.id}"><img class="feature-visual-tour-img" src="${r.tour.picture}" alt="" width="${r.tour.w}" height="${r.tour.h}" loading="lazy" data-prop="Picture"></button></div>`
    : r.photo ? `<div class="feature-visual"><img class="feature-visual-photo" src="${r.picture}" alt="${esc(r.alt || '')}" width="${r.w}" height="${r.h}" loading="lazy" data-prop="Picture"></div>`
    : `<div class="feature-visual is-plain${r.logo ? ' is-logo' : ''}"><img class="feature-visual-cutout" src="${r.picture}" alt="${esc(r.alt || '')}" width="${r.w}" height="${r.h}" loading="lazy" data-prop="Picture"></div>`;
  return `${r.note ? `\n            <!-- ${esc(r.note)} -->` : ''}
            <div class="feature-row${r.points ? ' is-top' : ''}${reverse}" data-component="Text Feature Row">
              <div class="feature-row-copy">${r.tag ? `
              ${tag(r.tag)}` : ''}
              <div class="feature-row-text"><${H} class="d3" data-prop="Title">${esc(r.title)}</${H}><div class="card-text body-m" data-prop="Text">${rich(r.html)}</div>${r.points ? points(r.points, level) : ''}</div>${actions}
              </div>
              ${media}
            </div>`;
}

function rows(s) {
  const level = s.title ? 3 : 2;
  return `
      <section class="section${s.tinted ? ' is-alt' : ''}"${s.id ? ` id="${s.id}"` : ''} data-component="Feature Rows">
        <div class="s-wrapper">
          <div class="feature-rows">${s.title ? `
            <div class="section-head is-center" data-component="Section Head"><div class="section-head-text"><div class="section-head-title">${s.eyebrow ? `<h2 class="d2" data-prop="Title">${esc(s.title)}</h2><div class="section-rule" data-prop="Show Line"></div>` : `<h2 class="d2" data-prop="Title">${esc(s.title)}</h2>`}</div></div></div>` : ''}${s.rows.map((r) => row(r, level)).join('')}
          </div>
        </div>
      </section>`;
}

function tabs(s, p) {
  const id = (t) => `${p.slug}-${slugify(t.label)}`;
  const [a, z] = s.textOnly ? sg('Tabs: Text Only Panels', '.tab-panel.is-text-only', 'Long product pages: Tabs on the Dark Panel whose White Tab Panels have the Text Only look: title and rich text across the panel, no picture.') : ['', ''];
  return `
${a}      <section class="section is-dark compare-panel" data-component="Tabs">
        <div class="s-wrapper">
          <div class="tabs-w" data-tabs>
            <div class="section-head is-center" data-component="Section Head">
              <div class="section-head-text"><div class="section-head-title"><h2 class="d2" data-prop="Title">${esc(s.title)}</h2></div></div>
            </div>
            <div class="pill-tabs-w"><div class="pill-tabs" role="tablist" aria-label="${esc(s.title)}">${s.tabs.map((t, i) => `<button class="pill-tab${i ? '' : ' is-active'}" type="button" role="tab" id="tab-${id(t)}" aria-selected="${!i}" aria-controls="${id(t)}" tabindex="${i ? -1 : 0}" data-tab data-component="Pill Tab"><div class="pill-tab-fill" data-tab-fill></div><div class="body-m is-semibold is-one-line" data-prop="Label">${esc(t.label)}</div></button>`).join('')}</div></div>
            <div class="tab-panels">${s.tabs.map((t, i) => `
              <div class="tab-panel is-white${s.textOnly ? ' is-text-only' : ''}${i ? '' : ' is-active'}" role="tabpanel" id="${id(t)}" aria-labelledby="tab-${id(t)}"${i ? ' inert="true"' : ''} data-tab-panel data-component="Tab Panel">
                <div class="tab-panel-copy"><h3 class="d3" data-prop="Title">${esc(t.title)}</h3><div class="card-text body-m" data-prop="Text">${rich(t.html)}</div></div>${s.textOnly ? '' : `
                <div class="tab-panel-visual"><img class="tab-panel-photo" src="${t.picture}" alt="${esc(t.alt || '')}" loading="lazy" data-prop="Photo"></div>`}
              </div>`).join('')}
            </div>
          </div>
        </div>
      </section>${z}`;
}

function intro(s) {
  const [a, z] = s.picture ? sg('Intro Text: Picture', '.intro-picture', 'Long product pages: Intro Text with Show Picture (a picture under the text) and Show Text Below (a second text under the picture), here in its Dark look.') : s.video ? sg('Intro Text: Video', '.intro-video', 'Long product pages: Intro Text with Show Video: a wide 16:9 YouTube video under the heading and text (Video Address).') : ['', ''];
  return `
${a}${s.note ? `      <!-- ${esc(s.note)} -->\n` : ''}      <section class="section ${s.dark ? (s.noYellow ? 'is-dark compare-panel is-blue' : 'is-dark compare-panel') : 'is-alt'}"${s.id ? ` id="${s.id}"` : ''}${s.dark ? ' data-nav-theme="dark"' : ''} data-component="Intro Text">
        <div class="s-wrapper">
          <div class="section-head is-center" data-component="Section Head">${s.tag ? `
            ${tag(s.tag)}` : ''}
            <div class="section-head-text">${s.title ? `<div class="section-head-title"><h2 class="d2" data-prop="Heading">${esc(s.title)}</h2></div>` : ''}<div class="section-head-intro"><div class="card-text body-l is-intro${s.dark ? ' is-light' : ''}" data-prop="Text">${rich(s.html)}</div></div></div>
          </div>${s.picture ? `
          <div class="intro-video intro-picture" data-prop="Show Picture"><img class="intro-picture-img" src="${s.picture.src}" alt="${esc(s.picture.alt)}" width="${s.picture.w}" height="${s.picture.h}" loading="lazy" data-prop="Picture"></div>` : ''}${s.after ? `
          <div class="section-head is-center intro-after" data-prop="Show Text Below"><div class="section-head-intro"><div class="card-text body-l is-intro${s.dark ? ' is-light' : ''}" data-prop="Text Below">${rich(s.after)}</div></div></div>` : ''}${s.video ? `
          <div class="intro-video" data-prop="Show Video"><div class="webinar-video w-video w-embed" data-prop="Video Address"><iframe src="https://www.youtube.com/embed/${s.video.youtube}?rel=0" title="${esc(s.video.title)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div></div>` : ''}
        </div>
      </section>${z}`;
}

function cards(s) {
  const named = s.tag ? 'Text Cards: Tag' : s.cards.some((c) => c.points) ? 'Text Cards: Points' : s.cards.some((c) => c.button) ? 'Text Cards: Buttons' : null;
  const [a, z] = named ? sg(named, '.badge-card', {
    'Text Cards: Tag': 'Long product pages: Text Cards with Show Tag, a tag above the heading.',
    'Text Cards: Points': 'Long product pages: Text Card with Show Points, a slot of Small Accordion Items under the card text.',
    'Text Cards: Buttons': 'Long product pages: Text Card with Show Button, a small button at the foot of the card.',
  }[named]) : ['', ''];
  const level = s.title ? 3 : 2;
  const head = s.title ? `
            <div class="section-head is-center is-wide" data-component="Section Head">${s.tag ? tag(s.tag, 'Chip') : ''}<div class="section-head-text"><div class="section-head-title"><h2 class="d2" data-prop="Heading">${esc(s.title)}</h2></div>${s.html ? `<div class="section-head-intro"><div class="card-text body-l is-intro${s.dark ? ' is-light' : ''}" data-prop="Text">${rich(s.html)}</div></div>` : s.text ? `<div class="section-head-intro"><p class="body-l" data-prop="Text">${esc(s.text)}</p></div>` : ''}</div></div>` : '';
  return `
${a}      <section class="section${s.tinted ? ' is-alt' : ''}${s.dark ? ' is-dark' : ''}"${s.id ? ` id="${s.id}"` : ''}${s.dark ? ' data-nav-theme="dark"' : ''} data-component="Text Cards">
        <div class="s-wrapper">
          <div class="text-cards-w">${head}
            <div class="badge-cards ${s.columns === 2 ? 'is-two' : 'is-three'}">${s.cards.map((c, i) => `
              <div class="badge-card${c.button ? ' has-button' : ''}${s.dark ? ' is-dark' : ''}" data-component="Text Card">${s.icons ? `<div class="badge-icon"><div class="icon"><i class="icon-glyph ph ${s.icons[i]}" aria-hidden="true">&nbsp;</i></div></div>` : ''}<h${level} class="d4" data-prop="Title">${esc(c.title)}</h${level}><div class="card-text body-m" data-prop="Text">${rich(c.html)}</div>${c.points ? points(c.points, level + 1) : ''}${c.button ? `<div class="badge-card-actions" data-prop="Show Button">${button(c.button, { size: SMALL })}</div>` : ''}</div>`).join('')}
            </div>
          </div>
        </div>
      </section>${z}`;
}

// Logos as in Customer Logos (the CMS), in the live page's order.
const LOGOS = {
  'united-rentals': ['United Rentals', 284, 75, 'Normal'], 'holt-cat': ['Holt Cat', 300, 75, 'Smaller'], 'william-adams-cat': ['William Adams Cat', 300, 75, 'Smaller'],
  cooper: ['Cooper Equipment Rentals', 300, 67, 'Normal'], 'robertson-rent-all': ['Robertson Rent-All', 1000, 250, 'Normal'], 'blanchard-cat': ['Blanchard Cat', 300, 75, 'Smaller'],
  'milton-cat': ['Milton Cat', 299, 75, 'Smaller'], 'milton-rents': ['Milton Rents', 300, 62, 'Normal'], arnold: ['Arnold Machinery Company', 192, 75, 'Larger'], 'wc-tractor': ['WC Tractor', 114, 75, 'Normal'],
};
const logos = (s) => `
      <section class="section logo-strip" data-component="Logo Strip" data-logo-strip>
        <div class="s-wrapper">
          <div class="logo-strip-inner">
            <div class="logo-strip-label"><div class="body-xs is-one-line" data-prop="Label">${esc(s.label)}</div></div>
            <div class="logo-strip-window" data-logo-window>
              <div class="logo-strip-move" data-logo-track>
                <div class="logo-strip-list-w w-dyn-list" data-collection="Customer Logos">
                  <div class="logo-strip-list w-dyn-items" role="list">${s.logos.map((k) => { const [alt, w, h, size] = LOGOS[k]; return `
                    <div class="logo-strip-item w-dyn-item" role="listitem" data-logo data-size="${size}" data-field="Size"><img class="logo-strip-logo" src="/images/logos/${k}.svg" alt="${esc(alt)}" width="${w}" height="${h}" data-field="Logo"></div>`; }).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>`;

const quote = () => `
      <section class="section" data-component="Testimonials">
        <div class="s-wrapper">
          <div class="section is-dark quotes" data-quotes>
            <div class="quotes-bgs w-dyn-list" data-collection="Testimonials" aria-hidden="true"><div class="quotes-bgs-list w-dyn-items" role="list"><div class="quotes-bg-item w-dyn-item is-active" role="listitem" data-quote-bg>${['', ' is-blur-1', ' is-blur-2', ' is-blur-3', ' is-blur-4'].map((b) => `<img class="quotes-bg${b}" src="/images/home/quotes-bg-1.webp" alt="" width="1594" height="906" loading="lazy" data-field="Background">`).join('')}</div></div></div>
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

const AWARDS = {
  iso: ['/images/onboarding/iso-27001.webp', 'This Image represents the logo of prescient security', 642, 697],
  soc: ['/images/onboarding/soc-2.webp', '', 574, 684],
  capterra: ['/images/thank-you/award-capterra.webp', 'This Image represents the logo of capterra', 300, 200],
  'software-advice': ['/images/thank-you/award-software-advice.webp', 'This Image represents the logo of Software advice', 300, 200],
  g2: ['/images/thank-you/award-g2.webp', 'This image shows the trust and reviews from G2 Crowd for Rental equpment software', 300, 200],
  crozdesk: ['/images/thank-you/award-crozdesk.webp', 'This Image represents the logo of quality choice', 300, 200],
};
const awards = (s) => `
      <section class="section is-alt" data-component="Thank You Awards">
        <div class="s-wrapper">
          <div class="affiliations">
            <div class="section-head is-center" data-component="Section Head"><div class="section-head-text"><div class="section-head-title"><h2 class="d2" data-prop="Heading">${esc(s.title)}</h2></div></div></div>
            <div class="trust-logos" role="list">${s.order.map((k) => { const [src, alt, w, h] = AWARDS[k]; return `<div class="trust-logo-item" role="listitem"><div class="affiliation-logo-box is-large"><img class="affiliation-logo is-large" src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></div></div>`; }).join('')}
            </div>
          </div>
        </div>
      </section>`;

// Template 1's Form Section, with this page's HubSpot form.
const formTemplate = readFileSync(resolve(root, 'branded-texada/index.html'), 'utf8').match(/      <section class="section compare-panel" data-component="Form Section">[\s\S]*?\n      <\/section>/)[0];
const form = (s) => '\n' + formTemplate
  .replace(/(data-prop="Title">)[^<]*/, `$1${esc(s.title)}`)
  .replace(/(<div class="body-m is-regular is-rich is-form-text" data-prop="Text">)[\s\S]*?(<\/div>)/, (m, a, b) => `${a}${s.textHtml ? rich(s.textHtml) : s.text ? `<p>${esc(s.text)}</p>` : ''}${b}`)
  .replace(/data-hubspot-form="4914482\/[^"]+"/, `data-hubspot-form="4914482/${s.form}"`)
  // No Department: the field stays, hidden, and Company Name takes the row
  // (Product Form's No Department look, from Template 4).
  .replace('class="form-row is-company"', s.department ? 'class="form-row is-company"' : 'class="form-row is-company is-one"')
  .replace('class="form-field is-department"', s.department ? 'class="form-field is-department"' : 'class="form-field is-department is-hidden"')
  .replace(/(<select class="form-input is-select" name="department") required="required"/, (m, a) => (s.department ? m : a));

const tourPopup = (p) => !p.tours.length ? '' : `
<!-- Tour Popup with this page's Storylane tours (Tour Embeds in its slot in Webflow). -->
<div class="tour-popup is-picture" role="dialog" aria-modal="true" aria-labelledby="tour-popup-title" data-tour data-component="Tour Popup">
  <div class="tour-popup-backdrop is-picture" data-tour-close></div>
  <div class="tour-popup-card is-picture" data-tour-card>
    <h2 class="sr-only" id="tour-popup-title" data-tour-title>Product tour</h2>
    <button class="tour-popup-close" type="button" aria-label="Close the tour" data-tour-close><div class="icon w-variant-d9b45e0b-d9ad-95e4-d5c6-8074032e905f"><i class="icon-glyph ph ph-x" aria-hidden="true">&nbsp;</i></div></button>
    ${p.tours.map((t) => `<div class="tour-popup-frame" data-tour-frame="${t.id}"><div class="tour-popup-embed${t.tall ? ' is-portrait' : ''}"><iframe class="tour-popup-iframe" data-src="${t.url}" title="${esc(t.title)}" allow="fullscreen" loading="lazy"></iframe></div></div>`).join('')}
  </div>
</div>`;

const KIND = { rows, tabs, intro, cards, logos, quote, awards, form };

for (const p of pages) {
  if (!KEEP.includes(p.path) && !process.argv.includes('--all')) continue;
  pointNo = 0;
  const body = p.sections.map((s) => KIND[s.type](s, p)).join('\n');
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
<!-- GENERATED by scripts/gen-product-long.mjs from docs/content/product-long.json: edit those, not this file. -->
<div class="g-page-w">
  <a class="skip-link" href="#main">Skip to content</a>

  <!-- @include partials/nav.html -->

  <div class="g-main-w">
    <main class="g-main" id="main">
${hero(p)}
${body}
    </main>

    <!-- @include partials/footer.html -->
  </div>
</div>${tourPopup(p)}
</body>
</html>
`;
  mkdirSync(resolve(root, p.slug), { recursive: true });
  writeFileSync(resolve(root, p.slug, 'index.html'), html);
  console.log(`wrote ${p.slug}`);
}
