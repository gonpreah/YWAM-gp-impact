/* Outreach schedules and the ministries directory on the page (teams/36-outreach.js, portal.html), against the real api.js.
   Outreach Teams' Our tools has both; Today lists the teams coming without a schedule; a team opens on its days; a visit
   is made with a picker that says which ministries are free that day and time — greying out the closed and the full, and
   offering a ministry's own times; a weekly visit lands on its days, a closed day is left out with one tap, one day is
   taken out of it; publishing puts it on the team's portal (with its step ticked, and a calendar file) and the Teams
   Database card says so; the directory searches and edits; the Sports leader sees the visits on their Calendar; Khmer and
   a 320px phone don't break it. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('outreach-ui');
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
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });

/* the team comes in ~3 weeks, for 11 days; days counted on Cambodia's calendar */
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const wd = (iso) => new Date(iso + 'T00:00:00Z').getUTCDay();
/* the stay starts on a Monday ~3 weeks out, so its first Tuesday comes before its first Thursday whatever today is
   (from a Wednesday the first Thursday came first and the weekly series, started on the Tuesday, missed it) */
const plus = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const FROM = plus(day(20), (8 - new Date(day(20) + 'T00:00:00Z').getUTCDay()) % 7), TO = plus(FROM, 10);
const firstOf = (w) => { let d = FROM; while (wd(d) !== w) d = new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10); return d; };
const TUE = firstOf(2), THU = firstOf(4);
const nextThu = new Date(Date.parse(THU + 'T00:00:00Z') + 7 * 864e5).toISOString().slice(0, 10);

mem.staff = [
  mk({ id: 'st_s', name: 'Sok Outreach', username: 'sok', dept: 'Community Service', ministry: 'Outreach Teams', portalStaff: true }),
  mk({ id: 'st_h', name: 'Hana Host', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality' }),
  mk({ id: 'st_v', name: 'Vanna Sport', username: 'vanna', dept: 'Youth Education', ministry: 'Sports', leads: ['Youth Education|Sports'] }),
  mk({ id: 'st_d', name: 'Dara Cafe', username: 'dara', dept: 'Community Service', ministry: 'Cafe' }),
  { id: 'ap_1', kind: 'applicant', name: 'Lena Leader', username: 'lena', email: 'lena@example.org', phone: '+1 555 0100', messenger: 'whatsapp', country: 'United States',
    campus: 'siemreap', active: true, applicant: { type: 'team', school: '', candidateId: 'cand_1' }, pinSalt: 'ap_1', pinHash: H('2468', 'ap_1') }
];
mem.teamTrips = [{ id: 'ta_cand_1', candidateId: 'cand_1', campus: 'siemreap', name: 'Harbour Church', org: 'Harbour Church', country: 'United States', from: FROM, to: TO, size: 8, status: 'active', metrics: {}, reached: {} }];
mem.candidates = [{ id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Harbour Church', email: 'lena@example.org', staffId: 'ap_1', stage: 'practical', messenger: 'whatsapp',
  portal: { submittedAt: '2026-09-01T00:00:00Z', form: { answers: { teamName: 'Harbour Church', leaderName: 'Lena Leader', coLeaders: [{ name: 'Tom Co' }], size: 8, males: 3, females: 5, couples: 0,
    itinerary: [{ base: true, place: 'Siem Reap', from: FROM, to: TO }] } }, visa: { flightsConfirmed: true } } }];
mem['outreach:siemreap'] = { mins: {
  'Youth Education|Sports': { location: 'Base football field', about: '', contacts: [{ name: 'Vanna', phone: '012 345 678', note: 'Leader' }],
    slots: [{ id: 'os1', days: [2, 4], from: '15:00', to: '17:00', cap: 10 }], closed: [{ from: nextThu, to: nextThu, note: 'Tournament' }] },
  'Youth Education|YDC': { location: 'YDC centre', about: '', contacts: [], slots: [{ id: 'os2', days: [0, 1, 2, 3, 4, 5, 6], from: '08:00', to: '12:00', cap: 0 }], closed: [] }
}, scheds: {} };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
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
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh', acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(user + ' PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push(user + ' CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}
async function toTeams(page) {
  await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'ministry'; render(); window.scrollTo(0, 0); });
  await page.waitForTimeout(900);
}
const txt = async (page, sel) => ((await page.innerText(sel)) || '').replace(/\s+/g, ' ').trim();
const rowState = (page, key) => page.$eval('[data-orfmin="' + key + '"]', b => b.closest('.orPickRow').className.replace('orPickRow', '').trim().split(' ')[0]);

console.log('=== Outreach Teams: Today and Our tools ===');
let { ctx, page } = await open('sok');
await toTeams(page);
await page.waitForSelector('#orToday .orTrip', { timeout: 8000 });
ok('Today lists the team coming with no schedule', /Harbour Church/.test(await txt(page, '#orToday')) && /Schedule not made yet/.test(await txt(page, '#orToday')));
await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForSelector('#mmTools');
const tools = await page.$$eval('#mmTools .mmTool', b => b.map(x => x.getAttribute('data-mmtab')));
ok('Our tools has the schedules and the ministries directory', tools.indexOf('orsched') > -1 && tools.indexOf('ordir') > -1, tools.join(','));
await mmGo(page, 'orsched');
await page.waitForSelector('#orSched .orTrip');
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/list.png', fullPage: true });
ok('the schedules list the team, “Schedule not made yet”', await page.$eval('[data-ortrip="ta_cand_1"] .orSt', e => e.getAttribute('data-orst')) === 'none');
ok('… and say how many still need one', /1 teams coming have no schedule yet|1 team/.test(await txt(page, '#orNeed')));
await page.click('[data-ortrip="ta_cand_1"]');
await page.waitForSelector('#orTeam');
ok('a team opens on the week, like Google Calendar: seven days across, the hours down the side', !!(await page.$('#orWeek')) && (await page.$$('#orWeek .orWkCol')).length === 7 && (await page.$$('#orWeek .orWkHours span')).length >= 14);
ok('… the team’s days can be tapped, the days outside its stay are greyed', (await page.$$('#orWeek [data-orcolcan]')).length >= 1 && (await page.$$('#orWeek .orWkCol.out')).length + (await page.$$('#orWeek [data-orcolcan]')).length === 7);
await page.click('[data-orlook="list"]'); await page.waitForSelector('#orAgenda');
ok('… and List shows its days, one under another', (await page.$$('#orAgenda .orDay')).length === 11, (await page.$$('#orAgenda .orDay')).length);

console.log('\n=== a visit: which ministries are free ===');
await page.click('[data-oradd="' + TUE + '"]');
await page.waitForSelector('#orForm');
ok('the form opens on the day tapped', await page.inputValue('#orfDate') === TUE);
await page.fill('#orfFrom', '09:00'); await page.dispatchEvent('#orfFrom', 'change');
await page.fill('#orfTo', '10:00'); await page.dispatchEvent('#orfTo', 'change');
await page.waitForTimeout(200);
ok('at 9–10 on a Tuesday YDC is free', await rowState(page, 'Youth Education|YDC') === 'free');
ok('… Sports only hosts teams 3–5, and offers its time', await rowState(page, 'Youth Education|Sports') === 'nottime' && !!(await page.$('[data-orfslot="Youth Education|Sports|15:00|17:00"]')));
ok('… a ministry with no times set can still be picked', await rowState(page, 'Community Service|Cafe') === 'open' && !(await page.$eval('[data-orfmin="Community Service|Cafe"]', b => b.disabled)));
ok('… free ones are listed first', await page.$eval('#orPick .orPickRow', r => r.classList.contains('free')));
await page.click('[data-orfslot="Youth Education|Sports|15:00|17:00"]');
await page.waitForTimeout(200);
ok('tapping Sports’ time picks Sports at 3–5', await page.inputValue('#orfFrom') === '15:00' && await page.inputValue('#orfTo') === '17:00' && await rowState(page, 'Youth Education|Sports') === 'free' &&
  await page.$eval('[data-orfmin="Youth Education|Sports"]', b => b.getAttribute('aria-pressed')) === 'true');
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/form.png', fullPage: true });
ok('… with places left out of its 10', /8 of 10|10 of 10/.test(await txt(page, '[data-orfmin="Youth Education|Sports"]')), await txt(page, '[data-orfmin="Youth Education|Sports"]'));
/* repeat every week on Tuesday and Thursday */
await page.click('[data-orfreq="weekly"]'); await page.waitForSelector('[data-orfday="4"]');
await page.click('[data-orfday="4"]'); await page.waitForTimeout(200);
ok('a weekly visit says which days it falls on, and that the tournament Thursday is closed', /closed/.test(await txt(page, '#orConf')) && !!(await page.$('#orSkipBad')), await txt(page, '#orConf'));
await page.click('#orSkipBad'); await page.waitForTimeout(200);
ok('… one tap leaves the closed day out', !!(await page.$('[data-orunskip="' + nextThu + '"]')) && !(await page.$('#orSkipBad')));
await page.fill('#orfNote', 'Bring a ball');
await page.click('#orfSave');
await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 });
const sportsDays = await page.$$eval('#orAgenda .orDay', ds => ds.filter(d => /Sports/.test(d.textContent)).map(d => d.getAttribute('data-orday')));
ok('the visit lands on every Tuesday and Thursday of the stay but the closed one', sportsDays.length >= 2 && sportsDays.every(d => [2, 4].indexOf(new Date(d + 'T00:00:00Z').getUTCDay()) > -1) && sportsDays.indexOf(nextThu) < 0, sportsDays.join(','));
ok('… marked as repeating', !!(await page.$('#orAgenda .orRep')));
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/agenda.png', fullPage: true });
ok('the schedule is a draft', await page.$eval('#orPubBar .orSt', e => e.getAttribute('data-orst')) === 'draft');

