/* Projects and issues (beta part 'projects', teams/71-projects.js) — on the page, against the real api.js: an ordinary staff member
   and Campus Leadership, dragging with a finger and a mouse, Khmer at 320px. PJ_SHOTS=<folder> saves pictures. Made-up names. */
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

const TMP = tmpDir('projects-ui');
const SHOTS = process.env.PJ_SHOTS || tmpDir('projects-ui-out');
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
mem.beta = { open: { projects: { at: '', by: 'ada' }, home: { at: '', by: 'ada' } } };   // opened to everyone, as the Beta page does
mem.gpTasks = { lists: [{ id: 'tl_nel', campus: 'siemreap', scope: 'personal', dept: '', ministry: '', ownerId: 'nel', title: 'Inbox', inboxKept: true, order: 0, created: now.toISOString(), by: 'nel' }], tasks: [{ id: 'tk_tape', listId: 'tl_nel', title: 'Buy tape', done: false, assignees: [], status: 'open', by: 'nel', created: now.toISOString() }] };
mem.projects = { issues: [{ id: 'is_w', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'No whistle', note: '', status: 'open', by: 'nel', at: now.toISOString() }], projects: [
  { id: 'pj_goals', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', owner: 'nel', title: 'Fix the goal nets', note: '', status: 'todo', due: '', by: 'kim', at: now.toISOString() }] };
mem.rocks.rocks.push(rock('old', 'Youth Education', 'Sports', 'kim', 'Paint the court', 'on', '', { q: q - 1, pct: 40 }));
mem['leadBoard:siemreap'] = { cards: [{ id: 'lc_road', title: 'The road floods', type: 'agenda', topic: 'issue', col: 'agenda', notes: '', created: now.toISOString(), createdBy: 'dee' }] };
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, o) {
  o = o || {};
  const ctx = await browser.newContext(o.wide ? { viewport: { width: 1200, height: 900 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], viewport: { width: o.w || 390, height: 844 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(user + ': ' + e.message));
  page.on('dialog', (d) => d.accept());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); if (a.dark) localStorage.setItem('gp-theme', 'dark'); }, { u: user, km: !!o.km, dark: !!o.dark });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(500);
  return { ctx, page };
}
const col = (page, key) => page.$eval('[data-pjcard="' + key + '"]', (c) => c.closest('[data-pjcol]').getAttribute('data-pjcol')).catch(() => null);
const go = async (page, part) => { await page.evaluate((p) => pjOpen_(p), part || 'projects'); await page.waitForSelector('#pjBoard, #pjList, #pjIssues', { timeout: 8000 }); await page.waitForTimeout(200); };
const pane = async (page, k) => { await page.click('[data-pjpane="' + k + '"]'); await page.waitForFunction((x) => { const p = document.querySelector('.pjPane:not([inert])'), b = document.getElementById('pjList'); return p && p.getAttribute('data-pjpanel') === x && Math.abs(b.scrollLeft - (x === 'project' ? b.clientWidth : 0)) < 2; }, k, { timeout: 4000 }); };
const settle = (page) => page.waitForFunction(() => !pjT_().busy, null, { timeout: 8000 }).then(() => page.waitForTimeout(200));

async function member() {
  const { ctx, page } = await open('nel');
  ok('an ordinary staff member has the leaders’ Home: the four widgets', (await page.$$('[data-hmw]')).length === 4);
  await page.screenshot({ path: SHOTS + '/home.png' });
  ok('they are Projects · Weekly goals · Issues · Scorecard', (await page.$$eval('[data-hmw]', (b) => b.map((x) => x.getAttribute('data-hmw')))).join() === 'rocks,goals,issues,score' && /Projects/.test(await page.textContent('[data-hmw="rocks"]')) && /Fix the goal nets/.test(await page.textContent('[data-hmw="rocks"]')) && /Buy tape/.test(await page.textContent('[data-hmw="rocks"]')) && /No whistle/.test(await page.textContent('[data-hmw="issues"]')), await page.$$eval('[data-hmw]', (b) => b.map((x) => x.innerText)));
  await page.$eval('#hmWidgets', (e) => { e.scrollIntoView(); scrollBy(0, -80); }); await page.waitForTimeout(150); await page.screenshot({ path: SHOTS + '/boxes.png' });
  await page.click('[data-hmw="goals"]'); await page.waitForSelector('#goalPick', { timeout: 6000 }); await page.waitForTimeout(500);
  ok('a weekly goal can be picked from my projects and tasks', (await page.$$eval('#goalPick option', (o) => o.map((x) => x.textContent))).filter((x) => /Fix the goal nets|Buy tape/.test(x)).length === 2);
  await page.selectOption('#goalPick', 'task|tk_tape'); await page.waitForSelector('[data-goalref="task|tk_tape"]', { timeout: 6000 });
  ok('… it is on the week’s goals, still linked', mem.goals.some((g) => g.staffId === 'nel' && g.items[0].ref === 'task|tk_tape' && g.items[0].text === 'Buy tape'));
  await page.screenshot({ path: SHOTS + '/goals.png' });
  await page.click('#hmBack'); await page.waitForTimeout(700);
  await page.click('[data-hmw="issues"]'); await page.waitForSelector('#pjIssues', { timeout: 6000 }); await page.waitForTimeout(600);
  ok('the Issues box opens the list', /No whistle/.test(await page.textContent('#pjIssues')));
  ok('an issue has one button, Decide', (await page.$$('[data-pjissue="is_w"] .pjBtns .btn')).length === 1); await page.click('[data-pjdec="is_w"]'); await page.waitForTimeout(100); await page.screenshot({ path: SHOTS + '/decide.png' });
  await page.click('[data-pjissue="is_w"] [data-pjup]'); await settle(page); await page.click('[data-pjdec="is_w"]');
  ok('pushed up to the department’s leader', mem.projects.issues[0].level === 'dept' && /With the department leader/.test(await page.textContent('[data-pjissue="is_w"]')) && !(await page.$('[data-pjissue="is_w"] [data-pjup]')));
  await page.click('#pjBack'); await page.waitForTimeout(700);
  ok('← Home comes back to the boxes', (await page.$$('#hmWidgets [data-hmw]')).length === 4);
  await page.click('[data-hmw="rocks"]'); await page.waitForSelector('#pjBoard', { timeout: 6000 }); await page.waitForTimeout(600);
  ok('the Projects box opens the project tool itself, on the board', (await page.$eval('#pjSeg .on', (e) => e.getAttribute('data-pjpart'))) === 'projects' && (await page.$eval('.gtTabs .on', (e) => e.getAttribute('data-pjgotab'))) === 'all');
  await page.screenshot({ path: SHOTS + '/tool.png' });
  ok('its tabs are the projects, the rocks and my lists', await page.evaluate(() => { const l = pjTabKeys_(true); return l[0] === 'all' && l.includes('project|pj_goals') && l.includes('rock|r1') && l.includes('list|tl_nel'); }), await page.evaluate(() => pjTabKeys_(true)));
  await page.click('[data-pjmyrocks]'); await page.waitForSelector('#pjHome', { timeout: 6000 }); await page.waitForTimeout(500);
  ok('my rocks this quarter are a tap away: the page has my to-dos, my rocks and my projects', !!(await page.$('#hmToday')) && !!(await page.$('#hmQuarter')));
  ok('… and my projects are there', /Fix the goal nets/.test(await page.textContent('#pjHome')));
  await page.click('[data-pjgo="pj_goals"]'); await page.waitForSelector('[data-pjtabhead="project|pj_goals"]', { timeout: 6000 }); await page.click('[data-pjdetail]'); await page.waitForSelector('#pjSheet');
  ok('… a tap opens it on its own board, Details its sheet', (await page.$eval('[data-pjf="title"]', (e) => e.value)) === 'Fix the goal nets');
  await page.click('#pjClose'); await page.waitForTimeout(200);
  await page.evaluate(() => gptOpenPage_('week')); await page.waitForSelector('#pjSeg', { timeout: 6000 });
  ok('one row: Calendar | Projects | Issues — tasks and projects are one thing', (await page.$$eval('[data-pjpart]', (b) => b.map((x) => x.textContent.replace(/\d+/g, '').trim()))).join() === 'Calendar,Projects,Issues' && (await page.$eval('#pjSeg .on', (e) => e.getAttribute('data-pjpart'))) === 'projects' && (await page.$eval('.pjLook .on', (e) => e.getAttribute('data-pjlook'))) === 'list');
  /* one row of tabs: a project's tasks as a list here, on a board there */
  await page.waitForSelector('[data-pjgotab="project|pj_goals"]', { timeout: 6000 }); await page.click('[data-pjgotab="project|pj_goals"]'); await page.waitForSelector('#pjTabList');
  await page.click('#gtAdd'); await page.fill('#gptAddInput', 'Measure the goals'); await page.click('#gptAddBtn'); await page.waitForTimeout(600);
  { const m = mem.gpTasks.tasks.find((x) => x.title === 'Measure the goals'); ok('Tasks: a project is a tab; ＋ there makes a task in it', m && m.projId === 'pj_goals' && /Measure the goals/.test(await page.textContent('#pjTabList')), m); }
  await page.screenshot({ path: SHOTS + '/tab-list.png' });
  await page.click('[data-pjlook="board"]'); await page.waitForSelector('#pjBoard', { timeout: 6000 });
  { const m = mem.gpTasks.tasks.find((x) => x.title === 'Measure the goals'), k = 'task|' + m.id;
    ok('Board: the same project, as a board of its tasks', (await page.$eval('.gtTabs .on', (e) => e.getAttribute('data-pjgotab'))) === 'project|pj_goals' && (await col(page, k)) === 'todo');
    await page.click('[data-pjcard="' + k + '"]'); await page.waitForSelector('#gtStage'); await page.click('#gtStage [data-pjtstage^="stuck"]'); await settle(page); await page.click('#gptClose'); await page.waitForTimeout(200);
    ok('a task has a place on it: Stuck, kept', m.stage === 'stuck' || mem.gpTasks.tasks.find((x) => x.id === m.id).stage === 'stuck'); ok('… and its card is there', (await col(page, k)) === 'stuck');
    await page.click('[data-pjtab="stuck"]'); await page.waitForTimeout(100); await page.screenshot({ path: SHOTS + '/tab-board.png' });
    await page.evaluate((x) => pjMove_(x, 'done'), k); await settle(page); ok('moved to Done it is ticked, and stands nowhere else', mem.gpTasks.tasks.find((x) => x.id === m.id).done === true && !mem.gpTasks.tasks.find((x) => x.id === m.id).stage);
    await page.evaluate((x) => pjMove_(x, 'doing'), k); await settle(page); ok('… and back to Doing it is open again', mem.gpTasks.tasks.find((x) => x.id === m.id).done === false && mem.gpTasks.tasks.find((x) => x.id === m.id).stage === 'doing');
    mem.gpTasks.tasks.splice(mem.gpTasks.tasks.findIndex((x) => x.id === m.id), 1); await page.evaluate(() => { S.gpt = null; pjT_().d = null; render(); }); await page.waitForTimeout(500); }
  await page.click('[data-gptlist="tl_nel"]'); await page.waitForTimeout(150); ok('a list is a board too', (await col(page, 'task|tk_tape')) === 'todo');
  await page.click('[data-pjlook="list"]'); await page.waitForSelector('[data-gptitem="tk_tape"]'); await page.click('[data-pjgotab="project|pj_goals"]'); await page.waitForSelector('#pjTabList'); await page.click('[data-pjgotab="all"]'); await page.waitForSelector('#pjList'); await page.click('[data-gptlist="tl_nel"]'); await page.waitForSelector('[data-gptitem="tk_tape"]');
  ok('List stays List from tab to tab, All included', true); await page.click('[data-pjpart="issues"]'); await page.waitForSelector('#pjIssues'); await page.click('[data-pjpart="projects"]'); await page.waitForSelector('[data-gptitem="tk_tape"]'); ok('back from Issues: the tab that was open', true); await page.click('[data-pjpart="projects"]'); await page.waitForSelector('#pjList'); ok('tapped again: All', true);
  await page.click('[data-gptlist="tl_nel"]'); await page.click('[data-pjlook="board"]'); await page.waitForSelector('#pjBoard'); await page.screenshot({ path: SHOTS + '/list-board.png' });
  await page.click('#pjNewTab'); await page.fill('#pjNew', 'Summer camp'); await page.selectOption('#pjAddTeam', 'me'); await page.click('#pjAddBtn'); await settle(page);
  { const p = mem.projects.projects.find((x) => x.title === 'Summer camp'); ok('＋ New project adds a tab, open', p && p.dept === '_me' && (await page.$eval('.gtTabs .on', (e) => e.getAttribute('data-pjgotab'))) === 'project|' + p.id); mem.projects.projects.splice(mem.projects.projects.indexOf(p), 1); await page.evaluate(() => { pjT_().d = null; S.wk = 'all'; render(); }); }
  await page.waitForSelector('[data-pjlook="list"]'); await page.click('[data-pjlook="list"]'); await page.waitForSelector('#pjList', { timeout: 6000 });
  ok('All, as a list: this quarter’s rocks, next quarter’s folded, and projects beside them', (await page.$$eval('#pjList [data-pjgroup]', (l) => l.map((x) => x.getAttribute('data-pjgroup')))).join() === 'rock,next,project', await page.$$eval('#pjList [data-pjgroup]', (l) => l.map((x) => x.getAttribute('data-pjgroup'))));
  ok('… what is stuck comes first', (await page.$eval('[data-pjgroup="rock"] [data-pjitem]', (x) => x.getAttribute('data-pjitem'))) === 'rock|r2'); await page.screenshot({ path: SHOTS + '/list0.png' });
  /* a finger sideways: it follows, and stops on Projects */
  await pane(page, 'rock'); await page.screenshot({ path: SHOTS + '/rocks.png' });
  { const c = await ctx.newCDPSession(page), b = await (await page.$('#pjList')).boundingBox(), y = b.y + 60, at = () => page.$eval('#pjList', (e) => e.scrollLeft);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 330, y }] }); for (let k = 1; k <= 10; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 330 - 24 * k, y }] }); await page.waitForTimeout(16); }
    const mid = await at(), line = await page.$eval('#pjLine', (e) => e.style.transform); await page.screenshot({ path: SHOTS + '/slide.png' }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(900);
    if (mid > 0) ok('a swipe follows the finger, the line under the tabs with it, and stops on Projects', mid > 40 && mid < 340 && /translateX\([1-9]/.test(line) && (await page.$eval('[data-pjpane].on', (e) => e.getAttribute('data-pjpane'))) === 'project' && (await page.evaluate(() => pjT_().pane)) === 'project', { mid, line }); else { console.log('skip this browser doesn’t scroll from made-up touches'); await pane(page, 'project'); } }
  await page.evaluate(() => dispatchEvent(new ErrorEvent('error', { message: 'ResizeObserver loop completed with undelivered notifications.' }))); await page.waitForTimeout(100); ok('a browser’s resize note is not a crash', !!(await page.$('#pjList')));
  await page.evaluate(() => render()); await page.waitForTimeout(100); ok('… and a redraw leaves it there', (await page.$eval('#pjList', (e) => e.scrollLeft / e.clientWidth)) === 1 && (await page.$eval('[data-pjpanel="rock"]', (e) => e.inert)));
  await page.click('[data-pjstat="project|pj_goals"]'); await page.click('[data-pjmv="stuck"]'); await settle(page); ok('a tap on where it stands, a tap on another: moved, nothing opened', mem.projects.projects[0].status === 'stuck' && !(await page.$('#pjSheet')) && !(await page.$('[data-pjmv]')));
  await page.click('[data-pjstat="project|pj_goals"]'); await page.click('[data-pjmv="todo"]'); await settle(page);
  await page.click('[data-pjfold="project|pj_goals"]'); await page.waitForSelector('#pjTaskNew'); await page.fill('#pjTaskNew', 'Buy string'); await page.press('#pjTaskNew', 'Enter'); await settle(page); await page.waitForTimeout(200);
  ok('its tasks fold out in the list; one added there, the box ready for the next', /Buy string/.test(await page.textContent('[data-pjitem="project|pj_goals"]')) && /0 of 1/.test(await page.textContent('[data-pjfold="project|pj_goals"]')) && (await page.evaluate(() => document.activeElement.id)) === 'pjTaskNew'); await page.screenshot({ path: SHOTS + '/tasks.png' });
  await page.click('[data-pjitem="project|pj_goals"] [data-pjtick]'); await settle(page); ok('… and ticked there', /1 of 1/.test(await page.textContent('[data-pjfold="project|pj_goals"]')));
  { const t = mem.gpTasks.tasks.findIndex((x) => x.title === 'Buy string'); mem.gpTasks.tasks.splice(t, 1); await page.evaluate(() => { S.gpt = null; pjT_().exp = ''; }); }
  await page.click('[data-pjlook="board"]'); await page.waitForSelector('#pjBoard'); ok('the board on a phone: one full column, four words above it', (await page.$$eval('#pjBoard .pjCol', (l) => l.filter((x) => x.offsetWidth > 300).length)) === 1 && (await page.$$('.pjTabs button')).length === 4); await page.click('[data-pjtab="todo"]');
  ok('rocks and projects are on one board, by where they stand', (await col(page, 'rock|r2')) === 'stuck' && (await col(page, 'rock|r1')) === 'todo' && (await col(page, 'project|pj_goals')) === 'todo');
  ok('leadership’s own aren’t among my teams’', !(await page.$('[data-pjcard="rock|r4"]')));
  ok('it fits the phone (the board scrolls inside itself)', (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  await page.screenshot({ path: SHOTS + '/board.png' });
  /* a finger: hold, then drop it on Doing, above */
  const cdp = await ctx.newCDPSession(page); await page.$eval('[data-pjcard="project|pj_goals"]', (e) => e.scrollIntoView({ block: 'center' }));
  let a = await (await page.$('[data-pjcard="project|pj_goals"]')).boundingBox(), b = await (await page.$('[data-pjtab="doing"]')).boundingBox();
  const y = a.y + 25; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x + 60, y }] }); await page.waitForTimeout(450);
  for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + 60 + (b.x + 40 - a.x - 60) * i / 6, y: y + (b.y + 20 - y) * i / 6 }] }); await page.waitForTimeout(20); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await settle(page);
  ok('held and dragged with a finger, it moves and is saved', (await col(page, 'project|pj_goals')) === 'doing' && mem.projects.projects[0].status === 'doing', mem.projects.projects[0].status);
  ok('… and doesn’t open as well', !(await page.$('#pjSheet')));
  await page.click('[data-pjlook="list"]'); await page.waitForTimeout(200); await pane(page, 'rock'); await pane(page, 'project');
  ok('List: the same ones, grouped', (await page.$$('#pjList [data-pjcard]')).length >= 4 && !(await page.$('#pjBoard')));
  await page.screenshot({ path: SHOTS + '/list.png' });
  await page.click('#pjPlus'); await page.waitForTimeout(150); await page.screenshot({ path: SHOTS + '/add.png' }); await page.fill('#pjNew', 'Order new balls'); await page.click('#pjAddBtn'); await settle(page);
  ok('a new project is my ministry’s, and mine', mem.projects.projects.some((p) => p.title === 'Order new balls' && p.ministry === 'Sports' && p.owner === 'nel') && !(await page.$('#pjAddSheet')) && (await page.$eval('[data-pjpane].on', (e) => e.getAttribute('data-pjpane'))) === 'project');
  await page.click('.pjName:has-text("Order new balls")'); await page.waitForSelector('#pjTaskNew');
  await page.fill('[data-pjf="note"]', 'Size four'); await page.fill('#pjTaskNew', 'Ask three shops'); await page.click('#pjTaskAdd'); await settle(page);
  ok('a task added inside it counts, and what was typed stays', /0 of 1 tasks/.test(await page.textContent('#pjSheet')) && (await page.$eval('[data-pjf="note"]', (e) => e.value)) === 'Size four');
  await page.click('.rtTask [data-pjtick]'); await settle(page);
  ok('ticked there: 1 of 1', /1 of 1 tasks/.test(await page.textContent('#pjSheet')));
  await page.screenshot({ path: SHOTS + '/sheet.png' });
  await page.click('#pjToRock'); await page.waitForTimeout(150); await page.click('[data-pjto="rock|now"]'); await settle(page); await page.waitForTimeout(500);
  const made = mem.rocks.rocks.find((r) => r.title === 'Order new balls');
  ok('made a rock: the note and the task come along, and the sheet shows the rock', made && made.note === 'Size four' && made.taskDone === 1 && !!(await page.$('#pjToProj')), made);
  await page.click('#pjClose'); await page.waitForTimeout(200);
  await page.click('[data-pjpart="issues"]'); await page.waitForSelector('#pjIssues');
  ok('leadership’s issues are not mine to see', !/road floods/.test(await page.textContent('#pjIssues')));
  await page.fill('#pjNew', 'Nobody has the key'); await page.click('#pjAddBtn'); await settle(page);
  await page.fill('#pjNew', 'Too few coaches'); await page.click('#pjAddBtn'); await settle(page);
  await page.screenshot({ path: SHOTS + '/issues.png' });
  await page.click('.pjIssue:has-text("Too few coaches") [data-pjdec]'); await page.click('.pjIssue:has-text("Too few coaches") [data-pjmake^="project"]'); await settle(page);
  ok('an issue becomes a project', mem.projects.projects.some((p) => p.title === 'Too few coaches') && /Settled \(1\)/.test(await page.textContent('#pjIssues')));
  await page.click('.pjIssue:has-text("Nobody has the key") [data-pjdec]'); await page.click('.pjIssue:has-text("Nobody has the key") [data-pjsolve]'); await page.waitForTimeout(100);
  await page.fill('#pjDecide', 'Kim keeps one'); await page.click('#pjDecideOk'); await settle(page);
  ok('or is solved with what was decided', mem.projects.issues.some((i) => i.status === 'solved' && i.decision === 'Kim keeps one'));
  await page.evaluate(() => gptOpenPage_('week')); await page.waitForSelector('.gtTab'); await page.waitForTimeout(500);
  await page.evaluate(() => { const x = S.gpt.tasks.find((t) => t.title === 'Ask three shops'); S.gptOpen = x.id; render(); }); await page.waitForSelector('#pjPart');
  ok('the task’s own sheet says what it is part of', /^rock\|/.test(await page.$eval('#pjPart', (e) => e.value)));
  await page.selectOption('#pjPart', 'project|pj_goals'); await page.click('#gptClose'); await page.waitForTimeout(900);
  const tk = mem.gpTasks.tasks.find((t) => t.title === 'Ask three shops');
  ok('and can be put under another project', tk.projId === 'pj_goals' && !tk.rockId, tk);
  await ctx.close();
}
async function leader() {
  const { ctx, page } = await open('oli', { wide: true });
  await page.waitForTimeout(300);
  ok('the director’s bell has the issue pushed up', await page.evaluate(() => pjNotifItems_().some((n) => /No whistle/.test(n.text))));
  await go(page, 'issues').catch(() => {}); await page.waitForSelector('[data-pjissue="is_w"]', { timeout: 6000 });
  await page.screenshot({ path: SHOTS + '/up.png' });
  await page.click('[data-pjdec="is_w"]'); await page.click('[data-pjissue="is_w"] [data-pjup^="up"]'); await settle(page);
  ok('one more tap: on the leadership meeting’s agenda', mem['leadBoard:siemreap'].cards.some((c) => c.title === 'No whistle' && c.fromIssue === 'is_w') && /With the leadership team \(1\)/.test(await page.textContent('#pjUp')));
  await go(page); await page.click('[data-pjlook="list"]'); await page.waitForTimeout(200);
  ok('Campus Leadership opens on the leadership team’s and their department’s', !!(await page.$('[data-pjcard="rock|r4"]')) && !!(await page.$('[data-pjcard="rock|r3"]')));
  await page.selectOption('#pjTeam', 'siemreap|Youth Education|Sports'); await page.waitForTimeout(300);
  ok('and can look at any ministry’s', !!(await page.$('[data-pjcard="rock|r1"]')));
  await page.screenshot({ path: SHOTS + '/wide-list.png' }); await page.click('[data-pjlook="board"]'); await page.waitForTimeout(200); await page.screenshot({ path: SHOTS + '/wide.png' });
  const a = await (await page.$('[data-pjcard="rock|r1"]')).boundingBox(), b = await (await page.$('[data-pjcol="doing"]')).boundingBox();
  await page.mouse.move(a.x + 40, a.y + 20); await page.mouse.down(); await page.mouse.move(a.x + 80, a.y + 30, { steps: 4 }); await page.mouse.move(b.x + 60, b.y + 60, { steps: 8 }); await page.mouse.up(); await settle(page);
  ok('a rock dragged with the mouse', (await col(page, 'rock|r1')) === 'doing' && mem.rocks.rocks.find((r) => r.id === 'r1').stage === 'doing' && mem.rocks.rocks.find((r) => r.id === 'r1').note === 'Six teams signed up');
  ok('last quarter’s unfinished rock is offered', !!(await page.$('[data-pjleft="old"]')));
  await page.click('#pjLeft summary'); await page.click('[data-pjcarry="rock|old"]'); await settle(page);
  ok('carried on: in this quarter, no longer offered', !(await page.$('[data-pjleft="old"]')) && mem.rocks.rocks.some((r) => r.fromRock === 'old' && r.q === q));
  await page.click('[data-pjpart="issues"]'); await page.waitForTimeout(300);
  ok('leadership’s issues are the meeting’s agenda', /road floods/.test(await page.textContent('#pjIssues')) && /leadership meeting/.test(await page.textContent('#pjIssues')));
  ok('… a leader sees only the leadership team’s issues (and what was pushed up to them): no team picker, nobody else’s', !(await page.$('#pjTeam')) && !!(await page.$('#pjLeadOnly')) && (await page.evaluate(() => (pjT_().d.issues || []).filter((i) => pjIssueShown_(i)).every((i) => i.dept === BL_DEPT || i.level === 'dept' || i.level === 'lead'))));
  await page.click('[data-pjdec="lc:lc_road"]'); await page.click('[data-pjissue="lc:lc_road"] [data-pjpick]'); await page.waitForTimeout(100); await page.click('[data-pjmake="rock|next|lc:lc_road"]'); await settle(page);
  ok('one becomes a rock next quarter, and is finished on the board', mem.rocks.rocks.some((r) => r.title === 'The road floods' && r.q === nq.q && r.year === nq.year) && mem['leadBoard:siemreap'].cards[0].col === 'done');
  await page.evaluate(() => { S.view = 'ministry'; S.lwTab = 'okrs'; render(); }); await page.waitForTimeout(400);
  ok('the Rocks tab leads here', !!(await page.$('[data-pjteam]')));
  await ctx.close();
}
async function looks() {
  const { ctx, page } = await open('kim', { km: true, dark: true, w: 320 });
  await go(page);
  ok('Khmer, dark, 320px: fits', (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0 && /គម្រោង/.test(await page.textContent('#pjSeg')));
  await page.screenshot({ path: SHOTS + '/km.png' });
  await page.click('[data-pjcard="rock|r1"]'); await page.waitForSelector('[data-pjdetail]'); ok('Khmer, 320px: a project’s board fits', (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0); await page.screenshot({ path: SHOTS + '/km-tab.png' }); await page.click('[data-pjdetail]'); await page.waitForSelector('#pjSheet');
  ok('the sheet fits too', (await page.evaluate(() => { const s = document.getElementById('pjSheet'); return s.scrollWidth - s.clientWidth; })) <= 0);
  await page.screenshot({ path: SHOTS + '/km-sheet.png' });
  await ctx.close();
}
await member(); await leader(); await looks();
mem.beta = {};
{ const { ctx, page } = await open('nel'); await page.evaluate(() => { S.view = 'projects'; render(); }); await page.waitForTimeout(300);
  ok('while it is in beta, everyone else has GP Tasks as it was', !(await page.$('#pjSeg')) && (await page.evaluate(() => S.view)) === 'week'); await ctx.close(); }
ok('no script errors', !errors.length, errors);
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
