// Template 7, the form and contact pages, as live (texadasoftware.com
// /speak-with-an-expert/, /contact/, /partner-portal/, /rental-roi-calculator/):
// word for word, mistakes included (docs/handoff/as-is-questions.md), built
// from existing components and the parts approved on 2026-12-15 (Offices,
// Thank You Calendar With Text, Page Hero with Picture Subtitle, Page Hero
// with Form Centered, Partner Lead Form, ROI Calculator Page Title).
// Run: node scripts/gen-forms.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const icon = (name) => `<div class="icon"><i class="icon-glyph ph ph-${name}" aria-hidden="true">&nbsp;</i></div>`;
const fieldError = `<div class="form-error" data-form-error="" role="alert">${icon('warning-circle')}<div class="body-xs" data-form-error-text="true"></div></div>`;

// One field of a form, in the site's markup (label over the control).
const input = ({ label, name, hs, type = 'text', required, auto, ph, phone }) => `<div class="form-field"><label class="label"><div class="body-xs is-one-line" data-label="true">${esc(label)}</div><div class="form-control"${phone ? ` data-phone="${phone}"` : ''}><input class="form-input" type="${type}" name="${name}"${required ? ' required="required"' : ''}${auto ? ` autocomplete="${auto}"` : ''} placeholder="${esc(ph)}" data-hs-field="0-1/${hs}"></div></label>${fieldError}</div>`;
const select = ({ label, name, hs, required, options }) => `<div class="form-field"><label class="label"><div class="body-xs is-one-line" data-label="true">${esc(label)}</div><div class="form-control" data-select="list"><select class="form-input is-select" name="${name}"${required ? ' required="required"' : ''} data-hs-field="0-1/${hs}"><option value="">Please Select</option>${options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select><div class="form-icon is-end"><div class="form-icon-size">${icon('caret-down')}</div></div></div></label>${fieldError}</div>`;
const textarea = ({ label, name, hs, ph }) => `<div class="form-field"><label class="label"><div class="body-xs is-one-line" data-label="true">${esc(label)}</div><div class="form-control"><textarea class="form-input is-textarea" name="${name}" placeholder="${esc(ph)}" data-hs-field="0-1/${hs}"></textarea></div></label>${fieldError}</div>`;
const row = (...f) => `<div class="form-row">${f.join('')}</div>`;
const submit = (label) => `<div><button class="button" type="submit"><div class="button-color"><div class="button-size"><div class="button-content"><div data-prop="Button Label">${esc(label)}</div></div></div></div></button></div>`;
const fail = `<div class="form-error post-form-fail" role="alert" data-form-fail>${icon('warning-circle')}<div class="body-xs">Something went wrong. Please try again.</div></div>`;

// The live demo form (HubSpot bce4170d): five fields, then /thank-you/.
const speakForm = `<div class="post-form w-form" data-component="Product Form">
                <form class="form" action="#" aria-label="Speak with an Expert" data-hubspot-form="4914482/bce4170d-f00d-4981-8377-f615686a6269" data-form-redirect="/thank-you/">
                  <input type="hidden" name="form_submit_type" value="Contact Us - Speak With An Expert" data-hs-field="0-1/form_submit_type">
                  ${row(input({ label: 'First name*', name: 'firstname', hs: 'firstname', required: 1, auto: 'given-name', ph: 'First name' }), input({ label: 'Last name*', name: 'lastname', hs: 'lastname', required: 1, auto: 'family-name', ph: 'Last name' }))}
                  ${row(input({ label: 'Email*', name: 'email', hs: 'email', type: 'email', required: 1, auto: 'email', ph: 'name@company.com' }), input({ label: 'Phone number', name: 'phone', hs: 'phone', type: 'tel', auto: 'tel', ph: 'Phone number', phone: 'CA' }))}
                  <div class="form-row is-company is-one">${input({ label: 'Company Name*', name: 'company', hs: 'company', required: 1, auto: 'organization', ph: 'Company name' })}</div>
                  ${submit('Submit')}
                </form>
                <div class="post-form-done" tabindex="-1" role="status" data-form-done><div class="body-s is-regular">Prototype: the form was not sent. On the real site the thank-you page opens here.</div></div>
                ${fail}
              </div>`;

