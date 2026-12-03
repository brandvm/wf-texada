# List of pages

An Astro + React + shadcn page: every page on the live site, its decision
and its final outcome. GitHub Pages serves it at
https://brandvm.github.io/wf-texada/list-of-pages/ next to the staging
bundles. Prototype pages come later at `/prototype/`.

- **The list** is `src/data/pages.json`. Run the commands below in `site/`.
- **People's edits** stay in their browser. They send the copied text.
- **Put sent edits in the list:** save the text to a file, then
  `node scripts/apply-changes.mjs message.txt --dry-run`. Run it again
  without `--dry-run` when it looks right. A value that has changed since
  is reported as a conflict and left alone.
- `pnpm dev` runs it locally at http://127.0.0.1:5318/wf-texada/list-of-pages/.
- `pnpm check`, `pnpm test`, `pnpm build`. Then, from the repo root,
  `node scripts/pages-site.mjs` and `node site/tests/browser.mjs`.

# Proof of concepts

The animated drawings, at https://brandvm.github.io/wf-texada/proof-of-concepts/.

- `illustrations/drawings.mjs` draws and animates them from the Figma numbers.
  `illustrations/lib.mjs` holds the shapes, text and motion.
- `node illustrations/build.mjs` writes `public/proof-of-concepts/` and
  `src/data/illustrations.json`. Both are committed: run it after every change.
- With motion off (the visitor's setting, or the Still file) each drawing is
  the finished design.
- Test: `node site/tests/illustrations.mjs`, after `node scripts/pages-site.mjs`.
