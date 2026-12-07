// A page shown in one of the style guide's frames (?embed=1, the navbar on
// Home in /design/components): nothing leaves the frame, its scroll stays in
// it, and Escape hands the mouse back to the guide when no menu is open.
// In the main bundle because the framed page is not a style guide page.
export function initEmbedFrame() {
  if (!new URLSearchParams(location.search).has('embed') || window.parent === window) return;
  document.documentElement.style.overscrollBehavior = 'contain';
  document.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) e.preventDefault(); }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('[data-nav-panel].is-open')) parent.postMessage('sg-live-stop', location.origin);
  });
}
