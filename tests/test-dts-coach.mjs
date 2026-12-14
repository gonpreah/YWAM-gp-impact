/* A DTS outreach team's strengths, together (api.js dtsCoach, teams/63-dtscoach.js; Dec 2026, Uriah — the Poipet DTS's outreach):
   the coach view (admins, the DTS team, a team's own leaders), a student's own team in their app, and their invite QR.
   On the real backend. All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium, devices } from 'playwright';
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
const sb = await call('studentCall', ['sokha@example.org', j1.token, 'getMyBoot', []]);
ok('a student’s app carries their own outreach team', sb.ok && sb.outreachTeams && sb.outreachTeams.length === 1 && sb.outreachTeams[0].people.some(p => p.me && p.name.indexOf('Sokha') === 0), JSON.stringify(sb.outreachTeams).slice(0, 200));
const qr = await call('studentCall', ['sokha@example.org', j1.token, 'evMyRef', []]);
ok('… and their own invite QR', qr.ok && /^[a-zA-Z0-9]{4,12}$/.test(qr.ref || ''), JSON.stringify(qr).slice(0, 200));
const op = await call('evOpen', [qr.ref, false, '']);
ok('… whose page says it was shared by them', op.ok && op.from && op.from.name === 'Sokha', JSON.stringify(op.from));
ok('… and Poipet’s page has the JESUS film built in', (op.links || []).some(l => l.id === 'l_jesus' && /youtu\.be\/cw59NPLVTPY/.test(l.url)), JSON.stringify(op.links));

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
    await page.evaluate(() => { S.view = 'dtscoach'; S.dtc = null; render(); }); await page.waitForSelector('[data-dtcteam]', { timeout: 8000 });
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
  ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
