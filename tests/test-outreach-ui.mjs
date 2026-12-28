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
/* The visit form is one step a screen (Dec 2026): before the test touches a field of the form, it moves the form to that field's step —
   by its own Steps row (#orFProg) — so each check below still reads as what it checks. */
const OR_STEP_OF = [
  [/^#orf(Date|End|From|To|AllDay|Until)\b|^\[data-orf(req|day)|^#or(Repeat|WhenLine|Conf|SkipBad|RhyWarn|FRuns)\b|^\[data-orunskip/, 'when'],
  [/^\[data-orf(min|kind|slot)|^#orf(Title|Place|Find)\b|^#or(Own|Sel|Duties|Pick|PickWork|SelRuns|MultiHint|DutyHint)\b|^\[data-or(preset|dutyn)/, 'what'],
  [/^#orf(Note|People|PeopleBox|Who|Del|DelDay|Save)\b|^\[data-orf(group|also)/, 'more'],
  [/^#orSheetFor\b|^\[data-orfteam/, 'team']];
async function orGoStep(page, sel) {
  const bare = sel.trim().replace(/^#or(Sheet|Form)\s+/, ''), hit = OR_STEP_OF.find(([re]) => re.test(bare)); if (!hit) return;
  const k = hit[1];
  const go = await page.evaluate(k => { const f = document.getElementById('orForm'), b = document.querySelector('#orFProg [data-orfstep="' + k + '"]');
    if (!f || !b || f.getAttribute('data-orfcur') === k) return false; b.click(); return true; }, k);
  if (go) await page.waitForFunction(k => { const f = document.getElementById('orForm'); return !f || f.getAttribute('data-orfcur') === k; }, k, { timeout: 5000 });
}
function orAutoStep(page) {
  ['click', 'fill', 'inputValue', '$eval', '$$eval', '$', '$$', 'dispatchEvent', 'waitForSelector', 'innerText'].forEach(m => {
    const orig = page[m].bind(page);
    page[m] = async (sel, ...rest) => { if (typeof sel === 'string') await orGoStep(page, sel); return orig(sel, ...rest); };
  });
  return page;
}
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh', acceptDownloads: true });
  const page = orAutoStep(await ctx.newPage());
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
/* a one-finger swipe on an element, as a phone sends it (touchstart, a few moves, touchend) */
const swipe = (page, sel, dx) => page.evaluate(([sel, dx]) => {
  const el = document.querySelector(sel); if (!el) return false;
  const r = el.getBoundingClientRect(), x0 = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 40);
  const T = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
  el.dispatchEvent(new TouchEvent('touchstart', { touches: [T(x0)], changedTouches: [T(x0)], bubbles: true, cancelable: true }));
  for (let i = 1; i <= 6; i++) el.dispatchEvent(new TouchEvent('touchmove', { touches: [T(x0 + dx * i / 6)], changedTouches: [T(x0 + dx * i / 6)], bubbles: true, cancelable: true }));
  el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [T(x0 + dx)], bubbles: true, cancelable: true }));
  return true;
}, [sel, dx]);
const rowState = (page, key) => page.$eval('[data-orfmin="' + key + '"]', b => b.className.replace('orTile', '').trim().split(' ')[0]);

console.log('=== Outreach Teams: Today and Our tools ===');
let { ctx, page } = await open('sok');
await toTeams(page);
await page.waitForSelector('[data-thteam="ta_cand_1"]', { timeout: 8000 });
ok('the Dashboard lists the team coming, its outreach schedule not started (82-teamhub.js)', /Harbour Church/.test(await txt(page, '[data-thteam="ta_cand_1"]')) && /○ Outreach schedule|! Outreach schedule|Not started yet/.test((await page.$eval('[data-thteam="ta_cand_1"]', e => e.textContent)).replace(/([○!])/g, '$1 ')));
await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForSelector('#mmTools');
const tools = await page.$$eval('#mmTools .mmTool', b => b.map(x => x.getAttribute('data-mmtab')));
ok('Our tools has the schedules and the ministries directory', tools.indexOf('orsched') > -1 && tools.indexOf('ordir') > -1, tools.join(','));
await mmGo(page, 'orsched');
await page.waitForSelector('#orCal', { timeout: 8000 });
ok('the calendar’s teams are a drop-down, shut until tapped, the teams shown as a key that wraps', !(await page.$('#orCalTeams')) && /1 of 1 shown/.test(await txt(page, '#orCalTeamsBtn')) && !!(await page.$('#orCalLegend .orLegend')));
await page.click('#orCalTeamsBtn'); await page.waitForSelector('#orCalTeams');
ok('Outreach schedules opens on the calendar, the team listed with its tick and “No schedule yet”', !!(await page.$('[data-orcalteam="ta_cand_1"] [data-orcaltick][aria-checked="true"]')) && await page.$eval('[data-orcalteam="ta_cand_1"] .orSt', e => e.getAttribute('data-orst')) === 'none');
await page.click('[data-orview="teams"]');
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
/* the list opens where the day is (Dec 2026, Andrew: "show it at where the line is currently. Not having to scroll down to see it") */
{ const keep = await page.evaluate(() => { const tr = orTrip_('ta_cand_1'), k = JSON.stringify({ from: tr.from, to: tr.to }); tr.from = orAddDays_(todayStr(), -12); tr.to = orAddDays_(todayStr(), 3);
    window.scrollTo(0, 0); delete OR_LIST_SEEN['ag:ta_cand_1']; render(); return k; });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => { const n = document.querySelector('#orAgenda .orDay.today [data-ornow]'); if (!n) return null; const e = n.getBoundingClientRect(); return { top: e.top, bottom: e.bottom, h: innerHeight, y: scrollY }; });
  ok('… today is marked with the Now line, and the List opens there, not at the stay’s first day', !!r && r.y > 200 && r.top > 0 && r.bottom < r.h, JSON.stringify(r));
  await page.evaluate(k => { const tr = orTrip_('ta_cand_1'), o = JSON.parse(k); tr.from = o.from; tr.to = o.to; window.scrollTo(0, 0); render(); }, keep); }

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
ok('… each tile says where it stands: YDC “Free”, Sports “Not at that time”', /Free/.test(await txt(page, '[data-orfmin="Youth Education|YDC"]')) && /Not at that time/.test(await txt(page, '[data-orfmin="Youth Education|Sports"]')));
ok('… and the form asks first what it is: base ministry chosen, filled with ✓', await page.$eval('[data-orfkind="base"]', b => b.classList.contains('on') && /✓/.test(b.textContent)) && !(await page.$eval('[data-orfkind="outside"]', b => b.classList.contains('on'))));
await page.click('[data-orfslot="Youth Education|Sports|15:00|17:00"]');
await page.waitForTimeout(200);
ok('tapping Sports’ time picks Sports at 3–5', await page.inputValue('#orfFrom') === '15:00' && await page.inputValue('#orfTo') === '17:00' && await rowState(page, 'Youth Education|Sports') === 'free' &&
  await page.$eval('[data-orfmin="Youth Education|Sports"]', b => b.getAttribute('aria-pressed')) === 'true');
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/form.png', fullPage: true });
ok('… with places left out of its 10', /8 of 10|10 of 10/.test(await txt(page, '[data-orfmin="Youth Education|Sports"]')), await txt(page, '[data-orfmin="Youth Education|Sports"]'));
/* Repeat, like Google Calendar: Does not repeat · Every day · Every weekday · Pick the days (Dec 2026, Andrew) */
ok('Repeat is always there, under the day and time, starting on Does not repeat', !!(await page.$('#orRepeat')) && await page.$eval('[data-orfreq="none"]', b => b.classList.contains('on')) &&
  !!(await page.$('[data-orfreq="weekdays"]')) && !(await page.$('[data-orfday]')));
await page.click('[data-orfreq="weekdays"]'); await page.waitForSelector('[data-orfday="1"]');
ok('… Every weekday ticks Monday to Friday, and the line says so', (await page.$$eval('[data-orfday].on', bs => bs.map(b => b.getAttribute('data-orfday')))).sort().join() === '1,2,3,4,5' &&
  /Every weekday/.test(await txt(page, '#orWhenLine')) && /until/.test(await txt(page, '#orWhenLine')), await txt(page, '#orWhenLine'));
if (process.env.OR_SHOTS) await page.$eval('#orRepeat', e => e.scrollIntoView({ block: 'center' })).then(() => page.screenshot({ path: process.env.OR_SHOTS + '/repeat.png' }));
await page.click('[data-orfday="5"]'); await page.waitForTimeout(150);
ok('… taking Friday off makes it Pick the days, Mon–Thu', await page.$eval('[data-orfreq="weekly"]', b => b.classList.contains('on')) && /Mon, Tue, Wed, Thu/.test(await txt(page, '#orWhenLine')), await txt(page, '#orWhenLine'));
await page.click('[data-orfreq="none"]'); await page.waitForTimeout(150);
ok('… Does not repeat puts it back to one day', !(await page.$('[data-orfday]')) && !(await page.$('#orfUntil')));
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
ok('a second group of 8 at Sports that Thursday: a base ministry is never “full” — it says 8 are booked and can still be picked', await rowState(page, 'Youth Education|Sports') === 'free' && !(await page.$eval('[data-orfmin="Youth Education|Sports"]', b => b.disabled)) && /8 already booked/.test(await txt(page, '[data-orfmin="Youth Education|Sports"]')), await txt(page, '[data-orfmin="Youth Education|Sports"]'));
await page.fill('#orfPeople', '2'); await page.dispatchEvent('#orfPeople', 'input'); await page.fill('#orfFind', 'spo'); await page.waitForTimeout(200);
ok('the search narrows the list', (await page.$$('#orPick .orTile')).length === 1);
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
  /* … with a finger too: the week's one-finger slide (orPan_) stands aside while a held visit is moved */
  { const cdp = await page.context().newCDPSession(page);
    const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 2 }] });
    const blk = await page.$('[data-ordrag="' + id + '"]'); await blk.scrollIntoViewIfNeeded(); const b2 = await blk.boundingBox();
    const cols2 = await page.$$('[data-orcolcan]'), back = cols2[cols2.length - 2], kb = await back.boundingBox();
    const sx = await page.$eval('#orWkBox', b => [b.scrollLeft, b.scrollTop]);
    await T('touchStart', b2.x + b2.width / 2, b2.y + 6); await page.waitForTimeout(500);
    for (let i = 1; i <= 8; i++) { await T('touchMove', b2.x + b2.width / 2 + (kb.x + kb.width / 2 - b2.x - b2.width / 2) * i / 8, b2.y + 6); await page.waitForTimeout(20); }
    await T('touchEnd'); await page.waitForTimeout(1200);
    const C = JSON.parse(await page.evaluate((i) => JSON.stringify(((S.or.data.scheds || {})['ta_cand_1'].items || []).filter(x => x.id === i)[0]), id));
    ok('… and holding one with a finger moves it too, the week staying put under it', C.date === await back.getAttribute('data-orcol') && C.from === A.from, JSON.stringify([C.date, C.from, sx]));
    await cdp.detach(); }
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
await page.click('#orfCancel'); await page.click('#orBack'); await page.click('[data-orview="teams"]'); await page.waitForSelector('#orRhythm');
await page.click('#orRhythm summary');
ok('the list of teams has the week at the base, in one place', /Breakfast/.test(await txt(page, '#orRhythm')) && /Community Night/.test(await txt(page, '#orRhythm')) && /Mon–Fri/.test(await txt(page, '#orRhythm')));
await page.click('#orRhyEdit'); await page.waitForSelector('#orRhyForm');
if (process.env.OR_SHOTS) await page.$eval('#orRhyForm', e => e.scrollIntoView({ block: 'start' })).then(() => page.screenshot({ path: process.env.OR_SHOTS + '/rhythm-form.png' }));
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
const groupsOf = () => page.$$eval('#orDir .orDirDept', ss => ss.map(x => x.getAttribute('data-ordirdept') + ':' + [...x.querySelectorAll('.orDirCard .orDirName b')].map(b => b.textContent).join('/')));
let G = await groupsOf();
ok('the directory is the ministries teams go to — Base (its own, then Work duties), then Outside — not the whole base', G[0] === 'base:Evangelism/Sports/YDC/Media/Cafe/Hospitality/Kitchen' && G[1] === 'outside:LTN/Ponlork Hope School/Sry Noi', G.join(' | '));
ok('… Media, Cafe, Hospitality and Kitchen are under Work duties', (await page.$$eval('#orDirWork .orDirName b', bs => bs.map(b => b.textContent).join('/'))) === 'Media/Cafe/Hospitality/Kitchen');
ok('… two tabs, Base open (filled, ✓) and Outside hidden until tapped', await page.$eval('[data-ordirg="base"]', b => b.classList.contains('on') && /✓/.test(b.textContent)) && await page.$eval('[data-ordirdept="outside"]', s => s.hidden));
await page.click('[data-ordirg="outside"]'); await page.waitForTimeout(150);
ok('… a tap on Outside shows it, marked', await page.$eval('[data-ordirg="outside"]', b => b.classList.contains('on')) && !(await page.$eval('[data-ordirdept="outside"]', s => s.hidden)) && await page.$eval('[data-ordirdept="base"]', s => s.hidden));
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/dir2.png', fullPage: true });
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
await page.click('[data-ordirg="base"]'); await page.waitForTimeout(150);
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/dir3.png', fullPage: true });
await page.click('[data-ordiredit="Skills Training|Hospitality"]'); await page.waitForSelector('#ordOff');
ok('Hospitality’s form says it is a base ministry and one of the Work duties', await page.$eval('[data-ordgroup="base"]', b => b.classList.contains('on')) && await page.$eval('#ordWork', b => b.classList.contains('on')));
if (process.env.OR_SHOTS) await page.$eval('#orDirForm', e => e.scrollIntoView({ block: 'start' })).then(() => page.screenshot({ path: process.env.OR_SHOTS + '/dir-form.png' }));
await page.click('#ordOff');
await page.waitForFunction(() => !document.querySelector('[data-ordir="Skills Training|Hospitality"]'), null, { timeout: 8000 });
ok('taking one off the list moves it to “Taken off the list”, with Put it back', !!(await page.$('#orDirOff [data-oron="Skills Training|Hospitality"]')));
await page.click('#orDirOff summary'); await page.click('[data-oron="Skills Training|Hospitality"]');
await page.waitForSelector('[data-ordir="Skills Training|Hospitality"]', { timeout: 8000 });
ok('… and it comes back', !(await page.$('#orDirOff')));
await page.evaluate(() => { S.mmTab = 'orsched'; S.or.trip = 'ta_cand_1'; S.or.look = 'list'; render(); });
await page.waitForSelector('#orAgenda', { timeout: 8000 });
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orPick');
ok('the visit picker offers the base list, not our own outside one until Outside is chosen', !(await page.$('[data-orfmin="' + ownKey + '"]')) && !(await page.$('[data-orfmin="Youth Education|Worship"]')) && /work duties/i.test(await txt(page, '#orPickWork')));
await page.click('[data-orfkind="outside"]'); await page.waitForSelector('[data-orfmin="' + ownKey + '"]');
ok('… Outside chosen: our own is there, and the choice shows filled with ✓', /Angkor Kids/.test(await txt(page, '[data-orfmin="' + ownKey + '"]')) && await page.$eval('[data-orfkind="outside"]', b => b.classList.contains('on') && /✓/.test(b.textContent)));
await page.click('[data-orfmin="' + ownKey + '"]'); await page.waitForTimeout(150);
ok('… a tap on a tile: it fills with ✓ Chosen, and the line above says what is chosen', /Chosen/.test(await txt(page, '[data-orfmin="' + ownKey + '"]')) && /Chosen:.*Angkor Kids/.test(await txt(page, '#orSel')));
await page.click('[data-orfkind="base"]'); await page.waitForTimeout(150);
ok('… back to Base: the outside choice is let go', !/Angkor Kids/.test(await txt(page, '#orSel')));
/* Work duties, several at once, each with its own number (Dec 2026, Andrew) */
const KIT = 'Skills Training|Culinary', CAFE = 'Skills Training|Hospitality', MEDIA = 'Youth Education|GP Media';
ok('a new visit says several work duties can be picked at once', /more than one/i.test(await txt(page, '#orDutyHint')));
await page.click('[data-orfmin="' + KIT + '"]'); await page.waitForTimeout(120);
ok('… one duty: chosen as before, no per-duty numbers, “How many going” still there', !(await page.$('#orDuties')) && !(await page.$eval('#orfPeopleBox', e => e.hidden)) && await page.$eval('[data-orfmin="' + KIT + '"]', b => b.getAttribute('aria-pressed')) === 'true');
await page.click('[data-orfmin="' + CAFE + '"]'); await page.waitForTimeout(120);
ok('… a second duty: both stay chosen, a number box for each, and the single “How many going” steps aside',
  (await page.$$('[data-ordutyn]')).length === 2 && await page.$eval('[data-orfmin="' + KIT + '"]', b => b.getAttribute('aria-pressed')) === 'true' && await page.$eval('[data-orfmin="' + CAFE + '"]', b => b.getAttribute('aria-pressed')) === 'true' && await page.$eval('#orfPeopleBox', e => e.hidden) && /Kitchen.*Hospitality|Hospitality.*Kitchen/.test(await txt(page, '#orSel')), await txt(page, '#orSel'));