console.log('\n=== full and closed are greyed out ===');
await page.click('[data-oradd="' + THU + '"]'); await page.waitForSelector('#orForm');
await page.fill('#orfFrom', '15:00'); await page.dispatchEvent('#orfFrom', 'change');
await page.fill('#orfTo', '17:00'); await page.dispatchEvent('#orfTo', 'change');
await page.waitForTimeout(200);
ok('a second group of 8 at Sports that Thursday: full (8 of 10 already booked), and not tappable', await rowState(page, 'Youth Education|Sports') === 'full' && await page.$eval('[data-orfmin="Youth Education|Sports"]', b => b.disabled));
await page.fill('#orfPeople', '2'); await page.dispatchEvent('#orfPeople', 'input'); await page.fill('#orfFind', 'spo'); await page.waitForTimeout(200);
ok('the search narrows the list', (await page.$$('#orPick .orPickRow')).length === 1);
await page.click('#orfCancel'); await page.waitForTimeout(300);
/* take one day out of the series */
await page.click('[data-orvisit$="|' + THU + '"]'); await page.waitForSelector('#orfDelDay');
await page.click('#orfDelDay');
await page.waitForFunction(t => !document.querySelector('[data-orday="' + t + '"] .orVisit'), THU, { timeout: 8000 });
ok('taking one day out leaves the rest of the series', !(await page.$('[data-orday="' + THU + '"] .orVisit')) && !!(await page.$('[data-orday="' + TUE + '"] .orVisit')));

