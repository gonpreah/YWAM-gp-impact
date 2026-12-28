/* Students added by an admin, on either campus, into a school; one link for the class (tap your name, sign in with Google); the
   school's own staff see their students; the student app shows the class and what each chose to share (Dec 2026, Andrew — for the
   Poipet DTS). On the real backend. All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium, devices } from 'playwright';
import { pinAll } from './clock.mjs';
/* one fixed moment (a Friday in Cambodia, mid-November): on the real clock, 28-31 December are week 1 of the next year, where there is
   no "last week" to compare with and this week's goals start empty (Dec 2026). */
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-20T10:00:00+07:00');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('students-poipet');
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

/* ---------- the server ---------- */
let r = await call('adminAddStudents', ['piseth', '1234', { campus: 'poipet', school: 'dts', names: ['X Y'] }]);
ok('only an admin adds students here', !r.ok && r.err === 'not_authorized', JSON.stringify(r));
r = await call('adminAddStudents', ['ada', '1234', { campus: 'poipet', school: 'bcs', names: ['X Y'] }]);
ok('… a school the campus runs (Poipet: DTS and DBS)', !r.ok && r.err === 'school');
r = await call('adminAddStudents', ['ada', '1234', { campus: 'poipet', school: 'dts', names: ['Sokha Chan', ' Dara  Lim ', 'sokha chan', ''] }]);
ok('an admin (on Siem Reap) adds Poipet DTS students: each once, on Poipet, ready for the app', r.ok && r.added.length === 2 && r.skipped.length === 1 && r.skipped[0].err === 'twice' &&
  mem.candidates.every(c => c.campus === 'poipet' && c.school === 'dts' && c.stage === 'arrived' && c.type === 'student' && c.portal.invite.token), JSON.stringify(r));
ok('… and answers the class: one group, DTS, for a campus with no DTS schools set up', r.group && r.group.key === 'dts' && r.group.label === 'DTS' && r.group.n === 2 && !r.group.has, JSON.stringify(r.group));
const again = await call('adminAddStudents', ['ada', '1234', { campus: 'poipet', school: 'dts', names: ['Dara Lim', 'Vanna Ouk'] }]);
ok('… a name already a student on that campus is not added twice', again.ok && again.added.length === 1 && again.skipped[0].err === 'exists' && again.group.n === 3);
const sokha = mem.candidates.find(c => c.name === 'Sokha Chan'), dara = mem.candidates.find(c => c.name === 'Dara Lim'), vanna = mem.candidates.find(c => c.name === 'Vanna Ouk');

let st = await call('schoolStudents', ['piseth', '1234', 'poipet', 'dts']);
ok('the Poipet DTS staff see their students, joined or not, and the class link', st.ok && st.students.length === 3 && st.students.every(s => !s.joined && s.invite) && st.groups.length === 1 && st.groups[0].key === 'dts' && st.canAdd === false, JSON.stringify(st).slice(0, 200));
for (const u of ['sreyna', 'cafe']) { const x = await call('schoolStudents', [u, '1234', 'poipet', 'dts']); ok('… not ' + u + ' (another campus’s school, or another ministry)', !x.ok && x.err === 'not_authorized'); }
ok('… an admin too', (await call('schoolStudents', ['ada', '1234', 'poipet', 'dts'])).ok);

const link = await call('schoolAppLink', ['piseth', '1234', 'poipet', 'dts', true]);
ok('the school’s staff make the class link', link.ok && /^[a-f0-9]{48}$/.test(link.token));
const info = await call('schoolAppInfo', [link.token]);
ok('… it lists the class by name', info.ok && info.school === 'DTS' && info.campus === 'poipet' && info.people.length === 3);
const j1 = await call('schoolAppJoin', [link.token, sokha.id, 'h.p.s']);
ok('a student taps their name and signs in with Google: in', j1.ok && j1.user === 'sokha@example.org' && !!j1.token, JSON.stringify(j1));
who = { email: 'dara@example.org', sub: '102', name: 'Dara G' };
const j2 = await call('schoolAppJoin', [link.token, dara.id, 'h.p.s']);
ok('… and another, with their own Google', j2.ok && j2.user === 'dara@example.org');
const daraAcct = mem.staff.find(x => x.username === 'dara@example.org');
mem['stu:' + daraAcct.id] = { personality: { type: 'ENFP', scores: { E: 80, S: 20, T: 30, J: 25 }, share: true }, gstrengths: { top: ['welcomer', 'hardworker', 'friendmaker', 'careful', 'goalsetter'], scores: {}, share: true }, sex: 'female' };

