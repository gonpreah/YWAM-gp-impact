/* GP Tasks, the simple way (beta part 'gptodo', teams/94-gptodo.js) against the real api.js: quick add, assigning, the top 3, projects as a list
   and a swiped board, a project raised to a rock, issues into tasks and projects, deleting, the L10. GD_SHOTS=<folder> saves pictures. Made-up names. */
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
mem.beta = { open: { gptodo: { at: '', by: 'ada' } } };   // opened to everyone, as the Beta page does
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
ok('opened to everyone: GP Tasks is Today · Upcoming · Projects · Issues', (await p.$$eval('#gdTabs button', (b) => b.map((x) => x.innerText.replace(/\d/g, '').trim()))).join() === 'Today,Upcoming,Projects,Issues');
ok('Today leads with my top 3, empty', (await p.$$('.gdT3.empty')).length === 3);

/* quick add, reading the words */
await act(p, '#gdPlus'); await p.fill('#gdQ', 'Call the bus company tomorrow 3pm p1 #football @nel'); await w(p, 150); await shot(p, '1-quick');
ok('quick add says what it understood', /Tomorrow/.test(await p.innerText('#gdGot')) && /football/.test(await p.innerText('#gdGot')) && /@ Nel/.test(await p.innerText('#gdGot')), await p.innerText('#gdGot'));
await act(p, '#gdQGo'); await w(p, 300);
let x = T('Call the bus company');
ok('the task has the day, time, priority, rock and person', !!x && x.due === D(1) && x.time === '15:00' && x.pri === 1 && x.rockId === 'r1' && x.assignees.join() === 'nel', x);
ok('it went into the team’s list, so the team sees it', mem.gpTasks.lists.find((l) => l.id === x.listId).ministry === 'Sports');
await act(p, '#gdPlus'); await p.fill('#gdQ', 'Buy whistles'); await act(p, '#gdQStar'); await act(p, '#gdQGo'); await w(p, 500);
ok('from Today a plain one is for today, in my Inbox', T('Buy whistles').due === D(0) && !T('Buy whistles').projId && /Buy whistles/.test(await p.innerText('#gdPage')));
ok('ticked “top 3”, it is one of this week’s goals', goals('dara').some((g) => g.ref === 'task|' + T('Buy whistles').id), goals('dara'));

/* someone given a task */
let n = await open('nel'); await n.waitForSelector('#gdPage'); await act(n, '[data-gdv="upcoming"]');
ok('whoever it was given to sees it under Upcoming', /Call the bus company/.test(await n.innerText('#gdPage')));
await n.context().close();