console.log('\n=== publishing ===');
await page.click('#orPublish');
await page.waitForFunction(() => document.querySelector('#orPubBar .orSt') && document.querySelector('#orPubBar .orSt').getAttribute('data-orst') === 'pub', null, { timeout: 8000 });
ok('published: the bar says so and offers to take it down', !!(await page.$('#orUnpublish')) && !(await page.$('#orPublish')));
ok('the team’s application has it', mem.candidates[0].portal.outreach && mem.candidates[0].portal.outreach.visits.filter(v => !v.base).length === sportsDays.length - 1);
await page.click('#orBack'); await page.waitForSelector('#orSched');
ok('the list says Published', await page.$eval('[data-ortrip="ta_cand_1"] .orSt', e => e.getAttribute('data-orst')) === 'pub');
/* the Teams Database card */
await page.evaluate(() => { S.view = 'teamsdb'; S.teamTrips = {}; render(); });
await page.waitForSelector('[data-orschedgo="ta_cand_1"]', { timeout: 8000 });
{ const tx = await txt(page, '[data-orschedgo="ta_cand_1"]'); ok('the Teams Database card says the schedule is published', /Published/.test(tx), tx); }
await page.click('[data-orschedgo="ta_cand_1"]'); await page.waitForSelector('#orTeam');
ok('… and opens it', true);

console.log('\n=== the ministries directory ===');
await page.evaluate(() => { S.or.trip = ''; S.mmTab = 'ordir'; render(); });
await page.waitForSelector('#orDir');
ok('the ministries are listed, base and outside, each with its leader, place and contacts', /Vanna Sport/.test(await txt(page, '[data-ordir="Youth Education|Sports"]')) && /Base football field/.test(await txt(page, '[data-ordir="Youth Education|Sports"]')) &&
  !!(await page.$('[data-ordir="Youth Education|Sports"] a[href="tel:012345678"]')));
ok('… with when it can host a team', /Tue, Thu/.test(await txt(page, '[data-ordir="Youth Education|Sports"]')));
ok('… and what it does, from the ministry guide', !!(await page.$('[data-ordir="Youth Education|Sports"] .orDirFocus')));
await page.fill('#orDirFind', 'football'); await page.dispatchEvent('#orDirFind', 'input');
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/dir.png', fullPage: true });
ok('the search finds a place', await page.$$eval('#orDir .orDirCard', c => c.filter(x => !x.hidden).length) === 1);
await page.fill('#orDirFind', ''); await page.dispatchEvent('#orDirFind', 'input');
await page.click('[data-ordiredit="Community Service|Cafe"]'); await page.waitForSelector('#orDirForm');
await page.fill('#ordLoc', 'Pub Street');
await page.click('#ordAddC'); await page.fill('[data-ordc="0|name"]', 'Dara'); await page.dispatchEvent('[data-ordc="0|name"]', 'input');
await page.fill('[data-ordc="0|phone"]', '099 111 222'); await page.dispatchEvent('[data-ordc="0|phone"]', 'input');
await page.click('#ordAddS'); await page.click('[data-ords="0|5"]');
await page.click('#ordSave');
await page.waitForFunction(() => !document.getElementById('orDirForm'), null, { timeout: 8000 });
ok('a ministry’s place, contact and time are saved', /Pub Street/.test(await txt(page, '[data-ordir="Community Service|Cafe"]')) && /099 111 222/.test(await txt(page, '[data-ordir="Community Service|Cafe"]')) && /Fri/.test(await txt(page, '[data-ordir="Community Service|Cafe"]')));
await ctx.close();

console.log('\n=== the Sports leader’s Calendar; the Cafe reads but cannot edit ===');
({ ctx, page } = await open('vanna'));
const ev = await page.evaluate(([a, b]) => calAllEvents_(null, a, b).filter(e => e.cal === 'outreach').map(e => e.date + ' ' + e.title), [FROM, TO]);
ok('the Sports leader sees the team’s visits on their Calendar', ev.length === sportsDays.length - 1 && ev.every(x => /Harbour Church/.test(x)), ev.join(' | '));
await ctx.close();
({ ctx, page } = await open('dara'));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Cafe'; render(); });
const cafeEv = await page.evaluate(([a, b]) => calAllEvents_(null, a, b).filter(e => e.cal === 'outreach').length, [FROM, TO]);
ok('the Cafe has no visits booked, so none on its Calendar', cafeEv === 0);
await ctx.close();

console.log('\n=== the team’s portal ===');
{
  const pctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh', acceptDownloads: true });
  const pp = await pctx.newPage();
  pp.on('pageerror', e => errors.push('portal PAGEERROR ' + e.message));
  pp.on('dialog', d => d.accept());
  await pp.route('**fonts.g**', r => r.abort());
  await pp.addInitScript(() => localStorage.setItem('gp-portal', JSON.stringify({ user: 'lena', pin: '2468' })));
  await pp.goto(BASE + '/portal.html', { waitUntil: 'load' });
  await pp.waitForSelector('[data-step="outreach"]', { timeout: 15000 });
  ok('the team’s portal ticks “Your outreach schedule” — the schedule itself is in the team’s GP app now', await pp.$eval('[data-step="outreach"]', li => li.classList.contains('done')) && !(await pp.$('#outreachCard')) && !!(await pp.$('#goTeamApp')));
  await pp.click('#goTeamApp'); await pp.waitForSelector('#teamHero', { timeout: 15000 });
  await pp.click('#bottomNav [data-tab="tout"]'); await pp.waitForSelector('.toDay', { timeout: 8000 });
  const card = await txt(pp, '#main');
  ok('the team leader sees the published schedule in the app', /Base football field/.test(card) && /Bring a ball/.test(card), card.slice(0,300));
  if (process.env.OR_SHOTS) await pp.screenshot({ path: process.env.OR_SHOTS + '/portal.png', fullPage: true });
  ok('… day by day', (await pp.$$('.toVisit:not(.base)')).length === sportsDays.length - 1 && (await pp.$$('.toVisit.base')).length > 0);
  ok('… and never a contact', !/012 345 678/.test(await pp.content()));
  const [dl] = await Promise.all([pp.waitForEvent('download'), pp.click('#toIcs')]);
  const ics = fs.readFileSync(await dl.path(), 'utf8');
  ok('“Add to my calendar” gives a calendar file with each visit', /BEGIN:VCALENDAR/.test(ics) && (ics.match(/SUMMARY:.*Sports/g) || []).length === sportsDays.length - 1 && /SUMMARY:.*Lunch/.test(ics) && /TZID=Asia\/Phnom_Penh/.test(ics), ics.slice(0, 200));
  await pctx.close();
}

