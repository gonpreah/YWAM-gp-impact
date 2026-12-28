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
ok('… sent the words and nothing else (Gemini read out every note put beside them), in the voice chosen',
  gem[0].body.contents[0].parts[0].text === 'សួស្តី។\n\nអរគុណ។' && gem[0].body.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName === 'Kore', gem[0].body.contents[0].parts[0].text);
gemBusy = 2; gem.length = 0;
await lib.synthesize('en', 'gemini:Charon', 'Hello.');
ok('a busy Gemini (429) is waited for and asked again', gem.length === 3);
ok('… English the same: only the words', gem[gem.length - 1].body.contents[0].parts[0].text === 'Hello.');
ok('… and asking this way records nothing again: the numbers in every page’s hash are as they were', lib.GEM_PROMPT_LANG.en === 2 && lib.GEM_PROMPT_LANG.km === 3 && lib.GEM_PROMPT_V === 3);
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
  const kmCalls = gem.filter(g => /[\u1780-\u17ff]/.test(g.body.contents[0].parts[0].text)).length;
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

// ---- the noise cut off pages recorded before (book-trim.js): whole frames dropped, only the measured file, once ----
{
  const trim = await import(TMP + '/book-trim.js');
  const page = (n) => { const b = Buffer.alloc(n * 144); for (let i = 0; i < n; i++) { b[i * 144] = 0xff; b[i * 144 + 1] = 0xf3; b[i * 144 + 2] = i & 255; b[i * 144 + 3] = i >> 8; } return b; };
  const ids = (b) => { const o = []; for (let i = 0; i < b.length; i += 144) o.push(b[i + 2] + (b[i + 3] << 8)); return o; };
  const p1 = page(100), t1 = trim.trimMp3(p1, [14400, 92]);
  ok('trim: the frames after the cut are gone, the rest is byte for byte the same', t1 && t1.length === 92 * 144 && t1.equals(p1.subarray(0, 92 * 144)));
  const t2 = trim.trimMp3(page(300), [43200, 290, [100, 109]]);
  ok('trim: a page of two pieces loses the noise in the middle too', t2 && ids(t2).length === 281 && ids(t2)[99] === 99 && ids(t2)[100] === 109 && ids(t2)[280] === 289);
  ok('trim: a file of another size is left alone (recorded since, or already cut)', trim.trimMp3(page(92), [14400, 92]) === null && trim.trimMp3(t1, [14400, 92]) === null);
  const bad = page(100); bad[92 * 144] = 0;
  ok('trim: a cut that does not land on a frame is refused', trim.trimMp3(bad, [14400, 92]) === null && trim.trimMp3(page(100), [14400, 80, [70, 90]]) === null);
  const st = blobs.getStore({ name: 'trim-test' });
  const data = { 'en/book-a': { v: 'aaa', s: [[14400, 92], 0, [43200, 290, [100, 109]]] }, 'km/book-b': { v: 'old', s: [[14400, 90]] }, 'en/book-c': { v: 'ccc', s: [[14400, 95]] } };
  await st.set('en/book-a/0', page(100)); await st.set('en/book-a/1', page(50)); await st.set('en/book-a/2', page(300));
  await st.set('km/book-b/0', page(100)); await st.set('en/book-c/0', page(120));
  await st.setJSON('index', { en: { 'book-a': { n: 3, v: 'aaa' }, 'book-c': { n: 1, v: 'ccc' } }, km: { 'book-b': { n: 1, v: 'new' } } });
  await st.setJSON('job', { state: 'running' });
  const r0 = await trim.runBookTrim({ store: st, data });
  ok('trim: it stands down while the books are being recorded', r0.err === 'books');
  await st.setJSON('job', { state: 'done' });
  const r1 = await trim.runBookTrim({ store: st, data });
  const len = async (k) => (await st.get(k, { type: 'arrayBuffer' })).byteLength / 144;
  ok('trim: the measured pages are cut', r1.ok && r1.done && r1.cut === 2 && await len('en/book-a/0') === 92 && await len('en/book-a/2') === 281, JSON.stringify(r1));
  ok('trim: a page with nothing to cut, a book recorded since and a page of another size are untouched', await len('en/book-a/1') === 50 && await len('km/book-b/0') === 100 && await len('en/book-c/0') === 120);
  const ix = await st.get('index');
  ok('trim: only the book that changed gets a new version', ix.en['book-a'].v === 'aaat' && ix.en['book-a'].n === 3 && ix.en['book-c'].v === 'ccc' && ix.km['book-b'].v === 'new');
  const r2 = await trim.runBookTrim({ store: st, data });
  ok('trim: a second run does nothing', r2.done && await len('en/book-a/0') === 92 && (await st.get('index')).en['book-a'].v === 'aaat');
  const st2 = blobs.getStore({ name: 'trim-test-2' });
  await st2.setJSON('index', { en: { 'book-a': { n: 3, v: 'aaa' } }, km: {} });
  await st2.set('en/book-a/0', page(100)); await st2.set('en/book-a/2', page(300));
  const h1 = await trim.runBookTrim({ store: st2, data, runMs: -1 });
  const h2 = await trim.runBookTrim({ store: st2, data });
  ok('trim: a run out of time carries on where it stopped', h1.ok && !h1.done && h1.cut === 0 && h2.done && h2.cut === 2, JSON.stringify([h1, h2]));
  const real = trim.trimWork();
  ok('trim: the measured table is whole', real.length > 0 && real.every((w) => /^(en|km)$/.test(w.lang) && w.rec[0] % 144 === 0 && w.rec[1] >= 0 && w.rec[1] <= w.rec[0] / 144 && w.rec.slice(2).every((c) => c[0] < c[1] && c[1] <= (w.rec[1] || w.rec[0] / 144))), String(real.length));
}