ok('… and any ministry can be picked with others too (Andrew: "be able to select more than one")', /more than one/i.test(await txt(page, '#orMultiHint')));
await page.click('[data-orfmin="Youth Education|Sports"]'); await page.waitForTimeout(120);
ok('… a ministry that is not a duty joins them: three places, a box each, said as places', (await page.$$('[data-ordutyn]')).length === 3 && /Sports/.test(await txt(page, '#orSel')) && /3 places/.test(await txt(page, '#orSel')) && /each\?/i.test(await txt(page, '#orDuties')), await txt(page, '#orSel'));
await page.click('[data-orfmin="Youth Education|Sports"]'); await page.waitForTimeout(120);
ok('… tapped again it comes back out', (await page.$$('[data-ordutyn]')).length === 2 && !/Sports/.test(await txt(page, '#orSel')));
await page.click('[data-orfmin="' + MEDIA + '"]'); await page.waitForTimeout(80);
const nDuties = (await page.$$('[data-ordutyn]')).length;
await page.click('[data-orfmin="' + MEDIA + '"]'); await page.waitForTimeout(120);
ok('… three duties, then a tap again takes one back out', nDuties === 3 && (await page.$$('[data-ordutyn]')).length === 2, String(nDuties));
await page.fill('[data-ordutyn="' + KIT + '"]', '4'); await page.fill('[data-ordutyn="' + CAFE + '"]', '2');
const before = (mem['outreach:siemreap'].scheds.ta_cand_1.items || []).length;
await page.click('#orfSave');
await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 });
const dIt = mem['outreach:siemreap'].scheds.ta_cand_1.items || [];
const kIt = dIt.find(x => x.min === KIT && x.date === TUE), cIt = dIt.find(x => x.min === CAFE && x.date === TUE);
ok('Save adds one visit a duty, at the same day and time, each with its own number', dIt.length === before + 2 && kIt && cIt && kIt.people === 4 && cIt.people === 2 && kIt.from === cIt.from && kIt.to === cIt.to && kIt.id !== cIt.id, JSON.stringify(dIt.slice(-2)));
await page.click('[data-orvisit^="' + kIt.id + '"]'); await page.waitForSelector('#orForm');
await page.click('[data-orfmin="' + CAFE + '"]'); await page.waitForTimeout(120);
ok('… opened again, a duty visit is one visit: a tap swaps the duty, no multi-pick', !(await page.$('#orDuties')) && !(await page.$('#orDutyHint')) && /Hospitality/.test(await txt(page, '#orSel')) && !/Kitchen/.test(await txt(page, '#orSel')));
await page.click('#orfCancel');
/* two ministries at once: one visit each, at the same day and time */
await page.click('[data-oradd="' + THU + '"]'); await page.waitForSelector('#orPick');
await page.click('[data-orfmin="Youth Education|Sports"]'); await page.waitForTimeout(80);
await page.click('[data-orfmin="Youth Education|YDC"]'); await page.waitForTimeout(80);
ok('two ministries picked on a new visit: both chosen, “whole team” in each box', (await page.$$('[data-ordutyn]')).length === 2 && await page.$eval('[data-ordutyn="Youth Education|YDC"]', e => /team/i.test(e.placeholder)));
const b2 = (mem['outreach:siemreap'].scheds.ta_cand_1.items || []).length;
await page.click('#orfSave');
await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 });
const m2 = mem['outreach:siemreap'].scheds.ta_cand_1.items || [];
const sp = m2.find(x => x.min === 'Youth Education|Sports' && x.date === THU), yd = m2.find(x => x.min === 'Youth Education|YDC' && x.date === THU);
ok('… Save makes one visit for each, at the same time', m2.length === b2 + 2 && sp && yd && sp.from === yd.from && sp.id !== yd.id, JSON.stringify(m2.slice(-2)));
await ctx.close();

