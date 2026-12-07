# Manual Designer steps

Everything the Webflow MCP can't do, for a person to do in the Designer.
Claude adds a row the moment it hits a limit, with *why* the API can't;
the person marks it done; Claude then reads the result back (or checks it on
the canvas when the API can't read it) and says so.

Common reasons, so they don't need re-explaining (see the skill's
`lessons/mcp.md`):
- a value mixing a variable with `calc()`, a gradient or a shadow;
- conditional visibility on a CMS field; a list sourced from a
  multi-reference or multi-image field; "exclude current item";
- a link to the current CMS item, in a list or a component prop;
- tag styles that have never been set; reserved class names;
- placeholders, slot names, variant props exposed from nested instances.

How to enter a value with variables: select the class, switch to the
breakpoint, type `calc(` in the field and insert variables with the
variable picker. Gradients: Backgrounds → gradient, pick each stop from the
variables.

Letters run A, B, C… then AA, AB… and are never reused, so a letter
mentioned in GOTCHAS or a commit stays unambiguous. The next free letter is
also kept in `REVIEW.md` once the review phase starts.

Rows that change something visible on a page also get a marker there, so
the step is found on the canvas and nobody mistakes the unfinished state
for the design: a small Caption next to the element (on the style guide,
next to its specimen) with the attribute `data-manual-todo="<letter>"` and
the text "Manual step <letter>: <what>". When the row is done, Claude
removes the marker in the same batch that ticks the row. Before the build
handoff and before launch, no `data-manual-todo` may be left on any
published page (search the published HTML for it).

Categories to expect on every build. Go through them at the start and
again at each gate, so the steps are found early and not at the end:

1. **Values with variables in a calc, gradient or shadow** (negative
   section padding, nav height + padding, gradient stops).
2. **Reserved class names** (Label, Form) and **tag styles** never set
   before (All H1–H6 Headings, All Paragraphs, All Links): one property
   set by hand, then the API can do the rest.
3. **CMS bindings:** lists from a multi-reference or multi-image field,
   "exclude current item", links to the current item, conditional
   visibility, decimal number formats, date bindings.
4. **Component wiring:** slots made and named, variant props exposed from
   a nested instance, variant styles on an element with a combo class,
   conditional classes (typed text: check the published class list).
5. **Forms:** field names (type a value that differs from the one shown),
   placeholders, the notification address, the success and error states.