console.log('\n=== dates and team size: the team changes them, staff change them ===');
{
  const pctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const pp = await pctx.newPage();
  pp.on('pageerror', e => errors.push('portal PAGEERROR ' + e.message));
  pp.on('dialog', d => d.accept());
  await pp.route('**fonts.g**', r => r.abort());
  await pp.addInitScript(() => localStorage.setItem('gp-portal', JSON.stringify({ user: 'lena', pin: '2468' })));
  await pp.goto(BASE + '/portal.html', { waitUntil: 'load' });
  await pp.waitForSelector('#teamQuick', { timeout: 15000 });
  ok('the team sees its dates and size, leaders included, with one Change button', /8/.test(await txt(pp, '#tqSize')) && !!(await pp.$('#tqEdit')));
  await pp.click('#tqEdit'); await pp.waitForSelector('#tqSizeIn');
  await pp.fill('#tqSizeIn', '10'); await pp.fill('#tqMales', '4'); await pp.fill('#tqFemales', '5'); await pp.dispatchEvent('#tqFemales', 'input');
  ok('it says when the men and women don’t add up to the total', /add up to 9/.test(await txt(pp, '#tqCheck')));
  await pp.fill('#tqFemales', '6'); await pp.dispatchEvent('#tqFemales', 'input');
  await pp.fill('#tqTo', new Date(Date.parse(TO + 'T00:00:00Z') + 2 * 864e5).toISOString().slice(0, 10)); await pp.dispatchEvent('#tqTo', 'change');
  await pp.click('#tqSave');
  await pp.waitForSelector('#tqEdit', { timeout: 8000 });
  ok('saved: the card shows the new size and who changed it', /10/.test(await txt(pp, '#tqSize')) && /Last changed/.test(await txt(pp, '#tqLast')));
  const tr = mem.teamTrips.find(t => t.id === 'ta_cand_1');
  ok('… and the Teams Database follows (size and leaving day)', tr.size === 10 && tr.to > TO, tr.size + ' ' + tr.to);
  await pctx.close();
  /* staff, on the record's Trip tab */
  const sctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Asia/Phnom_Penh' });
  const sp = await sctx.newPage();
  sp.on('pageerror', e => errors.push('portal-staff PAGEERROR ' + e.message));
  sp.on('dialog', d => d.accept());
  await sp.route('**fonts.g**', r => r.abort());
  await sp.addInitScript(() => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sok', pin: '1234' })));
  await sp.goto(BASE + '/portal.html?open=cand_1', { waitUntil: 'load' });
  await sp.waitForSelector('[data-ptab="trip"]', { timeout: 15000 });
  await sp.click('[data-ptab="trip"]'); await sp.waitForSelector('#teamQuick');
  ok('staff see the same card on the record’s Trip tab, saying the team changed it last', /10/.test(await txt(sp, '#tqSize')) && /the team/.test(await txt(sp, '#tqLast')), await txt(sp, '#teamQuick'));
  await sp.click('#tqEdit'); await sp.waitForSelector('#tqSizeIn');
  await sp.fill('#tqSizeIn', '12'); await sp.fill('#tqMales', '5'); await sp.fill('#tqFemales', '7'); await sp.dispatchEvent('#tqFemales', 'input');
  await sp.click('#tqSave'); await sp.waitForSelector('#tqEdit', { timeout: 8000 });
  ok('staff save a new head count; the Teams Database follows', /12/.test(await txt(sp, '#tqSize')) && mem.teamTrips.find(t => t.id === 'ta_cand_1').size === 12);
  await sctx.close();
}

console.log('\n=== the team’s numbers, week by week, on its own dates ===');
{
  const c = mem.candidates[0]; c.stage = 'arrived';
  const tr = mem.teamTrips.find(t => t.id === 'ta_cand_1'); const savedFrom = tr.from, savedTo = tr.to;
  tr.from = day(-9); tr.to = day(4); c.portal.form.answers.itinerary[0].from = tr.from; c.portal.form.answers.itinerary[0].to = tr.to;
  /* the team enters them in its GP app now (test-team-app); staff on the record's Numbers tab, the same weeks */
  const pctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Asia/Phnom_Penh' });
  const pp = await pctx.newPage();
  pp.on('pageerror', e => errors.push('portal PAGEERROR ' + e.message));
  await pp.route('**fonts.g**', r => r.abort());
  await pp.addInitScript(() => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sok', pin: '1234' })));
  await pp.goto(BASE + '/portal.html?open=cand_1', { waitUntil: 'load' });
  await pp.waitForSelector('[data-ptab="numbers"]', { timeout: 15000 });
  await pp.click('[data-ptab="numbers"]');
  await pp.waitForSelector('#twWeeks_s', { timeout: 8000 });
  ok('the weeks follow the team’s dates: two weeks, week 1 open (last week, not in yet)', (await pp.$$('#twWeeks_s .twWeek')).length === 2 && await pp.$eval('.twWeek.open', w => w.getAttribute('data-twweek')) === '1', await pp.$eval('.twWeek.open', w => w.getAttribute('data-twweek')));
  const box = await pp.$('.twWeek.open [data-snum="People Served"]');
  await box.fill('25');
  await pp.click('.twWeek.open [data-twsave]');
  await pp.waitForFunction(() => /✓/.test((document.querySelector('[data-twweek="1"] .twSt') || {}).textContent || ''), null, { timeout: 8000 });
  ok('week 1 saved: marked in, and the visit so far adds it up', /25/.test(await txt(pp, '#twTotals_s')) && mem.teamTrips.find(t => t.id === 'ta_cand_1').metrics['People Served'] === 25);
  await pp.click('[data-twopen="s|2"]'); await pp.waitForSelector('.twWeek.open[data-twweek="2"]');
  ok('week 2 opens on a tap', !!(await pp.$('.twWeek.open [data-twsave="s|2"]')));
  await pctx.close();
  const tr2 = mem.teamTrips.find(t => t.id === 'ta_cand_1'), c2 = mem.candidates[0];   // the store was written since: find them again
  tr2.from = savedFrom; tr2.to = savedTo; c2.portal.form.answers.itinerary[0].from = savedFrom; c2.portal.form.answers.itinerary[0].to = savedTo;
}

console.log('\n=== SR Hospitality: the request says the leaders are counted ===');
({ ctx, page } = await open('hana'));
await page.evaluate(() => { S.view = 'hosp'; S.hospTab = 'req'; render(); });
await page.waitForSelector('[data-hospcount]', { timeout: 10000 });
const hc = await txt(page, '[data-hospreq="ta_cand_1"]');
ok('the team’s bed request: 12 people, leaders included, the leader and a co-leader named', /12 people, leaders included/.test(hc) && /The leader and a co-leader/.test(hc), hc);
await ctx.close();

console.log('\n=== the week: tap an empty time, drag a visit ===');
({ ctx, page } = await open('sok'));
await page.evaluate((d) => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = { trip: 'ta_cand_1', wk: d }; render(); }, (() => { const x = new Date(TUE + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x.toISOString().slice(0, 10); })());
await page.waitForSelector('#orWeek', { timeout: 8000 });
ok('the week shows the visits as blocks at their times', (await page.$$('#orWeek .orBlock')).length >= 1);
await page.$eval('#orWeek', e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(200);
const colTue = await page.$('[data-orcol="' + TUE + '"]');
const cb = await colTue.boundingBox();
const h0w = Number(await page.$eval('#orWeek', e => e.getAttribute('data-orh0')));
const yAt = (hhmm) => cb.y + ((Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3))) - h0w) / 60 * 48 + 4;
const freeY = await page.evaluate((x) => { const c = document.querySelector('[data-orcol="' + x.d + '"]'), r = c.getBoundingClientRect(); for (let y = r.top + 5; y < r.bottom - 5; y += 24) { const el = document.elementFromPoint(r.left + r.width / 2, y); if (el === c) return y; } return null; }, { d: TUE });
await page.mouse.click(cb.x + cb.width / 2, freeY); await page.waitForSelector('#orForm', { timeout: 5000 });
ok('tapping an empty time opens a new visit that day, at that time', (await page.$eval('#orfDate', e => e.value)) === TUE && /^\d\d:(00|30)$/.test(await page.$eval('#orfFrom', e => e.value)));
await page.click('[data-orfmin]:not([disabled])'); await page.waitForTimeout(150);
await page.click('#orfSave'); await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 }); await page.waitForTimeout(400);
await page.$eval('#orWeek', e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(200);
ok('… saved, it is a block in that day', !!(await page.$('[data-orcol="' + TUE + '"] [data-ordrag]')));
const one = await page.$('[data-orcol="' + TUE + '"] [data-ordrag]');
if (one) {
  const id = await one.getAttribute('data-ordrag');
  const before = await page.evaluate((i) => JSON.stringify(((S.or.data.scheds || {})['ta_cand_1'].items || []).filter(x => x.id === i)[0]), id);
  const bb = await one.boundingBox(), cols = await page.$$('[data-orcolcan]');
  const target = cols[cols.length - 1], tb = await target.boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + 6); await page.mouse.down(); await page.waitForTimeout(250);
  await page.mouse.move(tb.x + tb.width / 2, bb.y + 6 + 96, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(1200);
  const after = await page.evaluate((i) => JSON.stringify(((S.or.data.scheds || {})['ta_cand_1'].items || []).filter(x => x.id === i)[0]), id);
  const A = JSON.parse(after), B = JSON.parse(before);
  ok('holding a visit and dragging it moves it to that day, two hours later', A.date === await target.getAttribute('data-orcol') && (Number(A.from.slice(0, 2)) - Number(B.from.slice(0, 2))) === 2, before + ' → ' + after);
} else ok('a one-off visit to drag', false);
await ctx.close();

console.log('\n=== every week at the base, already on each team’s schedule (Dec 2026) ===');
({ ctx, page } = await open('sok'));
await page.evaluate((w) => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = { trip: 'ta_cand_1', wk: w }; render(); }, FROM);
await page.waitForSelector('#orWeek', { timeout: 8000 });
if (process.env.OR_SHOTS) { await page.$eval('#orWeek', e => e.scrollIntoView()); await page.screenshot({ path: process.env.OR_SHOTS + '/base.png' }); }
ok('the team’s week has breakfast, chores and lunch greyed on its weekdays', !!(await page.$('[data-orcol="' + TUE + '"] [data-orbase="rb_break"]')) && !!(await page.$('[data-orcol="' + TUE + '"] [data-orbase="rb_lunch"]')) &&
  !(await page.$('[data-orcol="' + TUE + '"] [data-orbase="rb_worship"]')) && !!(await page.$('[data-orcol="' + FROM + '"] [data-orbase="rb_worship"]')));
