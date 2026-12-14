/// <reference lib="es2020.intl" />
// A country code in front of a phone field, as HubSpot's own phone field has.
//   [data-phone="CA"] around the phone input; the value is the country it
//   starts with (an ISO code).
// The list is made here, so an editor only places a normal phone field, and
// without scripts it stays one. form-select.ts draws the list (with its
// search box), so this runs before it; on touch screens the phone's own
// picker opens. What is sent is code and number in one, "+14165550100":
// data-hs-value on the input, which hubspot-form.ts reads. A number typed or
// filled in by the browser with its own + picks the country by itself.
// Each country has a round flag (circle-flags, MIT; our own copy in
// src/flags, about 1 KB each, loaded only once seen).
import { icon, id, make, optionImage } from './form-panel';

// Country and dialling code: the list of HubSpot's phone field, 2026-12-14.
const CODES = 'AF93 AL355 DZ213 AS1684 AD376 AO244 AI1264 AG1268 AR54 AM374 AW297 AU61 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BM1441 BT975 BO591 BA387 BW267 BR55 IO246 VG1284 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 BQ599 KY1345 CF236 TD235 CL56 CN86 CO57 KM269 CD243 CG242 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1767 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 ET251 FK500 FO298 FJ679 FI358 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1473 GP590 GU1671 GT502 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IL972 IT39 JM1876 JP81 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MK389 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 MX52 FM691 MD373 MC377 MN976 ME382 MS1664 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 NF672 KP850 MP1670 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 RE262 RO40 RU7 RW250 BL590 SH290 KN1869 LC1758 MF590 PM508 VC1784 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1721 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SZ268 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1868 TN216 TR90 TM993 TC1649 TV688 VI1340 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 WF681 YE967 ZM260 ZW263';

// The flags lie in dist/flags/, next to this bundle (build.mjs copies them).
const self = (document.currentScript as HTMLScriptElement | null)?.src ?? '';
const FLAGS = `${window.WFC?.source ?? (self ? new URL('.', self).href : '')}flags/`;
// A phone's own list takes text only: the flag as a letter pair, which phones draw.
const emoji = (iso: string) => String.fromCodePoint(...[...iso].map((l) => 0x1f1a5 + l.charCodeAt(0)));

export function initFormPhone() {
  const fields = document.querySelectorAll<HTMLElement>('[data-phone]');
  if (!fields.length) return;
  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
  let names: Intl.DisplayNames | undefined;
  try { names = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { /* an old browser: the codes stand for the names */ }
  const countries = CODES.split(' ').map((c) => ({ iso: c.slice(0, 2), dial: c.slice(2) }))
    .map((c) => ({ ...c, name: names?.of(c.iso) ?? c.iso }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));

  fields.forEach((box) => {
    const input = box.querySelector<HTMLInputElement>('input');
    if (!input || box.dataset.ready) return;
    box.dataset.ready = 'true';
    const start = box.dataset.phone || 'CA';

    const select = make('select', 'form-input is-select is-code');
    select.setAttribute('aria-label', 'Country code');
    select.autocomplete = 'off';
    countries.forEach((c) => {
      const o = new Option(`${touch ? `${emoji(c.iso)} ` : ''}${c.name} +${c.dial}`, c.iso, c.iso === start, c.iso === start);
      o.dataset.short = `+${c.dial}`; // closed, only the code: the number needs the room
      o.dataset.image = `${FLAGS}${c.iso.toLowerCase()}.svg`;
      select.append(o);
    });
    const pick = make('div', 'form-control form-code');
    pick.dataset.select = 'search';
    pick.dataset.selectLabel = 'Country code';
    const caret = make('div', 'form-icon is-end');
    const size = make('div', 'form-icon-size');
    size.append(icon('caret-down'));
    caret.append(size);
    pick.append(select, caret);
    box.classList.add('is-phone');
    box.prepend(pick);
    // The label means the number, not the list in front of it.
    const label = box.closest('label');
    if (label) { input.id ||= id('phone'); label.htmlFor = input.id; }

    let face: HTMLElement | null = null;
    if (touch) {
      // The phone's own picker lies, unseen, over a field that shows the short form.
      const shown = make('div', select.className);
      face = make('div', 'form-value is-filled');
      shown.append(face);
      shown.setAttribute('aria-hidden', 'true');
      select.className = 'form-native';
      pick.prepend(shown);
    }

    const dial = () => countries.find((c) => c.iso === select.value)!.dial;
    const sync = () => {
      const chosen = select.selectedOptions[0];
      if (face && chosen) face.replaceChildren(optionImage(chosen)!, chosen.dataset.short!);
      const text = input.value.trim();
      let digits = text.replace(/\D/g, '');
      if (!digits) input.dataset.hsValue = '';
      else if (text.startsWith('+')) input.dataset.hsValue = `+${digits}`;
      else if (/[a-z]/i.test(text)) input.dataset.hsValue = `+${dial()} ${text}`; // an extension stays readable
      else {
        if (dial() === '1' && digits.length === 11 && digits[0] === '1') digits = digits.slice(1);
        input.dataset.hsValue = `+${dial()}${digits}`;
      }
    };
    // "+44 20…" picks the country; its code then leaves the number.
    const read = () => {
      const m = input.value.trim().match(/^\+([\d\s().-]+)(.*)$/);
      if (m) {
        const digits = m[1].replace(/\D/g, '');
        const hit = [4, 3, 2, 1].map((n) => digits.slice(0, n)).find((d) => countries.some((c) => c.dial === d));
        if (hit && digits.length > hit.length) {
          if (dial() !== hit) {
            select.value = ({ 1: 'US', 7: 'RU', 39: 'IT', 599: 'CW', 590: 'GP' } as Record<string, string>)[hit] ?? countries.find((c) => c.dial === hit)!.iso;
            select.dispatchEvent(new Event('change', { bubbles: true }));
          }
          let n = 0;
          input.value = input.value.trim().slice(1).replace(/\d/g, (d) => (n++ < hit.length ? '' : d)).replace(/^[\s).-]+/, '');
        }
      }
      sync();
    };
    // The field hugs its code: from "+1" to "+1684" it widens smoothly, and
    // the number beside it gives way. Measured once form-select.ts has
    // put the new code in, before the next frame, so nothing jumps.
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const ease = () => {
      const from = pick.offsetWidth;
      queueMicrotask(() => {
        pick.getAnimations().forEach((a) => a.cancel());
        const to = pick.offsetWidth;
        if (from && from !== to && !calm.matches) pick.animate([{ width: `${from}px` }, { width: `${to}px` }], { duration: 300, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
      });
    };
    input.addEventListener('input', sync);
    input.addEventListener('change', read);
    select.addEventListener('change', () => { ease(); sync(); });
    input.form?.addEventListener('reset', () => setTimeout(sync));
    read();
  });
}
