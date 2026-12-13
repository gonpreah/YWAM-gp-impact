/* Call the coach (Dec 2026, Uriah): a voice call in the app — what is said is written down (Azure Speech), the coach answers (Claude) and its words are spoken (Azure).
   Real api.js; stand-ins for Claude and for Azure's two doors on a local port; the page with Chromium's made-up microphone. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('coachcall');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
}
import { fakeAnthropic } from './voice-fixtures.mjs';
const C = fakeAnthropic(TMP);
process.env.ANTHROPIC_API_KEY = 'test-key-not-real';
/* Azure Speech, stood in: the short-audio door (WAV in, words out) and the voice (SSML in, MP3 bytes out) */
const SP = { hear: [], say: [], text: 'I need to finish the budget by Friday', status: 'Success', code: 200 };
const speech = http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
  if (req.url.indexOf('/speech/recognition/conversation/cognitiveservices/v1') === 0) {
    SP.hear.push({ url: req.url, key: req.headers['ocp-apim-subscription-key'], type: req.headers['content-type'], riff: body.toString('latin1', 0, 4), wave: body.toString('latin1', 8, 12), rate: body.length > 28 ? body.readUInt32LE(24) : 0, bytes: body.length });
    res.writeHead(SP.code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ RecognitionStatus: SP.status, DisplayText: SP.text })); return;
  }
  if (req.url.indexOf('/cognitiveservices/v1') === 0) {
    SP.say.push({ key: req.headers['ocp-apim-subscription-key'], type: req.headers['content-type'], fmt: req.headers['x-microsoft-outputformat'], ssml: body.toString('utf8') });
    res.writeHead(SP.code, { 'Content-Type': 'audio/mpeg' }); res.end(Buffer.concat([Buffer.from('ID3'), Buffer.alloc(400, 7)])); return;
  }
  if (/^\/v1beta\/models\/[^/]+:generateContent$/.test(req.url)) {   // Google's Gemini, stood in: hearing ({speech, text} as JSON) and the voice (raw PCM back)
    const j = JSON.parse(body.toString('utf8')), model = req.url.split('/')[3].split(':')[0], tts = !!(j.generationConfig && j.generationConfig.responseModalities);
    GM.calls.push({ model, key: req.headers['x-goog-api-key'], url: req.url, tts, body: j });
    if (GM.gone.indexOf(model) > -1) { res.writeHead(404, { 'Content-Type': 'application/json' }); res.end('{"error":{"message":"gone"}}'); return; }
    if (GM.code !== 200) { res.writeHead(GM.code, { 'Content-Type': 'application/json' }); res.end('{"error":{"message":"no"}}'); return; }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ candidates: [{ content: { parts: [tts ? { inlineData: { mimeType: 'audio/L16;codec=pcm;rate=24000', data: Buffer.alloc(4800, 3).toString('base64') } } : { text: JSON.stringify(GM.heard) }] } }] })); return;
  }
  res.writeHead(404); res.end();
});
const GM = { calls: [], gone: [], code: 200, heard: { speech: true, text: 'I need to call Sokha' } };
await new Promise((r0) => speech.listen(0, r0));
process.env.AZURE_SPEECH_KEY = 'azure-test-key'; process.env.AZURE_SPEECH_REGION = 'southeastasia';
process.env.GP_SPEECH_STT_URL = process.env.GP_SPEECH_TTS_URL = 'http://127.0.0.1:' + speech.address().port;
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.beta = { open: { coach: { at: "test" }, call: { at: "test" } } };   // the coach and the call are in beta (59-beta.js): opened to everyone for these tests
mem.staff = [
  mk({ id: 'c1', name: 'Cora Cafe', username: 'cora', email: 'c@e.com' }),
  mk({ id: 'c2', name: 'Kanha Cafe', username: 'kanha', email: 'k@e.com' }),
  mk({ id: 'h1', name: 'Hana Host', username: 'hana', email: 'h@e.com', dept: 'Skills Training', ministry: 'Hospitality' }),
  mk({ id: 'l1', name: 'Uriah Lead', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'ap1', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } })
];
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); } }
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; };
/* a second of quiet as a 16 kHz WAV, the way the page sends it */
function wav(n) { const b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0, 'latin1'); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8, 'latin1'); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(16000, 24); b.writeUInt32LE(32000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36, 'latin1'); b.writeUInt32LE(n * 2, 40); return b.toString('base64'); }
mem.gpTasks = { lists: [{ id: 'L_c1', scope: 'personal', ownerId: 'c1', title: 'Inbox', order: 0, campus: 'siemreap' }],
  tasks: [{ id: 't1', listId: 'L_c1', title: 'Order coffee beans', due: '2026-12-10', assignees: [], by: 'c1', campus: 'siemreap', status: 'open' }] };

