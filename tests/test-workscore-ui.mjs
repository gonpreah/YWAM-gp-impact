/* Projects & tasks scorecard (beta part 'workscore', teams/89-workscore.js) on the page, against the real api.js: the Overview, the leadership
   meeting's Scorecard and a department meeting's. WSC_SHOTS=<folder> saves pictures. Made-up names. */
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

const TMP = tmpDir('workscore-ui');
const SHOTS = process.env.WSC_SHOTS || tmpDir('workscore-ui-out');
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
mem.beta = { open: { workscore: { at: '', by: 'ada' }, deptmeet: { at: '', by: 'ada' }, projects: { at: '', by: 'ada' }, myscore: { at: '', by: 'ada' }, leadtiles: { at: '', by: 'ada' } } };
const day = (n) => new Date(now.getTime() - n * 864e5).toISOString();
const PL = [['Youth Education', 'Sports'], ['Youth Education', 'GP Media'], ['Community Service', 'Cafe'], ['Skills Training', 'Technical'], ['Leadership Development', 'GPDTS']];
mem.gpTasks = { lists: PL.map((x, i) => ({ id: 'l' + i, campus: 'siemreap', scope: 'ministry', dept: x[0], ministry: x[1], title: x[1] })), tasks: [] };
for (let n = 0; n < 70; n++) { const made = 84 - n, end = made - 6 - (n * 7) % 23, done = end > 0 && n % 5; mem.gpTasks.tasks.push({ id: 't' + n, listId: 'l' + (n % 7) % 5, title: 'Task ' + n, created: day(made), done: !!done, doneAt: done ? day(end) : '', due: '', assignees: [], order: n, status: 'open' }); }
mem.gpTasks.tasks[4].due = '2026-11-01'; mem.gpTasks.tasks.push({ id: 'pt1', listId: 'l0', title: 'x', created: day(20), done: true, doneAt: day(9), projId: 'p0', status: 'open', due: '' }, { id: 'pt2', listId: 'l0', title: 'y', created: day(20), done: false, doneAt: '', projId: 'p0', status: 'open', due: '' });
mem.projects = { issues: [], projects: PL.map((x, i) => ({ id: 'p' + i, campus: 'siemreap', dept: x[0], ministry: x[1], title: 'Project ' + i, status: ['doing', 'done', 'stuck', 'done', 'todo'][i], at: day(60 - i * 9), doneAt: i % 2 ? day(i * 9) : undefined, updated: day(3) })) };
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

