/* GP Tasks (teams/94-gptodo.js: Inbox · Projects · Issues) against the real api.js: quick add, given to others and nudges, the top 3, projects as a
   swiped board, a list and leadership's Kanban, everything Edit changes, lists of my own, issues into tasks and projects, deleting, the L10. GD_SHOTS=<folder> saves pictures. Made-up names. */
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

const TMP = tmpDir('gptodo-ui');
const SHOTS = process.env.GD_SHOTS || tmpDir('gptodo-ui-out');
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

let pass = 0, fail = 0; const errs = [];
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + JSON.stringify(x) : '')); } };
const D = (n) => { const d = new Date(now.getTime() + 7 * 36e5 + n * 864e5); return d.toISOString().slice(0, 10); };
mem.beta = { open: { guide: { at: '', by: 'ada' }, gptodo: { at: '', by: 'ada' } } };   // opened to everyone, as the Beta page does
const browser = await chromium.launch(CHROMIUM);
const open = async (who, o = {}) => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: o.w || 390, height: 800 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage(); page.setDefaultTimeout(8000); page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => d.accept());
  await page.route('**fonts.g**', (r) => r.abort());
  await page.addInitScript(([u, l, th, gd]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); if (l) localStorage.setItem('gp-lang', l); if (th) localStorage.setItem('gp-theme', th); if (gd) localStorage.setItem('gp-gd', gd); if (u === 'ada') localStorage.setItem('gp-beta-view', '1'); }, [who, o.lang, o.theme, o.gd]);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForFunction(() => !S.bootStale && S.me && S.me.id, null, { timeout: 15000 });
  await page.evaluate(() => { S.view = 'tasks'; S.gptPageScope = null; render(); });
  return page;
};
const w = (p, ms) => p.waitForTimeout(ms || 450), act = async (p, s) => { await p.click(s); await w(p); };
const shot = async (p, n) => { if (process.env.GD_SHOTS) { await p.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove())); await p.screenshot({ path: SHOTS + '/' + n + '.png' }); } };
const T = (title) => mem.gpTasks.tasks.find((x) => x.title === title), goals = (id) => ((mem.goals || []).filter((g) => g.staffId === id).pop() || { items: [] }).items.filter((i) => i.text);

let p = await open('dara'); await p.waitForSelector('#gdPage');
const go = async (pg, v, at) => { await pg.evaluate(([v, at]) => gdGo_(v, at || ''), [v, at]); await w(pg); };
ok('opened to everyone: GP Tasks is Inbox · Projects · Issues', (await p.$$eval('#gdTabs button', (b) => b.map((x) => x.innerText.replace(/\d/g, '').trim()))).join() === 'Inbox,Projects,Issues');
ok('the Inbox leads with my top 3, empty; ＋ says Task', (await p.$$('.gdT3.empty')).length === 3 && /Task/.test(await p.innerText('#gdPlus')));

/* quick add, reading the words */
await act(p, '#gdPlus'); await p.fill('#gdQ', 'Call the bus company tomorrow 3pm p1 #football @nel'); await w(p, 150); await shot(p, '1-quick');
ok('quick add says what it understood', /Tomorrow/.test(await p.innerText('#gdGot')) && /football/.test(await p.innerText('#gdGot')) && /@ Nel/.test(await p.innerText('#gdGot')), await p.innerText('#gdGot'));
await act(p, '#gdQGo'); await w(p, 300);
let x = T('Call the bus company');
ok('the task has the day, time, priority, rock and person', !!x && x.due === D(1) && x.time === '15:00' && x.pri === 1 && x.rockId === 'r1' && x.assignees.join() === 'nel', x);
ok('it went into the team’s list, so the team sees it', mem.gpTasks.lists.find((l) => l.id === x.listId).ministry === 'Sports');
await act(p, '#gdPlus'); await p.fill('#gdQ', 'Buy whistles'); await act(p, '#gdQStar'); await act(p, '#gdQGo'); await w(p, 500);
ok('from Today a plain one is for today, in my Inbox', T('Buy whistles').due === D(0) && !T('Buy whistles').projId && /Buy whistles/.test(await p.innerText('#gdDays')));
ok('ticked “top 3”, it is one of this week’s goals', goals('dara').some((g) => g.ref === 'task|' + T('Buy whistles').id), goals('dara'));
await act(p, '#gdPlus'); await p.fill('#gdQ', 'Think about bibs'); await act(p, '[data-gda="qday"][data-gdv=""]'); await act(p, '#gdQGo'); await w(p, 400);
ok('one with no day is under “No day yet”', /Think about bibs/.test(await p.innerText('#gdNoDay')) && !/Think about bibs/.test(await p.innerText('#gdDays')) && T('Think about bibs').due === '');
await act(p, '#gdNoDay [data-gda="give"][data-gdid="' + T('Think about bibs').id + '"][data-gdv="' + D(1) + '"]'); await w(p, 400);
ok('… and gets one at a tap', T('Think about bibs').due === D(1) && !(await p.$('#gdNoDay')));
await act(p, '#gdIv [data-gdv="week"]'); await shot(p, '2-week'); ok('This week lists the days', /Tomorrow/.test(await p.innerText('#gdDays')) && /Think about bibs/.test(await p.innerText('#gdDays')) && !/bus company/.test(await p.innerText('#gdDays')));

/* given to others: by person, a reminder, their top 3 */
await act(p, '#gdIv [data-gdv="given"]'); await shot(p, '3-given'); const bus = T('Call the bus company').id;
ok('Given to others is by person', /Nel Member/.test(await p.innerText('[data-gdwho="nel"]')) && /bus company/.test(await p.innerText('[data-gdwho="nel"]')) && !/whistles/.test(await p.innerText('#gdPage')));
await act(p, '[data-gda="nudge"][data-gdv="remind"]'); await w(p, 400); ok('Remind: once a day', T('Call the bus company').nudge.nel.remind === D(0) && await p.$eval('[data-gda="nudge"][data-gdv="remind"]', (e) => e.disabled));
await act(p, '[data-gda="nudge"][data-gdv="top3"]'); await w(p, 400); ok('Put in their top 3: straight in when they have a place', goals('nel').some((g) => g.ref === 'task|' + bus), goals('nel'));
{ const r = await api.default({ method: 'POST', json: async () => ({ fn: 'gpTaskNudge', args: ['kim', '1234', T('Buy whistles').id, 'dara', 'remind'] }), headers: new Map() }, {}); ok('… nobody nudges about a task that isn’t theirs to give', !(await r.json()).ok); }

