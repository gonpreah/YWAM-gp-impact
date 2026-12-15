/* The Library read aloud with Gemini's voice (Dec 2026): Admin → 🎧 Book audio (api.js adminBookAudio) and the
   background recorder (library-audio-lib.js runBookJob / runBookSample, library-audio-background.js), with Google's
   Gemini stood in. Admins only; the key goes only in Gemini's header; each screen is read in pieces of whole paragraphs
   and made into one MP3; a sample in both languages comes first; the whole Library is recorded in runs that stop in
   time and carry on where they stopped, never twice; a busy Gemini is waited for, a refused key stops it; the phones'
   index lists a book only once every page is made. */
import { tmpDir, REPO } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('book-audio');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const stores={};
export function getStore(o){
  const name=(typeof o==='string') ? o : o.name;
  const mem=stores[name]||(stores[name]=new Map());
  return {
    get: async (k,opt)=>{ if(!mem.has(k)) return null; const v=mem.get(k);
      if(opt&&opt.type==='arrayBuffer'){ const u=v instanceof Uint8Array?v:new TextEncoder().encode(v); return u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength); }
      if(opt&&opt.type==='text') return v; return JSON.parse(v); },
    set: async (k,v)=>{ mem.set(k, (v instanceof Uint8Array||v instanceof ArrayBuffer) ? new Uint8Array(v) : String(v)); },
    setJSON: async (k,v)=>{ mem.set(k, JSON.stringify(v)); },
    delete: async (k)=>{ mem.delete(k); },
    list: ()=>({ [Symbol.asyncIterator]: async function*(){ yield { blobs: [...mem.keys()].map(key=>({key})), directories: [] }; } })
  };
}
export const __stores=stores;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
/* the MP3 encoder: the real one when installed (npm install), else a stand-in that makes MP3-like frames — CI's server
   job installs nothing */
fs.mkdirSync(TMP + '/node_modules/@breezystack', { recursive: true });
if (fs.existsSync(REPO + '/node_modules/@breezystack/lamejs/package.json')) fs.symlinkSync(REPO + '/node_modules/@breezystack/lamejs', TMP + '/node_modules/@breezystack/lamejs');
else {
  fs.mkdirSync(TMP + '/node_modules/@breezystack/lamejs', { recursive: true });
  fs.writeFileSync(TMP + '/node_modules/@breezystack/lamejs/package.json', JSON.stringify({ name: '@breezystack/lamejs', type: 'module', main: 'index.js' }));
  fs.writeFileSync(TMP + '/node_modules/@breezystack/lamejs/index.js', 'export class Mp3Encoder { encodeBuffer(s){ const o=new Uint8Array(Math.ceil(s.length/8)); for(let i=0;i<o.length;i+=144){ o[i]=0xFF; if(i+1<o.length) o[i+1]=0xFB; } return o; } flush(){ return new Uint8Array([0xFF,0xFB,0,0]); } }');
}
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
fs.mkdirSync(TMP + '/public', { recursive: true });
for (const f of ['km.js', 'library.js', 'library-km.js', 'khmer-vocab.js', 'khmer-grammar.js']) fs.copyFileSync(REPO + '/public/' + f, TMP + '/public/' + f);

/* Gemini and our own background function, stood in */
const gem = [], kicks = [];
let gemMode = 'ok', gemBusy = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (/generativelanguage\.googleapis\.com/.test(u)) {
    const body = JSON.parse(init.body);
    gem.push({ url: u, headers: init.headers, body });
    if (gemMode === 'badkey') return new Response(JSON.stringify({ error: { message: 'API key not valid' } }), { status: 403 });
    if (gemBusy > 0) { gemBusy--; return new Response('{}', { status: 429 }); }
    const pcm = Buffer.alloc(24000 * 2 * 0.2); for (let i = 0; i < pcm.length / 2; i++) pcm.writeInt16LE(Math.round(Math.sin(i / 8) * 6000), i * 2);
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;codec=pcm;rate=24000', data: pcm.toString('base64') } }] } }] }), { status: 200 });
  }
  if (/library-audio-background/.test(u)) { kicks.push(JSON.parse(init.body)); return new Response('', { status: 202 }); }
  return realFetch(url, init);
};
process.env.GP_LEADER_CODE = 'leadercode'; process.env.GP_ADMIN_CODE = 'admincode';
process.env.GP_GEMINI_KEY = 'gem-secret-123'; process.env.URL = 'https://site.test'; process.env.GP_GEMINI_WAIT_MS = '1';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const audio = await import(TMP + '/audio.js');
const lib = await import(TMP + '/library-audio-lib.js');
const bg = await import(TMP + '/library-audio-background.js');
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
await blobs.getStore({ name: 'gp-data' }).setJSON('staff', [
  { id: 'st_admin', name: 'Admin One', username: 'adm', campus: 'siemreap', active: true, isAdmin: true, pinSalt: 'st_admin', pinHash: H('1234', 'st_admin') },
  { id: 'st_b', name: 'Staff Two', username: 'sb', campus: 'siemreap', active: true, pinSalt: 'st_b', pinHash: H('1234', 'st_b') }]);
