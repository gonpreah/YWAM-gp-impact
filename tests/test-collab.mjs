/* Campus Collab (teams/100-collab.js; api.js collabIn_, 31 Dec 2026, Andrew): one place for both campuses' leadership — board, things to talk about, who —
   and people of either campus in a project, a task or a list. The real api.js. CLB_SHOTS=<folder> saves pictures. Made-up names. */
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

const TMP = tmpDir('collab');
const SHOTS = process.env.CLB_SHOTS || tmpDir('collab-out');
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
  mk({ id: 'dee', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'pat', name: 'Pat Poipet', username: 'pat', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'sam', name: 'Sam Singer', username: 'sam', ministry: 'Worship', leads: ['Youth Education|Worship'] }),
  mk({ id: 'pia', name: 'Pia Piano', username: 'pia', campus: 'poipet', ministry: 'Worship', leads: ['Youth Education|Worship'] }),
  mk({ id: 'pol', name: 'Pol Drums', username: 'pol', campus: 'poipet', ministry: 'Worship' }),
  mk({ id: 'nel', name: 'Nel Cafe', username: 'nel', dept: 'Community Service', ministry: 'Cafe' })
];


const now = testNow(), wk = weekOf(now), year = weekYearOf(now), q = quarterOf(wk) + 1;
mem.rocks = { seeded: 'test', rocks: [{ id: 'g1', campus: 'gp', dept: 'YWAM GP', ministry: '', owner: 'dee', year, q, title: 'One worship album together', status: 'on', note: '', by: 'dee', at: now.toISOString(), updated: now.toISOString() }] };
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
const shot = async (p, n) => { if (process.env.CLB_SHOTS) { await p.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove())); await p.screenshot({ path: SHOTS + '/' + n + '.png' }); } };

const call = async (who, fn, ...a) => (await api.default({ method: 'POST', json: async () => ({ fn, args: [who, '1234', ...a] }), headers: new Map() }, {})).json();
const GP = { campus: 'gp', dept: 'YWAM GP', ministry: '' }, P = (t) => mem.projects.projects.find((p) => p.title === t), T = (t) => mem.gpTasks.tasks.find((x) => x.title === t);