// The live partner lead form (HubSpot 1c76df9e): two headings, nine fields,
// the thanks in place. The companies are HubSpot's list, in its order.
const partners = ['Activate', 'Airwave', 'Avalara', 'Billtrust', 'BizSpeed', 'BMTS', 'Cloud Store', 'Convirza', 'DPL Telematics', 'Frenter', 'Gauge', 'Gearflow', 'GIDR', 'Global Payments', 'Hapn', 'Inauro', 'INTEGRIM', 'J.S. Held', 'Kenect', 'Manage Petro', 'Microsoft', 'MODERN', 'Pedigree Technologies', 'Piko', 'SATISFYD', 'SwiftCount', 'TARGIT', 'The Daniel Group', 'THINK! Wireless', 'ToolHub', 'Trackunit', 'Valve+Meter', 'Vertex', 'VizaLogix', 'Yardz', 'Yooz', 'Venveo', 'AVANT'];
const lead = (f) => `partner_referral_lead_${f}`;
const partnerForm = `<div class="post-form w-form" data-component="Partner Lead Form">
                <form class="form" action="#" aria-label="Submit a lead" data-hubspot-form="4914482/1c76df9e-2aff-40fb-a2d4-88f5bd14fe51">
                  <h2 class="d5 post-form-title is-group" data-prop="You Title">Tell us about you</h2>
                  ${row(input({ label: 'Your Work Email*', name: 'email', hs: 'email', type: 'email', required: 1, auto: 'email', ph: 'name@company.com' }), select({ label: 'Your Company*', name: 'partner_referrer_company', hs: 'partner_referrer_company', required: 1, options: partners }))}
                  <h2 class="d5 post-form-title is-group" data-prop="Lead Title">Tell us about the lead</h2>
                  ${row(input({ label: 'First Name*', name: lead('first_name'), hs: lead('first_name'), required: 1, ph: 'First name' }), input({ label: 'Last Name*', name: lead('last_name'), hs: lead('last_name'), required: 1, ph: 'Last name' }))}
                  ${row(input({ label: 'Company*', name: lead('company'), hs: lead('company'), required: 1, ph: 'Company name' }), input({ label: 'Job Title', name: lead('title'), hs: lead('title'), ph: 'Job title' }))}
                  ${row(input({ label: 'Work Email*', name: lead('email'), hs: lead('email'), type: 'email', required: 1, ph: 'name@company.com' }), input({ label: 'Phone Number', name: lead('phone_number'), hs: lead('phone_number'), type: 'tel', ph: 'Phone number', phone: 'CA' }))}
                  ${textarea({ label: 'Notes', name: lead('notes'), hs: lead('notes'), ph: "Is there anything else you'd like us to know about the lead?" })}
                  ${submit('Submit')}
                </form>
                <div class="post-form-done" tabindex="-1" role="status" data-form-done><div class="body-s is-regular" data-prop="Thank-you Message">Thank you for sending us a lead!</div></div>
                ${fail}
              </div>`;

// Brands That Trust Texada: the Logo Strip as on the campaign pages (the
// Customer Logos collection in Webflow).
const logoStrip = readFileSync(resolve(root, 'referral-program-template-rental/index.html'), 'utf8').match(/<section class="section logo-strip"[\s\S]*?<\/section>/)[0];

// Offices: office cards beside the world map (Beside Map), or a heading and
// the map over the cards in columns (Columns). Each card: a title and rich
// text (lines, phone links).
const office = (title, body) => `<div class="office-card" role="listitem" data-component="Office Card"><h3 class="d5 office-title" data-prop="Title">${esc(title)}</h3><div class="office-text" data-prop="Text">${body}</div></div>`;
const map = `<div class="offices-map-w"><img class="offices-map" src="/images/forms/offices-map.svg" alt="map of locations" width="687" height="336" loading="lazy" data-prop="Map"></div>`;

