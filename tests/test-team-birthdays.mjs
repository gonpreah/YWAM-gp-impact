/* Birthdays from a team's passports (api.js "Birthdays from the passports"; portal.html's people list; SR Hospitality's
   Overview; the Outreach calendar). A passport upload queues a reading in the background with a one-use job id; Claude (a
   stand-in here — no network, no real passport) reads each holder's name and date of birth; the name is matched to the
   team's people; ONLY THE DAY AND MONTH are kept. A typed date stands; a name not matched waits to be assigned. Hospitality
   sees the birthdays that fall during each team's stay. Names and dates are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('team-bdays');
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
import { fakeAnthropic } from './voice-fixtures.mjs';
const C = fakeAnthropic(TMP);
process.env.ANTHROPIC_API_KEY = 'test-key-not-real';
process.env.URL = 'https://gp.example';
process.env.GP_SEED_DATA = 'on';   // the starting rooms (another site starts empty)
/* the background function is called by URL: keep the job ids instead of calling out */
const queued = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  if (String(u).indexOf('https://gp.example/.netlify/functions/voice-background') === 0) { queued.push(JSON.parse(o.body)); return new Response('', { status: 202 }); }
  return realFetch(u, o);
};
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const FROM = day(10), TO = day(20), md = (iso) => iso.slice(5);
mem.staff = [
  mk({ id: 'st_s', name: 'Sok Outreach', username: 'sok', dept: 'Community Service', ministry: 'Outreach Teams', portalStaff: true }),
  mk({ id: 'st_h', name: 'Hana Host', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality' }),
  mk({ id: 'st_d', name: 'Dara Cafe', username: 'dara', dept: 'Community Service', ministry: 'Cafe' }),
  { id: 'ap_1', kind: 'applicant', name: 'Lena Leader', username: 'lena', email: 'lena@example.org', phone: '+1 555 0100', messenger: 'whatsapp', country: 'United States',
    campus: 'siemreap', active: true, applicant: { type: 'team', school: '', candidateId: 'cand_1' }, pinSalt: 'ap_1', pinHash: H('2468', 'ap_1') }
];
mem.teamTrips = [{ id: 'ta_cand_1', candidateId: 'cand_1', campus: 'siemreap', name: 'Harbour Church', org: 'Harbour Church', country: 'United States', from: FROM, to: TO, size: 6, status: 'active', metrics: {}, reached: {} }];
mem.candidates = [{ id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Harbour Church', email: 'lena@example.org', staffId: 'ap_1', stage: 'docs', messenger: 'whatsapp',
  portal: { submittedAt: '2026-09-01T00:00:00Z', form: { answers: { teamName: 'Harbour Church', leaderName: 'Lena Leader', coLeaders: [{ name: 'Tom Co' }], size: 6, males: 3, females: 3,
    itinerary: [{ base: true, place: 'Siem Reap', from: FROM, to: TO }] } }, visa: { flightsConfirmed: true },
    members: [{ id: 'm1', name: 'Anna Smith', sex: 'f' }, { id: 'm2', name: 'Ben Jones', sex: 'm' }, { id: 'm3', name: 'Chris Lee', sex: 'm' }] } }];

let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); } }
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; };
const cand = () => mem.candidates.find(c => c.id === 'cand_1');

console.log('=== the helpers ===');
ok('a date of birth keeps only its day and month; a day that isn’t one is refused', api.bdayMd_('1999-03-14') === '03-14' && api.bdayMd_('02-29') === '02-29' && api.bdayMd_('02-30') === '' && api.bdayMd_('13-01') === '');
const PPL = [{ key: 'a', name: 'Anna Smith' }, { key: 'b', name: 'Ben Jones' }, { key: 'c', name: 'Chloé Martin' }, { key: 'd', name: 'Sam Lee' }, { key: 'e', name: 'Sam Lee' }];
ok('a passport’s name with a middle name, surname first, in capitals, is the person listed', (api.bdayMatch_(PPL, 'SMITH ANNA MARIE') || {}).key === 'a');
ok('… accents don’t matter', (api.bdayMatch_(PPL, 'MARTIN CHLOE') || {}).key === 'c');
ok('… two people it could be, or nobody, is no match', api.bdayMatch_(PPL, 'Sam Lee') === null && api.bdayMatch_(PPL, 'Xavier Unknown') === null);