const J = JSON.stringify;
// ---- the reading notes Gemini read out, clipped as a page plays (audio-clip.js): nothing recorded again, the store untouched ----
{
  const clip = await import(TMP + '/audio-clip.js'), audio = await import(TMP + '/audio.js'), { BOOK_CLIP } = await import(TMP + '/book-clip-data.js');
  /* frames as Gemini's pages have them; `quiet` frames carry a low global gain, and each carries its number */
  const mk = (n, quiet) => Buffer.concat(Array.from({ length: n }, (_, i) => { const f = Buffer.alloc(144); f[0] = 0xff; f[1] = 0xf3; f[2] = 0x64; f[3] = 0xc4;
    const g = quiet && quiet(i) ? 145 : 180; f[7] = g >> 6; f[8] = (g & 63) << 2; f.writeUInt16BE(i, 100); return f; }));
  const ids = (b) => Array.from({ length: b.length / 144 }, (_, i) => b.readUInt16BE(i * 144 + 100));
  const page = mk(3000), data = { [clip.clipKey(page)]: [[0, 700], [1500, 2200]] }, out = clip.clipPage(page, data);
  ok('clip: a measured page loses the notes at its start and at the join, the rest byte for byte', J(ids(out)) === J([...Array(800).keys()].map((i) => i + 700).concat([...Array(800).keys()].map((i) => i + 2200))));
  ok('clip: any other file — a page recorded since — plays whole', clip.clipPage(mk(2999), data).length === 2999 * 144);
  ok('clip: a cut that is not on a frame is refused, and something that is not our MP3 plays as it is', clip.dropFrames(page, [[0, 3000]]) === null && clip.dropFrames(page, [[10, 5]]) === null && clip.clipPage(Buffer.from('hello'), data).toString() === 'hello');
  const word = mk(860, (i) => (i > 300 && i < 330) || (i >= 760 && i < 800) || i > 845), w = clip.clipWord(word);
  ok('clip: a word that begins with the notes starts just before the word itself', ids(w)[0] === 792 && w.length === (860 - 792) * 144, String(ids(w)[0]));
  ok('clip: a word or sentence without them is untouched', clip.clipWord(mk(200, (i) => i > 90 && i < 130)).length === 200 * 144);
  const gs = blobs.getStore({ name: 'gp-audio' });
  await gs.set('en/clip-book/0', page); BOOK_CLIP[clip.clipKey(page)] = [[0, 700]];
  const res = await audio.default(new Request('https://x/.netlify/functions/audio?lang=en&book=clip-book&step=0'));
  ok('clip: the player is given the clipped page, and the recording in the store is as it was', res.status === 200 && (await res.arrayBuffer()).byteLength === 2300 * 144 && (await gs.get('en/clip-book/0', { type: 'arrayBuffer' })).byteLength === 3000 * 144);
  delete BOOK_CLIP[clip.clipKey(page)];
  ok('clip: every book has a new version on phones, so the copies with the notes are not played', lib.publicIndex({ en: { a: { n: 2, v: 'abc' } }, km: {} }).en.a.v === 'abc' + lib.CLIP_V);
  const rows = Object.entries(BOOK_CLIP);
  ok('clip: the measured table is whole', rows.length > 1000 && rows.every(([k, c]) => /^[0-9a-f]{12}$/.test(k) && c.length && c.every((x, i) => x[0] < x[1] && x[1] - x[0] < 4500 && (!i || x[0] > c[i - 1][1]))), String(rows.length));
}

