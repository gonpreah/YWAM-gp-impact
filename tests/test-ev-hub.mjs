/* Evangelism's My Ministry, built round the EV leader (teams/49-evhub.js; api.js orAuth_ / outreachCoord, Dec 2026, Andrew), against
   the real api.js: Evangelism shares Outreach Teams' schedule (edits it too; nobody else does); each visit can be marked asked → yes /
   can't, and its transport needed → booked (with a note) / not needed, beside the schedule — never a change to publish, kept when the
   schedule is saved again; a booked ride reaches the team's portal. The page: This week · Team schedule · Local outreach on top; the
   role, the teams here and coming, this week's visits, the ministries to ask (with the message), the transport to book; the EV
   leader's job description says it. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('ev-hub');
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
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const D1 = day(1), D3 = day(3);
mem.staff = [
  mk({ id: 'st_e', name: 'Eva Evangel', username: 'eva', dept: 'Community Service', ministry: 'Evangelism', leads: ['Community Service|Evangelism'] }),
  mk({ id: 'st_o', name: 'Otto Teams', username: 'otto', dept: 'Community Service', ministry: 'Outreach Teams' }),
  mk({ id: 'st_c', name: 'Cora Cafe', username: 'cora', dept: 'Community Service', ministry: 'Cafe' }),
  { id: 'ap_1', kind: 'applicant', name: 'Lena Leader', username: 'lena', email: 'lena@example.org', campus: 'siemreap', active: true, applicant: { type: 'team', school: '', candidateId: 'cand_1' }, pinSalt: 'ap_1', pinHash: H('2468', 'ap_1') }
];
mem.teamTrips = [{ id: 'ta_cand_1', candidateId: 'cand_1', campus: 'siemreap', name: 'Harbour Church', org: 'Harbour Church', country: 'United States', from: day(-2), to: day(10), size: 8, status: 'active', metrics: {}, reached: {} }];
mem.candidates = [{ id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Harbour Church', email: 'lena@example.org', staffId: 'ap_1', stage: 'arrived', messenger: 'whatsapp',
  portal: { submittedAt: '2026-09-01T00:00:00Z', form: { answers: { teamName: 'Harbour Church', size: 8, itinerary: [{ base: true, place: 'Siem Reap', from: day(-2), to: day(10) }] } }, visa: { flightsConfirmed: true } } }];
const ITEMS = [{ id: 'v_ltn', min: 'Community Service|LTN', date: D1, from: '08:00', to: '11:00', freq: 'none' },
  { id: 'v_sport', min: 'Youth Education|Sports', date: D3, from: '15:00', to: '17:00', freq: 'none' }];
mem['outreach:siemreap'] = { mins: {}, scheds: { ta_cand_1: { items: ITEMS, groups: [], note: '', pub: { items: ITEMS, groups: [], note: '', at: '2026-12-01T00:00:00Z' }, changed: false } } };

async function call(fn, args) { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; }
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); } }

console.log('=== the shared schedule ===');
let r = await call('outreachBoard', ['eva', '1234', 'siemreap']);
ok('Evangelism sees the teams’ schedule and may change it', r.ok && r.canEdit === true && !!r.scheds.ta_cand_1);
ok('… Outreach Teams too', (await call('outreachBoard', ['otto', '1234', 'siemreap'])).canEdit === true);
ok('… the Cafe reads it, doesn’t change it', (await call('outreachBoard', ['cora', '1234', 'siemreap'])).canEdit === false && (await call('outreachCoord', ['cora', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ask: 'asked' }])).err === 'not_authorized');
r = await call('outreachSaveSched', ['eva', '1234', 'siemreap', 'ta_cand_1', { items: ITEMS.concat([{ min: 'Youth Education|Sports', date: day(4), from: '15:00', to: '16:00' }]), note: '' }, 'save']);
ok('the EV leader adds a visit to a team’s schedule', r.ok && r.scheds.ta_cand_1.items.length === 3);

console.log('=== asked, and transport ===');
r = await call('outreachCoord', ['eva', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ask: 'asked' }]);
ok('a visit marked asked, with who', r.ok && r.scheds.ta_cand_1.coord.v_ltn.ask === 'asked' && r.scheds.ta_cand_1.coord.v_ltn.askBy === 'Eva Evangel');
r = await call('outreachCoord', ['otto', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ask: 'yes' }]);
ok('… then yes (the coordinator can mark it too)', r.scheds.ta_cand_1.coord.v_ltn.ask === 'yes');
ok('a mark is never a change to publish', r.scheds.ta_cand_1.changed === true && JSON.stringify(mem['outreach:siemreap'].scheds.ta_cand_1.pub.items) === JSON.stringify(ITEMS));
ok('nonsense is refused', (await call('outreachCoord', ['eva', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ask: 'maybe' }])).err === 'bad_ask' &&
  (await call('outreachCoord', ['eva', '1234', 'siemreap', 'ta_cand_1', 'nope', { ride: 'need' }])).err === 'not_found');
r = await call('outreachCoord', ['eva', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ride: 'booked', rideNote: '  Tuk-tuk with Sokha, pickup 7:30  ' }]);
ok('transport booked with a note', r.scheds.ta_cand_1.coord.v_ltn.ride === 'booked' && r.scheds.ta_cand_1.coord.v_ltn.rideNote === 'Tuk-tuk with Sokha, pickup 7:30');
const vis = (mem.candidates[0].portal.outreach || {}).visits || [];
ok('… and the team sees it on its schedule', vis.some(v => v.id === 'v_ltn' && v.ride === 'Tuk-tuk with Sokha, pickup 7:30') && !vis.some(v => v.id === 'v_sport' && v.ride), JSON.stringify(vis.map(v => [v.id, v.ride])));
r = await call('outreachSaveSched', ['otto', '1234', 'siemreap', 'ta_cand_1', { items: r.scheds.ta_cand_1.items, note: 'x' }, 'save']);
ok('saving the schedule again keeps the marks', r.scheds.ta_cand_1.coord.v_ltn.ask === 'yes' && r.scheds.ta_cand_1.coord.v_ltn.ride === 'booked');
await call('outreachSaveSched', ['otto', '1234', 'siemreap', 'ta_cand_1', { items: ITEMS, note: '' }, 'save']);

console.log('=== the page ===');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) { let b = ''; for await (const c of req) b += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(await rr.text()); return; }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(r2 => srv.listen(0, r2));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, small) {
  const ctx = await browser.newContext(small ? { viewport: { width: 320, height: 720 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(user + ' ' + e.message));
  await page.route('**fonts.g**', r2 => r2.abort());
  await page.addInitScript(u => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); }, user);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(300);
  await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Evangelism'; S.mmTab = ''; render(); window.scrollTo(0, 0); });
  await page.waitForSelector('#evHub', { timeout: 10000 }); await page.waitForTimeout(300);
  return { ctx, page };
}
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
let { ctx, page } = await open('eva');
const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.textContent.trim()));
ok('the tabs (Dec 2026): Dashboard, Calendar, Our tools, Our plan — local outreach is inside the Calendar', tabs[0] === 'Dashboard' && tabs[1] === 'Calendar' && !tabs.includes('Local outreach') && tabs.length >= 3, tabs.join(' | '));
ok('the Dashboard opens on My Home’s card: outreaches led, salvations, healings, at Community Night, and its buttons', (await page.$$eval('#evHero [data-evw]', b => b.map(x => x.getAttribute('data-evw')).join())) === 'led,salv,heal,cn' && (await page.$$eval('#evHeroQa [data-evgo]', b => b.map(x => x.getAttribute('data-evgo')).join())) === 'log,qr,plan,rota,ask');
ok('… then the quarter so far, the same four', (await page.$$('#evQuarter [data-evq]')).length === 4);
ok('no tap counters and no win strip any more', !(await page.$('#tdToday')) && !(await page.$('#tdBarWin')));
await page.waitForTimeout(600);
ok('… the figures come from the outreaches logged and Community Night (both loaded once)', await page.evaluate(() => !!(S.lo && S.lo.data) && !!(S.cni && S.cni.data)) && /\d/.test(await txt(page, '#evHero [data-evw="led"]')));
ok('the role is said, with its job description a tap away', /bridge between our teams and the ministries/.test(await txt(page, '#evRole')) && !!(await page.$('#evJob')));
ok('the team here is listed', /Harbour Church/.test(await txt(page, '#evTeams')) && /Here now/.test(await txt(page, '#evTeams')));
ok('this week’s visits, day by day, with what is asked and booked', (await page.$$('[data-evvisit]')).length === 2 && /They said yes/.test(await txt(page, '[data-evvisit^="ta_cand_1|v_ltn"]')) && /Booked/.test(await txt(page, '[data-evvisit^="ta_cand_1|v_ltn"]')));
ok('the ministries to ask: Sports not yet, LTN (a yes) not listed', /Sports/.test(await txt(page, '#evAsk')) && !(await page.$('[data-evask="Community Service|LTN"]')));
await page.click('[data-evaskset="ta_cand_1|v_sport|yes"]'); await page.waitForTimeout(700);
ok('a tap marks Sports’ visit a yes, and it leaves the list', mem['outreach:siemreap'].scheds.ta_cand_1.coord.v_sport.ask === 'yes' && !(await page.$('[data-evask="Youth Education|Sports"]')));
ok('transport: the LTN visit (outside) is booked, folded under Booked', /1 booked/.test(await txt(page, '#evRide')) && /Nothing to book/.test(await txt(page, '#evRide')));
await page.evaluate(() => { S.or.data.scheds.ta_cand_1.coord.v_ltn.ride = 'need'; render(); });
await page.click('[data-evrideopen="ta_cand_1|v_ltn"]'); await page.fill('#evRideNote', 'Van with Dara, 7:15'); await page.click('#evRideSave'); await page.waitForTimeout(700);
ok('booking a ride with a note from the page', mem['outreach:siemreap'].scheds.ta_cand_1.coord.v_ltn.rideNote === 'Van with Dara, 7:15');
await page.click('[data-mmtab="orsched"]'); await page.waitForTimeout(800);
ok('Team calendar is the shared schedule, editable', !!(await page.$('#orSched')) && /Harbour Church/.test(await txt(page, '#orSched')));

console.log('=== evangelism highlighted, the calendar, Coming up ===');
/* Dec 2026, Andrew: "things that are marked evangelism, can you highlight that? … a calendar view of all the teams and the ability to check off
   which teams schedule you want to see together" — and for Outreach Teams: "a list of what's coming … different color … a line in where it's at" */