ok('… Thursday: Community Night and the late dinner', !!(await page.$('[data-orcol="' + THU + '"] [data-orbase="rb_cn"]')) && !!(await page.$('[data-orcol="' + THU + '"] [data-orbase="rb_dinnerthu"]')));
await page.click('[data-orlook="list"]'); await page.waitForSelector('#orAgenda');
ok('the list shows the day’s base times on one quiet line', /Breakfast/.test(await txt(page, '[data-orrhyday="' + TUE + '"]')) && /Lunch/.test(await txt(page, '[data-orrhyday="' + TUE + '"]')));
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orForm');
await page.fill('#orfFrom', '12:00'); await page.dispatchEvent('#orfFrom', 'change'); await page.fill('#orfTo', '13:00'); await page.dispatchEvent('#orfTo', 'change'); await page.waitForTimeout(200);
ok('a visit over lunch says so', /Lunch/.test(await txt(page, '#orRhyWarn')));
await page.fill('#orfFrom', '14:00'); await page.dispatchEvent('#orfFrom', 'change'); await page.fill('#orfTo', '15:00'); await page.dispatchEvent('#orfTo', 'change'); await page.waitForTimeout(200);
ok('… and one in the afternoon doesn’t', (await txt(page, '#orRhyWarn').catch(() => '')) === '');
await page.click('#orfCancel'); await page.click('#orBack'); await page.waitForSelector('#orRhythm');
await page.click('#orRhythm summary');
ok('the list of teams has the week at the base, in one place', /Breakfast/.test(await txt(page, '#orRhythm')) && /Community Night/.test(await txt(page, '#orRhythm')) && /Mon–Fri/.test(await txt(page, '#orRhythm')));
await page.click('#orRhyEdit'); await page.waitForSelector('#orRhyForm');
const iLunch = await page.$$eval('[data-orrhyf$="|name"]', ins => ins.findIndex(x => x.value === 'Lunch'));
await page.fill('[data-orrhyf="' + iLunch + '|from"]', '12:00'); await page.dispatchEvent('[data-orrhyf="' + iLunch + '|from"]', 'change');
await page.fill('[data-orrhyf="' + iLunch + '|to"]', '13:00'); await page.dispatchEvent('[data-orrhyf="' + iLunch + '|to"]', 'change');
await page.click('#orRhySave'); await page.waitForSelector('#orRhythm[open]', { timeout: 8000 });
ok('changing lunch to 12:00 is saved for every team', /12:00/.test(await txt(page, '[data-orrhy="rb_lunch"]')) && mem['outreach:siemreap'].rhythm.find(x => x.id === 'rb_lunch').from === '12:00');
ok('… and the published schedule follows', mem.candidates[0].portal.outreach.visits.some(v => v.base && v.ministry === 'Lunch' && v.from === '12:00'));
await ctx.close();