console.log('\n=== a team uploads its passports ===');
const fake = (s) => Buffer.from(s).toString('base64');
const PASS = { anna: 'SMITH ANNA MARIE|1999-' + md(day(13)), tom: 'CO THOMAS TOM|1988-' + md(day(15)), xav: 'UNKNOWN XAVIER|2001-' + md(day(12)), ben: 'JONES BENJAMIN BEN|1995-' + md(day(40)) };
C.reply = (req) => {
  const media = req.messages[0].content[0], txt = Buffer.from(media.source.data, 'base64').toString();
  const [name, dob] = txt.split('|'); return { people: [{ name: name, dob: dob }] };
};
let r;
for (const k of ['anna', 'tom', 'xav', 'ben']) r = await call('portalUploadDoc', ['lena', '2468', 'passports', k + '.jpg', 'image/jpeg', fake(PASS[k])]);
ok('the uploads go in', r.ok && r.docs.filter(d => d.kind === 'passports').length === 4);
ok('each passport queues a reading: a one-use job id, no sign-in in it', queued.length === 4 && queued.every(q => q.kind === 'bday' && /^bd[0-9a-f]{24}$/.test(q.id) && !q.user && !q.pin) && !!mem['bdayJob:' + queued[0].id]);
const before = C.calls.length;
r = await api.runBdayJob(queued[3].id);
ok('the job reads every passport not read yet', r.ok && r.read === 4 && C.calls.length - before === 4, JSON.stringify(r));
const asked = C.calls[C.calls.length - 1];
ok('… Claude gets the passport and the team’s names, nothing else of theirs', asked.messages[0].content[0].type === 'image' && /Anna Smith/.test(asked.messages[0].content[1].text) && /Tom Co/.test(asked.messages[0].content[1].text) && !/lena@example/.test(JSON.stringify(asked)));
ok('… and the job id is gone once used', !mem['bdayJob:' + queued[3].id] && (await api.runBdayJob(queued[3].id)).ok === false);
for (const q of queued.slice(0, 3)) await api.runBdayJob(q.id);
ok('… the other jobs read nothing again', C.calls.length - before === 4);
const b = cand().portal.bdays;
ok('Anna, Tom (a co-leader) and Ben are matched, from their passports', b.m1.md === md(day(13)) && b['co|0'].md === md(day(15)) && b.m2.md === md(day(40)) && b.m1.src === 'passport');
ok('only the day and month are kept — no year, no passport name', !/1999|1988|2001|1995|BENJAMIN|ANNA MARIE/.test(JSON.stringify(cand().portal.bdays)));
ok('a name it couldn’t match waits to be said who it is', cand().portal.bdayRead.unmatched.length === 1 && cand().portal.bdayRead.unmatched[0].md === md(day(12)));

console.log('\n=== what hospitality sees ===');
r = await call('getHospitality', ['hana', '1234']);
const names = (r.bdays && r.bdays.list || []).map(x => x.name + '@' + x.date);
ok('the birthdays during the stay, by date: Anna and Tom — not Ben (after they leave)', names.join(',') === 'Anna Smith@' + day(13) + ',Tom Co@' + day(15), names.join(','));
ok('… each with its team', r.bdays.list[0].team === 'Harbour Church' && r.bdays.on === true && r.bdays.unread.length === 0);
ok('someone outside hospitality gets none of it', (await call('getHospitality', ['dara', '1234'])).ok !== true && (await call('hospBdayReadAll', ['dara', '1234'])).err === 'not_authorized');

console.log('\n=== the leader and staff say who, and fix a date ===');
r = await call('teamBdaySet', ['lena', '2468', '', 'leader', md(day(12))]);
ok('the leader says the unmatched passport is theirs: it is kept and leaves the waiting list', r.ok && r.bdays.leader.md === md(day(12)) && r.bdays.leader.src === 'typed' && r.bdayRead.unmatched.length === 0);
r = await call('teamBdaySet', ['sok', '1234', 'cand_1', 'm3', md(day(18))]);
ok('staff add Chris’s birthday by hand', r.ok && r.bdays.m3.md === md(day(18)));
ok('a date that isn’t one is refused; someone not on the team too', (await call('teamBdaySet', ['lena', '2468', '', 'm1', '02-30'])).err === 'bad_date' && (await call('teamBdaySet', ['lena', '2468', '', 'nobody', '03-01'])).err === 'no_person');
await call('teamBdaySet', ['lena', '2468', '', 'm1', md(day(14))]);
r = await call('teamBdayRead', ['sok', '1234', 'cand_1', true]);
ok('staff ask for the passports to be read again', r.ok && r.queued === true);
await api.runBdayJob(queued[queued.length - 1].id);
ok('… a date someone typed stands', cand().portal.bdays.m1.md === md(day(14)) && cand().portal.bdays.m1.src === 'typed');
r = await call('getHospitality', ['hana', '1234']);
ok('hospitality now sees four, by date', r.bdays.list.map(x => x.name).join(',') === 'Lena Leader,Anna Smith,Tom Co,Chris Lee', r.bdays.list.map(x => x.name + '@' + x.date).join(','));
r = await call('outreachBoard', ['sok', '1234', 'siemreap']);
ok('Outreach Teams sees them on its calendar data; the Cafe doesn’t', (r.trips.find(t => t.id === 'ta_cand_1').bdays || []).length === 4 && !(await call('outreachBoard', ['dara', '1234', 'siemreap'])).trips.find(t => t.id === 'ta_cand_1').bdays);
delete process.env.ANTHROPIC_API_KEY;
const n0 = queued.length;
await call('portalUploadDoc', ['lena', '2468', 'passports', 'more.jpg', 'image/jpeg', fake('X|2000-01-01')]);
ok('with no key, nothing is read or queued', queued.length === n0 && (await call('teamBdayRead', ['sok', '1234', 'cand_1'])).err === 'not_set_up');
process.env.ANTHROPIC_API_KEY = 'test-key-not-real';

