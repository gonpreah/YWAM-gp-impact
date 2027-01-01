/* The fasting look (teams/102-fastlook.js, Jan 2027): January only; now and then something cruises across — swipe what you are fasting from, tap what
   is good; the server holds the points (fastSwipe); and the daily Fast habit. Made-up names. BW_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinClock, pinNodeClock } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
pinNodeClock('2027-01-08T03:00:00Z'); process.env.GP_FAST_HABIT = 'on';
const TMP = tmpDir('fastlook'), SHOTS = process.env.BW_SHOTS || '';
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `const mem={}; export function getStore(){ return { get: async k=>(k in mem)?JSON.parse(JSON.stringify(mem[k])):null, setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete: async k=>{ delete mem[k]; } }; } export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', sex: 'female', surveyToken: 't' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [mk({ id: 's1', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', birthday: '2001-03-04' }), mk({ id: 's2', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }), mk({ id: 's3', name: 'Bopha Poi', username: 'bopha', campus: 'poipet' }),
  { id: 'ap', kind: 'applicant', name: 'App Licant', username: 'appl', active: true, campus: 'siemreap', pinSalt: 'ap', pinHash: H('1234', 'ap'), applicant: { type: 'student' } }];
const call = (fn, args) => api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}).then(r => r.json());
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x === undefined ? '' : '  → ' + (typeof x === 'string' ? x : JSON.stringify(x)))); } };

const F = (w, u) => call('fastSwipe', [u || 'kanha', '1234', w]);
console.log('1. the server holds the points');
let r = await F('good'); ok('one sliced (or a good one tapped): 5 points on the board', r.ok && r.pts === 5 && r.game.me.parts.swipe === 5 && r.game.swipe.left === 2, r);
r = await F('good'); ok('another within seconds holds none', r.ok && r.pts === 0 && !r.game, r);
r = await F('oops'); ok('a good one sliced takes 5 back', r.pts === -5 && r.game.me.parts.swipe === 0 && r.game.swipe.left === 3, r);
r = await F('oops'); ok('… never below none', r.ok && r.pts === 0 && mem.holidayCatch.swipe.s1['2027-01-08'] === 0, r);
for (let i = 0; i < 4; i++) { if (mem.holidayCatch.swipeLast) mem.holidayCatch.swipeLast.s1 = 0; r = await F('good'); }
ok('three a day', r.ok && r.pts === 0 && mem.holidayCatch.swipe.s1['2027-01-08'] === 3, r);
ok('an applicant, a wrong PIN or a made-up kind: nothing', !(await F('good', 'appl')).ok && !(await call('fastSwipe', ['kanha', '0000', 'good'])).ok && (await F('x')).err === 'bad_kind');
ok('fireworks are over', (await call('catchFirework', ['dara', '1234'])).err === 'season');
delete mem.holidayCatch;

console.log('1b. the daily Fast habit');
const habits = async u => (await call('getMyBoot', [u, '1234'])).habits || [], ids = l => l.map(h => h.id).join();
let hs = await habits('kanha'); ok('on everyone’s habits by itself, beside their own, and nothing written', ids(hs) === 'bible,quietTime,workout,fast' && !mem.staff[0].habits && ids(await habits('bopha')).endsWith(',fast'), hs);
await call('saveDaily', ['kanha', '1234', '2027-01-08', { habits: { fast: true, bible: true } }]); ok('ticking it is kept', mem.dailyLogs[0].habits.fast === true, mem.dailyLogs);
Object.assign(mem.staff[0], { mentorId: 's2', mentorStatus: 'approved' }); r = await call('getMenteeLogs', ['dara', '1234', 's1']);
ok('a mentor isn’t shown it', r.ok && !JSON.stringify(r.logs).includes('fast') && JSON.stringify(r.logs).includes('bible'), r.logs);
r = await call('saveMyHabits', ['kanha', '1234', [{ id: 'bible', mentorVisible: true }, { id: 'fast', mentorVisible: true }]]); ok('saving other habits keeps it, still private, and doesn’t make it theirs for ever', ids(r.habits) === 'bible,fast' && r.habits[1].mentorVisible === false && ids(mem.staff[0].habits) === 'bible', r);
r = await call('saveMyHabits', ['kanha', '1234', [{ id: 'bible' }]]); ok('taken off, it stays off', ids(r.habits) === 'bible' && ids(await habits('kanha')) === 'bible', r);
r = await call('saveMyHabits', ['kanha', '1234', [{ id: 'bible' }, { id: 'fast', days: [3] }]]); ok('put back, with days of its own', ids(r.habits) === 'bible,fast' && r.habits[1].days.join() === '3' && ids(await habits('kanha')) === 'bible,fast', r);
const nine = 'bible,quietTime,workout,ateWell,sleptWell,language,gratitude,oneOnOne,fast'.split(',').map(id => ({ id })); r = await call('saveMyHabits', ['dara', '1234', nine]); ok('it doesn’t take one of the eight places', r.habits.length === 9, ids(r.habits));
pinNodeClock('2027-02-02T03:00:00Z'); ok('gone by itself in February', ids(await habits('bopha')) === 'bible,quietTime,workout'); pinNodeClock('2027-01-08T03:00:00Z');
mem.staff.forEach(s => { delete s.habits; delete s.fastOff; }); delete mem.dailyLogs;

console.log('2. the page');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) { let b = ''; for await (const c of req) b += c;
    const q = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(q.status || 200, { 'Content-Type': 'application/json' }); res.end(await q.text()); return; }
  const f = path.join(PUBLIC, req.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(q => srv.listen(0, q)); const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM }), errors = [];
const open = async (now, o = {}) => {
  const c = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: o.w || 390, height: o.h || 780 }, deviceScaleFactor: SHOTS ? 2 : 1, timezoneId: 'Asia/Phnom_Penh', reducedMotion: o.still ? 'reduce' : 'no-preference' }), p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message)); await p.route('**fonts.g**', x => x.abort()); await pinClock(p, new Date(now));
  await p.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.user || 'kanha', pin: '1234' })); ['gp-fast-test', 'gp-ny-test', 'gp-xmas-test'].forEach(k => localStorage.setItem(k, '1')); if (a.km) localStorage.setItem('gp-lang', 'km'); if (a.th) localStorage.setItem('gp-theme', a.th); }, o);
  await p.goto(BASE + '/teams.html', { waitUntil: 'load' }); await p.waitForSelector('nav.bottom button', { timeout: 15000 }); await p.waitForTimeout(900); return { c, p };
};
const shot = (p, n) => SHOTS ? p.screenshot({ path: SHOTS + '/' + n + '.png' }) : 0;
const look = p => p.evaluate(() => ({ on: document.body.classList.contains('fasting'), tag: (document.querySelector('#fstTag') || {}).textContent || '', band: !!document.querySelector('.miniDashHead .fstBand'), ny: document.body.classList.contains('ny') || !!document.querySelector('#nyYear,#nySky,.nyHat'), wide: document.documentElement.scrollWidth - innerWidth,
  over: (() => { const t = document.getElementById('fstTag'); if (!t) return []; const y = t.getBoundingClientRect(); return [...document.querySelectorAll('header button:not(#fstTag), #main button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.left < y.right && r.right > y.left && r.top < y.bottom - 3 && r.bottom - 6 > y.top; }).map(b => b.id || b.className); })() }));
/* one in the middle of the page, standing still */
const fly = (p, k) => p.evaluate(k => { fstGone_(); clearTimeout(_fst.t); _fst.t = _fst.run = 0; fstFly_(k); const e = _fst.el; e.style.animation = 'none'; e.style.left = '140px'; e.style.top = '400px'; e.querySelector('.fstBob').style.animation = 'none'; const c = fstAt_(); return [c.x, c.y]; }, k);
const after = async p => { await p.waitForTimeout(450); return p.evaluate(() => ({ up: !!document.getElementById('fstFly'), msg: (document.getElementById('msg') || {}).textContent || '', pop: [...document.querySelectorAll('.holPop')].map(e => e.textContent).join(), pts: S.game.me.parts.swipe, left: S.game.swipe.left, halves: document.querySelectorAll('.fstHalf').length })); };
try {
  const DAY = '2027-01-08T03:00:00Z';
  let { c, p } = await open(DAY), L = await look(p), x, y, g;
  ok('January: the sign under the header, a ninja headband, nothing of New Year', L.on && L.tag === 'Fasting month' && L.band && !L.ny && L.wide <= 0 && !L.over.length, L);
  ok('Fast is one of today’s habits on My Home', /Fast/.test(await p.innerText('#sec-habits [data-habit="fast"]')));
  const swipe = async (x0, y0, x1, y1) => { await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await p.mouse.up(); };
  [x, y] = await fly(p, 'scroll'); await shot(p, '1-bad'); await p.mouse.click(x, y); await p.waitForTimeout(100);
  ok('a phone cruises by; a tap says to swipe it', /Swipe/.test(await p.innerText('#fstFly')) && /Scrolling/.test(await p.innerText('#fstFly')));
  await swipe(x - 120, y - 60, x + 120, y + 60); await p.waitForTimeout(130); await shot(p, '2-cut'); g = await after(p);
  ok('a swipe slices it in two: 5 points', !g.up && g.halves === 2 && /Scrolling: sliced! \+5/.test(g.msg) && g.pts === 5 && g.left === 2, g);
  mem.holidayCatch.swipeLast.s1 = 0; [x, y] = await fly(p, 'bible'); await shot(p, '3-good'); await p.mouse.click(x, y); g = await after(p);
  ok('a Bible is tapped: 5 points and where to read', !g.up && /Read .+\d:\d+.* \+5/.test(g.msg) && g.pts === 10 && g.left === 1, g);
  [x, y] = await fly(p, 'cross'); await swipe(x - 120, y, x + 120, y); g = await after(p); ok('slicing a good one loses 5', !g.up && /good one.*−5/.test(g.msg) && g.pts === 5, g); await shot(p, '4-oops');
  // real fingers
  const cdp = await p.context().newCDPSession(p), touch = async pts => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] }); for (const q of pts.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: q[0], y: q[1] }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const line = (a, b) => Array.from({ length: 9 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8]);
  mem.holidayCatch.swipeLast.s1 = 0; [x, y] = await fly(p, 'soda'); await touch(line([x - 45, y - 20], [x + 60, y + 25])); g = await after(p); ok('a finger slices a soda', !g.up && /Soda: sliced/.test(g.msg) && g.pts === 10, g);
  [x, y] = await fly(p, 'pray'); await touch(line([x, y + 200], [x + 2, y - 200])); await p.waitForTimeout(200); ok('scrolling the page past a good one is not a slice', await p.$('#fstFly') !== null);
  mem.holidayCatch.swipeLast.s1 = 0; await p.evaluate(() => fstGone_()); await p.waitForTimeout(900);   // the page still gliding from the scroll would take the tap
  [x, y] = await fly(p, 'pray'); await p.touchscreen.tap(x, y); g = await after(p); ok('a finger taps praying hands', !g.up && /pray/.test(g.msg) && g.pts === 15 && g.left === 0, g);
  [x, y] = await fly(p, 'tv'); await swipe(x - 120, y, x + 120, y); g = await after(p); ok('past three a day it is just for fun', /Netflix: sliced!$/.test(g.msg) && g.pts === 15, g);
  await p.evaluate(() => { scrollTo(0, 0); _fst.t && clearTimeout(_fst.t); _fst.t = 0; S.fstCrossMs = 900; }); await p.click('#fstTag', { force: true }); ok('a tap on the sign sends one across', await p.$('#fstFly') !== null);
  const first = await p.evaluateHandle(() => document.getElementById('fstFly')); ok('… and more right behind it: two to four in a run', await p.evaluate(() => _fst.run >= 1 && _fst.run <= 3)); await p.waitForFunction(f => { const e = document.getElementById('fstFly'); return e && e !== f; }, first, { timeout: 4000 });
  await p.waitForFunction(() => !document.getElementById('fstFly') && !_fst.run && !_fst.t, null, { timeout: 9000 }); ok('… then they stop by themselves, costing nothing', (await after(p)).pts === 15);
  await p.evaluate(() => { S.fstMs = 60; S.fstCrossMs = 60000; fstNext_(); }); await p.waitForSelector('#fstFly', { timeout: 3000 }); ok('now and then one comes by itself; the page doesn’t widen', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok('… twelve runs a day at most', await p.evaluate(() => { fstGone_(); _fst.run = 0; localStorage.setItem('gp-fast-flew', JSON.stringify({ d: todayStr(), n: 12 })); fstNext_(); return !_fst.t; }));
  await p.click('#dashCustomizeBtn'); await p.waitForTimeout(200); ok('one switch, beside light / dark', await p.locator('#dashCustom [data-fst-set]').count() === 2 && await p.locator('[data-ny-set],[data-xmas-set]').count() === 0);
  await p.click('#dashCustom [data-fst-set="0"]'); await p.waitForTimeout(200); L = await look(p); ok('Off takes it all away', !L.on && !L.tag && !L.band, L);
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('nav.bottom button'); await p.waitForTimeout(700); L = await look(p); ok('… and stays off', !L.on && !L.tag, L); await c.close();
  mem['fast:siemreap'] = { fasts: [{ id: 'f1', title: 'January fast', start: '2027-01-04', days: 21, plan: [], gatherings: [] }] };
  ({ c, p } = await open(DAY, { km: true, w: 320, h: 568, th: 'dark' })); L = await look(p);
  ok('while our fast runs the sign says its day; Khmer, 320px', /តម.*5/.test(L.tag) && L.wide <= 0 && !L.over.length, L); await fly(p, 'social'); await shot(p, '5-km'); ok('… in Khmer', !/[A-Za-z]{3}/.test(await p.innerText('#fstFly')));
  ok('… the whole word for fasting, as everywhere else', /^តមអាហារ · /.test(L.tag) && await p.evaluate(() => t('Fast') === 'តមអាហារ' && fst_('month') === 'ខែតមអាហារ'), L.tag);
  for (const k of ['scroll', 'bible', 'cross', 'pray']) { [x, y] = await fly(p, k); await p.evaluate(b => fstHit_(b, 0), k === 'scroll'); g = await after(p); ok('… ' + k + ' says it in Khmer', /[\u1780-\u17ff]/.test(g.msg) && !/[A-Za-z]{3}|\{/.test(g.msg), g); } await c.close();
  ({ c, p } = await open(DAY, { still: true })); L = await look(p); ok('less motion: the sign stands still and nothing flies', L.on && await p.evaluate(() => { S.fstMs = 50; fstNext_(); return !_fst.t && getComputedStyle(document.getElementById('fstTag')).animationName === 'none'; }), L); await c.close();
  ({ c, p } = await open('2027-02-01T03:00:00Z')); L = await look(p); ok('from 1 February it is gone by itself', !L.on && !L.tag && !L.band, L); await c.close();
  ({ c, p } = await open('2026-12-31T03:00:00Z')); L = await look(p); ok('on 31 December it is still New Year', !L.on && L.ny, L); await c.close();
  ok('no script errors', !errors.length, errors.join(' | '));
} catch (e) { fail++; console.log('FAIL threw: ' + (e && e.stack || e)); }
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
