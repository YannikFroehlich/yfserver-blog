// GET /api/status: public status for the footer line and /status/. Reads what the portal publishes without login
// (my.yfserver.de/public-status.json, written every minute by portal/status.py in yfserver-infra) and passes it on
// same-origin. Runs on Cloudflare, not on yfsrv1, so the page can still say so when the server is gone.
type App = { up: boolean; slow: boolean; ms: number | null; down_since: string | null; days: string[]; uptime: number | null };
type Incident = { app: string; start: string; end: string | null };
type Status = { checked: string; up: number; total: number; apps?: Record<string, App>; incidents?: Incident[]; incidents_since?: string };

export const onRequestGet = async () => {
  const headers = { 'Cache-Control': 'public, max-age=60' };
  try {
    const r = await fetch('https://my.yfserver.de/public-status.json', { headers: { 'User-Agent': 'yfserver.de status' } });
    if (!r.ok) throw new Error(String(r.status));
    const d: Status = await r.json();
    // An old file means the checker (or the server it runs on) is down: the status is unknown then,
    // but the last known state still goes along so /status/ can show since when.
    const fresh = Date.now() - Date.parse(d.checked) < 10 * 60 * 1000;
    return Response.json({ ...(fresh ? {} : { unknown: true }), up: d.up, total: d.total, checked: d.checked, apps: d.apps ?? {},
      incidents: d.incidents ?? [], incidents_since: d.incidents_since ?? null }, { headers });
  } catch {
    return Response.json({ unknown: true }, { headers });
  }
};
