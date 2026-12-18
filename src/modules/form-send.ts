// Sending a form ([data-form-send]) and the thank-you after it
// ([data-form-done], a designed message beside the form).
// Webflow: the form is a Form Block (.w-form). webflow.js sends it, then
// hides the form and shows its own .w-form-done (or .w-form-fail). This
// module does not send anything and does not stop the send: it watches
// .w-form-done, and when Webflow shows it, hides the whole Form Block (and
// with it Webflow's plain message) and shows the designed [data-form-done]
// instead, with the focus on it. A failed send keeps Webflow's .w-form-fail
// under the form, so the visitor can try again.
// The message may also sit inside .w-form-done, where an editor sees it in the
// form's Success state: Webflow then shows it itself, and it only gets the
// focus.
// Prototype (no .w-form, nothing sends there): a form that passes its checks
// is hidden and the message shown, as the Form Block would do.
export function initFormSend() {
  document.querySelectorAll<HTMLFormElement>('form[data-form-send]').forEach((form) => {
    const block = form.closest<HTMLElement>('.w-form');
    const scope = (block ?? form).parentElement;
    const done = scope?.querySelector<HTMLElement>('[data-form-done]');
    if (!done) return;
    const show = () => {
      if (!done.closest('.w-form-done')) (block ?? form).style.display = 'none';
      done.style.display = 'flex';
      done.focus();
    };
    if (!block) {
      form.addEventListener('submit', (e) => { e.preventDefault(); show(); });
      return;
    }
    const sent = block.querySelector<HTMLElement>('.w-form-done');
    if (!sent) return;
    const watch = new MutationObserver(() => {
      if (getComputedStyle(sent).display === 'none') return;
      watch.disconnect();
      show();
    });
    watch.observe(sent, { attributes: true, attributeFilter: ['style', 'class'] });
  });
}