console.log('\n=== 🗓️ Plan all teams: overlaps, overbooking, who is free ===');
const WED = plus(FROM, 2);
mem.teamTrips.push({ id: 'ta_b', campus: 'siemreap', name: 'Nelson DTS', org: 'YWAM Nelson', country: 'New Zealand', from: FROM, to: plus(FROM, 6), size: 6, status: 'active', metrics: {}, reached: {} },
  { id: 'ta_c', campus: 'siemreap', name: 'Dalat Team', org: 'YWAM Dalat', country: 'Vietnam', from: FROM, to: plus(FROM, 5), size: 4, status: 'active', metrics: {}, reached: {} });
const sch = mem['outreach:siemreap'].scheds;
/* LTN is an outside ministry: there overbooking and two teams at once matter; at Sports and YDC (on the base) they don't */
mem['outreach:siemreap'].mins['Community Service|LTN'] = { location: 'LTN', about: '', contacts: [], slots: [{ id: 'os3', days: [0, 1, 2, 3, 4, 5, 6], from: '08:00', to: '12:00', cap: 10 }], closed: [], subs: [] };
const V = (id, min, date, from, to, people) => ({ id, min, date, from, to, freq: 'none', days: [], until: '', skip: [], people: people || 0, note: '' });
sch.ta_b = { items: [V('ov_b1', 'Youth Education|Sports', TUE, '15:00', '17:00'), V('ov_b2', 'Youth Education|YDC', WED, '09:00', '11:00'),
  V('ov_b3', 'Community Service|LTN', TUE, '09:00', '11:00', 6), V('ov_b4', 'Community Service|LTN', THU, '09:00', '10:00', 2)], note: '', pub: null, changed: false };
