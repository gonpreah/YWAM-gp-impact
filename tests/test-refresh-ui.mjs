/* A refresh stays on the page you are on (30 Dec 2026, Uriah): every app, a tab inside it, a person, how far down — and a fresh open, a link or signing in still go where they should. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('refresh-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
}
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'me', name: 'Sreilea Chan', username: 'sreilea', email: 's@e.com' }),
  mk({ id: 'mt', name: 'Mealea Sok', username: 'mealea', email: 'm@e.com', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 'd2', name: 'Dara Pen', username: 'dara', email: 'd@e.com', mentorId: 'me', mentorStatus: 'approved' }),
  mk({ id: 'nc', name: 'No Campus', username: 'nocampus', email: 'n@e.com', campus: '' }),
  mk({ id: 'sr1', name: 'Srey Noi Teacher', username: 'srn', email: 'sr1@e.com', ministry: 'Sry Noi' }),   // SR Ministries: not counted (Dec 2026)
  mk({ id: 'sr2', name: 'Ponlork Teacher', username: 'pon', email: 'sr2@e.com', ministry: 'Ponlork School' }),
  mk({ id: 'mn1', name: 'Mali Ministry', username: 'mali', email: 'mn1@e.com', staffType: 'ministry' }),   // ministry staff: off the base, not counted (Dec 2026)
  mk({ id: 'pp', name: 'Poipet Person', username: 'pp', email: 'p@e.com', campus: 'poipet' }),
  mk({ id: 'ap', name: 'Applicant Example', username: 'ap@e.com', email: 'ap@e.com', kind: 'applicant', dept: '', ministry: '' })
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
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
await new Promise(r => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

const day = n => { const d = new Date(Date.now() + 7 * 3600 * 1000 + n * 86400000); return d.toISOString().slice(0, 10); };
mem.staff[0].isAdmin = true; mem.staff[0].photo='x'; delete mem.staff[0].photo;
mem.trips = [{ id: 't1', staffId: 'd2', campus: 'siemreap', from: day(-2), to: day(3), type: 'personal', status: 'approved', created: day(-5) }];
mem.teamTrips = [{ id: 'tt1', candidateId: 'cdT', campus: 'siemreap', name: 'Grace Church Team', country: 'Australia', from: day(-1), to: day(5), size: 2, status: 'active', metrics: {} }];
mem.candidates = [{ id: 'cdT', type: 'team', campus: 'siemreap', name: 'Pat Leader', stage: 'arrived', portal: { form: { answers: { teamName: 'Grace Church Team', leaderName: 'Pat Leader' } }, members: [{ id: 'm1', name: 'Mia Member', sex: 'f' }], docs: [] }, log: [] }];
mem['tphotos:cdT'] = { photos: { leader: { data: 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', at: day(-3) } } };
mem['hosp:siemreap'] = { buildings: [{ id: 'b1', name: 'House' }], rooms: [
  { id: 'r1', buildingId: 'b1', name: 'Room 1', style: 'mixed', notes: '', beds: 'ABCDEFGHIJ'.split('').map((l, i) => ({ id: 'bd' + l, label: l, out: i >= 8 })) }   // 8 beds in use, 2 out
], bookings: [
  { id: 'kT', category: 'team', name: 'Grace Church Team', from: day(-1), to: day(5), count: 2, males: 0, females: 2, bedIds: [], tripId: 'tt1' },
  { id: 'kS', category: 'student', name: 'DTS student', from: day(-10), to: '', permanent: true, count: 1, people: [{ name: 'Sokha Student', sex: 'm' }], bedIds: [] },
  { id: 'kV', category: 'volunteer', name: 'Volunteer Example', from: day(0), to: day(2), count: 2, bedIds: [] },
  { id: 'kP', category: 'speaker', name: 'Pastor Example', from: day(-1), to: day(1), count: 1, bedIds: [] },
  { id: 'kOld', category: 'guest', name: 'Old Guest', from: day(-6), to: day(0), count: 1, bedIds: [] },
  { id: 'kNext', category: 'guest', name: 'Future Guest', from: day(2), to: day(4), count: 1, bedIds: [] }
] };

const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); }, { u: user });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(500);
  return { ctx, page };
}
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };



const settle = async (page) => { await page.waitForFunction(() => typeof S !== 'undefined' && S.me && S.me.id && !S.bootStale, null, { timeout: 15000 }); await page.waitForTimeout(900); };
const SHEETS = ['evqr', 'asktech', 'portal', 'portalapp'];
{ const { ctx, page } = await open('sreilea'); const ids = (await page.evaluate(() => gpFindPages_().map((p) => p.id).filter((id) => id.indexOf('tab:') && !QA_SKIP[id]))).filter((x) => SHEETS.indexOf(x) < 0); await ctx.close();
  const bad = [], q = ids.slice();
  const work = async () => { const { ctx, page } = await open('sreilea'); const look = () => page.evaluate(() => { const m = document.getElementById('main'), t = m.innerText; return { v: S.view, load: /Loading…|Couldn’t load|Connection problem/.test(t), n: t.replace(/\s+/g, ' ').length, h: (m.querySelector('.pgT') || {}).textContent || '' }; });
    for (;;) { const id = q.shift(); if (!id) break;
      await page.evaluate(() => { S.view = 'week'; S.qaCat = null; render(); }); await page.evaluate((x) => gpFindPages_().find((p) => p.id === x).go(), id); await page.waitForTimeout(1000); const a = await look();
      await page.reload(); await settle(page); let b = await look(); if (b.load && !a.load) { await page.waitForTimeout(1500); b = await look(); }
      if (a.v !== b.v || a.h !== b.h || (b.load && !a.load) || b.n < a.n * 0.7) bad.push(id + ' ' + JSON.stringify([a, b])); }
    await ctx.close(); };
  await Promise.all([work(), work(), work(), work()]);
  ok('every app is still there after a refresh, and loaded (' + ids.length + ')', !bad.length, bad.join('\n   ')); }
{ const { ctx, page } = await open('sreilea'); const re = async () => { await page.reload(); await settle(page); };
  await page.evaluate(() => { S.view = 'week'; render(); window.scrollTo(0, 240); }); await page.waitForTimeout(200); const y = await page.evaluate(() => scrollY); await re(); await page.waitForTimeout(500); ok('how far down, too', Math.abs((await page.evaluate(() => scrollY)) - y) < 30 && y > 100, y + ' → ' + await page.evaluate(() => scrollY));
  await page.evaluate(() => { S.view = 'ministry'; render(); }); await page.waitForTimeout(500); const k = await page.evaluate(() => { const b = [...document.querySelectorAll('#main .mmTabs [data-mmtab], #main .mmTabs [data-cafetab]')].pop(); b.click(); return b.textContent.trim(); }); await page.waitForTimeout(400); await re();
  ok('a ministry’s tab', await page.evaluate((k) => S.view === 'ministry' && [...document.querySelectorAll('#main .mmTabs .on')].some((e) => e.textContent.trim() === k), k), k);
  await page.evaluate(() => { S.view = 'team'; render(); }); await page.waitForTimeout(300); await page.click('#main [data-person]'); await page.waitForTimeout(700); const who = await page.$eval('#main', (e) => e.innerText.slice(0, 60)); await re(); await page.waitForTimeout(700); ok('a teammate’s page', (await page.$eval('#main', (e) => e.innerText.slice(0, 60))) === who, who);
  await page.evaluate(() => { S.person = null; S.view = 'mentor'; render(); }); await page.click('[data-mentee="d2"]'); await page.waitForSelector('#pipMentee'); await re(); await page.waitForSelector('#pipMentee', { timeout: 4000 }).catch(() => {}); ok('the page of someone I mentor', await page.evaluate(() => S.view === 'mentor' && S.mentee && S.mentee.id === 'd2'));
  await page.evaluate(() => { S.mentee = null; S.view = 'ministry'; S.mmBrowseDept = 'Campus Leadership'; S.lwTab = 'board'; S.leadTab = 'meet'; lmT_().sec = 'headlines'; render(); }); await page.waitForTimeout(400); await re(); ok('the part of the leadership meeting', await page.evaluate(() => S.view === 'ministry' && S.lwTab === 'board' && lmT_().sec === 'headlines'));
  await page.evaluate(() => { S.person = null; S.view = 'admin'; S.adminSub = 'mentors'; render(); }); await page.waitForTimeout(500); await re(); ok('a tool inside Admin', await page.evaluate(() => S.view === 'admin' && S.adminSub === 'mentors'));
  { const subs = await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); return [...document.querySelectorAll('#main [data-adminsub]')].map((b) => b.dataset.adminsub).filter((x, i, l) => l.indexOf(x) === i); }), bad = [];
    for (const x of subs) { await page.evaluate((x) => { S.view = 'admin'; S.adminSub = 'home'; render(); document.querySelector('#main [data-adminsub="' + x + '"]').click(); }, x); await page.waitForTimeout(450); const a = await page.evaluate(() => [S.view, S.adminSub, /Loading…/.test(document.getElementById('main').innerText)]); await re(); const b = await page.evaluate(() => [S.view, S.adminSub, /Loading…/.test(document.getElementById('main').innerText)]); if (a.join() !== b.join() && !(a[2] && !b[2] && a[0] === b[0])) bad.push(x + ' ' + a + ' / ' + b); }
    ok('… every one of them (' + subs.length + ')', subs.length > 10 && !bad.length, bad.join(' | ')); }
  await page.evaluate(() => { S.view = 'finance'; S.mfTab = 'budget'; render(); }); await page.waitForTimeout(400); await page.evaluate(() => { gpReloadForUpdate_(); }); await page.waitForTimeout(1500); await settle(page); ok('the reload that brings a new version stays too', await page.evaluate(() => S.view === 'finance' && S.mfTab === 'budget'));
  await page.goto(BASE + '/teams.html'); await settle(page); ok('coming in by the address starts on My Home', (await page.evaluate(() => S.view)) === 'week');
  await page.evaluate(() => { S.view = 'finance'; render(); }); await page.goto(BASE + '/teams.html?view=mentor'); await settle(page); ok('a link goes where it says', (await page.evaluate(() => S.view)) === 'mentor');
  await page.evaluate(() => { S.view = 'finance'; render(); gpHereSave_(); const o = JSON.parse(sessionStorage.getItem('gp-here')); window.addEventListener('pagehide', () => sessionStorage.setItem('gp-here', JSON.stringify({ ...o, u: 'someoneelse' }))); }); await re(); ok('never someone else’s place', (await page.evaluate(() => S.view)) === 'week' || (await page.evaluate(() => S.view)) === 'mentor');
  await ctx.close(); }
{ const { ctx, page } = await open('sreilea'); await page.evaluate(() => { S.view = 'leave'; render(); }); const n = await ctx.newPage(); await n.goto(BASE + '/teams.html'); await settle(n); ok('the app opened again starts on My Home', (await n.evaluate(() => S.view)) === 'week'); await ctx.close(); }
ok('no script errors', !errors.length, [...new Set(errors)].slice(0, 4).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed'); await browser.close(); srv.close(); process.exit(fail ? 1 : 0);
