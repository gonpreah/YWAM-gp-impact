/* The Library's recorded audio — shared by scripts/record-library-audio.mjs (which
   records it, run by hand — not from the app), audio.js (plays the files to anyone)
   and api.js libAudioIndex (says which books have it).

   Microsoft Azure Speech makes the voices — the one service with natural Khmer
   voices (Sreymom, Piseth) as well as English. Its key, AZURE_SPEECH_KEY with
   AZURE_SPEECH_REGION, lives only in the environment of whoever runs the script;
   never in this public repo, never sent to a phone.

   One MP3 per reader screen (intro, each key idea, the final summary) in the store
   'gp-audio' — kept apart from 'gp-data' so the nightly backup doesn't copy
   hundreds of MB of audio that can always be made again. 'index' says which books
   are recorded in which language, with which voice and a hash of each screen's
   text, so a second run records only what changed. */
import { getStore } from '@netlify/blobs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const AUDIO_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';
export const AUDIO_VOICES = {
  en: [
    { id: 'en-US-AvaMultilingualNeural', name: 'Ava', note: 'American, female' },
    { id: 'en-US-AndrewMultilingualNeural', name: 'Andrew', note: 'American, male' },
    { id: 'en-US-EmmaMultilingualNeural', name: 'Emma', note: 'American, female' },
    { id: 'en-US-BrianMultilingualNeural', name: 'Brian', note: 'American, male' },
    { id: 'en-GB-SoniaNeural', name: 'Sonia', note: 'British, female' },
    { id: 'en-GB-RyanNeural', name: 'Ryan', note: 'British, male' }
  ],
  km: [
    { id: 'km-KH-SreymomNeural', name: 'Sreymom', note: 'Khmer, female' },
    { id: 'km-KH-PisethNeural', name: 'Piseth', note: 'Khmer, male' }
  ]
};
export const AUDIO_LANGS = ['en', 'km'];

export function audioStore() { return getStore({ name: 'gp-audio', consistency: 'strong' }); }
export function audioConfigured() {
  return !!(process.env.AZURE_SPEECH_KEY && /^[a-z0-9]{3,40}$/.test(process.env.AZURE_SPEECH_REGION || ''));
}
export function voiceOk(lang, voice) { return (AUDIO_VOICES[lang] || []).some(function (v) { return v.id === voice; }) || gemVoiceOk(voice); }
export function voiceName(voice) { const v = Object.keys(AUDIO_VOICES).reduce(function (a, l) { return a.concat(AUDIO_VOICES[l]); }, []).concat(GEM_BOOK_VOICES).filter(function (x) { return x.id === voice; })[0]; return v ? v.name : String(voice || '').replace(/^gemini:/, ''); }
export function bookIdOk(id) { return typeof id === 'string' && /^[a-z0-9-]{2,80}$/.test(id); }
export function stepKey(lang, book, step) { return lang + '/' + book + '/' + step; }
export function hashOf(voice, text) { return crypto.createHash('sha256').update(voice + '\n' + text, 'utf8').digest('hex').slice(0, 16); }

function xml_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;'); }
export function ssml(lang, voice, text) {
  const paras = String(text).split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
  return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="' + (lang === 'km' ? 'km-KH' : 'en-US') + '">' +
    '<voice name="' + xml_(voice) + '">' + paras.map(xml_).join('<break time="600ms"/>') + '</voice></speak>';
}
/* One screen of text → MP3 bytes. Retries a busy answer (429/5xx) a few times. */
export async function synthesize(lang, voice, text) {
  if (/^gemini:/.test(String(voice || ''))) return synthGem_(lang, voice, text);
  const region = process.env.AZURE_SPEECH_REGION, key = process.env.AZURE_SPEECH_KEY;
  if (!audioConfigured()) throw new Error('not_set_up');
  let last = '';
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch('https://' + region + '.tts.speech.microsoft.com/cognitiveservices/v1', {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': AUDIO_FORMAT, 'User-Agent': 'ywam-gp-library' },
      body: ssml(lang, voice, text)
    });
    if (res.ok) {
      const buf = new Uint8Array(await res.arrayBuffer());
      if (buf.length < 200) throw new Error('empty_audio');
      return buf;
    }
    last = 'azure_' + res.status;
    if (res.status === 401 || res.status === 403) throw new Error('azure_key');   // the key or region is wrong: no point retrying
    if (res.status !== 429 && res.status < 500) throw new Error(last);
    await new Promise(function (r) { setTimeout(r, 1500 * (attempt + 1)); });
  }
  throw new Error(last || 'azure_failed');
}