sch.ta_c = { items: [V('ov_c1', 'Youth Education|YDC', WED, '10:00', '12:00'), V('ov_c2', 'Community Service|LTN', TUE, '10:00', '11:00', 6), V('ov_c3', 'Community Service|LTN', THU, '09:30', '10:00', 2)], note: '', pub: null, changed: false };
({ ctx, page } = await open('sok'));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = { view: 'teams' }; render(); });
await page.waitForSelector('#orSched .orTrip', { timeout: 8000 });
ok('a team whose days clash at an outside ministry shows a warning in the list', !!(await page.$('[data-ortrip="ta_b"] .orWarn')) && !!(await page.$('[data-ortrip="ta_c"] .orWarn')));
/* 🗓️ the calendar: every team at once, each with a tick (Dec 2026, Andrew: "like Google Calendar … check box them") */
await page.evaluate(() => { try { localStorage.removeItem('gp-or-hide'); } catch (e) {} });
await page.click('[data-orview="cal"]'); await page.waitForSelector('#orCal');
if (!(await page.$('#orCalTeams'))) { await page.click('#orCalTeamsBtn'); await page.waitForSelector('#orCalTeams'); }
ok('the calendar lists the three teams coming, each with a tick', (await page.$$('#orCalTeams [data-orcaltick]')).length === 3 && /3 of 3 shown/.test(await txt(page, '#orCalCount')));
await page.evaluate(w => { S.or.cmon = w.slice(0, 7); S.or.cday = w; render(); }, WED); await page.waitForSelector('#orCalSel[data-orcalsel="' + WED + '"]');
ok('a day shows each team here as a line in its colour', (await page.$$('[data-orcalday="' + WED + '"] .orCalLanes i:not(.no)')).length === 3);
ok('… and the day picked lists both visits at YDC, the drafts marked', (await page.$$('#orCalSel .orCalItem')).length === 2 && /Nelson DTS/.test(await txt(page, '#orCalSel')) && /Dalat Team/.test(await txt(page, '#orCalSel')) && (await page.$$('#orCalSel .orDraftTag')).length === 2);
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/calendar.png', fullPage: true });
await page.click('[data-orcaltick="ta_c"]'); await page.waitForTimeout(200);
ok('untick a team: off the calendar, still in the list, and kept on this phone', (await page.$$('#orCalSel .orCalItem')).length === 1 && !!(await page.$('[data-orcalteam="ta_c"].off')) && /ta_c/.test(await page.evaluate(() => localStorage.getItem('gp-or-hide'))));
await page.click('#orCalAll'); await page.waitForTimeout(200);
ok('Show all brings it back', (await page.$$('#orCalSel .orCalItem')).length === 2);
if (process.env.OR_SHOTS) { await page.$eval('#orCal', e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(300); await page.screenshot({ path: process.env.OR_SHOTS + '/teams-drop.png' }); }
await page.click('#orCalTeamsDone'); await page.waitForTimeout(150);
if (process.env.OR_SHOTS) { await page.$eval('#orCal', e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(300); await page.screenshot({ path: process.env.OR_SHOTS + '/teams-closed.png' }); }
ok('Done shuts the drop-down; the key under it names the three teams', !(await page.$('#orCalTeams')) && (await page.$$('#orCalLegend .orLegend')).length === 3);
await page.click('#orCalSel [data-orcalgo^="ta_c|"]'); await page.waitForSelector('#orForm', { timeout: 8000 });
ok('a tap on a visit opens it in that team’s schedule', await page.evaluate(() => S.or.trip) === 'ta_c' && /YDC/.test(await txt(page, '#orForm [aria-pressed="true"]')));
ok('… in a sheet over the calendar, the calendar still there behind it, the team named on top', !!(await page.$('#orSheet #orForm')) && !!(await page.$('#orCal')) && !!(await page.$('#orSheetScrim')) && /Dalat Team/.test(await txt(page, '.orSheetHead')));
ok('… and it can be added to another team here that day too', !!(await page.$('#orSheet [data-orfalso="ta_b"]')));
await page.click('#orfCancel'); await page.waitForFunction(() => !document.getElementById('orSheet'), null, { timeout: 8000 });
ok('Cancel goes back to the calendar as it was', !!(await page.$('#orCalSel')) && await page.evaluate(() => S.or.trip) === '' && !(await page.$('#orTeam')));
await page.click('#orCalSel [data-orcalgo^="ta_c|"]'); await page.waitForSelector('#orSheet');
await page.click('#orSheetScrim', { position: { x: 10, y: 10 } }); await page.waitForFunction(() => !document.getElementById('orSheet'), null, { timeout: 8000 });
ok('… and so does a tap on the calendar behind the sheet', !!(await page.$('#orCal')));
/* a visit added for two teams at once, from the calendar */
await page.click('[data-orcaladd="' + WED + '"]'); await page.waitForSelector('#orSheet #orForm');
ok('＋ Add a visit this day: asks which team, with the teams here that day', (await page.$$('#orSheetFor [data-orfteam]')).length === 3);
/* one step a screen (Dec 2026, Andrew: "a step by step thing … first for what team, and then rest of the info … make it clear") */
ok('… step 1 of 4 is the team, alone on the screen: no ministries, no times yet', await page.evaluate(() => document.getElementById('orForm').getAttribute('data-orfcur')) === 'team' && /Step 1 of 4/.test(await page.evaluate(() => document.getElementById('orFTitle').textContent)) &&
  !(await page.evaluate(() => !!(document.querySelector('[data-orfmin]') || document.getElementById('orfFrom')))) && (await page.evaluate(() => document.querySelectorAll('#orFProg [data-orfstep]').length)) === 4);
ok('… on top, what is being put in so far: the team, what (not chosen yet), when', await page.evaluate(() => { const t = document.getElementById('orFSum').textContent; return /You are adding/.test(t) && /not chosen yet/i.test(t) && !!document.querySelector('#orFSum [data-orfstep="when"]'); }));
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/step1-team.png' });
ok('… nothing on the sheet goes off the side of the phone', await page.evaluate(() => { const sh = document.getElementById('orSheet'); return sh.scrollWidth <= sh.clientWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1; }));
await page.evaluate(() => document.querySelector('[data-orfteam="ta_c"]').click()); await page.waitForTimeout(200);
ok('… a team picked: the sheet is for it, and it goes on to step 2, what they are doing', await page.evaluate(() => S.or.trip) === 'ta_c' && /Dalat Team/.test(await txt(page, '.orSheetHead')) &&
  await page.evaluate(() => document.getElementById('orForm').getAttribute('data-orfcur')) === 'what' && /Dalat Team/.test(await page.evaluate(() => document.getElementById('orFSum').textContent)));
await page.evaluate(() => document.getElementById('orfNext').click()); await page.waitForTimeout(200);
ok('… Next with nothing chosen says so, and stays on the step', await page.evaluate(() => document.getElementById('orForm').getAttribute('data-orfcur')) === 'what');
ok('… a new visit has no Save until its last step — Next, and Back', !(await page.evaluate(() => !!document.getElementById('orfSave'))) && await page.evaluate(() => !!document.getElementById('orfBack')));
await page.evaluate(() => document.getElementById('orfBack').click()); await page.waitForTimeout(150);
ok('… Back goes to the team again', await page.evaluate(() => document.getElementById('orForm').getAttribute('data-orfcur')) === 'team');
await page.evaluate(() => document.querySelector('[data-orfteam="ta_c"]').click()); await page.waitForTimeout(150);
await page.click('[data-orfkind="own"]'); await page.waitForSelector('#orfTitle');
await page.fill('#orfTitle', 'Prayer walk'); await page.dispatchEvent('#orfTitle', 'input');
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/step2-what.png' });
await page.fill('#orfFrom', '16:00'); await page.dispatchEvent('#orfFrom', 'change'); await page.fill('#orfTo', '17:00'); await page.dispatchEvent('#orfTo', 'change');
if (process.env.OR_SHOTS){ await page.evaluate(() => { document.getElementById('orSheet').scrollTop = 0; }); await page.screenshot({ path: process.env.OR_SHOTS + '/step3-when.png' }); }
await page.click('[data-orfalso="ta_b"]'); await page.waitForTimeout(150);
if (process.env.OR_SHOTS){ await page.evaluate(() => { document.getElementById('orSheet').scrollTop = 0; }); await page.screenshot({ path: process.env.OR_SHOTS + '/step4-more.png' }); }
await page.click('#orfSave'); await page.waitForFunction(() => !document.getElementById('orSheet'), null, { timeout: 8000 }); await page.waitForTimeout(300);
const pw = ['ta_b', 'ta_c'].map(id => (mem['outreach:siemreap'].scheds[id].items || []).filter(x => x.title === 'Prayer walk' && x.date === WED).length);
ok('… saved for both teams, each its own copy, and back on the calendar', pw[0] === 1 && pw[1] === 1 && !!(await page.$('#orCalSel')), pw.join(','));
/* the team page: ‹ a drop-down of every team › (Dec 2026, Andrew: "instead of the sliding thing … a drop down") */
await page.click('#orCalTeamsBtn'); await page.waitForSelector('#orCalTeams');
await page.click('#orCalTeams [data-ortrip="ta_c"]'); await page.waitForSelector('#orTeam');
ok('a team’s page picks the team from a drop-down of every team, the open one chosen', (await page.$$('#orTeamPick option')).length === 3 && await page.$eval('#orTeamPick', s => s.value) === 'ta_c' && !(await page.$('#orTeamBar')) && !(await page.$('#orSwipeHint')));
const nextTeam = await page.$eval('#orTeamPrev', b => b.getAttribute('data-orteamto'));
await page.click('#orTeamPrev'); await page.waitForTimeout(200);
ok('‹ goes to the team before', !!nextTeam && await page.evaluate(() => S.or.trip) === nextTeam);
await page.evaluate(w => { S.or.wk = orMonday_(w); render(); }, WED);
await page.selectOption('#orTeamPick', 'ta_b'); await page.waitForTimeout(200);
ok('… and the drop-down goes to any team, the same week kept', await page.evaluate(() => S.or.trip) === 'ta_b' && /Nelson DTS/.test(await txt(page, '#orTeam .orHead')) && await page.evaluate(w => S.or.wk === orMonday_(w), WED));
/* no more swiping between teams (Dec 2026, Andrew: "it's like not really working half the time") */
await page.click('[data-orlook="week"]').catch(() => {}); await page.waitForSelector('#orWkBox');
await swipe(page, '#orTeam .orHead', -160); await page.waitForTimeout(350);
ok('a sideways swipe on a team’s page no longer changes the team', await page.evaluate(() => S.or.trip) === 'ta_b');
/* zoom (Dec 2026, Andrew: "zoom out and see the whole week … just in one screen view, but also zooming in … a max") */
{ const box = () => page.$eval('#orWkBox', b => ({ w: b.scrollWidth, cw: b.clientWidth, h: b.scrollHeight, z: getComputedStyle(b).getPropertyValue('--orz').trim() }));
  const b1 = await box();
  ok('the week has − / ⤢ Whole week / ＋ and starts at 100%', !!(await page.$('#orZoomOut')) && !!(await page.$('#orZoomIn')) && /Whole week/.test(await txt(page, '#orZoomFit')) && /100%/.test(await txt(page, '#orZoomPct')));
  await page.click('#orZoomFit'); await page.waitForTimeout(150);
  const b2 = await box();
  if (process.env.OR_SHOTS) { await page.$eval('#orZoom', e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(300); await page.screenshot({ path: process.env.OR_SHOTS + '/zoom-team-fit.png' }); }
  ok('⤢ Whole week: all seven days fit the box’s width, no sideways scrolling, and it is shorter', b2.w <= b2.cw + 2 && b2.h < b1.h, JSON.stringify([b1, b2]));
  ok('… kept on this phone', Number(await page.evaluate(() => localStorage.getItem('gp-or-zoom'))) < 1);
  for (let i = 0; i < 12; i++) await page.click('#orZoomOut', { timeout: 500 }).catch(() => {});
  ok('zooming out stops at the smallest (25%) and the button turns off', /25%/.test(await txt(page, '#orZoomPct')) && await page.$eval('#orZoomOut', b => b.disabled));
  for (let i = 0; i < 16; i++) await page.click('#orZoomIn', { timeout: 500 }).catch(() => {});
  ok('zooming in stops at the largest (180%)', /180%/.test(await txt(page, '#orZoomPct')) && await page.$eval('#orZoomIn', b => b.disabled));
  /* a two-finger pinch on the week */
  await page.evaluate(() => { const b = document.getElementById('orWkBox'), r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + 100;
    const T = (id, x) => new Touch({ identifier: id, target: b, clientX: x, clientY: cy });
    const ev = (type, d) => b.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [T(1, cx - d), T(2, cx + d)], changedTouches: [T(1, cx - d), T(2, cx + d)], bubbles: true, cancelable: true }));
    ev('touchstart', 120); ev('touchmove', 90); ev('touchmove', 60); ev('touchend', 60); });
  await page.waitForTimeout(150);
  ok('a pinch on the week zooms it out, and is kept', /^(90|100)%$/.test(await txt(page, '#orZoomPct')) && Number(await page.evaluate(() => localStorage.getItem('gp-or-zoom'))) < 1.8, await txt(page, '#orZoomPct'));
  await page.evaluate(() => { localStorage.removeItem('gp-or-zoom'); OR_ZC = null; render(); }); }
ok('the week is a box that scrolls both ways, the days on top kept in view', await page.$eval('#orWkBox', b => getComputedStyle(b).overflowY) === 'auto' && await page.$eval('#orWkBox .orWkHead', e => getComputedStyle(e).position) === 'sticky');
await page.click('#orBack'); await page.waitForSelector('#orCal');
/* 📣 Tell the ministries: each ministry its days, a message ready to send */
await page.click('[data-orview="tell"]'); await page.waitForSelector('#orTell');
ok('Tell ministries: YDC gets its days with both teams, drafts marked, and the message asks if they work', /Nelson DTS/.test(await txt(page, '[data-ortell="Youth Education|YDC"]')) && /Dalat Team/.test(await txt(page, '[data-ortell="Youth Education|YDC"]')) && /Draft/.test(await txt(page, '[data-ortell="Youth Education|YDC"]')) &&
  /Do these days and times work for you\?/.test(await page.$eval('[data-ortell="Youth Education|YDC"] .orTellText', e => e.value)));
