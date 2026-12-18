// The onboarding pages (Texada Academy): their small scripts, started
// together, before tabs.ts. Each does nothing on a page without its markup.
import { initLessonSetup } from './lesson-setup';
import { initLessonMenu } from './lesson-menu';
import { initLessonTabs } from './lesson-tabs';
import { initPictureSlider } from './picture-slider';
import { initPictureZoom } from './picture-zoom';
import { initAutoplayVideo } from './autoplay-video';
import { initVideoToggle } from './video-toggle';

export function initOnboarding() {
  for (const init of [initLessonSetup, initLessonMenu, initLessonTabs, initPictureSlider, initPictureZoom, initAutoplayVideo, initVideoToggle]) {
    try { init(); } catch (error) { console.error('[onboarding]', error); }
  }
}
