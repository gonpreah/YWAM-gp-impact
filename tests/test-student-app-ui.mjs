/* Students in the GP app (Oct 2026): staff make a profile from SR Hospitality and send the invite; the student joins with Google, sees their application in the portal with Go to GP app, and uses the GP app in student mode — the same look, only their own goals, habits, mentorship (Leadership Development only), strengths, schedules and Library, saved apart from staff data. On the real backend. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('student-app-ui');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id,
  google: { sub: 'g_' + o.id } }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });   // Google already connected (Nov 2026), so no "sign in with Google" step
mem.staff = [
  mk({ id: 'hosp', name: 'Hana Host', username: 'hana', email: 'h@e.com', dept: 'Skills Training', ministry: 'Hospitality', hr: true }),   // on the HR team — students are in Admin → Add people now (Dec 2026)
  mk({ id: 'ld1', name: 'Lina Leader', username: 'lina', email: 'l@e.com', dept: 'Leadership Development', ministry: 'GPDTS' }),
  mk({ id: 'cafe', name: 'Cafe Person', username: 'cafe', email: 'c@e.com' }),
  mk({ id: 'adm', name: 'Ada Admin', username: 'ada', email: 'a@e.com', isAdmin: true })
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

const SHOTS = process.env.STUAPP_SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const snap = async (page, name) => { if (SHOTS) await page.screenshot({ path: SHOTS + '/' + name + '.png', fullPage: true }); };
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

const day = n => new Date(Date.now() + 7 * 3600 * 1000 + n * 86400000).toISOString().slice(0, 10);
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [
  { id: 'k1', category: 'student', name: 'DTS Oct', from: day(-20), to: day(60), count: 1, people: [{ name: 'Sokha Student', sex: 'm' }], bedIds: [] }
] };
mem.candidates = [];
process.env.GP_GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
globalThis.fetch = async () => ({ ok: true, json: async () => ({ aud: 'test-client.apps.googleusercontent.com', iss: 'https://accounts.google.com', email: 'sokha@example.org', email_verified: 'true', exp: Math.floor(Date.now() / 1000) + 600, name: 'Sokha G', sub: '77' }) });
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(url, init, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_|accounts\.google/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.route('**fonts.g**', r => r.abort());
  await page.route('**accounts.google.com/**', r => r.abort());
  if (init) await page.addInitScript(init.fn, init.arg);
  await page.goto(BASE + url, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  return { ctx, page };
}
const main = page => page.$eval('#main', e => e.innerText);
/* Admin → Add people → Students, with Every student profile open (students left HR, Dec 2026) */
const goStu = async (page) => { await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'add'; S.addCat = 'stu'; S.stuAdd = { campus: 'siemreap', all: true }; S.adminStu = null; S.stuList = null; render(); }); await page.waitForTimeout(1100); };

/* ---------- staff: 🎓 Students → make a profile → the invite ---------- */
let token;
{
  { const h = await open('/teams.html', { fn: u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), arg: 'hana' });
    await h.page.evaluate(() => { S.view = 'hr'; render(); }); await h.page.waitForTimeout(500);
    ok('Students left HR (Dec 2026): no Students tab there', !(await h.page.$('[data-hrtab="stu"]')) && !!(await h.page.$('[data-hrtab="staff"]')));
    await h.ctx.close(); }
  const { ctx, page } = await open('/teams.html', { fn: u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), arg: 'ada' });
  await goStu(page);
  ok('it lists the students staying with us, with Make profile', /Sokha Student/.test(await main(page)) && !!(await page.$('[data-stumake="Sokha Student"]')));
  await page.click('[data-stumake="Sokha Student"]'); await page.waitForTimeout(700);
  token = mem.candidates[0] && mem.candidates[0].portal.invite.token;
  ok('Make profile makes it and offers the invite', !!token && !!(await page.$('[data-stucopy="' + token + '"]')));
  await page.click('[data-stucopy="' + token + '"]:not([data-stushare])'); await page.waitForTimeout(300);
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  ok('Copy invite copies a message with the portal join link', /portal\.html\?join=/.test(clip) && clip.includes(token) && /Sokha/.test(clip), clip.slice(0, 120));
  await ctx.close();
}
{
  const { ctx, page } = await open('/teams.html', { fn: u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), arg: 'cafe' });
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  ok('ordinary staff don\'t have Students, or HR', !(await page.$('[data-menu-item="students"]')) && !(await page.$('[data-menu-item="hr"]')));
  await ctx.close();
}