console.log('=== the server ===');
let r = await call('callHear', ['cora', '1234', wav(16000), 'km']);
ok('what she said comes back written down', r.ok && r.text === SP.text, JSON.stringify(r));
let h = SP.hear[SP.hear.length - 1];
ok('… Azure was sent a 16 kHz WAV, with the key, asked for Khmer', h.key === 'azure-test-key' && /audio\/wav/.test(h.type) && h.riff === 'RIFF' && h.wave === 'WAVE' && h.rate === 16000 && /language=km-KH/.test(h.url));
await call('callHear', ['cora', '1234', wav(8000), 'en']);
ok('… and for English when the call is in English', /language=en-US/.test(SP.hear[SP.hear.length - 1].url));
SP.status = 'NoMatch';
r = await call('callHear', ['cora', '1234', wav(8000), 'en']);
ok('silence is no words, not an error (the call keeps listening)', r.ok && r.text === '');
SP.status = 'Success';
ok('something that isn’t a recording is refused', (await call('callHear', ['cora', '1234', Buffer.from('hello there, not audio at all'.repeat(20)).toString('base64'), 'en'])).err === 'bad_audio' &&
  (await call('callHear', ['cora', '1234', 'A'.repeat(2700001), 'en'])).err === 'too_long');
C.reply = { reply: 'Good. **What** matters most this week? 🙂', end: false };
r = await call('callTurn', ['cora', '1234', { mode: 'week', lang: 'en', messages: [{ role: 'user', content: 'I need to finish the budget by Friday' }], greet: 'Hi Cora! What’s on your plate this week?' }]);
ok('the coach answers — in words a voice can say (no stars, no emoji)', r.ok && r.reply === 'Good. What matters most this week?' && r.end === false && r.plan === undefined, JSON.stringify(r));
let q = C.calls[C.calls.length - 1];
const sys = q.system.map((b) => b.text).join('\n');
ok('… Claude is told it is a live call, her name, today, her open tasks and how it opened', /LIVE VOICE CALL/.test(sys) && /Cora/.test(sys) && /Order coffee beans \(due 2026-12-10\)/.test(sys) && /You opened the call by saying/.test(sys) && /Today is \w+day, \d{4}-\d\d-\d\d/.test(sys), sys.slice(0, 300));
ok('… on the quick model, with a short JSON answer, the context kept for the next turn', q.model === 'claude-sonnet-5-5' && q.max_tokens <= 600 && q.output_config.format.schema.required.join() === 'reply,end' && q.system[1].cache_control && q.system[1].cache_control.type === 'ephemeral');
C.reply = { reply: 'ល្អណាស់។', end: true };
r = await call('callTurn', ['cora', '1234', { mode: 'week', lang: 'km', messages: [{ role: 'user', content: 'លាហើយ' }] }]);
ok('in Khmer it is asked to speak Khmer; a goodbye ends the call', r.ok && r.end === true && /Speak Khmer/.test(C.calls[C.calls.length - 1].system[0].text));
const PLAN = { ready: true, why: 'I love people.', quarters: [1, 2, 3, 4].map((n) => ({ q: n, first: 'Community Service|Evangelism', second: '', note: '' })) };
C.reply = { reply: 'Here is your plan.', end: false, plan: PLAN };
r = await call('callTurn', ['cora', '1234', { mode: 'plan', lang: 'en', year: 2027, context: 'Strengths: Gatherer', messages: [{ role: 'user', content: 'yes' }] }]);
q = C.calls[C.calls.length - 1];
ok('the year’s plan on a call: the coach’s own context and plan', r.ok && r.plan && r.plan.ready && r.plan.quarters.length === 4 && /2027/.test(q.system[0].text) && /Gatherer/.test(q.system[1].text) && q.output_config.format.schema.required.indexOf('plan') > -1);
ok('nothing said is refused', (await call('callTurn', ['cora', '1234', { mode: 'week', messages: [] }])).err === 'empty');
r = await call('callSay', ['cora', '1234', 'Good. What matters <most> this week?', 'en']);
let sy = SP.say[SP.say.length - 1];
ok('the coach’s words come back as speech', r.ok && r.mime === 'audio/mpeg' && Buffer.from(r.audio, 'base64').toString('latin1', 0, 3) === 'ID3');
ok('… Azure was sent safe SSML, the English voice, MP3', sy.key === 'azure-test-key' && /en-US-AvaMultilingualNeural/.test(sy.ssml) && /matters &lt;most this/.test(sy.ssml) && /mp3/.test(sy.fmt));
await call('callSay', ['cora', '1234', 'សួស្តី', 'km']);
ok('… and the Khmer voice for a Khmer call', /km-KH-SreymomNeural/.test(SP.say[SP.say.length - 1].ssml) && /xml:lang="km-KH"/.test(SP.say[SP.say.length - 1].ssml));
ok('an applicant, or a wrong PIN, gets nothing from any of the three', (await call('callHear', ['appl', '1234', wav(8000), 'en'])).ok === false && (await call('callTurn', ['appl', '1234', { messages: [{ role: 'user', content: 'x' }] }])).ok === false &&
  (await call('callSay', ['appl', '1234', 'hi', 'en'])).ok === false && (await call('callTurn', ['cora', '0000', { messages: [{ role: 'user', content: 'x' }] }])).ok === false);
