# SEO plan: metadata, Open Graph, canonical and schema

Written before launch (the `webflow-launch` skill › SEO plan) and kept
current until every row is done. The rule is the same as for CSS:
whatever Webflow does natively stays in Webflow (page settings, CMS
bindings); only what it can't do goes into custom code, and that code is
kept in this repo as the source of truth.

## Status

2026-12-30 — done, published to staging and checked on all 307 pages:
title, description, matching Open Graph text and an image on every page;
schema; no skipped heading levels; `llms.txt`; 394 redirects.

Four pages wait for client approval (`/solutions/insight-action`,
`/equipment-rental-software-rental-management`, `/equipment-dealership-software`,
`/construction-equipment-fleet-management-software`). They have a title and
description, but no H1 or schema until they are built.

Next: the "At launch" list below. Waiting on the client: the list at the end.

### Where the titles and descriptions come from

- **As-is pages** (static and CMS): the live site's wording, exactly. About
  100 live descriptions are long page text that WordPress filled in; rewrite
  them later if the client wants. Exceptions: the live site has none for
  `/case-studies`, stray CSS for 4 news posts, and no page at the same
  address for 6 blog posts, so those keep ours. CMS fields use "and" for
  "&", because "&" comes out as `&amp;` in the schema.
- **Redesigned pages**: the text beside each page in Figma. The client's copy
  document words Home, Rental, Service, Financial and About differently:
  confirm which is final.
- `/request-demo` has no text in Figma, so it uses the live site's.

### Headings

The level is separate from the look: set the tag, keep the class. Text Card,
Office Card and Thank You | Quote Card have a **Title Tag** property (h3 by
default; h2 when no section heading comes before the cards). Rich Text in blog
and news posts is styled by tag, so start its subheadings at H2. `/ascend-discovery`
and `/branded-texada` hold extra H1s for other variants; they are hidden
(`display: none`), so only one shows.

### Redirects

394 in Site settings › Publishing › 301 redirects, each tested on staging:
318 from the sitemap sheet, 72 for content that isn't migrated (to `/blog`,
`/news` or `/webinars`; approved 2026-12-30) and 4 PDFs. To add more, import
a CSV (old path, new path) and choose "Add to existing redirects"; "Replace
all" deletes the rest. They work after a publish. Webflow removes a trailing
slash itself.

## What staging outputs today

Read from the published HTML (`pnpm wf:seo`, or `curl` a page), not from
the page settings.

| Tag | Webflow does it? | Now |
| --- | --- | --- |
| `<title>`, meta description | Yes, page settings (templates: bound fields) | Written; the 7 templates bind Meta Title and Meta Description |
| `og:title`, `og:description`, `twitter:*` | Yes, page settings ("same as SEO") | On |
| `og:image` | Yes, page settings (upload, or bind an image field on templates) | Templates: Cover Image, from head code (the API can't bind it). Static pages: one general image, `texada-share-image.jpg` in Webflow assets |
| `<link rel="canonical">` | Yes, once Site settings › SEO › Global canonical URL is set | Not on staging |
| `og:site_name`, `og:locale`, `twitter:site` | No: head code in `loader.html` | |
| JSON-LD schema | No: page settings › custom code, from `docs/seo/schema/` | Written; see the table below |
| `lang` | Yes, from the primary locale | |
| `sitemap.xml`, `robots.txt` | Yes, Site settings › SEO (sitemap controls need a site plan) | |

## Steps

1. **Inventory** (read-only): every static page and template with its
   title (length), description (length), OG fields, noindex, and what is
   missing. Include utility pages (404, legal, style guide, media).
2. **Titles and descriptions** (Webflow, API): draft the missing or weak
   ones within 50–60 / 140–160 characters → the client approves → write
   them. Templates bind a field (Meta Title, Meta Description), never a
   long body field.
3. **Open Graph** (Webflow): "same as SEO" on every page; a default
   1200×630 share image for static pages; template images bound to an
   image field.
4. **Canonical** (Webflow, at launch): Site settings › SEO › Global
   canonical URL = the production domain. Not on staging: a canonical to a
   domain the site isn't served from yet is wrong.
5. **Site-wide head tags** Webflow doesn't write (`og:site_name`,
   `og:locale`, `twitter:site` when there is a handle): added to the head
   snippet in `loader.html`, then re-pasted and published (snippets are
   not versioned).
6. **Schema** (JSON-LD): one file per page in `docs/seo/schema/`
   (`home.jsonld`, `about.jsonld`…), and `templates.md` for CMS templates
   with every `{Field}` the Designer inserts with "+ Add field". The file
   is the source of truth; the page's head code is a copy. Table below.
7. **Verify:** `pnpm wf:seo` on staging (every page in the sitemap), then
   Google's Rich Results Test on one page of each type. At launch,
   `pnpm wf:seo --live --canonical`.

## Schema per page

| Page(s) | Types | Key data |
| --- | --- | --- |
| Home | `Organization`, `WebSite` | `home.jsonld`; head office address without a postal code (see the list at the end) |
| Rental, Service, Financial, Sales, eCommerce, Integrations, AI | `SoftwareApplication`, `BreadcrumbList` | one file per page; in head code, because the page's schema field already holds its `FAQPage` |
| About, Request a Demo | `BreadcrumbList` | `about.jsonld`, `request-demo.jsonld` |
| Blog template | `BlogPosting`, `BreadcrumbList` | `templates.md` |
| News template | `NewsArticle`, `BreadcrumbList` | `templates.md` |
| Case Studies template | `Article`, `BreadcrumbList` | `templates.md` |
| Webinars, eBooks, White Papers, Infographics templates | `BreadcrumbList` | `templates.md` |
| As-is pages with a FAQ | `FAQPage` | as on the live site |

Rules that cost time before:
- Every item points at the one Organization by `@id`
  (`https://<domain>/#organization`), written out with the production
  domain from the start.
- Webflow inserts CMS values into custom code raw: a line break or `"` in
  a bound field breaks the JSON, and an apostrophe comes out as `&#39;`
  (`wf:seo` fails on both). Bind single-line fields only, and check every
  CMS page after a schema change, not a sample.
- No `Review` or `AggregateRating` about the business itself (not
  eligible); `FAQPage` only where the content really is a FAQ.

## At launch

- [ ] Global canonical URL without www (see the production domain below).
- [ ] Redirect `blog.texadasoftware.com` in DNS; Webflow's list can't.
- [ ] The font preload in the head code still matches the font's `@font-face` URL.
- [ ] `pnpm wf:seo --live --canonical`, the speed test and Google's Rich
      Results Test on the real domain.

## Needed from the client

- [ ] The head office postal code: live's Contact page says L4Z 2G5, its footer
      L4Z 3M3. The rest of the address is from live.
- [x] The phone: 1-888-583-9232, as in live's header, footer and Contact page.
- [ ] Social profile URLs besides LinkedIn, and the X handle, if any.
- [ ] Which wording is final for the Home, Rental, Service, Financial and About
      titles and descriptions: Figma's (in use) or the copy document's.
- [x] The general share image: one from the Webflow assets (2026-12-30).
- [ ] Approval of the four pages above; some redirects already point to them.
- [x] The production domain: `https://texadasoftware.com`, without www (live
      redirects www to it). Webflow's global canonical still says www: change
      it in Site settings › SEO at launch.
