/* The Library read aloud — for recorded books only since Dec 2026 (Gemini's voice, Admin → 🎧 Book audio): a
   book with no recording has Listen greyed ("Coming soon"); a recorded one has it, a 🎧 on its tile, and plays
   its file. The phone's own voice is off (LIB_PHONE_VOICE), switched on here so that player stays tested. 🎧 on a book page and in the reader. A stand-in for the
   phone's voice (speechSynthesis) records what is read: the screen's own words in
   order, the paragraph being read lit up, the page turned by itself at the end of a
   step and stopped at the final summary; ⏸ stops; the speed is kept; leaving the
   reader stops the voice; a Khmer book with no Khmer voice says so; with a Khmer
   voice it reads Khmer. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('library-audio-ui');
const OUT = tmpDir('library-audio-ui-out');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
}
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [ mk({ id: 'st1', name: 'Sreilea Chan', username: 'sreilea', email: 's@e.com' }), mk({ id: 'st2', name: 'Admin Two', username: 'adm', email: 'a@e.com', isAdmin: true }) ];
const audioAsked = [];
const lame = await import(REPO + '/node_modules/@breezystack/lamejs/dist/lamejs.js');
const enc = new (lame.Mp3Encoder || lame.default.Mp3Encoder)(1, 24000, 48);
const MP3 = Buffer.concat([Buffer.from(enc.encodeBuffer(new Int16Array(24000 * 3))), Buffer.from(enc.flush())]);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/audio') === 0) { audioAsked.push(req.url); res.writeHead(200, { 'Content-Type': 'audio/mpeg' }); res.end(MP3); return; }
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    const t = await r.text(); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(r => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
/* The phone's voice, stood in for: every utterance is recorded and "spoken" in 30ms. */
const FAKE = (opts) => {
  window.__spoken = []; window.__cancels = 0;
  const voices = [{ name: 'Samantha', lang: 'en-US', localService: true }].concat(opts.km ? [{ name: 'Khmer', lang: 'km-KH', localService: true }] : []);
  let q = [], busy = false, timer = null;
  const run = () => { if (busy || !q.length) return; busy = true; const u = q.shift(); window.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate, voice: u.voice && u.voice.name });
    timer = setTimeout(() => { busy = false; u.onend && u.onend({}); run(); }, 30); };
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; this.voice = null; };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => voices, speak: (u) => { q.push(u); run(); }, cancel: () => { window.__cancels++; q = []; if (timer) clearTimeout(timer); busy = false; },
    get speaking() { return busy; }, get pending() { return q.length > 0; }, addEventListener() {} } });
};
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(FAKE, { km: !!opts.kmVoice });
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.lib === 'km') localStorage.setItem('gp-lang', 'km'); }, { u: user, lib: opts.lib || '' });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  if (!opts.off) await page.evaluate(() => { LIB_PHONE_VOICE = true; });   // the phone's voice: off in the app, switched on here to keep that player tested
  await page.click('#menuBtn'); await page.waitForTimeout(250); await page.$eval('[data-menu-item="library"]', (b) => b.click()); await page.waitForTimeout(900);
  return { ctx, page };
}
const C = {}; vm.createContext(C); vm.runInContext(fs.readFileSync(PUBLIC + '/library.js', 'utf8') + ';this.L=GP_LIBRARY;', C);
const B = C.L.books.find(b => b.id === 'start-with-why'), N = B.insights.length;
const spoken = p => p.evaluate(() => window.__spoken.map(x => x.text).join(' '));
const step = p => p.evaluate(() => S.libStep);
{
  const { ctx, page } = await open('sreilea', { off: true });
  await page.click('[data-libbook="start-with-why"]'); await page.waitForTimeout(500);
  ok('a book with no recording has no 🎧 on its page', await page.$eval('#libListenStart', e => e.disabled));
  await page.click('#libStart'); await page.waitForTimeout(400);
  ok('… nor in the reader (the phone’s own voice is off)', !(await page.$('#libListen')) && !!(await page.evaluate(() => S.libAudioIdx)));
  await ctx.close();
}
{
  mem.index = { en: { 'start-with-why': { n: N + 2, v: 'abc123', voiceName: 'Charon' } }, km: {} };
  const { ctx, page } = await open('sreilea', { off: true });
  await page.waitForTimeout(600);
  ok('a recorded book has a 🎧 on its tile', !!(await page.$('.libTile .libTileAudio')));
  ok('… and 🎧 on its tile, not on the others', !!(await page.$('[data-libbook="start-with-why"] .libTileAudio')) && (await page.$$('.libTileAudio')).length === (await page.$$('[data-libbook="start-with-why"]')).length);
  await page.click('[data-libbook="start-with-why"]'); await page.waitForTimeout(500);
  ok('… its page has 🎧 Listen', !await page.$eval('#libListenStart', e => e.disabled));
  audioAsked.length = 0;
  await page.click('#libListenStart'); await page.waitForTimeout(900);
  ok('… which plays its own recording, page by page (the next one fetched ahead)', audioAsked.some(u => /book=start-with-why&step=0/.test(u)) && audioAsked.some(u => /step=1/.test(u)) && await page.evaluate(() => window.__spoken.length) === 0, audioAsked.join(' '));
  ok('… with ⏸ in the reader', /⏸/.test(await page.$eval('#libListen', e => e.textContent)));
  ok('a player bar: ⟲ 15, where it is, ⟳ 15 and the speed — the speed only there', !!(await page.$('#libPlayer #libBack15')) && !!(await page.$('#libSeek')) && !!(await page.$('#libFwd15')) && /1×/.test(await page.$eval('#libPRate', e => e.textContent)) && !(await page.$('#libRate')));
  await page.click('#libPRate'); await page.waitForTimeout(150);
  ok('… the speed steps up and the recording plays at it', /1\.25×/.test(await page.$eval('#libPRate', e => e.textContent)) && await page.evaluate(() => LIBA.el.playbackRate) === 1.25 && await page.evaluate(() => localStorage.getItem('gp-lib-rate')) === '1.25');
  for (let i = 0; i < 3; i++) { await page.click('#libPRate'); await page.waitForTimeout(80); }
  ok('… up to 2×, then round again', await page.evaluate(() => LIBA.el.playbackRate) === 2);
  await page.click('#libPRate'); await page.waitForTimeout(80);
  ok('… back to 0.75×', await page.evaluate(() => LIBA.el.playbackRate) === 0.75);
  await page.evaluate(() => localStorage.setItem('gp-lib-rate', '1'));
  await page.click('#libFwd15'); await page.waitForTimeout(900);
  ok('⟳ past the end of a screen goes on to the next', await page.evaluate(() => S.libStep) === 1 && !!(await page.$('#libPlayer')));
  await page.click('#libBack15'); await page.waitForTimeout(900);
  ok('⟲ at the start of a screen goes back to the one before', await page.evaluate(() => S.libStep) === 0);
  await page.setViewportSize({ width: 320, height: 640 }); await page.waitForTimeout(200);
  ok('… the bar fits a 320px phone', await page.evaluate(() => { const r = document.getElementById('libPlayer').getBoundingClientRect(); return r.left >= 0 && r.right <= 320 && document.documentElement.scrollWidth <= 320; }));
  await page.click('#libListen'); await page.waitForTimeout(200);
  ok('⏸ takes the bar away', !(await page.$('#libPlayer')));
  await ctx.close();
  const k = await open('sreilea', { off: true, lib: 'km' });
  await k.page.click('[data-libbook="start-with-why"]'); await k.page.waitForTimeout(1500);
  ok('read in Khmer, a book recorded only in English has no 🎧', await k.page.$eval('#libListenStart', e => e.disabled));
  await k.ctx.close();
  delete mem.index;
}
{
  const { ctx, page } = await open('sreilea');
  await page.click('[data-libbook="start-with-why"]'); await page.waitForTimeout(500);
  ok('switched on: a book page has 🎧 Listen next to Start reading', !await page.$eval('#libListenStart', e => e.disabled));
  await page.click('#libListenStart'); await page.waitForTimeout(250);
  ok('Listen opens the reader at the intro and starts reading it', await step(page) === 0 && /Intro/i.test(await spoken(page)) && (await spoken(page)).includes(B.vibe.slice(0, 20)));
  ok('… the paragraph being read is lit up', !!(await page.$('.libReaderBody .libSpeaking')));
  ok('… with ⏸ and the speed in the reader’s top bar', /⏸/.test(await page.$eval('#libListen', e => e.textContent)) && /1×/.test(await page.$eval('#libRate', e => e.textContent)));
  await page.waitForFunction(() => S.libStep === 1, null, { timeout: 15000 });
  ok('at the end of a step it turns the page by itself', true);
  await page.waitForTimeout(400);
  ok('… and reads key idea 1, its title first', (await spoken(page)).includes(B.insights[0].title) && /Key idea 1 of/i.test(await spoken(page)));
  ok('long paragraphs go in sentence-sized pieces', await page.evaluate(() => window.__spoken.every(x => x.text.length <= 400)));
  await page.click('#libRate'); await page.waitForTimeout(150);
  ok('the speed button steps up, and is kept on the phone', /1\.25×/.test(await page.$eval('#libRate', e => e.textContent)) && await page.evaluate(() => localStorage.getItem('gp-lib-rate')) === '1.25' &&
    await page.evaluate(() => window.__spoken[window.__spoken.length - 1].rate) === 1.25);
  await page.click('#libListen'); await page.waitForTimeout(200);
  const n = await page.evaluate(() => window.__spoken.length);
  await page.waitForTimeout(400);
  ok('⏸ stops the voice', await page.evaluate(() => window.__spoken.length) === n && !(await page.$('.libSpeaking')) && /🎧/.test(await page.$eval('#libListen', e => e.textContent)));
  await page.click('#libNext'); await page.waitForTimeout(300);
  ok('… and stays quiet while you read on by hand', await page.evaluate(() => window.__spoken.length) === n);
  await page.click('#libListen'); await page.waitForTimeout(200);
  await page.click('#libNext'); await page.waitForTimeout(300);
  ok('Next while listening reads the new step', await step(page) === 3 && (await spoken(page)).includes(B.insights[2].title));
  await page.evaluate(n => libGo_(n), N + 1); await page.waitForTimeout(200);
  await page.waitForFunction(() => !LIBA.on, null, { timeout: 15000 });
  ok('the final summary is read, then it stops there', await step(page) === N + 1 && (await spoken(page)).includes(B.oneLine.slice(0, 20)) && !!(await page.$('#libFinish')));
  await page.click('#libListen'); await page.waitForTimeout(150);
  const c0 = await page.evaluate(() => window.__cancels);
  await page.click('#libClose'); await page.waitForTimeout(300);
  ok('closing the reader stops the voice', await page.evaluate(() => !LIBA.on) && await page.evaluate(() => window.__cancels) > c0);
  await page.screenshot({ path: OUT + '/book-listen.png' });
  await ctx.close();
}
{
  const { ctx, page } = await open('sreilea', { lib: 'km' });
  await page.click('[data-libbook="start-with-why"]'); await page.waitForTimeout(1500);
  await page.click('#libListenStart'); await page.waitForTimeout(400);
  ok('a Khmer book on a phone with no Khmer voice says so, and reads nothing in English', await page.evaluate(() => window.__spoken.length) === 0 && /សំឡេងភាសាខ្មែរ/.test(await page.$eval('#msg', e => e.textContent)));
  await ctx.close();
}
{
  const { ctx, page } = await open('sreilea', { lib: 'km', kmVoice: true });
  await page.click('[data-libbook="start-with-why"]'); await page.waitForTimeout(1500);
  await page.click('#libListenStart'); await page.waitForTimeout(400);
  const s0 = await page.evaluate(() => window.__spoken[1] || {});
  ok('with a Khmer voice it reads the Khmer, in Khmer', s0.lang === 'km-KH' && s0.voice === 'Khmer' && /[ក-៿]/.test(s0.text || ''), JSON.stringify(s0).slice(0, 120));
  await page.screenshot({ path: OUT + '/reader-listen-km.png' });
  await ctx.close();
}
{
  /* Admin -> Book audio (03-library-org.js baHtml_): the sample and the whole Library, with Gemini's key set */
  process.env.GP_GEMINI_KEY = 'test-key';
  const { ctx, page } = await open('adm', { off: true });
  await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'bookaudio'; render(); });
  await page.waitForSelector('#baSample', { timeout: 8000 });
  ok('Admin -> Book audio: a sample with a voice for each language', (await page.$$('[data-bavoice^="en|"]')).length >= 4 && (await page.$$('[data-bavoice^="km|"]')).length >= 4 && !!(await page.$('#baBook')));
  await page.click('[data-bavoice="km|gemini:Sulafat"]'); await page.waitForTimeout(150);
  await page.click('[data-ba="sample"]'); await page.waitForTimeout(700);
  ok('... Make a sample says it is being made, in the voice picked', /Making the sample/.test(await page.$eval('#baSample', e => e.textContent)) && (mem.sample || {}).voices && mem.sample.voices.km === 'gemini:Sulafat');
  ok('... and Record every book offers both languages, or one', (await page.$$('#baAll [data-ba="start"]')).length === 3);
  await page.setViewportSize({ width: 320, height: 640 }); await page.waitForTimeout(200);
  ok('... and fits a small phone', await page.evaluate(() => document.documentElement.scrollWidth <= 322));
  await page.screenshot({ path: OUT + '/admin-book-audio.png', fullPage: true });
  await ctx.close();
  process.env.GP_GEMINI_KEY = '';
}
/* the list of recordings: a failed try is made again, the last one is kept on the phone, and a preview gets it too */
{ const { ctx, page } = await open('sreilea');
  const r = await page.evaluate(async () => { const real = run, seen = []; localStorage.removeItem('gp-lib-audio'); LIB_IDX_AGAIN_MS = 200; S.libAudioIdx = null; S.libAudioIdxAt = 0; S.libAudioIdxLoading = false;
    let n = 0; window.run = function (fn, a, ok2, bad) { if (fn !== 'libAudioIndex') return real.apply(null, arguments); n++; if (n === 1) return setTimeout(() => bad(new Error('offline')), 5); setTimeout(() => ok2({ ok: true, index: { en: { grit: { n: 11, v: 'x', voice: 'Charon' } }, km: {} } }), 5); };
    S.view = 'library'; libAudioIdxLoad_(); await new Promise((q) => setTimeout(q, 60)); seen.push(!!S.libAudioIdx); await new Promise((q) => setTimeout(q, 500)); seen.push(!!(S.libAudioIdx && S.libAudioIdx.en.grit), n);
    S.libAudioIdx = null; S.libAudioIdxAt = Date.now() + 9e5; libAudioIdxLoad_(); seen.push(!!(S.libAudioIdx && S.libAudioIdx.en.grit)); window.run = real; return seen; });
  ok('a failed try for the recordings is made again by itself', r[0] === false && r[1] === true && r[2] === 2, JSON.stringify(r)); ok('… and the last list is kept on the phone', r[3] === true);
  const pv = await page.evaluate(() => new Promise((q) => { S.demo = true; run('libAudioIndex', [], (d) => { S.demo = false; q(!!(d && d.ok && d.index)); }, () => { S.demo = false; q(false); }); })); ok('Look around gets the recordings too', pv);
  await ctx.close(); }
ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
