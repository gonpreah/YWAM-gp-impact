/* Operations on My Ministry (Dec 2026, Andrew): the kitchen's Today (meals from the calendar, a new dish in one tap,
   the cooking schedule), hospitality's (beds made with the estimate before bookings, birthdays, events, SR Hospitality), Technical's
   Projects (a goal, a project finished with hours and a photo) and Maintenance (the usual checks in one tap, ticked); Campus
   Leadership gives Technical a project; fewer tabs; Khmer and 320px. Real api.js. */
import { pinAll } from './clock.mjs';
import { PUBLIC, REPO, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('ops-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
}
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_SEED_DATA = 'off';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st_k', name: 'Kim Cook', username: 'kim', email: 'k@e.com', dept: 'Skills Training', ministry: 'Culinary', birthday: '1990-12-25' }),
  mk({ id: 'st_h', name: 'Hana Host', username: 'hana', email: 'h@e.com', dept: 'Skills Training', ministry: 'Hospitality', birthday: '1992-03-05' }),
  mk({ id: 'st_t', name: 'Tom Tech', username: 'tom', email: 't@e.com', dept: 'Skills Training', ministry: 'Technical' }),
  mk({ id: 'st_cd', name: 'Cal Director', username: 'cal', email: 'c@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
];
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [{ id: 'b1', category: 'team', name: 'Team', from: '2026-10-28', to: '2026-11-02', count: 12, bedIds: [] }] };
mem.teamTrips = [{ id: 't2', campus: 'siemreap', name: 'Hope Team', from: '2026-03-01', to: '2026-03-20', size: 15, status: 'active', metrics: {} }];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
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
await pinAll('2026-12-16T10:00:00+07:00');
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(user + ' PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push(user + ' CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-ops-test', '1'); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}
async function toMin(page, dept, min) {
  await page.evaluate(a => { S.view = 'ministry'; S.mmBrowseDept = a.d; S.mmBrowseMinistry = a.m; S.mmTab = 'ministry'; render(); window.scrollTo(0, 0); }, { d: dept, m: min });
  await page.waitForTimeout(900);
}
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const tabs = (page) => page.$$eval('.mmTabs .gtTab', b => b.map(x => x.getAttribute('data-mmtab') || x.getAttribute('data-cafetab')));

console.log('=== the kitchen ===');
let { ctx, page } = await open('kim');
await toMin(page, 'Skills Training', 'Culinary');
ok('Kitchen: Today, Menu, Kitchen Finance, the Scorecard — no Our tools (Dec 2026: teams/83-cuhome.js)', (await tabs(page)).join() === 'opshome,cumenu,kfin,mmplan', (await tabs(page)).join());
await page.waitForSelector('#cuhToday'); const kToday = await txt(page, '#cuhToday');
await page.click('#cuhYear > summary');   // the year is folded at the foot of the kitchen's day
await page.waitForSelector('#opsPage[data-opskind="kitchen"]');
ok('meals prepared, counted from the calendar, with the holidays said', /Meals prepared/.test(await txt(page, '[data-opstile="meals"]')) && /national holidays/.test(await txt(page, '[data-opstile="meals"]')), await txt(page, '[data-opstile="meals"]'));
ok('today: breakfast, lunch and dinner', /Breakfast.*Lunch.*Dinner/.test(kToday), kToday);
ok('the cooking schedule is on the page', !!(await page.$('#goSchedEdit')));
await page.click('[data-opsopen="dish"]'); await page.fill('#opsName_dish', 'Fish amok'); await page.click('[data-opsadd="dish"]');
await page.waitForSelector('[data-opsdish]');
ok('a new dish in one tap: listed and counted', /Fish amok/.test(await txt(page, '#opsDishes')) && /1/.test(await txt(page, '[data-opstile="dishes"]')));
await ctx.close();

console.log('=== hospitality: a Dashboard, like My Home ===');
({ ctx, page } = await open('hana'));
await toMin(page, 'Skills Training', 'Hospitality');
const topTabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.textContent.trim()));
ok('Hospitality: Dashboard · Our tools · Scorecard (Our plan) · Finance last', topTabs.join('|') === 'Dashboard|Our tools|Scorecard|Finance', topTabs.join('|'));
await page.waitForSelector('#opsHero'); await page.waitForSelector('#opsWidgets', { timeout: 8000 }).catch(() => {});
ok('the card says tonight: no rooms set up yet', /No rooms set up/.test(await txt(page, '#opsHero')), await txt(page, '#opsHero'));
ok('… with the buttons used every day: SR Booking, Requests, Bed board, Event', /SR Booking/.test(await txt(page, '#opsQa')) && !!(await page.$('#opsQa #goHosp')) && /Requests/.test(await txt(page, '#opsQa')) && /Event/.test(await txt(page, '#opsQa')));
await page.waitForSelector('#opsYearStats');
ok('… and the year at its foot: beds made 27 (12 booked + 15 before bookings)', /27/.test(await txt(page, '[data-opstile="beds"]')), await txt(page, '#opsYearStats'));
ok('birthdays celebrated, and Kim\'s coming up', /1/.test(await txt(page, '[data-opstile="birthdays"]')) && /Kim Cook/.test(await txt(page, '#opsBdays')));
await page.click('#opsBeds summary'); await page.fill('#opsExtraN', '30'); await page.click('#opsExtraSave'); await page.waitForTimeout(900);
ok('others typed in are added: 57', /57/.test(await txt(page, '[data-opstile="beds"]')), await txt(page, '[data-opstile="beds"]'));
await page.click('[data-opsopen="event"]'); await page.fill('#opsName_event', 'Christmas party'); await page.fill('#opsPeople_event', '60'); await page.click('[data-opsadd="event"]');
await page.waitForSelector('[data-opsevent]', { state: 'attached' });
ok('an event hosted, from the card\'s ＋ Event (listed, folded, under the card)', /Christmas party/.test(await page.textContent('#opsEventsDone')) && /1/.test(await txt(page, '[data-opstile="events"]')));
await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForTimeout(500);
ok('Our tools: SR Booking', /SR Booking/.test(await txt(page, '.mmPane')) && !!(await page.$('.mmPane #goHosp')), await txt(page, '.mmPane'));
await page.click('.mmTabs [data-mmtab="opsdash"]'); await page.waitForSelector('#opsHero');
await page.click('#opsQa #goHosp'); await page.waitForTimeout(600);
ok('SR Booking opens the booking system', await page.evaluate(() => S.view === 'hosp'));
await ctx.close();
/* with rooms: tonight's numbers on the card */
mem['hosp:siemreap'].buildings = [{ id: 'bd1', name: 'Old Base' }];
mem['hosp:siemreap'].rooms = [{ id: 'r1', buildingId: 'bd1', name: '101', style: 'mixed', beds: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }, { id: 'd', label: 'D' }] }];
mem['hosp:siemreap'].bookings.push({ id: 'b9', category: 'guest', name: 'Visitor', from: '2026-12-16', to: '2026-12-18', count: 3, bedIds: [] });
({ ctx, page } = await open('hana'));
await toMin(page, 'Skills Training', 'Hospitality'); await page.waitForSelector('#opsWidgets', { timeout: 8000 });
if (process.env.OPS_SHOTS) { await page.waitForTimeout(600); await page.screenshot({ path: process.env.OPS_SHOTS + '/hospitality-dashboard.png', fullPage: true }); }
ok('tonight: 3 of 4 beds filled, 1 free, 3 arriving', /3\/4/.test(await txt(page, '[data-opsw="filled"]')) && /1/.test(await txt(page, '[data-opsw="free"]')) && /3/.test(await txt(page, '[data-opsw="arr"]')), await txt(page, '#opsWidgets'));
ok('… and SR Booking\'s own Needs you and the next 7 days under the card', !!(await page.$('#opsAttn #hospAttn')) && /Visitor/.test(await txt(page, '#opsAttn')));
await page.click('#opsAttn [data-hospedit]'); await page.waitForTimeout(600);
ok('a row opens that booking in SR Booking', await page.evaluate(() => S.view === 'hosp' && !!S.hospForm && S.hospForm.id === 'b9'));
await ctx.close();

