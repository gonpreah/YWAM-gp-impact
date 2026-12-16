/* The app's unreviewed Khmer written again by Gemini, on the server (km-gemini-lib.js, km-gemini-background.js,
   km-gemini.js), with Google's Gemini stood in. Only PENDING_KM is sent and never a string a native speaker has read;
   the key goes only in Gemini's header; an answer without Khmer or with other {placeholders} is refused and not asked
   again; a busy Gemini is waited for and never spun on; a refused key stops it; two runs never work at once; a finished
   job doesn't run again; the hourly nudge starts it; the status page reads only. */
import { tmpDir, REPO } from './env.mjs';
import fs from 'node:fs';

const TMP = tmpDir('km-gemini');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const stores={};
export function getStore(o){
  const name=(typeof o==='string') ? o : o.name;
  const mem=stores[name]||(stores[name]=new Map());
  return {
    get: async (k,opt)=>{ if(!mem.has(k)) return null; const v=mem.get(k); if(opt&&opt.type==='text') return v; return JSON.parse(v); },
    set: async (k,v)=>{ mem.set(k, String(v)); },
    setJSON: async (k,v)=>{ mem.set(k, JSON.stringify(v)); },
    delete: async (k)=>{ mem.delete(k); }
  };
}
export const __stores=stores;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['km-gemini-lib.js', 'km-gemini-background.js', 'km-gemini.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);

/* a small dictionary of our own: two reviewed, seven drafts (one of them also reviewed) */
const ROOT = TMP + '/site';
fs.mkdirSync(ROOT + '/public', { recursive: true });
const REVIEWED = { 'Save': 'រក្សាទុក', 'Team': 'ក្រុម' };
const PENDING = { 'Save': 'ចាស់', 'Hello {name}': 'ចាស់ {name}', 'Open the page': 'ចាស់ ១', 'Close': 'ចាស់ ២', 'Week {n} of {total}': 'ចាស់ {n} {total}',
  'Bad slots {n}': 'ចាស់ {n}', 'No Khmer back': 'ចាស់ ៣', 'Last one': 'ចាស់ ៤' };
fs.writeFileSync(ROOT + '/public/km.js', 'var REVIEWED_KM = ' + JSON.stringify(REVIEWED) + ';\nvar PENDING_KM = ' + JSON.stringify(PENDING) + ';\nvar BUILTIN_KM = Object.assign({}, PENDING_KM, REVIEWED_KM);\n');

const gem = [], kicks = [];
let mode = 'ok';
const answer = (en) => en === 'Bad slots {n}' ? 'ខុស {x}' : en === 'No Khmer back' ? 'still English' : 'ថ្មី ' + (en.match(/\{[a-zA-Z0-9_]+\}/g) || []).join(' ') + ' ' + en.length;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (/generativelanguage\.googleapis\.com/.test(u)) {
    const body = JSON.parse(init.body), text = body.contents[0].parts[0].text;
    const list = JSON.parse(text.slice(text.lastIndexOf('):\n') + 3));
    gem.push({ url: u, headers: init.headers, text, list });
    if (mode === 'badkey') return new Response('{}', { status: 403 });
    if (mode === 'busy') return new Response('{}', { status: 429 });
    if (mode === 'down') return new Response('{}', { status: 500 });
    if (mode === 'nopro' && /gemini-pro-latest/.test(u)) return new Response('{}', { status: 404 });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ thought: true, text: 'thinking' }, { text: JSON.stringify(list.map(answer)) }] } }] }), { status: 200 });
  }
  if (/km-gemini-background/.test(u)) { kicks.push(u); return new Response('', { status: 202 }); }
  return realFetch(url, init);
};
process.env.URL = 'https://site.test'; process.env.GP_GEMINI_WAIT_MS = '1';
delete process.env.GP_GEMINI_KEY; delete process.env.GP_GEMINI_URL; delete process.env.GP_GEMINI_KM_MODEL;
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const lib = await import(TMP + '/km-gemini-lib.js');
const page = (await import(TMP + '/km-gemini.js')).default;
const bg = (await import(TMP + '/km-gemini-background.js')).default;
const mem = () => blobs.__stores['gp-audio'] || new Map();
const wipe = () => { mem().clear(); gem.length = 0; kicks.length = 0; };
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const status = async (q) => (await page(new Request('https://site.test/.netlify/functions/km-gemini' + (q || '')))).json();

