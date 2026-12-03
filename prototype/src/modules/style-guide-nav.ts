// Style guide sidebar: marks the link of the section in view with
// `w--current`, the class Webflow itself puts on a link to the section
// being read. In Webflow nothing is needed (style the link's Current
// state); here this module stands in for it.
// Markup: [data-sg-nav] holding a[href="#section-id"] links.
export function initStyleGuideNav() {
  const nav = document.querySelector<HTMLElement>('[data-sg-nav]');
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
  const update = () => {
    const line = window.innerHeight * 0.3;
    let current = 0;
    targets.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= line) current = i; });
    links.forEach((a, i) => a.classList.toggle('w--current', i === current));
  };
  // On small screens the list scrolls sideways: bring a focused link, and its
  // focus ring, fully into view.
  nav.addEventListener('focusin', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('a');
    const box = a?.parentElement;
    if (!a || !box || box.scrollWidth <= box.clientWidth) return;
    const r = a.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (r.left < b.left + 16) box.scrollLeft -= b.left + 16 - r.left;
    else if (r.right > b.right - 16) box.scrollLeft += r.right - b.right + 16;
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
