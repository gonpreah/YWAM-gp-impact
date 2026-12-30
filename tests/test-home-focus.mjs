/* My Home in three horizons (teams/56-home.js, Dec 2026, Uriah): this quarter's rocks (a person's own, `_me`, and those with
   their name on them), this week's three goals and tasks, today's tasks and habits, then their ministry; the Calendar in the
   bottom bar where Health was; the weekly check-in opening itself on a Tuesday. A person's own rocks are theirs alone.
   All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinClock } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('homefocus');
const OUT = tmpDir('homefocus-out');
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
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.tue) localStorage.setItem('gp-tue-test', '1'); }, { u: user, tue: !!opts.tue });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(900);
  return { ctx, page };
}
const call = async (fn, args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json());
const ymd = d => new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10);

try {
  /* ---------- a person's own rocks: theirs alone ---------- */
  let r = await call('saveRock', ['kanha', '1234', { campus: 'siemreap', dept: '_me', ministry: '', title: 'Read through the Gospels', status: 'on' }]);
  const mine = (r.rocks || []).find(x => x.id === r.saved) || {};
  ok('anyone can set a rock of their own, and sees it in the answer', r.ok && mine.dept === '_me' && mine.owner === 'st2', JSON.stringify(mine));
  r = await call('saveRock', ['kanha', '1234', { campus: 'poipet', dept: '_me', ministry: 'Cafe', title: 'Elsewhere', owner: 'st3' }]);
  const el = (r.rocks || []).find(x => x.id === r.saved) || {};
  ok('… always on their own campus, owned by them, with no ministry', r.ok && el.campus === 'siemreap' && el.owner === 'st2' && !el.ministry, JSON.stringify(el));
  for (const t of ['Three', 'Four', 'Five']) await call('saveRock', ['kanha', '1234', { campus: 'siemreap', dept: '_me', title: t }]);
  r = await call('saveRock', ['kanha', '1234', { campus: 'siemreap', dept: '_me', title: 'Six' }]);
  ok('five a quarter at most', !r.ok && r.err === 'dept_full', JSON.stringify(r));
  for (const u of ['dara', 'vuthy']) {
    const b = await call('getMyBoot', [u, '1234']);
    ok(u + ' never sees someone else’s own rocks — not in the boot', b.ok && !(b.rocks || []).some(x => x.dept === '_me'), (b.rocks || []).length + ' rocks');
  }
  r = await call('saveRock', ['dara', '1234', { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', title: 'Cafe rock' }]);
  ok('… nor in the answer to their own save', r.ok && !(r.rocks || []).some(x => x.dept === '_me'));
  r = await call('saveRock', ['dara', '1234', { id: mine.id, campus: 'siemreap', dept: '_me', title: 'Taken over' }]);
  const still = async () => ((await call('getMyBoot', ['kanha', '1234'])).rocks || []).find(x => x.id === mine.id) || {};
  ok('… and can’t change it (a save naming its id makes a rock of their own instead)', (await still()).title === 'Read through the Gospels' && (!r.ok || r.saved !== mine.id));
  r = await call('deleteRock', ['dara', '1234', mine.id]);
  ok('… or delete it', !!(await still()).id);
  r = await call('saveRock', ['vuthy', '1234', { id: mine.id, campus: 'siemreap', dept: '_me', title: 'Leader edit' }]);
  ok('… not even Campus Leadership', (await still()).title === 'Read through the Gospels' && r.saved !== mine.id);
  const lo = await call('getMyBoot', ['kanha', '1234']);
  ok('the owner sees all five', (lo.rocks || []).filter(x => x.dept === '_me').length === 5);

  /* ---------- the tasks for today and the week ---------- */
  const gt = await call('getGpTasks', ['kanha', '1234']);
  const inbox = (gt.lists || []).find(l => l.scope === 'personal');
  const today = ymd(new Date()), later = ymd(new Date(Date.now() + 30 * 864e5));
  await call('saveGpTask', ['kanha', '1234', { listId: inbox.id, title: 'Call the printer', due: today }]);
  await call('saveGpTask', ['kanha', '1234', { listId: inbox.id, title: 'Far away thing', due: later }]);
  const b2 = await call('getMyBoot', ['kanha', '1234']);
  const I = b2.gpTaskInfo || {};
  ok('the boot carries the Inbox and the open tasks', I.inboxId === inbox.id && (I.todo || []).some(x => x.title === 'Call the printer'), JSON.stringify(I).slice(0, 200));
  ok('… every open one, soonest first (the Tasks widget lists them all; Home\'s lists filter by day)', (I.todo || []).findIndex(x => x.title === 'Call the printer') < (I.todo || []).findIndex(x => x.title === 'Far away thing'));

  /* ---------- the page ---------- */
  const { ctx, page } = await open('kanha');
  if (process.env.HF_SHOTS) { fs.mkdirSync(process.env.HF_SHOTS, { recursive: true }); await page.screenshot({ path: process.env.HF_SHOTS + '/home.png', fullPage: true }); }
  ok('the bottom bar: four, roomier — My Home, My Ministry, Team, Profile', (await page.$$eval('nav.bottom button', b => b.map(x => x.dataset.tab).join())) === 'week,ministry,team,profile');
  const order = await page.$$eval('#hmQuarter, #sec-goals, #hmToday, #hmMinistry', els => els.map(e => e.id));
  ok('My Home in order: the quarter, the week’s goals, today, then my ministry', order.join() === 'hmQuarter,sec-goals,hmToday,hmMinistry', order.join());
  const q = await page.$eval('#hmQuarter', e => e.innerText);
  ok('this quarter shows my own rocks', /Read through the Gospels/.test(q) && /Five/.test(q), q.slice(0, 160));
  /* the base's rocks on every leader's My Home */
  ok('someone who leads nothing has no base rocks on My Home', !(await page.$('#hmBase')));
  await call('saveRock', ['vuthy', '1234', { campus: 'siemreap', dept: 'Campus Leadership', ministry: '', owner: '', title: 'Open the new house' }]);
  await call('saveRock', ['bopha', '1234', { campus: 'poipet', dept: 'Campus Leadership', ministry: '', owner: '', title: 'Poipet only rock' }]);
  { const L = await open('vuthy'); const tx = await L.page.$eval('#hmBase', e => e.innerText).catch(() => '');
    ok('a leader sees the base’s rocks for this quarter on My Home, their own campus only', /Open the new house/.test(tx) && !/Poipet only/.test(tx) && /on track/i.test(tx), tx.slice(0, 160));
    ok('… with a way to the leadership rocks', !!(await L.page.$('#hmBaseOpen')));
    if (process.env.HF_SHOTS) await L.page.screenshot({ path: process.env.HF_SHOTS + '/leader-home.png', fullPage: true });
    await L.ctx.close(); }
  /* Dec 2026: someone whose job is YWAM GP itself is a leader too — they were left out — and a mentor's two 1-on-1 scores */
  { const lm = (() => { const t = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); let y = +t.slice(0, 4), m = +t.slice(5, 7) - 1; if (m < 1) { m = 12; y--; } return y + '-' + String(m).padStart(2, '0'); })();
    mem.staff.forEach(p => { if (p.id === 'st4') { p.mentorId = 'st6'; p.mentorStatus = 'approved'; } if (p.id === 'st3') { p.mentorId = 'st4'; p.mentorStatus = 'approved'; } });
    mem.oneOnOnes = ([{ id: 'h1', fromId: 'st6', toId: 'st4', menteeId: 'st4', status: 'held', heldOn: lm + '-08' }, { id: 'h2', fromId: 'st4', toId: 'st3', menteeId: 'st3', status: 'held', heldOn: lm + '-09' }, { id: 'h3', fromId: 'st4', toId: 'st3', menteeId: 'st3', status: 'held', heldOn: lm + '-19' }]);
    const G = await open('uri'); const tx = await G.page.$eval('#hmBase', e => e.innerText).catch(() => '');
    ok('someone on YWAM GP’s own team (no campus department) sees the leadership rocks of the campus they live on', /Open the new house/.test(tx) && !/Poipet only/.test(tx), tx.slice(0, 160));
    const sc = await G.page.$eval('#ooScore', e => e.innerText).catch(() => '');
    ok('a mentor’s My Home has last month’s two scores: my 1-on-1s, and my mentees’ 1-on-1s', /1-on-1s ·/.test(sc) && (await G.page.$eval('#ooScMine', e => e.dataset.pct)) === '50' && /1 of 2 held/.test(sc) && (await G.page.$eval('#ooScTheirs', e => e.dataset.pct)) === '100' && /Vuthy 100%/.test(sc), sc.slice(0, 200));
    await G.page.click('#ooScore'); await G.page.waitForTimeout(400);
    ok('… a tap opens Mentorship', (await G.page.evaluate(() => S.view)) === 'mentor');
    await G.ctx.close();
    const V = await open('vuthy');
    ok('someone with one level of mentees has the one score', (await V.page.$eval('#ooScMine', e => e.dataset.pct)) === '100' && !(await V.page.$('#ooScTheirs')));
    await V.ctx.close();
    ok('someone who mentors nobody has no such card', !(await page.$('#ooScore'))); }
  ok('today shows what is due', /Call the printer/.test(await page.$eval('#hmToday', e => e.innerText)) && !(await page.$('#hmToday #sec-habits')));
  ok('the habit row is back in the dashboard card, its habits as small circles', !!(await page.$('.myHero .dashRow[data-dashrow="habits"] #sec-habits.dhSleek')) && (await page.$$('.myHero #sec-habits .dhBtn .dhDot')).length > 0 && !(await page.$('.myHero #dashWidgets')));
  const dot = await page.$eval('.myHero #sec-habits .dhDot', e => { const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), br: getComputedStyle(e).borderRadius }; });
  ok('… round and small', dot.w === dot.h && dot.w <= 44 && dot.br === '50%', JSON.stringify(dot));
  ok('a habit’s streak is a small badge on its circle, nothing under it', !(await page.$('.myHero #sec-habits .hRun')) && await page.$$eval('.myHero #sec-habits .dhStreak', (b) => b.every((x) => !!x.closest('.dhDot'))));
  ok('a thin line between the card’s parts (apps · habits · the base)', await page.$eval('.myHero .dashBlock[data-dashblock="row:habits"]', (e) => getComputedStyle(e).borderTopStyle === 'solid'));
  ok('the extras sit behind a small ▾, folded', !!(await page.$('#dhMore[aria-expanded="false"]')) && await page.$eval('#dhLinks', e => e.hidden && e.offsetHeight === 0));
  await page.click('#dhMore'); await page.waitForTimeout(150);
  ok('… a tap folds them out: an earlier day, streaks, choosing habits', await page.$eval('#dhLinks', e => !e.hidden) && !!(await page.$('#dhMore[aria-expanded="true"]')) && await page.isVisible('[data-dashhabit="past"]') && await page.isVisible('[data-dashhabit="edit"]'));
  await page.click('#dhMore'); await page.waitForTimeout(150);
  ok('… and back', await page.$eval('#dhLinks', e => e.hidden));
  const hb = await page.$eval('.myHero #sec-habits .dhBtn', e => e.getAttribute('data-habit'));
  const wasOn = await page.$eval('.myHero #sec-habits .dhBtn', e => e.classList.contains('on'));
  await page.click('.myHero #sec-habits .dhBtn'); await page.waitForTimeout(300);
  ok('a tap ticks a habit and it stays filled in, with its ✓', await page.$eval('[data-habit="' + hb + '"]', (e, w) => e.classList.contains('on') !== w && (!e.classList.contains('on') || !!e.querySelector('.dhTick')), wasOn));
  if (process.env.HF_SHOTS) { await page.click('#dhMore'); await page.waitForTimeout(150);
    for (const th of ['light', 'dark']) { await page.evaluate(x => { document.documentElement.setAttribute('data-theme', x); }, th); await page.waitForTimeout(150);
      const top = await page.$eval('#votdStrip', e => e.getBoundingClientRect().top + scrollY), bot = await page.$eval('.myHero #sec-habits', e => e.getBoundingClientRect().bottom + scrollY);
      await page.screenshot({ path: process.env.HF_SHOTS + '/habits-' + th + '.png', clip: { x: 0, y: top - 8, width: 390, height: bot - top + 16 }, fullPage: true }); }
    await page.evaluate(() => document.documentElement.removeAttribute('data-theme')); await page.click('#dhMore'); await page.waitForTimeout(150); }
  await page.click('[data-habit="' + hb + '"]'); await page.waitForTimeout(300);
  ok('the verse of the day is back on top, above the card', await page.evaluate(() => { const v = document.querySelector('#votdStrip'), c = document.querySelector('.myHero'); return !!v && !!c && !document.querySelector('.hmVerse') && !c.contains(v) && !!(v.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING); }));
  ok('my health score sits beside my name; the base keeps its four numbers', !!(await page.$('.miniDashHead .hmHealth[data-gohealth] .gRing')) && (await page.$$('.myHero .homeBaseCell')).length === 4 && /Base health/.test(await page.$eval('.myHero', e => e.innerText)));
  const tid = await page.$eval('[data-hmtick]', e => e.getAttribute('data-hmtick'));
  await page.click('[data-hmtick="' + tid + '"]'); await page.waitForTimeout(1200);
  const gt2 = await call('getGpTasks', ['kanha', '1234']);
  ok('ticking a task marks it done', (gt2.tasks || []).some(x => x.id === tid && x.done), tid);
  await page.fill('#hmAddIn', 'Buy coffee for Tuesday'); await page.click('#hmAddBtn'); await page.waitForTimeout(1200);
  const gt3 = await call('getGpTasks', ['kanha', '1234']);
  ok('adding a task puts it in the Inbox, due today', (gt3.tasks || []).some(x => x.title === 'Buy coffee for Tuesday' && x.due === today && x.listId === inbox.id));
  ok('… and shows it', /Buy coffee for Tuesday/.test(await page.$eval('#hmToday', e => e.innerText)));
  /* synced with GP Tasks: a task added there is on Home when you come back */
  await page.evaluate(() => gptOpenPage_()); await page.waitForTimeout(1500);
  await call('saveGpTask', ['kanha', '1234', { listId: inbox.id, title: 'Made in GP Tasks', due: today }]);
  await page.evaluate(() => gptLoad_()); await page.waitForTimeout(1200);
  await page.click('nav.bottom [data-tab="week"]'); await page.waitForTimeout(700);
  ok('a task made in GP Tasks shows on Home', /Made in GP Tasks/.test(await page.$eval('#hmToday', e => e.innerText)));
  await page.click('.miniDashHead .hmHealth'); await page.waitForTimeout(600);
  ok('the health score opens Health', await page.evaluate(() => S.view) === 'health');
  await page.click('nav.bottom [data-tab="week"]'); await page.waitForTimeout(700);
  await page.click('#hmToday .hmHead b'); await page.waitForTimeout(1200);
  ok('the Today heading opens GP Tasks', await page.evaluate(() => S.view) === 'tasks');
  ok('… a task on Home is ticked there, not opened', !(await page.$('[data-hmopen]')));
  await page.click('nav.bottom [data-tab="week"]'); await page.waitForTimeout(700);
  await page.click('#menuBtn'); await page.click('[data-menu-item="caltasks"]'); await page.waitForTimeout(800);
  ok('GP Calendar/Tasks is in ☰', await page.evaluate(() => S.view) === 'calendar');
  await page.click('#menuBtn'); await page.click('[data-menu-item="health"]'); await page.waitForTimeout(600);
  ok('Health is in ☰', await page.evaluate(() => S.view) === 'health');
  await ctx.close();

  /* ---------- Tuesday: the check-in opens by itself, once a day ---------- */
  const tue = new Date('2026-12-15T09:00:00+07:00');
  const t1 = await open('dara', { now: tue, tue: true }); await t1.page.waitForTimeout(1200);
  ok('on a Tuesday the weekly check-in opens by itself', await t1.page.evaluate(() => S.view) === 'health');
  await t1.page.click('nav.bottom [data-tab="week"]'); await t1.page.reload({ waitUntil: 'load' }); await t1.page.waitForSelector('nav.bottom button'); await t1.page.waitForTimeout(1500);
  ok('… only once that day', await t1.page.evaluate(() => S.view) === 'week');
  await t1.ctx.close();
  const wed = await open('vuthy', { now: new Date('2026-12-16T09:00:00+07:00'), tue: true }); await wed.page.waitForTimeout(1200);
  ok('… not on another day', await wed.page.evaluate(() => S.view) === 'week');
  await wed.ctx.close();
  /* ---------- everyone has a scorecard for their role: one folded line on My Home ---------- */
  { const m = await open('dara', { now: new Date('2026-12-16T09:00:00+07:00') });
    ok('a ministry member has My scorecard on My Home, folded', await m.page.locator('#msHomeFold').count() === 1 && !(await m.page.locator('#msHomeFold').evaluate(e => e.open)));
    await m.page.click('#msHomeFold > summary'); await m.page.waitForTimeout(200);
    const keys = await m.page.locator('#msHomeFold [data-msrow]').evaluateAll(a => a.map(e => e.getAttribute('data-msrow')));
    ok('… opened: their own week, counted by the app', ['me:app', 'me:goals', 'me:tasks', 'me:habits'].every(k => keys.includes(k)), keys.join());
    ok('… every number with a star, for everyone; sharing rocks stays the leaders’', await m.page.locator('#msHomeFold [data-msstar]').count() === keys.length && await m.page.locator('#msRockStars').count() === 0);
    ok('… it fits the phone', await m.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    await m.ctx.close();
    const l = await open('vuthy', { now: new Date('2026-12-16T09:00:00+07:00') });
    await l.page.click('#msHomeFold > summary'); await l.page.waitForTimeout(200);
    ok('a Campus Director’s has stars', await l.page.locator('#msHomeFold [data-msstar]').count() > 0);
    await l.ctx.close(); }
  // GP Calendar/Tasks: not on the dock by default here, but it stays once someone adds it (Dec 2026, Andrew)
  { await call('saveDashLayout', ['dara', '1234', null]);
    const l = await open('dara');
    const ids = () => l.page.$$eval('#qaBar .qaItem[data-qa]', els => els.map(e => e.getAttribute('data-qa')));
    ok('Strengths and Mentorship are on the dock to start with, Invite is not', (await ids()).join() === 'finance,library,khmer,leave,tests,mentor,asktech,teamshere,evang', (await ids()).join());
    ok('GP Calendar/Tasks isn’t on the dock to start with', !(await ids()).includes('caltasks'));
    await l.page.click('#qaEditBtn'); await l.page.waitForTimeout(300);
    await l.page.click('#qaAdd'); await l.page.waitForSelector('#qaAddSheet');
    await l.page.click('#qaAddSheet [data-qapick="a:caltasks"]'); await l.page.waitForTimeout(600);
    await l.page.click('#qaDone'); await l.page.waitForTimeout(900);
    const st = mem.staff.find(x => x.id === 'st3').dashLayout || {};
    ok('… added from ＋, it shows and is saved', (await ids()).includes('caltasks') && (st.apps || []).includes('caltasks') && st.v === 8, JSON.stringify(st));
    await l.ctx.close();
    const l2 = await open('dara');
    ok('… and is still there next time', (await l2.page.$$eval('#qaBar .qaItem[data-qa]', els => els.map(e => e.getAttribute('data-qa')))).includes('caltasks'));
    await l2.page.click('#qaEditBtn'); await l2.page.waitForTimeout(300);
    ok('… with a ✕ to take it off again', !!(await l2.page.$('.qaItem[data-qa="caltasks"] .qaX')));
    await l2.page.$eval('.qaItem[data-qa="mentor"] .qaX', (b) => b.click()); await l2.page.click('#qaDone'); await l2.page.waitForTimeout(900);
    ok('Mentorship can be taken off, and stays off', !(mem.staff.find(x => x.id === 'st3').dashLayout.apps).includes('mentor') && !(await l2.page.$('.qaItem[data-qa="mentor"]')));
    await l2.page.click('#qaBar [data-qago="tests"]'); await l2.page.waitForTimeout(500); ok('Strengths opens Tests & strengths', await l2.page.evaluate(() => S.view) === 'tests');
    await l2.ctx.close(); }
  /* two things missing from a profile, asked for on My Home (22-setup.js) */
  { const me = mem.staff.find(x => x.id === 'st3'); me.staffType = ''; me.country = '';
    const g = await open('dara'); await g.page.evaluate(() => { localStorage.setItem('gp-pgap-test', '1'); render(); });
    ok('no kind of staff and no country: My Home asks for just those', !!(await g.page.$('#pgap')) && (await g.page.$$('[data-pgaptype]')).length === 3 && await g.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await g.page.click('[data-pgaptype="yap"]'); await g.page.selectOption('#pgap_country', 'Cambodia'); await g.page.click('#pgapSave'); await g.page.waitForTimeout(700);
    const after = mem.staff.find(x => x.id === 'st3');
    ok('… saved on their profile, nothing else changed, and the card goes', after.staffType === 'yap' && after.country === 'Cambodia' && after.ministry === 'Cafe' && !(await g.page.$('#pgap')), [after.staffType, after.country].join());
    await g.ctx.close(); after.country = '';
    const g2 = await open('dara'); await g2.page.evaluate(() => { localStorage.setItem('gp-pgap-test', '1'); render(); });
    ok('only what is missing is asked', !!(await g2.page.$('#pgap_country')) && !(await g2.page.$('[data-pgaptype]')));
    await g2.page.click('#pgapLater'); await g2.page.waitForTimeout(200);
    ok('Later hides it', !(await g2.page.$('#pgap'))); await g2.ctx.close(); mem.staff.find(x => x.id === 'st3').country = 'Cambodia'; }
  ok('no page errors', !errors.length, errors.join(' | '));
} catch (e) { fail++; console.log('CRASH', e && e.stack || e); }
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
