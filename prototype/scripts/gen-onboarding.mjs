// The customer onboarding pages (Texada Academy), as live, word for word,
// from content/onboarding.json. Two templates: the start page and the lesson,
// whose panel holds tabs, text with pictures or videos, a list that opens,
// links, or the team.
//   node scripts/gen-onboarding.mjs               the example pages below
//   node scripts/gen-onboarding.mjs --all <folder> every page, into a folder of
//     its own (for checking; pictures not yet in the repo come from live)
// Pictures: scripts/fetch-onboarding-images.mjs writes public/images/onboarding/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const { programs, pages } = JSON.parse(readFileSync(resolve(root, 'content/onboarding.json'), 'utf8'));
const sizesFile = resolve(root, 'public/images/onboarding/sizes.json');
const sizes = existsSync(sizesFile) ? JSON.parse(readFileSync(sizesFile, 'utf8')) : {};

export const EXAMPLES = [
  '/service-rental-financials-onboarding', // start page
  '/service-management-onboarding/servicelink/features', // lesson, tabs: the master page
  '/service-management-onboarding/servicelink', // text and a video
  '/service-management-onboarding/service-introduction/structure', // a list that opens
  '/service-rental-financials-onboarding/tools', // links to the next lessons
  '/service-management-onboarding/team', // team
];

// The start pages' film, from the live site (32 MB, so not in the repo). Once
// the file is in Webflow's assets: that address.
const START_VIDEO = 'https://texadasoftware.com/wp-content/uploads/2024/08/Training-Hub-Rotating-Hero-2.mp4';

const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const icon = (n) => `<div class="icon"><i class="icon-glyph ph ph-${n}" aria-hidden="true">&nbsp;</i></div>`;
const button = (text, href, { secondary, before, after, small } = {}) => `<a class="button" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''} data-component="C | Button"><div class="button-color${secondary ? ' w-variant-e13de0db-430f-b667-aee3-d545b7e6faea' : ''}"><div class="button-size${small ? ' w-variant-59642798-b49d-486d-53fd-1f7e1042710d' : ''}"><div class="button-content${small ? ' is-small' : ''}">${before ? `<div class="button-icon">${icon(before)}</div>` : ''}<div data-prop="Label">${esc(text)}</div>${after ? `<div class="button-icon">${icon(after)}</div>` : ''}</div></div></div></a>`;

// A live address → the file in the repo, if it has been fetched.
const local = (url) => sizes[url];
const img = (i, cls, sizesAttr = '(max-width: 991px) 90vw, 35em') => {
  const l = local(i.full) ?? local(i.src);
  const alt = esc(i.alt ?? '');
  if (!l) return `<img class="${cls}" src="${esc(i.full ?? i.src)}" alt="${alt}"${i.w ? ` width="${i.w}" height="${i.h}"` : ''} loading="lazy" data-prop="Image">`;
  const set = l.small ? ` srcset="${l.small} 800w, ${l.file} ${l.w}w" sizes="${sizesAttr}"` : '';
  return `<img class="${cls}" src="${l.file}"${set} alt="${alt}" width="${l.w}" height="${l.h}" loading="lazy" data-prop="Image">`;
};
const big = (i) => (local(i.full) ?? local(i.src))?.file ?? i.full ?? i.src;
const picture = (i, slide) => {
  const isFile = !i.link || /\/uploads\//.test(i.link);
  const cls = `lesson-picture${slide ? ' is-slide' : ''}`;
  if (!isFile) return `<a class="${cls}" href="${esc(i.link)}"${/^https?:/.test(i.link) ? ' target="_blank" rel="noopener"' : ''}${i.alt ? '' : ' aria-label="Open the linked page"'} data-component="Lesson Picture">${img(i, 'lesson-picture-image')}</a>`;
  if (!i.link && !slide) return `<div class="${cls}" data-component="Lesson Picture">${img(i, 'lesson-picture-image')}</div>`;
  return `<button class="${cls} is-zoom" type="button" data-zoom-open="${esc(big(i))}" aria-label="${esc(i.alt ? `Enlarge picture: ${i.alt}` : 'Enlarge picture')}" data-component="Lesson Picture">${img(i, 'lesson-picture-image')}<div class="lesson-picture-icon">${icon('magnifying-glass-plus')}</div></button>`;
};
const slider = (c) => c.items.length < 2 ? picture(c.items[0], true) : `<div class="picture-slider" role="group" aria-label="Pictures" data-picture-slider data-component="Picture Slider">
  <div class="picture-slider-track" data-picture-track data-slot="Pictures">${c.items.map((i) => `<div class="picture-slide">${picture({ ...i, alt: i.alt || i.title }, true)}${i.caption ? `<div class="body-s text-secondary" data-prop="Caption">${esc(i.caption)}</div>` : ''}</div>`).join('')}</div>
  <div class="picture-slider-controls"><button class="picture-slider-arrow" type="button" aria-label="Previous picture" data-picture-prev>${icon('arrow-left')}</button><div class="picture-slider-dots" aria-hidden="true" data-picture-dots></div><button class="picture-slider-arrow" type="button" aria-label="Next picture" data-picture-next>${icon('arrow-right')}</button></div>
  <div class="sr-only" aria-live="polite" data-picture-status></div>
</div>`;
const video = (v, title) => {
  const id = v.url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1];
  const src = id ? `https://www.youtube.com/embed/${id}?rel=0&amp;enablejsapi=1` : esc(v.url);
  return `<div class="webinar-video w-video w-embed" data-component="Lesson Video"><iframe class="embedly-embed" src="${src}" title="${esc(title)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen data-prop="Video"></iframe></div>`;
};
const richText = (html) => `<div class="rich-text is-lesson" data-prop="Text">${html.replace(/<img [^>]*src="([^"]+)"[^>]*>/g, (all, u) => (local(u) ? all.replace(u, local(u).file) : all)).replace(/ target="_blank"/g, '').replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"')}</div>`;