async function call(fn, args) { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return r.json(); }
const get = (q) => audio.default({ method: 'GET', url: 'http://localhost/.netlify/functions/audio?' + q });
const st = blobs.getStore({ name: 'gp-audio' });

// pieces
const long = Array.from({ length: 6 }, (_, i) => 'Paragraph ' + i + ' ' + 'word '.repeat(60).trim() + '.').join('\n\n');
const pcs = lib.gemPieces(long);
ok('a screen is read in pieces of whole paragraphs, none over 1,400 characters', pcs.length > 1 && pcs.every(p => p.length <= 1400) && pcs.join('\n\n') === long, pcs.map(p => p.length).join(','));
const huge = 'One sentence here. '.repeat(120).trim();
ok('… a paragraph longer than a piece is cut at its sentences', lib.gemPieces(huge).every(p => p.length <= 1400 && /\.$/.test(p)));

// one screen → MP3
gem.length = 0;
const mp3 = await lib.synthesize('km', 'gemini:Kore', 'សួស្តី។\n\nអរគុណ។');
ok('Gemini’s voice gives an MP3', mp3.length > 500 && mp3[0] === 0xFF && (mp3[1] & 0xE0) === 0xE0, mp3.length + ' bytes');
ok('… the key only in Gemini’s header, never in the address', gem[0].headers['x-goog-api-key'] === 'gem-secret-123' && !/gem-secret/.test(gem[0].url));
ok('… asked to read it word for word as an audiobook narrator, in Khmer, in the voice chosen — notes, then TRANSCRIPT, no sentence to read out first',
  !/Read the text below/.test(gem[0].body.contents[0].parts[0].text) && /#### TRANSCRIPT\nសួស្តី/.test(gem[0].body.contents[0].parts[0].text) && /audiobook narrator/.test(gem[0].body.contents[0].parts[0].text) && /Khmer/.test(gem[0].body.contents[0].parts[0].text) && /អរគុណ/.test(gem[0].body.contents[0].parts[0].text) &&
  gem[0].body.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName === 'Kore');
