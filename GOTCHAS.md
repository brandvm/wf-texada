# Gotchas

A running log of things that cost time on this project. Agents read it at
the start of every session and add to it when they hit something new (see
the Session protocol in `AGENTS.md`). Never delete an entry — update its
`Status` instead.

Lessons from earlier builds are in the skill, not here:
`.claude/skills/webflow-build/lessons/` (one file per area). Read the file
for the area you work in. Entries tagged `Scope: template-candidate` are
collected from client repos into those files.

## Entry format

```md
### YYYY-MM-DD · Short title
- Area: designer | css | loader | release | mcp | ci | js | perf
- Scope: project | template-candidate
- Symptom: what was observed
- Cause: why it happened
- Fix: what was done, or the workaround
- Status: open | fixed <sha> | upstreamed wf-template <sha>
- Found by: claude | codex | human
```

## This project

### 2026-12-18 · A picked CMS item that gets archived drops its card without a sound
- Area: designer
- Scope: template-candidate
- Symptom: on staging /solutions/ecommerce and /solutions/financial-management the Resources section showed two cards, not three. Their Blog Post Card and Webinar Card still read as set in the Designer and through the API.
- Cause: a "Select items" card keeps the item's id when the item is archived (the eCommerce blog post "Empower Your Equipment Rental Experience…", the Texada Pay webinar). The published list leaves archived items out, so the card is simply gone. Many webinars are archived (13 of 19 at the check).
- Fix: none yet, the owner decides the replacement (see the report). Check hand-picked Resource Cards against `isArchived`/`isDraft` in the collection (`list_collection_items`, pages of 100) before a publish, and read the card count on staging.
- Status: open
- Found by: claude

### 2026-12-18 · Home: loading screen over the canvas, first hero photo blank
- Area: designer
- Scope: template-candidate
- Symptom: in the Designer the Home canvas showed the Page Loader, and the hero showed no photo.
- Cause: the canvas runs no scripts. Page Loader is `position: fixed`, opacity 1, and page-loader.ts removes it on the live site; §02's canvas rule left it as a 40em block for editing. Hero Photo is `opacity: 0` and Hero Card W `visibility: hidden` until hero.ts adds Is Active. The assets were fine (checked with `get_asset`).
- Fix: two `canvas-preview` rules in `src/styles.css` §08 (`html.wf-design-mode` and `html:not([data-wf-domain])`): hide `.page-loader`, show the first scene's photo and card. Webflow has no "canvas only" state. They reach the canvas after a push. Select the loader in the Navigator to edit it. Any script-set state that hides a part needs the same.
- Status: fixed in `src/styles.css`, pushed with MANUAL-TODO AS to check in the Designer
- Found by: claude

### 2026-12-17 · A Collection List filter on a plain text field takes no "contains"
- Area: mcp
- Scope: template-candidate
- Symptom: to let one Testimonials item show on Home and Service, the plan was Show On "#home #service" and filters "Show On contains #home / #service". The filter was refused: "Operator 'contains' is not valid for field 'show-on' (plainText). Valid operators: equals, doesNotEqual, isSet, isNotSet."
- Cause: a filter on a plain text field only compares the whole value.
- Fix: a Switch field per page that picks its own items ("Show on Service"), and that page's filter "is on". Other pages keep their filters. An editor picks a page's quotes by flipping a switch.
- Status: done (Service quotes)
- Found by: claude

