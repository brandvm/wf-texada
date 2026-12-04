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

<!-- Add new entries here, newest first. -->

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
- Status: open (not tested in Safari, Firefox, Windows, or over video)
- Found by: claude

### 2026-12-03 · A dataset marker on html matched the module's own selector
- Area: js
- Scope: project
- Symptom: after start, `querySelector('[data-nav-glass]')` returned `<html>`.
- Cause: `document.documentElement.dataset.navGlass = …` writes `data-nav-glass` on html.
- Fix: the marker is `data-glass-ready`.
- Status: fixed
- Found by: claude

### 2026-12-03 · liquidGL's canvas stays when its layer fades
- Area: js
- Scope: template-candidate
- Symptom: scrolling up and down fast showed the glass behind the white bar; 7 to 8 slow frames where the bar changes shape.
- Cause: the library draws on its own canvas, as big as the window. Fading or restyling the target element does not touch it.
- Fix: `nav-glass.ts`: canvas and layer to opacity 0 in 100ms, then `display: none` (no box, so the library skips the frame), back after the pill has settled, `lens.destroy()` after 4 s. Freed roughly 100 MB of graphics memory (one Mac, noisy); made again without a long task. Test in `check-nav.mjs`.
- Status: fixed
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

### 2026-12-04 · A launcher's pnpm can differ from the project's
- Area: ci
- Scope: template-candidate
- Symptom: a server started by the app's launcher stopped at once: ERR_PNPM_BAD_PM_VERSION (pnpm 12.6.0, project 11.25.0).
- Cause: Corepack in the launcher's environment brings another pnpm, and pnpm refuses to run another project's version.
- Fix: launch configs and the scripts they start call node directly (`build.mjs`, `astro/bin/astro.mjs`, `vite/bin/vite.js`), not pnpm.
- Status: fixed
- Found by: claude
