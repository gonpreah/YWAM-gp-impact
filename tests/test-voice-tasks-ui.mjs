/* Talk it through → tasks, in the browser (Nov 2026): the microphone on GP Tasks, listening, the words sent once, the tasks to check, Add saving only what is ticked, the Calendar, a phone that cannot listen, Khmer, 320px. Real api.js, a stand-in for Claude. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('voice-tasks-ui');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'c1', name: 'Cora Cafe', username: 'cora', email: 'c@e.com' }),
  mk({ id: 'c2', name: 'Kanha Cafe', username: 'kanha', email: 'k@e.com' }),
  mk({ id: 'h1', name: 'Hana Host', username: 'hana', email: 'h@e.com', dept: 'Skills Training', ministry: 'Hospitality' }),
  mk({ id: 'l1', name: 'Uriah Lead', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' })
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
globalThis.__jobs = 0;
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/voice-background') === 0) {   // the background door: 202 at once, the job after
    let b = ''; for await (const c of req) b += c;
    res.writeHead(202); res.end(); globalThis.__jobs++;
    const j = JSON.parse(b || '{}');
    if (j.kind === 'hear') { globalThis.__hears = (globalThis.__hears || 0) + 1; setTimeout(() => api.runVoiceHear(j.user, j.pin, j.id, j.spoke), 0); return; }
    setTimeout(() => api.runVoiceJob(j.user, j.pin, j.id, j.text, j.opts), globalThis.__voiceSlow || 0);
    return;
  }
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    if (globalThis.__voiceSlow && b.indexOf('"voiceTasks"') > -1) await new Promise(r => setTimeout(r, globalThis.__voiceSlow));
    const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(r => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); } }
const day = n => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => {
    localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' }));
    if (a.km) localStorage.setItem('gp-lang', 'km');
    if (a.gvlang) localStorage.setItem('gp-gv-lang', a.gvlang);
    if (a.standalone) Object.defineProperty(navigator, 'standalone', { get: () => true });
    if (a.rec) {   // a phone that can listen: a stand-in SpeechRecognition the test speaks through
      window.SpeechRecognition = function () { var me = this; window.__rec = me; me.start = function () { me.started = true; }; me.abort = function () { me.started = false; }; me.stop = function () { me.started = false; if (me.onend) me.onend(); }; };
      window.__say = function (finals, live) { var res = finals.map(function (s) { var r = [{ transcript: s }]; r.isFinal = true; return r; }); if (live) { var r = [{ transcript: live }]; r.isFinal = false; res.push(r); } window.__rec.onresult({ results: res }); };
    } else { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; }
    if (a.mr) {   // a phone that can record: a stand-in MediaRecorder and microphone
      window.__tracks = 0;
      navigator.mediaDevices.getUserMedia = function () {
        if (window.__micBlocked) { var e = new Error('no'); e.name = 'NotAllowedError'; return Promise.reject(e); }
        window.__tracks++; return Promise.resolve({ getTracks: function () { return [{ stop: function () { window.__tracks--; } }]; } });
      };
      window.MediaRecorder = function (stream, o) { var me = this; window.__mr = me; me.mimeType = 'audio/mp4'; me.opts = o;
        me.start = function () { me.state = 'recording'; };
        me.stop = function () { me.state = 'inactive'; if (me.ondataavailable) me.ondataavailable({ data: new Blob([new Uint8Array(3000).fill(9)], { type: 'audio/mp4' }) }); setTimeout(function () { if (me.onstop) me.onstop(); }, 10); }; };
      window.MediaRecorder.isTypeSupported = function (t) { return t === 'audio/mp4'; };
    } else { delete window.MediaRecorder; }
  }, { u: user, km: !!opts.km, rec: opts.rec !== false, gvlang: opts.gvlang || '', standalone: !!opts.standalone, mr: !!opts.mr });
  await page.goto(BASE + (opts.path || '/teams.html?view=tasks'), { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForSelector('#gtAdd', { timeout: 6000 })
  await page.evaluate(() => { S.gvPollMs = 150; });
  await page.waitForTimeout(500);
  return { ctx, page };
}
const T = () => (mem.gpTasks || { tasks: [] }).tasks;
const txt = (p, s) => p.$eval(s, e => e.innerText).catch(() => '');
const SHOTS = process.env.SHOTS || '';

C.reply = function (req) {
  const u = req.messages[0].content;
  const L = (u.match(/(L\d+): Cafe/) || [])[1], P = (u.match(/(P\d+): Kanha Cafe/) || [])[1];
  return { note: '', tasks: [
    { title: 'Call the plumber', notes: 'About the kitchen sink', due: day(1), time: '', list: '', people: [], steps: [] },
    { title: 'Meet about the outreach', notes: '', due: day(3), time: '14:00', list: L, people: [P], steps: ['Book the room', 'Print the schedule'] },
    { title: 'Buy flowers', notes: '', due: '', time: '', list: '', people: [], steps: [] }
  ] };
};

/* ---------- a phone that can listen ---------- */
{
  const { ctx, page } = await open('cora');
  ok('the Inbox has the microphone by the ＋, and no Brain dump button', !!(await page.$('#gvOpen')) && !(await page.$('#gvDump')) && !!(await page.$('#gtAdd')));
  await page.click('[data-gptlist]:not(.on)'); await page.waitForSelector('#gvOpen');
  ok('another list has a microphone above the ＋', !!(await page.$('#gvOpen')) && !!(await page.$('#gtAdd')));
  const fab = await page.$eval('#gvOpen', e => e.getBoundingClientRect().bottom), plus = await page.$eval('#gtAdd', e => e.getBoundingClientRect().top);
  ok('… and they don\'t overlap', fab <= plus, fab + ' vs ' + plus);
  await page.click('[data-gptlist]:not(.on)'); await page.waitForSelector('#gvOpen');
  await page.click('#gvOpen'); await page.waitForTimeout(200);
  ok('it opens "Talk it through" with a box and Tap to talk', !!(await page.$('#gvSheet')) && !!(await page.$('#gvText')) && /Tap to talk/.test(await txt(page, '#gvMic')));
  ok('and says where the words go', /sent to Claude \(Anthropic\)/.test(await txt(page, '#gvSheet')));
  await page.click('#gvGo'); await page.waitForTimeout(150);
  ok('nothing said → it says so, and Claude isn\'t asked', /Say or type something first/.test(await txt(page, '#gvErr')) && C.calls.length === 0);
  await page.click('#gvMic'); await page.waitForTimeout(150);
  ok('tapping the microphone starts listening', /Listening/.test(await txt(page, '#gvMic')) && await page.evaluate(() => window.__rec.started === true && window.__rec.continuous === true && window.__rec.lang === 'en-US'));
  await page.evaluate(() => window.__say(['tomorrow I need to call the plumber'], 'and ask kanha'));
  ok('what is heard lands in the box as it comes', (await page.$eval('#gvText', e => e.value)) === 'tomorrow I need to call the plumber and ask kanha');
  await page.evaluate(() => window.__say(['tomorrow I need to call the plumber', 'and ask Kanha to meet about the outreach Friday at two'], ''));
  await page.click('#gvMic'); await page.waitForTimeout(150);
  ok('tapping again stops, and the words stay', /Tap to talk/.test(await txt(page, '#gvMic')) && /Friday at two$/.test(await page.$eval('#gvText', e => e.value)));
  await page.fill('#gvText', (await page.$eval('#gvText', e => e.value)) + ' also buy flowers');
  await page.click('#gvGo'); await page.waitForSelector('#gvItems', { timeout: 8000 });
  ok('Make my tasks sends the words once', C.calls.length === 1 && /also buy flowers\n<\/spoken>/.test(C.calls[0].messages[0].content));
  ok('… through the background function, so Netlify\'s 10-second limit can\'t cut it off', globalThis.__jobs === 1 && !Object.keys(mem).some(k => /^voiceJob:/.test(k)), globalThis.__jobs + ' ' + Object.keys(mem).filter(k => /^voiceJob:/.test(k)));
  const rows = await page.$$('[data-gvitem]');
  ok('three tasks to check, all ticked', rows.length === 3 && (await page.$$('.gvTick.on')).length === 3 && /Add 3 tasks/.test(await txt(page, '#gvAdd')));
  ok('each with its day and time', (await page.$eval('[data-gvf="0|due"]', e => e.value)) === day(1) && (await page.$eval('[data-gvf="1|due"]', e => e.value)) === day(3) && (await page.$eval('[data-gvf="1|time"]', e => e.value)) === '14:00');
  ok('a task with no day has its time box off', await page.$eval('[data-gvf="2|time"]', e => e.disabled));
  ok('the second is in the Cafe\'s list, for Kanha, with its steps', /Cafe/.test(await page.$eval('[data-gvf="1|listId"]', e => e.selectedOptions[0].textContent)) && /Kanha/.test(await txt(page, '[data-gvitem="1"] .gvWho')) && /Book the room/.test(await txt(page, '[data-gvitem="1"] .gvSteps')));
  ok('nothing is saved yet', T().length === 0);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('the sheet fits the phone', wide <= 1, String(wide));
  if (SHOTS) await page.screenshot({ path: SHOTS + '/voice-preview.png' });
  await page.click('[data-gvon="2"]'); await page.waitForTimeout(120);
  ok('unticking one leaves two to add', /Add 2 tasks/.test(await txt(page, '#gvAdd')) && (await page.$$('.gvItem.off')).length === 1);
  await page.fill('[data-gvf="0|title"]', 'Call the plumber about the sink');
  await page.fill('[data-gvf="0|due"]', day(2));
  await page.click('#gvAdd'); await page.waitForFunction(() => !document.getElementById('gvSheet'), null, { timeout: 8000 });
  const a = T().find(t => t.title === 'Call the plumber about the sink'), b = T().find(t => t.title === 'Meet about the outreach');
  ok('Add saves the two, as changed', T().length === 2 && a && a.due === day(2) && a.notes === 'About the kitchen sink', JSON.stringify(T().map(t => t.title)));
  ok('the meeting has its day, time, Kanha and two steps, in the Cafe\'s list', b && b.due === day(3) && b.time === '14:00' && b.assignees.join() === 'c2' && b.subs.length === 2 && mem.gpTasks.lists.find(l => l.id === b.listId).ministry === 'Cafe');
  ok('the plumber is in her Inbox', mem.gpTasks.lists.find(l => l.id === a.listId).scope === 'personal');
  ok('and the unticked one was not saved', !T().some(t => t.title === 'Buy flowers'));
  await page.waitForTimeout(300);
  ok('the page shows the new task', /Call the plumber about the sink/.test(await txt(page, '#main')));
  await ctx.close();
}
/* ---------- they are on the calendar ---------- */
{
  const { ctx, page } = await open('cora');
  await page.click('[data-cttab="calendar"]'); await page.waitForTimeout(900);
  ok('a task with a day shows on the Calendar', /Call the plumber about the sink|Meet about the outreach/.test(await txt(page, '#main')));
  await ctx.close();
}
/* ---------- the morning brain dump: the big button, today's focus, the day's plan, the Today card ---------- */
{
  const { ctx, page } = await open('cora');
  ok('the Inbox has the microphone, and no Today card yet', !!(await page.$('#gvOpen')) && !(await page.$('#gvToday')));
  C.reply = function (req) {
    const u = req.messages[0].content, o1 = (u.match(/(O\d+): Call the plumber about the sink/) || [])[1];
    return { note: '', reflect: 'A full week — thanks for saying so.', focus: [o1, 'T1'],
      plan: [{ time: '09:00', text: 'Staff meeting' }, { time: '10:30', text: 'Write the newsletter' }, { time: '', text: 'Walk with Kanha' }],
      tasks: [{ title: 'Write the newsletter', notes: '', due: day(0), time: '', list: '', people: [], steps: [] },
        { title: 'Plan the picnic', notes: '', due: '', time: '', list: '', people: [], steps: [] }] };
  };
  await page.click('#gvOpen'); await page.waitForSelector('#gvSheet');
  ok('it opens Talk it through', /Talk it through/.test(await txt(page, '#gvSheet .gtSheetHead')));
  await page.fill('#gvText', 'Full week. Staff meeting at nine, then the newsletter. Call the plumber. Plan the picnic sometime.');
  await page.click('#gvGo'); await page.waitForSelector('#gvItems', { timeout: 8000 });
  ok('her open tasks were sent along', /<open>\nO1: /.test(C.calls[C.calls.length - 1].messages[0].content));
  ok('the line it says back shows', /A full week/.test(await txt(page, '#gvReflect')));
  ok('today\'s focus: the new task starred, the open one listed', (await page.$$('.gvStar.on')).length === 1 && await page.$eval('[data-gvstar="0"]', e => e.classList.contains('on')) && /Call the plumber about the sink/.test(await txt(page, '#gvDay')));
  ok('the day\'s plan shows', /09:00[\s\S]*Staff meeting[\s\S]*Walk with Kanha/.test(await txt(page, '#gvPlan')));
  await page.click('[data-gvplanrm="2"]'); await page.waitForTimeout(100);
  ok('a plan line can be taken off', !/Walk with Kanha/.test(await txt(page, '#gvPlan')));
  await page.click('[data-gvstar="1"]'); await page.waitForTimeout(100);
  ok('a second new task can be starred (three at most)', (await page.$$('.gvStar.on')).length === 2 && /3 of 3/.test(await txt(page, '#gvDay')));
  await page.click('[data-gvoldrm]'); await page.waitForTimeout(100);
  ok('…and an open one taken off today', !(await page.$('[data-gvoldrm]')));
  if (SHOTS) await page.screenshot({ path: SHOTS + '/brain-dump-review.png' });
  await page.click('#gvAdd'); await page.waitForFunction(() => !document.getElementById('gvSheet'), null, { timeout: 8000 });
  await page.waitForTimeout(300);
  const me = mem.staff.find(x => x.username === 'cora'), nl = T().find(t => t.title === 'Write the newsletter'), pic = T().find(t => t.title === 'Plan the picnic');
  ok('the tasks are saved and today\'s plan kept on her record', nl && pic && me.dayPlan && JSON.stringify(me.dayPlan.focus) === JSON.stringify([nl.id, pic.id]) && me.dayPlan.plan.length === 2 && /A full week/.test(me.dayPlan.reflect), JSON.stringify(me.dayPlan));
  ok('the Today card shows the focus, the plan and the line', /Write the newsletter/.test(await txt(page, '#gvToday')) && /Plan the picnic/.test(await txt(page, '#gvToday')) && /Staff meeting/.test(await txt(page, '#gvToday')) && /A full week/.test(await txt(page, '#gvToday')) && /0 of 2 done/.test(await txt(page, '#gvToday')));
  ok('the microphone is still by the ＋', !!(await page.$('#gvOpen')));
  if (SHOTS) await page.screenshot({ path: SHOTS + '/brain-dump-today.png', fullPage: true });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('the Today card fits the phone', wide <= 1, String(wide));
  await page.click('#gvTodayClear'); await page.waitForFunction(() => !document.getElementById('gvToday'), null, { timeout: 8000 });
  ok('Clear takes today\'s plan off', !('dayPlan' in mem.staff.find(x => x.username === 'cora')));
  await ctx.close();
}
/* ---------- a phone that can't listen; when Claude can't answer; Khmer; 320px ---------- */
{
  const { ctx, page } = await open('cora', { rec: false, small: true, km: true });
  await page.click('#gvOpen'); await page.waitForTimeout(200);
  ok('without speech in the browser: no Tap to talk, a hint to use the keyboard\'s microphone', !(await page.$('#gvMic')) && !!(await page.$('#gvKeyHint')));
  const s = await txt(page, '#gvSheet');
  ok('in Khmer the sheet is in Khmer', /[ក-៿]/.test(s) && !/Talk it through|Make my tasks|Cancel|microphone/.test(s), s.slice(0, 200));
  C.reply = 'rate';
  await page.fill('#gvText', 'ទូរស័ព្ទទៅជាងទឹកថ្ងៃស្អែក'); await page.click('#gvGo'); await page.waitForSelector('#gvErr', { timeout: 8000 });
  ok('Claude busy → it says so and keeps the words', (await page.$eval('#gvText', e => e.value)) === 'ទូរស័ព្ទទៅជាងទឹកថ្ងៃស្អែក' && !!(await page.$('#gvGo:not([disabled])')));
  ok('the app\'s language went with the request: talking in Khmer, the note in Khmer', /talking in Khmer/.test(C.calls[C.calls.length - 1].system) && /note in Khmer/.test(C.calls[C.calls.length - 1].system));
  C.reply = { tasks: [], note: 'ខ្ញុំមិនបានឮអ្វីដែលត្រូវធ្វើទេ។' };
  await page.click('#gvGo'); await page.waitForSelector('#gvNote', { timeout: 8000 });
  ok('nothing to do → the note, and no Add to tap', /ខ្ញុំមិនបានឮ/.test(await txt(page, '#gvNote')) && await page.$eval('#gvAdd', e => e.disabled));
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('fits 320px', wide <= 1, String(wide));
  await page.click('#gvBack'); await page.waitForTimeout(150);
  ok('Say more goes back to the box with the words', (await page.$eval('#gvText', e => e.value)).length > 5);
  await page.click('#gvClose'); await page.waitForTimeout(150);
  ok('Cancel closes it', !(await page.$('#gvSheet')));
  await ctx.close();
}
/* ---------- the tasks app has it too; off without the key ---------- */
{
  const { ctx, page } = await open('cora', { path: '/tasks.html' });
  ok('GP Tasks, the app of its own, has the microphone', !!(await page.$('#gvOpen')) && !(await page.$('#gvDump')));
  await ctx.close();
  delete process.env.ANTHROPIC_API_KEY;
  const o = await open('cora');
  ok('with no key on the site there is no microphone at all', !(await o.page.$('#gvOpen')) && !(await o.page.$('#gvDump')) && !!(await o.page.$('#gtAdd')));
  await o.ctx.close();
}
/* ---------- never stuck: a phone that hears nothing, a slow answer ---------- */
process.env.ANTHROPIC_API_KEY = 'test-key-not-real';
{
  const { ctx, page } = await open('cora');
  await page.evaluate(() => { S.gvListenWait = 600; S.gvAskWait = 1200; });
  await page.click('#gvOpen'); await page.waitForSelector('#gvMic');
  await page.click('#gvMic'); await page.waitForTimeout(1000);
  ok('listening that hears nothing stops by itself and says so', !/Listening/.test(await txt(page, '#gvMic')) && /couldn’t hear anything/.test(await txt(page, '#gvErr')));
  await page.click('#gvMic'); await page.evaluate(() => window.__rec.onerror({ error: 'network' })); await page.waitForTimeout(200);
  ok('an error from the phone ends listening too', !/Listening/.test(await txt(page, '#gvMic')) && /Listening stopped/.test(await txt(page, '#gvErr')));
  globalThis.__voiceSlow = 2500; C.reply = { tasks: [{ title: 'Late one', notes: '', due: '', time: '', list: '', people: [], steps: [] }], note: '' };
  await page.fill('#gvText', 'call the plumber tomorrow'); await page.click('#gvGo'); await page.waitForTimeout(300);
  ok('asking shows it is working', /Working it out/.test(await txt(page, '#gvGo')));
  await page.waitForTimeout(1300);
  ok('an answer that takes too long gives the button back, with a word why', /Make my tasks/.test(await txt(page, '#gvGo')) && /too long/.test(await txt(page, '#gvErr')) && !(await page.$('#gvItems')));
  await page.waitForTimeout(1500);
  ok('… and the late answer, when it comes, doesn\'t jump in', !(await page.$('#gvItems')));
  await page.click('#gvGo'); await page.waitForTimeout(200);
  await page.click('#gvClose'); await page.waitForTimeout(200);
  ok('Cancel works while it is working', !(await page.$('#gvSheet')));
  await page.waitForTimeout(2500); globalThis.__voiceSlow = 0;
  await ctx.close();
}
/* ---------- Khmer ---------- */
{
  const { ctx, page } = await open('cora');
  await page.click('#gvOpen'); await page.waitForSelector('[data-gvlang]');
  ok('the sheet asks which language you are talking in, English to start in an English app', await page.$eval('[data-gvlang="en"]', b => b.classList.contains('on')));
  await page.click('[data-gvlang="km"]'); await page.waitForTimeout(150);
  ok('picking ខ្មែរ is kept on the phone', await page.evaluate(() => localStorage.getItem('gp-gv-lang')) === 'km' && await page.$eval('[data-gvlang="km"]', b => b.classList.contains('on')));
  ok('… and on an iPhone it says Khmer talking goes through Gboard', /Gboard/.test(await txt(page, '#gvKmHint')));
  await page.click('#gvMic'); await page.waitForTimeout(100);
  ok('the microphone listens in Khmer, whatever the app\'s language', await page.evaluate(() => window.__rec.lang === 'km-KH'));
  await page.evaluate(() => window.__rec.onerror({ error: 'language-not-supported' })); await page.waitForTimeout(150);
  ok('a phone that can\'t listen in Khmer says what to do instead', /can’t listen in Khmer/.test(await txt(page, '#gvErr')) && !/Listening/.test(await txt(page, '#gvMic')));
  C.calls.length = 0; C.reply = { tasks: [{ title: 'ទិញកាហ្វេ', notes: '', due: day(1), time: '', list: '', people: [], steps: [] }], note: '' };
  await page.fill('#gvText', 'ស្អែក ទិញកាហ្វេ'); await page.click('#gvGo'); await page.waitForSelector('#gvItems', { timeout: 8000 });
  ok('it sends that it was Khmer, and the Khmer task comes back to check', /ស្អែក tomorrow/.test(C.calls[0].system) && await page.$eval('.gvTitle', i => i.value) === 'ទិញកាហ្វេ');
  await ctx.close();
}
{
  const { ctx, page } = await open('cora', { standalone: true });
  await page.click('#gvOpen'); await page.waitForSelector('#gvSheet');
  ok('an iPhone Home Screen app gets the keyboard microphone, not the in-app one that hangs there', !(await page.$('#gvMic')) && !!(await page.$('#gvKeyHint')));
  await ctx.close();
}