console.log('\n=== the list of ministries: base, outside, our own (Dec 2026) ===');
({ ctx, page } = await open('sok'));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'ordir'; S.or = {}; render(); });
await page.waitForSelector('#orDir .orDirCard', { timeout: 8000 });
const groupsOf = () => page.$$eval('#orDir .orDirDept', ss => ss.map(x => x.getAttribute('data-ordirdept') + ':' + [...x.querySelectorAll('.orDirCard .orDirTop b')].map(b => b.textContent.replace(/^\S+\s/, '')).join('/')));
let G = await groupsOf();
ok('the directory is the ministries teams go to — Base, then Outside — not the whole base', G[0] === 'base:Evangelism/Sports/Media/YDC/Cafe/Hospitality/Kitchen' && G[1] === 'outside:LTN/Ponlork Hope School/Sry Noi', G.join(' | '));
ok('… no Worship, no Finances, no schools of the base', !/Worship|Finances|GPDTS/.test(await txt(page, '#orDir')));
await page.fill('#orAddName_outside', 'Angkor Kids Home'); await page.dispatchEvent('#orAddName_outside', 'input');
await page.click('[data-oraddmin="outside"]');
await page.waitForFunction(() => [...document.querySelectorAll('#orDir [data-ordirdept="outside"] .orDirCard b')].some(b => /Angkor Kids Home/.test(b.textContent)), null, { timeout: 8000 });
const ownKey = await page.evaluate(() => S.or.data.list.find(x => x.name === 'Angkor Kids Home').key);
ok('a ministry of our own is added to Outside ministries', /^c\|om/.test(ownKey) && !(await page.inputValue('#orAddName_outside')));
await page.click('[data-ordiredit="' + ownKey + '"]'); await page.waitForSelector('#ordName');
await page.fill('#ordName', 'Angkor Kids'); await page.fill('#ordLoc', 'Road 6');
await page.click('#ordSave'); await page.waitForFunction(() => !document.getElementById('orDirForm'), null, { timeout: 8000 });
await page.waitForTimeout(300);
ok('… renamed with its place, in the same card', /Angkor Kids/.test(await txt(page, '[data-ordir="' + ownKey + '"]')) && /Road 6/.test(await txt(page, '[data-ordir="' + ownKey + '"]')) && !/Angkor Kids Home/.test(await txt(page, '#orDir')));
await page.click('[data-ordiredit="Skills Training|Hospitality"]'); await page.waitForSelector('#ordOff');
await page.click('#ordOff');
await page.waitForFunction(() => !document.querySelector('[data-ordir="Skills Training|Hospitality"]'), null, { timeout: 8000 });
ok('taking one off the list moves it to “Taken off the list”, with Put it back', !!(await page.$('#orDirOff [data-oron="Skills Training|Hospitality"]')));
await page.click('#orDirOff summary'); await page.click('[data-oron="Skills Training|Hospitality"]');
await page.waitForSelector('[data-ordir="Skills Training|Hospitality"]', { timeout: 8000 });
ok('… and it comes back', !(await page.$('#orDirOff')));
await page.evaluate(() => { S.mmTab = 'orsched'; S.or.trip = 'ta_cand_1'; S.or.look = 'list'; render(); });
await page.waitForSelector('#orAgenda', { timeout: 8000 });
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orPick');
ok('the visit picker offers the list, our own included', !!(await page.$('[data-orfmin="' + ownKey + '"]')) && !(await page.$('[data-orfmin="Youth Education|Worship"]')) && /Outside ministries/.test(await txt(page, '[data-orfmin="' + ownKey + '"]')));
await ctx.close();

console.log('\n=== 🗓️ Plan all teams: overlaps, overbooking, who is free ===');
const WED = plus(FROM, 2);
mem.teamTrips.push({ id: 'ta_b', campus: 'siemreap', name: 'Nelson DTS', org: 'YWAM Nelson', country: 'New Zealand', from: FROM, to: plus(FROM, 6), size: 6, status: 'active', metrics: {}, reached: {} },
  { id: 'ta_c', campus: 'siemreap', name: 'Dalat Team', org: 'YWAM Dalat', country: 'Vietnam', from: FROM, to: plus(FROM, 5), size: 4, status: 'active', metrics: {}, reached: {} });
