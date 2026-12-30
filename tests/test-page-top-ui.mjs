/* One top for every page (30 Dec 2026, Uriah): a round back, the app's icon and the title, the same on every app opened from My Home or ☰, and the back goes home, to where My Home was. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('page-top-ui');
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
  mk({ id: 'd2', name: 'Dara Pen', username: 'dara', email: 'd@e.com' }),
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



const list = async (page) => page.evaluate(() => gpFindPages_().map((p) => p.id).filter((id) => id.indexOf('tab:') && !QA_SKIP[id]));
const SHEETS = ['evqr', 'asktech', 'appfix', 'portal', 'portalapp'];   // these open a sheet, or another app
{ const { ctx, page } = await open('sreilea'); const ids = await list(page); await ctx.close();
  ok('the apps to look at', ids.length > 25, String(ids.length));
  const bad = [], stuck = [], q = ids.filter((x) => SHEETS.indexOf(x) < 0);
  const work = async (small) => { const { ctx, page } = await open('sreilea', { small });
    for (;;) { const id = q.shift(); if (!id) break;
      await page.evaluate(() => { S.view = 'week'; S.qaCat = null; render(); }); await page.evaluate((x) => gpFindPages_().find((p) => p.id === x).go(), id); await page.waitForTimeout(700);
      const r = await page.evaluate(() => { const t = document.querySelector('#main .pgTop'), b = t && t.querySelector('.pgB'), h = t && t.querySelector('.pgT'), i = t && t.querySelector('.pgIc'), x = (e) => Math.round(e.getBoundingClientRect().left); return !t ? 'no top' : !b || !h || !i ? 'missing part ' + !!b + !!h + !!i : !(x(b) < x(i) && x(i) < x(h)) ? 'order' : !b.getAttribute('aria-label') ? 'no name' : b.getBoundingClientRect().height < 40 ? 'small' : document.documentElement.scrollWidth > innerWidth + 1 ? 'wide' : ''; });
      if (r) bad.push(id + ': ' + r); else { await page.click('#main .pgTop .pgB'); await page.waitForTimeout(150); const v = await page.evaluate(() => S.view); if (['week', 'ministry', 'tests', 'profile'].indexOf(v) < 0) stuck.push(id + ' → ' + v); } }
    await ctx.close(); };
  await Promise.all([work(false), work(true), work(true)]);
  ok('every app opens with the same top: round back, its icon, its title — on a small phone too', !bad.length, bad.join(' | '));
  ok('… and its back goes back', !stuck.length, stuck.join(' | ')); }
{ const { ctx, page } = await open('sreilea'); await page.evaluate(() => window.scrollTo(0, 260)); await page.waitForTimeout(100); const y = await page.evaluate(() => scrollY);
  await page.evaluate(() => { S.view = 'leave'; render(); }); await page.waitForTimeout(200); const top = await page.evaluate(() => scrollY); await page.click('.pgB'); await page.waitForTimeout(400);
  const back = await page.evaluate(() => [S.view, scrollY]); ok('back lands where My Home was', top === 0 && y > 100 && back[0] === 'week' && Math.abs(back[1] - y) < 40, JSON.stringify([y, top, back]));
  ok('the pages of the bottom bar keep their own top', await page.evaluate(() => ['week', 'ministry', 'profile'].every((v) => { S.view = v; render(); return !document.getElementById('pgHome'); })));
  await page.evaluate(() => { S.view = 'tests'; render(); }); await page.click('#uofnGo, #testUofn'); await page.waitForTimeout(300); await page.click('.pgB'); await page.waitForTimeout(200);
  ok('a page inside a page goes back one step', (await page.evaluate(() => S.view)) === 'tests');
  await page.evaluate(() => { LANG = 'km'; S.view = 'calendar'; render(); }); ok('… in Khmer too', await page.evaluate(() => /[\u1780-\u17ff]/.test(document.querySelector('.pgTop .pgT').textContent) && /[\u1780-\u17ff]/.test(document.querySelector('.pgB').getAttribute('aria-label')))); await ctx.close(); }
ok('no script errors', !errors.length, [...new Set(errors)].slice(0, 4).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed'); await browser.close(); srv.close(); process.exit(fail ? 1 : 0);