/* projects: new, with a priority, then a rock */
await act(p, '#gdTabs [data-gdv="projects"]'); ok('Projects: Inbox, given to others and the rocks', /Inbox/.test(await p.innerText('#gdPage')) && !!(await p.$('#gdGiven')) && /girls’ football/.test(await p.innerText('#gdPage')));
await act(p, '[data-gda="newp"]'); await p.fill('#gdPName', 'Paint the goal posts'); await act(p, '[data-gda="pgo"]'); await w(p, 300); await shot(p, '2-priority');
await act(p, '#gdSheet [data-gda="setpr"][data-gdv="high"]'); let pj = mem.projects.projects.find((q) => q.title === 'Paint the goal posts');
ok('a new project, High', !!pj && pj.pri === 'high' && pj.owner === 'dara' && !(await p.$('#gdSheet')), pj);
ok('its page has Edit and Delete, and no row of priorities', !!(await p.$('#gdPage [data-gda="edit"]')) && !!(await p.$('#gdPage [data-gda="delp"]')) && !(await p.$('#gdPage .gdDots')) && !(await p.$('#gdPage [data-gda="prio"]')));
await p.fill('#gdAddIn', 'Buy paint'); await p.press('#gdAddIn', 'Enter'); await w(p, 700);
ok('typed straight in: it is there, and the box waits for the next with the keyboard still up', /Buy paint/.test(await p.innerText('#gdTasks')) && await p.evaluate(() => document.activeElement.id === 'gdAddIn' && document.activeElement.value === ''));
ok('a task added on its page is in it, mine', T('Buy paint').projId === pj.id && T('Buy paint').assignees.join() === 'dara', T('Buy paint'));
/* assign from the task */
await act(p, '[data-gda="open"][data-gdid="' + T('Buy paint').id + '"]'); await p.click('[data-ppickq="gdt"]'); await p.fill('[data-ppickq="gdt"]', 'Kim'); await p.click('[data-ppicklist="gdt"] [data-ppickit]'); await w(p, 600); await shot(p, '3-task');
ok('a task can be given to someone as well', T('Buy paint').assignees.join() === 'dara,kim', T('Buy paint').assignees);
await p.fill('#gdSubIn', 'Ask the price'); await act(p, '[data-gda="subadd"]'); await w(p, 300); ok('steps', (T('Buy paint').subs || []).length === 1);
await act(p, '#gdSheet [data-gda="close"]:last-child'); ok('its people are on the page to narrow it by', (await p.$$('#gdWho button')).length === 3);
await act(p, '#gdWho [data-gdid="kim"]'); ok('one person’s tasks', (await p.$$('#gdPage .gdTask')).length === 1); await act(p, '#gdWho [data-gdid=""]');
await act(p, '.gdHd .gdStar'); await w(p, 300); ok('a project can be in my top 3', goals('dara').some((g) => g.ref === 'project|' + pj.id));
await act(p, '#gdPage [data-gda="edit"]'); await shot(p, '6-edit'); ok('Edit has how important it is, as a task has', /High/.test(await p.innerText('#gdSheet .gdPD .on'))); await act(p, '#gdSheet [data-gda="setpr"][data-gdv="rock"]'); await w(p, 700);
ok('… and stays open on the choice', /Rock/.test(await p.innerText('#gdSheet .gdPD .on'))); await act(p, '#gdSheet [data-gda="ego"]');
let rk = mem.rocks.rocks.find((r) => r.title === 'Paint the goal posts');
ok('raised to Rock: a rock of this quarter, its task with it', !!rk && rk.q === q && T('Buy paint').rockId === rk.id && !mem.projects.projects.some((y) => y.id === pj.id), rk);
ok('… and my top 3 follows it', goals('dara').some((g) => rk && g.ref === 'rock|' + rk.id), goals('dara'));
await shot(p, '7-rock');
ok('… the page is the rock’s', /🪨/.test(await p.innerText('.gdHd')) && /Buy paint/.test(await p.innerText('#gdPage')));
/* the limit */
const four = ['a', 'b'].map((i) => rock('rx' + i, 'Youth Education', 'Sports', 'kim', 'Rock ' + i, 'on', '')); mem.rocks.rocks.push(...four);
await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => !S.bootStale && S.me && S.me.id); await p.evaluate(() => { S.view = 'tasks'; S.gptPageScope = null; gdT_().v = 'projects'; render(); }); await p.waitForSelector('#gdPage .gdRock');
await act(p, '[data-gda="newp"]'); await p.fill('#gdPName', 'One too many'); await act(p, '[data-gda="pgo"]'); await w(p, 300); await act(p, '#gdSheet [data-gda="setpr"][data-gdv="rock"]');
ok('a fifth rock for the team is refused', !mem.rocks.rocks.some((r) => r.title === 'One too many') && !!(await p.$('[data-gda="setpr"]')));
await act(p, '#gdSheet [data-gda="setpr"][data-gdv="later"]');
/* delete a project */
await p.fill('#gdAddIn', 'Left behind'); await act(p, '[data-gda="linego"]'); await w(p, 300);
await act(p, '#gdPage [data-gda="edit"]'); await p.fill('#gdEName', 'One too many, renamed'); await act(p, '#gdSheet [data-gda="setpr"][data-gdv="high"]'); await w(p, 300); await act(p, '#gdSheet [data-gda="ego"]'); await w(p, 300);
{ const ed = mem.projects.projects.find((y) => y.title === 'One too many, renamed'); ok('Edit: a name typed before the priority was tapped is kept with it', !!ed && ed.pri === 'high' && !(await p.$('#gdSheet')), ed); }
await act(p, '#gdPage [data-gda="delp"]'); await w(p, 400);
ok('a project can be deleted; its tasks are kept', !mem.projects.projects.some((y) => /^One too many/.test(y.title)) && !!T('Left behind') && !T('Left behind').projId, T('Left behind'));