const sch = mem['outreach:siemreap'].scheds;
sch.ta_b = { items: [{ id: 'ov_b1', min: 'Youth Education|Sports', date: TUE, from: '15:00', to: '17:00', freq: 'none', days: [], until: '', skip: [], people: 0, note: '' },
  { id: 'ov_b2', min: 'Youth Education|YDC', date: WED, from: '09:00', to: '11:00', freq: 'none', days: [], until: '', skip: [], people: 0, note: '' }], note: '', pub: null, changed: false };
sch.ta_c = { items: [{ id: 'ov_c1', min: 'Youth Education|YDC', date: WED, from: '10:00', to: '12:00', freq: 'none', days: [], until: '', skip: [], people: 0, note: '' }], note: '', pub: null, changed: false };
({ ctx, page } = await open('sok'));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = {}; render(); });
await page.waitForSelector('#orSched .orTrip', { timeout: 8000 });
ok('a team whose days clash shows a warning in the list', !!(await page.$('[data-ortrip="ta_b"] .orWarn')) && !!(await page.$('[data-ortrip="ta_c"] .orWarn')));
await page.evaluate((w) => { S.or.pwk = w; }, FROM);
await page.click('[data-orview="plan"]'); await page.waitForSelector('#orBoard');
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/plan.png', fullPage: true });
ok('the week lists every team here, each in its colour', (await page.$$('#orPlTeams .orTeamChip')).length === 3 && /Harbour Church/.test(await txt(page, '#orPlTeams')));
const cellCls = (k, d) => page.$eval('[data-orcell="' + k + '|' + d + '"]', b => b.closest('td').className);
ok('Sports on Tuesday is over its places (Harbour 8 + Nelson 6, room for 10)', /\bover\b/.test(await cellCls('Youth Education|Sports', TUE)) && /Harbour Church/.test(await txt(page, '[data-orcell="Youth Education|Sports|' + TUE + '"]')) && /Nelson DTS/.test(await txt(page, '[data-orcell="Youth Education|Sports|' + TUE + '"]')));
ok('YDC on Wednesday has two teams at once (no limit set)', /\bclash\b/.test(await cellCls('Youth Education|YDC', WED)));
ok('Sports on Monday: it doesn’t host that day', /\bnotday\b/.test(await cellCls('Youth Education|Sports', FROM)));
ok('the things to look at are listed on top', (await page.$$('#orPlIssues .orIssue.over')).length >= 1 && (await page.$$('#orPlIssues .orIssue.clash')).length >= 1 && /room for 10/.test(await txt(page, '#orPlIssues')), await txt(page, '#orPlIssues'));
await page.click('[data-orcell="Youth Education|Sports|' + TUE + '"]'); await page.waitForSelector('#orCellSheet');
ok('a tap on a day shows who is booked, when it hosts, and the teams here to book', (await page.$$('#orCellSheet [data-orplgo]')).length >= 2 && /Hosts teams/.test(await txt(page, '#orCellSheet')) && (await page.$$('#orCellSheet [data-orplbook]')).length === 3);
await page.click('[data-orplbook="ta_c"]'); await page.waitForSelector('#orForm', { timeout: 8000 });
ok('“Book a team here” opens that team’s new visit at that ministry, day and time', await page.evaluate(() => S.or.trip) === 'ta_c' && await page.inputValue('#orfDate') === TUE && await page.inputValue('#orfFrom') === '15:00' &&
  await page.$eval('[data-orfmin="Youth Education|Sports"]', b => b.getAttribute('aria-pressed')) === 'true');
ok('… and the picker says who else is there', /Also there:.*(Harbour Church|Nelson DTS)/.test(await txt(page, '[data-oralso="Youth Education|Sports"]')));
await page.click('#orfCancel'); await page.waitForTimeout(200);
ok('the way back says where it goes', /Plan all teams/.test(await txt(page, '#orBack')));
await page.click('#orBack'); await page.waitForSelector('#orBoard');
await page.click('[data-orfrday="' + TUE + '"]'); await page.waitForSelector('#orFrList');
await page.fill('#orFrFrom', '15:00'); await page.dispatchEvent('#orFrFrom', 'change'); await page.fill('#orFrTo', '17:00'); await page.dispatchEvent('#orFrTo', 'change'); await page.waitForTimeout(200);
ok('Who’s free? Tuesday 3–5: Sports is not (full), Evangelism is', !!(await page.$('.orFrNo [data-orfr="Youth Education|Sports"]')) && !(await page.$('.orFrNo [data-orfr="Leadership Development|Evangelism"]')) && !!(await page.$('#orFrList [data-orfr="Leadership Development|Evangelism"]')));
await page.click('#orPlIssues .orIssue.clash'); await page.waitForSelector('#orForm', { timeout: 8000 });
ok('a thing to look at opens that visit', /YDC/.test(await txt(page, '#orForm [aria-pressed="true"]')));
await ctx.close();
({ ctx, page } = await open('sok', { small: true }));
await page.evaluate((w) => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = { view: 'plan', pwk: w }; render(); }, FROM);
await page.waitForSelector('#orBoard', { timeout: 8000 });
ok('the planner fits a 320px phone (the board scrolls sideways in its own box)', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1) && await page.$eval('.orBoardWrap', e => e.scrollWidth > e.clientWidth));
await ctx.close();