/* a link with places for people not on the list: they type their name; each campus keeps its own */
const open1 = await call('schoolAppLink', ['ada', '1234', 'poipet', 'dbs', true, 2]);
ok('a school with nobody on its list yet still gets a link, with places for typed names', open1.ok && open1.seats === 2 && open1.taken === 0, JSON.stringify(open1));
let oi = await call('schoolAppInfo', [open1.token]);
ok('… the link says it is open, with 2 places, and nobody listed', oi.ok && oi.open === true && oi.left === 2 && oi.people.length === 0 && oi.campus === 'poipet' && oi.school === 'DBS');
who = { email: 'nita@example.org', sub: '201', name: 'Nita G' };
const n1 = await call('schoolAppJoin', [open1.token, '', 'h.p.s', 'Nita Keo']);
const nita = mem.candidates.find(c => c.name === 'Nita Keo');
ok('someone not on the list types their name and signs in with Google: in, made on Poipet’s DBS', n1.ok && nita && nita.campus === 'poipet' && nita.school === 'dbs' && nita.source === 'link' && nita.stage === 'arrived' &&
  (mem.staff.find(x => x.username === 'nita@example.org') || {}).campus === 'poipet', JSON.stringify(n1));
oi = await call('schoolAppInfo', [open1.token]);
ok('… one place left, and they are on the list now', oi.left === 1 && oi.people.some(p => p.name === 'Nita Keo' && p.joined));
who = { email: 'rith@example.org', sub: '202', name: 'Rith G' };
const dupe = await call('schoolAppJoin', [open1.token, '', 'h.p.s', 'nita keo']);
ok('… a name already on the list is tapped, not typed again', !dupe.ok && dupe.err === 'on_list');
ok('… a typed name needs at least two letters', (await call('schoolAppJoin', [open1.token, '', 'h.p.s', 'R'])).err === 'bad_person');
const n2 = await call('schoolAppJoin', [open1.token, '', 'h.p.s', 'Rith Sam']);
who = { email: 'mony@example.org', sub: '203', name: 'Mony G' };
const n3 = await call('schoolAppJoin', [open1.token, '', 'h.p.s', 'Mony Pen']);
ok('… and once every place is taken the link says so', n2.ok && !n3.ok && n3.err === 'full' && !mem.candidates.some(c => c.name === 'Mony Pen'));
const sr = await call('schoolAppLink', ['ada', '1234', 'siemreap', 'sms', true, 3]);
const sj = await call('schoolAppJoin', [sr.token, '', 'h.p.s', 'Mony Pen']);
ok('a Siem Reap link makes Siem Reap students: nothing crosses over', sj.ok && (mem.candidates.find(c => c.name === 'Mony Pen') || {}).campus === 'siemreap' && (mem.staff.find(x => x.username === 'mony@example.org') || {}).campus === 'siemreap');

/* No Gmail? A username and a 4-digit PIN on the school's link */
const pl = await call('schoolAppLink', ['ada', '1234', 'siemreap', 'bcs', true, 3]);
ok('a username must look like one', (await call('schoolAppJoin', [pl.token, '', '', 'Kosal Phan', { username: 'no spaces here', pin: '1234' }])).err === 'bad_username');
ok('… a PIN is 4 numbers', (await call('schoolAppJoin', [pl.token, '', '', 'Kosal Phan', { username: 'kosal.bcs', pin: '12a4' }])).err === 'bad_pin');
ok('… a username someone has is refused (staff too)', (await call('schoolAppJoin', [pl.token, '', '', 'Kosal Phan', { username: 'ada', pin: '1234' }])).err === 'username_taken');
ok('… none of those took a place or made a profile', !mem.candidates.some(c => c.name === 'Kosal Phan') && (await call('schoolAppInfo', [pl.token])).left === 3);
const kp = await call('schoolAppJoin', [pl.token, '', '', 'Kosal Phan', { username: 'Kosal.BCS', pin: '4321' }]);
const kAcct = mem.staff.find(x => x.username === 'kosal.bcs'), kCand = mem.candidates.find(c => c.name === 'Kosal Phan');
ok('no Gmail: a username and PIN make their account, on the link’s campus and school', kp.ok && kp.user === 'kosal.bcs' && !!kp.token && kAcct && !kAcct.email && !kAcct.google &&
  kAcct.pinHash === H('4321', kAcct.pinSalt) && kAcct.campus === 'siemreap' && kCand && kCand.campus === 'siemreap' && kCand.school === 'bcs' && kCand.staffId === kAcct.id, JSON.stringify(kp));