let ids = 0, level = 3; // a list without a title of its own: its items come right under the page's title
const accordion = (a) => `<div class="faq-list" data-faq data-slot="Items">${a.items.map((q) => { const id = `item-${++ids}`; return `<div class="faq-item is-small is-dark" data-faq-item data-component="FAQ Item">
  <div class="faq-q" role="heading" aria-level="${level}"><button class="faq-toggle is-small is-dark" type="button" aria-expanded="false" aria-controls="${id}" data-faq-toggle><div class="body-m is-semibold" data-prop="Question">${esc(q.title)}</div><div class="faq-icon is-dark" aria-hidden="true"><div class="faq-icon-bar"></div><div class="faq-icon-bar is-v"></div></div></button></div>
  <div class="faq-panel" id="${id}" data-faq-panel><div class="faq-panel-clip"><div class="faq-panel-inner is-small is-dark">${q.items.map((i) => part(i, q.title)).join('')}</div></div></div>
</div>`; }).join('')}</div>`;

const team = (s) => `<div class="team-grid" role="list" data-slot="People">${s.items.map((slide) => {
  const all = slide.flatMap((b) => (b.items ? b.items : [b])), photo = all.find((i) => i.k === 'image'), text = all.find((i) => i.k === 'text').html;
  const [, name, role] = text.match(/<h5>(?:<strong>)?(.*?)(?:<\/strong>)?<\/h5>\s*<p>(.*?)<\/p>/s);
  return `<div class="team-card" role="listitem" data-component="Team Card">${img(photo, 'team-card-photo', '(max-width: 767px) 45vw, (max-width: 991px) 30vw, 14em')}<div class="team-card-text"><h3 class="d6" data-prop="Name">${name}</h3><div class="body-s text-secondary" data-prop="Role">${role}</div></div></div>`;
}).join('')}</div>`;

// Live's icons in a list of text → Phosphor's. svg = the gear on the one list that has it.
const ICONS = { 'fas fa-search': 'magnifying-glass', 'fas fa-user': 'user', svg: 'gear', 'fas fa-plus-square': 'plus-square' };
const part = (i, title) => {
  if (i.k === 'box' && i.items.length > 1 && i.items.every((b) => b.k === 'button')) return `<div class="lesson-links" data-slot="Links">${i.items.map((b) => part(b)).join('')}</div>`;
  if (i.k === 'box') return i.items.map((x) => part(x, title)).join('\n');
  if (i.k === 'heading') return `<h2 class="d5" data-prop="Title">${esc(i.text)}</h2>`;
  if (i.k === 'text') return richText(i.html);
  if (i.k === 'image') return i.caption ? `<div class="picture-slide">${picture(i)}<div class="body-s text-secondary" data-prop="Caption">${esc(i.caption)}</div></div>` : picture(i);
  if (i.k === 'carousel') return slider(i);
  if (i.k === 'video') return video(i, title);
  if (i.k === 'accordion') return accordion(i);
  if (i.k === 'iconlist') return `<ul class="lesson-icon-list">${i.items.map((x) => `<li class="lesson-icon-item"><div class="lesson-icon">${icon(ICONS[x.icon.trim()] ?? 'check')}</div><div class="body-m is-regular">${esc(x.text)}</div></li>`).join('')}</ul>`;
  if (i.k === 'button') return button(i.text, i.href);
  if (i.k === 'slides') return team(i);
  throw new Error(`no part for ${i.k}`);
};

