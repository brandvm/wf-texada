// The style guide's own bundle: /design pages only. src/index.ts loads it
// (with style-guide.css) when the page has .sg-content, so no other page
// downloads it. One run() call per module, as in index.ts.
import { initLiveValues } from './modules/live-values';
import { initStyleGuideDemos } from './modules/style-guide-demos';
import { initStyleGuideNav } from './modules/style-guide-nav';

function run(name: string, init: () => void) {
  try {
    init();
  } catch (error) {
    console.error(`[wfc] ${name} failed to initialize`, error);
  }
}

run('style-guide-nav', initStyleGuideNav);
run('style-guide-demos', initStyleGuideDemos);
run('live-values', initLiveValues);