/* ---------- the server: who sees what ---------- */
let r = await call('dee', 'saveProject', { ...GP, title: 'GP Music tour' });
ok('Siem Reap’s leadership starts a project for both campuses', r.ok && P('GP Music tour').campus === 'gp', r);
const id = P('GP Music tour').id;
ok('Poipet’s leadership sees it and may change it', (await call('pat', 'getProjects')).projects.some((p) => p.id === id) && (await call('pat', 'saveProject', { id, due: D(20) })).ok && P('GP Music tour').due === D(20));
ok('nobody outside the two leadership teams sees it', !(await call('sam', 'getProjects')).projects.some((p) => p.id === id) && !(await call('nel', 'getProjects')).projects.some((p) => p.id === id));
ok('… nor can they start one there, or a rock, or something to talk about', !(await call('sam', 'saveProject', { ...GP, title: 'Sneaky' })).ok && !(await call('sam', 'saveRock', { ...GP, title: 'Sneaky' })).ok && !(await call('sam', 'saveIssue', { ...GP, title: 'Sneaky' })).ok);
await call('dee', 'saveProject', { id, people: ['sam', 'pia'] });
ok('people from both campuses are asked in', JSON.stringify(P('GP Music tour').invited) === '["sam","pia"]');
await call('sam', 'shareAnswer', 'project', id, 'accept'); await call('pia', 'shareAnswer', 'project', id, 'accept');
ok('… once in, each sees that project', (await call('pia', 'getProjects')).projects.some((p) => p.id === id) && (await call('sam', 'getProjects')).projects.some((p) => p.id === id));
await call('dee', 'saveProject', { ...GP, title: 'Leadership only' });
ok('… and nothing else of Campus Collab', !(await call('pia', 'getProjects')).projects.some((p) => p.title === 'Leadership only'));
await call('pia', 'saveProject', { id, campus: 'poipet', dept: 'Youth Education', ministry: 'Worship' });
ok('… and can’t take it to their own team', P('GP Music tour').campus === 'gp');
r = await call('sam', 'saveGpTask', { title: 'Book the stage', projId: id, assignees: ['pia'], due: D(3) });
ok('someone in it gives a task to someone at the other campus', r.ok && T('Book the stage').assignees.join() === 'pia', T('Book the stage'));
ok('… which is in one shared list, not one person’s own', mem.gpTasks.lists.find((l) => l.id === T('Book the stage').listId).campus === 'gp');
ok('… and everyone in it sees the task: Poipet’s leaders, the one it is for, the one who gave it', (await Promise.all(['pat', 'pia', 'sam', 'dee'].map((w) => call(w, 'getGpTasks')))).every((d) => d.tasks.some((x) => x.title === 'Book the stage')));
ok('… nobody else does', !(await call('nel', 'getGpTasks')).tasks.some((x) => x.title === 'Book the stage'));
ok('Pia ticks it', (await call('pia', 'saveGpTask', { id: T('Book the stage').id, done: true })).ok && T('Book the stage').done);
/* a ministry's own project, shared across campuses */
await call('sam', 'saveProject', { title: 'Write five songs' }); const own = P('Write five songs').id;
ok('a ministry’s own project can take in someone from the other campus', (await call('sam', 'saveProject', { id: own, people: ['pia'] })).ok && P('Write five songs').invited.join() === 'pia');
r = await call('sam', 'saveGpTask', { title: 'Second verse', projId: own, assignees: ['pol'] });
ok('… a task there goes only to someone who is in it', T('Second verse').assignees.length === 0);
await call('sam', 'saveGpTask', { id: T('Second verse').id, assignees: ['pia'] }); ok('… Pia, who is', T('Second verse').assignees.join() === 'pia');
ok('… and a plain task of the team’s can’t be given across', (await call('sam', 'saveGpTask', { listId: T('Second verse').listId, title: 'Tune the guitars', assignees: ['pia'] })).ok && T('Tune the guitars').assignees.length === 0);
/* a list */
await call('sam', 'saveGpTaskList', { title: 'Songs to learn' }); const L = mem.gpTasks.lists.find((l) => l.title === 'Songs to learn');
await call('sam', 'shareGpTaskList', L.id, ['pol']); await call('pol', 'shareAnswer', 'list', L.id, 'accept');
await call('sam', 'saveGpTask', { listId: L.id, title: 'Learn the bridge', assignees: ['pol'] });
ok('a list shared with the other campus: they see it and can be given its tasks', T('Learn the bridge').assignees.join() === 'pol' && (await call('pol', 'getGpTasks')).lists.some((l) => l.id === L.id));

