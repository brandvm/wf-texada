import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;

// Pages, at the URLs they will have in Webflow (folder/index.html). A CMS
// template is built static from one real item, e.g.
// 'work/example-item/index.html'.
const pages = {
  home: 'index.html',
  menus: 'design/menus/index.html',
  start: 'start.html', // the start page on GitHub Pages (scripts/build-pages.mjs)
  solutionsRental: 'solutions/rental/index.html', // Solutions template, Rental Management
  solutionsService: 'solutions/service-management/index.html', // Solutions template, Service & Parts Management (Figma 2259:6719)
  salesApp: 'equipment-rental-sales-app/index.html', // Sales Management (Figma 2321:3481)
  requestDemo: 'request-demo/index.html', // Request a Demo (Figma 2103:8489)
  about: 'about/index.html', // About (Figma 2106:8644)
  'erp-integrations': 'erp-integrations/index.html', // Integrations & APIs (Figma 2106:6156), at its URL in the list of pages
  ai: 'ai/index.html', // AI in Texada (/ai/, redesigned, Figma 2782:5844)
  platform: 'platform/index.html', // Texada Ascend (/platform/, Keep as is): the live page's words, built from components
  'ascend-discovery': 'ascend-discovery/index.html', // Ascend Storyteller (/ascend-discovery/, Keep as is, noindex): built from components
  texadaVsPointOfRental: 'texada-vs-point-of-rental/index.html', // Comparison template, master page (docs/content/comparison-pages.md)
  ...Object.fromEntries(['equipment-monitoring', 'spe'].map((s) => [s, `${s}/index.html`])), // short product pages (scripts/gen-product-short.mjs)
  ...Object.fromEntries(['referral-program-template-rental', 'branded-texada'].map((s) => [s, `${s}/index.html`])), // campaign pages (Template 4)
  ...Object.fromEntries(['discover-texada', 'customertrax-by-texada-redirect'].map((s) => [s, `${s}/index.html`])), // campaign pages G2 and Discover (Template 5)
  ...Object.fromEntries(["speak-with-an-expert", "contact", "partner-portal", "rental-roi-calculator"].map((s) => [s, `${s}/index.html`])), // form and contact pages (Template 7, scripts/gen-forms.mjs)
  thankYouGeneral: 'thank-you-general/index.html', // thank-you pages, as live (scripts/gen-thank-you.mjs)
  thankYouRental: 'thank-you-rental/index.html',
  thankYouDealer: 'thank-you-dealer/index.html',
  ...Object.fromEntries(['privacy-policy-na', 'privacy-policy', 'tpl'].map((s) => [s, `${s}/index.html`])), // legal pages (scripts/gen-legal.mjs)
};

// The CMS hubs and their items (written by scripts/gen-blog.mjs and
// scripts/gen-resources.mjs): <hub>/ and <hub>/<slug>/, as each collection's
// template in Webflow. Webinars live at /webinar/<slug> (the hub is /webinars).
for (const hub of ['blog', 'news', 'case-studies', 'webinars', 'webinar', 'resources', 'ebooks', 'white-papers', 'infographics']) {
  for (const d of existsSync(resolve(root, hub)) ? ['', ...readdirSync(resolve(root, hub))] : []) {
    const f = d ? `${hub}/${d}/index.html` : `${hub}/index.html`;
    if (!d.startsWith('._') && existsSync(resolve(root, f))) pages[`${hub}_${d}`.replace(/\W/g, '_')] = f;
  }
}

// Customer onboarding, Texada Academy (scripts/gen-onboarding.mjs): every
// index.html under the three programs.
for (const program of ['equipment-crm-onboarding', 'service-management-onboarding', 'service-rental-financials-onboarding']) {
  for (const f of existsSync(resolve(root, program)) ? readdirSync(resolve(root, program), { recursive: true }) : []) {
    if (/(^|\/)index\.html$/.test(f)) pages[`${program}_${f}`.replace(/\W/g, '_')] = `${program}/${f}`;
  }
}

// The design system's pages (pnpm style-guide writes one per group:
// design/overview, design/foundations …), and any other design/ page.
for (const d of existsSync(resolve(root, 'design')) ? readdirSync(resolve(root, 'design')) : []) {
  const f = `design/${d}/index.html`;
  if (existsSync(resolve(root, f)) && !Object.values(pages).includes(f)) pages[d.replace(/-(\w)/g, (_, c) => c.toUpperCase())] = f;
}

// <!-- @include partials/nav.html --> → that file's markup. Nav and Footer
// are one Webflow Component each; here they are one file each. A file may
// include others.
const expand = (html) => html.replace(/<!-- @include ([\w/.-]+) -->/g, (_, file) => expand(readFileSync(resolve(root, file), 'utf8')));
const includes = () => ({
  name: 'html-includes',
  transformIndexHtml: {
    order: 'pre',
    handler: expand,
  },
});

// Webflow URLs have no trailing slash: serve /about from about/index.html.
// Addresses that moved, and where to (Texada: the style guide became the
// design system, 2026-12-04). build-pages.mjs writes the same for GitHub Pages.
const MOVED = { '/design/style-guide': '/design/overview' };
const cleanUrls = () => ({
  name: 'clean-urls',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const [path, query = ''] = req.url.split('?');
      const to = MOVED[path.replace(/\/$/, '')];
      if (to) { res.writeHead(302, { location: `${to}${query ? `?${query}` : ''}` }); res.end(); return; }
      if (path !== '/' && !path.includes('.') && existsSync(resolve(root, `.${path}/index.html`))) {
        req.url = `${path.replace(/\/$/, '')}/index.html${query ? `?${query}` : ''}`;
      }
      next();
    });
  },
});

export default defineConfig({
  plugins: [includes(), cleanUrls()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, resolve(root, v)])),
    },
  },
});
