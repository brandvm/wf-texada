# Solutions template: pages and sections

Started 2026-12-07. Tracks the Solutions template from Figma to Webflow.
Rental Management is built first. The other Solutions pages come later.

Sources:
- Figma file `kpJZRRE0XDLR6PcCJ4MoxR`: the template `2106:366` ("Rental
  Management · Solutions template"). Page "New pages" (`2001:8245`) holds
  the older Rental frame `2005:2799`, a frame per Solutions page, and the
  note `2014:19131` ("Solutions pages (one layout, 7 pages)").
- Prototype: `prototype/solutions/rental/index.html` (approved), its CSS in
  `prototype/src/css/new-classes-solutions.css` and the shared sheets.
- The component spec is in `HANDOFF.md` › Components.
- Pages and URLs: `site/src/data/pages.json`, which follows the Website Sitemap sheet
  (PROJECT-RULES §6). Figma decides no URL.

## 1. Pages on this template

Figma's note `2014:19131` says which products get a Solutions page:
Rental Management, Service & Parts, Financial Management, Sales Management
(Field Sales Tracker), eCommerce and Customer Portal, Analytics, AI.
Insight & Action is not shown until it ships. Figma also draws an
Integrations & APIs page in the same layout (`2037:2921`).

| Page | URL (pages.json) | Title in pages.json | Status in pages.json | Figma frame | Notes |
| --- | --- | --- | --- | --- | --- |
| Rental Management | `/solutions/rental/` | Solutions: Rental | Keep, same URL. "Becomes Solutions > Rental Management." Source: Excel | `2106:366` (template), `2005:2799` | Built in this pass. Two landing pages redirect to it. |
| Service & Parts Management | `/solutions/service-management/` | Service & Parts Management | New URL (Texada, 2026-12-14). `/service-management/` and `/solutions/service/` redirect here. | `2035:2848` (design `2259:6719`) | Built in Webflow and on staging 2026-12-16 (see §3, 2026-12-16). |
| Financial Management | `/solutions/financial-management/` | Financial Management | New URL (Texada, 2026-12-14). `/payments/` redirects here. | `2035:4014` | Content provided. |
| Sales Management (Field Sales Tracker & CRM) | `/equipment-rental-sales-app/` | Field Sales Tracker | Keep, same URL. "Becomes Solutions > Sales Management." Source: Excel | `2036:2881` | `/solutions/sales/` merges into it. `/equipment-dealer-crm/` stays, and the Sales page links to it. |
| eCommerce and Customer Portal | `/solutions/ecommerce/` | eCommerce and Customer Portal | New URL (sitemap sheet, 2026-12-14). `/ecommerce/` redirects here. | `2036:4146` | Content not provided yet. |
| Analytics / Insight & Action | `/solutions/insight-action/` | Insight & Action (Analytics) | New URL (Texada, 2026-12-14). `/analytics/` redirects here. | none | Today's Analytics content in this template, coming soon. Marked as a potential redesign. |
| AI | `/ai/` | AI in Texada | New page at this URL. Source: Excel | none on this template | Figma lists AI among the products, but `/ai/` is its own overview page. Not counted here until the owner says so. |
| Integrations & APIs | `/erp-integrations/` | — | Same URL. Not part of the Solutions CMS (sitemap sheet). | `2037:2921` | Content not provided yet. |

The sheet speaks of a "Solutions CMS". Not decided yet: whether these pages,
Rental included, become CMS items. Rental is a static page today.

Main keywords, from Figma's note (Ahrefs, Nov 11, 2026), for reference only:
Rental Management none (the homepage owns the general rental terms);
Service & Parts "heavy equipment repair software"; Financial "rental
billing software"; Sales "field sales software"; eCommerce "equipment
rental website builder"; Analytics "equipment utilization software".

## 2. Sections

Columns: the Figma node in the template `2106:366`; whether the approved
prototype has it; its state in Webflow (component / plain markup / no);
which Solutions pages use it in Figma (R Rental, S Service & Parts,
F Financial, M Sales, E eCommerce, I Integrations & APIs).

### Template sections, in page order

| # | Section | Figma node (2106:366) | In prototype | In Webflow | Solutions pages (Figma) | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Page Hero (with Hero \| Pill, C \| Button ×2) | `2106:367` | yes, `Page Hero` | see build status below | R S F M E I | Home's hero classes, one photo. Parallax is an Interaction (MANUAL-TODO C). |
| 2 | Logo Strip | `2106:425` | yes, `Logo Strip` | component (Home) | R S F M E I | Reused. Its Collection List is MANUAL-TODO D/W. |
| 3 | Feature Rows (strip of tabs + Feature Row ×3) | `2106:456` (rows `2106:569`, `2106:588`, `2106:612`) | yes, `Feature Rows`, `Feature Row` | see build status below | R S F M E | Tabs link to the rows' ids. Take the tour opens the Tour Popup. |
| 4 | Damage Calculator | `2106:647` | yes, `Damage Calculator` | component (Home) | R (S and M have their own ROI calculators: `2035:3129`, `2036:3162`) | Reused as is. Figma's copy on Rental is a "Fleet scenario" revenue calculator; the approved prototype kept Home's damage calculator. |
| 5 | Feature Cards (Section Head + Feature Card ×4) | `2106:701` | yes, `Feature Cards`, `Feature Card` | see build status below | R S F M E ("Optimize every service operation", "Simplify your payment process", "Boosts sales performance", "Customer Access Portal") | |
| 6 | Tabs (Section Head + Pill Tab ×5 + Tab Panel ×5) | `2106:804` | yes, `Tabs`, `Tab Panel` (pill tabs are plain buttons) | see build status below | R S ("Designed for technicians"), M ("Field Sales Tracker") | |
| 7 | AI Features (Section Head + AI Feature Card ×2 + button) | `2106:957` | yes, `AI Features`, `AI Feature Card` | see build status below | R | The AI Panel's classes. |
| 8 | Feature List | `2106:1186` | yes, `Feature List` + `Feature Item` ×4 | see build status below | R, M ("Customer experience", "Scalable platform"), I (bento `2068:3395`) | |
| 9 | Feature List, Media Left | `2106:1231` | yes, `Feature List` with `is-reverse` | see build status below | R, M | A variant of 8, not its own component. |
| 10 | Testimonials (Proof) | `2106:1277` | yes, `Testimonials` | component (Home) | R S F M E | Reused. Its lists are MANUAL-TODO H/W. |
| 11 | FAQ (Section Head + FAQ Item ×9) | `2106:1369` | yes, `FAQ`, `FAQ Item` | see build status below | R M, I ("Technical FAQ") | FAQPage schema goes in the page's head code (MANUAL-TODO M). |
| 12 | Resources | `2106:1420` | yes, `Resources` | component (Home) | R M | Reused. Its Cards slot holds three Resource Cards, picked by hand. |
| 13 | CTA (Demo prompt) | `2106:1460` | yes, `CTA` | component (Home) | R S F M E I | Reused. |
| 14 | Footer | `2106:1494` | yes (G \| Page W) | component | all | Top Space variant: G \| Page W › Footer Top Space. |
| — | Tour Popup | Figma `2026:21168` ("POPUP", on "New pages") | yes, `partials/tour.html` | see build status below | R (pages with tours) | One frame per tour; the tours are still to come (HANDOFF). |

### Sections on other Solutions pages only (not in the Rental template)

| Section | Figma node | Page | In prototype | In Webflow | Notes |
| --- | --- | --- | --- | --- | --- |
| Service ROI Calculator | `2035:3129` | S | no | no | Same frame as Rental's calculator, other copy. Probably the Damage Calculator with props, or a variant. |
| Field Sales ROI Calculator | `2036:3162` | M | no | no | As above. |
| Ways to connect | `2063:3035` | I | no | no | New. |
| How it works (setup steps) | `2063:3057` | I | no | no | New. |
| For developers (API) | `2063:3091` | I | no | no | New. |
| Security & reliability | `2063:3130` | I | no | no | New. |
| Solutions bento (Ramp style) | `2068:3395` | I | no | no | Check against Feature List and Home's Solutions bento before building. |

### Page sections rows (the `/design/sections` page in Webflow)

The Webflow session finished Page sections with 23 rows. Rows 1–15 are
instances of the Home components. Rows 16–23 came in as plain markup and
must become components (the instances of the components below replace
them).

| Row | Section | State before this pass | Component | Notes |
| --- | --- | --- | --- | --- |
| 1 | Hero | component | Hero | Home |
| 2 | Logo Strip | component | Logo Strip | |
| 3 | Stat Cards | component | Stat Cards | Home |
| 4 | Challenges | component | Challenges | Home |
| 5 | Yard | component | Yard | Home |
| 6 | Solutions | component | Solutions | Home |
| 7 | AI Panel | component | AI Panel | Home |
| 8 | Who We Serve | component | Who We Serve | Home |
| 9 | Damage Calculator | component | Damage Calculator | Home, Rental |
| 10 | Resources | component | Resources | Home, Rental |
| 11 | Industries | component | Industries | Home |
| 12 | Support | component | Support | Home |
| 13 | Integrations | component | Integrations | Home |
| 14 | Testimonials | component | Testimonials | Home, Rental |
| 15 | CTA | component | CTA | Home, Rental |
| 16 | Page Hero | plain markup | Page Hero | Rental |
| 17 | Feature Rows | plain markup | Feature Rows, Feature Row | Rental |
| 18 | Feature Cards | plain markup | Feature Cards, Feature Card | Rental |
| 19 | Tabs | plain markup | Tabs, Pill Tab, Tab Panel | Rental |
| 20 | AI Features | plain markup | AI Features, AI Feature Card | Rental |
| 21 | Feature List | plain markup | Feature List, Feature Item | Rental |
| 22 | Feature List Is Reverse | plain markup | Feature List (variant Media Left) | Rental |
| 23 | FAQ | plain markup | FAQ, FAQ Item | Rental |

The row order follows the prototype's `sg:start` blocks (Home's 15, then
the Rental page's 8). The Webflow session's notes list the names of rows
16–23; rows 1–15 are taken from its Home component list.

## 3. Build status in Webflow (Rental Management)

Filled in as the build goes. Webflow page: **Rental Management**
(`6b181f1ef1636092ec6a8a7e`), slug `rental` in the folder `solutions`,
published to staging only at `/solutions/rental` (MANUAL-TODO AH done). Its G \| Main holds
the 13 sections in the prototype's order, all instances, filled with the
prototype's copy and images; G \| Page W › Footer Top Space = Top Space;
SEO title and description set; the FAQPage JSON-LD set through the API
(page schema markup).

Combos the variants replaced, now on no element (leave them until the
other Solutions pages are built, then clean up, MANUAL-TODO AE): Is Tour,
Is Card, Is Damage, Is Voice, Is Reverse, Is Calendar, Is Window, and the
state combos Is Active / Is Open, which the scripts set.

Staging checks, 2026-12-08, on `https://wf-texada.webflow.io/rental` (first
published at the root by mistake, then moved to `/solutions/rental` and
republished; links and anchors re-run there): wf:a11y no violations; wf:overflow
nothing past the right edge at 13 widths; wf:anchors the three Feature Row
anchors land at all four widths; wf:outline one H1, H2 per section, H3 for
cards, tab panels and resources. wf:seo first found no og:title,
og:description or og:image: fixed (title and description copy the SEO
fields, the image is the hero photo), 0 findings after republishing.
wf:html: `ph-router` (Pill Tab "Access Work Orders") is not in the
Phosphor font, so the icon was blank, in the prototype too: the Pill Tab's
default Icon (and its tooltip) and the prototype now use
`ph-fill ph-clipboard-text`. Its "variant without its class" lines are base variants,
which carry no class (Home has 281 of them). wf:links: the 404s are pages
not built yet; the nav's link to `/solutions/rental` now resolves; the
`#` links are rows AD and AJ. wf:pass not run yet: the paths now match, but
the prototype's dev server has no launch entry in this session.

| Component | Group | Webflow id | Props | Variants | Lists | State |
| --- | --- | --- | --- | --- | --- | --- |
| Page Hero | Sections | 89fc6579-f96d-c659-e593-31ab03991601 | Photo; Title; Text; Pill (Show, Tag, Text, Is Link, Link); Buttons (1 and 2: Label, Link) | none | none | built, on /design/sections |
| Feature Rows | Sections | ae860893-3e43-ea8d-30a2-0ad74af0ffb7 | none | none | slots Tabs (Feature Tab) and Rows (Feature Row), same order | built, on /design/sections |
| Feature Row | Section Parts | f59cb574-987c-4ef4-f88b-9e16a1d6134f | Anchor ID; Tag; Title; Text; Buttons (Button 1 Label, Link, Show Tour Button, Tour Button Label, Tour ID → `data-tour-open` on Tour Button W); Media (Photo, Show Drawing, Drawing, Drawing Description); Quote (Show, Quote, By, Photo) | Media Right (base), Media Left, Tall Storefront Media Right, Tall Storefront Media Left | none | built |
| Feature Tab | Section Parts | 7a4e5d66-091e-5bd0-d5e4-5cd9cceebc80 | Label; Link (#anchor) | none | none | built |
| Feature Cards | Sections | 00954b45-47eb-751e-7263-e357d3d1d7c4 | Show Chip; Chip; Heading; Text (to the Section Head inside) | none | slot Cards | built, on /design/sections |
| Feature Card | Section Parts | 77f4d8d8-dd24-af12-d308-8c65dad19d15 | Title; Text; Show Drawing; Drawing; Drawing Description | Drawing at Bottom (base), Drawing Bleeds Left | none | built |
| Tabs | Sections | ce27bf1c-5e05-edd9-4112-e25dd845ae31 | Show Chip; Chip; Heading; Text; Tabs Name (aria-label) | none | slots Tabs (Pill Tab) and Panels (Tab Panel), same number and order | built, on /design/sections |
| Pill Tab | Section Parts | cefcd149-77ea-4489-febb-a61d687745fb | Label; Icon | none | none | built (a real button) |
| Tab Panel | Section Parts | 3708b4d4-6d66-b2f0-ccab-5c782916edb2 | Title; Text; Media (Photo, Show Drawing, Drawing, Drawing Description) | Drawing Centred (base), Drawing at Top | none | built |
| AI Features | Sections | b33c0ab9-d2a8-9d46-bf43-6fa1e8013a92 | Show Chip; Chip; Heading; Text; Button Label; Button Link | none | slot Cards (AI Feature Card) | built, on /design/sections |
| AI Feature Card | Section Parts | fa8e1378-0db7-a869-8640-cc4f4476aeda | Icon; Title; Show Stat; Stat; Text; Media (Photo, Photo Description, Show Drawing, Drawing, Drawing Description) | Small Drawing (base), Wide Drawing | none | built |
| Feature List | Sections | fc70961b-37f4-69a2-3d6d-0c4e26f4efbd | Show Chip; Chip; Heading; Show Text; Text; List Name (aria-label); Photo; Photo Description; Show Drawing; Drawing; Drawing Description | Media Right Calendar Drawing (base), Media Left Window Drawing, Media Left Calendar Drawing, Media Right Window Drawing | slot Items (Feature Item) | built, on /design/sections (both rows) |
| Feature Item | Section Parts | be68446f-af5b-1b5c-53e3-0ebe75c5a68c | Icon; Title; Text; Panel ID (panel id and the tab's aria-controls); Show Button; Button Label; Button Link; Button Icon; Button Icon Before; Button Icon After | none | none | built |
| FAQ | Sections | 2431e181-cfd1-cf6c-e6d0-ef77da4571c9 | Show Chip; Chip; Heading; Show Text; Text | none | slot Items (FAQ Item) | built, on /design/sections |
| FAQ Item | Section Parts | f8a1b8c4-4756-8e79-7df8-9ba0d4d0d715 | Question; Answer; Panel ID (panel id and the toggle's aria-controls) | none | none | built |
| Tour Popup | G \| Components | 19c32f7c-7c25-2cd0-ef7c-709c4fcee8a2 | none; slot Tours (class Slot Contents) | none | none | built 2026-12-08, last in Body on Rental. Dialog with backdrop, sr-only title (tour.ts names it "<Tag> tour"), close button (DOM button, Icon ph ph-x) |
| Tour Frame | Section Parts | 4e483ccc-0f2b-0daa-0faf-9cf698957da4 | Tour ID → `data-tour-frame`; Media (Image, Image Description) | none | none | built; one in Rental's Tours slot (contracts, still image `tour-contracts.webp`). With no frame for a row's Tour ID the first opens. The real tour embeds: MANUAL-TODO N |


### 2026-12-08 · Shared components changed with the owner's OK

- **CTA** (f16073e1-6dce-47ba-01e0-64a1586e9546): new props Show Button 2 (Buttons, default on; a Slot Contents div around Button 2 carries the visibility), Show Faces (Faces, default off), Face 1, Face 2 (images `cta-face-1.webp`, `cta-face-2.webp`, decorative). The faces row is the first child of Cta Body, so Cta Body's 1.5em gap gives the prototype's 24px. Rental: Show Button 2 off, Show Faces on.
- **Section Head › Center** (variant d4af510c-…): D2 max-width 16em (main), 19em (medium), 21.7143em (tiny) = 608px at the D2's 38, 32 and 28px.

### 2026-12-10 · Rental brought up to the prototype the owner approved on 2026-12-10

Not published yet. Changes since commit `a43ae69`:

- **Page Hero**: new props Show Card (default off), Card, Card Description; a Hero Glass div (Hero Glass Img) at the grid's right edge, hidden from 991 down. Rental: on, drawing `h4-inventory.svg`. Open Graph image `hero-rental`.
- **Feature Rows**: new props Show Head, Tag, Title, Tabs Name; a Feature Rows W wrapper holds an optional centred Section Head. Rental: five steps (Quote, Reserve, Check out, Deliver, Return), each with a Talk to an Expert button.
- **Utilization Calculator** (new, Sections, c196ba1b-1be1-301c-1185-6a7b8867536b): a copy of Damage Calculator with Rental's fleet scenario (units × daily rate × utilization gain). It replaces Damage Calculator on Rental; Home keeps Damage Calculator.
- **Tab Panel**: new variant Drawing Full Size; props Show Button, Button Label, Button Link (Tab Panel Actions). Rental: all five panels.
- **AI Feature Card**: new variant Full Drawing; Wide Drawing retuned. AI Features: three cards on Rental (r6, r7, r8).
- **Feature List**: new prop Show Photo and a slot Scenes. **Feature List Scene** (new, Section Parts, 6ad4f2b4-2085-04c6-67dc-52a924a6a453; Photo, Show Drawing, Drawing, Drawing Description): one per item, same order; `teams.ts` shows the open item's scene. A list with scenes has Show Photo and Show Drawing off. Repo CSS (`:has()`) shows the first scene before the script runs. Rental: both lists, four scenes each, new copy and buttons.
- Classes: Feature Rows gap, Feature Row Copy padding, phone Feature Tabs scroll, AI Features three columns (one from 991), Feature List Scene (+ Is Active), Feature List Drawing › Is Full, Hero Glass, Hero Glass Img, Tab Panel Actions.
- Published to staging 2026-12-10 with the owner's OK; checks with the local bundle: wf:a11y no violations (1440, 390), wf:overflow nothing past the edge at 13 widths, wf:anchors the five steps land (1440, 390), one H1. Scenes switch on click, first scene shows at load, hero card 366px at 1440 and hidden on phones, calculator $410,625, no console errors. `teams.ts` fixed (GOTCHAS 2026-12-10): Feature Lists now 505px as in the prototype. wf:pass: 820 and 667 within 2px; at 1440 three gaps left: the AI card 3 link (AM, 23px), the Testimonials quote (AL), and line breaks: the prototype's P14 in `proposed.css` (balance on headings, pretty on body text). P14 set in Webflow 2026-12-11 with the owner's OK, through the style API (`text-wrap-style` is taken and kept): balance on the h1 to h6 tag styles and D0 to D6, pretty on the p, li and blockquote tag styles and Body L, M, S and Xs. Webflow has no figcaption tag style, so captions keep the default. Site-wide; published to staging and checked 2026-12-11: no lone last word on Rental or Home.
- Final check 2026-12-11 (wf:pass 1440, 991, 767, 390): 991 and 767 match the prototype; at 1440 and 390 the page was 8 and 36px short because lazy drawings had no reserved height (Webflow drops img width and height). Set `aspect-ratio: auto W / H` from the prototype's sizes on Feature Card, Feature List, Tab Panel, Ai Feature and Feature Visual Drawing, Hero Glass Img, Quote Mark and Footer Logo Image (the image's own ratio wins once loaded). Other frame differences are animated drawings caught at different moments. After that publish, the Testimonials quote was still 12% larger with a grey left bar: Webflow's default blockquote and figcaption styles; Quote Text and Quote Who now reset them (GOTCHAS).
- Dark nav (2026-12-11, owner): nav.ts picks the nav look from the first `[data-hero]`, and Page Hero had none, so Rental got the light pill. Page Hero's root now carries `data-hero` in Webflow (all its pages are dark heroes), and Rental's prototype hero too. The prototype's About and ERP Integrations heroes still lack it.
- Inline links (AM): FAQ Item › Answer and AI Feature Card › Text are Rich Text props since 2026-12-11 (classes Body M + Is Rich). The three linked sentences are in the text; their links wait for targets (AJ, AN) and are added in the Designer.
- Hero pill: fixed 2026-12-11 with the owner's OK. Hero | Pill was rebuilt (component d2fd6aef-cc12-16f2-5e68-b9731750bfc2) with an Is Link switch: on, a link with an arrow; off, plain text with no arrow. Page Hero and Hero pass it on as Pill Is Link (default on, so Home and the other pages are unchanged). Rental has it off. The plain look hides itself next to the link through `.hero-pill + .hero-pill.is-static` in `src/styles.css`, so push before publishing.
- Open: MANUAL-TODO AL (Testimonials), AM (links inside text), AN (`#` links).

### 2026-12-16 · Service & Parts Management built (`/solutions/service-management/`)

Static page like Rental, from Figma `2259:6719` and the prototype
`prototype/solutions/service-management/` (approved 2026-12-16). Published
to staging 2026-12-16 with the owner's OK. Shared components got additions
only; every default keeps the other pages as they were.

- **Tab Panel**: new prop Show Play Icon (group Button, default off). It
  turns on the nested C | Button's Icon Before, set to `ph-fill ph-play`.
  Service: all five "Take the tour" buttons.
- **Feature Row**: new variant "Full Drawing, Media Right" (the drawing
  fills the photo box: left 0, top 0, width 100%). Service: rows 1 and 3.
- **AI Feature Card**: new variant "Full Drawing, Centred" (the drawing
  fills the width and sits in the middle: top 50%, translateY(-50%)).
  Service: Service Tech Assistant.
- **AI Features**: new variant "Two Cards" (two columns, one from 991);
  the base variant is now named "Three Cards".
- **Shop Hours Calculator** (new, Sections, 2978da20-fb39-4552-e80c-585c2aa85bd9):
  a copy of Utilization Calculator with the shop scenario: technicians
  (slider, scale 250 days ÷ 60 min) × labor rate × minutes saved per day.
  Defaults 10 × $125 × 30 min = $156,250. Its note still has a
  placeholder for the source of the minutes saved (to confirm with Product).
- Page: Feature Rows with three steps, Feature Cards "In the shop", Tabs
  "Field service app" (five panels), AI Features with two cards, two
  Feature Lists (Parts management, Fleet maintenance) with four scenes
  each, Testimonials, FAQ (8, with FAQPage schema), Resources, CTA.
- Testimonials picks its quotes with the Show On field (`show-on` equals
  `#home`, Home's four). Two items are named Achille Ettore, so a filter
  by name shows him twice, and the component filter can't use the slug.
- Open: the three Resources cards still show Rental's picks; links inside
  FAQ answers 6 and 7, the AI damage card and the first fleet item are
  plain text for now. At launch the redirects point to this page, as the
  Sitemap sheet says: `/service-management/`, `/solutions/service/` and the
  13 older URLs all go to `/solutions/service-management/`.

