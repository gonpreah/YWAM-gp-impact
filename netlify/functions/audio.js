/* Plays recorded audio to anyone (the books are open to guests too): GET ?index=1 → which books are
   recorded; GET ?lang=en&book=<id>&step=3 → that screen's MP3. Read-only; nothing here can record or
   change the Library.

   Learn Khmer's words (Oct 2026, Andrew: "can you generate the audio for me?"): GET ?lang=km&say=<word>
   → that word's MP3 from the same store (vocab/<lang>/<hash>). A word not yet recorded is made on the
   spot with Azure's Khmer or English voice when AZURE_SPEECH_KEY / AZURE_SPEECH_REGION are set in the
   site's environment, kept, and served from then on — so the first learner to tap 🔊 on a word records
   it for everyone. Only the words of public/khmer-vocab.js and the example sentences of public/khmer-grammar.js are
   made (nothing anyone types in; both files ride along with the function through netlify.toml's
   included_files); scripts/record-khmer-vocab.mjs
   records them all in one go. Without a key, a word never recorded is 404 and the app falls back to
   the phone's own voice. Since Dec 2026 Gemini's voice says them (GP_GEMINI_KEY) — see vocabGemKey below.

   The phone fetches the file whole (fine for iPhones, which want byte ranges for a streamed <audio> but
   play a fetched blob). Versioned by the index's `v`, so a re-recorded book is never served stale. */
import { clipPage, clipWord } from './audio-clip.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { audioStore, readIndex, publicIndex, AUDIO_LANGS, bookIdOk, stepKey, hashOf, synthesize, audioConfigured, geminiConfigured, synthWord, readJob } from './library-audio-lib.js';

let VOCAB_WORDS = null;   // Set of "lang\nword" for every word in the book (loaded once)
export function vocabWords(file) {
  if (VOCAB_WORDS && !file) return VOCAB_WORDS;
  const set = new Set();
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = file ? [file] : [path.join(here, '../../public/khmer-vocab.js'), path.join(process.cwd(), 'public/khmer-vocab.js'), path.join(here, 'public/khmer-vocab.js')];
  for (const f of candidates) {
    try {
      const ctx = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8'), ctx);
      (ctx.GP_KHMER_VOCAB.cats || []).forEach(function (c) { (c.words || []).forEach(function (w) {
        String(w[1] || '').split(' / ').forEach(function (k) { k = k.replace(/◌/g, '').replace(/\s*\(.*\)$/, '').trim(); if (k) set.add('km\n' + k); });
        String(w[0] || '').split(' / ').forEach(function (e) { e = e.replace(/\s*\(.*\)$/, '').replace(/\s*·.*$/, '').trim(); if (e) set.add('en\n' + e); });
      }); });
      /* the Grammar area's example sentences (khmer-grammar.js, beside the words): each whole sentence */
      try {
        const g = {}; vm.runInNewContext(fs.readFileSync(path.join(path.dirname(f), 'khmer-grammar.js'), 'utf8'), g);
        grammarSentences(g.GP_KHMER_GRAMMAR).forEach(function (x) { set.add(x.lang + '\n' + x.text); });
      } catch (e) { /* no grammar file: the words alone */ }
      break;
    } catch (e) { /* try the next place */ }
  }
  if (!file) VOCAB_WORDS = set;
  return set;
}
/* every example sentence of the grammar lessons, as 🔊 says it: the Khmer words run together, the
   English as written */
export function grammarSentences(G) {
  const out = [];
  ((G && G.lessons) || []).forEach(function (l) { (l.examples || []).forEach(function (e) {
    out.push({ lang: 'km', text: (e.km || []).join('') }, { lang: 'en', text: String(e.en || '') });
  }); });
  return out.filter(function (x) { return x.text; });
}
export const VOCAB_VOICE = { km: 'km-KH-SreymomNeural', en: 'en-US-AvaMultilingualNeural' };
export function vocabKey(lang, text) { return 'vocab/' + lang + '/' + hashOf(VOCAB_VOICE[lang], text); }
/* Dec 2026 (Uriah: "when you click play on the Khmer, I don't think it's working"): Azure's key is refused, so no word was
   ever recorded and iPhones (no Khmer voice of their own) played nothing. The words are now said by Gemini's voice, with
   the base's own key, kept under their own keys; Azure only where there is no Gemini key. */