/* someone given a task */
let n = await open('nel'); await n.waitForSelector('#gdPage'); ok('it is in the top 3 of whoever it was given to, and the bell says so', /bus company/.test(await n.innerText('#gdTop3')) && await n.evaluate(() => gptNotifItems_().some((i) => /reminding you/.test(i.text))), await n.evaluate(() => gptNotifItems_().map((i) => i.text)));
await n.context().close();
/* their three are full: they are asked, and choose */
mem.goals = mem.goals.filter((g) => g.staffId !== 'kim'); { const g = mem.goals.find((q) => q.staffId === 'nel'); mem.goals.push(Object.assign({}, g, { staffId: 'kim', items: ['One', 'Two', 'Three'].map((t) => ({ text: t, pct: 0, done: false, metricKey: '' })) })); }
await act(p, '#gdIv [data-gdv="today"]'); await act(p, '#gdPlus'); await p.fill('#gdQ', 'Pump the balls @kim'); await act(p, '#gdQGo'); await w(p, 400); await act(p, '#gdIv [data-gdv="given"]'); await act(p, '[data-gdwho="kim"] [data-gdv="top3"]'); await w(p, 400);
ok('full: their goals are left alone and they are asked', goals('kim').length === 3 && T('Pump the balls').nudge.kim.ask === 1);
{ const k = await open('kim'); await k.waitForSelector('.gdAsk'); await shot(k, '4-asked'); await act(k, '.gdAsk [data-gda="star"]'); await act(k, '[data-gda="swap"][data-gdi="2"]'); await w(k, 500); ok('… they swap one for it', goals('kim').length === 3 && goals('kim')[2].ref === 'task|' + T('Pump the balls').id && !(await k.$('.gdAsk')), goals('kim')); await k.context().close(); }

/* projects: the row on top, a new one with its day, priority and first tasks */
await act(p, '#gdTabs [data-gdv="projects"]'); await shot(p, '5-projects');
ok('one row: Team · Mine, what to show, Board · List · Kanban', (await p.innerText('#gdPBar')).replace(/\s+/g, ' ').trim() === 'Team Mine I’m in ▾ Board List Kanban', await p.innerText('#gdPBar'));
ok('Board first: a column a project, rocks first, the ones I’m in', (await p.$$eval('.gdCol[data-gdcol]', (c) => c.map((e) => e.getAttribute('data-gdcol')))).join() === 'rock|r1', await p.$$eval('.gdCol[data-gdcol]', (c) => c.map((e) => e.getAttribute('data-gdcol'))));
ok('… and the rest of my team’s are one line under them', /From my team \(\d+\)/.test(await p.innerText('#gdTheirs')));
await act(p, '#gdShow'); await shot(p, '6-show'); await act(p, '#gdSheet [data-gda="show"][data-gdv="all"]'); ok('All my teams shows the others too', (await p.$$('.gdCol[data-gdcol]')).length >= 3 && /All teams/.test(await p.innerText('#gdShow')));
await act(p, '#gdPlus'); await p.fill('#gdPName', 'Paint the goal posts'); await act(p, '#gdSheet [data-gda="npri"][data-gdi="2"]'); await act(p, '#gdSheet [data-gda="nday"][data-gdv="' + D(7) + '"]'); await p.fill('#gdPFirst', 'Buy paint\nSand the posts tomorrow'); await shot(p, '7-new'); await act(p, '[data-gda="pgo"]'); await w(p, 1200);
let pj = mem.projects.projects.find((q) => q.title === 'Paint the goal posts');
ok('a new project: Important, its day, its first tasks', !!pj && pj.pri === 'high' && pj.due === D(7) && pj.owner === 'dara' && !(await p.$('#gdSheet')) && T('Buy paint') && T('Buy paint').projId === pj.id && T('Buy paint').assignees.join() === 'dara' && T('Sand the posts').due === D(1), pj);
ok('its page has Edit and Delete; its own box adds a task, with no round button over it', !!(await p.$('#gdPage [data-gda="edit"]')) && !!(await p.$('#gdPage [data-gda="delp"]')) && !(await p.$('#gdPage .gdDots')) && !!(await p.$('#gdAddIn')) && !(await p.$('#gdPlus')));
await p.fill('#gdAddIn', 'Mix it'); await p.press('#gdAddIn', 'Enter'); await w(p, 700);
ok('typed straight in: it is there, and the box waits for the next with the keyboard still up', /Mix it/.test(await p.innerText('#gdTasks')) && await p.evaluate(() => document.activeElement.id === 'gdAddIn' && document.activeElement.value === ''));
/* assign from the task */
await act(p, '[data-gda="open"][data-gdid="' + T('Buy paint').id + '"]'); await p.click('[data-ppickq="gdt"]'); await p.fill('[data-ppickq="gdt"]', 'Kim'); await p.click('[data-ppicklist="gdt"] [data-ppickit]'); await w(p, 600); await shot(p, '8-task');
ok('a task can be given to someone as well', T('Buy paint').assignees.join() === 'dara,kim', T('Buy paint').assignees);
await p.fill('#gdSubIn', 'Ask the price'); await act(p, '[data-gda="subadd"]'); await w(p, 300); ok('steps', (T('Buy paint').subs || []).length === 1);
await act(p, '#gdSheet [data-gda="tday"][data-gdv="' + D(1) + '"]'); await w(p, 300); ok('its day, at a tap', T('Buy paint').due === D(1));
await act(p, '#gdSheet [data-gda="close"]:last-child'); ok('its people are on the page to narrow it by', (await p.$$('#gdWho button')).length === 3);
await act(p, '#gdWho [data-gdid="kim"]'); ok('one person’s tasks', (await p.$$('#gdPage .gdTask')).length === 1); await act(p, '#gdWho [data-gdid=""]');
await act(p, '.gdHd .gdStar'); await w(p, 300); ok('a project can be in my top 3', goals('dara').some((g) => g.ref === 'project|' + pj.id));
/* Edit: everything about it (Dec 2026, Andrew: "I can only edit the who does it and the name of it") */
await act(p, '#gdPage [data-gda="edit"]'); await shot(p, '9-edit');
ok('Edit has the name, who leads, whose it is, its day, how important, notes and Project | Rock', await p.evaluate(() => ['#gdEName', '[data-ppickq="gde"]', '#gdETeam', '[data-gda="eday"]', '.gdPD', '#gdENote', '[data-gda="setpr"][data-gdv="rock"]'].every((q) => !!document.querySelector('#gdSheet ' + q))));
await act(p, '#gdSheet [data-gda="setpr"][data-gdv="urgent"]'); await w(p, 300); await act(p, '#gdSheet [data-gda="eday"][data-gdv="' + D(1) + '"]'); await w(p, 300);
pj = mem.projects.projects.find((q) => q.id === pj.id); ok('Urgent, and a new day', pj.pri === 'urgent' && pj.due === D(1), pj);
await p.fill('#gdENote', 'White, not yellow'); await p.selectOption('#gdETeam', 'siemreap|Youth Education|'); await w(p, 1200);
pj = mem.projects.projects.find((q) => q.id === pj.id); ok('moved to the whole department, its tasks with it', pj.ministry === '' && pj.dept === 'Youth Education' && mem.gpTasks.lists.find((l) => l.id === T('Buy paint').listId).scope === 'dept', [pj, mem.gpTasks.lists.find((l) => l.id === T('Buy paint').listId)]);
await p.selectOption('#gdETeam', 'siemreap|Youth Education|Sports'); await w(p, 900); await act(p, '#gdSheet [data-gda="ego"]'); await w(p, 400);
ok('the notes are kept', mem.projects.projects.find((q) => q.id === pj.id).note === 'White, not yellow' && /White, not yellow/.test(await p.innerText('#gdPage')));
await act(p, '#gdPage [data-gda="edit"]'); await act(p, '#gdSheet [data-gda="setpr"][data-gdv="rock"]'); await w(p, 700); await act(p, '#gdSheet [data-gda="ego"]');
let rk = mem.rocks.rocks.find((r) => r.title === 'Paint the goal posts');
ok('made a Rock: a rock of this quarter, its task with it', !!rk && rk.q === q && T('Buy paint').rockId === rk.id && !mem.projects.projects.some((y) => y.id === pj.id), rk);
ok('… and my top 3 follows it', goals('dara').some((g) => rk && g.ref === 'rock|' + rk.id), goals('dara'));
await shot(p, '10-rock');
ok('… the page is the rock’s', /🪨/.test(await p.innerText('.gdHd')) && /Buy paint/.test(await p.innerText('#gdPage')));
/* the limit */
const four = ['a', 'b'].map((i) => rock('rx' + i, 'Youth Education', 'Sports', 'kim', 'Rock ' + i, 'on', '')); mem.rocks.rocks.push(...four);
await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => !S.bootStale && S.me && S.me.id); await p.evaluate(() => { S.gptPageScope = null; gdGo_('projects'); }); await p.waitForSelector('#gdPBar'); await w(p, 500);
await act(p, '#gdPlus'); await act(p, '[data-gda="nk"][data-gdv="rock"]'); await p.selectOption('#gdPTeam', 'siemreap|Youth Education|Sports'); await w(p, 300); await shot(p, '11-rock-full');
ok('a fifth rock for the team is not offered: make it a project', !(await p.$('#gdSheet [data-gda="pgo"]')) && /already has 4/.test(await p.innerText('#gdSheet')));
await act(p, '#gdSheet .btn[data-gda="nk"]'); await p.fill('#gdPName', 'One too many'); await act(p, '[data-gda="pgo"]'); await w(p, 600);
/* delete a project */
await p.fill('#gdAddIn', 'Left behind'); await act(p, '[data-gda="linego"]'); await w(p, 300);
await act(p, '#gdPage [data-gda="edit"]'); await p.fill('#gdEName', 'One too many, renamed'); await act(p, '#gdSheet [data-gda="setpr"][data-gdv="soon"]'); await w(p, 300); await act(p, '#gdSheet [data-gda="ego"]'); await w(p, 300);
{ const ed = mem.projects.projects.find((y) => y.title === 'One too many, renamed'); ok('Edit: a name typed before the priority was tapped is kept with it', !!ed && ed.pri === 'soon' && !(await p.$('#gdSheet')), ed); }
await act(p, '#gdPage [data-gda="delp"]'); await w(p, 400);
ok('a project can be deleted; its tasks are kept', !mem.projects.projects.some((y) => /^One too many/.test(y.title)) && !!T('Left behind') && !T('Left behind').projId, T('Left behind'));
/* a loose team task: under the projects, and put in one */
await go(p, 'projects'); ok('a team task in no project is in “Not in a project”', !!(await p.$('.gdLoose')) && /1 to do/.test(await p.innerText('.gdLoose')), (await p.$('.gdLoose')) && await p.innerText('.gdLoose'));
await act(p, '.gdLoose [data-gda="exp"]'); await act(p, '[data-gda="putin"]'); await act(p, '#gdSheet [data-gda="put"][data-gdkey="rock|r1"]'); await w(p, 500); ok('… Put in… moves it', T('Left behind').rockId === 'r1' && !(await p.$('.gdLoose')));

