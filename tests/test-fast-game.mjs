/* The fasting look and Bible Workout (teams/102-fastgame.js, Jan 2027): January only, junk food is cut by a swipe, a Bible is taken by a tap, and
   the server holds the points (swipeDone). Made-up names. BW_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinClock, pinNodeClock } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
pinNodeClock('2027-01-08T03:00:00Z');
const TMP = tmpDir('fastgame'), SHOTS = process.env.BW_SHOTS || '';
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

console.log('1. the server holds the points');
let r = await call('swipeDone', ['kanha', '1234', 90]);
ok('under 100: a best score, no points', r.ok && r.pts === 0 && r.best && r.game.swipe.best === 90 && r.game.swipe.left === 3 && r.game.me.parts.swipe === 0, r);
r = await call('swipeDone', ['kanha', '1234', 240]);
ok('100 or more: 5 points on the board', r.pts === 5 && r.game.me.parts.swipe === 5 && r.game.swipe.left === 2 && r.game.swipe.best === 240, r);
r = await call('swipeDone', ['kanha', '1234', 200]); ok('another within seconds holds none', r.ok && r.pts === 0 && !r.best && r.game.swipe.left === 2, r);
for (let i = 0; i < 3; i++) { mem.holidayCatch.swipeLast.s1 = 0; r = await call('swipeDone', ['kanha', '1234', 200]); }
ok('three a day, then it is just a game', r.ok && r.pts === 0 && r.game.swipe.left === 0 && r.game.me.parts.swipe === 15, r);
ok('a score that can’t be is refused', (await call('swipeDone', ['kanha', '1234', 1e6])).err === 'bad_score' && (await call('swipeDone', ['kanha', '1234', 'x'])).err === 'bad_score' && (await call('swipeDone', ['kanha', '1234', -5])).err === 'bad_score');
ok('an applicant or a wrong PIN: nothing', !(await call('swipeDone', ['appl', '1234', 300])).ok && !(await call('swipeDone', ['kanha', '0000', 300])).ok);
await call('swipeDone', ['bopha', '1234', 900]); r = await call('swipeDone', ['dara', '1234', 310]);
ok('the best five are this campus’s', JSON.stringify(r.game.swipe.top) === JSON.stringify([{ id: 's2', n: 310 }, { id: 's1', n: 240 }]), r.game.swipe);
mem.holidayCatch.swipeBest.s2.d = '2026-01-30'; r = await call('getGame', ['dara', '1234', 'siemreap']); ok('last year’s best doesn’t count', r.swipe.best === 0 && r.swipe.top.length === 1, r.swipe);
ok('fireworks are over', r.fire === null && (await call('catchFirework', ['dara', '1234'])).err === 'season');
delete mem.holidayCatch;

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
const look = p => p.evaluate(() => ({ on: document.body.classList.contains('fasting'), tag: (document.querySelector('#bwTag b') || {}).textContent || '', band: !!document.querySelector('.miniDashHead .bwBand'), ny: document.body.classList.contains('ny') || !!document.querySelector('#nyYear,#nySky,.nyHat'), wide: document.documentElement.scrollWidth - innerWidth,
  over: (() => { const t = document.getElementById('bwTag'); if (!t) return []; const y = t.getBoundingClientRect(); return [...document.querySelectorAll('header button:not(#bwTag), #main button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.left < y.right && r.right > y.left && r.top < y.bottom - 3 && r.bottom - 6 > y.top; }).map(b => b.id || b.className); })() }));
try {
  const DAY = '2027-01-08T03:00:00Z';
  let { c, p } = await open(DAY), L = await look(p);
  ok('January: the sign under the header, a ninja headband, nothing of New Year', L.on && L.tag === 'Bible Workout' && L.band && !L.ny && L.wide <= 0 && !L.over.length, L);
  await shot(p, '1-home');
  await p.click('#bwTag', { force: true }); await p.waitForSelector('#bwGo'); ok('a tap opens the game on what to do', /Swipe the junk food/.test(await p.innerText('#bwCard')) && /Poke the good things/.test(await p.innerText('#bwCard')) && /pregnant/.test(await p.innerText('#bwCard')));
  await shot(p, '2-start');
  await p.evaluate(() => { S.bwHold = true; }); await p.click('#bwGo'); await p.waitForTimeout(150);
  const put = (good, x, y) => p.evaluate(([good, x, y]) => { const i = bwToss_(!!good); i.x = x; i.y = y; i.vx = 0; i.vy = 0; i.g = 0; i.va = 0; i.r = 38; if (good) { i.good = BW_GOOD.find(g => g.k === good); i.k = good; } }, [good, x, y]);
  const G = () => p.evaluate(() => ({ score: _bw.G.score, hearts: _bw.G.hearts, cut: _bw.G.cut, reps: _bw.G.reps, items: _bw.G.items.length, halves: _bw.G.halves.length, t: _bw.G.t, words: _bw.G.words.map(w => w.t).join('|') }));
  const swipe = async (x0, y0, x1, y1) => { await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); };
  for (const x of [90, 190, 290]) await put(false, x, 400); await swipe(20, 380, 370, 420); let g = await G();
  ok('one swipe cuts all three in half', g.cut === 3 && g.score === 30 && g.halves === 6 && g.items === 0, g);
  await p.waitForTimeout(90); await put('bible', 110, 560); await put(false, 300, 250); await shot(p, '3-cut'); await p.mouse.up(); g = await G();
  ok('three in one swipe is a bonus', g.score === 45 && /3 in one swipe/.test(g.words), g);
  await p.mouse.click(300, 250); g = await G(); ok('a tap doesn’t cut junk food; it says to swipe', g.cut === 3 && g.items === 2 && /Swipe it/.test(g.words), g);
  await p.mouse.click(112, 556); g = await G(); ok('a tap takes the Bible, and shows where to read', g.reps === 1 && g.score === 65 && g.items === 1 && /\d+:\d+/.test(g.words), g);
  await put('bible', 200, 560); await swipe(60, 560, 340, 560); await p.mouse.up(); g = await G(); ok('cutting one costs a heart', g.hearts === 2 && g.reps === 1 && g.score === 65 && /Poke it/.test(g.words), g);
  await put('pray', 200, 560); await p.mouse.click(200, 560); g = await G(); ok('praying hands give it back', g.hearts === 3, g);
  const t0 = (await G()).t; await put('water', 200, 560); await p.mouse.click(200, 560); g = await G(); ok('water gives two seconds', g.t > t0 + 1, [t0, g.t]);
  await put(false, 200, 560); await swipe(60, 560, 340, 560); await p.mouse.up();
  await p.evaluate(() => { _bw.G.score = 180; _bw.G.t = 0.01; }); await p.waitForSelector('#bwBig', { timeout: 5000 }); await p.waitForFunction(() => document.getElementById('bwPts').textContent, null, { timeout: 5000 });
  let txt = await p.innerText('#bwCard'); ok('time up: the score, and 5 points from the server', /180/.test(txt) && /\+5 points/.test(txt) && /2 more rounds/.test(txt) && /new best/i.test(txt) && mem.holidayCatch.swipe.s1['2027-01-08'] === 1, txt);
  await p.waitForTimeout(900); await shot(p, '4-end');
  await p.click('#bwGo'); await p.waitForTimeout(100); await p.evaluate(() => { _bw.G.hearts = 1; }); await put('bible', 200, 500); await swipe(60, 500, 340, 500); await p.mouse.up(); await p.waitForSelector('#bwBig', { timeout: 5000 });
  ok('no hearts left ends it', /Out of hearts/i.test(await p.innerText('#bwCard')));
  await p.click('#bwRead'); await p.waitForTimeout(500); ok('the Bible opens at that chapter', await p.evaluate(() => S.view === 'bible' && !!S.bib.read && S.bib.read.ch > 0 && !document.getElementById('bwRoot')));
  await p.click('#bwTag', { force: true }); await p.keyboard.press('Escape'); ok('Esc closes it', !(await p.$('#bwRoot')) && !(await p.evaluate(() => document.documentElement.classList.contains('bwUp'))));
  // a real round, left alone: nothing breaks, things come up, and it ends
  await p.evaluate(() => { S.bwHold = false; S.bwSecs = 4; }); await p.click('#bwTag', { force: true }); await p.click('#bwGo'); await p.waitForTimeout(2600); g = await G(); await shot(p, '5-play'); ok('junk food comes up by itself', g.items > 0 && g.hearts === 3, g);
  await p.waitForSelector('#bwBig', { timeout: 8000 }); ok('letting it all fall costs nothing and ends at the time', /Time!/.test(await p.innerText('#bwCard')) && /100 or more/.test(await p.innerText('#bwCard'))); await p.click('#bwDone');
  await p.evaluate(() => { S.view = 'week'; render(); }); await p.click('#dashCustomizeBtn'); await p.waitForTimeout(200);
  ok('one switch, beside light / dark', await p.locator('#dashCustom [data-bw-set]').count() === 2 && await p.locator('[data-ny-set],[data-xmas-set]').count() === 0);
  await p.click('#dashCustom [data-bw-set="0"]'); await p.waitForTimeout(200); L = await look(p); ok('Off takes it all away', !L.on && !L.tag && !L.band, L);
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('nav.bottom button'); await p.waitForTimeout(700); L = await look(p); ok('… and stays off', !L.on && !L.tag, L); await c.close();
  // our own fast is running, Khmer, a small phone
  mem['fast:siemreap'] = { fasts: [{ id: 'f1', title: 'January fast', start: '2027-01-04', days: 21, plan: [], gatherings: [] }] };
  ({ c, p } = await open(DAY, { km: true, w: 320, h: 568, th: 'dark' })); L = await look(p);
  ok('while our fast runs the sign says its day; Khmer, 320px', /5/.test(L.tag) && /តម/.test(L.tag) && L.wide <= 0 && !L.over.length, L); await shot(p, '6-km');
  await p.click('#bwTag', { force: true }); txt = await p.innerText('#bwCard'); const fit = await p.evaluate(() => document.getElementById('bwCard').scrollWidth <= innerWidth);
  ok('… all in Khmer, fits, and leads to the fast', /5 នៃ 21/.test(txt) && !/[A-Za-z]{3}/.test(txt) && fit, txt); await shot(p, '7-km-start');
  await p.click('#bwFast'); await p.waitForTimeout(300); ok('… which opens', await p.evaluate(() => S.view === 'icp' && !document.getElementById('bwRoot'))); await c.close();
  ({ c, p } = await open(DAY, { still: true })); L = await look(p); ok('less motion: the sign stands still', L.on && await p.evaluate(() => getComputedStyle(document.getElementById('bwTag')).animationName === 'none'), L); await c.close();
  ({ c, p } = await open('2027-02-01T03:00:00Z')); L = await look(p); ok('from 1 February it is gone by itself', !L.on && !L.tag && !L.band, L); await c.close();
  ({ c, p } = await open('2026-12-31T03:00:00Z')); L = await look(p); ok('on 31 December it is still New Year', !L.on && L.ny, L); await c.close();
  ok('no script errors', !errors.length, errors.join(' | '));
} catch (e) { fail++; console.log('FAIL threw: ' + (e && e.stack || e)); }
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
