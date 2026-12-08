// The one Lenis instance, shared by both bundles. index.js (smooth-scroll.ts)
// creates it; style-guide.js is a separate esbuild bundle that also contains
// glide.ts, so a module-level `export let lenis` would be a second, always-null
// copy there. The instance therefore lives on a window property,
// window.wfcLenis (typed in globals.d.ts), which every copy of this file
// reads at call time. Lenis itself sets window.lenis to a version stub, so
// that name is not the instance. This file imports Lenis only as a type, so
// the library is not bundled into style-guide.js.
import type Lenis from 'lenis';

export const getLenis = (): Lenis | null => window.wfcLenis ?? null;
export const setLenis = (l: Lenis | null) => { window.wfcLenis = l; };
