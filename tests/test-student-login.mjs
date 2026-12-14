/* Student sign-in set up by their staff, and one profile per student (Dec 2026, Uriah: "increase the ease of login for DTS
   students … manually logging them in, not through the portal … people are having a hard time creating multiple accounts, and
   then so I'm not able to merge them or manage them"). Against the real api.js: adminStudentLogin (Gmail, username + PIN, a
   one-time link), signing in on the GP app itself answering 'student', the duplicates list, adminMergeStudents, the school
   link's "Is this you?", and a staff sign-up that looks like a student. */
import { REPO, PUBLIC, CHROMIUM, tmpDir } from './env.mjs';
import http from 'node:http';
import path from 'node:path';
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('student-login');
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
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff' }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'adm', name: 'Ada Admin', username: 'ada', isAdmin: true }),
  mk({ id: 'plain', name: 'Pat Plain', username: 'pat' }),
  mk({ id: 'dbs1', name: 'Dee Dbs', username: 'dee', dept: 'Leadership Development', ministry: 'DBS' }),
  mk({ id: 'dbsP', name: 'Poe Dbs', username: 'poe', dept: 'Leadership Development', ministry: 'DBS', campus: 'poipet' })
];
mem.candidates = [];
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x ? '  → ' + x : '')); } };
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
const cand = n => mem.candidates.find(c => c.name === n);

let r = await call('adminAddStudents', ['ada', '1234', { campus: 'siemreap', school: 'dbs', names: ['Sokha Chan', 'Dara Kim', 'Mary Lee', 'Chann Sokha'] }]);
ok('four students added to Siem Reap DBS', r.ok && mem.candidates.length === 4, JSON.stringify(r).slice(0, 200));
const sokha = cand('Sokha Chan'), dara = cand('Dara Kim'), mary = cand('Mary Lee'), dup = cand('Chann Sokha');

console.log('=== who may set a student\'s sign-in ===');
ok('ordinary staff may not', (await call('adminStudentLogin', ['pat', '1234', sokha.id, { username: 'sokha.chan', pin: '4321' }])).err === 'not_authorized');
ok('the school\'s staff on another campus may not', (await call('adminStudentLogin', ['poe', '1234', sokha.id, { username: 'sokha.chan', pin: '4321' }])).err === 'not_authorized');
r = await call('adminStudentLogin', ['dee', '1234', sokha.id, { username: 'sokha.chan', pin: '4321' }]);
ok('the school\'s own staff may: a username and PIN make their account', r.ok && r.made && r.login && r.login.username === 'sokha.chan' && r.login.pin, JSON.stringify(r));
const acct = mem.staff.find(s => s.username === 'sokha.chan');
ok('… a student applicant joined to their profile', acct && acct.kind === 'applicant' && acct.applicant.type === 'student' && acct.applicant.candidateId === sokha.id && cand('Sokha Chan').staffId === acct.id);
ok('bad PIN and bad username are refused', (await call('adminStudentLogin', ['ada', '1234', dara.id, { username: 'dara', pin: '12' }])).err === 'bad_pin' && (await call('adminStudentLogin', ['ada', '1234', dara.id, { username: 'D A', pin: '1111' }])).err === 'bad_username');
ok('a username someone has is refused', (await call('adminStudentLogin', ['ada', '1234', dara.id, { username: 'pat', pin: '1111' }])).err === 'username_taken');

console.log('=== signing in on the GP app opens the student app ===');
r = await call('staffLogin', ['sokha.chan', '4321']);
ok('the username and PIN answer "student", not the portal', r.ok === false && r.err === 'student' && r.user === 'sokha.chan', JSON.stringify(r));
r = await call('studentCall', ['sokha.chan', '4321', 'getMyBoot', []]);
ok('… and the student app opens with them', r.ok && r.student, JSON.stringify(r).slice(0, 160));
ok('a wrong PIN is still just wrong', (await call('staffLogin', ['sokha.chan', '0000'])).err !== 'student');
r = await call('adminStudentLogin', ['ada', '1234', sokha.id, { username: 'sokha.c', pin: '9999' }]);
ok('a new PIN: the old one stops working', r.ok && (await call('staffLogin', ['sokha.chan', '4321'])).err !== 'student' && (await call('staffLogin', ['sokha.c', '9999'])).err === 'student');