ok('… Sports too, with Telegram ready', !!(await page.$('[data-ortell="Youth Education|Sports"] [data-orteltg]')));
await page.click('[data-orview="cal"]'); await page.waitForSelector('#orCal');
await page.evaluate((w) => { S.or.pwk = w; }, FROM);
await page.click('[data-orview="plan"]'); await page.waitForSelector('#orBoard');
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/plan.png', fullPage: true });
ok('the week lists every team here, each in its colour', (await page.$$('#orPlTeams .orTeamChip')).length === 3 && /Harbour Church/.test(await txt(page, '#orPlTeams')));
const cellCls = (k, d) => page.$eval('[data-orcell="' + k + '|' + d + '"]', b => b.closest('td').className);
ok('Sports on Tuesday (a base ministry) takes Harbour 8 + Nelson 6 past its 10 — that’s fine on the base, nothing flagged', !/\bover\b|\bclash\b/.test(await cellCls('Youth Education|Sports', TUE)) && /Harbour Church/.test(await txt(page, '[data-orcell="Youth Education|Sports|' + TUE + '"]')) && /Nelson DTS/.test(await txt(page, '[data-orcell="Youth Education|Sports|' + TUE + '"]')));
ok('… nor YDC with two teams at once', !/\bclash\b/.test(await cellCls('Youth Education|YDC', WED)));
ok('LTN (an outside ministry) on Tuesday is over its places (6 + 6, room for 10)', /\bover\b/.test(await cellCls('Community Service|LTN', TUE)));
ok('… and on Thursday has two teams at once', /\bclash\b/.test(await cellCls('Community Service|LTN', THU)));
ok('Sports on Monday: it doesn’t host that day', /\bnotday\b/.test(await cellCls('Youth Education|Sports', FROM)));
ok('the things to look at are listed on top', (await page.$$('#orPlIssues .orIssue.over')).length >= 1 && (await page.$$('#orPlIssues .orIssue.clash')).length >= 1 && /room for 10/.test(await txt(page, '#orPlIssues')), await txt(page, '#orPlIssues'));
await page.click('[data-orcell="Youth Education|Sports|' + TUE + '"]'); await page.waitForSelector('#orCellSheet');
ok('a tap on a day shows who is booked, when it hosts, and the teams here to book', (await page.$$('#orCellSheet [data-orplgo]')).length >= 2 && /Hosts teams/.test(await txt(page, '#orCellSheet')) && (await page.$$('#orCellSheet [data-orplbook]')).length === 3);
await page.click('[data-orplbook="ta_c"]'); await page.waitForSelector('#orForm', { timeout: 8000 });
ok('“Book a team here” opens that team’s new visit at that ministry, day and time', await page.evaluate(() => S.or.trip) === 'ta_c' && await page.inputValue('#orfDate') === TUE && await page.inputValue('#orfFrom') === '15:00' &&
  await page.$eval('[data-orfmin="Youth Education|Sports"]', b => b.getAttribute('aria-pressed')) === 'true');
ok('… and the picker says who else is there', /Also there:.*(Harbour Church|Nelson DTS)/.test(await txt(page, '[data-oralso="Youth Education|Sports"]')));
await page.click('#orfCancel'); await page.waitForTimeout(200);
ok('the way back says where it goes', /Each ministry/.test(await txt(page, '#orBack')));
await page.click('#orBack'); await page.waitForSelector('#orBoard');
await page.click('[data-orfrday="' + TUE + '"]'); await page.waitForSelector('#orFrList');
await page.fill('#orFrFrom', '15:00'); await page.dispatchEvent('#orFrFrom', 'change'); await page.fill('#orFrTo', '17:00'); await page.dispatchEvent('#orFrTo', 'change'); await page.waitForTimeout(200);
ok('Who’s free? Tuesday 3–5: Sports has room with another team there (the base can take more), Evangelism is free', !(await page.$('.orFrNo [data-orfr="Youth Education|Sports"]')) && !!(await page.$('#orFrList [data-orfr="Youth Education|Sports"]')) && !(await page.$('.orFrNo [data-orfr="Community Service|Evangelism"]')) && !!(await page.$('#orFrList [data-orfr="Community Service|Evangelism"]')));
await page.click('#orPlIssues .orIssue.clash'); await page.waitForSelector('#orForm', { timeout: 8000 });
ok('a thing to look at opens that visit', /LTN/.test(await txt(page, '#orForm [aria-pressed="true"]')));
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
ok('a new visit asks first: a base ministry, an outside one, or something else', !!(await page.$('[data-orfkind="base"]')) && !!(await page.$('[data-orfkind="outside"]')) && !!(await page.$('[data-orfkind="own"]')));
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
/* all day, several days in a row (Dec 2026, Andrew: "like christmas holiday is a week … a start date and or end date … all day or by the time") */
await page.fill('#orfTitle', 'Christmas holiday'); await page.dispatchEvent('#orfTitle', 'input');
await page.click('#orfAllDay'); await page.waitForTimeout(150);
ok('All day: the times go, Starts and Ends stay', !(await page.$('#orfFrom')) && !!(await page.$('#orfEnd')) && await page.$eval('#orfAllDay', b => b.getAttribute('aria-checked') === 'true'));
const END3 = await page.evaluate(t => orAddDays_(t, 2), TUE);
await page.fill('#orfEnd', END3); await page.dispatchEvent('#orfEnd', 'change'); await page.waitForTimeout(150);
ok('… three days: the line says so, and Repeat stays on Does not repeat', /3 days/.test(await txt(page, '#orWhenLine')) && /All day/.test(await txt(page, '#orWhenLine')) && await page.$eval('[data-orfreq="none"]', b => b.classList.contains('on')));
if (process.env.OR_SHOTS) await page.$eval('#orForm', e => e.scrollIntoView({ block: 'start' })).then(() => page.screenshot({ path: process.env.OR_SHOTS + '/allday-form.png' }));
await page.click('#orfSave'); await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 }); await page.waitForTimeout(300);
const hol = await page.evaluate(() => ((S.or.data.scheds || {})['ta_cand_1'].items || []).find(x => x.title === 'Christmas holiday'));
ok('saved all day, from the first day to the last', !!hol && hol.allDay === true && hol.date === TUE && hol.end === END3, JSON.stringify(hol));
ok('… each of its days says “All day” in the list', (await page.$$eval('[data-orvisit^="' + hol.id + '|"]', es => es.map(e => e.textContent))).filter(x => /All day/.test(x)).length === 3);
await page.click('[data-orlook="week"]'); await page.waitForSelector('#orWeek');
await page.evaluate(t => { S.or.wk = orMonday_(t); render(); }, TUE); await page.waitForSelector('#orWkAll');
ok('… and the week shows it in the All day row, not in the hours', (await page.$$('#orWkAll [data-orvisit^="' + hol.id + '|"]')).length >= 1 && !(await page.$('.orWkCol [data-orvisit^="' + hol.id + '|"]')));
if (process.env.OR_SHOTS) await page.$eval('#orWeek', e => e.scrollIntoView({ block: 'start' })).then(() => page.screenshot({ path: process.env.OR_SHOTS + '/allday-week.png' }));
await page.click('#orWkAll [data-orvisit^="' + hol.id + '|"]'); await page.waitForSelector('#orForm');
ok('… a tap opens it as it was: Something else, all day, its last day', await page.$eval('[data-orfkind="own"]', b => b.classList.contains('on')) && await page.$eval('#orfAllDay', b => b.classList.contains('on')) && (await page.inputValue('#orfEnd')) === END3);
await page.click('#orfDel'); await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 }); await page.waitForTimeout(300);
await page.click('[data-orlook="list"]'); await page.waitForSelector('#orAgenda');
/* LTN's schools in the directory */
await page.evaluate(() => { S.mmTab = 'ordir'; S.or.form = null; S.or.dirG = 'outside'; render(); });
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
ok('a school asks to tick every day it runs, with one time for all', /Tick every day it runs/.test(await txt(page, '[data-ordsub="0"]')) && /One time for all/.test(await txt(page, '[data-ordsub="0"]')));
/* a school with no days ticked yet still saves — it simply has no times (it used to say each day needs a time and an end) */
await page.click('#ordAddSub'); await page.waitForSelector('[data-ordsb="2|name"]');
await page.fill('[data-ordsb="2|name"]', 'LTN School 3');
await page.click('#ordSave'); await page.waitForFunction(() => !document.getElementById('orDirForm'), null, { timeout: 8000 }); await page.waitForTimeout(300);
const ltnCard = await txt(page, '[data-ordir="Community Service|LTN"]');
if (process.env.OR_SHOTS) await page.$eval('[data-ordir="Community Service|LTN"]', e => e.scrollIntoView({ block: 'start' })).then(() => page.screenshot({ path: process.env.OR_SHOTS + '/ltn-card.png' }));
ok('LTN gets its schools, each with its place and the days and times it runs', /LTN School 1/.test(ltnCard) && /Village A/.test(ltnCard) && /08:00|8:00/.test(ltnCard) && /LTN School 2/.test(ltnCard), ltnCard);
ok('… the one with no days ticked saved too, with no times yet', /LTN School 3/.test(ltnCard) && /No times set/.test(ltnCard), ltnCard);
/* booking a team at one school */
await page.evaluate(() => { S.mmTab = 'orsched'; S.or.trip = 'ta_cand_1'; S.or.look = 'list'; render(); });
await page.waitForSelector('#orAgenda', { timeout: 8000 });
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orForm');
await page.click('[data-orfkind="outside"]'); await page.waitForSelector('[data-orfmin="Community Service|LTN"]');
await page.fill('#orfFrom', '08:30'); await page.dispatchEvent('#orfFrom', 'change'); await page.fill('#orfTo', '10:30'); await page.dispatchEvent('#orfTo', 'change'); await page.waitForTimeout(150);
const ltnRows = await page.$$eval('[data-orfmin="Community Service|LTN"]', es => es.map(e => e.getAttribute('data-orfsub') + ':' + e.textContent));
ok('the visit picker has a row a school, each free or not at its own times', ltnRows.length >= 2 && /LTN School 1/.test(ltnRows[0]) && /LTN School 2/.test(ltnRows[1]), ltnRows.join(' | '));
const r1 = await page.$('[data-orfmin="Community Service|LTN"]');
ok('… School 1 runs on Tuesday 8–11, so it is free then', !(await r1.isDisabled()));
ok('… each school’s tile says when it runs', /Tue · 0?8:00/.test(await r1.$eval('[data-ortileruns]', e => e.textContent)) && /Thu/.test(ltnRows[1]), ltnRows.join(' | '));
await r1.click(); await page.waitForTimeout(150);
ok('… picked: the line says when it runs and that the days are ours to pick — nothing is filled in', !!(await page.$('#orSelRuns')) && await page.inputValue('#orfDate') === TUE && await page.inputValue('#orfFrom') === '08:30' && await page.$eval('[data-orfreq="none"]', b => b.classList.contains('on')));
await page.click('#orfSave'); await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 }); await page.waitForTimeout(300);
ok('booked at that school: the day says so', /LTN · LTN School 1/.test(await txt(page, '[data-orday="' + TUE + '"]')) && /Village A/.test(await txt(page, '[data-orday="' + TUE + '"]')));

