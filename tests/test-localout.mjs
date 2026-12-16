/* Local outreach, the campus's outreach calendar run by Evangelism (Dec 2026, Uriah). Real api.js, a fake store, then the page.
   Who plans it, signing up, a team or a school put on a day (and on that team's schedule), the boot's glance, the bell. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('localout');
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
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'cn1', name: 'Nita Night', username: 'nita', dept: 'Community Service', ministry: 'Community Night' }),
  mk({ id: 'ev1', name: 'Evan Gelist', username: 'evan', dept: 'Community Service', ministry: 'Evangelism' }),
  mk({ id: 'ld1', name: 'Lida Director', username: 'lida', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 'ot1', name: 'Otto Teams', username: 'otto', dept: 'Community Service', ministry: 'Outreach Teams' }),
  mk({ id: 'pe1', name: 'Pen Evangelist', username: 'pen', campus: 'poipet', dept: 'Leadership Development', ministry: 'Evangelism' }),
  mk({ id: 'ad1', name: 'Ada Admin', username: 'ada', isAdmin: true }),
  mk({ id: 'icd', name: 'Ian Intl', username: 'ian', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international' }),
  mk({ id: 'ncd', name: 'Nara National', username: 'nara', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }),
  mk({ id: 'st1', name: 'Sopheap Staff', username: 'sopheap' }),
  mk({ id: 'pp1', name: 'Pich Poipet', username: 'pich', campus: 'poipet' }),
  mk({ id: 'ap1', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
];
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); } else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); } }
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; };
const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const addD = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
let fri = today; while (new Date(fri + 'T12:00:00Z').getUTCDay() !== 5) fri = addD(fri, 1);

let sat = today; while (new Date(sat + 'T12:00:00Z').getUTCDay() !== 6) sat = addD(sat, 1);
if (sat === today) sat = addD(sat, 7);
mem.teamTrips = [{ id: 'tr1', campus: 'siemreap', name: 'Kona DTS', from: addD(today, 1), to: addD(today, 20), size: 9, status: 'active', candidateId: 'cand_1' },
  { id: 'tr2', campus: 'siemreap', name: 'Later Team', from: addD(today, 60), to: addD(today, 70), size: 5, status: 'active' }];
mem.candidates = [{ id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Kona DTS', stage: 'arrived', portal: { submittedAt: '2026-01-01T00:00:00Z' } }];

console.log('=== who plans it ===');
let r = await call('localOutBoard', ['sopheap', '1234', 'siemreap']);
ok('anyone on staff reads it (empty to start), and cannot plan it', r.ok && r.events.length === 0 && r.canEdit === false);
ok('an applicant gets nothing', (await call('localOutBoard', ['appl', '1234', 'siemreap'])).ok === false);
const EV = { title: 'English corner at the night market', kind: 'english', place: 'Night market', date: sat, from: '17:00', to: '19:00', freq: 'weekly', days: [6], until: addD(sat, 21), lead: 'st1', need: 6, note: 'Bring cards' };
ok('the Cafe cannot add an outreach', (await call('localOutSave', ['sopheap', '1234', 'siemreap', '', EV])).err === 'not_authorized');
r = await call('localOutSave', ['evan', '1234', 'siemreap', '', EV]);
const ev = r.ok && r.events[0];
ok('Evangelism (Community Service in Siem Reap) adds a weekly outreach: what, where, when, who leads, how many needed', !!ev && ev.freq === 'weekly' && ev.lead === 'st1' && ev.need === 6 && ev.kind === 'english' && ev.until === addD(sat, 21), JSON.stringify(ev));
ok('… Outreach Teams can plan too', (await call('localOutBoard', ['otto', '1234', 'siemreap'])).canEdit === true);
ok('… and the Community Service director', (await call('localOutBoard', ['lida', '1234', 'siemreap'])).canEdit === true);
ok('… and an admin', (await call('localOutBoard', ['ada', '1234', 'siemreap'])).canEdit === true);
ok('Poipet’s Evangelism (still in Leadership Development there) plans Poipet’s, not Siem Reap’s', (await call('localOutBoard', ['pen', '1234', 'poipet'])).canEdit === true &&
  (await call('localOutBoard', ['pen', '1234', 'siemreap'])).campus === 'poipet');
ok('no title, or a time that ends before it starts, is refused', (await call('localOutSave', ['evan', '1234', 'siemreap', '', Object.assign({}, EV, { title: '' })])).err === 'no_title' &&
  (await call('localOutSave', ['evan', '1234', 'siemreap', '', Object.assign({}, EV, { from: '19:00', to: '18:00' })])).err === 'bad_time');
ok('a leader from another campus is dropped', (await call('localOutSave', ['evan', '1234', 'siemreap', '', Object.assign({}, EV, { title: 'Park games', kind: 'park', freq: 'none', lead: 'pp1' })])).events.find((e) => e.title === 'Park games').lead === '');

console.log('=== signing up ===');
r = await call('localOutSign', ['sopheap', '1234', 'siemreap', ev.id, sat, { me: true }, true]);
ok('Sopheap signs herself up for Saturday', r.ok && JSON.stringify(r.sign[ev.id + '|' + sat]) === JSON.stringify([{ id: 'st1' }]));
ok('… twice is still once', (await call('localOutSign', ['sopheap', '1234', 'siemreap', ev.id, sat, { me: true }, true])).sign[ev.id + '|' + sat].length === 1);
ok('a day the outreach isn’t on is refused', (await call('localOutSign', ['sopheap', '1234', 'siemreap', ev.id, addD(sat, 1), { me: true }, true])).err === 'not_that_day');
ok('she can’t sign up someone else, or a team', (await call('localOutSign', ['sopheap', '1234', 'siemreap', ev.id, sat, { id: 'cn1' }, true])).err === 'not_authorized' &&
  (await call('localOutSign', ['sopheap', '1234', 'siemreap', ev.id, sat, { trip: 'tr1' }, true])).err === 'not_authorized');
r = await call('localOutSign', ['evan', '1234', 'siemreap', ev.id, sat, { trip: 'tr1' }, true]);
ok('Evangelism puts the Kona DTS team on Saturday', r.ok && r.sign[ev.id + '|' + sat].some((x) => x.trip === 'tr1'));
const po = mem.candidates[0].portal.outreach;
ok('… and it is on the team’s schedule (its portal and GP app): the day, the time, the place', po && po.visits.some((v) => v.local && v.date === sat && v.from === '17:00' && v.ministry === EV.title && v.location === 'Night market'), JSON.stringify(po));
ok('a team not here that day is refused', (await call('localOutSign', ['evan', '1234', 'siemreap', ev.id, sat, { trip: 'tr2' }, true])).err === 'not_here');
r = await call('localOutSign', ['evan', '1234', 'siemreap', ev.id, sat, { school: 'dts' }, true]);
ok('a school goes on a day too', r.ok && r.sign[ev.id + '|' + sat].some((x) => x.school === 'dts'));
ok('… a school we don’t have is refused', (await call('localOutSign', ['evan', '1234', 'siemreap', ev.id, sat, { school: 'xyz' }, true])).err === 'bad_school');
ok('Evangelism puts someone else on a day; someone from Poipet is refused', (await call('localOutSign', ['evan', '1234', 'siemreap', ev.id, addD(sat, 7), { id: 'cn1' }, true])).ok &&
  (await call('localOutSign', ['evan', '1234', 'siemreap', ev.id, sat, { id: 'pp1' }, true])).err === 'bad_person');

console.log('=== the boot ===');
let b = await call('getMyBoot', ['sopheap', '1234']);
const mine = (b.localOut && b.localOut.mine) || [];
ok('Sopheap’s boot: she is going on Saturday and leads it (she is its leader)', mine.some((x) => x.id === ev.id && x.date === sat && x.lead === true), JSON.stringify(b.localOut).slice(0, 300));
const soon = (b.localOut && b.localOut.soon) || [];
const row = soon.find((x) => x.id === ev.id && x.date === sat);
ok('… the next weeks with counts only: 1 going of 6, a team, a school — no names', row && row.n === 1 && row.need === 6 && row.teams === 1 && row.schools === 1 && JSON.stringify(soon).indexOf('st1') < 0);
ok('… the weekly outreach shows four Saturdays (until three weeks on)', soon.filter((x) => x.id === ev.id).length === 4);
b = await call('getMyBoot', ['pich', '1234']);
ok('Poipet’s boot has none of Siem Reap’s', !(b.localOut && b.localOut.soon && b.localOut.soon.length));

console.log('=== changing and deleting ===');
r = await call('localOutSave', ['evan', '1234', 'siemreap', ev.id, Object.assign({}, EV, { skip: [sat] })]);
ok('skipping Saturday takes everyone off that day, and the team’s schedule follows', r.ok && !r.sign[ev.id + '|' + sat] && !mem.candidates[0].portal.outreach);
ok('… the next Saturday keeps its people', r.sign[ev.id + '|' + addD(sat, 7)].some((x) => x.id === 'cn1'));
r = await call('localOutSave', ['evan', '1234', 'siemreap', ev.id, null]);
ok('deleting it takes it and its sign-ups away', r.ok && !r.events.some((e) => e.id === ev.id) && !Object.keys(r.sign).some((k) => k.indexOf(ev.id) === 0));
/* again, for the page */
r = await call('localOutSave', ['evan', '1234', 'siemreap', '', EV]);
const ev2 = r.events.find((e) => e.title === EV.title);
await call('localOutSign', ['evan', '1234', 'siemreap', ev2.id, sat, { trip: 'tr1' }, true]);
await call('localOutSign', ['sopheap', '1234', 'siemreap', ev2.id, sat, { me: true }, true]);

