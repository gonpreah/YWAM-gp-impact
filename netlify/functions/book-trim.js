/* ==================== The books' recordings: the noise at the end, cut off (Dec 2026, Uriah) ====================
   Gemini's speech ended each piece with about 0.2 s of loud static. New recordings lose it before they are encoded
   (library-audio-lib.js gemTrimTail); the pages recorded before carry it inside their MP3s. This cuts it out of those
   without recording again and without decoding: a page is 24 kHz, 48 kbps, mono MP3 — every frame is 144 bytes and
   24 ms — so whole frames are dropped, and what is left plays exactly as it did.
   Where to cut was measured once, page by page, from the recordings themselves (book-trim-data.js: BOOK_TRIM =
   {'lang/book': {v, s: [[bytes, tailFrame, [fromFrame, toFrame]…] | 0 …]}} — keep frames before tailFrame, and drop
   each from–to in the middle of a page made of two pieces). A page is touched only when it is still the file that was
   measured (the book's version and the page's size both match), so a page recorded since is left alone, and a page
   already cut is never cut twice. A book that changed gets a new version (v + 't'), so phones fetch it again.
   One run at a time ('trim-job' in the gp-audio store); started and carried on by the hourly reminders. */
import { audioStore, readIndex, readJob, stepKey } from './library-audio-lib.js';
import { BOOK_TRIM } from './book-trim-data.js';

export const TRIM_RUN = 1;            // raise it (with new data) to run again
export const TRIM_FRAME = 144;
export const TRIM_RUN_MS = 10 * 60 * 1000;
const sync_ = function (b, at) { return at + 1 < b.length && b[at] === 0xff && (b[at + 1] & 0xe0) === 0xe0; };

/* The page without its noise, or null when it is not the file that was measured. rec = [bytes, tailFrame, [a, b]…]. */
export function trimMp3(buf, rec) {
  if (!buf || !Array.isArray(rec) || buf.length !== rec[0] || buf.length % TRIM_FRAME) return null;
  const frames = buf.length / TRIM_FRAME, tail = rec[1] > 0 ? rec[1] : frames, parts = [];
  if (!(tail <= frames) || !sync_(buf, 0)) return null;
  let at = 0;
  for (let i = 2; i < rec.length; i++) {
    const a = rec[i][0], b = rec[i][1];
    if (!(a >= at && b > a && b <= tail)) return null;
    if (!sync_(buf, a * TRIM_FRAME) || (b < frames && !sync_(buf, b * TRIM_FRAME))) return null;
    parts.push(buf.subarray(at * TRIM_FRAME, a * TRIM_FRAME)); at = b;
  }
  if (tail < frames && !sync_(buf, tail * TRIM_FRAME)) return null;
  parts.push(buf.subarray(at * TRIM_FRAME, tail * TRIM_FRAME));
  const out = Buffer.concat(parts);
  return out.length < buf.length && out.length >= TRIM_FRAME * 40 ? out : null;
}

export function trimWork(data) {
  const out = [];
  Object.keys(data || BOOK_TRIM).forEach(function (bk) {
    const r = (data || BOOK_TRIM)[bk], i = bk.indexOf('/');
    (r.s || []).forEach(function (rec, step) { if (rec) out.push({ lang: bk.slice(0, i), book: bk.slice(i + 1), step: step, v: r.v, rec: rec }); });
  });
  return out;
}

export async function readTrimJob(st) { const v = await (st || audioStore()).get('trim-job', { type: 'json' }); return v && typeof v === 'object' ? v : null; }

export async function runBookTrim(o) {
  o = o || {};
  const st = o.store || audioStore(), data = o.data || BOOK_TRIM, stopAt = Date.now() + (o.runMs || TRIM_RUN_MS), par = Math.max(1, Math.min(8, o.par || 5));
  const books = await readJob(st);
  if (books && books.state === 'running') return { ok: false, err: 'books' };
  let job = await readTrimJob(st);
  if (!job || job.run !== TRIM_RUN) job = { run: TRIM_RUN, state: 'running', pos: 0, cut: 0, skipped: 0, changed: {}, started: new Date().toISOString() };
  if (job.state === 'done') return { ok: true, done: true };
  if (job.lease && Date.parse(job.lease) > Date.now() && !o.force) return { ok: false, err: 'busy' };
  job.lease = new Date(Date.now() + (o.runMs || TRIM_RUN_MS) + 3 * 60 * 1000).toISOString();
  await st.setJSON('trim-job', job);
  const work = trimWork(data), ix = await readIndex(st);
  let k = job.pos, low = job.pos, fail = null; const going = {};
  const worker = async function () {
    while (k < work.length && !fail && Date.now() < stopAt) {
      const n = k++, w = work[n]; going[n] = 1;
      try {
        const cur = (ix[w.lang] || {})[w.book];
        let did = false;
        if (cur && cur.v === w.v) {
          const key = stepKey(w.lang, w.book, w.step), ab = await st.get(key, { type: 'arrayBuffer' });
          const out = ab ? trimMp3(Buffer.from(ab), w.rec) : null;
          if (out) { await st.set(key, out); did = true; }
        }
        if (did) { job.cut++; job.changed[w.lang + '/' + w.book] = w.v; } else job.skipped++;
      } catch (e) { fail = e; k = Math.min(k, n); }
      delete going[n];
      const open = Object.keys(going).map(Number); low = open.length ? Math.min.apply(null, open) : k;
    }
  };
  await Promise.all(Array.from({ length: par }, worker));
  job.pos = fail ? Math.min(low, k) : (Object.keys(going).length ? low : k);
  job.last = new Date().toISOString(); job.lease = null;
  if (fail) { job.err = String(fail && fail.message || fail).slice(0, 200); await st.setJSON('trim-job', job); return { ok: false, err: 'failed' }; }
  if (job.pos >= work.length) {
    /* every page looked at: a book that changed gets a new version, so phones and the edge fetch it again */
    const ix2 = await readIndex(st); let bumped = 0;
    Object.keys(job.changed).forEach(function (bk) {
      const i = bk.indexOf('/'), cur = (ix2[bk.slice(0, i)] || {})[bk.slice(i + 1)];
      if (cur && cur.v === job.changed[bk]) { cur.v = cur.v + 't'; bumped++; }
    });
    if (bumped) await st.setJSON('index', ix2);
    job.state = 'done'; job.books = bumped; job.finished = new Date().toISOString(); delete job.changed;
  }
  await st.setJSON('trim-job', job);
  return { ok: true, done: job.state === 'done', cut: job.cut, skipped: job.skipped, pos: job.pos, of: work.length };
}

async function kickTrim_() {
  const base = String(process.env.URL || process.env.DEPLOY_URL || '').replace(/\/$/, '');
  if (!/^https?:\/\//.test(base)) return false;
  try {
    const ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 2500);
    await globalThis.fetch(base + '/.netlify/functions/library-audio-background', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'trim' }), signal: ctl.signal });
    clearTimeout(tm);
  } catch (e) { /* it took it, or the next hour will */ }
  return true;
}
export async function bookTrimNudge() {
  if (!Object.keys(BOOK_TRIM).length) return false;
  const job = await readTrimJob();
  if (job && job.run === TRIM_RUN && job.state === 'done') return false;
  if (job && job.run === TRIM_RUN && job.lease && Date.parse(job.lease) > Date.now()) return false;
  return kickTrim_();
}