ok('the preview never reaches them', (await call('demoCall', ['callTurn', ['demo', '0000', { messages: [{ role: 'user', content: 'x' }] }]])).ok === false && (await call('demoCall', ['callSay', ['demo', '0000', 'hi', 'en']])).ok === false);
SP.code = 401;
ok('a speech key that doesn’t work says so', (await call('callSay', ['cora', '1234', 'hi', 'en'])).err === 'bad_speech_key' && (await call('callHear', ['cora', '1234', wav(8000), 'en'])).err === 'bad_speech_key');
SP.code = 200;
/* with Google's key set, hearing and the voice go to Gemini and Azure is left alone */
process.env.GP_GEMINI_URL = 'http://127.0.0.1:' + speech.address().port + '/v1beta'; process.env.GP_GEMINI_KEY = 'gemini-test-key';
{ const h0 = SP.hear.length, s0 = SP.say.length;
  let g = await call('callHear', ['cora', '1234', wav(16000), 'km']); const hc = GM.calls[GM.calls.length - 1];
  ok('Gemini: what is said comes back as words, the key in a header and the WAV inline', g.ok && g.text === 'I need to call Sokha' && hc.key === 'gemini-test-key' && hc.url.indexOf('key=') < 0 && hc.model === 'gemini-3.5-flash-lite' &&
    hc.body.contents[0].parts[1].inline_data.mime_type === 'audio/wav' && /Khmer/.test(hc.body.contents[0].parts[0].text) && hc.body.generationConfig.responseMimeType === 'application/json', JSON.stringify(g));
  GM.heard = { speech: false, text: 'made up words' };
  ok('Gemini: silence or noise is nothing heard, never made-up words', (g = await call('callHear', ['cora', '1234', wav(16000), 'en'])).ok && g.text === '');
  GM.heard = { speech: true, text: 'សួស្តី តើ សប្តាហ៍ នេះ ?' };
  ok('Gemini: Khmer comes back without spaces between its words', (await call('callHear', ['cora', '1234', wav(16000), 'km'])).text === 'សួស្តីតើសប្តាហ៍នេះ?');
  g = await call('callSay', ['cora', '1234', 'Good. What matters most?', 'en']); const sc = GM.calls[GM.calls.length - 1], wv = Buffer.from(g.audio || '', 'base64');
  ok('Gemini: the coach’s words come back as a WAV the phone can play', g.ok && g.mime === 'audio/wav' && wv.toString('latin1', 0, 4) === 'RIFF' && wv.readUInt32LE(24) === 24000 && wv.length === 4844 &&
    sc.tts && sc.model === 'gemini-3.8-flash-lite-tts' && sc.body.contents[0].parts[0].text === 'Good. What matters most?', JSON.stringify({ ok: g.ok, err: g.err, n: wv.length }));
  ok('Gemini: Azure was not asked', SP.hear.length === h0 && SP.say.length === s0);
  GM.gone = ['gemini-3.5-flash-lite', 'gemini-3.8-flash-lite-tts']; GM.heard = { speech: true, text: 'still here' };
  ok('Gemini: a model that is gone → the next one', (await call('callHear', ['cora', '1234', wav(16000), 'en'])).text === 'still here' && GM.calls[GM.calls.length - 1].model === 'gemini-flash-lite-latest' &&
    (await call('callSay', ['cora', '1234', 'hi', 'en'])).ok && GM.calls[GM.calls.length - 1].model === 'gemini-3.8-flash-tts');
  GM.gone = []; GM.code = 403;
  ok('Gemini: a key that doesn’t work says it is the speech key', (await call('callHear', ['cora', '1234', wav(16000), 'en'])).err === 'bad_speech_key' && (await call('callSay', ['cora', '1234', 'hi', 'en'])).err === 'bad_speech_key');
  GM.code = 503;
  ok('Gemini: busy on every model says busy', (await call('callHear', ['cora', '1234', wav(16000), 'en'])).err === 'busy');
  GM.code = 200; delete process.env.AZURE_SPEECH_KEY;
  ok('the call is on with Google’s key alone', (await call('getMyBoot', ['cora', '1234'])).call === true);
  process.env.AZURE_SPEECH_KEY = 'azure-test-key'; delete process.env.GP_GEMINI_KEY; }
