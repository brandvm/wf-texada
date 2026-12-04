// Prototype entry. Mirrors the repo's src/index.ts: a manifest of run()
// calls, one module per file in src/modules/, each a no-op when its markup
// is absent, so modules move into the Webflow repo unchanged. Modules find
// their elements by data-* attributes, never by class.

import { initEmptyLinks } from './modules/empty-links';
import { initFocusMode } from './modules/focus-mode';
import { initFooterVariant } from './modules/footer-variant';
import { initFormControls } from './modules/form-controls';
import { initFormDate } from './modules/form-date';
import { initFormSelect } from './modules/form-select';
import { initGridOverlay } from './modules/grid-overlay';
import { initHero } from './modules/hero';
import { initLiveValues } from './modules/live-values';
import { initNav } from './modules/nav';
import { initNavGlass } from './modules/nav-glass';
import { initSmoothScroll } from './modules/smooth-scroll';
import { initStyleGuideDemos } from './modules/style-guide-demos';
import { initStyleGuideNav } from './modules/style-guide-nav';

function run(name: string, init: () => void) {
  try {
    init();
  } catch (error) {
    console.error(`[prototype] ${name} failed to initialize`, error);
  }
}

function boot() {
  document.documentElement.classList.remove('is-loading');
  run('year', () => document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear()))));
  run('style-guide-nav', initStyleGuideNav);
  run('smooth-scroll', () => { initSmoothScroll(); });
  run('focus-mode', initFocusMode);
  run('empty-links', initEmptyLinks);
  run('form-select', initFormSelect);
  run('form-date', initFormDate);
  run('form-controls', initFormControls);
  run('style-guide-demos', initStyleGuideDemos);
  run('live-values', initLiveValues);
  run('grid-overlay', initGridOverlay);
  run('footer-variant', initFooterVariant);
  run('hero', initHero);
  run('nav', initNav);
  run('nav-glass', initNavGlass);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
