/* The Christmas look (end of teams/20-game.js, Dec 2026, Uriah): in its week, snow, a Santa hat on my photo on My Home and
   lights under the header; a switch beside light / dark turns it off on that phone; outside the week, nothing. Made-up names. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinClock } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('xmas');
const OUT = tmpDir('xmas-out');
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
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', sex: 'female', birthday: '2001-03-04',
    personality: { type: 'ENFP', scores: { E: 80, S: 20, T: 30, J: 25 }, share: true },
    gstrengths: { top: ['welcomer', 'hardworker', 'friendmaker', 'careful', 'goalsetter'], scores: {}, share: true },
    apest: { top: ['a', 'e', 'p', 't', 's'], scores: { a: 92, e: 80, p: 60, t: 30, s: 20 }, share: true },
    wenergy: { top: ['dream', 'rally', 'weigh', 'plan', 'help', 'finish'], scores: { dream: 95, rally: 85, weigh: 50, plan: 40, help: 30, finish: 15 }, share: true } }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st4', name: 'Vuthy Chan', username: 'vuthy', email: 'v@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st6', name: 'Uri Gp', username: 'uri', email: 'u@e.com', dept: '', ministry: '', gpHome: true, gpRoles: ['director'], gpRole: 'director' }),
  mk({ id: 'st5', name: 'Bopha Poi', username: 'bopha', email: 'b@e.com', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  { id: 'ap1', kind: 'applicant', name: 'App Licant', username: 'appl', active: true, campus: 'siemreap', pinSalt: 'ap1', pinHash: H('1234', 'ap1'), applicant: { type: 'student', school: 'dts' } }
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



const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  if (opts.now) await pinClock(page, opts.now);
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.x) localStorage.setItem('gp-xmas-test', '1'); if (a.th) localStorage.setItem('gp-theme', a.th); }, { u: user, x: !opts.plain, th: opts.theme || '' });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(900);
  return { ctx, page };
}
const call = async (fn, args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json());
const ymd = d => new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10);

const SHOTS = process.env.XM_SHOTS;
const look = page => page.evaluate(() => ({ cls: document.body.classList.contains('xmas'), snow: document.querySelectorAll('#xmasSnow i').length,
  hat: !!document.querySelector('.miniDashHead .xmasHat .xmasHatSvg'), wide: document.documentElement.scrollWidth - window.innerWidth,
  snowTaps: (document.getElementById('xmasSnow') ? getComputedStyle(document.getElementById('xmasSnow')).pointerEvents : '') }));
try {
  let { ctx, page } = await open('kanha', { now: new Date('2026-12-22T03:00:00Z') });
  let s = await look(page);
  ok('in its week the app wears the Christmas look', s.cls && s.snow >= 10 && s.hat, JSON.stringify(s));
  ok('… the snow takes no taps and the page is no wider than the phone', s.snowTaps === 'none' && s.wide <= 0, JSON.stringify(s));
  if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: SHOTS + '/home-light.png' }); }
  await page.click('#dashCustomizeBtn'); await page.waitForTimeout(200);
  ok('the switch sits beside light / dark', await page.locator('#dashCustom [data-xmas-set="0"]').count() === 1);
  await page.click('#dashCustom [data-xmas-set="0"]'); await page.waitForTimeout(250);
  s = await look(page);
  ok('Off takes the snow, the hat and the lights away', !s.cls && s.snow === 0 && !s.hat, JSON.stringify(s));
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(700);
  s = await look(page);
  ok('… and it stays off on that phone', !s.cls && s.snow === 0 && !s.hat, JSON.stringify(s));
  await page.click('#dashCustomizeBtn'); await page.waitForTimeout(200);
  await page.click('#dashCustom [data-xmas-set="1"]'); await page.waitForTimeout(250);
  s = await look(page);
  ok('On brings it back', s.cls && s.snow >= 10 && s.hat, JSON.stringify(s));
  ok('pine branches sit in the header corners', await page.locator('header #xmasPine svg').count() === 2);
  ok('snow sits on My Home\'s card and the bottom bar', await page.evaluate(() =>
    getComputedStyle(document.querySelector('.myHero'), '::before').content !== 'none' && getComputedStyle(document.querySelector('nav.bottom'), '::before').content !== 'none'));
  ok('an ordinary day still says good morning / afternoon', !/Merry/.test(await page.locator('.miniDashHead').innerText()));
  const pt = await page.evaluate(() => { const f = document.querySelector('#xmasSnow i.d0'); const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.evaluate(p => { const f = document.querySelector('#xmasSnow i.d0'); f.style.animationPlayState = 'paused'; }, pt);
  const pt2 = await page.evaluate(() => { const r = document.querySelector('#xmasSnow i.d0').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.evaluate(p => document.dispatchEvent(new PointerEvent('pointerdown', { clientX: p.x, clientY: p.y, bubbles: true })), pt2);
  ok('tapping a flake bursts it into sparkles', await page.evaluate(() => document.querySelectorAll('#xmasSnow .xmasSpark').length === 8 && !!document.querySelector('#xmasSnow i.caught')));
  await page.evaluate(() => { S.xmasGustMs = 150; xmasGust_(); });
  await page.waitForTimeout(400);
  ok('now and then the wind blows the snow sideways', await page.evaluate(() => document.getElementById('xmasSnow').classList.contains('gust')));
  await page.click('nav.bottom button[data-tab="team"]'); await page.waitForTimeout(700);
  ok('everyone in Team wears a Santa hat too', await page.locator('.dircard .xmasHat .xmasHatSvg').count() >= 1);
  await ctx.close();

  ({ ctx, page } = await open('kanha', { now: new Date('2026-12-25T03:00:00Z') }));
  ok('on Christmas Day My Home says Merry Christmas', /Merry Christmas/.test(await page.locator('.miniDashHead').innerText()));
  ok('… and the first open brings a shower of snow', await page.evaluate(() => new Promise(r => setTimeout(() => r(document.querySelectorAll('#xmasShower i').length === 40), 900))));
  if (SHOTS) { await page.waitForTimeout(600); await page.screenshot({ path: SHOTS + '/christmas-day.png' }); }
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(1200);
  ok('… only once', await page.locator('#xmasShower').count() === 0);
  await ctx.close();

  ({ ctx, page } = await open('kanha', { now: new Date('2026-12-22T03:00:00Z'), theme: 'dark' }));
  if (SHOTS) await page.screenshot({ path: SHOTS + '/home-dark.png' });
  await page.click('nav.bottom button[data-tab="profile"]').catch(() => {}); await page.waitForTimeout(500);
  ok('Profile & settings has the switch too', await page.locator('[data-xmas-set]').count() >= 2);
  await ctx.close();

  ({ ctx, page } = await open('kanha', { now: new Date('2026-12-29T03:00:00Z') }));
  s = await look(page);
  ok('after 27 December it is gone by itself', !s.cls && s.snow === 0 && !s.hat, JSON.stringify(s));
  await page.click('#dashCustomizeBtn'); await page.waitForTimeout(200);
  ok('… and so is the switch', await page.locator('[data-xmas-set]').count() === 0);
  await ctx.close();

  ({ ctx, page } = await open('kanha', { now: new Date('2026-12-22T03:00:00Z'), plain: true }));
  s = await look(page);
  ok('a test browser without the flag sees the app as it always is', !s.cls && s.snow === 0 && !s.hat, JSON.stringify(s));
  await ctx.close();
  // The New Year look: 28 to 31 December (the fasting look follows: test-fast-game)
  const mdNow = ymd(new Date()).slice(5), NY_LIVE = mdNow >= '12-28';   // the server here keeps the real date
  const ny = async (now, o = {}) => {
    const c = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: o.w || 390, height: 780 }, deviceScaleFactor: SHOTS ? 2 : 1, timezoneId: 'Asia/Phnom_Penh', reducedMotion: o.still ? 'reduce' : 'no-preference' }), p = await c.newPage();
    p.on('pageerror', e => errors.push('NY ' + e.message)); await p.route('**fonts.g**', r => r.abort()); await pinClock(p, new Date(now));
    await p.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'kanha', pin: '1234' })); localStorage.setItem('gp-xmas-test', '1'); localStorage.setItem('gp-ny-test', '1'); if (a.km) localStorage.setItem('gp-lang', 'km'); if (a.th) localStorage.setItem('gp-theme', a.th); }, o);
    await p.goto(BASE + '/teams.html', { waitUntil: 'load' }); await p.waitForSelector('nav.bottom button', { timeout: 15000 }); await p.waitForTimeout(o.wait || 1500); return { c, p };
  };
  const nyLook = p => p.evaluate(() => { const y = document.getElementById('nyYear'), k = document.getElementById('nySky'); return { ny: document.body.classList.contains('ny'), xmas: document.body.classList.contains('xmas') || !!document.querySelector('#xmasSnow,#xmasLights,.xmasHatSvg'),
    year: y ? y.textContent : '', hat: !!document.querySelector('.miniDashHead .nyHatSvg'), sky: !!k, taps: k ? getComputedStyle(k).pointerEvents : '', front: !!(k && k.classList.contains('front')), parts: _ny.parts.length, wide: document.documentElement.scrollWidth - innerWidth }; });
  mem.beta = { open: { projects: { at: '2026-12-20', by: 'x' } } };
  let n = await ny('2026-12-29T03:00:00Z', { wait: 2600 }), L = await nyLook(n.p);
  ok('from 28 December: 2027 under the header, a party hat, and nothing of Christmas', L.ny && !L.xmas && L.year === '2027' && L.hat && L.wide <= 0, JSON.stringify(L));
  ok('… the first open of the day is a firework show over the page, taking no taps', L.sky && L.front && L.parts > 0 && L.taps === 'none', JSON.stringify(L));
  if (SHOTS) await n.p.screenshot({ path: SHOTS + '/ny-light.png' });
  await n.p.waitForFunction(() => !document.getElementById('nySky').classList.contains('front'), null, { timeout: 25000 }).catch(() => 0); L = await nyLook(n.p);
  ok('… then it goes back behind the page', !L.front, JSON.stringify(L));
  await n.p.click('#nyYear'); await n.p.waitForTimeout(1200); L = await nyLook(n.p);
  ok('a tap on 2027 sets them off again', L.front && L.parts > 0, JSON.stringify(L));
  await n.p.waitForTimeout(4500);
  await n.p.evaluate(() => { S.nyRocketMs = 60; S.nyClimbMs = 60000; S.game.fire = { left: 3 }; window._rnd = Math.random; nyRocketNext_(); }); await n.p.waitForSelector('#nyRocket', { timeout: 4000 });
  await n.p.evaluate(() => { const b = document.getElementById('nyRocket'); b.style.animation = 'none'; b.style.bottom = '300px'; S.nyRocketMs = 600000; });
  if (SHOTS) await n.p.screenshot({ path: SHOTS + '/ny-rocket.png' });
  const rnd0 = Math.random; Math.random = () => 0.1;   // a lucky one (the server is in this process)
  await n.p.click('#nyRocket'); await n.p.waitForTimeout(700); Math.random = rnd0;
  const pop = await n.p.evaluate(() => ({ gone: !document.getElementById('nyRocket'), parts: _ny.parts.length, pop: (document.querySelector('.holPop') || {}).textContent || '', msg: (document.getElementById('msg') || {}).textContent || '', fire: S.game.me.parts.fire }));
  ok('a rocket tapped blows up, and a lucky one gives points', pop.gone && pop.parts > 40 && (NY_LIVE ? /\+5/.test(pop.pop) && /lucky/.test(pop.msg) && pop.fire === 5 : true), JSON.stringify(pop));
  await n.p.evaluate(() => { _ny.parts = []; document.getElementById('main').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 200, clientY: 400 })); });
  ok('a tap on the empty page lights one there', await n.p.evaluate(() => _ny.parts.length > 30));
  await n.p.click('#dashCustomizeBtn'); await n.p.waitForTimeout(200);
  ok('one switch, the New Year one, beside light / dark', await n.p.locator('#dashCustom [data-ny-set]').count() === 2 && await n.p.locator('[data-xmas-set]').count() === 0);
  await n.p.click('#dashCustom [data-ny-set="0"]'); await n.p.waitForTimeout(250); L = await nyLook(n.p);
  ok('Off takes it all away', !L.ny && !L.year && !L.hat && !L.sky, JSON.stringify(L));
  await n.p.reload({ waitUntil: 'load' }); await n.p.waitForSelector('nav.bottom button'); await n.p.waitForTimeout(900); L = await nyLook(n.p);
  ok('… and stays off', !L.ny && !L.sky, JSON.stringify(L)); await n.c.close();
  n = await ny('2026-12-31T03:00:00Z', { th: 'dark', wait: 2600 }); L = await nyLook(n.p);
  ok('New Year’s Eve: 2027, and My Home says Happy New Year', L.year === '2027' && /Happy New Year/.test(await n.p.locator('.miniDashHead').innerText()), JSON.stringify(L));
  if (SHOTS) await n.p.screenshot({ path: SHOTS + '/ny-dark.png' }); await n.c.close();
  n = await ny('2026-12-31T03:00:00Z', { km: true, w: 320, still: true }); L = await nyLook(n.p);
  ok('in Khmer at 320px, reduced motion: the year, no fireworks', L.year === '2027' && !L.sky && L.wide <= 0 && /រីករាយឆ្នាំថ្មី/.test(await n.p.locator('.miniDashHead').innerText()), JSON.stringify(L));
  ok('eight apps to start with: Ask Technical and Teams, not Projects or the Bible (Uriah), nor on one saved while they were', await n.p.evaluate(() => { const six = 'finance,library,khmer,leave,tests,mentor', a = dashLayout_().apps.join(), was = S.me.dashLayout; S.me.dashLayout = { apps: (six + ',projects,bible').split(','), v: 5 }; const b = dashLayout_().apps.join(); S.me.dashLayout = was; const want = six + ',asktech,teamshere'; return a === want && b === want; }));
  await n.p.evaluate(() => { S.me.dashLayout = { apps: 'finance,library,khmer,leave,tests,mentor,projects,bible'.split(','), v: 7 }; render(); });
  const eight = await n.p.evaluate(() => { const its = [...document.querySelectorAll('#qaBar .qaItem')], tops = new Set(its.map(e => Math.round(e.getBoundingClientRect().top))); return { ids: its.map(e => e.getAttribute('data-qa')).join(), rows: tops.size,
    over: its.some((e, i) => i % 4 < 3 && its[i + 1] && [...e.querySelectorAll('.qaLabel')].some(l => { const r = document.createRange(); r.selectNodeContents(l); const m = document.createRange(); m.selectNodeContents(its[i + 1].querySelector('.qaLabel')); return r.getBoundingClientRect().right > m.getBoundingClientRect().left; })) }; });
  ok('someone who adds two: eight apps, two rows of four, no name over the next even in Khmer at 320px', eight.ids === 'finance,library,khmer,leave,tests,mentor,projects,bible' && eight.rows === 2 && !eight.over, JSON.stringify(eight));
  const hit = await n.p.evaluate(() => { const y = document.getElementById('nyYear').getBoundingClientRect(); return [...document.querySelectorAll('header button:not(#nyYear)')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.left < y.right && r.right > y.left && r.top < y.bottom && r.bottom - 6 > y.top; }).map(b => b.id); });
  ok('… and it covers no header button', hit.length === 0, hit.join());
  if (SHOTS) await n.p.screenshot({ path: SHOTS + '/ny-km.png' }); await n.c.close();
  delete mem.beta;
  n = await ny('2027-01-01T03:00:00Z'); L = await nyLook(n.p); ok('in January it is gone by itself', !L.ny && !L.year && !L.hat && !L.sky, JSON.stringify(L)); await n.c.close();
  n = await ny('2026-12-27T03:00:00Z'); L = await nyLook(n.p); ok('on the 27th it is still Christmas, not New Year', !L.ny && L.xmas, JSON.stringify(L)); await n.c.close();
  n = await ny('2027-01-06T03:00:00Z', { wait: 1200 });
  await n.p.evaluate(() => { S.gameEarnMs = 50; const me = S.game.me; window._run = run; run = function (fn, a, ok2) { if (fn === 'getGame') return ok2(Object.assign({}, S.game, { me: Object.assign({}, me, { pts: me.pts + 60 }) })); return window._run.apply(null, arguments); }; gameEarned_('saveProject', ['', '', { id: 'x', status: 'done' }], { ok: true }); });
  await n.p.waitForTimeout(250);
  ok('finishing a project floats its points up at once', await n.p.evaluate(() => (document.querySelector('.holPop') || {}).textContent) === '+60 ⭐');
  ok('… opening one or saving it unfinished asks nothing', await n.p.evaluate(() => { _gameEarnT = 0; gameEarned_('saveProject', ['', '', { id: 'x', status: 'doing' }], { ok: true }); gameEarned_('saveGpTask', ['', '', { id: 'x', title: 'a' }], { ok: true }); gameEarned_('saveProject', ['', '', { status: 'done' }], { ok: false }); return _gameEarnT === 0; })); await n.c.close();
  // Christmas Day: the whole screen, once a person
  const day = async (user, now, o = {}) => {
    const c = await browser.newContext({ viewport: { width: o.w || 390, height: o.h || 780 }, timezoneId: 'Asia/Phnom_Penh', reducedMotion: 'no-preference' }), p = await c.newPage();
    p.on('pageerror', e => errors.push(user + ' ' + e.message)); await p.route('**fonts.g**', r => r.abort());
    await p.addInitScript(a => { if (a.user) localStorage.setItem('gp-staff', JSON.stringify({ user: a.user, pin: '1234' })); localStorage.setItem('gp-xmascard-test', '1'); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { user, km: !!o.km });
    await pinClock(p, new Date(now)); await p.goto(BASE + '/teams.html' + (o.q || ''), { waitUntil: 'load' }); await p.waitForTimeout(o.wait || 1800); return { c, p };
  };
  const up = (p) => p.evaluate(() => { const e = document.getElementById('xmasCard'); if (!e) return null; const r = e.getBoundingClientRect(), b = document.getElementById('xmasCardGo').getBoundingClientRect();
    return { text: e.innerText, full: r.width === innerWidth && r.height === innerHeight, side: e.scrollWidth > innerWidth, btn: b.bottom <= innerHeight, top: document.elementFromPoint(innerWidth / 2, 5).closest('#xmasCard') !== null }; });
  const XD = '2026-12-25T05:00:00Z';
  let d = await day('kanha', XD), u1 = await up(d.p);
  ok('Christmas Day: the whole screen says Merry Christmas, Jesus loves you, and thank you for being family', !!u1 && u1.full && u1.top && u1.btn && /Merry Christmas/i.test(u1.text) && /Kanha/.test(u1.text) && /Jesus loves you/.test(u1.text) && /grateful.*family, YWAM GP/.test(u1.text), JSON.stringify(u1));
  if (process.env.XM_SHOTS) await d.p.screenshot({ path: process.env.XM_SHOTS + '/card-en.png' });
  await d.p.click('#xmasCardGo'); await d.p.waitForTimeout(700);
  ok('… one tap and the app is there', !(await up(d.p)) && await d.p.$('nav.bottom button') !== null);
  await d.p.reload({ waitUntil: 'load' }); await d.p.waitForTimeout(1600);
  ok('… and it doesn’t come again that day', !(await up(d.p))); await d.c.close();
  d = await day('kanha', XD, { km: true, w: 320, h: 568 }); u1 = await up(d.p);
  ok('in Khmer on a small phone it fits the width and can be closed', !!u1 && /ព្រះយេស៊ូវស្រឡាញ់អ្នក/.test(u1.text) && !u1.side && !/Merry|Jesus/.test(u1.text), JSON.stringify(u1));
  if (process.env.XM_SHOTS) await d.p.screenshot({ path: process.env.XM_SHOTS + '/card-km.png' });
  await d.p.keyboard.press('Escape'); await d.p.waitForTimeout(600); ok('… Esc closes it too', !(await up(d.p))); await d.c.close();
  d = await day('dara', XD); await d.p.click('#xmasCardGo'); await d.p.waitForTimeout(600);
  const who = await d.p.evaluate(() => { const r = {}, t = (f) => { localStorage.removeItem('gp-xmas-card'); f(); const v = xmasCardOn_(); S.guest = S.board = S.student = S.teamApp = S.demo = null; return v; };
    r.student = t(() => { S.student = true; }); r.team = t(() => { S.teamApp = { on: 1 }; }); r.board = t(() => { S.board = { id: 'b' }; S.guest = true; }); r.guest = t(() => { S.guest = true; }); r.preview = t(() => { S.demo = true; }); return r; });
  ok('students, teams and the board get it too; a guest or the preview doesn’t', who.student && who.team && who.board && !who.guest && !who.preview, JSON.stringify(who)); await d.c.close();
  d = await day('', XD); ok('nobody signed in: the sign-in screen, no card', !(await up(d.p))); await d.c.close();
  d = await day('kanha', '2026-12-26T05:00:00Z'); ok('the day after: gone', !(await up(d.p))); await d.c.close();
  ok('no script errors', errors.length === 0, errors.join(' | '));
} catch (e) { fail++; console.log('FAIL threw: ' + (e && e.stack || e)); }
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