export async function readIndex(st) { const v = await (st || audioStore()).get('index', { type: 'json' }); return v && typeof v === 'object' ? v : { en: {}, km: {} }; }
/* What a phone needs: which books are recorded, how many screens, a version for caching. */
export function publicIndex(ix) {
  const out = {};
  AUDIO_LANGS.forEach(function (l) {
    out[l] = {};
    Object.keys(ix[l] || {}).forEach(function (id) { const r = ix[l][id]; if (r && r.n) out[l][id] = { n: r.n, v: r.v, voice: r.voiceName || '' }; });
  });
  return out;
}

/* Records one book: every screen whose text or voice changed since last time (all of them on a first run).
   Resumable: each screen made is noted in the index at once (`done`), so a run stopped half way through a book
   (the background function's time ran out) carries on from there. `par` screens at a time. The book is listed
   for phones (`n`) only once every screen is made. */
export async function recordBook(st, lang, voice, book, force, par, stopAt) {
  const ix = await readIndex(st);
  const prev = (ix[lang] || {})[book.id] || {};
  const hv = pageVoiceKey(lang, voice), hashes = book.steps.map(function (s) { return hashOf(hv, s); });
  const have = function (i) { return !force && ((prev.done && prev.done[i] === hashes[i]) || (prev.hashes && prev.hashes[i] === hashes[i] && prev.n === book.steps.length)); };
  const todo = []; for (let i = 0; i < book.steps.length; i++) if (!have(i)) todo.push(i);
  let made = 0, k = 0, err = null;
  const done = {}; for (let i = 0; i < book.steps.length; i++) if (have(i)) done[i] = hashes[i];
  const note = async function () {
    const ix2 = await readIndex(st); ix2[lang] = ix2[lang] || {};
    const cur = ix2[lang][book.id] || {}; cur.done = Object.assign({}, cur.done || {}, done); ix2[lang][book.id] = cur;
    await st.setJSON('index', ix2);
  };
  const worker = async function () {
    while (k < todo.length && !err) {
      if (stopAt && Date.now() > stopAt) return;
      const i = todo[k++];
      try { const mp3 = await synthesize(lang, voice, book.steps[i]); await st.set(stepKey(lang, book.id, i), mp3); done[i] = hashes[i]; made++; await note(); }
      catch (e) { err = e; }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(par || 1, todo.length || 1)) }, worker));
  if (err) throw err;
  const complete = hashes.every(function (h, i) { return done[i] === h; });
  if (complete) {
    const ix2 = await readIndex(st);   // read again: another book may have finished meanwhile
    ix2[lang] = ix2[lang] || {};
    ix2[lang][book.id] = { n: book.steps.length, hashes: hashes, voice: voice, voiceName: voiceName(voice), v: hashOf(hv, hashes.join('')).slice(0, 10), at: new Date().toISOString() };
    await st.setJSON('index', ix2);
  }
  return { made: made, complete: complete };
}

/* ==================== Gemini's voice, like an audiobook (Dec 2026, Uriah: "use Google Gemini to actually create audible audio versions") ====================
   Azure turned its key down, and the base's Gemini key (GP_GEMINI_KEY, Netlify's environment) already works for the coach's
   call. A Gemini voice id is 'gemini:<Name>' — one of GEM_BOOK_VOICES. Each screen is read in pieces of about 1,400
   characters (whole paragraphs), asked to read it word for word as a warm audiobook narrator; the pieces come back as raw
   24 kHz PCM, joined with a short pause, and made into one 48 kbps MP3 (lamejs) — about 20 MB an hour of listening. */
