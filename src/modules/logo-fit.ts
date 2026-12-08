// Logos in a still row ([data-logo-fit], e.g. the Trust Card's customers):
// the same optical sizing as the Logo Strip. A logo's height grows as it gets
// more compact, (width ÷ height ÷ 4) to the power −0.4, so a 4:1 wordmark
// keeps the class's height and a round badge is not tiny. An item's
// data-size (Smaller, Normal, Larger) is its CMS Size field.
const SIZE: Record<string, number> = { Smaller: 0.94, Normal: 1, Larger: 1.1 };

export function initLogoFit() {
  document.querySelectorAll<HTMLElement>('[data-logo-fit]').forEach((row) => {
    row.querySelectorAll('img').forEach((img) => {
      const item = (img.parentElement ?? img) as HTMLElement;
      const set = () => {
        if (!img.naturalWidth || !img.naturalHeight) return;
        const k = (img.naturalWidth / img.naturalHeight / 4) ** -0.4 * (SIZE[item.dataset.size ?? ''] ?? 1);
        img.style.setProperty('--logo-k', k.toFixed(4));
      };
      if (img.complete) set();
      else img.addEventListener('load', set, { once: true });
    });
  });
}