const page = ({ slug, title, desc, nav = 'partials/nav.html', robots = 'index, follow', footer = ' data-footer="top-space"', body }) => {
  const html = `<!doctype html>
<html lang="en" class="is-loading">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<!-- live robots: ${robots} -->
<!-- @include partials/head.html -->
<script type="module" src="/src/main.ts"></script>
</head>
<body>
<!-- GENERATED by scripts/gen-forms.mjs: edit the script, not this file. -->
<div class="g-page-w">
  <a class="skip-link" href="#main">Skip to content</a>

  <!-- @include ${nav} -->

  <div class="g-main-w">
    <main class="g-main" id="main"${footer}>
${body}
    </main>

    <!-- @include partials/footer.html -->
  </div>
</div>
</body>
</html>
`;
  mkdirSync(resolve(root, slug), { recursive: true });
  writeFileSync(resolve(root, `${slug}/index.html`), html);
};

// ——— /speak-with-an-expert/ (the master) ———
page({
  slug: 'speak-with-an-expert',
  title: 'Speak with an Expert for Rental and Asset management |Texada Software',
  desc: "Connect with Texada Software's experienced professionals to learn about our tailored solutions for equipment dealers and rental businesses. Schedule a consultation today!",
  body: `
      <!-- sg:start section=page-sections | name=Page Hero Form No Title | class=.hero-split.is-form | note=Page Hero with Form without a photo and with Show Form Title off: the demo form beside the title, as on /speak-with-an-expert. -->
      <section class="section is-dark hero is-drawing is-wide" id="top" data-nav-theme="dark" data-hero data-component="Page Hero with Form">
        <div class="s-wrapper">
          <div class="hero-split is-wide is-form">
            <div class="hero-copy">
              <div class="hero-text"><h1 class="d3" data-prop="Title">Speak with an Expert</h1><p class="body-s" data-prop="Text">Book a 15-minute call to learn how the Texada platform can work for your business. One of our products experts will be in touch within 24 hours.</p></div>
            </div>
            <div class="hero-form-w">
              ${speakForm}
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->

${logoStrip}

      <!-- sg:start section=page-sections | name=Quote and Badge | class=.affiliation.is-third | note=Thank You Quotes and Thank You Awards with Show Heading off: one quote card and one badge, as on /speak-with-an-expert. -->
      <section class="section is-alt" data-component="Thank You Quotes">
        <div class="s-wrapper">
          <div class="affiliations">
            <div class="affiliation-list is-center" role="list">
              <div class="affiliation is-third is-single" role="listitem" data-component="Thank You | Quote Card"><h3 class="d5" data-prop="Title">10 months of Texada</h3><blockquote class="quote-text"><p class="body-m affiliation-text" data-prop="Quote">“We are still a work in progress but Texada has allowed us to improve on many things. In March when we had our own battle with covid in our head office, our office was impacted tremendously, if we hadn’t recently switch to Texada allowing most of us to work from home during this 3 to 4 week our company would have been impacted much further but we were all able to continue to work remotely.”</p></blockquote><div class="body-s is-semibold affiliation-who" data-prop="Who">Debby<br>Accounting in Canada</div></div>
            </div>
          </div>
        </div>
      </section>
      <section class="section is-alt is-flush" data-component="Thank You Awards">
        <div class="s-wrapper">
          <div class="affiliations">
            <div class="trust-logos" role="list">
              <div class="trust-logo-item" role="listitem" data-component="Thank You | Award Logo"><div class="affiliation-logo-box is-large"><img class="affiliation-logo is-large" src="/images/forms/capterra-4-4.svg" alt="Capterra 4.4 Badge for Reviews" width="278" height="91" loading="lazy" data-prop="Logo"></div></div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->

      <!-- sg:start section=page-sections | name=Offices Beside Map | class=.offices | note=Offices, Beside Map: office cards (Office Card: Title, Text) beside the world map, on the dark band. -->
      <section class="section is-dark offices" data-component="Offices">
        <div class="s-wrapper">
          <div class="offices-grid">
            <div class="offices-copy">
              <div class="offices-list" role="list">
                ${office('Texada HeadQuaters;', '<p>Robert Speck Parkway, Suite #800<br>Mississauga, ON, L4Z 2G5, Canada</p>')}
                ${office('Texada Offices Outside of Canada;', '<p>Poststraße 33 Hamburg, 20354 Germany<br>Level 2/8 Clunies Ross Court Eight Mile Plains,<br>Queensland 4113 Australia</p>')}
              </div>
            </div>
            ${map}
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
});

// ——— /contact/ ———
page({
  slug: 'contact',
  title: 'Contact Texada Software: Reach Out for Support & Inquiries',
  desc: "Contact Texada Software's team for inquiries, support, or partnership opportunities. Start a conversation and discover how Texada Software can empower your business.",
  body: `
      <!-- sg:start section=page-sections | name=Page Hero Subtitle | class=.hero-subtitle | note=Page Hero with Picture, Banner Photo, with Show Subtitle on: a gold line under the title, as on /contact. -->
      <section class="section is-dark hero is-drawing is-wide" id="top" data-nav-theme="dark" data-hero data-component="Page Hero with Picture">
        <img class="hero-photo is-active is-banner" src="/images/forms/contact-hero.webp" alt="" width="1031" height="681" fetchpriority="high" data-prop="Picture">
        <div class="hero-shade is-even" data-prop="Darken Photo"></div>
        <div class="s-wrapper">
          <div class="hero-split is-wide">
            <div class="hero-copy">
              <div class="hero-text"><h1 class="d3" data-prop="Title">Contact Sales</h1><h2 class="d5 hero-subtitle" data-prop="Subtitle">Schedule Time With an Expert From Texada</h2><p class="body-s" data-prop="Text">Discover why Texada is the leading platform for equipment dealers and rental houses globally.  With Texada’s purpose-built industry solutions, dealerships and rental houses are fully equipped for success.</p></div>
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->

${logoStrip}

      <!-- sg:start section=page-sections | name=Thank You Calendar With Text | class=.calendar-layout.is-text | note=Thank You Calendar, With Text: rich text beside the HubSpot meetings calendar, as on /contact. -->
      <section class="section is-alt" data-component="Thank You Calendar">
        <div class="s-wrapper">
          <div class="calendar-layout is-text">
            <div class="card-text calendar-text body-m" data-prop="Text">
              <p>We understand that every business is unique, and that’s why we’re committed to providing you with personalized solutions that fit your needs. During this initial discovery call we will:</p>
              <ul><li>Understand your business’s unique needs and challenges.</li><li>Discuss  how our platform can drive efficiency, scale your operations, and boost your bottom line.</li><li>Determine if a customized demo would be an ideal next step.</li></ul>
              <p>Use the calendar tool to schedule a time that works best for you. We look forward to connecting with you soon!</p>
            </div>
            <iframe class="meeting-frame" src="https://meetings.hubspot.com/zubair-penang/thank-you-page-sdr-calendar-round-robin?embed=true" title="Schedule time with an expert" loading="lazy" data-prop="Calendar Link"></iframe>
          </div>
        </div>
      </section>
      <!-- sg:end -->

      <!-- sg:start section=page-sections | name=Offices Columns | class=.offices-grid.is-columns | note=Offices, Columns: a heading and the world map over the office cards in three columns, as on /contact. -->
      <section class="section is-dark offices" data-component="Offices">
        <div class="s-wrapper">
          <div class="offices-grid is-columns">
            <div class="offices-copy">
              <div class="section-head" data-component="Section Head"><div class="tag"><div class="label-text" data-prop="Tag">We help equipment businesses from our</div></div><div class="section-head-text"><div class="section-head-title"><h2 class="d2" data-prop="Title">Offices Around the World</h2></div><div class="section-head-intro"><p class="body-l" data-prop="Text">Connect with local equipment business management software experts who are available to answer your questions.</p></div></div></div>
            </div>
            ${map}
            <div class="offices-list is-columns" role="list">
              ${office('North America (HQ)', '<p><a href="tel:1 (800) 361-1233">1 Robert Speck Parkway, Suite #950<br>Mississauga, ON, L4Z 2G5, Canada</a></p><p><a href="tel:1 (888) 583-9232">Toll Free: 1 (888) 583-9232</a></p><p>Fax: 1 (519) 836-1738</p>')}
              ${office('Europe', '<p><a href="tel:1 (800) 361-1233">Poststraße 33 Hamburg, 20354, DE</a></p><p><a href="tel:+49 40 349947233">German: +49 800 0004756</a></p><p><a href="tel:+49 40 349947233">English: +44 800 048 8456</a></p>')}
              ${office('Asia Pacific', '<p>Texada Software Pty Ltd</p><p><a href="tel:1 (800) 361-1233">Level 2/8 Clunies Ross Court<br>Eight Mile Plains, Queensland 4113 Australia</a></p><p><a href="tel:1 (800) 304-926">Australia: 1 (800) 304-926</a></p><p><a href="tel:0508-589-101">New Zealand: 0508-589-101</a></p><p>International: 61-7-3107-1614</p>')}
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
});