process.env.GP_GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
const soon = Math.floor(Date.now() / 1000) + 600;
let gmail = 'dara.kim@gmail.com', sub = '501';
globalThis.fetch = async () => ({ ok: true, json: async () => ({ aud: 'test-client.apps.googleusercontent.com', iss: 'https://accounts.google.com', email: gmail, email_verified: 'true', exp: soon, name: 'Dara', sub: sub }) });
r = await call('adminStudentLogin', ['ada', '1234', dara.id, { email: 'Dara.Kim@gmail.com' }]);
ok('their Gmail: an account with it, nothing for them to make', r.ok && r.login.email === 'dara.kim@gmail.com' && !r.login.google);
r = await call('staffLoginGoogle', ['h.p.s']);
ok('Continue with Google with that Gmail answers "student" with a sign-in', r.ok === false && r.err === 'student' && /^[a-f0-9]{40,}$/.test(r.token || ''), JSON.stringify(r));
ok('… which opens the student app', (await call('studentCall', [r.user, r.token, 'getMyBoot', []])).student === true);
ok('… and the Google account is linked now', mem.staff.find(s => s.email === 'dara.kim@gmail.com').google.sub === '501');
ok('a Gmail on another profile is refused', (await call('adminStudentLogin', ['ada', '1234', mary.id, { email: 'dara.kim@gmail.com' }])).err === 'email_taken');

r = await call('adminStudentLogin', ['ada', '1234', mary.id, { link: true }]);
ok('a one-time link makes an account and a token', r.ok && r.made && /^[a-f0-9]{48}$/.test(r.token) && r.login.link);
const lt = r.token;
r = await call('staffUseSignInLink', [lt]);
ok('opening it answers "student" with a sign-in', r.ok === false && r.err === 'student' && r.token && (await call('studentCall', [r.user, r.token, 'getMyBoot', []])).student === true, JSON.stringify(r));
ok('… once', (await call('staffUseSignInLink', [lt])).err === 'link');

console.log('=== duplicates and merging ===');
r = await call('studentsAdmin', ['ada', '1234']);
const pair = (r.dupes || []).find(p => [p.a, p.b].sort().join() === [sokha.id, dup.id].sort().join());
ok('"Sokha Chan" and "Chann Sokha" are listed as maybe one person', !!pair, JSON.stringify(r.dupes));
ok('… "Dara Kim" and "Mary Lee" are not', !(r.dupes || []).some(p => [p.a, p.b].indexOf(dara.id) > -1 && [p.a, p.b].indexOf(mary.id) > -1));
const row = (r.schools.dbs || []).find(x => x.candId === sokha.id);
ok('each row says how they sign in', row && row.login && row.login.username === 'sokha.c');
await call('adminStudentLogin', ['ada', '1234', dup.id, { username: 'chann.s', pin: '2222' }]);
const dupAcct = mem.staff.find(s => s.username === 'chann.s').id, keepAcct = cand('Sokha Chan').staffId;
ok('merging across campuses is refused', (await call('adminMergeStudents', ['poe', '1234', sokha.id, dup.id])).ok === false);
r = await call('adminMergeStudents', ['ada', '1234', sokha.id, dup.id, dup.id]);
ok('merge: the kept profile has the other\'s sign-in (chosen), the other is archived', r.ok && cand('Sokha Chan').staffId === dupAcct && cand('Chann Sokha').archived && /Merged into/.test(cand('Chann Sokha').archived.reason) && !cand('Chann Sokha').staffId, JSON.stringify(r.merged));
ok('… the sign-in not chosen is deleted', !mem.staff.some(s => s.id === keepAcct) && mem.staff.find(s => s.id === dupAcct).applicant.candidateId === sokha.id);
ok('… chann.s now opens Sokha Chan\'s student app', (await call('staffLogin', ['chann.s', '2222'])).err === 'student' && (await call('studentCall', ['chann.s', '2222', 'getMyBoot', []])).staff.name === 'Sokha Chan');
r = await call('studentsAdmin', ['ada', '1234']);
ok('… the pair is gone from the list', !(r.dupes || []).some(p => [p.a, p.b].indexOf(dup.id) > -1) && !Object.values(r.schools).flat().some(x => x.candId === dup.id));

