/* A DTS outreach team's strengths, together (api.js dtsCoach, teams/63-dtscoach.js; Dec 2026, Uriah — the Poipet DTS's outreach):
   the coach view (admins, the DTS team, a team's own leaders), a student's own team in their app, and their invite QR.
   On the real backend. All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium, devices } from 'playwright';
import { pinAll } from './clock.mjs';
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-20T10:00:00+07:00');   // while the October school is running
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('dts-coach');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia',
  surveyToken: 'tok_' + o.id, google: { sub: 'g_' + o.id } }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'adm', name: 'Ada Admin', username: 'ada', email: 'a@e.com', isAdmin: true, dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'pd', name: 'Piseth Dts', username: 'piseth', email: 'p@e.com', campus: 'poipet', dept: 'Leadership Development', ministry: 'DTS' }),
  mk({ id: 'tl', name: 'Tola Leader', username: 'tola', email: 't@e.com', campus: 'poipet', dept: 'Youth Education', ministry: 'Sports', personality: { type: 'ESTJ', share: true }, gstrengths: { top: ['takecharge', 'dependable', 'goalsetter', 'hardworker', 'careful'], share: true }, sex: 'male' }),
  mk({ id: 'sr', name: 'Sreyna Gpdts', username: 'sreyna', email: 's@e.com', dept: 'Leadership Development', ministry: 'GPDTS' }),
  mk({ id: 'cafe', name: 'Cafe Person', username: 'cafe', email: 'c@e.com', campus: 'poipet' })
];
mem.candidates = [];
process.env.GP_GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
let who = { email: 'sokha@example.org', sub: '101', name: 'Sokha G' };
globalThis.fetch = async () => ({ ok: true, json: async () => ({ aud: 'test-client.apps.googleusercontent.com', iss: 'https://accounts.google.com', email: who.email, email_verified: 'true', exp: Math.floor(Date.now() / 1000) + 600, name: who.name, sub: who.sub }) });
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

/* ---------- a Poipet DTS, two students in the app, one outreach team ---------- */
let r = await call('adminAddStudents', ['ada', '1234', { campus: 'poipet', school: 'dts', names: ['Sokha Chan', 'Dara Lim', 'Vanna Ouk'] }]);
ok('students added to the Poipet DTS', r.ok && r.added.length === 3, JSON.stringify(r).slice(0, 200));
const [sokha, dara, vanna] = ['Sokha Chan', 'Dara Lim', 'Vanna Ouk'].map(n => mem.candidates.find(c => c.name === n));
const link = await call('schoolAppLink', ['piseth', '1234', 'poipet', 'dts', true]);
const j1 = await call('schoolAppJoin', [link.token, sokha.id, 'h.p.s']);
who = { email: 'dara@example.org', sub: '102', name: 'Dara G' };
const j2 = await call('schoolAppJoin', [link.token, dara.id, 'h.p.s']);
ok('two students join from the class link', j1.ok && j2.ok);
const acct = (u) => mem.staff.find(x => x.username === u);
mem['stu:' + acct('sokha@example.org').id] = { personality: { type: 'INFJ', share: true }, gstrengths: { top: ['visionary', 'mentor', 'peacemaker', 'welcomer', 'careful'], share: true }, sex: 'male' };
mem['stu:' + acct('dara@example.org').id] = { personality: { type: 'ENFP', share: true }, gstrengths: { top: ['welcomer', 'friendmaker', 'visionary', 'hardworker', 'goalsetter'], share: true }, sex: 'female' };
const Y = new Date().getFullYear();
r = await call('dtsDbSave', ['piseth', '1234', 'school', { year: Y, name: 'December DTS', from: Y + '-10-01', to: Y + 1 + '-03-30' }]);
ok('Poipet’s DTS makes its school', r.ok, JSON.stringify(r).slice(0, 200));
const schoolId = (mem['dtsDb:poipet'].schools || [])[0].id;
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
r = await call('dtsDbSave', ['piseth', '1234', 'team', { schoolId, name: 'Team Battambang', short: { place: 'Battambang', from: day(7), to: day(20), leaders: ['tl'], students: [sokha.id, dara.id, vanna.id] }, long: {} }]);
ok('… and an outreach team with a leader and three students', r.ok, JSON.stringify(r).slice(0, 200));

