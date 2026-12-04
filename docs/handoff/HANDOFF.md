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

2026-12-03 — The style guide is built in the prototype (http://127.0.0.1:5317/design/style-guide) and waits for approval. The snapshot matches staging (`pnpm check:drift`). Nothing is changed in Webflow. Next: approval and the two font files, then the Home page.

## Ground rules for this project

- All in `docs/rules/PROJECT-RULES.md`. The project owner gives every go-ahead.
- Webflow work starts in a new session.

## Pages

| URL | Design source | Webflow page | Notes |
| --- | --- | --- | --- |
| `/` | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=726-13874 | Home | 16 sections |
| `/solutions/rental/` | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=699-12267 | Solutions template | one layout for all solution pages |
| Integrations (no URL in the Excel) | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=764-1389 | Solutions template | 44 of 155 text layers are still placeholder text |
| Mega menu, 5 menus | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=775-6906 | Nav component | |
| Loading screen, 2 options | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=726-15376 | | pick one |
| Design system | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=775-7263 | Style guide | 12 colours, 15 text styles, 16 buttons |
| `/design/style-guide` | | Style guide (folder `design`) | first page built; excluded from search |
| `/design/menus` | | Menus (folder `design`) | the five menus, open, to see and edit; excluded from search |
| `/design/media` | | Media (folder `design`) | only when a page plays a video; excluded from search |

Breakpoints: 991 (tablet), 767 (mobile landscape), 479 (mobile). Checked at
1440, 820, 667 and 390. Figma has desktop 1440 only: tablet and phone are designed in the prototype.

## Variables and classes

- Variable changes, as old → new, grouped for approval: `prototype/scripts/proposed.mjs` (P1 to P11).
- New classes, with what each is for: `prototype/CLASSES.md`.
- Approval state: pending.

## CMS

| Collection | Fields | Used on |
| --- | --- | --- |
| <Name> | <field (type)…> | <pages, lists, limits and sort> |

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
| Nav | every page | — | <modules> |
| Footer | every page | — | — |
| <Name> | | | |

## Modules

| Module | `data-*` hooks | What it does |
| --- | --- | --- |
| hero | `data-hero-scenes`, `data-hero-scene`, `data-hero-tab` | The hero’s scenes: click, play, pause |
| nav | `data-nav…` | Pill, full-width bar, menus in two steps, strip |
| nav-glass | `data-nav-glass` | liquidGL under the pill; CSS blur elsewhere |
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
- 2026-12-04 · Nothing on GitHub Pages is indexed (project owner): every page has `noindex, nofollow`, and `scripts/pages-site.mjs` stops the deploy when one doesn't. Files that aren't pages (pictures, SVGs, CSS, JS) can't carry a noindex there; no indexable page links to them.

## Open decisions

| Item | Now | Options |
| --- | --- | --- |
| Heading component | not built | one per level (H1 in the hero, H2, H3): size as variants on one single class, since Webflow has no property for the level |
| Menu links to pages the Excel does not decide | "#" | project owner |

## Stand-in assets and placeholders

- Hero photos: stand-ins, 1672 to 1923px wide, the largest there are. A sharp full-width photo needs 2880px or more (client).
- Footer social links, Log in, Academy, Knowledge Base and Customer Center: no addresses yet, `#` (project owner).
