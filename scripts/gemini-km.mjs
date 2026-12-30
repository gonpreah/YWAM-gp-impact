#!/usr/bin/env node
/* Run the app's unreviewed Khmer (PENDING_KM in public/km.js) through Google's Gemini again — Uriah, Nov 2026:
   "run all of the Khmer through Gemini … I think Gemini will be a little bit better".

   Run it on your own computer, with your own key — the key never goes in the repo, the chat or a commit:
     GEMINI_API_KEY=… node scripts/gemini-km.mjs --list-models   # which models your key can use
     GEMINI_API_KEY=… node scripts/gemini-km.mjs --dry-run       # how many strings, how many calls — nothing is sent
     GEMINI_API_KEY=… node scripts/gemini-km.mjs                 # translate; answers go to km-gemini.json as they come
     node scripts/gemini-km.mjs --apply                          # write km-gemini.json's Khmer into PENDING_KM
   Options: --model <name> (or GEMINI_MODEL; default below), --limit <n> (only the first n strings), --batch <n> (strings
   per call, 40), --redo (translate again strings already in km-gemini.json).

   What it keeps to:
   - REVIEWED_KM (read by native speakers) is never touched, and is sent to Gemini as the glossary, so the names of
     ministries, departments and metrics stay the reviewed ones.
   - Everything Gemini writes goes into PENDING_KM — still "not yet reviewed" until a native speaker reads it.
   - An answer is refused (the old draft stays) if its {placeholders} differ from the English, or it has no Khmer in it.
   - It stops and resumes: km-gemini.json keeps every answer, so a second run sends only what is left.
   Only the app's own words are sent (button labels, sentences on screen) — no names, no data about anyone.
   After --apply: node scripts/build-km-notes.mjs, node tests/test-khmer.mjs, then commit public/km.js. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { houseOk } from '../netlify/functions/km-gemini-lib.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KM = path.join(ROOT, 'public', 'km.js');
const OUT = path.join(ROOT, 'km-gemini.json');
const args = process.argv.slice(2);
const flag = (n) => args.includes('--' + n);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i > -1 && args[i + 1] ? args[i + 1] : d; };
const KEY = process.env.GEMINI_API_KEY || '';
const MODEL = opt('model', process.env.GEMINI_MODEL || 'gemini-2.5-pro');
const BATCH = Math.max(1, Math.min(100, Number(opt('batch', 40)) || 40));
const LIMIT = Number(opt('limit', 0)) || 0;
const API = 'https://generativelanguage.googleapis.com/v1beta';

function loadKm() {
  const box = {}; vm.createContext(box);
  vm.runInContext(fs.readFileSync(KM, 'utf8') + '\n;this.__r = REVIEWED_KM; this.__p = PENDING_KM;', box);
  return { reviewed: box.__r, pending: box.__p };
}
const slots = (s) => (String(s).match(/\{[a-zA-Z0-9_]+\}/g) || []).sort().join(',');
const hasKhmer = (s) => /[ក-៿]/.test(String(s));
const readOut = () => { try { return JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (e) { return {}; } };

if (flag('apply')) {
  const got = readOut(), src = fs.readFileSync(KM, 'utf8'), from = src.indexOf('var PENDING_KM = {');
  if (from < 0) { console.error('PENDING_KM not found in km.js'); process.exit(1); }
  const { reviewed, pending } = loadKm(), after = src.indexOf('var REVIEWED_KM', from), to = Math.min(...[after, src.indexOf('var BUILTIN_KM', from), src.length].filter((x) => x > from));
  const lit = (x) => vm.runInNewContext('(' + x + ')'), S = '"(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\'';
  let n = 0, skipped = 0;   // each pair where it stands, so the file keeps its shape and only the Khmer changes
  const part = src.slice(from, to).replace(new RegExp('(' + S + ')(\\s*:\\s*)(' + S + ')', 'g'), (all, k, mid, v) => {
    const en = lit(k), r = got[en]; if (!r || pending[en] !== lit(v)) return all;
    if (en in reviewed || !r.km || !hasKhmer(r.km) || slots(r.km) !== slots(en) || !houseOk(r.km, pending[en])) { skipped++; return all; }
    if (r.km === pending[en]) return all; n++; return k + mid + JSON.stringify(r.km);
  });
  fs.writeFileSync(KM, src.slice(0, from) + part + src.slice(to));
  console.log('PENDING_KM: ' + n + ' strings now Gemini’s, ' + skipped + ' left as they were. REVIEWED_KM untouched.');
  console.log('Next: node scripts/build-km-notes.mjs && node tests/test-khmer.mjs, then commit public/km.js.');
  process.exit(0);
}

if (!KEY && !flag('dry-run')) { console.error('Set GEMINI_API_KEY in this terminal first (from aistudio.google.com → Get API key).'); process.exit(1); }

async function gemini(pathPart, body) {
  const r = await fetch(API + pathPart, { method: body ? 'POST' : 'GET', headers: { 'x-goog-api-key': KEY, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
  return j;
}

if (flag('list-models')) {
  const j = await gemini('/models?pageSize=200');
  (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .forEach((m) => console.log(m.name.replace('models/', '') + '  —  ' + (m.displayName || '')));
  process.exit(0);
}

const { reviewed, pending } = loadKm();
const done = flag('redo') ? {} : readOut();
let todo = Object.keys(pending).filter((en) => !(en in reviewed) && !(en in done));
if (LIMIT) todo = todo.slice(0, LIMIT);
const calls = Math.ceil(todo.length / BATCH);
console.log(todo.length + ' strings to translate in ' + calls + ' calls of up to ' + BATCH + ' (model ' + MODEL + '). ' +
  Object.keys(done).length + ' already in km-gemini.json.');
if (flag('dry-run') || !todo.length) process.exit(0);

const glossary = Object.entries(reviewed).filter(([en, km]) => en.length <= 60 && km).map(([en, km]) => en + ' = ' + km).join('\n');
const RULES = [
  'You translate the words of a mobile app used by the Cambodian staff of YWAM GP (កូនព្រះ), a Christian mission base in Cambodia, from English into Khmer.',
  'Write natural, plain, spoken Khmer that a young Cambodian staff member reads easily — warm and simple, not stiff or bureaucratic.',
  'Use the glossary below exactly for any word it contains: it was checked by native Khmer speakers. "ministry" (a team’s work) is កិច្ចការបម្រើ.',
  'Keep every {placeholder} exactly as written, in a place that reads naturally in Khmer. Keep emoji, numbers, $, %, and these names as they are: YWAM GP, YWAM, GP Media, GP Education, GPDTS, DTS, DBS, BCS, SMS, SOMD, YDC, Facebook, Instagram, YouTube, TikTok, Google, Netlify.',
  'A name that is "GP <something>" puts the Khmer word first (កម្មវិធី GP, បណ្ណាល័យ GP). Never write a bare "GP" for YWAM GP.',
  'Short labels (buttons, tabs, one or two words) must stay short. A key starting "Tab: " is a tab label with very little room: translate only what follows, as short as possible.',
  'Bible references stay as references; do not add Bible text.',
  'Answer only with a JSON object mapping each English string, exactly as given, to its Khmer.',
].join('\n');

let ok = 0, bad = 0;
for (let b = 0; b < todo.length; b += BATCH) {
  const part = todo.slice(b, b + BATCH);
  const prompt = RULES + '\n\nGLOSSARY (English = Khmer):\n' + glossary + '\n\nTranslate these strings (a JSON array):\n' + JSON.stringify(part);
  let ans = null;
  for (let tries = 0; tries < 3 && !ans; tries++) {
    try {
      const j = await gemini('/models/' + encodeURIComponent(MODEL) + ':generateContent', {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } });
      const text = (((j.candidates || [])[0] || {}).content || {}).parts?.map((p) => p.text || '').join('') || '';
      ans = JSON.parse(text);
    } catch (e) {
      console.warn('  call ' + (b / BATCH + 1) + ' try ' + (tries + 1) + ' failed: ' + e.message);
      await new Promise((r) => setTimeout(r, 4000 * (tries + 1)));
    }
  }
  if (!ans) { console.warn('  skipped ' + part.length + ' strings; run again later to retry them'); continue; }
  for (const en of part) {
    const km = typeof ans[en] === 'string' ? ans[en].trim() : '';
    if (km && hasKhmer(km) && slots(km) === slots(en)) { done[en] = { km: km, old: pending[en], model: MODEL }; ok++; }
    else bad++;
  }
  fs.writeFileSync(OUT, JSON.stringify(done, null, 1));
  console.log('  ' + Math.min(b + BATCH, todo.length) + ' / ' + todo.length + ' (kept ' + ok + ', refused ' + bad + ')');
}
console.log('Done: ' + ok + ' new drafts in km-gemini.json, ' + bad + ' refused (their old draft stays). Look through a few, then run with --apply.');