console.log('=== the school link asks "Is this you?" ===');
r = await call('schoolAppLink', ['ada', '1234', 'siemreap', 'dbs', true, 5]);
ok('a link with places for names not on the list', r.ok && r.token, JSON.stringify(r).slice(0, 120));
const link = r.token;
r = await call('schoolAppJoin', [link, '', '', 'Kim Dara', { username: 'kd2', pin: '3333' }]);
ok('a name like one on the list is asked about first', r.err === 'maybe' && r.maybe.some(m => m.key === dara.id), JSON.stringify(r));
ok('… nothing was made', !mem.staff.some(s => s.username === 'kd2') && !cand('Kim Dara'));
r = await call('schoolAppJoin', [link, '', '', 'Kim Dara', { username: 'kd2', pin: '3333' }, true]);
ok('saying "I\'m new" goes ahead', r.ok && cand('Kim Dara'));

console.log('=== a staff sign-up that looks like a student ===');
mem.staff.push({ id: 'wait1', username: 'mary.x', name: 'Mary Lee', email: 'm@x.org', active: false, awaiting: true, campus: 'siemreap', created: new Date().toISOString() });
r = await call('adminListStaff', ['ada', '1234']);
const w = r.staff.find(x => x.id === 'wait1');
ok('Approvals marks it as a student', w && w.stuLike && w.stuLike.name === 'Mary Lee' && w.stuLike.school === 'DBS', JSON.stringify(w && w.stuLike));

console.log('=== the page asks the same question the server does ===');
const src = fs.readFileSync(REPO + '/public/teams/62-students.js', 'utf8');
const pg = new Function(src.slice(src.indexOf('function stuNameWordsC_')) + '; return stuNameSimC_;')();
const pairs = [['Sokha Chan', 'Chann Sokha'], ['Dara Kim', 'Kim Dara'], ['Mary Lee', 'Dara Kim'], ['Sokha', 'Sokha Chan'], ['Sok', 'Sok Dara'], ['Sreyneang Phal', 'Sreyneang Phall'], ['Jean-Luc Picard', 'jean luc picard'], ['Ana Ruiz', 'Anna Ruiz'], ['Tom Lee', 'Tim Lee']];
const srvApi = await import(TMP + '/api.js');
ok('the page\'s stuNameSimC_ matches what the server answers for each pair', pairs.every(p => pg(p[0], p[1]) === srvApi.stuNameSim_(p[0], p[1])) && pairs.filter(p => pg(p[0], p[1])).length >= 5, pairs.map(p => p.join('/') + '=' + pg(p[0], p[1])).join(' '));


