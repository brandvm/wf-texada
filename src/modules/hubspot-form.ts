// Sends a form built from the design system's fields to a HubSpot form,
// through HubSpot's Forms API (v3, public: no key, only the form's ids), so
// the page needs no HubSpot embed and its iframe. Submissions land in
// HubSpot as the embedded form's did, with the page and the visitor's
// HubSpot cookie (hutk) when there is one.
//
// The cookie follows the form's own setting, as HubSpot's embed does: a form
// with cookie tracking off in HubSpot (most webinar and eBook forms) gets no
// hutk, so the send isn't linked to the visitor's earlier page views. The
// setting is read from the form's public definition on the first touch of
// the form; if it can't be read, the cookie is left out. A cookie that isn't
// HubSpot's 32 hex digits is never sent: HubSpot refuses the whole send
// for it (INVALID_HUTK).
//
// Hidden values follow the form's definition too, as the embed's did: each
// hidden field of the HubSpot form (form_submit_type, a campaign name) is
// sent with its value from HubSpot; one with no value there takes the page
// address's value of the same name (utm_source=…), if any. A field the
// markup sends itself keeps the markup's value.
//
// Markup:
//   form[data-hubspot-form="<portal id>/<form guid>"]
//   form[data-hubspot-form="<portal id>"][data-hubspot-guid="<form guid>"]
//     the same, for a CMS template whose item stores only the form guid
//   input[data-hs-field="<object type>/<property>"]   0-1 contact, 0-2 company
//     (a hidden input sends a fixed value, e.g. form_submit_type)
//   form[data-form-redirect="<url>"]   optional: the thank-you page to open
//     after a send (the HubSpot form's own redirect, e.g. /thank-you-general/)
//   [data-form-done]   shown after a send (the form is hidden)
//   [data-form-fail]   shown when HubSpot refuses or the network fails
//   form[data-hs-adapt]  one template for many HubSpot forms (eBooks, White
//     Papers): the fields are .form-field[data-hs-role="firstname|lastname|
//     email|phone|company"], and on load the form's public definition sets
//     each one's HubSpot property, whether it is required (the label's *),
//     hides the ones the form doesn't have (phone shows only when it does),
//     and adds the form's hidden fields (e.g. form_submit_type). If the
//     definition can't be read, the markup's defaults are sent.
//     Roles website, address, city, country, state, zip and department work
//     the same way; a role's select with no options of its own is filled
//     with the HubSpot field's options (Country, State/Province).
//     data-hs-adapt="false" (Webflow writes "False") turns it off, so a component can bind the
//     attribute to an on/off property (Form Section: Fields From HubSpot).
// The browser's own checks run first (form-controls.ts shows the messages),
// so a submit event means every required field is filled.
//
//   [data-phone] around a phone field adds a country code list
//     (form-phone.ts); the number is then sent with its code.
// Dry run: on this computer, the local network, Webflow staging
// (*.webflow.io) and GitHub Pages (*.github.io) nothing is sent; the payload
// goes to the console and the thank-you shows (no redirect). Add
// ?hubspot=send to send for real (it creates a real contact in Texada's
// HubSpot). Only the production domain sends without it.
// Webflow: the form block stays a Webflow form; this listener runs first
// (capture) and stops webflow.js from sending it to Webflow.

type HsField = { objectTypeId: string; name: string; value: string };
type HsDef = { name: string; objectTypeId: string; label: string; required: boolean; hidden: boolean; selectedOptions?: string[]; defaultValue?: string; options?: { label: string; value: string }[] };
type HsForm = { formFieldGroups: { fields: HsDef[] }[]; metaData?: { name: string; value: string }[] };

// The HubSpot properties each role can be, in the order they're looked for.
const ROLES: Record<string, string[]> = { firstname: ['firstname'], lastname: ['lastname'], email: ['email'], phone: ['phone', 'mobilephone'], company: ['company', 'name'],
  website: ['website'], address: ['address'], city: ['city'], country: ['country_dropdown_', 'country'], state: ['state_province', 'state'], zip: ['zip'], department: ['department'] };