export const GEM_BOOK_VOICES = [
  { id: 'gemini:Charon', name: 'Charon', note: 'calm, clear (male)' },
  { id: 'gemini:Kore', name: 'Kore', note: 'firm, warm (female)' },
  { id: 'gemini:Sulafat', name: 'Sulafat', note: 'warm (female)' },
  { id: 'gemini:Achird', name: 'Achird', note: 'friendly (male)' },
  { id: 'gemini:Aoede', name: 'Aoede', note: 'bright (female)' },
  { id: 'gemini:Iapetus', name: 'Iapetus', note: 'clear (male)' }
];
export const GEM_BOOK_DEFAULT = { en: 'gemini:Charon', km: 'gemini:Kore' };
const GEM_BOOK_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
export function geminiConfigured() { return !!process.env.GP_GEMINI_KEY; }
export function gemVoiceOk(v) { return GEM_BOOK_VOICES.some(function (x) { return x.id === v; }); }
export function gemPieces(text, max) {
  max = max || 1400;
  const paras = String(text).split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean), out = [];
  let cur = '';
  paras.forEach(function (p) {
    // a paragraph longer than a piece is cut at its sentences
    const bits = p.length > max ? (p.match(/[^.!?។៕]+[.!?។៕]*\s*/g) || [p]) : [p];
    bits.forEach(function (b, i) {
      const sep = cur ? (i === 0 ? '\n\n' : ' ') : '';
      if (cur && (cur + sep + b).length > max) { out.push(cur); cur = b.trim(); } else cur = cur + sep + b.trim();
    });
  });
  if (cur) out.push(cur);
  return out;
}
/* How Gemini is asked to read. English used to be asked in a sentence before the text ("Read the text below aloud…"),
   and Gemini sometimes read that sentence out too (Uriah, Dec 2026). Now the reading notes and the words are set apart
   the way Google's own speech guide lays them out — notes, then a TRANSCRIPT heading — and nothing before the words is
   a sentence to say. Khmer kept the old sentence at first and then read it out too (Uriah, Dec 2026: "the Khmer books
   are reading the prompt first"), so it is asked the same way now. How each language is asked has its own number
   (GEM_PROMPT_LANG), which is in every Gemini page's hash: changing one language's makes only that language's pages
   record again. GEM_PROMPT_V sends a job listed before the change round once more. */
