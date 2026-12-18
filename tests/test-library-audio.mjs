/* The Library's recorded audio, made by hand with scripts/record-library-audio.mjs
   (Azure stood in) and played by audio.js / api.js libAudioIndex. The script says
   each screen exactly as the reader shows it, in English and Khmer; finds voices by
   name; a dry run calls nothing; it records one MP3 per screen, then only what
   changed (or everything with --force); the key goes only in Azure's header and is
   never printed; a key Azure refuses stops it; a busy Azure is retried; --upload puts
   the files in 'gp-audio' (not the backed-up 'gp-data') where libAudioIndex and
   audio.js serve them to anyone, read-only. The app itself can no longer record. */
import { tmpDir, REPO } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('library-audio');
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
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
/* the recording script as it sits in the repo — scripts/ beside netlify/functions/ and public/ — so it uses the stood-in store */
fs.mkdirSync(TMP + '/scripts', { recursive: true }); fs.mkdirSync(TMP + '/netlify/functions', { recursive: true }); fs.mkdirSync(TMP + '/public', { recursive: true });
fs.copyFileSync(REPO + '/scripts/record-library-audio.mjs', TMP + '/scripts/record-library-audio.mjs');
fs.copyFileSync(REPO + '/netlify/functions/library-audio-lib.js', TMP + '/netlify/functions/library-audio-lib.js');
for (const f of ['km.js', 'library.js', 'library-km.js', 'khmer-vocab.js', 'khmer-grammar.js']) fs.copyFileSync(REPO + '/public/' + f, TMP + '/public/' + f);
fs.copyFileSync(REPO + '/netlify/functions/audio.js', TMP + '/netlify/functions/audio.js');
fs.copyFileSync(REPO + '/scripts/record-khmer-vocab.mjs', TMP + '/scripts/record-khmer-vocab.mjs');

/* Azure and our own background function, stood in */
const azure = [];
let azureMode = 'ok', azureFailOnce = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (/tts\.speech\.microsoft\.com/.test(u)) {
    azure.push({ url: u, headers: init.headers, body: init.body });
    if (azureMode === 'badkey') return new Response('no', { status: 401 });
    if (azureFailOnce > 0) { azureFailOnce--; return new Response('busy', { status: 429 }); }
    const bytes = new Uint8Array(400); bytes.set(new TextEncoder().encode('ID3fake:' + azure.length));
    return new Response(bytes, { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });
  }
  if (/generativelanguage\.googleapis\.com/.test(u)) {
    gem.push({ url: u, headers: init.headers, body: JSON.parse(init.body) });
    if (gemMode === 'limit') return new Response('{}', { status: 429 });
    if (gemMode === 'hang') return new Promise(function (ok, no) { init.signal.addEventListener('abort', function () { no(new Error('aborted')); }); });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;rate=24000', data: Buffer.alloc(4800, 1).toString('base64') } }] } }] }), { status: 200 });
  }
  if (/library-audio-background/.test(u)) { kicks.push(JSON.parse(init.body)); return new Response('', { status: 202 }); }
  return realFetch(url, init);
};
const gem = [], kicks = []; let gemMode = 'ok';
if (fs.existsSync(REPO + '/node_modules/@breezystack/lamejs/package.json')) { fs.mkdirSync(TMP + '/node_modules/@breezystack', { recursive: true }); fs.symlinkSync(REPO + '/node_modules/@breezystack/lamejs', TMP + '/node_modules/@breezystack/lamejs'); }
else {
  fs.mkdirSync(TMP + '/node_modules/@breezystack/lamejs', { recursive: true });
  fs.writeFileSync(TMP + '/node_modules/@breezystack/lamejs/package.json', JSON.stringify({ name: '@breezystack/lamejs', type: 'module', main: 'index.js' }));
  fs.writeFileSync(TMP + '/node_modules/@breezystack/lamejs/index.js', 'export class Mp3Encoder { encodeBuffer(s){ const o=new Uint8Array(Math.ceil(s.length/8)); for(let i=0;i<o.length;i+=144){ o[i]=0xFF; if(i+1<o.length) o[i+1]=0xFB; } return o; } flush(){ return new Uint8Array([0xFF,0xFB,0,0]); } }');
}
process.env.GP_LEADER_CODE = 'leadercode'; process.env.GP_ADMIN_CODE = 'admincode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const audio = await import(TMP + '/audio.js');
const data = blobs.__stores['gp-data'] || (blobs.getStore({ name: 'gp-data' }), blobs.__stores['gp-data']);
const script = await import(TMP + '/scripts/record-library-audio.mjs');
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
await blobs.getStore({ name: 'gp-data' }).setJSON('staff', [{ id: 'st_admin', name: 'Uriah', username: 'uriah', campus: 'siemreap', active: true, isAdmin: true, pinSalt: 'st_admin', pinHash: H('1234', 'st_admin') }]);
async function call(fn, args) { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return r.json(); }
const get = (q) => audio.default({ method: 'GET', url: 'http://localhost/.netlify/functions/audio?' + q });
const logs = []; const log = (x) => logs.push(x);
const OUT = TMP + '/out';
const lib = script.loadLibrary(REPO);
const B = lib.books.find((b) => b.id === 'start-with-why'), N = B.insights.length;

