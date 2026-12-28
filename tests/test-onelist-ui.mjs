/* Every list is a project (beta part 'onelist', teams/92-onelist.js) — against the real api.js. OL_SHOTS=<folder> saves pictures. Made-up names. */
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

const TMP = tmpDir('onelist-ui');
const SHOTS = process.env.OL_SHOTS || tmpDir('onelist-ui-out');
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
mem.beta = { open: { onelist: { at: '', by: 'ada' } } };   // opened to everyone, as the Beta page does
mem.gpTasks = { lists: [
  { id: 'tl_sp', campus: 'siemreap', scope: 'ministry', dept: 'Youth Education', ministry: 'Sports', title: 'Sports', order: 0, created: now.toISOString(), by: 'kim' },
  { id: 'tl_kim', campus: 'siemreap', scope: 'personal', dept: '', ministry: '', ownerId: 'kim', title: 'Inbox', inboxKept: true, order: 0, created: now.toISOString(), by: 'kim' }],
  tasks: [
    { id: 'tk_net', listId: 'tl_sp', title: 'Buy the new nets', done: false, assignees: ['kim'], status: 'open', by: 'kim', created: now.toISOString(), projId: 'pj_goals' },
    { id: 'tk_hang', listId: 'tl_sp', title: 'Hang the nets', done: false, assignees: ['kim'], status: 'open', by: 'kim', created: now.toISOString(), projId: 'pj_goals' },
    { id: 'tk_ask', listId: 'tl_sp', title: 'Ask the school for a field', done: false, assignees: ['kim'], status: 'open', by: 'kim', created: now.toISOString(), rockId: 'r1' },
    { id: 'tk_own', listId: 'tl_kim', title: 'Call my mum', done: false, assignees: [], status: 'open', by: 'kim', created: now.toISOString() },
    { id: 'tk_lo', listId: 'tl_sp', title: 'Pump the balls', done: false, assignees: [], status: 'open', by: 'nel', created: now.toISOString() },
    { id: 'tk_nel', listId: 'tl_sp', title: 'Find a sponsor', done: false, assignees: ['nel'], status: 'open', by: 'nel', created: now.toISOString(), rockId: 'r1' }] };
