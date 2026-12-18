// Book a Demo booking service (Cloudflare Worker).
//   GET  /availability?timezone=Area/City  → { duration, slots: [{ start, end }] }
//   POST /book  { start, duration, timezone, firstname, lastname, email,
//                 company?, phone? }        → { ok: true } or { error }
// It calls HubSpot's scheduler API with HUBSPOT_TOKEN (a secret) for the
// meeting link MEETING_SLUG, and answers only the sites in ALLOWED_ORIGINS.
// The browser never sees the token. Times are milliseconds since 1970 (UTC).
//
// HubSpot endpoints (Meetings / scheduler v3; check field names against
// HubSpot's current reference before going live):
//   GET  /scheduler/v3/meetings/meeting-links/book/availability-page/{slug}?timezone=
//   POST /scheduler/v3/meetings/meeting-links/book?timezone=
const API = 'https://api.hubapi.com/scheduler/v3/meetings/meeting-links/book';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ZONE = /^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){0,2}$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const cors = allowed.includes(origin)
      ? { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' }
      : null;
    const reply = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...(cors || {}) } });

    if (!cors) return reply({ error: 'origin not allowed' }, 403);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!env.HUBSPOT_TOKEN || !env.MEETING_SLUG) return reply({ error: 'not configured' }, 503);

    const url = new URL(request.url);
    const hubspot = (path, init = {}) =>
      fetch(`${API}${path}`, { ...init, headers: { authorization: `Bearer ${env.HUBSPOT_TOKEN}`, 'content-type': 'application/json', ...(init.headers || {}) } });

    try {
      if (request.method === 'GET' && url.pathname === '/availability') {
        const timezone = url.searchParams.get('timezone') || 'America/New_York';
        if (!ZONE.test(timezone)) return reply({ error: 'bad timezone' }, 400);
        const r = await hubspot(`/availability-page/${encodeURIComponent(env.MEETING_SLUG)}?timezone=${encodeURIComponent(timezone)}`);
        if (!r.ok) return reply({ error: 'hubspot', status: r.status }, 502);
        const data = await r.json();
        const byDuration = data?.linkAvailability?.linkAvailabilityByDuration || {};
        // The link's first (default) meeting length.
        const key = Object.keys(byDuration).sort((a, b) => Number(a) - Number(b))[0];
        const entry = key ? byDuration[key] : null;
        const until = Date.now() + Number(env.DAYS_AHEAD || 45) * 864e5;
        const slots = (entry?.availabilities || [])
          .map((a) => ({ start: Number(a.startMillisUtc), end: Number(a.endMillisUtc) }))
          .filter((s) => s.start > Date.now() && s.start < until);
        return reply({ duration: Number(entry?.meetingDurationMillis || key || 0), slots });
      }

      if (request.method === 'POST' && url.pathname === '/book') {
        const b = await request.json().catch(() => null);
        const text = (v, max = 200) => String(v ?? '').trim().slice(0, max);
        const start = Number(b?.start);
        const duration = Number(b?.duration);
        const timezone = text(b?.timezone, 64) || 'America/New_York';
        const email = text(b?.email, 254);
        const firstName = text(b?.firstname, 100);
        const lastName = text(b?.lastname, 100);
        if (!Number.isFinite(start) || start < Date.now() || !Number.isFinite(duration) || duration <= 0 || duration > 4 * 3600e3) return reply({ error: 'bad time' }, 400);
        if (!EMAIL.test(email) || !firstName || !lastName || !ZONE.test(timezone)) return reply({ error: 'bad details' }, 400);
        const formFields = [
          ['company', text(b?.company)],
          ['phone', text(b?.phone, 40)],
        ].filter(([, value]) => value).map(([name, value]) => ({ name, value }));
        const r = await hubspot(`?timezone=${encodeURIComponent(timezone)}`, {
          method: 'POST',
          body: JSON.stringify({ slug: env.MEETING_SLUG, duration, startTime: start, email, firstName, lastName, timezone, locale: 'en-us', formFields, legalConsentResponses: [] }),
        });
        if (!r.ok) return reply({ error: 'hubspot', status: r.status }, r.status === 409 || r.status === 400 ? 409 : 502);
        return reply({ ok: true });
      }

      return reply({ error: 'not found' }, 404);
    } catch (e) {
      return reply({ error: 'failed' }, 500);
    }
  },
};