console.log('=== the app can’t record ===');
for (const fn of ['libAudioStatus', 'libAudioStart', 'libAudioSample', 'libAudioStop']) {
  const r = await call(fn, ['uriah', '1234']);
  ok(fn + ' is not in the app', !r.ok);
}

console.log('\n=== what each screen says ===');
const en = script.stepTexts(B, 'en', lib), km = script.stepTexts(B, 'km', lib);
ok('one text per reader screen: the intro, each key idea, the final summary', en.length === N + 2 && km.length === N + 2);
ok('… the intro names the book and author, then the vibe and big idea', en[0].startsWith('Intro\n\nStart with Why — Simon Sinek\n\n' + B.vibe) && en[0].includes(B.bigIdea.slice(0, 40)));
ok('… a key idea is announced, then its title and body', en[1] === 'Key idea 1 of ' + N + '\n\n' + B.insights[0].title + '\n\n' + B.insights[0].body);
ok('… the summary has the one line, try this week, and for us at YWAM GP', en[N + 1].includes(B.oneLine) && B.tryThis.every((x) => en[N + 1].includes(x)) && en[N + 1].includes('For us at YWAM GP'));
ok('in Khmer it says the Khmer, with Khmer labels', /[ក-៿]/.test(km[1]) && !km[1].startsWith('Key idea') && km[1].includes(lib.km['start-with-why'].insights[0].title));
ok('voices by name, and a wrong one is refused', script.resolveVoice('en', 'andrew') === 'en-US-AndrewMultilingualNeural' && script.resolveVoice('km', 'Piseth') === 'km-KH-PisethNeural' &&
  script.resolveVoice('km') === 'km-KH-SreymomNeural' && (() => { try { script.resolveVoice('km', 'andrew'); return false; } catch (e) { return true; } })());

