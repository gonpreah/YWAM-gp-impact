/* ==================== The Library read aloud, recorded in the background ====================
   A background function (the "-background" in its name): Netlify answers at once with 202 and lets this run for up to
   15 minutes. Admin → 🎧 Book audio starts a job (api.js adminBookAudio); this works through it for about 11 minutes,
   then asks itself to carry on (library-audio-lib.js runBookJob). {kind:'sample', id} makes the two sample pages. Only an
   id the Admin page made does anything: a stranger's post finds no job with that id. */
import { runBookJob, runBookSample } from './library-audio-lib.js';
import { runVocabJob } from './audio.js';
import { runBookTrim } from './book-trim.js';

export default async function (req) {
  if (req.method !== 'POST') return;
  let b = null;
  try { b = await req.json(); } catch (e) { return; }
  if (!b || typeof b !== 'object') return;
  /* Learn Khmer's words and sentences: no id — it only ever records the base's own word list, once each, one run at a time */
  if (b.kind === 'vocab') { try { const v = await runVocabJob(); if (v && v.err && v.err !== 'busy' && v.err !== 'books' && v.err !== 'waiting') console.error('vocab audio', v.err); } catch (e) { console.error('vocab audio failed', e && e.message); } return; }
  /* the noise cut off the books recorded before: no id — it only ever does what book-trim-data.js lists, once */
  if (b.kind === 'trim') { try { const r = await runBookTrim(); console.log('book trim', JSON.stringify(r)); } catch (e) { console.error('book trim failed', e && e.message); } return; }
  if (!/^ba[0-9a-f]{24}$/.test(String(b.id || ''))) return;
  try {
    if (b.kind === 'sample') { await runBookSample(b.id); return; }
    const r = await runBookJob(b.id);
    if (r && r.err && r.err !== 'not_running' && r.err !== 'busy') console.error('book audio', r.err);
  } catch (e) {
    console.error('book audio failed', e && e.message);
  }
}
