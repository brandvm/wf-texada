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
| A | Site settings › Fonts › Custom fonts | | Upload both files from `Assets/fonts/upload-to-webflow/`: Montserrat (variable, all weights) and IBM Plex Mono Regular | a font upload is a person’s step | ☐ |
| B | Site settings › General › Favicon and webclip | | Light: `favicon-light.svg`, then the dark option: `favicon-dark.svg`. Webclip: `webclip-dark-256.png` (the yellow shows better on dark). All in `Assets/brand/`. Webflow turns an SVG favicon into PNG | a site setting | ☐ |
| C | Home › Hero: an Interaction (scroll, from Hero's top at the screen's top to its bottom there) | all, not for reduced motion | Hero Photo: move Y 0 → 30% (of its height); a div around Hero Card W: move Y 0 → 15% of the hero's height. The card's own div, because an Interaction sets `transform` and Hero Card W already uses it. In the prototype `parallax.ts` stands in for it | interactions are made in the Designer | ☐ |
| D | CMS › Customer Logos, and Home › Logo Strip | | Collection: Name (plain text), Logo (image), Size (option: Smaller, Normal, Larger). Its template page stays unpublished and out of the sitemap. Logo Strip List W: a Collection List of it. Logo Strip Item: custom attribute `data-logo`, and `data-size` bound to Size. Logo Strip Logo: image bound to Logo, alt bound to Name | a list's bindings and bound attributes are set in the Designer | ☐ |
| E | Home › Logo Strip Window, Section Logo Strip | base, 767 | Window: `mask-image` and `-webkit-mask-image` as custom properties: `linear-gradient(90deg, #0000, #000 4em, #000 calc(100% - 4em), #0000)`. Section: the background's radial gradient (brand blue at 35%, from the bottom right). On 767 nothing else | custom properties and gradient stops are set by hand | ☐ |
| F | CMS › Teams, and Home › Who we serve | | Two Collection Lists of Teams sorted by Order. Team Icon: an Embed in the item, `<i class="icon-glyph ph ph-{{Icon}}"></i>`; Points 1 to 3 hidden when empty; Team Photo link and the button bound to Link; the photo list items carry `data-team-photo` | an icon class from a field, conditional visibility and list bindings are set in the Designer | ☐ |
| G | CMS › Resources, and Home › Resources | | Collection: Name, Category (option), Thumbnail, Date. The list: newest first, 3 items; Category bound to the tag, Thumbnail to the image (alt: Name), the card links to the item | list settings and bindings are set in the Designer | ☐ |
| H | CMS › Testimonials, and Home › Testimonials | | Three Collection Lists sorted by Order: the card's photos (Quotes Bg bound to Background; the list wrapper hidden from screen readers, `aria-hidden="true"`), the pill and the quotes; Photo shown when set, Initials when not (conditional visibility); Case Study bound to the button; the items carry `data-quote-bg`, `data-quote-pick`, `data-quote` | conditional visibility on a field | ☐ |
| I | Home › Support › the form | | Form Block: name "Talk to an expert", the notification address (client), field names as in the prototype, Topics as checkboxes; the success message "Thank you · We’ll be in touch soon." | form settings and messages | ☐ |
| J | Home › Teams List, Calc Total | base | Teams List: custom property `overflow-anchor: none`. Calc Total: Backgrounds › clip to text | custom properties and text clip are set by hand | ☐ |
| K | Home › Yard | base, 991, 767 | Yard Tint: Effects › Blending: Color. Yard Photo: Filters › Brightness 32%. The route: an Embed with the inline SVG (its mask and dashed path), as in the prototype. Yard Track 300svh and Section Yard sticky are Designer styles, and on 767 Yard Track height auto and Section Yard position relative (the finished picture on phones); their scroll is the script's | blend modes and an inline SVG are set by hand | ☐ |
| L | Solutions › Feature Tab Track | base | Backgrounds: a repeating linear gradient, -45deg, #d8d2c2 0–1px, transparent 1–4px, over #f0ede5. The strip's sticky top under the nav is repo CSS (`--nav-bottom`) | repeating gradient stops are set by hand | ☐ |
| M | Solutions › page settings | | Title and meta description (approved for now; confirm before launch, BUILD-NOTES); head code: the FAQPage JSON-LD from the prototype's head | page head code and SEO fields | ☐ |
| N | G \| Components › Tour Popup | | One Embed per tour with the tour tool's iframe, the frame's `data-tour-frame` set to the tour's id (contracts, reservations, online-rentals); Take the tour buttons carry `data-tour-open` with the same id | embeds and custom attributes are set in the Designer | ☐ |
| O | Solutions › Feature Item Panel, FAQ Panel | base | Display: grid (the open/shut rows are repo CSS); Feature List and FAQ List: custom property `overflow-anchor: none` | custom properties are set by hand | ☐ |
