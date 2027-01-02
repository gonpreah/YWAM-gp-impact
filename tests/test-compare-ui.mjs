/* 🤝 Compare with someone (teams/103-compare.js; Jan 2027, Leakha): the button on five results, each test compared in both
   languages with nothing missing for any pair, only shared results shown, private and not-taken look the same. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('tests-ui');
const OUT = tmpDir('tests-ui-out');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
}
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st1', name: 'Mark Hill', username: 'mark', email: 'm@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', mentorId: 'st2', mentorStatus: 'approved' }),
  mk({ id: 'st2', name: 'Ann Lee', username: 'ann', email: 'a@e.com', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 'st3', name: 'Bo Chan', username: 'bo', email: 'b@e.com', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  mk({ id: 'st4', name: 'Cy Ros', username: 'cy', email: 'c@e.com', dept: 'Campus Leadership', ministry: 'Skills Training' }),
  mk({ id: 'st5', name: 'Di Sok', username: 'di', email: 'd@e.com', dept: 'Community Service', ministry: 'Cafe' })
];
const A = (top, o) => Object.assign({ top, scores: {}, answers: {}, takenAt: '2026-12-01T00:00:00Z' }, o || {});
Object.assign(mem.staff[0], { sex: 'm', personality: { type: 'INFJ', scores: null, source: 'self' }, gstrengths: A(['hardworker', 'coordinator', 'valuesdriven'].concat(['x1', 'x2'])),
  apest: A(['s', 't', 'a', 'p', 'e']), wenergy: A(['plan', 'help', 'dream', 'weigh', 'rally', 'finish']), ennea: A([4, 3, 5, 1, 2, 6, 7, 8, 9], { type: 4, wing: 3 }), loveLang: A(['w', 'h', 't', 'g', 'p']) });
Object.assign(mem.staff[1], { sex: 'f', personality: { type: 'ESTP', scores: null, source: 'self' }, gstrengths: A(['hardworker', 'y1', 'y2', 'y3', 'y4']),
  apest: A(['e', 'a', 's', 't', 'p']), wenergy: A(['rally', 'finish', 'dream', 'weigh', 'plan', 'help']), ennea: A([8, 7, 9, 1, 2, 3, 4, 5, 6], { type: 8, wing: 7 }) });
/* Bo keeps every result private; Cy has taken nothing */
Object.assign(mem.staff[2], { personality: { type: 'INTJ', share: false }, apest: A(['p', 't', 'a', 's', 'e'], { share: false }), wenergy: A(['plan', 'help', 'dream', 'weigh', 'rally', 'finish'], { share: false }), ennea: A([5], { type: 5, wing: 0, share: false }) });
mem.staff[3].ennea = A([9], { type: 9, wing: 0 });
{ const gs = fs.readFileSync(REPO + '/public/gpstrengths.js', 'utf8'), by = (g) => [...gs.matchAll(/\{ id: "(\w+)", group: "(\w+)"/g)].filter((m) => m[2] === g).map((m) => m[1]);
  mem.staff[0].gstrengths.top.splice(3, 2, by('relating')[0], by('relating')[1]); mem.staff[1].gstrengths.top.splice(1, 4, by('leading')[0], by('leading')[1], by('leading')[2], by('doing')[3]); }
mem.board = [{ id: 'bd1', name: 'Mary Board', role: 'President', username: 'mary', pinSalt: 'bd1', pinHash: H('4321', 'bd1'), active: true }];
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




const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { if (a.u) localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.board) localStorage.setItem('gp-board', JSON.stringify({ user: a.board, pin: '4321' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km, board: opts.board || '' });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  if (user || opts.board) await page.waitForSelector('nav.bottom button', { timeout: 15000 }); else await page.waitForSelector('#loginBtn', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', e => e.innerText);
const goTests = async (page) => { await page.evaluate(() => { S.tests.mc = null; testsOpen_('home'); }); await page.waitForTimeout(900); };


{
  const { ctx, page } = await open('mark');
  const list = (id) => page.$$eval(id + ' li', (x) => x.map((e) => e.innerText));
  /* ---------- the button, on each of the five ---------- */
  for (const [test, tile] of [['pers', '#pSeeMine'], ['str', '#gsSeeMine'], ['apest', '#testApest'], ['we', '#testWE'], ['ennea', '#testEnnea']]) {
    await goTests(page); await page.click(tile); await page.waitForTimeout(300);
    const b = await page.$eval('#cmpOpen', (e) => ({ t: e.getAttribute('data-cmptest'), s: e.innerText })).catch(() => null);
    ok('my ' + test + ' result ends with Compare with someone', !!b && b.t === test && /compare with someone/i.test(b.s), JSON.stringify(b));
    await page.click('#cmpOpen'); await page.waitForSelector('#cmpPage');
    ok('… it opens on that test', await page.$eval('.cmpTabs .on', (e) => e.getAttribute('data-cmpt')) === test);
    if (test === 'pers') { ok('nobody chosen: no cards yet', !(await page.$('#cmpGood')));
      await page.click('[data-ppickq="cmpWho"]'); await page.waitForTimeout(200);
      const names = await page.$eval('[data-ppicklist="cmpWho"]', (e) => e.innerText); ok('the picker leads with who has shared it, never me', /Ann Lee/.test(names) && /ESTP/.test(names) && !/Mark Hill/.test(names), names.replace(/\n/g, ' | ').slice(0, 120));
      await page.fill('[data-ppickq="cmpWho"]', 'Ann'); await page.waitForTimeout(200); await page.click('[data-ppicklist="cmpWho"] button'); await page.waitForTimeout(300); }
    const g = await list('#cmpGood'), w = await list('#cmpAware'), tp = await list('#cmpTips');
    ok('… the same person stays; good, aware and tips are all there', g.length >= 2 && w.length >= 2 && tp.length >= 2 && /Ann/.test(tp.join() + await page.$eval('#cmpTwo', (e) => e.innerText)), [g.length, w.length, tp.length].join());
    
    await page.click('#cmpBack'); await page.waitForTimeout(250); ok('… ← goes back to my result', !!(await page.$('#cmpOpen')));
  }
  /* ---------- what it says ---------- */
  const r = await page.evaluate(() => ({ we: cmpResult_('we', { top: ['plan', 'help'], low: ['rally', 'finish'] }, { top: ['rally', 'plan'], low: ['help', 'finish'] }, 'Ann'),
    pers: cmpResult_('pers', 'INFJ', 'ESTP', 'Ann') }));
  ok('energy: each covers the other’s drain, both drained is a warning', /You get energy from .*Help, and it drains Ann/.test(r.we.good[0]) && /Ann gets energy from .*Rally, and it drains you/.test(r.we.good[1]) && /both drained by .*Finish/.test(r.we.aware[0]), JSON.stringify(r.we));
  ok('personality: four opposites, each tip is about how Ann is made', r.pers.tips.length === 6 && /Ann thinks by talking/.test(r.pers.tips[0]) && /direct with Ann/.test(r.pers.tips[2]), JSON.stringify(r.pers.tips));
  /* ---------- every pair, both languages ---------- */
  const bad = await page.evaluate(() => { const out = []; let n = 0; const keep = LANG, pairs = (L) => L.flatMap((a) => L.map((b) => [a, b])), two = (L) => L.flatMap((a) => L.filter((b) => b !== a).map((b) => [a, b]));
    const S5 = Array.from({ length: 34 }, (_, i) => [0, 5, 11, 18, 26].map((k) => GP_GS_IDS[(i + k) % 34])), G4 = GP_GSGROUPS.map((g) => GP_GSTRENGTHS.filter((s) => s.group === g.id).slice(0, 5).map((s) => s.id));
    const W = two(WE_ORDER).map((t2) => { const rest = WE_ORDER.filter((x) => !t2.includes(x)); return { top: t2, low: rest.slice(2) }; });
    const sets = { pers: pairs(GP_PTYPE_CODES), str: pairs(S5.slice(0, 12).concat(G4)), apest: pairs(two(APEST_ORDER)), we: pairs(W), ennea: pairs([1, 2, 3, 4, 5, 6, 7, 8, 9].map((t2) => ({ type: t2, wing: 0 }))) };
    for (const l of ['en', 'km']) { LANG = l; for (const k in sets) for (const [a, b] of sets[k]) { n++; let R; try { R = cmpResult_(k, a, b, 'Zed'); } catch (e) { out.push(k + JSON.stringify([a, b]) + e.message); continue; }
      const all = R.good.concat(R.aware, R.tips); if (R.good.length < 1 || R.aware.length < 1 || R.tips.length < 2 || all.some((x) => !x || /undefined|[{}]|\[object/.test(x)) || new Set(all).size !== all.length) out.push(l + k + JSON.stringify([a, b]) + JSON.stringify(R).slice(0, 200));
      if (l === 'km' && all.some((x) => !/[\u1780-\u17FF]/.test(x))) out.push('en in km: ' + k + all.filter((x) => !/[\u1780-\u17FF]/.test(x))[0]); } } LANG = keep; return { n, out: out.slice(0, 5), bad: out.length }; });
  ok('every pair of results says something good, something to watch and a tip, in both languages', bad.bad === 0 && bad.n > 3000, JSON.stringify(bad).slice(0, 700));
  /* ---------- private and not taken ---------- */
  const none = async (id, test) => { await page.evaluate(([i, k]) => { S.cmp = { test: k, id: i }; testsOpen_('cmp'); }, [id, test]); await page.waitForTimeout(200); return page.$eval('#cmpPage', (e) => e.innerText); };
  const bo = await none('st3', 'apest'), cy = await none('st4', 'apest'), strip = (x, n) => x.split(n).join('X').replace(/Try one[\s\S]*|You can ask[\s\S]*/, '');
  ok('someone who keeps it private: no result, and nothing of it on this phone', /Bo has not shared/.test(bo) && !(await page.$('#cmpGood')) && await page.evaluate(() => { const p = S.roster.find((x) => x.id === 'st3'); return !p.apest && !p.ennea && !p.wenergy && !(p.avatar && p.avatar.type); }));
  ok('… and someone who never took it reads just the same', strip(bo, 'Bo').replace('Chan', '') === strip(cy, 'Cy').replace('Ros', ''), strip(cy, 'Cy').slice(-120));
  ok('… a test they did share is offered instead', await page.$$eval('#cmpNone [data-cmpt]', (x) => x.map((e) => e.getAttribute('data-cmpt')).join()) === 'ennea');
  await page.click('#cmpNone [data-cmpt="ennea"]'); await page.waitForTimeout(200); ok('… and opens', !!(await page.$('#cmpGood')));
  ok('Love languages has no compare button: that result is private', await page.evaluate(() => { S.profile.love = S.profile.love || { top: ['w', 'h', 't', 'g', 'p'], scores: {} }; testsOpen_('loveres'); return !document.getElementById('cmpOpen'); }));
  await ctx.close();
}
{ /* a test I have not taken */
  const { ctx, page } = await open('di'); await page.evaluate(() => { S.cmp = { test: 'apest', id: '' }; testsOpen_('cmp'); });
  ok('a test I have not taken asks me to take it first', !!(await page.$('#cmpTake')) && !(await page.$('[data-ppickbox="cmpWho"]'))); await ctx.close(); }
{ const { ctx, page } = await open('mark', { km: true, small: true });
  for (const k of ['pers', 'str', 'we']) { await page.evaluate((x) => { S.cmp = { test: x, id: 'st2' }; testsOpen_('cmp'); }, k); await page.waitForTimeout(200);
    ok('Khmer at 320px: ' + k + ' fits', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && /[\u1780-\u17FF]/.test(await page.$eval('#cmpTips', (e) => e.innerText))); }
  await ctx.close(); }
ok('no script errors', !errors.length, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
