/* One team, two campuses, on the pages (public/portal.html's small card, portal-share.js, the team's app, Teams on campus) against the real api.js: the
   suggestion on the application and where it stands on the dashboard, the other campus's answer, splitting a team's dates from staff, both campuses'
   calendar, one team's page with travel and notes. Every name is made up. ST_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { seed, day } from './shareteams-fixtures.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const TMP = tmpDir('share-teams-ui'), SHOTS = process.env.ST_SHOTS || ''; process.env.GP_SEED_DATA = 'off';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js'); seed(mem);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const f = path.join(PUBLIC, req.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function page_(o) {
  const ctx = await br.newContext(Object.assign({}, devices['iPhone 13'], { timezoneId: 'Asia/Phnom_Penh', deviceScaleFactor: 2, viewport: { width: o.w || 390, height: 780 } }));
  await ctx.addInitScript(([k, u, lang, th]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-notype-test', '1'); if (th) localStorage.setItem('gp-theme', th); }, [o.key, o.user, o.lang || 'en', o.theme || '']);
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errs.push(o.user + ': ' + e)); p.on('dialog', (d) => d.accept()); return p;
}
async function portal(user, o) { const p = await page_(Object.assign({ key: 'gp-portal', user }, o)); await p.goto(BASE + '/portal.html' + ((o && o.q) || '')); await p.waitForFunction(() => typeof P !== 'undefined' && P.boot); await p.waitForTimeout(400); return p; }
async function staff(user, o) { const p = await page_(Object.assign({ key: 'gp-staff', user }, o)); await p.goto(BASE + '/teams.html'); await p.waitForSelector('nav.bottom button', { state: 'attached' }); await p.waitForTimeout(600); return p; }
const teamsTab = async (p, cal) => { await p.evaluate((c) => { P.what = 'team'; P.sel = null; P.shrCal = c; P.sht = null; render(); scrollTo(0, 0); }, !!cal); await p.waitForTimeout(700); };
const txt = (p, s) => p.$eval(s, (e) => e.innerText.replace(/\s+/g, ' ').trim()).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const shot = async (p, n, sel) => { if (!SHOTS) return; await p.evaluate(() => { document.querySelectorAll('nav.bottom,.toast,#toast,#msg').forEach((e) => { e.style.visibility = 'hidden'; }); }); if (sel) await p.$eval(sel, (e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 150)); await p.waitForTimeout(200); await p.screenshot({ path: SHOTS + '/' + n + '.png' }); };
const nice = (iso) => String(Number(iso.slice(8)));
const share = (id) => (mem.teamShares.list || []).find((x) => x.tripId === id || x.cand === id);

/* ---------- 1. the application: a small card, only a suggestion ---------- */
let p = await portal('rae'); await p.evaluate(() => openForm_()); await p.waitForTimeout(300);
const toTrip = async (q) => { await q.evaluate(() => { for (let i = 0; i < 12 && !document.querySelector('.stayRow'); i++) { P.formSec = i; render(); } }); await q.waitForTimeout(200); };
await toTrip(p);
const C = '#stopCard';
ok('the card sits right after the days with us', await p.evaluate(() => { const a = document.querySelector('.stayRow'), b = document.getElementById('stopCard'); return !!a && !!b && a.nextElementSibling === b; }));
const T0 = await txt(p, C); ok('in Andrew’s words, short', /^Visit Poipet too\? Our border campus would love to host you\. Before After Not this time$/.test(T0) && !/Thai|short|skip|no thanks/i.test(T0), T0);
const box = await p.evaluate(() => { const c = document.getElementById('stopCard').getBoundingClientRect(), b = [...document.querySelectorAll('#stopCard [data-stp]')].map((x) => x.getBoundingClientRect()); return { h: c.height, row: new Set(b.map((x) => Math.round(x.top))).size, tap: Math.min(...b.map((x) => x.height)) }; });
ok('small: under 150px, three buttons in one row, big enough to tap', box.h < 150 && box.row === 1 && box.tap >= 44, box); ok('nothing runs off the side', (await over(p)) <= 0, await over(p));
await shot(p, '1-card', C);
await p.click(C + ' [data-stp$="|after"]'); await p.waitForTimeout(250);
const L1 = await txt(p, C); ok('picked: one line with the dates and Change, and who will confirm', /^Poipet .* 5 nights We’ll ask Poipet\. They will confirm your dates\. Change/.test(L1) && !(await p.$('.stopBtns')), L1);
const it = await p.evaluate(() => P.answers.itinerary); ok('… it is a stop of the same trip, starting the day they leave us', it.length === 2 && it[1].campus === 'poipet' && it[1].from === day(60) && it[1].to === day(65) && it[0].to === day(60), it);
ok('“Add another location” is still there, and works beside it', !!(await p.$('.stayAdd'))); await shot(p, '2-card-chosen', C);
await p.click('.stayAdd'); await p.waitForTimeout(200); ok('… both', (await p.$$('.stayRow')).length === 2 && !!(await p.$(C + '.set')) && (await p.evaluate(() => P.answers.itinerary.length)) === 3, await p.evaluate(() => P.answers.itinerary));
await (await p.$$('.stayRow input[type=text], .stayRow input:not([type])')).pop().fill('Battambang'); await p.click(C + ' [data-stp^="open|"]'); await p.waitForTimeout(250);
ok('Change: the three choices again with this one marked, and its dates', (await p.$eval(C + ' [data-stp$="|after"]', (e) => e.getAttribute('aria-pressed'))) === 'true' && !!(await p.$(C + ' .stayDates'))); await shot(p, '3-card-change', C);
await p.evaluate(([a, b]) => { const r = P.answers.itinerary.find((x) => x.campus); r.from = a; r.to = b; P.cal = null; render(); }, [day(57), day(63)]); await p.click(C + ' [data-stp^="close|"]'); await p.waitForTimeout(200);
ok('days that run into ours are pointed out', /also days in Siem Reap/.test(await txt(p, C)), await txt(p, C));
await p.click(C + ' [data-stp^="open|"]'); await p.click(C + ' [data-stp$="|no"]'); await p.waitForTimeout(250);
const no = await p.evaluate(() => P.answers.itinerary); ok('Not this time: one quiet line, the stop gone, the other place kept', /^Poipet: not this time Change$/.test(await txt(p, C)) && no.length === 2 && no[1].place === 'Battambang' && no[0].other === 'no', [await txt(p, C), no]); await shot(p, '4-card-no', C);
await p.evaluate(() => { P.answers.itinerary[1].place = 'YWAM Poipet'; delete P.answers.itinerary[0].other; render(); }); await p.waitForTimeout(150);
ok('Poipet typed in by hand is known, and nobody is asked twice', !(await p.$(C)) && /our other campus/.test(await txt(p, '.stopTyped')), await txt(p, '.stopTyped')); await p.context().close();
for (const [w, lang] of [[320, 'en'], [320, 'km'], [390, 'km']]) { const q = await portal('rae', { w, lang }); await q.evaluate(() => { P.answers.itinerary = [P.answers.itinerary[0]]; openForm_(); }); await toTrip(q); ok('the card fits at ' + w + ' in ' + lang, !!(await q.$(C)) && (await over(q)) <= 0, await over(q)); await shot(q, '1-card-' + w + '-' + lang, C); await q.context().close(); }