console.log('\n=== the pages ===');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let body = ''; for await (const c of req) body += c;
    const x = await api.default({ method: 'POST', json: async () => JSON.parse(body || '{}'), headers: new Map() }, {});
    res.writeHead(x.status || 200, { 'Content-Type': 'application/json' }); res.end(await x.text()); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(rr => srv.listen(0, rr));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
const txt = async (page, sel) => ((await page.innerText(sel)) || '').replace(/\s+/g, ' ').trim();
cand().portal.bdayRead.unmatched = [{ name: 'UNKNOWN XAVIER', md: md(day(16)) }];
{ const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' }); const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('portal ' + e.message));
  await page.route('**fonts.g**', rr => rr.abort());
  await page.addInitScript(() => localStorage.setItem('gp-portal', JSON.stringify({ user: 'lena', pin: '2468' })));
  await page.goto(BASE + '/portal.html', { waitUntil: 'load' });
  await page.waitForSelector('#teamMembers', { timeout: 15000 });
  await page.evaluate(() => { P.fold = Object.assign({}, P.fold, { teamMembers: true }); render(); });
  await page.waitForSelector('[data-rosterkey="m1"] .rosterBday', { timeout: 8000 });
  ok('the leader sees each birthday on the people list', /🎂/.test(await txt(page, '[data-rosterkey="m1"] .rosterBday')) && /5 of 5 birthdays known/.test(await txt(page, '#bdayFoot')));
  ok('… and the passport nobody matched, to say who it is', /UNKNOWN XAVIER/.test(await txt(page, '#bdayUn')));
  await page.selectOption('[data-tbdayas]', 'm2'); await page.waitForTimeout(400);
  ok('picking who it is saves it', cand().portal.bdays.m2.md === md(day(16)) && !(await page.$('#bdayUn')));
  await page.click('[data-rosterkey="m3"] [data-tbday]'); await page.waitForSelector('[data-tbdayin="m3"]');
  await page.fill('[data-tbdayin="m3"]', '2000-' + md(day(19))); await page.waitForFunction(() => !document.querySelector('[data-tbdayin]'), null, { timeout: 8000 });   // filling a date box already fires its change, which saves and closes it
  ok('a birthday changed from the list', cand().portal.bdays.m3.md === md(day(19)));
  await ctx.close(); }
{ const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' }); const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('hosp ' + e.message));
  await page.route('**fonts.g**', rr => rr.abort());
  await page.addInitScript(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'hana', pin: '1234' })));
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.evaluate(() => { S.view = 'hosp'; S.hospSec = 'coming'; render(); });   // under Coming since Stays has four tabs
  await page.waitForSelector('#hospBdays', { timeout: 8000 });
  const t2 = await txt(page, '#hospBdays');
  ok('SR Hospitality’s Overview: “Birthdays while they’re here”, names, team and when', /Birthdays while they’re here/.test(t2) && /Anna Smith/.test(t2) && /Harbour Church/.test(t2) && /in \d+ days/.test(t2), t2.slice(0, 200));
  await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = {}; render(); });
  await ctx.close(); }
{ const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' }); const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('or ' + e.message));
  await page.route('**fonts.g**', rr => rr.abort());
  await page.addInitScript(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'sok', pin: '1234' })));
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.evaluate(d => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = { cmon: d.slice(0, 7), cday: d }; render(); }, day(14));
  await page.waitForSelector('#orCalSel', { timeout: 8000 });
  ok('the Outreach calendar has a 🎂 on the day and says whose birthday it is', /Anna Smith’s birthday \(Harbour Church\)/.test(await txt(page, '#orCalSel')) && !!(await page.$('[data-orcalday="' + day(14) + '"] .orCalCake')));
  await ctx.close(); }
ok('no script errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