console.log('\n=== something of our own, and LTN’s schools (Dec 2026) ===');
({ ctx, page } = await open('sok'));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = { trip: 'ta_cand_1', look: 'list' }; render(); });
await page.waitForSelector('#orAgenda', { timeout: 8000 });
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orForm');
ok('a new visit asks first: a ministry, or something else', !!(await page.$('[data-orfkind="min"]')) && !!(await page.$('[data-orfkind="own"]')));
await page.click('[data-orfkind="own"]'); await page.waitForSelector('#orOwn');
const presets = await page.$$eval('[data-orpreset]', es => es.map(e => e.textContent));
ok('something else offers ready-made ones (orientation, a base tour, hospitality & kitchen, mission & vision, pay housing)', ['Orientation', 'Base tour', 'Hospitality & kitchen orientation', 'Mission & vision', 'Pay housing'].every(x => presets.includes(x)), presets.join(' | '));
ok('… and no ministry list', !(await page.$('#orPick')));
await page.click('[data-orpreset="b|1"]'); await page.waitForTimeout(150);
if (process.env.OR_SHOTS) await page.$eval('#orForm', e => e.scrollIntoView({ block: 'start' })).then(() => page.screenshot({ path: process.env.OR_SHOTS + '/own-form.png' }));
ok('one tap fills the title and description, to change as wanted', (await page.inputValue('#orfTitle')) === 'Base tour' && /walk round the base/.test(await page.inputValue('#orfNote')));
await page.fill('#orfTitle', 'Base tour & welcome'); await page.fill('#orfPlace', 'Front gate');
await page.click('#orfSave'); await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 }); await page.waitForTimeout(300);
const own1 = await page.evaluate(() => ((S.or.data.scheds || {})['ta_cand_1'].items || []).filter(x => !x.min));
ok('it is saved as ours, with the words typed', own1.length === 1 && own1[0].title === 'Base tour & welcome' && own1[0].place === 'Front gate', JSON.stringify(own1));
ok('… and shows on the team’s day with ✨ and its place', /✨ Base tour & welcome/.test(await txt(page, '[data-orday="' + TUE + '"]')) && /Front gate/.test(await txt(page, '[data-orday="' + TUE + '"]')));
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orForm'); await page.click('[data-orfkind="own"]'); await page.waitForSelector('#orOwn');
ok('a title used before is offered next time', (await page.$$eval('[data-orpreset^="u|"]', es => es.map(e => e.textContent))).includes('Base tour & welcome'));
await page.click('#orfCancel');
/* LTN's schools in the directory */
await page.evaluate(() => { S.mmTab = 'ordir'; S.or.form = null; render(); });
await page.waitForSelector('[data-ordiredit="Community Service|LTN"]', { timeout: 8000 });
await page.click('[data-ordiredit="Community Service|LTN"]'); await page.waitForSelector('#ordAddSub');
await page.click('#ordAddSub'); await page.waitForSelector('[data-ordsb="0|name"]');
await page.fill('[data-ordsb="0|name"]', 'LTN School 1'); await page.fill('[data-ordsb="0|location"]', 'Village A');
await page.click('[data-ordsbd="0|0|' + wd(TUE) + '"]'); await page.waitForTimeout(120);
await page.fill('[data-ordsbt="0|0|from"]', '08:00'); await page.dispatchEvent('[data-ordsbt="0|0|from"]', 'change');
await page.fill('[data-ordsbt="0|0|to"]', '11:00'); await page.dispatchEvent('[data-ordsbt="0|0|to"]', 'change');
await page.click('#ordAddSub'); await page.waitForSelector('[data-ordsb="1|name"]');
await page.fill('[data-ordsb="1|name"]', 'LTN School 2');
await page.click('[data-ordsbd="1|0|' + wd(THU) + '"]'); await page.waitForTimeout(120);
await page.click('#ordSave'); await page.waitForFunction(() => !document.getElementById('orDirForm'), null, { timeout: 8000 }); await page.waitForTimeout(300);
const ltnCard = await txt(page, '[data-ordir="Community Service|LTN"]');
if (process.env.OR_SHOTS) await page.$eval('[data-ordir="Community Service|LTN"]', e => e.scrollIntoView({ block: 'start' })).then(() => page.screenshot({ path: process.env.OR_SHOTS + '/ltn-card.png' }));
ok('LTN gets its schools, each with its place and the days and times it runs', /LTN School 1/.test(ltnCard) && /Village A/.test(ltnCard) && /08:00|8:00/.test(ltnCard) && /LTN School 2/.test(ltnCard), ltnCard);
/* booking a team at one school */
await page.evaluate(() => { S.mmTab = 'orsched'; S.or.trip = 'ta_cand_1'; S.or.look = 'list'; render(); });
await page.waitForSelector('#orAgenda', { timeout: 8000 });
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orForm');
await page.fill('#orfFrom', '08:30'); await page.dispatchEvent('#orfFrom', 'change'); await page.fill('#orfTo', '10:30'); await page.dispatchEvent('#orfTo', 'change'); await page.waitForTimeout(150);
const ltnRows = await page.$$eval('[data-orfmin="Community Service|LTN"]', es => es.map(e => e.getAttribute('data-orfsub') + ':' + e.textContent));
ok('the visit picker has a row a school, each free or not at its own times', ltnRows.length === 2 && /LTN School 1/.test(ltnRows[0]) && /LTN School 2/.test(ltnRows[1]), ltnRows.join(' | '));
const r1 = await page.$('[data-orfmin="Community Service|LTN"]');
ok('… School 1 runs on Tuesday 8–11, so it is free then', !(await r1.isDisabled()));
await r1.click(); await page.waitForTimeout(150);
await page.click('#orfSave'); await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 }); await page.waitForTimeout(300);
ok('booked at that school: the day says so', /LTN · LTN School 1/.test(await txt(page, '[data-orday="' + TUE + '"]')) && /Village A/.test(await txt(page, '[data-orday="' + TUE + '"]')));
await ctx.close();

console.log('\n=== Khmer, and a 320px phone ===');
({ ctx, page } = await open('sok', { small: true, km: true }));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = { trip: 'ta_cand_1' }; render(); });
await page.waitForSelector('#orWeek', { timeout: 8000 });
ok('the week fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await page.click('[data-orlook="list"]'); await page.waitForSelector('#orAgenda', { timeout: 8000 });
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orForm');
ok('nothing wider than the phone (the agenda and the form)', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth));
await page.evaluate(() => { S.mmTab = 'ordir'; S.or.form = null; render(); });
await page.waitForSelector('#orDir');
ok('… nor the directory', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await ctx.close();

ok('no script errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