// A panel's content → one or two columns, in live's order. Two groups on live
// are two columns; a longer row is split before its first picture or video.
const isMedia = (i) => (i.k === 'box' ? i.items.some(isMedia) : ['image', 'video', 'carousel', 'accordion'].includes(i.k));
const columns = (items) => {
  let g = items;
  while (g.length === 1 && g[0].k === 'box') g = g[0].items;
  if (!g.some(isMedia)) return [g];
  if (g.length === 1) return [g];
  if (g.length === 2) return [[g[0]], [g[1]]];
  const media = g.filter(isMedia), rest = g.filter((i) => !isMedia(i));
  return rest.length ? [rest, media] : [media];
};
const column = (g, title) => `<div class="lesson-column">${g.map((i) => part(i, title)).join('\n')}</div>`;
const panel = (items, title, attrs = '') => {
  const c = columns(items);
  return `<div class="lesson-panel${c.length < 2 ? ' is-one' : ''}${/aria-labelledby="tab-1"/.test(attrs) ? ' is-active' : ''}"${attrs} data-component="Lesson Panel">${c.map((g) => column(g, title)).join('\n')}</div>`;
};
const hasSlides = (i) => i.k === 'slides' || (i.items && !Array.isArray(i.items[0]) && i.k === 'box' && i.items.some(hasSlides));
const teamPanel = (box) => {
  let g = box.items; while (g.length === 1) g = g[0].items;
  return `<div class="lesson-panel is-one"><div class="team-groups">${g.map((b) => `<div class="team-group" data-component="Team Group">${part(b)}</div>`).join('')}</div></div>`;
};

const here = (href, path) => (href === path ? ' w--current" aria-current="page' : '');
// The Academy's navbar: the site's own (partials/nav.html, run by nav.ts, so
// the pill, the white bar and the two-step menu are the same), without the
// strip, and with the course and its lessons in place of the menus.
const isLong = (c) => c.items.reduce((t, i) => t + 1 + (i.items?.length ?? 0), 0) > 10 && c.items.length > 1;
const caret = `<div class="nav-link-caret" data-nav-caret>${icon('caret-down')}</div>`;
const header = (p, path, full) => `<div class="g-nav-w" data-component="Academy Nav" data-nav${full ? ' data-lesson-menu' : ''}>
    <div class="nav-overlay" data-nav-overlay data-nav-part aria-hidden="true"></div>
    <div class="section nav-head is-dark is-academy" data-nav-head>
      <div class="nav-row" data-nav-part>
        <div class="nav-fill" data-nav-part aria-hidden="true"></div>
        <nav class="nav-bar" aria-label="Main" data-nav-part data-nav-bar>
          <div class="nav-glass is-blur" data-nav-part aria-hidden="true"></div>
          <a class="nav-logo is-academy" href="/" aria-label="Texada home"><img class="nav-logo-image" src="/images/academy-logo-on-dark.svg" alt="" width="1500" height="384" data-nav-part><img class="nav-logo-image is-dark-logo" src="/images/academy-logo-on-light.svg" alt="" width="1500" height="384" data-nav-part></a>${full ? `
          <div class="nav-links">
            <button class="nav-link body-s" type="button" aria-expanded="false" aria-controls="nav-menu-lessons" data-nav-trigger="lessons"><div data-prop="Course">${esc(p.course)}</div>${caret}</button>
          </div>
          <div class="nav-actions">
            <div class="nav-action">${button(p.home.text, p.home.href, { small: true })}</div>
            <button class="nav-burger" type="button" aria-expanded="false" aria-controls="nav-panel" aria-label="Menu" data-nav-burger><div class="nav-burger-icon" data-nav-burger-icon="true">${icon('list')}</div><div class="nav-burger-icon is-close" data-nav-burger-icon="true">${icon('x')}</div></button>
          </div>` : ''}
        </nav>
        <div class="nav-panel" id="nav-panel" data-nav-panel data-lenis-prevent="true">${full ? `
          <nav class="nav-menu" id="nav-menu-lessons" aria-label="Lessons" data-nav-menu="lessons">
            <div class="academy-menu-name d5" data-prop="Course">${esc(p.course)}</div>
            <div class="academy-menu-columns">
