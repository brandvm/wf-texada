# As-is pages: things that look wrong on the live site

"Keep as is" pages move to Webflow with the live text word for word. When
something on the live page looks wrong (a typo, a link to the wrong place,
text copied from another page, facts that don't agree), it is **kept as
it is** and written down here. Nothing is fixed on our side until the
client answers.

The owner moves these into the Website Sitemap sheet in one go, later.
Until then this file is the list. Rule: `docs/rules/PROJECT-RULES.md` §8.

How to add one: a section per page (or per template, when it is the same
on several pages), one line per item, with where it is on the page and the
exact live words in quotes. Mark an item "(in the sheet)" once it is there,
and "(answered: …)" when the client replies. Never delete an item.

The legal pages' questions are already in the sheet (tab "Legal
Questions", 2026-12-15) and are not repeated here.

## Comparison pages (Texada vs …), 2026-12-15

- /texada-vs-quipli/ — comparison row: "Quipli emphasizes is built around online storefronts and simple rental transactions."
- /texada-vs-quipli/ — comparison row heading: "Implentation & Support".
- /texada-vs-rentalman/ — feature checklist, third column heading: "Point-of-Rental" (should probably be RentalMan).
- /texada-vs-dynamics365/ — intro, Dynamics 365 card: "This solution often require customization…"
- /texada-vs-xapt/ — intro, XAPT card: "This solution often require customization…" (same as Dynamics 365).
- /texada-vs-xapt/ — SEO title has no space before the bar: "Texada vs XAPT| Dealer Software Comparison (2026)".
- /texada-vs-xapt/ — icon alt texts are copied from the Dynamics 365 page: "Texada vs Dynamics 365: Analytics", "…: Mobile", "…: Implementation", "…: Quoting", "…: Predictable Costs", "…: Sales Management".
- /texada-vs-xapt/ — FAQ answer: "Delivering similar functionality in Dynamics 365 often requires additional configuration and customization." (talks about Dynamics 365, not XAPT).
- /texada-vs-salesforce/ — mobile section: "…while on-site with a customers or travelling between locations."
- /texada-vs-salesforce/ — bold starts inside a word: "Texada i**ncludes equipment dealership functionality natively**".

## Short product pages (Template 2), 2026-12-15

- /equipment-monitoring/ — quote under the customer story: "Time Brakefield, Southside Lifts & Rentals" (the case study and our Testimonials item say Tim Brakefield; we show the Testimonials item).
- /equipment-monitoring/ — feature rows: the texts of "COST SAVINGS / Bolster the Bottom Line" ("Integrate Texada's Equipment Monitoring solutions seamlessly…") and "SEAMLESS INTEGRATION / A Unified Platform" ("Boost profitability with work order reviews…") look swapped.
- /equipment-monitoring/ — Benefits at a Glance, Monitor Metrics, third point: "…from creation to quote and completionGet alerts for machines that are due to for service…" (two points joined, and "due to for").
- /spe/ — the picture's alt text on the live page is "#image_title" (a WordPress placeholder). Ours is empty until the client gives a description.
- /texada-parts-service-quoter/ — the hero text links "service quoting solution" to /solutions/service-management/. Our hero text has no links, so the words are kept without the link. Keep it as plain text, or move the link elsewhere?
- /service-agreement-quoting/ and /equipment-quoting/ — the Resources row links a case study (Bobcat Central) and a video ("Texada's Impact at Ohio CAT") that are not in our CMS, so those cards are left out (three cards instead of four).
- /equipment-quoting/ — "Connected Quoting": the first point sits in a list of its own, the next two in a second list (shown as one list with a small gap).

## Academy: Service, Rental, and Financials onboarding, 2026-12-15

- /service-rental-financials-onboarding/tools/analytics/ — lesson title and tab list name: "Service & Rental Mobile" (looks copied from the Mobile lesson).
- /service-rental-financials-onboarding/overview/key-functions/ — tab name: "Maintentenance Technician".
- /service-rental-financials-onboarding/financials-links/reports/ — first tab: "Acounts Receivable Reports".
- /service-rental-financials-onboarding/service-management-links/key-features/ — first tab ("Maintenance & Service Management") starts "Rental Management simplifies every stage of rental Contract management…" (looks copied from the Rental Management page; the bullets under it are about service).
- /service-rental-financials-onboarding/service-management-links/key-features/ — picture descriptions: one reads "Technicians - Class" where the others say "Technicians - Classic"; the two pictures in the "Service History" tab are also labelled "Technicians - …".
- /service-rental-financials-onboarding/financials-links/ and /service-rental-financials-onboarding/service-management-links/ — the "Key Features" and "Reports" buttons go nowhere (`#`), though both pages exist (the Rental Management page links its own).
- /service-rental-financials-onboarding/financials-links/, /rental-management/ and /service-management-links/ — "Next" goes to the Equipment CRM course (/equipment-crm-onboarding/equipment-crm-introduction/additional-dashboards/).
