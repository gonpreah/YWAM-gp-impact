/* "You have a new notification" and Report an app problem (30 Dec 2026, Andrew), against the real api.js: the pop-up shows what people sent, once, never
   the app's own nudges; the sheet sends what is wrong with a screenshot to the admins, who mark it fixed, and the sender hears. Made-up names. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('popup-ui');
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

const SHOTS = process.env.POP_SHOTS || ''; const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: SHOTS + '/' + n + '.png' }); } };
const b = await chromium.launch({ executablePath: CHROMIUM, headless: true }), errors = [];
const open = async (u, flags) => { const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 }); await c.addInitScript(([u, f]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-install-dismissed', '1'); f.forEach((k) => localStorage.setItem(k, '1')); }, [u, flags || []]); const p = await c.newPage(); p.on('pageerror', (e) => errors.push(u + ': ' + e.message)); p.on('dialog', (d) => d.accept()); await p.goto(BASE + '/teams.html'); await p.waitForFunction(() => window.S && S.me && !S.bootStale && !S.booting); await p.waitForTimeout(500); return p; };

console.log('=== the pop-up ===');
mem.staff.find((x) => x.id === 'nel').mentorId = 'dee'; mem.staff.find((x) => x.id === 'nel').mentorStatus = 'approved'; mem.staff.find((x) => x.id === 'gil').mentorId = 'nel'; mem.staff.find((x) => x.id === 'gil').mentorStatus = 'pending';
let r = await call('requestOneOnOne', 'dee', '1234', 'nel', 'How are you doing?'); ok('a 1-on-1 is asked for', r.ok, r);
let p = await open('nel', ['gp-pop-test']); await p.waitForSelector('#gpPop.on', { timeout: 8000 }); await p.waitForTimeout(400); await shot(p, 'pop');
let tx = await p.innerText('#gpPop'); ok('it says how many are new', /You have 2 new notifications/.test(tx), tx);
const box = await p.evaluate(() => { const r = document.getElementById('gpPop').getBoundingClientRect(), c = getComputedStyle(document.getElementById('gpPop')); return { h: r.height, w: r.width, top: r.top, vw: innerWidth, slow: parseFloat(c.transitionDuration) }; });
ok('small, at the top, and slow', box.h <= 46 && box.w <= 332 && box.w < box.vw - 30 && box.top < 20 && box.slow >= 0.8, box);
ok('the app’s own nudges are not counted', !/email|numbers|check-in is due/i.test(tx));
await p.click('#gpPopGo'); await p.waitForTimeout(1100); await shot(p, 'bell'); ok('Open shows the notifications', /1-on-1/.test(await p.innerText('#notifRoot')) && !(await p.$('#gpPop')));
await p.click('#notifCloseBtn'); await p.evaluate(() => { S.popMs = 50; render(); }); await p.waitForTimeout(700); ok('the same ones do not come again', !(await p.$('#gpPop')));
const list = (await call('getGpTasks', 'dee', '1234')).lists.find((l) => l.canEdit).id; r = await call('saveGpTask', 'dee', '1234', { listId: list, title: 'Bring the keys', assignees: ['nel'] }); ok('a task is given', r.ok, r.err);
ok('one card in half an hour at most: what is new waits in the bell', await p.evaluate(() => GP_POP_GAP === 30 * 60000 && Number(localStorage.getItem('gp-pop-at')) > 0 && gpPopNew_().length === 0));
await p.evaluate(() => { S.popGap = 0; S.bellMs = 0; document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForSelector('#gpPop.on', { timeout: 6000 }).catch(() => {});
ok('back in the app, something new since: it is asked for and shown', /Bring the keys/.test(await p.innerText('#gpPop').catch(() => '')) && seen.includes('getBell'), await p.innerText('#gpPop').catch(() => 'none'));
await shot(p, 'one'); await p.click('#gpPopNo'); await p.waitForTimeout(1100); ok('Later puts it away', !(await p.$('#gpPop')));
await p.mouse.move(5, 600);   // a mouse left over it holds it
await p.evaluate(() => { S.popStay = GP_POP_STAY; localStorage.removeItem('gp-banner-seen'); gpPopShow_(); }); await p.waitForTimeout(1500);
ok('it stays long enough to read', !!(await p.$('#gpPop')) && await p.evaluate(() => GP_POP_STAY === 4500));
await p.waitForTimeout(4300); ok('… and goes by itself after a few seconds, still in the bell', !(await p.$('#gpPop')) && await p.evaluate(() => visibleNotifItems_().some((x) => x.ask)));
await p.evaluate(() => { delete S.popStay; });
await call('saveGpTask', 'dee', '1234', { listId: list, title: 'Lock the gate', assignees: ['nel'] }); await p.evaluate(() => { S.view = 'tasks'; render(); }); await p.waitForTimeout(500);
await p.evaluate(() => { const i = document.createElement('input'); i.id = 'zz'; document.body.appendChild(i); i.focus(); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(1500); ok('never while someone is typing', !(await p.$('#gpPop'))); await p.context().close();

console.log('=== report an app problem ===');
p = await open('nel'); await p.click('#menuBtn'); await p.waitForTimeout(300); ok('☰ has it, for everyone', /Report an app problem/.test(await p.innerText('[data-menu-item="appfix"]'))); await p.click('[data-menu-item="appfix"]'); await p.waitForSelector('#atSheet');
ok('a form of its own: nothing of Technical in it', /Something wrong in the app/.test(await p.innerText('#atSheet')) && !/Technical/.test(await p.innerText('#atSheet')) && !(await p.$('#atWhere')));
await p.fill('#atWhat', 'The Save button does nothing'); await p.fill('#atMore', 'I was adding a task'); const png = await p.screenshot({ type: 'jpeg', quality: 60 }); await p.setInputFiles('#atPhoto', { name: 's.jpg', mimeType: 'image/jpeg', buffer: png }); await p.waitForSelector('#atShot'); await shot(p, 'report');

await p.click('#atSend'); await p.waitForSelector('#atSent'); const rep = mem.appReports.list[0]; ok('kept with where and what phone, and the picture apart', rep.what === 'The Save button does nothing' && rep.by === 'nel' && /week/.test(rep.page) && /iPhone/.test(rep.phone) && rep.photo && !!mem['appRepPh:' + rep.id], rep); await p.context().close();
p = await open('nel'); await p.$eval('[data-qago="asktech"], [data-qa="asktech"] button', (b) => b.click()).catch(() => {}); await p.evaluate(() => { if (!S.at) tdAskTechOpen_(); }); ok('Ask Technical is only about the base', /Ask Technical/.test(await p.innerText('#atSheet')) && !!(await p.$('#atWhere')) && !/app/i.test(await p.innerText('#atSheet'))); await p.context().close();
ok('only an admin reads the list; a picture is the admins’ and the sender’s', (await call('appReports', 'nel', '1234')).err === 'not_authorized' && (await call('appReportPhoto', 'dee', '1234', rep.id)).ok === false && (await call('appReportPhoto', 'nel', '1234', rep.id)).ok);
ok('empty, or not a picture: refused', (await call('appReport', 'nel', '1234', { what: ' ' })).err === 'no_what' && (await call('appReport', 'nel', '1234', { what: 'x', photo: 'abc' })).err === 'bad_photo'); ok('nobody else is told', !(await call('getBell', 'dee', '1234')).appRep.open);
let a = await open('cla', ['gp-pop-test']); await a.waitForSelector('#gpPop.on'); ok('an admin gets the pop-up', /Nel reported a problem/.test(await a.innerText('#gpPop'))); await a.click('#gpPopGo'); await a.click('#notifRoot [data-goapprob]'); await a.waitForSelector('[data-aprep]'); await a.click('[data-apr^="pic"]'); await a.waitForSelector('.apRep .atShot'); await shot(a, 'admin');
ok('Admin → App problems: who, where, what', /The Save button does nothing/.test(await a.innerText('.apRep')) && /Nel Member/.test(await a.innerText('.apRep')));
await a.evaluate(() => { window.__c = ''; gpCopyText_ = (t) => { window.__c = t; }; }); await a.click('[data-apr^="copy"]'); ok('Copy for Claude', /Problem in the YWAM GP app[\s\S]*Save button[\s\S]*iPhone/.test(await a.evaluate(() => window.__c)));
await a.fill('[data-apnote]', 'Pull down to refresh'); await a.click('[data-apr^="fixed"]'); await a.waitForSelector('#apRepNone'); ok('Fixed, with a word back', mem.appReports.list[0].st === 'fixed' && mem.appReports.list[0].note === 'Pull down to refresh'); await a.context().close();
p = await open('nel', ['gp-pop-test']); await p.waitForSelector('#gpPop.on'); await p.click('#gpPopGo'); ok('the sender hears that it is fixed', /Fixed in the app: The Save button does nothing — Pull down to refresh/.test(await p.innerText('#notifRoot'))); await p.context().close();
ok('no page errors', !errors.length, errors);
await b.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
