/* GP Tasks with four tabs (beta part 'gptabs', teams/90-gptabs.js) — on the page and in the separate GP Tasks app, against the real api.js.
   G4_SHOTS=<folder> saves pictures. Made-up names. */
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

const TMP = tmpDir('gptabs-ui');
const SHOTS = process.env.G4_SHOTS || tmpDir('gptabs-ui-out');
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
mem.beta = { open: { gptabs: { at: '', by: 'ada' } } };   // opened to everyone, as the Beta page does
mem.gpTasks = { lists: [
  { id: 'tl_sp', campus: 'siemreap', scope: 'ministry', dept: 'Youth Education', ministry: 'Sports', title: 'Sports', order: 0, created: now.toISOString(), by: 'kim' },
  { id: 'tl_kim', campus: 'siemreap', scope: 'personal', dept: '', ministry: '', ownerId: 'kim', title: 'Inbox', inboxKept: true, order: 0, created: now.toISOString(), by: 'kim' }],
  tasks: [
    { id: 'tk_net', listId: 'tl_sp', title: 'Buy the new nets', done: false, assignees: ['kim'], status: 'open', by: 'kim', created: now.toISOString(), projId: 'pj_goals' },
    { id: 'tk_hang', listId: 'tl_sp', title: 'Hang the nets', done: false, assignees: ['kim'], status: 'open', by: 'kim', created: now.toISOString(), projId: 'pj_goals' },
    { id: 'tk_ask', listId: 'tl_sp', title: 'Ask the school for a field', done: false, assignees: ['kim'], status: 'open', by: 'kim', created: now.toISOString(), rockId: 'r1' },
    { id: 'tk_own', listId: 'tl_kim', title: 'Call my mum', done: false, assignees: [], status: 'open', by: 'kim', created: now.toISOString() },
    { id: 'tk_cones', listId: 'tl_sp', title: 'Count the cones', notes: 'All the sizes, before Friday.', done: false, assignees: ['kim'], status: 'open', by: 'kim', created: now.toISOString() }] };