const T0 = day(0);
await page.evaluate(([d1, d0]) => { const sc = S.or.data.scheds.ta_cand_1;
  sc.items = sc.items.concat([{ id: 'v_ev', min: 'Community Service|Evangelism', date: d1, from: '14:00', to: '16:00', freq: 'none' },
    { id: 'v_early', min: 'Youth Education|Sports', date: d0, from: '00:00', to: '00:15', freq: 'none' }]); sc.pub.items = sc.items; S.or.data._occ = null;
  S.mmTab = 'evhub'; render(); }, [D1, T0]);
await page.waitForSelector('#evHub');
ok('This week: the evangelism visit is highlighted 📣, the others are not', !!(await page.$('[data-evvisit^="ta_cand_1|v_ev"].evHi')) && !(await page.$('[data-evvisit^="ta_cand_1|v_ltn"].evHi')));
if (process.env.OR_SHOTS) { await page.$eval('#evWeek', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/ev-week.png' }); }
ok('… each visit in its team’s colour', await page.$eval('[data-evvisit^="ta_cand_1|v_ltn"]', e => /cal-/.test(e.className)));
await page.click('.mmTabs [data-mmtab="orsched"]'); await page.waitForSelector('#evCalSeg');
ok('the Calendar tab: the teams’ schedule and local outreach, one tap apart', !!(await page.$('[data-evcal="teams"].on')) && !!(await page.$('[data-evcal="local"]')));
await page.click('[data-evcal="local"]'); await page.waitForSelector('#loPage');
ok('… local outreach is right there', !!(await page.$('#loPage')));
await page.click('[data-evcal="teams"]'); await page.waitForTimeout(400);
await page.evaluate(() => { S.or.trip = ''; S.or.form = null; S.or.view = 'cal'; S.or.teamsOpen = true; render(); }); await page.waitForSelector('#orCal', { timeout: 5000 });
ok('the teams’ calendar with the tick list of teams open', !!(await page.$('#orCalTeams [data-orcaltick]')) && await page.evaluate(() => S.mmTab === 'orsched' && S.or.view === 'cal'));
ok('… and says evangelism is highlighted, with how many this week', /Evangelism is highlighted/.test(await txt(page, '#orEvBar')) && /1 in the next 7 days/.test(await txt(page, '#orEvBar')), await txt(page, '#orEvBar'));
await page.click('#orCalTeamsDone'); await page.waitForTimeout(200);
await page.evaluate(d => { S.or.cmon = d.slice(0, 7); S.or.cday = d; render(); }, D1); await page.waitForSelector('#orCalSel');
ok('the day’s list: Evangelism outlined and marked, LTN not', !!(await page.$('#orCalSel .orCalItem.evHi')) && (await page.$$('#orCalSel .orCalItem')).length >= 2 && (await page.$$('#orCalSel .orCalItem.evHi')).length === 1);
if (process.env.OR_SHOTS) { await page.$eval('#orEvBar', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/ev-day.png' }); }
await page.click('#orEvOnly'); await page.waitForTimeout(200);
ok('“📣 Evangelism only” shows just the evangelism', (await page.$$('#orCalSel .orCalItem')).length === 1 && !!(await page.$('#orEvOnly[aria-pressed="true"]')));
await page.click('#orEvOnly'); await page.waitForTimeout(200);
await page.click('[data-orcview="week"]'); await page.evaluate(d => { S.or.cwk = ''; S.or.cday = d; render(); }, D1); await page.waitForSelector('#orCalWeek');
if (process.env.OR_SHOTS) { await page.$eval('#orCalView', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/ev-cw.png' }); }
ok('the week: the evangelism block is outlined and marked', !!(await page.$('#orCalWeek .orBlock.evHi')));
{ await page.evaluate(() => { S.or.cwk = ''; S.or.cday = ''; render(); }); await page.waitForSelector('#orCalWeek');   // this week (a day picked on Sunday would open next week's)
  /* the line is drawn only while now is inside the week's hours, which follow what is on it — so the test asks the week, not the clock */
  const w = await page.evaluate(() => { const wk = document.getElementById('orCalWeek'), h0 = Number(wk.getAttribute('data-orh0')), hrs = Number(wk.getAttribute('data-orhrs')), nm = orMin_(orNowHm_());
    return { today: !!document.querySelector('#orCalWeek .orWkCol.today'), inside: nm >= h0 && nm <= h0 + hrs * 60, line: !!document.querySelector('#orCalWeek .orWkCol.today .orNowLine'), nm, h0, hrs }; });
  ok('… and a red line across today at the time it is now', w.today && w.line === w.inside, JSON.stringify(w)); }
await page.click('[data-orcview="list"]'); await page.waitForSelector('#orCalList');
ok('☰ Coming up: day by day from today, each visit in its team’s colour', (await page.$$('#orCalList .orListDay')).length >= 2 && await page.$eval('#orCalList .orCalItem', e => /cal-/.test(e.className)) && /Today/.test(await txt(page, '#orCalList .orListDay.today h4')));
if (process.env.OR_SHOTS) { await page.$eval('#orCalView', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/ev-list.png' }); }
ok('… today has the “Now” line', !!(await page.$('#orCalList .orListDay.today .orNowRow')) && /Now ·/.test(await txt(page, '#orCalList .orNowRow')));
{ const hm = new Date(Date.now() + 7 * 3600e3).toISOString().slice(11, 16);
  ok('… what is already over today is greyed', hm >= '00:15' ? !!(await page.$('#orCalList [data-orcalgo$="|v_early|' + T0 + '"].past')) : true, hm); }
ok('… and the evangelism visit is highlighted there too', !!(await page.$('#orCalList .orCalItem.evHi')));
await page.click('#orListMore'); await page.waitForTimeout(200);
ok('… Show more days goes on', await page.evaluate(() => S.or.listN === 28));
await page.evaluate(() => { S.or.cview = 'month'; S.or.listN = 0; render(); });
await page.evaluate(() => { S.mmTab = 'evhub'; render(); }); await page.waitForSelector('#evHub');
await page.click('#evRole summary'); await page.click('#evJob'); await page.waitForTimeout(500);
ok('the EV leader’s job description says it: the bridge, and transport', /bridge between the inside and outside ministries/.test(await page.innerText('body')) && /Book transport for teams/.test(await page.innerText('body')));
await ctx.close();
/* Outreach Teams' own page: Today has what is coming today and tomorrow, not highlighted (that is Evangelism's) */
({ ctx, page } = await (async () => { const c = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' }), p = await c.newPage();
  p.on('pageerror', e => errors.push('otto ' + e.message)); await p.route('**fonts.g**', r2 => r2.abort());
  await p.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'otto', pin: '1234' })); });
  await p.goto(BASE + '/teams.html', { waitUntil: 'load' }); await p.waitForSelector('nav.bottom button', { timeout: 15000 });
  await p.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = ''; render(); });
  await p.waitForSelector('#orTodayComing', { timeout: 10000 }); return { ctx: c, page: p }; })());
await page.evaluate(([d1, d0]) => { const sc = S.or.data.scheds.ta_cand_1;
  sc.items = sc.items.concat([{ id: 'v_ev', min: 'Community Service|Evangelism', date: d1, from: '14:00', to: '16:00', freq: 'none' }]); sc.pub.items = sc.items; S.or.data._occ = null; render(); }, [D1, T0]);
await page.waitForSelector('#orTodayComing');
if (process.env.OR_SHOTS) { await page.$eval('#orTodayComing', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/ot-today.png' }); }
ok('Outreach Teams’ Today: “Coming up · today and tomorrow” with each team in its colour', /Coming up/.test(await txt(page, '#orTodayComing')) && !!(await page.$('#orTodayComing .orLegend[class*="cal-"]')) && !!(await page.$('#orTodayList .orListDay.today .orNowRow')));
ok('… tomorrow’s visits are there, and nothing is highlighted on this page', (await page.$$('#orTodayList [data-orcalgo]')).length >= 2 && !(await page.$('#orTodayList .evHi')));
await page.click('#orTodayAll'); await page.waitForSelector('#orCalList', { timeout: 5000 });
ok('… “See everything coming” opens the schedules’ Coming up', await page.evaluate(() => S.mmTab === 'orsched' && S.or.cview === 'list'));
await ctx.close();
({ ctx, page } = await open('eva', true));
ok('fits 320px', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1);
await ctx.close();
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
