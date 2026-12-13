/* The coach on Jobs & your plan (Dec 2026, Uriah): a chat with Claude on the base's key, in the background, the plan it puts together used as a draft only. Real api.js, a stand-in for Claude. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('coach');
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
const PLAN = { ready: true, why: 'I love bringing people together.', quarters: [
  { q: 1, first: 'Community Service|Evangelism', second: 'Community Service|Cafe', note: '' }, { q: 2, first: 'Community Service|Evangelism', second: '', note: '' },
  { q: 3, first: 'x:timeoff', second: '', note: 'July, three weeks home' }, { q: 4, first: 'Youth Education|Sports', second: 'Community Service|Evangelism', note: '' }] };
C.reply = { reply: 'Hi Cora! What do you love doing most?', plan: { ready: false, why: '', quarters: [] } };

console.log('=== the server ===');
let r = await call('coachTurn', ['cora', '1234', { messages: [{ role: 'user', content: 'I love people' }], context: 'Strengths: Gatherer', year: 2027, lang: 'en' }]);
ok('a turn: the coach’s reply, no plan yet', r.ok && /What do you love/.test(r.reply) && r.plan.ready === false);
const req = C.calls[C.calls.length - 1];
ok('… Claude is asked with the context, her first name, the year and a JSON answer', req.model === 'claude-opus-5-5' && /<context>[\s\S]*Gatherer/.test(req.messages[0].content) && /Cora/.test(req.system) && /2027/.test(req.system) && req.output_config.format.type === 'json_schema');
r = await call('coachTurn', ['cora', '1234', { messages: [{ role: 'assistant', content: 'hello' }, { role: 'user', content: 'a' }, { role: 'user', content: 'b' }], context: '' }]);
ok('… the conversation is tidied: it starts with her, and two of her lines in a row are one', C.calls[C.calls.length - 1].messages.length === 1 && /a\n\nb/.test(C.calls[C.calls.length - 1].messages[0].content));
ok('nothing to answer is refused', (await call('coachTurn', ['cora', '1234', { messages: [] }])).err === 'empty');
ok('an applicant, or a wrong PIN, gets nothing', (await call('coachTurn', ['appl', '1234', { messages: [{ role: 'user', content: 'x' }] }])).ok === false &&
  (await call('coachTurn', ['cora', '0000', { messages: [{ role: 'user', content: 'x' }] }])).ok === false);
C.reply = { reply: 'Here is your plan.', plan: Object.assign({}, PLAN, { quarters: PLAN.quarters.concat([{ q: 7, first: 'x', second: '', note: '' }]) }) };
r = await call('coachTurn', ['cora', '1234', { messages: [{ role: 'user', content: 'yes' }] }]);
ok('a plan for four quarters comes back ready (a quarter that isn’t one is dropped)', r.ok && r.plan.ready && r.plan.quarters.length === 4 && r.plan.quarters[2].note === 'July, three weeks home');
C.reply = { reply: 'x', plan: { ready: true, why: '', quarters: PLAN.quarters.slice(0, 2) } };
ok('… and is not ready without all four', (await call('coachTurn', ['cora', '1234', { messages: [{ role: 'user', content: 'y' }] }])).plan.ready === false);
C.reply = 'auth';
ok('a key that doesn’t work says so', (await call('coachTurn', ['cora', '1234', { messages: [{ role: 'user', content: 'y' }] }])).err === 'bad_key');
const id = 'ab'.repeat(16);
C.reply = { reply: 'From the background.', plan: { ready: false, why: '', quarters: [] } };
await api.runCoachJob('cora', '1234', id, { messages: [{ role: 'user', content: 'hi' }] });
ok('in the background: kept for her alone, read once', (await call('voiceResult', ['kanha', '1234', id])).ok === false && (await call('voiceResult', ['cora', '1234', id])).reply === 'From the background.' &&
  (await call('voiceResult', ['cora', '1234', id])).pending === true);
delete process.env.ANTHROPIC_API_KEY;
ok('with no key, the coach is off', (await call('coachTurn', ['cora', '1234', { messages: [{ role: 'user', content: 'y' }] }])).err === 'not_set_up');
process.env.ANTHROPIC_API_KEY = 'test-key-not-real';

console.log('=== the page ===');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/voice-background') === 0) {
    let b = ''; for await (const c of req) b += c; const j = JSON.parse(b || '{}');
    res.writeHead(202); res.end();
    if (j.kind === 'coach') setTimeout(() => api.runCoachJob(j.user, j.pin, j.id, j.payload), 0);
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
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', (d) => d.accept());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(700);
  await page.evaluate(() => { S.coachPollMs = 150; });
  return { ctx, page };
}
{
  const { ctx, page } = await open('cora');
  await page.evaluate(() => jpOpen_('plan')); await page.waitForSelector('[data-coachgo]', { timeout: 10000 });
  ok('Jobs & your plan has “Talk to the coach”', /Talk to the coach/.test(await page.$eval('#coachGo_plan', (e) => e.innerText)));
  await page.click('[data-coachgo="plan"]'); await page.waitForSelector('#coachIn');
  ok('… the coach greets her by name and asks about the year', /Hi Cora!/.test(await page.$eval('#coachChat', (e) => e.innerText)));
  C.reply = { reply: 'Gatherers love Community Night. Would Evangelism suit you?', plan: { ready: false, why: '', quarters: [] } };
  const n0 = C.calls.length;
  await page.fill('#coachIn', 'I love meeting new people'); await page.click('#coachSend');
  await page.waitForFunction(() => /Would Evangelism suit you/.test(document.getElementById('coachChat').innerText), null, { timeout: 10000 });
  ok('her message goes, and the coach answers (through the background)', C.calls.length === n0 + 1 && /I love meeting new people/.test(C.calls[n0].messages[C.calls[n0].messages.length - 1].content));
  ok('… the coach was told her results, every job’s key and the year', /<picks>[\s\S]*Community Service\|Evangelism/.test(C.calls[n0].messages[0].content) && /x:timeoff/.test(C.calls[n0].messages[0].content));
  C.reply = { reply: 'Here’s your plan — tap Use this plan.', plan: PLAN };
  await page.fill('#coachIn', 'Yes, that sounds right'); await page.press('#coachIn', 'Enter');
  await page.waitForSelector('#coachPlan', { timeout: 10000 });
  const pt = await page.$eval('#coachPlan', (e) => e.innerText);
  ok('the plan shows, quarter by quarter, with the note and the why', /Evangelism/.test(pt) && /July, three weeks home/.test(pt) && /bringing people together/.test(pt), pt.slice(0, 200));
  await page.click('#coachUse'); await page.waitForTimeout(1200);
  const jp = (mem.jobPlans || []).find((x) => x.staffId === 'c1');
  ok('“Use this plan” saves it as her draft — not handed in', jp && jp.q['1'].a === 'Community Service|Evangelism' && jp.q['1'].b === 'Community Service|Cafe' && jp.q['3'].a === 'x:timeoff' && jp.q['3'].note === 'July, three weeks home' && !jp.submitted && /bringing people/.test(jp.why || ''), JSON.stringify(jp));
  ok('… and takes her to her plan to check and hand in', await page.evaluate(() => S.view === 'jobs'));
  await ctx.close();
}
{
  const { ctx, page } = await open('kanha', { small: true });
  await page.evaluate(() => coachOpen_()); await page.waitForSelector('#coachIn');
  C.reply = 'rate';
  await page.fill('#coachIn', 'hello'); await page.click('#coachSend');
  await page.waitForSelector('#coachErr', { timeout: 10000 });
  ok('when the coach is busy it says so, and her words wait in the box', /busy/.test(await page.$eval('#coachErr', (e) => e.innerText)) && (await page.$eval('#coachIn', (e) => e.value)) === 'hello');
  ok('the coach fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await ctx.close();
}
{
  const { ctx, page } = await open('kanha', { km: true });
  await page.evaluate(() => coachOpen_()); await page.waitForSelector('#coachIn');
  ok('in Khmer the page is Khmer', !/Your coach|Type your answer|Let’s talk about/.test(await page.$eval('#main', (e) => e.innerText)));
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
