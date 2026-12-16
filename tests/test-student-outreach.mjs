/* The students' outreach numbers (api.js "The students' outreach numbers", teams/64-stuapp.js; Dec 2026, Uriah):
   a student's own daily counters with week and all-time totals, a team moment logged once for the team, the board the
   whole school reads, "well done" and "I prayed for you", and the follow-up list that stays on the phone.
   On the real backend. All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('stu-outreach');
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
const mk = o => Object.assign({ active: true, campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia',
  surveyToken: 'tok_' + o.id, google: { sub: 'g_' + o.id } }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'adm', name: 'Ada Admin', username: 'ada', email: 'a@e.com', isAdmin: true, campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'pd', name: 'Piseth Dts', username: 'piseth', email: 'p@e.com', dept: 'Leadership Development', ministry: 'DTS' }),
  mk({ id: 'tl', name: 'Tola Leader', username: 'tola', email: 't@e.com', dept: 'Youth Education', ministry: 'Sports' })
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

/* ---------- a Poipet DTS: four students, three in the app, two outreach teams, one student on no team ---------- */
const NAMES = ['Sokha Chan', 'Dara Lim', 'Vanna Ouk', 'Mony Keo', 'Rith Sok'];
let r = await call('adminAddStudents', ['ada', '1234', { campus: 'poipet', school: 'dts', names: NAMES }]);
ok('students added to the Poipet DTS', r.ok && r.added.length === 5, JSON.stringify(r).slice(0, 200));
const [sokha, dara, vanna, mony, rith] = NAMES.map(n => mem.candidates.find(c => c.name === n));
const link = await call('schoolAppLink', ['piseth', '1234', 'poipet', 'dts', true]);
const join = async (cand, email, sub, name) => { who = { email, sub, name }; return call('schoolAppJoin', [link.token, cand.id, 'h.p.s']); };
const j1 = await join(sokha, 'sokha@example.org', '101', 'Sokha G'), j2 = await join(dara, 'dara@example.org', '102', 'Dara G'),
  j3 = await join(mony, 'mony@example.org', '103', 'Mony G'), j4 = await join(rith, 'rith@example.org', '104', 'Rith G');