// ——— /partner-portal/ (hidden from Google, logo-only header) ———
page({
  slug: 'partner-portal',
  title: 'Partner Referral – Landing Page | Texada',
  desc: 'Welcome to the Texada Partner Portal Thank you for being one of our partners! Please fill out the form below to submit a lead.',
  nav: 'partials/nav-logo.html',
  robots: 'noindex (ours: hidden from Google)',
  body: `
      <!-- sg:start section=page-sections | name=Page Hero Form Centered | class=.hero-split.is-form.is-center | note=Page Hero with Form, Centered: the title and text centred over the photo, the form below them, here the Partner Lead Form (two headings, a list of partners, Notes, the thanks in place), as on /partner-portal. -->
      <section class="section is-dark hero is-drawing is-wide is-even" id="top" data-nav-theme="dark" data-hero data-component="Page Hero with Form">
        <img class="hero-photo is-active" src="/images/forms/partner-hero.webp" alt="" width="1920" height="750" fetchpriority="high" data-prop="Photo">
        <div class="hero-shade is-even" data-prop="Darken Photo"></div>
        <div class="s-wrapper">
          <div class="hero-split is-wide is-form is-center">
            <div class="hero-copy">
              <div class="hero-text"><h1 class="d3" data-prop="Title">Welcome to the Texada Partner Portal</h1><p class="body-s" data-prop="Text">Thank you for being one of our partners! Please fill out the form below to submit a lead.</p></div>
            </div>
            <div class="hero-form-w">
              ${partnerForm}
            </div>
          </div>
        </div>
      </section>
      <!-- sg:end -->
`,
});