/* ---------- Wispr-Flow style: recorded, written down and tidied by Gemini (a stand-in), into the box ---------- */
{
  const G = { calls: [], text: 'ស្អែក ទូរស័ព្ទទៅជាងទឹក ម៉ោង 3:00, then buy flowers.' };
  const gsrv = http.createServer((req, res) => { let b = ''; req.on('data', c => b += c); req.on('end', () => {
    G.calls.push(JSON.parse(b || '{}')); res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: G.text }] } }] })); }); });
  await new Promise(r => gsrv.listen(0, r));
  process.env.GP_GEMINI_URL = 'http://127.0.0.1:' + gsrv.address().port + '/v1beta';
  process.env.GP_GEMINI_KEY = 'gemini-test-key';
  Object.keys(mem).filter(k => /^voiceJob:/.test(k)).forEach(k => delete mem[k]);   // jobs given up on earlier
  const { ctx, page } = await open('cora', { standalone: true, rec: false, mr: true, gvlang: 'km' });
  await page.click('#gvOpen'); await page.waitForSelector('#gvSheet');
  ok('with the Gemini key, even an iPhone Home Screen app has Tap to talk (it records)', /Tap to talk/.test(await txt(page, '#gvMic')) && !(await page.$('#gvKeyHint')));
  ok('it says ums and corrections are cleaned up, and that the recording goes to Google', !!(await page.$('#gvHearHint')) && /Google \(Gemini\)/.test(await txt(page, '#gvHearFine')));
  await page.fill('#gvText', 'Already typed.');
  await page.click('#gvMic'); await page.waitForTimeout(150);
  ok('tapping records, with a clock, and Make my tasks waits', /Recording/.test(await txt(page, '#gvMic')) && !!(await page.$('#gvRecTime')) && await page.$eval('#gvGo', b => b.disabled) && await page.evaluate(() => window.__mr.state === 'recording'));
  await page.waitForTimeout(800);
  await page.click('#gvMic');
  await page.waitForFunction(() => /Already typed/.test((document.getElementById('gvText') || {}).value || '') && /ស្អែក/.test(document.getElementById('gvText').value), null, { timeout: 8000 });
  const box = await page.$eval('#gvText', e => e.value);
  ok('the tidied words land in the box, after what was typed', box === 'Already typed.\n\n' + G.text, JSON.stringify(box));
  const gc = G.calls[0];
  ok('Gemini got the recording once, as mp4, with "mostly Khmer"', G.calls.length === 1 && globalThis.__hears === 1 && gc.contents[0].parts[1].inline_data.mime_type === 'audio/mp4' && /mostly talking in Khmer/.test(gc.contents[0].parts[0].text));
  const trk = await page.evaluate(() => window.__tracks); ok('the microphone was let go, and nothing is left on the server', trk === 0 && !Object.keys(mem).some(k => /^voice(Audio|Job):/.test(k)), trk + ' ' + Object.keys(mem).filter(k => /^voice/.test(k)));
  ok('Claude has not been asked yet — the words are there to read first', /Tap to talk/.test(await txt(page, '#gvMic')) && !(await page.$eval('#gvGo', b => b.disabled)));
  C.calls.length = 0; C.reply = { tasks: [{ title: 'ទូរស័ព្ទទៅជាងទឹក', notes: '', due: day(1), time: '15:00', list: '', people: [], steps: [] }], note: '' };
  await page.click('#gvGo'); await page.waitForSelector('#gvItems', { timeout: 8000 });
  ok('then Make my tasks sends the tidied words to Claude', C.calls.length === 1 && /ស្អែក ទូរស័ព្ទទៅជាងទឹក/.test(C.calls[0].messages[0].content));
  await page.click('#gvBack'); await page.waitForTimeout(150);
  await page.evaluate(() => { window.__micBlocked = true; });
  await page.click('#gvMic'); await page.waitForTimeout(200);
  ok('a blocked microphone says so', /blocked/.test(await txt(page, '#gvErr')) && /Tap to talk/.test(await txt(page, '#gvMic')));
  await page.evaluate(() => { window.__micBlocked = false; });
  await page.click('#gvMic'); await page.waitForTimeout(150);
  await page.click('#gvClose'); await page.waitForTimeout(150);
  ok('Cancel while recording stops it and lets the microphone go', !(await page.$('#gvSheet')) && await page.evaluate(() => window.__tracks === 0));
  await ctx.close();
  delete process.env.GP_GEMINI_KEY; gsrv.close();
}