6. **Page settings:** sitemap and search exclusion, the 404 and password
   pages (the API can't reach utility pages), Open Graph images for CMS
   templates.
7. **Site settings:** fonts uploaded, head and footer code pasted, the
   staging password.

| ID | Where (page › element or class) | Breakpoint | Set | Why the API can't | Done |
| --- | --- | --- | --- | --- | --- |
| A | Site settings › Fonts › Custom fonts | | Upload both files from `Assets/fonts/upload-to-webflow/`: Montserrat (variable, all weights) and IBM Plex Mono Regular | a font upload is a person’s step | ☑ 2026-12-07 by Claude through the fonts API, from `prototype/public/fonts/` (the Assets folder does not exist). Montserrat is named "Montserrat Variable" so Webflow does not also load its Google copy; Family/Base points to it. Check the published HTML has no `fonts.googleapis` after the next publish. |
| B | Site settings › General › Favicon and webclip | | Light: `favicon-light.svg`, then the dark option: `favicon-dark.svg`. Webclip: `webclip-dark-256.png` (the yellow shows better on dark). All in `Assets/brand/`. Webflow turns an SVG favicon into PNG | a site setting | ☐ |
| C | Home › Hero: an Interaction (scroll, from Hero's top at the screen's top to its bottom there) | all, not for reduced motion | Hero Photo: move Y 0 → 30% (of its height); a div around Hero Card W: move Y 0 → 15% of the hero's height. The card's own div, because an Interaction sets `transform` and Hero Card W already uses it. In the prototype `parallax.ts` stands in for it | interactions are made in the Designer | ☐ |
| D | CMS › Customer Logos, and Home › Logo Strip | | Collection: Name (plain text), Logo (image), Size (option: Smaller, Normal, Larger). Its template page stays unpublished and out of the sitemap. Logo Strip List W: a Collection List of it. Logo Strip Item: custom attribute `data-logo`, and `data-size` bound to Size. Logo Strip Logo: image bound to Logo, alt bound to Name | a list's bindings and bound attributes are set in the Designer | ◐ 2026-12-07 (row W): the list is built and sorted. Left: `data-size` bound to Size on Logo Strip Item (row AG) |
| E | Home › Logo Strip Window, Section Logo Strip | base, 767 | Window: `mask-image` and `-webkit-mask-image` as custom properties: `linear-gradient(90deg, #0000, #000 4em, #000 calc(100% - 4em), #0000)`. Section: the background's radial gradient (brand blue at 35%, from the bottom right). On 767 nothing else | custom properties and gradient stops are set by hand | ☐ |
| F | CMS › Teams, and Home › Who we serve | | Two Collection Lists of Teams sorted by Order. Team Icon: an Embed in the item, `<i class="icon-glyph ph ph-{{Icon}}"></i>`; Points 1 to 3 hidden when empty; Team Photo link and the button bound to Link; the photo list items carry `data-team-photo` | an icon class from a field, conditional visibility and list bindings are set in the Designer | ◐ 2026-12-07 (row W): both lists sorted by Order (sort properties), all texts, the button, the tab icon, the panel photo and the photo card bound. Left: Points 1 to 3 hidden when empty (row AG) |
| G | CMS › Resources, and Home › Resources | | Collection: Name, Category (option), Thumbnail, Date. The list: newest first, 3 items; Category bound to the tag, Thumbnail to the image (alt: Name), the card links to the item | list settings and bindings are set in the Designer | ☑ 2026-12-07 (row W): newest three, Category, Thumbnail (alt Name) and Name bound. The card link stays `#` until the collection pages are published (row AD) |
| H | CMS › Testimonials, and Home › Testimonials | | Three Collection Lists sorted by Order: the card's photos (Quotes Bg bound to Background; the list wrapper hidden from screen readers, `aria-hidden="true"`), the pill and the quotes; Photo shown when set, Initials when not (conditional visibility); Case Study bound to the button; the items carry `data-quote-bg`, `data-quote-pick`, `data-quote` | conditional visibility on a field | ☑ 2026-12-07 (row W): the three lists sorted by Order; photos, picks, Quote, Name, Company and Case Study bound. Left in row AG |
| I | Home › Support › the form | | Form Block: name "Talk to an expert", the notification address (client), field names as in the prototype, Topics as checkboxes; the success message "Thank you · We’ll be in touch soon." | form settings and messages | ☐ |
| J | Home › Teams List, Calc Total | base | Teams List: custom property `overflow-anchor: none`. Calc Total: Backgrounds › clip to text | custom properties and text clip are set by hand | ☐ |
| K | Home › Yard | base, 991, 767 | Yard Tint: Effects › Blending: Color. Yard Photo: Filters › Brightness 32%. The route: an Embed with the inline SVG (its mask and dashed path), as in the prototype. Yard Track 300svh and Section Yard sticky are Designer styles, and on 767 Yard Track height auto and Section Yard position relative (the finished picture on phones); their scroll is the script's | blend modes and an inline SVG are set by hand | ☐ |
| L | Solutions › Feature Tab Track | base | Backgrounds: a repeating linear gradient, -45deg, #d8d2c2 0–1px, transparent 1–4px, over #f0ede5. The strip's sticky top under the nav is repo CSS (`--nav-bottom`) | repeating gradient stops are set by hand | ☐ |
| M | Solutions › page settings | | Title and meta description (approved for now; confirm before launch, BUILD-NOTES); head code: the FAQPage JSON-LD from the prototype's head | page head code and SEO fields | ☐ |
| N | G \| Components › Tour Popup | | One Embed per tour with the tour tool's iframe, the frame's `data-tour-frame` set to the tour's id (contracts, reservations, online-rentals); Take the tour buttons carry `data-tour-open` with the same id | embeds and custom attributes are set in the Designer | ☐ |
| O | Solutions › Feature Item Panel, FAQ Panel | base | Display: grid (the open/shut rows are repo CSS); Feature List and FAQ List: custom property `overflow-anchor: none` | custom properties are set by hand | ☐ |
| P | Button Color › Secondary variant, pressed state | base | Box shadow (custom property): `inset 0 0 0 100em` with the colour Colors Semantic › Button › Secondary Pressed | a shadow with a variable colour is set by hand | ☑ 2026-12-07: set through the API as a variant style on the active state (`var(...)` in the value becomes a variable link); checked in the canvas stylesheet |
| Q | Solution Card | base | Backgrounds: the gradient with the Surface Alt variables and the radial dots, as `.solution-card` in `prototype/src/css/new-classes-home.css` | gradient stops with variables are set by hand | ☑ 2026-12-07: set through the API with `var(--_colors---neutral--surface-alt)` in the gradient, which Webflow keeps as a variable link; the canvas draws it; marker removed |
| R | Nav Fill | base | Custom property `clip-path`: `inset(1.25em max(<Layout › Nav › Padding H>, calc((100% - 73.9em) / 2)) 0px max(<same>, calc((100% - 73.9em) / 2)) round 1.875em)`, the variable from the picker | a calc with a variable in a custom property is set by hand | ☑ 2026-12-07: set through the API; Webflow stored the variable as a link (`@var_variable-…`); the canvas resolves it; marker removed |
| S | Webflow Designer › Apps › Webflow MCP | | Open the Designer MCP app (the link the build session gives) and keep the tab in front while images are imported: 86 prototype images for the nav, menus, footer and Home, as WebP and SVG assets with their responsive sizes | image uploads go through the Designer app | ☑ 2026-12-07: connected; 60 images uploaded (the customer logos live in the CMS) |
| T | Nested button variants: Menu \| Contact (definition) › C \| Button; G \| Nav W › "Talk to an expert" and "Book a demo"; Hero › Button 2; Resources, Industry Card, Integrations (both), CTA › Button 2, the Testimonials "Read Case Study" button (in the list of row W) | | Button Color = Secondary on Menu \| Contact, Talk to an expert, Hero Button 2, Resources, Industry Card, Integrations ×2, CTA Button 2, Read Case Study. Button Size = Small on Menu \| Contact, Talk to an expert, Book a demo. Where a section should let editors pick, link the variant to a new prop of the section. Marker on Home | a nested instance's variant can't be chosen or exposed through the API | ☑ 2026-12-07: Button Color and Button Size exposed as variant props in the Designer, then set on every listed instance through the API |
| U | Section Head | base, 991, 767 | Add a variant Center (heading, text and chip centred, as `.section-head.is-center` in the prototype), then pick it on the Section Head inside Solutions, Resources, Industries, Integrations and CTA. Marker on Home | variant styles on a nested component, picked inside other definitions | ☑ 2026-12-07: variant Center made with the variants API (`set_variant_styles`), picked on the five Section Heads; marker removed |
| V | Icon sizes (Icon › Size, the nested Icon Size variant) | | Hero \| Pill arrow 12px; Solution Card arrow 20px; Cert Badge 16px; AI Card 24px; Support Item 20px; Industry Card plus 20px; CTA headset 20px; Support form chip and error icons 16px. Marker on Home | a nested variant | ☑ 2026-12-07: Icon Size exposed as a prop in the Designer, sizes set through the API; marker removed |
| W | Collection Lists at every `data-todo="collection-list"` placeholder (then remove the placeholder) | | Logo Strip (Customer Logos, row D), Challenges ×2 (Challenges: the list of names on the left and the cards, `prototype/index.html`; card id `challenge-<slug>`, names link `#challenge-<slug>`), Who We Serve ×2 (Teams, row F), Resources (row G), Testimonials ×3 (row H; the hooks per list are in the build notes). Marker on Home | a Collection List inside a component blocks the API's transform, so the components were made without them | ☑ 2026-12-07: all eight lists built inside the components through the API (classes, hooks, markup), then bound and sorted in the Designer through Claude in Chrome; placeholders and the marker removed. What is left is in row AG |
| X | G \| Nav W › Width variant Wide | base | Nav Strip W, Nav Menu Body and the full bar: max-width Container › Max Width Wide; Nav Bar (pill): max-width 83.875em (`new-classes-nav.css`). Check `.nav-bar.is-full.is-wide`: Is Full is set by the script, so look at it on the published staging page | variant styles were left for the Designer | ◐ 2026-12-07: Wide variant styles set through the API (Nav Strip W and Nav Menu Body: Max Width Wide; Nav Bar: 83.875em). Left: the full bar on a Wide page (`.nav-bar.is-full` keeps the normal container width; Is Full is set by the script, so check it on the published staging page and, if narrow, add the max-width on Is Full in the Wide variant in the Designer) |
| Y | G \| Page W definition › its G \| Footer W instance | | Link the Footer's Top Space variant to a new G \| Page W prop "Footer Top Space", so each page can pick it | a nested variant can't be exposed through the API | ☑ 2026-12-07: exposed in the Designer as G \| Page W › Footer Top Space (Base or Top Space) |
| Z | G \| Nav W | | Check: Section + Nav Head + Is Dark still switches Colors Semantic to the dark mode (the chain was created empty). The strip links' aria-labels ("Call …", "Email …") are typed text: change them by hand with the Phone or Email prop. The Menu \| Contact in each menu shows its own default number, not the Nav's Phone: change the default if the number changes | checks on the canvas; attribute text not bound | ☑ 2026-12-07: the nav head draws white on the canvas; the dark mode is now set on the chain itself as well. The aria-label and phone notes stay as notes for whoever edits the nav |
| AA | Damage Calculator › the button's icon | base | Add the combo Is Calculator to its Button Icon, as `.button-icon.is-calculator` in the prototype. Marker on Home | a combo on an element inside the Button component chain | ☑ 2026-12-07: done as a variant, not a combo (Rule 2): Button Content › Large Icon (Button Icon 1.2em), exposed up to C \| Button as Icon Size and picked on the Damage Calculator button; measured 1.2 times the label; marker removed |
| AB | Slots: AI Panel (Badges, Cards), Industries (Cards), Industry Card (Brands), Support (Items), Footer \| Column (Links), Hero (Scenes), Stat Cards and Solutions (Cards) | all | Check that the slot adds no box that breaks the layout: the AI Cards still stick and stack, the Industries and Support rows and the brand chips still lay out as flex rows, the footer column keeps its gap | the API shows a slot as a div; only the canvas says whether it renders as one | ☑ 2026-12-07: Webflow wraps a slot's items in a div of its own, so grids and rows laid out one box. New class Slot Contents (`display: contents`) on every slot but G \| Main; Stat Cards, Industries, Support, Solutions, AI Panel and footer columns measured on the canvas |
| AC | Hero › Hero \| Scene variants | base, 991 | Check that Right High, Left and Center move the drawing card as in the prototype (the top/left values sit on the Is Right Low combo) | a visual check | ☑ 2026-12-07: the variant styles hold the prototype's top/left (base and 991); on the canvas at 1263 × 881 the four cards sit where the formulas put them |
| AD | Links still `#` | | Hero pill and Book a demo, Menu \| Card's Book a demo, Solution Cards without a page, Industry Card "For CAT Dealers", Resources › View All, Integrations ×2, Damage Calculator, CTA Book a demo, footer links (row list in the footer notes). Switch to Page links once the pages exist in Webflow | the pages don't exist yet | ☐ |
| AE | Style panel › "Clean up unused styles" | | Don't run it before checking: the importer's empty chains `.section.is-dark.<x>` (Hero, Yard, Ai Panel, Calc Panel, Industries Panel, Hub Panel, Quotes, Cta) are on no element and can go; every class on the style guide pages is still needed (`webflow-style-guide`) | a person's decision | ☐ |
| AF | Home › Support › the form (adds to row I) | | Every field has DOM id `field`: give each its own (`talk-first-name` …) and check the published `name`. Placeholders: First name, Last name, name@company.com, Company name, Phone number. Topics: move `form-native` to the input, remove the extra label, Style Custom, name `Topics` with a value each; Rental Management checked. Hide or restyle Webflow's own Success and Error boxes (the script shows `.support-done`). `.support-form-send` around the button doesn't exist yet: create it or drop it. Marker on Home | placeholders, form ids and checkbox settings | ☐ |
| AG | Home › the CMS sections after row W | | (1) Logo Strip Item: attribute `data-size` bound to Size. (2) Who we serve: Points 1 to 3 hidden when empty (conditional visibility). (3) Testimonials: the pick's aria-label is the Name only; make it "Quote from {Name}" if the label field takes text plus a field. Quote By has no "— " before the name. (4) Challenges: card id `challenge-<slug>` and the entries' `#challenge-<slug>` links, or let the ported `challenges.ts` set them. (5) Check on staging, not the canvas: the icons (check circles, calendar, team tab icon) and the Testimonials quotes, which stay at opacity 0 until the script adds Is Active. (6) Port `teams.ts`, `quotes.ts`, `logo-strip.ts` and `challenges.ts` into the repo bundle | | conditional visibility, attribute text with a field, and checks on the published page | ☐ |
