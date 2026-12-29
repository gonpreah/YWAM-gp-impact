/* ==================== The app's unreviewed Khmer, written again by Gemini — on the server ====================
   Dec 2026, Uriah: "retranslate the app with Gemini … the one that did the audio". The same idea as
   scripts/gemini-km.mjs, but run here, with the base's own Gemini key (GP_GEMINI_KEY in Netlify — never in the repo or
   a chat), the way the Library's recordings are made.

   One job, once (KM_GEM_RUN names it; raise the number to run it again). The hourly reminders ask the background
   function to start it or carry on (kickKmGemini); each run works for about eleven minutes and asks itself to go on.
   - Only PENDING_KM is sent: the app's own words on screen. No names, no data about anyone.
   - REVIEWED_KM (read by native speakers) is never translated again; it goes along as the glossary.
   - An answer is kept only if it has Khmer in it and exactly the English's {placeholders}.
   - Nothing here changes what phones show. The answers wait in the 'gp-audio' store (key kmgem/out) and are read
     back through km-gemini.js; a developer then writes them into PENDING_KM (scripts/gemini-km.mjs --apply). They are
     still "not yet reviewed" after that. */
import { getStore } from '@netlify/blobs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const KM_GEM_RUN = 2;   // 2 (29 Dec 2026): what PENDING_KM gained since, and the newer screens' own {en, km} words (inlinePairs)
export const KM_GEM_RUN_MS = 11 * 60 * 1000;
const KM_GEM_BATCH = 40, KM_GEM_PAR = 3, KM_GEM_LIMIT_WAIT_MS = 25 * 60 * 1000;
/* strongest first; one the key can't use (404), or is over its limit on (429), gives way to the next */
const KM_GEM_MODELS = ['gemini-pro-latest', 'gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'];

export function kmGemStore() { return getStore({ name: 'gp-audio', consistency: 'strong' }); }
const slots_ = (s) => (String(s).match(/\{[a-zA-Z0-9_]+\}/g) || []).sort().join(',');
const hasKhmer_ = (s) => /[ក-៿]/.test(String(s));

export function loadKm(root) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const roots = root ? [root] : [path.join(here, '../..'), process.cwd(), here];
  let last = null;
  for (const r of roots) {
    try {
      const C = {}; vm.createContext(C);
      vm.runInContext(fs.readFileSync(path.join(r, 'public/km.js'), 'utf8') + '\n;this.__r = REVIEWED_KM; this.__p = PENDING_KM;', C);
      return { reviewed: C.__r, pending: C.__p };
    } catch (e) { last = e; }
  }
  throw last || new Error('no_km');
}

/* The newer screens keep their words beside the code as {en:'…', km:'…'}: every such pair in the pages' files, by its English.
   Scripts/apply-km-inline.mjs writes the answers back with the same finder, so the two can't disagree. */
