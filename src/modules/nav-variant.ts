// In the prototype the Nav is one file, so a page picks its Width variant on main:
// data-nav="wide" puts the strip, the pill, the full bar and the menus on the
// 1360 container (Is Wide), to go with sections on S Wrapper Is Wide.
// In Webflow the Nav component's Width variant does this and main carries no
// data-nav, so this is a no-op there; kept so prototype markup works as is.
export function initNavVariant() {
  const want = document.querySelector<HTMLElement>('main[data-nav]')?.dataset.nav;
  if (want) document.querySelectorAll('.nav-strip-w, .nav-bar, .nav-menu-body').forEach((e) => e.classList.add(`is-${want}`));
}