/* mine first, my team's folded */
{ mem.rocks.rocks.push(rock('rm1', 'Youth Education', 'Sports', 'dara', 'My very own rock', 'on', '')); await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => !S.bootStale && S.me && S.me.id);
  await p.evaluate(() => { S.view = 'tasks'; S.gptPageScope = null; gdT_().v = 'projects'; render(); }); await p.waitForSelector('#gdPage .gdRock');
  const see = async () => p.innerText('#gdPage'); let tx = await see();
  ok('only mine show; what others in my team lead is one folded line', /My very own rock/.test(tx) && !/Rock a/.test(tx) && /From my team \(\d+\)/.test(tx), tx.slice(0, 400)); await shot(p, '4a-mine');
  await act(p, '#gdTheirs'); tx = await see(); ok('… a tap opens them', /Rock a/.test(tx) && !!(await p.$('#gdTheirsIn'))); await shot(p, '4b-team');
  await act(p, '#gdTheirs'); await act(p, '[data-gda="look"][data-gdv="board"]');
  ok('… and the board leaves them out the same way', !(await p.$('[data-gdcol="rock|rxa"]')) && !!(await p.$('[data-gdcol="rock|rm1"]'))); await act(p, '#gdTheirs'); ok('… until opened', !!(await p.$('[data-gdcol="rock|rxa"]')));
  await act(p, '[data-gda="look"][data-gdv="list"]'); }

/* the board */
await act(p, '[data-gda="look"][data-gdv="board"]'); await shot(p, '4-board');
ok('Board: a column a project, the Inbox first, rocks next', (await p.$$eval('.gdCol[data-gdcol]', (c) => c.map((e) => e.getAttribute('data-gdcol').split('|')[0]))).join().startsWith('in,rock'), await p.$$eval('.gdCol[data-gdcol]', (c) => c.map((e) => e.getAttribute('data-gdcol'))));
await p.$eval('#gdCols', (e) => { e.scrollTo({ left: e.children[1].offsetLeft - e.offsetLeft - 4 }); }); await w(p, 400); const sx = await p.$eval('#gdCols', (e) => e.scrollLeft);
ok('swiping moves the name marked on top', (await p.$$eval('#gdJump button', (b) => b.findIndex((e) => e.classList.contains('on')))) === 1, sx);
await p.evaluate(() => render()); ok('a redraw keeps the place', Math.abs((await p.$eval('#gdCols', (e) => e.scrollLeft)) - sx) < 20);
/* hold and drag into the next column (mouse) */
await p.evaluate(() => { gdT_().x = 0; const c = document.getElementById('gdCols'); c.style.scrollSnapType = 'none'; c.scrollLeft = 0; }); await w(p, 200);
{ const id = T('Buy whistles').id, a = await (await p.$('.gdCol [data-gdrow="' + id + '"] .gdT')).boundingBox(), to = await p.$eval('.gdCol:nth-child(2)', (e) => [e.getAttribute('data-gdcol'), e.getBoundingClientRect().left]);
  await p.mouse.move(a.x + 8, a.y + 8); await p.mouse.down(); await p.mouse.move(a.x + 60, a.y + 20, { steps: 4 }); await p.mouse.move(to[1] + 20, a.y + 20, { steps: 6 }); await p.mouse.up(); await w(p, 700);
  ok('dragged into the next column', T('Buy whistles').rockId === to[0].split('|')[1], [to[0], T('Buy whistles').rockId]); ok('… and still mine, now where the team sees it', T('Buy whistles').assignees.join() === 'dara' && mem.gpTasks.lists.find((l) => l.id === T('Buy whistles').listId).ministry === 'Sports'); }