p = await portal('rae'); await p.evaluate(() => { P.boot.application.campus = 'poipet'; P.answers.itinerary = [{ base: true, place: 'YWAM Poipet', from: P.answers.itinerary[0].from, to: P.answers.itinerary[0].to }]; openForm_(); }); await toTrip(p);
ok('a team coming to Poipet is asked the other way round', /^Visit Siem Reap too\? Our Siem Reap campus would love to host you\./.test(await txt(p, C)), await txt(p, C)); await p.click(C + ' [data-stp$="|before"]'); await p.waitForTimeout(250); const bf = await p.evaluate(() => P.answers.itinerary[1]); ok('… Before: they leave the day they come to us', bf.campus === 'siemreap' && bf.place === 'YWAM Siem Reap' && bf.to === day(50) && bf.from === day(45), bf); await p.context().close();

/* ---------- 2. sent in: the same card on the team's dashboard ---------- */
p = await portal('pat'); ok('a team that applied before gets the same small card on its dashboard', /Visit Poipet too\?/.test(await txt(p, '#stopMine')), await txt(p, '#stopMine')); await shot(p, '5-dash-ask', '#stopMine');
await p.click('#stopMine [data-stp="me|after"]'); ok('… with the dates to change', (await p.inputValue('#stpF')) === day(30) && (await p.inputValue('#stpT')) === day(35)); await p.fill('#stpT', day(34)); await p.click('#stopMine [data-stp="save"]'); await p.waitForTimeout(700);
ok('sent: they see it was asked and who confirms', /We’ve asked Poipet\. They will confirm your dates\./.test(await txt(p, '#stopMine')) && share('ta_c_harb').st === 'asked', await txt(p, '#stopMine')); await shot(p, '6-dash-asked', '#stopMine');