export const GEM_PROMPT_V = 3;
export const GEM_PROMPT_LANG = { en: 2, km: 3 };
export function gemPrompt(lang, piece) {
  if (lang === 'km') return '### DIRECTOR\'S NOTES\nStyle: a warm, clear audiobook narrator.\nPace: easy and natural, a short pause between paragraphs.\n' +
    'Language: Khmer, the way a native Cambodian speaker reads.\nSpeak only the words under TRANSCRIPT, exactly as written. Never speak these notes or the headings.\n\n' +
    '#### TRANSCRIPT\n' + piece;
  return '### DIRECTOR\'S NOTES\nStyle: a warm, clear audiobook narrator.\nPace: easy and natural, a short pause between paragraphs.\n' +
    'Accent: clear, neutral English.\nSpeak only the words under TRANSCRIPT, exactly as written. Never speak these notes or the headings.\n\n' +
    '#### TRANSCRIPT\n' + piece;
}
/* the hash a page is kept under: its voice, its text, and with Gemini how that language was asked */
export function pageVoiceKey(lang, voice) { return /^gemini:/.test(String(voice || '')) ? voice + '|p' + (GEM_PROMPT_LANG[lang] || GEM_PROMPT_V) : voice; }
function gemWait_(n) { return new Promise(function (ok) { setTimeout(ok, Number(process.env.GP_GEMINI_WAIT_MS || 3000) * (n + 1)); }); }
/* one word or phrase said for a learner to repeat (Learn Khmer's 🔊): its own way of asking, slower than a book */
export function gemWordPrompt(lang, text) {
  return '### DIRECTOR\'S NOTES\nStyle: a language teacher saying one word or phrase for a learner to repeat.\nPace: slow and very clear.\n' +
    (lang === 'km' ? 'Language: Khmer, the way a native Cambodian speaker says it.\n' : 'Accent: clear, neutral English.\n') +
    'Say only the words under TRANSCRIPT, once, exactly as written. Never speak these notes or the headings.\n\n#### TRANSCRIPT\n' + text;
}
/* o: { prompt, attempts, until } — `until` (a time) cuts a request off, for a caller with seconds, not minutes */
async function gemSay_(lang, name, piece, o) {
  o = o || {};
  const base = String(process.env.GP_GEMINI_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
  const own = String(process.env.GP_GEMINI_BOOK_MODEL || '').replace(/[^A-Za-z0-9._-]/g, '');
  const models = own ? [own].concat(GEM_BOOK_MODELS.filter(function (m) { return m !== own; })) : GEM_BOOK_MODELS.slice();
  let last = 'gemini_failed', mi = 0;
  for (let attempt = 0; attempt < (o.attempts || 6); attempt++) {
    let r, j = null, ctl = null, tm = null;
    if (o.until) { const left = o.until - Date.now(); if (left < 800) throw new Error('gemini_slow'); ctl = new AbortController(); tm = setTimeout(function () { ctl.abort(); }, left); }
    try {
      r = await fetch(base + '/models/' + models[mi] + ':generateContent', { method: 'POST', signal: ctl ? ctl.signal : undefined,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GP_GEMINI_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: o.prompt || gemPrompt(lang, piece) }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: name } } } } }) });
      try { j = await r.json(); } catch (e) { /* below */ }
    } catch (e) { if (tm) clearTimeout(tm); if (o.until) throw new Error('gemini_slow'); last = 'gemini_network'; await gemWait_(attempt); continue; }
    if (tm) clearTimeout(tm);
    if (r.status === 401 || r.status === 403) throw new Error('gemini_key');
    if (r.status === 404) { if (mi + 1 >= models.length) throw new Error('gemini_no_model'); mi++; continue; }   // that model is gone: the next one
    if (r.status === 429 || r.status >= 500) { last = 'gemini_' + r.status; if (o.until) { if (mi + 1 < models.length) { mi++; continue; } throw new Error(last); } await gemWait_(attempt); continue; }
    if (!r.ok) throw new Error('gemini_' + r.status + (j && j.error && j.error.message ? ': ' + String(j.error.message).replace(/key=[^&\s]+/g, 'key=…').slice(0, 160) : ''));
    const parts = (j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    let d = null; parts.forEach(function (p) { const x = p && (p.inlineData || p.inline_data); if (!d && x && x.data) d = x; });
    if (!d) { last = 'gemini_no_audio'; continue; }
    let buf = Buffer.from(String(d.data), 'base64'), rate = 24000;
    if (buf.toString('latin1', 0, 4) === 'RIFF') { rate = buf.readUInt32LE(24); buf = buf.subarray(44); }
    else { const m = /rate=(\d{4,6})/.exec(String(d.mimeType || d.mime_type || '')); if (m) rate = Number(m[1]); }
    if (buf.length < (o.min || 2000)) { last = 'gemini_short'; continue; }
    buf = gemTrimTail(buf, rate);
    if (buf.length < (o.min || 2000)) { last = 'gemini_short'; continue; }
    return { pcm: buf, rate: rate };
  }
  throw new Error(last);
}
/* Gemini's speech sometimes ends with a burst of full-volume static after the last word (about 0.2 s; every word of
   Learn Khmer had it). It is told from speech by being loud, clipped and noise-like all at once: cut there, fade the end. */
