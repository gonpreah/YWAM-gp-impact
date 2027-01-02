/* The Beta page (59-beta.js): every part's Open opens it, and the page reads simply - against the real api.js.
   Jan 2027 (Andrew): "When you click open, sometimes or most times it doesn't even open ... make the usability of it easier and cleaner."
   Every name is made up. BP_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import { pinAll } from './clock.mjs';
/* one fixed moment (a Friday in Cambodia, mid-November): on the real clock, 28-31 December are week 1 of the next year, where there is
   no "last week" to compare with and this week's goals start empty (Dec 2026). */
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-20T10:00:00+07:00');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('beta-page');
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
mem.rocks = { seeded: 'test', rocks: [] };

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
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, beta) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', (rt) => rt.abort());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-beta-view', a.beta ? '1' : '0'); }, { u: user, beta: !!beta });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}
const SHOT = process.env.BP_SHOTS || '';
/* a tap by a finger that drifts a little, as a thumb does */
async function tap(page, cdp, sel, drift) {
  let r = null;   // the page may redraw itself between finding the button and measuring it
  for (let i = 0; i < 20 && !r; i++) { const b = await page.$(sel); if (b) { await b.evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(80); r = await b.boundingBox(); } if (!r) await page.waitForTimeout(100); }
  const x = r.x + r.width / 2, y = r.y + r.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  if (drift) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - drift, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const SHEETS = { mediastory: '#mdStory', recap: '#recapRoot', chat: 'body.chtOn' };
const first = await open('cla', true);
const list = await first.page.evaluate(() => ({ c: Object.keys(BETA_C), g: Object.keys(BETA_GO), bad: Object.keys(BETA_C).filter((f) => !BETA_GO[f] || !BETA_GO[f].s.km || !BETA_GROUPS.some((g) => g[0] === BETA_GO[f].g)) }));
await first.ctx.close();
ok('every part in beta has its line, its heading and its way to open', list.bad.length === 0 && list.g.length === list.c.length, list);

async function openAll(who, k) {
  const { ctx, page } = await open(who, who === 'cla'), cdp = await ctx.newCDPSession(page), out = [];
  for (const f of list.c.filter((_, i) => i % 4 === k)) {
    await page.evaluate((w) => {
      const r = document.getElementById('recapX'); if (r) r.click(); if (document.body.classList.contains('chtOn')) chtClose_(); const c = document.getElementById('callEnd'); if (c) c.click(); const cr = document.getElementById('callRoot'); if (cr) cr.innerHTML = '';
      const m = document.getElementById('mdStory'); if (m) location.hash = '';
      localStorage.setItem('gp-beta-view', w === 'cla' ? '1' : '0'); S.btFold = { ok: true }; S.voiceOn = true; S.staffDebt = { report: true, found: true, total: 12, asOf: '2026-11-01' }; S.view = 'beta'; render();
    }, who);
    const sel = '[data-betago="' + f + '"]';
    if (!(await page.$(sel))) { out.push([f, 'none']); continue; }
    const e0 = errors.length;
    if (f === 'shareteams') {
      const went = page.waitForURL(/portal\.html\?share=1/, { timeout: 15000 }).then(() => 'ok', () => 'no portal');
      await tap(page, cdp, sel, 6); out.push([f, await went]);
      await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(400); continue;
    }
    await tap(page, cdp, sel, 6);
    let st = '';
    for (let i = 0; i < 45 && st !== 'ok'; i++) {
      await page.waitForTimeout(150);
      st = await page.evaluate((a) => {
        if (a.sheet) return document.querySelector(a.sheet) ? 'ok' : 'no sheet';
        if (S.view === 'beta') return a.f === 'call' ? 'ok' : 'still on Beta';
        const want = BETA_GO[a.f].see;
        if (!want) return document.getElementById('main').innerText.trim().length > 40 ? 'ok' : 'empty';
        return document.querySelector('.betaLit') ? 'ok' : 'not lit: ' + want + ' on ' + S.view;
      }, { f, sheet: SHEETS[f] || '' });
    }
    if (errors.length > e0) st = errors.slice(e0).join(' ');
    out.push([f, st]);
    if (SHOT && who === 'ada') await page.screenshot({ path: SHOT + '/open-' + f + '.png' });
    if (f === 'mediastory') { await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(400); }
  }
  await ctx.close(); return out;
}
for (const who of ['cla', 'ada', 'dee']) {
  const res = await Promise.all([0, 1, 2, 3].map((k) => openAll(who, k)));
  const all = [].concat(...res), bad = all.filter((x) => x[1] !== 'ok' && !(x[0] === 'motion' && x[1] === 'none') && !(who === 'dee' && /^(autonums|shareteams)$/.test(x[0]) && x[1] === 'none'));
  ok('Open opens every part (' + (who === 'cla' ? 'an admin in Campus Leadership' : who === 'ada' ? 'an admin in a ministry, the beta view off at first' : 'Campus Leadership, not an admin') + '): ' + (all.length - bad.length) + ' of ' + all.length, bad.length === 0, bad);
}
{
  const { ctx, page } = await open('ada', true), cdp = await ctx.newCDPSession(page);
  const beta = () => page.evaluate(() => { S.view = 'beta'; render(); });
  /* the page redraws while the finger is down (fresh data landing): the tap still opens */
  await beta(); await page.evaluate(() => document.querySelector('[data-betago="yeargoals"]').scrollIntoView({ block: 'center' })); await page.waitForTimeout(100);
  const q = await (await page.$('[data-betago="yeargoals"]')).boundingBox();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q.x + 60, y: q.y + 20 }] });
  await page.evaluate(() => render());
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(700);
  ok('a redraw under the finger doesn’t lose the tap', await page.evaluate(() => S.view) === 'yeargoals');
  await beta(); await tap(page, cdp, '[data-betago="yeargoals"]', 30); await page.waitForTimeout(300);
  await beta(); await tap(page, cdp, '[data-betago="yeargoals"]', 0); await page.waitForTimeout(400);
  ok('a tap after a slide still opens (it was swallowed)', await page.evaluate(() => S.view) === 'yeargoals');
  await page.click('#betaBarSee'); await page.waitForTimeout(200);
  ok('on the page itself the switch says it, not a bar as well', !(await page.$('#betaBar')) && !!(await page.$('#betaViewBtn')));
  ok('the bar on top goes back to the list', await page.evaluate(() => S.view) === 'beta');
  ok('one row a part, no Approve or Reject in sight until ⋯', (await page.$$('#betaList [data-betarel]')).length === 0 && (await page.$$('[data-betagroup]')).length === 4);
  if (SHOT) await page.screenshot({ path: SHOT + '/beta.png', fullPage: true });
  await page.evaluate(() => { S.btFold = { ok: true }; render(); }); await page.click('[data-betamore="recap"]');
  ok('⋯ says more and asks whether everyone should have it', /year’s story/.test(await page.textContent('[data-betarow="recap"] .betaBody')) && !!(await page.$('[data-betarel="recap|1"]')) && !!(await page.$('[data-betareject="recap"]')));
  if (SHOT) { await page.evaluate(() => document.querySelector('[data-betarow="recap"]').scrollIntoView({ block: 'center' })); await page.screenshot({ path: SHOT + '/beta-more.png' }); }
  await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(() => { LANG = 'km'; document.documentElement.setAttribute('data-theme', 'dark'); render(); window.scrollTo(0, 0); });
  ok('320px, Khmer: it fits', (await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0);
  if (SHOT) await page.screenshot({ path: SHOT + '/beta-km.png' });
  await ctx.close();
}
{
  /* Campus Leadership opens and tries; only admins change (2 Jan 2027, Andrew) */
  const { ctx, page } = await open('dee');
  await page.evaluate(() => lsDel('gp-beta-view'));
  ok('a leader’s own app is as it was until they open something or switch the beta view on', await page.evaluate(() => S.beta.tester && !betaViewOn_() && !document.getElementById('betaBar')));
  await page.click('#menuBtn'); await page.click('.drawerBetaGo'); await page.waitForSelector('#betaList');
  await page.evaluate(() => { S.btFold = { ok: true, no: true }; S.btOpen = 'wins'; render(); });
  ok('a leader has Beta in ☰, with Open on each part', (await page.$$('[data-betago]')).length > 20 && !!(await page.$('[data-betarow="wins"] .betaBody')));
  ok('… a part they have no way into says why, with no dead Open', /ask an admin for access/.test(await page.textContent('[data-betarow="shareteams"]')) && !(await page.$('[data-betago="shareteams"]')));
  if (SHOT) await page.screenshot({ path: SHOT + '/beta-leader.png', fullPage: true });
  ok('… and no Approve, Reject, Back to beta or Bring it back', !(await page.$('[data-betarel], [data-betareject], [data-betaback]')) && /Admins decide/.test(await page.textContent('#main')));
  await ctx.close();
  const was = JSON.stringify(mem.beta || null), no = async (fn, v) => !(await call(fn, 'dee', '1234', 'wins', v)).ok;
  ok('… the server refuses them too', await no('betaRelease', true) && await no('betaRemove', true) && await no('betaRemove', false) && JSON.stringify(mem.beta || null) === was);
}
{
  /* the Calendar is a page of its own (2 Jan 2027, Andrew) */
  for (const beta of [false, true]) {
    const { ctx, page } = await open('nel', beta);
    await page.click('#menuBtn'); await page.waitForSelector('[data-menu-item="caltasks"]');
    ok('☰ has Calendar and GP Tasks, two items', /^\s*Calendar/.test(await page.textContent('[data-menu-item="caltasks"]')) && /GP Tasks/.test(await page.textContent('[data-menu-item="mytasks"]')));
    const today = await page.evaluate(() => todayStr());
    await page.click('[data-menu-item="caltasks"]'); await page.waitForSelector('#calTaskSw', { timeout: 8000 });
    await page.evaluate((d) => { S.gpt = { lists: [{ id: 'L1', scope: 'personal', ownerId: S.me.id, title: 'Inbox', members: [] }], tasks: [{ id: 't1', listId: 'L1', title: 'Order milk', due: d, assignees: [], status: 'open', subs: [] }] }; render(); }, today);
    const txt = () => page.textContent('#main');
    ok('the Calendar is only the calendar: no Inbox, Projects or Issues', /Calendar/.test(await page.textContent('.ctHead, .pgTop')) && !(await page.$('#gdTabs')) && !(await page.$('#pjSeg')) && !(await page.$('[data-cttab]')) && !(await page.$('#g4Seg')));
    ok('… with the tasks that are due on it', /Order milk/.test(await txt()) && await page.$eval('#calTaskSw', (b) => b.getAttribute('aria-checked')) === 'true');
    if (SHOT && !beta) await page.screenshot({ path: SHOT + '/cal-on.png' });
    await page.click('#calTaskSw'); await page.waitForTimeout(150);
    ok('… one switch takes them off, and it is remembered', !/Order milk/.test(await txt()) && await page.$eval('#calTaskSw', (b) => b.getAttribute('aria-checked')) === 'false' && /task/.test(await page.evaluate(() => localStorage.getItem('gp-cal-hide'))));
    await page.click('#calTaskSw'); await page.waitForTimeout(150);
    ok('… and back on', /Order milk/.test(await txt()));
    await page.click('#menuBtn'); await page.click('[data-menu-item="mytasks"]'); await page.waitForTimeout(500);
    ok('☰ → GP Tasks is the tasks', await page.evaluate(() => S.view) === 'tasks' && !(await page.$('.gcGrid')));
    await ctx.close();
  }
}
ok('no page errors', errors.length === 0, errors.slice(0, 4));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