console.log('=== the numbers every ministry shares ===');
const yday = addD(today, -1);
r = await call('localOutSave', ['evan', '1234', 'siemreap', '', { title: 'Park evangelism', kind: 'park', place: 'Riverside', date: yday, from: '16:00', to: '18:00', min: 'Community Service|Evangelism' }]);
const evP = r.events.find((e) => e.title === 'Park evangelism');
ok('an outreach says which ministry runs it', evP && evP.min === 'Community Service|Evangelism');
await call('localOutSign', ['evan', '1234', 'siemreap', evP.id, yday, { id: 'st1' }, true]);
r = await call('localOutResult', ['nita', '1234', 'siemreap', evP.id, yday, { reached: 40 }]);
ok('someone who didn’t go, lead it or run the calendar can’t say how it went', r.err === 'not_authorized');
r = await call('localOutResult', ['sopheap', '1234', 'siemreap', evP.id, yday, { reached: 40, gospel: 25, salv: 3, pray: 12, invited: 15, follow: 6, junk: 9, note: 'Great afternoon' }]);
ok('someone who went says how it went: the six numbers and a note (nothing else kept)', r.ok && JSON.stringify(r.res[evP.id + '|' + yday]).indexOf('junk') < 0 && r.res[evP.id + '|' + yday].salv === 3 && r.res[evP.id + '|' + yday].note === 'Great afternoon', JSON.stringify(r.res));
ok('a day still to come is refused', (await call('localOutResult', ['evan', '1234', 'siemreap', ev2.id, sat, { reached: 5 }])).err === 'not_yet');
r = await call('localOutLog', ['nita', '1234', 'siemreap', '', { min: 'Community Service|Community Night', title: 'Flyers at the market', kind: 'other', date: today, people: 4, nums: { reached: 60, invited: 30, heal: 2 } }]);
const lg = r.ok && r.logs.find((x) => x.title === 'Flyers at the market');
ok('Community Night logs an outreach of its own (healings counted too, Dec 2026)', !!lg && lg.nums.invited === 30 && lg.nums.heal === 2 && lg.people === 4 && lg.by === 'cn1');
ok('… but not for a ministry it isn’t in', (await call('localOutLog', ['nita', '1234', 'siemreap', '', { min: 'Youth Education|Sports', title: 'Football', date: today, nums: { reached: 9 } }])).err === 'not_authorized');
ok('… with no numbers, or a day to come, it is refused', (await call('localOutLog', ['nita', '1234', 'siemreap', '', { min: 'Community Service|Community Night', title: 'x', date: today, nums: {} }])).err === 'no_numbers' &&
  (await call('localOutLog', ['nita', '1234', 'siemreap', '', { min: 'Community Service|Community Night', title: 'x', date: addD(today, 2), nums: { reached: 1 } }])).err === 'bad_date');