export const KM_INLINE_RE = /\ben\s*:\s*('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")(\s*,\s*km\s*:\s*)('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")(?!\s*\+)/g;
export function inlineFiles(root) {
  const d = path.join(root, 'public/teams');
  return fs.readdirSync(d).filter((f) => f.endsWith('.js')).sort().map((f) => 'public/teams/' + f)
    .concat(['public/jobs.js', 'public/portal.html', 'netlify/functions/api.js']).filter((f) => fs.existsSync(path.join(root, f)));
}
export const litOf = (s) => vm.runInNewContext('(' + s + ')');
export function inlinePairs(root) {   // {English: its Khmer now}
  const out = {};
  inlineFiles(root).forEach((f) => { for (const m of fs.readFileSync(path.join(root, f), 'utf8').matchAll(KM_INLINE_RE)) { const en = litOf(m[1]), km = litOf(m[3]); if (en.trim() && hasKhmer_(km) && !(en in out)) out[en] = km; } });
  return out;
}
function rootOf_(root) {
  if (root) return root;
  const here = path.dirname(fileURLToPath(import.meta.url));
  return [path.join(here, '../..'), process.cwd(), here].find((r) => fs.existsSync(path.join(r, 'public/km.js'))) || process.cwd();
}

/* The team's settled words. An answer that drops one its draft had is refused, and asked for again (Dec 2026: the first run turned the
   Advisory Board into a governing board, and rocks into three different things). */
export const KM_HOUSE = [['Campus Director', 'ប្រធានសាខា'], ['campus (our base)', 'មូលដ្ឋាន'], ['director (of a campus or a department)', 'នាយក'], ['department', 'នាយកដ្ឋាន'], ['Advisory Board', 'ក្រុមប្រឹក្សាយោបល់'], ['rock / rocks (a quarter’s priority)', 'ថ្មធំ'], ['scorecard', 'តារាងពិន្ទុ'], ['on track', 'ដើរតាមផែនការ'],
  ['off track', 'មិនដើរតាមផែនការ'], ['mentor', 'អ្នកណែនាំ'], ['Finances office', 'ការិយាល័យហិរញ្ញវត្ថុ'], ['ministry (a team’s work)', 'កិច្ចការបម្រើ']];
export function houseOk(v, draft) { return !(/ប្រឹក្សាភិបាល/.test(String(v || '')) && !/ប្រឹក្សាភិបាល/.test(String(draft || ''))) && KM_HOUSE.every((h) => { const w = h[1].replace(/^ក្រុម/, ''); return !String(draft || '').includes(w) || String(v || '').includes(w); }); }

const RULES = [
  'You translate the words of a mobile app used by the Cambodian staff of YWAM GP (កូនព្រះ), a Christian mission base in Cambodia, from English into Khmer.',
  'Write natural, plain, spoken Khmer that a young Cambodian staff member reads easily — warm and simple, not stiff or bureaucratic.',
  'Use the glossary below exactly for any word it contains: it was checked by native Khmer speakers. "ministry" (a team’s work) is កិច្ចការបម្រើ.',
  'Always use the team’s own words: ' + KM_HOUSE.map((h) => h[0] + ' = ' + h[1]).join('; ') + '.',
  'Keep every {placeholder} exactly as written, in a place that reads naturally in Khmer. Keep emoji, numbers, $, %, and these names as they are: YWAM GP, YWAM, GP Media, GP Education, GPDTS, DTS, DBS, BCS, SMS, SOMD, YDC, Facebook, Instagram, YouTube, TikTok, Google, Netlify.',
  'A name that is "GP <something>" puts the Khmer word first (កម្មវិធី GP, បណ្ណាល័យ GP). Never write a bare "GP" for YWAM GP.',
  'Short labels (buttons, tabs, one or two words) must stay short. A key starting "Tab: " is a tab label with very little room: translate only what follows, as short as possible.',
  'Keep any HTML tags exactly as they are. A line about faith, a test or a job keeps its full meaning.',
  'Bible references stay as references; do not add Bible text.',
  'Answer only with a JSON array of the Khmer strings, in the same order and of the same length as the array you were given.',
].join('\n');

function models_() {
  const own = String(process.env.GP_GEMINI_KM_MODEL || '').replace(/[^A-Za-z0-9._-]/g, '');
  return own ? [own].concat(KM_GEM_MODELS.filter((m) => m !== own)) : KM_GEM_MODELS.slice();
}
/* One batch → {ok, list, model} | {ok:false, err: 'limit' | 'bad_key' | 'error'}. `dead` remembers models this key can't use. */
async function askBatch_(part, glossary, dead) {
  const base = String(process.env.GP_GEMINI_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
  const prompt = RULES + '\n\nGLOSSARY (English = Khmer):\n' + glossary + '\n\nTranslate these strings (a JSON array of ' + part.length + '):\n' + JSON.stringify(part);
  let limited = false;
  for (const model of models_()) {
    if (dead[model]) continue;
    for (let tries = 0; tries < 2; tries++) {
      let r = null;
      try {
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 120000);
        r = await globalThis.fetch(base + '/models/' + encodeURIComponent(model) + ':generateContent', { method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GP_GEMINI_KEY },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } }),
          signal: ctl.signal });
        clearTimeout(tm);
      } catch (e) { continue; }
      if (r.status === 401 || r.status === 403) return { ok: false, err: 'bad_key' };
      if (r.status === 404 || r.status === 400) { dead[model] = 1; break; }
      if (r.status === 429) { limited = true; dead[model] = 1; break; }   // over its limit for now: the next model, this run
      if (!r.ok) { await new Promise((ok) => setTimeout(ok, Number(process.env.GP_GEMINI_WAIT_MS || 3000))); continue; }
      try {
        const j = await r.json();
        const text = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((p) => (p && !p.thought && p.text) || '').join('');
        const list = JSON.parse(text);
        if (Array.isArray(list) && list.length === part.length) return { ok: true, list: list, model: model };
      } catch (e) { /* not what was asked for: once more, then the next model */ }
    }
  }
  return { ok: false, err: limited ? 'limit' : 'error' };
}

export async function readKmJob(st) { const v = await (st || kmGemStore()).get('kmgem/job', { type: 'json' }); return v && typeof v === 'object' ? v : null; }
export async function readKmOut(st) { const v = await (st || kmGemStore()).get('kmgem/out', { type: 'json' }); return v && typeof v === 'object' ? v : {}; }

