/* ==================== The app's unreviewed Khmer, written again by Gemini: how far it is ====================
   GET → where the job stands (km-gemini-lib.js); with ?out=1 also the answers, {English: {km, model}}. Only the app's
   own words on screen — the same words public/km.js already publishes — so it needs no sign-in. It reads only. */
import { readKmJob, readKmOut } from './km-gemini-lib.js';

export default async function (req) {
  const head = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  if (req.method !== 'GET') return new Response('{"error":"GET only"}', { status: 405, headers: head });
  try {
    const job = await readKmJob(), want = new URL(req.url).searchParams.get('out') === '1';
    const body = { ok: true, job: job ? { run: job.run, state: job.state, total: job.total || 0, done: job.done || 0, refused: job.refused || 0,
      models: job.models || {}, started: job.started || '', last: job.last || '', finished: job.finished || '', waitUntil: job.waitUntil || '', err: job.err || '' } : null };
    if (want) body.out = await readKmOut();
    return new Response(JSON.stringify(body), { status: 200, headers: head });
  } catch (e) {
    return new Response('{"ok":false}', { status: 500, headers: head });
  }
}
