/* The week’s board in the page (teams/20-game.js): the line on My Home, Team → This week. Made-up people. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('game-ui');
const OUT = tmpDir('game-ui-out');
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
  await page.addInitScript(a => { Object.keys(a.ls || {}).forEach(k => localStorage.setItem(k, a.ls[k])); if (a.u) localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.board) localStorage.setItem('gp-board', JSON.stringify({ user: a.board, pin: '4321' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km, board: opts.board || '', ls: opts.ls || {} });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  if (user || opts.board) await page.waitForSelector('nav.bottom button', { timeout: 15000 }); else await page.waitForSelector('#loginBtn', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', e => e.innerText);
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
mem.staff[0].isAdmin = true;
mem.staff[0].isAdmin = true;
const KH = /[ក-៿]/;
const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const day = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const nowIso = new Date().toISOString();
mem.staff.push(mk({ id: 'st6', name: 'Pich Poipet', username: 'pich', email: 'p@e.com', campus: 'poipet' }));
mem.staff.push(mk({ id: 'st7', name: 'Ev Sixth', username: 'ev', email: 'e@e.com' }));
mem.lastSeen = { started: '2026-01-01', seen: {}, days: { st1: [day(today, -1), today], st5: [day(today, -2), day(today, -1), today], st2: [today], st7: [today], st6: [today] } };
mem.staff.find(x => x.id === 'st5').libRead = { 'atomic-habits': today };
/* Mark ticks two habits today as well, so he is second on any day of the week — on a Monday his yesterday is last week's (it failed on 23 Nov 2026) */
/* All time: a banked first week where Ev did a lot — she leads all time, though not this week */
mem.gameWeeks = { weeks: { '2026-11-16': { st7: 500, st1: 40 } } };
mem.dailyLogs = [{ staffId: 'st5', date: today, habits: { bible: true, prayer: true }, updated: nowIso }, { staffId: 'st7', date: today, habits: { bible: true }, updated: nowIso }, { staffId: 'st1', date: today, habits: { bible: true, prayer: true }, updated: nowIso }];

