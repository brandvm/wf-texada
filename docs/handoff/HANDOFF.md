# Texada — design handoff → Webflow build

The brief every build session starts from. Written when the design is
approved (by the designer, or at the end of the prototype phase) and kept
current during the build. Agents read it after `AGENTS.md` and `GOTCHAS.md`.

## Read first

0. `docs/rules/PROJECT-RULES.md`: it wins over everything else.
1. `AGENTS.md`, `GOTCHAS.md`, and the skill's `conventions.md`.
2. This file, then `MANUAL-TODO.md` and `BUILD-NOTES.md` in this folder;
   after the build handoff, `REVIEW.md` (feedback rounds until launch) and
   `SEO-PLAN.md`.
3. The approved design: `prototype/` (http://127.0.0.1:5317). Everything GitHub Pages serves, built, on this computer: `pnpm pages` (http://127.0.0.1:5320/wf-texada/), built from https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=699-12265.

## Status

2026-12-04 — Home is built in the prototype from the hero to the CTA, with the confirmed copy from Figma's page “All Pages - Content Update” (867:1820, Home 867:3390), and waits for the project owner's review. The style guide holds every class (`pnpm check:style-guide`). Nothing is changed in Webflow. Next: review of Home, then the Solutions template.

2026-12-04 — The Solutions template is built in the prototype as Rental Management, `/solutions/rental` (Figma 867:1823, the content page), and waits for the project owner's review. Its motion follows Home: sticky parts under the nav, autoplay with a time bar that a pick restarts, drawings that loop, the hero's parallax. Test: `pnpm check:solutions`.

2026-12-07 — Webflow build, first pass (nothing published). In Webflow: the variables and classes from the prototype; 37 components (groups Menus, Global, Footer, Home, Sections, Section Parts) with props, slots and variants; five CMS collections (Customer Logos, Challenges, Teams, Resources, Testimonials, 27 items); 60 images. Home is assembled from components inside G | Page W's G | Main slot, in page order. `/design/menus` shows the five menus open. `/design/component-test` (draft) is the new-page test: a page made from components only, with no new class; it inserted with sensible defaults, not yet checked visually. Left: the Designer steps P to AF in `MANUAL-TODO.md` (markers with `data-manual-todo` on Home), the Collection Lists (W), the visual check against the prototype at four widths, the style guide page (waits for a wf-template change), and the Solutions template (not approved).

2026-12-07 — Later the same day: manual steps A, P to AC done (fonts uploaded as "Montserrat Variable", so Webflow loads no Google copy). Row W done: the eight Collection Lists inside Logo Strip, Challenges, Who We Serve, Resources and Testimonials were built through the API and bound and sorted in the Designer through Claude in Chrome. Left: rows B to L where still open, AD, AE, AF, the leftovers of the CMS sections in AG, X on staging, the JS port of the section scripts, and the visual check at four widths. Nothing published.

## Ground rules for this project

- All in `docs/rules/PROJECT-RULES.md`. The project owner gives every go-ahead.
- Webflow work starts in a new session.

## Pages

| URL | Design source | Webflow page | Notes |
| --- | --- | --- | --- |
| `/` | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=726-13874 | Home | 16 sections |
| `/solutions/rental/` | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=867-1823 (content page; the first design was 699:12267) | Solutions template | one layout for all solution pages; built in the prototype as Rental Management |
| Integrations (no URL in the Excel) | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=764-1389 | Solutions template | 44 of 155 text layers are still placeholder text |
| Mega menu, 5 menus | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=775-6906 | Nav component | |
| Loading screen (Home only) | Figma Page 14, option A "Line under logo" (node 2970:13682), chosen 2026-12-17 | Page Loader component, at the top of Home's Body | first visit to Home in a browser tab only (sessionStorage), then never again in that tab; `page-loader.ts` fills the line and the count, at least 1.2 s and at most 3 s. Loader Text is a prop. The Embed inside removes it before the first paint on a repeat visit, and after 5 s if the bundle never runs |
| Design system | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=775-7263 | Style guide | 12 colours, 15 text styles, 16 buttons |
| `/privacy-policy-na/`, `-apac`, `-eu`, `/field-sales-tracker-privacy-policy/`, `/privacy-policy/`, `/legalentity/`, `/tpl/` | the live pages, word for word: `docs/content/legal.json` | Privacy Policy: North America (the master), then the other six; all 7 built in Webflow and on staging since 2026-12-14 | Legal Title and Legal Text. The prototype holds the master, `/privacy-policy` and `/tpl` (`prototype/scripts/gen-legal.mjs`; `--all` writes all seven, to test). `/tpl/` gets a noindex (the list of pages), the Field Sales Tracker policy keeps its live noindex |
| `/equipment-monitoring/` (the master), `/equipment-quoting/`, `/service-agreement-quoting/`, `/texada-customer-order-to-invoice/`, `/texada-parts-service-quoter/`, `/spe/` | the live pages, word for word: `docs/content/product-short.json` | Short product pages (Template 2); all 6 built in Webflow and on staging since 2026-12-15 | Page Hero with Picture, Intro Text, Text Feature Rows, Tabs with White Tab Panels, Text Cards, Testimonials, Form Section, Resources; each page uses only the sections its live page has. The prototype holds `/equipment-monitoring` and `/spe`. `/spe/` keeps its noindex. Open questions on the live text: `docs/handoff/as-is-questions.md` |
| `/discover-texada/` (the master), `/texada-g2-welcome/`, `/discover-texada-software-welcome-g2-feature/`, `/customertrax-by-texada-redirect/` | the live pages, word for word | Campaign pages: G2 and Discover (Template 5); all 4 built in Webflow 2026-12-16, not published yet | Page Hero with Form (Show Picture; the G2 pages send Submit Type G2Crowd and go to the G2 thank-you page), Logo Strip (with Robertson Rent-All), Text Cards, CTA, Feature Rows and Feature Rows Dark, Icon List, Thank You Quotes, Thank You Awards, Text Cards (mini footer). CustomerTRAX: Page Hero with Picture, Intro Text, no form. The Discover and G2 pages are out of the sitemap (noindex), as the sheet says. The prototype holds `/discover-texada` and `/customertrax-by-texada-redirect`. Open questions: `docs/handoff/as-is-questions.md` |
| `/design/overview`, `/design/foundations`, `/design/typography`, `/design/components`, `/design/sections`, `/design/how-to-edit`, `/design/other-classes` | | Design system, 7 pages (folder `design`) | built first; one Sg Sidebar component on all 7; excluded from search. Every section component has a row on /design/sections; /design/how-to-edit says how to use them (both have the short product page parts since 2026-12-15; /design/sections has the campaign page looks too) |
| `/design/menus` | | Menus (folder `design`) | a design system page (under Components): the five menus, open, at their real layout, shown at 70%; excluded from search |
| `/design/media` | | Media (folder `design`) | only when a page plays a video; excluded from search |

Breakpoints: 991 (tablet), 767 (mobile landscape), 479 (mobile). Checked at
1440, 820, 667 and 390. Figma has desktop 1440 only: tablet and phone are designed in the prototype.

## Variables and classes

- Variable changes, as old → new, grouped for approval: `prototype/scripts/proposed.mjs` (P1 to P11).
- New classes, with what each is for: `prototype/CLASSES.md`.
- Approval state: approved by the project owner on 2026-12-07 (with the Design system).

## CMS

| Collection | Fields | Used on |
| --- | --- | --- |
| Customer Logos | Name (plain text: the alt text), Logo (image: a white SVG cropped to the logo), Size (option: Smaller, Normal, Larger; Normal by default) | Home › Logo Strip, all items, in the collection's order. No page of its own: the collection's template page stays unpublished (project owner) |
| Challenges | Name, Title (the card's question), Text, Photo, Drawing (image, on or off), Quote (on or off: words, name, photo) | Home › Challenges: listed twice, the entries beside and the cards, in the same order |
| Teams | Name, Icon (a Phosphor name: briefcase, truck…), Summary, Point 1 to 3 (each hidden when empty), Button Label, Link, Photo, Order (number, the lists sort by it) | Home › Who we serve: listed twice, the open-and-shut list and the photo column. No page of its own |
| Testimonials | Name, Company, Quote, Photo (image, on or off: no photo shows the Initials field), Initials, Background (image: the card's photo while this quote shows), Case Study (link), Order | Home › Testimonials: listed three times, the card's photos, the photos in the pill and the quotes. No page of its own |

The content collections (Blog, News, Case Studies, Webinars, eBooks, White Papers, Infographics, with Authors and Categories) come from the CSVs in `CMS Import/` outside this repo; its README gives each column's field type. Their hubs and item pages are built in the prototype (`prototype/scripts/gen-blog.mjs`, `gen-resources.mjs`). Build with them, as they are on the live site: the three thank-you pages the eBook and White Paper forms open, `/thank-you-general/`, `/thank-you-rental/` and `/thank-you-dealer/` (the last two are not in the Sitemap sheet; project owner, 2026-12-10).

## Components to make

| Component | Used on | Props | Behaviour inside |
| --- | --- | --- | --- |
| Menu \| Solutions, Industries, Partners, Resources, About | inside Nav, and on `/design/menus` | none: edited in the component | one list each, for desktop and phone; no state of its own |
| Menu \| Item | in the menus | Icon, Label, Link | |
| Menu \| Card | in the menus | Image, Title | |
| Hero | Home | Title, Text, Pill (Tag, Text, Link, on or off), two buttons; slot for scenes | scenes change every 7 s: `hero.ts` |
| Hero \| Scene | in the Hero | Photo, Drawing, Name; variant for the drawing’s place: Right Low, Right High, Left, Center | numbers come from the order |
| G \| Footer W | every page | Text; variants Base and Top Space | |
| Footer \| Column, Footer \| Link, Footer \| Social | in the footer | Title; Label, Link, arrow on or off; Icon, Link | columns hold links in a slot |
| Menu \| Contact | in every menu and the phone menu | Label, Link, Phone | |
| Logo Strip | Home, below the hero, the campaign pages | Label; the logos come from Customer Logos; Logo Filter: left as it is, every logo with Only Where Picked off. A logo for some pages only: turn its Only Where Picked on and add its name to those pages' Logo Filter (match any) | drifts, follows scroll and drag: `logo-strip.ts` |
| Stat Cards | Home, below the logo strip | a slot for Stat Cards \| Card | |
| Stat Cards \| Card | in Stat Cards | Drawing (image, with its alt text), Value, Title, Text | the drawing is an animated SVG from the set (h1 to h3) |
| Nav | every page | Width variant: Base (1200), Wide (1360: Home, on test) | `nav.ts` |
| Footer | every page | — | — |
| Section Head | most sections | Tag, Title, Text; variants Center, Wide (Center with no width limits) | — |
| Challenges | Home | Section Head props; two lists of Challenges (CMS) | the list sticks in the middle of the space below the nav when it fits: `challenges.ts` |
| Yard | Home | Photo, Tag, Title (short sentences, one per line), Title 2 (shown once the loop closes); the six stages are fixed | sticks in its track and plays on scroll at every width (phones too since Yard story v3); reduced motion and the Designer show the finished picture: `yard.ts` |
| Solutions | Home | Section Head props; a slot of Solution Cards | — |
| Solution Card | in Solutions | Title, Text, Link, Drawing; variants Size (Third, Wide, Side, Half) and Dark | cards wrap into rows by Size; each drawing is framed to its card |
| AI Panel | Home | Section Head props; slots for Cert Badges and AI Cards (four on Home) | the cards stick and stack; the whole stack lands centred: `card-stack.ts` |
| Cert Badge | in the AI Panel | Label | — |
| AI Card | in the AI Panel | Icon, Title, Stat (on/off: Label), Text, Button Label and Link, Photo, Drawing (on/off) | — |
| Who We Serve | Home | Section Head props; two lists of Teams (CMS) | turns every 8 s from 992px up: `teams.ts` |
| Damage Calculator | Home | Section Head props, Label, Button Label and Link, Note | works: `calc.ts`; the slider and fields are the site's |
| Resources | Home, Rental, the short product pages | Section Head props, Button Label and Link; a Cards slot; variant Four Cards (four in a row, two on tablets, one on phones; the short product pages, with Show Text and Show Button off). Home's holds Latest Posts (the three newest Blog Posts, sorted by its Post order property). Rental's holds three cards from the Resource Cards group (Case Study, Webinar, eBook, Blog Post, News, White Paper, Infographic Card), each with a picker for its CMS item. Webinars, eBooks, White Papers and Infographics have an optional Card Photo; without one the card shows the Cover Image | — |
| Industries | Home | Section Head props (Wide); a slot of Industry Cards | one open at a time; a click anywhere on a closed card opens it: `industries.ts` |
| Industry Card | in Industries | Photo, Quote (on/off: Photo, Quote, Name), Title, Brands (a slot of Chips, on/off), Text, Button Label and Link | — |
| Chip | in Industry Cards | Label | — |
| Support | Home | Section Head props; a slot of Support Items; the panel's photo; Form Title, Form Line, Button Label, Phone | a Webflow Form Block (MANUAL-TODO I) |
| Support Item | in Support | Icon, Title, Line | — |
| Integrations | Home | Section Head props; Button 1 and 2 Labels and Links; Drawing | — |
| Testimonials | Home | three lists of Testimonials (CMS): the card's photos, the pill, the quotes; Testimonial Filter and Order; Show Button; Show Title (Title above the card); Show Topic (the Topic field above each quote) | turns every 9 s; the ring is the time; the card's photo fades with its quote: `quotes.ts` |
| CTA | Home, Solutions | Section Head props; Faces (on/off: two photos, in place of the tag); Button 1 and 2 Labels and Links (Button 2 on/off); Phone | — |
| Page Hero | Solutions, /branded-texada | Photo, Pill (Tag, Text), Title, Text, two buttons; Show Rotating Title (Title Start, Words 1 to 3 taking turns, Title End; Title keeps the whole line for search engines); Show Video (Video and Poster Address); Home's hero classes, one photo instead of scenes | the photo moves at 30% of the scroll (Interaction, as MANUAL-TODO C) |
| Feature Rows | Solutions, the long product pages, the campaign pages | Show Tabs, Show Tag (off hides every row's tag), Show Head with Title and Show Line (a short yellow line under the title); a slot of Feature Rows; the tabs link to the rows' ids; variant Dark (a black band, for one row with a white drawing) | the tabs stick under the nav, the row in the middle lights its tab and fills its bar, a click glides there: `feature-tabs.ts` |
| Feature Row | in Feature Rows | Tag, Title, Text, Button Label and Link, Tour (id), Tour Title (the tour's name for screen readers, such as Quote tour), Photo, Drawing, Quote (on/off); variant Media Left | Take the tour opens the Tour Popup: `tour.ts` |
| Feature Cards | Solutions | Section Head props; a slot of Feature Cards | — |
| Feature Card | in Feature Cards | Title, Text, Drawing; variant Bleed | — |
| Tabs | Solutions, the short product pages | Section Head props; a slot of Pill Tabs and a slot of Tab Panels, in the same order; variant Dark Panel (the tabs on a dark panel, used with White Tab Panels) | turn every 8 s from 992px up, the open pill fills with the time; a pick restarts it; arrow keys move: `tabs.ts` |
| Pill Tab | in Tabs | Icon, Label | — |
| Tab Panel | in Tabs | Title, Text, Photo, Drawing (on/off); the drawing's place a variant (Help, Card); variant White (a light card, for Tabs on the Dark Panel) | — |
| AI Features | Solutions | Section Head props; a slot of AI Feature Cards; Button Label and Link; the AI Panel's classes | — |
| AI Feature Card | in AI Features | Photo, Drawing, Icon, Title, Stat (on/off: Label), Text | — |
| Feature List | Solutions | Section Head props; a slot of Feature Items; Photo, Drawing; variant Media Left | the items open in turn every 8 s, as Who we serve: `teams.ts` |
| Feature Item | in a Feature List | Icon, Title, Text, Button (on/off: Label, Link) | — |
| FAQ | Solutions | Section Head props; a slot of FAQ Items | one open at a time, by height: `faq.ts`; the page's FAQ schema in its head code |
| FAQ Item | in FAQ | Question, Answer | — |
| Legal Title | the legal pages | Title (press Enter for a second line), Show Buttons, a slot of Buttons; variant Center: title and buttons in the middle of the first screen, for a page that is only a choice | — |
| Legal Text | the legal pages | Text (rich text), Contents Title; variant No Contents: no list, the text starts under the title | the contents list makes itself from the text's H2s: `post-toc.ts` |
| Page Hero with Picture | the short product pages | Photo, Tag, Title, Text (on/off), Button Label and Link (on/off), Picture (on/off: the product shot on the right) | — |
| Intro Text | the short and long product pages | Text (rich text: bold words and links), Tag and Heading (each on/off), Picture (on/off: a picture under the text, with its description), Text Below (on/off: a centred line under the picture); centred under the hero; variant Dark Blue (the dark blue panel) | — |
| Text Feature Row | in Feature Rows, the short product pages | Tag (on/off), Title, Text (rich text: lists, numbered lists, links), Picture and its description, Video Address and Title (Show Video), Button (on/off: Label, Link), Points (on/off: Small Accordion Items); variants Photo Left, Photo Right, Video Left, Top (text at the top beside a tall picture), Logo Right, Tall Tour Picture Left and Right, and Picture Right, Centred, Picture Left, Centred, Logo Right, Centred (the text in the middle beside the picture); Button 2 (on/off: Label, Link); Picture Left, Dark (inside Feature Rows Dark: white text, list with yellow checks) | the points open one at a time: `faq.ts` |
| Text Cards | the short product pages, the campaign pages | Heading (on/off), Text (on/off: a line under the heading), Anchor ID, Quick Links (on/off: Label, a slot of buttons); a slot of Text Cards; variant White Two Columns, Dark, Two Columns and others; Long Text (on/off: a paragraph or two under the heading) | — |
| Text Card | in Text Cards | Icon (on/off), Title, Text, Points (on/off), Button (on/off: Label, Link); variant Dark | — |
| Form Section | the short and long product pages, comparison and campaign pages | Title, Text (formatted: bold, italics, links, paragraphs), Anchor ID, Button Label, HubSpot Form ID, Thank-you Page, Thank-you and Error Messages; the demo form | sends to HubSpot: `hubspot-form.ts` |
| Page Hero with Form | the campaign pages | Photo, Tag (on/off), Title, Text, Anchor ID, Referral (on/off: Label, Logo and its description), the Book a Demo form: Form Title, Button Label, HubSpot Form ID, Thank-you Page, Thank-you and Error Messages; Show Department (a Department field in the form); Show Picture (a cut-out picture under the text: Picture and its description) | sends to HubSpot: `hubspot-form.ts` |
| Icon List | the G2, Discover and CustomerTRAX pages | a slot of Icon List Items, two to a row (one on phones) | none |
| Icon List Item | in Icon List | Icon (Phosphor class, such as ph ph-check), Title, Show Text with Text | none |
| ROI Calculator | the campaign pages | every word of the calculator: title, text, field labels, button, results | the sums: `roi-calc.ts` |
| Service ROI Calculator, Damage ROI Calculator | the long product pages | every word of the calculator: title, text, field labels, button, results, note | the sums: `roi-calc.ts` |
| Demo Library Hero | the demo library pages | Tag, Title, Text (rich text: bold words), Show Button (Label, Link), Links Title; a slot of Jump Links | a click on a jump link glides to its row: `jump-links.ts` |
| Jump Link | in Demo Library Hero | Label, Link (# and a row's Anchor ID) | — |
| Tour Popup Full Screen | G \| Components, on the campaign pages | a slot of Tour Embeds (Tour ID, the tour's address) | a Text Feature Row with the Tour Picture look opens the one with its Tour ID; closing stops the tour and its sound: `tour.ts` |
| Tour Popup | G \| Components, on pages with tours | one frame per tour (an Embed with the tour tool's iframe) | opens from Take the tour; Escape, backdrop or close shut it; focus kept inside and given back: `tour.ts` |

### A new short product page

1. Make the page with G | Page W, Nav Look Dark (the hero is dark).
2. In its G | Main slot put Page Hero with Picture. Photo: a wide photo, darkened on the left if it is bright behind the text. Picture on only for a product shot.
3. Then only the sections the page needs, in the live page's order, from: Intro Text, Feature Rows (with Text Feature Rows), Tabs (Pill Tabs and White Tab Panels in the same order), Text Cards, Testimonials, Form Section, Resources (pick each card's item).
4. Text, lists and links go in the rich text properties; a link to a page of the site is a page link, not a typed address.
5. Page settings: title, description, Open Graph. Switch indexing off if Google should not show it. Check it at 1440, 820 and 390, then publish.

### A new plain text page (policy, terms, notice)

1. Make the page with G | Page W and leave Nav Look on Light.
2. In its G | Main slot put Legal Title, then Legal Text.
3. Title: type it; press Enter for a second line. It is the page's H1.
4. Paste the text in Legal Text. Make each section's title a Heading 2: the contents list fills itself. Contents Title is the line above that list.
5. Short text: variant No Contents. Only a choice of buttons: Legal Title alone, variant Center, with Show Buttons on.
6. Page settings: title and description; switch indexing off if Google should not show it. Check it on a phone, then publish.

## Modules

| Module | `data-*` hooks | What it does |
| --- | --- | --- |
| hero | `data-hero-scenes`, `data-hero-scene`, `data-hero-tab` | The hero’s scenes: click, play, pause |
| logo-strip | `data-logo-strip`, `data-logo-window`, `data-logo-track`, `data-logo` (`data-size`) | Sizes each logo by its shape and Size; the drift, scroll and drag |
| parallax | `data-parallax` | Prototype only: in Webflow the hero’s parallax is an Interaction (MANUAL-TODO C) |
| challenges | `data-challenges`, `data-challenges-side`, `data-challenge-entry`, `data-challenge-card`, `data-challenge-ring` | The entry of the card at the middle of the screen opens; the side sticks centred below the nav |
| card-stack | `data-card-stack`, `data-stack-card` | AI Cards stick centred below the nav; the card behind lifts and shrinks |
| feature-tabs | `data-feature-rows`, `data-feature-tabs`, `data-feature-tab`, `data-feature-fill`, `data-feature-row` | Solutions: the sticky tabs of the Feature Rows, lit and filled by the scroll; a click glides to the row |
| tabs | `data-tabs`, `data-tab`, `data-tab-panel`, `data-tab-fill` | Pill tabs: autoplay from 992px up with the time in the pill, arrow keys, inert closed panels |
| faq | `data-faq`, `data-faq-item`, `data-faq-toggle`, `data-faq-panel` | FAQ: one open at a time |
| tour | `data-tour`, `data-tour-open`, `data-tour-frame`, `data-tour-card`, `data-tour-close`, `data-tour-title`, `data-tour-name` | The Tour Popup; the popup's name comes from the Feature Row's Tour Title (`data-tour-name`) |
| teams | `data-teams`, `data-team`, `data-team-tab`, `data-team-panel`, `data-team-fill`, `data-team-photo`, `data-team-track` | Also runs the Solutions Feature Lists (no photos there). Who we serve: opens the teams in turn, slides the photos |
| calc | `data-calc`, `data-calc-returns`, `data-calc-rate`, `data-calc-cost`, `data-calc-total`, `data-calc-say` | The damage calculator |
| industries | `data-industries`, `data-industry`, `data-industry-open`, `data-industry-link` | Opens one Industry Card at a time |
| quotes | `data-quotes`, `data-quote-bg`, `data-quote-pick`, `data-quote` | Testimonials in turn; the ring round the photo is the time; the card's photo changes with the quote |
| form-send | `data-form-send`, `data-form-done` | Prototype only: shows the thank-you a Webflow Form Block shows |
| play-in-view | `data-play-in-view` (on an Image) | An animated SVG with a play-once intro waits unseen and starts when a third of it is in view (the Integrations hub) |
| yard | `data-yard-track`, `data-yard`, `data-yard-type` (headline, then Title 2), `data-yard-chip`, and in the Yard Cycle embed `data-yard-arc`, `data-yard-runner` | Yard story v3: tint and zoom out, the loop lays out and tilts, each headline line lights while its arc draws, the loop closes and Title 2 types itself. The script splits Title into lines (Yard Phrase) at each sentence end |
| nav | `data-nav…` | Pill, full-width bar, menus in two steps, strip |
| smooth-scroll | — | Lenis |
| live-values | `data-sg-var`, `data-var`, `data-contrast` | Style guide only: prints the published variables |
| style-guide-demos, style-guide-nav | `data-sg-demo`, `data-live`, `data-sg-nav` | Style guide only |
| form-select, form-date, form-panel | `data-select`, `data-date` | Custom dropdown and calendar; form-panel is the box both open |
| form-controls | `data-check`, `data-number`, `data-slider`, `data-file`, `data-count`, `data-form-error` | The other form elements and the error messages |
| focus-mode | — | Focus rings for the keyboard only |
| grid-overlay | `data-grid-overlay` | 12 columns, Shift + G |
| empty-links | — | A `#` link does not jump |

## Decisions

- 2026-12-03 · Design frame 1440, container (S Wrapper) 1200, scaling up to 1680 (project owner; 1920 at first). The lower end is 1200, proposed. Changed 2026-12-04, below.
- 2026-12-03 · Grid: 12 columns, marks at 1440, Shift + G (project owner). Gap 20px at 1440 (confirmed 2026-12-03).
- 2026-12-03 · Navbar (project owner): fixed, z-index 99999 on G | Nav W. A pill 20px below the strip; full width after half a screen, content in the 1200 container. Opens and closes in two steps, page locked, overlay closes it. The strip hides on the way down, returns on the way up. Menus slide left or right by the place of their button. Square corners. On a white page: still a pill, in light colors. Tests: `pnpm check:nav`.
- 2026-12-03 · Style guide (project owner): website look, detailed documentation, every demo usable without affecting the page, on the 12 columns of the 1200 container. Focus rings for the keyboard only. Tests: `pnpm check:guide`.
- 2026-12-03 · liquidGL only as the nav’s background layer, if it doesn’t cost speed (project owner). It shows only under a pill at rest, and frees its memory further down the page (`nav-glass.ts`).
- 2026-12-03 · The style guide shows the published variables’ values, not typed ones (project owner). Webflow text can’t be bound to a variable, so `live-values.ts` reads the stylesheet. Names and sentences stay typed text.
- 2026-12-03 · Type system (project owner): D0 (Display), D0 M 96, D0 S 72, D1 to D4 as Figma, D5 20, D6 17. Text/Regular is Body S + Is Regular + Is One Line, Text/Small is Body XS + Is One Line. No Is Medium: Medium is the default. A text class and its combos sit on an element of their own.
- 2026-12-03 · The design work is finished: every design OK comes from the project owner now.
- 2026-12-03 · H4 24, H5 20, H6 18 (project owner). Figma has H4 at 22: 4 of its 54 H4 titles get one more line at 24. The 24px titles with no style are H4. The main type table shows the base (desktop) size.
- 2026-12-03 · Fonts: Montserrat 9.000 (official variable file, trimmed to Western letters, 52 KB) and IBM Plex Mono 2.5 Regular (IBM’s own Latin file, 18 KB), uploaded in Webflow, not hosted elsewhere.
- 2026-12-03 · Logo redrawn as SVG from Figma’s 1200 × 200 picture (10 of 240,000 pixels differ visibly), with favicon (32 × 32) and webclip for light and dark: `../Assets/brand/`.
- 2026-12-03 · Icons: Phosphor, regular and fill (project owner). What Phosphor lacks is drawn in `icons/` and built into our own icon font (`pnpm icons`, 3 KB, inside styles.css), used in the same Icon component: `ph ph-forklift`. The list from Figma’s Remix names is in the style guide.
- 2026-12-03 · Webclip: the dark one (project owner).
- 2026-12-03 · Menus (project owner): each menu is a component, placed in the navbar inside Nav Menu (the div that hides, places and slides it) and, open, on `/design/menus`. The same list is the mega menu and the phone’s folding list. A menu’s name is one Nav property, bound to its button and its phone title; AI’s name and link too. Phone titles are D6. Tests: `pnpm check:nav`.
- 2026-12-03 · No focus ring may be cut off (project owner). Test: `pnpm check:rings`.
- 2026-12-03 · The style guide’s logo, favicon and webclip can be copied (SVG code, PNG) and downloaded (SVG, WebP, PNG; logo 4800 × 800). Files in `../Assets/brand/`. Browsers can’t copy WebP.
- 2026-12-03 · Phone menu sections open and close by height (project owner).
- 2026-12-03 · Approved (project owner): text sizes on tablet and phone, the phone menu, the buttons’ hover, pressed and focus looks (no disabled look), and the red for errors, #B42318.
- 2026-12-03 · The footer always starts below the first screen (project owner): G | Main is at least 100lvh (P11).
- 2026-12-03 · The prototype is public at https://brandvm.github.io/wf-texada/prototype/ (project owner): Home (hero and footer so far), style guide, menus, navbar; the list of parts is at `/prototype/start/`. Test: `pnpm check:built <address>`.
- 2026-12-03 · Home started with the hero and the footer (project owner). The hero’s text and tabs follow the 1200 container, as the owner decided for the strip; Figma has them 40px from the edges. The scenes change by themselves and can be paused (Figma shows four states, no timing). The drawings are the animated ones from `site/` (c1 to c4).
- 2026-12-04 · The hero’s card grows and moves with the photo, not with the text (project owner): the photo covers the hero, so its scale is the larger of width ÷ 1440 and height ÷ 841; the text follows the scaling. Below 992 the card keeps to the top right.
- 2026-12-03 · Footer variants Base and Top Space (project owner). Figma’s note about draft copy at the bottom right is left out: it is not for visitors.
- 2026-12-03 · Form elements are custom (project owner): select, date, number, slider, checkbox, radio, switch, chips, file, error messages; a text area can’t be resized. Each sits over a normal field, so in Webflow editors set names, options and required in the field’s own settings. Phones keep their own select list. Tests: `pnpm check:forms`.
- 2026-12-03 · liquidGL like Apple’s Liquid Glass was tried and reverted (project owner): the settings stay as they were.
- 2026-12-03 · Lenis (project owner): lerp 0.2, the browser’s own distance, mouse and trackpad only (`smooth-scroll.ts`). No GSAP yet.
- 2026-12-03 · Style guide columns (project owner): sidebar 3, content 9; in a row 3 for the notes and 6 for the demo.
- 2026-12-04 · Scaling (project owner): the page grows from 1200 to 1440, keeps the 1440 size on screens up to 1920 wide, then grows again until it reaches the 1680 size, at 2240 wide; no jump at 1921. Was: grows up to 1680. `src/styles.css` §01 (`--size-container-wide`, `--size-container-wide-max`), the prototype's copy in `prototype.css`; test in `check-guide.mjs`.
- 2026-12-04 · Logo Strip below the hero (project owner, Figma 726:13982): the customers’ logos from an unpublished CMS collection, Customer Logos. The logos are optically even: height grows as a logo gets more compact (width ÷ height to the power −0.4), times its Size (Smaller 0.94, Normal 1, Larger 1.1, for ink). Inside the 1200 container beside the label, faded at both ends; it drifts at 32px a second, scrolling pushes it (left going down, right going up) and sets its way, it can be dragged and thrown, it eases to a stop under the mouse, and with reduced motion it only moves when dragged. Tests: `pnpm check:home`.
- 2026-12-04 · Stat Cards below the logo strip (project owner, Figma 726:14013): three cards on the 12 columns (4 each, the grid’s 20px gap; Figma 16), each with its animated drawing from the set (h1 check-in, h2 security, h3 expertise) above the value, title and text. Card corners 12px (the nearest variable; Figma 10). On tablets a card lies on its side, on phones it stands. Tests: `pnpm check:home`.
- 2026-12-04 · Hero parallax (project owner): the photos move down at 30% of the scroll and the drawing card at 15%, so the copy, the card and the photo sit at three depths; nothing for reduced motion. In Webflow an Interaction (MANUAL-TODO C).
- 2026-12-04 · Every page in `/design/` is a design system page (project owner): Menus has the same sidebar, head and rows, written by `pnpm style-guide` from `prototype/design/style-guide/pages/menus.html` (config.json › pages). Each menu shows at the navbar's width (1200), at 70% (Menu Preview Screen), so it keeps its real layout. The list of parts (`start.html`, prototype only) has its own classes in `start.css`, no longer Webflow's.
- 2026-12-04 · The style guide is called the Design system, and starts at `/design/overview` (project owner). Only what people see changes: the skill, `pnpm style-guide`, the sources in `prototype/design/style-guide/` and the Sg classes keep their names. In the prototype the old address forwards to the new one.
- 2026-12-04 · liquidGL removed (project owner): the pill keeps Figma’s 22px CSS blur (Nav Glass Is Blur); Is Solid went with it. The page `/design/navbar` is gone: the nav test runs on the style guide (dark hero) and Foundations (white page), and the style guide’s Navbar frames show Home.
- 2026-12-04 · What sticks under the nav follows it (project owner): nav.ts writes where the nav ends as `--nav-bottom`; the sidebar and the rows’ names stick 1.5em below it, and a section link glides its heading there (under the strip of links on tablets and phones), aiming again every frame, so it never snaps at the end.
- 2026-12-04 · The style guide is 7 pages (project owner): Overview, Foundations, Typography, Components, Page sections, How to edit, Other classes, under /design/, with one sidebar of pages and sections; Menus and Navbar listed under Components. It was one page of 7,300 elements. Made in the template's style guide skill (pull request waiting), so every project gets it.
- 2026-12-04 · Nothing on GitHub Pages is indexed (project owner): every page has `noindex, nofollow`, and `scripts/pages-site.mjs` stops the deploy when one doesn't. Files that aren't pages (pictures, SVGs, CSS, JS) can't carry a noindex there; no indexable page links to them.
- 2026-12-04 · One platform (Solutions) follows Figma's widths, not the 12 columns (project owner asked to match Figma): Wide 766 beside Side 414, two Thirds 373 beside a Side, two Halves; a row is 460 with a Wide card, 400 otherwise. Each drawing (h9 to h15) is framed to its card in Figma's place (the viewBox is the card's area below the drawing's top). The arrow is the Icon component in an Arrow Tile. Card padding 28 on all sides (Figma mixes 18, 28 and 32).
- 2026-12-04 · AI Panel (Figma 726:14564): two AI Cards that stick and stack; the card behind lifts 43.6px and shrinks to 964/1078, as Figma's final frame. The second card's copy (Dictate & Enhance) is the live /ai page's; its photo is Figma's back card's.
- 2026-12-04 · Sticky parts land in the middle of the space below the nav when they fit (project owner): the Challenges list and the AI Cards (the stacked pair as one block); otherwise just under the nav, and a card taller than the screen sticks high enough to be read whole.
- 2026-12-04 · The last AI Card keeps the section's padding below it when the stack leaves; the stack holds for 10em of scroll first (project owner: the card touched the panel's edge).
- 2026-12-04 · Stat pill and its value chip are pill-shaped (project owner); on phones the note goes under the chip.
- 2026-12-04 · Who we serve turns every 8 s and does not stop for the mouse or keyboard; picking a team starts its bar again and the turns go on (project owner). It turns from 992px up only (below, the open team grows and shrinks the page); the list keeps its tallest height.
- 2026-12-04 · The damage calculator works: returns a month × 12 × the unbilled share × the average repair, $151,200 at Figma's values. Figma's note "Formula to confirm with Texada" is left out (not for visitors); the formula waits for the client's OK.
- 2026-12-04 · Testimonials use real quotes from texadasoftware.com only (Tim Brakefield, Dan Matthews, Curtis Nickason of Trowelex from the case study on moving to the cloud), not Figma's five stock faces: a stranger's face next to a real customer's words would misstate who said it. A person without a photo shows initials.
- 2026-12-04 · Confirmed copy (project owner: Figma 867:1820). Applied to Home, the footer and the hub drawing. Shape changes that came with it: four AI Cards (AI Damage Detection, Service Tech Assistant, Help Assistant, Insight & Action), each with one chip instead of a value and a note; four Industry Cards (Equipment rental companies, Heavy equipment dealers, CAT dealers, Construction companies), each with the quote; Stat Cards 350+, SOC 2 Type II, 4.4 / 5; the yard's headline in two white lines; teams' second button Book a Demo; the footer's base line with the copyright, Privacy Policy and the certificates.
- 2026-12-04 · Testimonials (project owner): three for now, the other two in the pill are placeholders; the card's photo comes from the CMS per testimonial (Figma's three: dump truck, excavator, yellow excavator), under one shade.
- 2026-12-04 · Figma's stock faces stand in for the customers without a photo (project owner): Dan Matthews and Curtis Nickason show Figma's faces 2 and 3, the placeholders faces 4 and 5. They are not those people: replace them with the customers' own photos, or clear the Photo field so the initials show, before launch. Tim Brakefield keeps his own photo.
- 2026-12-04 · A closed Industry Card opens from a click anywhere on it, not only its + (project owner). Its button (Industry Open) covers the card, the + is its mark, and the keyboard ring is drawn inside the card's edge.
- 2026-12-04 · Chip text is Body XS, 13px Medium as in Figma (project owner noticed it was small). Chip is the starter's class: it held the Label style, and a Body XS text inside it shrank twice (about 9.5px at 1440). The class now sets Body XS itself and takes the theme's secondary-button colours, so its label needs no text class and it reads on light and dark sections.
- 2026-12-16 · The yard is Figma's Yard story v3 (Content page, 2667:3647 and the frames next to it), approved in the prototype at desktop, tablet and phone: the pins, cards, route, scan and captions are gone, and phones play it too (this replaces the 2026-12-04 phone decision below).
- 2026-12-04 · The yard (One connected platform) is the finished picture on phones, 767px and below, with no animation and no track to scroll (project owner). Turning a phone across 767px switches it. A phone turned sideways that is wider than 767px (844 × 390) still plays, as the breakpoints go.
- 2026-12-04 · The Solutions template is built from the content page's Rental Management (867:1823), not its alternatives beside it (a centred hero over product screens, rows with the tour built in). As the note there says, Take the tour opens a Tour Popup; a still of the tour (867:3263) stands in until the client's tours exist. The page reuses Home's components (Logo Strip, Damage Calculator, AI Panel's card, Testimonials, Resources, CTA, footer) and Home's motion: sticky parts under the nav, autoplay with a time bar that a pick restarts and that never pauses for the mouse, looping drawings, the hero's parallax.
- 2026-12-04 · On the Rental page the Damage Calculator keeps Home's confirmed copy (the frame there still has the earlier "Fleet scenario" text and the internal note "Formula to confirm with Texada"). The AI section keeps the frame's own copy ("People stay in control.", Damage Detection's text, Quoting's TBC), with Home's one-line chip. Figma's "SOLUTIION" is written Solution.
- 2026-12-04 · Approved for now, to confirm before launch (project owner): the Rental page's title "Equipment Rental Management Software | Texada Software" and its description (the hero's text); no keyword for the URL in the planning files. Listed in BUILD-NOTES › Fix before launch. The page carries an FAQPage schema of its nine questions.
- 2026-12-04 · Home's SEO (project owner): title “Heavy Equipment Software for Rentals & Dealers | Texada Software”; meta description and the Organization schema's description “Texada Software makes heavy equipment software for rental companies and dealers. More than 350 equipment businesses across North America run on Texada.” In Webflow: page settings (title, description) and the page's head code (the JSON-LD).
- 2026-12-04 · The Integrations hub (h19) plays its intro once, as it comes into view, then only loops: a dot along every line and rings spreading from the Texada mark (project owner). The drawing library has a play-once mode for intros (`{ once: true }`); the proof of concepts page has the same file.
- 2026-12-04 · The yard after Challenges (Figma 737:7570) follows the owner's recording: the photo turns dark blue under a yellow scan, the headline types itself ("One connected system / for your entire rental operation", as in Figma's text layers), then Mini excavator 2041 goes Reserved → On rent (the route draws) and Excavator 2087 Returned (AI) → Billed, with the time in the top caption. It plays on scroll (project owner): the section sticks in a track three screens tall and the scroll drives it both ways. The header is at the top (project owner); on tablets and phones the yard image sits under it. White cards as in the recording, not Figma's dark ones.
- 2026-12-11 · Several tags at once in the Tags filter, made straight in Webflow (project owner): ticking keeps the dropdown open, one chip per tag, the address keeps every tag (`?category=crm,productivity`), posts with any of them show. The look is the dropdown as it was; `data-multiple` on the select turns it on (`form-select.ts`, `list-query.ts`). /blog now; /resources when it is built. The prototype has the same on /blog and /resources since 2026-12-11 (its own copies of `form-select.ts` and `list-query.ts`).
- 2026-12-15 · Short product pages (project owner): `/equipment-monitoring` approved as the master, then the other five built from it. Live text word for word; sections the live page lacks are left out. Resources show three cards where the live page links items we have no CMS item for (Bobcat Central, Ohio CAT). The Parts & Service Quoter hero photo is a copy darkened on the left, so the white title reads.
- 2026-12-14 · Legal pages (project owner): approved in the prototype. A white title like the blog posts', no photo hero; more room above it (12em); the contents list also shows on tablets and phones, above the text; `/privacy-policy` is centred both ways. A click in a contents list adds no history step, so Back leaves the page.
- 2026-12-11 · Approved for the Webflow build (project owner): the CMS pages in the prototype, the hubs and item pages of Blog, Resources, News, Case Studies, Webinars, eBooks, White Papers and Infographics, with the CMS Import CSVs. Webflow work starts on them in its own session (rule 3).
- 2026-12-07 · Approved for the Webflow build (project owner): the Design system (the 7 /design/ pages, the variable changes P1 to P11 in `prototype/scripts/proposed.mjs`, the classes in `prototype/CLASSES.md`), Menus, and Home. The Solutions template (/solutions/rental) is not approved yet. Webflow work starts on these in its own session (rule 3); the Design system's style guide page waits for the wf-template style guide pull request (rule 5).
- 2026-12-04 · On test (project owner): a wider container, 1360px at 1440 (new variable Layout › Container / Max Width Wide, 85em, in P5), as S Wrapper Is Wide, on Home's hero and Logo Strip. The hero's tabs row has its own limit, so it takes Hero Scenes Is Wide with it: the copy and the tabs both sit 40px in. The Nav widens with them on Home (project owner): its Width variant, Wide, puts the strip, the pill (1342px), the full bar and the menus on 1360 (`main data-nav="wide"` in the prototype). The other sections and the design system pages stay on 1200.

## Open decisions

| Item | Now | Options |
| --- | --- | --- |
| Heading component | not built | one per level (H1 in the hero, H2, H3): size as variants on one single class, since Webflow has no property for the level |
| Menu links to pages the Excel does not decide | "#" | project owner |
| Webinar registration pages `/uncategorized/five-stops-to-eight-field-sales-playbook/` and `/uncategorized/equipped-qa-handle/` | left out of the CMS import | client |

## Stand-in assets and placeholders

- Hero photos: stand-ins, 1672 to 1923px wide, the largest there are. A sharp full-width photo needs 2880px or more (client).
- Footer social links, Log in, Academy, Knowledge Base and Customer Center: no addresses yet, `#` (project owner).
- Customer logos: Figma has them only as 300 × 75 PNGs (the live site the same, as WebP). They are traced to SVG (`prototype/public/images/logos/`; 97 to 100% of each shape matches the original pixels). The companies’ own vector files would be better (client).
- Industries: CAT dealers uses the Construction photo, as Figma does; its page has no URL in the Excel ("#"). Figma's button there says “For Construction”, read as a slip: the prototype says “For CAT Dealers”.
- Resources: three stand-in items with Figma's thumbnails (398 to 812px wide, under 2x on the larger screens); the real list comes from the CMS. Figma's confirmed cards name the plan, not titles: the Ascend landing page, the 2027 Rental Report (from January), one customer story, then a curated rotation.
- Integrations: the hub's six labels are the confirmed ones (874:10881); the three logos on the right are Figma's.
- Testimonials: three real quotes; the fourth and fifth are placeholders (Figma's faces, placeholder words). Dan Matthews and Curtis Nickason show Figma's stock faces (`avatar-stand-in-2/3.webp`), not their own: before launch, their real photos (client) or no photo (the initials show). The first photo is 1594px wide and the third 2130 (the originals' size), under 2x on the widest screens. Case study pages are not decided ("#").
- AI Cards: Help Assistant (a menu photo) and Insight & Action (the Leadership team photo) have stand-in photos; Figma repeats the Damage Detection photo on all four. Icons chosen per card (scan, microphone, lifebuoy, chart); Figma shows one icon on all four.
- Hero pill: “Texada Ascend, our all-new platform, is here” links to "#" (no Ascend page in the Excel).
- Rental page, Tabs: only Stay Connected has copy in Figma; the four other tabs' headings and texts are from the live site's /equipment-rental-software-rental-management/ (shortened), with drawings from the set (work order, close-out, damage, voice note) on the one Figma photo (client to confirm).
- Rental page, Feature Lists: only the first item of each has text in Figma; the others are the live site's, shortened. "[Link/tour TBC]" is Figma's placeholder button; Automate Payments links to /payments as on the live site (not decided in the Excel: check before launch).
- Rental page, Tour Popup: one still of the Create Contract screen for all three tours; the client's tour tool and its three tours are to come.
- Rental page, AI Quoting: "[What AI does for quoting at the counter: TBC with Texada]" as in Figma; no chip.
- Rental page, CTA faces: Figma's two stock photos of support staff.
- Links not decided in the Excel stay "#": the hero pill, See Analytics, Book a Demo, Get your full ROI estimate, Book a demo, Privacy Policy, View All Resources, the resources, See all integrations, Explore the API, Read Case Study.
- Sales Management page (`/equipment-rental-sales-app/`), in Webflow 2026-12-17:
  - Resources shows one card, the Field Sales Tracker blog post (project owner, 2026-12-17). The prototype's other two are not in the CMS yet: the post "Why Your Rental Reps Only Make Five Stops a Day" (not published) and "Texada's Impact at Ohio CAT" (a YouTube video, no Webinar or Case Study item). Add a Blog Post Card or Webinar Card to the Cards slot once each is in the CMS.
  - Drive Time Calculator: the formula is ours, to confirm with Texada; "Email me my breakdown" has no target yet.
  - Figma placeholders kept: the voice-notes picture and the GET STARTED tag.
  - Hero photo: the original is 1676px wide, under 2x on wide screens (client).
  - Fleet Sales list: the Scenes' photos have no description (Feature List Scene has no such property), so screen readers skip them.
  - FAQ 2's answer names Equipment CRM Suite without the link the prototype has: add it in the Designer.
- Yard: Figma's photo is 1672px wide, under 2x on screens over 836px; a sharper aerial photo would help (client). The cards and times are demo data.