export function gemTrimTail(pcm, rate) {
  const n = pcm.length >> 1, w = Math.round((rate || 24000) * 0.02), nw = Math.floor(n / w);
  if (nw < 8) return pcm;
  const st = function (i) { let e = 0, z = 0, pk = 0, prev = 0; for (let k = i * w; k < (i + 1) * w; k++) { const v = pcm.readInt16LE(k * 2), a = v < 0 ? -v : v; e += v * v; if (a > pk) pk = a; if (k > i * w && (v < 0) !== (prev < 0)) z++; prev = v; } return { rms: Math.sqrt(e / w), zc: z / w, pk: pk }; };
  const first = Math.max(0, nw - 40);   // the last 0.8 s
  let i = nw - 1, skip = 0, loud = 0, clip = false;
  while (i >= first && skip < 3 && st(i).zc < 0.16) { i--; skip++; }   // the burst's own dying away
  let cut = -1;
  for (; i >= first; i--) { const x = st(i); if (x.zc < 0.16) break; if (x.rms > 9000 && x.zc >= 0.2) loud++; if (x.pk >= 30000) clip = true; cut = i; }
  if (cut < 0 || loud < 3 || !clip) return pcm;
  const out = Buffer.from(pcm.subarray(0, cut * w * 2)), f = Math.min(cut * w, Math.round(w * 0.6));
  for (let k = 0; k < f; k++) { const at = (cut * w - 1 - k) * 2; out.writeInt16LE(Math.round(out.readInt16LE(at) * k / f), at); }
  return out;
}
export async function pcmToMp3(pcms, rate) {
  const lame = await import('@breezystack/lamejs');
  const Enc = lame.Mp3Encoder || (lame.default && lame.default.Mp3Encoder);
  const enc = new Enc(1, rate, 48), out = [];
  const gap = new Int16Array(Math.round(rate * 0.7));
  pcms.forEach(function (b, i) {
    const n = b.length >> 1, ab = new ArrayBuffer(n * 2); new Uint8Array(ab).set(b.subarray(0, n * 2)); const s = new Int16Array(ab);
    for (let k = 0; k < s.length; k += 1152 * 20) { const m = enc.encodeBuffer(s.subarray(k, k + 1152 * 20)); if (m.length) out.push(Buffer.from(m)); }
    if (i < pcms.length - 1) { const m = enc.encodeBuffer(gap); if (m.length) out.push(Buffer.from(m)); }
  });
  const f = enc.flush(); if (f.length) out.push(Buffer.from(f));
  return new Uint8Array(Buffer.concat(out));
}
async function synthGem_(lang, voice, text) {
  if (!geminiConfigured()) throw new Error('not_set_up');
  const name = voice.slice(7).replace(/[^A-Za-z]/g, '') || 'Kore';
  const pieces = gemPieces(text), pcms = [];
  let rate = 24000;
  for (const p of pieces) { const r = await gemSay_(lang, name, p); rate = r.rate; pcms.push(r.pcm); }
  return pcmToMp3(pcms, rate);
}

/* one word or short phrase in a Gemini voice. `ms`: answer within that long or throw (audio.js has about ten seconds);
   without it, the patient way (the background recorder). */
export async function synthWord(lang, voice, text, ms) {
  if (!geminiConfigured()) throw new Error('not_set_up');
  const name = String(voice || '').slice(7).replace(/[^A-Za-z]/g, '') || 'Kore';
  const r = await gemSay_(lang, name, text, ms ? { prompt: gemWordPrompt(lang, text), attempts: 3, until: Date.now() + ms, min: 600 } : { prompt: gemWordPrompt(lang, text), attempts: 4, min: 600 });
  return pcmToMp3([r.pcm], r.rate);
}

/* ==================== The books' words, read on the server ====================
   Moved here from scripts/record-library-audio.mjs, so the background recorder reads them the same way. The three
   files ride along with the functions (netlify.toml included_files). */