console.log('=== Technical ===');
({ ctx, page } = await open('tom'));
await toMin(page, 'Skills Training', 'Technical');
ok('Technical: Dashboard, Jobs, Schedule, Rooms, Tools, then the Scorecard (test-tech-ui.mjs has the new ones)', (await tabs(page)).join().startsWith('techdash,opsproj,opsmaint,techrooms,techtools'), (await tabs(page)).join());
await page.click('.mmTabs [data-mmtab="opsproj"]'); await page.waitForSelector('#opsGoal');
ok('the box to add a project is there from the start (no button to find)', !!(await page.$('#opsQuick, #opsForm_proj #opsProjTitle')) && await page.isVisible('#opsProjTitle'));
await page.click('#opsGoalEdit'); await page.fill('#opsGoalIn', '12'); await page.click('#opsGoalSave'); await page.waitForTimeout(700);
ok('a goal for the year', /0 of 12 projects/.test(await txt(page, '#opsGoal')) && !(await page.$('#opsGoalIn')), await txt(page, '#opsGoal'));
await page.fill('#opsProjTitle', 'New shelves'); await page.press('#opsProjTitle', 'Enter');
await page.waitForSelector('[data-opsproj]');
ok('a project added with Enter; the box empties and keeps its place', /New shelves/.test(await txt(page, '#opsOpen')) && (await page.inputValue('#opsProjTitle')) === '');
await page.click('#opsProjMore'); await page.fill('#opsProjTitle', 'Paint the gate'); await page.fill('#opsProjNotes', 'Blue'); await page.fill('#opsProjDue', '2026-01-01'); await page.click('#opsProjSave');
await page.waitForFunction(() => /Paint the gate/.test(document.getElementById('opsOpen').innerText));
ok('… with a date and details; a date gone by is marked', /was due/.test(await txt(page, '#opsOpen')) && !!(await page.$('.opsProj.late')), await txt(page, '#opsOpen'));
await page.click('.opsProj.late [data-opsedit]'); await page.fill('#opsEditTitle', 'Paint the front gate'); await page.click('#opsEditSave');
await page.waitForFunction(() => /Paint the front gate/.test(document.getElementById('opsOpen').innerText));
ok('a project changed in its place', true);
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const late = await page.getAttribute('.opsProj.late', 'data-opsproj');
await page.setInputFiles('.opsProj.late [data-opsphotoin]', { name: 'p.png', mimeType: 'image/png', buffer: png });
await page.waitForFunction(k => { const c = document.querySelector('[data-opsproj="' + k + '"]'); return c && /See the photo/.test(c.innerText); }, late, { timeout: 6000 }).catch(() => {});
ok('📷 Photo on the card takes a photo before it is finished', /See the photo/.test(await txt(page, '[data-opsproj="' + late + '"]')));
const shelves = await page.$eval('[data-opsproj]', () => [...document.querySelectorAll('[data-opsproj]')].find(c => /New shelves/.test(c.innerText)).getAttribute('data-opsproj'));
await page.click('[data-opsproj="' + shelves + '"] [data-opsfin]'); await page.waitForSelector('#opsFinForm');
ok('✓ Done opens the finish sheet with a big camera button', await page.isVisible('.opsCamBig') && /How long/.test(await txt(page, '#opsFinForm')));
await page.click('[data-opshrs="4"]');
await page.setInputFiles('#opsFinPhoto', { name: 'p.png', mimeType: 'image/png', buffer: png });
await page.waitForFunction(() => /Photo ready/.test(document.getElementById('opsFinForm').innerText), null, { timeout: 5000 }).catch(() => {});
ok('the photo is taken and shown', /Photo ready/.test(await txt(page, '#opsFinForm')) && !!(await page.$('.opsShot img')));
await page.click('#opsFinSave'); await page.waitForSelector('[data-opsdone]');
ok('finished with the hours and a photo: 1 of 12, 4 hours', /1 of 12/.test(await txt(page, '#opsGoal')) && /4 hours/.test(await txt(page, '#opsGoal')) && !!(await page.$('[data-opsdone] [data-opsphoto]')) && !(await page.$('#opsFinForm')), await txt(page, '#opsGoal'));
await page.click('[data-opsdone] [data-opsphoto]');
ok('… the photo opens', !!(await page.waitForSelector('.opsPhotoImg', { timeout: 5000 }).catch(() => null)));
await page.click('[data-opsproj="' + late + '"] [data-opsfin]'); await page.waitForSelector('#opsFinForm');
ok('… a project that already has a photo says so', /already saved/.test(await txt(page, '#opsFinForm')));
await page.click('#opsFinScrim', { position: { x: 10, y: 10 } }); await page.waitForTimeout(300);
ok('tapping outside closes the sheet', !(await page.$('#opsFinForm')));
if (process.env.OPS_SHOTS) { await page.screenshot({ path: process.env.OPS_SHOTS + '/technical-projects.png', fullPage: true }); }
await page.click('.mmTabs [data-mmtab="opsmaint"]'); await page.waitForSelector('#opsMaintCommon');
await page.click('[data-opssug="0"]'); await page.waitForSelector('#opsLate [data-opsmaint]', { timeout: 6000 });
ok('one usual check added with a tap', (await page.$$('#opsLate [data-opsmaint]')).length === 1 && !(await page.$('[data-opssug="0"]')));
await page.click('#opsMaintCommon'); await page.waitForFunction(() => document.querySelectorAll('#opsLate [data-opsmaint]').length === 6, null, { timeout: 10000 }).catch(() => {});
ok('the usual checks in one tap, all due now', (await page.$$('#opsLate [data-opsmaint]')).length === 6, String((await page.$$('#opsLate [data-opsmaint]')).length));
await page.click('#opsLate [data-opscheck]'); await page.waitForTimeout(900);
ok('ticked: it moves to Coming up, counted', (await page.$$('#opsNext [data-opsmaint]')).length === 1 && /1 check done/.test(await txt(page, '#opsChecks')));
await page.fill('#opsMaintName', 'Gate hinges'); await page.click('[data-opsevery="90"]'); await page.press('#opsMaintName', 'Enter'); await page.waitForTimeout(800);
ok('a check of our own, how often as a tap', /Gate hinges/.test(await txt(page, '#opsLate')) && /Every 3 months/.test(await txt(page, '#opsLate')));
if (process.env.OPS_SHOTS) { await page.screenshot({ path: process.env.OPS_SHOTS + '/technical-maintenance.png', fullPage: true }); }
await ctx.close();

console.log('=== Campus Leadership gives Technical a project ===');
({ ctx, page } = await open('cal'));
const okLead = await page.evaluate(() => new Promise(r => run('opsSave', [S.auth.user, S.auth.pin, 'Skills Training', 'Technical', 'project', { title: 'Build the classroom' }, 2026], d => r(d))));
ok('Campus Leadership adds a project; it is in Technical\'s list, from leadership', okLead.ok && okLead.projects.some(p => p.title === 'Build the classroom' && p.from === 'lead'));
await ctx.close();

console.log('=== Khmer, 320px ===');
({ ctx, page } = await open('tom', { km: true, small: true }));
await toMin(page, 'Skills Training', 'Technical');
await page.click('.mmTabs [data-mmtab="opsproj"]'); await page.waitForSelector('#opsGoal');
ok('in Khmer', /[ក-៿]/.test(await txt(page, '#opsPage')) && /ការងារ/.test(await txt(page, '.mmTabs')));
ok('nothing wider than the phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
await ctx.close();
({ ctx, page } = await open('hana', { small: true }));
await toMin(page, 'Skills Training', 'Hospitality'); await page.waitForSelector('#opsHero');
ok('Hospitality at 320px: nothing wider than the phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
await ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
