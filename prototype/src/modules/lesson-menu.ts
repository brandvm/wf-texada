// The lesson list in the Academy's navbar ([data-lesson-menu] on the nav).
// nav.ts opens, shuts and folds it, as it does the site's menus. This only
// opens, on a phone or tablet, the section with the lesson you are on.
export function initLessonMenu() {
  const nav = document.querySelector<HTMLElement>('[data-lesson-menu]');
  const burger = nav?.querySelector<HTMLElement>('[data-nav-burger]');
  const body = nav?.querySelector('.w--current')?.closest('[data-nav-body]');
  const title = body?.parentElement?.querySelector<HTMLElement>('[data-nav-accordion]');
  burger?.addEventListener('click', () => setTimeout(() => {
    if (burger.getAttribute('aria-expanded') === 'true' && title?.getAttribute('aria-expanded') === 'false') title.click();
  }));
}