export function loadLibrary(root) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const roots = root ? [root] : [path.join(here, '../..'), process.cwd(), here];
  let last = null;
  for (const r of roots) {
    try {
      const C = {}; vm.createContext(C);
      for (const f of ['public/km.js', 'public/library.js', 'public/library-km.js']) vm.runInContext(fs.readFileSync(path.join(r, f), 'utf8'), C);
      vm.runInContext('this.__L=GP_LIBRARY; this.__K=GP_LIBRARY_KM; this.__BK=BUILTIN_KM;', C);
      return { books: C.__L.books, km: C.__K, labels: C.__BK };
    } catch (e) { last = e; }
  }
  throw last || new Error('no_library');
}
/* What each screen says — the reader's own order and words (libReaderHtml_), a blank line between parts so the voice pauses. */
export function stepTexts(b, lang, lib) {
  const K = lang === 'km' ? lib.km[b.id] : null;
  if (lang === 'km' && !K) throw new Error('no Khmer for ' + b.id);
  const tt = (x) => (lang === 'km' ? (lib.labels[x] || x) : x);
  const fm = (x, o) => tt(x).replace(/\{(\w+)\}/g, (m, k) => o[k]);
  const T = K ? { vibe: K.vibe, bigIdea: K.bigIdea, tryThis: K.tryThis, forUs: K.forUs, oneLine: K.oneLine,
    insights: b.insights.map((x, i) => ({ title: (K.insights[i] || {}).title || x.title, body: (K.insights[i] || {}).body || x.body })) } : b;
  const n = b.insights.length, out = [];
  out.push([tt('Intro'), ((K && K.title) || b.title) + ' — ' + ((K && K.author) || b.author), T.vibe, T.bigIdea].join('\n\n'));
  T.insights.forEach((x, i) => out.push([fm('Key idea {n} of {m}', { n: i + 1, m: n }), x.title, x.body].join('\n\n')));
  out.push([tt('Final summary'), tt('In one line') + ': ' + T.oneLine, tt('Try this week'), ...T.tryThis, tt('For us at YWAM GP'), T.forUs].join('\n\n'));
  return out;
}
export function libraryWork(langs, only, lib) {
  lib = lib || loadLibrary();
  const out = [];
  langs.forEach(function (lang) {
    lib.books.forEach(function (b) {
      if (only && only.indexOf(b.id) === -1) return;
      if (lang === 'km' && !lib.km[b.id]) return;
      out.push({ lang: lang, id: b.id, steps: stepTexts(b, lang, lib) });
    });
  });
  return out;
}

/* ==================== Recording the whole Library in the background ====================
   One job at a time, in the gp-audio store: 'job' = {id, state running|stopped|done|failed, langs, voices, queue
   [{lang, book}], pos, made, failed [{lang, book, err}], screens, by, byName, started, last, err, lease}. The
   background function (library-audio-background.js) works through the queue for BOOK_RUN_MS, then asks itself to carry
   on; the hourly reminders ask again when a run has gone quiet. The lease stops two runs working at once. */
export const BOOK_RUN_MS = 11 * 60 * 1000;
export async function readJob(st) { const v = await (st || audioStore()).get('job', { type: 'json' }); return v && typeof v === 'object' ? v : null; }
export async function kickBookJob(kind, id) {
  const base = String(process.env.URL || process.env.DEPLOY_URL || '').replace(/\/$/, '');
  if (!/^https?:\/\//.test(base)) return false;
  try {
    const ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 2500);
    await globalThis.fetch(base + '/.netlify/functions/library-audio-background', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: kind, id: id }), signal: ctl.signal });
    clearTimeout(tm);
  } catch (e) { /* it took it, or the hourly nudge will */ }
  return true;
}
/* How long the recording waits when Gemini says "too many requests" (429) after its own retries: an hour, after which the
   hourly reminders ask it to carry on (bookJobNudge_). Dec 2026: the free tier's daily limit for speech left it asking and
   failing ~3,000 times a day and skipping every book. */