mem.projects = { issues: [{ id: 'is_w', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'No whistle', note: '', status: 'open', by: 'nel', at: now.toISOString() }], projects: [
  { id: 'pj_goals', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', owner: 'kim', title: 'Fix the goal nets', note: '', status: 'todo', due: '', by: 'kim', at: now.toISOString() },
  { id: 'pj_kit', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', owner: 'kim', title: 'Wash the kit', note: '', status: 'todo', due: '', by: 'kim', at: now.toISOString() }] };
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
  // ---- the main app: GP Tasks with four tabs ----
  { const { ctx, page } = await open('kim');
    await page.evaluate(() => { gptOpenPage_(); }); await page.waitForSelector('#g4Seg', { timeout: 8000 }); await page.waitForTimeout(700);
    const tabs = await page.$$eval('#g4Seg [data-g4part]', (b) => b.map((x) => x.getAttribute('data-g4part')));
    ok('GP Tasks has three tabs: Tasks · Rocks & Projects · Issues', tabs.join() === 'tasks,rp,issues', tabs);
    ok('… the Tasks tab is the lists as before, not the one row of projects and rocks', !!(await page.$('.gtTabs [data-gptlist]')) && !(await page.$('[data-pjtab]')));
    await page.click('[data-gptlist="tl_sp"]'); await page.waitForTimeout(500);
    const ln = await txt(page, '[data-gptitem="tk_net"] .g4Links');
    ok('a task says in small text the one thing it is linked to — its project, or its rock, never both', /Fix the goal nets/.test(ln) && !/Start a girls/.test(ln) && !(await page.$('[data-gptitem="tk_net"] .g4LinkSep')), ln);
    ok('… a task of the rock itself names only the rock', /Start a girls’ football league/.test(await txt(page, '[data-gptitem="tk_ask"] .g4Links')) && !(await page.$('[data-gptitem="tk_ask"] .g4Link.proj')));
    ok('… a task of no project or rock has no line', !(await page.$('[data-gptitem="tk_own"] .g4Links')));
    await shot(page, '1-tasks');
    await page.click('[data-gptdone="tk_net"]'); await page.waitForTimeout(1500);
    const toast = await page.evaluate(() => [...document.querySelectorAll('#toast,.toast,.msg')].map((e) => e.textContent).join(' ') || document.body.innerText);
    ok('ticking it says how far its bar moved', /Done —/.test(toast) && /📁 1\/2/.test(toast) && !/🪨/.test(toast), toast.slice(0, 300));
    ok('… and it is done on the server', mem.gpTasks.tasks.find((t) => t.id === 'tk_net').done === true);
    // Projects
    await page.click('#g4Seg [data-g4part="rp"]'); await page.waitForSelector('#g4Board', { timeout: 6000 });
    ok('the second tab is just “Projects” and opens on the board, with Board first', /^\s*Projects\s*$/.test(await txt(page, '#g4Seg [data-g4part="rp"] .g4L')) && !(await page.$('#g4Seg .g4RpIc')) && !!(await page.$('[data-g4look="board"].on')) && (await page.$$eval('[data-g4look]', (b) => b.map((x) => x.getAttribute('data-g4look')).join())) === 'board,list');
    await page.click('[data-g4look="list"]'); await page.waitForSelector('#g4RpList');
    ok('Projects: one quiet line on top — Only mine, and Board | List; rocks and projects are both always there (no Both | Rocks | Projects)', !!(await page.$('#g4RpBar.g4RpLine #g4OnlyMine')) && !(await page.$('#g4RpBar select')) && !(await page.$('[data-g4show]')) && (await page.$$('#g4RpBar [data-g4look]')).length === 2);
    await page.click('#g4OnlyMine'); await page.waitForTimeout(250);
    const om = await page.evaluate(() => ({ team: S.g4.team, on: document.getElementById('g4OnlyMine').checked, cols: [].map.call(document.querySelectorAll('#g4RpList .gdCol[data-gdcol]'), (c) => c.getAttribute('data-gdcol')) }));
    await page.click('#g4OnlyMine'); await page.waitForTimeout(250);
    const om2 = await page.evaluate(() => ({ team: S.g4.team, cols: document.querySelectorAll('#g4RpList .gdCol[data-gdcol]').length }));
    ok('a quiet “Only mine” tick narrows it to what has my name on it, and back to all my teams’', om.team === 'me' && om.on && om2.team === 'mine' && om2.cols >= om.cols.length, { om, om2 });
    // List = the simple view's swiped board: a column a rock or project, its tasks under it
    const colsL = await page.$$eval('#g4RpList .gdCol[data-gdcol]', (c) => c.map((x) => x.getAttribute('data-gdcol')));
    const colGoals = await txt(page, '#g4RpList .gdCol[data-gdcol="project|pj_goals"]');
    ok('… the list is the simple view’s board: a column a rock or project with its tasks, the rocks before the projects — a project never inside a rock', !!(await page.$('#g4RpList #gdCols')) && !colsL.some((c) => /^(in|list)\|/.test(c)) && colsL.indexOf('rock|r1') > -1 && colsL.indexOf('rock|r1') < colsL.indexOf('project|pj_goals') && colsL.indexOf('project|pj_kit') > -1 && /Fix the goal nets/.test(colGoals) && !/Start a girls/.test(colGoals) && !(await page.$('.g4RpKids')), { colsL, colGoals: colGoals.slice(0, 160) });
    ok('… a column: its name, how far along, its open tasks to tick, and ＋ a task', /1 of 2/.test(colGoals) && !!(await page.$('#g4RpList .gdCol[data-gdcol="project|pj_goals"] [data-gdrow]')) && !!(await page.$('#g4RpList .gdCol[data-gdcol="project|pj_goals"] [data-gda="quick"]')) && !!(await page.$('#g4RpList .gdCol.nw [data-gda="newp"]')), colGoals.slice(0, 200));
    await shot(page, '2-projects');
    if (process.env.G4_SHOTS) {   // a picture of a project's column with its tasks, the next one peeking in
      await page.evaluate(() => { const c = document.getElementById('gdCols'), k = c.querySelector('[data-gdcol="project|pj_goals"]'); c.scrollTo({ left: k.offsetLeft - c.offsetLeft - 4 }); });
      await page.waitForTimeout(500); await shot(page, '2b-projects-col');
      await page.evaluate(() => { document.getElementById('gdCols').scrollTo({ left: 0 }); }); await page.waitForTimeout(300);
    }
    await page.click('[data-g4look="board"]'); await page.waitForSelector('#g4Board');
    const cols = await page.$$eval('#g4Board [data-g4lane] [data-g4col]', (c) => c.map((x) => x.closest('[data-g4lane]').getAttribute('data-g4lane') + '/' + x.getAttribute('data-g4col') + ':' + [...x.querySelectorAll('[data-g4card]')].map((k) => k.getAttribute('data-g4card')).join(' ')));
    ok('… as a board: rocks and projects in To do · Doing · Done, moving along by themselves', /project\/doing:[^;]*project\|pj_goals/.test(cols.join(';')) && /project\/todo:[^;]*project\|pj_kit/.test(cols.join(';')) && /rock\/[a-z]+:[^;]*rock\|r1/.test(cols.join(';')), cols);
    const lanes = await page.evaluate(() => { const l = [...document.querySelectorAll('#g4Board [data-g4lane]')]; return { order: l.map((x) => x.getAttribute('data-g4lane')).join(), heads: l.map((x) => x.querySelector('.g4LaneH').textContent), rockTop: l[0].getBoundingClientRect().bottom <= l[1].getBoundingClientRect().top + 1, mixed: !!document.querySelector('[data-g4lane="rock"] [data-g4card^="project|"], [data-g4lane="project"] [data-g4card^="rock|"]') }; });
    ok('… rocks on top, projects under them: two lanes, each with its own three columns', lanes.order === 'rock,project' && /Rocks/.test(lanes.heads[0]) && /Projects/.test(lanes.heads[1]) && lanes.rockTop && !lanes.mixed && cols.length === 6, lanes);
    ok('… drawn like the leadership Kanban: its columns, small cards with a coloured edge, who · when · ☑ n/m', !!(await page.$('#g4Board .leadCols .leadCol[data-g4col="todo"] .leadColHead .leadColN')) && !!(await page.$('#g4Board .leadCard[data-g4card="project|pj_goals"] .leadMeta .leadTaskCount')) && /Hold and drag/.test(await txt(page, '#g4Board .leadDragHint')));
    {   /* hold-and-drag (a mouse drag) moves a card to another column, as on the leadership board */
      const from = await page.$('[data-g4card="project|pj_kit"] .leadMeta'), to = await page.$('#g4Board [data-g4lane="project"] .leadCol[data-g4col="done"]');
      await page.evaluate(() => document.querySelector('#g4Board').scrollIntoView({ block: 'start' })); await page.waitForTimeout(200);
      const a = await from.boundingBox(), b = await to.boundingBox();
      await page.mouse.move(a.x + 8, a.y + 4); await page.mouse.down(); await page.mouse.move(a.x + 30, a.y + 20, { steps: 4 }); await page.mouse.move(b.x + b.width / 2, b.y + 60, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(1200);
      ok('… dragging a card onto Done moves it there (and saves it)', await page.$eval('#g4Board [data-g4lane="project"] .leadCol[data-g4col="done"]', (c) => !!c.querySelector('[data-g4card="project|pj_kit"]')));
    }
    await page.click('[data-g4exp="project|pj_goals"]'); await page.waitForTimeout(300);
    ok('… a tap on a card shows its tasks right there, to tick', /Hang the nets/.test(await txt(page, '[data-g4card="project|pj_goals"] .g4KTasks')) && !!(await page.$('[data-g4card="project|pj_goals"] [data-g4tick="tk_hang"]')));
    const sideways = () => page.evaluate(() => { const c = [...document.querySelectorAll('#g4Board .leadCols')]; return { page: document.documentElement.scrollWidth - innerWidth, cols: Math.max(0, ...c.map((x) => x.scrollWidth - x.clientWidth)) }; });
    { const w = await sideways(); ok('… an opened card never makes the board slide sideways: only up and down', w.page <= 1 && w.cols <= 1, w); }
    await shot(page, '3-board');
    ok('no timeline: Board and List only', (await page.$$('[data-g4look]')).length === 2 && !(await page.$('[data-g4look="time"]')));
    await page.click('[data-g4look="board"]'); await page.waitForSelector('#g4Board');
    await page.click('[data-g4card="project|pj_goals"] .g4KOpen'); await page.waitForSelector('#g4BackIn');
    { await page.click('[data-g4inlook="board"]').catch(() => {}); await page.waitForTimeout(250); const w = await sideways(); ok('… nor does a project’s own board', w.page <= 1 && w.cols <= 1, w); await page.click('[data-g4inlook="list"]').catch(() => {}); await page.waitForTimeout(200); }
    ok('a project’s page: its bar and its tasks — no rock to put it in', /Fix the goal nets/.test(await txt(page, '.g4H')) && !/Part of 🪨/.test(await txt(page, '#g4Page')) && !(await page.$('#g4RockSel')) && /1 of 2 tasks done · 50%/.test(await txt(page, '#g4Cnt')));
    await page.click('[data-g4inlook="list"]').catch(() => {}); await page.waitForTimeout(200);
    ok('a project can have a priority — High · Normal · Low — and starts at Normal (it is optional)', (await page.$$eval('#g4PriPick [data-g4pri]', (b) => b.map((x) => x.textContent.trim() + (x.classList.contains('on') ? '*' : '')).join())) === 'High,Normal*,Low');
    await page.click('#g4PriPick [data-g4pri="pj_goals|low"]'); await page.waitForTimeout(900);
    ok('… Low is saved (the server’s “later”)', mem.projects.projects.find((p) => p.id === 'pj_goals').pri === 'later' && !!(await page.$('#g4PriPick [data-g4pri="pj_goals|low"].on')));
    await page.click('#g4PriPick [data-g4pri="pj_goals|high"]'); await page.waitForTimeout(900);
    ok('… and High', mem.projects.projects.find((p) => p.id === 'pj_goals').pri === 'high');
    await page.fill('#g4TaskIn', 'Paint the posts'); await page.press('#g4TaskIn', 'Enter'); await page.waitForTimeout(1200);
    const nt = (mem.gpTasks.tasks || []).find((t) => t.title === 'Paint the posts');
    ok('… a task added there is part of the project, in the ministry’s list', nt && nt.projId === 'pj_goals' && nt.listId === 'tl_sp', nt);
    ok('… and the bar follows', /1 of 3 tasks done/.test(await txt(page, '#g4Cnt')));
    await page.click('[data-g4tick="tk_hang"]'); await page.waitForTimeout(1200);
    ok('ticking one on the project’s page moves its bar', /2 of 3 tasks done · 67%/.test(await txt(page, '#g4Cnt')) && mem.gpTasks.tasks.find((t) => t.id === 'tk_hang').done);
    await shot(page, '4-project');
    // Rocks
    await page.click('#g4BackIn'); await page.waitForTimeout(300); await page.waitForSelector('#g4Board');
    ok('… on the board a High project wears its tag; rocks wear none (they are the top priority already)', /High/.test(await txt(page, '[data-g4card="project|pj_goals"] .g4Pri.high')) && !(await page.$('[data-g4lane="rock"] .g4Pri')));
    await shot(page, '3c-board-priority');
    await page.click('[data-g4look="list"]'); await page.waitForSelector('#g4RpList');
    const rocks = await page.$$eval('#g4RpList .gdCol[data-gdcol]', (b) => b.map((x) => x.getAttribute('data-gdcol') + ' ' + x.textContent));
    ok('the list: this quarter’s rocks, a column each, and no Inbox', rocks.some((c) => /^rock\|r1 /.test(c) && /Start a girls’ football league/.test(c)) && !rocks.some((c) => /^(in|list)\|/.test(c)), rocks.map((c) => c.slice(0, 60)));
    await page.click('#g4RpList [data-g4open="rock|r1"]'); await page.waitForSelector('#g4BackIn');
    ok('a rock opens on This week, beside All tasks', !!(await page.$('[data-g4rv="week"].on')) && (await page.$$('[data-g4rv]')).length === 2);
    await page.click('[data-g4rv="all"]'); await page.waitForTimeout(200);
    ok('a rock’s page lists its own tasks, like a project’s', /Ask the school for a field/.test(await txt(page, '#g4Page')) && !/Fix the goal nets/.test(await txt(page, '#g4RockTasks')) && !(await page.$('#g4NewInRock')));
    await shot(page, '5-rock');
    // a new project opens on its own page, ready for its first task
    await page.click('#g4BackIn'); await page.waitForTimeout(300); await page.waitForSelector('#g4Plus'); await page.click('#g4Plus'); await page.waitForSelector('#g4Box');
    ok('＋ makes a project or a rock — never a project inside a rock', (await page.$$('#g4Box [data-g4boxkind]')).length === 2 && !(await page.$('#g4BoxRock')));
    await page.fill('#g4BoxIn', 'Mark the pitch'); await page.click('#g4BoxGo'); await page.waitForTimeout(1200);
    const mp = mem.projects.projects.find((p) => p.title === 'Mark the pitch');
    ok('… a new project opens on its page', mp && !mp.rockId && (await page.evaluate(() => S.g4.open && S.g4.open.k + '|' + S.g4.open.id)) === 'project|' + mp.id && /Mark the pitch/.test(await txt(page, '.g4H')));
    await page.fill('#g4TaskIn', 'Buy the chalk'); await page.click('#g4TaskAdd'); await page.waitForTimeout(1200);
    const ct = (mem.gpTasks.tasks || []).find((t) => t.title === 'Buy the chalk');
    ok('… the first task goes into it and the page stays on the project', ct && ct.projId === mp.id && (await page.evaluate(() => S.g4.open && S.g4.open.id)) === mp.id && /0 of 1 tasks done/.test(await txt(page, '#g4Cnt')));
    await page.click('#g4BackIn'); await page.waitForTimeout(300);
    {   // a project is deleted from its own page
      await page.click('#g4Plus'); await page.waitForSelector('#g4Box'); await page.fill('#g4BoxIn', 'Old banner'); await page.click('#g4BoxGo'); await page.waitForTimeout(1200);
      const ob = mem.projects.projects.find((p) => p.title === 'Old banner');
      await page.fill('#g4TaskIn', 'Fold it'); await page.click('#g4TaskAdd'); await page.waitForTimeout(1200);
      await page.evaluate(() => localStorage.setItem('gp-ask-test', '1'));
      await page.click('#g4Del'); await page.waitForSelector('#askYes'); await page.click('#askYes'); await page.waitForTimeout(1300);
      const ft = (mem.gpTasks.tasks || []).find((t) => t.title === 'Fold it');
      ok('a project is deleted from its own page, asked first; its task stays, no longer linked', !!ob && !mem.projects.projects.some((p) => p.id === ob.id) && !(await page.$('#g4BackIn')) && !!ft && !ft.projId, ft);
      await page.evaluate(() => localStorage.removeItem('gp-ask-test'));
      if (ft) { mem.gpTasks.tasks = mem.gpTasks.tasks.filter((t) => t.id !== ft.id); await page.evaluate((id) => { S.gpt.tasks = S.gpt.tasks.filter((t) => t.id !== id); render(); }, ft.id); }
    }
    // ＋ another project
    await page.waitForSelector('#g4Plus');
    await page.click('#g4Plus'); await page.waitForSelector('#g4Box');
    ok('＋ asks what it is: a project or a rock', (await page.$$('#g4Box [data-g4boxkind]')).length === 2);
    const box = await page.$eval('#g4Box', (e) => { const r = e.getBoundingClientRect(); return { mid: Math.abs((r.top + r.bottom) / 2 - innerHeight / 2) < 80 }; });
    ok('＋ opens a box in the middle of the screen', box.mid, box);
    await page.fill('#g4BoxIn', 'Paint the lines'); await page.click('#g4BoxGo'); await page.waitForTimeout(1200);
    const np = mem.projects.projects.find((p) => p.title === 'Paint the lines');
    ok('… a new project, in my ministry', np && !np.rockId && np.ministry === 'Sports', np);
    // Issues
    await page.click('#g4Seg [data-g4part="issues"]'); await page.waitForTimeout(900);
    ok('Issues: the issues page, under the same four tabs', /No whistle/.test(await page.evaluate(() => document.body.innerText)) && !!(await page.$('#g4Seg [data-g4part="issues"].on')));
    // What's what
    await page.click('[data-g4help]'); await page.waitForSelector('#g4Help');
    ok('❓ What’s what: a task, a project, a rock, the scorecard and an issue', (await page.$$('#g4Help .g4HRow')).length === 5 && /Scorecard/.test(await txt(page, '#g4Help')));
    await shot(page, '6-help');
    await page.click('#g4HelpOk'); await page.waitForTimeout(200);
    ok('… and it closes', !(await page.$('#g4Help')));
    await ctx.close(); }
  // ---- round 3: the tabs joined up (Dec 2026, Andrew: "integrate them well together … it shouldn't have to show it twice") ----
  { const { ctx, page } = await open('kim');
    await page.evaluate(() => { gptOpenPage_(); }); await page.waitForSelector('#g4Seg', { timeout: 8000 });
    await page.click('[data-gptlist="tl_sp"]'); await page.waitForTimeout(500);
    ok('Tasks: the list’s name is said once (its tab); one small line under it', !!(await page.$('.gtListHead.g4Slim')) && !(await page.$('.gtListHeadTxt')) && /Youth Education · the ministry’s list/.test(await txt(page, '.g4ListSub')));
    ok('a rocks line on top of the list, folded, saying a rock has nothing planned this week', !!(await page.$('#g4Rl:not(.open)')) && /need(s)? a task this week/.test(await txt(page, '#g4Rl')));
    await page.click('[data-g4rl]'); await page.waitForTimeout(250);
    ok('… opened: each rock with its bar and this week; nothing planned is flagged', !!(await page.$('#g4Rl.open [data-g4rlrow="r1"].warn')) && /Nothing planned this week/.test(await txt(page, '[data-g4rlrow="r1"]')));
    await shot(page, '9-rockline');
    await page.click('[data-g4rladd="rock|r1"]'); await page.waitForSelector('#gtNew');
    ok('“＋ Add a task” on that rock opens a new task already part of it', !!(await page.$('#g4PartRow [data-g4part2="rock|r1"].on')));
    await page.fill('#gptAddInput', 'Book the referee'); await page.click('#gptAddBtn'); await page.waitForTimeout(1300);
    const rt = (mem.gpTasks.tasks || []).find((t) => t.title === 'Book the referee');
    ok('… saved in the open list, part of the rock', rt && rt.rockId === 'r1' && rt.listId === 'tl_sp', rt);
    await page.click('#gtAdd'); await page.waitForSelector('#gtNew');
    ok('a new task has “Part of (optional)” with the list’s projects and rocks', !!(await page.$('#g4PartRow [data-g4part2="project|pj_goals"]')) && !!(await page.$('#g4PartRow [data-g4part2="rock|r1"]')));
    await page.fill('#gptAddInput', 'Order cones'); await page.click('[data-g4part2="project|pj_goals"]'); await page.waitForTimeout(200);
    ok('… picking a project keeps the title typed, and says nothing of a rock', !/counts for both/.test(await txt(page, '#g4PartRow')) && !!(await page.$('#g4PartRow [data-g4part2="project|pj_goals"].on')) && (await page.$eval('#gptAddInput', (e) => e.value)) === 'Order cones');
    await shot(page, '10-partof');
    await page.click('#gptAddBtn'); await page.waitForTimeout(1300);
    const pt = (mem.gpTasks.tasks || []).find((t) => t.title === 'Order cones');
    ok('… saved, part of the project', pt && pt.projId === 'pj_goals' && pt.listId === 'tl_sp', pt);
    const order = pt ? await page.$$eval('[data-gptitem="' + pt.id + '"] .g4Links .g4Link', (l) => l.map((x) => x.className)) : [];
    ok('… and it says its project, the one thing it is linked to', order.length === 1 && /proj/.test(order[0] || ''), order);
    await page.click('#gtAdd'); await page.waitForSelector('#gtNew');
    ok('… and the next new task in this list starts on the project used last', !!(await page.$('#g4PartRow [data-g4part2="project|pj_goals"].on')));
    ok('a new task shows the link, description, deadline and people at once', /Link to a rock \/ project/.test(await txt(page, '#g4PartRow')) && !!(await page.$('#gtNewNotes')) && !!(await page.$('#gptAddDue')) && !!(await page.$('#gtNew [data-ppickq="new"]')) && !!(await page.$('#g4LinkTeam, .g4LinkOne')));
    await shot(page, '11-newtask');
    // ---- the add-a-task pop-up: the simple view's layout, at the top of the screen, the page behind held still ----
    const nb = await page.$eval('#gtNew', (e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight, cls: e.className }; });
    ok('the add-a-task pop-up sits at the top of the screen, all of it in sight', /g4New/.test(nb.cls) && nb.top >= 0 && nb.top < 80 && nb.bottom <= nb.h, nb);
    ok('… the page behind it cannot scroll', (await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)) === 'hidden');
    ok('… the day is pills: Today, Tomorrow, Next week and a day from the calendar', (await page.$$('#g4NewDays [data-g4nday]')).length === 3 && !!(await page.$('#g4NewPick #gptAddDue')) && !(await page.$('#g4NewTimeP:not([hidden])')));
    await page.evaluate(() => document.documentElement.style.setProperty('--vvH', '430px'));   // as the keyboard watcher does when the keyboard is up
    const kb = await page.$eval('#gtNew', (e) => { const r = e.getBoundingClientRect(), t = document.getElementById('gptAddInput').getBoundingClientRect(), b = document.getElementById('gptAddBtn').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, title: t.top, save: b.bottom }; });
    ok('… with the keyboard up it shrinks to what is left of the screen: the task line and Save both in sight', kb.top >= 0 && kb.bottom <= 430 && kb.title < 200 && kb.save <= 430, kb);
    await shot(page, '11a-keyboard');
    await page.evaluate(() => document.documentElement.style.removeProperty('--vvH'));
    await page.fill('#gptAddInput', 'Pump the balls'); await page.click('#g4NewDays [data-g4nday] >> nth=1'); await page.waitForTimeout(150);
    const nd = await page.evaluate(() => ({ due: S.gtNew.due, tom: g4Day_(1), on: !!document.querySelector('#g4NewDays [data-g4nday].on'), title: document.getElementById('gptAddInput').value, time: !document.getElementById('g4NewTimeP').hidden }));
    ok('… a pill sets the day without losing what is typed, and offers a time', nd.due === nd.tom && nd.on && nd.title === 'Pump the balls' && nd.time, nd);
    await page.fill('#gptAddDue', '2027-03-09'); await page.waitForTimeout(150);
    ok('… a day from the calendar shows on its own pill', (await page.evaluate(() => S.gtNew.due)) === '2027-03-09' && !!(await page.$('#g4NewPick.on')) && !(await page.$('#g4NewDays [data-g4nday].on')) && /9/.test(await txt(page, '#g4NewPickL')));
    await shot(page, '11b-newtask-day');
    await page.click('#gptAddBtn'); await page.waitForTimeout(1300);
    const nt = (mem.gpTasks.tasks || []).find((t) => t.title === 'Pump the balls');
    ok('… saved with its day and its project', nt && nt.due === '2027-03-09' && nt.projId === 'pj_goals', nt);
    ok('… and the page scrolls again once it closes', (await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)) !== 'hidden');
    await page.click('#gtAdd'); await page.waitForSelector('#gtNew'); await page.click('#g4NewX'); await page.waitForTimeout(200);
    ok('… ✕ closes it', !(await page.$('#gtNew')));
    // ---- the lists slide: side by side, the open one real, the ones beside it pictures ----
    const sl = await page.evaluate(() => { const r = document.querySelector('.g4Slide'); return r ? { panes: r.children.length, tabs: document.querySelectorAll('.gtTab[data-gptlist]').length, on: r.querySelector('.g4Pane.on') ? r.querySelector('.g4Pane.on').getAttribute('data-g4pane') : '', ghostIds: r.querySelectorAll('.g4Pane:not(.on) [id]').length, ghostData: r.querySelectorAll('.g4Pane:not(.on) [data-gptitem], .g4Pane:not(.on) [data-gptdone]').length, ghostRows: r.querySelectorAll('.g4Pane:not(.on) .gtItem').length, inert: [].every.call(r.querySelectorAll('.g4Pane:not(.on)'), (p) => p.hasAttribute('inert')), list: S.gptList, id: r.id } : null; });
    ok('the lists sit side by side in one row, the open one in front', sl && sl.panes === sl.tabs && sl.panes > 1 && sl.on === sl.list, sl);
    ok('… the lists beside it are pictures: their tasks drawn, nothing in them to find or press', sl && sl.ghostRows > 0 && sl.ghostIds === 0 && sl.ghostData === 0 && sl.inert && !sl.id, sl);
    const toId = await page.evaluate(() => { const r = document.querySelector('.g4Slide'), ps = [].slice.call(r.children), at = ps.findIndex((p) => p.classList.contains('on')), to = ps[at > 0 ? at - 1 : at + 1]; r.scrollTo({ left: to.offsetLeft - ps[0].offsetLeft }); return to.getAttribute('data-g4pane'); });
    await page.waitForTimeout(700);
    const sl2 = await page.evaluate(() => ({ list: S.gptList, tab: document.querySelector('.gtTab.on[data-gptlist]') ? document.querySelector('.gtTab.on[data-gptlist]').getAttribute('data-gptlist') : '', on: document.querySelector('.g4Pane.on').getAttribute('data-g4pane'), real: document.querySelectorAll('.g4Pane.on [data-gptorder]').length }));
    ok('sliding the row to the list beside it opens that list, and its tab follows', sl2.list === toId && sl2.tab === toId && sl2.on === toId && sl2.real === 1, { toId, sl2 });
    await shot(page, '11c-slid');
    if (process.env.G4_SHOTS) {   // a picture of the row half way between two lists
      await page.evaluate(() => { const r = document.querySelector('.g4Slide'), ps = r.children; r.style.scrollSnapType = 'none'; r.dataset.was = r.scrollLeft; r.scrollLeft = r.scrollLeft + (ps[1].offsetLeft - ps[0].offsetLeft) * 0.45; });
      await shot(page, '11d-sliding');
      await page.evaluate(() => { const r = document.querySelector('.g4Slide'); r.scrollLeft = +r.dataset.was; r.style.scrollSnapType = ''; });
      await page.waitForTimeout(300);
    }
    await page.click('[data-gptlist="tl_sp"]'); await page.waitForTimeout(400);
    const sl3 = await page.evaluate(() => { const r = document.querySelector('.g4Slide'), on = r.querySelector('.g4Pane.on'); return { list: S.gptList, at: Math.abs(r.scrollLeft - (on.offsetLeft - r.children[0].offsetLeft)) }; });
    await page.waitForTimeout(400);
    ok('a tab still jumps straight to its list, and it stays there', sl3.list === 'tl_sp' && sl3.at < 2 && (await page.evaluate(() => S.gptList)) === 'tl_sp', sl3);
    await page.click('#g4Seg [data-g4part="rp"]'); await page.waitForSelector('#g4RpBar'); await page.click('[data-g4look="list"]'); await page.waitForSelector('#g4RpList');
    ok('Rocks & Projects: the tab is the title — no big heading saying it again', !(await page.$('#g4Page .g4H')) && !(await page.$('#g4Page .g4LeadTop')) && !!(await page.$('#g4RpBar.g4RpLine')));
    await page.click('#g4Seg [data-g4part="tasks"]'); await page.waitForTimeout(400);
    await page.click('[data-gptlist="tl_sp"]').catch(() => {}); await page.waitForTimeout(300);
    if (!(await page.$('#g4Rl.open'))) { await page.click('[data-g4rl]'); await page.waitForTimeout(200); }
    await page.click('[data-g4rlrow="r1"] .g4RlOpen'); await page.waitForSelector('#g4BackIn');
    ok('a rock opened from the Tasks tab goes back to Tasks', /Tasks/.test(await txt(page, '#g4BackIn')));
    await page.click('[data-g4rv="all"]'); await page.waitForTimeout(200);
    const rtx = await txt(page, '#g4RockTasks');
    ok('… All tasks: the rock’s own tasks — a project’s tasks are the project’s', /Book the referee/.test(rtx) && !/Order cones/.test(rtx), rtx.slice(0, 200));
    await page.click('#g4BackIn'); await page.waitForTimeout(400);
    ok('… and back on the Tasks tab', !!(await page.$('#g4Seg [data-g4part="tasks"].on')));
    // ---- round 4: Mine | All, the Lists sheet, who and a day on a board card, the lit-up card, ☆ weekly goal ----
    await page.click('[data-gptlist="tl_sp"]').catch(() => {}); await page.waitForTimeout(300);
    ok('no row of ‹ › under the tabs', !(await page.$('#gtPrevList')));
    const inSp = (f) => mem.gpTasks.tasks.filter((t) => t.listId === 'tl_sp' && !t.done && t.status !== 'request' && f(t)).length;
    ok('a team’s list has All | Mine', (await page.$$('#g4MineSeg [data-g4mine]')).length === 2 && (await page.$$('.gtOpen [data-gptitem]')).length === inSp(() => true));
    await page.click('[data-g4mine="1"]'); await page.waitForTimeout(250);
    ok('… Mine shows only what is given to me', (await page.$$('.gtOpen [data-gptitem]')).length === inSp((t) => (t.assignees || []).includes('kim')) && inSp((t) => !(t.assignees || []).includes('kim')) > 0);
    await page.click('[data-g4mine="0"]'); await page.waitForTimeout(200);
    await page.click('.g4Pane.on .g4Link.proj'); await page.waitForSelector('#g4Here');   // the open list's own (the lists beside it are pictures)
    ok('a task’s link opens Rocks & Projects with that card lit up, and a way back', /You’re looking at/.test(await txt(page, '#g4Here')) && !!(await page.$('.g4Flash')) && !!(await page.$('#g4Seg [data-g4part="rp"].on')));
    await shot(page, '12-lit');
    await page.click('#g4HereBack'); await page.waitForTimeout(300);
    ok('… Back to the task returns to the list', !!(await page.$('#g4Seg [data-g4part="tasks"].on')) && !!(await page.$('[data-gptlist="tl_sp"].on')));
    mem.gpTasks.lists.push({ id: 'tl_x', campus: 'siemreap', scope: 'personal', dept: '', ministry: '', ownerId: 'kim', title: 'Errands', order: 1, created: now.toISOString(), by: 'kim' });
    const today = await page.evaluate(() => todayStr()); mem.gpTasks.tasks.find((t) => t.id === 'tk_ask').due = today;
    await page.evaluate(() => { S.gpt = null; render(); }); await page.waitForSelector('[data-gptlist="tl_x"]');
    await page.click('#g4ListsBtn'); await page.waitForSelector('#g4ListsSheet');
    ok('Lists: each list with a tick and six dots; the Inbox always stays', (await page.$$('[data-g4lrow]')).length === 3 && !!(await page.$('[data-g4lrow="tl_kim"].fixed')) && !!(await page.$('[data-g4lgrip="tl_sp"]')) && !(await page.$('[data-g4lgrip="tl_kim"]')));
    await shot(page, '13-lists');
    await page.click('[data-g4ltick="tl_sp"]'); await page.waitForTimeout(250);
    ok('… unticking a list takes its tab away', !(await page.$('[data-gptlist="tl_sp"]')) && !!(await page.$('[data-gptlist="tl_x"]')));
    await page.click('[data-g4pre="min"]'); await page.waitForTimeout(250);
    ok('… My ministries brings it back', !!(await page.$('[data-gptlist="tl_sp"]')));
    { const g = await (await page.$('[data-g4lgrip="tl_x"]')).boundingBox(), r = await (await page.$('[data-g4lrow="tl_sp"]')).boundingBox();
      await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await page.mouse.down(); await page.mouse.move(g.x + g.width / 2, r.y + 4, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(900); }
    const ord = (mem.staff.find((x) => x.id === 'kim') || {}).taskListOrder || [];
    ok('… dragging a list by its dots changes the order, and it is kept', ord.indexOf('tl_x') > -1 && ord.indexOf('tl_x') < ord.indexOf('tl_sp'), ord);
    ok('… Lists takes the ⋮ button’s place, and the list’s own options are inside it', !(await page.$('#gtMenuBtn')) && !!(await page.$('.gtTabs #gptNewListBtn')) && !!(await page.$('#g4ListsSheet .g4LMore #gptAskBtn')) && /Just mine/.test(await txt(page, '#g4ListsSheet .campusSeg')));
    await page.$eval('#g4ListsSheet .g4LMore', (d) => { d.open = true; }); await page.click('#g4ListsSheet #gptAskBtn'); await page.waitForSelector('.gptNewList');
    ok('… an option closes the sheet and opens what it is for', !(await page.$('#g4ListsSheet')) && /Ask another ministry/.test(await txt(page, '.gptNewList')));
    await page.evaluate(() => { S.gptAsk = null; render(); }); await page.waitForTimeout(150);
    await page.click('#g4ListsBtn'); await page.waitForSelector('#g4ListsSheet');
    await page.click('#g4ListsX'); await page.waitForTimeout(200);
    ok('… ✕ in the sheet’s top corner closes it', !(await page.$('#g4ListsSheet')));
    const tabsNow = await page.$$eval('.gtTabs [data-gptlist]', (l) => l.map((x) => x.getAttribute('data-gptlist')));
    ok('… and the tabs follow it', tabsNow.indexOf('tl_x') < tabsNow.indexOf('tl_sp'), tabsNow);
    await page.click('[data-gptlist="tl_kim"]'); await page.waitForTimeout(300); await page.click('[data-gptweek="1"]'); await page.waitForSelector('#g4WeekSeg');
    ok('This week opens on what is mine, with Everything beside it', !!(await page.$('[data-g4weekall="0"].on')) && !!(await page.$('[data-gptitem="tk_ask"]')));
    await page.click('[data-g4goal="tk_ask"]'); await page.waitForTimeout(900);
    ok('☆ on a task makes it one of this week’s goals', JSON.stringify(mem.goals || []).indexOf('task|tk_ask') > -1 && !!(await page.$('[data-g4goal="tk_ask"].on')), JSON.stringify(mem.goals || []).slice(0, 200));
    await shot(page, '14-week');
    await page.click('[data-gptweek="0"]'); await page.waitForTimeout(300);
    ok('the Inbox has the ☆ too, and it shows the goal made in This week', (await page.$$('.g4Pane.on .gtOpen [data-g4goal]')).length > 0 && !!(await page.$('.g4Pane.on .gtOpen [data-g4goal="tk_ask"].on')));
    if (await page.$('#g4Rl.open')) { await page.click('[data-g4rl]'); await page.waitForTimeout(200); }
    await shot(page, '14b-inbox-star');
    // ---- a task is done or not: no To do · Doing · Done on it (that is for rocks and projects) ----
    await page.click('.g4Pane.on [data-gptopen="tk_ask"]'); await page.waitForSelector('#gtDetail');
    ok('a task’s sheet has no To do · Doing · Done — it is ticked, that is all', !(await page.$('#gtStage')) && !(await page.$('#gtDetail [data-pjtstage]')));
    await shot(page, '14c-task-sheet');
    await page.evaluate(() => { S.gptOpen = null; S.gptDraft = null; render(); }); await page.waitForTimeout(200);
    ok('… nor a stage chip on a task’s row, nor a board of tasks on a project’s page', !(await page.$('.g4Pane.on .pjStg')) && (await page.evaluate(() => typeof G4_TASK_STAGES !== 'undefined' && G4_TASK_STAGES === false)));
    // ---- a task's row: a face and a name, what it is part of on the same line, "link it" when it is part of nothing ----
    const row = await page.$eval('.g4Pane.on [data-gptitem="tk_ask"]', (e) => ({ face: !!e.querySelector('.g4Meta .g4Who .avatar'), who: (e.querySelector('.g4Meta .g4Who') || {}).textContent || '', link: !!e.querySelector('.g4Meta .g4Link.rock'), chipsInBtn: !!e.querySelector('.gtMain .gtChips'), date: !!e.querySelector('.g4Meta .gtChip'), add: !!e.querySelector('[data-g4linkadd]') }));
    ok('a task shows who has it as a face and a first name', row.face && /Kim/.test(row.who), row);
    { const far = await page.$eval('.g4Pane.on [data-gptitem="tk_ask"] .g4Meta', (m) => { const w = m.querySelector('.g4Whos').getBoundingClientRect(), r = m.getBoundingClientRect(), cs = getComputedStyle(m); return { last: m.lastElementChild.classList.contains('g4Whos'), gap: Math.round(r.right - parseFloat(cs.paddingRight) - w.right) }; }); ok('… the face and name come last, at the far right of the line', far.last && Math.abs(far.gap) <= 2, far); }
    ok('… and when, who and what it is part of sit on one line under its name', row.link && row.date && !row.chipsInBtn && !row.add, row);
    { const flow = await page.$eval('.g4Pane.on [data-gptitem="tk_ask"] .g4Meta', (m) => { const L = m.querySelector('.g4MetaL'), k = L.querySelector('.g4Link'), c = L.querySelector('.gtChip'), kc = getComputedStyle(k), cc = c ? getComputedStyle(c) : null, tops = [...L.children].map((x) => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2)), w = m.querySelector('.g4Whos').getBoundingClientRect();
        return { flow: m.classList.contains('g4Flow'), linkBox: kc.backgroundColor, chipBorder: cc ? cc.borderTopWidth : '0px', oneLine: Math.max(...tops) - Math.min(...tops) <= 3 && Math.abs(Math.round(w.top + w.height / 2) - tops[0]) <= 6, inside: L.getBoundingClientRect().right <= w.left + 1 }; });
      ok('… as one flowing line of quiet words — no boxes round the list or the rock — that never wraps under the face', flow.flow && /rgba\(0, 0, 0, 0\)|transparent/.test(flow.linkBox) && flow.chipBorder === '0px' && flow.oneLine && flow.inside, flow); }
    ok('no “back to the GP Tasks everyone has” bar in the four tabs', !(await page.$('.gdTry')));
    { const oc = await page.evaluate(() => { const G = S.gpt, keep = G.lists.slice(), was = G.canAll, f = G.filter; const pp = { id: 'tl_pp_x', campus: 'poipet', scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', title: 'Cafe', canEdit: true };
        G.lists = keep.concat([pp]); G.canAll = true; G.filter = { keys: ['poipet:Community Service|Cafe'] };
        const r = { tab: gptLists_(null).some((L) => L.id === 'tl_pp_x'), sheet: g4ListsRows_().some((x) => x.L.id === 'tl_pp_x'), own: g4OtherCampus_(keep.find((L) => L.scope === 'ministry')), mineThere: g4OtherCampus_(Object.assign({}, pp, { mine: true })) };
        G.lists = keep; G.canAll = was; G.filter = f; return r; });
      ok('only the campus I’m in: another campus’s team list is neither a tab nor in the Lists sheet (my own campus’s, and a team I’m in, stay)', !oc.tab && !oc.sheet && !oc.own && !oc.mineThere, oc); }
    { const gap = await page.$eval('.g4Pane.on [data-gptitem="tk_cones"]', (e) => Math.round(e.querySelector('.g4MetaL').getBoundingClientRect().top - e.querySelector('.gtNotes').getBoundingClientRect().bottom)); ok('… with room between a task’s note and that line', gap >= 8, gap); }
    const mum = (mem.gpTasks.tasks || []).find((t) => t.title === 'Call my mum');
    const dayTwice = await page.evaluate(() => { let day = '', bad = [], n = 0; document.querySelectorAll('.g4Pane.on .gtOpen > *').forEach((el) => { if (el.classList.contains('gtDay')) { day = el.getAttribute('data-gptday') || ''; return; } if (!/^\d{4}-/.test(day)) return; n++; el.querySelectorAll('.g4Meta .gtChip:not(.who):not(.list):not(.from)').forEach((c) => { if (/Today|Tomorrow|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(c.textContent)) bad.push(c.textContent); }); }); return { n, bad }; });
    ok('a task under its day’s heading doesn’t say the day again', dayTwice.n > 0 && !dayTwice.bad.length, JSON.stringify(dayTwice));
    ok('a task part of nothing has no hint on its row — a personal one, or a team’s', !!mum && !(await page.$('.g4Pane.on [data-g4linkadd]')));
    await shot(page, '14d-rows');
    ok('… the gold bar counts only the team’s unlinked tasks, never a personal one', /1 not linked/.test(await txt(page, '.g4Pane.on [data-g4unl]')), await txt(page, '.g4Pane.on #g4Rl'));
    await page.click('.g4Pane.on [data-g4unl]'); await page.waitForSelector('#g4UnlBox');
    ok('… a tap lists them, each with Link', /Count the cones/.test(await txt(page, '#g4UnlBox')) && !/Call my mum/.test(await txt(page, '#g4UnlBox')) && !!(await page.$('#g4UnlBox [data-g4linkadd="tk_cones"]')) && !!(await page.$('#g4UnlOk')));
    await shot(page, '14e-notlinked');
    await page.click('#g4UnlBox [data-g4linkadd="tk_cones"]'); await page.waitForSelector('#g4LinkBox');
    ok('… Link opens a small box with the rocks and projects to choose from', /Count the cones/.test(await txt(page, '#g4LinkBox')) && !!(await page.$('#g4LinkBox [data-g4part2="rock|r1"]')) && !!(await page.$('#g4LinkBox [data-g4part2="project|pj_goals"]')));
    await shot(page, '14e-linkbox');
    await page.click('#g4LinkBox [data-g4part2="rock|r1"]'); await page.waitForTimeout(1300);
    const cones2 = (mem.gpTasks.tasks || []).find((t) => t.id === 'tk_cones');
    ok('… one tap links it, the row says so and the bar stops counting it', cones2 && cones2.rockId === 'r1' && !cones2.projId && !(await page.$('#g4LinkBox')) && !(await page.$('#g4UnlBox')) && !!(await page.$('.g4Pane.on [data-gptitem="tk_cones"] .g4Meta .g4Link.rock')) && !(await page.$('.g4Pane.on [data-g4unl]')));
    // ---- ☆ with three goals already: a box lists them, one tap swaps this task in ----
    const stars = await page.$$eval('.g4Pane.on .gtOpen [data-g4goal]:not(.on)', (l) => l.map((x) => x.getAttribute('data-g4goal')));
    for (const id of stars.slice(0, 2)) { await page.click('.g4Pane.on .gtOpen [data-g4goal="' + id + '"]'); await page.waitForTimeout(900); }
    const g3 = ((mem.goals || []).slice(-1)[0] || {}).items || [];
    await page.click('.g4Pane.on .gtOpen [data-g4goal="' + stars[2] + '"]'); await page.waitForTimeout(400);
    ok('☆ with three goals already opens a box listing them, not a message', stars.length >= 3 && !!(await page.$('#g4SwapBox')) && (await page.$$('#g4SwapBox [data-g4swap]')).length === 3 && /full/.test(await txt(page, '#g4SwapBox')), { stars, g3 });
    await shot(page, '14f-swap');
    await page.click('#g4SwapBox [data-g4swap="2"]'); await page.waitForTimeout(1000);
    const gj = JSON.stringify(mem.goals || []);
    ok('… a tap on one swaps this task in for it', !(await page.$('#g4SwapBox')) && !!(await page.$('.g4Pane.on [data-g4goal="' + stars[2] + '"].on')) && (await page.$$('.g4Pane.on .gtOpen [data-g4goal].on')).length <= 3, gj.slice(0, 300));
    const seg = await page.$eval('#g4Seg', (e) => { const cs = getComputedStyle(e), on = getComputedStyle(e.querySelector('.g4Tab.on')), r = e.getBoundingClientRect(); return { bg: cs.backgroundColor, onBg: on.backgroundColor, radius: parseFloat(cs.borderTopLeftRadius), w: r.width, sw: e.scrollWidth }; });
    ok('the top row is a switch of its own — a rounded box, the open place a raised pill — not another row of underlined tabs', seg.bg !== seg.onBg && seg.radius >= 10 && seg.sw <= seg.w + 1, seg);
    await page.click('.g4Pane.on .gtOpen [data-g4goal="tk_ask"]'); await page.waitForTimeout(900);
    ok('… a tap on ★ in the Inbox takes it off this week’s goals again', JSON.stringify(mem.goals || []).indexOf('task|tk_ask') === -1 && !(await page.$('.g4Pane.on [data-g4goal="tk_ask"].on')));
    await page.click('#g4Seg [data-g4part="rp"]'); await page.waitForTimeout(300); await page.click('[data-g4look="board"]'); await page.waitForTimeout(300);
    await page.click('[data-g4exp="project|pj_goals"]'); await page.waitForSelector('[data-g4kin="project|pj_goals"]');
    await page.fill('[data-g4kin="project|pj_goals"]', 'Measure the goals'); await page.selectOption('[data-g4kwho="project|pj_goals"]', 'dara'); await page.fill('[data-g4kdue="project|pj_goals"]', today);
    await page.click('[data-g4kgo="project|pj_goals"]'); await page.waitForTimeout(1200);
    const kt = (mem.gpTasks.tasks || []).find((t) => t.title === 'Measure the goals');
    ok('a card opened on the board takes a task with who and a day', kt && kt.projId === 'pj_goals' && (kt.assignees || []).join() === 'dara' && kt.due === today, kt);
    await shot(page, '15-board-add');
    await ctx.close(); }
  // ---- the separate GP Tasks app: tasks and the calendar, linked ----
  { const { ctx, page } = await open('kim', { app: true });
    await page.waitForTimeout(800);
    ok('the separate app keeps its look: no four tabs', !(await page.$('#g4Seg')));
    if (await page.$('[data-gptlist="tl_sp"]')) { await page.click('[data-gptlist="tl_sp"]'); await page.waitForTimeout(500); }
    const al = await page.$$eval('.g4Links', (l) => l.map((x) => x.textContent).join(' | '));
    ok('… but a task still says its rock and project', /Fix the goal nets/.test(al) && /Start a girls’ football league/.test(al), al);
    const lk = await page.$('.g4Link.proj'); if (lk) await lk.click(); await page.waitForSelector('#g4Mini', { timeout: 4000 }).catch(() => {});
    ok('… a tap shows the project and its bar, with a way to the main app', /Fix the goal nets/.test(await txt(page, '#g4Mini')) && /teams\.html\?view=gp4/.test(await page.$eval('#g4MiniMain', (a) => a.getAttribute('href')).catch(() => '')));
    await shot(page, '7-app');
    await ctx.close(); }
  // ---- not opened: GP Tasks as it is ----
  { mem.beta = { open: {} };
    const { ctx, page } = await open('nel');
    await page.evaluate(() => { gptOpenPage_(); }); await page.waitForTimeout(1200);
    ok('with the part closed, GP Tasks is as it was', !(await page.$('#g4Seg')) && !(await page.$('.g4Links')));
    await ctx.close(); mem.beta = { open: { gptabs: { at: '', by: 'ada' } } }; }
  // ---- Khmer at 320px ----
  { const { ctx, page } = await open('kim', { km: true, w: 320 });
    await page.evaluate(() => { gptOpenPage_(); }); await page.waitForSelector('#g4Seg', { timeout: 8000 }); await page.waitForTimeout(500);
    await page.click('#g4Seg [data-g4part="rp"]'); await page.waitForTimeout(800);
    const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: innerWidth }));
    ok('in Khmer on a 320px phone the page doesn’t widen', w.doc <= w.win, w);
    ok('… and the tabs are Khmer', /គម្រោង/.test(await txt(page, '#g4Seg')));
    await shot(page, '8-km');
    /* only up and down at 320px too: the board with a card open (a long word in a task), a rock's page and a project's page */
    const T1 = (mem.gpTasks && mem.gpTasks.tasks) ? mem.gpTasks.tasks.find((x) => x.id === 'tk_hang') : null; if (T1) T1.title = 'Hang the nets and the reallyreallylongwordthatdoesnotbreak anywhere';
    const across = () => page.evaluate(() => { const c = document.querySelector('#g4Board .leadCols'); return { page: document.documentElement.scrollWidth - innerWidth, cols: c ? c.scrollWidth - c.clientWidth : 0 }; });
    await page.evaluate(() => { S.gpt = null; }); await page.click('#g4Seg [data-g4part="rp"]'); await page.waitForTimeout(900);
    await page.click('[data-g4look="board"]').catch(() => {}); await page.waitForTimeout(400);
    await page.click('[data-g4exp="project|pj_goals"]').catch(() => {}); await page.waitForTimeout(400);
    { const w = await across(); ok('at 320px an opened card on the board doesn’t slide sideways', w.page <= 1 && w.cols <= 1, w); }
    await page.click('[data-g4card="project|pj_goals"] .g4KOpen').catch(() => {}); await page.waitForTimeout(500);
    await page.click('[data-g4inlook="board"]').catch(() => {}); await page.waitForTimeout(300);
    { const w = await across(); ok('… nor a project’s page and its board', w.page <= 1 && w.cols <= 1, w); }
    await page.click('#g4BackIn').catch(() => {}); await page.waitForTimeout(400); await page.click('[data-g4look="list"]').catch(() => {}); await page.waitForTimeout(300);
    await page.click('[data-g4open="rock|r1"]').catch(() => {}); await page.waitForTimeout(500);
    { const w = await across(); ok('… nor a rock’s page', w.page <= 1, w); }
    await ctx.close(); }
  ok('no page errors', !errors.length, errors.slice(0, 3));
} catch (e) { fail++; console.log('CRASH', e && e.stack || e); }
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
