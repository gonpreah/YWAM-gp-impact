/* Rocks and tasks, joined (beta part 'rocktasks', teams/69-rocktasks.js) — on the page, against the real api.js.
   Dec 2026 (Uriah): rocks, the to-do list and the leadership meeting as one thing; "changing the view from Kanban to timeline to
   list". Every rock opens to its tasks; a tick moves the rock; List | Board | Timeline. Every name is made up.
   RT_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, SCORECARD_FIRST, ALL_NUMBERS, mmGo } from './env.mjs';
import { testNow, weekOf, quarterOf, weekYearOf, pinAll } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
/* one moment for the test and the page: a Wednesday in Cambodia. On the real clock the test counted the week in the machine's own time and
   the page in Cambodia's, so from Sunday 17:00 UTC (Monday in Cambodia) every "this week" figure sat a week apart (Dec 2026). */
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-18T10:00:00+07:00');

const TMP = tmpDir('rocktasks-ui');
const SHOTS = process.env.RT_SHOTS || tmpDir('rocktasks-ui-out');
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
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh', ...(opts.width ? { viewport: { width: opts.width, height: 700 } } : {}), ...(opts.dark ? { colorScheme: 'dark' } : {}) });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.route('**fonts.g**', (r) => r.abort());
  await page.addInitScript(SCORECARD_FIRST);
  await page.addInitScript(ALL_NUMBERS);   // the whole list, not only the core numbers   // this test is about the Scorecard: start the visit on it, not on Today
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-ask-test', '1');   /* this test is about the Scorecard: open on it, not on Today (31-today.js) */ if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  await page.evaluate(() => { S.view = 'ministry'; render(); window.scrollTo(0, 0); });
  await page.waitForTimeout(900);
  return { ctx, page };
}
/* a whole-page picture, without the bar that is fixed to the bottom of the screen lying across the middle of it */
const shot = async (p, file) => { await p.addStyleTag({ content: 'nav.bottom{display:none!important}' }).then(async (h) => { await p.screenshot({ path: file, fullPage: true }); await h.evaluate((e) => e.remove()); }); };
const txt = (p, sel) => p.$eval(sel, (e) => e.innerText).catch(() => '');
const tabLabels = (p) => p.$$eval('.mmTabs .gtTab', (b) => b.map((x) => x.textContent.trim()));
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const rocksIn = (p, sel) => p.$$eval(sel + ' .lmRock .lmName', (e) => e.map((x) => x.textContent));
const stored = (id) => mem.rocks.rocks.find((r) => r.id === id);
mem.beta = { open: { rocktasks: { at: 'now', by: 'Ada' } } };
const P = (u) => [u, '1234'];
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json();
/* tasks under leadership's rock, made through the real handler */
let r = await call('saveGpTask', [...P('dee'), { rockId: 'r4', title: 'Sign the builder', due: '2026-11-25' }]); const tA = r.saved;
await call('saveGpTask', [...P('dee'), { rockId: 'r4', title: 'Get three quotes', due: '2026-11-10' }]);
r = await call('saveGpTask', [...P('dee'), { rockId: 'r4', title: 'Walk the site' }]); await call('saveGpTask', [...P('dee'), { id: r.saved, done: true }]);
await call('saveGpTask', [...P('kim'), { rockId: 'r1', title: 'Book the pitch' }]);

