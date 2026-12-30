/* Who's here (Oct 2026): Base's "On campus now" and its page — staff (dimmed when on leave or away), teams with their portal people and photos, students, volunteers, guests and speakers staying tonight. On the real backend. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('whos-here-ui');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.recapFig = Object.fromEntries([-1, 0].map((d) => [String(new Date(Date.now() + 7 * 3600e3).getUTCFullYear() + d), { fig: { salv: { siemreap: 41, poipet: 73, both: 9 } } }]));
mem.staff = [
  mk({ id: 'me', name: 'Sreilea Chan', username: 'sreilea', email: 's@e.com' }),
  mk({ id: 'mt', name: 'Mealea Sok', username: 'mealea', email: 'm@e.com', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 'd2', name: 'Dara Pen', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'nc', name: 'No Campus', username: 'nocampus', email: 'n@e.com', campus: '' }),
  mk({ id: 'sr1', name: 'Srey Noi Teacher', username: 'srn', email: 'sr1@e.com', ministry: 'Sry Noi' }),   // SR Ministries: not counted (Dec 2026)
  mk({ id: 'sr2', name: 'Ponlork Teacher', username: 'pon', email: 'sr2@e.com', ministry: 'Ponlork School' }),
  mk({ id: 'mn1', name: 'Mali Ministry', username: 'mali', email: 'mn1@e.com', staffType: 'ministry' }),   // ministry staff: off the base, not counted (Dec 2026)
  mk({ id: 'pp', name: 'Poipet Person', username: 'pp', email: 'p@e.com', campus: 'poipet' }),
  mk({ id: 'ap', name: 'Applicant Example', username: 'ap@e.com', email: 'ap@e.com', kind: 'applicant', dept: '', ministry: '' })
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

const day = n => { const d = new Date(Date.now() + 7 * 3600 * 1000 + n * 86400000); return d.toISOString().slice(0, 10); };
mem.trips = [{ id: 't1', staffId: 'd2', campus: 'siemreap', from: day(-2), to: day(3), type: 'personal', status: 'approved', created: day(-5) }];
mem.teamTrips = [{ id: 'tt1', candidateId: 'cdT', campus: 'siemreap', name: 'Grace Church Team', country: 'Australia', from: day(-1), to: day(5), size: 2, status: 'active', metrics: {} }];
mem.candidates = [{ id: 'cdT', type: 'team', campus: 'siemreap', name: 'Pat Leader', stage: 'arrived', portal: { form: { answers: { teamName: 'Grace Church Team', leaderName: 'Pat Leader' } }, members: [{ id: 'm1', name: 'Mia Member', sex: 'f' }], docs: [] }, log: [] }];
mem['tphotos:cdT'] = { photos: { leader: { data: 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', at: day(-3) } } };
mem['hosp:siemreap'] = { buildings: [{ id: 'b1', name: 'House' }], rooms: [
  { id: 'r1', buildingId: 'b1', name: 'Room 1', style: 'mixed', notes: '', beds: 'ABCDEFGHIJ'.split('').map((l, i) => ({ id: 'bd' + l, label: l, out: i >= 8 })) }   // 8 beds in use, 2 out
], bookings: [
  { id: 'kT', category: 'team', name: 'Grace Church Team', from: day(-1), to: day(5), count: 2, males: 0, females: 2, bedIds: [], tripId: 'tt1' },
  { id: 'kS', category: 'student', name: 'DTS student', from: day(-10), to: '', permanent: true, count: 1, people: [{ name: 'Sokha Student', sex: 'm' }], bedIds: [] },
  { id: 'kV', category: 'volunteer', name: 'Volunteer Example', from: day(0), to: day(2), count: 2, bedIds: [] },
  { id: 'kP', category: 'speaker', name: 'Pastor Example', from: day(-1), to: day(1), count: 1, bedIds: [] },
  { id: 'kOld', category: 'guest', name: 'Old Guest', from: day(-6), to: day(0), count: 1, bedIds: [] },
  { id: 'kNext', category: 'guest', name: 'Future Guest', from: day(2), to: day(4), count: 1, bedIds: [] }
] };

const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); }, { u: user });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(500);
  return { ctx, page };
}
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

/* ---------- Guests: the server (30 Dec 2026) ---------- */
const JPG = process.env.TH_FACE || '/9j/' + 'A'.repeat(200);
{
  mem.teamTrips.push({ id: 'tt2', candidateId: 'cdU', campus: 'siemreap', name: 'Hope Bay Team', from: day(9), to: day(20), size: 3, status: 'active', metrics: {} }, { id: 'tt3', campus: 'siemreap', name: 'Far Away Team', from: day(50), to: day(60), size: 3, status: 'active', metrics: {} }, { id: 'tt4', campus: 'siemreap', name: 'Cancelled Team', from: day(3), to: day(6), size: 3, status: 'cancelled', metrics: {} });
  mem.candidates.push({ id: 'cdU', type: 'team', campus: 'siemreap', name: 'Lee Leader', stage: 'docs', portal: { form: { answers: { teamName: 'Hope Bay Team', leaderName: 'Lee Leader' } }, members: [], docs: [] }, log: [] });
  mem['stayReq:siemreap'] = { reqs: [{ id: 'sr1', name: 'Asked Only', category: 'guest', from: day(3), to: day(5), status: 'new', phone: '099 000 111' }, { id: 'sr2', name: 'Future Guest', category: 'guest', from: day(2), to: day(4), status: 'new', phone: '099 000 222', photo: true }] };
  mem['guestPh:sr:sr2'] = { data: JPG }; mem['hosp:siemreap'].bookings.find((k) => k.id === 'kNext').stayId = 'sr2';
  const r = await call('getGuests', ['sreilea', '1234']), nm = (h) => r.list.filter((g) => g.here === h).map((g) => g.name).sort().join('|');
  ok('Guests: everyone with us tonight', r.ok && nm(true) === 'DTS student|Grace Church Team|Pastor Example|Volunteer Example', nm(true));
  ok('… and everyone coming in 30 days: the team not booked yet too, marked; nobody cancelled, later, or only asked', nm(false) === 'Future Guest|Hope Bay Team' && r.list.find((g) => g.name === 'Hope Bay Team').maybe === true && !r.list.find((g) => g.name === 'Future Guest').maybe, nm(false));
  ok('… no phone, no room, no note leaves', !/099 000|bedIds|phone|notes/.test(JSON.stringify(r)) && r.canPhoto === false);
  { const p = await call('getGuests', ['pp', '1234']); ok('from the other campus: its outreach teams only — who is in the one here, and of one coming no names; never its schools or guests', p.list.length > 0 && p.list.every((g) => g.far && g.kind === 'team' && g.campus === 'siemreap') && p.list.find((g) => g.here).people.length === 2 && !p.list.some((g) => !g.here && g.people.length) && !/Sokha Student|Pastor Example|Hope Bay/.test(JSON.stringify(p)), JSON.stringify(p.list.map((g) => [g.name, g.here])));
    ok('… its team’s faces, not its guests’', (await call('guestPhotos', ['pp', '1234', 't:cdT'])).ok && !(await call('guestPhotos', ['pp', '1234', 'b:kNext'])).ok && (await call('guestPhotoSave', ['pp', '1234', 't:cdT', 'm1', JPG])).ok !== true); }
  const f = await call('guestPhotos', ['sreilea', '1234', 'b:kNext']); ok('the photo a guest sent with the request is theirs', f.ok && f.photos['n:future guest'] === JPG, JSON.stringify(f).slice(0, 120));
  ok('a team’s photos, on their way too', (await call('guestPhotos', ['sreilea', '1234', 't:cdT'])).photos.leader && (await call('guestPhotos', ['sreilea', '1234', 't:cdU'])).ok);
  ok('nobody else’s: not a guest who left, not someone unknown, not the other campus, not an applicant', !(await call('guestPhotos', ['sreilea', '1234', 'b:kOld'])).ok && !(await call('guestPhotos', ['sreilea', '1234', 't:nope'])).ok && !(await call('getGuests', ['ap@e.com', '1234'])).ok);
  ok('staff can’t add a photo; Hospitality can', (await call('guestPhotoSave', ['sreilea', '1234', 'b:kP', 'n:pastor example', JPG])).err === 'not_authorized');
  mem.staff.push(mk({ id: 'hh', name: 'Hosp Host', username: 'hosp', email: 'hh@e.com', dept: 'Skills Training', ministry: 'Hospitality', staffType: 'ministry' }));
  ok('… a jpeg only', (await call('guestPhotoSave', ['hosp', '1234', 'b:kP', 'n:pastor example', 'x'.repeat(300)])).err === 'bad_photo');
  const sv = await call('guestPhotoSave', ['hosp', '1234', 'b:kP', 'n:pastor example', JPG]); ok('… and everyone sees it', sv.ok && (await call('guestPhotos', ['sreilea', '1234', 'b:kP'])).photos['n:pastor example'] === JPG, JSON.stringify(sv).slice(0, 100));
  const tm = await call('guestPhotoSave', ['hosp', '1234', 't:cdT', 'm1', JPG]); ok('a team member’s goes where the team’s own photos are', tm.ok && mem['tphotos:cdT'].photos.m1.data === JPG && !!mem['tphotos:cdT'].photos.leader);
  await call('guestPhotoSave', ['hosp', '1234', 't:cdT', 'm1', null]);
  mem['stayReq:siemreap'].reqs.push({ id: 'srOld', name: 'Long Gone', category: 'guest', from: day(-60), to: day(-50), status: 'new', photo: true }); mem['guestPh:sr:srOld'] = { data: JPG };
  const a = await call('stayRequest', ['siemreap', { name: 'Photo Guest', from: day(6), to: day(8), males: 1, phone: '099', photo: JPG }]), q = Object.keys(mem).filter((k) => /stay/i.test(k) && mem[k].reqs).map((k) => mem[k].reqs).flat().find((x) => x.name === 'Photo Guest');
  ok('the request form takes a photo, kept apart from the request', a.ok && q && q.photo === true && mem['guestPh:sr:' + q.id].data === JPG, Object.keys(mem).filter((k) => /stay/i.test(k)).join());
  const z = await call('stayRequest', ['siemreap', { name: 'Bad Photo', from: day(6), to: day(8), males: 1, phone: '099', photo: 'not a picture' }]);
  ok('a request long over is dropped, its picture with it', !mem['stayReq:siemreap'].reqs.some((x) => x.id === 'srOld') && !mem['guestPh:sr:srOld'] && !!mem['guestPh:sr:sr2']);
  ok('… and drops one that isn’t', z.ok && Object.keys(mem).filter((k) => /stay/i.test(k) && mem[k].reqs).map((k) => mem[k].reqs).flat().find((x) => x.name === 'Bad Photo').photo === false);
}
mem.staff = mem.staff.filter((x) => x.id !== 'hh');
/* ---------- the server ---------- */
{
  const r = await call('getWhosHere', ['sreilea', '1234']);
  ok('staff on the campus, the one on leave marked away; no other campus, no applicants', r.ok && r.staff.map(x => x.id).sort().join() === 'd2,me,mt' && r.staff.find(x => x.id === 'd2').away && r.staff.find(x => x.id === 'd2').away.type === 'personal' && !r.staff.find(x => x.id === 'me').away, JSON.stringify(r.staff));
  ok('tonight\'s bookings by kind: the team with its portal people, the student, volunteers, the speaker — not a stay that ended or one still to come',
    r.groups.team.length === 1 && r.groups.team[0].people.map(p => p.name).join() === 'Pat Leader,Mia Member' && r.groups.student[0].names.join() === 'Sokha Student' && r.groups.volunteer[0].count === 2 && r.groups.speaker.length === 1 && r.groups.guest.length === 0, JSON.stringify(r.groups));
  ok('the SR Ministries (Sry Noi, LTN, Ponlork School) are left out, and said how many', !r.staff.some(x => /^sr/.test(x.id)) && r.srMin === 2, JSON.stringify({ ids: r.staff.map(x => x.id), srMin: r.srMin }));
  ok('the count: 2 staff here + 2 team + 1 student + 2 volunteers + 1 speaker = 8', r.count === 8 && r.staffHere === 2 && r.staffAway === 1, r.count);
  ok('ministry staff are left out too, and said how many', !r.staff.some(x => x.id === 'mn1') && r.minStaff === 1, JSON.stringify({ ids: r.staff.map(x => x.id), minStaff: r.minStaff }));
  ok('someone not signed in gets nothing', (await call('getWhosHere', ['sreilea', '9999'])).ok === false);
  ok('an applicant gets nothing', (await call('getWhosHere', ['ap@e.com', '1234'])).ok === false);
  const ph = await call('whosHereTeamPhotos', ['sreilea', '1234', 'cdT']);
  ok('team photos come one team at a time, by person', ph.ok && ph.photos.leader === 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==' && !ph.photos.m1);
}

/* ---------- Base → Who's here ---------- */
{
  const { ctx, page } = await open('sreilea');
  await page.click('#menuBtn'); await page.waitForTimeout(250); await page.click('[data-menu-item="base"]'); await page.waitForTimeout(900);
  ok('Base shows how many are on campus now', /On campus now\s*8/.test(await page.$eval('#goWhosHere', e => e.innerText)), await page.$eval('#goWhosHere', e => e.innerText).catch(() => 'none'));
  ok('… and how full the beds are tonight (6 of 8 beds booked)', /75% full/.test(await page.$eval('#goWhosHere', e => e.innerText)));
  { const b = await page.$eval('#main', e => e.innerText); ok('Base is about the people: staff, who is on campus, the teams staying — no salvations or outreach figures', /STAFF/.test(b) && /teams on campus/i.test(b) && /Grace Church Team/.test(b) && !/Salvations|SALVATIONS|Gospel Totals|Department Explorer|Media reach/.test(b), b.slice(0, 500)); if (process.env.TH_SHOTS) await page.screenshot({ path: process.env.TH_SHOTS + '/base.png' }); }
  await page.click('#goWhosHere'); await page.waitForTimeout(900);
  const txt = await page.$eval('#main', e => e.innerText);
  ok('Who\'s here: tonight, 8 people, by kind', /Who’s here/.test(txt) && /8 people on campus/.test(txt) && /6 of 8 beds filled \(75%\)/.test(txt) && /Staff\s*2/.test(txt) && /Teams\s*2/.test(txt) && /Students\s*1/.test(txt) && /Volunteers\s*2/.test(txt) && /Speakers\s*1/.test(txt), txt.slice(0, 300));
  const away = await page.$$eval('.whoTile.away', ts => ts.map(t => t.innerText.replace(/\s+/g, ' ')));
  ok('… and the page says ministry staff aren\'t counted', /Not counted: ministry staff.*1 staff/.test(await page.$eval('#whoMinStaff', e => e.textContent).catch(() => '')) && !/Mali Ministry/.test(txt));
  ok('… and the page says the SR Ministries aren\'t counted', /Not counted: the SR Ministries .*2 staff/.test(await page.$eval('#whoSrMin', e => e.textContent).catch(() => '')) && !/Srey Noi Teacher|Ponlork Teacher/.test(txt));
  ok('staff on leave are dimmed, with “Off campus right now” and why', away.length === 1 && /Dara Pen/.test(away[0]) && /Off campus right now/.test(away[0]) && /On break/.test(away[0]), JSON.stringify(away));
  ok('… and come after those who are here; no one from Poipet', (await page.$eval('.whoGrid', g => [...g.querySelectorAll('.whoName')].map(x => x.textContent))).pop() === 'Dara Pen' && !/Poipet Person/.test(txt));
  const team = await page.$eval('.whoTeam', e => ({ t: e.innerText, imgs: [...e.querySelectorAll('img.avatar')].map(i => i.src.slice(0, 22)) }));
  ok('the team, with the people its leader listed in the portal, and the leader\'s photo', /Grace Church Team/.test(team.t) && /Pat Leader/.test(team.t) && /Leader/.test(team.t) && /Mia Member/.test(team.t) && team.imgs.length === 1 && team.imgs[0] === 'data:image/jpeg;base64', JSON.stringify(team));
  ok('students, volunteers and the speaker by name; not the guest who left or the one still to come', /Sokha Student/.test(txt) && /Staying long-term/.test(txt) && /Volunteer Example/.test(txt) && /\+1/.test(txt) && /Pastor Example/.test(txt) && !/Old Guest|Future Guest/.test(txt));
  await page.click('#whosBack'); await page.waitForTimeout(400);
  ok('← goes back to Base', await page.evaluate(() => S.view === 'base'));
  await ctx.close();
}
/* ---------- My Home → Who's here ---------- */
{
  const { ctx, page } = await open('sreilea');
  await page.waitForTimeout(600);
  ok('My Home leaves the beds-filled % to Who’s here (a short figure only)', !/% full/.test(await page.$eval('#goWhosHereHome', e => e.innerText).catch(() => '%')));
  { const cell = () => page.$$eval('.homeBaseRow .homeBaseCell', (l) => l.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).find((x) => /Salvations/i.test(x))), y = new Date(Date.now() + 7 * 3600e3).getUTCFullYear();
    const c = await cell(); ok('at the turn of a year Salvations is the year just ending, this campus’s own, and says which', c === '41 Salvations ' + y || c === '41 Salvations ' + (y - 1), c);
    await page.evaluate(() => { S._r = window.baseR; window.baseR = () => Object.assign({}, S._r(), { headlineFor: () => 5 }); S.yearSalv.hold = false; render(); }); ok('… and the new year’s own once it has any', (await cell()) === '5 Salvations', await cell()); await page.evaluate(() => { window.baseR = S._r; render(); }); }
  ok('My Home shows how many are on campus now, as the base strip’s fourth figure', await page.evaluate(() => S.view === 'week') && !!(await page.$('.homeBaseRow.four #goWhosHereHome')) && /8\s*On campus/.test(await page.$eval('#goWhosHereHome', e => e.innerText).catch(() => 'none')), await page.$eval('#goWhosHereHome', e => e.innerText).catch(() => 'none'));
  await page.click('#goWhosHereHome'); await page.waitForTimeout(900);
  ok('… tap it: Who\'s here, with ← My Home', /8 people on campus/.test(await page.$eval('#main', e => e.innerText)) && /My Home/.test(await page.$eval('#whosBack', e => e.innerText)));
  await page.click('#whosBack'); await page.waitForTimeout(400);
  ok('… and back goes to My Home', await page.evaluate(() => S.view === 'week'));
  await ctx.close();
}
{
  const { ctx, page } = await open('sreilea', { small: true });
  await page.evaluate(() => { S.view = 'whoshere'; render(); whosHereLoad_(true); }); await page.waitForTimeout(900);
  await page.evaluate(() => teamsHereOpen_()); await page.waitForSelector('.thTeam img');
  await page.waitForFunction(() => S.guests.got && S.guests.d.list.every((g) => !g.key || S.guests.got[g.key] === 1), null, { timeout: 9000 });
  { const o = await page.evaluate(() => ({ t: document.getElementById('thPage').innerText, now: [...document.querySelectorAll('#guNow .thTeam')].map((e) => e.dataset.thteam).sort().join('|'), next: [...document.querySelectorAll('#guComing .thTeam')].map((e) => e.dataset.thteam).join('|'), imgs: document.querySelectorAll('.thP img').length, wide: document.documentElement.scrollWidth <= 321 }));
    ok('Guests: who is with us now and who is coming, soonest first, with names, faces and dates — and it fits a 320px phone', o.now === 'DTS student|Grace Church Team|Pastor Example|Volunteer Example' && o.next === 'Future Guest|Hope Bay Team' && /Pat Leader/.test(o.t) && /Sokha Student/.test(o.t) && /in 2 days/.test(o.t) && /Not confirmed yet/.test(o.t) && o.imgs === 3 && o.wide, JSON.stringify(o));
    await page.click('[data-guf="team"]'); await page.waitForTimeout(200); ok('… Teams shows only the teams', (await page.$$eval('.thTeam', (e) => e.map((x) => x.dataset.guk).join())) === 'team,team'); await page.click('[data-guf="all"]'); await page.waitForTimeout(200);
    await page.click('[data-thbig]'); ok('… a tap makes the photo big, a tap closes it', !!(await page.$('#thBig img'))); if (process.env.TH_SHOTS) await page.screenshot({ path: process.env.TH_SHOTS + '/big.png' }); await page.click('#thBig'); ok('… closed', !(await page.$('#thBig')));
    if (process.env.TH_SHOTS) await page.screenshot({ path: process.env.TH_SHOTS + '/page.png' }); await page.evaluate(() => { S.whosFrom = 'week'; S.view = 'whoshere'; render(); }); }
  { mem.staff.push(mk({ id: 'hh', name: 'Hosp Host', username: 'hosp', email: 'hh@e.com', dept: 'Skills Training', ministry: 'Hospitality', staffType: 'ministry' }));
    const h = await open('hosp', { small: true }); await h.page.evaluate(() => teamsHereOpen_()); await h.page.waitForSelector('[data-guph]', { state: 'attached' });
    ok('Hospitality has a 📷 on a face with no photo', (await h.page.$$('.guCam')).length >= 1 && /Tap a face/.test(await h.page.$eval('#thPage', (e) => e.innerText)));
    if (process.env.TH_SHOTS) { await h.page.waitForTimeout(800); await h.page.screenshot({ path: process.env.TH_SHOTS + '/hosp.png', fullPage: true }); } await h.ctx.close(); mem.staff = mem.staff.filter((x) => x.id !== 'hh'); }
  ok('Who\'s here fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321) && !!(await page.$('.whoTile')));
  await ctx.close();
}
/* someone with no campus set is answered for the default campus — Base must not keep asking and redrawing */
{
  const { ctx, page } = await open('nocampus');
  let asks = 0;
  page.on('request', r => { if ((r.postData() || '').indexOf('getWhosHere') > -1) asks++; });
  await page.click('#menuBtn'); await page.waitForTimeout(250); await page.click('[data-menu-item="base"]');
  await page.waitForTimeout(2500);
  ok('no campus set: Base asks at most once and settles (no redraw loop)', asks <= 1 && await page.evaluate(() => !!S.whosHere) && !!(await page.$('#goWhosHere')), 'asked ' + asks + ' times');
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
