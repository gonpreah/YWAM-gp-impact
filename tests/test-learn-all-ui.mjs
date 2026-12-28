/* The first rock for everyone, on the page (Dec 2026, Uriah): made by itself when the app opens, what was already done ticked, Show me
   and the tick in GP Tasks for someone without the Projects page; a second open makes nothing more. Real api.js; made-up names. */
import { pinAll } from './clock.mjs';
await pinAll('2026-12-23');
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
const TMP = tmpDir('learn-all-ui');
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
  mk({ id: 'lee', name: 'Lee Long', username: 'lee', created: '2026-01-05T03:00:00Z', dashLayout: { apps: [] }, libRead: { 'atomic-habits': '2026-11-01' } }),
  mk({ id: 'pia', name: 'Pia Plain', username: 'pia', campus: 'poipet', created: '2026-01-05T03:00:00Z' })
];

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const q = JSON.parse(b || '{}');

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
const open = async (who, flag) => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 800 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.route('**fonts.g**', (rt) => rt.abort());
  await page.addInitScript(([u, f]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); if (f) localStorage.setItem('gp-learn-test', '1'); }, [who, flag]);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForFunction(() => !S.bootStale && S.me && S.me.id, null, { timeout: 15000 });
  page._errs = errs; return page;
};
const mine = (id) => ((mem.gpTasks || {}).tasks || []).filter((t) => t.learn && t.by === id);
let p = await open('pia', false); await p.waitForTimeout(2500);
ok('a test browser without the flag makes nothing', !mine('pia').length); await p.context().close();
p = await open('lee', true);
await p.waitForFunction(() => S.learnG && S.learnG.made, null, { timeout: 15000 }).catch(() => {});
ok('opening the app makes the rock', mine('lee').length === 27 && mem.rocks.rocks.some((r) => r.id === 'rk_learn_lee'), mine('lee').length);
ok('what was already done is ticked', mine('lee').filter((t) => t.done).map((t) => t.learn).sort().join() === 'book,home', mine('lee').filter((t) => t.done).map((t) => t.learn));
ok('the page has the tasks and says so', await p.evaluate(() => !!(S.gpt && S.gpt.tasks.some((t) => t.learn)) && S.learnG.of === 27));
ok('the rock is on the phone', await p.evaluate(() => rocksAll_().some((r) => r.learn && r.owner === S.me.id)));
await p.evaluate(() => { S.view = 'tasks'; S.gptPageScope = null; S.gptList = S.gpt.tasks.filter((t) => t.learn)[0].listId; render(); });
const tg = mine('lee').find((t) => t.learn === 'goals');
await p.evaluate((id) => { S.gptOpen = id; render(); }, tg.id);
await p.waitForSelector('[data-learn="show|goals"]', { timeout: 8000 }).catch(() => {});
ok('an open step has Show me', (await p.locator('[data-learn="show|goals"]').count()) === 1);
await p.evaluate(() => document.querySelector('[data-learn="show|goals"]').click()); await p.waitForTimeout(900);
ok('Show me takes them to the place', await p.evaluate(() => !!S.learn && S.learn.key === 'goals' && S.view !== 'tasks'), await p.evaluate(() => [S.view, S.learn]));
await p.evaluate(() => learnTick_()); await p.waitForTimeout(900);
ok('then back to its own list in GP Tasks to tick it', await p.evaluate((id) => S.view === 'tasks' && !!document.querySelector('[data-gptdone="' + id + '"]'), tg.id), await p.evaluate(() => S.view));
await p.evaluate(() => { if (typeof learnStop_ === 'function') learnStop_(); });
const t0 = mine('lee').filter((t) => !t.done)[0];
await p.evaluate((id) => { const b = document.querySelector('[data-gptdone="' + id + '"]'); if (b) b.click(); }, t0.id);
await p.waitForFunction((id) => { const t = S.gpt.tasks.find((x) => x.id === id); return t && t.done; }, t0.id, { timeout: 8000 }).catch(() => {});
ok('they tick one themselves', mine('lee').find((t) => t.id === t0.id).done === true);
ok('no script errors', !p._errs.length, p._errs); await p.context().close();
p = await open('lee', true); await p.waitForTimeout(2500);
ok('a second open makes nothing more', mine('lee').length === 27 && mem.rocks.rocks.filter((r) => r.id === 'rk_learn_lee').length === 1); await p.context().close();
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
