// GET /api/status: public status line for the footer. Reads the counts the portal publishes without login
// (my.yfserver.de/public-status.json, written every minute by portal/status.py in yfserver-infra) and passes
// them on same-origin. No app names leave the portal.
export const onRequestGet = async () => {
  const headers = { 'Cache-Control': 'public, max-age=60' };
  try {
    const r = await fetch('https://my.yfserver.de/public-status.json', { headers: { 'User-Agent': 'yfserver.de footer' } });
    if (!r.ok) throw new Error(String(r.status));
    const d: { checked: string; up: number; total: number } = await r.json();
    // An old file means the checker (or the server it runs on) is down: the status is unknown then.
    const fresh = Date.now() - Date.parse(d.checked) < 10 * 60 * 1000;
    return Response.json(fresh ? { up: d.up, total: d.total } : { unknown: true }, { headers });
  } catch {
    return Response.json({ unknown: true }, { headers });
  }
};