C.reply = 'timeout';
ok('a coach that is too slow says so (the page then uses the background door)', (await call('callTurn', ['cora', '1234', { mode: 'week', messages: [{ role: 'user', content: 'x' }] }])).err === 'slow');
const id = 'cd'.repeat(16);
C.reply = { reply: 'From the background.', end: false };
await api.runCallJob('cora', '1234', id, { mode: 'week', messages: [{ role: 'user', content: 'hi' }] });
ok('in the background: kept for her alone, read once', (await call('voiceResult', ['kanha', '1234', id])).ok === false && (await call('voiceResult', ['cora', '1234', id])).reply === 'From the background.');
const boot = await call('getMyBoot', ['cora', '1234']);
ok('the boot says calls are on', boot.call === true);
delete process.env.AZURE_SPEECH_KEY;
ok('with no speech key calls are off (the typed coach stays)', (await call('callTurn', ['cora', '1234', { messages: [{ role: 'user', content: 'y' }] }])).err === 'not_set_up' && (await call('getMyBoot', ['cora', '1234'])).call === false && (await call('getMyBoot', ['cora', '1234'])).voice === true);
process.env.AZURE_SPEECH_KEY = 'azure-test-key';

console.log('=== the page ===');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const BG = { n: 0, block: false };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/voice-background') === 0) {
    let b = ''; for await (const c of req) b += c; const j = JSON.parse(b || '{}');
    res.writeHead(202); res.end(); BG.n++;
    if (j.kind === 'call') setTimeout(() => api.runCallJob(j.user, j.pin, j.id, j.payload), 0);
    else if (!j.kind) setTimeout(() => api.runVoiceJob(j.user, j.pin, j.id, j.text, j.opts), 0);
    return;
  }
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(await rr.text()); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r2) => srv.listen(0, r2));
const BASE = 'http://127.0.0.1:' + srv.address().port;
/* Chromium's made-up microphone (a beep every second) and no question about using it */
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(Object.assign(opts.small ? { viewport: { width: 320, height: 640 } } : { ...devices['iPhone 13'] }, { timezoneId: 'Asia/Phnom_Penh', permissions: ['microphone'] }));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|ERR_|404|play\(\)|NotSupported/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', (d) => d.accept());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(700);
  await page.evaluate(() => { S.callPollMs = 150; S.gvPollMs = 150; S.coachPollMs = 150; });
  return { ctx, page };
}
const state = (page) => page.evaluate(() => S.call && S.call.state);
{
  const { ctx, page } = await open('cora');
  await page.evaluate(() => jpOpen_('plan')); await page.waitForSelector('#coachGo_plan', { timeout: 10000 });
  ok('Jobs & your plan: “Copy for my AI” is gone; the coach has Call and Type instead', !(await page.$('[data-jpai]')) && !(await page.$('.jpAi')) && !!(await page.$('#coachGo_plan [data-callgo="plan"]')) && /Type instead/.test(await page.$eval('#coachGo_plan', (e) => e.innerText)));
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  ok('☰ has “Call the coach”', !!(await page.$('.drawer [data-menu-item="coachcall"]')));
  await page.click('.drawer [data-menu-item="coachcall"]'); await page.waitForSelector('#callStart', { timeout: 5000 });
  ok('… it opens the call screen: what it is, Khmer or English, where the words go', await page.$$eval('[data-calllang]', (e) => e.length) === 2 && /Microsoft/.test(await page.$eval('.callFine', (e) => e.innerText)) && /this week/.test(await page.$eval('.callLead', (e) => e.innerText)));
  if (process.env.CALL_SHOTS) await page.screenshot({ path: process.env.CALL_SHOTS + '/call-ready.png' });
  const say0 = SP.say.length, hear0 = SP.hear.length;
  C.reply = { reply: 'Friday is close. What is the first step on the budget?', end: false };
  SP.text = 'I need to finish the budget by Friday';
  await page.click('#callStart');
  await page.waitForFunction(() => S.call && S.call.state === 'listening', null, { timeout: 15000 });
  ok('Start: the coach greets her out loud, by name, then listens', SP.say.length === say0 + 1 && /Hi Cora!/.test(SP.say[say0].ssml) && /Hi Cora!/.test(await page.$eval('#callLog', (e) => e.innerText)));
  await page.waitForFunction(() => S.call && S.call.talking, null, { timeout: 15000 });
  ok('the microphone hears someone talking (“I’m done talking” wakes up)', await page.$eval('#callDone', (e) => !e.disabled));
  const n0 = C.calls.length;
  await page.click('#callDone');
  await page.waitForFunction(() => S.call && S.call.log.length >= 3 && S.call.state === 'listening', null, { timeout: 20000 });
  h = SP.hear[SP.hear.length - 1];
  ok('what she said went to be written down as a 16 kHz WAV', SP.hear.length > hear0 && h.riff === 'RIFF' && h.rate === 16000 && h.bytes > 2000 && /language=en-US/.test(h.url), JSON.stringify(h));
  const log = await page.$eval('#callLog', (e) => e.innerText);
  ok('… her words and the coach’s answer are on the screen, and the answer was spoken', /finish the budget by Friday/.test(log) && /first step on the budget/.test(log) && /first step on the budget/.test(SP.say[SP.say.length - 1].ssml));
  ok('… Claude got the conversation', C.calls.length === n0 + 1 && /finish the budget/.test(C.calls[n0].messages[0].content));
  if (process.env.CALL_SHOTS) await page.screenshot({ path: process.env.CALL_SHOTS + '/call-live.png' });
  await page.click('#callMute'); await page.waitForTimeout(300);
  ok('Mute stops the listening', await page.evaluate(() => S.call.muted && !S.call.talking) && /Muted/.test(await page.$eval('#callState', (e) => e.innerText)));
  await page.click('#callMute');
  C.reply = { reply: 'Great plan. Go for it — goodbye!', end: true };
  await page.evaluate(() => callHeard_('That is all, thank you. Bye!'));
  await page.waitForFunction(() => S.call && S.call.state === 'ended', null, { timeout: 15000 });
  ok('when she says goodbye the coach says it too and the call ends by itself', /Call ended/.test(await page.$eval('#callEnded', (e) => e.innerText)) && !!(await page.$('#callTasks')));
  C.reply = { tasks: [{ title: 'Finish the budget', notes: '', due: '', time: '', list: '', people: [], steps: [] }], note: '', focus: [], plan: [], reflect: '' };
  const v0 = C.calls.length;
  await page.click('#callTasks');
  await page.waitForFunction(() => S.gv && S.gv.items && S.gv.items.length === 1, null, { timeout: 20000 });
  ok('“Make my tasks from this call”: the call goes to Talk it through, and its tasks wait to be checked', await page.evaluate(() => S.view === 'tasks' && S.gv.items[0].title === 'Finish the budget' && !S.call) &&
    /Coach: [\s\S]*Me: I need to finish the budget by Friday/.test(C.calls[v0].messages[0].content), String(C.calls[v0] && C.calls[v0].messages[0].content).slice(0, 200));
  ok('… the call screen is gone and the page scrolls again', await page.evaluate(() => !document.body.classList.contains('callOn') && !document.getElementById('callScreen')));
  await ctx.close();
}
{
  /* the year's plan on a call is the typed coach's own conversation; a slow answer goes through the background door */
  const { ctx, page } = await open('kanha', { small: true, km: true });
  await page.evaluate(() => { jpOpen_('plan'); }); await page.waitForSelector('#coachGo_plan [data-callgo="plan"]', { timeout: 10000 });
  await page.click('#coachGo_plan [data-callgo="plan"]'); await page.waitForSelector('#callStart');
  ok('in Khmer the call opens on Khmer, and fits a small phone', await page.$eval('[data-calllang="km"]', (e) => e.classList.contains('on')) && await page.evaluate(() => document.getElementById('callScreen').scrollWidth <= window.innerWidth + 1));
  await page.click('#callStart');
  await page.waitForFunction(() => S.call && S.call.state === 'listening', null, { timeout: 15000 });
  ok('… the coach greets in Khmer, in the Khmer voice', /km-KH-SreymomNeural/.test(SP.say[SP.say.length - 1].ssml) && /សួស្តី/.test(SP.say[SP.say.length - 1].ssml));
  let first = true; const bg0 = BG.n;
  C.reply = () => { if (first) { first = false; return 'timeout'; } return { reply: 'ល្អណាស់។', end: false, plan: PLAN }; };
  await page.evaluate(() => callHeard_('ខ្ញុំចូលចិត្តជួបមនុស្សថ្មី'));
  await page.waitForFunction(() => S.call && S.call.log.length >= 3 && S.call.state === 'listening', null, { timeout: 20000 });
  ok('a slow answer is asked again through the background door, and the call goes on', BG.n === bg0 + 1 && await page.evaluate(() => S.call.bg === true && S.coach.msgs.length === 2 && S.coach.plan && S.coach.plan.ready));
  ok('… Claude was sent her results and every job’s key', /<picks>[\s\S]*Community Service\|Evangelism/.test(C.calls[C.calls.length - 1].system[1].text));
  await page.click('#callEnd'); await page.waitForSelector('#callToCoach');
  await page.click('#callToCoach'); await page.waitForSelector('#coachPlan', { timeout: 5000 });
  ok('Hang up → “See my plan”: the coach’s page, with the conversation and Use this plan', await page.evaluate(() => S.view === 'coach' && !S.call) && !!(await page.$('#coachUse')) && /ខ្ញុំចូលចិត្តជួបមនុស្សថ្មី/.test(await page.$eval('#coachChat', (e) => e.innerText)));
  ok('… and the coach’s page offers to talk out loud', !!(await page.$('[data-callgo="plan"]')));
  await ctx.close();
}
{
  const { ctx, page } = await open('cora');
  await page.evaluate(() => { gptOpenPage_('week'); }); await page.waitForSelector('#gvOpen', { timeout: 10000 });
  await page.click('#gvOpen'); await page.waitForSelector('#gvCall [data-callgo="week"]');
  ok('Talk it through offers the call', /Call the coach instead/.test(await page.$eval('#gvCall', (e) => e.innerText)));
  await page.click('#gvCall [data-callgo="week"]'); await page.waitForSelector('#callStart');
  ok('… and steps aside for it', await page.evaluate(() => !S.gv && S.call.mode === 'week'));
  SP.code = 500; C.reply = 'rate';
  await page.click('#callStart');
  await page.waitForFunction(() => S.call && S.call.state === 'listening', null, { timeout: 20000 });
  ok('with the voice down the call still starts (the greeting is on the screen)', /Hi Cora!/.test(await page.$eval('#callLog', (e) => e.innerText)));
  SP.code = 200;
  await page.evaluate(() => callHeard_('one')); await page.waitForSelector('#callErr', { timeout: 10000 });
  ok('a busy coach says so and keeps listening; her line is not kept', /busy/.test(await page.$eval('#callErr', (e) => e.innerText)) && await page.evaluate(() => S.call.state === 'listening' && S.call.msgs.length === 0));
  await page.evaluate(() => callHeard_('two')); await page.waitForFunction(() => S.call.fails === 2 && S.call.state === 'listening', null, { timeout: 10000 });
  await page.evaluate(() => callHeard_('three')); await page.waitForFunction(() => S.call.state === 'ended', null, { timeout: 10000 });
  ok('three in a row end the call, saying why', !!(await page.$('#callErr')) && !(await page.$('#callTasks')));
  await page.click('#callClose');
  ok('Close puts the app back', await page.evaluate(() => !S.call && !document.body.classList.contains('callOn')));
  await ctx.close();
}
ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close(); speech.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