/* ---------- 1. My Home ---------- */
{
  const { ctx, page } = await open('mark');
  const line = await page.$eval('#gameHome', e => e.innerText).catch(() => '');
  ok('My Home has my streak, points and place', /🔥 2/.test(line) && new RegExp('⭐ ' + (new Date(today + 'T00:00:00Z').getUTCDay() === 1 ? 11 : 16) + '\\b').test(line) && /#2 of 6/.test(line), line.replace(/\n/g, ' | '));
  const above = await page.evaluate(() => { const g = document.getElementById('gameHome'), h = document.querySelector('.myHero'); return g && h ? g.getBoundingClientRect().top < h.getBoundingClientRect().top : null; });
  ok('it sits above the summary card', above === true, String(above));
  ok('seven dots for the week', await page.$$eval('#gameHome .gameDots i', e => e.length) === 7);
  if (process.env.GP_SHOT) await page.screenshot({ path: process.env.GP_SHOT + '/home.png' });
  ok('no reading row on the card by default (Nov 2026: books come as notes; ＋ can add the row)', !(await page.$('#libHome')));
  await page.evaluate(() => { S.me.dashLayout = { apps: [], widgets: [], rows: ['sched', 'base', 'reading'], v: 2 }; render(); }); await page.waitForTimeout(200);
  const rd = await page.evaluate(() => { const c = document.getElementById('libHome'); return c ? { text: c.innerText.replace(/\s+/g, ' '), inHero: !!c.closest('.myHero'), h: c.getBoundingClientRect().height } : null; });
  ok('added back, reading is one small row in the summary card, saying what a book is worth', !!rd && /Read a book/.test(rd.text) && /30 points/.test(rd.text) && rd.inHero && rd.h < 80, JSON.stringify(rd));
  ok('… and no Reading card of its own any more', !(await page.$('#sec-reading')) && !(await page.$('.card.libHome')));
  await page.click('#gameHome'); await page.waitForTimeout(300);
  if (process.env.GP_SHOT) await page.screenshot({ path: process.env.GP_SHOT + '/board.png', fullPage: true });

  /* ---------- 2. the board ---------- */
  const txt = await main(page);
  ok('it opens Team on This week', /This week/i.test(txt) && await page.$('[data-teammode="game"].on') !== null);
  ok('the campus together comes first', /4 of 6 active this week/.test(await page.$eval('#gameCampus', e => e.innerText)), await page.$eval('#gameCampus', e => e.innerText));
  const rows = await page.$$eval('#gameList .gameRow', els => els.map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  ok('Di leads, then me', /Di Sok/.test(rows[0]) && /🥇/.test(rows[0]) && /Mark Hill/.test(rows[1]) && /you/.test(rows[1]), rows.join(' / '));
  ok('my row is marked', await page.$('#gameList .gameRow.me') !== null);
  ok('everyone with points is there; the other campus is not', /Ev Sixth/.test(rows.join(' ')) && !/Pich Poipet/.test(rows.join(' ')));
  ok('people with no points are a count, not a list', /2 more have no points yet/.test(txt), '');
  ok('no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.click('#gameHow summary'); await page.waitForTimeout(150);
  const how = await page.$eval('#gameHow', e => e.innerText);
  ok('where my points came from', /Opened the app/.test(how) && /check-in gives no points/.test(how) && /Streak bonus/.test(how), '');
  await page.click('[data-gametab="books"]'); await page.waitForTimeout(200);
  const bk = await page.$eval('#gameBooks', e => e.innerText.replace(/\s+/g, ' '));
  ok('Readers: books this year, and what a book is worth', /Di Sok/.test(bk) && /📚 1/.test(bk) && /30 points/.test(bk) && !/Mark Hill/.test(bk), bk.slice(0, 120));
  await page.click('[data-gametab="min"]'); await page.waitForTimeout(200);
  ok('ministries by average', /Average points a person/.test(await main(page)) || /No ministry has two people/.test(await main(page)));
  /* All time (Nov 2026, Andrew) */
  const meAll = await page.$eval('#gameMeAll', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
  const wkMark = await page.evaluate(() => S.game.me.pts);
  ok('my card has my all-time points and place', new RegExp('🏆 ' + (40 + wkMark) + ' points all time · #2').test(meAll) || /points all time/.test(meAll) && await page.evaluate(() => S.game.me.all >= 40 + S.game.me.pts), meAll);
  await page.click('#gameTabAll'); await page.waitForTimeout(200);
  const at = await page.$$eval('#gameAllTime .gameRow', els => els.map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  ok('All time: Ev leads with her banked week, though not first this week', /Ev Sixth/.test(at[0]) && /🥇/.test(at[0]) && /\b5\d\d\b/.test(at[0]) && !/Ev Sixth/.test(rows[0]), at.join(' / '));
  ok('… each row says this week too; mine is marked', /points this week/.test(at[0]) && await page.$('#gameAllTime .gameRow.me') !== null);
  const atTxt = await page.$eval('#gameAllTime', e => e.innerText);
  ok('… and says since when', /since the board began on 16 Nov/.test(atTxt) && /this one included/.test(atTxt), atTxt.slice(0, 120));
  ok('… the foot says all time keeps adding up', /All time keeps adding up/.test(await main(page)));
  ok('… no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  if (process.env.GP_SHOT) await page.screenshot({ path: process.env.GP_SHOT + '/alltime.png', fullPage: true });
  await page.click('[data-gametab="people"]'); await page.waitForTimeout(200);
  await page.click('#gameMeAll'); await page.waitForTimeout(200);
  ok('the line on my card opens All time', await page.$('#gameAllTime') !== null);
  await page.click('[data-gametab="people"]'); await page.waitForTimeout(200);
  await page.click('[data-gamecampus="poipet"]'); await page.waitForSelector('#gameList', { timeout: 5000 }); await page.waitForTimeout(200);
  const pp = await main(page);
  ok('the other campus loads on demand', /Pich Poipet/.test(pp) && !/Di Sok/.test(pp) && await page.$('#gameMe') === null);
  await page.click('[data-gamecampus="siemreap"]'); await page.waitForTimeout(300);

  ok('there is no switch to step off', await page.$('#gameShowMe') === null && !/Show me on the board/.test(await main(page)));
  await page.click('#gameList .gameRow:first-child'); await page.waitForTimeout(400);
  ok('a row opens the person', /Di Sok/.test(await main(page)) && await page.$('#gameList') === null);
  await ctx.close();
}

/* ---------- 3. the streak bonus, the holiday catch, the slide-down reminder (Nov 2026, Andrew) ---------- */
{
  const { ctx, page } = await open('di', { ls: { 'gp-hol-test': '1' } });
  const line = await page.$eval('#gameHome', e => e.innerText);
  ok('on a 3-day streak: My Home says +20% streak bonus', /\+20% streak bonus/.test(line), line.replace(/\n/g, ' | '));
  const md = today.slice(5), season = md >= '11-15' || md <= '01-06';
  if (!season) ok('out of season: nothing falls', await page.evaluate(() => !holOn_()));
  else {
    const before = await page.evaluate(() => S.game.me.pts);
    await page.evaluate(() => { clearTimeout(_hol.timer); _hol.timer = 0; S.holMs = 150; holSchedule_(); });
    await page.waitForSelector('#holDrop', { timeout: 3000 });
    ok('now and then, a snowflake or a candy cane falls', await page.evaluate(() => { const b = document.getElementById('holDrop'); return !!b && getComputedStyle(b).position === 'fixed' && /Catch the (snowflake|candy cane)/.test(b.getAttribute('aria-label')); }));
    if (process.env.GP_SHOT) { await page.waitForTimeout(2500); await page.screenshot({ path: process.env.GP_SHOT + '/holiday.png' }); }
    await page.evaluate(() => { S.holMs = 1e9; document.getElementById('holDrop').click(); });
    await page.waitForTimeout(800);
    ok('a tap catches it: +5 on the server (+20% on a streak) and on My Home at once', mem.holidayCatch.catches.st5[today] === 1 && await page.evaluate(b => S.game.me.pts >= b + 5 && S.game.me.parts.holiday === 5, before) && new RegExp('⭐ ' + (await page.evaluate(() => S.game.me.pts))).test(await page.$eval('#gameHome', e => e.innerText)), String(before));
    ok('… with a word that says so', /You caught a (snowflake|candy cane)! \+5 points/.test(await page.$eval('#msg', e => e.textContent)));
    ok('… and two more to catch today', await page.evaluate(() => S.game.holiday.left === 2 && !document.getElementById('holDrop')));
    mem.holidayCatch.catches.st5[today] = 3;
    await page.evaluate(() => new Promise(r => run('getGame', [S.auth.user, S.auth.pin, S.me.campus], d => { S.game = d; r(); })));
    await page.evaluate(() => { clearTimeout(_hol.timer); _hol.timer = 0; S.holMs = 100; holSchedule_(); });
    await page.waitForTimeout(500);
    ok('none left today: nothing more falls', await page.evaluate(() => !document.getElementById('holDrop') && !holOn_()));
    await page.click('#gameHome'); await page.waitForTimeout(300); await page.click('#gameHow summary'); await page.waitForTimeout(150);
    ok('the board lists what was caught', /Snowflakes and candy canes caught/.test(await page.$eval('#gameHow', e => e.innerText)));
  }
  await ctx.close();
}
/* ---------- 3b. Santa, and the points sheet on opening the app (Nov 2026, the rollout) ---------- */
{
  /* the points sheet on opening the app was turned off (Nov 2026, Andrew: "stop the pop up about the leaderboard") */
  const { ctx, page } = await open('di', { ls: { 'gp-intro-test': '1' } });
  await page.waitForTimeout(1500);
  ok('opening the app: no points sheet pops up any more', !(await page.$('#gameIntro')) && await page.evaluate(() => !gameIntroOn_()));
  ok('… the line on My Home still opens the board', !!(await page.$('#gameHome')));
  await ctx.close();
}
{
  const { ctx, page } = await open('di', { ls: { 'gp-santa-test': '1' } });
  const md = today.slice(5), season = md >= '11-15' || md <= '01-06';
  if (!season) ok('out of season: no Santa', await page.evaluate(() => !santaOn_()));
  else {
    await page.evaluate(() => { S.santaFlyMs = 20000; });
    await page.waitForSelector('#santaFly', { timeout: 8000 });
    ok('a few seconds after the app opens, Santa flies across', await page.evaluate(() => { const b = document.getElementById('santaFly'); return !!b && getComputedStyle(b).position === 'fixed' && b.getAttribute('aria-label') === 'Catch Santa' && !!b.querySelector('.santaMan svg') && !!b.querySelector('.santaGrump svg'); }));
    ok('… drawn with a white beard, and the little green grump rides along', await page.evaluate(() => { const b = document.getElementById('santaFly'); const fills = [...b.querySelectorAll('.santaMan svg path')].map(p => p.getAttribute('fill')); return fills.includes('#FFFFFF') && [...b.querySelectorAll('.santaGrump svg path')].some(p => p.getAttribute('fill') === '#7BB33A'); }));
    if (process.env.GP_SHOT) { await page.waitForTimeout(9000); await page.screenshot({ path: process.env.GP_SHOT + '/santa.png' }); }
    const before = await page.evaluate(() => S.game.me.pts);
    await page.evaluate(() => { S.santaGapMs = 400; S.santaFlyMs = 1500; document.getElementById('santaFly').click(); });
    await page.waitForTimeout(800);
    ok('a tap catches him: +5 points on the server and on My Home', mem.holidayCatch.santa.st5[today] === 1 && await page.evaluate(b => S.game.me.pts >= b + 5 && S.game.me.parts.santa === 5, before) && new RegExp('⭐ ' + (await page.evaluate(() => S.game.me.pts))).test(await page.$eval('#gameHome', e => e.innerText)), String(before));
    ok('… with a word that says so', /You caught Santa! \+5 points/.test(await page.$eval('#msg', e => e.textContent)));
    await page.waitForSelector('#santaFly', { timeout: 4000 }).catch(() => {});
    ok('he comes round again a few minutes later (sped up here)', !!(await page.$('#santaFly')));
    await page.waitForSelector('#santaFly', { state: 'detached', timeout: 4000 }).catch(() => {});
    await page.waitForSelector('#santaFly', { timeout: 4000 }).catch(() => {});
    ok('… and again if he got away', !!(await page.$('#santaFly')));
    mem.holidayCatch.santa.st5[today] = 5;
    await page.evaluate(() => new Promise(r => run('getGame', [S.auth.user, S.auth.pin, S.me.campus], d => { S.game = d; r(); })));
    await page.waitForSelector('#santaFly', { state: 'detached', timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(1500);
    ok('five caught today: he stops coming', await page.evaluate(() => !document.getElementById('santaFly') && !santaOn_()));
    await page.click('#gameHome'); await page.waitForTimeout(300); await page.click('#gameHow summary'); await page.waitForTimeout(150);
    ok('the board lists Santa caught', /Santa caught/.test(await page.$eval('#gameHow', e => e.innerText)));
  }
  await ctx.close();
}
{
  const { ctx, page } = await open('di', { ls: { 'gp-banner-test': '1' } });
  /* dated late today, so it is the newest even on a Tuesday, when the check-in nudge is dated today too */
  await page.evaluate(() => { GP_BELL_NUDGES = true; S.bannerShowMs = 60000; S.bannerGapMs = 300; S.broadcasts = [{ created: todayStr() + 'T23:59:59', text: 'Team lunch at noon' }]; });
  await page.waitForSelector('#gpBanner.on', { timeout: 8000 });
  const first = await page.evaluate(() => visibleNotifItems_().filter(x => !x.bellOnly)[0].text);
  ok('a reminder slides down from the top: the newest in the bell', (await page.$eval('#gpBanMsg', e => e.textContent)) === first && first === '📣 Announcement: Team lunch at noon' && await page.evaluate(() => document.getElementById('gpBanner').getBoundingClientRect().top < 80), first);
  ok('no box on My Home for the Tuesday check-in any more', !(await page.$('#tueCheckin')));
  if (process.env.GP_SHOT) await page.screenshot({ path: process.env.GP_SHOT + '/banner.png' });
  /* let it finish sliding in first: measured mid-slide it can sit above the top of the screen, where a mouse can't reach */
  await page.waitForFunction(() => { const e = document.getElementById('gpBanner'); return e && e.getBoundingClientRect().top >= 0; }, null, { timeout: 3000 }).catch(() => {});
  const bb = await page.$eval('#gpBanner', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.move(bb.x, bb.y); await page.mouse.down(); await page.mouse.move(bb.x, bb.y - 25, { steps: 4 }); await page.mouse.move(bb.x, bb.y - 70, { steps: 4 }); await page.mouse.up();
  await page.waitForTimeout(450);
  ok('swiped up, it goes — and stays in the bell', !(await page.$('#gpBanner.on')) && await page.evaluate(() => visibleNotifItems_().some(x => /Team lunch/.test(x.text)) && !S.bellOpen));
  await page.waitForSelector('#gpBanner.on', { timeout: 5000 });
  const second = await page.$eval('#gpBanMsg', e => e.textContent);
  ok('the next one comes after, never the same one twice in a day', second !== first && /Don’t forget to set your three goals|check-in|numbers/.test(second), second);
  await page.evaluate(() => { S.view = 'team'; render(); });
  const goals = /goals/.test(second);
  await page.click('#gpBanMsg'); await page.waitForTimeout(500);
  if (goals) ok('a tap does the one thing: Set them → My Home, bell closed', await page.evaluate(() => S.view === 'week' && !S.bellOpen && !document.getElementById('gpBanner')));
  else ok('a tap does the one thing, bell closed', await page.evaluate(() => S.view !== 'team' && !S.bellOpen));
  await page.waitForTimeout(800);
  const third = await page.$eval('#gpBanMsg', e => e.textContent).catch(() => '');
  if (third) { await page.click('#gpBanX'); await page.waitForTimeout(450); ok('✕ sends it away too', !(await page.$('#gpBanner.on'))); }
  ok('each one once a day: they are remembered', await page.evaluate(f => Object.keys(JSON.parse(localStorage.getItem('gp-banner-seen'))).some(k => k.indexOf('Team lunch') > -1), first));
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(700);
  await page.evaluate(() => { S.broadcasts = [{ created: todayStr() + 'T23:59:59', text: 'Team lunch at noon' }]; S.bannerGapMs = 300; });
  await page.waitForTimeout(5000);
  ok('reopened the same day: what was shown is not shown again', !/Team lunch/.test(await page.$eval('#gpBanMsg', e => e.textContent).catch(() => '')));
  await ctx.close();
}
{
  /* Dec 2026, Andrew: "It's becoming too much" — on a phone, Santa at most twice a day, 3 hours apart; snowflakes 3, an hour apart */
  const { ctx, page } = await open('di', { ls: { 'gp-santa-test': '1', 'gp-hol-test': '1', 'gp-fly-cap-test': '1' } });
  const cap = await page.evaluate(() => {
    const now = Date.now(), set = (x) => lsSet('gp-fly-day', JSON.stringify(Object.assign({ d: todayStr() }, x)));
    lsDel('gp-fly-day'); const fresh = flyOk_('santa', SANTA_DAY_FLIGHTS, SANTA_DAY_GAP_MS) && flyOk_('hol', HOL_DAY_DROPS, HOL_DAY_GAP_MS);
    set({ santa: 1, santaAt: now - 3600e3 }); const soon = flyOk_('santa', SANTA_DAY_FLIGHTS, SANTA_DAY_GAP_MS);
    set({ santa: 1, santaAt: now - 4 * 3600e3 }); const later = flyOk_('santa', SANTA_DAY_FLIGHTS, SANTA_DAY_GAP_MS);
    set({ santa: 2, santaAt: now - 5 * 3600e3 }); const twice = flyOk_('santa', SANTA_DAY_FLIGHTS, SANTA_DAY_GAP_MS);
    set({ hol: 3, holAt: now - 5 * 3600e3 }); const three = flyOk_('hol', HOL_DAY_DROPS, HOL_DAY_GAP_MS);
    lsSet('gp-fly-day', JSON.stringify({ d: '2020-01-01', santa: 2, hol: 3 })); const nextDay = flyOk_('santa', SANTA_DAY_FLIGHTS, SANTA_DAY_GAP_MS) && flyOk_('hol', HOL_DAY_DROPS, HOL_DAY_GAP_MS);
    lsDel('gp-fly-day');
    return { fresh, soon, later, twice, three, nextDay };
  });
  ok('calmer: Santa flies at most twice a day, 3 hours apart; at most three snowflakes a day', cap.fresh && !cap.soon && cap.later && !cap.twice && !cap.three && cap.nextDay, JSON.stringify(cap));
  if (await page.evaluate(() => santaOn_())) {
    await page.evaluate(() => { lsSet('gp-fly-day', JSON.stringify({ d: todayStr(), santa: 2, santaAt: Date.now() })); S.santaMs = 200; _santa.started = false; santaSchedule_(); });
    await page.waitForTimeout(900);
    ok('… so with today’s two flights done, he doesn’t come again', !(await page.$('#santaFly')));
  }
  await ctx.close();
}
{
  const { ctx, page } = await open('di');
  await page.waitForTimeout(5000);
  ok('under a test browser without the flag, nothing slides, falls, flies or pops up (other tests are not disturbed)', !(await page.$('#gpBanner')) && !(await page.$('#holDrop')) && !(await page.$('#santaFly')) && !(await page.$('#gameIntro')));
  await ctx.close();
}
{ /* Dec 2026, Andrew: "Can you stop the notifications. It's becoming too much" — off for everyone; the bell keeps them */
  const src = fs.readFileSync(path.join(PUBLIC, 'teams', '19-ux.js'), 'utf8');
  ok('the slide-down reminders are off for everyone (GP_BANNER_ON=false, and the check reads it)', /var GP_BANNER_ON=false;/.test(src) && /if\(!GP_BANNER_ON && !lsGet\('gp-banner-test'\)\) return false;/.test(src));
}

/* ---------- 3b. habits marked the next day carry the day streak on (Nov 2026, Andrew) ---------- */
{
  const { ctx, page } = await open('ev');
  const s0 = await page.evaluate(() => S.game.me.streak);
  ok('Ev forgot yesterday: a one-day streak', s0 === 1, String(s0));
  await page.evaluate(() => { const m = document.getElementById('dhMore'); if (m && m.getAttribute('aria-expanded') !== 'true') m.click(); }); await page.click('[data-dashhabit="past"]'); await page.waitForTimeout(300);
  await page.click('[data-habitpast="bible"]'); await page.waitForTimeout(1500);
  const line = await page.$eval('#gameHome', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
  ok('marking yesterday\'s habit carries the streak on, on My Home at once', /🔥 2\b/.test(line) && await page.evaluate(() => S.game.me.streak === 2), line);
  await ctx.close();
}

/* ---------- 4. Khmer, a small phone, and who gets none of it ---------- */
{
  const { ctx, page } = await open('mark', { km: true, small: true });
  const line = await page.$eval('#gameHome', e => e.innerText);
  ok('Khmer on My Home', KH.test(line) && !/points this week|in a row/.test(line), line.replace(/\n/g, ' | '));
  await page.click('#gameHome'); await page.waitForTimeout(300);
  const txt = await main(page);
  ok('Khmer on the board', !/active this week|People\b|Ministries/.test(txt), '');
  ok('fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.click('#gameTabAll'); await page.waitForTimeout(200);
  const kat = await main(page);
  ok('All time in Khmer, and it fits', !/All time|since the board began|this week/.test(kat) && KH.test(kat) && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), kat.slice(0, 160));
  if (process.env.GP_SHOT) await page.screenshot({ path: process.env.GP_SHOT + '/alltime-km.png', fullPage: true });
  await ctx.close();
}
{
  const { ctx, page } = await open('', { board: 'mary' });
  ok('a board member has no board line', await page.$('#gameHome') === null && await page.$('[data-teammode="game"]') === null);
  await ctx.close();
}
ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