/* the board and the list */
await act(p, '#gdShow'); await act(p, '#gdSheet [data-gda="show"][data-gdv="all"]'); await act(p, '[data-gda="look"][data-gdv="board"]'); await shot(p, '12-board');
await p.$eval('#gdCols', (e) => { e.scrollTo({ left: e.children[1].offsetLeft - e.offsetLeft - 4 }); }); await w(p, 400); const sx = await p.$eval('#gdCols', (e) => e.scrollLeft);
await p.evaluate(() => render()); ok('a redraw keeps the place', sx > 50 && Math.abs((await p.$eval('#gdCols', (e) => e.scrollLeft)) - sx) < 20, sx);
/* hold and drag into the next column (mouse) */
await p.evaluate(() => { gdT_().x = 0; const c = document.getElementById('gdCols'); c.style.scrollSnapType = 'none'; c.scrollLeft = 0; }); await w(p, 200);
{ const row = await p.$eval('.gdCol:first-child [data-gdrow]', (e) => e.getAttribute('data-gdrow')), a = await (await p.$('.gdCol [data-gdrow="' + row + '"] .gdT')).boundingBox(), to = await p.$eval('.gdCol:nth-child(2)', (e) => [e.getAttribute('data-gdcol'), e.getBoundingClientRect().left]);
  await p.mouse.move(a.x + 8, a.y + 8); await p.mouse.down(); await p.mouse.move(a.x + 60, a.y + 20, { steps: 4 }); await p.mouse.move(to[1] + 20, a.y + 20, { steps: 6 }); await p.mouse.up(); await w(p, 700);
  ok('dragged into the next column', mem.gpTasks.tasks.find((y) => y.id === row).rockId === to[0].split('|')[1], [row, to]); }
await p.evaluate(() => { gdT_().exp = {}; }); await act(p, '[data-gda="look"][data-gdv="list"]'); ok('List: a line each, folded', (await p.$$('.gdAc')).length >= 4 && !(await p.$('.gdAcB'))); await act(p, '.gdAc:not(.gdLoose) [data-gda="exp"]'); await shot(p, '13-list'); ok('… a tap drops its tasks down', (await p.$$('.gdAcB')).length === 1);
await act(p, '#gdShow'); await act(p, '[data-gda="pf"][data-gdv="1"]'); ok('a priority with nothing says so', !!(await p.$('#gdNothing')) && /Urgent/.test(await p.innerText('#gdShow'))); await act(p, '#gdNothing [data-gda="show"]'); ok('… and one tap shows everything again', !(await p.$('#gdNothing')));

/* Mine: a list of my own, one shared */
await act(p, '[data-gda="kt"][data-gdv="own"]'); await act(p, '#gdPlus'); await p.fill('#gdPName', 'GP app ideas'); await p.click('[data-ppickq="gdn"]'); await p.fill('[data-ppickq="gdn"]', 'Nel'); await p.click('[data-ppicklist="gdn"] [data-ppickit]'); await w(p, 300); await shot(p, '14-list-new'); await act(p, '[data-gda="pgo"]'); await w(p, 900);
{ const L = mem.gpTasks.lists.find((l) => l.title === 'GP app ideas'); ok('a new list, Nel asked to join', !!L && L.scope === 'personal' && L.ownerId === 'dara' && (L.invited || []).join() === 'nel' && !(L.members || []).length, L); ok('… her face says waiting', /Nel · waiting/.test(await p.innerText('#gdIn'))); }
await p.fill('#gdAddIn', 'A darker blue'); await act(p, '[data-gda="linego"]'); await w(p, 500);
{ const m = await open('nel'); await m.waitForSelector('#gdPage'); await go(m, 'today'); await shot(m, 'inv-inbox'); ok('Nel is asked at the top of the Inbox', /asks you to join/.test(await m.innerText('.gtInv')) && /GP app ideas/.test(await m.innerText('.gtInv')));
  ok('… and in the bell', await m.evaluate(() => notifItems_().some((x) => /GP app ideas/.test(x.text)))); await act(m, '.gtInv [data-gtans^="accept"]'); await w(m, 800); ok('Accept: she is in it, and the ask is gone', !(await m.$('.gtInv')) && mem.gpTasks.lists.find((l) => l.title === 'GP app ideas').members.join() === 'nel'); await m.context().close(); }
