# Book a Demo booking service

The website's Book a Demo step 4 ("Pick a time") can show Texada's own calendar
in the site's design instead of HubSpot's frame. This Worker sits between the
two: it reads the free times and books a meeting through HubSpot's scheduler
API, with Texada's HubSpot key kept here as a secret. Nothing is deployed yet;
until it is, the site keeps using HubSpot's calendar.

## Going live (once Texada sends the key)

1. Texada creates a HubSpot private app with the scopes
   `scheduler.meetings.meeting-link.read` and `crm.objects.meetings.write`
   (see the client steps PDF) and shares its `pat-…` token safely.
2. Check `MEETING_SLUG` and `ALLOWED_ORIGINS` in `wrangler.toml` (add the
   production domain when there is one).
3. From this folder, signed in to the Cloudflare account that will host it:
   ```bash
   npx wrangler secret put HUBSPOT_TOKEN
   npx wrangler deploy
   ```
   Note the address it prints (`https://texada-demo-booking.<account>.workers.dev`).
4. Try it without booking: `curl -H "Origin: https://wf-texada.webflow.io" <address>/availability?timezone=America/Toronto`
   should list times. Check the field names against HubSpot's current
   scheduler reference first (see `src/index.js`).
5. In Webflow, on the Request a Demo page, select Demo Booking: set
   **Booking Address** to that address and turn **Use Our Calendar** on.
   Publish to staging, book one test meeting, cancel it in HubSpot.

If the service is down or answers with an error, the page falls back to
HubSpot's calendar on its own. To go back for good, turn Use Our Calendar off.

To change or revoke the key: create a new token in HubSpot, run
`npx wrangler secret put HUBSPOT_TOKEN` again, then delete the old token.