/* ---------- 3. Poipet is asked, and offers other dates; the team takes them ---------- */
const v = await portal('vuthy'); await teamsTab(v); const ask = '[data-shask="' + share('ta_c_harb').id + '"]'; const A = await txt(v, ask);
ok('Poipet’s Teams tab leads with the question: who, how many, when, room for them', /Harbour Church 4 people · /.test(A) && /11 beds/.test(A) && /Yes/.test(A) && /Not this time/.test(A), A); ok('… no passports or answers in it', !/passport|Birch|Cole/.test(A)); await shot(v, '7-asked', '#shAsks'); ok('fits', (await over(v)) <= 0, await over(v));
await v.click(ask + ' [data-sht$="|other"]'); await v.fill('#shOf', day(31)); await v.fill('#shOt', day(34)); await v.fill('#shWhy', 'A wedding here on the first day.'); await shot(v, '8-offer', ask); await v.click('[data-sht="ansSend"]'); await v.waitForTimeout(600); ok('other dates offered', share('ta_c_harb').st === 'offered', share('ta_c_harb'));
await p.reload(); await p.waitForSelector('#stopMine'); const O = await txt(p, '#stopMine'); ok('the team sees the days offered, and why', /can host you on these days instead/.test(O) && /wedding/.test(O) && /These dates work/.test(O) && /Not this time/.test(O), O); await shot(p, '9-dash-offered', '#stopMine');
await p.click('#stopMine [data-stp="take"]'); await p.waitForTimeout(700); ok('… takes them, and it is settled', share('ta_c_harb').st === 'yes' && /Your two campuses Poipet said yes!/i.test(await txt(p, '#stopMine')), await txt(p, '#stopMine')); await shot(p, '10-dash-yes', '#stopMine'); ok('fits', (await over(p)) <= 0);

/* ---------- 4. staff split a team's dates ---------- */
const s = await portal('sophea'); await teamsTab(s, true); await s.click('[data-shbar="t_hand|siemreap"]'); await s.waitForTimeout(300); const G = '#shrPick';
ok('a team added by hand is shared from the calendar', !!(await s.$(G + ' [data-sht="form|t_hand"]')), await txt(s, G)); await s.click(G + ' [data-sht="form|t_hand"]'); await s.waitForTimeout(500);
await s.fill('[data-shti="day"]', day(18)); await s.dispatchEvent('[data-shti="day"]', 'change'); await s.waitForTimeout(700); const F = await txt(s, '.shForm');
ok('split: the same nights shared out, both halves with their nights', /Siem Reap .*6 nights/.test(F) && /Poipet .*4 nights/.test(F), F); ok('… and what would fall outside is said before anything is asked', /visit|LTN/i.test(await txt(s, '.shOut')), await txt(s, '.shOut'));
await s.fill('[data-shti="note"]', 'Can you take this team for these dates?'); await shot(s, '11-split', '.shForm'); ok('fits', (await over(s)) <= 0, await over(s)); await s.click('[data-sht="ask"]'); await s.waitForTimeout(700);
ok('asked, and our own dates are as they were', share('t_hand').st === 'asked' && mem.teamTrips.find((t) => t.id === 't_hand').to === day(22) && !!(await s.$(G + ' [data-sht^="back|"]')), await txt(s, G));
await teamsTab(v); const ask2 = '[data-shask="' + share('t_hand').id + '"]'; ok('Poipet reads the note', /Can you take this team/.test(await txt(v, ask2)), await txt(v, ask2)); await shot(v, '12-asked-note', ask2); await v.click(ask2 + ' [data-sht^="ansYes|"]'); await v.waitForTimeout(700);
ok('yes: now our dates move, and it is a team at both', mem.teamTrips.find((t) => t.id === 't_hand').to === day(18) && mem.teamTrips.some((t) => t.shareOf === 't_hand' && t.campus === 'poipet' && t.from === day(18) && t.to === day(22)));