const kb = await call('portalBoot', ['kosal.bcs', '4321']);
ok('… next time they sign in on the portal with them', kb.ok, JSON.stringify(kb).slice(0, 160));
ok('… the student app opens with them too', (await call('studentCall', ['kosal.bcs', '4321', 'getMyBoot', []])).ok);
ok('… the GP app’s sign-in opens their student app (Dec 2026: no longer the portal)', (await call('staffLogin', ['kosal.bcs', '4321'])).err === 'student');
ok('… a wrong PIN gets nobody in', !(await call('portalBoot', ['kosal.bcs', '0000'])).ok);
const kInfo = await call('schoolAppInfo', [pl.token]); const kKey = (kInfo.people.find(x => x.name === 'Kosal Phan') || {}).key;
ok('… someone already joined can’t make a second account from their name', (await call('schoolAppJoin', [pl.token, kKey, '', '', { username: 'kosal2', pin: '1111' }])).err === 'already' && !mem.staff.some(x => x.username === 'kosal2'));
await call('adminAddStudents', ['ada', '1234', { campus: 'siemreap', school: 'bcs', names: ['Bopha Seng'] }]);
const bopha = mem.candidates.find(c => c.name === 'Bopha Seng');
ok('… someone on the list without an account uses it too', (await call('schoolAppJoin', [pl.token, bopha.id, '', '', { username: 'bopha.bcs', pin: '2468' }])).ok && (mem.staff.find(x => x.username === 'bopha.bcs') || {}).campus === 'siemreap');

/* a school's student app, live, for its staff and admins */
const sv = await call('schoolAppView', ['piseth', '1234', 'poipet', 'dts']);
ok('the school’s staff open its student app as the class sees it: the class with what each shared, nobody’s own goals', sv.ok && sv.boot && sv.boot.student && sv.boot.staff.id === 'school-view' &&
  sv.boot.classmates && sv.boot.classmates.people.some(p => p.type === 'ENFP') && sv.boot.goals.length === 0 && sv.boot.logs.length === 0 && sv.students.length >= 2 && sv.students.every(x => x.candId && x.name), JSON.stringify(sv).slice(0, 300));
ok('… an admin too, any campus', (await call('schoolAppView', ['ada', '1234', 'siemreap', 'bcs'])).ok);
ok('… not another campus’s staff, nor someone outside the school, nor a school the campus doesn’t run', (await call('schoolAppView', ['sreyna', '1234', 'poipet', 'dts'])).err === 'not_authorized' &&
  (await call('schoolAppView', ['cafe', '1234', 'poipet', 'dts'])).err === 'not_authorized' && (await call('schoolAppView', ['ada', '1234', 'poipet', 'sms'])).err === 'school');
const pdbs = await call('schoolStudents', ['piseth', '1234', 'poipet', 'dbs']);
ok('… and Poipet’s list never shows them', pdbs.ok === false || !(pdbs.students || []).some(x => x.name === 'Mony Pen'));
ok('a link’s places can’t be more than 80', (await call('schoolAppLink', ['ada', '1234', 'poipet', 'dbs', true, 500])).seats === 80);

