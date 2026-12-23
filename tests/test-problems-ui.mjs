/* Admin → 🩺 App problems on the page, and what a phone does when a save is turned away (Dec 2026) — the real api.js.
   A broken page tells the list what broke, never who; a 'busy' save asks again by itself; a habit that can't be saved says
   so and unticks; a queued save stays queued. Every name is made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('problems-ui');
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
  await page.addInitScript(([u, l]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-err-test', '1'); if (l) localStorage.setItem('gp-lang', l); }, [who, lang]);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForFunction(() => !S.bootStale && S.me && S.me.id, null, { timeout: 15000 });
  return page;
};
const until = async (f, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, 100)); } return false; };
{
  const p = await open('nel');
  busy = { saveGoals: 2 }; seen = [];
  const kept = await p.evaluate(() => new Promise(r => gpSaveGoals_(20, [{ text: 'Asked again', pct: 10 }], r)));
  ok('a save turned away twice asks again by itself and is kept', kept === true && seen.filter(x => x === 'saveGoals').length === 3 && mem.goals.some(g => g.items[0].text === 'Asked again'), seen.join());
  busy = { saveDaily: 99 };
  await p.evaluate(() => { S.view = 'week'; render(); });
  const hab = await p.evaluate(() => myHabits()[0].id);
  await p.evaluate((h) => toggleHabit(h), hab);
  const back = await until(() => p.evaluate((h) => !_habitQ.inFlight && !todayHabitMap()[h], hab), 15000);
  ok('a habit that can’t be saved unticks and says so', back && /didn’t save/.test(await p.evaluate(() => document.body.innerText)), String(back));
  busy = {}; await p.evaluate((h) => toggleHabit(h), hab);
  await until(() => (mem.dailyLogs || []).some(l => l.habits[hab]));
  ok('… and the next tap saves', (mem.dailyLogs || []).some(l => l.staffId === 'nel' && l.date === today && l.habits[hab] === true));
  busy = { saveGoals: 99 };
  await p.evaluate(() => { gpQueuePut_('goals:21', 'saveGoals', [S.auth.user, S.auth.pin, 21, [{ text: 'Waiting', pct: 0 }]]); gpQueueFlush(); });
  await until(() => busy.saveGoals <= 95, 12000); await p.waitForTimeout(300);
  ok('a queued save turned away stays queued', (await p.evaluate(() => gpQueueCount())) === 1);
  busy = {}; await p.evaluate(() => gpQueueFlush());
  ok('… and goes the next time', await until(() => p.evaluate(() => gpQueueCount() === 0)) && mem.goals.some(g => g.items[0].text === 'Waiting'));
  await p.evaluate(() => { setTimeout(function () { null.oops; }, 0); });
  ok('a page that breaks shows its message as before', await until(() => p.evaluate(() => /didn’t load properly/.test(document.body.innerText))));
  ok('… and the list hears what broke, with no name', await until(() => mem.appErrors && Object.keys(mem.appErrors.rows).length === 1) && !/nel|Nel/.test(JSON.stringify(mem.appErrors)), JSON.stringify(mem.appErrors));
  await p.context().close();
}
for (const lang of ['', 'km']) {
  if (lang) { mem.appErrors = { rows: { k1: { kind: 'server', msg: 'A very long problem message '.repeat(8), at: 'saveGoals', n: 3, first: today + 'T01:00:00Z', last: today + 'T02:00:00Z', who: ['a'] } } }; }
  const p = await open('cla', lang);
  await p.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); });
  await p.click('[data-adminsub="problems"]');
  await p.waitForSelector('#apList', { timeout: 8000 }).catch(() => {});
  ok((lang || 'en') + ': an admin opens the list', (await p.$$('[data-aprow]')).length === 1);
  ok((lang || 'en') + ': it fits a 320px phone', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (process.env.AP_SHOTS) await p.screenshot({ path: process.env.AP_SHOTS + '/problems-' + (lang || 'en') + '.png' });
  await p.click('[data-ap="fixed"]');
  ok((lang || 'en') + ': Fixed takes it off', await until(() => p.$('#apNone')) && Object.keys(mem.appErrors.rows).length === 0);
  await p.context().close();
}
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