await p.evaluate(() => { const L = S.gpt.lists.find((l) => l.title === 'GP app ideas'); L.members = ['nel']; L.invited = []; }); await go(p, 'projects'); await p.evaluate(() => { gdT_().kt = 'own'; render(); }); await shot(p, '15-mine'); ok('it is under Mine, shared', /GP app ideas/.test(await p.innerText('#gdPage')) && /Shared with Nel/.test(await p.innerText('#gdPage')));
{ const m = await open('nel'); await m.waitForSelector('#gdPage'); await m.evaluate(() => { gdGo_('projects'); gdT_().kt = 'own'; render(); }); ok('… and Nel has it too', /GP app ideas/.test(await m.innerText('#gdPage')) && /darker blue/.test(await m.innerText('#gdPage')));
  await m.evaluate(() => { gdGo_('projects', 'list|' + S.gpt.lists.find((l) => l.title === 'GP app ideas').id); }); await w(m, 300); await shot(m, 'inv-leave'); await act(m, '#gdIn [data-gtans^="leave"]'); await w(m, 900); ok('Leave: out of it, and it is off her page', !mem.gpTasks.lists.find((l) => l.title === 'GP app ideas').members.length && !/GP app ideas/.test(await m.innerText('#gdPage'))); await m.context().close(); }

/* issues */
await act(p, '#gdTabs [data-gdv="issues"]'); await act(p, '#gdPlus'); await p.fill('#gdIIn', 'I run out of time'); await shot(p, 'iss-new'); ok('a new issue is mine alone unless I say so', /Only you|only you/.test(await p.innerText('.gdIForS'))); await act(p, '[data-gda="igo"]'); await w(p, 300);
{ const i = mem.projects.issues.find((y) => y.title === 'I run out of time'); ok('… kept private, with a lock', i.dept === '_me' && i.owner === 'dara' && /🔒 Only you/.test(await p.innerText('[data-gdissue="' + i.id + '"]')), i); }
await act(p, '#gdPage [data-gda="newi"]'); await p.fill('#gdIIn', 'The balls keep going flat'); await act(p, '#gdIFor .gdPill:nth-child(2)'); ok('typing is kept when I pick my team', (await p.inputValue('#gdIIn')) === 'The balls keep going flat'); await act(p, '[data-gda="igo"]'); await w(p, 300);
await act(p, '#gdPage [data-gda="newi"]'); await p.fill('#gdIIn', 'Nobody books the field'); await act(p, '#gdIFor .gdPill:nth-child(2)'); await act(p, '[data-gda="igo"]'); await w(p, 300); await shot(p, '16-issues');
const is = (t) => mem.projects.issues.find((y) => y.title === t);
await act(p, '[data-gdissue="' + is('The balls keep going flat').id + '"] [data-gda="itask"]'); await p.fill('#gdQ', 'Buy a better pump @kim'); await w(p, 100); await act(p, '#gdQGo'); await w(p, 900);
x = T('Buy a better pump');
ok('an issue becomes a task: what we will do, due in 7 days, for who', !!x && x.due === D(7) && x.assignees.includes('kim') && is('The balls keep going flat').status === 'solved', [x, is('The balls keep going flat')]);
await act(p, '[data-gdissue="' + is('Nobody books the field').id + '"] [data-gda="iproj"]'); await w(p, 500);
ok('an issue becomes a project, and asks how important', mem.projects.projects.some((y) => y.title === 'Nobody books the field') && !!(await p.$('[data-gda="setpr"]')) && is('Nobody books the field').status === 'became'); await act(p, '#gdSheet [data-gda="setpr"][data-gdv="soon"]');
/* stuck */
await go(p, 'today'); await act(p, '#gdDays .gdB[data-gdid="' + T('Buy whistles').id + '"]'); await act(p, '[data-gda="stuck"]'); await w(p, 700);
ok('a stuck task makes an issue, and says it is stuck', mem.projects.issues.some((y) => y.title === 'Stuck: Buy whistles' && y.dept === '_me' && y.owner === 'dara') && T('Buy whistles').stage === 'stuck'); await go(p, 'today'); ok('the row says Stuck', /⚠️ Stuck/.test(await p.innerText('#gdDays .gdB[data-gdid="' + T('Buy whistles').id + '"]'))); await act(p, '#gdDays .gdB[data-gdid="' + T('Buy whistles').id + '"]'); ok('opened, it says what that means', /Issues page/.test(await p.innerText('#gdStuck'))); await shot(p, 'stuck'); await act(p, '[data-gda="unstuck"]'); await w(p, 600); ok('… and one tap takes it off', !T('Buy whistles').stage && !(await p.$('#gdStuck'))); await act(p, '#gdSheet [data-gda="close"]');
/* tick, and the week's goal goes with it */
await act(p, '#gdTop3 [data-gda="tick"]'); await w(p, 700);
ok('ticked in my top 3: the task and the week’s goal are done', T('Buy whistles').done && goals('dara').find((g) => g.ref === 'task|' + T('Buy whistles').id).pct === 100); await shot(p, '17-inbox');
/* full, then swap */
await act(p, '[data-gda="pick3"]'); await act(p, '#gdSheet [data-gda="star"]'); await w(p, 400); ok('chosen from the list', goals('dara').length === 3);
await go(p, 'projects', 'project|' + mem.projects.projects.find((y) => y.title === 'Nobody books the field').id); await act(p, '.gdHd .gdStar'); await shot(p, '18-swap'); await act(p, '[data-gda="swap"][data-gdi="0"]'); await w(p, 400);
ok('a fourth swaps one out', goals('dara').length === 3 && goals('dara')[0].ref.startsWith('project|'), goals('dara'));
/* the guide: a line right under my top 3, taking none of its places; the first rock in Projects */
{ const g = await open('nel'); await g.waitForSelector('#gdPage'); await g.evaluate(() => { localStorage.setItem('gp-guide-test', '1'); render(); }); await w(g); await shot(g, '19-guide'); ok('learning the app is right under my top 3, not one of them', /Learn the YWAM GP app/.test(await g.innerText('#gdTop3 + #guIn')) && /1 of 3/.test(await g.innerText('#gdTop3 h3')));
  await g.evaluate(() => { gdGo_('projects'); gdT_().look = 'board'; render(); }); await w(g); await shot(g, '19b-guide-board'); await g.evaluate(() => { gdT_().look = 'list'; render(); }); await w(g); await shot(g, '19c-guide-list'); await g.evaluate(() => gdGo_('today')); await w(g);
  await act(g, '#guIn [data-gu="hide"]'); ok('… ✕ takes it off', !(await g.$('#guIn'))); await g.evaluate(() => { gdGo_('projects'); gdT_().kt = 'own'; gdT_().look = 'board'; render(); }); await w(g); ok('… and it stays the first rock', !!(await g.$('#gdCols > .gdGuCol.rk:first-child'))); await g.context().close(); }
