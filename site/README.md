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
