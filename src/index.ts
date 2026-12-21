// Entry point. Keep this file a manifest: one run() call per module.
// Feature code lives in src/modules/<name>.ts and exports an init
// function that no-ops when its selector is absent from the page.
// The order follows the prototype's main.ts (prototype/src/main.ts).
import { initAiStory } from './modules/ai-story';
import { initAriaRoles } from './modules/aria-roles';
import { initCalc } from './modules/calc';
import { initCardCarousel } from './modules/card-carousel';
import { initCounterStory } from './modules/counter-story';
import { initInsightDemo } from './modules/insight-demo';
import { initModuleOrbit } from './modules/module-orbit';
import { initRouteMap } from './modules/route-map';
import { initStageRing } from './modules/stage-ring';
import { initWorkOrder } from './modules/work-order';
import { initRoiCalc } from './modules/roi-calc';
import { initRotateWord } from './modules/rotate-word';
import { initCardStack } from './modules/card-stack';
import { initChallenges } from './modules/challenges';
import { initDemoSteps } from './modules/demo-steps';
import { initEmbedFrame } from './modules/embed-frame';
import { initEmptyLinks } from './modules/empty-links';
import { initFaq } from './modules/faq';
import { initFinsweetLoader } from './modules/finsweet-loader';
import { initFeatureTabs } from './modules/feature-tabs';
import { initFocusMode } from './modules/focus-mode';
import { initFooterVariant } from './modules/footer-variant';
import { initFormControls } from './modules/form-controls';
import { initFormDate } from './modules/form-date';
import { initFormPhone } from './modules/form-phone';
import { initFormSelect } from './modules/form-select';
import { initFormSend } from './modules/form-send';
import { initGridOverlay } from './modules/grid-overlay';
import { initHero } from './modules/hero';
import { initHubspotForm } from './modules/hubspot-form';
import { initIndustries } from './modules/industries';
import { initIntegrationRoll } from './modules/integration-roll';
import { initScrollStory } from './modules/scroll-story';
import { initScrollScene } from './modules/scroll-scene';
import { initDictation } from './modules/dictation';
import { initChapterLinks } from './modules/chapter-links';
import { initListQuery } from './modules/list-query';
import { initLeaders } from './modules/leaders';
import { initLogoFit } from './modules/logo-fit';
import { initLogoStrip } from './modules/logo-strip';
import { initNav } from './modules/nav';
import { initNavVariant } from './modules/nav-variant';
import { initOnboarding } from './modules/onboarding';
import { initPdfFrame } from './modules/pdf-frame';
import { initPlaceholders } from './modules/placeholders';
import { initPageLoader } from './modules/page-loader';
import { initPlayInView } from './modules/play-in-view';
import { initPostToc } from './modules/post-toc';
import { initJumpLinks } from './modules/jump-links';
import { initQuotes } from './modules/quotes';
import { initRelatedPosts } from './modules/related-posts';
import { initSmoothScroll } from './modules/smooth-scroll';
import { initStyleGuideLoader } from './modules/style-guide-loader';
import { initTabs } from './modules/tabs';
import { initProductStats } from './modules/product-stats';
import { initSteps } from './modules/steps';
import { initTeams } from './modules/teams';
import { initTour } from './modules/tour';
import { initTimeline } from './modules/timeline';
import { initUniqueFormIds } from './modules/unique-form-ids';
import { initYard } from './modules/yard';

// Each module runs in isolation: one that throws is logged and skipped,
// and every module after it still initializes.
function run(name: string, init: () => void) {
  try {
    init();
  } catch (error) {
    console.error(`[wfc] ${name} failed to initialize`, error);
  }
}

function boot() {
  // First, so the pill never shows at the other width (a no-op in Webflow).
  run('nav-variant', initNavVariant);
  // Release the pre-paint scroll lock set by loader.html, before any
  // module measures the page — Lenis reads the scroll height at init and
  // gets ~0 while the page is still locked. The head snippet also has a
  // fallback timeout.
  document.documentElement.classList.remove('is-loading');
  run('page-loader', initPageLoader); // early: the line starts counting at boot

  // Starter fixes for markup Webflow publishes (conventions.md §9–11),
  // before the modules read that markup.
  run('aria-roles', initAriaRoles);
  run('placeholders', initPlaceholders);
  run('unique-form-ids', initUniqueFormIds);

  run('year', () => document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear()))));
  run('smooth-scroll', () => { initSmoothScroll(); });
  run('focus-mode', initFocusMode);
  run('empty-links', initEmptyLinks);
  // Before form-select, which draws the country code list it adds.
  run('form-phone', initFormPhone);
  run('form-select', initFormSelect);
  run('form-date', initFormDate);
  run('form-controls', initFormControls);
  run('form-send', initFormSend);
  run('demo-steps', initDemoSteps);
  run('hubspot-form', initHubspotForm);
  run('related-posts', initRelatedPosts);
  run('pdf-frame', initPdfFrame);
  run('grid-overlay', initGridOverlay);
  run('footer-variant', initFooterVariant);
  run('hero', initHero);
  run('rotate-word', initRotateWord);
  run('logo-strip', initLogoStrip);
  run('integration-roll', initIntegrationRoll);
  run('scroll-story', initScrollStory);
  run('logo-fit', initLogoFit);
  run('challenges', initChallenges);
  run('yard', initYard);
  run('card-stack', initCardStack);
  run('teams', initTeams);
  run('leaders', initLeaders);
  run('timeline', initTimeline);
  run('ai-story', initAiStory);
  run('calc', initCalc);
  run('roi-calc', initRoiCalc);
  run('industries', initIndustries);
  run('quotes', initQuotes);
  run('feature-tabs', initFeatureTabs);
  // Before tabs: it marks the lessons' panels, which tabs.ts opens.
  run('onboarding', initOnboarding);
  run('tabs', initTabs);
  run('stage-ring', initStageRing);
  run('work-order', initWorkOrder);
  run('route-map', initRouteMap);
  run('product-stats', initProductStats);
  run('faq', initFaq);
  run('steps', initSteps);
  run('card-carousel', initCardCarousel);
  run('counter-story', initCounterStory);
  run('module-orbit', initModuleOrbit);
  run('insight-demo', initInsightDemo);
  run('tour', initTour);
  run('play-in-view', initPlayInView);
  // /ascend-discovery/: pinned scenes, the dictation demo, the chapter strip.
  run('scroll-scene', initScrollScene);
  run('dictation', initDictation);
  run('chapter-links', initChapterLinks);
  // Last: it measures where the nav ends once everything above has run.
  run('nav', initNav);
  run('embed-frame', initEmbedFrame);
  // /design pages only: fetches style-guide.js and style-guide.css.
  run('style-guide-loader', initStyleGuideLoader);
  run('post-toc', initPostToc);
  run('jump-links', initJumpLinks);
  run('list-query', initListQuery);
  // Last: Finsweet Attributes start a microtask later (recipes/finsweet).
  run('finsweet', initFinsweetLoader);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
