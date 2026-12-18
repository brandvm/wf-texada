// Prototype entry. Mirrors the repo's src/index.ts: a manifest of run()
// calls, one module per file in src/modules/, each a no-op when its markup
// is absent, so modules move into the Webflow repo unchanged. Modules find
// their elements by data-* attributes, never by class.

import { initCalc } from './modules/calc';
import { initCardStack } from './modules/card-stack';
import { initChallenges } from './modules/challenges';
import { initDemoSteps } from './modules/demo-steps';
import { initEmptyLinks } from './modules/empty-links';
import { initFaq } from './modules/faq';
import { initFinsweet } from './modules/finsweet';
import { initFeatureTabs } from './modules/feature-tabs';
import { initFocusMode } from './modules/focus-mode';
import { initFooterVariant } from './modules/footer-variant';
import { initFormControls } from './modules/form-controls';
import { initFormDate } from './modules/form-date';
import { initFormPhone } from './modules/form-phone';
import { initFormSelect } from './modules/form-select';
import { initFormSend } from './modules/form-send';
import { initHubspotForm } from './modules/hubspot-form';
import { initRelatedPosts } from './modules/related-posts';
import { initGridOverlay } from './modules/grid-overlay';
import { initHero } from './modules/hero';
import { initIndustries } from './modules/industries';
import { initIntegrationRoll } from './modules/integration-roll';
import { initScrollStory } from './modules/scroll-story';
import { initLeaders } from './modules/leaders';
import { initListQuery } from './modules/list-query';
import { initLiveValues } from './modules/live-values';
import { initLogoFit } from './modules/logo-fit';
import { initLogoStrip } from './modules/logo-strip';
import { initNav } from './modules/nav';
import { initNavVariant } from './modules/nav-variant';
import { initOnboarding } from './modules/onboarding';
import { initPageLoader } from './modules/page-loader';
import { initParallax } from './modules/parallax';
import { initPlayInView } from './modules/play-in-view';
import { initPostToc } from './modules/post-toc';
import { initJumpLinks } from './modules/jump-links';
import { initQuotes } from './modules/quotes';
import { initSmoothScroll } from './modules/smooth-scroll';
import { initStyleGuideDemos } from './modules/style-guide-demos';
import { initStyleGuideNav } from './modules/style-guide-nav';
import { initTabs } from './modules/tabs';
import { initProductStats } from './modules/product-stats';
import { initTeams } from './modules/teams';
import { initTimeline } from './modules/timeline';
import { initSteps } from './modules/steps';
import { initTour } from './modules/tour';
import { initRoiCalc } from './modules/roi-calc';
import { initHiddenFields } from './modules/hidden-fields';
import { initRotateWord } from './modules/rotate-word';
import { initYard } from './modules/yard';
import { initCardCarousel } from './modules/card-carousel';
import { initCounterStory } from './modules/counter-story';
import { initAiStory } from './modules/ai-story';
import { initModuleOrbit } from './modules/module-orbit';
import { initInsightDemo } from './modules/insight-demo';
import { initStageRing } from './modules/stage-ring';
import { initWorkOrder } from './modules/work-order';
import { initRouteMap } from './modules/route-map';
import { initScrollScene } from './modules/scroll-scene';
import { initDictation } from './modules/dictation';
import { initChapterLinks } from './modules/chapter-links';

function run(name: string, init: () => void) {
  try {
    init();
  } catch (error) {
    console.error(`[prototype] ${name} failed to initialize`, error);
  }
}

function boot() {
  run('nav-variant', initNavVariant); // first, so the pill never shows at the other width
  document.documentElement.classList.remove('is-loading');
  run('page-loader', initPageLoader); // early: the line starts counting at boot
  run('year', () => document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear()))));
  run('style-guide-nav', initStyleGuideNav);
  run('smooth-scroll', () => { initSmoothScroll(); });
  run('focus-mode', initFocusMode);
  run('empty-links', initEmptyLinks);
  run('form-phone', initFormPhone); // before form-select, which draws its list
  run('form-select', initFormSelect);
  run('form-date', initFormDate);
  run('form-controls', initFormControls);
  run('form-send', initFormSend);
  run('hubspot-form', initHubspotForm);
  run('related-posts', initRelatedPosts);
  run('demo-steps', initDemoSteps);
  run('style-guide-demos', initStyleGuideDemos);
  run('live-values', initLiveValues);
  run('grid-overlay', initGridOverlay);
  run('footer-variant', initFooterVariant);
  run('hero', initHero);
  run('logo-strip', initLogoStrip);
  run('integration-roll', initIntegrationRoll);
  run('scroll-story', initScrollStory);
  run('logo-fit', initLogoFit);
  run('challenges', initChallenges);
  run('yard', initYard);
  run('card-stack', initCardStack);
  run('teams', initTeams);
  run('calc', initCalc);
  run('roi-calc', initRoiCalc);
  run('hidden-fields', initHiddenFields);
  run('rotate-word', initRotateWord);
  run('industries', initIndustries);
  run('quotes', initQuotes);
  run('feature-tabs', initFeatureTabs);
  run('tabs', initTabs);
  run('product-stats', initProductStats);
  run('stage-ring', initStageRing);
  run('work-order', initWorkOrder);
  run('route-map', initRouteMap);
  run('faq', initFaq);
  run('timeline', initTimeline);
  run('steps', initSteps);
  run('card-carousel', initCardCarousel);
  run('counter-story', initCounterStory);
  run('ai-story', initAiStory);
  run('module-orbit', initModuleOrbit);
  run('insight-demo', initInsightDemo);
  run('leaders', initLeaders);
  run('tour', initTour);
  run('onboarding', initOnboarding);
  run('play-in-view', initPlayInView);
  run('parallax', initParallax);
  run('scroll-scene', initScrollScene);
  run('dictation', initDictation);
  run('chapter-links', initChapterLinks);
  run('nav', initNav);
  run('post-toc', initPostToc);
  run('jump-links', initJumpLinks);
  run('list-query', initListQuery);
  run('finsweet', initFinsweet); // last: Finsweet Attributes start a microtask later (recipes/finsweet)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