/* ---------- the page ---------- */
let p = await open('dee');
await p.evaluate(() => { S.menuOpen = true; renderMenu(); });
ok('☰ has Campus Collab for leadership', !!(await p.$('[data-menu-item="collab"]')));
await p.click('[data-menu-item="collab"]'); await p.waitForSelector('#clbBoard'); await w(p);
ok('the board: projects together and both campuses’ rocks', /GP Music tour/.test(await p.innerText('[data-clblane="project"]')) && /One worship album/.test(await p.innerText('[data-clblane="rock"]')));
ok('a card says how many from each campus', /Siem Reap 2/.test(await p.innerText('[data-clbk="project|' + id + '"]')) && /Poipet 1/.test(await p.innerText('[data-clbk="project|' + id + '"]')), await p.innerText('[data-clbk="project|' + id + '"]'));
ok('nothing wider than the phone', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await shot(p, '1-board');
await act(p, '#clbNew'); await p.fill('#gdPName', 'Joint staff retreat'); await shot(p, '2-new'); await act(p, '#gdSheet [data-gda="pgo"]'); await w(p, 600);
ok('＋ New makes one for both campuses', P('Joint staff retreat') && P('Joint staff retreat').campus === 'gp', P('Joint staff retreat'));
await p.evaluate((k) => gdGo_('projects', k), 'project|' + P('Joint staff retreat').id); await w(p);
ok('it opens in its place, still on Campus Collab', /Joint staff retreat/.test(await p.innerText('#gdOneTop')) && !!(await p.$('#clbPage')));
await act(p, '#gdIn [data-gda="ppl"]'); await p.selectOption('#clbMin', 'Worship'); await w(p); await shot(p, '3-ministry');
ok('Add people: a ministry shows its people at both campuses', /Sam Singer/.test(await p.innerText('#clbMinList')) && /Pia Piano/.test(await p.innerText('#clbMinList')) && /Pol Drums/.test(await p.innerText('#clbMinList')));
await act(p, '#clbAll'); await w(p, 600);
ok('… Add all asks all three', P('Joint staff retreat').invited.slice().sort().join() === 'pia,pol,sam', P('Joint staff retreat').invited);
await act(p, '#gdSheet [data-gda="close"]:not(.scrim)'); await shot(p, '4-project');
await p.fill('#gdAddIn', 'Find a place'); await p.press('#gdAddIn', 'Enter'); await w(p, 600);
ok('a task typed on its page is in it', T('Find a place') && T('Find a place').projId === P('Joint staff retreat').id);
await act(p, '[data-gdrow="' + T('Find a place').id + '"] .gdB'); await p.fill('#gdSheet [data-ppickq="gdt"]', 'pat'); await w(p); await shot(p, '5-task'); await act(p, '[data-ppickit="gdt|pat"]'); await w(p, 600);
ok('… and can be given to someone in Poipet', T('Find a place').assignees.includes('pat'), T('Find a place').assignees);
await p.evaluate(() => { gdT_().sheet = null; render(); }); await act(p, '#clbUp');
ok('‹ goes back to the board', !!(await p.$('#clbBoard')));
await p.evaluate((k) => clbMove_(k, 'doing'), 'project|' + P('Leadership only').id); await w(p, 600);
ok('a card moves to Doing', P('Leadership only').status === 'doing' && /Leadership only/.test(await p.innerText('[data-clblane="project"] [data-clbcol="doing"]')));
await act(p, '[data-clbtab="talk"]'); await p.fill('#clbIn', 'Which base hosts the retreat?'); await act(p, '#clbAdd'); await w(p, 600); await shot(p, '6-talk');
ok('To talk about: one line adds it', /Which base hosts/.test(await p.innerText('#clbPage')) && mem.projects.issues.some((i) => i.campus === 'gp'));
await act(p, '[data-clbiss] [data-gda="iproj"]'); await w(p, 600); await p.evaluate(() => { gdT_().sheet = null; render(); }); await w(p);
ok('… Make a project opens it here', /Which base hosts/.test(await p.innerText('#gdOneTop')) && P('Which base hosts the retreat?').campus === 'gp' && !!(await p.$('#clbPage')));
await act(p, '#clbUp'); await act(p, '[data-clbtab="who"]'); await shot(p, '7-who');
ok('Who: both leadership teams', /Dee Director/.test(await p.innerText('[data-clbteam="siemreap"]')) && /Pat Poipet/.test(await p.innerText('[data-clbteam="poipet"]')));
await p.context().close();
p = await open('pat', { lang: 'km', theme: 'dark', w: 320 });
await p.evaluate(() => clbOpen_()); await p.waitForSelector('#clbBoard'); await w(p);
ok('Poipet, in Khmer, dark, on a small phone: the same board, and it fits', /GP Music tour/.test(await p.innerText('#clbBoard')) && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(p, '8-km');
await p.context().close();
p = await open('pia');
await p.evaluate(() => { S.menuOpen = true; renderMenu(); });
ok('someone only added has no Campus Collab in ☰, and its address shows My Home', !(await p.$('[data-menu-item="collab"]')) && await p.evaluate(() => { S.menuOpen = false; renderMenu(); S.view = 'collab'; render(); return S.view === 'week'; }));
await p.evaluate(() => { S.view = 'tasks'; render(); gdGo_('projects', ''); }); await w(p, 700);
ok('… their GP Tasks has the project they are in, called Campus Collab', /GP Music tour/.test(await p.innerText('#gdPage')), (await p.innerText('#gdPage')).slice(0, 400)); await shot(p, '9-added');
await p.context().close();
ok('no script errors', !errs.length, errs);
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
