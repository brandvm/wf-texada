// Loads the style guide's bundle (style-guide.js and style-guide.css) on
// pages that have the guide's content (.sg-content, the /design pages), from
// the same place and with the same cache key as this bundle. Every other
// page loads nothing extra.
const self = (document.currentScript as HTMLScriptElement | null)?.src ?? '';

export function initStyleGuideLoader() {
  if (!document.querySelector('.sg-content')) return;
  const base = window.WFC?.source ?? (self ? new URL('.', self).href : '');
  if (!base) return;
  const search = self ? new URL(self).search : '';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = `${base}style-guide.css${search}`;
  document.head.append(css);
  const js = document.createElement('script');
  js.src = `${base}style-guide.js${search}`;
  document.head.append(js);
}