const nums = (p, sel) => p.$$eval(sel + ' .wscTile b', (x) => x.map((y) => Number(y.textContent)));
console.log('=== the Overview ===');
let p = await open('oli', { colorScheme: 'light' }), calls = 0; p.on('request', (r) => { if (/getWorkScore/.test(r.postData() || '')) calls++; });
await p.evaluate(() => { S.view = 'ministry'; S.lwTab = 'base'; render(); }); await p.waitForSelector('#wsc_over .wscTiles');
ok('the whole base first, then a row a department', /whole base/.test(await p.textContent('#wsc_over')) && await p.locator('#wsc_over [data-wscdept]').count() === 5);
ok('a department’s director has their own first, open to its ministries', await p.locator('#wsc_over [data-wscdept]').first().getAttribute('data-wscdept') === 'Youth Education' && await p.locator('#wsc_over [data-wscmin]').count() >= 2);
const pr = await nums(p, '#wsc_over'); await p.click('#wsc_over [data-wsck="t"]'); const tk = await nums(p, '#wsc_over');
ok('Projects & rocks | Tasks', pr.length === 4 && tk.length === 4 && JSON.stringify(pr) !== JSON.stringify(tk), { pr, tk });
const D = await p.evaluate(() => S.wsc.d.siemreap); ok('the figures are the server’s', tk[0] === D.all.t.open && tk[2] === D.all.t.fin[1] && tk[3] === D.all.t.fin.reduce((a, c) => a + c), tk);
ok('two charts, thirteen weeks each', await p.locator('#wsc_over .wscFig').count() === 2 && await p.locator('#wsc_over .wscCol').count() === 26);
await p.locator('#wsc_over .wscCol').nth(4).click(); ok('a tap on a week says it in words', new RegExp(': ' + D.all.t.fin[8] + ' finished').test(await p.textContent('#wscSay_over')), await p.textContent('#wscSay_over'));
ok('… and all of it as a table', await p.locator('#wsc_over .wscTbl tbody tr').count() === 13);
await p.click('#wsc_over [data-wscdept="Community Service"] .wscRow'); ok('a department opens to its ministries', await p.locator('#wsc_over [data-wscmin="Community Service|Cafe"]').count() === 1);
await p.evaluate(() => { S.view = 'week'; render(); S.view = 'ministry'; render(); }); await p.waitForTimeout(200); ok('asked once, then kept', calls <= 1, calls);
await p.locator('#wsc_over').screenshot({ path: SHOTS + '/1-over.png' }); ok('nothing wider than the phone', !(await wide(p)));
console.log('=== the leadership meeting’s scorecard ===');
await p.evaluate(() => { lwbGo_('score'); }); await p.waitForSelector('#wsc_meet .wscTiles', { timeout: 15000 });
ok('it is on the meeting’s Scorecard, above the league table', await p.evaluate(() => !!(document.getElementById('wsc_meet').compareDocumentPosition(document.getElementById('lmLeague')) & 4)));
await p.context().close();
console.log('=== a department’s meeting ===');
p = await open('dara'); await p.evaluate(() => { dmOpen_('Youth Education'); }); await p.waitForSelector('#dmHub'); await p.click('[data-dmsec="score"]'); await p.waitForSelector('#wsc_dept .wscTiles');
ok('a ministry’s leader sees their department by ministry — no other, no base', await p.locator('#wsc_dept [data-wscmin]').count() >= 2 && await p.locator('#wsc_dept [data-wscdept]').count() === 0 && !/Cafe|whole base/.test(await p.textContent('#wsc_dept')));
await p.locator('#wsc_dept').screenshot({ path: SHOTS + '/2-dept.png' }); await p.context().close();
console.log('=== wide, dark, Khmer, small ===');
p = await open('ada', { viewport: { width: 1200, height: 900 }, isMobile: false, colorScheme: 'dark' }); await p.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Campus Leadership'; S.mmBrowseMinistry = 'Campus Leadership'; render(); });
await p.evaluate(() => { document.getElementById('main').innerHTML = wscHtml_({ where: 'over' }); }); await p.waitForFunction(() => S.wsc.d.siemreap); await p.evaluate(() => { document.getElementById('main').innerHTML = wscHtml_({ where: 'over' }); });
ok('an admin has both campuses', await p.locator('[data-wsccam]').count() === 2); await p.locator('#wsc_over').screenshot({ path: SHOTS + '/3-wide-dark.png' }); await p.context().close();
p = await open('dee', { viewport: { width: 320, height: 640 }, km: true }); await p.evaluate(() => { S.view = 'ministry'; S.lwTab = 'base'; render(); }); await p.waitForSelector('#wsc_over .wscTiles');
ok('in Khmer', /មណ្ឌលទាំងមូល/.test(await p.textContent('#wsc_over'))); ok('fits 320px', !(await wide(p))); await p.locator('#wsc_over').screenshot({ path: SHOTS + '/4-km320.png' }); await p.context().close();
mem.beta.open.workscore = undefined; p = await open('oli'); await p.evaluate(() => { S.view = 'ministry'; S.lwTab = 'base'; render(); }); await p.waitForSelector('#leadBase'); ok('while in beta, others don’t see it', !(await p.$('[data-wsccard]'))); await p.context().close();
ok('no script errors', !errors.length, errors);
await b.close(); srv.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
