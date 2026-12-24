/* The department meeting (beta part 'deptmeet', teams/72-deptmeet.js) on the page, against the real api.js: a director runs a whole one,
   a ministry leader follows, a Campus Director opens any. DM_SHOTS=<folder> saves pictures. Made-up names. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { testNow, weekOf, quarterOf, weekYearOf, pinAll } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
/* one moment for the test and the page: a Wednesday in Cambodia. On the real clock the test counted the week in the machine's own time and
   the page in Cambodia's, so from Sunday 17:00 UTC (Monday in Cambodia) every "this week" figure sat a week apart (Dec 2026). */
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-18T10:00:00+07:00');

const TMP = tmpDir('deptmeet-ui');
const SHOTS = process.env.DM_SHOTS || tmpDir('deptmeet-ui-out');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'kim', name: 'Kim Coach', username: 'kim', leads: ['Youth Education|Sports'] }),
  mk({ id: 'dara', name: 'Dara Sok', username: 'dara', leads: ['Youth Education|Sports'] }),   // Rocks are for those who lead (Nov 2026)
  mk({ id: 'nel', name: 'Nel Member', username: 'nel' }),
  mk({ id: 'dee', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'oli', name: 'Oli Overseer', username: 'oli', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  mk({ id: 'ada', name: 'Ada Min', username: 'ada', dept: 'Skills Training', ministry: 'Technical', isAdmin: true }),
  mk({ id: 'pat', name: 'Pat Poipet', username: 'pat', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' })
];
const now = testNow(), wk = weekOf(now), year = weekYearOf(now), q = quarterOf(wk) + 1;
const nq = q === 4 ? { year: year + 1, q: 1 } : { year, q: q + 1 };
const rock = (id, dept, ministry, owner, title, status, note, extra) => Object.assign({ id, campus: 'siemreap', dept, ministry, owner, year, q, title, status, note, by: 'kim', at: now.toISOString(), updated: now.toISOString() }, extra || {});
mem.rocks = { seeded: 'test', rocks: [
  rock('r1', 'Youth Education', 'Sports', 'dara', 'Start a girls’ football league', 'on', 'Six teams signed up'),
  rock('r2', 'Youth Education', 'Sports', '', 'Train four new coaches', 'off', 'Only one so far'),
  rock('r3', 'Youth Education', '', '', 'Every ministry visits one school', 'on', '• Sports — 60%\n• Worship — 20%\n• YDC — 100%\n• Media — 0%'),
  rock('r4', 'Campus Leadership', '', 'dee', 'Open the new dorm', 'on', 'Roof first'),
  rock('r5', 'Campus Leadership', '', '', 'One staff retreat', 'done', ''),
  rock('r6', 'Campus Leadership', '', '', 'Poipet: a new well', 'on', '', { campus: 'poipet' }),
  rock('r7', 'Youth Education', 'Sports', 'kim', 'Next quarter: a summer camp', 'on', '', { year: nq.year, q: nq.q })
] };
/* what was there before rocks: stored objectives, shown folded and read only */
mem.okrs = [{ campus: 'siemreap', quarter: q === 1 ? 2 : q - 1, dept: 'Youth Education', id: 'o_old', objective: 'An objective from before rocks', kr: 'A key result', metricKey: '', target: 0, manualPct: 70, group: '', kind: '', current: 0, updated: '2026-08-10T03:00:00.000Z' }];
const weeks = []; for (let w = Math.max(1, wk - 3); w <= wk; w++) weeks.push(w);
const ent = (metric, vals) => weeks.map((w, i) => ({ campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', metric, week: w, year, value: vals[vals.length - weeks.length + i], updated: now.toISOString(), by: 'dara' }));
mem.entries = [].concat(ent('Games Played', [2, 6, 3, 5]), ent('Youth Participating', [30, 44, 38, 20]), ent('Salvations', [0, 1, 0, 2]));
mem.metricOverrides = [{ campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', hidden: [], custom: [], cadence: {}, goals: { 'Games Played': { goal: 4, dir: 'gte' }, 'Youth Participating': { goal: 40, dir: 'gte' } } }];

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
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
await new Promise((r) => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); } }
mem.beta = { open: { deptmeet: { at: '', by: 'ada' }, projects: { at: '', by: 'ada' }, myscore: { at: '', by: 'ada' } } };
mem.projects = { projects: [], issues: [
  { id: 'is_w', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'No whistle', note: '', status: 'open', level: 'dept', upAt: now.toISOString(), by: 'dara', at: now.toISOString() },
  { id: 'is_v', campus: 'siemreap', dept: 'Youth Education', ministry: '', title: 'The van is always full', note: '', status: 'open', by: 'kim', at: now.toISOString() }] };
const b = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {});
const errors = [];
async function open(user, opt, url) {
  const c = await b.newContext(Object.assign({}, devices['iPhone 13'], opt || {}));
  await c.addInitScript((u) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-game-intro', '1'); }, user);
  if (opt && opt.km) await c.addInitScript(() => { ['gp-lang', 'gp-lang-v2'].forEach((k) => localStorage.setItem(k, 'km')); });
  const p = await c.newPage(); p.on('pageerror', (e) => errors.push(user + ': ' + e.message)); p.on('dialog', (d) => d.accept());
  await p.goto(BASE + '/teams.html' + (url || '')); await p.waitForFunction(() => typeof S !== 'undefined' && S.me && !S.bootStale && !document.querySelector('#splash:not(.gone)'));
  return p;
}
const shot = (p, n) => p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true });
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const settle = (p) => p.waitForFunction(() => !S.dm.busy && !S.dm.loading);

console.log('=== the director’s own page ===');
let p = await open('oli');
await p.evaluate(() => { S.view = 'ministry'; S.lwTab = 'base'; render(); });
ok('a Department tab on the director’s page', await p.locator('[data-lwtab="dmeet"]').count() === 1);
await p.click('[data-lwtab="dmeet"]'); await p.waitForSelector('#dmHead');
ok('it opens on the meeting, with its parts', await p.locator('#dmHub [data-dmsec]').count() === 6 && await p.locator('[data-dmgo="start"]').count() === 1);
await shot(p, '1-hub'); ok('nothing wider than the phone', !(await wide(p)));
await p.click('[data-dmsec="score"]');
ok('the scorecard: last week against the goal', await p.locator('[data-dmscore*="Games Played"] .lwoMark').count() === 1);
await shot(p, '2-score');
await p.click('.lmBack'); await p.click('[data-dmsec="rocks"]');
ok('the rocks are the app’s own, the department’s and each ministry’s', await p.locator('[data-dmrocks=""] [data-rock="r3"]').count() === 1 && await p.locator('[data-dmrocks="Sports"] [data-rock="r1"]').count() === 1);
await p.click('.lmBack'); await p.click('[data-dmsec="issues"]');
ok('a pushed-up issue waits for the director', await p.locator('#dmWaiting [data-dmbring="is_w"]').count() === 1);
await shot(p, '3-issues');
await p.click('[data-dmbring="is_w"]'); await p.waitForSelector('[data-dmissue="is_w"]'); await settle(p);
await p.click('.lmBack');

console.log('=== a whole meeting ===');
await p.click('[data-dmgo="start"]'); await p.waitForSelector('#dmRun[data-dmpartnow="checkin"]'); await settle(p);
ok('the first part, two clocks', await p.locator('#dmPartClock').count() === 1);
await p.click('[data-dmhere="kim"]'); await p.waitForSelector('[data-dmhere="kim"][aria-pressed="true"]'); await settle(p);
await shot(p, '4-checkin');
const next = async (k) => { await p.click('.lmNav .btn:not(.ghost)'); await p.waitForSelector(`#dmRun[data-dmpartnow="${k}"]`); await settle(p); };
await next('score');
await p.locator('[data-dmoff^="score|"]').first().click(); await p.waitForFunction(() => S.dm.d && S.dm.d.issues.length === 3); await settle(p);
ok('an off-track number goes onto the issues list', mem.projects.issues.length === 3 && mem.projects.issues[2].dept === 'Youth Education' && !mem.projects.issues[2].ministry);
await next('rocks');
await p.click('[data-rockst="r3|off"]'); await p.waitForFunction(() => rkFind_('r3').status === 'off');
ok('a status tapped in the meeting is the rock’s own', mem.rocks.rocks.find((r) => r.id === 'r3').status === 'off');
await shot(p, '5-rocks');
await next('headlines');
await p.fill('[data-dmt="head"]', 'Forty at football'); await p.press('[data-dmt="head"]', 'Enter'); await p.waitForSelector('[data-dmheaddel]'); await settle(p);
await next('todos'); await next('issues');
await p.click('[data-dmissue="is_w"]'); await p.waitForSelector('[data-dmissue="is_w"][aria-pressed="true"]'); await settle(p);
await p.click('[data-dmissue="is_v"]'); await p.waitForSelector('[data-dmissue="is_v"][aria-pressed="true"]'); await settle(p);
await p.click('[data-dmgo="work"]'); await p.waitForSelector('[data-dmwork="is_w"]');
await p.fill('[data-dmt="itodo"]', 'Buy two whistles'); await p.evaluate(() => { S.dm.who.itodo = 'kim'; }); await p.click('[data-dmtodo="itodo"]'); await p.waitForFunction(() => S.dm.d.run.todos.length === 1); await settle(p);
ok('still on the same issue after a task', await p.locator('[data-dmwork="is_w"]').count() === 1);
await p.fill('[data-dmt="dec"]', 'Each coach keeps one'); await shot(p, '6-work');
await p.click('[data-dmhow="solved"]'); await p.waitForSelector('#dmSolved'); await settle(p);
await p.click('[data-dmgo="work"]'); await p.waitForSelector('[data-dmwork="is_v"]'); await p.click('[data-dmhow="up"]'); await p.waitForSelector('#dmUp'); await settle(p);
ok('↑ puts it on the leadership meeting’s agenda', mem['leadBoard:siemreap'].cards.some((c) => c.title === 'The van is always full'));
await shot(p, '7-issues-run');

console.log('=== a ministry leader follows ===');
const k = await open('kim');
await k.evaluate(() => { S.view = 'ministry'; render(); });
await k.click('#dmWayIn'); await k.waitForSelector('#dmRun[data-dmpartnow="issues"]');
ok('the same part, with nothing to run', await k.locator('.lmNav').count() === 0 && await k.locator('[data-dmissue]').count() === 0);
await shot(k, '8-leader');
await next('wrap');
await p.click('[data-dmbig3]'); await p.waitForSelector('[data-dmbig3][aria-pressed="true"]'); await settle(p);
ok('a new task goes into its owner’s big 3', mem.goals.some((g) => g.staffId === 'kim' && g.items.some((i) => i.text === 'Buy two whistles')));
await p.click('[data-dmrate="9"]'); await p.waitForSelector('[data-dmrate="9"][aria-pressed="true"]'); await settle(p);
await shot(p, '9-wrap');
await p.click('[data-dmgo="end"]'); await p.waitForSelector('#dmDone'); await settle(p);
ok('it ends with what was done', /2 issues settled · 1 new task/.test(await p.locator('#dmDone').innerText()), await p.locator('#dmDone').innerText());
await p.click('[data-dmsec="past"]'); ok('and is on record', await p.locator('#dmPast details').count() === 1);

console.log('=== the ones who oversee them all, and Khmer ===');
const d = await open('dee');
await d.evaluate(() => { S.view = 'ministry'; S.lwTab = 'board'; render(); });
await d.click('#lmHub [data-dmopen]'); await d.waitForSelector('#dmList');
await shot(d, '10-list');
await d.click('[data-dmpick="Youth Education"]'); await d.waitForSelector('#dmHead');
ok('a Campus Director opens any department’s', await d.locator('[data-dmgo="start"]').count() === 1);
await d.click('[data-dmgo="list"]'); await d.waitForSelector('#dmList'); ok('and goes back to the list', true);
const m = await open('oli', { km: true, viewport: { width: 320, height: 640 }, colorScheme: 'dark' });
await m.evaluate(() => { S.view = 'ministry'; S.lwTab = 'dmeet'; render(); }); await m.waitForSelector('#dmHead');
ok('Khmer at 320px fits', !(await wide(m)) && /ប្រជុំ/.test(await m.locator('#dmHead').innerText()));
await shot(m, '11-km');
/* what is waiting, the practice run, getting ready (87-deptlook.js) */
{
  const D0 = new Date(Date.now() + 7 * 36e5), iso = (x) => new Date(D0.getTime() + x * 864e5).toISOString().slice(0, 10), dow = D0.getUTCDay();
  mem['sports:siemreap'] = { teams: [{ id: 't1', name: 'Hidden Team', sport: 'football', days: [1, 2, 3, 4, 5, 6, 7], since: iso(-2), off: false, coaches: [] }], players: [], sess: [], coaches: [], kit: [] };
  const past = (mem['deptMeet:siemreap'].depts['Youth Education'].past || []).slice(); mem['deptMeet:siemreap'].depts['Youth Education'].past = []; mem['deptMeet:siemreap'].depts['Youth Education'].run = null; mem['deptMeet:siemreap'].depts['Youth Education'].day = dow;
  const q = await open('oli'); ok('My Home on the day: get ready, with a way in', await q.locator('#dlPrep[data-dlprep="0"] [data-dmopen]').count() === 1, await q.locator('main').innerText().then((x) => x.slice(0, 200)));
  ok('… and the bell says so', await q.evaluate(() => notifItems_().some((i) => /Youth Education meeting today/.test(i.text)))); await q.locator('#dlPrep').scrollIntoViewIfNeeded(); await shot(q, '12-prep');
  await q.click('#dlPrep [data-dmopen]'); await q.waitForSelector('#dlLook'); const lk = await q.locator('#dlLook').innerText(); ok('the page says what is waiting in each ministry', /2 practices aren’t written down/.test(lk) && /Nothing waiting: .*Intercession/.test(lk), lk); ok('nobody is named', !/Hidden/.test(lk)); ok('fits the phone', !(await wide(q))); await shot(q, '13-waiting');
  const had = mem.projects.issues.length; await q.click('#dlLook [data-dlissue="Sports|sp_due"]'); await q.waitForTimeout(600); ok('one tap puts it on the issues list', mem.projects.issues.length === had + 1 && /Sports: 2 practices/.test(mem.projects.issues[had].title));
  await q.click('#dlLook [data-dlissue="Sports|sp_due"]'); await q.waitForTimeout(400); ok('… once', mem.projects.issues.length === had + 1);
  /* practice */
  const before = JSON.stringify([mem.projects, mem.gpTasks || 0, mem['deptMeet:siemreap'], mem.rocks || 0]); await q.click('[data-dlgo="practice"]'); await q.waitForSelector('#dlDemo'); ok('a practice run: a made-up department, what to say open', /Nothing is saved/.test(await q.locator('#dlDemo').innerText()) && await q.locator('#dlSay[open]').count() === 1); await q.click('[data-dmhere="dl_a"]'); await shot(q, '14-practice');
  const next = async () => { await q.locator('.lmNav .btn').last().click(); await q.waitForTimeout(120); };
  await next(); ok('its numbers', await q.locator('#dmScore [data-dmscore]').count() === 2); await q.locator('#dmScore [data-dmoff]').first().click(); await next(); ok('its rocks, and no way to change a real one', await q.locator('[data-rockst]').count() === 0 && /Train two new leaders/.test(await q.locator('#dmRocks').innerText())); await next(); await q.fill('[data-dmt="head"]', 'Rain all week'); await q.click('[data-dmgo="headAdd"]'); ok('a headline', /Rain all week/.test(await q.locator('#dmHeads').innerText())); await next(); ok('last week’s tasks, by name', /Dara/.test(await q.locator('#dmTodos').innerText())); await next();
  const is = q.locator('#dmIssues [data-dmissue]'); ok('the number off track became an issue', await is.count() === 3); await is.first().click(); await q.click('[data-dmgo="work"]'); await q.fill('[data-dmt="dec"]', 'Ask the church'); await q.click('[data-dmhow="solved"]'); ok('decided', /Ask the church/.test(await q.locator('#dmSolved').innerText())); await next(); await q.click('[data-dmrate="9"]'); await q.click('[data-dmgo="end"]'); await q.waitForSelector('#dlLook');
  ok('it ends back on the real page', await q.locator('#dlDemo').count() === 0 && await q.locator('[data-dmgo="start"]').count() === 1); ok('nothing was saved or sent', JSON.stringify([mem.projects, mem.gpTasks || 0, mem['deptMeet:siemreap'], mem.rocks || 0]) === before);
  /* the real one still works */
  await q.click('[data-dmgo="start"]'); await q.waitForSelector('#dmRun'); ok('a real meeting has What do I say?, folded', await q.locator('#dlSay').count() === 1 && await q.locator('#dlSay[open]').count() === 0 && !!mem['deptMeet:siemreap'].depts['Youth Education'].run); await q.click('[data-dmpart="3"]'); await q.waitForSelector('#dmHeads'); ok('… and reads out what is waiting with the headlines', await q.locator('#dlLook').count() === 1); await shot(q, '15-headlines');
  const kq = await open('oli', { km: true, viewport: { width: 320, height: 640 } }); await kq.evaluate(() => { S.view = 'home'; render(); dmOpen_('Youth Education'); }); await kq.waitForSelector('#dmHeads'); ok('Khmer at 320px fits', !(await wide(kq)) && /ហ្វឹកហាត់/.test(await kq.locator('#dlLook').innerText())); await shot(kq, '16-km');
  await q.click('[data-dmgo="cancel"]').catch(() => {}); mem['deptMeet:siemreap'].depts['Youth Education'].past = past;
}
const n = await open('nel'); await n.evaluate(() => { S.view = 'ministry'; render(); });
ok('a member sees no way in', await n.locator('#dmWayIn').count() === 0);
ok('no script errors', !errors.length, errors);
await b.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
