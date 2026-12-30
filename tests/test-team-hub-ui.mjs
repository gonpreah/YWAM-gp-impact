/* Outreach Teams' Dashboard (teams/82-teamhub.js) against the real api.js: what is still missing for each team and where a tap goes, for its leader,
   for someone with no portal access, the visits to mark, the asks, the messages to copy, the empty page. Every name is made up. TH_SHOTS=<folder>
   saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { seed, day } from './teamhub-fixtures.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const TMP = tmpDir('team-hub-ui'), SHOTS = process.env.TH_SHOTS || ''; process.env.GP_SEED_DATA = 'off';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js'); seed(mem);
const calls = [], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }; let broken = false;
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { const fn = JSON.parse(b || '{}').fn; calls.push(fn); if (broken && fn === 'thGet') { res.writeHead(500); res.end('{"error":"x"}'); return; }
    const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const f = path.join(PUBLIC, req.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function open(user, o) {
  o = o || {}; const ctx = await br.newContext(Object.assign({ timezoneId: 'Asia/Phnom_Penh', permissions: ['clipboard-read', 'clipboard-write'] }, o.wide ? { viewport: { width: 1180, height: 900 } } : Object.assign({}, devices['iPhone 13'], o.w ? { viewport: { width: o.w, height: 720 } } : {})));
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-notype-test', '1'); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button', { state: 'attached' }); await page.waitForTimeout(500);
  await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; render(); }); await page.waitForTimeout(900); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => { scrollTo(0, 0); const n = document.querySelector('nav.bottom'); if (n && innerWidth < 700) n.style.visibility = 'hidden'; document.querySelectorAll('.toast,#toast,#msg').forEach((e) => { e.style.visibility = 'hidden'; }); }); await p.waitForTimeout(150); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText.replace(/\s+/g, ' ').trim()).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const back = async (p) => { await p.evaluate(() => { S.view = 'ministry'; S.mmTab = 'teams'; render(); scrollTo(0, 0); }); await p.waitForTimeout(500); };
const card = (id) => '[data-thteam="' + id + '"]', line = (id, k) => card(id) + ' [data-thk="' + k + '"]';

const p = await open('lea');
ok('it opens on its own Dashboard, the other tabs as they were', !!(await p.$('#thDash')) && (await txt(p, '.mmTabs')) === 'Dashboard Database Our tools Our plan', await txt(p, '.mmTabs'));
ok('asked once', calls.filter((c) => c === 'thGet').length === 1, calls.filter((c) => c === 'thGet').length);
const hero = await txt(p, '#thHero'); ok('the head: how much is ours to do now, who is here, who is next', /\d+ things to do now/.test(hero) && /1 team here · 3 people/.test(hero) && /Next: Riverside Youth, in 6 days/.test(hero), hero); ok('… and one thing to start with, on the team that is here', /Start with/.test(hero) && /Harbour Church/.test(await txt(p, '#thFirst')));
const R = await txt(p, card('t_riv')); ok('a team coming soon says how ready it is and what is missing', /\d of 12 ready · .* missing/.test(R) && /in 6 days/.test(R) && /Urgent/.test(R), R);
ok('… the longest overdue first, three lines, the rest a tap away', (await p.$$(card('t_riv') + ' .thLine')).length === 3 && /Someone|can’t host/.test(await txt(p, line('t_riv', 'visits'))), await txt(p, card('t_riv') + ' .thLines')); await p.click(card('t_riv') + ' .thMore'); ok('… all of them', (await p.$$(card('t_riv') + ' .thLine')).length > 5);
ok('a team further off is one line until tapped', !(await p.$(card('t_hill') + ' .thLines')) && /in 6 weeks/.test(await txt(p, card('t_hill')))); await p.click(card('t_hill') + ' .thHead'); ok('… then its lines', !!(await p.$(line('t_hill', 'call1'))));
ok('nothing wanted yet from a team 75 days away', /0 of 4 ready|2 of 4 ready|1 of 4 ready/.test(await txt(p, card('t_lake'))) && /on time so far/.test(await txt(p, card('t_lake'))), await txt(p, card('t_lake')));
ok('a line done in the portal goes to that application', (await p.$eval(line('t_riv', 'flights'), (a) => a.getAttribute('href') + a.target)) === 'portal.html?open=c_riv_blank');
await p.click(card('t_riv') + ' .thAllList summary'); ok('the whole list says what waits on what', /After our letter/.test(await txt(p, card('t_riv') + ' .thAllList')) && /✓ Passport copies Done/.test(await txt(p, card('t_riv') + ' .thAllList')), await txt(p, card('t_riv') + ' .thAllList'));
ok('today’s and tomorrow’s visits are still here, and so is the win of the day', !!(await p.$('#tdBarWin')) && /today and tomorrow/.test(await txt(p, '#orTodayComing')) && (await p.$$('#orTodayList [data-orcalgo]')).length >= 1);
ok('a birthday in the stay', /Ana Birch/.test(await txt(p, card('t_harb') + ' .thBday')) && !/Ben Cole/.test(await txt(p, '#thDash')));
ok('no page wider than the phone; every tap 42 high', (await over(p)) <= 0 && (await p.$$eval('#thDash button, #thDash a, #thDash summary', (x) => x.filter((e) => e.offsetParent && !e.closest('#orToday') && e.getBoundingClientRect().height < 41.5).map((e) => e.innerText))).length === 0, await p.$$eval('#thDash button, #thDash a, #thDash summary', (x) => x.filter((e) => e.offsetParent && !e.closest('#orToday') && e.getBoundingClientRect().height < 41.5).map((e) => e.innerText)));
await shot(p, 'dash');

/* visits, marked here */
await p.click(line('t_harb', 'visits')); ok('the visits open under the line, whichever is not sorted out', /LTN/.test(await txt(p, card('t_harb') + ' .thVis')) && /and 2 more days/.test(await txt(p, card('t_harb') + ' .thVis')) && !/YDC/.test(await txt(p, card('t_harb') + ' .thVis')), await txt(p, card('t_harb') + ' .thVis')); await shot(p, 'visits');
await p.click('[data-th="mark|t_harb|v1|ask|yes"]'); await p.waitForTimeout(400); ok('they said yes: next, the ride', mem['outreach:siemreap'].scheds.t_harb.coord.v1.ask === 'yes' && !!(await p.$('[data-th="mark|t_harb|v1|ride|booked"]'))); await p.click('[data-th="mark|t_harb|v1|ride|booked"]'); await p.waitForTimeout(400);
ok('… booked: the line is gone, and the schedule on this phone knows', !(await p.$(line('t_harb', 'visits'))) && (await p.evaluate(() => S.or.data.scheds.t_harb.coord.v1.ride)) === 'booked');