/* ---------- 5. one calendar, and one team's page ---------- */
await teamsTab(s, true);
// The calendar opens a week back, so from a Thursday on the Poipet half (day 18) is past its four weeks: look from this Monday, so the check holds on any day.
await s.evaluate(() => { const T = shrSt_(); T.at = shrMonday_(T.d.today); render(); }); await s.waitForTimeout(300);
ok('both campuses on one calendar, a lane each', (await s.$$('[data-shlane]')).length === 2 && (await s.$$eval('.shSeg3 button', (b) => b.map((x) => x.textContent))).join('|') === 'Both|Siem Reap|Poipet'); ok('a shared team has a bar in each', (await s.$$('[data-shbar^="t_hand|"]')).length === 2 && (await s.$$('[data-shbar^="t_river|"]')).length === 1, await s.$$eval('[data-shbar]', (b) => b.map((x) => x.getAttribute('data-shbar')))); ok('fits', (await over(s)) <= 0, await over(s)); await shot(s, '13-calendar', '#shTab');
await s.click('[data-sht="camp|poipet"]'); await s.waitForTimeout(200); ok('Poipet: its lane alone', (await s.$eval('[data-shlane="siemreap"]', (e) => getComputedStyle(e).display)) === 'none'); await s.click('[data-sht="camp|all"]'); await s.waitForTimeout(200);
await s.click('[data-shbar="t_river|poipet"]'); await s.waitForTimeout(250); ok('the other campus’s team opens to read, nothing to change', /River Team/i.test(await txt(s, '#shrPick')) && !(await s.$('#shrPick [data-sht^="form|"], #shrPick .shWrite')), await txt(s, '#shrPick'));
await s.click('[data-shbar^="t_hand|siemreap"]'); await s.waitForTimeout(300); if (!(await s.$('#shrPick .shTeam'))) await s.click('#shrPick [data-sht^="open|"]'); await s.waitForTimeout(200);
await s.click('#shrPick [data-sht^="hand|"]'); await s.fill('#shHt', '07:30'); await s.fill('#shHh', 'Van from the base'); await s.fill('#shHw', 'Vuthy Host'); await s.click('[data-sht="handSave"]'); await s.waitForTimeout(500);
await s.fill('#shrPick .shWrite input', 'They love games with the children.'); await s.press('#shrPick .shWrite input', 'Enter'); await s.waitForTimeout(500); const H = await txt(s, '#shrPick');
ok('one team’s page: both stops, beds, schedule, how they travel, notes with who and which campus', /Siem Reap/.test(H) && /Poipet/.test(H) && /7:30 AM/.test(H) && /Vuthy Host drives/.test(H) && /Sophea Host · Siem Reap They love games/.test(H), H); ok('fits', (await over(s)) <= 0, await over(s)); await shot(s, '14-team', '#shrPick');
const n = await portal('vuthy', { q: '?share=' + share('t_hand').id }); await n.waitForSelector('#shrPick .shTeam'); ok('a phone notification opens that team', /They love games/.test(await txt(n, '#shrPick')) && !/share=/.test(n.url()), await txt(n, '#shrPick')); await shot(n, '15-from-alert', '#shrPick'); await n.context().close();
await s.evaluate(() => { P.shrCal = false; P.sel = 'c_harb'; P.filter = ''; P.campusFilter = ''; render(); }); await s.waitForTimeout(500); ok('a team’s record: first thing on Overview, where it is going', /Going to both campuses/.test(await txt(s, '#shRec')), await txt(s, '#shRec')); await s.click('#shRec [data-sht^="open|"]'); await s.waitForTimeout(200); ok('… both stops there too', /Poipet/.test(await txt(s, '#shRec .shTeam')) && (await over(s)) <= 0); await shot(s, '16-record', '#shRec');
const km = await portal('sophea', { lang: 'km', w: 320 }); await teamsTab(km, true); await km.click('[data-shbar="t_hand|siemreap"]'); await km.waitForTimeout(300); ok('it fits a 320px phone in Khmer', (await over(km)) <= 0, await over(km)); await shot(km, '17-km-320', '#shTab'); await km.context().close();

