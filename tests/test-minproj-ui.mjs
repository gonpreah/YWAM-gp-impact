/* Projects on every ministry's page (teams/97-minproj.js) against the real api.js: one part in place of the old Rocks and Tasks — the same rocks,
   projects and tasks GP Tasks has, that ministry's alone; its Dashboard with the big numbers it tracks instead; seen by the whole team, a team's rocks made by who leads it;
   and every ministry on both campuses opened, English and Khmer, at 320px. MP_SHOTS=<folder> saves pictures. Made-up names. */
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

const TMP = tmpDir('minproj-ui');
const SHOTS = process.env.MP_SHOTS || tmpDir('minproj-ui-out');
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

mem.staff.find((x) => x.id === 'pat').isAdmin = true;
mem.beta = { open: { gptodo: { at: '' }, projects: { at: '' } } };
mem.projects = { projects: [
  { id: 'p1', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'Paint the goal posts', owner: 'nel', status: 'todo', at: now.toISOString() },
  { id: 'p2', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', title: 'A new menu', owner: '', status: 'todo', at: now.toISOString() }
], issues: [] };
let pass = 0, fail = 0; const errs = [];
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + (typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 500) : '')); } };
const call = async (fn, args) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).text());
await call('getGpTasks', ['kim', '1234']); await call('getGpTasks', ['dee', '1234']);
const list = mem.gpTasks.lists.find((L) => L.scope === 'ministry' && L.ministry === 'Sports');
await call('saveGpTask', ['kim', '1234', { projId: 'p1', title: 'Buy white paint', due: '2026-11-19', assignees: ['nel'] }]);
await call('saveGpTask', ['kim', '1234', { listId: list.id, title: 'Pump the balls up', due: '2026-11-17' }]);
await call('saveGpTask', ['kim', '1234', { listId: list.id, title: 'Order bibs next month', due: '2026-12-20' }]);
const browser = await chromium.launch(CHROMIUM);
async function open(u, W, lang) {
  const c = await browser.newContext({ viewport: { width: W || 390, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: process.env.MP_SHOTS ? 2 : 1, timezoneId: 'Asia/Phnom_Penh' }); const p = await c.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errs.push(u + ': ' + e.message)); p.on('dialog', (d) => d.accept()); await p.route('**fonts.g**', (x) => x.abort());
  await p.addInitScript(([u, l]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', l); localStorage.setItem('gp-notype-test', '1'); }, [u, lang || 'en']);
  await p.goto(BASE + '/teams.html'); await p.waitForFunction(() => !S.bootStale && S.me && S.me.id && document.querySelector('nav.bottom button'), null, { timeout: 40000 }); return { c, p };
}
const go = async (p, dept, min, tab) => { await p.evaluate(([d, m, tb]) => { S.view = 'ministry'; S.mmBrowseDept = d; S.mmBrowseMinistry = m; S.mmTab = tb || 'ministry'; S.mmTabTouched = !!tb; render(); window.scrollTo(0, 0); }, [dept, min, tab]); await p.waitForTimeout(500); };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => '');
const shot = async (p, n) => { if (process.env.MP_SHOTS) await p.screenshot({ path: SHOTS + '/' + n + '.png' }); };

console.log('=== a leader ===');
{
  const { c, p } = await open('kim'); await go(p, 'Youth Education', 'Sports'); await p.waitForSelector('#mkStrip');
  const st = await txt(p, '#mkStrip'); await shot(p, '1-first');
  ok('the Dashboard leads with the big numbers it tracks this year, those with a goal first', /16\s*Games Played/.test(st) && /Youth Participating/.test(st) && /3\s*Salvations/.test(st) && (await p.$$('#mkStrip .mkTile')).length <= 4, st);
  ok('… and none of its rocks, projects or tasks', !(await p.$('#mpStrip')) && !/football league|Buy white paint/.test(await txt(p, '#main')));
  const tabs = await p.$$eval('.mmTabs button', (b) => b.map((x) => x.textContent.trim()));
  ok('no tab more than before: Projects is in Our plan', tabs.includes('Our plan') && !tabs.some((x) => /^(Projects|Tasks|Rocks)$/.test(x)), tabs);
  await p.click('.mmTabs [data-mmtab="mmplan"]'); await p.waitForTimeout(400);
  ok('Our plan: Projects first and open, the Scorecard a line under it, no Rocks or Tasks', await p.$$eval('.mmPlanSec', (s) => s.map((x) => x.id + (x.classList.contains('open') ? '+' : '')).join()) === 'mmPlan_mproj+,mmPlan_numbers', await p.$$eval('.mmPlanSec', (s) => s.map((x) => x.id))); let t = await txt(p, '#mpPage'); await shot(p, '2-projects');
  ok('Projects: its rocks, then its projects, then other tasks', t.indexOf('football league') > -1 && t.indexOf('football league') < t.indexOf('Paint the goal posts') && t.indexOf('Paint the goal posts') < t.indexOf('Order bibs'), t);
  ok('… and nobody else’s', !/A new menu|visits one school|Open the new dorm/.test(t), t);
  await p.evaluate(() => { const r = [...document.querySelectorAll('#mpPage [data-gdrow]')].find((x) => /Pump the balls/.test(x.innerText)); r.querySelector('[data-gda="tick"]').click(); }); await p.waitForTimeout(500);
  ok('a task ticked there is GP Tasks’ own', mem.gpTasks.tasks.find((x) => x.title === 'Pump the balls up').done === true);
  { const opn = () => p.$$eval('#mpPage .gdAc.open', (e) => e.map((x) => x.dataset.gdac)), all = await p.$$eval('#mpPage [data-gda="exp"]', (e) => e.map((x) => x.dataset.gdkey)), bad1 = []; await p.evaluate(() => gdLoose_);
    for (const k of all) { if (!(await opn()).includes(k)) { await p.click('#mpPage [data-gda="exp"][data-gdkey="' + k + '"]'); await p.waitForTimeout(250); } const o = await opn(); if (o.join() !== k) bad1.push([k, o]); }
    ok('one open at a time here too: opening one closes the others, the loose tasks as well (' + all.length + ')', all.length > 1 && !bad1.length, bad1); if ((await opn()).includes('project|p1')) { await p.click('[data-gdac="project|p1"] .gdAcH'); await p.waitForTimeout(250); } }
  await p.click('[data-gdac="project|p1"] .gdAcH'); await p.waitForTimeout(300); await p.click('[data-gdac="project|p1"] [data-gda="go"]'); await p.waitForTimeout(400);
  ok('a project opens in its place, on the ministry’s page', await p.evaluate(() => S.view === 'ministry' && /Paint the goal posts/.test(document.querySelector('#mpPage .gdH1').textContent))); await shot(p, '3-one');
  await p.fill('#gdAddIn', 'Find brushes'); await p.click('[data-gda="linego"]'); await p.waitForTimeout(700);
  ok('… a task typed there is in the project', !!mem.gpTasks.tasks.find((x) => x.title === 'Find brushes' && x.projId === 'p1'));
  ok('… on its own, the Scorecard out of the way', !(await p.$('#mmPlan_numbers')));
  await p.click('#mpPage [data-gda="back"]'); await p.waitForTimeout(300); ok('… and back is this ministry’s list', !!(await p.$('#mpNew')));
  await p.click('#mpNew'); await p.waitForTimeout(400); ok('New opens for this ministry', await p.$eval('#gdPTeam', (e) => e.value) === 'siemreap|Youth Education|Sports'); await shot(p, '4-new');
  await p.fill('#gdPName', 'Fix the nets'); await p.click('[data-gda="pgo"]'); await p.waitForTimeout(800);
  ok('… and it is made there, the page staying here', !!mem.projects.projects.find((x) => x.title === 'Fix the nets' && x.ministry === 'Sports') && await p.evaluate(() => S.view === 'ministry' && /Fix the nets/.test(document.getElementById('mpPage').innerText)));
  await p.click('[data-mp="look|board"]'); await p.waitForTimeout(300); ok('Board: a column each', (await p.$$('#gdCols .gdCol')).length >= 4); await shot(p, '5-board'); await p.click('[data-mp="look|list"]'); await p.waitForTimeout(200);
  await p.click('[data-mp="old"]'); await p.waitForTimeout(400); ok('next quarter’s rocks and the earlier ones are one line away', /summer camp|Earlier objectives|Next quarter/.test(await txt(p, '#mpPage')) && !!(await p.$('[data-rkq]'))); await p.click('[data-mp="back"]');
  await go(p, 'Youth Education', 'Sports', 'okr'); ok('a link that asks for its rocks or tasks lands on Projects', !!(await p.$('#mpNew')));
  await p.evaluate(() => { S.view = 'tasks'; gdGo_('projects'); }); await p.waitForTimeout(500); ok('GP Tasks’ own page is as it was left: Team, the ones I’m in', await p.evaluate(() => gdT_().kt === 'team' && (gdT_().show || 'in') === 'in' && !gdT_().at));
  await c.close();
}
console.log('=== a member ===');
{
  const { c, p } = await open('nel'); await go(p, 'Youth Education', 'Sports');
  await p.click('.mmTabs [data-mmtab="mmplan"]'); await p.waitForTimeout(400); ok('the whole team sees it', /football league/.test(await txt(p, '#mpPage')) && !(await p.$('[data-mp="old"]')));
  await p.click('#mpNew'); await p.waitForTimeout(300); await p.click('[data-gda="nk"][data-gdv="rock"]'); await p.waitForTimeout(300);
  ok('a team’s rock is for its leader: a member is offered a project', /set by its leader/.test(await txt(p, '#gdSheet')) && !(await p.$('[data-gda="pgo"]')), await txt(p, '#gdSheet'));
  await p.selectOption('#gdPTeam', 'me'); await p.waitForTimeout(300); ok('… but one of their own is fine', !!(await p.$('[data-gda="pgo"]')));
  await c.close();
}
console.log('=== every ministry, both campuses ===');
await Promise.all([['ada', 'en', 390], ['ada', 'km', 320], ['pat', 'en', 320]].map(async ([u, lang, W]) => {
  const { c, p } = await open(u, W, lang); await p.evaluate(() => { mpNeed_(); }); await p.waitForFunction(() => S.gpt && pjT_().d);
  const mins = await p.evaluate(() => mmOptions_().filter((o) => o.dept !== BL_DEPT).map((o) => [o.dept, o.min])); const bad = [], none = [];
  for (const [d, m] of mins) {
    await p.evaluate(([d, m]) => { S.view = 'ministry'; S.mmBrowseDept = d; S.mmBrowseMinistry = m; S.mmTab = 'ministry'; S.mmTabTouched = false; render(); }, [d, m]); await p.waitForTimeout(60);
    if (m === 'Admin') { await p.evaluate(() => mpGo_('')); await p.waitForTimeout(60); if (!(await p.$('#mpNew'))) bad.push('Admin office'); continue; }   // its own page: a line and a way back, no tab
    const sel = '.mmTabs [data-mmtab="mproj"], .mmTabs [data-mmtab="mmplan"]', has = await p.$(sel); if (!has) { none.push(m); continue; }
    const first = await p.evaluate(() => ({ old: !!document.querySelector('.mmTabs [data-mmtab="okr"], .mmTabs [data-mmtab="tasks"]'), wide: document.documentElement.scrollWidth > innerWidth + 1, cut: [...document.querySelectorAll('.mmTabs button')].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent) }));
    await p.evaluate((s) => document.querySelector(s).click(), sel); await p.waitForTimeout(60);
    const pg = await p.evaluate(() => ({ page: !!document.getElementById('mpNew'), on: (document.querySelector('.mmTabs .on') || {}).textContent, wide: document.documentElement.scrollWidth > innerWidth + 1 }));
    if (first.old || first.wide || first.cut.length || !pg.page || pg.wide || !/Projects|គម្រោង|plan|ផែនការ/.test(pg.on || '')) bad.push([m, first, pg]);
  }
  ok(u + ' ' + lang + ' ' + W + 'px: all ' + (mins.length - none.length) + ' ministries have Projects, and it opens', !bad.length && none.every((m) => ['Ponlork School', 'LTN', 'Sry Noi'].includes(m)) && mins.length - none.length > 12, bad.slice(0, 3));
  console.log('     without it: ' + none.join(', '));
  await c.close();
}));
ok('no errors', !errs.length, errs.slice(0, 4));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