/* delete a task */
await go(p, 'projects', 'rock|r1'); await act(p, '.gdB[data-gdid="' + T('Left behind').id + '"]').catch(() => {}); if (!(await p.$('#gdSheet'))) await p.evaluate((i) => gdOpenSheet_({ k: 'task', id: i }), T('Left behind').id); await act(p, '[data-gda="del"]'); await w(p, 400);
ok('a task can be deleted', !T('Left behind') && !/Left behind/.test(await p.innerText('#gdPage')));
/* the sheet holds still while it is used (Dec 2026, Uriah: "in the details of the tasks, it wobbles") */
{ const id = T('Buy paint').id; await p.evaluate((x) => { localStorage.setItem('gp-motion-test', '1'); gdOpenSheet_({ k: 'task', id: x }); }, id); await w(p, 600);
  const fs = await p.$$eval('#gdSheet input, #gdSheet textarea, #gdSheet select', (l) => l.map((e) => parseFloat(getComputedStyle(e).fontSize))); ok('every box is 16px or more, so an iPhone never zooms into one', fs.length > 4 && Math.min(...fs) >= 16, fs);
  const r = await p.evaluate(async () => { let n = 0; const or = window.render; window.render = function () { n++; return or.apply(this, arguments); }; const s = () => document.getElementById('gdSheet'), at = () => { const b = s().getBoundingClientRect(); return [b.top, b.left, b.width, s().scrollTop].map(Math.round).join(); }; s().scrollTop = 60; const seen = new Set([at()]);
    document.querySelector('#gdSheet .gdDot.p2').click(); document.querySelector('#gdSheet .gdDot.p1').click(); let bad = 0; const t0 = performance.now(); await new Promise((ok) => { const f = () => { seen.add(at()); if (!document.querySelector('#gdSheet .gdDot.p1').classList.contains('on')) bad++; performance.now() - t0 < 900 ? requestAnimationFrame(f) : ok(); }; f(); }); window.render = or; return { n, places: seen.size, bad, fits: s().scrollWidth <= s().clientWidth }; });
  ok('two quick taps on the priority: one redraw each, the sheet never moves, and the first answer never puts the old one back', r.n === 2 && r.places === 1 && !r.bad && r.fits, r); ok('… the last one is kept', T('Buy paint').pri === 1);
  await p.fill('#gdSheet textarea', 'Blue, not green'); await p.evaluate((x) => gdSave_({ id: x, due: '' }), id); await w(p, 500); ok('an answer coming in leaves what is being typed', (await p.$eval('#gdSheet textarea', (e) => e.value)) === 'Blue, not green'); await p.evaluate(() => { localStorage.removeItem('gp-motion-test'); gdT_().sheet = null; render(); }); }
/* what else opens it lands here */
await p.evaluate(() => pjOpen_('issues')); await w(p); ok('Issues opened from elsewhere lands on this Issues', !!(await p.$('#gdPage[data-gdv="issues"]')));
await p.evaluate(() => { pjT_().sheet = { k: 'rock', id: 'r1' }; pjT_().part = 'projects'; S.view = 'projects'; render(); }); await w(p); ok('… a rock too', /girls’ football/.test(await p.innerText('.gdHd')));
/* the switch */
ok('opened to everyone: no way back on the page', !(await p.$('[data-gda="old"]')) && !/four tabs|as it was/i.test(await p.innerText('#main')));
{ const o = await open('nel', { gd: '0' }); await o.waitForSelector('#gdPage'); ok('… and one who went back before has it again', true); await o.context().close();
  const n = await open('nel', { gd: '4' }); await n.waitForSelector('#gdPage'); ok('… nobody but a tester can be on the four tabs', true); await n.context().close();
  const a = await open('ada'); await a.waitForSelector('#gdPage'); await a.evaluate(() => { S.view = 'beta'; render(); }); await act(a, '[data-betago="gptabs"]');
  ok('an admin opens Andrew’s four tabs from the Beta page', !!(await a.$('#g4Seg')) && !(await a.$('#gdPage'))); await act(a, '[data-g4help]'); await act(a, '#g4HelpBack'); ok('… and comes back to everyone’s (from ❓ What’s what — the four tabs have no gold bar)', !!(await a.$('#gdPage'))); await a.context().close(); }
await p.context().close();

/* a leader: another campus out of reach, up to the L10 */
let o2 = await open('dee'); await o2.waitForSelector('#gdPage'); await act(o2, '#gdTabs [data-gdv="projects"]'); await act(o2, '[data-gda="look"][data-gdv="kanban"]'); await act(o2, '#gdShow'); await act(o2, '#gdSheet [data-gda="show"][data-gdv="all"]'); await shot(o2, '20-kanban');
ok('leadership has a Kanban too: rocks on top, projects under, To do · Doing · Done', (await o2.$$('#gdKan [data-gdlane]')).length === 2 && (await o2.$$('#gdKan [data-gdlane="rock"] [data-gdkcol]')).length === 3 && /Open the new dorm/.test(await o2.innerText('#gdKan')));
await o2.evaluate(() => gdKanMove_('rock|r4', 'doing')); await w(o2, 700); ok('… moving a card moves the rock', mem.rocks.rocks.find((r) => r.id === 'r4').stage === 'doing' && !!(await o2.$('[data-gdkcol="doing"] [data-gdk="rock|r4"]')));
await o2.context().close();
o2 = await open('oli'); await o2.waitForSelector('#gdPage'); await act(o2, '#gdTabs [data-gdv="issues"]'); ok('a leader has a way into the L10 meeting', !!(await o2.$('#gdMeet'))); await o2.context().close();

/* the meeting: an issue on the table becomes a project */
{ let d = await open('dee'); const now2 = new Date().toISOString(); await d.evaluate(() => { S.view = 'ministry'; S.lwTab = 'board'; S.leadTab = 'meet'; S.mmBrowseDept = S.me.dept; S.mmBrowseMinistry = S.me.ministry; render(); }); await d.waitForSelector('#lmStart');
  await d.fill('#lmIssueText', 'The gate is left open').catch(() => {}); await d.click('#lmIssueAdd').catch(() => {}); await w(d, 900); await d.click('#lmStart'); await d.waitForSelector('#lmRun'); const c = (mem['leadBoard:siemreap'].cards || []).find((y) => y.title === 'The gate is left open');
  await d.evaluate(() => lmCall_('leadMeetUpdate', [{ part: 5 }])); await d.waitForFunction(() => S.gpt && pjT_().d); await d.click('[data-lkopen="' + c.id + '"]'); await d.click('[data-lkbec="project|' + c.id + '"]'); await d.waitForSelector('#gdPName'); await act(d, '#gdSheet [data-gda="pgo"]'); await w(d, 1500);
  ok('in the L10 an issue on the table becomes a leadership project, and is on the record', mem.projects.projects.some((y) => y.title === 'The gate is left open' && y.dept === 'Campus Leadership') && (mem['leadMeet:siemreap'].run.solved || []).some((y) => /Now a project/.test(y.decision)), mem['leadMeet:siemreap'].run && mem['leadMeet:siemreap'].run.solved); await d.context().close(); }

/* an admin tester while it is still in beta keeps Andrew's four tabs until they try it */
mem.beta = { open: {} }; { let a = await open('ada'); await a.waitForSelector('#g4Seg'); ok('in beta: the four tabs are what a tester sees, with a way to try this one', !!(await a.$('.gdTry')) && !(await a.$('#gdPage'))); await a.context().close();
  let k = await open('kim'); ok('in beta: nobody else has it', !(await k.$('#gdPage')) && !(await k.$('.gdTry'))); await k.context().close(); }