console.log('=== a ministry’s page is as it was ===');
{
  const { ctx, page } = await open('kim');
  await mmGo(page, 'okr'); await page.waitForSelector('#rocksTab');
  ok('no view switch and no tasks under a rock on a ministry’s Rocks', !(await page.$('#rtSeg')) && !(await page.$('[data-rtbox]')) && !!(await page.$('[data-rockpct="r1"]')));
  await ctx.close();
}
console.log('=== Campus Leadership’s Rocks: each rock opens to its tasks ===');
{
  const { ctx, page } = await open('dee');
  await page.evaluate(() => { S.lwTab = 'okrs'; render(); }); await page.waitForSelector('#rocksTab');
  ok('the switch is there: List · Board · Timeline, List first', (await page.$$eval('#rtSeg [data-rtview]', (b) => b.map((x) => x.getAttribute('data-rtview') + (x.classList.contains('on') ? '*' : '')))).join() === 'list*,board,timeline');
  ok('a rock with tasks says how many are done', /1 of 3 tasks done/.test(await txt(page, '[data-rtbox="r4"] .rtHead')), await txt(page, '[data-rtbox="r4"] .rtHead'));
  ok('and has no slider: its progress is its tasks’', !(await page.$('[data-rockpct="r4"]')));
  await page.click('[data-rtopen="r4"]'); await page.waitForSelector('[data-rtbox="r4"] .rtTask');
  const names = await page.$$eval('[data-rtbox="r4"] .rtTaskTx', (e) => e.map((x) => x.textContent));
  ok('opened: its three tasks, the open ones first', names.join('|') === 'Get three quotes|Sign the builder|Walk the site', names);
  await page.click('[data-rttick="' + tA + '"]'); await page.waitForFunction(() => /2 of 3/.test(document.querySelector('[data-rtbox="r4"] .rtHead').textContent));
  ok('a tick moves the rock: 2 of 3, 67%', stored('r4').pct === 67 && stored('r4').taskDone === 2, stored('r4'));
  await page.fill('[data-rtadd="r4"]', 'Order the beds'); await page.keyboard.press('Enter');
  await page.waitForFunction(() => /2 of 4/.test(document.querySelector('[data-rtbox="r4"] .rtHead').textContent));
  ok('a task added on the rock is in the Leadership team’s list, given to the rock’s owner', mem.gpTasks.tasks.some((t) => t.title === 'Order the beds' && t.rockId === 'r4' && t.assignees.join() === 'dee') && stored('r4').pct === 50, stored('r4'));
  ok('nothing runs off a phone', (await sideways(page)) <= 0, await sideways(page));
  await shot(page, SHOTS + '/1-list.png');

  console.log('=== Board ===');
  await page.click('[data-rtview="board"]'); await page.waitForSelector('#rtBoard');
  const cols = await page.$$eval('#rtBoard .rtCol', (c) => c.map((x) => x.getAttribute('data-rtcol') + ':' + x.querySelectorAll('.rtCard').length));
  ok('four columns, leadership’s rocks and each department’s own', cols.join() === 'none:1,on:1,off:0,done:1', cols);
  ok('the page itself doesn’t slide sideways (the board scrolls inside)', (await sideways(page)) <= 0, await sideways(page));
  await page.click('[data-rtcard="r4"]'); await page.waitForSelector('#rtSel .rtTask');
  ok('a tap on a rock opens it under the board, tasks and all', (await page.$$('#rtSel .rtTask')).length === 4);
  await shot(page, SHOTS + '/2-board.png');
  await page.click('[data-rtcard="r3"]'); await page.waitForSelector('#rtSel [data-rockst="r3|off"]');
  await page.click('#rtSel [data-rockst="r3|off"]'); await page.waitForFunction(() => document.querySelector('[data-rtcol="off"] .rtCard'));
  ok('marking a rock off track moves its card', stored('r3').status === 'off' && (await page.$$('[data-rtcol="off"] [data-rtcard="r3"]')).length === 1);

  console.log('=== Timeline ===');
  await page.click('[data-rtview="timeline"]'); await page.waitForSelector('#rtTl');
  const tl = [(await page.$$('#rtTl .rtTlRow')).length, (await page.$$('#rtTl .rtTlNow')).length, (await page.$$('#rtTl [data-rtcard="r4"] .rtTlDot')).length];
  ok('a row a rock, today’s line, a dot a dated task', tl.join() === '3,3,2', tl);
  ok('a late task’s dot is marked', (await page.$$('#rtTl [data-rtcard="r4"] .rtTlDot.late')).length === 1);
  ok('still no sideways slide', (await sideways(page)) <= 0);
  await shot(page, SHOTS + '/3-timeline.png');
  ok('the view is remembered on the phone', (await page.evaluate(() => localStorage.getItem('gp-rt-view'))) === 'timeline');

  console.log('=== the meeting ===');
  await page.evaluate(() => { S.lwTab = 'board'; S.leadTab = 'meet'; lmT_().sec = 'rocks'; render(); });
  await page.waitForSelector('[data-rtbox="r4"]');
  ok('the meeting’s Rocks part shows each rock’s tasks', /2 of 4 tasks done/.test(await txt(page, '[data-rtbox="r4"] .rtHead')), await txt(page, '[data-rtbox="r4"] .rtHead'));
  await shot(page, SHOTS + '/4-meeting-rocks.png');
  await page.evaluate(() => { lmT_().sec = 'todos'; render(); });
  await page.waitForSelector('.rtMeetPick');
  ok('a new meeting task can be for a rock', (await page.$$eval('.rtMeetPick option', (o) => o.map((x) => x.value))).includes('r4'));
  r = await call('leadMeetTodo', [...P('dee'), { text: 'Call the roofer', owner: 'dee', rockId: 'r4' }]);
  ok('and it counts on that rock', r.ok && stored('r4').taskN === 5, stored('r4'));
  await ctx.close();
}
console.log('=== GP Tasks: a task says its rock, and can be taken off it ===');
{
  const { ctx, page } = await open('dee');
  await page.evaluate(() => { S.view = 'tasks'; render(); }); await page.waitForFunction(() => !!(window.S && S.gpt));
  await page.evaluate(() => { const L = S.gpt.lists.find((l) => l.dept === 'Campus Leadership'); S.gptList = L.id; render(); });
  await page.waitForSelector('.rtRockChip');
  ok('a task under a rock carries the rock’s name', /new dorm/.test(await txt(page, '.rtRockChip')));
  await page.evaluate((id) => { S.gptOpen = id; S.gptDraft = null; render(); }, tA); await page.waitForSelector('#gtDetail select[data-gptd="rockId"]');
  ok('its sheet has the rock picker, on its rock', (await page.$eval('#gtDetail select[data-gptd="rockId"]', (s) => s.value)) === 'r4');
  await page.selectOption('#gtDetail select[data-gptd="rockId"]', ''); await page.click('#gptSave'); await page.waitForFunction(() => !document.getElementById('gtDetail'));
  ok('taken off its rock from the sheet: the rock follows', !mem.gpTasks.tasks.find((t) => t.id === tA).rockId && stored('r4').taskN === 4, stored('r4'));
  await ctx.close();
}
console.log('=== on a computer ===');
{
  const { ctx, page } = await open('dee', { width: 1100 });
  await page.evaluate(() => { S.lwTab = 'okrs'; rtT_().view = 'board'; render(); }); await page.waitForSelector('#rtBoard');
  await shot(page, SHOTS + '/5-leadership-board.png');
  await page.evaluate(() => { rtT_().view = 'timeline'; render(); }); await page.waitForSelector('#rtTl');
  await shot(page, SHOTS + '/6-leadership-timeline.png');
  ok('the board and timeline draw on a wide screen', (await page.$$('#rtTl .rtTlRow')).length === 3);
  await ctx.close();
}
ok('no script errors', errors.length === 0, errors.slice(0, 3));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