/* 👥 a team in groups (Dec 2026, Andrew: "when we have larger teams we need to break them up into groups") */
const SZ = await page.evaluate(() => Number(orTrip_('ta_cand_1').size));   // the team's size by now (the portal changed it earlier)
const even = (vals, n) => vals.length === n && vals.reduce((a, b) => a + Number(b), 0) === SZ && Math.max(...vals.map(Number)) - Math.min(...vals.map(Number)) <= 1;
ok('the team page says it is one team, with Split into groups', (await txt(page, '#orGroups')).indexOf('One team · ' + SZ + ' people') > -1 && !!(await page.$('#orGrpSplit')), await txt(page, '#orGroups'));
await page.click('#orGrpSplit'); await page.waitForSelector('#orGrpSave');
ok('splitting: the team shared out evenly to start', even(await page.$$eval('[data-orgrpf$="|n"]', es => es.map(e => e.value)), SZ >= 12 ? 3 : 2));
await page.click('[data-orgrpn="4"]'); await page.waitForTimeout(150);
const G4 = await page.$$eval('[data-orgrpf$="|n"]', es => es.map(e => e.value));
ok('… four groups: shared out evenly, adding up to the team', even(G4, 4) && (await txt(page, '#orGrpSum')).indexOf(SZ + ' of ' + SZ) > -1, G4.join(','));
/* who is in which group (Dec 2026, Andrew: "show the team members so that you can select their names so that their name on the kitchen schedule will show that they are in ministry") */
{ const ppl = await page.$$eval('#orGrpPeople [data-orgrpp]', es => es.map(e => e.getAttribute('data-orgrpp') + ':' + e.querySelector('.orGrpPName').textContent));
  ok('… the team’s people are listed to put in a group', ppl.length === 2 && /Lena Leader/.test(ppl[0]) && /Tom Co/.test(ppl[1]), ppl.join(' | '));
  ok('… shared out to start: one in each of the first two groups', !!(await page.$('[data-orgrpput="leader|0"].on')) && !!(await page.$('[data-orgrpput="co|0|1"].on')));
  await page.click('[data-orgrpput="co|0|2"]'); await page.waitForTimeout(150);
  ok('… a tap moves someone to another group', !!(await page.$('[data-orgrpput="co|0|2"].on')) && !(await page.$('[data-orgrpput="co|0|1"].on')) && /Everyone is in a group/.test(await txt(page, '#orGrpFree')));
  await page.click('[data-orgrpput="co|0|2"]'); await page.waitForTimeout(150);
  ok('… tapping their group again takes them out', !(await page.$('#orGrpPeople .on[data-orgrpput^="co|0|"]')) && /1 not in a group yet/.test(await txt(page, '#orGrpFree')));
  await page.click('[data-orgrpput="co|0|1"]'); await page.waitForTimeout(150);
  ok('… the sizes stay shared out (the team is bigger than its names)', even(await page.$$eval('[data-orgrpf$="|n"]', es => es.map(e => e.value)), 4));
  if (process.env.OR_SHOTS) { await page.$eval('#orGrpPeople', e => e.scrollIntoView({ block: 'center' })); await page.screenshot({ path: process.env.OR_SHOTS + '/grouppeople.png' }); } }
await page.fill('[data-orgrpf="0|name"]', 'Blue'); await page.dispatchEvent('[data-orgrpf="0|name"]', 'input');
await page.click('#orGrpSave'); await page.waitForFunction(() => !document.getElementById('orGrpSave'), null, { timeout: 8000 }); await page.waitForTimeout(200);
const grps = mem['outreach:siemreap'].scheds.ta_cand_1.groups || [];
ok('the groups are saved with the schedule', grps.length === 4 && grps[0].name === 'Blue' && grps[0].n === Number(G4[0]), JSON.stringify(grps));
ok('… and the team page shows them', (await txt(page, '#orGroups')).indexOf('Blue · ' + G4[0]) > -1);
ok('… with each group’s people', grps[0].people && grps[0].people.join() === 'leader' && grps[1].people.join() === 'co|0' && /Blue · Lena Leader/.test(await txt(page, '#orGrpWhoList')), JSON.stringify(grps));
await page.click('[data-oradd="' + WED + '"]'); await page.waitForSelector('#orForm');
ok('a new visit asks who goes: the whole team or a group', !!(await page.$('[data-orfgroup=""]')) && (await page.$$('[data-orfgroup]')).length === 5);
await page.click('[data-orfgroup="' + grps[0].id + '"]'); await page.waitForTimeout(150);
ok('… a group picked: how many going is that group', (await page.getAttribute('#orfPeople', 'placeholder')) === String(grps[0].n));
await page.click('[data-orfkind="outside"]'); await page.waitForSelector('[data-orfmin="Community Service|LTN"]');
await page.fill('#orfFrom', '09:00'); await page.dispatchEvent('#orfFrom', 'change'); await page.fill('#orfTo', '10:00'); await page.dispatchEvent('#orfTo', 'change'); await page.waitForTimeout(150);
await page.click('[data-orfmin="Community Service|LTN"]:not([disabled])'); await page.waitForTimeout(150);
await page.click('#orfSave'); await page.waitForFunction(() => !document.getElementById('orForm'), null, { timeout: 8000 }); await page.waitForTimeout(300);
const gIt = (mem['outreach:siemreap'].scheds.ta_cand_1.items || []).find(x => x.group === grps[0].id);
ok('the visit is saved for that group', !!gIt, JSON.stringify(mem['outreach:siemreap'].scheds.ta_cand_1.items));
ok('… and the day says which group goes', /👥 Blue/.test(await txt(page, '[data-orday="' + WED + '"]')));
await page.click('#orPublish'); await page.waitForFunction(() => document.querySelector('#orPubBar .orSt') && document.querySelector('#orPubBar .orSt').getAttribute('data-orst') === 'pub', null, { timeout: 8000 });
ok('published: the team’s portal has the visit with its group and the group’s size', (mem.candidates[0].portal.outreach.visits || []).some(v => v.group === 'Blue' && v.people === grps[0].n), JSON.stringify((mem.candidates[0].portal.outreach.visits || []).filter(v => v.group)));
ok('… and the names of the group’s people, for the kitchen schedule', (mem.candidates[0].portal.outreach.visits || []).some(v => v.group === 'Blue' && Array.isArray(v.who) && v.who.join() === 'Lena Leader'));
{ const r = await page.evaluate(() => { const d = { people: [{ names: ['Lena Leader', 'Tom Co'], busy: [{ d: 3, from: '09:00', to: '10:00', what: 'LTN', group: 'Blue', who: ['Lena Leader'] }, { d: 4, all: true, what: 'Kampot' }] }] };
    return [schedBusyOf_(d, 'Lena Leader').length, schedBusyOf_(d, 'Tom Co').length, schedBusyOf_(d, 'lena leader').length]; });
  ok('the kitchen schedule marks only the group’s people for a group’s visit (a visit with no names is the whole team’s)', r.join() === '2,1,0', r.join()); }