/* Once more by itself: the books never recorded and the Khmer that read its instructions aloud */
{
  const gs = blobs.getStore({ name: 'gp-audio' }), ds = blobs.getStore({ name: 'gp-data' });
  await ds.delete('once:bookAudio2');
  await gs.setJSON('job', { id: 'baold', state: 'done', langs: ['en'], voices: { en: 'gemini:Achird', km: 'gemini:Sulafat' }, queue: [], pos: 0 });
  kicks.length = 0;
  await api.runBookAudioAgain();
  let j = await lib.readJob(gs);
  ok('again: a finished recording is started again for both languages, in the voices chosen before', j.state === 'running' && j.id !== 'baold' && j.langs.join() === 'en,km' && j.voices.en === 'gemini:Achird' && j.voices.km === 'gemini:Sulafat' && j.queue === null && kicks.length === 1 && kicks[0].id === j.id, JSON.stringify(kicks));
  const id1 = j.id;
  await api.runBookAudioAgain();
  ok('again: only once', (await lib.readJob(gs)).id === id1 && kicks.length === 1);
  await ds.delete('once:bookAudio2');
  await gs.setJSON('job', { id: 'bastop', state: 'stopped', langs: ['en'], voices: {}, queue: [], pos: 0 });
  await api.runBookAudioAgain();
  ok('again: one stopped by hand is left alone', (await lib.readJob(gs)).state === 'stopped' && kicks.length === 1);
  await ds.delete('once:bookAudio2');
  await gs.setJSON('job', { id: 'barun', state: 'running', langs: ['en'], voices: {}, queue: [{ lang: 'en', book: 'x' }], pos: 1, made: 4 });
  await api.runBookAudioAgain();
  j = await lib.readJob(gs);
  ok('again: one that is running goes round from the start, both languages', j.id === 'barun' && j.state === 'running' && j.queue === null && j.pos === 0 && j.langs.join() === 'en,km' && j.voices.km === lib.GEM_BOOK_DEFAULT.km && kicks.length === 2);
}

/* The books added since: only those with no recording in a language (Dec 2026) */
{
  const gs = blobs.getStore({ name: 'gp-audio' }), ds = blobs.getStore({ name: 'gp-data' });
  await gs.setJSON('job', { id: 'babusy', state: 'running', langs: ['en'], voices: {}, queue: [], pos: 0 });
  await api.runBookAudioNew();
  ok('new: it waits for a recording that is going, and tries again later', (await lib.readJob(gs)).id === 'babusy' && !(await ds.get('once:bookAudio3', { type: 'json' })));
  const L = lib.loadLibrary ? lib.loadLibrary() : null, ids = L.books.map((b) => b.id), ix = { en: {}, km: {} };
  ids.forEach((id, i) => { const n = L.books[i].insights.length + 2; if (i > 1) ix.en[id] = { n, hashes: [], v: 'x' }; if (i > 0) ix.km[id] = { n, hashes: [], v: 'x' }; });
  await gs.setJSON('index', ix); await gs.setJSON('job', { id: 'badone', state: 'done', langs: ['en'], voices: { en: 'gemini:Achird', km: 'gemini:Sulafat' }, queue: [], pos: 0 });
  await api.runBookAudioNew();
  const j = await lib.readJob(gs);
  ok('new: it starts once, in the voices chosen before', j.onlyNew && j.voices.en === 'gemini:Achird' && !!(await ds.get('once:bookAudio3', { type: 'json' })));
  await lib.runBookJob(j.id, { store: gs, runMs: -1, noKick: true });
  const q = (await lib.readJob(gs)).queue.map((x) => x.lang + ':' + x.book).sort().join();
  ok('new: only the books with no recording are in line — nothing recorded is made again', q === ['en:' + ids[0], 'en:' + ids[1], 'km:' + ids[0]].sort().join(), q);
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
