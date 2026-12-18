// The Texada Academy's lessons, as Webflow publishes them: what a component
// can't hold because it depends on its neighbours is filled in here. Runs
// before tabs.ts and the lesson modules, which read it.
//   - tabs and panels are matched by order: ids, aria-controls, the first open;
//   - an accordion item and its answer are joined the same way;
//   - "Enlarge picture" gets the picture's own name;
//   - any YouTube address an editor pastes becomes the one a frame can show.
export function initLessonSetup() {
  document.querySelectorAll<HTMLElement>('[data-lesson-tabs]').forEach((root, r) => {
    const tabs = Array.from(root.querySelectorAll<HTMLElement>('[data-tab]'));
    root.querySelectorAll<HTMLElement>('.lesson-panel').forEach((panel, i) => {
      const tab = tabs[i];
      if (!tab) return;
      panel.id ||= `lesson-panel-${r + 1}-${i + 1}`;
      tab.id ||= `lesson-tab-${r + 1}-${i + 1}`;
      tab.setAttribute('aria-controls', panel.id);
      tab.setAttribute('aria-selected', String(!i));
      tab.classList.toggle('is-active', !i);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.setAttribute('data-tab-panel', '');
      panel.classList.toggle('is-active', !i);
    });
  });
  document.querySelectorAll<HTMLElement>('.lesson-w [data-faq-item]').forEach((item, i) => {
    const panel = item.querySelector<HTMLElement>('[data-faq-panel]');
    if (!panel) return;
    panel.id ||= `lesson-item-${i + 1}`;
    item.querySelector('[data-faq-toggle]')?.setAttribute('aria-controls', panel.id);
  });
  document.querySelectorAll<HTMLElement>('[data-zoom-open]').forEach((button) => {
    const alt = button.querySelector('img')?.alt.trim();
    if (alt) button.setAttribute('aria-label', `Enlarge picture: ${alt}`);
  });
  document.querySelectorAll<HTMLIFrameElement>('.lesson-w iframe').forEach((frame) => {
    const src = youtubeEmbed(frame.getAttribute('src') ?? '');
    if (src && src !== frame.getAttribute('src')) frame.src = src;
  });
}

// enablejsapi lets lesson-tabs.ts pause the video when its tab closes.
function youtubeEmbed(address: string): string | null {
  const id = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(address)?.[1];
  return id ? `https://www.youtube.com/embed/${id}?rel=0&enablejsapi=1` : null;
}
