/* Students added by an admin, on either campus, into a school; one link for the class (tap your name, sign in with Google); the
   school's own staff see their students; the student app shows the class and what each chose to share (Dec 2026, Andrew — for the
   Poipet DTS). On the real backend. All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium, devices } from 'playwright';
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
  { /* Admin → Add people → 🎓 Add students */
    const { ctx, page } = await open(staffInit('ada'));
    await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'add'; render(); }); await page.waitForTimeout(300);
    ok('Admin → Add people has Add students', !!(await page.$('#stuAdd')) && !!(await page.$('#stuAddCampus')));
    await page.selectOption('#stuAddCampus', 'poipet'); await page.waitForTimeout(200);
    ok('… the campus chosen shows its schools (Poipet: DTS, DBS)', (await page.$$eval('[data-stuaddschool]', bs => bs.map(x => x.dataset.stuaddschool).join())) === 'dts,dbs');
    await page.fill('#stuAddNames', 'Kanha Sok\nBopha Mey'); await page.waitForTimeout(100);
    ok('… the button counts the names', /Add 2 students/.test(await page.textContent('#stuAddGo')));
    await page.click('#stuAddGo'); await page.waitForTimeout(900);
    ok('… adds them on Poipet, and offers one link for the class', /2 students added to DTS/.test(await page.textContent('#stuAddDone')) && !!(await page.$('#stuAddLink [data-stulinkmake]')) &&
      mem.candidates.filter(c => c.campus === 'poipet' && ['Kanha Sok', 'Bopha Mey'].includes(c.name)).length === 2);
    await page.click('#stuAddLink [data-stulinkmake]'); await page.waitForTimeout(900);
    const url = await page.$eval('#stuAddLink .stuLinkUrl', e => e.value).catch(() => '');
    ok('… Make the class link shows it, with the message to send', /teams\.html\?school=[a-f0-9]{48}$/.test(url) && /tap your name/i.test(await page.$eval('#stuAddLink .stuLinkMsg', e => e.value)), url);
    await page.click('#stuAddLink [data-stulinkcopy]'); await page.waitForTimeout(200);
    const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    ok('… Copy the message copies it with the link', clip.includes(url) && /Google/.test(clip), clip.slice(0, 80));
    ok('… and each one’s own link is there too, folded', (await page.$$('#stuAddOne [data-stuone]')).length === 2);
    await shot(page, '#stuAdd', 'admin-add-done');
    await ctx.close();
  }
  { /* the Poipet DTS staff: My Ministry → Our tools → Our students */
    const { ctx, page } = await open(staffInit('piseth'));
    await page.evaluate(() => { S.view = 'ministry'; render(); }); await page.waitForTimeout(500);
    await mmGo(page, 'stus'); await page.waitForTimeout(900);
    ok('the Poipet DTS staff have Our students on My Ministry', !!(await page.$('#stuMin')) && (await page.$$('#stuMin [data-stumin]')).length === 5 && /2 in the app/.test(await page.textContent('#stuMin')));
    ok('… with each student’s type and strengths when shared, and See their app', !!(await page.$('#stuMin [data-stuminsee]')) && /ENFP/.test(await page.textContent('#stuMin')));
    ok('… and the class link to make and send', !!(await page.$('#stuMin [data-stulinkmake]')));
    await shot(page, '#stuMin', 'staff-our-students');
    await ctx.close();
  }
  { /* the student app: 👥 My class */
    const { ctx, page } = await open({ fn: (a) => localStorage.setItem('gp-student', JSON.stringify(a)), arg: { user: j1.user, pin: j1.token } }, { url: '/teams.html?student=1' });
    await page.waitForTimeout(500);
    await page.$eval('#stuClass', e => e.scrollIntoView()).catch(() => {}); await shot(page, '#main', 'student-home');
    ok('the student app shows My class, with a classmate’s type and Top 5', !!(await page.$('#stuClass')) && (await page.$$('#stuClass [data-stuclass]')).length === 5 && /ENFP/.test(await page.textContent('#stuClass')) && (await page.$$('#stuClass .gsChip, #stuClass .sChips span')).length >= 5);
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