mem.beta = { open: { guide: { at: '', by: 'ada' }, gptodo: { at: '', by: 'ada' } } };

/* small, Khmer, dark: nothing wider than the phone, and readable */
const lum = `(() => { const px = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return c.startsWith('color(') ? m.map((v, i) => i < 3 ? v * 255 : v) : m; }, L = (c) => { const f = c.slice(0,3).map((v) => { v /= 255; return v <= .03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }); return .2126*f[0]+.7152*f[1]+.0722*f[2]; }, bad = [];
  document.querySelectorAll('#gdPage *, #gdSheet *, #gdTabs *').forEach((e) => { if (e.closest('.avatar,svg') || !e.offsetWidth || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; let b = e, bg; while (b) { bg = px(getComputedStyle(b).backgroundColor); if (bg.length < 4 || bg[3] === 1) break; b = b.parentElement; } if (!b) return; const a = L(px(getComputedStyle(e).color)), c = L(bg), r = (Math.max(a, c)+.05)/(Math.min(a, c)+.05); if (r < 4.45) bad.push([e.className, e.textContent.slice(0, 20), +r.toFixed(2)]); }); return bad; })()`;
for (const [lang, theme, wd] of [['en', 'light', 390], ['km', 'light', 320], ['km', 'dark', 390]]) { const s = await open('dara', { lang, theme, w: wd }); await s.waitForSelector('#gdPage .gdTop3'); const out = [], cr = [];
  for (const [v, at, look, H2] of [['inbox'], ['inbox', '', 'week'], ['inbox', '', 'given'], ['projects', '', 'list'], ['projects', '', 'board'], ['projects', '', 'own'], ['projects', 'rock|r1'], ['issues'], ['inbox', '', '', 'quick'], ['inbox', '', '', 'task'], ['inbox', '', '', 'prio'], ['projects', 'rock|r1', '', 'edit'], ['projects', '', '', 'editp'], ['projects', '', '', 'newp'], ['projects', '', '', 'filt']]) { await s.evaluate(([v, at, look, h2]) => { const T = gdT_(); T.v = v; T.at = at || ''; T.iv = look === 'week' || look === 'given' ? look : 'today'; T.kt = look === 'own' ? 'own' : 'team'; T.show = 'all'; T.look = look === 'board' || look === 'own' ? 'board' : 'list'; if (look === 'list') gdItems_().slice(0, 1).forEach((i) => { T.exp[i.key] = true; }); T.sheet = h2 === 'newp' ? { k: 'newp', kind: 'rock', text: '' } : h2 === 'filt' ? { k: 'filt' } : h2 === 'editp' ? { k: 'edit', key: 'project|' + pjT_().d.projects.filter((q) => !q.lead)[0].id } : h2 === 'quick' ? { k: 'quick', text: '' } : h2 === 'task' ? { k: 'task', id: S.gpt.tasks.find((t) => t.by === S.me.id).id } : h2 === 'prio' || h2 === 'edit' ? { k: h2, key: 'rock|r1' } : null; render(); }, [v, at, look, H2]); await w(s, 120);
    const ov = await s.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (ov > 0) out.push([v, look, H2, ov]); cr.push(...await s.evaluate(lum)); if (lang === 'km') await shot(s, 'km-' + theme + '-' + v + (look || '') + (H2 || '')); }
  ok(lang + ' ' + theme + ' ' + wd + ': nothing runs off the screen', !out.length, out); ok(lang + ' ' + theme + ' ' + wd + ': everything is readable', !cr.length, cr.slice(0, 6)); await s.context().close(); }
/* the app's own "are you sure?" as a phone shows it, the page drawing itself again while it is up (29 Dec 2026: deleting did nothing) */
{ const z = await open('dara'); await z.waitForSelector('#gdPage'); await z.evaluate(() => localStorage.setItem('gp-ask-test', '1')); await act(z, '#gdPlus'); await z.fill('#gdQ', 'Zap this'); await act(z, '#gdQGo'); await w(z, 600);
  await act(z, '[data-gda="open"][data-gdid="' + T('Zap this').id + '"]'); await act(z, '[data-gda="del"]'); await z.waitForSelector('#askYes'); await z.evaluate(() => render()); await act(z, '#askYes'); await w(z, 500); ok('a task is deleted though the page redrew under the question', !T('Zap this'));
  await z.evaluate(() => gdGo_('projects', 'rock|r3')); await w(z); await shot(z, '8-key-results'); ok('a rock shows the key results left in its notes', (await z.$$('.gdKr li')).length === 4);
  await act(z, '[data-gda="krs"]'); await w(z, 700); ok('… and makes them tasks at a tap', !(await z.$('.gdKr')) && !!T('Worship') && T('Worship').rockId === 'r3' && T('YDC').done && (await z.$$('#gdPage .gdTask')).length >= 3); await shot(z, '9-key-tasks');
  await act(z, '#gdPage [data-gda="delp"]'); await z.waitForSelector('#askYes'); await z.evaluate(() => render()); await act(z, '#askYes'); await w(z, 600); ok('… and a rock too', !mem.rocks.rocks.some((q) => q.id === 'r3')); await z.context().close(); }
/* a project to another team, or to its owner alone (30 Dec 2026) */
{ const z = await open('dee'); await z.waitForSelector('#gdPage'); await z.evaluate(() => pjCall_('saveProject', { title:'Paint the hall', campus:'siemreap', dept:'Youth Education', ministry:'Sports', owner:'dara' })); await w(z, 700);
  const P0 = () => mem.projects.projects.find((q) => q.title === 'Paint the hall'); await z.evaluate((id) => gdGo_('projects', 'project|' + id), P0().id); await w(z);
  await act(z, '#gdPage [data-gda="mv"]'); await z.waitForSelector('#gdMvSel'); await w(z, 300); await shot(z, '10-move'); ok('Move offers its owner alone and the other teams', /Just Dara/.test(await z.$eval('#gdSheet', (e) => e.innerText)) && (await z.$$('#gdMvSel option')).length > 8);
  await z.selectOption('#gdMvSel', 'siemreap|Community Service|Cafe'); await w(z, 700); ok('… picked, it is that team’s', P0().ministry === 'Cafe' && P0().owner === 'dara' && !(await z.$('#gdMvSel')), P0());
  await z.evaluate(() => localStorage.setItem('gp-ask-test', '1')); await act(z, '#gdPage [data-gda="mv"]'); await act(z, '#gdSheet [data-gdv="me"]'); await z.waitForSelector('#askYes'); await act(z, '#askYes'); await w(z, 700);
  ok('… and to its owner alone, after asking', P0().dept === '_me' && P0().owner === 'dara' && !(await z.evaluate(() => gdT_().at)), P0()); await z.context().close(); }
