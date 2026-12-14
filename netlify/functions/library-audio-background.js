/* ==================== The Library read aloud, recorded in the background ====================
   A background function (the "-background" in its name): Netlify answers at once with 202 and lets this run for up to
   15 minutes. Admin → 🎧 Book audio starts a job (api.js adminBookAudio); this works through it for about 11 minutes,
   then asks itself to carry on (library-audio-lib.js runBookJob). {kind:'sample', id} makes the two sample pages. Only an
   id the Admin page made does anything: a stranger's post finds no job with that id. */
import { runBookJob, runBookSample } from './library-audio-lib.js';

export default async function (req) {
  if (req.method !== 'POST') return;
  let b = null;
  try { b = await req.json(); } catch (e) { return; }
  if (!b || typeof b !== 'object' || !/^ba[0-9a-f]{24}$/.test(String(b.id || ''))) return;
  try {
    if (b.kind === 'sample') { await runBookSample(b.id); return; }
    const r = await runBookJob(b.id);
    if (r && r.err && r.err !== 'not_running' && r.err !== 'busy') console.error('book audio', r.err);
  } catch (e) {
    console.error('book audio failed', e && e.message);
  }
}