${p.menu.map((c) => `              <div class="academy-menu-column"><button class="nav-menu-title d6" type="button" aria-expanded="false" data-nav-accordion><div data-prop="Title">${esc(c.title)}</div>${caret}</button><div class="nav-menu-label academy-menu-label"><div class="body-s is-regular" data-prop="Title">${esc(c.title)}</div></div><div class="nav-menu-body" data-nav-body><div class="academy-menu-list${isLong(c) ? ' is-split' : ''}">${c.items.map((i) => `<div class="academy-menu-group">${menuLink(i, path)}${(i.items ?? []).map((s) => menuLink(s, path, true)).join('')}</div>`).join('')}</div></div></div>`).join('\n')}
            </div>
          </nav>
        ` : ''}</div>
      </div>
    </div>
  </div>`;
const ext = (h) => (/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '');
const menuLink = (i, path, sub) => `<a class="academy-menu-link${sub ? ' is-sub' : ''}${here(i.href, path)}" href="${esc(i.href)}"${ext(i.href)}><div class="body-s">${esc(i.text)}</div></a>`;
const footLink = (i, path, sub) => (i.href ? `<a class="footer-link${sub ? ' is-sub' : ''}${here(i.href, path)}" href="${esc(i.href)}"${ext(i.href)} data-component="Footer | Link"><div class="body-s is-regular" data-prop="Label">${esc(i.text)}</div></a>` : `<div class="body-s">${esc(i.text)}</div>`);
const DOT = '<div class="footer-muted" aria-hidden="true"><div class="body-xs is-one-line">·</div></div>';
// "Website by: Brand Vision", as it stands in the site's own footer.
const credit = readFileSync(resolve(root, 'partials/footer.html'), 'utf8').match(/<div class="footer-muted"><div class="body-xs is-one-line">Website by:.*?<\/a>/)[0];
const footer = (p, path) => `<div class="g-footer-w is-top-space" data-component="Academy Footer">
      <footer class="g-footer">
        <div class="section is-dark footer-card">
          <div class="footer-glow" aria-hidden="true"></div>
          <div class="s-wrapper footer-w">
            <div class="footer-top"><img class="academy-logo is-large" src="/images/academy-logo-on-dark.svg" alt="Texada Academy" width="1500" height="384" loading="lazy"></div>
            <div class="lesson-directory">
              <h2 class="d4" data-prop="Title">${esc(p.directory)}</h2>
              <nav class="footer-columns is-lessons" aria-label="${esc(p.directory)}">
${p.columns.map((c, n) => `                <div class="footer-column${n === 1 ? ' is-middle' : ''}${c.reduce((t, i) => t + 1 + (i.items?.length ?? 0), 0) > 10 && c.length > 1 ? ' is-split' : ''}">${c.map((i) => `<div class="lesson-group">${footLink(i, path)}${(i.items ?? []).map((s) => footLink(s, path, true)).join('')}</div>`).join('')}</div>`).join('\n')}
              </nav>
            </div>
            <div class="footer-base"><div class="footer-legal">${p.legal.map((l) => (l.href ? `<a class="footer-link" href="${esc(l.href)}"${ext(l.href)}><div class="body-xs is-one-line">${esc(l.text)}</div></a>` : `<div class="footer-muted"><div class="body-xs is-one-line">${esc(l.text)}</div></div>`)).join(DOT)}${DOT}<div class="footer-credit">${credit}</div></div><div class="footer-badges"><div class="footer-muted"><div class="body-xs is-one-line">${p.iso}</div></div><img class="footer-badge" src="/images/onboarding/iso-27001.webp" alt="" width="${sizes.iso?.w ?? 1}" height="${sizes.iso?.h ?? 1}" loading="lazy"><img class="footer-badge" src="/images/onboarding/soc-2.webp" alt="" width="${sizes.soc?.w ?? 1}" height="${sizes.soc?.h ?? 1}" loading="lazy"></div></div>
          </div>
        </div>
      </footer>
    </div>`;

