// Loads dist/finsweet.js (src/finsweet.ts) on pages that use a Finsweet
// Attribute: any element with an fs-… attribute. Same place and cache key
// as this bundle, as style-guide-loader.ts does. Other pages load nothing.
const self = (document.currentScript as HTMLScriptElement | null)?.src ?? '';

const usesFinsweet = () => [...document.querySelectorAll('*')].some((el) => el.getAttributeNames().some((a) => a.startsWith('fs-')));

export function initFinsweetLoader() {
  if (!usesFinsweet()) return;
  const base = window.WFC?.source ?? (self ? new URL('.', self).href : '');
  if (!base) return;
  const search = self ? new URL(self).search : '';
  const js = document.createElement('script');
  js.src = `${base}finsweet.js${search}`;
  document.head.append(js);
}