/* ---------- who sees it ---------- */
let c = await call('dtsCoach', ['ada', '1234', 'poipet']);
ok('an admin sees every Poipet outreach team', c.ok && c.all && c.teams.length === 1 && c.teams[0].people.length === 4, JSON.stringify(c).slice(0, 300));
const tm = c.teams[0], pp = (n) => tm.people.find(p => p.name.indexOf(n) === 0);
ok('… the leader first, with what they share', tm.people[0].role === 'leader' && tm.people[0].type === 'ESTJ' && tm.people[0].top.length === 5);
ok('… each student with what they share, and one not in the app yet', pp('Sokha').type === 'INFJ' && pp('Dara').top[0] === 'welcomer' && pp('Vanna').joined === false && !pp('Vanna').type);
ok('… never answers or scores', !/scores|answers/.test(JSON.stringify(c)));
c = await call('dtsCoach', ['piseth', '1234', 'poipet']);
ok('the DTS team sees them', c.ok && c.all && c.teams.length === 1);
c = await call('dtsCoach', ['tola', '1234', 'poipet']);
ok('a team’s own leader sees their team', c.ok && !c.all && c.teams.length === 1);
c = await call('dtsCoach', ['cafe', '1234', 'poipet']);
ok('anyone else is refused', !c.ok && c.err === 'not_authorized');
c = await call('dtsCoach', ['sreyna', '1234', 'siemreap']);
ok('Poipet only for now: Siem Reap’s GPDTS has no coach view yet', !c.ok && c.err === 'not_here');
/* ---------- arranging the teams (Dec 2026) ---------- */
{
  let a = await call('dtsCoach', ['piseth', '1234', 'poipet']);
  ok('the DTS team gets the school’s students and the staff to pick leaders from', a.canArrange && a.students.length === 3 && a.students.every(x => x.schoolId === schoolId) && a.staff.some(x => x.id === 'pd' && x.dts) && a.staff.some(x => x.id === 'tl' && !x.dts) && !a.staff.some(x => x.id === 'adm'), JSON.stringify(a.students).slice(0, 200));
  ok('… each team’s people by their ids', a.teams[0].people.filter(p => p.cid).length === 3 && a.teams[0].people.filter(p => p.sid === 'tl').length === 1);
  const lead = await call('dtsCoach', ['tola', '1234', 'poipet']);
  ok('a team’s leader reads, but gets nothing to arrange with', lead.ok && !lead.canArrange && !lead.students && !lead.staff && !/"cid"|"sid"/.test(JSON.stringify(lead)));
  let x = await call('dtsTeamsArrange', ['tola', '1234', 'poipet', schoolId, [{ name: 'Mine', students: [sokha.id] }]]);
  ok('… and cannot arrange', !x.ok && x.err === 'not_authorized');
  x = await call('dtsTeamsArrange', ['cafe', '1234', 'poipet', schoolId, []]);
  ok('nor can anyone else', !x.ok && x.err === 'not_authorized');
  x = await call('dtsTeamsArrange', ['sreyna', '1234', 'poipet', schoolId, []]);
  ok('nor another campus’s DTS team', !x.ok);
  const t1 = a.teams[0].id;
  x = await call('dtsTeamsArrange', ['piseth', '1234', 'poipet', schoolId, [{ id: t1, name: 'Team Battambang', leaders: ['tl'], students: [sokha.id, dara.id] }, { name: 'Team Pailin', leaders: ['pd', 'nobody'], students: [vanna.id, dara.id, 'c_fake'] }]]);
  const names = (tm) => tm.people.filter(p => p.role === 'student').map(p => p.name.split(' ')[0]).sort().join();
  ok('the DTS team splits the students over two teams', x.ok && x.teams.length === 2 && names(x.teams.find(t => t.id === t1)) === 'Dara,Sokha' && names(x.teams.find(t => t.name === 'Team Pailin')) === 'Vanna', JSON.stringify(x).slice(0, 300));
  ok('… a student is on one team only, unknown people are left out', x.teams.find(t => t.name === 'Team Pailin').people.length === 2);
  const raw = mem['dtsDb:poipet'].teams.find(t => t.id === t1);
  ok('… the team keeps its place and dates; short and long hold the same people', raw.short.place === 'Battambang' && raw.short.from === day(7) && raw.short.students.join() === raw.long.students.join() && raw.long.leaders.join() === 'tl');
  const t2 = x.teams.find(t => t.name === 'Team Pailin').id;
  x = await call('dtsTeamsArrange', ['ada', '1234', 'poipet', schoolId, [{ id: t2, name: 'Team Pailin', leaders: ['pd'], students: [vanna.id, dara.id] }]]);
  ok('an admin moves a student: they leave the team they were on', x.ok && names(x.teams.find(t => t.id === t1)) === 'Sokha' && names(x.teams.find(t => t.id === t2)) === 'Dara,Vanna');
  x = await call('dtsTeamsArrange', ['piseth', '1234', 'poipet', schoolId, [{ id: t1, name: 'Team Pailin', students: [] }, { id: t2, name: 'Team Pailin', students: [] }]]);
  ok('two teams can’t share a name', !x.ok && x.err === 'same_name');
  x = await call('dtsTeamsArrange', ['piseth', '1234', 'poipet', schoolId, [{ id: t2, name: '', students: [] }]]);
  ok('a team needs a name', !x.ok && x.err === 'no_name');
  x = await call('dtsTeamsArrange', ['piseth', '1234', 'poipet', 'nope', []]);
  ok('a school that isn’t one is refused', !x.ok && x.err === 'bad_school');
  mem['dtsDb:poipet'].teams.find(t => t.id === t2).short.weeks[0] = { gospel: 12 };
  x = await call('dtsTeamsArrange', ['piseth', '1234', 'poipet', schoolId, [{ id: t2, drop: true }]]);
  ok('a team with outreach numbers can’t be removed', !x.ok && x.err === 'has_numbers' && x.name === 'Team Pailin');
  mem['dtsDb:poipet'].teams.find(t => t.id === t2).short.weeks[0] = {};
  x = await call('dtsTeamsArrange', ['piseth', '1234', 'poipet', schoolId, [{ id: t2, drop: true }, { id: t1, name: 'Team Battambang', leaders: ['tl'], students: [sokha.id, dara.id, vanna.id] }]]);
  ok('an empty team is removed, and everyone is back on one', x.ok && x.teams.length === 1 && x.teams[0].people.length === 4, JSON.stringify(x).slice(0, 200));
}
const sb = await call('studentCall', ['sokha@example.org', j1.token, 'getMyBoot', []]);
ok('with one team there is no "all the teams" for a student', sb.ok && sb.outreachAll === null);
ok('a student’s app carries their own outreach team', sb.ok && sb.outreachTeams && sb.outreachTeams.length === 1 && sb.outreachTeams[0].people.some(p => p.me && p.name.indexOf('Sokha') === 0), JSON.stringify(sb.outreachTeams).slice(0, 200));
const qr = await call('studentCall', ['sokha@example.org', j1.token, 'evMyRef', []]);
ok('… and their own invite QR', qr.ok && /^[a-zA-Z0-9]{4,12}$/.test(qr.ref || ''), JSON.stringify(qr).slice(0, 200));
const op = await call('evOpen', [qr.ref, false, '']);
ok('… whose page says it was shared by them', op.ok && op.from && op.from.name === 'Sokha', JSON.stringify(op.from));
ok('… and Poipet’s page has the JESUS film built in', (op.links || []).some(l => l.id === 'l_jesus' && /youtu\.be\/cw59NPLVTPY/.test(l.url)), JSON.stringify(op.links));