mem.projects = { issues: [{ id: 'is_w', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'No whistle', note: '', status: 'open', by: 'nel', at: now.toISOString() }, { id: 'is_f', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'No field for the league', note: '', status: 'open', level: 'lead', cardId: 'lc1', by: 'kim', at: now.toISOString() }], projects: [
  { id: 'pj_goals', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', owner: 'kim', title: 'Fix the goal nets', note: '', status: 'todo', due: '', by: 'kim', at: now.toISOString(), rockId: 'r1' },
  { id: 'pj_kit', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', owner: 'kim', title: 'Wash the kit', note: '', status: 'todo', due: '2026-11-27', by: 'kim', at: now.toISOString() }] };
mem['leadBoard:siemreap'] = { cards: [{ id: 'lc1', col: 'agenda', title: 'No field for the league', type: 'agenda', created: now.toISOString() }] };
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, o) {
  o = o || {};
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: o.w || 390, height: 844 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(user + ': ' + e.message));
  page.on('dialog', (d) => d.accept());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!o.km });
  await page.goto(BASE + (o.app ? '/tasks.html' : '/teams.html'), { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(500);
  return { ctx, page };
}
const shot = (page, n) => page.screenshot({ path: SHOTS + '/' + n + '.png' }).catch(() => {});
const txt = (page, sel) => page.$eval(sel, (e) => e.textContent).catch(() => '');
try {
  const go = async (page) => { await page.evaluate(() => { gptOpenPage_(); }); await page.waitForSelector('#olTasks', { timeout: 8000 }); await page.waitForTimeout(500); };
  const tab = async (page, k) => { await page.click(`[data-oltab="${k}"]`); await page.waitForTimeout(200); };
  const card = async (page, k) => { await tab(page, k); return txt(page, `[data-olcard="${k}"]`); };   // a list, opened from the row
  const inbox = async (page) => { await tab(page, 'inbox'); return txt(page, '#olInbox'); };
  { const { ctx, page } = await open('kim'); await go(page);
    ok('GP Tasks: Tasks · Projects · Issues', (await txt(page, '#g4Seg')).replace(/[0-9]/g, '') === 'TasksProjectsIssues', await txt(page, '#g4Seg'));
    ok('it opens on the Inbox: only the random task, not the ones inside a project', /Call my mum/.test(await inbox(page)) && !/Buy the new nets|Ask the school/.test(await inbox(page)));
    ok('… the red number is the Inbox’s', (await txt(page, '#g4Seg [data-g4part="tasks"] .g4N')) === '1');
    ok('a rock with its own tasks inside', /Start a girls’ football league/.test(await card(page, 'rock|r1')) && /Ask the school for a field/.test(await card(page, 'rock|r1')), await card(page, 'rock|r1'));
    ok('… everyone’s tasks, as in any shared list', /Find a sponsor/.test(await card(page, 'rock|r1')));
    ok('a project with its tasks inside', /Buy the new nets/.test(await card(page, 'project|pj_goals')) && /Hang the nets/.test(await card(page, 'project|pj_goals')) && /0 of 2 tasks/.test(await card(page, 'project|pj_goals')), await card(page, 'project|pj_goals'));
    const order = await page.$$eval('#olTabs [data-oltab]', (c) => c.map((x) => x.getAttribute('data-oltab')));
    ok('one row of lists: the Inbox, rocks, projects, then the team’s own list, with New list always in sight', order[0] === 'inbox' && order[1].startsWith('rock|') && order.indexOf('project|pj_goals') > order.indexOf('rock|r1') && order[order.length - 1] === 'list|tl_sp' && await page.$eval('#olNewList', (e) => { const b = e.getBoundingClientRect(); return b.right <= innerWidth && b.width >= 40; }), order);
    ok('… and one list under it at a time, no cards', (await page.$$('#olTasks .gtList')).length === 1 && !(await page.$('#olTasks .olCard')));
    await shot(page, '1b-project'); await tab(page, 'inbox');
    await shot(page, '1-mine');
    await page.evaluate(() => olStep_(1)); await page.waitForTimeout(150); ok('a swipe goes to the next list', (await page.$eval('#olTabs .on', (e) => e.getAttribute('data-oltab'))) === order[1]);
    await tab(page, 'project|pj_goals'); await page.click('[data-gptdone="tk_net"]'); await page.waitForTimeout(900);
    ok('ticking a task there moves the bar', /1 of 2 tasks/.test(await card(page, 'project|pj_goals')) && mem.gpTasks.tasks.find((t) => t.id === 'tk_net').done);
    /* add inside a card */
    await page.click('[data-oladd="project|pj_goals"]'); await page.fill('#olIn', 'Buy rope'); await page.press('#olIn', 'Enter'); await page.waitForTimeout(900);
    const rope = mem.gpTasks.tasks.filter((t) => t.title === 'Buy rope');
    ok('＋ Add a task here adds it to that project, once', rope.length === 1 && rope[0].projId === 'pj_goals' && rope[0].listId === 'tl_sp' && /Buy rope/.test(await card(page, 'project|pj_goals')), rope);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    /* the ＋: what is it for? */
    await page.click('#gtAdd'); await page.waitForSelector('#olInLine');
    ok('＋ adds to the list that is open, and says so in one line', /Fix the goal nets/.test(await txt(page, '#olInLine')) && !(await page.$('#olPick')));
    await page.fill('#gptAddInput', 'Book the bus'); await page.click('#olInLine'); await page.waitForSelector('#olPick');
    const opts = await page.$$eval('#olPick .olOpt', (o) => o.map((x) => x.className.split(' ')[1]));
    ok('a tap on it offers the others: rocks first, then projects, then the Inbox', opts[0] === 'rock' && opts.indexOf('project') > opts.lastIndexOf('rock') && opts.indexOf('inbox') > opts.lastIndexOf('project') && opts[opts.length - 1] === 'new', opts);
    await shot(page, '2-new-task');
    await page.click('[data-olpick="rock|r1"]'); await page.waitForTimeout(150);
    ok('… and keeps what was typed', (await page.$eval('#gptAddInput', (i) => i.value)) === 'Book the bus');
    await page.click('#gptAddBtn'); await page.waitForTimeout(900);
    ok('… it goes in the rock', (mem.gpTasks.tasks.find((t) => t.title === 'Book the bus') || {}).rockId === 'r1');
    ok('… added on Mine it is mine, though Dara leads the rock', mem.gpTasks.tasks.find((t) => t.title === 'Book the bus').assignees.join() === 'kim' && /Book the bus/.test(await card(page, 'rock|r1')));
    /* the Inbox's 📁 */
    await tab(page, 'inbox'); await page.click('[data-olput="tk_own"]'); await page.waitForSelector('#olPutSheet'); await shot(page, '3-put');
    await page.click('#olPutSheet [data-olpick="project|pj_kit"]'); await page.waitForTimeout(900);
    const own = mem.gpTasks.tasks.find((t) => t.id === 'tk_own');
    ok('a random task put in a project leaves the Inbox and lands in the team’s list, still mine', own.projId === 'pj_kit' && own.listId === 'tl_sp' && own.assignees.join() === 'kim' && !/Call my mum/.test(await inbox(page)), own);
    /* a new list is a project */
    await page.click('#olNewList'); await page.waitForSelector('#olNew'); await page.click('#olNewGo'); await page.fill('#olNewT', 'My house');
    await page.click('#olNewGo'); await page.waitForTimeout(200);
    ok('a new list needs to know whose it is', !!(await page.$('#olNew')) && !mem.projects.projects.some((p) => p.title === 'My house'));
    await page.click('[data-olteam="me"]'); await page.waitForTimeout(150); ok('… Just me says it is private', /Private/.test(await txt(page, '#olWhoNote'))); await shot(page, '4-new-list');
    await page.click('#olNewGo'); await page.waitForSelector('#olIn', { timeout: 4000 }); const hs = mem.projects.projects.find((p) => p.title === 'My house');
    ok('… every new list is a project, ready for its first task', hs && hs.dept === '_me' && hs.owner === 'kim', hs);
    await page.fill('#olIn', 'Fix the roof'); await page.click('#olInGo'); await page.waitForTimeout(900);
    const roof = mem.gpTasks.tasks.find((t) => t.title === 'Fix the roof');
    ok('… its task stays in my own list, not the team’s, and not in the Inbox', roof && roof.projId === hs.id && roof.listId === 'tl_kim' && !/Fix the roof/.test(await inbox(page)) && /Fix the roof/.test(await card(page, 'project|' + hs.id)), roof);
    await page.keyboard.press('Escape');
    /* My team */
    await tab(page, 'list|tl_sp');
    ok('the team’s own list holds what is in no project yet', /Pump the balls/.test(await txt(page, '#olOpenList')) && !/Find a sponsor|Buy the new nets/.test(await txt(page, '#olOpenList')), await txt(page, '#olOpenList'));
    await shot(page, '5-team');
    await page.click('[data-olput="tk_lo"]'); await page.waitForSelector('#olPutSheet');
    ok('… a team’s task can’t be put into my private list', !(await page.$(`#olPutSheet [data-olpick="project|${hs.id}"]`)));
    await page.click('#olPutSheet .btn.ghost'); await page.waitForTimeout(150);
    await page.click('#olOpenList [data-ollist]'); await page.waitForTimeout(400);
    ok('… its list still opens as before, and comes back', !!(await page.$('[data-gptlist="tl_sp"]')) && !(await page.$('#gptNewListBtn')));
    await page.click('[data-olback]'); await page.waitForSelector('#olTasks');
    await tab(page, 'inbox'); await page.click('[data-gptweek="1"]'); await page.waitForTimeout(300); ok('This week is the week’s days', !!(await page.$('#gtWeek')));
    await page.click('[data-gptweek="0"]'); await page.waitForTimeout(200);
    /* ▦ Board, the last tab */
    await page.click('#olBoardTab'); await page.waitForSelector('#g4Board .leadCols');
    ok('▦ Board is the last tab, in sight with New list', await page.$eval('#olBoardTab', (e) => e.getBoundingClientRect().right <= innerWidth) && await page.$eval('#olNewList', (e) => e.getBoundingClientRect().right <= innerWidth + 1));
    const cols = await page.$$eval('#g4Board .leadColHead span:first-child', (c) => c.map((x) => x.textContent));
    ok('… four columns: the meeting agenda, then To do · Doing · Done', cols.length === 4 && /Meeting agenda/.test(cols[0]) && cols.slice(1).join() === 'To do,Doing,Done', cols);
    ok('… every list’s tasks, each saying where it belongs', /Pump the balls/.test(await txt(page, '[data-g4col="todo"]')) && /Find a sponsor/.test(await txt(page, '[data-g4col="todo"]')) && /★ Start a girls/.test(await txt(page, '[data-g4drag="task|tk_ask"]')) && /Buy the new nets/.test(await txt(page, '[data-g4col="done"]')));
    ok('… what the team pushed up to the leadership meeting is in the first column', /No field for the league/.test(await txt(page, '#olAgenda')) && !/No whistle/.test(await txt(page, '#olAgenda')), await txt(page, '#olAgenda'));
    await shot(page, '5b-board');
    await page.click('[data-olbf="mine"]'); await page.waitForTimeout(200); ok('… Mine leaves out other people’s', !/Find a sponsor|Pump the balls/.test(await txt(page, '#g4Board')) && /Ask the school/.test(await txt(page, '#g4Board')));
    await page.click('[data-olbf="all"]'); await page.waitForTimeout(200);
    await page.evaluate(() => g4MoveTask_('tk_ask', 'doing')); await page.waitForTimeout(800);
    ok('moving a card to Doing saves where it stands', mem.gpTasks.tasks.find((t) => t.id === 'tk_ask').stage === 'doing' && /Ask the school/.test(await txt(page, '[data-g4col="doing"]')));
    await page.evaluate(() => olStep_(1)); ok('a swipe on the board changes nothing', !!(await page.$('#olBoardTab.on')));
    await page.click('[data-g4drag="task|tk_ask"]'); await page.waitForSelector('#gtStage, .gtSheet'); ok('a tap on a card opens the task, the board still behind it', !!(await page.$('#g4Board')));
    await page.keyboard.press('Escape'); await page.evaluate(() => { S.gptOpen = null; render(); }); await tab(page, 'inbox');
    /* the two looks, to compare */
    await page.click('[data-ollook="a"]'); await page.waitForSelector('.gtTabs [data-gptlist]');
    ok('Compare → Andrew’s version: his tabs as they are, on this phone only', !(await page.$('#olTasks')) && /Rocks & Projects/.test(await txt(page, '#g4Seg')) && !!(await page.$('#olLook [data-ollook="a"].on'))); await shot(page, 'look-a');
    await page.click('#g4Seg [data-g4part="rp"]'); await page.waitForTimeout(300); await page.click('[data-g4look="board"]').catch(() => {}); await page.waitForTimeout(300); await shot(page, 'look-a-board'); await page.click('[data-g4look="list"]').catch(() => {}); await page.click('#g4Seg [data-g4part="tasks"]'); await page.waitForTimeout(300);
    await page.click('[data-ollook="b"]'); await page.waitForSelector('#olTasks'); ok('… and back to the merged version', !!(await page.$('#olBoardTab'))); await shot(page, 'look-b');
    /* Projects */
    await page.click('#g4Seg [data-g4part="rp"]'); await page.waitForSelector('#olProjList');
    ok('Projects: one flat list, rocks first with their status', /on track/.test(await txt(page, '#olProjList')) && /27 Nov|Nov 27/.test(await txt(page, '#olOthers')) && /Off track/.test(await txt(page, '#olRocks')) && /Fix the goal nets/.test(await txt(page, '#olOthers')) && /Helps with ★ Start a girls/.test(await txt(page, '#olOthers')) && !(await page.$('[data-g4show]')));
    await shot(page, '6-projects');
    for (const l of ['board', 'time']) { await page.click(`[data-g4look="${l}"]`); await page.waitForTimeout(300); ok('… as ' + l, !!(await page.$(l === 'board' ? '#g4Board' : '#g4Tl'))); }
    await page.click('[data-g4look="list"]'); await page.waitForTimeout(200);
    await page.click('[data-g4open="project|pj_kit"]'); await page.waitForSelector('[data-olstar]'); await shot(page, '7-project');
    ok('a project opens with its star off and its tasks right there', (await page.getAttribute('[data-olstar]', 'aria-checked')) === 'false' && /Call my mum/.test(await txt(page, '#g4Page')));
    await page.click('[data-olstar]'); await page.waitForTimeout(1500);
    const nr = mem.rocks.rocks.find((r) => r.title === 'Wash the kit');
    ok('⭐ makes it a rock of this quarter, its task with it', nr && nr.year === year && nr.q === q && nr.ministry === 'Sports' && !mem.projects.projects.some((p) => p.id === 'pj_kit') && mem.gpTasks.tasks.find((t) => t.id === 'tk_own').rockId === nr.id && (await page.getAttribute('[data-olstar]', 'aria-checked')) === 'true' && /Call my mum/.test(await txt(page, '#g4Page')), nr);
    await page.click(`[data-olst$="|stuck"]`); await page.waitForTimeout(700); ok('… only one of On track / Off track / Done is lit', (await page.$$('.olStB.on')).length === 1); ok('… and it saves', mem.rocks.rocks.find((r) => r.id === nr.id).status === 'off');
    await shot(page, '8-rock');
    await page.click('[data-olstar]'); await page.waitForTimeout(1500);
    const bk = mem.projects.projects.find((p) => p.title === 'Wash the kit');
    ok('… and off again: a project with its task and its day', bk && bk.due === '2026-11-27' && !mem.rocks.rocks.some((r) => r.id === nr.id) && mem.gpTasks.tasks.find((t) => t.id === 'tk_own').projId === bk.id, bk);
    await page.click('[data-oled]:not([data-oled=""])'); await page.waitForSelector('#olEdit'); await page.fill('#olEdT', 'Wash all the kit'); await page.click('#olEdGo'); await page.waitForTimeout(700);
    ok('Change renames it', mem.projects.projects.some((p) => p.title === 'Wash all the kit') && /Wash all the kit/.test(await txt(page, '#g4Page .g4H')));
    await page.click('#g4BackIn'); await page.waitForSelector('#olProjList');
    await page.click('#g4Seg [data-g4part="issues"]'); await page.waitForTimeout(400); ok('Issues is as it was', /No whistle/.test(await txt(page, '#main')));
    await ctx.close(); }
  /* a teammate */
  { const { ctx, page } = await open('nel'); await go(page); await page.waitForTimeout(200);
    const m = await txt(page, '#main') + await card(page, 'project|' + mem.projects.projects.find((p) => p.title === 'Wash all the kit').id);
    ok('a teammate sees the task that was put in the team’s project, and nothing of the private list', /Call my mum/.test(m) && !/My house|Fix the roof/.test(m));
    const P = await page.evaluate(() => JSON.stringify([S.pj.d, S.gpt])); ok('… nor is it sent to their phone', !/My house|Fix the roof/.test(P));
    await ctx.close(); }
  { const { ctx, page } = await open('oli'); const P = await page.evaluate(async () => { const c = (fn) => fetch('/.netlify/functions/api', { method: 'POST', body: JSON.stringify({ fn, args: ['oli', '1234'] }) }).then((r) => r.text()); return (await c('getProjects')) + (await c('getGpTasks')) + (await c('getMyBoot')) + (await c('getWorkScore')); });
    ok('… nor to the department’s director, whose numbers leave it out', !/My house|Fix the roof/.test(P)); await ctx.close(); }
  /* rejected: Andrew’s tabs as they were */
  { mem.beta = { open: { gptabs: { at: '', by: 'ada' } }, off: { onelist: { at: '', by: 'ada' } } }; const { ctx, page } = await open('kim');
    await page.evaluate(() => { gptOpenPage_(); }); await page.waitForSelector('#g4Seg'); await page.waitForTimeout(500);
    ok('rejected on the Beta page: GP Tasks’ tabs are back as they were', !(await page.$('#olTasks')) && /Rocks & Projects/.test(await txt(page, '#g4Seg')) && !!(await page.$('.gtTabs [data-gptlist]')));
    await ctx.close(); mem.beta = { open: { onelist: { at: '', by: 'ada' } } }; }
  { const { ctx, page } = await open('kim', { km: true, w: 320 }); await go(page);
    const wide = async () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    ok('Khmer on a 320px phone: Tasks fits, in Khmer', (await wide()) && /ប្រអប់ទទួល/.test(await inbox(page))); await shot(page, '9-km');
    await page.click('#g4Seg [data-g4part="rp"]'); await page.waitForSelector('#olProjList'); ok('… Projects fits', await wide());
    await page.click('#olRocks [data-g4open]'); await page.waitForTimeout(300); ok('… a rock fits', await wide()); await shot(page, '10-km-rock'); await ctx.close(); }
  ok('no page errors', !errors.length, errors.slice(0, 3));
} catch (e) { fail++; console.log('CRASH', e && e.stack || e); }
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