export const BOOK_LIMIT_WAIT_MS = 55 * 60 * 1000;
export async function runBookJob(id, o) {
  o = o || {};
  const st = o.store || audioStore(), started = Date.now(), stopAt = started + (o.runMs || BOOK_RUN_MS);
  let job = await readJob(st);
  if (!job || job.id !== id || job.state !== 'running') return { ok: false, err: 'not_running' };
  const me = crypto.randomBytes(8).toString('hex');
  if (job.lease && job.lease.until > Date.now() && job.lease.by !== me) return { ok: false, err: 'busy' };
  if (job.waitUntil && Date.parse(job.waitUntil) > Date.now() && !o.force) return { ok: true, waiting: job.waitUntil };
  job.lease = { by: me, until: Date.now() + 14 * 60 * 1000 }; job.last = new Date().toISOString();
  await st.setJSON('job', job);
  const lib = loadLibrary(o.root);
  const all = libraryWork(job.langs, null, lib), work = {};
  all.forEach(function (w) { work[w.lang + '|' + w.id] = w; });
  if (!Array.isArray(job.queue)) {   // the first run lists the work: every book in each language asked for
    job.queue = all.map(function (w) { return { lang: w.lang, book: w.id }; });
    job.screens = all.reduce(function (n, w) { return n + w.steps.length; }, 0);
    job.chars = all.reduce(function (n, w) { return n + w.steps.reduce(function (a, x) { return a + x.length; }, 0); }, 0);
    job.pos = 0; job.pv = GEM_PROMPT_V; await st.setJSON('job', job);
  }
  if ((job.pv || 1) !== GEM_PROMPT_V) {   // listed before the way of asking changed: go round again — pages still right are skipped
    job.pos = 0; job.pv = GEM_PROMPT_V; await st.setJSON('job', job);
  }
  const par = Math.max(1, Math.min(12, Number(process.env.GP_BOOK_AUDIO_PAR) || 8));
  while (job.pos < job.queue.length) {
    const fresh = await readJob(st);   // stopped from the Admin page?
    if (!fresh || fresh.id !== id || fresh.state !== 'running') return { ok: true, stopped: true };
    job = Object.assign(fresh, { lease: job.lease });
    if (Date.now() > stopAt) break;
    const q = job.queue[job.pos], w = work[q.lang + '|' + q.book];
    if (job.waitUntil) { delete job.waitUntil; if (job.err === 'limit') job.err = ''; }
    let r = { complete: true, made: 0 };
    if (w) {
      try { r = await recordBook(st, q.lang, job.voices[q.lang], w, false, par, stopAt); }
      catch (e) {
        const m = String(e && e.message || e).slice(0, 200);
        if (m === 'gemini_key' || m === 'not_set_up' || m === 'azure_key') { job.state = 'failed'; job.err = m; job.lease = null; await st.setJSON('job', job); return { ok: false, err: m }; }
        if (m === 'gemini_429') {   // Gemini's limit for now (or for the day): the book isn't skipped — the job waits and tries again in an hour
          job.waitUntil = new Date(Date.now() + BOOK_LIMIT_WAIT_MS).toISOString(); job.err = 'limit'; job.lease = null;
          job.last = new Date().toISOString(); await st.setJSON('job', job);
          return { ok: true, waiting: job.waitUntil };
        }
        job.failed = (job.failed || []).concat([{ lang: q.lang, book: q.book, err: m }]).slice(-80);
        r = { complete: true, made: 0 };
      }
    }
    job.made = (job.made || 0) + (r.made || 0);
    if (r.complete) job.pos++;
    job.last = new Date().toISOString();
    await st.setJSON('job', job);
    if (!r.complete) break;   // time ran out half way through a book: the next run carries on from there
  }
  if (job.pos >= job.queue.length) { job.state = 'done'; job.lease = null; job.finished = new Date().toISOString(); await st.setJSON('job', job); return { ok: true, done: true }; }
  job.lease = null; await st.setJSON('job', job);
  if (!o.noKick) await kickBookJob('book', id);
  return { ok: true, more: true };
}
/* The sample: one book's first screen in each language, to hear the voices before recording everything. */
export async function runBookSample(id, o) {
  o = o || {};
  const st = o.store || audioStore();
  const sm = await st.get('sample', { type: 'json' });
  if (!sm || sm.id !== id || sm.state !== 'making') return { ok: false };
  const lib = loadLibrary(o.root), b = lib.books.filter(function (x) { return x.id === sm.book; })[0] || lib.books[0];
  const files = {}, errs = {};
  await Promise.all(['en', 'km'].map(async function (lang) {
    try {
      const text = stepTexts(b, lang, lib)[sm.step || 0];
      const mp3 = await synthesize(lang, sm.voices[lang], text);
      await st.set('sample/' + lang, mp3);
      files[lang] = { v: hashOf(sm.voices[lang], text).slice(0, 10), bytes: mp3.length, voice: voiceName(sm.voices[lang]) };
    } catch (e) { errs[lang] = String(e && e.message || e).slice(0, 200); }
  }));
  const cur = await st.get('sample', { type: 'json' });
  if (!cur || cur.id !== id) return { ok: false };
  cur.state = Object.keys(files).length ? 'ready' : 'failed'; cur.files = files; cur.errs = errs; cur.done = new Date().toISOString();
  await st.setJSON('sample', cur);
  return { ok: true, files: files, errs: errs };
}