await act(p, '[data-gda="look"][data-gdv="list"]');

/* issues */
await act(p, '#gdTabs [data-gdv="issues"]'); await act(p, '[data-gda="newi"]'); await p.fill('#gdIIn', 'The balls keep going flat'); await act(p, '[data-gda="igo"]'); await w(p, 300);
await act(p, '[data-gda="newi"]'); await p.fill('#gdIIn', 'Nobody books the field'); await act(p, '[data-gda="igo"]'); await w(p, 300); await shot(p, '5-issues');
const is = (t) => mem.projects.issues.find((y) => y.title === t);
await act(p, '[data-gdissue="' + is('The balls keep going flat').id + '"] [data-gda="itask"]'); await p.fill('#gdQ', 'Buy a better pump @kim'); await w(p, 100); await act(p, '#gdQGo'); await w(p, 900);
x = T('Buy a better pump');
ok('an issue becomes a task: what we will do, due in 7 days, for who', !!x && x.due === D(7) && x.assignees.includes('kim') && is('The balls keep going flat').status === 'solved', [x, is('The balls keep going flat')]);
await act(p, '[data-gdissue="' + is('Nobody books the field').id + '"] [data-gda="iproj"]'); await w(p, 500);
ok('an issue becomes a project, and asks how important', mem.projects.projects.some((y) => y.title === 'Nobody books the field') && !!(await p.$('[data-gda="setpr"]')) && is('Nobody books the field').status === 'became'); await act(p, '#gdSheet [data-gda="setpr"][data-gdv="normal"]');
/* stuck */
await act(p, '#gdTabs [data-gdv="today"]'); await act(p, '#gdPage .gdTask [data-gdid="' + T('Buy whistles').id + '"].gdB'); await act(p, '[data-gda="stuck"]'); await w(p, 700);
ok('a stuck task makes an issue, and says it is stuck', mem.projects.issues.some((y) => y.title === 'Stuck: Buy whistles') && T('Buy whistles').stage === 'stuck');
/* tick, and the week's goal goes with it */
await act(p, '#gdTop3 [data-gda="tick"]'); await w(p, 700);
ok('ticked in my top 3: the task and the week’s goal are done', T('Buy whistles').done && goals('dara').find((g) => g.ref === 'task|' + T('Buy whistles').id).pct === 100); await shot(p, '6-today');
/* full, then swap */
await act(p, '[data-gda="pick3"]'); await act(p, '#gdSheet [data-gda="star"]'); await w(p, 400); ok('chosen from the list', goals('dara').length === 3);
await act(p, '#gdTabs [data-gdv="projects"]'); await act(p, '[data-gdkey^="project|"]'); await act(p, '.gdHd .gdStar'); await act(p, '[data-gda="swap"][data-gdi="0"]'); await w(p, 400);
ok('a fourth swaps one out', goals('dara').length === 3 && goals('dara')[0].ref.startsWith('project|'), goals('dara'));
/* delete a task */
await act(p, '#gdTabs [data-gdv="projects"]'); await act(p, '[data-gdkey="in|"]'); await act(p, '.gdB[data-gdid="' + T('Left behind').id + '"]'); await act(p, '[data-gda="del"]'); await w(p, 400);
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
let o2 = await open('oli'); await o2.waitForSelector('#gdPage'); await act(o2, '#gdTabs [data-gdv="issues"]'); ok('a leader has a way into the L10 meeting', !!(await o2.$('#gdMeet'))); await o2.context().close();