/* ---------- my two wheels of life (Dec 2026) ---------- */
{
  const src = fs.readFileSync(REPO + '/public/teams/64-stuapp.js', 'utf8');
  const ids = (name) => { const m = src.match(new RegExp('var ' + name + '=\\[\\n([\\s\\S]*?)\\];')); return [...m[1].matchAll(/^\s*\['([a-z]+)'/gm)].map(x => x[1]); };
  const apiSrc = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
  const srvIds = (k) => apiSrc.match(new RegExp("STU_WHEEL = \\{[\\s\\S]*?" + k + ": \\[([^\\]]*)\\]"))[1].split(',').map(x => x.trim().replace(/'/g, ''));
  ok('the page and the server name the same eighteen parts', ids('SW_OUT').join() === srvIds('o').join() && ids('SW_IN').join() === srvIds('i').join() && ids('SW_OUT').length === 9 && ids('SW_IN').length === 9, ids('SW_OUT').join() + ' / ' + srvIds('o').join());
  const O = ids('SW_OUT'), I = ids('SW_IN'), side = (L, f) => Object.fromEntries(L.map((id, n) => [id, f(n)]));
  const dTok = ['dara@example.org', j2.token];
  let w = await call('studentCall', [...dTok, 'stuWheelSave', [{ o: side(O, n => n + 1), i: { joy: 5 }, share: false }]]);
  ok('a wheel with parts missing is not saved', !w.ok && w.err === 'incomplete', JSON.stringify(w));
  w = await call('studentCall', [...dTok, 'stuWheelSave', [{ o: side(O, n => n + 1), i: side(I, n => 9 - n) }]]);
  ok('… nor one whose owner has not said who may see it', !w.ok && w.err === 'need_share', JSON.stringify(w));
  w = await call('studentCall', [...dTok, 'stuWheelSave', [{ o: side(O, n => n + 1), i: side(I, n => 9 - n + 40), share: false }]]);
  ok('… and a score outside 1–10 is not a score', !w.ok && w.err === 'incomplete', JSON.stringify(w));
  w = await call('studentCall', [...dTok, 'stuWheelSave', [{ o: side(O, n => n + 1), i: side(I, n => 9 - n), share: false }]]);
  ok('a student saves both wheels, for themselves alone', w.ok && w.wheel.checks.length === 1 && w.wheel.share === false && w.wheel.checks[0].o.faith === 1 && w.wheel.checks[0].i.joy === 9, JSON.stringify(w).slice(0, 200));
  w = await call('studentCall', [...dTok, 'stuWheelSave', [{ o: side(O, () => 6), i: side(I, () => 4) }]]);
  ok('… checking again the same day replaces that day’s', w.ok && w.wheel.checks.length === 1 && w.wheel.checks[0].o.faith === 6);
  let cc = await call('dtsCoach', ['tola', '1234', 'poipet']);
  const dP = cc.teams[0].people.find(p => p.name.indexOf('Dara') === 0);
  ok('private: the coach is told it was done, never the scores', dP.wheel === null && dP.wheelDone === true && !/"faith"/.test(JSON.stringify(cc)), JSON.stringify(dP));
  let av = await call('studentAdminView', ['ada', '1234', dara.id]);
  ok('… and a staff look at their app shows no wheel', av.ok && av.boot.wheel && av.boot.wheel.hidden === true && av.boot.wheel.checks.length === 0, JSON.stringify(av.boot && av.boot.wheel));
  w = await call('studentCall', [...dTok, 'stuWheelSave', [{ share: true }]]);
  ok('the student lets their leaders see', w.ok && w.wheel.share === true && w.wheel.checks.length === 1);
  cc = await call('dtsCoach', ['tola', '1234', 'poipet']);
  const dP2 = cc.teams[0].people.find(p => p.name.indexOf('Dara') === 0);
  ok('… and their team’s leader now gets the last check', !!dP2.wheel && dP2.wheel.o.faith === 6 && dP2.wheel.i.hope === 4 && Object.keys(dP2.wheel.o).length === 9);
  ok('… a leader’s row carries no wheel', cc.teams[0].people[0].role === 'leader' && cc.teams[0].people[0].wheel === undefined);
  const sb2 = await call('studentCall', ['sokha@example.org', j1.token, 'getMyBoot', []]);
  ok('a teammate’s copy of the team never has anyone’s wheel', sb2.ok && !/wheel/.test(JSON.stringify(sb2.outreachTeams)) && !/wheel/.test(JSON.stringify(sb2.classmates || null)), JSON.stringify(sb2.outreachTeams).slice(0, 120));
  ok('… and their own boot has their own (empty) wheels', sb2.wheel && sb2.wheel.checks.length === 0 && sb2.wheel.share === null);
  w = await call('stuWheelSave', ['tola', '1234', { share: true }]);
  ok('there is no door to it but the student’s own', !w.ok, JSON.stringify(w).slice(0, 80));
  /* a third student joins and shares, so the team's average can show */
  who = { email: 'vanna@example.org', sub: '103', name: 'Vanna G' };
  const j3 = await call('schoolAppJoin', [link.token, vanna.id, 'h.p.s']);
  w = await call('studentCall', ['vanna@example.org', j3.token, 'stuWheelSave', [{ o: side(O, () => 8), i: side(I, n => n === 1 ? 2 : 7), share: true }]]);
  ok('a third student joins and shares theirs', j3.ok && w.ok);
  await call('adminViewAccess', ['ada', '1234', 'student', ['wheel']]);
  w = await call('studentCall', [...dTok, 'stuWheelSave', [{ share: false }]]);
  const b3 = await call('studentCall', [...dTok, 'getMyBoot', []]);
  ok('switched off in Admin → User view: refused, and not in the boot', !w.ok && w.err === 'off' && b3.wheel === null, JSON.stringify(w));
  await call('adminViewAccess', ['ada', '1234', 'student', []]);
}

/* ---------- the pages ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let bd = ''; for await (const ch of req) bd += ch;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(bd || '{}'), headers: new Map() }, {});
    const tx = await rr.text(); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(tx); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(rs => srv.listen(0, rs));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
const SHOTS = process.env.DTC_SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
async function open(init, url) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', rt => rt.abort());
  await page.addInitScript(init.fn, init.arg);
  await page.goto(BASE + (url || '/teams.html'), { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(800);
  return { ctx, page };
}
try {
  {
    const { ctx, page } = await open({ fn: (x) => localStorage.setItem('gp-staff', JSON.stringify({ user: x, pin: '1234' })), arg: 'ada' });
    await page.click('#menuBtn'); await page.waitForTimeout(300);
    ok('☰ → Outreach teams, for an admin', !!(await page.$('[data-menu="dtscoach"], .drawerItem[data-id="dtscoach"], [data-menuitem="dtscoach"]')) || /Outreach teams/.test(await page.$eval('#drawer, .drawer, #menu', e => e.innerText).catch(() => '')));
    await page.click('#menuCloseBtn').catch(() => {}); await page.waitForTimeout(300);
    await page.evaluate(() => { S.view = 'dtscoach'; S.dtc = null; S.dtcUi = { tab: 'str' }; render(); }); await page.waitForSelector('[data-dtcteam]', { timeout: 8000 });
    const txt = await page.$eval('#dtcPage', e => e.innerText);
    ok('the coach view: the team, where and when, who has shared', /Team Battambang/.test(txt) && /Battambang/.test(txt) && /3 of 4 have shared/.test(txt), txt.slice(0, 300));
    ok('… how the team leans: personality and strengths, with what a missing kind should watch for', (await page.$$('[data-dtcmix] [data-dtcpg]')).length === 4 && (await page.$$('[data-dtcmix] [data-dtcsg]')).length === 4 && (await page.$$('[data-dtcmix] [data-dtctip]')).length >= 1);
    ok('… and each person', (await page.$$('.dtcTeamWrap .teamTestRow')).length === 4);
    if (SHOTS) await page.screenshot({ path: SHOTS + '/coach.png', fullPage: true });
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ fn: (a) => localStorage.setItem('gp-student', JSON.stringify(a)), arg: { user: j1.user, pin: j1.token } }, '/teams.html?student=1');
    await page.click('nav.bottom [data-tab="stuteam"]'); await page.waitForTimeout(600);
    ok('the student app: Team opens on My outreach team, with the team’s mix', !!(await page.$('#stuOutreach [data-dtcteam]')) && !!(await page.$('#stuOutreach [data-dtcmix]')));
    await page.click('nav.bottom [data-tab="stushare"]'); await page.waitForTimeout(600);
    ok('… and Share: my QR, and the good news in four steps', !!(await page.$('#saQr')) && !!(await page.$('#saGospel')));
    if (SHOTS) { const el = await page.$('#sec-outreach'); if (el) await el.scrollIntoViewIfNeeded(); await page.screenshot({ path: SHOTS + '/student.png', fullPage: true }); }
    await page.click('#saQr'); await page.waitForSelector('#evSheet #evQr svg', { timeout: 8000 }).catch(() => {});
    ok('… which opens their own QR', !!(await page.$('#evSheet #evQr svg')));
    if (SHOTS) await page.screenshot({ path: SHOTS + '/student-qr.png' });
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ ...devices['iPhone 13'] }), page = await ctx.newPage();
    page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
    await page.goto(BASE + '/go.html?r=' + qr.ref, { waitUntil: 'load' }); await page.waitForTimeout(900);
    ok('the page someone opens says who shared it and how to save it to their phone', /Sokha/.test(await page.$eval('#from', e => e.innerText)) && !!(await page.$('#goSave')));
    ok('… and Poipet’s has the good news in four steps', !!(await page.$('#goGospel')));
    await page.goto(BASE + '/gospel.html', { waitUntil: 'load' }); await page.waitForTimeout(300);
    let seen = [];
    for (let k = 0; k < 7; k++) { seen.push(await page.$eval('.slide', e => e.getAttribute('data-slide'))); await page.click('#next'); await page.waitForTimeout(80); }
    ok('the good news in four steps: an opening, four steps, a prayer and next steps, Khmer and English', seen.join() === '0,1,2,3,4,5,6' && /Jesus is the way|God loves you/.test(await page.content()));
    if (SHOTS) { await page.click('#next'); await page.click('#next'); await page.waitForTimeout(200); await page.screenshot({ path: SHOTS + '/gospel.png' }); }
    if (SHOTS) await page.screenshot({ path: SHOTS + '/go.png', fullPage: true });
    await ctx.close();
  }
  {
    /* my two wheels of life: the student fills them in, then their leader's coach view */
    const { ctx, page } = await open({ fn: (a) => localStorage.setItem('gp-student', JSON.stringify(a)), arg: { user: j1.user, pin: j1.token } }, '/teams.html?student=1');
    ok('My Home has one card to my two wheels of life', !!(await page.$('#swGo')));
    await page.click('#swGo'); await page.waitForSelector('#swForm', { timeout: 5000 });
    ok('… which opens on the outer wheel: nine parts, ten taps each', (await page.$$('[data-swrow]')).length === 9 && (await page.$$('[data-swrow="o|faith"] [data-swv]')).length === 10);
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    ok('… and fits the phone', fits);
    const tapAll = async (w, f) => { const rows = await page.$$eval('[data-swrow]', L => L.map(x => x.getAttribute('data-swrow'))); let n = 0; for (const k of rows) { await page.click('[data-swrow="' + k + '"] [data-swv="' + f(n++) + '"]'); } };
    await tapAll('o', n => n < 8 ? 7 : 0 + 7);
    await page.evaluate(() => { delete SW.form.o.home; render(); });
    await page.click('[data-swtab="i"]'); await page.waitForTimeout(150);
    await tapAll('i', n => n === 1 ? 3 : 8);
    if (SHOTS) await page.screenshot({ path: SHOTS + '/wheel-form.png', fullPage: true });
    await page.click('#swSave'); await page.waitForTimeout(250);
    ok('a part left out is asked for, on its own wheel', /1 still to score/.test(await page.$eval('#swErr', e => e.innerText)) && !!(await page.$('[data-swrow="o|home"].swMissing')));
    await page.click('[data-swrow="o|home"] [data-swv="2"]');
    await page.click('[data-swtab="i"]'); await page.waitForTimeout(150);
    await page.click('#swSave'); await page.waitForTimeout(250);
    ok('… and who may see it must be chosen', /Choose who can see/.test(await page.$eval('#swErr', e => e.innerText)));
    await page.click('[data-swshare="1"]'); await page.click('#swSave'); await page.waitForSelector('#swResult', { timeout: 8000 });
    const low = await page.$eval('#swLow', e => e.innerText), strong = await page.$eval('#swStrong', e => e.innerText);
    ok('saved: both wheels drawn, the lowest parts first to start with', (await page.$$('#swResult .swSvg')).length === 2 && /My home/.test(low) && /Peace/.test(low), low.replace(/\n/g, ' ').slice(0, 160));
    ok('… and where they are strong', /8/.test(strong) && !/My home/.test(strong));
    ok('… with who can see it, and a way to change that', /leaders can see/.test(await page.$eval('#swShareLine', e => e.innerText)) && !!(await page.$('#swShareFlip')));
    if (SHOTS) await page.screenshot({ path: SHOTS + '/wheel-result.png', fullPage: true });
    await page.evaluate(() => { LANG = 'km'; render(); }); await page.waitForTimeout(200);
    ok('… in Khmer too', /[\u1780-\u17FF]/.test(await page.$eval('#swLow', e => e.innerText)) && !/Start with your lowest/.test(await page.$eval('#swPage', e => e.innerText)));
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ fn: (x) => localStorage.setItem('gp-staff', JSON.stringify({ user: x, pin: '1234' })), arg: 'tola' });
    await page.evaluate(() => { S.view = 'dtscoach'; S.dtc = null; S.dtcUi = { tab: 'str' }; render(); }); await page.waitForSelector('[data-dtcteam]', { timeout: 8000 });
    ok('the coach view: the four letter pairs, and who is who', (await page.$$('[data-dtcpair]')).length === 4 && (await page.$$('[data-dtcwho]')).length >= 2);
    ok('… how to coach each person by their type', (await page.$$('[data-dtctipfor]')).length === 3);
    const wt = await page.$eval('[data-dtcwheel]', e => e.innerText);
    ok('… the team’s wheels: who shared, and where to start as a team', /3 of 3 students have shared/.test(wt) && /Where to start as a team/.test(wt) && /Peace/.test(wt), wt.replace(/\n/g, ' ').slice(0, 220));
    ok('… the team’s average for all eighteen parts', (await page.$$('[data-dtcwavg]')).length === 18);
    ok('… and each student’s lowest and strongest parts', (await page.$$('[data-dtcpw="shared"]')).length === 3 && /My home/.test(await page.$eval('#dtcPage', e => e.innerText)));
    ok('… fitting the phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    if (SHOTS) await page.screenshot({ path: SHOTS + '/coach-wheels.png', fullPage: true });
    await ctx.close();
  }
  /* ---------- the teams page: structure, arranging, and a student's view of every team (Dec 2026) ---------- */
  {
    const { ctx, page } = await open({ fn: (x) => { localStorage.setItem('gp-staff', JSON.stringify({ user: x, pin: '1234' })); localStorage.setItem('gp-ask-test', '1'); }, arg: 'piseth' });
    await page.click('#menuBtn'); await page.waitForTimeout(300);
    ok('☰ → Outreach teams for the DTS team, not only admins', !!(await page.$('[data-menu-item="dtscoach"]')));
    await page.$eval('[data-menu-item="dtscoach"]', b => b.click()); await page.waitForSelector('[data-dtcbox]', { timeout: 8000 });
    let txt = await page.$eval('#dtcPage', e => e.innerText);
    ok('it opens on the structure: the team, its leader and its students', /Team Battambang/.test(txt) && /Tola Leader/.test(txt) && /Sokha/.test(txt) && /Vanna/.test(txt) && /ESTJ/.test(txt), txt.replace(/\n/g, ' ').slice(0, 260));
    ok('… with Arrange for the DTS team', !!(await page.$('#dtcArrange')) && !!(await page.$('[data-dtctab="edit"]')));
    await page.click('#dtcArrange'); await page.waitForSelector('#dtcEdit');
    ok('arranging: every student with a chip a team', (await page.$$('[data-dtcedstu]')).length === 3 && (await page.$$('[data-dtcput]')).length === 3 && /3 students · 0 not on a team/.test(await page.$eval('#dtcEdCount', e => e.innerText)));
    await page.fill('#dtcNewName', 'Team Pailin'); await page.click('#dtcNewAdd'); await page.waitForTimeout(150);
    ok('a new team is a new chip beside every student', (await page.$$('[data-dtcput]')).length === 6 && (await page.$$('[data-dtcedteam]')).length === 2);
    const key2 = await page.$$eval('[data-dtcedteam]', L => L[1].getAttribute('data-dtcedteam'));
    const vid = await page.$$eval('[data-dtcedstu]', L => L.find(r => /Vanna/.test(r.innerText)).getAttribute('data-dtcedstu'));
    await page.click('[data-dtcput="' + vid + '|' + key2 + '"]'); await page.waitForTimeout(150);
    ok('a tap moves a student to that team', await page.$eval('[data-dtcput="' + vid + '|' + key2 + '"]', b => b.classList.contains('on')) && /Students: 1/.test(await page.$eval('[data-dtcedn="' + key2 + '"]', e => e.innerText)));
    await page.selectOption('[data-dtcladd="' + key2 + '"]', 'pd'); await page.waitForTimeout(150);
    ok('a leader is picked from the staff, the DTS team first', !!(await page.$('[data-dtclrm="' + key2 + '|pd"]')));
    await page.fill('[data-dtcname="' + key2 + '"]', 'Team Koh Kong'); await page.waitForTimeout(100);
    ok('renaming a team renames its chips with no redraw', /Team Koh Kong/.test(await page.$eval('[data-dtcput="' + vid + '|' + key2 + '"]', b => b.textContent)) && await page.$eval('[data-dtcname="' + key2 + '"]', e => document.activeElement === e));
    ok('… fitting the phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    if (SHOTS) await page.screenshot({ path: SHOTS + '/arrange.png', fullPage: true });
    await page.click('#dtcEdSave'); await page.waitForSelector('[data-dtcstruct]', { timeout: 8000 }); await page.waitForTimeout(200);
    txt = await page.$eval('#dtcPage', e => e.innerText);
    ok('saved: two boxes, each with its people', (await page.$$('[data-dtcbox][data-dtcgo]')).length === 2 && /Team Koh Kong/.test(txt) && /Piseth Dts/.test(txt), txt.replace(/\n/g, ' ').slice(0, 300));
    const db = mem['dtsDb:poipet'].teams;
    ok('… and stored', db.length === 2 && db.find(t => t.name === 'Team Koh Kong').short.students.join() === vanna.id && db.find(t => t.name === 'Team Koh Kong').long.leaders.join() === 'pd');
    if (SHOTS) await page.screenshot({ path: SHOTS + '/structure.png', fullPage: true });
    await page.click('[data-dtcbox][data-dtcgo]'); await page.waitForSelector('[data-dtcteam]', { timeout: 4000 });
    ok('a tap on a team opens its strengths together', await page.$eval('[data-dtctab="str"]', b => b.classList.contains('on')) && (await page.$$('[data-dtcteam]')).length === 2);
    await page.click('[data-dtctab="edit"]'); await page.waitForSelector('#dtcEdit');
    await page.$eval('[data-dtcdrop]:last-of-type', () => 0).catch(() => {});
    await page.evaluate(() => { LANG = 'km'; render(); }); await page.waitForTimeout(150);
    ok('… in Khmer too', /[\u1780-\u17FF]/.test(await page.$eval('#dtcEdSave', e => e.innerText)) && !/Save the teams/.test(await page.$eval('#dtcPage', e => e.innerText)));
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ fn: (a) => localStorage.setItem('gp-student', JSON.stringify(a)), arg: { user: j1.user, pin: j1.token } }, '/teams.html?student=1');
    await page.click('nav.bottom [data-tab="stuteam"]'); await page.waitForTimeout(600);
    const at = await page.$eval('#stuOutreachAll', e => e.innerText).catch(() => '');
    ok('a student sees every team of the school: who leads and who is on it', (await page.$$('#stuOutreachAll [data-dtcbox]')).length === 2 && /Team Koh Kong/.test(at) && /Vanna/.test(at) && /Your team/.test(at), at.replace(/\n/g, ' ').slice(0, 240));
    ok('… with nothing to arrange, and no ids or wheels in what they were sent', !(await page.$('#dtcArrange')) && await page.evaluate(() => !/"cid"|"sid"|wheel/.test(JSON.stringify(S.outreachAll))));
    if (SHOTS) await page.screenshot({ path: SHOTS + '/student-teams.png', fullPage: true });
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ fn: (x) => localStorage.setItem('gp-staff', JSON.stringify({ user: x, pin: '1234' })), arg: 'cafe' });
    await page.click('#menuBtn'); await page.waitForTimeout(300);
    ok('someone outside the DTS has no Outreach teams in ☰', !(await page.$('[data-menu-item="dtscoach"]')));
    await ctx.close();
  }
  ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