/* ---------- the student: the invite page, then the portal's Go to GP app ---------- */
{
  const { ctx, page } = await open('/portal.html?join=' + token);
  ok('the invite page greets them and offers Google', /Hi Sokha/i.test(await main(page)) && !!(await page.$('#googleBtn')), (await main(page)).slice(0, 160));
  await ctx.close();
}
const joined = await call('portalJoin', [token, 'h.p.s']);
ok('(joining with Google makes the account)', joined.ok && joined.token);
const STU = { user: joined.user, pin: joined.token };
{
  const { ctx, page } = await open('/portal.html', { fn: a => localStorage.setItem('gp-portal', JSON.stringify(a)), arg: STU });
  await page.waitForSelector('#goGpApp', { timeout: 8000 }).catch(() => {});
  ok('in the portal a student has their application and a Go to GP app button', !!(await page.$('#goGpApp')) && !!(await page.$('#statusPill')));
  ok('… and nothing else: no Our team, Strengths, Schedule or Resources tabs', !(await page.$('#applicantNav')) && !(await page.$('[data-aview]')));
  await Promise.all([page.waitForURL(/teams\.html\?student=1/, { timeout: 8000 }).catch(() => {}), page.click('#goGpApp')]);
  await page.waitForTimeout(1200);
  ok('it opens the GP app in student mode', /teams\.html\?student=1/.test(page.url()) && await page.evaluate(() => !!S.student && S.view === 'week'));
  const txt = await main(page);
  ok('a student\'s My Home: hello, weekly goals, habits, mentorship, a way to Share Jesus', /Hi Sokha/.test(txt) && !!(await page.$('#sec-goals')) && !!(await page.$('#sec-habits')) && !!(await page.$('#stuMentorCard')) && !!(await page.$('.saHomeGo[data-tab="stushare"]')), txt.slice(0, 200));
  ok('… no staff things: no ministry, health, support raising or base', !/My Ministry|Support raising|Health check-in/.test(txt) && !(await page.$('#supTile')) && !(await page.$('#dashToBase')));
  ok('the bar: My Home, Share, Learn, Team, Library — and no bell', (await page.$$eval('nav.bottom [data-tab]', b => b.map(x => x.dataset.tab).join())) === 'week,stushare,khmer,stuteam,library' && !(await page.$('#bellBtn')));
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  ok('the menu: Weekly schedules, Library, My application, Log out', (await page.$$eval('[data-menu-item]', b => b.map(x => x.dataset.menuItem).join())) === 'sched,library,stuportal,boardlogout');
  await page.evaluate(() => { S.menuOpen = false; renderMenu(); });
  const opts = await page.$$eval('#stuMentorSel option', o => o.map(x => x.textContent));
  ok('mentors to choose from are Leadership Development only', opts.length === 2 && /Lina Leader/.test(opts[1]) && !opts.some(o => /Hana|Cafe/.test(o)), JSON.stringify(opts));
  await page.fill('#newGoalText', 'Memorise Psalm 23'); await page.click('#addGoalBtn'); await page.waitForTimeout(700);
  const sid = mem.staff.find(s => s.email === 'sokha@example.org').id;
  await snap(page, 'home');
  ok('a weekly goal saves to the student\'s own place, not staff goals', (mem['stu:' + sid].goals || []).length === 1 && !(mem.goals || []).length && /Memorise Psalm 23/.test(await main(page)));
  ok('… their goal has no ministry KPI link', !!(await page.$('.wgRow')) && !(await page.$('.goalLinkSel')));
  await page.selectOption('#stuMentorSel', 'ld1'); await page.click('#stuMentorAsk'); await page.waitForTimeout(700);
  ok('asking Lina to be their mentor: waiting for her', /Waiting for Lina to accept/.test(await page.$eval('#stuMentorCard', e => e.innerText)));
  await page.evaluate(() => { S.view = 'sched'; render(); }); await page.waitForTimeout(700);
  ok('Schedules open read-only', await page.evaluate(() => S.view === 'sched') && !(await page.$('#schedSave, #schedPublish')));
  /* Share (Dec 2026): the good news, the JESUS film, my QR, this week's counts and four little tools */
  await page.click('nav.bottom [data-tab="stushare"]'); await page.waitForTimeout(700);
  await snap(page, 'share');
  ok('Share: three big doors — the good news in 4 steps, the JESUS film, my QR', !!(await page.$('#saGospel')) && /^https:\/\//.test(await page.getAttribute('#saFilm', 'href')) && !!(await page.$('#saQr')));
  await page.click('[data-socount="gospel|1"]'); await page.click('[data-socount="gospel|1"]'); await page.click('[data-socount="pray|1"]'); await page.waitForTimeout(1800);
  const soKey = Object.keys(mem).find(k => k.indexOf('stuOut:') === 0), soMine = soKey ? Object.values((mem[soKey].counts || {})[sid] || {})[0] : null;
  ok('… + counts my outreach for the day: shown at once, saved to the school’s numbers, never into my own place', (await page.textContent('[data-son="gospel"]')) === '2' && (await page.textContent('[data-sowk="pray"]')) === '1' && !!soMine && soMine.gospel === 2 && soMine.pray === 1 && !JSON.stringify(mem['stu:' + sid]).includes('gospel'));
  await page.click('#saGospel'); await page.waitForTimeout(600);
  ok('… the good news opens in the app, over the page', !!(await page.$('#saGospelRoot iframe[src="gospel.html"]')));
  await page.click('#saGospelClose'); await page.waitForTimeout(200);
  ok('… and closes', !(await page.$('#saGospelRoot')));
  await page.click('[data-satool="story"]'); await page.waitForTimeout(300);
  await page.fill('[data-sastory="s1"]', 'I was lost'); await page.waitForTimeout(700);
  await snap(page, 'story');
  ok('My story: three parts, saved on the phone as you type', /I was lost/.test(await page.evaluate(() => localStorage.getItem(saKey_()))));
  await page.click('#saBack'); await page.click('[data-satool="pray"]'); await page.waitForTimeout(300);
  await page.fill('#saPrayIn', 'Dara'); await page.click('#saPrayAdd'); await page.waitForTimeout(300);
  ok('People I’m praying for: a name added, then marked shared', /Dara/.test(await main(page)));
  await page.click('[data-saprayone="0"]'); await page.waitForTimeout(300);
  ok('… marked', !!(await page.$('.saPrayRow.done')));
  await page.click('#saBack'); await page.click('[data-satool="ask"]'); await page.waitForTimeout(300);
  const q1 = await page.textContent('#saAskQ'); await page.click('#saAskNext'); await page.waitForTimeout(200);
  ok('Conversation starters: one at a time, Another question', q1 !== (await page.textContent('#saAskQ')));
  /* Learn and Team */
  await page.click('nav.bottom [data-tab="khmer"]'); await page.waitForTimeout(1500);
  await snap(page, 'learn');
  ok('Learn: Learn Khmer / English, with no way “back” from its top', await page.evaluate(() => S.view === 'khmer') && !(await page.$('#khBack')) && !!(await page.$('[data-khlearn]')));
  await page.click('nav.bottom [data-tab="stuteam"]'); await page.waitForTimeout(600);
  await snap(page, 'team');
  ok('Team: my tests, then My class | Outreach team', !!(await page.$('#sec-strengths')) && !!(await page.$('[data-saseg="class"]')) && !!(await page.$('[data-saseg="out"]')));
  await page.click('[data-saseg="out"]'); await page.waitForTimeout(300);
  await snap(page, 'team-out');
  ok('… before the outreach teams are made, it says they show here then', !!(await page.$('#saNoOut')));
  await page.click('[data-saseg="board"]'); await page.waitForSelector('#soBoard #soAll', { timeout: 8000 });
  await page.click('[data-soscope="all"]'); await page.waitForTimeout(200);
  await snap(page, 'team-board');
  ok('… Together: with no outreach teams yet, my class’s outreach numbers', (await page.textContent('#soAll [data-sonum="gospel"] b')) === '2' && !!(await page.$('[data-soteam="_loose"] .soPerson.me')));
  await ctx.close();
}
{
  const { ctx, page } = await open('/teams.html?student=1', { fn: a => localStorage.setItem('gp-student', JSON.stringify(a)), arg: STU }, { small: true });
  ok('a student\'s My Home fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await ctx.close();
}
{ /* Admin → User view → What they can see: Library, Habits and Weekly goals switched off for students */
  mem.viewAccess = { student: { off: ['library', 'habits', 'goals'] } };
  const { ctx, page } = await open('/teams.html?student=1', { fn: a => localStorage.setItem('gp-student', JSON.stringify(a)), arg: STU });
  await page.waitForTimeout(600);
  ok('switched off for students: no Library tab, no habits or weekly goals on My Home', (await page.$$eval('nav.bottom [data-tab]', b => b.map(x => x.dataset.tab).join())) === 'week,stushare,khmer,stuteam' && !(await page.$('#sec-habits')) && !(await page.$('#sec-goals')) && !!(await page.$('#stuMentorCard')));
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  ok('… nor Library in ☰', (await page.$$eval('[data-menu-item]', b => b.map(x => x.dataset.menuItem).join())) === 'sched,stuportal,boardlogout');
  await page.evaluate(() => { S.menuOpen = false; renderMenu(); S.view = 'library'; render(); });
  ok('… and it can’t be opened by hand', await page.evaluate(() => S.view === 'week'));
  await ctx.close();
  delete mem.viewAccess;
}

/* ---------- Lina, in Leadership Development, sees and accepts ---------- */
{
  const { ctx, page } = await open('/teams.html', { fn: u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), arg: 'lina' });
  await page.evaluate(() => { S.view = 'mentor'; S.mentee = null; render(); }); await page.waitForTimeout(400);
  ok('Lina\'s Mentorship page shows the student asking', /Sokha Student, a student, asked you to be their mentor/.test(await main(page)));
  await page.click('[data-stuaccept]'); await page.waitForTimeout(600);
  ok('accepting makes Sokha her student', /Sokha Student/.test(await page.$eval('#stuMentorStaff', e => e.innerText)) && !(await page.$('[data-stuaccept]')));
  await ctx.close();
}
/* ---------- an admin: HR → Students, by school → Sokha → their app, read only ---------- */
{
  const { ctx, page } = await open('/teams.html', { fn: u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), arg: 'ada' });
  await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); }); await page.waitForTimeout(300);
  ok('Admin has no Students card — they are in Add people', !(await page.$('[data-adminsub="students"]')) && !!(await page.$('[data-adminsub="add"]')));
  await goStu(page);
  ok('Add people → Students: add names by hand', !!(await page.$('#stuAddHandOpen')));
  const txt = await main(page);
  ok('… one place: who is staying now (with their invite), then each school', /Staying with us now/.test(txt) && /Signed up/.test(txt) && !!(await page.$('#stuSchool')) && /By school/.test(txt) && txt.indexOf('Staying with us now') < txt.indexOf('By school'), txt.slice(0, 300));
  ok('… the profiles by school, with how each is doing', /DTS/.test(txt) && /Sokha Student/.test(txt) && /Mentor: Lina Leader/.test(txt) && /1 goals this week|goals this week/.test(txt), txt.slice(0, 300));
  await page.click('[data-adminstu]'); await page.waitForTimeout(800);
  const one = await main(page);
  ok('one student: their mentor, weekly goals, habits, strengths and Library', /Sokha Student/.test(one) && /Lina Leader/.test(one) && /Memorise Psalm 23/.test(one) && /of the last 7 days/.test(one) && /Library/.test(one), one.slice(0, 300));
  const before = JSON.stringify(mem['stu:' + mem.staff.find(s => s.email === 'sokha@example.org').id]);
  const myLib = await page.evaluate(() => localStorage.getItem('gp-lib-read'));
  await page.click('#adminStuPreview'); await page.waitForTimeout(600);
  ok('See their app: their My Home, as they see it, under a read-only bar', await page.evaluate(() => S.student && !!S.stuPreview && S.view === 'week') && /Hi Sokha/.test(await main(page)) && /Memorise Psalm 23/.test(await main(page)) && !!(await page.$('.stuPreviewBar')) && !(await page.$('#bellBtn')));
  ok('… the same bar as theirs: My Home, Share, Learn, Team, Library', (await page.$$eval('nav.bottom [data-tab]', b => b.map(x => x.dataset.tab).join())) === 'week,stushare,khmer,stuteam,library');
  await page.fill('#newGoalText', 'Admin typed this'); await page.click('#addGoalBtn'); await page.waitForTimeout(600);
  ok('… nothing an admin does there is saved to the student', JSON.stringify(mem['stu:' + mem.staff.find(s => s.email === 'sokha@example.org').id]) === before);
  await page.click('nav.bottom [data-tab="library"]'); await page.waitForTimeout(500);
  ok('… and the admin\'s own Library marks are left alone', (await page.evaluate(() => localStorage.getItem('gp-lib-read'))) === myLib);
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  ok('the menu in the preview: Library and Back to HR', (await page.$$eval('[data-menu-item]', b => b.map(x => x.dataset.menuItem).join())) === 'library,stuexit');
  await Promise.all([page.waitForNavigation({ timeout: 8000 }).catch(() => {}), page.click('[data-menu-item="stuexit"]')]);
  await page.waitForTimeout(1500);
  ok('Back: yourself again, on Sokha\'s profile', await page.evaluate(() => !S.student && !S.stuPreview && S.view === 'admin' && S.adminSub === 'stuone') && /Memorise Psalm 23/.test(await main(page)));
  await ctx.close();