console.log('\n=== recording ===');
let r = await script.main(['--lang', 'en', '--dry-run'], {}, log);
ok('a dry run counts every book and calls nothing', r.books === lib.books.length && r.chars > 500000 && azure.length === 0, String(r.books));
let err = ''; try { await script.main(['--lang', 'en', '--books', 'start-with-why'], {}, log); } catch (e) { err = e.message; }
ok('without the key it stops and says so', /AZURE_SPEECH_KEY/.test(err) && azure.length === 0);
const ENV = { AZURE_SPEECH_KEY: 'test-key-123', AZURE_SPEECH_REGION: 'southeastasia' };
process.env.AZURE_SPEECH_KEY = ENV.AZURE_SPEECH_KEY; process.env.AZURE_SPEECH_REGION = ENV.AZURE_SPEECH_REGION;
r = await script.main(['--lang', 'en', '--voice', 'andrew', '--books', 'start-with-why,atomic-habits', '--out', OUT], ENV, log);
ok('it records one MP3 per screen', r.made === (N + 2) + (lib.books.find((b) => b.id === 'atomic-habits').insights.length + 2) && fs.existsSync(OUT + '/en/start-with-why/0.mp3') && fs.existsSync(OUT + '/en/start-with-why/' + (N + 1) + '.mp3'));
ok('… in the chosen voice, the paragraphs paused between and made safe', azure.every((a) => /voice name="en-US-AndrewMultilingualNeural"/.test(a.body)) && azure.some((a) => /Simon Sinek<break time="600ms"\/>/.test(a.body)) && !azure.some((a) => /[^&]&[^a-z#]/.test(a.body.replace(/&amp;|&lt;|&gt;|&quot;|&apos;/g, ''))));
ok('… the key only in Azure’s header, and never printed', azure.every((a) => a.headers['Ocp-Apim-Subscription-Key'] === 'test-key-123' && /southeastasia\.tts\.speech\.microsoft\.com/.test(a.url)) && !logs.join('\n').includes('test-key-123'));
azure.length = 0;
r = await script.main(['--lang', 'en', '--voice', 'andrew', '--books', 'start-with-why', '--out', OUT], ENV, log);
ok('a second run records nothing that hasn’t changed', r.made === 0 && azure.length === 0);
r = await script.main(['--lang', 'en', '--voice', 'ava', '--books', 'start-with-why', '--out', OUT], ENV, log);
ok('… a new voice records it all again', r.made === N + 2);
azure.length = 0;
r = await script.main(['--lang', 'en', '--voice', 'ava', '--books', 'start-with-why', '--out', OUT, '--force'], ENV, log);
ok('… and --force does, even unchanged', r.made === N + 2);
azureMode = 'badkey'; err = '';
try { await script.main(['--lang', 'en', '--books', 'atomic-habits', '--out', OUT, '--force'], ENV, log); } catch (e) { err = e.message; }
ok('a key Azure refuses stops the run', /turned the key down/.test(err));
azureMode = 'ok'; azureFailOnce = 2; azure.length = 0;
r = await script.main(['--lang', 'km', '--voice', 'piseth', '--books', 'start-with-why', '--out', OUT], ENV, log);
ok('a busy Azure (429) is tried again; Khmer in a Khmer voice', r.made === N + 2 && r.failed.length === 0 && azure.some((a) => /km-KH-PisethNeural/.test(a.body) && /xml:lang="km-KH"/.test(a.body)));

console.log('\n=== upload, and playing it ===');
err = ''; try { await script.main(['--lang', 'en', '--books', 'start-with-why', '--upload'], ENV, log); } catch (e) { err = e.message; }
ok('--upload needs the Netlify site and token', /NETLIFY_SITE_ID/.test(err));
r = await script.main(['--lang', 'en', '--voice', 'andrew', '--books', 'start-with-why', '--upload'], { ...ENV, NETLIFY_SITE_ID: 'site', NETLIFY_AUTH_TOKEN: 'tok' }, log);
const st = blobs.__stores['gp-audio'];
ok('… then the files go in the gp-audio store, not the backed-up gp-data', r.made === N + 2 && st.has('en/start-with-why/0') && ![...data.keys()].some((k) => /start-with-why/.test(k)));
let ix = await call('libAudioIndex', []);
ok('libAudioIndex tells anyone which books are recorded — no hashes', ix.ok && ix.index.en['start-with-why'].n === N + 2 && ix.index.en['start-with-why'].voice === 'Andrew' && !JSON.stringify(ix).includes('hashes'));
let res = await get('lang=en&book=start-with-why&step=1');
ok('audio.js plays a screen’s MP3', res.status === 200 && res.headers.get('Content-Type') === 'audio/mpeg' && (await res.arrayBuffer()).byteLength === 400);
res = await get('lang=en&book=nope&step=1'); ok('a book with no recording is not found', res.status === 404);
res = await get('lang=xx&book=start-with-why&step=1'); ok('a made-up language is refused', res.status === 400);
res = await audio.default({ method: 'POST', url: 'http://localhost/.netlify/functions/audio?index=1' }); ok('audio.js only reads', res.status === 405);
ok('nothing about audio is in the public dashboard', !JSON.stringify(await call('getData', [''])).includes('gp-audio'));

console.log('\n=== Learn Khmer words (?say=) ===');
const words = audio.vocabWords(TMP + '/public/khmer-vocab.js');
ok('audio.js knows every word of the book, Khmer and English', words.size > 2000 && words.has('km\nក') && words.has('en\nA') && words.has('km\nអេ'), String(words.size));
ok('… and the grammar lessons\' whole sentences, in both languages', words.has('km\nខ្ញុំបានញ៉ាំបាយ') && words.has('en\nI ate rice.') && words.has("en\nI don't understand."));
azure.length = 0;
res = await get('lang=km&say=' + encodeURIComponent('ក'));
ok('a word of the book is recorded on the spot and played', res.status === 200 && res.headers.get('Content-Type') === 'audio/mpeg' && (await res.arrayBuffer()).byteLength === 400 && azure.length === 1);
ok('… in Azure’s Khmer voice, and kept in gp-audio under vocab/', /km-KH-SreymomNeural/.test(azure[0].body) && st.has(audio.vocabKey('km', 'ក')) && audio.vocabKey('km', 'ក').startsWith('vocab/km/'));
res = await get('lang=km&say=' + encodeURIComponent('ក'));
ok('… the next time it comes from the store, not Azure', res.status === 200 && azure.length === 1);
res = await get('lang=en&say=A');
ok('an English letter is said in the English voice', res.status === 200 && azure.length === 2 && /en-US-AvaMultilingualNeural/.test(azure[1].body));
res = await get('lang=km&say=' + encodeURIComponent('កខគឃង'));
ok('a Khmer word not in the book is not made', res.status === 404 && azure.length === 2);
res = await get('lang=en&say=' + encodeURIComponent('<script>alert(1)</script>'));
ok('odd characters are refused', res.status === 400 && azure.length === 2);
res = await get('lang=km&say=' + encodeURIComponent('A'));
ok('Latin text is not a Khmer word', res.status === 400);
delete process.env.AZURE_SPEECH_KEY; delete process.env.AZURE_SPEECH_REGION;
res = await get('lang=km&say=' + encodeURIComponent('ខ'));
ok('without the key a word never recorded is 404 (the app uses the phone’s voice)', res.status === 404 && azure.length === 2);
res = await get('lang=km&say=' + encodeURIComponent('ក'));
ok('… but recorded words still play', res.status === 200);
console.log('\n=== Learn Khmer words in Gemini\'s voice ===');
process.env.GP_GEMINI_KEY = 'gem-secret-9'; process.env.GP_GEMINI_WAIT_MS = '1';
res = await get('lang=km&say=' + encodeURIComponent('គ'));
ok('with the Gemini key, a word never recorded is said by Gemini and played', res.status === 200 && res.headers.get('Content-Type') === 'audio/mpeg' && (await res.arrayBuffer()).byteLength > 50 && gem.length === 1, res.status + ' ' + gem.length);
ok('… asked as one word for a learner, in the Khmer voice, the key only in the header', /TRANSCRIPT\nគ$/.test(gem[0].body.contents[0].parts[0].text) && /language teacher/.test(gem[0].body.contents[0].parts[0].text) &&
  gem[0].body.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName === 'Kore' && gem[0].headers['x-goog-api-key'] === 'gem-secret-9' && !/gem-secret/.test(gem[0].url));
ok('… kept under its own key', st.has(audio.vocabGemKey('km', 'គ')) && audio.vocabGemKey('km', 'គ') !== audio.vocabKey('km', 'គ'));
res = await get('lang=km&say=' + encodeURIComponent('គ'));
ok('… and the next time it comes from the store', res.status === 200 && gem.length === 1);
res = await get('lang=km&say=' + encodeURIComponent('កខគឃង'));
ok('a word not in the book is still never made', res.status === 404 && gem.length === 1);
gemMode = 'limit';
res = await get('lang=km&say=' + encodeURIComponent('ឃ'));
ok('Gemini busy: 503, not kept as "no recording", nothing stored', res.status === 503 && res.headers.get('Cache-Control') === 'no-store' && !st.has(audio.vocabGemKey('km', 'ឃ')));
res = await get('lang=km&say=' + encodeURIComponent('ក'));
ok('a word recorded before (the old voice) still plays', res.status === 200);
gemMode = 'ok'; gem.length = 0;
const small = TMP + '/public/small-vocab.js';
fs.mkdirSync(TMP + '/public/sm', { recursive: true });
fs.writeFileSync(TMP + '/public/sm/khmer-vocab.js', 'var GP_KHMER_VOCAB={levels:[],cats:[{id:"a",words:[["hello","សួស្តី"],["thank you","អរគុណ"],["rice","បាយ"]]}]};');
let vj = await audio.runVocabJob({ file: TMP + '/public/sm/khmer-vocab.js', noKick: true, par: 2 });
ok('the background recorder records every word, both languages', vj.ok && vj.state === 'done' && vj.made === 6 && gem.length === 6 && st.has(audio.vocabGemKey('km', 'បាយ')) && st.has(audio.vocabGemKey('en', 'rice')), JSON.stringify(vj));
ok('… Khmer first', /សួស្តី|អរគុណ|បាយ/.test(gem[0].body.contents[0].parts[0].text));
vj = await audio.runVocabJob({ file: TMP + '/public/sm/khmer-vocab.js', noKick: true });
ok('… once: a second run asks nothing', vj.state === 'done' && gem.length === 6);
st.delete('vocab-job'); for (const k of [...st.keys()]) if (/^vocab\/..\/g/.test(k)) st.delete(k);
gemMode = 'limit'; gem.length = 0;
vj = await audio.runVocabJob({ file: TMP + '/public/sm/khmer-vocab.js', noKick: true, par: 1 });
let vjob = JSON.parse(st.get('vocab-job'));
ok('Gemini\'s limit: it waits an hour, skips no word', vj.err === 'limit' && vjob.state === 'running' && Date.parse(vjob.waitUntil) > Date.now() + 50 * 60000 && !vjob.failed, JSON.stringify(vj));
ok('… and a nudge before then asks nothing', (await audio.vocabJobNudge()) === false && (await audio.runVocabJob({ noKick: true })).err === 'waiting');
gemMode = 'ok';
st.set('job', JSON.stringify({ id: 'x', state: 'running' }));
ok('it stands down while the books are being recorded', (await audio.runVocabJob({ force: true, noKick: true })).err === 'books');
st.delete('job'); st.delete('vocab-job'); kicks.length = 0; process.env.URL = 'https://site.test';
ok('the hourly nudge starts it', (await audio.vocabJobNudge()) === true && kicks.length === 1 && kicks[0].kind === 'vocab');
delete process.env.GP_GEMINI_KEY; delete process.env.URL;
const { execFileSync } = await import('node:child_process');
let out = execFileSync(process.execPath, [TMP + '/scripts/record-khmer-vocab.mjs', '--dry-run'], { encoding: 'utf8', env: { PATH: process.env.PATH } });
ok('record-khmer-vocab --dry-run counts the words and calls nothing', /km: \d{3,} words, en: \d{3,} words/.test(out) && azure.length === 2, out.trim());
out = ''; try { execFileSync(process.execPath, [TMP + '/scripts/record-khmer-vocab.mjs'], { encoding: 'utf8', env: { PATH: process.env.PATH }, stdio: 'pipe' }); } catch (e) { out = String(e.stderr); }
ok('… and without the key it stops and says so', /AZURE_SPEECH_KEY/.test(out));
{ // Gemini's static after the last word is cut off; speech is left alone
  const { gemTrimTail } = await import(REPO + '/netlify/functions/library-audio-lib.js');
  const R = 24000, word = Buffer.alloc(R * 2), hiss = Buffer.alloc(Math.round(R * 0.2) * 2), sss = Buffer.alloc(Math.round(R * 0.2) * 2);
  for (let i = 0; i < R; i++) word.writeInt16LE(Math.round(9000 * Math.sin(i * 0.05) * Math.min(1, (R - i) / (R * 0.3))), i * 2);
  let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff * 2 - 1; };
  for (let i = 0; i < hiss.length / 2; i++) hiss.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(rnd() * 40000))), i * 2);
  for (let i = 0; i < sss.length / 2; i++) sss.writeInt16LE(Math.round(rnd() * 5000), i * 2);
  const cut = gemTrimTail(Buffer.concat([word, hiss]), R);
  ok('the static Gemini adds after a word is cut off', cut.length <= word.length && cut.length > word.length * 0.9, cut.length + ' of ' + word.length);
  ok('… a word with no static is left as it is', gemTrimTail(word, R).length === word.length);
  ok('… and so is a word that ends in a soft "sss"', gemTrimTail(Buffer.concat([word, sss]), R).length === word.length + sss.length);
}
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