ok('four students join from the class link', j1.ok && j2.ok && j3.ok && j4.ok);
const A = { sokha: ['sokha@example.org', j1.token], dara: ['dara@example.org', j2.token], mony: ['mony@example.org', j3.token], rith: ['rith@example.org', j4.token] };
const sc = (w, fn, args) => call('studentCall', [A[w][0], A[w][1], fn, args || []]);
const idOf = (email) => mem.staff.find(x => x.username === email).id;
const Y = new Date().getFullYear();
r = await call('dtsDbSave', ['piseth', '1234', 'school', { year: Y, name: 'December DTS', from: Y + '-10-01', to: Y + 1 + '-03-30' }]);
const schoolId = (mem['dtsDb:poipet'].schools || [])[0].id;
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
await call('dtsDbSave', ['piseth', '1234', 'team', { schoolId, name: 'Team Battambang', short: { place: 'Battambang', from: day(7), to: day(20), leaders: ['tl'], students: [sokha.id, dara.id, vanna.id] }, long: {} }]);
r = await call('dtsDbSave', ['piseth', '1234', 'team', { schoolId, name: 'Team Pailin', short: { place: 'Pailin', from: day(7), to: day(20), leaders: [], students: [mony.id] }, long: {} }]);
ok('two outreach teams', r.ok && mem['dtsDb:poipet'].teams.length === 2);
const teamA = mem['dtsDb:poipet'].teams.find(t => t.name === 'Team Battambang').id, teamB = mem['dtsDb:poipet'].teams.find(t => t.name === 'Team Pailin').id;
const today = day(0);
const inWeek = (d) => { const t = new Date(today + 'T00:00:00Z'), mon = new Date(t.getTime() - ((t.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10); return d >= mon && d <= today; };

/* ---------- my own numbers ---------- */
let b = await sc('sokha', 'getMyBoot');
ok('the boot carries my own numbers, empty to start', b.ok && b.stuOut && b.stuOut.today === today && b.stuOut.all.gospel === 0 && !mem['stuOut:poipet'], JSON.stringify(b.stuOut));
r = await sc('sokha', 'stuOutSave', [today, { pray: 3, heal: 1, gospel: 2, salv: 1 }]);
ok('a day’s numbers save', r.ok && r.stuOut.days[today].pray === 3 && r.stuOut.week.gospel === 2 && r.stuOut.all.salv === 1, JSON.stringify(r).slice(0, 200));
r = await sc('sokha', 'stuOutSave', [today, { pray: 3, heal: 1, gospel: 2, salv: 1 }]);
ok('… sent again, nothing doubles', r.ok && r.stuOut.all.pray === 3);
r = await sc('sokha', 'stuOutSave', [day(-2), { pray: 4, gospel: 1 }]);
ok('… an earlier day adds to all time', r.ok && r.stuOut.all.pray === 7 && r.stuOut.all.gospel === 3 && r.stuOut.days[day(-2)].pray === 4);
r = await sc('sokha', 'stuOutSave', [day(1), { pray: 1 }]);
ok('… not tomorrow', !r.ok && r.err === 'bad_date');
r = await sc('sokha', 'stuOutSave', [day(-9), { pray: 1 }]);
ok('… not more than six days back', !r.ok && r.err === 'bad_date');
r = await sc('dara', 'stuOutSave', [today, { pray: 99999, heal: -4, gospel: 'x', salv: 2.4 }]);
ok('… numbers are held to whole, sensible ones', r.ok && r.stuOut.days[today].pray === 500 && r.stuOut.days[today].heal === 0 && r.stuOut.days[today].gospel === 0 && r.stuOut.days[today].salv === 2, JSON.stringify(r.stuOut.days));
await sc('dara', 'stuOutSave', [today, { pray: 2, salv: 0 }]);
await sc('mony', 'stuOutSave', [today, { gospel: 5 }]);
await sc('rith', 'stuOutSave', [today, { pray: 1 }]);
ok('… kept apart from each student’s own place', !JSON.stringify(mem['stu:' + idOf('sokha@example.org')] || {}).includes('gospel') && mem['stuOut:poipet'].counts[idOf('sokha@example.org')][today].gospel === 2);

/* ---------- a team moment: once, for the team ---------- */
r = await sc('sokha', 'stuOutMoment', [{ teamId: teamA, what: 'Kids’ club', where: 'The market', date: today, nums: { gospel: 20, salv: 3 } }, '']);
ok('a team moment is logged once, for the team', r.ok && r.board.teams[0].id === teamA && r.board.teams[0].moments.length === 1, JSON.stringify(r).slice(0, 200));
const tA = (bd) => bd.teams.find(t => t.id === teamA), tB = (bd) => bd.teams.find(t => t.id === teamB);
ok('… it counts for the team: its people’s own numbers plus the moment', tA(r.board).total.all.gospel === 3 + 20 && tA(r.board).total.all.salv === 1 + 3 && tA(r.board).together.all.gospel === 20);
ok('… and for nobody’s own tally', r.stuOut.all.gospel === 3 && tA(r.board).people.find(p => p.me).n.all.gospel === 3);
const momId = tA(r.board).moments[0].id;
r = await sc('sokha', 'stuOutMoment', [{ teamId: teamB, what: 'x', date: today, nums: { gospel: 9 } }, '']);
ok('… only ever for my own team, whatever team is named', r.ok && tB(r.board).moments.length === 0 && tA(r.board).moments.length === 2);
const extraId = tA(r.board).moments.find(m => m.id !== momId).id;
r = await sc('sokha', 'stuOutMoment', [{ teamId: teamA, what: 'Empty', date: today, nums: {} }, '']);
ok('… a moment needs a number', !r.ok && r.err === 'no_numbers');
r = await sc('rith', 'stuOutMoment', [{ what: 'No team', date: today, nums: { gospel: 4 } }, '']);
ok('… someone on no team can’t log one', !r.ok && r.err === 'no_team');
r = await sc('dara', 'stuOutMoment', [null, extraId]);
ok('… a teammate can’t remove one they didn’t log', !r.ok && r.err === 'not_found');
r = await sc('sokha', 'stuOutMoment', [null, extraId]);
ok('… whoever logged it can', r.ok && tA(r.board).moments.length === 1 && tA(r.board).total.all.gospel === 23);

/* ---------- the board the whole school reads ---------- */
b = await sc('mony', 'stuOutBoard');
ok('the board: my team first, then the others by name, never ranked', b.ok && b.board.teams.length === 2 && b.board.teams[0].id === teamB && b.board.teams[0].mine && !b.board.teams[1].mine, JSON.stringify(b.board.teams.map(t => t.name)));
ok('… each team’s totals today, this week and in all', tA(b.board).total.today.pray === 5 && tA(b.board).total.week.pray >= 5 && tA(b.board).total.all.pray === 9 && tB(b.board).total.all.gospel === 5);
ok('… each person’s own numbers', tA(b.board).people.find(p => p.name.indexOf('Sokha') === 0).n.all.pray === 7 && tA(b.board).people.find(p => p.name.indexOf('Dara') === 0).n.today.pray === 2);
ok('… someone not in the app yet is listed with nothing', tA(b.board).people.find(p => p.name.indexOf('Vanna') === 0).joined === false && !tA(b.board).people.find(p => p.name.indexOf('Vanna') === 0).key);
ok('… a classmate on no team yet has their own line', b.board.loose.length === 1 && b.board.loose[0].name.indexOf('Rith') === 0 && b.board.loose[0].n.all.pray === 1);
ok('… all of us together', b.board.all.all.pray === 9 + 1 && b.board.all.all.gospel === 23 + 5 && b.board.all.all.salv === 4);
const ids = Object.keys(A).map(k => idOf(A[k][0]));
ok('… and never an account id', !ids.some(id => JSON.stringify(b).includes(id)));

/* ---------- well done, and I prayed for you ---------- */
const sokhaKey = tA(b.board).people.find(p => p.name.indexOf('Sokha') === 0).key;
r = await sc('mony', 'stuOutCheer', ['p:' + sokhaKey, 'cheer']);
ok('“Well done” to a person', r.ok && tA(r.board).people.find(p => p.key === sokhaKey).cheers.cheer === 1 && tA(r.board).people.find(p => p.key === sokhaKey).cheers.iCheer === true);
r = await sc('mony', 'stuOutCheer', ['t:' + teamA, 'pray']);
ok('“I prayed for you” to another team', r.ok && tA(r.board).cheers.pray === 1 && tA(r.board).cheers.iPray);
r = await sc('dara', 'stuOutCheer', ['p:' + sokhaKey, 'cheer']);
ok('… they add up, and Sokha sees them', r.ok && tA(r.board).people.find(p => p.key === sokhaKey).cheers.cheer === 2 && (await sc('sokha', 'stuOutBoard')).board.teams[0].people.find(p => p.me).cheers.cheer === 2);
r = await sc('mony', 'stuOutCheer', ['p:' + sokhaKey, 'cheer']);
ok('… a tap again takes mine back', r.ok && tA(r.board).people.find(p => p.key === sokhaKey).cheers.cheer === 1 && !tA(r.board).people.find(p => p.key === sokhaKey).cheers.iCheer);
r = await sc('sokha', 'stuOutCheer', ['p:' + sokhaKey, 'cheer']);
ok('… never for yourself', !r.ok && r.err === 'bad_target');
r = await sc('sokha', 'stuOutCheer', ['p:nobody', 'cheer']);
ok('… nor for someone not on the board', !r.ok && r.err === 'bad_target');

/* ---------- who else ---------- */
r = await call('stuOutBoard', ['piseth', '1234']);
ok('staff can’t call the students’ door directly', !r.ok);
r = await call('studentCall', ['piseth', '1234', 'stuOutBoard', []]);
ok('… nor through it', !r.ok && r.err === 'not_student');
let c = await call('dtsCoach', ['tola', '1234', 'poipet']);
ok('a team’s leader sees what their team has counted', c.ok && c.teams.length === 1 && c.teams[0].out && c.teams[0].out.all.gospel === 23 && c.teams[0].out.all.salv === 4, JSON.stringify(c.teams[0].out));
await call('adminViewAccess', ['ada', '1234', 'student', ['share']]);
r = await sc('sokha', 'stuOutSave', [today, { pray: 1 }]);
ok('with Share switched off for students, the counters are off', !r.ok && r.err === 'off');
ok('… and the boot carries none', (await sc('sokha', 'getMyBoot')).stuOut === null);
await call('adminViewAccess', ['ada', '1234', 'student', []]);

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
const SHOTS = process.env.SO_SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const snap = async (page, n) => { if (SHOTS) await page.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); };
async function open(arg, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh', ...(opts.small ? { viewport: { width: 320, height: 640 } } : {}), ...(opts.dark ? { colorScheme: 'dark' } : {}) });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', rt => rt.abort());
  await page.addInitScript((a) => { localStorage.setItem('gp-student', JSON.stringify(a.s)); if (a.km) localStorage.setItem('gp-lang', 'km'); localStorage.setItem('gp-ask-test', '1'); }, { s: arg, km: !!opts.km });
  await page.goto(BASE + '/teams.html?student=1', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(800);
  return { ctx, page };
}
const txt = (page, sel) => page.$eval(sel, e => e.innerText);
try {
  {
    const { ctx, page } = await open({ user: j2.user, pin: j2.token });
    await page.click('nav.bottom [data-tab="stushare"]'); await page.waitForTimeout(600);
    ok('Share: four counters for today, with what the server has', (await page.$$('#soCounts [data-socard]')).length === 4 && (await page.textContent('[data-son="pray"]')) === '2' && /Today/.test(await txt(page, '#soDayLbl')));
    ok('… and it says the school sees them', /Your school sees these numbers/.test(await txt(page, '#saPage')));
    await page.click('[data-socount="gospel|1"]'); await page.click('[data-socount="gospel|1"]'); await page.click('[data-socount="pray|1"]'); await page.click('[data-socount="pray|-1"]'); await page.click('[data-socount="heal|1"]');
    ok('… a tap shows at once: today, this week and in all', (await page.textContent('[data-son="gospel"]')) === '2' && (await page.textContent('[data-sowk="gospel"]')) === '2' && (await page.textContent('[data-soall="heal"]')) === '1');
    await page.waitForTimeout(1800);
    const did = idOf('dara@example.org');
    ok('… and the day is saved a moment after the last tap', mem['stuOut:poipet'].counts[did][today].gospel === 2 && mem['stuOut:poipet'].counts[did][today].heal === 1 && mem['stuOut:poipet'].counts[did][today].pray === 2 && /Saved/.test(await txt(page, '#soNote')));
    await snap(page, 'share');
    await page.click('#soPrev'); await page.waitForTimeout(200);
    ok('‹ steps to yesterday, an empty day', /Yesterday/.test(await txt(page, '#soDayLbl')) && (await page.textContent('[data-son="gospel"]')) === '0' && (await page.textContent('[data-sowk="gospel"]')) !== '');
    await page.click('[data-socount="pray|1"]'); await page.waitForTimeout(1600);
    ok('… a number for yesterday saves on yesterday', mem['stuOut:poipet'].counts[did][day(-1)].pray === 1);
    await page.click('#soNext'); await page.waitForTimeout(200);
    await page.click('[data-socount="salv|1"]'); await page.waitForTimeout(300);
    ok('someone said yes: a way straight to what to do next', !!(await page.$('#soYesNudge')));
    await page.waitForTimeout(1300);
    /* a team moment */
    await page.click('#soMomOpen'); await page.waitForTimeout(200);
    await page.click('#soMomSave'); await page.waitForTimeout(200);
    ok('a team moment with no numbers is asked for one', /at least one number/.test(await txt(page, '#soMomErr')));
    await page.fill('#soMomWhat', 'School visit'); await page.fill('#soMomWhere', 'Village 3'); await page.fill('[data-somomn="gospel"]', '40'); await page.fill('[data-somomn="pray"]', '6');
    await snap(page, 'moment');
    await page.click('#soMomSave'); await page.waitForTimeout(900);
    ok('… saved for the team, once', !(await page.$('#soMomForm')) && /Added for your team/.test(await txt(page, '#soNote')) && mem['stuOut:poipet'].moments.filter(m => m.what === 'School visit' && m.teamId === teamA).length === 1);
    ok('… and my own gospel count didn’t move', (await page.textContent('[data-son="gospel"]')) === '2');
    /* when someone says yes */
    await page.click('[data-satool="yes"]'); await page.waitForTimeout(300);
    ok('When someone says yes: the steps', (await page.$$('#soYes .soYesStep')).length === 6);
    await page.fill('#soFolName', 'Bopha'); await page.fill('#soFolHow', 'Telegram'); await page.click('#soFolAdd'); await page.waitForTimeout(300);
    ok('… a person to follow up, kept on the phone only', /Bopha/.test(await txt(page, '#soFolList')) && /Bopha/.test(await page.evaluate(() => localStorage.getItem(saKey_()))) && !JSON.stringify(mem).includes('Bopha'));
    await snap(page, 'yes');
    await page.evaluate(() => { const d = saGet_(); d.follow[0].at = new Date(Date.now() - 3 * 864e5).toISOString(); saPut_(d); SA.tool = null; render(); }); await page.waitForTimeout(200);
    ok('… after two days Share reminds me', /Follow up with Bopha/.test(await txt(page, '#soFollowDue')));
    await page.click('#soFollowDue'); await page.waitForTimeout(300);
    await page.click('[data-sofoldone="0"]'); await page.waitForTimeout(300);
    await page.click('#saBack'); await page.waitForTimeout(200);
    ok('… until I mark it followed up', !(await page.$('#soFollowDue')));
    /* the board */
    await page.click('#soBoardGo'); await page.waitForSelector('#soBoard [data-soteam]', { timeout: 8000 });
    ok('See all the teams opens Team → Together', await page.evaluate(() => S.view === 'stuteam' && SA.seg === 'board') && !!(await page.$('#soHeart')));
    const teams = await page.$$eval('#soBoard [data-soteam]', L => L.map(e => e.getAttribute('data-soteam')));
    ok('… my team first, the other team, then classmates on no team', teams[0] === teamA && teams[1] === teamB && teams[2] === '_loose', teams.join());
    ok('… my team is open with its people and its moments', (await page.$$('[data-soteam="' + teamA + '"] [data-soperson]')).length === 3 && (await page.$$('[data-soteam="' + teamA + '"] [data-somom]')).length === 2 && !(await page.$('[data-soteam="' + teamB + '"] [data-soperson]')));
    ok('… this week by default; the team’s gospel number is its people’s plus its moments', (await page.getAttribute('#soBoard', 'data-soscopeon')) === 'week' && (await page.textContent('[data-soteam="' + teamA + '"] .soNums.big [data-sonum="gospel"] b')) === String(2 + 2 + 20 + 40 + (inWeek(day(-2)) ? 1 : 0)));   // the earlier day's 1 counts when it falls in this Monday–Sunday week
    await snap(page, 'board');
    await page.click('[data-soscope="all"]'); await page.waitForTimeout(200);
    ok('All: everything since the start', (await page.textContent('#soAll [data-sonum="gospel"] b')) === String(3 + 2 + 20 + 40 + 5));
    await page.click('[data-soopen="' + teamB + '"]'); await page.waitForTimeout(200);
    ok('another team opens to its people', (await page.$$('[data-soteam="' + teamB + '"] [data-soperson]')).length === 1);
    await page.click('[data-soteam="' + teamB + '"] [data-socheer$="|pray"]'); await page.waitForTimeout(800);
    ok('🙏 I prayed for another team', mem['stuOut:poipet'].cheers[today]['t:' + teamB].pray.length === 1 && !!(await page.$('[data-soteam="' + teamB + '"] .soTeamHead .soCheer.on')));
    ok('… no cheer buttons on my own line', !(await page.$('.soPerson.me [data-socheer]')));
    const mine = await page.$('[data-soteam="' + teamA + '"] [data-somomx]');
    ok('… I can remove the moment I logged, not the one Sokha did', !!mine && (await page.$$('[data-soteam="' + teamA + '"] [data-somomx]')).length === 1);
    await mine.click(); await page.waitForTimeout(300); await page.click('#askYes'); await page.waitForTimeout(900);
    ok('… removed, after asking', mem['stuOut:poipet'].moments.filter(m => m.what === 'School visit').length === 0 && (await page.$$('[data-soteam="' + teamA + '"] [data-somom]')).length === 1);
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ user: j4.user, pin: j4.token }, { small: true, km: true, dark: true });
    await page.click('nav.bottom [data-tab="stushare"]'); await page.waitForTimeout(600);
    ok('on no team: the counters, no team moment', (await page.$$('#soCounts [data-socard]')).length === 4 && !(await page.$('#soMomOpen')) && !!(await page.$('#soBoardGo')));
    ok('… Share fits a 320px phone, in Khmer', await page.evaluate(() => document.documentElement.scrollWidth <= 321) && /[ក-៿]/.test(await txt(page, '#soCounts')));
    await snap(page, 'share-km-dark');
    await page.click('[data-satool="yes"]'); await page.waitForTimeout(300);
    ok('… and so does When someone says yes', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
    await page.click('nav.bottom [data-tab="stuteam"]'); await page.waitForTimeout(500);
    await page.click('[data-saseg="board"]'); await page.waitForSelector('#soBoard [data-soteam]', { timeout: 8000 });
    await page.click('[data-soopen="' + teamA + '"]'); await page.waitForTimeout(200);
    ok('… and the board', await page.evaluate(() => document.documentElement.scrollWidth <= 321), String(await page.evaluate(() => document.documentElement.scrollWidth)));
    await snap(page, 'board-km-dark');
    await ctx.close();
  }
  {   // no connection: a tap waits on the phone and goes when it can
    const { ctx, page } = await open({ user: j3.user, pin: j3.token });
    await page.click('nav.bottom [data-tab="stushare"]'); await page.waitForTimeout(600);
    await page.route('**/.netlify/functions/api', rt => rt.abort());
    await page.click('[data-socount="pray|1"]'); await page.waitForTimeout(2500);
    ok('offline: the tap is kept on the phone and says so', (await page.textContent('[data-son="pray"]')) === '1' && /on this phone/.test(await txt(page, '#soNote')) && !(mem['stuOut:poipet'].counts[idOf('mony@example.org')][today].pray));
    await page.unroute('**/.netlify/functions/api');
    await page.reload({ waitUntil: 'load' }); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(800);
    await page.click('nav.bottom [data-tab="stushare"]'); await page.waitForTimeout(2500);
    ok('… and is sent the next time the page can', mem['stuOut:poipet'].counts[idOf('mony@example.org')][today].pray === 1 && (await page.textContent('[data-son="pray"]')) === '1' && (await page.textContent('[data-son="gospel"]')) === '5');
    await ctx.close();
  }
  ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
