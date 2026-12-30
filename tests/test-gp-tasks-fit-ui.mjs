/* GP Tasks at every size (30 Dec 2026, Andrew: "work well on the phone view, but also on the desktop … sideways view"): each box you can open, with and
   without a keyboard, on phones upright and on their side, tablets and computers — the sheet inside the screen, the box being typed in and its
   button in sight, nothing sideways. GD_SHOTS=<folder> saves pictures. Made-up names. */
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

const TMP = tmpDir('gptodo-sweep');
const SHOTS = process.env.GD_SHOTS || tmpDir('gptodo-sweep-out');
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


const seed = await open('dara'); await seed.waitForFunction(() => S.gpt && pjT_().d); await seed.evaluate(() => new Promise((r) => run('saveProject', [S.auth.user, S.auth.pin, { title: 'Paint the hall', campus: S.me.campus, dept: S.me.dept, ministry: S.me.ministry, owner: S.me.id }], r))); await seed.evaluate(() => new Promise((r) => run('saveGpTask', [S.auth.user, S.auth.pin, { title: 'Ask the hardware shop about the blue paint and two brushes', listId: gptMain_().id, assignees: [S.me.id] }], r))); await seed.context().close();
const SIZES = [['phone', 390, 800, 340, true], ['small', 320, 568, 253, true], ['side', 844, 390, 205, true], ['sideSmall', 667, 375, 200, true], ['tablet', 820, 1180, 400, true], ['tabletSide', 1180, 820, 420, true], ['desk', 1366, 768, 0, false], ['deskSmall', 1024, 640, 0, false]];
await Promise.all(SIZES.map(async ([n, vw, vh, kb, touch]) => {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, hasTouch: touch, isMobile: touch, timezoneId: 'Asia/Phnom_Penh' }); const k = await ctx.newPage(); k.on('pageerror', (e) => errs.push(n + ' ' + e.message)); await k.route('**fonts.g**', (r) => r.abort());
  await k.addInitScript(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'dara', pin: '1234' }))); await k.goto(BASE + '/teams.html'); await k.waitForFunction(() => typeof S !== 'undefined' && !S.bootStale && S.me && S.me.id, null, { timeout: 20000 });
  await k.evaluate(() => { S.view = 'tasks'; render(); }); await k.waitForSelector('#gdPage'); await k.waitForFunction(() => S.gpt && pjT_().d); await k.waitForTimeout(600);
  const kbd = async (on) => { if (!kb) return; await k.evaluate(([h]) => { const v = window.visualViewport; Object.defineProperty(v, 'height', { value: innerHeight - h, configurable: true }); Object.defineProperty(v, 'offsetTop', { value: 0, configurable: true }); v.dispatchEvent(new Event('resize')); }, [on ? kb : 0]); await k.waitForTimeout(400); };
  const fit = (what) => k.evaluate((what) => { const s = document.getElementById('gdSheet'), v = window.visualViewport, H = v.height, r = s.getBoundingClientRect(), a = document.activeElement, ar = a && s.contains(a) ? a.getBoundingClientRect() : null, b = s.querySelector('.gdTopH .btn'), br = b && b.getBoundingClientRect(), hd = s.querySelector('.gdTopH'), hb = hd ? hd.getBoundingClientRect().bottom : 0, bad = [];
    if (r.top < -1 || r.bottom > H + 1 || r.left < -1 || r.right > innerWidth + 1) bad.push('sheet ' + [r.left, r.top, r.right, r.bottom].map(Math.round) + ' of ' + innerWidth + 'x' + H);
    if (ar && (ar.top < hb - 2 || ar.bottom > H + 1)) bad.push('box ' + Math.round(ar.top) + '-' + Math.round(ar.bottom) + ' head ' + Math.round(hb) + ' of ' + H); if (br && (br.top < 0 || br.bottom > H)) bad.push('button'); if (s.scrollWidth > s.clientWidth + 1) bad.push('sideways ' + s.scrollWidth + '>' + s.clientWidth); if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('page sideways');
    if (what.startsWith('new')) { const kd = [...s.querySelectorAll('.gdKinds button')]; if (kd.length !== 3 || kd.some((x) => { const q = x.getBoundingClientRect(); return q.top < r.top || q.bottom > H || q.height < 30 || !x.contains(document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)); })) bad.push('Project | Rock | List out of sight'); }
    return bad.length ? what + ': ' + bad.join('; ') : ''; }, what);
  const bad = [], add = async (w) => { const x = await fit(w); if (x) bad.push(x); }, pic = async (x) => process.env.GD_SHOTS && k.screenshot({ path: SHOTS + '/sw-' + n + '-' + x + '.png' });
  const ids = await k.evaluate(() => { const t = gdLive_()[0]; return { t: t && t.id, p: ((pjT_().d || {}).projects || [])[0].id }; });
  const boxes = [['quick', "gdOpenSheet_({k:'quick',text:'',to:'',due0:''},'gdQ')", ['#gdQ', '[data-ppickq="gdq"]']], ['new', "gdOpenSheet_({k:'newp',kind:'project',text:''},'gdPName')", ['#gdPName', '#gdPFirst']], ['newlist', "gdOpenSheet_({k:'newp',kind:'list',text:''},'gdPName')", ['#gdPName', '[data-ppickq="gdn"]']], ['issue', "gdOpenSheet_({k:'newi',text:''},'gdIIn')", ['#gdIIn']], ['edit', "gdOpenSheet_({k:'edit',key:'project|" + ids.p + "'})", ['#gdEName', '#gdENote']]].concat(ids.t ? [['task', "gdOpenSheet_({k:'task',id:'" + ids.t + "'})", ['[data-gdf="title"]', '[data-gdf="notes"]', '#gdSubIn', '[data-ppickq="gdt"]']]] : []).concat([['filter', "gdOpenSheet_({k:'filt'})", []], ['move', "gdOpenSheet_({k:'mv',key:'project|" + ids.p + "'})", []], ['top3', "gdOpenSheet_({k:'pick3'})", []]]);
  for (const [name, js, fields] of boxes) { await kbd(false); await k.evaluate((c) => { S.gd.sheet = null; (0, eval)(c); }, js); await k.waitForTimeout(250); await add(name); if (['quick', 'edit', 'move'].includes(name)) await pic(name);
    for (const f of fields) { if (!(await k.$('#gdSheet ' + f))) { bad.push(name + ' has no ' + f); continue; } await k.evaluate((f) => document.querySelector('#gdSheet ' + f).focus(), f); await kbd(true); await add(name + ' ' + f); if ((name === 'quick' && f === '#gdQ') || f === '#gdENote' || f === '#gdSubIn' || f.includes('gdq') || name === 'new') await pic(name + f.replace(/\W/g, '')); await k.evaluate(() => document.activeElement.blur()); await kbd(false); } }
  await k.evaluate((id) => { S.gd.sheet = null; gdGo_('projects', 'project|' + id); }, ids.p); await k.waitForTimeout(300); await k.evaluate(() => document.getElementById('gdAddIn').focus()); await kbd(true); const y = await k.evaluate(() => { const r = document.getElementById('gdAddIn').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(window.visualViewport.height)]; }); await pic('project'); if (y[1] > y[2]) bad.push('project page box ' + y);
  ok(n + ' ' + vw + '×' + vh + ': every box fits, with the keyboard up too', !bad.length, bad); await ctx.close(); }));
ok('no page errors', !errs.length, errs); await browser.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