/* the meeting: an issue on the table becomes a project */
{ let d = await open('dee'); const now2 = new Date().toISOString(); await d.evaluate(() => { S.view = 'ministry'; S.lwTab = 'board'; S.leadTab = 'meet'; S.mmBrowseDept = S.me.dept; S.mmBrowseMinistry = S.me.ministry; render(); }); await d.waitForSelector('#lmStart');
  await d.fill('#lmIssueText', 'The gate is left open').catch(() => {}); await d.click('#lmIssueAdd').catch(() => {}); await w(d, 900); await d.click('#lmStart'); await d.waitForSelector('#lmRun'); const c = (mem['leadBoard:siemreap'].cards || []).find((y) => y.title === 'The gate is left open');
  await d.evaluate((id) => lmCall_('leadMeetUpdate', [{ part: 5, top: [id], issue: id }]), c && c.id); await d.waitForSelector('#gdMeetMk'); await act(d, '[data-gda="mk"][data-gdv="project"]'); await w(d, 1200);
  ok('in the L10 an issue on the table becomes a leadership project, and is on the record', mem.projects.projects.some((y) => y.title === 'The gate is left open' && y.dept === 'Campus Leadership') && (mem['leadMeet:siemreap'].run.solved || []).some((y) => /Now a project/.test(y.decision)), mem['leadMeet:siemreap'].run && mem['leadMeet:siemreap'].run.solved); await d.context().close(); }

/* an admin tester while it is still in beta keeps Andrew's four tabs until they try it */
mem.beta = { open: {} }; { let a = await open('ada'); await a.waitForSelector('#g4Seg'); ok('in beta: the four tabs are what a tester sees, with a way to try this one', !!(await a.$('.gdTry')) && !(await a.$('#gdPage'))); await a.context().close();
  let k = await open('kim'); ok('in beta: nobody else has it', !(await k.$('#gdPage')) && !(await k.$('.gdTry'))); await k.context().close(); }
mem.beta = { open: { gptodo: { at: '', by: 'ada' } } };

/* small, Khmer, dark: nothing wider than the phone, and readable */
const lum = `(() => { const px = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return c.startsWith('color(') ? m.map((v, i) => i < 3 ? v * 255 : v) : m; }, L = (c) => { const f = c.slice(0,3).map((v) => { v /= 255; return v <= .03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }); return .2126*f[0]+.7152*f[1]+.0722*f[2]; }, bad = [];
  document.querySelectorAll('#gdPage *, #gdSheet *, #gdTabs *').forEach((e) => { if (e.closest('.avatar,svg') || !e.offsetWidth || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; let b = e, bg; while (b) { bg = px(getComputedStyle(b).backgroundColor); if (bg.length < 4 || bg[3] === 1) break; b = b.parentElement; } if (!b) return; const a = L(px(getComputedStyle(e).color)), c = L(bg), r = (Math.max(a, c)+.05)/(Math.min(a, c)+.05); if (r < 4.45) bad.push([e.className, e.textContent.slice(0, 20), +r.toFixed(2)]); }); return bad; })()`;
for (const [lang, theme, wd] of [['en', 'light', 390], ['km', 'light', 320], ['km', 'dark', 390]]) { const s = await open('dara', { lang, theme, w: wd }); await s.waitForSelector('#gdPage .gdTop3'); const out = [], cr = [];
  for (const [v, at, look, H2] of [['today'], ['upcoming'], ['projects'], ['projects', '', 'board'], ['projects', 'rock|r1'], ['issues'], ['today', '', '', 'quick'], ['today', '', '', 'task'], ['today', '', '', 'prio'], ['projects', 'rock|r1', '', 'edit']]) { await s.evaluate(([v, at, look, h2]) => { const T = gdT_(); T.v = v; T.at = at || ''; T.look = look || 'list'; T.sheet = h2 === 'quick' ? { k: 'quick', text: '' } : h2 === 'task' ? { k: 'task', id: S.gpt.tasks.find((t) => t.by === S.me.id).id } : h2 === 'prio' || h2 === 'edit' ? { k: h2, key: 'rock|r1' } : null; render(); }, [v, at, look, H2]); await w(s, 120);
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
ok('no script errors', !errs.length, errs.slice(0, 4));
await browser.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
