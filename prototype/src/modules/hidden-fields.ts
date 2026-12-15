// A form field the visitor can't see is switched off (disabled), so the
// browser neither asks for it nor sends it. Example: Product Form's variant
// No Department hides the required Department list; without this, the form
// could never be sent. Checked at start and again just before each send.
export function initHiddenFields() {
  const sync = (form: HTMLFormElement) => {
    form.querySelectorAll<HTMLElement>('.form-field').forEach((f) => {
      const off = getComputedStyle(f).display === 'none' || f.closest('[hidden]') !== null;
      f.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea').forEach((i) => {
        if (off) { i.disabled = true; i.dataset.hiddenOff = ''; }
        else if (i.dataset.hiddenOff !== undefined) { i.disabled = false; delete i.dataset.hiddenOff; }
      });
    });
  };
  document.querySelectorAll<HTMLFormElement>('form').forEach((form) => {
    sync(form);
    form.addEventListener('click', (e) => { if ((e.target as Element).closest('[type="submit"]')) sync(form); }, true);
  });
}