/* finishing a task: the tick lands and the row slides off before the page is drawn again; the Kanban's Done column keeps today's, the rest on the shelf */
{ const z = await open('dara'); await z.waitForSelector('#gdPage'); await z.evaluate(() => { S.gdTickMs = 500; }); await z.evaluate(() => run('saveGpTask', [S.auth.user, S.auth.pin, { title: 'Sweep the court', due: todayStr(), pri: 4, listId: gptMain_().id }], gptTake_)); await w(z, 700); await z.evaluate(() => gdGo_('today')); await w(z);
  const id = T('Sweep the court').id; await z.click('#gdPage [data-gda="tick"][data-gdid="' + id + '"]'); await w(z, 120);
  ok('a tick: sparks, and the row is struck before it goes', !!(await z.$('.gdSparks')) && !!(await z.$('.gdGone .gdCk.on'))); await shot(z, '11-tick'); await w(z, 900); ok('… and then it is done', T('Sweep the court').done && !(await z.$('.gdGone')) && !(await z.$('.gdSparks'))); await z.context().close();
  const now0 = new Date(now).toISOString(); mem.projects = mem.projects || { projects: [], issues: [] }; for (let i = 0; i < 9; i++) mem.projects.projects.push({ id: 'old' + i, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'Finished thing ' + i, owner: 'dara', status: 'done', doneAt: '2026-1' + (i % 2) + '-05T03:00:00.000Z', by: 'dara', at: now0, updated: now0 });
  mem.projects.projects.push({ id: 'live1', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'Mark the pitch', owner: 'dara', status: 'doing', by: 'dara', at: now0, updated: now0 });
  const k = await open('dara'); await k.waitForSelector('#gdPage'); await k.evaluate(() => { gdT_().look = 'kanban'; gdGo_('projects'); }); await w(k, 500);
  ok('the Kanban is everyone’s, and Done is one shelf, not a long list', !!(await k.$('#gdKan')) && !(await k.$('[data-gdk="project|old1"]')) && /(9|1\d) finished/.test(await k.$eval('[data-gdlane="project"] .gdShelf', (e) => e.innerText)));
  await k.evaluate(() => gdKanMove_('project|live1', 'done')); await w(k, 700); ok('a card finished lands with its stamp', !!(await k.$('.gdJust [data-gdk="project|live1"]'))); await shot(k, '12-kanban');
  await k.click('[data-gdlane="project"] .gdShelf'); await k.waitForSelector('#gdSheet .gdShR'); await w(k, 300); ok('the shelf lists them by month', (await k.$$('#gdSheet .gdShR')).length >= 10 && (await k.$$('#gdSheet .gdGh')).length >= 2); await shot(k, '13-shelf');
  await k.click('[data-gda="shback"][data-gdkey="project|old1"]'); await w(k, 700); ok('… and one can be put back', mem.projects.projects.find((x) => x.id === 'old1').status === 'doing'); await k.context().close(); }
ok('no script errors', !errs.length, errs.slice(0, 4));
/* ---- typing with the keyboard up (30 Dec 2026, Andrew: "it pushes it up so they can't see what you're typing") ----
   The keyboard is played by a visual viewport 340px shorter, and slid down the page as an iPhone does. */
{
  const k = await open('dara'); await k.waitForSelector('#gdPage');
  const kbd = async (h, off = 0) => { await k.evaluate(([h, off]) => { const v = window.visualViewport; Object.defineProperty(v, 'height', { value: innerHeight - h, configurable: true }); Object.defineProperty(v, 'offsetTop', { value: off, configurable: true }); v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')); }, [h, off]); await w(k, 420); };
  const seen = (sel) => k.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(), v = window.visualViewport; return r.top >= v.offsetTop - 1 && r.bottom <= v.offsetTop + v.height + 1; }, sel);
  const topOf = (sel) => k.$eval(sel, (e) => Math.round(e.getBoundingClientRect().top));
  await k.tap('#gdPlus'); await w(k); ok('＋ opens with the box ready to type in', await k.evaluate(() => document.activeElement.id) === 'gdQ');
  const y0 = await topOf('#gdQ'); await kbd(340); ok('the keyboard coming up moves nothing: the box stays where it was, and Add is in sight', await topOf('#gdQ') === y0 && await seen('#gdQ') && await seen('#gdQGo'), [y0, await topOf('#gdQ')]);
  await shot(k, 'kb-quick'); await kbd(340, 60); ok('… and when an iPhone slides the page under it, the box follows', await seen('#gdQ') && await seen('#gdQGo')); await kbd(340);
  await k.keyboard.type('Fix the gate'); await k.evaluate(() => { document.getElementById('gdQ').mark = 1; }); await k.tap('#gdSheet [data-gda="qday"] >> nth=1'); await k.tap('#gdSheet [data-gda="qpri"][data-gdi="2"]'); await w(k, 200);
  ok('choosing a day and a priority keeps the box, its words and the keyboard', await k.evaluate(() => { const e = document.activeElement; return e.id === 'gdQ' && e.mark === 1 && e.value === 'Fix the gate'; }) && /Tomorrow/.test(await k.innerText('#gdSheet .gdPill.on')) && (await k.$$('#gdSheet .gdDot.p2.on')).length === 1);
  await k.evaluate(() => { const s = document.querySelector('.gdScrim'); s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); s.click(); }); await w(k, 300); ok('a tap beside the sheet puts the keyboard away and nothing else', !!(await k.$('#gdSheet')) && await k.$eval('#gdQ', (e) => e.value) === 'Fix the gate' && await k.evaluate(() => document.activeElement.id !== 'gdQ')); await kbd(0);
  await k.evaluate(() => { const s = document.querySelector('.gdScrim'); s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); s.click(); }); await w(k, 200); ok('… and one more never throws the words away', !!(await k.$('#gdQ')) && await k.$eval('#gdQ', (e) => e.value) === 'Fix the gate');
  await act(k, '#gdQGo'); await w(k, 400); const fg = T('Fix the gate'); ok('it is saved as chosen', !!fg && fg.due === D(1) && fg.pri === 2, fg);
  await k.evaluate((id) => gdOpenSheet_({ k: 'task', id }), fg.id); await w(k); await k.tap('#gdSubIn'); await kbd(340); ok('a box further down a task is lifted into sight, Done too', await seen('#gdSubIn') && await seen('#gdSheet .gdTopH .btn')); await shot(k, 'kb-step');
  await k.keyboard.type('Buy hinges'); await k.keyboard.press('Enter'); await w(k, 500); ok('Enter adds the step and the box waits for the next, keyboard still up', T('Fix the gate').subs.length === 1 && await k.evaluate(() => document.activeElement.id === 'gdSubIn' && document.activeElement.value === ''));
  await k.tap('#gdSheet [data-gdf="notes"]'); await k.keyboard.type('Behind the kitchen'); await k.evaluate(() => { document.querySelector('#gdSheet .gdTopH .btn').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }); await w(k, 600);
  ok('Done saves the last words even where the phone leaves the focus in the box', T('Fix the gate').notes === 'Behind the kitchen', T('Fix the gate')); await kbd(0);

  /* a list is a list */
  await go(k, 'projects'); await k.evaluate(() => { S.gd.kt = 'team'; render(); }); await act(k, '#gdPlus'); await k.keyboard.type('Shop for camp'); await k.tap('#gdSheet [data-gda="nk"][data-gdv="list"]'); await w(k, 200);
  ok('New → List: called a list, no priority, no finish day, the name kept', /New list/.test(await k.innerText('.gdTopH')) && /Name of the list/.test(await k.innerText('#gdSheet')) && !(await k.$('#gdSheet .gdDots')) && !(await k.$('#gdSheet .gdQd')) && await k.$eval('#gdPName', (e) => e.value) === 'Shop for camp'); await shot(k, 'kb-list');
  await act(k, '#gdSheet [data-gda="pgo"]'); await w(k, 500); ok('… and it is saved as one, not as a project', mem.gpTasks.lists.some((l) => l.title === 'Shop for camp' && l.scope === 'personal') && !mem.projects.projects.some((q) => q.title === 'Shop for camp'));
  await act(k, '[data-gda="back"]'); await k.evaluate(() => { S.gd.kt = 'team'; render(); }); await act(k, '#gdPlus'); await k.fill('#gdPName', 'Things to borrow'); await k.fill('#gdPFirst', 'A ladder\nA drill'); await act(k, '#gdSheet [data-gda="pgo"]'); await w(k, 900);
  ok('a project’s own page: its box to type in is above its tasks, with no round button over it', !(await k.$('#gdPlus')) && await topOf('#gdAddIn') < await topOf('#gdTasks')); await shot(k, 'kb-project');
  await act(k, '#gdPage [data-gda="edit"]'); await shot(k, 'kb-edit'); await act(k, '#gdSheet [data-gda="tolist"]'); await w(k, 1600);
  const nl = mem.gpTasks.lists.find((l) => l.title === 'Things to borrow'); ok('Edit → List turns a project into a list, its tasks with it', !!nl && nl.ownerId === 'dara' && !mem.projects.projects.some((q) => q.title === 'Things to borrow') && ['A ladder', 'A drill'].every((n) => T(n) && T(n).listId === nl.id && !T(n).projId), [nl, T('A ladder')]);
  ok('… and opens it, with no priority on it', !!nl && await k.$eval('#gdPage', (e) => e.getAttribute('data-gdat')) === 'list|' + nl.id && !(await k.$('#gdPage .gdTag'))); await shot(k, 'kb-aslist');
  await k.context().close();
}