const zoom = `<div class="tour-popup is-picture" role="dialog" aria-modal="true" aria-label="Picture" data-zoom data-component="Picture Popup">
  <div class="tour-popup-backdrop is-picture"></div>
  <div class="tour-popup-card is-picture">
    <button class="tour-popup-close" type="button" aria-label="Close the picture" data-zoom-close><div class="icon w-variant-d9b45e0b-d9ad-95e4-d5c6-8074032e905f"><i class="icon-glyph ph ph-x" aria-hidden="true">&nbsp;</i></div></button>
    <div class="picture-popup-stage" data-zoom-stage><img class="picture-popup-image is-active" alt=""></div>
    <div class="picture-popup-controls" data-zoom-controls><button class="picture-slider-arrow" type="button" aria-label="Previous picture" data-zoom-prev>${icon('arrow-left')}</button><div class="picture-popup-thumbs" role="group" aria-label="Pictures" data-zoom-thumbs><button class="picture-popup-thumb is-active" type="button" aria-label="Picture"><img class="picture-popup-thumb-image" alt=""></button></div><button class="picture-slider-arrow" type="button" aria-label="Next picture" data-zoom-next>${icon('arrow-right')}</button></div>
    <div class="sr-only" aria-live="polite" data-zoom-status></div>
  </div>
</div>`;

