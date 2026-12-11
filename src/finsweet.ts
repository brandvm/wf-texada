// Finsweet Attributes in a bundle of their own (dist/finsweet.js, about
// 190 KB with List). src/modules/finsweet-loader.ts adds it only on pages
// whose markup has an fs-… attribute, so every other page skips it.
import { initFinsweet } from './modules/finsweet';

try {
  initFinsweet();
} catch (error) {
  console.error('[wfc] finsweet failed to initialize', error);
}
