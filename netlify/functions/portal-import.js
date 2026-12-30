/* ==================== Applications added with the import key ====================
   POST {opts: {year, country, file, dry}, rows} with "Authorization: Bearer <import key>" → importWithKey (api.js, "The import key").
   It adds applications to the one campus and school the key was made for, and can do nothing else. */
import { importWithKey } from './api.js';

const json = (status, o) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export default async function (req) {
  if (req.method !== 'POST') return json(405, { ok: false });
  const m = /^Bearer\s+([a-f0-9]{48})$/i.exec(String(req.headers.get('authorization') || '').trim());
  if (!m) return json(401, { ok: false, err: 'bad_key' });
  let b = null; try { b = await req.json(); } catch (e) { /* below */ }
  if (!b || typeof b !== 'object') return json(400, { ok: false, err: 'bad_body' });
  try {
    const out = await importWithKey(m[1].toLowerCase(), b.opts, b.rows);
    return json(out.err === 'bad_key' ? 401 : out.ok ? 200 : 400, out);
  } catch (e) { console.error('portal-import failed', e && e.message); return json(500, { ok: false, err: 'error' }); }
}