/* 1. no key: nothing runs, nothing is asked */
let r = await lib.runKmGemini({ root: ROOT });
ok('without the key the job does not run', r.ok === false && r.err === 'not_set_up' && gem.length === 0);
ok('without the key the hourly nudge asks nothing', (await lib.kmGeminiNudge()) === false && kicks.length === 0);
ok('the status page says there is no job yet', (await status()).job === null);

process.env.GP_GEMINI_KEY = 'gem-secret-123';

/* 2. the hourly nudge starts it */
lib.kmGemStore();
ok('with the key the hourly nudge starts the job', (await lib.kmGeminiNudge()) === true && kicks.length === 1 && /site\.test\/\.netlify\/functions\/km-gemini-background$/.test(kicks[0]));

/* 3. a whole run */
wipe();
r = await lib.runKmGemini({ root: ROOT, batch: 3, par: 2 });
const sent = [].concat(...gem.map((g) => g.list));
ok('the run finishes', r.ok && r.state === 'done' && r.left === 0, JSON.stringify(r));
ok('every draft is sent once, in batches', sent.length === 7 && new Set(sent).size === 7 && gem.every((g) => g.list.length <= 3), sent.length);
ok('a string a native speaker has read is never sent', sent.indexOf('Save') < 0);
ok('the reviewed words go along as the glossary', gem.every((g) => g.text.indexOf('Save = រក្សាទុក') > 0 && g.text.indexOf('Team = ក្រុម') > 0));
ok('the old drafts are not sent', gem.every((g) => g.text.indexOf('ចាស់') < 0));
ok('the key goes only in the header', gem.every((g) => g.headers['x-goog-api-key'] === 'gem-secret-123' && g.url.indexOf('gem-secret') < 0 && g.text.indexOf('gem-secret') < 0));
ok('the strongest model is asked first', gem.every((g) => /models\/gemini-pro-latest:generateContent$/.test(g.url)));
const out = await lib.readKmOut();
ok('good answers are kept with their model', Object.keys(out).length === 5 && out['Hello {name}'].km.indexOf('{name}') > 0 && out['Close'].model === 'gemini-pro-latest', Object.keys(out).length);
ok('an answer with other {placeholders} is refused', !('Bad slots {n}' in out));
ok('an answer with no Khmer is refused', !('No Khmer back' in out));
ok('the "thinking" part of an answer is left out', Object.values(out).every((v) => v.km.indexOf('thinking') < 0));
let job = await lib.readKmJob();
ok('the job counts what it did', job.state === 'done' && job.total === 7 && job.done === 5 && job.refused === 2 && job.models['gemini-pro-latest'] === 5 && !job.lease && !!job.finished, JSON.stringify({ t: job.total, d: job.done, r: job.refused }));
ok('a finished job asks nobody to carry on', kicks.length === 0);
const before = gem.length;
r = await lib.runKmGemini({ root: ROOT });
ok('a finished job does not run again', r.state === 'done' && gem.length === before);
ok('the nudge leaves a finished job alone', (await lib.kmGeminiNudge()) === false && kicks.length === 0);

/* 4. the status page */
let s = await status();
ok('the status page says where it stands, without the answers', s.ok && s.job.state === 'done' && s.job.done === 5 && s.job.total === 7 && s.job.refused === 2 && !('out' in s) && !('tried' in s.job) && !('lease' in s.job));
s = await status('?out=1');
ok('with ?out=1 it gives the answers', Object.keys(s.out).length === 5 && s.out['Last one'].km.indexOf('ថ្មី') === 0);
ok('the status page never carries the key', JSON.stringify(s).indexOf('gem-secret') < 0);
const post = await page(new Request('https://site.test/.netlify/functions/km-gemini', { method: 'POST', body: '{}' }));
ok('the status page reads only', post.status === 405);

/* 5. a run that stops in time carries on where it stopped */
wipe();
r = await lib.runKmGemini({ root: ROOT, batch: 2, par: 1, runMs: 1 });
ok('a run out of time stops with work left and asks itself to carry on', r.state === 'running' && r.left > 0 && kicks.length === 1, JSON.stringify(r));
const first = [].concat(...gem.map((g) => g.list));
r = await lib.runKmGemini({ root: ROOT, batch: 50, noKick: true });
const all = [].concat(...gem.map((g) => g.list));
ok('the next run does only what is left', r.state === 'done' && all.length === 7 && new Set(all).size === 7 && first.length < 7, first.length + ' then ' + (all.length - first.length));