gemBusy = 2; gem.length = 0;
await lib.synthesize('en', 'gemini:Charon', 'Hello.');
ok('a busy Gemini (429) is waited for and asked again', gem.length === 3);
{ const t = gem[gem.length - 1].body.contents[0].parts[0].text;
  ok('English is asked with notes and a TRANSCRIPT heading, never a sentence to read out first',
    /#### TRANSCRIPT\nHello\.$/.test(t) && !/Read the text below/.test(t) && /DIRECTOR/.test(t), t); }
ok('… and a page’s hash says how Gemini was asked in its language: English as before (not recorded again), Khmer new',
  lib.pageVoiceKey('en', 'gemini:Charon') === 'gemini:Charon|p2' && lib.pageVoiceKey('km', 'gemini:Kore') === 'gemini:Kore|p' + lib.GEM_PROMPT_LANG.km && lib.GEM_PROMPT_LANG.km !== lib.GEM_PROMPT_LANG.en &&
  lib.pageVoiceKey('en', 'azure:andrew') === 'azure:andrew');

// rights
let r = await call('adminBookAudio', ['sb', '1234', 'status']);
ok('only admins open Book audio', r.ok === false && r.err === 'not_authorized');
r = await call('adminBookAudio', ['adm', '1234', 'status']);
ok('an admin sees whether Gemini is on, the voices, and nothing recorded yet', r.ok && r.gemini === true && r.voices.length >= 4 && r.recorded.en === 0 && !r.job);
ok('… and never the key', !JSON.stringify(r).includes('gem-secret'));

// the sample
kicks.length = 0;
r = await call('adminBookAudio', ['adm', '1234', 'sample', { book: 'atomic-habits', voices: { en: 'gemini:Achird', km: 'gemini:Sulafat' } }]);
ok('Make a sample asks the background function', r.ok && r.sample.state === 'making' && kicks.length === 1 && kicks[0].kind === 'sample' && /^ba[0-9a-f]{24}$/.test(kicks[0].id));
ok('… with the voices chosen', r.sample.voices.en === 'gemini:Achird' && r.sample.voices.km === 'gemini:Sulafat');
await bg.default({ method: 'POST', json: async () => kicks[0] });
r = await call('adminBookAudio', ['adm', '1234', 'status']);
ok('the sample is made in both languages', r.sample.state === 'ready' && r.sample.files.en && r.sample.files.km && r.sample.files.km.voice === 'Sulafat');
let res = await get('sample=1&lang=km');
ok('… and plays from audio.js', res.status === 200 && res.headers.get('Content-Type') === 'audio/mpeg');
r = await call('adminBookAudio', ['adm', '1234', 'sample', { voices: { en: 'gemini:Nobody' } }]);
ok('a voice that isn’t on the list becomes the default', r.sample.voices.en === lib.GEM_BOOK_DEFAULT.en);

// the whole Library, English
kicks.length = 0;
r = await call('adminBookAudio', ['adm', '1234', 'start', { langs: [] }]);
ok('recording needs a language', r.ok === false && r.err === 'no_langs');
r = await call('adminBookAudio', ['adm', '1234', 'start', { langs: ['en'], voices: { en: 'gemini:Charon' } }]);
ok('Record starts a job in the background', r.ok && r.job.state === 'running' && kicks.length === 1 && kicks[0].kind === 'book');
const jobId = kicks[0].id;
r = await call('adminBookAudio', ['adm', '1234', 'start', { langs: ['km'] }]);
ok('… only one at a time', r.ok === false && r.err === 'running');
// a run with almost no time: it stops part way and asks itself to carry on
kicks.length = 0;
let out = await lib.runBookJob(jobId, { store: st, root: TMP, runMs: 1 });
let job = await lib.readJob(st);
ok('the first run lists every English book', job.queue.length > 60 && job.queue.every(q => q.lang === 'en') && job.screens > 700);
ok('… stops when its time is up and asks for the next run', out.more === true && kicks.length === 1 && kicks[0].id === jobId && job.pos < job.queue.length);
const before = gem.length;
out = await lib.runBookJob(jobId, { store: st, root: TMP, noKick: true });
job = await lib.readJob(st);
ok('the next runs carry on to the end', out.done === true && job.state === 'done' && job.pos === job.queue.length && job.made === job.screens, job.made + '/' + job.screens);
ok('… each page made once (no page twice)', job.made === job.screens);
const idx = await call('libAudioIndex', []);
ok('every English book is in the phones’ index', Object.keys(idx.index.en).length === job.queue.length && idx.index.en['atomic-habits'].voice === 'Charon');
res = await get('lang=en&book=atomic-habits&step=0');
ok('… and its pages play', res.status === 200);
// again: nothing changed → nothing made
r = await call('adminBookAudio', ['adm', '1234', 'start', { langs: ['en'], voices: { en: 'gemini:Charon' } }]);
const g0 = gem.length;
await lib.runBookJob(r.ok && (await lib.readJob(st)).id, { store: st, root: TMP, noKick: true });
ok('recording again makes only what changed (here nothing)', gem.length === g0 && (await lib.readJob(st)).made === 0);

// Khmer, stopped, a refused key
kicks.length = 0;
r = await call('adminBookAudio', ['adm', '1234', 'start', { langs: ['km'] }]);
const kmId = kicks[0].id;
r = await call('adminBookAudio', ['adm', '1234', 'stop']);
ok('Stop stops it', r.job.state === 'stopped');
out = await lib.runBookJob(kmId, { store: st, root: TMP, noKick: true });
ok('… a run of a stopped job does nothing', out.ok === false && out.err === 'not_running');
gemMode = 'badkey';
r = await call('adminBookAudio', ['adm', '1234', 'resume']);
out = await lib.runBookJob(kmId, { store: st, root: TMP, noKick: true });
r = await call('adminBookAudio', ['adm', '1234', 'status']);
ok('a key Google refuses stops the job and says so', r.job.state === 'failed' && r.job.err === 'gemini_key');
gemMode = 'ok';
r = await call('adminBookAudio', ['adm', '1234', 'resume']);
out = await lib.runBookJob(kmId, { store: st, root: TMP, noKick: true });
r = await call('adminBookAudio', ['adm', '1234', 'status']);
ok('Carry on finishes Khmer', r.job.state === 'done' && r.recorded.km > 60 && r.recorded.en > 60);

function j0v(j) { return (j.voices && j.voices.km) || 'gemini:Kore'; }
// a job listed before the new way of asking goes round again: pages asked the old way are made again, in either language;
// pages already asked the new way are left
{ const ix = await lib.readIndex(st), b = ix.en['atomic-habits'];
  const L = lib.loadLibrary(TMP), bk = lib.libraryWork(['en'], null, L).filter(w => w.id === 'atomic-habits')[0];
  ix.en['atomic-habits'] = Object.assign({}, b, { hashes: bk.steps.map(x => lib.hashOf('gemini:Charon', x)), done: {} });
  const kb = lib.libraryWork(['km'], null, L).filter(w => w.id === 'atomic-habits')[0], kv = j0v(await lib.readJob(st));
  ix.km['atomic-habits'] = Object.assign({}, ix.km['atomic-habits'], { hashes: kb.steps.map(x => lib.hashOf(kv, x)), done: {} });   // Khmer recorded the old way: no "|p"
  await st.setJSON('index', ix);
  const j = await lib.readJob(st); j.state = 'running'; delete j.pv; j.langs = ['en', 'km']; j.voices = { en: 'gemini:Charon', km: j.voices.km || 'gemini:Kore' };
  j.queue = [{ lang: 'en', book: 'atomic-habits' }, { lang: 'km', book: 'atomic-habits' }]; j.pos = j.queue.length; j.lease = null; await st.setJSON('job', j);
  gem.length = 0;
  await lib.runBookJob(j.id, { store: st, root: TMP, noKick: true, runMs: 600000 });
  const j2 = await lib.readJob(st);
  ok('an old job starts over once with the new way of asking', j2.pv === lib.GEM_PROMPT_V && j2.state === 'done');
  const kmCalls = gem.filter(g => /Language: Khmer/.test(g.body.contents[0].parts[0].text)).length;
  ok('… the English and the Khmer pages asked the old way are made again', gem.length - kmCalls >= bk.steps.length && kmCalls >= kb.steps.length, gem.length + ' calls, ' + kmCalls + ' Khmer');
  j2.state = 'running'; j2.pos = 0; j2.lease = null; await st.setJSON('job', j2); gem.length = 0;
  await lib.runBookJob(j2.id, { store: st, root: TMP, noKick: true, runMs: 600000 });
  ok('… and a second round makes nothing again', gem.length === 0, gem.length + ' calls'); }

// Gemini's limit (429 after its own retries): the job waits an hour, skipping no book
{ const j = await lib.readJob(st); j.state = 'running'; j.pv = lib.GEM_PROMPT_V; j.pos = 0; j.failed = []; j.lease = null;
  j.queue = [{ lang: 'en', book: 'atomic-habits' }]; await st.setJSON('job', j);
  const ix = await lib.readIndex(st); delete ix.en['atomic-habits']; await st.setJSON('index', ix);
  gemBusy = 1e6; kicks.length = 0;
  const o1 = await lib.runBookJob(j.id, { store: st, root: TMP, noKick: true });
  const j1 = await lib.readJob(st);
  ok('Gemini’s limit makes the job wait, not skip the book', !!o1.waiting && j1.state === 'running' && j1.pos === 0 && !(j1.failed || []).length && Date.parse(j1.waitUntil) > Date.now() + 50 * 60000);
  const g = gem.length; const o2 = await lib.runBookJob(j.id, { store: st, root: TMP, noKick: true });
  ok('… a run while it waits asks Gemini nothing', !!o2.waiting && gem.length === g);
  r = await call('adminBookAudio', ['adm', '1234', 'status']);
  ok('… the Admin page is told until when', r.job.wait === j1.waitUntil && r.job.err === 'limit');
  gemBusy = 0;
  r = await call('adminBookAudio', ['adm', '1234', 'resume']);
  ok('… Try again now clears the wait and carries on', r.ok && !r.job.wait && kicks.length === 1);
  const o3 = await lib.runBookJob(j.id, { store: st, root: TMP, noKick: true, runMs: 600000 });
  ok('… and the book gets made', o3.done === true && (await lib.readIndex(st)).en['atomic-habits'].n > 0); }

// the background function ignores what isn't ours
kicks.length = 0; const g1 = gem.length;
await bg.default({ method: 'POST', json: async () => ({ kind: 'book', id: '../../etc' }) });
await bg.default({ method: 'POST', json: async () => ({ kind: 'book', id: 'ba' + '0'.repeat(24) }) });
ok('the background function does nothing for an id that isn’t the job’s', gem.length === g1);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