console.log('=== the pages ===');
mem.staff.find(x => x.id === 'adm').google = { sub: 'ada-g' };   // signed in already connected: no connect-Google step
await call('adminAddStudents', ['ada', '1234', { campus: 'siemreap', school: 'dbs', names: ['Bopha Mey', 'Bopha Meyy'] }]);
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
const SHOTS = process.env.SL_SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: SHOTS + '/' + name + '.png' }); };
async function open(store, wait, url) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', rt => rt.abort());
  await page.route('**accounts.google.com/**', rt => rt.abort());
  await page.addInitScript(st => { for (const k in st) localStorage.setItem(k, st[k]); }, store || {});
  await page.goto(BASE + (url || '/teams.html'), { waitUntil: 'load' });
  await page.waitForSelector(wait || 'nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
try {
  { const { ctx, page } = await open({ 'gp-staff': JSON.stringify({ user: 'ada', pin: '1234' }) });
    await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'add'; render(); }); await page.waitForTimeout(300);
    await page.click('[data-addcat="stu"]'); await page.waitForTimeout(900);
    await page.click('#stuAllFold > summary'); await page.waitForTimeout(1200);
    const dupTxt = await page.textContent('#stuDupes').catch(() => '');
    ok('Admin → Students: "Might be the same person" lists Bopha Mey and Bopha Meyy', /Bopha Mey/.test(dupTxt) && /Bopha Meyy/.test(dupTxt), dupTxt.slice(0, 160));
    await shot(page, 'dupes');
    const keepId = cand('Bopha Mey').id, dropId = cand('Bopha Meyy').id;
    await page.click('#stuDupes [data-stumergeopen*="' + keepId + '"]'); await page.waitForTimeout(300);
    await page.click('#stuMergePanel [data-stumkeep="' + keepId + '"]'); await page.waitForTimeout(200);
    await page.click('#stuMergeGo'); await page.waitForTimeout(400);
    if (await page.$('#askYes')) await page.click('#askYes');
    await page.waitForTimeout(1500);
    ok('… Merge keeps one profile and archives the other', !!(mem.candidates.find(c => c.id === dropId) || {}).archived && !cand('Bopha Mey').archived && !(await page.$('#stuMergePanel')));
    if (!(await page.$('#stuAllFold[open]'))) { await page.click('#stuAllFold > summary').catch(() => {}); await page.waitForTimeout(600); }
    await page.click('[data-adminstu="' + keepId + '"]'); await page.waitForTimeout(1300);
    ok('a student’s page says how they sign in', /No sign-in yet/.test(await page.textContent('#stuLoginCard').catch(() => '')));
    await page.click('#stuLoginCard [data-stulogin]'); await page.waitForTimeout(300);
    ok('… Set up their sign-in: Gmail, username + PIN, a link', (await page.$$('#stuLogSheet [data-stulogtab]')).length === 3 && !!(await page.$('#stuLogEmail')));
    await page.click('[data-stulogtab="pin"]'); await page.waitForTimeout(200);
    await page.fill('#stuLogUser', 'bopha.mey'); await page.fill('#stuLogPin', '5151');
    await page.click('#stuLogSave'); await page.waitForTimeout(1200);
    const msg = await page.$eval('#stuLogMsg', e => e.value).catch(() => '');
    ok('… saved, with the message to send: the address, the username and the PIN', /teams\.html/.test(msg) && /bopha\.mey/.test(msg) && /5151/.test(msg) && mem.staff.some(x => x.username === 'bopha.mey'), msg);
    await shot(page, 'sheet');
    await page.click('#stuLogClose'); await page.waitForTimeout(400);
    ok('… and the card shows it', /Username: bopha\.mey/.test(await page.textContent('#stuLoginCard')));
    await ctx.close();
  }
  { const { ctx, page } = await open({}, '#stuPinLogin');
    ok('the sign-in screen has a way in for a student with a username and PIN', !!(await page.$('#stuPinLogin')));
    await page.click('#stuPinLogin'); await page.waitForTimeout(300);
    await page.fill('#li_user', 'bopha.mey'); await page.fill('#li_pin', '5151');
    await page.click('#loginBtn'); await page.waitForTimeout(2500);
    ok('… which opens the student app — not the portal', page.url().indexOf('portal.html') === -1 && await page.evaluate(() => !!S.student && document.body.classList.contains('studentMode')) &&
      JSON.parse(await page.evaluate(() => localStorage.getItem('gp-student')) || '{}').user === 'bopha.mey', page.url());
    await shot(page, 'student-app');
    await ctx.close();
  }
  { const tok = (await call('schoolAppLink', ['ada', '1234', 'siemreap', 'dbs', true, 5])).token;
    const { ctx, page } = await open({}, '#tjNewName', '/teams.html?school=' + tok);
    await page.fill('#tjNewName', 'Mey Bopha'); await page.click('#tjNewUse'); await page.waitForTimeout(300);
    ok('typing a name like one on the list asks "Is this you?" before Google or a PIN', !!(await page.$('#tjMaybe')) && /Bopha Mey/.test(await page.textContent('#tjMaybe')) && !(await page.$('#tjGoogle')) && !(await page.$('#tjPinOpen')));
    await shot(page, 'join-maybe');
    await page.click('#tjMaybe [data-tjmaybe]'); await page.waitForTimeout(300);
    ok('… tapping the name picks it', await page.evaluate(() => S.tjoin.key) === cand('Bopha Mey').id && !(await page.$('#tjMaybe')));
    await page.fill('#tjNewName', 'Mey Bopha'); await page.click('#tjNewUse'); await page.waitForTimeout(300);
    await page.click('#tjMaybeNo'); await page.waitForTimeout(300);
    ok('… or "No — I’m new" goes on to Google and the PIN', !(await page.$('#tjMaybe')) && !!(await page.$('#tjPinOpen')));
    await ctx.close();
  }
} finally { await browser.close(); srv.close(); }
ok('no script errors', errors.length === 0, errors.join(' | '));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