/* ---------- 6. nobody else, and the team's own app ---------- */
const keepB = mem.beta; mem.beta = {}; const b1 = await portal('sophea'); await teamsTab(b1); ok('in beta: nothing of it for Outreach Teams’ people', !(await b1.$('#shTab')) && !(await b1.$('#shRec'))); await b1.context().close();
const b2 = await portal('ada'); await teamsTab(b2); ok('… for a tester, all of it', !!(await b2.$('#shTab'))); await b2.context().close();
const b3 = await portal('rae'); await b3.evaluate(() => openForm_()); await toTrip(b3); ok('… and an applicant sees no card', !!(await b3.$('.stayRow')) && !(await b3.$('#stopCard'))); await b3.context().close();
const b4 = await staff('ada'); await b4.evaluate(() => { localStorage.setItem('gp-beta-view', '1'); S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'teams'; render(); }); await b4.waitForTimeout(900); ok('the GP app keeps one line, to the portal', (await b4.$eval('#thShare', (e) => e.getAttribute('href')).catch(() => '')) === 'portal.html?share=1', await txt(b4, '#thDash')); await shot(b4, '19-app-line', '#thShare'); await b4.context().close(); mem.beta = keepB;

/* ---------- Teams on campus, for everyone ---------- */
{ const keepT = JSON.stringify(mem.teamTrips); mem.teamTrips.find((x) => x.id === 't_river').from = day(-1); const c = await staff('caf'); await c.evaluate(() => teamsHereOpen_()); await c.waitForSelector('#guComing'); const one = await txt(c, '#thPage');
  ok('Teams on campus opens on my campus, with who is coming', (await c.$eval('[data-that].on', (e) => e.textContent)) === 'Siem Reap' && /Nobody is staying with us tonight/.test(one) && /Grace Youth/.test(one) && !/River Team/.test(one), one); await c.click('[data-that="poipet"]'); await c.waitForTimeout(200); ok('Poipet: the team there now, big', (await c.$$('#guNow .thTeam')).length === 1 && /River Team/.test(await txt(c, '.thTeam')), await txt(c, '#thPage'));
  await c.click('[data-that="all"]'); await c.waitForTimeout(200); const all = await txt(c, '#thPage'); ok('All: both, each with its campus', /River Team.*Poipet/i.test(all) && /Grace Youth Team Siem Reap/i.test(all), all); ok('fits', (await over(c)) <= 0); await shot(c, '20-teams-all', '#thPage'); await c.context().close();
  const c2 = await staff('caf', { w: 320, lang: 'km', theme: 'dark' }); await c2.evaluate(() => { teamsHereOpen_(); S.thAt = 'all'; }); await c2.waitForSelector('#guComing'); await c2.evaluate(() => render()); ok('… at 320px, in Khmer, dark', (await over(c2)) <= 0, await over(c2)); await shot(c2, '21-teams-km-dark', '#thPage'); await c2.context().close(); mem.teamTrips = JSON.parse(keepT); }
mem.candidates.find((x) => x.id === 'c_harb').stage = 'arrived'; const a = await page_({ key: 'gp-team', user: 'pat' }); await a.goto(BASE + '/teams.html?teamapp=1'); await a.waitForSelector('#teamHero'); await a.waitForTimeout(400);
ok('the team’s app: both campuses with their dates', /Siem Reap/.test(await txt(a, '#teamStops')) && /Poipet/.test(await txt(a, '#teamStops')), await txt(a, '#teamStops')); await shot(a, '18-app-home', '#teamStops');
await a.evaluate(() => document.querySelector('nav.bottom [data-tab="tnums"]').click()); await a.waitForTimeout(250); const N = await a.$$eval('.tnWeek .tnHead', (e) => e.map((x) => x.textContent)); ok('… and its weeks at each campus', N.some((x) => /Week 1 · Poipet/.test(x)) && N.some((x) => /Week 1 · Siem Reap/.test(x)), N);
ok('no script errors', errs.length === 0, errs.slice(0, 5));
await br.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