/* Page assistance uses the same background job but no task or directory context. */
{
  const {ctx,page}=await open('cora');
  await page.evaluate(()=>{ S.view='week'; render(); });
  await page.waitForSelector('#gaOpen',{timeout:5000});
  await page.evaluate(()=>{
    S.leadForm={type:'project',title:'Library',notes:'Private draft'};
    document.getElementById('main').insertAdjacentHTML('beforeend','<input data-lf="title" value="Library"><textarea data-lf="notes" maxlength="2000">Private draft</textarea><button id="leadSave">Save</button>');
  });
  const count=T().length;
  C.reply={reply:'Review your note',edits:[{index:1,value:'Shelves installed'},{index:29,value:'bad'},{index:1,value:'duplicate'}]};
  await page.click('#gaOpen'); await page.fill('#gvText','We installed shelves today'); await page.click('#gvGo');
  await page.waitForSelector('#gaApply',{timeout:7000});
  const raw=C.calls.at(-1).messages[0].content;
  ok('only the project title and field labels go with the words',JSON.parse(raw).summary==='Project · Library' && !/Private draft|Kanha|plumber/.test(raw));
  ok('a draft leaves the form untouched and ignores duplicate or unknown edits',await page.inputValue('[data-lf=notes]')==='Private draft' && await page.locator('[data-ga]').count()===1);
  await page.click('#gaApply');
  ok('appends to the open draft without saving tasks',await page.inputValue('[data-lf=notes]')==='Private draft\nShelves installed' && count===T().length);
  await page.click('#gaOpen'); await page.fill('#gvText','More shelves'); await page.click('#gvGo');
  await page.waitForSelector('#gaApply',{timeout:7000});
  await page.evaluate(()=>{document.querySelector('[data-lf=notes]').value='Changed';});
  await page.click('#gaApply');
  ok('a stale proposal cannot overwrite a newer edit',await page.inputValue('[data-lf=notes]')==='Changed');
  const safeguards=await page.evaluate(()=>{
    const d={data:{counted:{oneonone:2,partner:1}},draft:{oneonone:1,partner:0}};
    S.leadDay=d;
    document.querySelector('#leadSave').remove();
    document.getElementById('main').insertAdjacentHTML('beforeend','<button id="daySave">Done</button>');
    S.gv={page:gaPage_(),view:S.view,user:S.me.id};
    gaReview_(S.gv,{reply:'Counts',edits:[{index:0,value:'5'},{index:1,value:'0'}]});
    const changes=S.gv.review.changes.length;
    gaDraw_(); gaApply_(S.gv);
    return [changes,d.draft.oneonone,d.draft.partner];
  });
  ok('daily totals exclude existing logs and cannot fall below them',safeguards.join()==='1,3,0',safeguards);
  const rock=await page.evaluate(()=>{
    S.rk={form:{title:'Welcome',pct:20,note:'First day'}};
    document.getElementById('main').insertAdjacentHTML('beforeend','<div id="rkForm"><input data-rkf="title" value="Welcome" maxlength="120"><input type="range" step="5" value="20" data-rkfpct><textarea data-rkf="note" maxlength="1200">First day</textarea></div>');
    S.gv={page:gaPage_(),view:S.view,user:S.me.id};
    gaReview_(S.gv,{edits:[{index:1,value:'150'}]});
    const bad=S.gv.review.changes.length;
    gaReview_(S.gv,{edits:[{index:1,value:'75'},{index:2,value:'Mentors ready'}]});
    gaDraw_(); document.querySelector('[data-ga="1"]').checked=false;
    gaApply_(S.gv);
    return [bad,document.querySelector('[data-rkfpct]').value,document.querySelector('[data-rkf="note"]').value];
  });
  ok('Rock progress stays in range and deselected notes stay untouched',rock.join()==='0,75,First day',rock);
  await page.click('#gaOpen'); await page.fill('#gvText','Call tomorrow'); await page.click('#gaTasks');
  await page.waitForSelector('#gvText',{timeout:6000});
  ok('hand off to Tasks keeps the words for review',await page.inputValue('#gvText')==='Call tomorrow');
  await ctx.close();
}

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