// ——— /rental-roi-calculator/ ———
const roi = readFileSync(resolve(root, 'referral-program-template-rental/index.html'), 'utf8').match(/<section class="section is-dark calc-panel"[\s\S]*?<\/section>/)[0]
  .replace('id="ROI" data-component="Calculator"', 'id="top" data-nav-theme="dark" data-hero data-component="ROI Calculator"')
  .replace('class="section is-dark calc-panel"', 'class="section is-dark calc-panel is-page"')
  .replace('<h2 class="d2" data-prop="Title">', '<h1 class="d2" data-prop="Title">').replace('Rental ROI Calculator</h2>', 'Rental ROI Calculator</h1>')
  .replace('Current $ Utilisation:', 'Current $ Utilization:').replace('New $ Utilisation:', 'New $ Utilization (with Texada):')
  .replace(/(<div class="body-s is-regular" data-prop="Fleet Label">)Value of Rental Fleet \(\$\)/, '$1Value of Rental Fleet ($):')
  .replace(/(<div class="body-s is-regular" data-prop="Revenue Label">)Annual Rental Revenue \(\$\)/, '$1Annual Rental Revenue ($):')
  .replace(/(<div class="body-s is-regular" data-prop="Cost Label">)Annual Maintenance Cost \(\$\)/, '$1Annual Maintenance Cost ($):')
  .replace('data-roi-in="fleet"', 'placeholder="Enter fleet value" data-roi-in="fleet"')
  .replace('data-roi-in="revenue"', 'placeholder="Enter current rental revenue" data-roi-in="revenue"')
  .replace('data-roi-in="cost"', 'placeholder="Enter maintenance cost" data-roi-in="cost"');
page({
  slug: 'rental-roi-calculator',
  footer: '', // the calculator's own bottom margin is the gap, as its sides
  title: 'Rental ROI Calculator - Texada Software | Equipment Growth Platform',
  desc: 'Texada ROI Calculator Rental ROI Calculator See how much more…',
  body: `
      <!-- sg:start section=page-sections | name=ROI Calculator Page Title | class=.calc-panel.is-page | note=ROI Calculator, Page Title: the calculator as the page's first section, its title the page's H1, with hint text in the empty fields, as on /rental-roi-calculator. -->
      ${roi}
      <!-- sg:end -->
`,
});

console.log('wrote speak-with-an-expert, contact, partner-portal, rental-roi-calculator');