export const VOCAB_GEM_VOICE = { km: 'gemini:Kore', en: 'gemini:Charon' };
export const VOCAB_GEM_V = 2;   // how a word is asked for: raise it and every word records again
export function vocabGemKey(lang, text) { return 'vocab/' + lang + '/g' + hashOf(VOCAB_GEM_VOICE[lang] + '|w' + VOCAB_GEM_V, text); }
export const VOCAB_SAY_MS = 8000;

/* ---- every word and sentence, recorded in the background ("translate all the Khmer language practice to do that") ----
   runVocabJob (library-audio-background.js, kind 'vocab'; started and carried on by the hourly reminders, vocabJobNudge):
   Khmer first, then English; a few at a time; about eleven minutes a run, then it asks itself to carry on. It stands down
   while the books are being recorded (one Gemini limit between them), and waits an hour when Gemini says too many. */
export const VOCAB_JOB_V = 1;
export const VOCAB_RUN_MS = 11 * 60 * 1000;
export function vocabList(file) {
  const out = []; vocabWords(file).forEach(function (k) { const i = k.indexOf('\n'), lang = k.slice(0, i), text = k.slice(i + 1); if (sayOk(lang, text)) out.push({ lang: lang, text: text }); });
  return out.sort(function (a, b) { return a.lang === b.lang ? 0 : a.lang === 'km' ? -1 : 1; });
}
export async function readVocabJob(st) { const v = await (st || audioStore()).get('vocab-job', { type: 'json' }); return v && typeof v === 'object' ? v : null; }
export async function kickVocabJob() {
  const base = String(process.env.URL || process.env.DEPLOY_URL || '').replace(/\/$/, '');
  if (!/^https?:\/\//.test(base)) return false;
  try {
    const ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 2500);
    await globalThis.fetch(base + '/.netlify/functions/library-audio-background', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'vocab' }), signal: ctl.signal });
    clearTimeout(tm);
  } catch (e) { /* it took it, or the next hour will */ }
  return true;
}
export async function vocabJobNudge() {
  if (!geminiConfigured()) return false;
  const job = await readVocabJob();
  if (job && job.v === VOCAB_JOB_V && (job.state === 'done' || job.state === 'failed')) return false;
  if (job && job.waitUntil && Date.parse(job.waitUntil) > Date.now()) return false;
  if (job && job.lease && Date.parse(job.lease) > Date.now()) return false;
  return kickVocabJob();
}
export async function runVocabJob(o) {
  o = o || {};
  if (!geminiConfigured()) return { ok: false, err: 'not_set_up' };
  const st = o.store || audioStore(), stopAt = Date.now() + (o.runMs || VOCAB_RUN_MS), par = Math.max(1, Math.min(8, o.par || 3));
  const books = await readJob(st);
  if (books && books.state === 'running') return { ok: false, err: 'books' };
  let job = await readVocabJob(st);
  if (!job || job.v !== VOCAB_JOB_V) job = { v: VOCAB_JOB_V, state: 'running', have: {}, made: 0, failed: 0, started: new Date().toISOString() };
  if (job.state === 'done' || job.state === 'failed') return { ok: true, state: job.state };
  if (job.lease && Date.parse(job.lease) > Date.now() && !o.force) return { ok: false, err: 'busy' };
  if (job.waitUntil && Date.parse(job.waitUntil) > Date.now() && !o.force) return { ok: false, err: 'waiting' };
  delete job.waitUntil; job.err = '';
  const list = vocabList(o.file), todo = list.filter(function (x) { return !job.have[vocabGemKey(x.lang, x.text)]; });
  job.total = list.length; job.lease = new Date(Date.now() + 14 * 60 * 1000).toISOString(); job.last = new Date().toISOString();
  await st.setJSON('vocab-job', job);
  let i = 0, stop = '', since = 0;
  const one = async function () {
    while (!stop && i < todo.length && Date.now() < stopAt) {
      const x = todo[i++], key = vocabGemKey(x.lang, x.text);
      try {
        if (!(await st.get(key, { type: 'arrayBuffer' }))) { await st.set(key, await synthWord(x.lang, VOCAB_GEM_VOICE[x.lang], x.text)); job.made++; }
        job.have[key] = 1;
      } catch (e) {
        const m = String(e && e.message || '');
        if (/gemini_key/.test(m)) stop = 'gemini_key'; else if (/gemini_429/.test(m)) stop = 'limit'; else { job.failed++; job.have[key] = 0; }
      }
      if (++since >= 25) { since = 0; job.last = new Date().toISOString(); await st.setJSON('vocab-job', job); }
    }
  };
  await Promise.all(Array.from({ length: par }, one));
  const left = list.filter(function (x) { return !job.have[vocabGemKey(x.lang, x.text)]; }).length;
  job.lease = null; job.last = new Date().toISOString(); job.left = left;
  if (stop === 'gemini_key') { job.state = 'failed'; job.err = 'gemini_key'; }
  else if (stop === 'limit') { job.err = 'limit'; job.waitUntil = new Date(Date.now() + 55 * 60 * 1000).toISOString(); }
  else if (i >= todo.length) {
    /* words that failed this round get one more round; after three rounds with nothing new made, it is done */
    job.rounds = (job.rounds || 0) + 1;
    if (!left || job.rounds >= 3) job.state = 'done';
    else Object.keys(job.have).forEach(function (k) { if (!job.have[k]) delete job.have[k]; });
  }
  await st.setJSON('vocab-job', job);
  if (job.state === 'running' && !job.waitUntil && !o.noKick) await kickVocabJob();
  return { ok: true, state: job.state, made: job.made, left: left, err: job.err || '' };
}
export function sayOk(lang, text) {
  if (AUDIO_LANGS.indexOf(lang) === -1 || typeof text !== 'string' || !text || text.length > 80) return false;
  return lang === 'km' ? /^[ក-៿\s]+$/.test(text) : /^[A-Za-z0-9' ’.,!?-]+$/.test(text);
}

export default async (req) => {
  if (req.method !== 'GET') return new Response('Method Not Allowed', { status: 405 });
  const u = new URL(req.url), st = audioStore();
  if (u.searchParams.get('index')) {
    return new Response(JSON.stringify({ ok: true, index: publicIndex(await readIndex(st)) }), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' } });
  }
  const lang = u.searchParams.get('lang'), say = u.searchParams.get('say');
  if (u.searchParams.get('sample') && AUDIO_LANGS.indexOf(lang) > -1) {   // Admin → 🎧 Book audio's sample pages
    const buf = await st.get('sample/' + lang, { type: 'arrayBuffer' });
    if (!buf) return new Response('Not found', { status: 404 });
    return new Response(buf, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
  }
  if (say !== null) {
    const text = String(say).replace(/\s+/g, ' ').trim();
    if (!sayOk(lang, text)) return new Response('Bad request', { status: 400 });
    const gem = geminiConfigured(), gkey = vocabGemKey(lang, text), key = vocabKey(lang, text);
    let buf = gem ? await st.get(gkey, { type: 'arrayBuffer' }) : null;
    if (!buf) buf = await st.get(key, { type: 'arrayBuffer' });
    if (!buf) {
      if (!(gem || audioConfigured()) || !vocabWords().has(lang + '\n' + text)) return new Response('Not found', { status: 404 });
      if (gem) {
        try { buf = await synthWord(lang, VOCAB_GEM_VOICE[lang], text, VOCAB_SAY_MS); await st.set(gkey, buf); }
        catch (e) { console.error('say', String(e && e.message || e).slice(0, 120)); buf = null; }
      }
      if (!buf && audioConfigured()) { try { buf = await synthesize(lang, VOCAB_VOICE[lang], text); await st.set(key, buf); } catch (e) { buf = null; } }
      if (!buf) return new Response('Not available', { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
    return new Response(clipWord(buf), { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400',
      'Netlify-CDN-Cache-Control': 'public, max-age=31536000, durable' } });
  }
  const book = u.searchParams.get('book'), step = Number(u.searchParams.get('step'));
  if (AUDIO_LANGS.indexOf(lang) === -1 || !bookIdOk(book) || !(step >= 0 && step < 20 && Math.floor(step) === step)) return new Response('Bad request', { status: 400 });
  const buf = await st.get(stepKey(lang, book, step), { type: 'arrayBuffer' });
  if (!buf) return new Response('Not found', { status: 404 });
  return new Response(clipPage(buf), { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400',
    'Netlify-CDN-Cache-Control': 'public, max-age=31536000, durable' } });
};
