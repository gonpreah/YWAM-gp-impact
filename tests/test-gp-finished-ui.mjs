/* Finished tasks in a project (30 Dec 2026, Uriah): ticked ones go into a small Finished fold — the last 20, all at a tap, put back, cleared (never deleted) and brought back. */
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

const TMP = tmpDir('gp-finished-ui');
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


const call = async (fn, args) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).text());
let p = await open('dara'); await p.waitForFunction(() => S.gpt && pjT_().d);
await p.evaluate(() => new Promise((r) => run('saveProject', [S.auth.user, S.auth.pin, { title: 'Paint the hall' }], r)));
const pr = mem.projects.projects.find((x) => x.title === 'Paint the hall'), base = mem.gpTasks.tasks[0] || {}, L = mem.gpTasks.lists.find((l) => l.ministry === 'Sports');
ok('a project to try it on', !!pr && !!L);
for (let i = 1; i <= 25; i++) mem.gpTasks.tasks.push({ id: 'fz' + i, listId: L.id, title: 'Old job ' + i, notes: '', due: '', time: '', done: i > 2, doneAt: i > 2 ? new Date(Date.now() - i * 36e5).toISOString() : '', doneBy: i > 2 ? 'dara' : '', assignees: [], assignedAt: {}, status: 'open', from: null, created: D(-9), by: 'dara', order: i, projId: pr.id });
await p.context().close(); p = await open('dara'); await p.waitForFunction(() => S.gpt && pjT_().d);
const key = 'project|' + pr.id, F = '[data-gdfin="' + key + '"]', txt = (s) => p.$eval(s, (e) => e.innerText), rows = () => p.$$eval(F + ' [data-gdrow]', (e) => e.length), get = (id) => mem.gpTasks.tasks.find((t) => t.id === id);
const spot = async (look) => { await p.evaluate(([l, k]) => { S.gd.look = l; S.gd.at = ''; S.gd.exp = S.gd.exp || {}; S.gd.exp[k] = true; gdGo_('projects', ''); }, [look, key]); await w(p); };
await spot('list'); ok('in the list: a quiet Finished line under the project’s tasks, shut', /Finished · 23/.test(await txt(F)) && (await rows()) === 0, await txt(F));
await p.click('.gdAcB [data-gdrow="fz1"] [data-gda="tick"]'); await w(p, 1500);
ok('a ticked task goes there, not away', /Finished · 24/.test(await txt(F)) && get('fz1').done);
await act(p, F + ' [data-gda="fin"]'); ok('open: the last 20, the newest first', (await rows()) === 20 && /Old job 1\b/.test(await p.$eval(F + ' [data-gdrow]', (e) => e.innerText)) && /last 20/i.test(await txt(F))); await shot(p, 'fin-list');
await p.click(F + ' [data-gdrow="fz1"] [data-gda="tick"]'); await w(p, 1500); ok('ticked again, it is back on the list', !get('fz1').done && /Finished · 23/.test(await txt(F)));
await act(p, F + ' [data-gda="finall"]'); ok('Show all', (await rows()) === 23);
const was = await p.evaluate((id) => JSON.stringify(gdProg_('project', id)), pr.id);
await p.click(F + ' [data-gda="finclear"]'); await w(p, 900); ok('Clear: out of sight, nothing deleted, the progress the same', (await rows()) === 0 && mem.gpTasks.tasks.filter((t) => t.projId === pr.id).length === 25 && get('fz9').away === true && (await p.evaluate((id) => JSON.stringify(gdProg_('project', id)), pr.id)) === was, was);
await p.click(F + ' [data-gda="finold"]'); await w(p, 900); ok('… and brought back', (await rows()) >= 20 && !get('fz9').away);
{ await p.evaluate(() => { S.gd.exp = {}; S.gd.fin = {}; render(); }); await w(p); const open1 = () => p.$$eval('.gdAc.open', (e) => e.map((x) => x.dataset.gdac)), all = await p.$$eval('[data-gda="exp"]', (e) => e.map((x) => x.dataset.gdkey)), h = (k) => '[data-gda="exp"][data-gdkey="' + k + '"]', other = all.find((k) => k !== key);
  await act(p, h(other)); await act(p, h(key)); ok('the list opens one at a time: opening a project closes the other', all.length > 1 && (await open1()).join() === key, await open1());
  const y0 = await p.$eval(h(other), (e) => e.getBoundingClientRect().top); await act(p, h(other)); const y1 = await p.$eval(h(other), (e) => e.getBoundingClientRect().top); ok('… the one tapped stays in sight', (await open1()).join() === other && y1 >= 0 && y1 < 800 && Math.abs(y1 - y0) < 300, [y0, y1]);
  await act(p, h(other)); ok('… and a second tap closes it', !(await open1()).length); }
await spot('board'); ok('on the board, under the column too', /Finished · 23/.test(await txt('[data-gdcol="' + key + '"] .gdFin'))); await shot(p, 'fin-board');
await p.evaluate((k) => { gdGo_('projects', k); }, key); await w(p); ok('and on the project’s own page', /Finished · 23/.test(await txt('#gdPage ' + F)) && !(await p.$('.gdFold[data-gdv="one"]'))); await shot(p, 'fin-one');
await p.reload(); await p.waitForFunction(() => S.me && S.me.id && !S.bootStale && S.gpt && pjT_().d); await w(p, 700); ok('a refresh stays in the project that was open', await p.evaluate((k) => gdT_().v === 'projects' && gdT_().at === k, key) && /Paint the hall/.test(await txt('#gdPage')));
{ const sees = Object.keys(await call('gpTasksPutAway', ['nobody', '0000', ['fz9'], true])).join(); ok('not signed in: nothing', sees.indexOf('tasks') < 0 && !get('fz9').away);
  get('fz2').away = undefined; await call('gpTasksPutAway', ['dara', '1234', ['fz2'], true]); ok('an unfinished task can’t be cleared', !get('fz2').away);
  mem.staff.push(Object.assign({}, mem.staff.find((x) => x.id === 'dara'), { id: 'dara_out', username: 'outsider', email: 'o@e.com', dept: 'Community Service', ministry: 'Cafe', ministries: [], leads: [], isAdmin: false })); const o = await call('gpTasksPutAway', ['outsider', '1234', ['fz9'], true]); ok('nor by someone outside its team', o.ok && !get('fz9').away, o.err); }
{ const k = await open('dara', { w: 320, lang: 'km', theme: 'dark' }); await k.waitForFunction(() => S.gpt && pjT_().d); await k.evaluate((x) => { gdGo_('projects', x); S.gd.fin = { [x]: true }; render(); }, key); await w(k); ok('Khmer, 320px', /រួចរាល់/.test(await k.$eval(F, (e) => e.innerText)) && await k.evaluate(() => document.documentElement.scrollWidth <= 321)); await k.context().close(); }
ok('no script errors', !errs.length, errs);
console.log('\n' + pass + ' passed, ' + fail + ' failed'); await browser.close(); srv.close(); process.exit(fail ? 1 : 0);