/* ---------- a sample student: the student app before anyone has joined, read only ---------- */
{
  const { ctx, page } = await open('/teams.html', { fn: u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), arg: 'ada' });
  await goStu(page);
  ok('Add people → Students has Preview the student app', !!(await page.$('#adminStuSample')));
  const before = JSON.stringify(mem);
  await page.click('#adminStuSample'); await page.waitForTimeout(600);
  const txt = await main(page);
  ok('the sample: a student\'s My Home under the read-only bar', await page.evaluate(() => S.student && !!S.stuPreview && S.view === 'week') && /Hi Sample/.test(txt) && !!(await page.$('.stuPreviewBar')) && !!(await page.$('#sec-goals')) && !!(await page.$('#stuMentorCard')) && !(await page.$('#bellBtn')), txt.slice(0, 200));
  const opts = await page.$$eval('#stuMentorSel option', o => o.map(x => x.textContent));
  ok('… mentors to choose from are Leadership Development only', opts.length === 2 && /Lina Leader/.test(opts[1]), JSON.stringify(opts));
  ok('… the same bar as a student\'s: My Home, Share, Learn, Team, Library', (await page.$$eval('nav.bottom [data-tab]', b => b.map(x => x.dataset.tab).join())) === 'week,stushare,khmer,stuteam,library');
  await page.fill('#newGoalText', 'Sample typed this'); await page.click('#addGoalBtn'); await page.waitForTimeout(600);
  await page.click('nav.bottom [data-tab="stushare"]'); await page.waitForTimeout(600);
  ok('… nothing done in the sample is saved anywhere', JSON.stringify(mem) === before);
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  await Promise.all([page.waitForNavigation({ timeout: 8000 }).catch(() => {}), page.click('[data-menu-item="stuexit"]')]);
  await page.waitForTimeout(1500);
  await page.waitForTimeout(800);
  ok('Back: yourself again, on Add people → Students', await page.evaluate(() => !S.student && !S.stuPreview && S.view === 'admin' && S.adminSub === 'add' && S.addCat === 'stu') && !!(await page.$('#adminStuSample')));
  await ctx.close();
}
{
  const { ctx, page } = await open('/teams.html', { fn: u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), arg: 'ada' });
  await goStu(page);
  await page.click('[data-stuarch="dts"]'); await page.waitForTimeout(300);
  ok('School finished: it asks first', /Archive all 1 DTS profiles\?/.test(await main(page)) && !mem.candidates[0].archived);
  await page.click('[data-stuarchyes="dts"]'); await page.waitForTimeout(900);
  ok('… then archives the school\'s profiles, and they leave the list', !!mem.candidates[0].archived && mem.candidates[0].archived.reason === 'School finished' && !(await page.$('[data-adminstu]')));
  const r = await call('studentCall', [STU.user, STU.pin, 'getMyBoot', []]);
  ok('… and their GP app closes', r.ok === false);
  await ctx.close();
}
}
{
  const { ctx, page } = await open('/teams.html', { fn: u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), arg: 'cafe' });
  await page.evaluate(() => { S.view = 'hr'; S.hrTab = 'stu'; render(); }); await page.waitForTimeout(700);
  ok('not HR, admin or Campus Leadership: no students', !(await page.$('[data-adminstu]')) && !(await page.$('#stuNewAdd')));
  await ctx.close();
}
ok('staff data untouched by the student', !(mem.goals || []).length && !(mem.dailyLogs || []).length && !mem.staff.some(s => s.mentorId));
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