let b = await call('studentCall', [j1.user, j1.token, 'getMyBoot', []]);
const cm = b.classmates || {};
const dr = (cm.people || []).find(p => p.name === 'Dara G' || p.name === 'Dara Lim') || {};
ok('a student’s app has their class, them first, by name', b.ok && cm.label === 'DTS' && cm.people.length === 3 && cm.people[0].me && cm.people.filter(p => p.joined).length === 2, JSON.stringify(cm).slice(0, 300));
ok('… with what each chose to share: type and Top 5', dr.type === 'ENFP' && dr.top && dr.top.length === 5 && dr.top[0] === 'welcomer');
ok('… and never anyone’s answers, scores or email', !JSON.stringify(cm).match(/scores|answers|@example|E":80/));
mem['stu:' + daraAcct.id].gstrengths.share = false; mem['stu:' + daraAcct.id].personality.share = false;
b = await call('studentCall', [j1.user, j1.token, 'getMyBoot', []]);
const dr2 = (b.classmates.people || []).find(p => !p.me && p.joined) || {};
ok('… what someone keeps to themselves stays hidden', !dr2.type && !dr2.top, JSON.stringify(dr2));
mem['stu:' + daraAcct.id].gstrengths.share = true; mem['stu:' + daraAcct.id].personality.share = true;
mem.viewAccess = { student: { off: ['class'] } };
b = await call('studentCall', [j1.user, j1.token, 'getMyBoot', []]);
ok('an admin can switch My class off for students', b.ok && b.classmates === null && b.access.off.indexOf('class') > -1);
delete mem.viewAccess;
st = await call('schoolStudents', ['piseth', '1234', 'poipet', 'dts']);
ok('the staff see who has joined', st.students.filter(s => s.joined).length === 2 && st.students.find(s => s.name === 'Dara Lim').type === 'ENFP');
{ /* a tick means accepted AND opened the student app, not just "has an account" (Dec 2026, Andrew) */
  const meAcct = mem.staff.find(x => x.username === j1.user) || {};
  ok('the student app stamps the first time a student opens it', !!(mem['stu:' + meAcct.id] || {}).opened);
  const grp = async () => { const sg = await call('schoolGroups', ['ada', '1234', 'poipet']); return (((sg.groups || []).find(g => g.key === 'dts') || { members: [] }).members.find(m => m.id === dara.id)) || {}; };
  const kept = mem['stu:' + daraAcct.id]; mem['stu:' + daraAcct.id] = {};
  let dm = await grp();
  const sl = await call('schoolStudents', ['piseth', '1234', 'poipet', 'dts']), dx = sl.students.find(x => x.id === dara.id) || {};
  ok('… an accepted student with an account who hasn’t opened it is not in the student app yet', dm.ok && dm.joined && dm.inApp === false && dx.joined && dx.inApp === false, JSON.stringify(dm));
  mem['stu:' + daraAcct.id] = kept;
  const dc = mem.candidates.find(c => c.id === dara.id), was = dc.stage; dc.stage = 'applied';
  dm = await grp();
  ok('… someone still applying never is, account or not (the portal only)', dm.ok === false && dm.inApp === false);
  dc.stage = was;
  dm = await grp();
  ok('… someone who used the app before the stamp still counts', dm.inApp === true);
}
ok('the school’s staff may open a student’s app (read only)', (await call('studentAdminView', ['piseth', '1234', dara.id])).ok);
ok('… not someone else', !(await call('studentAdminView', ['cafe', '1234', dara.id])).ok);

/* ---------- the pages ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let bd = ''; for await (const c of req) bd += c;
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
const SHOTS = process.env.STU_SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const shot = async (page, sel, name) => { if (!SHOTS) return; const el = await page.$(sel); if (el) await el.screenshot({ path: SHOTS + '/' + name + '.png' }); };
async function open(init, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', rt => rt.abort());
  await page.route('**accounts.google.com/**', rt => rt.abort());
  await page.addInitScript(init.fn, init.arg);
  await page.goto(BASE + (opts.url || '/teams.html'), { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const staffInit = (u) => ({ fn: (x) => localStorage.setItem('gp-staff', JSON.stringify({ user: x, pin: '1234' })), arg: u });
try {
  { /* Admin → Add people: Staff · Students · Teams; Students by campus and school */
    const { ctx, page } = await open(staffInit('ada'));
    await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'add'; render(); }); await page.waitForTimeout(300);
    ok('Admin → Add people has three tabs: Staff, Students, Teams (Staff first)', (await page.$$eval('[data-addcat]', bs => bs.map(x => x.dataset.addcat).join())) === 'staff,stu,team' && !!(await page.$('#addpForm')));
    await page.click('[data-addcat="stu"]'); await page.waitForTimeout(700);
    ok('… Students: a tab a campus, opening on mine', (await page.$$eval('[data-stucampus]', bs => bs.map(x => x.dataset.stucampus).sort().join())) === 'poipet,siemreap' && !!(await page.$('[data-stucampus="siemreap"].on')));
    await page.click('[data-stucampus="poipet"]'); await page.waitForTimeout(800);
    const cards = await page.$$eval('[data-stuschool]', bs => bs.map(x => x.dataset.stuschool).join());
    ok('… Poipet: a card for each school it runs — DTS with its students, DBS with Nita', cards === 'dts,dbs' && /Sokha Chan/.test(await page.textContent('[data-stuschool="dts"]')) && /Nita Keo/.test(await page.textContent('[data-stuschool="dbs"]')), cards);
    ok('… and none of Siem Reap’s', !/Mony Pen/.test(await page.textContent('#stuAdmin')));
    await page.click('#stuAddHandOpen'); await page.waitForTimeout(200);
    ok('… Add names by hand: this campus’s schools', (await page.$$eval('[data-stuaddschool]', bs => bs.map(x => x.dataset.stuaddschool).join())) === 'dts,dbs');
    await page.fill('#stuAddNames', 'Kanha Sok\nBopha Mey'); await page.waitForTimeout(100);
    ok('… the button counts the names', /Add 2 students/.test(await page.textContent('#stuAddGo')));
    await page.click('#stuAddGo'); await page.waitForTimeout(1200);
    ok('… adds them on Poipet, onto their school’s card', /2 students added to DTS/.test(await page.textContent('#stuAddDone')) && /Kanha Sok/.test(await page.textContent('[data-stuschool="dts"]')) &&
      mem.candidates.filter(c => c.campus === 'poipet' && ['Kanha Sok', 'Bopha Mey'].includes(c.name)).length === 2);
    ok('… each one’s own link is there too, folded', (await page.$$('#stuAddOne [data-stuone]')).length === 2);
    { const dtsCard = await page.textContent('[data-stuschool="dts"]'), states = await page.$$eval('[data-stuschool="dts"] [data-stustate]', xs => xs.map(x => x.dataset.stustate));
      ok('… each name says where it stands: in the student app, accepted (send the link), or still applying (the portal only)', /in the student app/.test(dtsCard) && !!(await page.$('[data-stuschool="dts"] [data-stukey]')) &&
        states.length > 0 && states.every(x => ['in', 'ask', 'wait'].indexOf(x) > -1) && (states.indexOf('ask') === -1 || /send them the link/.test(dtsCard)), states.join()); }
    await page.click('[data-stuschool="dbs"] [data-stuinvite]'); await page.waitForTimeout(300);
    ok('Invite to app asks how many people not on the list may also join (only the list, for a school with names) — here DBS; plain DTS asks which DTS first', (await page.$$('[data-stuschool="dbs"] [data-stuseats]')).length === 5 && !!(await page.$('[data-stuschool="dbs"] [data-stuseats$="|0"].on')));
    await page.click('[data-stuschool="dbs"] [data-stuseats$="|10"]'); await page.waitForTimeout(200);
    await page.click('[data-stuschool="dbs"] [data-stulinkmake]'); await page.waitForTimeout(900);
    const url = await page.$eval('[data-stuschool="dbs"] .stuLinkUrl', e => e.value).catch(() => '');
    const msg = await page.$eval('[data-stuschool="dbs"] .stuLinkMsg', e => e.value).catch(() => '');
    const L = mem.schoolLinks && mem.schoolLinks['poipet|dbs'];
    ok('… Make the link shows it with the message, and 10 places for typed names', /teams\.html\?school=[a-f0-9]{48}$/.test(url) && /type it/i.test(msg) && L && L.seats === 10, url);
    await page.click('[data-stuschool="dbs"] [data-stulinkcopy]'); await page.waitForTimeout(200);
    const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    ok('… Copy the message copies it with the link', clip.includes(url) && /Google/.test(clip), clip.slice(0, 80));
    await shot(page, '#main', 'admin-students');
    await page.click('#stuAllFold > summary'); await page.waitForTimeout(900);
    ok('… every student profile, folded below, for this campus only', /Sokha Chan/.test(await page.textContent('#stuAllFold')) && !/Mony Pen/.test(await page.textContent('#stuAllFold')));
    { /* Take someone out of the student app: a student's admin page */
      const kanha = mem.candidates.find(c => c.name === 'Kanha Sok');
      await page.click('[data-adminstu="' + kanha.id + '"]'); await page.waitForTimeout(1200);
      ok('a student’s page has Take them out of the student app (admins)', !!(await page.$('#stuRemove [data-sturm="disconnect"]')) && !!(await page.$('#stuRemove [data-sturm="remove"]')));
      await page.click('#stuRemove [data-sturm="disconnect"]'); await page.waitForTimeout(400);
      if (await page.$('#askYes')) { await page.click('#askYes'); }
      await page.waitForTimeout(1500);
      ok('… Disconnect: back on Students with what happened and what to tell them', /out of the student app/.test(await page.textContent('#main')) && !!(await page.$('#stuRemoved')) && !(await page.$('#stuRemove')), (await page.textContent('#main')).slice(0, 200));
      ok('… the profile stays, with a new invite', !!mem.candidates.find(c => c.id === kanha.id && !c.archived && c.portal && c.portal.invite));
      await page.click('#stuRmDone'); await page.waitForTimeout(300);
      ok('… Done closes it', !(await page.$('#stuRemoved')));
    }
    await page.click('[data-addcat="team"]'); await page.waitForTimeout(800);
    ok('… Teams: a tab a campus, and the teams from the portal', (await page.$$('[data-addteamcampus]')).length === 2 && !!(await page.$('#teamsAdd')));
    await page.evaluate(() => { S.view = 'hr'; render(); }); await page.waitForTimeout(500);
    ok('HR has no Students tab any more', !(await page.$('[data-hrtab="stu"]')) && !!(await page.$('[data-hrtab="staff"]')));
    await ctx.close();
  }
  { /* the link: someone not on the list types their name */
    const tok = (await call('schoolAppLink', ['ada', '1234', 'poipet', 'dbs', true, 3])).token;
    const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
    await page.route('**fonts.g**', rt => rt.abort()); await page.route('**accounts.google.com/**', rt => rt.abort());
    await page.goto(BASE + '/teams.html?school=' + tok, { waitUntil: 'load' }); await page.waitForTimeout(1200);
    ok('the school’s link lists the names, and offers to type yours', !!(await page.$('#teamJoin')) && /Nita Keo/.test(await page.textContent('#teamJoin')) && !!(await page.$('#tjNewName')));
    await page.fill('#tjNewName', 'Sophal Neang'); await page.click('#tjNewUse'); await page.waitForTimeout(200);
    ok('… Use this name, then Continue with Google', !!(await page.$('#tjGoogle')) && (await page.evaluate(() => S.tjoin.key)) === 'new');
    who = { email: 'sophal@example.org', sub: '301', name: 'Sophal G' };
    await page.evaluate(() => teamJoinGoogle_('h.p.s')); await page.waitForTimeout(1500);
    ok('… and they are in the student app, on Poipet’s DBS', !!(await page.$('#stuHero')) && (mem.candidates.find(c => c.name === 'Sophal Neang') || {}).campus === 'poipet');
    await ctx.close();
  }
  { /* no Gmail: a username and PIN on the link */
    const tok = (await call('schoolAppLink', ['ada', '1234', 'poipet', 'dbs', true, 3])).token;
    const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
    await page.route('**fonts.g**', rt => rt.abort()); await page.route('**accounts.google.com/**', rt => rt.abort());
    await page.goto(BASE + '/teams.html?school=' + tok, { waitUntil: 'load' }); await page.waitForTimeout(1200);
    ok('the link offers no username and PIN until a name is picked', !(await page.$('#tjPinOpen')));
    await page.fill('#tjNewName', 'Chea Mao'); await page.click('#tjNewUse'); await page.waitForTimeout(200);
    ok('… then “No Gmail? Make a username and PIN instead”', !!(await page.$('#tjPinOpen')));
    await page.click('#tjPinOpen'); await page.waitForTimeout(200);
    await page.fill('#tjPinUser', 'chea.dbs'); await page.fill('#tjPinPin', '1357'); await page.fill('#tjPinPin2', '1358');
    await page.click('#tjPinGo'); await page.waitForTimeout(300);
    ok('… two different PINs are caught on the page', /aren’t the same/.test(await page.textContent('#teamJoin')) && !mem.staff.some(x => x.username === 'chea.dbs'));
    await page.fill('#tjPinPin2', '1357'); await shot(page, '#teamJoin', 'join-pin');
    await page.click('#tjPinGo'); await page.waitForTimeout(1500);
    ok('… then they are in the student app, with an account on Poipet', !!(await page.$('#stuHero')) && (mem.staff.find(x => x.username === 'chea.dbs') || {}).campus === 'poipet');
    await ctx.close();
  }
  { /* Admin → Add people → Students → a school's card → 👁 See the student app: live, switch to one student, refresh */
    const { ctx, page } = await open(staffInit('ada'));
    await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'add'; S.addCat = 'stu'; S.stuAdd = { campus: 'poipet' }; render(); }); await page.waitForTimeout(900);
    ok('each school’s card has 👁 See the student app', !!(await page.$('[data-stuschool="dts"] [data-stuschoolsee="dts"]')));
    await page.click('[data-stuschool="dts"] [data-stuschoolsee="dts"]'); await page.waitForTimeout(1200);
    const stuHero_ = !!(await page.$('#stuHero')); await page.click('nav.bottom [data-tab="stuteam"]'); await page.waitForTimeout(500);
    ok('… it opens the student app as the class sees it, live, with the class and its strengths', stuHero_ && /as its students see it — live/.test(await page.textContent('.stuPreviewBar')) && /ENFP/.test(await page.textContent('#stuClass')));
    await shot(page, '#main', 'school-live-view');
    const opts = await page.$$eval('#stuPreviewAs option', os => os.map(o => o.value));
    ok('… See it as: the class, or each student in the app', opts[0] === '' && opts.length >= 3);
    await page.selectOption('#stuPreviewAs', opts[1]); await page.waitForTimeout(1200);
    ok('… choosing a student opens their own app, live, the switch still there', /Viewing .*’s app — live/.test(await page.textContent('.stuPreviewBar')) && !!(await page.$('#stuPreviewAs')) && (await page.$eval('#stuPreviewAs', e => e.value)) === opts[1]);
    { const acct = mem.staff.find(x => x.username === j1.user); const d = mem['stu:' + acct.id] || {}; const wk = await page.evaluate(() => thisWeek());
      d.goals = [{ staffId: acct.id, week: wk, year: new Date().getFullYear(), items: [{ text: 'Memorise Psalm 23', pct: 40 }] }]; mem['stu:' + acct.id] = d; }
    if (opts.indexOf(sokha.id) > -1) { await page.selectOption('#stuPreviewAs', sokha.id); await page.waitForTimeout(1200); }
    await page.click('#stuPreviewRefresh'); await page.waitForTimeout(1200);
    ok('… and ↻ Refresh shows what they did since (a goal set)', /Memorise Psalm 23/.test(await page.textContent('#main')));
    await page.click('#stuPreviewExit'); await page.waitForTimeout(1500);
    ok('… Back to Admin returns to the campus’s schools', !!(await page.$('[data-stuschool="dts"]')) && (await page.evaluate(() => S.stuAdd && S.stuAdd.campus)) === 'poipet');
    await ctx.close();
  }
  { /* Which DTS? Poipet's DTS has no school set up, so its card asks first — the link is then for "DTS · October 2026" alone */
    const { ctx, page } = await open(staffInit('ada'));
    await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'add'; S.addCat = 'stu'; S.stuAdd = { campus: 'poipet' }; render(); }); await page.waitForTimeout(900);
    ok('Poipet’s plain DTS card asks which DTS it is, and makes no link until it is said', !!(await page.$('[data-stuschool="dts"] #stuDtsForm')) && !(await page.$('[data-stuschool="dts"] [data-stuinvite]')) && !(await page.$('[data-stuschool="dts"] [data-stulinkmake]')));
    await page.fill('#stuDtsName', 'October 2026'); await page.fill('#stuDtsFrom', '2026-10-05');
    await shot(page, '[data-stuschool="dts"]', 'which-dts');
    await page.click('#stuDtsSave'); await page.waitForTimeout(1500);
    const db = mem['dtsDb:poipet'] || { schools: [] }, sc = (db.schools || []).find(x => x.name === 'October 2026') || {};
    const key = 'dts:' + sc.id;
    ok('… Make it this school sets up DTS · October 2026 and puts the DTS students in it', !!sc.id && sc.from === '2026-10-05' && sc.year === 2026 &&
      ['Sokha Chan', 'Dara Lim', 'Vanna Ouk'].every(n => { const c = mem.candidates.find(x => x.name === n); return c && c.dts && c.dts.schoolId === sc.id; }));
    ok('… the card is that school now, with Invite to app', !!(await page.$('[data-stuschool="' + key + '"]')) && /DTS · October 2026/.test(await page.textContent('[data-stuschool="' + key + '"]')) && !(await page.$('[data-stuschool="dts"]')));
    ok('… the link already made for “DTS” belongs to it now, the same link', !!(mem.schoolLinks || {})['poipet|' + key] && !(mem.schoolLinks || {})['poipet|dts']);
    const inf = await call('schoolAppInfo', [link.token]);
    ok('… so the link the class has says DTS · October 2026', inf.ok && inf.school === 'DTS · October 2026', JSON.stringify(inf).slice(0, 160));
    const ad = await call('adminAddStudents', ['ada', '1234', { campus: 'poipet', school: key, names: ['Late Student'] }]);
    const late = mem.candidates.find(c => c.name === 'Late Student');
    ok('… names added by hand go into that school by its key', ad.ok && late && late.school === 'dts' && late.dts && late.dts.schoolId === sc.id && ad.group && ad.group.key === key);
    ok('… a school that isn’t set up there is refused', (await call('adminAddStudents', ['ada', '1234', { campus: 'poipet', school: 'dts:nope', names: ['X Y'] }])).err === 'school');
    ok('… and nobody outside the DTS can name one', (await call('stuDtsSchool', ['cafe', '1234', 'poipet', { name: 'Jan 2027', from: '2027-01-10' }])).err === 'not_authorized');
    await page.click('#stuAddHandOpen'); await page.waitForTimeout(200);
    ok('… Add names by hand offers the school by name', !!(await page.$('[data-stuaddschool="' + key + '"]')) && /DTS · October 2026/.test(await page.textContent('#stuAddSchools')));
    await ctx.close();
  }
  { /* the Poipet DTS staff: My Ministry → Our tools → Our students */
    const { ctx, page } = await open(staffInit('piseth'));
    await page.evaluate(() => { S.view = 'ministry'; render(); }); await page.waitForTimeout(500);
    await mmGo(page, 'stus'); await page.waitForTimeout(900);
    ok('the Poipet DTS staff have Our students on My Ministry', !!(await page.$('#stuMin')) && (await page.$$('#stuMin [data-stumin]')).length === 6 && /\d in the student app/.test(await page.textContent('#stuMin')));
    ok('… with each student’s type and strengths when shared, and See their app', !!(await page.$('#stuMin [data-stuminsee]')) && /ENFP/.test(await page.textContent('#stuMin')));
    ok('… and the class link to make and send', !!(await page.$('#stuMin [data-stulinkmake]')));
    await shot(page, '#stuMin', 'staff-our-students');
    await ctx.close();
  }
  { /* the student app: 👥 My class */
    const { ctx, page } = await open({ fn: (a) => localStorage.setItem('gp-student', JSON.stringify(a)), arg: { user: j1.user, pin: j1.token } }, { url: '/teams.html?student=1' });
    await page.waitForTimeout(500);
    await page.click('nav.bottom [data-tab="stuteam"]'); await page.waitForTimeout(500);
    await page.$eval('#stuClass', e => e.scrollIntoView()).catch(() => {}); await shot(page, '#main', 'student-home');
    ok('the student app shows My class, with a classmate’s type and Top 5', !!(await page.$('#stuClass')) && (await page.$$('#stuClass [data-stuclass]')).length === 6 && /ENFP/.test(await page.textContent('#stuClass')) && (await page.$$('#stuClass .gsChip, #stuClass .sChips span')).length >= 5);
    await ctx.close();
    const s2 = await open({ fn: (a) => localStorage.setItem('gp-student', JSON.stringify(a)), arg: { user: j1.user, pin: j1.token } }, { url: '/teams.html?student=1', small: true });
    await s2.page.waitForTimeout(500);
    ok('… and it fits a 320px phone', await s2.page.evaluate(() => document.documentElement.scrollWidth <= 321));
    await s2.ctx.close();
  }
} finally {
  ok('no script errors', errors.length === 0, errors.join(' | '));
  await browser.close(); srv.close();
}
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