/* 🗓️ the calendar: Month | Week, like Google Calendar */
await page.click('#orBack'); await page.waitForSelector('#orSched');
await page.click('[data-orview="cal"]'); await page.waitForSelector('#orCalView');
ok('the calendar has Month and Week', !!(await page.$('[data-orcview="month"].on')) && !!(await page.$('[data-orcview="week"]')));
await page.click('[data-orcview="week"]'); await page.evaluate(t => { S.or.cwk = orMonday_(t); render(); }, TUE); await page.waitForSelector('#orCalWeek');
ok('Week: every shown team’s visits as blocks in the team’s colour', (await page.$$('#orCalWeek .orCwBlock')).length >= 2 && /Harbour Church/.test(await txt(page, '#orCalWeek')));
ok('… a visit’s name wraps instead of being cut off', await page.$eval('#orCalWeek .orCwBlock b', e => getComputedStyle(e).whiteSpace) === 'normal');
/* every week at the base on the all-teams calendar (Dec 2026, Andrew: "show the things that aren't changing like meals … worship and intercession") */
{ const base = await page.$$eval('#orCalWeek .orBase', els => els.map(e => e.textContent));
  ok('the week shows the base’s weekly rhythm in grey: meals, worship, intercession', base.some(x => /Lunch/.test(x)) && base.some(x => /worship/i.test(x)) && base.some(x => /intercession/i.test(x)), base.slice(0, 4).join(' | '));
  await page.$eval('#orCwScroll', e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(3500);
  ok('… its labels stay in view as a wide day slides past', await page.evaluate(() => { const sc = document.getElementById('orCwScroll').getBoundingClientRect();
    return [...document.querySelectorAll('#orCalWeek .orBase span')].filter(sp => { const q = sp.getBoundingClientRect(); return q.right > sc.left + 60 && q.left < sc.right; }).every(sp => sp.getBoundingClientRect().left >= sc.left + 54); }));
  ok('… and the Sabbath in the all-day row', /Sabbath/.test(await txt(page, '.orWkAll')));
  if (process.env.OR_SHOTS) { await page.$eval('#orCalWeek', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/calrhythm.png' }); }
  await page.click('#orCwRhy'); await page.waitForTimeout(300);
  ok('… a tap on “Every week at the base” hides it, on this phone', (await page.$$('#orCalWeek .orBase')).length === 0 && await page.evaluate(() => localStorage.getItem('gp-or-cwrhy') === 'off'));
  await page.click('#orCwRhy'); await page.waitForTimeout(300);
  ok('… and another brings it back', (await page.$$('#orCalWeek .orBase')).length > 0); }
/* Update all teams' schedules (Dec 2026, Andrew) */
{ const pend = await page.evaluate(() => orPubAllPending_().map(x => x.name));
  if (pend.length) {
    ok('the week has “Update all teams’ schedules” with the teams waiting', /Update all teams’ schedules/.test(await txt(page, '#orPubAll')) && (await txt(page, '#orPubAll')).indexOf(pend[0]) > -1, pend.join(', '));
    if (process.env.OR_SHOTS) { await page.$eval('#orPubAll', e => e.scrollIntoView({ block: 'center' })); await page.screenshot({ path: process.env.OR_SHOTS + '/puball.png' }); }
    await page.evaluate(() => localStorage.setItem('gp-ask-test', '1'));
    await page.click('#orPubAllBtn'); await page.waitForSelector('#askYes'); await page.click('#askYes');
    await page.waitForFunction(() => { const el = document.getElementById('orPubAll'); return el && el.classList.contains('ok'); }, null, { timeout: 10000 });
    ok('… one tap publishes them all: every team can see its latest', await page.evaluate(() => orPubAllPending_().length === 0) && /latest schedule/.test(await txt(page, '#orPubAll')));
    await page.evaluate(() => localStorage.removeItem('gp-ask-test'));
  } else ok('the week says every team can see its latest schedule', /latest schedule/.test(await txt(page, '#orPubAll')));
}
if (process.env.OR_SHOTS) { await page.$eval('#orCal', e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(3500); await page.screenshot({ path: process.env.OR_SHOTS + '/calweek.png' }); await page.$eval('#orCalWeek', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/calweek2.png' }); }
if (process.env.OR_SHOTS) { await page.$eval('#orCwScroll', e => e.scrollIntoView({ block: 'center' })); await page.$eval('#orCwScroll', b => { b.scrollTop += 120; b.scrollLeft = 200; }); await page.waitForTimeout(3000); await page.screenshot({ path: process.env.OR_SHOTS + '/box.png' }); }
ok('the week opens on the first visit’s hour, not on 7:00', await page.$eval('#orCwScroll', b => b.scrollTop) > 0);
{ const w0 = await page.evaluate(() => orCalWeek_());
  await page.$eval('#orCwScroll', b => { b.scrollLeft = 0; });
  await swipe(page, '#orCwScroll .orWkCol', 180); await page.waitForTimeout(350);
  ok('a swipe on the calendar’s week no longer changes the week (‹ › do)', await page.evaluate(w => orCalWeek_() === w, w0));
  /* one finger moves the week, by the app (Dec 2026, Andrew: "it moves sometimes but most often not") — real touches through CDP */
  { const cdp = await page.context().newCDPSession(page);
    const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const drag = async (x0, y0, x1, y1, steps, hold) => { await T('touchStart', x0, y0); for (let i = 1; i <= steps; i++) { await T('touchMove', x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps); await page.waitForTimeout(16); } if (hold) await page.waitForTimeout(hold); await T('touchEnd'); };
    await page.$eval('#orCwScroll', e => { e.scrollIntoView({ block: 'start' }); e.scrollLeft = 0; e.scrollTop = 0; }); await page.waitForTimeout(150);
    ok('the week is moved by the app, not left to the phone', await page.$eval('#orCwScroll', b => getComputedStyle(b).touchAction === 'none' && getComputedStyle(b.querySelector('.orCwBlock')).touchAction === 'none'));
    const at = await page.$eval('#orCwScroll', b => { const r = b.getBoundingClientRect(), q = [...b.querySelectorAll('.orCwBlock')].map(x => x.getBoundingClientRect()).find(x => x.top > r.top + 40 && x.bottom < r.bottom - 140 && x.left > r.left + 60 && x.right < r.right) || { left: r.left + 120, top: r.top + 80, width: 20, height: 20 }; return { x: q.left + Math.min(20, q.width / 2), y: q.top + Math.min(20, q.height / 2) }; });
    await drag(at.x, at.y + 120, at.x - 150, at.y, 10, 150); await page.waitForTimeout(200);
    const p1 = await page.$eval('#orCwScroll', b => ({ l: b.scrollLeft, t: b.scrollTop }));
    ok('… a finger that lands on a visit slides the week sideways and down', p1.l >= 130 && p1.t >= 100 && !(await page.$('#orSheet')), JSON.stringify(p1));
    /* smoother (Dec 2026, Andrew: "glitchy"): a slide that sets off up or down stays up or down — no wobble sideways */
    { const q0 = await page.$eval('#orCwScroll', b => ({ l: b.scrollLeft, t: b.scrollTop }));
      await drag(at.x, at.y + 10, at.x - 22, at.y - 90, 8, 150); await page.waitForTimeout(200);
      const q1 = await page.$eval('#orCwScroll', b => ({ l: b.scrollLeft, t: b.scrollTop }));
      ok('… a slide up with a little sideways in it moves the week up only', q1.l === q0.l && q1.t - q0.t >= 80, JSON.stringify([q0, q1])); }
    await drag(at.x + 100, at.y, at.x - 20, at.y, 4, 0); await page.waitForTimeout(500);
    const p2 = await page.$eval('#orCwScroll', b => b.scrollLeft);
    ok('… a flick glides on after the finger lets go', p2 - p1.l > 160, JSON.stringify([p1.l, p2]));
    const y0 = await page.evaluate(() => scrollY); await page.$eval('#orCwScroll', b => { b.scrollTop = 0; });
    await drag(at.x, at.y, at.x, at.y + 80, 8, 150); await page.waitForTimeout(150);
    ok('… at the top of the week, pulling down carries on to the page', await page.evaluate(() => scrollY) < y0 - 40, JSON.stringify([y0, await page.evaluate(() => scrollY)]));
    await page.$eval('#orCwScroll', e => { e.scrollIntoView({ block: 'start' }); e.scrollLeft = 0; e.scrollTop = 0; }); await page.waitForTimeout(150);
    const tb = await page.$eval('#orCwScroll .orCwBlock', e => { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + 8, y: r.top + 8 }; });
    await T('touchStart', tb.x, tb.y); await page.waitForTimeout(60); await T('touchEnd'); await page.waitForTimeout(400);
    ok('… and a tap on a visit still opens it', !!(await page.$('#orSheet')));
    if (await page.$('#orSheetX')) { await page.click('#orSheetX'); await page.waitForTimeout(250); }
    await cdp.detach(); }
  /* ⛶ the week on the whole screen, and nothing in the week to select or wait on (Dec 2026, Andrew: "still hard to slide and move") */
  ok('the week can’t start a text selection under a slow finger', await page.$eval('#orCwScroll', b => getComputedStyle(b).userSelect === 'none'));
  ok('… and is never a pull to refresh', await page.$eval('#orCwScroll', b => b.hasAttribute('data-noptr')));
  await page.click('#orFsGo'); await page.waitForSelector('#orCwScroll.full');
  ok('⛶ puts the week on the whole screen, the bottom bar out of the way', await page.evaluate(() => { const b = document.getElementById('orCwScroll').getBoundingClientRect(), n = document.querySelector('nav.bottom');
    return getComputedStyle(document.getElementById('orCwScroll')).position === 'fixed' && b.left === 0 && Math.abs(b.right - innerWidth) < 1 && Math.abs(b.bottom - innerHeight) < 1 && (!n || getComputedStyle(n).display === 'none'); }));
  ok('… with its bar on top: ‹ − ⤢ ＋ › and ✕', await page.evaluate(() => ['orFsPrev', 'orZoomOut', 'orZoomFit', 'orZoomIn', 'orFsNext', 'orFsClose'].every(id => document.getElementById(id)) && getComputedStyle(document.getElementById('orZoom')).position === 'fixed'));
  ok('… and the page behind can’t scroll instead', await page.evaluate(() => getComputedStyle(document.body).overflow === 'hidden'));
  await page.click('#orFsNext'); await page.waitForTimeout(250);
  ok('… › goes to the next week, still on the whole screen', await page.evaluate(w => orCalWeek_() === orAddDays_(w, 7), w0) && !!(await page.$('#orCwScroll.full')));
  await page.click('#orFsPrev'); await page.waitForTimeout(250);
  ok('… ‹ comes back', await page.evaluate(w => orCalWeek_() === w, w0));
  await page.click('#orZoomFit'); await page.waitForTimeout(150);
  ok('… ⤢ fits the week to the whole screen’s width', await page.$eval('#orCwScroll', b => b.scrollWidth <= b.clientWidth + 2));
  if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/full.png' });
  await page.click('#orFsClose'); await page.waitForTimeout(250);
  ok('✕ puts it back in the page', !(await page.$('#orCwScroll.full')) && !!(await page.$('#orFsGo')) && await page.evaluate(() => getComputedStyle(document.body).overflow !== 'hidden'));
  await page.click('#orZoomFit'); await page.waitForTimeout(150);
  if (process.env.OR_SHOTS) { await page.$eval('#orCal', e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(300); await page.screenshot({ path: process.env.OR_SHOTS + '/zoom-cal-fit.png', fullPage: true }); }
  ok('the calendar’s week has ⤢ Whole week too: the days fit the box’s width', await page.$eval('#orCwScroll', b => b.scrollWidth <= b.clientWidth + 2), await page.$eval('#orCwScroll', b => { const r0 = b.getBoundingClientRect().left; let m = '', mr = 0; b.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect().right - r0; if (r > mr) { mr = r; m = e.className + '|' + e.tagName; } }); return JSON.stringify([b.scrollWidth, b.clientWidth, mr, m]); }));
  await page.evaluate(() => { localStorage.removeItem('gp-or-zoom'); OR_ZC = null; render(); }); await page.waitForSelector('#orCalWeek'); }
ok('… each block wide enough to read (not 3–4 letters), with its team’s name on it', (await page.$$eval('#orCalWeek .orCwBlock', es => es.map(e => e.getBoundingClientRect().width))).every(w => w >= 100) && /Harbour Church/.test(await txt(page, '#orCalWeek .orCwBlock .orCwTeam')));
ok('… each team its own colour', await page.evaluate(() => { const c = orCalTrips_().map(x => orTeamColor_(x.id)); return new Set(c).size === c.length; }));
await page.dispatchEvent('#orCalWeek .orCwBlock', 'pointerenter', { pointerType: 'mouse', clientX: 120, clientY: 300 });
ok('hover with a mouse: its details — what, which team, when', await page.$eval('#orTip', e => !e.hidden) && /Harbour Church/.test(await txt(page, '#orTip')) && /🕒/.test(await txt(page, '#orTip')));
await page.dispatchEvent('#orCalWeek .orCwBlock', 'pointerleave', { pointerType: 'mouse' });
ok('… gone when the mouse leaves', await page.$eval('#orTip', e => e.hidden));
await page.dispatchEvent('#orCalWeek .orCwBlock', 'pointerdown', { pointerType: 'touch', clientX: 120, clientY: 300 }); await page.waitForTimeout(650);
ok('press and hold on a phone: the same details', await page.$eval('#orTip', e => !e.hidden));
await page.dispatchEvent('#orCalWeek .orCwBlock', 'pointerup', { pointerType: 'touch' });
await page.dispatchEvent('#orCalWeek .orCwBlock', 'click'); await page.waitForTimeout(250);
ok('… and the hold doesn’t also open it', !(await page.$('#orSheet')));
await page.waitForTimeout(2800);
await page.click('#orCalWeek .orCwBlock'); await page.waitForSelector('#orForm', { timeout: 8000 });
if (process.env.OR_SHOTS) await page.screenshot({ path: process.env.OR_SHOTS + '/sheet.png' });
ok('… a tap opens that visit in a sheet over the week', await page.evaluate(() => S.or.trip) === 'ta_cand_1' && !!(await page.$('#orSheet')) && !!(await page.$('#orCalWeek')));
await page.click('#orfCancel'); await page.waitForFunction(() => !document.getElementById('orSheet'), null, { timeout: 8000 });
ok('… and Cancel is back on the week', !!(await page.$('#orCalWeek')));
await ctx.close();

console.log('\n=== Khmer, and a 320px phone ===');
({ ctx, page } = await open('sok', { small: true, km: true }));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orsched'; S.or = { trip: 'ta_cand_1' }; render(); });
await page.waitForSelector('#orWeek', { timeout: 8000 });
ok('the week fits a 320px phone: the page doesn’t, the week slides sideways in its own box', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1) && await page.$eval('#orWeek', e => e.parentElement.scrollWidth > e.parentElement.clientWidth));
ok('… with the hours kept in view', await page.$eval('#orWeek .orWkHours', e => getComputedStyle(e).position) === 'sticky');
await page.click('[data-orlook="list"]'); await page.waitForSelector('#orAgenda', { timeout: 8000 });
await page.click('[data-oradd="' + TUE + '"]'); await page.waitForSelector('#orForm');
ok('nothing wider than the phone (the agenda and the form)', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth));
await page.evaluate(() => { S.mmTab = 'ordir'; S.or.form = null; render(); });
await page.waitForSelector('#orDir');
ok('… nor the directory', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await ctx.close();

console.log('\n=== light and dark: every outreach screen readable (Dec 2026, Andrew: "white text and a white background") ===');
const AUDIT = `(function(root){
  function parse(c){ var m=/^rgba?\\(([^)]+)\\)$/.exec(c||''); if(!m) return null; var p=m[1].split(',').map(parseFloat); return { r:p[0], g:p[1], b:p[2], a:p.length>3?p[3]:1 }; }
  function lum(c){ var v=[c.r,c.g,c.b].map(function(x){ x/=255; return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4); }); return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]; }
  function over(fg,bg){ if(fg.a>=1) return fg; return { r:fg.r*fg.a+bg.r*(1-fg.a), g:fg.g*fg.a+bg.g*(1-fg.a), b:fg.b*fg.a+bg.b*(1-fg.a), a:1 }; }
  function bgOf(el){ var n=el; while(n && n!==document.documentElement){ var c=parse(getComputedStyle(n).backgroundColor); if(c && c.a>0.999) return c; n=n.parentElement; } var r=parse(getComputedStyle(document.documentElement).backgroundColor); return (r && r.a>0.999) ? r : { r:255,g:255,b:255,a:1 }; }
  var out=[];
  (root ? root.querySelectorAll('*') : []).forEach(function(el){
    var own=''; for(var i=0;i<el.childNodes.length;i++) if(el.childNodes[i].nodeType===3) own+=el.childNodes[i].textContent;
    own=own.replace(/\\s+/g,' ').trim(); if(!own) return;
    var cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.display==='none'||parseFloat(cs.opacity)===0) return;
    var r=el.getBoundingClientRect(); if(r.width<1||r.height<1) return;
    var fg=parse(cs.color); if(!fg) return; var bg=bgOf(el), eo=1, n=el;
    while(n && n!==document.documentElement){ eo*=parseFloat(getComputedStyle(n).opacity)||1; n=n.parentElement; }
    var eff=over({ r:fg.r, g:fg.g, b:fg.b, a:fg.a*eo }, bg), l1=lum(eff), l2=lum(bg), got=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
    var size=parseFloat(cs.fontSize), weight=parseInt(cs.fontWeight,10)||400, need=(size>=24||(size>=18.66&&weight>=700))?3:4.5;
    if(got<need-0.05) out.push((el.className||el.tagName)+' “'+own.slice(0,30)+'” '+Math.round(got*100)/100);
  });
  return out;
})(document.querySelector('#main'))`;
for (const scheme of ['light', 'dark']) {
  const c2 = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh', colorScheme: scheme });
  const p2 = await c2.newPage();
  await p2.route('**fonts.g**', r => r.abort());
  await p2.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'sok', pin: '1234' })); localStorage.removeItem('gp-or-hide'); });
  await p2.goto(BASE + '/teams.html', { waitUntil: 'load' }); await p2.waitForSelector('nav.bottom button', { timeout: 15000 }); await p2.waitForTimeout(400);
  const bad = [];
  const look = async (name, setup, sel) => { await p2.evaluate(setup); await p2.waitForSelector(sel, { timeout: 8000 }); await p2.waitForTimeout(250); (await p2.evaluate(AUDIT)).forEach(x => bad.push(name + ': ' + x)); };
  const base = "S.view='ministry'; S.mmBrowseDept='Community Service'; S.mmBrowseMinistry='Outreach Teams'; S.mmTab='orsched';";
  await look('calendar', new Function(base + "S.or={ cmon:'" + WED.slice(0, 7) + "', cday:'" + WED + "' }; render();"), '#orCalSel');
  await look('the calendar’s week', new Function("S.or.cview='week'; S.or.cwk='" + FROM + "'; render();"), '#orCalWeek');
  await look('teams', new Function(base + "S.or.view='teams'; S.or.cview=''; render();"), '#orSched .orTrip');
  await look('by ministry', new Function(base + "S.or.view='plan'; S.or.pwk='" + FROM + "'; render();"), '#orBoard');
  await look('tell', new Function(base + "S.or.view='tell'; render();"), '#orTell');
  await look('a team’s week', new Function(base + "S.or.view='cal'; S.or.trip='ta_b'; S.or.look='week'; S.or.wk='" + FROM + "'; render();"), '#orWeek');
  await look('a team’s list', new Function("S.or.look='list'; render();"), '#orAgenda');
  await p2.click('[data-oradd="' + WED + '"]'); await p2.waitForSelector('#orForm');
  await look('the visit form', new Function(''), '#orForm');
  await look('the directory', new Function("S.mmTab='ordir'; S.or.trip=''; S.or.form=null; render();"), '#orDir');
  ok(scheme + ': no text on the outreach screens below the contrast it needs', bad.length === 0, [...new Set(bad.map(x => x.replace(/ [0-9.]+$/, '')))].join(' | '));
  await c2.close();
}

ok('no script errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
