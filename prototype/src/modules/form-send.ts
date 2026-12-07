// Prototype only: what a Webflow Form Block does on sending. A form with
// [data-form-send] that passes its checks is hidden and the message after it
// ([data-form-done]) shown; nothing is sent. In Webflow the Form Block sends
// it and shows its own success message: do not port this file.
export function initFormSend() {
  document.querySelectorAll<HTMLFormElement>('form[data-form-send]').forEach((form) => {
    const done = form.parentElement?.querySelector<HTMLElement>('[data-form-done]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!done) return;
      form.style.display = 'none';
      done.style.display = 'flex';
      done.focus();
    });
  });
}