/* 6. two runs at once */
wipe();
await lib.kmGemStore().setJSON('kmgem/job', { run: lib.KM_GEM_RUN, state: 'running', refused: 0, models: {}, lease: { by: 'other', until: Date.now() + 60000 } });
r = await lib.runKmGemini({ root: ROOT });
ok('a second run while one works stands down', r.ok === false && r.err === 'busy' && gem.length === 0);
ok('the nudge leaves a working run alone', (await lib.kmGeminiNudge()) === false);
await lib.kmGemStore().setJSON('kmgem/job', { run: lib.KM_GEM_RUN, state: 'running', refused: 0, models: {}, lease: { by: 'other', until: Date.now() - 1000 } });
ok('the nudge carries on a run gone quiet', (await lib.kmGeminiNudge()) === true && kicks.length === 1);

/* 7. Gemini's limit: wait, never spin */
wipe(); mode = 'busy';
r = await lib.runKmGemini({ root: ROOT, batch: 3, par: 2 });
job = await lib.readKmJob();
ok('over the limit on every model: the job waits', r.state === 'running' && r.err === 'limit' && Date.parse(job.waitUntil) > Date.now() + 20 * 60 * 1000 && !job.lease, job.waitUntil);
ok('each model is tried once by each batch of the round, then no more', gem.length <= 8 && gem.length >= 4, gem.length);
ok('a waiting job asks nobody to carry on', kicks.length === 0 && (await lib.kmGeminiNudge()) === false);
ok('nothing was refused for good', !job.refused && Object.keys(job.tried || {}).length === 0);
const waited = gem.length;
r = await lib.runKmGemini({ root: ROOT });
ok('a run before the wait is over asks nothing', r.ok && !!r.waiting && gem.length === waited);
mode = 'ok';
r = await lib.runKmGemini({ root: ROOT, force: true, noKick: true });
ok('once Gemini answers again it finishes', r.state === 'done' && Object.keys(await lib.readKmOut()).length === 5);

/* 8. Gemini down altogether: the same wait */
wipe(); mode = 'down';
r = await lib.runKmGemini({ root: ROOT, batch: 50 });
job = await lib.readKmJob();
ok('nothing coming back at all: it waits and does not kick itself', r.state === 'running' && !!job.waitUntil && kicks.length === 0, r.err);

/* 9. a model the key can't use gives way to the next */
wipe(); mode = 'nopro';
r = await lib.runKmGemini({ root: ROOT, batch: 50, noKick: true });
job = await lib.readKmJob();
ok('a model that is gone gives way to the next', r.state === 'done' && job.models['gemini-flash-latest'] === 5 && !job.models['gemini-pro-latest'], JSON.stringify(job.models));
wipe(); mode = 'ok'; process.env.GP_GEMINI_KM_MODEL = 'my-model/../x';
r = await lib.runKmGemini({ root: ROOT, batch: 50, noKick: true });
ok('GP_GEMINI_KM_MODEL goes first, tidied', /models\/my-model\.\.x:generateContent$/.test(gem[0].url), gem[0].url);
delete process.env.GP_GEMINI_KM_MODEL;

/* 10. a refused key stops it */
wipe(); mode = 'badkey';
r = await lib.runKmGemini({ root: ROOT, batch: 3, par: 2 });
job = await lib.readKmJob();
ok('a refused key fails the job', r.state === 'failed' && job.err === 'gemini_key' && kicks.length === 0);
ok('a failed job is left alone by the nudge', (await lib.kmGeminiNudge()) === false);
mode = 'ok';

/* 11. the background function, and the real dictionary */
wipe();
fs.mkdirSync(TMP + '/public', { recursive: true });
fs.copyFileSync(ROOT + '/public/km.js', TMP + '/public/km.js');
const here = process.cwd(); process.chdir(TMP);
const logWas = console.log; console.log = () => {};
const res = await bg(new Request('https://site.test/.netlify/functions/km-gemini-background', { method: 'POST', body: '{}' }));
process.chdir(here); console.log = logWas;
ok('the background function runs the job', res === undefined && (await lib.readKmJob()).state === 'done');
const real = lib.loadKm(REPO);
const np = Object.keys(real.pending).length, nr = Object.keys(real.reviewed).length;
ok('the real km.js is read: both dictionaries', np > 1000 && nr > 100, np + ' drafts, ' + nr + ' reviewed');

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