### 2026-12-17 · A quote position as its own component, so a variant list doesn't multiply
- Area: designer
- Scope: template-candidate
- Symptom: Rental needed the Feature Row quote top left on one row and top right in a narrower card on another. Feature Row already had 7 variants (media side, drawing look), and each quote position would have doubled them.
- Cause: a component has one variant list.
- Fix: the quote became a nested component, Feature Row Quote (Bottom Left base, Top Left, Top Right, Top Left Wide), its props bound to Feature Row's Quote props, so every instance kept its values. Its Variant was exposed as Feature Row's "Quote Position" in the Designer (dot beside Variant › New Variant property), then set per row through the API. The old "Quote Top" variant stopped working at once (a Feature Row variant can't reach inside the nested component), so every row that used it was moved over before the publish, and it was deleted. The Full Drawing variants also needed left 0 and width 100% at medium on Is Feature Row, which kept its tablet inset (see 2026-12-15, "A variant on the base class loses to a combo").
- Status: done, published and checked on staging 2026-12-17 (Rental, Financial, eCommerce at 1440, 991, 820, 390)
### 2026-12-17 · Webflow answered 403 "insufficient user-level permissions" until this session reconnected
- Area: mcp
- Scope: template-candidate
- Symptom: `list_sites` worked and showed only the right site, but `list_pages`, `get_site` and `query_variables` all answered 403 `insufficient_permissions` ("Your token does not have sufficient user-level permissions"). Re-authorising in another window didn't help.
- Cause: the session's MCP connection kept its old sign-in; a sign-in made elsewhere doesn't reach a session already running.
- Fix: reconnect from the session's own `/mcp` (webflow-wf-texada › Reconnect or Authenticate, Texada only). Then every call worked. `list_sites` alone is no proof the connection can write.
- Status: worked around
- Found by: claude

### 2026-12-17 · A long button label ran off a phone screen
- Area: designer
- Scope: template-candidate
- Symptom: on /welcome-to-equipped26 at 390 the button "LET ME KNOW WHEN OUR 2027 LOCATION IS LIVE" ran past the screen's edge; on /solutions/rental five "See service and parts manageme…" buttons were cut off too.
- Cause: Button Content had `white-space: nowrap` and Button Size a fixed height at every width, so a label could neither wrap nor grow the button.
- Fix: at the small breakpoint only, Button Content wraps (`white-space: normal`, centred) and Button Size takes `height: auto`, `min-height` the button height variable, and 0.75em padding top and bottom. Short labels keep their height; long ones go to two lines. Same in `prototype/src/css/new-classes.css`. Check a page's longest button label at 390.
- Status: fixed in Webflow (published to staging 2026-12-17) and the prototype

### 2026-12-17 · A switch bound to an attribute is always there: scripts that only check presence switch everything on
- Area: js
- Scope: template-candidate
- Symptom: on /platform, every Card Carousel would have run one slide at a time, every 7 AM story effect would have emptied the yard, and every rates card started on Day, though the props said otherwise.
- Cause: the prototype's scripts read a bare attribute (`hasAttribute('data-carousel-slides')`, `data-units !== undefined`, `aria-pressed="true"`). Webflow publishes a bound boolean on every instance as "true"/"false" (sometimes "True"/"False"), an empty text prop as `attr=""`, and a static `aria-pressed="false"` on every item.
- Fix: `card-carousel.ts`, `counter-story.ts` read "false" (any case) as off and "" as no value; `stage-ring.ts` starts on the rate whose price matches the total the editor typed. Before porting a prototype script, list every attribute it tests for presence and ask what Webflow will publish there when the prop is off or empty.
- Status: fixed, not pushed
- Found by: claude

### 2026-12-17 · A hook on a button's label can't live inside the nested Button Color
- Area: js
- Scope: template-candidate
- Symptom: the Service Alert "Schedule → Scheduled" and route map "Optimize → Reset" label swaps did nothing in Webflow; the clicks worked.
- Cause: the prototype put `data-alert-label` / `data-route-optimize-label` on the label div, which in Webflow sits inside the Button Color component, where a page can't add attributes. Same for the orbit's pause labels on C | Icon Button.
- Fix: the scripts fall back to the Button Color text element (`.button-content` child that is not an icon), and `module-orbit.ts` reads the pause/resume labels from the `[data-orbit]` root. Put hooks on the outer element a section owns, never inside a nested shared component.
- Status: fixed, not pushed
- Found by: claude

### 2026-12-17 · Building a big page with parallel helpers: what the transform and slots leave behind
- Area: mcp
- Scope: template-candidate
- Symptom: /platform was built by five helpers at once. Each `transform_element_to_component` left a loose instance in the Body; a ComponentSlot can't be made on a page ("Slot elements can only be inserted within a Component"); sections couldn't be put "after" G | Page W (an instance) and stayed at the Body's end.
- Cause: the transform replaces its source with an instance in place; slots exist only in definitions; nothing goes next to an instance.
- Fix: build items on the page, transform, remove the leftover instances; add slots in the definition afterwards (`scope_component_id`) and name them with `set_display_name`. At the end, one marker div in G | Main (`insert_in_slot` with `element_schema`), `move_element` every section "before" it in order, remove the marker. A whole section with 70 nested instances goes in with one `component_schema` call; set props by id afterwards. Class batches (384 actions) ran clean through `data_style_tool` in 18 calls from a CSS-to-longhand converter.
- Status: done (/platform, not published)
- Found by: claude

### 2026-12-17 · Adding fields to a shared form: three builder traps, and a switch that must read "false"
- Area: mcp
- Scope: template-candidate
- Symptom: new Form Section fields for /partners: a DivBlock label built with `set_text` came out empty; a FormTextInput came out required; a prop named "Show State/Province" was split into a group "Show State" with a prop "Province". A boolean bound to an attribute (`data-hs-adapt`) publishes `"false"` on every other Form Section, so a script that only checks the attribute is present switched them all on.
- Cause: `set_text` doesn't reach a DivBlock; the builder's text input defaults to required; a "/" in a prop name is read as group/name.
- Fix: labels as TextBlock; set `required` false on each new input; no "/" in prop names ("Show State or Province"). `hubspot-form.ts` treats `data-hs-adapt="false"` as off, and that code is pushed before the publish that adds the binding.
- Also: Webflow publishes a boolean bound to an attribute as `"True"` / `"False"`, capitalised. The first push compared with lowercase `"false"`, so on staging every other Form Section adapted until the fix (compare case-insensitively). Read the published value before writing a check on it.
- Status: fixed, case-insensitive check pushed after the first staging publish
- Found by: claude

### 2026-12-17 · A <use> copy of a moving part keeps moving with reduced motion on
- Area: css
- Scope: template-candidate
- Symptom: the staging deploy failed in `site/tests/illustrations.mjs`: "i18-saleslink: reduced motion is not the finished design". The blurred strip along the drawing's bottom showed the SalesLink window at its starting place.
- Cause: the strip was a `<use>` of the whole scene, moving window included. The drawing's `@media (prefers-reduced-motion) { #id * { animation: none } }` doesn't reach the copy a `<use>` makes, so the copy kept its first frame.
- Fix: `<use>` only still parts (the photo, the window's group), and give the copy its own animation wrapper, which the rule does reach. Run `node site/tests/illustrations.mjs` (after `pnpm build` in site/, `pnpm build:pages` in prototype/ and `node scripts/pages-site.mjs`) before pushing new drawings: `pnpm test` doesn't run it.
- Status: fixed
- Found by: claude

### 2026-12-17 · The WHTML importer's CSS: variables come in unlinked, a repeated combo name comes in empty
- Area: mcp
- Scope: template-candidate
- Symptom: classes imported with `data_whtml_builder` and its `css` for the Integrations sections had `var(--…)` values that were plain text, not links to the Webflow variables, and their names in small letters ("security card" for Security Card). A combo whose name already existed on another chain (Picture Point Fill › Is Active) came in with no styles.
- Cause: the importer stores the CSS text as given and names a class from its selector; a combo name it already knows is reused, not filled.
- Fix: after each import, set every colour, radius and size again with `update_style` and `variable_as_value`, then `rename_style` to the plain name. Fill a repeated combo by hand (here `transform: scaleX(1)`). Read every imported class back before using it.
- Status: worked around (Integrations sections)
- Found by: claude

### 2026-12-17 · One heading class for two sizes: a variant can switch the type mode
- Area: designer
- Scope: template-candidate
- Symptom: Tab Panel's Logo Panel look needed its title at D2 size; the title is a D3 heading shared by every Tab Panel.
- Cause: D2 and D3 differ only by the Typography Role mode they set; a variant can't swap a class.
- Fix: `set_style_variable_mode` on style D3 with the Logo Panel `variant_id` and D2's mode. Other Tab Panels keep D3. Check the published stylesheet for the `w-variant-<id>` rule.
- Status: done in Webflow, not published
### 2026-12-17 · Turning a section with a CMS list into a component
- Area: mcp
- Scope: template-candidate
- Symptom: Book a Demo's section held the Trust Card, whose Logos slot has a Customer Logos list. The WHTML importer also dropped every label's `for` and named the imported select "Field", and `set_style` with a combo name that didn't exist yet ("Form Field › Demo Question") answered "styles not found".
- Cause: a component can't hold a live CMS binding (see 2026-12-07); the importer keeps no `for`; `set_style` never makes a combo.
- Fix: move the Trust Card out to the Body, `transform_element_to_component` the section, add a ComponentSlot (class Slot Contents, display name "Aside"), put a plain div in the slot on the page, `move_element` the Trust Card "after" it, remove the div. The list and its bindings came through. Set `for` again with `set_attributes`, rename the select with `set_settings` key `name` (its domId stays), and `create_style` each combo before `set_style`.
- Status: done (Demo Booking on /request-demo)

### 2026-12-17 · A bare Is Active class with a transform trapped an absolute card
- Area: designer
- Scope: template-candidate
- Symptom: on staging /about the open leader's photo card covered every name in the list, so no name could be clicked; the prototype was fine.
- Cause: the site has a lone class Is Active with `transform: scaleX(1)`, so any element given `is-active` by a script gets a transform. A transformed element is the containing block for absolute children, so the card was placed inside the open item instead of the list.
- Fix: a combo Leader › Is Active with `transform: none`. When a script adds `is-active` to an element that has absolute children, check the published `.is-active` rule and reset it on that element's combo.
- Status: fixed in Webflow, waits for publish
- Found by: claude

### 2026-12-17 · Year buttons a script made became a second CMS list
- Area: designer
- Scope: template-candidate
- Symptom: the About timeline's prototype made its year buttons in `timeline.ts` from each milestone's year, so an editor could not see or change them in Webflow (PROJECT-RULES §2).
- Cause: the prototype had one list of steps and drew the row of years from it.
- Fix: a second Collection List of the same collection (Timeline Steps) in the component's Years slot, each item a DOM button bound to the Year field; both lists sort by Order. The script pairs button n with milestone n (step n + 1, after the intro) and adds only clicks, Is Active and aria-pressed. Any control a script builds from CMS items can be a second list the same way.
- Status: done in Webflow and `src/modules/timeline.ts`
- Found by: claude

### 2026-12-17 · A Collection List sort takes "ascending", not "asc"
- Area: mcp
- Scope: template-candidate
- Symptom: `set_settings` key `sort` with `[{"fieldSlug":"order","direction":"asc"}]` was refused.
- Cause: the list's sort words are `ascending` and `descending`, unlike `list_collection_items`, which takes `asc`/`desc`.
- Fix: `[{"fieldSlug":"order","direction":"ascending"}]`, sent in the same call as `source`.
- Status: noted
- Found by: claude

### 2026-12-17 · A link bound to a CMS field can't open in a new tab through the API
- Area: mcp
- Scope: template-candidate
- Symptom: About's Affiliation buttons and Leader LinkedIn links are bound to CMS Link fields; the prototype opens them in a new tab, and no API call sets it on a bound link (a static link takes `open_in_new_tab`).
- Cause: the binding replaces the link value, and its tab setting is a Designer step.
- Fix: for LinkedIn, `leaders.ts` sets `target` and `rel` as it labels the links. The Affiliation buttons open in the same tab until the setting is made in the Designer (Link settings › Open in new tab on the bound link).
- Status: open for the Affiliation buttons
- Found by: claude

### 2026-12-17 · A slot name that doesn't match leaves an empty instance
- Area: mcp
- Scope: template-candidate
- Symptom: `insert_in_slot` with a slot name the instance doesn't have answered an error, but an empty component instance was left on the page.
- Cause: the instance is made before the slot is looked up.
- Fix: read the slot names first (`query_elements` with `component_filter`, the `slots[].name` of the instance), and after a failed call search the page for the stray instance and remove it.
- Status: worked around
- Found by: claude

### 2026-12-17 · The importer left a stray class attribute on a figcaption
- Area: mcp
- Scope: template-candidate
- Symptom: after a WHTML import of a `<figure>` with `<figcaption class="…">`, the figcaption kept a custom `class` attribute beside its Webflow class.
- Cause: the importer turns a figcaption's class into a Webflow class and also copies it as a plain attribute.
- Fix: `remove_attribute ["class"]` on the figcaption after the import; read its attributes back.
- Status: worked around
- Found by: claude

### 2026-12-16 · A sibling rule hid the hero's heading on the canvas only
- Area: designer
- Scope: template-candidate
- Symptom: in the Designer, Solutions heroes showed no tag pill and no heading; the published pages were fine.
- Cause: `.hero-pill + .hero-pill.is-static` and `[data-rotate-title] + h1` hide the plain part when a switched-on alternative sits before it. On the canvas a part switched off by a visibility binding stays in the DOM (`.w-condition-invisible`, display none); the published page leaves it out, so only the canvas matched.
- Fix: `:not(.w-condition-invisible)` on the first part of each rule. Any `+` or `~` rule that stands in for "show when the switch is off" needs it.
- Status: fixed, waits for push
- Found by: human

### 2026-12-16 · A slot in a definition takes no default items through the API
- Area: mcp
- Scope: template-candidate
- Symptom: Integrations' new Types and Logos slots had to start with sample items, so a fresh drop isn't empty. `insert_component_instance` with the slot element (in the definition) as parent answered "Missing element". Binding a text block's text with key `textContent` answered "not applicable".
- Cause: the API treats a definition's slot as no parent at all (as with `move_element`, 2026-12-08). A text block's text setting is called `text`.
- Fix: fill the slot on each page instance (`insert_in_slot` with `component_schema`, then set props by id, in the order `query_elements` returns them). Default items in the definition are a Designer step. Bind text with key `text`.
- Status: worked around (Home, /design/sections, /design/component-test filled); definition defaults not set
- Found by: claude

### 2026-12-16 · A variant's background-position shorthand is dropped
- Area: mcp
- Scope: template-candidate
- Symptom: `set_variant_styles` with `background-position: "50% 100%, 0% 0%"` answered success, but the read-back had no position (AI Features, Three Cards, Blue Glow).
- Cause: the API stores the longhands only.
- Fix: send `background-position-x` and `background-position-y` (one list each, `"50%, 0%"` and `"100%, 0%"`). Also: `move_element` refuses a component instance as the anchor ("Cannot move an element before a component instance"): put a plain div in the slot, move the instances around it, remove it.
- Status: worked around (Rental, published 2026-12-16)
- Found by: claude

### 2026-12-16 · An id property can't start empty, and link values take link_mode and link_to
- Area: mcp
- Scope: template-candidate
- Symptom: `create_prop` type id with `default_text: {value: ""}` answered "cannot be normalized"; `set_component_instance_prop_values` with a `link_value` key was refused; a text search for a placeholder in a Rich Text property found its String node, and `return_parent` on it found nothing.
- Cause: an id property refuses an empty default; link values are flat keys; the String node's parent is not returned by the parent lookup.
- Fix: create the id property with no `default_text` at all (it starts empty, and the element's id is left out). Links: `{type: "link", link_mode: "url", link_to: "#Anchor"}`. To find a placeholder paragraph: query type Paragraph with `children_depth: 1` and read the String child's text.
- Status: worked around (Demo Library Hero, Text Feature Row Anchor ID)
- Found by: claude

### 2026-12-16 · Links in a dark Intro Text came out dark blue
- Area: designer
- Scope: template-candidate
- Symptom: on /equipped24-payment-confirmation the two links and the bold room rate in the Dark Intro Text were dark blue and dark ink on the dark panel.
- Cause: the `a` tag style has a fixed brand blue and `strong` Brand/Ink (see "Bold card text stays dark ink on a dark panel"); the Dark variant changes the text colour only.
- Fix: a combo Text Link › Is Inherit (color inherit) on links in dark text, and `<b>` for bold there. Checked on staging: both take the panel's text colour. On a dark panel, check every link and bold word, not only the paragraphs.
- Status: fixed, published 2026-12-16

### 2026-12-16 · HubSpot's Forms API doesn't do what the embed did on its own
- Area: js
- Scope: template-candidate
- Symptom: forms sent through the Forms API from our own markup sent the HubSpot cookie (hutk) to forms that have cookie tracking off. They also left out the hidden values the embed used to send (`form_submit_type` "Blog", "On-Demand Webinar", "Google Ads", and UTMs from the address), so those leads arrived without a source.
- Cause: the embed reads the form's settings and hidden fields itself; the API sends only what the page gives it. Tested with empty sends, which create nothing: HubSpot does not refuse a well-formed hutk on a cookie-off form, but a malformed one refuses the whole send (INVALID_HUTK, before any field check).
- Fix: `hubspot-form.ts` reads the form's public definition (`forms.hsforms.com/embed/v3/form/<portal>/<guid>/json`) on the first touch of the form. It sends hutk only when `metaData` has no `disableCookieSubmission: true` and the cookie is 32 hex digits, and adds each hidden field the markup doesn't send, with HubSpot's value or the page address's value of the same name.
- Status: fixed, not merged

### 2026-12-16 · A section dropped in through the API comes with empty slots
- Area: mcp
- Scope: template-candidate
- Symptom: Text Cards, Feature Rows, Thank You Quotes and Awards inserted on the G2 and CustomerTRAX pages had no cards, rows or badges at all, though the components show sample ones in the Designer.
- Cause: `insert_in_slot` with only a component name gives the instance's slots no children; nothing is copied from another page.
- Fix: pass the children in the same call, `component_schema: {name, slots: [{name: "Cards", children: [{name: "Text Card"}, …]}]}` (by name, not `component_id`), then read the new ids with `query_elements` and fill the props.
- Also: `move_element` can't put an element before or after a component instance ("Cannot move an element after/before a component instance"). Put a plain Div Block in the slot as a marker, move the instance next to it, then remove the marker.
- Status: worked around
- Found by: claude

### 2026-12-16 · A variant styles its class, not the tags nested in it
- Area: designer
- Scope: template-candidate
- Symptom: the dark Scale row on the campaign pages needed its list items white with a yellow check, but Card Text › li (the nested tag style) can't change by Text Feature Row's variant.
- Cause: a variant publishes as `.card-text.w-variant-<id>`; a nested `li` style has no variant form in the Designer or the API.
- Fix: one rule in `src/styles.css` (`repo-css: designer-cant`) on `.card-text.w-variant-08d5bafb… li`. If the variant is ever recreated, its id changes: update the rule.
- Status: in the repo, waits for push
- Found by: claude

### 2026-12-16 · Bold card text stays dark ink on a dark panel
- Area: designer
- Scope: template-candidate
- Symptom: on /cat-texada the bold line in the dark blue Intro Text ("We Don't Compete With Your ERP…") was dark ink on the dark panel, nearly invisible.
- Cause: `Card Text › strong` has a fixed colour, Brand/Ink. Switching it to the semantic Text Primary (white in dark sections) fixed the panel but turned bold words white inside the white comparison tables, which sit in dark sections without resetting the colour. Reverted within minutes.
- Fix: the dark panel's bold line uses `<b>` (a DOM element "b"), which inherits the section's text colour; `strong` keeps Brand/Ink. Before changing a tag style's colour to a semantic variable, check white boxes inside dark sections (the comparison tables).
- Status: worked around, published to staging 2026-12-16
- Found by: claude

### 2026-12-16 · An SVG in an Embed that keeps its wrapper's class is sized twice
- Area: designer
- Scope: template-candidate
- Symptom: the Yard's hub mark and AI spark came out about 40% and 53% of their prototype size on staging (14 px wide instead of 35).
- Cause: in the prototype the `<svg>` itself carried `yard-hub-logo`; in Webflow the Embed wrapper got that class (width 39%) and the pasted SVG kept it too, so the percentage applied to the wrapper and again to the SVG inside it.
- Fix: the class goes on the Embed only; the SVG inside has none (or one that is no Webflow class) and fills the wrapper (`width="100%"`, `height: auto`). After moving an inline SVG into an Embed, search its code for class names that are Webflow classes.
- Status: fixed in Webflow (Yard: hub logo, spark, cycle), not published
- Found by: claude

### 2026-12-16 · Two CMS items with the same name break a filter by name
- Area: designer
- Scope: template-candidate
- Symptom: the Service page's quotes showed Achille Ettore twice, though its Testimonial Filter named him once.
- Cause: Testimonials has two items called Achille Ettore (Home's copy and an older one), and a filter "Name equals" matches both. A component filter property can't filter by slug ("Unknown field 'slug'").
- Fix: filter on a field that tells them apart (here Show On equals #home). When an item is copied for one page, give the copy a name of its own, or check every page that filters by that name.
### 2026-12-16 · Turning a used text property into Rich Text: paragraphs lose their gap
- Area: designer
- Scope: template-candidate
- Symptom: Form Section's Text had to take italics and a link (the SAQ note). A property's type can't be changed, and 17 pages used it. Two pages' text had a blank line, which the plain property published as `<br><br>`.
- Cause: in a Rich Text property a blank line becomes a new `<p>`, and this site's `p` tag style has margin 0, so the paragraphs would have touched.
- Fix: a new richText property and a Rich Text element bound to it (classes Body M › Is Regular › Is Rich › Is Form Text: flex column, row-gap 1lh), each page's text copied over first (read every instance, page by page), then the old paragraph and property removed and the new one renamed "Text". Link inside: class Text Link (see "A link in a Rich Text property looked like plain text"). Before changing a shared property, find every page that uses it on staging and keep a copy of each value.
- Status: done in Webflow and the prototype, waits for publish
- Found by: claude

### 2026-12-16 · Making the hero cards bigger moved them on tablets too
- Area: designer
- Scope: template-candidate
- Symptom: after the Home hero cards grew 25% (with a new `translate` so each grows from its middle, or leftward on the right), on tablets they slid 80 to 100px left, and on a landscape tablet (900 × 700) the bigger cards and taller tabs reached the heading.
- Cause: the variant's `translate` was set at the main breakpoint only, so it also applied at 991, where the card is pinned with `right: 2.5em`. And the hero's copy sits on top of the tab row there: taller tabs push the heading up into the cards.
- Fix: at medium the combo and each Hero Scene variant keep their old `translate`; the card width is `max(15.2308em, min(19.0385em, 100vw - 39.5em))` (bigger only where it clears the heading), Counter stays 21.5em, and the tablet tabs keep 4.25em. When a size change goes with a new offset, check every breakpoint that inherits the offset, and check short screens (900 × 700) as well as tall ones.
- Also: cards sized by `max(vw, svh)` grow with the screen's height, so on squarer or taller desktop screens (iPads at 1024 × 768, 1366 × 1024, 1024 × 1366 portrait) the right-side cards ran 40 to 600px past the edge. Fix: width `min(max(Avw, Bsvh), 1.25 × A vw)` and left `min(<place on photo>, 100% - 2.5em - (1 + translate) × width)`. Laptop sizes (1280 and up at 16:9 or 16:10) are unchanged. Test 4:3 and portrait desktop sizes, not only 16:9.
- Also: the copy sits a fixed 17.45em above the hero's bottom while the cards follow the photo, so on short laptop windows (1440 × 760, 1536 × 730, 1366 × 680) the Job site card ran 20 to 43px into the heading. Its `top` is now `min(<place on photo>, 100% - 18.95em - 0.8439 × width)`: it rises to stay 1.5em above the heading. Test short windows (a browser's real height on a laptop), not only full screens.
- Status: published 2026-12-16 (sizes, and the iPad edge fix, checked on staging in Chromium and WebKit); Job site lift in Webflow, not published
- Found by: claude

### 2026-12-16 · A link in a Rich Text property looked like plain text
- Area: designer
- Scope: template-candidate
- Symptom: the new links in Rental's AI cards went live in the text's own colour, with no underline. Nobody could tell they were links.
- Cause: the prototype's `.text-link` underline was never made in Webflow, and nothing styles a link inside Body M › Is Rich. A nested `a` style can't be made through the API ("Style \"Body M > Is Rich > a\" not found").
- Fix: a class Text Link (underline 1px, offset 0.25em, 2px on hover) on each link (`set_style`). Better: nest an "All Links" style inside Body M › Is Rich in the Designer, so a link an editor adds gets it too. After adding a link, read its computed `text-decoration-line` on staging.
- Status: worked around, published 2026-12-16
- Found by: claude

### 2026-12-16 · A name came out with two dashes
- Area: designer
- Scope: template-candidate
- Symptom: on staging the Feature Row quotes read "— — Darren Carter".
- Cause: Challenge Quote By adds the dash with `::before`, and the prototype's text had it typed as well.
- Fix: the name only in the prop (and the default), with the tooltip "The name only: the dash in front is added for you." Before copying text from the prototype into a prop, check the class for `::before`/`::after` content.
- Status: fixed, published 2026-12-16
- Found by: claude

### 2026-12-15 · A logo on some pages only: a filter property on the list, and a switch in the CMS
- Area: designer
- Scope: template-candidate
- Symptom: the campaign pages' logo strips differ from the site's (one extra customer, Robertson Rent-All, on the referral pages; two fewer on /dealer), but Logo Strip's Collection List sits inside the component, so a page had no way to pick its logos.
- Cause: a list inside a component can only be filtered through a component property, and only the Designer makes one (like Sort properties, see 2026-12-07).
- Fix: a Switch field "Only Where Picked" on Customer Logos (off on the 9 usual logos, on for Robertson), and in the Designer a filter property "Logo Filter" on the strip's list, default "Only Where Picked is off". Every page that never touches the property keeps its 9 logos. A page that wants more sets the filter to match any: the default, or Name is that logo; /dealer lists its 8 names. Checked on staging: master and Altitude 10, dealer 8, Home, Rental and the comparison pages 9.
- Status: done, published 2026-12-15
- Found by: claude

### 2026-12-15 · An empty tag still draws its pill
- Area: designer
- Scope: template-candidate
- Symptom: on /rental-campaign and /branded-texada three Feature Rows sections showed an empty yellow pill above the heading. The first check of /branded-texada passed, because it looked for text, not for empty boxes.
- Cause: the live sections have no tag, but Feature Rows had no switch for its Section Head's chip, so an empty text property still showed the chip's box.
- Fix: a Show Tag property on Feature Rows (on by default, so other pages keep their tags), bound to the nested Section Head's Show Chip, and off on those three sections. Every optional label needs its own switch. When checking a page, also look for visible boxes with no text in them.
- Status: fixed, published 2026-12-15
- Found by: claude

### 2026-12-15 · A page with a background video never reaches "networkidle"
- Area: ci
- Scope: template-candidate
- Symptom: a Playwright capture of /branded-texada stopped with "page.goto: Timeout 30000ms exceeded" while waiting for "networkidle"; the other campaign pages were fine.
- Cause: the hero video keeps loading in ranges, so the network never stays quiet for 500ms.
- Fix: `waitUntil: 'load'`, then a few seconds' wait and a scroll through the page for lazy images. In the capture, a video or an iframe may still show as a grey box: say so in the note beside the screenshot.
- Status: worked around
- Found by: claude

### 2026-12-15 · Heading tag properties are made in the Designer only
- Area: mcp
- Scope: template-candidate
- Symptom: the ROI Calculator needed an H1 on its own page and an H2 everywhere else. The API has no way to make a tag property, and `update_prop` refused to rename one ("not an updatable prop type").
- Cause: a Webflow limit: tag properties are Designer-only, like variant and sort properties.
- Fix: in the Designer, Settings › purple dot beside Tag › New Tag property, set the default, Create. On a nested instance: Properties panel › dot beside the nested property › New Tag property. Pick the name there, since it can't be changed through the API later. The API then sets an instance's value with type "string" ("h1").
- Status: done (Section Head "Heading tag", ROI Calculator "Title Tag")
- Found by: claude

### 2026-12-15 · A placeholder on a custom input can be a component property
- Area: mcp
- Scope: template-candidate
- Symptom: the ROI Calculator's three number fields needed hints the editor can change; a Form Block field's placeholder can't be set through the API at all.
- Cause: on a DOM element (`dom_tag` "input") the placeholder is a plain attribute, not a form setting.
- Fix: `set_settings` key "attributes" with the placeholder's `value_binding` (source_type prop) to a text property. The call replaces the whole list, so send every other attribute (name, type, autocomplete, data hooks) with it. An empty property leaves an empty attribute, which shows nothing.
- Status: done (Fleet, Revenue and Cost Hint)
- Found by: claude

### 2026-12-15 · An on/off switch on a Form Block hides only the form inside
- Area: mcp
- Scope: template-candidate
- Symptom: Page Hero with Form's demo form card was bound to "Show Book a Demo Form". With the switch off, staging still showed the card with its "Book a Demo" title, and only the `<form>` was gone.
- Cause: a Form Block's wrapper and its form share one set of settings through the API (same domId, same visibility), so `set_visibility` on the wrapper lands on the inner form.
- Fix: put the Form Block in a plain div with Slot Contents (`display: contents`) and bind that div's visibility; set the form's own visibility back to visible. Form field placeholders still can't be set through the API ("Setting placeholder is not applicable"): type them in the Designer (Settings › Placeholder, check the focus first), then reload and read the canvas iframe's inputs.
- Status: fixed in Webflow, waits for publish
- Found by: claude

### 2026-12-15 · A tag style inside a component's Rich Text property: nest it on a stand-in
- Area: designer
- Scope: template-candidate
- Symptom: the Office Card's lines (a Rich Text property) had no space between them, and `update_style` "p" inside "Office Text" answered "Style \"Office Text > p\" not found". In the Designer the paragraphs of the property can't be selected, on the page or in the component, so "Nest selector inside of" never shows.
- Cause: a nested tag selector is made in the Designer only, and only from a tag it can select.
- Fix: add a plain Rich Text with the same class anywhere on a page (`data_element_builder` type RichText, it comes with sample paragraphs), select one of its paragraphs (`designer_tool select_element`), pick All Paragraphs in the style selector, click "Nest selector inside of <class>", then set the values through the API (`update_style` style "p", parent "Office Text", also `last-child`) and remove the stand-in. Minimise the MCP Bridge App panel, don't close it: closing it ends the connection.
- Status: done (Office Text › p)
- Found by: claude

### 2026-12-15 · Webflow drops the `hidden` attribute
- Area: designer
- Scope: template-candidate
- Symptom: the ROI Calculator's "Please fill in all required fields." showed on staging before anything was pressed, though `hidden` had been set on it through the API (accepted, no error).
- Cause: the published HTML had no `hidden` attribute. Webflow leaves it out.
- Fix: hide it by class in Webflow (Calc Note › Is Wait, display none) and show it with a combo the script adds (Is Shown, display block); `roi-calc.ts` toggles `is-shown`. Same rule as 2026-12-04 "A class's display wins over the hidden attribute": a part that starts hidden is hidden by its class.
- Status: fixed in Webflow (waits for publish) and in `src/`
- Found by: claude

### 2026-12-15 · Tab Panels were invisible in the Designer
- Area: designer
- Scope: template-candidate
- Symptom: on the canvas no Tab Panel showed, so no panel could be seen or edited.
- Cause: the Tab Panel class had opacity 0 and visibility hidden, and all panels shared one grid cell. Only Is Active, added by tabs.ts, shows one, and the Designer runs no script.
- Fix: the hiding moved to `src/styles.css` under `html:not(.wf-design-mode)`, as the lesson panels do: opacity, visibility and grid-row-start for `.tab-panel`, and the Is Active look again (that selector outranks Webflow's `.tab-panel.is-active`, so it has to be repeated). The fade timing stays on the classes in Webflow. On the canvas the panels stand under each other with a gap. Push the repo rule before taking the values off the class in Webflow, so the published page never shows all panels. To test before a publish, simulate the class change on staging: Webflow's stylesheet link has an `integrity` hash, so an edited copy is refused unless the hash is taken off the page too.
- Status: fixed 4146d01 and in Webflow, published and checked on staging 2026-12-15 (Rental, Equipment Monitoring, /design/sections; Chromium and WebKit, 1440 and 390)
- Found by: human

### 2026-12-15 · A duplicated frame component kept the old course's menu links
- Area: mcp
- Scope: template-candidate
- Symptom: the Academy frame for each new course was made by duplicating the first one. The copies still showed the first course's links in the navbar menu and the footer, and the API could not change them: the links sit in slots of the Menu and Directory instances nested inside the frame's definition.
- Cause: the props and slot tools can't reach slot contents of an instance nested in a definition (see 2026-12-07, "Props of an instance in a slot, inside a component definition, can't be set"). Duplicating copies those contents with no way to edit them through the API.
- Fix: in the duplicated frame, remove the nested Nav and Footer instances and insert new ones with `data_component_builder`, passing the whole tree in `component_schema.slots` (each course's own Menu and Directory component). Give each course its own Menu and Directory component, so a link is changed once for all its pages.
- Status: worked around (three Academy frames)
- Found by: claude

### 2026-12-15 · A text Span can't take a component property
- Area: mcp
- Scope: template-candidate
- Symptom: a word styled differently inside a heading or label, built as a text Span (what the importer makes from `<span>`), could not be bound to a text property, so an editor could not change it.
- Cause: a Span element is part of its parent's text, not an element with text settings of its own.
- Fix: build it as a DOM element with `dom_tag` "span" (`data_element_builder` type DOM) and bind its text to the property. It renders the same `<span>`.
- Status: worked around
- Found by: claude

### 2026-12-15 · A hero video over the upload limit: drop the sound track
- Area: mcp
- Scope: template-candidate
- Symptom: the Academy start video from the live site was 32.6 MB. The S3 upload after `create_asset` answered `EntityTooLarge`, `MaxSizeAllowed` 31457280: the limit is 30 MiB (31,457,280 bytes), not 30,000,000 (the skill's lessons/mcp.md has the limit).
- Cause: Webflow's limit. The video plays muted, so its AAC track was dead weight.
- Fix: `ffmpeg -i in.mp4 -c:v copy -an -movflags +faststart out.mp4` keeps the picture byte for byte (no re-encode): 30.1 MB (28.7 MiB), accepted. Check the frames match before uploading; re-encode only when removing sound is not enough.
- Status: done (Equipment CRM start page)
- Found by: claude

### 2026-12-15 · Lesson pictures came out 199px wide and soft
- Area: designer
- Scope: template-candidate
- Symptom: pictures in the Academy lessons showed at 199px in a 539px slide; after the class was set to width 100% they filled the slide but looked soft on sharp screens.
- Cause: an Image bound to a component prop publishes `sizes="(max-width: 479px) 66vw, 199px"`, so the browser picks the 500px copy. With `width: auto` it also draws the picture at that size. The style change through the API did not make Webflow work out `sizes` again, and `sizes` is a reserved attribute the API refuses.
- Fix: Lesson Picture Image width 100% (class), and in the Designer the image's Settings › Image settings › Width typed as 1080. Webflow then publishes `sizes="… 42vw"` and the browser loads the 1600px file at 2x. After an import, check every Image's published `sizes` for a small fixed px value.
- Status: fixed, checked on staging 2026-12-15
- Found by: human

### 2026-12-15 · git rebase stops at "edit" on the exFAT drive
- Area: ci
- Scope: template-candidate
- Symptom: `git rebase origin/master` in a worktree on the external drive stopped at an "edit" step with nothing applied, twice; `--continue` did nothing useful.
- Cause: macOS writes `._*` files inside the worktree's git folder (`.git/worktrees/<name>/`) on exFAT, and the rebase reads one of them as part of its plan.
- Fix: `git rebase --abort`, then `git checkout -B <branch> origin/master` and `git cherry-pick <sha>` for each commit. Delete `._*` files before `pnpm check`, which parses them too.
- Status: worked around
- Found by: claude

### 2026-12-15 · A customer without a photo: an initials picture in the CMS
- Area: designer
- Scope: project
- Symptom: Marciano Vasquez (Bobcat Central) has no photo, but the quote's round face needs one.
- Cause: the Testimonials collection has one image field for the face; there is no text fallback.
- Fix: a small initials picture (`avatar-mv.webp`, "MV" on brand blue) in the photo field. Its alt is empty, because the name is written beside it. Replace it if the client sends a real photo.
- Status: done
- Found by: claude

### 2026-12-15 · A variant on the base class loses to a combo on the same element
- Area: designer
- Scope: template-candidate
- Symptom: the Photo Left and Photo Right looks of Text Feature Row set `align-items: center`, but on staging the text stayed at the top beside the photo.
- Cause: the row's element is Feature Row › Is Top (`align-items: flex-start`). The variant was set on Feature Row and publishes as `.feature-row:where(.w-variant-…)`, which is less specific than `.feature-row.is-top`. Is Top is also the name of `.section.is-top`, so setting the variant on "Is Top" could have landed there (see 2026-12-11, "Variant styles on a combo name").
- Fix: an empty combo with a unique name at the end of the chain (Text Feature Row Root on `.feature-row.is-top`) carries the variant's align-items. Before setting a variant style, check every class on the element for the same property, and put the variant on the last, uniquely named class of the chain.
- Status: fixed in Webflow, waits for publish
- Found by: human

### 2026-12-15 · YouTube videos in blog posts came out as a thin strip
- Area: mcp
- Scope: template-candidate
- Symptom: 11 YouTube videos on 8 blog posts were 793×268px on desktop and 350×118 on a phone (about 3:1), the top and bottom of the picture cut off. Webinars and lessons were fine.
- Cause: in the CMS, each video's box had `padding-bottom:33.75%` and `data-rt-max-height="33.75%"`, though `data-rt-dimensions="800:450"` says 16:9. Not the importer: `CMS Import/_scripts/build.py` writes 56.25% and no `data-rt-max-height`, and the one post not re-saved since the import still has that. The 8 were re-saved through the API on 2026-12-14 around 04:43 UTC, and came back reshaped by Webflow with 33.75%. Most likely Webflow fills a missing `data-rt-max-height` with 33.75% when a body is saved again.
- Fix: set both values to 56.25% in each Post Body through the API (kept on save, checked field by field: only those numbers changed). When writing a video figure through the API, always give `data-rt-max-height` the same value as `padding-bottom`. To find them: search the published pages for `figure-type-video` without `padding-bottom:56.25%`.
- Status: fixed in the CMS, waits for publish
- Found by: human

### 2026-12-14 · The style guide generator repeats a section once per page
- Area: ci
- Scope: template-candidate
- Symptom: `node scripts/proposed.mjs guide` grew `design/sections` from 25 rows to about 200: Post Head, Related Posts and Webinar Head once for every blog post, news item and webinar.
- Cause: every generated page carries the same `sg:start` markers, and the generator takes each one it finds. `pnpm check:style-guide` fails on this repo too, because the Webflow-bound pages are not on the style guide yet.
- Fix: none yet. The two legal rows were put in `prototype/design/sections/index.html` by hand and the other generated pages were left as they were: don't run the generator over them until it takes each specimen name once, from one page.
- Status: open
- Found by: claude

### 2026-12-14 · The navbar without a strip stayed 13px on screen
- Area: designer
- Scope: project
- Symptom: on the Academy pages a white edge of the bar, with a piece of the button, stayed at the top when scrolling down.
- Cause: Is Strip Hidden moves the navbar up by the strip's height (47px), and the bar is 60px. The combo that switched this off was on the chain with Is Dark, which nav.ts takes away once the bar turns white.
- Fix: Section › Nav Head › Is Academy › Is Strip Hidden moves it by its whole height, and nav.ts brings a nav without a strip back when anything in it gets focus. A style that has to hold in every state can't sit on a chain with a class a script removes.
- Status: fixed, waits for push and publish
- Found by: human

### 2026-12-14 · Escape doesn't close a menu in Safari
- Area: js
- Scope: template-candidate
- Symptom: in Safari's engine a navbar menu opened with the mouse stays open on Escape, and the page stays locked.
- Cause: Safari gives a clicked button no focus, and nav.ts listens for Escape on the navbar only.
- Fix: none yet. Listen on the document while a menu is open.
- Status: open
- Found by: claude

### 2026-12-14 · A video filled only a corner of its box, and the comparison missed it
- Area: designer
- Scope: template-candidate
- Symptom: on staging the YouTube frame was 304 by 154px in a box of 539 by 303px. The position check had passed.
- Cause: the prototype styles the frame through its parent (`.webinar-video iframe`), which Webflow can't hold, so the frame came in without a class. The check compared divs, links, text and images, not iframes.
- Fix: the frame has a class of its own (Lesson Video Frame: absolute, 0 on all sides, 100%, no border). Compare iframes, videos and SVGs too, and look at a screenshot before saying a page matches. Before an import, search the prototype's CSS for selectors that end in a tag name.
- Status: fixed, on staging since the 22:45 GMT publish
- Found by: claude

### 2026-12-14 · A thank-you inside Webflow's success box was hidden by our own script
- Area: js
- Scope: template-candidate
- Symptom: after a send the Support form's card would have been empty: no form, no thank-you. Found by changing the DOM the way webflow.js does after a send; nothing was sent.
- Cause: `form-send.ts` hides the whole Form Block and shows `[data-form-done]`, made for a message beside the block. In Webflow the message sits inside `.w-form-done`, so an editor sees it in the form's Success state, and it was hidden with the block.
- Fix: `form-send.ts` leaves the block alone when the message is inside `.w-form-done`, and only gives it the focus. Test in `tests/modules.spec.mjs` for both places.
- Status: fixed 96bf447, checked on staging
- Found by: claude

### 2026-12-14 · A progressive blur was sharp along the card's edges
- Area: css
- Scope: template-candidate
- Symptom: the quote photos stayed sharp along the left and bottom edge, though the middle was blurred. It hardly showed on the truck photo, clearly on the digger and the crane.
- Cause: `filter: blur()` makes a copy see-through at its own edge, and each copy ended at the card's edge, so the sharp photo under it showed there.
- Fix: the photo and its copies run past the card (larger than the widest blur spreads) and the card cuts them off. Three or four copies, each softer, each with a mask that starts where the one before ends. On a card that opens, the copies sit in one wrapper that fades in. Check every photo and its edges, not one card.
- Also: a CMS image inside a component is copied in the Designer (copy and paste keeps its binding); one bound to a component property can be added through the API (`assetId` bound to the property).
- Status: fixed in Webflow (Testimonials, Industry Card) and the prototype (About's leader card too)
- Found by: human

### 2026-12-14 · Another session's publish took half a change live
- Area: release
- Scope: template-candidate
- Symptom: staging had the new blur classes but not the fourth photo copy.
- Cause: publishing sends the whole site. Another session published between two steps of this change.
- Fix: when sessions work in Webflow side by side, add new elements with their classes before changing a class in use, and read the published HTML for your own parts after every publish, also one you did not start.

### 2026-12-14 · A whole lesson through the API: what each builder takes
- Area: mcp
- Scope: template-candidate
- Symptom: `:focus-visible` in a WHTML import's CSS was refused; an element with a class chain that didn't exist yet was refused; an element could not be inserted beside a component instance on a page; text imported into a Rich Text property lost its spaces next to bold words and inline pictures.
- Cause: limits of the importer and the element builder. `append` into a Rich Text property fails too, and the importer takes one root element per action (five actions per call).
- Fix: `update_style` with `pseudo: "focus-visible"`; create the chain first; append on the Body, then `move_element`. Nested `component_schema.slots[].children` places a full page of components in one call. Formatted text: set the property to "x", import each paragraph "before" that paragraph in reading order, then remove it. Put the space outside the bold tag first (`</strong> and`), use `&nbsp;` beside an inline picture, then `set_image_asset` on it.
- Status: worked around
- Found by: claude

### 2026-12-14 · Another session's publish sends half-built pages
- Area: release
- Scope: template-candidate
- Symptom: staging showed an onboarding lesson as loose building blocks ("Lesson title", "Heading 1").
- Cause: a publish sends the whole site, so it also sent the page another session was in the middle of building.
- Fix: before a publish, ask the sessions in the turn list whether a page is half built. Build loose blocks and take them away in one go.

- Status: fixed, the 22:28 GMT publish has the finished lesson
- Found by: claude

### 2026-12-14 · One item in a turning list left the section empty
- Area: js
- Scope: template-candidate
- Symptom: the comparison page's Testimonials showed only a dark box and one face after Testimonial Filter left one quote.
- Cause: `quotes.ts` stopped with fewer than two quotes, before it opened the first. Webflow's markup has no Is Active; the prototype's had it typed in, so it never showed there.
- Fix: one quote is shown and nothing turns. Test every slider, tab or rotating list with one item, with the markup as Webflow publishes it.
- Status: fixed
- Found by: claude

### 2026-12-14 · Filling a component's Rich Text property with headings, lists and links
- Area: mcp
- Scope: template-candidate
- Symptom: `rich_text_inner_text` takes plain text only. The WHTML builder refused the property's `prop` id with the paragraph's id ("does not support text props") and with the instance's id ("Failed to create element from WHTML").
- Cause: the content of the property is reachable by its own element ids, without `prop`.
- Fix: set the property to one placeholder paragraph, find it with `query_elements` (type Paragraph), then `data_whtml_builder` with that id, "before" or "after", one root element per action, 5 actions per call. Links, bold, `<br>` and lists come through. Remove the placeholder last and compare the property's innerText with the source. A heading can't hold spans: a two-line title is one text property with a line break and `white-space: pre-line` on the class.
- Also: variant styles went on "Is Post", a name three classes share (see 2026-12-11, "Variant styles on a combo name"). They were cleared and put on a uniquely named combo, Legal Body.
- Also: the importer drops `target="_blank"` from links (it keeps `rel`). Set it back with `set_attributes`.
- Status: done on the 7 legal pages, checked on staging 2026-12-14
- Found by: claude

### 2026-12-14 · A contents link stopped too low and marked the section before
- Area: js
- Scope: template-candidate
- Symptom: a click in the Table of Contents left the heading 45 to 110px under the nav, so the entry above it was marked. Back went through every entry clicked before it left the page.
- Cause: the browser aims once, with the nav's height at the click (`scroll-margin-top` on `--nav-bottom`), and the nav shrinks on the way. Each `#` link adds a history step.
- Fix: `post-toc.ts` takes the click: `glideTo(heading)`, `history.replaceState`, and focus on the heading so Tab goes on from there. `glide.ts` without Lenis (touch, reduced motion) follows the nav for 0.8s instead of jumping once, and only onwards: a correction backwards turns the nav's strip round, and the page flicked up and down for 0.8s. `nav.ts` also tracks `--nav-bottom` with reduced motion now; its single reading came too early and stayed wrong.
- Status: fixed in the prototype and the repo's modules; test in `tests/modules.spec.mjs`
- Found by: claude, human

### 2026-12-14 · Deleting a collection: by hand, empty first, and its images may be shared
- Area: mcp
- Scope: template-candidate
- Symptom: the API has no way to delete a collection; in the Designer, Delete Collection stayed greyed out. Two items in other collections used image files first uploaded for the old collection, and setting the same picture again gave back the old file.
- Cause: a collection must be empty before it can go. The CMS recognises an image by its bytes, so the same picture from another address is not a new file.
- Fix: delete the items (API), reload the Designer, then CMS › the collection › Settings › View Connections (it must say "No connections") › Delete Collection. For an image with a file of its own, change its bytes without touching the picture (a title in the WebP's XMP data), upload it as an asset, set the field from its URL, then delete the asset: the CMS keeps its copy. Whether Webflow would have removed the shared files is not known; a minute after the deletion they still loaded.
- Status: done 2026-12-14 (Featured Resources, OK from the owner)
- Found by: claude

### 2026-12-14 · A matching layout can still hide missing parts
- Area: designer
- Scope: template-candidate
- Symptom: the comparison page was reported as matching the prototype, but the phone code picker was missing, the quotes section showed all six customers (two placeholders), and phone table labels read "Column name".
- Cause: only positions and sizes were compared. Script-made parts had not been ported to `src/`, and a shared CMS section shows every item until its filter is set on the page.
- Fix: compare text, images and fields per section as well as boxes, on the published page. To test code before a push, serve local `dist/` for `brandvm.github.io/<repo>/` with Playwright's `page.route`. Set Testimonial Filter on each page that quotes one customer.
- Status: fixed in Webflow and `src/`
- Found by: human

### 2026-12-14 · Repo list padding beat the Designer's
- Area: css
- Scope: template-candidate
- Symptom: Card Text lists sat 15px too far right, though the nested `ul` style in Webflow has no padding.
- Cause: `.w-richtext ul` in `src/styles.css` has the same specificity as `.card-text ul` and loads later.
- Fix: `:where(.w-richtext) ul`, so any list indent set in Webflow wins. Rich Text lists now use Webflow's 1.5em too.
- Status: fixed
- Found by: claude

### 2026-12-14 · Formatted text in a Rich Text property through the API
- Area: mcp
- Scope: template-candidate
- Symptom: `rich_text_inner_text` takes plain text only: no bold, lists or links.
- Cause: the props tool does not parse formatting.
- Fix: set the property to "x", query the instance with `element_id {component, element, prop}` for its paragraph, then import WHTML "after" that paragraph, one root element per action and in reverse order, and remove the first paragraph. Links: remove the `href` attribute, then `set_link` to the page.
- Also: a failed `insert_in_slot` (wrong slot name) leaves an empty instance behind. Select options come in only with an imported `<select>`, and changing a field's name resets its id.
- Status: worked around
- Found by: claude

### 2026-12-14 · A full-width button needs its colour layer to grow
- Area: designer
- Scope: template-candidate
- Symptom: the submit button was full width, but its yellow was not.
- Cause: the prototype's Button Color grows (flex-grow 1); the Webflow class does not.
- Fix: combo Button Color › Is Full, width 100%. The blog post form has the same fault and is not fixed yet.
- Status: fixed on the Form Section
- Found by: claude

### 2026-12-14 · Publishing turns flex 1 1 0 into flex:0
- Area: designer
- Scope: template-candidate
- Symptom: the style guide's table cells stayed at their minimum width on staging (84px), though the class reads grow 1, shrink 1, basis 0.
- Cause: Webflow's published CSS shortens `flex: 1 1 0` with a unitless basis to `flex:0`, which means grow 0. A grow other than 1 (1.4 1 0) is kept.
- Fix: set the basis to `0%`. Check the published stylesheet for `flex:0;`. Sg Content and Sg Row Demo have it too, but sit in a grid, where it does nothing.
- Status: fixed in Webflow (Sg Table Cell)
- Found by: claude

### 2026-12-14 · A card that picks its CMS item: "Select items" as a component property
- Area: designer
- Scope: template-candidate
- Symptom: an editor should pick what a card shows (one case study, one webinar) without opening the component. A new picker property connected to an existing list answered "[Conflict] The operation could not be applied to the component map".
- Cause: the list's source had been changed through the API first; the Designer then refuses the connection. The same happens with a Sort property.
- Fix: one component per collection, with a Collection List of one item. Set Items to Selected and make the property from the dot beside Select items. If it conflicts, duplicate the component: in the copy, creating and connecting work in one step. The API can't make or edit the property (not even its tooltip), but it sets an instance's pick (`selected_item_ids`) and a list's `queryMode` and `limit`. A list that shows the newest items is the same card, duplicated, with `queryMode` "dynamic", limit 3 and a Sort property.
- Also: a photo that falls back to another field needs one image only: on its binding, "If Card Photo is set → Card Photo, Else → Cover Image". Changing a duplicated list's collection works only with an emptied item. The component's canvas can stay blank although the card renders: read the canvas iframe's DOM.
- Status: done 2026-12-14 (group Resource Cards, in the Resources section's Cards slot)
- Found by: claude

### 2026-12-14 · Separators and order in the CMS panel
- Area: designer
- Scope: template-candidate
- Symptom: the owner wanted content collections and collections that only feed sections apart in the CMS panel; Webflow has no folders there and the API has no order.
- Cause: a Webflow limit.
- Fix: empty collections named "—— Primary CMS ——" and "—— Section Content ——" as dividers. Order by keyboard: focus a row's handle, Space, ArrowUp or ArrowDown once per row (about 250 ms apart), Space. A divider has a template page of its own: leave it empty and without items, and check that it isn't in sitemap.xml. This replaces the "Section Content:" prefix of the 2026-12-07 entry.
- Status: done 2026-12-14
- Found by: human

### 2026-12-13 · No list inside a list within a component
- Area: mcp
- Scope: template-candidate
- Symptom: a blog card with its category tag could not be built in a section component: "Nested Collection Lists can't be inside Components".
- Cause: a Webflow limit. A multi-reference field (Categories) can only be shown by a nested Collection List, and a component definition can't hold one.
- Fix: either a single Reference field on the collection (it binds without a nested list), or a slot in the component with the Collection List built on the page, as on /blog (then the list does not come along when the component is dropped on a new page).
- Update 2026-12-14: Blog Posts has a single Reference, Main Category, for the card's tag; the cards live in components and bind it.
- Status: worked around
- Found by: claude

### 2026-12-13 · "Example text" placeholders came back after a reload
- Area: designer
- Scope: template-candidate
- Symptom: form fields from the importer showed "Example text". Cleared in the Designer, they looked empty, but the text was back after reopening it.
- Cause: the field was focused by script and confirmed with Return, which the Designer did not save.
- Fix: select the form field, triple-click the Placeholder box, check that it has focus (otherwise Backspace deletes the element), Backspace, then Tab. Reload the Designer and read it again; check the published HTML for "Example text".
- Status: fixed, checked on staging
- Found by: claude

### 2026-12-13 · A list wrapped in an empty list loses its bullets
- Area: css
- Scope: template-candidate
- Symptom: the white papers' highlights and the steps of one blog post had no bullets or numbers on staging.
- Cause: the WordPress HTML held the list inside another list's only item. Our `.rich-text li:has(> ul:only-child) > ul` rule sets its padding to 0, so the markers fall outside the box, and Webflow's `.w-richtext ul` has `overflow: hidden`.
- Fix: the outer list was taken out of the CMS field (4 items), wording unchanged. On an import, unwrap a list item that holds only a list. The `:has()` rules in `src/styles.css` don't show the markers: don't rely on them.
- Status: fixed, checked on staging 2026-12-13
- Found by: claude

### 2026-12-13 · Lazy-loaded images in old content import as blank pictures
- Area: mcp
- Scope: template-candidate
- Symptom: a broken image in the Trowelex case study.
- Cause: the live WordPress page lazy-loads: `src` is an empty SVG and the real address is in `data-lazy-src`. The import took `src`.
- Fix: read `data-lazy-src` (or the `<noscript>` copy) when importing. Here the original logo was uploaded and the embed in the CMS corrected. Search imported HTML for `data:image/svg+xml,%3Csvg`.
- Status: fixed, checked on staging 2026-12-13
- Found by: claude

### 2026-12-11 · Page links on nav and footer props: the API reaches menus, not footer slots
- Area: mcp
- Scope: template-candidate
- Symptom: nav, menu and footer links were typed URLs (some `#`), so a slug change would not carry over. `set_component_instance_prop_values` with `link_mode: "page"` worked on the Menu | Item, Menu | Contact and C | Button instances inside the menu and nav definitions, but every Footer | Link (an instance in a Footer | Column slot inside G | Footer W) answered "not found inside component", with the footer scope, the column scope or none.
- Cause: the props tool can't reach an instance placed in a slot of a nested instance inside a definition (same limit as the 2026-12-07 entry). A link prop's default can't be a page either (`default_link.mode` takes url, email, phone, popover, modal only).
- Fix: menus and nav through the API, one call per instance. Footer links in the Designer: open the component with `designer_tool open_canvas`, `select_element` each Footer | Link, then in Properties set Link › Type › Page, open the page picker (the search field takes focus) and type the page title; the picker lists static pages only. The Designer tool needs the MCP Bridge app open in the Designer tab (open the `?app=` link in that tab). The Menu | Item, Footer | Link, nav strip, logo, phone and Privacy links still carried an imported custom `href` attribute; the published page used the prop value, but the attributes were removed (`remove_attribute ["href"]`).
- Also: the footer credit's Link setting had `openInNewTab` and `rel: noopener`, but the published `<a>` had `target="_blank"` and no `rel`. Set `rel` as a custom attribute too (`set_attributes`), then check the published HTML.
- Status: done 2026-12-11; /partners, /erp-integrations and /cat-texada were linked once their pages existed; links with no Webflow page (partner types, events, login, Academy, Knowledge Base, Customer Center, socials) stay `#`
- Found by: claude

### 2026-12-11 · Variant styles on a combo name land on another chain
- Area: mcp
- Scope: template-candidate
- Symptom: the Page Hero's Hub variant (half-screen height) read back fine on "Is Dark", but News and Webinars stayed full height. The published CSS had the values on `.section.calc-panel.is-dark` and `.section.webinar-list-section.is-dark` with the variant class, and nothing on the hero.
- Cause: `set_variant_styles` takes only a style name, with no parent chain, and resolves a common combo name like Is Dark to whichever chain it finds first. `get_variant_styles` then reads that same chain back, so the read-back looks right.
- Fix: give the component root a combo with a unique name (an empty Page Hero on `.section.hero.is-dark`) and set the variant styles on that name. A repeated `remove_properties` on the old name cleared one stray chain per call. Check the published stylesheet for `w-variant-<id>` rules after every variant style change.
- Status: fixed, checked on staging at 1440, 820, 667 and 390
- Found by: claude

### 2026-12-11 · CMS templates: what the API can and can't bind
- Area: mcp
- Scope: template-candidate
- Symptom: on the News, Webinar, eBook, White Paper and Infographic templates, several bindings failed or looked lost. A nested Categories list came out with no source. A sort set on its own call was dropped. A CMS File field was refused as an iframe `src` ("Incompatible binding"). Bindings passed in the builder's `settings` answered "Element is not inside a CMS context".
- Cause: a nested list's source is `{"collectionId": "<referenced>", "fieldSlug": "<multi-reference slug>"}`, not the field id. Source, sort and limit must go in one `set_settings` call. Attributes take only text-like fields, never File. Bindings work only after the element exists.
- Fix: create the element first, then bind it with `set_settings`. The infographic PDF frame takes its address from the Download button, which can bind a File through the C | Button Link prop: `src/modules/pdf-frame.ts` (`iframe[data-pdf-frame]`, `[data-pdf-link] a`). A HubSpot form on a template takes the item's GUID from `data-hubspot-guid`, bound to the item's form-id field, and the portal from `data-hubspot-form` (`hubspot-form.ts`). Card links set to `collectionPage` still need "Current <Item>" picked in the Designer.
- Status: worked around (code not pushed)
- Found by: claude

### 2026-12-11 · Copy and paste in the Designer keeps CMS bindings inside a component
- Area: designer
- Scope: template-candidate
- Symptom: a second copy of a CMS-bound element inside a component definition (the Challenges quote on the left, a blurred copy of the Testimonials background) would need every binding set again by hand, since the API has no CMS context there.
- Cause: none; the Designer's clipboard carries the bindings and the conditional visibility with the element.
- Fix: in Claude in Chrome, open the component (edit icon in the Components panel), select the element (the Navigator finds elements the canvas hides), cmd+c, select the parent through the breadcrumb, cmd+v (the copy is appended). Then give the copy its combo through the API (`set_style` with the component scope) and change its visibility condition in Settings. Checked: the copies render bound text and images on staging. The API reads back no CMS bindings for either the original or the copy, so check on the canvas or the published page.
- Also: `text-wrap-style` (balance, pretty) is accepted by `update_style` on tag styles and classes. There is no `figcaption` tag style until the Designer makes one.
- Status: done 2026-12-11
- Found by: claude

### 2026-12-11 · A variant's transform beats a script's Is Active combo
- Area: designer
- Scope: template-candidate
- Symptom: the Home hero cards needed one offset per scene (a variant each), but the script-added `.hero-card-w.is-active` moves the card with `transform` too.
- Cause: variant styles publish as `.hero-card-w.is-right-low:where(.w-variant-<id>)`, the same specificity as the base combo and later in the stylesheet, so a variant `transform` would win over Is Active and the card would never rise.
- Fix: put each variant's offset in the individual `translate` property (the style API takes it) and keep `transform` on Hero Card W and Is Active for the rise only. The two compose. Any variant that sets a property a script's state class also sets has the same trap.
- Status: fixed in Webflow (Hero | Scene)
- Found by: claude

### 2026-12-11 · CMS images through the API: url is required, and the CMS makes its own copy
- Area: mcp
- Scope: template-candidate
- Symptom: `update_collection_items` with an image field `{fileId, alt}` answered "Expected value to have a 'url' field".
- Cause: the CMS imports the file from its URL into its own asset (the read-back shows a new fileId under the CMS's folder), so a file id alone is not enough.
- Fix: send `{fileId, url, alt}` with the asset's URL (the Data API upload URL works). To keep an image as it is, leave the field out. A changed site asset never reaches the CMS: update every CMS field that shows it.
- Status: noted
- Found by: claude

### 2026-12-11 · A look per CMS item can't be a variant
- Area: designer
- Scope: template-candidate
- Symptom: the first Challenges card has its quote top left, the others top right. The brief asked for a variant, but the cards are items of one Collection List inside the Challenges component, and a variant applies to the whole instance.
- Cause: Webflow can't bind a class or a variant to a CMS field, and conditional visibility inside a component definition can only be set in the Designer.
- Fix: a Switch field on the collection (Quote On Left) and the combo Challenge Quote › Is Left, both made through the API. In the Designer: copy the quote block, give the copy Is Left, and set conditional visibility on both (Quote is set, and Quote On Left on or off). The editor flips a switch, never a class.
- Status: done 2026-12-11 (the Designer step through Claude in Chrome: copy and paste keeps every CMS binding of the copy)
- Found by: claude

### 2026-12-11 · Option field choices can't be added or renamed through the API
- Area: mcp
- Scope: template-candidate
- Symptom: Home's resource cards needed the categories Case Study, Webinar and E-book; the Resources Category field has Blog, Webinars and E-books.
- Cause: `update_collection_field` takes only the name, help text and required flag.
- Fix: edit the choices in the CMS collection settings, then set each item's Category through the API.
- Status: done 2026-12-11 in the collection settings (renaming a choice keeps its id, so items keep their value)
- Found by: claude

### 2026-12-11 · Webflow's default blockquote and figcaption styles reach every quote class
- Area: designer
- Scope: template-candidate
- Symptom: the Testimonials quote on Home and Rental had a grey 5px bar on its left, 10px 20px padding, and its D3 came out 36px instead of 32px at 1440 (the quote 12% taller than the prototype).
- Cause: Webflow's default stylesheet styles every `blockquote` (border-left 5px #e2e2e2, padding 10px 20px, font-size 18px, line-height 22px). The prototype's `.quote-text` only reset the margin, because a browser's own blockquote has no padding or border; an em-sized heading inside then scales from 18px.
- Fix: Quote Text resets padding, border-left, font-size and line-height (inherit) in Webflow. The `figcaption` default (margin-top 5px, text-align center) made the quote 5px taller and centred the name: Quote Who resets both. Any class on a `blockquote`, `figure` or `figcaption` needs the same; `wf:compare` shows it as a font size off by 12.5%.
- Status: fixed in Webflow, not published
- Found by: claude

### 2026-12-11 · Turning a text prop into Rich Text, and the p tag's em size inside it
- Area: mcp
- Scope: template-candidate
- Symptom: FAQ answers and AI card texts needed inline links. A prop's type can't be changed. Inside the new Rich Text the words came out 6% smaller (14.06px instead of 15px). Adding a link inside a rich text prop's paragraph through the builder answered "Elements cannot be added to Paragraph elements", and a nested Paragraph with children left Webflow's lorem ipsum paragraph behind.
- Cause: the `p` tag style sets its size in em, so inside a Body M box it multiplies Body M's size. The builder can't nest inline elements in a rich text paragraph, and the Designer can't select the paragraph of a rich text prop inside a component, so it can't nest a selector there either.
- Fix: create a richText prop, add a RichText element next to the old text (`data_element_builder`), bind its `richText` setting to the prop, copy every instance's value (`set_component_instance_prop_values` type richText; check `instanceCount` against the instances found on each page), remove the old element and prop, and rename the new prop. Give the Rich Text a combo `Body M › Is Rich` with `font-size: inherit` (and `Body M › Is Regular › Is Rich`): the p's em then lands on Body M's size, checked equal at 2560, 1440, 991, 767 and 390. Setting the whole prop again with `rich_text_inner_text` clears a stray paragraph. Inline links are a Designer step: select the words, add the link.
- Status: done 2026-12-11 (not published)
- Found by: claude

### 2026-12-11 · A component whose root is a link can't become a plain box by a switch
- Area: mcp
- Scope: template-candidate
- Symptom: Hero | Pill had to be a link with an arrow on some pages and plain text on others (Rental). Building a plain version beside its root answered "Missing element"; Webflow can't change a Link's tag, and visibility binds to a switch but never to its opposite.
- Cause: a component's root has no parent inside the definition, and Webflow has no "not" for a boolean binding.
- Fix: build the new tree on a page (a Slot Contents div holding the Link and a plain Hero Pill Is Static div), `transform_element_to_component`, bind the link's visibility to Is Link, and hide the plain one with `.hero-pill + .hero-pill.is-static { display: none }` in `src/styles.css` (designer-cant). Then put the new instance in each parent definition (`insert_component_instance` prepend into the wrapper, since nothing goes next to an instance), bind its props to the parent's, remove the old instance, and unregister the old component once its instance count is 0. Until the bundle with the rule is on staging, the canvas and the published page show both versions where Is Link is on: push before publishing.
- Status: done 2026-12-11 (not pushed, not published)
- Found by: human

### 2026-12-11 · Forms and select options through the importer
- Area: mcp
- Scope: template-candidate
- Symptom: a WHTML import of `<div class="post-form w-form"><form class="form">` gave a Block "Post Form" holding a new Form Block with class Form on the wrapper, the `<form>` with no class, and Webflow's own success and error messages added; every `<label for>` was dropped. On /blog the Sort select's options had lost `data-query-value`, so the address said `sort=date-desc` for the default.
- Cause: the importer makes its own Form Block around any `<form>` and moves the `w-form` div's class list one level off. Webflow keeps no attributes on select options, and the MCP can't set any.
- Fix: move the Form Block out, give it the wrapper's class and the `<form>` its own, move the done and fail boxes into it, remove the old Block, and set each label's `for` with `set_attributes`. The submit button is a DOM `button` built with the builder, as on the Support form. `list-query.ts` treats a select's first option as its default when it carries no `data-query-value`.
- Status: fixed on the Blog post template and /blog (code not pushed)
- Found by: claude

### 2026-12-11 · Finsweet in its own file
- Area: perf
- Scope: template-candidate
- Symptom: index.js was 204 KB on every page, 111 KB of it Finsweet List, used only on the hubs.
- Cause: the registry's dynamic `import()` is inlined, since the bundle is one classic script without splitting.
- Fix: `src/finsweet.ts` is its own entry (`dist/finsweet.js`); `finsweet-loader.ts` in index.js adds it only when an element carries an `fs-…` attribute, from `WFC.source` with the same cache key. Modules that need the List instances use Finsweet's own queue (`window.FinsweetAttributes.push(['list', cb])`), which now waits for an attribute not started yet. index.js is 89 KB. No loader.html change.
- Status: fixed, not pushed
- Found by: claude

### 2026-12-11 · CMS lists on the canvas, inside components and inside links
- Area: mcp
- Scope: template-candidate
- Symptom: the Blog list showed "This collection does not contain any items" on the canvas; nested Categories lists in the card were refused; the card link pointed nowhere; the `fs-list-*` attributes were missing after the import.
- Cause: (1) the canvas shows no Draft items, and every item made through the API is a Draft unless told otherwise. (2) Webflow refuses a Collection List inside a Link ("Collection List Wrapper can not be placed in a Link"). (3) `static_link {mode: "collectionPage"}` sets the type but leaves Page on "Choose a collection page", and reads back the same either way. (4) The WHTML importer drops every `fs-*` attribute (it keeps `data-*` and `aria-*`). (5) Removing a nested list's Empty State element removed the whole nested list. (6) A CMS list can't be bound inside a component definition through the API.
- Fix: (1) set imported items `isDraft: false` (ready to publish, not live) with the owner's OK. (2) Put nested lists beside the link in the Collection Item, which takes `position: relative` (Legacy Resource Item). (3) Pick "Current <Item>" in the Designer: Settings › Page. (4) Re-add `fs-*` with `set_attributes` after every import. (5) Empty the Empty State's child instead of the Empty State. (6) Give the component a slot and build the Collection List in it on the page, where the API binds it.
- Also: Finsweet List takes its pagination box and page buttons only from inside the Collection List Wrapper, where Webflow allows nothing of ours (\"Div Block can not be placed in a Collection List Wrapper\"); otherwise it uses Webflow's hidden native pagination and shows no page numbers. And past 100 items it needs that native Next link and page count (Show page count on). `src/modules/finsweet.ts` moves the nav into the wrapper before Finsweet starts, with the native pagination first inside it; the wrapper carries Blog List Wrap for the gap. Checked on staging: 15 pages, 129 posts.
- Status: worked around on /blog
- Found by: claude

### 2026-12-11 · Post bullets and the first table row read Webflow variables by name
- Area: css
- Scope: project
- Symptom: the prototype's accent bullets and tinted first row in post tables can't be styled in Webflow.
- Cause: the Designer can't select `::marker`, and the tables in imported posts sit in embeds, so no row inside them can be selected.
- Fix: two rules in `src/styles.css` §05 read `--_colors-semantic---text--accent` and `--_colors-semantic---background--surface-alt` by name, approved by the owner on 2026-12-11 (AGENTS.md CSS policy item 4). Renaming those variables in Webflow breaks only these two looks: update the names in `src/styles.css`.
- Status: fixed, not pushed
- Found by: human

### 2026-12-11 · Rich Text tag styles: nest in the Designer, fill through the API
- Area: mcp
- Scope: template-candidate
- Symptom: `update_style` with style "figure" and parent "Rich Text" answered "Style \"Rich Text > figure\" not found"; the API can't make a nested tag selector.
- Cause: a selector like `.rich-text h2` is made in the Designer: select the tag inside a Rich Text, pick "All H2 Headings" in the style selector, then "Nest selector inside of Rich Text".
- Fix: nest each tag once in the Designer (a Rich Text made with `data_element_builder` type RichText arrives with Webflow's sample content: every heading, lists, link, bold, quote). Then `update_style` with `style_name` the tag and `parent_style_names: ["Rich Text"]` sets values, breakpoints, hover and `var()` links. A WHTML import of `<div class="rich-text w-richtext">` gives a plain Block, not a Rich Text. Figures need a real image in the Rich Text first.
- Status: worked around
- Found by: claude

### 2026-12-11 · The Current state shows only on a link to a page
- Area: designer
- Scope: template-candidate
- Symptom: the state menu of a link to `#` had no Current; the API's pseudo list has none either. Finsweet List v2 marks the page button with `w--current`.
- Cause: the Designer shows Current only for a link that points to the page being edited.
- Fix: link the sample to its own page (`set_link` linkType page), select it: the Current chip appears on its own. Set colours with the swatch, which opens a variable search with focus. Don't type into the Custom properties value field: the click didn't take focus, and the keystrokes ran Designer shortcuts (comment mode, the Settings tab). Nothing changed, checked through the API.
- Status: done for Blog Page
- Found by: claude

### 2026-12-11 · Which vendor properties the style API takes
- Area: mcp
- Scope: template-candidate
- Symptom: `-webkit-mask-image` and `-webkit-box-orient` were refused ("Invalid style property"); `-webkit-line-clamp` returned success but was not stored; `line-clamp` was refused.
- Cause: the API takes only properties the Designer knows.
- Fix: `mask-image` works unprefixed (Post Toc List › Is More). The line clamp stays in `src/styles.css` (designer-cant). After any call with an unusual property, read the style back: a success can hide a dropped property.
- Status: noted
- Found by: claude

<!-- Add new entries here, newest first. -->

### 2026-12-08 · The "Made in Webflow" badge covered the page status pill
- Area: css
- Scope: template-candidate
- Symptom: on webflow.io staging the fixed "Made in Webflow" badge sits bottom right, over the status pill every page carries.
- Cause: Webflow adds the badge (`.w-webflow-badge`) to every page of a site on a free or starter plan. webflow.js injects it at runtime, so the Designer can't select or hide it.
- Fix: `src/styles.css` §03 hides it with `display: none !important` (`repo-css: override-webflow`, asked for by the owner on 2026-12-08). Once the site is on a paid site plan, turn the badge off in Site settings › General instead and remove the rule. Check on staging that it really hides: webflow.js sets inline styles on the badge.
- Status: open. On 2026-12-08 the published staging pages had no badge in the DOM at all, so the rule is a guard for now and its effect is not yet seen.
- Found by: claude

### 2026-12-03 · Style guide demos: what made them annoying, and the fix
- Area: js
- Scope: template-candidate
- Symptom: `inert` specimens could not be tried; without it, `#` links jumped to the top, links left the page, forms sent, and a framed page caught the mouse wheel.
- Cause: the generator strips hooks and marks specimens inert, because nothing kept live ones harmless.
- Fix: the generator's `live` option, and `src/modules/style-guide-demos.ts`: links and forms stopped inside `[data-sg-demo]`, frames get the mouse only after a click, jumps use `replaceState`. `scripts/check-guide.mjs` clicks everything and compares place, height, address and history.
- Status: fixed (generator options wait in Planning/wf-template-next.patch)
- Found by: human

### 2026-12-03 · The style guide shows the snapshot's values, not the proposed ones
- Area: designer
- Scope: template-candidate
- Symptom: with the design's colours in `proposed.css`, the style guide drew the new colour next to the starter's old value and name, and left every new variable out.
- Cause: `gen-style-guide.mjs` reads `webflow-snapshot/` only.
- Fix: `prototype/scripts/proposed.mjs` holds each change once, writes `proposed.css`, and gives the generator a merged copy of the snapshot (`.proposed/`). The snapshot stays what Webflow has, so `check:drift` still works. Better in the template: let the generator and the check read a proposals file.
- Status: worked around
- Found by: claude

### 2026-12-03 · liquidGL as a nav layer: what it needs
- Area: perf
- Scope: template-candidate
- Symptom: frost above 2 shows grain, and white text on the clear glass is hard to read.
- Cause: the frost is a noise blur, and the glass adds no darkening of its own.
- Fix: `src/modules/nav-glass.ts`: an absolute layer behind the content, frost 2, resolution 2, a 35% dark tint. Snapshot the hero only (a long page is over the texture limit), load it after idle, and keep the CSS blur for touch, reduced motion, save-data, under 4 cores and Safari (its notes call panes wider than half the window unstable there). 47 KB gzipped, its own file. Measured on one Mac (M3 Pro, Chrome): 60 frames a second, no slow frames, about 2% of a core when idle.
- Status: removed 2026-12-04 (the owner took liquidGL out; the pill keeps the CSS blur)
- Found by: claude

### 2026-12-03 · A dataset marker on html matched the module's own selector
- Area: js
- Scope: project
- Symptom: after start, `querySelector('[data-nav-glass]')` returned `<html>`.
- Cause: `document.documentElement.dataset.navGlass = …` writes `data-nav-glass` on html.
- Fix: the marker is `data-glass-ready`.
- Status: fixed; the module was removed with liquidGL on 2026-12-04
- Found by: claude

### 2026-12-03 · liquidGL's canvas stays when its layer fades
- Area: js
- Scope: template-candidate
- Symptom: scrolling up and down fast showed the glass behind the white bar; 7 to 8 slow frames where the bar changes shape.
- Cause: the library draws on its own canvas, as big as the window. Fading or restyling the target element does not touch it.
- Fix: `nav-glass.ts`: canvas and layer to opacity 0 in 100ms, then `display: none` (no box, so the library skips the frame), back after the pill has settled, `lens.destroy()` after 4 s. Freed roughly 100 MB of graphics memory (one Mac, noisy); made again without a long task. Test in `check-nav.mjs`.
- Status: fixed, then removed with liquidGL on 2026-12-04
- Found by: human

### 2026-12-03 · Lenis: use its own frame loop, and wait for rest in tests
- Area: js
- Scope: template-candidate
- Symptom: none shipped. A hand-written loop that stops at rest makes the first scroll after a pause jump.
- Cause: Lenis counts the time since its last frame. `autoRaf` (1.3.30) already stops at rest and handles this.
- Fix: `autoRaf: true`. Sideways scrollers also need `overflow-y: hidden`, or `allowNestedScroll` hands them the vertical wheel. In Playwright at `deviceScaleFactor: 2` the wheel event reports half the distance: measure at 1, or in a real window. A test that scrolls by script must first wait for the glide to end.
- Status: fixed
- Found by: claude

### 2026-12-03 · Showing variable values on a Webflow page
- Area: designer
- Scope: template-candidate
- Symptom: a style guide's typed values go stale when someone changes a variable.
- Cause: no way found to bind text to a variable (Webflow's variables are colors, sizes, percentages, numbers and fonts).
- Fix: `live-values.ts` reads `document.styleSheets` (Webflow's CSS link allows it) and rewrites `[data-sg-var]`, `[data-var]` and `[data-contrast]`. New and deleted variables are marked. The Designer canvas shows the typed text, since scripts don't run there.
- Status: works in the prototype; the stylesheet read was tried on staging, the module was not
- Found by: claude

### 2026-12-03 · Weight as a combo: what keeps it safe in Webflow
- Area: designer
- Scope: template-candidate
- Symptom: none shipped. A Weight class can lose to a type class made after it (same specificity, later in the stylesheet). Stacked combos can lose their styles in an import (lessons/mcp.md, "a is-small is-end").
- Cause: source order, and combos that belong to a chain.
- Fix: combos on the text class (`.body-s.is-regular`), one per element, on an element of its own (a wrapper carries the component's class). The one pair in use is a chain with its own values. `check-guide.mjs` reads the result. Changing D5 and D6 also changed the phone menu titles that used D6: measure where a class is used before changing its role.
- Status: fixed in the prototype, not tried in Webflow
- Found by: human

### 2026-12-03 · Custom form elements: what bit
- Area: js
- Scope: template-candidate
- Symptom: typed letters in a closed list jumped to the wrong option; a date field with `aria-expanded` failed axe; fields showed Arial and the text area a monospace font; a label click could open the list.
- Cause: the typeahead buffer outlived the list; `aria-expanded` is not allowed on a plain text field; browsers don't let form controls inherit the font; a label activates its first control.
- Fix: clear the buffer on open; `role="combobox"` on the date field; `font-family: inherit` on every field and button; the list is put in `.form-field`, outside the label, and the label's click only focuses. Lists are popovers (top layer), so a section's `overflow: clip` can't cut them. `check-forms.mjs` covers all of it.
- Status: fixed in the prototype, not tried in Webflow
- Found by: claude

### 2026-12-03 · liquidGL can't bend like Apple's glass on a wide bar
- Area: js
- Scope: template-candidate
- Symptom: stronger refraction smears a wide pill sideways, with a pinch in the middle.
- Cause: the shader bends along a line from the lens's middle, not across its edge. Clear glass also leaves white menu text unreadable over a white title (contrast 1.8).
- Fix: none kept. A six-line shader patch, a rim of inset shadows and a blur band behind the text looked right and kept contrast above 5; the owner preferred the old look, so all of it was reverted.
- Status: closed
- Found by: claude

### 2026-12-03 · A stand-in font can hide what the full file changes
- Area: css
- Scope: project
- Symptom: the arrow on "Back to home" got smaller when the official Montserrat replaced the Latin-only stand-in.
- Cause: the stand-in had no arrow, so the system's was shown; the full file has its own, smaller one.
- Fix: the arrow has its own size in `style-guide-theme.css`. On the site, arrows are icons.
- Status: fixed
- Found by: claude

### 2026-12-03 · Redrawing a logo from pixels
- Area: designer
- Scope: template-candidate
- Symptom: automatic tracing (lines and curves found in the outline) matched the pixels but looked lumpy up close.
- Cause: short runs of a curve pass as straight lines, and sharp corners come out round.
- Fix: describe each letter as it was built (shared heights, straight edges, corner sizes, arcs) and fit only those numbers to the outline (scipy least squares). Compare by rendering at the original size.
- Status: done
- Found by: claude

### 2026-12-03 · Our own icons in Phosphor's classes
- Area: css
- Scope: template-candidate
- Symptom: the site needs icons Phosphor lacks (forklift, excavator), in the one Icon component.
- Cause: the component's property is a class; a class can only name a glyph some font has.
- Fix: `scripts/icons.mjs` (`pnpm icons`): SVGs drawn on Phosphor's 256 grid become a font with Phosphor's measurements (1024 units, 960 up, 64 down), and rules of two classes (`.ph.ph-forklift`) with `!important`, because `.ph` sets its family with `!important`. Two traps: outlines from a union have to be turned (holes run the other way), and pathkit-wasm needs `wasmBinary` in Node 18 and later. `pnpm phosphor --subset` warns about these names; ignore it.
- Status: fixed in the prototype and the bundle, not tried in Webflow
- Found by: human

### 2026-12-03 · Focus rings cut off by scrolling boxes
- Area: css
- Scope: template-candidate
- Symptom: the ring of a phone menu title was cut at the panel's top, of a number field's arrows on three sides, of links in the sideways section list at the right.
- Cause: a box with `overflow` other than visible cuts what is drawn outside its children; the browser scrolls a focused element into view without room for its ring.
- Fix: space and `scroll-padding` in the scrolling box, an inset ring (`outline-offset: -3px`) where a part fills its box, and a small scroll on focus in the sideways list. `check-rings.mjs` focuses everything and compares rings with every cutting box.
- Status: fixed
- Found by: human

### 2026-12-03 · A menu as a component that is hidden in the navbar and open on a page
- Area: designer
- Scope: template-candidate
- Symptom: menus inside the navbar are hard to see and edit, and desktop and phone lists drift apart when they are two lists.
- Cause: the hidden, placed and sliding states sat on the menu itself.
- Fix: all state on a div around the component (Nav Menu); the component holds content only, so it stands open on `/design/menus`. One list, two layouts by breakpoint. The template's include readers now expand an include inside an include.
- Status: fixed in the prototype, not tried in Webflow
- Found by: human

### 2026-12-03 · A scene as one component: photo, card and tab in one, `display: contents`
- Area: designer
- Scope: template-candidate
- Symptom: a hero with tabs usually needs two lists in step (pictures and tabs), and editors break one of them.
- Cause: the photo lies over the whole hero, the tab stands in a row.
- Fix: the scene has no box (`display: contents`): its photo and card are placed against the section, its tab is an item of the row. One component in a slot is a whole scene; the script numbers them. The row takes no clicks (`pointer-events: none`), its tabs do, because it lies over the buttons.
- Status: built in the prototype, not tried in Webflow
- Found by: claude

### 2026-12-04 · Something placed on a photo has to scale with the photo, not the text
- Area: css
- Scope: template-candidate
- Symptom: the hero's card looked small on big screens: 87% of its size at 1920 × 1080, 66% at 2560 × 1440.
- Cause: it was sized in em, which follows the scaling system (stops at 1680); the photo covers the hero and follows the screen.
- Fix: size and place it by the photo's own scale, `max(100vw / 1440, 100svh / 841)` against Figma's frame, from the middle of the hero. `check-home.mjs` measures it from 1200 to 2560.
- Status: fixed
- Found by: human

### 2026-12-04 · A GitHub Pages project site can only say noindex in its pages
- Area: ci
- Scope: template-candidate
- Symptom: none shipped. The owner wants nothing at `<org>.github.io/<repo>/` indexed.
- Cause: GitHub Pages sends no custom headers (no `X-Robots-Tag`), and a robots.txt only counts at the host's root, `<org>.github.io/robots.txt`, which belongs to the org's own `<org>.github.io` repo. A Disallow there would also stop Google from reading the noindex.
- Fix: `<meta name="robots" content="noindex, nofollow">` in every page, and `scripts/pages-site.mjs` refuses to deploy a page without it. Pictures, SVGs, CSS and JS can't be marked; they stay out of search as long as no indexable page links to them.
- Status: fixed
- Found by: human

### 2026-12-04 · Sticky parts under a nav that changes height
- Area: css
- Scope: template-candidate
- Symptom: scrolling back up, the nav's strip slid back in and covered the style guide's sidebar and the rows' names; a section link left its heading about 110px under the nav.
- Cause: sticky `top` and `scroll-margin-top` were fixed numbers, but this nav ends at 125px (pill under the strip), 60px (bar, strip hidden) or 107px (bar, strip shown), and moves between them in 350 to 400ms. A later theme rule also set the rows' `top` again.
- Fix: `nav.ts` writes where the nav ends as `--nav-bottom` on html, every frame while it moves; sticky tops read it (`calc(var(--nav-bottom) + 1.5em)`). A jump aims again on every frame (Lenis `scrollTo` with `lerp`), so the nav's change on the way is absorbed; a fixed target plus a correction afterwards showed as a 47 to 65px snap at the end. On tablets and phones the strip of links sticks under the nav too: land under whichever ends lower. A test that reads positions in `requestAnimationFrame` can run before the nav's own frame and see a lag that never paints: read after the paint (`requestAnimationFrame(() => setTimeout(read))`). The sidebar's max-height must not read it: on a short page the sidebar sets the page's height, and the page grew under a click. `check-guide.mjs` watches every frame while scrolling down and back up.
- Status: fixed
- Found by: human

### 2026-12-04 · Logos that exist only as small PNGs
- Area: designer
- Scope: template-candidate
- Symptom: the customer logos in Figma (and on the live site) were 300 × 75 PNGs; the rules want SVG for logos.
- Cause: the design was made from pictures, not the companies' vector files.
- Fix: trace the alpha: crop to the ink, enlarge six times with a smooth filter, outline at half coverage with marching squares (crossings interpolated), simplify (Douglas-Peucker), even-odd fill. A part drawn partly see-through (one alpha value over more than 5% of the ink) becomes a second layer at that opacity. Render each SVG back and compare: 97 to 100% overlap here. Ask the client for the real files anyway.
- Status: worked around (`prototype/scripts/trace-logo.py`; the logos in `prototype/public/images/logos/`)
- Found by: human

### 2026-12-04 · Optically even logos
- Area: css
- Scope: template-candidate
- Symptom: logos in boxes of one size look uneven: a round badge tiny, filled boxes heavy.
- Cause: equal height or equal box ignores shape and ink.
- Fix: height ∝ (width ÷ height)^−0.4, set by a script from the image's own size, so a new CMS logo needs nothing; ink is a Size option (Smaller 0.94, Normal 1, Larger 1.1). −0.5 (equal area) made compact logos too tall.
- Status: fixed
- Found by: human

### 2026-12-04 · A launcher's pnpm can differ from the project's
- Area: ci
- Scope: template-candidate
- Symptom: a server started by the app's launcher stopped at once: ERR_PNPM_BAD_PM_VERSION (pnpm 12.6.0, project 11.25.0).
- Cause: Corepack in the launcher's environment brings another pnpm, and pnpm refuses to run another project's version.
- Fix: launch configs and the scripts they start call node directly (`build.mjs`, `astro/bin/astro.mjs`, `vite/bin/vite.js`), not pnpm.
- Status: fixed
- Found by: claude

### 2026-12-04 · A block in S Wrapper takes its content's width
- Area: css
- Scope: template-candidate
- Symptom: four sections came out narrower than the container (the testimonial card 1045 of 1200) or wider than a phone (the calculator, the AI stack off centre).
- Cause: S Wrapper is a flex row, so a child is as wide as its content: a fixed or nowrap part inside sets it.
- Fix: the section's wrapper class has `width: 100%`. Check every child of S Wrapper at 1440 and 390.
- Status: fixed
- Found by: claude

### 2026-12-04 · A sticky card ends flush with its stack
- Area: css
- Scope: template-candidate
- Symptom: the last AI Card touched the panel's bottom edge as the stack left.
- Cause: a sticky element stays inside its parent's content box, so a spacer added inside the stack (to hold the stacked cards a while) is where the card ends.
- Fix: keep the section's own padding below the stack; the spacer only adds the hold.
- Status: fixed
- Found by: human

### 2026-12-04 · Scroll anchoring inside a list that opens and shuts by itself
- Area: css
- Scope: template-candidate
- Symptom: the style guide check saw the page move 6 to 8px after a click below Who we serve.
- Cause: Chrome keeps a visible node in place when content above it changes; with the anchor inside the teams list, a team opening and another shutting moved the page while its height stayed the same. On the site, autoplay would do it under a reader.
- Fix: `overflow-anchor: none` on the list (a custom property in Webflow); the list keeps its tallest height, so nothing below moves.
- Status: fixed
- Found by: claude

### 2026-12-04 · A link or button with role="listitem" loses its role
- Area: designer
- Scope: template-candidate
- Symptom: axe: aria-pressed not allowed on the testimonial photos.
- Cause: the collection item's `role="listitem"` was on the button (and on links in two lists), which replaces button and link.
- Fix: as in Webflow, the Collection Item is a div with the role; the link or button sits inside it. A stacked item (the quotes) carries the hook, the fade and `inert`, so an empty item on top cannot take the click.
- Status: fixed
- Found by: claude

### 2026-12-04 · A class's display wins over the hidden attribute
- Area: css
- Scope: template-candidate
- Symptom: the form's thank-you showed before sending.
- Cause: `hidden` is only the browser's `display: none`; any class that sets display overrides it.
- Fix: hidden parts are `display: none` in their class (as Webflow's own success message) and the script shows them.
- Status: fixed
- Found by: claude

### 2026-12-04 · An SVG image's animation starts when it loads, not when it is seen
- Area: js
- Scope: template-candidate
- Symptom: a play-once intro in an animated SVG (the Integrations hub) would finish before the visitor reached it: lazy images load well ahead of the screen.
- Cause: the CSS animations in an SVG used as an `<img>` run from its load; the page cannot pause or start them.
- Fix: `play-in-view.ts`: the image waits at opacity 0 and is replaced by a clone once a third of it is in view; a clone (or a new address) restarts it, with no new download. Left alone when already on screen at load or with reduced motion.
- Status: fixed
- Found by: claude

### 2026-12-04 · Building the Pages site alone drops the prototype from the network copy
- Area: ci
- Scope: project
- Symptom: the prototype was gone from the network address (404) while the list of pages still worked.
- Cause: `node scripts/pages-site.mjs` rebuilds `_site/` from the built site only; the prototype goes in through `serve-pages.mjs`'s full build (build.mjs, Astro, the prototype's `build-pages.mjs`, then pages-site). Run for a test, it replaced the folder the network server serves.
- Fix: rebuild only by restarting the "pages" server (it runs the four steps); to test the drawings, restart it rather than running pages-site alone.
- Status: fixed (server restarted)
- Found by: human

### 2026-12-04 · A gradient under a border repeats into it
- Area: css
- Scope: template-candidate
- Symptom: a thin dark line along the top of the resource cards.
- Cause: a background gradient is sized to the padding box but painted under the border too, repeated; the 1px top border showed the gradient's last, near-black row through its 24% white.
- Fix: `background-repeat: no-repeat` on a box with a border and a gradient that changes from one edge to the other (or the border elsewhere).
- Status: fixed
- Found by: human

### 2026-12-04 · A centred sticky stack has to count every card behind
- Area: css
- Scope: template-candidate
- Symptom: with four AI Cards instead of two, the finished stack sat high: 54px under the nav, 141px above the screen's bottom.
- Cause: the sticky `top` that centres the stack allowed for one lifted card (2.725em), but each card behind lifts once per card in front.
- Fix: `card-stack.ts` writes `--stack-lift` (the lift × cards behind, 0 for reduced motion); the `top` formula reads it. Four cards land 98px from the nav and 98px from the bottom at 1440 × 900.
- Status: fixed
- Found by: claude

### 2026-12-04 · Playwright's reduced motion does not reach SVG images
- Area: js
- Scope: template-candidate
- Symptom: a full-page screenshot with `reducedMotion: 'reduce'` showed the animated drawings empty or half drawn (no accounts, "$0.00" on the quote).
- Cause: an SVG used as an `<img>` is a document of its own; the page's emulated `prefers-reduced-motion` does not reach its own media query, so its CSS animations ran from load and were caught a second in.
- Fix: none needed on the site (a real reduced-motion setting reaches it). For screenshots of the finished drawings, use the library's still copies or wait a full loop.
- Status: noted
- Found by: claude

### 2026-12-04 · The style guide's merged copy skipped pages in sub-folders
- Area: ci
- Scope: template-candidate
- Symptom: none shipped; `/solutions/rental/index.html` would have been left out of the style guide's specimens and class check.
- Cause: `proposed.mjs` copied only top-level `.html` files and folders with an `index.html` directly inside.
- Fix: it copies every folder that holds a page at any depth.
- Status: fixed
- Found by: claude

### 2026-12-07 · macOS `._` files on the exFAT drive broke the style guide generator
- Area: ci
- Scope: template-candidate
- Symptom: `node scripts/proposed.mjs guide` stopped with "no section called ._accessibility".
- Cause: on exFAT, macOS writes a `._<name>` metadata file next to every file it touches; the generator copied them into its merged copy and read `._accessibility.html` as a page.
- Fix: `proposed.mjs` builds its merged copy in the system temp folder (not `prototype/.proposed` on the drive) and skips every `._*` file when copying and reading pages. 2026-12-10: `scripts/icons.mjs` stopped the same way ("._connector": use small letters); it now skips `._*` files too.
- Status: fixed
- Found by: claude

### 2026-12-07 · Image uploads need the Designer app; everything else works headless
- Area: mcp
- Scope: template-candidate
- Symptom: `asset_tool.upload_image_by_url` answered "Unable to connect to Webflow Designer" while variables, classes, components, props and CMS all worked.
- Cause: the upload is a Designer-surface tool; it runs through the Webflow MCP app inside an open Designer tab.
- Fix: build components with empty images first, then upload in one batch once the person has the Designer app open (MANUAL-TODO S), and set the images and image props. Better, 2026-12-07: the Data API needs no Designer. `data_assets_tool` `create_asset` (file name, MD5 hex of the bytes) returns `uploadUrl` and `uploadDetails`; POST them as multipart form fields with the file under `file` (curl `--form-string` for each field, `-F file=@…`): 201, then the asset id and CDN URL are in the create result. 25 style guide images went up this way in one batch. 2026-12-10: `uploadDetails` comes back with camelCase keys (`xAmzAlgorithm`, `xAmzCredential`, `xAmzDate`, `xAmzSignature`, `policy`, `successActionStatus`, `contentType`, `cacheControl`); sent under those names S3 answers 403 AccessDenied for every file. Send them as `X-Amz-Algorithm`, `X-Amz-Credential`, `X-Amz-Date`, `X-Amz-Signature`, `Policy`, `success_action_status`, `Content-Type`, `Cache-Control` (`acl`, `bucket`, `key` as they are): 37 Rental files then gave 201.
- Status: worked around (Data API upload)
- Found by: claude

### 2026-12-07 · Three classes on one element made a new empty combo
- Area: mcp
- Scope: template-candidate
- Symptom: the footer card came in from the WHTML importer as `section is-dark footer-card` and showed an empty class in the Style panel; the styled combo Footer Card (`.section.footer-card`) was left on no element, so "Clean up unused styles" would have deleted it.
- Cause: Webflow keeps one chain per element. Only `.section.is-dark` and `.section.footer-card` existed, so the importer created `.section.is-dark.footer-card` with no styles.
- Fix: the card's styles (base, 991, 767) were copied onto `.section.is-dark.footer-card` through the style API. Before importing, check that every three-class chain the markup uses already exists, or create it with its styles first.
- Status: fixed
- Found by: claude

### 2026-12-07 · Props of an instance in a slot, inside a component definition, can't be set
- Area: mcp
- Scope: template-candidate
- Symptom: `get/set_component_instance_prop_values` answered "not found inside component" for Footer | Link instances in Footer | Column's slot inside G | Footer W, with any scope; on a page the same call works.
- Cause: the props tool doesn't reach slot contents of nested instances in a definition.
- Fix: build the nested instances on a page (`data_component_builder` with `slots[].children`), set the props there, make the wrapper a temporary component, insert it in the definition, `unlink_component_instance` there (values carry over), then remove the page copy and unregister the temporary component. `insert_in_slot` inside a definition returns no ids: query afterwards.
- Status: worked around
- Found by: claude

### 2026-12-07 · Slots: the name is the slot element's display name
- Area: mcp
- Scope: template-candidate
- Symptom: every slot prop comes back named "Slot"; `update_prop` refuses it ("not an updatable prop type").
- Cause: the slot's name lives on the ComponentSlot element, not on the prop; `get_component` keeps reporting "Slot".
- Fix: `set_display_name` on the type "Slot" element in the definition (find it with `get_all_elements` and the component scope; the prop id is not the element id). Instances then show the name, and `insert_in_slot` takes it.
- Status: worked around
- Found by: claude

### 2026-12-07 · Nothing can be inserted or moved next to a component instance in a slot
- Area: mcp
- Scope: template-candidate
- Symptom: `data_element_builder` "before" an instance in G | Main: "Cannot insert elements directly into a component instance"; moving an instance next to another instance failed too.
- Cause: the instance id is read as the parent, not as a sibling.
- Fix: put a plain element in the slot (`data_component_builder` insert_in_slot with `element_schema`, it appends), then `move_element` the instances "before" or "after" that element. Used to fill G | Main and to place the manual-step markers.
- Status: worked around
- Found by: claude

### 2026-12-07 · The importer's three-class chains on section roots
- Area: mcp
- Scope: template-candidate
- Symptom: eight Home sections came in as `.section.is-dark.<x>`, an empty new combo, while the styled `.section.<x>` was left on no element (same trap as the footer card).
- Cause: Webflow keeps one chain per element; the importer builds the chain in the markup's class order.
- Fix: create Is Dark under Section › X (`create_style` with both parents) and `set_style` [Section, X, Is Dark]: the styled chain stays in use. The old empty chains are listed in MANUAL-TODO AE. Before an import, write the classes in the order of an existing chain.
- Status: fixed
- Found by: claude

### 2026-12-07 · Builder quirks met while making components
- Area: mcp
- Scope: template-candidate
- Symptom: a `BY_CUSTOM_TAG` "button" came out as a Link (`<a href="#">`); image prop defaults seemed impossible; a nested instance's visibility could not be bound.
- Cause: the Button element is a link in Webflow; image defaults take an asset id as text; `set_visibility` is not supported on instances.
- Fix: a DOM element with `dom_tag` "button" for a real button. Image props: `default_text.value` = asset id, instance values type "string". For on/off on a nested instance, add a Show prop to the nested component's root and bind that.
- Status: worked around
- Found by: claude

### 2026-12-07 · A slot wraps its items in a div of its own
- Area: designer
- Scope: template-candidate
- Symptom: on the canvas and the published page, Stat Cards stood in one narrow column, the Industries row had one box 0px wide, the Solutions bento and the footer column's gap were gone.
- Cause: Webflow renders each slot as a `<div>` around the items put in it, so the parent's grid or flex lays out that one div, not the cards.
- Fix: a class Slot Contents (`display: contents`, made with `create_style`) on every slot element. The API's `set_style` takes the slot's element id (type "Slot", scoped to the component); the Designer can also select a slot and give it a class. A new slot needs the class too. G | Main's slot is the `main` element itself and keeps its own class.
- Status: fixed
- Found by: claude

### 2026-12-07 · Nested variants: expose in the Designer, then set by the API
- Area: mcp
- Scope: template-candidate
- Symptom: the API can neither expose a nested instance's variant nor set it while it is unexposed.
- Cause: exposing a variant as a prop is Designer-only.
- Fix: open the component, select the nested instance, click the dot left of "Variant", "New Variant property", name it, Create. Then `set_component_instance_prop_values` with type "string" and the variant id as value. New variants with styles: `data_component_variants_tool` create_variant and `set_variant_styles` (the class becomes `w-variant-<id>`).
- Status: worked around
- Found by: claude

### 2026-12-07 · Keystrokes in the Designer are shortcuts unless a field has focus
- Area: designer
- Scope: template-candidate
- Symptom: typing into a field that had not taken focus opened the Publish dialog ("P"); a double-click on a Components panel row put an instance on the page.
- Cause: single keys are Designer shortcuts; double-click inserts a component.
- Fix: click the field, take a screenshot to see the caret, then type. Open a component with the edit icon on its row, never a double-click. Undo with cmd+z and check the Body.
- Status: noted
- Found by: claude

### 2026-12-07 · `var()` in a style value through the API becomes a variable link
- Area: mcp
- Scope: template-candidate
- Symptom: gradients, shadows and clip-paths with a variable inside were listed as Designer-only steps.
- Cause: assumed the API stores the text as typed. It does not: `update_style` and `set_variant_styles` turn `var(--<webflow-variable-css-name>)` inside a longer value into a link (`@var_variable-<id>` in the result, or the read-back shows only `{id: variable-…}` for the whole property). The canvas stylesheet then has the full value with the variable.
- Fix: set such values through the API with the variable's CSS name (from `query_variables`), then read the rule text in the canvas stylesheet, since the read-back hides everything but the variable. Used for the Solution Card gradient, the Nav Fill clip-path and the Secondary button's pressed shadow.
- Status: worked around
- Found by: claude

### 2026-12-07 · An uploaded font named like a Webflow Google font still loads Google's copy
- Area: designer
- Scope: template-candidate
- Symptom: with Montserrat uploaded and no Google Fonts in the site settings, the published page still ran WebFont.load for Montserrat from Google.
- Cause: Webflow's own font list has a built-in Google "Montserrat" (also Lato, Open Sans, Oswald, Ubuntu, Merriweather, PT Sans, Vollkorn and others). A font-family variable or style with that exact name is read as the Google font at publish.
- Fix: give the uploaded family a name of its own (`update_font` font_family "Montserrat Variable") and set the variable to it (`update_font_family_variable` without `mode_id`; with `mode_id: "base"` it answered "internal error"). IBM Plex Mono is not in the list and keeps its name. Check the published HTML for `fonts.googleapis` after the next publish.
- Status: fixed in the Designer, published page not checked yet
- Found by: human

### 2026-12-07 · Collection Lists inside components: the API builds them, only the Designer binds them
- Area: mcp
- Scope: template-candidate
- Symptom: inside a component definition every CMS binding through the API answered "Element is not inside a CMS context" (images, text, attributes, sort), though `source` set fine. Turning a bound page list into a component is refused ("Components can't hold a live CMS binding"). On a page the same bindings work, but only after the element exists (in the builder's `settings` they fail).
- Cause: the API has no CMS context inside a definition; the Designer does.
- Fix: create the CMSCollection, its classes, static attributes and the item markup through the API (scoped to the component), then bind in the Designer: select the element, purple dot beside the setting, pick the field. Conditional visibility: dot beside Visibility, Create conditional, field "is set", Else Hidden. Attribute values bind through the dot in the attribute's editor. A Collection Item has no ID setting. Sort or filter inside a component must be a component property (dot beside Sort, New Sort property, default sort in its form); a plain sort gives "[Conflict] The operation could not be applied to the component map", and two lists can't share one sort property. Created On can't be changed through the API, so order comes from a sort property.
- Status: worked around
- Found by: claude

### 2026-12-07 · Binding parts the canvas doesn't show
- Area: designer
- Scope: template-candidate
- Symptom: the Testimonials quotes (opacity 0 until the script adds Is Active) and the team panel photo (hidden on desktop) could not be clicked on the canvas to bind them; a click near them picked the element on top.
- Cause: the canvas runs no scripts, and a hidden element has no box to click.
- Fix: select through the Navigator (open each chevron in turn; rows are about 20px apart), or switch to the breakpoint where the part shows. Then Settings, the purple dot, the field.
- Status: worked around
- Found by: claude

### 2026-12-07 · Collection List sort inside a component: connect it, and one prop can drive several lists
- Area: designer
- Scope: template-candidate
- Symptom: lists inside components showed Created On order though a sort prop existed; Testimonials had three sort props (photos, faces, quotes) that an editor would have to keep equal.
- Cause: creating a sort prop does not connect it; the list's Sort stays empty until the dot beside Sort picks the prop. The API also rejects "created-on" as a sort field ("Unknown field").
- Fix: give the collection an Order (Number) field, connect every list's Sort to one prop (dot beside Sort → the prop), default "Order Smallest to largest" (prop chip → Edit settings → Default Sort). Lists that must stay in step (Testimonials ×3, Who We Serve ×2) share one prop; remove the spares. Sort props can't be renamed through the API ("not an updatable prop type"): rename in Edit settings. A list's Items switch (Dynamic / Selected) has no prop dot.
- Status: worked around
- Found by: human

### 2026-12-07 · Naming collections that only feed sections
- Area: designer
- Scope: template-candidate
- Symptom: "Testimonials (Section Content)" gave the plural "Testimonials (Section Content)s" and the singular the whole name ("New Testimonials (Section Content)"); the chips can't be edited.
- Cause: Webflow derives plural and singular from the name's last word.
- Fix: a prefix, "Section Content: Testimonials" (plural "…Testimonials", singular "…Testimonial"); it also groups them in the CMS list. The collection URL does not change with the name.
- Status: done for Testimonials, Challenges, Teams, Customer Logos; the prefix was dropped on 2026-12-14 for divider collections
- Found by: human

### 2026-12-07 · Form fields through the importer and the API
- Area: mcp
- Scope: template-candidate
- Symptom: on /design/components every field came in with id `field` and no placeholder, each checkbox sat in a label inside a label, and selects were named "Field 3", "Field 4"….
- Cause: the WHTML importer drops placeholders, wraps `<input type=checkbox>` in a wrapper label plus an inline label, and names selects "Field N". Webflow can't leave a field id empty (clearing it gives `field`). `placeholder` and `disabled` can't be written through the MCP (neither `set_attributes` nor the attributes setting); `checked`, `value`, `min`, `max`, `step` and `autocomplete` can. `query_elements` lists the DOM id under `attributes.id`, so it looks like a custom attribute.
- Fix: unique ids from each field's name, `move_element` each checkbox out of its wrapper into the prototype's own box and remove the wrapper, name the selects. Placeholders and `disabled` are set in the Designer (Settings › Placeholder).
- Status: worked around (placeholders open)
- Found by: claude

### 2026-12-07 · A grid class left without tracks
- Area: designer
- Scope: template-candidate
- Symptom: the owner pointed out that the repo's rules didn't say a grid must never be left unassigned; 34 of 40 grid classes in Webflow had a track or gap unset.
- Cause: the fallback was written down only as a canvas fact and a skill lesson, not as a rule, and imports bring in only what the prototype's CSS set (mostly no `grid-template-rows`).
- Fix: AGENTS.md CSS policy item 5: every grid class sets columns, rows and both gaps at base and at each breakpoint where they change. All 34 classes filled from the prototype's CSS. `.faq-panel` and `.feature-item-panel` rows stay unset for their 0fr/1fr state rules, which are not ported yet.
- Status: fixed in Webflow, not published
- Found by: human

### 2026-12-07 · State demos read Webflow variable names
- Area: css
- Scope: template-candidate
- Symptom: the style guide's frozen hover, pressed and focus buttons showed their rest look in Webflow.
- Cause: the prototype's `.sg-is-hover .button-color` styles a class inside a component from a wrapper class; the Designer can't write a descendant selector.
- Fix: classes sg-is-hover, sg-is-pressed and sg-is-focus on the 12 demo wrappers (`data-sg-demo` divs) on /design/components. The focus ring is a Webflow style on sg-is-focus. Hover and pressed are in `src/styles.css` §05 and read `--_colors-semantic---button--background-hover`, `…--secondary-background-hover` and `…--secondary-pressed` by name, approved by the owner. Renaming those variables in Webflow breaks only these demos: update the names in `src/styles.css`.
- Status: fixed, waits for push and publish
- Found by: human

### 2026-12-07 · Style guide code loads only on /design pages
- Area: loader
- Scope: template-candidate
- Symptom: /design/components on staging couldn't be clicked: the live navbar demo's start button covered the whole 18,000px page. The style guide's scripts and their CSS were not in the bundle at all.
- Cause: the frame's base styles (`position: relative`, size, overflow) were in the prototype-only `prototype.css`, so the absolute button sized itself to the page. The style guide modules had stayed in `prototype/src/modules`.
- Fix: the frame class Sg Live W styled in Webflow. A second esbuild entry pair, `src/style-guide.ts` and `src/style-guide.css` → `dist/style-guide.*`. `src/modules/style-guide-loader.ts` in the main bundle fetches them from `WFC.source` with the main bundle's cache key, only when the page has `.sg-content`. Other pages load nothing extra (index.js +0.9 KB). No loader.html change. The `?embed=1` side of the framed page is `embed-frame.ts` in the main bundle. `glide.ts` closes the distance itself until Lenis is ported. Tested on the published page with the bundle served from local dist/: label, frame-sized button, start/stop, hover/pressed demos, demo links and forms, no errors; Home loads only index.js and styles.css.
- Status: fixed, waits for push
- Found by: human

### 2026-12-08 · Looks an editor picks: variants on the base class, not combos
- Area: designer
- Scope: template-candidate
- Symptom: the prototype's looks were combos (Feature List Is Reverse, Is Calendar, Is Window; Tab Panel Is Card; Feature Visual Is Tour; AI Feature Drawing Is Damage/Is Voice). As combos, an editor would need a class name to switch them (PROJECT-RULES §2).
- Cause: the prototype writes a look as a class; a Webflow component picks a look with a variant.
- Fix: take the combo off the element, put the default look on the base class, and give each other look a variant with `set_variant_styles`, at main and again at medium and small wherever the base class has values there. The combos are left on no element; clean up after the other Solutions pages (MANUAL-TODO AE).
- Status: fixed on the Rental components
- Found by: claude

### 2026-12-08 · remove_attribute "id" leaves the element's DOM id
- Area: mcp
- Scope: template-candidate
- Symptom: after `remove_attribute` with "id", the imported sections still had their prototype id, so every instance of the new component would repeat it.
- Cause: the DOM id is an element setting, not a custom attribute, though `query_elements` lists it under `attributes.id`.
- Fix: `set_settings` key "domId" with `clear: true`. For an id the editor sets, make a prop of type id and bind domId to it; the same prop can feed another element's `aria-controls` through the attributes setting with a `value_binding` (Feature Item, FAQ Item: one Panel ID prop keeps the panel's id and the toggle's aria-controls in step).
- Status: worked around
- Found by: claude

### 2026-12-08 · On/off for a nested button: a wrapper div, not the instance
- Area: mcp
- Scope: template-candidate
- Symptom: Take the tour and the Feature Item button had to be optional, but `set_visibility` refuses a component instance, and adding a Show prop to C | Button would change a shared component.
- Cause: visibility can only be bound on plain elements.
- Fix: wrap the C | Button instance in a div with the class Slot Contents (`display: contents`, so the layout is unchanged) and bind the div's visibility to the section's Show prop.
- Status: worked around
- Found by: claude

### 2026-12-08 · FAQPage JSON-LD needs no head code
- Area: mcp
- Scope: template-candidate
- Symptom: MANUAL-TODO M listed the FAQ schema as head code to paste by hand.
- Cause: assumed only custom code could carry it.
- Fix: `data_pages_tool` `bulk_update_pages_schema_markup` takes the JSON-LD as an object and Webflow writes it in the page head. Read it back with `query_pages_schema_markup`. The FAQ text lives twice (FAQ Item props and the schema): change both.
- Status: fixed on Rental Management
- Found by: claude

### 2026-12-08 · A dropped connection can leave a call half done or not done
- Area: mcp
- Scope: template-candidate
- Symptom: ECONNRESET and timeouts on `create_prop`, queries and long batches.
- Cause: the connection drops; the call may or may not have run.
- Fix: read the state first (`get_component` with props, a `component_filter` query), then repeat only what is missing. A repeated `create_prop` that had run makes a second prop with a suffixed name.
- Status: noted
- Found by: claude

### 2026-12-08 · wf:preflight lists classes Webflow already has
- Area: ci
- Scope: project
- Symptom: `pnpm wf:preflight /solutions/rental` asked for 182 new classes to be created before an import, though the Rental components already use them in Webflow.
- Cause: it compares with `prototype/webflow-snapshot/`, taken before the Solutions build.
- Fix: refresh the snapshot before trusting its class list; its importer notes (buttons become Links, img attributes dropped) still apply.
- Status: open
- Found by: claude

### 2026-12-08 · Style guide classes kept the generated base values
- Area: designer
- Scope: template-candidate
- Symptom: every /design page looked off against the prototype: flex instead of the 12-column frame and 9-column rows, titles too big and too light, eyebrows without their pill, chips and tables grey, button pair demos stacked, webclips 220px.
- Cause: the sg-* classes were made from the generator's plain `sg.css`; the theme's overrides (`style-guide-theme.css`) and the prototype-only `prototype.css` rules never reached Webflow. Rules that style a child from a parent combo (`.sg-do.is-dont .sg-do-mark`, `.section.is-dark .sg-state-name`, `.sg-list li::before`) have no Designer form, and image width/height attributes are refused by the API ("reserved attribute name").
- Fix: 33 classes synced from the prototype's computed styles at 1440/991/767/479; child rules became combos or classes on the child (`Sg Do Mark › Is Dont`, `Sg State Name › Is Light`, `Sg Row Meta › Is Wide`, `Sg List Item` with its ::before set through the API: content `"\"\""`), images got classes (`Sg Brand Image`, `› Is Clip`, `Sg Logo Image`). Child-combinator, `:has()` and cqw sizing went to `src/style-guide.css`. Checked on staging at 1440 on all 7 pages. Better in the template: build the Webflow classes from the themed CSS, not the generator's base.
- Status: fixed (the sidebar's Current state is a Designer step)
- Found by: claude

### 2026-12-08 · A slot in a definition can't take an element moved into it
- Area: mcp
- Scope: template-candidate
- Symptom: `move_element` of a Tour Frame instance into a new ComponentSlot inside the Tour Popup definition answered "An internal error occurred". Building the popup "after" G | Page W on the page also failed ("Cannot insert elements directly into a component instance").
- Cause: the API reads an instance id as a parent, and a slot inside a definition takes no moved children.
- Fix: build page-level parts with `append` on the Body. Leave the slot empty in the definition and fill it on the page instance (`data_component_builder` insert_in_slot with the slot's display name). Each page then holds its own items (one Tour Frame per tour), which is what an editor needs anyway.
- Status: worked around
- Found by: claude

### 2026-12-08 · webflow.js scrolls to every in-page link, even after preventDefault
- Area: js
- Scope: template-candidate
- Symptom: a click on a Challenges entry (given `href="#challenge-<slug>"` by challenges.ts) glided towards the card, then the page jumped on and left the card under the nav (top 0 instead of 100px).
- Cause: webflow.js listens for clicks on `a[href*="#"]` on the document and runs its own smooth scroll to the target. It ignores `event.defaultPrevented`. With `href="#"` it did nothing, so the prototype never showed it.
- Fix: a module that moves the page itself for an in-page link calls `stopPropagation()` as well as `preventDefault()` in the link's own handler.
- Status: fixed
- Found by: claude

### 2026-12-08 · Two bundles, one Lenis: the instance lives on window
- Area: js
- Scope: template-candidate
- Symptom: none shipped. glide.ts is bundled into both index.js and style-guide.js. With `export let lenis` in smooth-scroll.ts, style-guide.js would read its own copy of that variable, which is always null.
- Cause: esbuild bundles each entry point on its own, so module state is not shared between two entry files.
- Fix: smooth-scroll.ts stores the instance on `window.wfcLenis` (typed in globals.d.ts). Every reader uses `getLenis()` from `modules/lenis-instance.ts`, which imports Lenis only as a type, so the library stays out of style-guide.js (12.5 KB).
- Status: fixed
- Found by: claude

### 2026-12-08 · A Turnstile form can't be sent from headless Playwright
- Area: ci
- Scope: template-candidate
- Symptom: the Support form's submit button stayed `disabled` with `w-form-loading`, and Cloudflare's iframe logged `%c%d` console errors.
- Cause: the site has Webflow's bot protection (Turnstile). The button waits for a token, and headless Chromium never gets one.
- Fix: don't try to get past it. Test the checks with `form.reportValidity()`, and the thank-you by doing to the DOM what webflow.js does after a send (form hidden, `.w-form-done` shown). Ignore console messages from `challenges.cloudflare.com`.
- Status: noted
- Found by: claude

### 2026-12-08 · Background images in imported styles kept the prototype's paths
- Area: designer
- Scope: template-candidate
- Symptom: six dark sections (CTA, AI Panel, Industries, Hub, Calc, Support) were flat #12171c on staging; the classes looked right in the API.
- Cause: the classes came from the prototype CSS with `url("/images/home/…")`. Webflow keeps the text as given, so the published CSS asks webflow.io for a path that 404s, and nothing warns.
- Fix: upload each file (Data API, see the image upload entry) and set `background-image` to its `cdn.prod.website-files.com` URL. After an import, query styles for `url("/` and `url("./` and fix any match before publishing.
- Status: fixed
- Found by: claude

### 2026-12-08 · A max-width in em on the heading itself counts its own font size
- Area: designer
- Scope: template-candidate
- Symptom: centred section titles never wrapped like the prototype (736px wide instead of 608).
- Cause: the prototype sets `max-width: 38em` on a 16px wrapper around the D2; in Webflow the variant put 38em on the D2, whose font is 38px: 1444px.
- Fix: on the D2, max-width = wanted px ÷ its font size at each breakpoint where the size changes (16em, 19em, 21.7143em). When an import drops a wrapper, check every em width that moved onto a text element.
- Status: fixed, published to staging 2026-12-08
- Found by: claude

### 2026-12-08 · Link blocks are capped at their parent's width
- Area: designer
- Scope: template-candidate
- Symptom: mega menu and phone menu labels wrapped where the prototype's stayed on one line.
- Cause: Webflow's `.w-inline-block` sets `max-width: 100%` on every Link Block; the prototype's `<a>` had none.
- Fix: `max-width: none` on the Nav Item class. Check any link block whose label wraps differently from the prototype.
- Status: fixed
- Found by: claude

### 2026-12-08 · Forms keep a 15px margin under them
- Area: designer
- Scope: template-candidate
- Symptom: the Support form's card stood 15px taller than the prototype's.
- Cause: Webflow's `.w-form` has `margin-bottom: 15px`.
- Fix: margin-bottom 0 on the form wrapper's class.
- Status: fixed
- Found by: claude

### 2026-12-08 · Custom properties (`--x`) can't be set on a class or a variant
- Area: mcp
- Scope: template-candidate
- Symptom: `set_variant_styles` with `--nav-full-max` answered "Invalid style property"; in the Designer's Custom properties field, a `--` name autocompleted to `max-block-size`, and Escape or leaving the field cleared it.
- Cause: neither the API nor the Style panel takes a custom property name.
- Fix: write the literal value, or, when it must combine a variant with a class a script adds, a `js-state` rule in `src/styles.css` (the wide nav bar: `.nav-bar.is-full.w-variant-…`, 85em).
- Status: worked around
- Found by: claude

### 2026-12-08 · Pinned full-screen sections capped at 62.5em leave a gap on tall windows
- Area: css
- Scope: template-candidate
- Symptom: Home's Yard and About's timeline stopped 140px short of the window at 2548 × 1310, showing the page under them; the Yard also had a 20px radius and, on tablets, stopped at 46em on a 1180px screen.
- Cause: `clamp(40em, 100svh, 62.5em)` (a cap meant to keep the drawing readable) and `height: auto; min-height: 46em` at 991.
- Fix: a pin is `max(40em, 100svh)` with no radius; at 991 `min-height: max(46em, 100svh)`, and the photo's width grows with the height (`max(100%, 63.96em, (100svh - 10em) * 1.7768)`) so it reaches the bottom. Measure pinned sections at a tall window (2560 × 1440) as well as 1440 × 900.
- Status: fixed in the prototype and Webflow (Yard), published to staging 2026-12-08
- Found by: human

### 2026-12-08 · Looping SVG drawings kept Home busy after they were read
- Area: perf
- Scope: template-candidate
- Symptom: Home felt low-fps. With the page still, the browser used up to 36% of a core at the Solutions bento and 16 to 21% at the stat cards and the hub (2548 × 1310, dpr 2). About 20 animated SVG drawings were on screen at once, each looping forever.
- Cause: an SVG used as an `<img>` runs its own CSS animations from the moment it loads. `infinite` keeps them repainting even when nobody is looking, and the page can't pause them.
- Fix: `prototype/scripts/play-once.mjs` (`--write`) gives every loop a finite count, so each drawing plays its story once and freezes on the full frame before it fades out (most stop at 5 to 9 s). Ambient loops in a drawing with a one-off intro (h19 hub) run whole cycles until the intro ends. `play-in-view.ts` replays a drawing by swapping in a clone of its `<img>`, which needs no new download. It does this when the drawing comes into view, when its scene or tab becomes active, and on hover over its card (at most once every 5 s). Webflow assets can't be replaced in place, so the new files were uploaded as new assets. Every reference was then repointed: the component defaults, the instance overrides on each page, and the CMS image fields (CMS keeps a copy of its own). Measured after: 1 to 8% at those places. The logo strip also kept moving off screen, and now eases to a stop.
- Status: fixed, published to staging 2026-12-08
- Found by: human

### 2026-12-08 · Turnstile in automated Chromium burns CPU in bursts
- Area: perf
- Scope: template-candidate
- Symptom: Home's lower part still showed spikes of 60 to 100% of a core about every 10 s in a Playwright window, with nothing on the page animating.
- Cause: the Support form's bot protection (Cloudflare Turnstile, added by Webflow). A browser under automation never gets a token, so the frame keeps working. A real visitor's browser probably gets one and goes quiet, but this has not been measured.
- Fix: for performance runs, block `challenges.cloudflare.com` (`page.route(...).abort()`). With it blocked, the area idles at 1%. Check a real browser with the Performance panel before changing anything on the site.
- Status: noted
- Found by: claude

### 2026-12-08 · A look a script picks shows wrong in the Designer
- Area: designer
- Scope: template-candidate
- Symptom: on every page without a dark hero, the Designer showed the nav's white text and white logo on a white page; the status pill (white text on 10% white) was invisible on staging too. /design/sections also had a white-on-white nav on staging, because nav.ts took a sample hero on the page for the page's own.
- Cause: nav.ts chooses light or dark from the first `[data-hero]` and adds Is Light; the canvas runs no scripts, so it shows the markup's dark look.
- Fix: G | Nav W variants Dark (base), Light, Wide Dark, Wide Light; G | Page W's option is Nav Look, default Light, set to Dark only on pages that open on a dark hero (Home: Wide Dark, /design/overview). A component has one variant list, so two choices (width, theme) multiply into four. The Light variants copy the Is Light combos, and switch the head's Is Dark chain to the light color mode with `set_style_variable_mode` plus `variant_id` (works on a combo chain). Variant props can't be renamed or given a new default through the API: chip › Edit settings in the Designer. The pill's background is Neutral/Dark BG, readable on both.
- Status: fixed, published to staging 2026-12-08; the Wide Light rule in `src/styles.css` went in with it
- Found by: human

### 2026-12-08 · Reordering the Pages panel: no API, and a script drag has rules
- Area: designer
- Scope: template-candidate
- Symptom: 80 top-level pages and separator folders had to go into sitemap order. The API has no order, and moving a page to a folder and back doesn't reorder it. Chrome's own drag and synthetic HTML5 drag events did nothing. Mixed mouse plus drag events moved pages, but long moves up landed rows off, and empty folders would not move up past another folder.
- Cause: each row's drag handlers come from `captureDragEvents` and read the hovered row from plain `mousemove` events. Drag events on top of those doubled the distance. After a few dozen drags the handles (`.bem-List_DragHandle`) could disappear until a reload.
- Fix: with the folders collapsed, use only `mouseover`/`mousemove` events in steps from the handle to the target row, then `mouseup`. Send each item in turn to the bottom of the list ("after" the last row). Moves down always land, so the list ends in the wanted order. Check the tail after every move, reload if the handles go, and compare `list_pages` parent and path before and after. A move may open a confirm box that pauses the tab: stop and ask the person.
- Status: done, order checked after a reload. No page changed folder or URL.
- Found by: claude

### 2026-12-10 · Copies of one animated SVG image share one animation
- Area: js
- Scope: template-candidate
- Symptom: on Rental's Feature Rows, scrolling to the next row made the row above (still on screen) go blank and draw its card again.
- Cause: four rows show the same `s2-pay-tour.svg`. Chrome runs one animation per image address, so `play-in-view.ts` restarting the next row's copy (a clone of the `<img>`) restarted every copy. A different `#fragment` does not separate them; a different query does.
- Fix: `play-in-view.ts` gives each copy of a file after the first its own address (`?copy=2`, `?copy=3`…) at start. That is one download per extra copy; restarts still need none. Hover replays now also need a mouse that moves (and no scroll in the last 200ms), so cards sliding under a still pointer don't count as hover.
- Status: fixed, not pushed
- Found by: human

### 2026-12-10 · A script that measures an item's parent finds the slot's div
- Area: js
- Scope: template-candidate
- Symptom: on staging Rental's Feature Lists were 23px shorter than the prototype: the list never kept the height of its tallest item.
- Cause: `teams.ts` put `min-height` on `teams[0].parentElement`. In Webflow the items sit in a slot, rendered as a div with Slot Contents (`display: contents`), which can't hold a height. And the first item opens by script there (the prototype's markup has it open), so at start the open panel is still shut and the measured height is too small.
- Fix: walk up past `display: contents` ancestors to the list's own box, and measure again on the open panel's `transitionend`. Any module that reads or sizes an item's parent needs the same walk.
- Status: fixed
- Found by: claude

### 2026-12-14 · Lenis stops short: it can't see a Webflow page grow
- Area: js
- Scope: template-candidate
- Symptom: on staging, 12 of 200 pages (Home, Rental, 10 blog posts) stopped 113 to 6469px above the end with a mouse or trackpad. Resizing the window freed them. The prototype was fine.
- Cause: Lenis re-measures when its content, `<html>`, changes size. webflow.css sets `html { height: 100% }`, so `<html>` stays as tall as the window while lazy images without a set height make the page longer. The prototype has no such rule.
- Fix: `smooth-scroll.ts` also watches `body` and calls `lenis.dimensions.resize()`. Not `lenis.resize()`: that sets the target to where the page is now and ends a scroll under way. Test in `tests/modules.spec.mjs`. To check a site, scroll each page with real wheel events and compare `scrollY` with the end: `scrollTo` goes around Lenis and passes.
- Status: fixed
- Found by: human

### 2026-12-14 · Safari restarts an animated SVG image from the middle
- Area: js
- Scope: template-candidate
- Symptom: the animated drawings jumped, flashed or showed half a frame in Safari (iPhone and Mac) when they came into view or a scene changed; Chrome was fine.
- Cause: WebKit keeps one animation clock per image address. `play-in-view.ts` restarted a drawing by putting a clone of its `<img>` in its place; in Safari the clone joins the running clock, mostly near its end, instead of starting over. `?copy=n` did not help either.
- Fix: in Safari each play fetches the file once and shows a copy at a `blob:` address of its own, swapped in only after it has loaded (no blank frame). On touch screens (`hover: none` and `pointer: coarse`) nothing plays: the same copy, with every animation set to its last frame (`animation-delay: -1000s`), shows the finished picture a screen before it is seen.
- Status: open
- Found by: claude

### 2026-12-16 · Changing a variable's Base mode also moved breakpoint modes that only looked set
- Area: mcp
- Scope: template-candidate
- Symptom: setting the Base mode of Typography Role Size/Body Small (14→15) and Body Extra Small (13→14) with `update_size_variable` `mode_id: "base"` also moved their Tablet, Mobile Landscape and Mobile values. Size/Body and Body Large, changed the same way, kept theirs.
- Cause: a mode can inherit the Base value, and `query_variables` / `get_variables` with `include_all_modes` show that inherited value as if it were set. Nothing in the read-back tells an inherited value from an explicit one.
- Fix: after changing a Base mode, read every mode back and set the other modes explicitly where they must stay (here 14 and 13 on all three smaller modes). For a desktop-only change, set the smaller modes first, then Base.
- Status: fixed (body text one step bigger on desktop, 2026-12-16)
- Found by: claude

### 2026-12-17 · query_elements can't filter by a component's id
- Area: mcp
- Scope: template-candidate
- Symptom: on /ai, `query_elements` with `component_filter: {component_id}` to list the instances inside a slot was refused: the filter has no `component_id` key.
- Cause: `component_filter` matches by name and props, not by id.
- Fix: query the parent instance by its element id with `children_depth` (2 or 3 reaches a slot's instances) and read the ids from the tree.
- Status: worked around
- Found by: claude

### 2026-12-17 · The worktree vanished mid-session when the external drive dropped
- Area: ci
- Scope: project
- Symptom: while building /ai, the Bash shell's folder "no longer exists" twice in a few minutes; `ls /Volumes` showed only Macintosh HD. Other sessions on the same drive couldn't take messages either.
- Cause: the repo lives on the "Extreme SSD" external drive, which unmounted (cable or port).
- Fix: keep Webflow (MCP) work going and hold every repo step (build, checks, commit, push) until the drive is back. Before committing, run `git status` and the checks again: a drop mid-write can leave a half-written file. A steady cable or port stops it.
- Status: open
- Found by: claude

### 2026-12-18 · Field Sales Tracker: a second phone screen that fades in on the last stat
- Area: designer
- Scope: template-candidate
- Symptom: the Figma shows the phone screen changing with the stats; Product Stats had one Picture prop.
- Cause: one image per component, and the phone is a grid item whose width is set per breakpoint.
- Fix: the phone image went into a wrapper (Stats Phone W, relative; width 14em at small) and a second image (Stats Phone Alt, absolute, opacity 0, fade in Webflow; combo Is Active = 1) sits on it, bound to props Show Second Picture (off by default), Second Picture and its alt text. `product-stats.ts` only toggles `is-active` on `[data-stats-screen]` while the last stat is lit. Mapping used: stats 1–2 Alamo map, stat 3 Cowtown route (Figma 2970:28491 shows one state only).
- Status: done, pushed and published 2026-12-18
- Found by: claude
