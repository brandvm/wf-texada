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
3. The approved design: `prototype/` (http://127.0.0.1:5317), built from https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=699-12265.

## Status

2026-12-03 — Project set up. Nothing is built or approved yet, in the prototype or in Webflow. Next: answer the open decisions below, then the Webflow snapshot and the style guide page of the prototype.

## Ground rules for this project

- All in `docs/rules/PROJECT-RULES.md`. The project owner gives every go-ahead.
- Webflow work starts in a new session.

## Pages

| URL | Design source | Webflow page | Notes |
| --- | --- | --- | --- |
| `/` | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=726-13874 | Home | 16 sections |
| Rental Management (URL open) | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=699-12267 | Solutions template | one layout for all solution pages |
| Integrations & APIs (URL open) | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=764-1389 | Solutions template | 44 of 155 text layers are still placeholder text |
| Mega menu, 5 menus | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=775-6906 | Nav component | |
| Loading screen, 2 options | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=726-15376 | | pick one |
| Design system | Figma https://www.figma.com/design/8rsnSAWdDse8jt7xT1JyZA/Texada-Software?node-id=775-7263 | Style guide | 12 colours, 15 text styles, 16 buttons |
| `/design/style-guide` | | Style guide (folder `design`) | first page built; excluded from search |
| `/design/media` | | Media (folder `design`) | only when a page plays a video; excluded from search |

Breakpoints: 991 (tablet), 767 (mobile landscape), 479 (mobile). Checked at
1440, 820, 667 and 390. Figma has desktop 1440 only: tablet and phone are designed in the prototype.

## Variables and classes

- Variable changes, as old → new, grouped for approval: <file or list>.
- New classes, with what each is for: <CLASSES.md or list>.
- Approval state: <approved / pending, by whom, when>.

## CMS

| Collection | Fields | Used on |
| --- | --- | --- |
| <Name> | <field (type)…> | <pages, lists, limits and sort> |

## Components to make

| Component | Used on | Props | Behaviour inside |
| --- | --- | --- | --- |
| Nav | every page | — | <modules> |
| Footer | every page | — | — |
| <Name> | | | |

## Modules

| Module | `data-*` hooks | What it does |
| --- | --- | --- |
| <name> | `data-…` | |

## Decisions

- <Date> · <decision and why.>

## Open decisions

| Item | Now | Options |
| --- | --- | --- |
| | | |

## Stand-in assets and placeholders

- <Images, copy and `#` links still to replace, with an owner.>