/* ---- a sample says it is one; every task has its star (30 Dec 2026) ---- */
{
  const now = new Date().toISOString(), P = { id: 'smp_x_1', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', owner: 'nel', title: 'Practice day', note: 'A project to practise on.', km: { title: 'ថ្ងៃហាត់', note: '' }, sample: true, smpN: 1, due: '', status: 'todo', by: 'nel', at: now, updated: now };
  mem.projects.projects.push(P); const L = mem.gpTasks.lists.find((l) => l.scope === 'ministry' && l.ministry === 'Sports');
  mem.gpTasks.tasks.push({ id: 'smp_t1', listId: L.id, title: 'Bring the cones', notes: '', due: '', time: '', done: false, assignees: ['nel'], assignedAt: {}, status: 'open', created: now, by: 'nel', updated: now, order: 0, projId: P.id });
  const s = await open('dara'); await s.waitForSelector('#gdPage'); await s.evaluate(() => { gdGo_('projects'); S.gd.kt = 'team'; S.gd.look = 'list'; render(); }); await w(s, 400); if (await s.$('#gdTheirs')) { await s.click('#gdTheirs'); await w(s, 400); } ok('SAMPLE on it in Projects', /Practice day\s+SAMPLE/.test(await s.innerText('#gdPage'))); await shot(s, 'smp-list');
  await go(s, 'projects', 'project|' + P.id); await shot(s, 'smp-one'); ok('its page says it is to practise on, with Make it ours', /sample to practise on/.test(await s.innerText('#gdSmp')) && !!(await s.$('#gdSmp [data-gda="smpown"]')));
  ok('a task given to someone else, made by someone else, has its star', !!(await s.$('[data-gdrow="smp_t1"] .gdStar')));
  await act(s, '#gdSmp [data-gda="smpown"]'); await w(s, 700); ok('Make it ours: the mark is gone', !(await s.$('#gdSmp')) && !mem.projects.projects.find((x) => x.id === P.id).sample); await s.context().close();
}
/* ---- people in a private project ---- */
{
  mem.staff.push(mk({ id: 'lin', name: 'Lin Skills', username: 'lin', dept: 'Skills Training', ministry: 'HR' }));
  const a = await open('dara'); await a.waitForSelector('#gdPage'); await go(a, 'projects'); await a.evaluate(() => { S.gd.kt = 'team'; render(); });
  await act(a, '#gdPlus'); await a.fill('#gdPName', 'Surprise party'); await a.selectOption('#gdPTeam', 'me'); await w(a, 200); await a.fill('#gdPFirst', 'Order a cake');
  await a.click('[data-ppickq="gdn"]'); await a.fill('[data-ppickq="gdn"]', 'Lin'); await a.click('[data-ppicklist="gdn"] [data-ppickit]'); await w(a, 250); await shot(a, 'pp-new'); await act(a, '#gdSheet [data-gda="pgo"]'); await w(a, 900);
  const sp = mem.projects.projects.find((q) => q.title === 'Surprise party'); ok('a private project made with someone in it', !!sp && sp.dept === '_me' && !sp.people && sp.invited.join() === 'lin', sp);
  ok('its page shows who is in it, with Add people', /Lin/.test(await a.innerText('#gdIn')) && /Add people/.test(await a.innerText('#gdIn')) && /Lin · waiting/.test(await a.innerText('#gdIn'))); await shot(a, 'pp-page');
  await act(a, '#gdIn [data-gda="ppl"]'); await a.click('[data-ppickq="gdpp"]'); await a.fill('[data-ppickq="gdpp"]', 'Nel'); await a.click('[data-ppicklist="gdpp"] [data-ppickit]'); await w(a, 600); await shot(a, 'pp-add');
  ok('Add people adds one more, saved at once', mem.projects.projects.find((q) => q.id === sp.id).invited.join() === 'lin,nel' && /Nel/.test(await a.innerText('#gdSheet'))); await act(a, '#gdSheet .gdTopH .btn'); await a.context().close();
  const l = await open('lin'); await l.waitForSelector('#gdPage'); await go(l, 'projects'); await l.evaluate(() => { S.gd.kt = 'own'; render(); }); ok('not Lin’s yet', !/Surprise party/.test(await l.innerText('#gdPage'))); await go(l, 'today'); await act(l, '.gtInv [data-gtans^="accept"]'); await w(l, 800); await go(l, 'projects'); await l.evaluate(() => { S.gd.kt = 'own'; render(); }); ok('Lin has it under Mine', /Surprise party/.test(await l.innerText('#gdPage'))); await go(l, 'projects', 'project|' + sp.id);
  ok('… sees its task and may add, but not move, delete or add people', /Order a cake/.test(await l.innerText('#gdTasks')) && !!(await l.$('#gdAddIn')) && !(await l.$('#gdPage [data-gda="mv"], #gdPage [data-gda="delp"], #gdPage [data-gda="ppl"]'))); await shot(l, 'pp-lin');
  await l.fill('#gdAddIn', 'Hang the lights'); await l.press('#gdAddIn', 'Enter'); await w(l, 600); ok('a task Lin adds is in it', T('Hang the lights') && T('Hang the lights').projId === sp.id && T('Hang the lights').status === 'open', T('Hang the lights')); await l.context().close();
}

await browser.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