// A form's public definition, read once per page (null if it can't be read).
const definitions = new Map<string, Promise<HsForm | null>>();
function definition(portal: string, guid: string) {
  const key = `${portal}/${guid}`;
  if (!definitions.has(key)) {
    definitions.set(key, fetch(`https://forms.hsforms.com/embed/v3/form/${key}/json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => (data ? (data.form ?? data) as HsForm : null))
      .catch(() => null));
  }
  return definitions.get(key)!;
}

// The visitor's HubSpot cookie, when the form takes it (see the top).
async function cookieFor(def: Promise<HsForm | null>) {
  const form = await def;
  if (!form || form.metaData?.some((m) => m.name === 'disableCookieSubmission' && m.value === 'true')) return undefined;
  const hutk = document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/)?.[1];
  return hutk && /^[0-9a-f]{32}$/i.test(hutk) ? hutk : undefined;
}

// The form's hidden fields the markup doesn't send (see the top).
async function hiddenFor(def: Promise<HsForm | null>, fields: HsField[]) {
  const form = await def;
  const query = new URLSearchParams(location.search);
  return (form?.formFieldGroups.flatMap((g) => g.fields) ?? [])
    .filter((d) => d.hidden && !fields.some((f) => f.name === d.name))
    .map((d) => ({ objectTypeId: d.objectTypeId, name: d.name, value: d.selectedOptions?.join(';') || d.defaultValue || query.get(d.name)?.trim() || '' }))
    .filter((f) => f.value);
}

// Fit the form's fields to its HubSpot definition (see data-hs-adapt above).
async function adapt(form: HTMLFormElement, def: Promise<HsForm | null>) {
  try {
    const data = await def;
    if (!data) return;
    const defs: HsDef[] = data.formFieldGroups.flatMap((g) => g.fields);
    form.querySelectorAll<HTMLElement>('[data-hs-role]').forEach((box) => {
      const input = box.querySelector<HTMLInputElement>('[data-hs-field]');
      const label = box.querySelector<HTMLElement>('[data-label]');
      const def = defs.find((d) => !d.hidden && ROLES[box.dataset.hsRole!]?.includes(d.name));
      if (!input) return;
      if (!def) { box.style.display = 'none'; input.disabled = true; input.required = false; return; }
      box.style.display = '';
      input.disabled = false;
      input.dataset.hsField = `${def.objectTypeId}/${def.name}`;
      input.required = def.required;
      // A select with no options of its own takes the HubSpot field's.
      if (input instanceof HTMLSelectElement && def.options?.length && ![...input.options].some((o) => o.value)) {
        input.append(...def.options.map((o) => new Option(o.label, o.value)));
      }
      // The template's own wording, with the form's *; phone takes the form's
      // label ("Phone" or "Phone number"), since it only shows with it.
      if (label) label.textContent = `${box.dataset.hsRole === 'phone' ? def.label : label.textContent!.replace(/\*$/, '')}${def.required ? '*' : ''}`;
    });
    form.querySelectorAll('input[type="hidden"][data-hs-field]').forEach((i) => i.remove());
    defs.filter((d) => d.hidden).forEach((d) => {
      const value = d.selectedOptions?.join(';') || d.defaultValue || '';
      if (!value) return;
      const i = Object.assign(document.createElement('input'), { type: 'hidden', name: d.name, value });
      i.dataset.hsField = `${d.objectTypeId}/${d.name}`;
      form.append(i);
    });
  } catch { /* keep the markup's fields */ } finally {
    form.dataset.hsAdapt = 'done';
  }
}

const ENDPOINT = 'https://api.hsforms.com/submissions/v3/integration/submit';
const LOCAL = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]$)/;
// What a field sends: a phone field's value carries its country code.
const sent = (i: HTMLInputElement) => i.dataset.hsValue ?? i.value.trim();
const STAGING = /\.(webflow\.io|github\.io)$/;

// The page's address without the prototype's switch or a jump.
const pageUri = () => { const u = new URL(location.href); u.searchParams.delete('hubspot'); u.hash = ''; return u.href; };

export function initHubspotForm() {
  document.querySelectorAll<HTMLFormElement>('form[data-hubspot-form]').forEach((form) => {
    const [portal, inlineGuid] = (form.dataset.hubspotForm ?? '').split('/');
    const guid = inlineGuid || form.dataset.hubspotGuid?.trim();
    if (!portal || !guid) return;
    const box = form.parentElement!;
    const done = box.querySelector<HTMLElement>('[data-form-done]');
    const fail = box.querySelector<HTMLElement>('[data-form-fail]');
    const button = form.querySelector<HTMLButtonElement>('[type="submit"]');
    const live = (!LOCAL.test(location.hostname) && !STAGING.test(location.hostname)) || new URLSearchParams(location.search).get('hubspot') === 'send';
    // An adapting form reads its definition at once; any other on the first
    // touch (or at the send), so a page that is only read asks HubSpot nothing.
    let def: Promise<HsForm | null> | undefined;
    const read = () => (def ??= definition(portal, guid));
    const adapting = form.hasAttribute('data-hs-adapt') && form.dataset.hsAdapt?.toLowerCase() !== 'false';
    const ready = adapting ? adapt(form, read()) : Promise.resolve();
    form.addEventListener('focusin', read, { once: true });
    form.addEventListener('pointerdown', read, { once: true });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (form.dataset.sending) return;
      form.dataset.sending = 'true';
      if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
      if (fail) fail.style.display = 'none';
      await ready;

      const fields: HsField[] = [...form.querySelectorAll<HTMLInputElement>('[data-hs-field]')]
        .filter((i) => !i.disabled && sent(i))
        .map((i) => { const [objectTypeId, name] = i.dataset.hsField!.split('/'); return { objectTypeId, name, value: sent(i) }; });
      fields.push(...await hiddenFor(read(), fields));
      const hutk = await cookieFor(read());
      const payload = { fields, context: { pageUri: pageUri(), pageName: document.title, ...(hutk ? { hutk } : {}) } };

      let ok = false;
      try {
        if (live) {
          const res = await fetch(`${ENDPOINT}/${portal}/${guid}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
          ok = res.ok;
        } else {
          console.info('[hubspot-form] dry run: not sent (add ?hubspot=send to send)', `${ENDPOINT}/${portal}/${guid}`, payload);
          await new Promise((r) => setTimeout(r, 300));
          ok = true;
        }
      } catch { ok = false; }

      delete form.dataset.sending;
      if (button) { button.disabled = false; button.removeAttribute('aria-busy'); }
      const redirect = form.dataset.formRedirect;
      if (ok && redirect && live) { location.assign(redirect); return; }
      if (ok && redirect) console.info('[hubspot-form] dry run: would open', redirect);
      if (ok && done) {
        form.style.display = 'none';
        done.style.display = 'block';
        done.focus();
      } else if (!ok && fail) {
        fail.style.display = 'flex';
      }
    }, { capture: true });
  });
}