const labelled = new Set();
const lesson = (pg, p) => {
  const out = pg.main.find((i) => i.k === 'box' && i.items.some((x) => x.k === 'box')), after = pg.main.filter((i) => i !== out && i.k !== 'divider');
  const back = out.items.find((i) => i.k === 'button' && /back/i.test(i.text)), next = out.items.find((i) => i.k === 'button' && /next/i.test(i.text));
  const body = out.items.find((i) => i.k === 'box').items;
  const title = body[0].text, rest = body.slice(1), tabs = rest.find((i) => i.k === 'tabs');
  let main;
  if (tabs) main = `<div class="lesson-tabs" data-tabs data-lesson-tabs data-component="Lesson Tabs">
              <div class="pill-tabs is-lesson" role="tablist" aria-label="${esc(title)}">${tabs.items.map((t, i) => `<button class="pill-tab is-lesson${i ? '' : ' is-active'}" type="button" role="tab" id="tab-${i + 1}" aria-controls="panel-${i + 1}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''} data-tab><div class="body-s" data-prop="Label">${esc(t.title)}</div></button>`).join('')}</div>
              <div class="lesson-panels" data-slot="Panels">
${tabs.items.map((t, i) => panel(t.items, t.title, ` role="tabpanel" id="panel-${i + 1}" aria-labelledby="tab-${i + 1}" data-tab-panel`)).join('\n')}
              </div>
            </div>`;
  else if (rest.some(hasSlides)) main = teamPanel(rest[0]);
  else {
    const intro = rest.length > 1 && rest[0].k === 'text' && rest[1].k === 'box' ? rest.shift() : null;
    main = `${intro ? `<div class="lesson-intro">${richText(intro.html)}</div>` : ''}${panel(rest, title)}`;
  }
  // The style guide's specimen: one block per kind of lesson, on the first page that has it.
  const kind = tabs ? ['Lesson Tabs', '.lesson-tabs', 'Texada Academy lesson with tabs: the title, a row of tabs, and a panel per tab with text, pictures, a video or an accordion. Back and Next at the end.']
    : rest.some(hasSlides) ? ['Lesson Team', '.team-grid', 'Texada Academy lesson with the team: groups of Team Cards (photo, name, role).']
    : ['Lesson', '.lesson', 'Texada Academy lesson without tabs: the title and one panel. The accordion is the FAQ Item, Small on dark. Back and Next at the end.'];
  const first = !labelled.has(kind[0]);
  labelled.add(kind[0]);
  return `${first ? `<!-- sg:start section=page-sections | name=${kind[0]} | class=${kind[1]} | note=${kind[2]} -->
      ` : ''}<section class="section is-dark lesson" data-nav-theme="dark" data-hero data-component="Lesson">
        <div class="s-wrapper">
          <div class="lesson-w">
            <h1 class="d2" data-prop="Title">${esc(title)}</h1>
            ${main}${after.map((i) => part(i, title)).join('')}${back || next ? `
            <nav class="lesson-nav" aria-label="Back and next" data-component="Lesson Nav">${back ? `<div class="lesson-nav-back">${button(back.text, back.href, { secondary: true, before: 'arrow-left' })}</div>` : ''}${next ? `<div class="lesson-nav-next">${button(next.text, next.href, { after: 'arrow-right' })}</div>` : ''}</nav>` : ''}
          </div>
        </div>
      </section>${first ? '\n      <!-- sg:end -->' : ''}`;
};

const start = (pg) => {
  const [kicker, title, mark, welcome, text, , go] = pg.main;
  const plain = (h) => h.replace(/^<p>|<\/p>$/g, '').replace(/<strong>/g, '<strong class="start-title-name">');
  return `<!-- sg:start section=page-sections | name=Start Hero | class=.academy-hero | note=Start page of a Texada Academy program: a looping video with a pause button, the series, the title and one button. -->
      <section class="section is-dark hero thank-hero academy-hero" id="top" data-nav-theme="dark" data-hero data-component="Start Hero">
        <video data-parallax="0.3" class="hero-photo is-video is-active" src="${START_VIDEO}" poster="/images/onboarding/start-video-poster.webp" width="1260" height="720" autoplay="true" muted="true" loop="true" playsinline="true" aria-hidden="true" tabindex="-1" data-prop="Video"></video>
        <div class="hero-shade is-even" aria-hidden="true"></div>
        <div class="s-wrapper">
          <div class="thank-hero-copy">
            <div class="d5 start-title-accent" data-prop="Series">${esc(kicker.text)}</div>
            <h1 class="d1" data-prop="Title">${esc(title.text)}</h1>
            <div class="start-ready"><img class="start-ready-mark" src="/images/texada-mark-on-dark.svg" alt="" width="118" height="159">${button(mark.caption, mark.link, { after: 'arrow-right' })}</div>
          </div>
        </div>
        <button class="picture-slider-arrow is-video-toggle" type="button" aria-label="Pause video" data-video-toggle>${icon('pause')}</button>
      </section>
      <!-- sg:end -->
      <!-- sg:start section=page-sections | name=Start Welcome | class=.start-welcome | note=Start page of a Texada Academy program: the welcome text beside a card with the Academy logo and a button. -->
      <section class="section is-dark" data-component="Start Welcome">
        <div class="s-wrapper">
          <div class="start-welcome">
            <div class="start-copy">
              <h2 class="start-title"><div class="d1 start-title-accent">${plain(welcome.items[0].html)}</div><div class="d5">${plain(welcome.items[1].html)}</div></h2>
              ${richText(text.html)}
            </div>
            <div class="start-card">
              <img class="academy-logo is-large" src="/images/academy-logo-on-dark.svg" alt="Texada Academy" width="1500" height="384" loading="lazy">
              ${button(go.text, go.href, { after: 'arrow-right' })}
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->`;
};

const all = process.argv.indexOf('--all'), out = all > 0 ? resolve(root, process.argv[all + 1]) : root;
for (const pg of pages.filter((x) => all > 0 || EXAMPLES.includes(x.path))) {
  ids = 0;
  level = JSON.stringify(pg.main).match(/"k":"heading"/g).length > 1 ? 3 : 2;
  const slug = pg.path.split('/')[1], p = programs[slug], isStart = pg.path === `/${slug}`;
  const normalNav = isStart && slug === 'service-management-onboarding', normalFooter = isStart && slug !== 'equipment-crm-onboarding';
  const html = `<!doctype html>
<html lang="en" class="is-loading">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(pg.seoTitle)}</title>
<!-- @include partials/head.html -->
<script type="module" src="/src/main.ts"></script>
</head>
<body>
<!-- GENERATED by scripts/gen-onboarding.mjs: edit the script or content/onboarding.json, not this file. -->
<div class="g-page-w">
  <a class="skip-link" href="#main">Skip to content</a>

  ${normalNav ? '<!-- @include partials/nav.html -->' : header(p, pg.path, !isStart)}

  <div class="g-main-w">
    <main class="g-main" id="main"${normalFooter ? ' data-footer="top-space"' : ''}>
      ${isStart ? start(pg) : lesson(pg, p)}
    </main>
    ${normalFooter ? '<!-- @include partials/footer.html -->' : footer(p, pg.path)}
  </div>
</div>
${isStart ? '' : zoom}
</body>
</html>
`;
  const dir = resolve(out, `.${pg.path}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'index.html'), html);
}
console.log(`onboarding: ${all > 0 ? pages.length : EXAMPLES.length} pages`);
