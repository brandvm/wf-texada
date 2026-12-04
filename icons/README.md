# Our own icons

For what Phosphor does not have. They work like Phosphor's: in Webflow's Icon
component, type `ph ph-forklift`, or `ph-fill ph-forklift` for the filled one.

## Add one

1. Look on https://phosphoricons.com first.
2. Draw it on 256 × 256: black lines, 16 wide, round ends and corners. Keep the
   outer 16 to 24 free.
3. Save the line version as `icons/regular/<name>.svg`. A filled version goes in
   `icons/fill/<name>.svg`; without one, the line version is shown.
4. `pnpm icons`, then `pnpm build`.
5. In `prototype/`: `pnpm style-guide` adds it to the Icons section.

The script reads `path`, `circle`, `rect` and a `g` with a matrix.
`data-cut="true"` takes a shape away from what is under it. Never edit
`codepoints.json`: it keeps each icon's number for good.

`microphone-ai` and `intersect-three-ai` follow shapes from Phosphor Icons (MIT).

`linkedin-mark`, `x-mark` and `facebook-mark` are Remix Icon's (Apache 2.0), from
the Figma footer. The marks belong to those companies.