/* messages */
await p.click('[data-th="msg|team|t_riv"]'); let m = await p.$eval('#thMsgT', (e) => e.value); ok('a message to the team lists only what the team owes', /Riverside Youth/.test(m) && /flight details/.test(m) && /photo/.test(m) && !/passport|Beds|call/i.test(m), m); await p.fill('#thMsgT', m + '\nPS bring hats'); await p.evaluate(() => render()); ok('… what is typed survives a redraw', /hats/.test(await p.$eval('#thMsgT', (e) => e.value))); await shot(p, 'message');
await p.click('[data-th="copy"]'); await p.waitForTimeout(200); ok('… copied as changed', /hats/.test(await p.evaluate(() => navigator.clipboard.readText())));
await p.click('[data-th="msg|hosp|t_riv"]'); m = await p.$eval('#thMsgT', (e) => e.value); ok('beds, for someone who can’t book them: a message for Hospitality', /14 people/.test(m) && /8 beds are booked/.test(m), m); await p.click('[data-th="msgNo"]');
await p.click('[data-th="msg|thanks|t_mill"]'); m = await p.$eval('#thMsgT', (e) => e.value); ok('a thank-you with what God did, and the last numbers asked for kindly', /Old Mill Team/.test(m) && /120 people heard the gospel and 7 gave their lives/.test(m) && /last numbers/.test(m), m); await p.click('[data-th="copy"]'); await p.waitForTimeout(200); ok('… the button remembers', /Thank-you copied/.test(await txt(p, '[data-thleft="t_mill"]')));
await p.click('[data-th="msg|thanks|t_val"]'); ok('a team from Cambodia is written to in Khmer', /សូមអរគុណ/.test(await p.$eval('#thMsgT', (e) => e.value))); await p.click('[data-th="msgNo"]');

/* what others ask */
ok('Church Partnerships asks for a team: who, what, where', /A team for River Church/.test(await txt(p, '#thAsks')) && /From Church Partnerships/.test(await txt(p, '#thAsks')) && !/Our own job|SECRET/.test(await txt(p, '#thAsks'))); await p.click('[data-th="yes|k_ask"]'); await p.waitForTimeout(500); ok('… yes: it is on the task list', mem.gpTasks.tasks.find((t) => t.id === 'k_ask').status === 'open' && !(await p.$('[data-thask]')) && /River Church/.test(await txt(p, '#thPromised')));