ok('Evangelism (runs the calendar) logs for any ministry', (await call('localOutLog', ['evan', '1234', 'siemreap', '', { min: 'Youth Education|Sports', title: 'Football with the high school', kind: 'sport', date: yday, nums: { reached: 22, gospel: 22 } }])).ok === true);
ok('someone else can’t change Nita’s log', (await call('localOutLog', ['sopheap', '1234', 'siemreap', lg.id, { min: 'Community Service|Community Night', title: 'Mine now', date: today, nums: { reached: 1 } }])).err === 'not_authorized');
r = await call('localOutBoard', ['sopheap', '1234', 'siemreap']);
ok('everyone on the campus reads the numbers', r.ok && Object.keys(r.res).length === 1 && r.logs.length === 2);
ok('Poipet sees none of them', !(await call('localOutBoard', ['pich', '1234', 'poipet'])).logs.length);

/* ---------- the page ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let s = ''; for await (const c of req) s += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(s || '{}'), headers: new Map() }, {});
    res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(await rr.text()); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((res) => srv.listen(0, res));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', (d) => d.accept());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); try { sessionStorage.removeItem('gp-lw-tab'); } catch (e) {} }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', (e) => e.innerText);
const K = ev2.id + '|' + sat;
{
  const { ctx, page } = await open('nita');
  ok('☰ has no Local outreach for now (it is on Evangelism’s and Outreach Teams’ My Ministry)', await page.evaluate(() => { S.menuOpen = true; renderMenu(); return !document.querySelector('#menuRoot [data-menu-item="localout"]'); }));
  await page.evaluate(() => { S.menuOpen = false; renderMenu(); loOpen_(); }); await page.waitForSelector('#loPage [data-loocc]', { timeout: 8000 });
  let txt = await main(page);
  ok('the page: the outreach by day — what, place, who leads, 1 of 6 going, the team', /English corner at the night market/.test(txt) && /Night market/.test(txt) && /Led by Sopheap Staff/.test(txt) && /1 of 6 going/.test(txt) && /Kona DTS/.test(txt), txt.slice(0, 300).replace(/\n/g, ' | '));
  ok('… Nita (Community Night) can’t plan it: no New outreach, no Edit', !(await page.$('#loNew')) && !(await page.$('[data-loedit]')));
  await page.click('[data-lome="' + K + '"]'); await page.waitForTimeout(800);
  ok('“I’ll go” signs her up', mem['localOut:siemreap'].sign[K].some((x) => x.id === 'cn1') && /2 of 6 going/.test(await page.$eval('[data-loocc="' + K + '"]', (e) => e.innerText)));
  ok('… the bell says she is going', await page.evaluate(() => notifItems_().some((x) => /going to English corner/.test(x.text))) || sat > addD(today, 2));
  ok('… and the Calendar shows it', await page.evaluate((d) => loCalEvents_(d, d).some((x) => /English corner/.test(x.title)), sat));
  await page.click('[data-lome="' + K + '"]'); await page.waitForTimeout(800);
  ok('tapping again takes her off', !mem['localOut:siemreap'].sign[K].some((x) => x.id === 'cn1'));
  await ctx.close();
}
{
  const { ctx, page } = await open('evan');
  ok('Outreach Teams has Local outreach among its tools; Evangelism has it in its Calendar tab (Dec 2026)', await page.evaluate(() => !mmTabsFor_({ dept: 'Community Service', min: 'Evangelism' }).some((x) => x[0] === 'localout') && mmTabsFor_({ dept: 'Community Service', min: 'Evangelism' }).some((x) => x[0] === 'orsched') &&
    mmTabsFor_({ dept: 'Community Service', min: 'Outreach Teams' }).some((x) => x[0] === 'localout') && !mmTabsFor_({ dept: 'Community Service', min: 'Cafe' }).some((x) => x[0] === 'localout')));
  await page.evaluate(() => loOpen_()); await page.waitForSelector('#loNew', { timeout: 8000 });
  await page.click('#loNew'); await page.waitForSelector('#loForm');
  await page.fill('#loTitle', 'Games in the park'); await page.click('[data-lokind="games"]'); await page.waitForTimeout(150);
  await page.fill('#loPlace', 'Royal park'); await page.fill('#loDate', addD(today, 3)); await page.fill('#loFrom', '15:00'); await page.fill('#loTo', '17:00'); await page.fill('#loNeed', '4');
  await page.click('#loSave'); await page.waitForTimeout(900);
  const e2 = mem['localOut:siemreap'].events.find((e) => e.title === 'Games in the park');
  ok('Evangelism adds an outreach from the page', e2 && e2.kind === 'games' && e2.place === 'Royal park' && e2.need === 4 && e2.from === '15:00', JSON.stringify(e2));
  const k2 = e2.id + '|' + addD(today, 3);
  await page.waitForSelector('[data-logroup="' + k2 + '"]', { timeout: 8000 });
  await page.selectOption('[data-logroup="' + k2 + '"]', 'trip:tr1'); await page.waitForTimeout(900);
  ok('… and puts the team on it from the card', (mem['localOut:siemreap'].sign[k2] || []).some((x) => x.trip === 'tr1') && mem.candidates[0].portal.outreach.visits.some((v) => v.ministry === 'Games in the park'));
  await page.click('[data-loedit="' + e2.id + '"]'); await page.waitForSelector('#loDel');
  await page.click('#loDel'); await page.waitForTimeout(900);
  ok('… and deletes it', !mem['localOut:siemreap'].events.some((e) => e.id === e2.id));
  await ctx.close();
}
{
  const { ctx, page } = await open('evan', { small: true });
  await page.evaluate(() => loOpen_()); await page.waitForSelector('#loPage [data-loocc]', { timeout: 8000 });
  ok('the page fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await page.click('#loNew'); await page.waitForSelector('#loForm');
  ok('… and so does the form', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await ctx.close();
}
{
  const { ctx, page } = await open('sopheap', { km: true });
  await page.evaluate(() => loOpen_()); await page.waitForSelector('#loPage [data-loocc]', { timeout: 8000 });
  const txt = await main(page);
  ok('in Khmer the page is Khmer', !/going|Led by|I’ll go|Pick one and go|English corner\b(?! at)/.test(txt.replace('English corner at the night market', '')), txt.slice(0, 200).replace(/\n/g, ' | '));
  await ctx.close();
}
{
  const { ctx, page } = await open('sopheap');
  await page.evaluate(() => loOpen_()); await page.waitForSelector('#loPage', { timeout: 8000 });
  await page.waitForTimeout(300);
  ok('the Numbers tab adds them up: outreaches, people reached, salvations, invited', await page.evaluate(() => { S.lo.tab = 'nums'; S.lo.per = 'year'; render(); return true; }) &&
    /People reached/.test(await main(page)) && (await page.$eval('[data-lotot="reached"]', (e) => e.innerText)).indexOf('122') > -1 && (await page.$eval('[data-lotot="invited"]', (e) => e.innerText)).indexOf('45') > -1,
    await page.$eval('#loTotals', (e) => e.innerText).catch(() => ''));
  ok('… by ministry: Evangelism, Community Night and Sports', /Evangelism/.test(await page.$eval('#loByMin', (e) => e.innerText)) && /Sports/.test(await page.$eval('#loByMin', (e) => e.innerText)) && /Community Night/.test(await page.$eval('#loByMin', (e) => e.innerText)));
  await ctx.close();
}
{
  const { ctx, page } = await open('nita');
  await page.evaluate(() => { loOpen_(); }); await page.waitForSelector('#loTabs', { timeout: 8000 });
  await page.click('[data-lotab="nums"]'); await page.waitForSelector('#loLogNew');
  await page.click('#loLogNew'); await page.waitForSelector('#loLogForm');
  await page.fill('#lolTitle', 'Prayer walk'); await page.fill('[data-lolnum="pray"]', '14'); await page.fill('[data-lolnum="reached"]', '20');
  await page.click('#lolSave'); await page.waitForTimeout(900);
  const l2 = (mem['localOut:siemreap'].logs || []).find((x) => x.title === 'Prayer walk');
  ok('Nita logs an outreach of her ministry from the page', l2 && l2.nums.pray === 14 && l2.min === 'Community Service|Community Night', JSON.stringify(l2));
  await ctx.close();
}
await call('localOutSave', ['evan', '1234', 'siemreap', '', { title: 'Market prayer', kind: 'other', date: addD(today, -2), from: '09:00', to: '10:00' }]);
{
  const { ctx, page } = await open('evan');
  await page.evaluate(() => loOpen_()); await page.waitForSelector('#loPast', { timeout: 8000 });
  await page.evaluate(() => { document.getElementById('loPast').open = true; });
  const kp = await page.$eval('#loPast [data-lores]', (e) => e.getAttribute('data-lores'));
  await page.click('#loPast [data-lores]'); await page.waitForSelector('#loResForm');
  await page.fill('[data-lorf="reached"]', '18'); await page.fill('[data-lorf="salv"]', '1'); await page.click('#loResSave'); await page.waitForTimeout(900);
  const rp = mem['localOut:siemreap'].res[kp];
  ok('a past day with no numbers yet asks “How did it go?”, and they are saved from the page', rp && rp.reached === 18 && rp.salv === 1, JSON.stringify(rp));
  ok('… and the event with no ministry named counts for Evangelism', mem['localOut:siemreap'].events.find((e) => kp.indexOf(e.id) === 0).min === '');
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
