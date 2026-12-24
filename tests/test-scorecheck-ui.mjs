/* Admin → 🚦 Scorecard check: which ministries' numbers fill themselves in, which hold nothing yet and which have no tool; and
   Technical's jobs told apart, repair or project, with the Scorecard following. Real api.js; every name is made up. */
import { weekOf, weekYearOf } from './clock.mjs';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('scorecheck-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'dee', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }),
  mk({ id: 'gil', name: 'Gil Gp', username: 'gil', dept: 'Campus Leadership', ministry: 'Campus Director', gpRoles: ['director'], gpRole: 'director' }),
  mk({ id: 'nel', name: 'Nel Member', username: 'nel', leads: ['Youth Education|Sports'] }),
  mk({ id: 'cla', name: 'Cla Admin', username: 'cla', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international', isAdmin: true }),
  mk({ id: 'ada', name: 'Ada Min', username: 'ada', dept: 'Skills Training', ministry: 'Technical', isAdmin: true })
];
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(new Date());
let busy = {}, seen = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const q = JSON.parse(b || '{}'); seen.push(q.fn);
    if (busy[q.fn] > 0) { busy[q.fn]--; res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"ok":false,"err":"busy"}'); return; }
    const r = await api.default({ method: 'POST', json: async () => q, headers: new Map() }, {});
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
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

const browser = await chromium.launch(CHROMIUM);
const open = async (who, lang) => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  await page.route('**fonts.g**', (rt) => rt.abort());
  await page.addInitScript(([u, l]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-ops-test', '1'); if (l) localStorage.setItem('gp-lang', l); }, [who, lang]);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForFunction(() => !S.bootStale && S.me && S.me.id, null, { timeout: 15000 });
  return page;
};
const wkRow = (dept, ministry, metric, value, campus) => ({ campus: campus || 'siemreap', dept, ministry, metric, week: WEEK, year: YEAR, value, updated: new Date().toISOString(), by: 'tool:st' });
const YEAR = weekYearOf(new Date(today + 'T12:00:00')), WEEK = weekOf(new Date(today + 'T12:00:00'));
mem.entries = [wkRow('Skills Training', 'Technical', 'Projects Completed', 3), wkRow('Skills Training', 'Technical', 'Repairs Completed', 5), wkRow('Community Service', 'Cafe', 'Cups Sold', 90, 'poipet')];
mem.gpTasks = { lists: [{ id: 'tl', campus: 'siemreap', scope: 'ministry', dept: 'Skills Training', ministry: 'Technical', title: 'Technical', by: 'ada', at: '' }], tasks: [
  { id: 'tk1', listId: 'tl', title: 'Fix the tap', notes: '', due: '', time: '', created: new Date().toISOString(), by: 'nel', done: false, assignees: [], assignedAt: {}, status: 'open', order: 0, from: { id: 'nel', label: 'Sports' } },
  { id: 'tk2', listId: 'tl', title: 'Build a shelf', notes: '', due: '', time: '', created: new Date().toISOString(), by: 'ada', done: true, doneAt: new Date().toISOString(), assignees: [], assignedAt: {}, status: 'open', order: 1 }] };
{
  const p = await open('ada');
  await p.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); });
  await p.click('[data-adminsub="scorecheck"]'); await p.waitForSelector('[data-scgroup]', { timeout: 10000 });
  const row = (k) => p.$eval('[data-scrow="' + k + '"]', (e) => ({ g: e.closest('[data-scgroup]').dataset.scgroup, t: e.textContent }));
  const tech = await row('Skills Training|Technical'), sp = await row('Youth Education|Sports'), sry = await row('Community Service|Sry Noi');
  ok('Technical has some numbers coming in, by name', tech.g === 'tSome' && /2 of \d+/.test(tech.t) && /Coming in\s*Projects Completed · Repairs Completed/.test(tech.t), tech);
  ok('… and what its tool would count but holds nothing yet', /nothing entered in its tool in four weeks\s*[^💡]*Maintenance Checks Done/.test(tech.t));
  ok('Sports: its tool is there, and holds nothing yet', sp.g !== 'tAll' && /nothing entered in its tool in four weeks/.test(sp.t) && !/No tool fills this in yet/.test(sp.t), sp);
  ok('the SR Ministries point to their quarterly book', sry.g === 'tNone' && /quarterly book/.test(sry.t));
  ok('Campus Leadership’s own rows are left out', !(await p.$('[data-scrow^="Campus Leadership|"]')));
  ok('nothing runs off a small phone', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.click('[data-scrow="Youth Education|Sports"] summary');
  if (process.env.SC_SHOTS) await p.screenshot({ path: process.env.SC_SHOTS + '/scorecheck.png', fullPage: true });
  await p.click('[data-sccampus="poipet"]'); await p.waitForSelector('[data-scrow="Community Service|GP Education"]');
  ok('the other campus', (await row('Community Service|Cafe')).g === 'tSome');
  const asked = seen.length; await p.click('[data-sccampus="siemreap"]'); ok('nothing is asked of the server', seen.length === asked);
  await p.evaluate(() => { LANG = 'km'; render(); });
  ok('in Khmer', /កំពុងចូលមក/.test(await p.$eval('#main', (e) => e.textContent)));
  await p.evaluate(() => { LANG = 'en'; S.view = 'ministry'; S.mmBrowseDept = 'Skills Training'; S.mmBrowseMinistry = 'Technical'; S.mmTab = 'opsproj'; render(); });   // Technical opens on its Dashboard now: its Jobs are a tab
  /* Technical's jobs: a repair or a project */
  await p.waitForSelector('[data-opsproj="t:tk1"] .opsKind', { timeout: 10000 });
  ok('a job another ministry asked for reads as a repair, our own as a project', /Repair/.test(await p.$eval('[data-opsproj="t:tk1"] .opsKind', (e) => e.textContent)) && /Project/.test(await p.$eval('#opsDone .opsKind', (e) => e.textContent)));
  if (process.env.SC_SHOTS) await p.screenshot({ path: process.env.SC_SHOTS + '/technical.png', fullPage: true });
  await p.click('[data-opsproj="t:tk1"] .opsKind');
  await p.waitForFunction(() => /Project/.test(document.querySelector('[data-opsproj="t:tk1"] .opsKind').textContent), null, { timeout: 8000 });
  ok('… a tap changes it', mem['ops:siemreap'].kinds.tk1 === 'project');
  await p.click('#opsDone .opsKind'); await p.waitForFunction(() => /0 projects · 1 repairs/.test((document.getElementById('opsSplit') || {}).textContent || ''), null, { timeout: 8000 });
  const n = (m) => (mem.entries.find((r) => r.ministry === 'Technical' && r.metric === m && r.week === WEEK) || {}).value;
  ok('… and the scorecard follows at once', n('Repairs Completed') === 1 && n('Projects Completed') === undefined, [n('Repairs Completed'), n('Projects Completed')]);
}
await browser.close(); srv.close();
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