/* Ask the background function to start or carry on. Never throws. */
export async function kickKmGemini() {
  const base = String(process.env.URL || process.env.DEPLOY_URL || '').replace(/\/$/, '');
  if (!/^https?:\/\//.test(base)) return false;
  try {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 2500);
    await globalThis.fetch(base + '/.netlify/functions/km-gemini-background', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}', signal: ctl.signal });
    clearTimeout(tm);
  } catch (e) { /* it took it, or the next hour will */ }
  return true;
}
/* The hourly reminders call this: start the job if it never ran, or carry on one that has gone quiet. */
export async function kmGeminiNudge() {
  if (!process.env.GP_GEMINI_KEY) return false;
  const job = await readKmJob();
  if (job && job.run === KM_GEM_RUN) {
    if (job.state !== 'running') return false;
    if (job.waitUntil && Date.parse(job.waitUntil) > Date.now()) return false;
    if (job.lease && job.lease.until > Date.now()) return false;
  }
  return kickKmGemini();
}

export async function runKmGemini(o) {
  o = o || {};
  if (!process.env.GP_GEMINI_KEY) return { ok: false, err: 'not_set_up' };
  const st = o.store || kmGemStore(), stopAt = Date.now() + (o.runMs || KM_GEM_RUN_MS);
  let job = await readKmJob(st);
  if (!job || job.run !== KM_GEM_RUN) job = { run: KM_GEM_RUN, state: 'running', started: new Date().toISOString(), refused: 0, models: {} };
  if (job.state !== 'running') return { ok: true, state: job.state };
  const me = crypto.randomBytes(8).toString('hex');
  if (job.lease && job.lease.until > Date.now()) return { ok: false, err: 'busy' };
  if (job.waitUntil && Date.parse(job.waitUntil) > Date.now() && !o.force) return { ok: true, waiting: job.waitUntil };
  job.lease = { by: me, until: Date.now() + 14 * 60 * 1000 }; job.last = new Date().toISOString(); job.waitUntil = ''; job.err = '';
  await st.setJSON('kmgem/job', job);

  const km = loadKm(o.root), out = await readKmOut(st);
  let inline = {}; try { inline = inlinePairs(rootOf_(o.root)); } catch (e) { /* only the page files are missing: km.js is still done */ }
  const all = Array.from(new Set(Object.keys(km.pending).concat(Object.keys(inline)))).filter((en) => !(en in km.reviewed));
  const tried = job.tried || {};   // refused once: not asked again in this job
  const draft = Object.assign({}, inline, km.pending), good = (en) => (en in out) && houseOk(out[en].km, draft[en]);
  let todo = all.filter((en) => !good(en) && !tried[en]);
  job.total = all.length;
  const glossary = Object.entries(km.reviewed).filter(([en, v]) => en.length <= 60 && v).map(([en, v]) => en + ' = ' + v).join('\n');
  const dead = {}, per = o.batch || KM_GEM_BATCH, par = o.par || KM_GEM_PAR;
  let stop = '';
  while (todo.length && Date.now() < stopAt && !stop) {
    const round = [];
    for (let i = 0; i < par && todo.length; i++) round.push(todo.splice(0, per));
    const got = await Promise.all(round.map((part) => askBatch_(part, glossary, dead)));
    if (!got.some((g) => g.ok) && !got.some((g) => g.err === 'bad_key')) stop = 'limit';   // nothing came back at all: wait, never spin
    got.forEach((g, i) => {
      if (!g.ok) { if (g.err === 'bad_key' || g.err === 'limit') stop = stop === 'bad_key' ? stop : g.err; return; }
      round[i].forEach((en, k) => {
        const v = typeof g.list[k] === 'string' ? g.list[k].trim() : '';
        if (v && hasKhmer_(v) && slots_(v) === slots_(en) && houseOk(v, draft[en])) { out[en] = { km: v, model: g.model }; job.models[g.model] = (job.models[g.model] || 0) + 1; }
        else { tried[en] = 1; job.refused = (job.refused || 0) + 1; }
      });
    });
    job.done = Object.keys(out).length; job.tried = tried; job.last = new Date().toISOString();
    await st.setJSON('kmgem/out', out);
    await st.setJSON('kmgem/job', job);
    const mine = await readKmJob(st);
    if (!mine || !mine.lease || mine.lease.by !== me) return { ok: false, err: 'busy' };   // another run took over
  }
  job.lease = null;
  const left = all.filter((en) => !good(en) && !tried[en]).length;
  if (stop === 'bad_key') { job.state = 'failed'; job.err = 'gemini_key'; }
  else if (!left) { job.state = 'done'; job.finished = new Date().toISOString(); }
  else if (stop === 'limit') { job.waitUntil = new Date(Date.now() + KM_GEM_LIMIT_WAIT_MS).toISOString(); job.err = 'limit'; }
  await st.setJSON('kmgem/job', job);
  if (job.state === 'running' && !job.waitUntil && !o.noKick) await kickKmGemini();
  return { ok: true, state: job.state, done: job.done || 0, total: job.total, left: left, err: job.err || '' };
}