/* where the taps go, and nothing lost */
await p.click(line('t_riv', 'schedule')); await p.waitForTimeout(500); ok('the schedule opens on that team', !!(await p.$('#orTeam')) && (await p.evaluate(() => S.or.trip)) === 't_riv'); await back(p);
await p.click('[data-th="db|t_riv"]'); await p.waitForTimeout(700); ok('its card in the Database', !!(await p.$('[data-teamcard="t_riv"]')) && (await p.$eval('[data-teamcard="t_riv"]', (e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }))); await back(p);
await p.click('#thNew [data-th="add"]'); await p.waitForTimeout(600); ok('Add a team opens the form', !!(await p.$('#teamFormCard'))); await p.evaluate(() => { S.teamForm = null; }); await back(p);
await p.click('#thNew [data-th="link"]'); await p.waitForTimeout(150); ok('the application link', (await p.evaluate(() => navigator.clipboard.readText())).endsWith('/portal.html?campus=siemreap&apply=team')); await p.click('#goTeamsDb'); await p.waitForTimeout(400); ok('the Database door still works', !!(await p.$('#teamsPage')));
await p.click('.mmTabs [data-mmtab="mmtools"]'); await p.waitForTimeout(200); ok('every tool is where it was', (await p.$$eval('.mmTool', (x) => x.map((e) => e.getAttribute('data-mmtab')).join())).includes('orsched,localout,ordir,orhunt,orchurch'), await p.$$eval('.mmTool', (x) => x.map((e) => e.getAttribute('data-mmtab')).join()));
{ const n = calls.filter((c) => c === 'thGet').length; mem['hosp:siemreap'].bookings[1].count = 14; await back(p); await p.waitForTimeout(400); ok('come back to and it is asked again: the beds are booked now', calls.filter((c) => c === 'thGet').length === n + 1 && !(await p.$(line('t_riv', 'rooms')))); }

/* someone who can’t open the portal */
const s = await open('sok'); ok('no portal access: no link to it anywhere', !(await s.$('#thDash a[href*="portal.html"]'))); await s.click(card('t_riv') + ' .thMore'); await s.click(line('t_riv', 'flights')); ok('… a tap says who can', /Lea Host or an admin can open it/.test(await txt(s, '.thWhy')), await txt(s, '.thWhy')); await s.context().close();
mem['hosp:siemreap'].bookings[1].count = 2; const h2 = await open('hos'); await h2.click(card('t_riv') + ' .thMore'); await h2.click(line('t_riv', 'rooms')); await h2.waitForTimeout(500); ok('one of Hospitality’s people goes straight to the requests', (await h2.evaluate(() => S.view + S.hospTab)) === 'hospstays' && !!(await h2.$('#hospWaiting'))); await h2.context().close();
const e = await open('eva'); await e.evaluate(() => { S.mmBrowseMinistry = 'Evangelism'; render(); }); await e.waitForTimeout(500); ok('Evangelism’s page is its own, unchanged', !!(await e.$('#evHub')) && !(await e.$('#thDash'))); await e.context().close();

/* Khmer, small, dark; wide */
const k = await open('lea', { lang: 'km', theme: 'dark', w: 320 }); ok('Khmer at 320px: in Khmer, nothing cut off', /ត្រូវធ្វើឥឡូវ/.test(await txt(k, '#thHero')) && (await over(k)) <= 0, await over(k)); ok('… its text no smaller than 12.5px', (await k.$$eval('#thDash *', (x) => x.filter((e) => e.children.length === 0 && e.textContent.trim() && e.offsetParent && !e.closest('#orToday') && parseFloat(getComputedStyle(e).fontSize) < 12.5).map((e) => e.textContent))).length === 0); await shot(k, 'km-dark-320'); await k.context().close();
const w = await open('lea', { wide: true }); ok('wide: fits', (await over(w)) <= 0); await shot(w, 'wide'); await w.context().close(); const dk = await open('lea', { theme: 'dark' }); await shot(dk, 'dark'); await dk.context().close();

/* nothing yet; the server away */
mem.teamTrips = []; mem.gpTasks = { lists: [], tasks: [] }; const n = await open('lea'); ok('no teams: says how to start', /No teams here or coming yet/.test(await txt(n, '#thHero')) && /application link/.test(await txt(n, '#thHero')) && !!(await n.$('#thHero [data-th="link"]')) && !!(await n.$('#thHero [data-th="add"]')) && !(await n.$('.thCard'))); await shot(n, 'empty'); await n.context().close();
broken = true; const b = await open('lea'); ok('a server that fails says so, the Database still a tap away', /didn’t load/.test(await txt(b, '#thDash')) && !!(await b.$('#goTeamsDb'))); broken = false; await b.click('[data-th="retry"]'); await b.waitForTimeout(500); ok('… Try again works', !!(await b.$('#thHero')));
ok('no page errors', !errs.length, errs); await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
