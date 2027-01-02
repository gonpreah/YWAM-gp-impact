/* YWAM GP's goals for the year (teams/99-yeargoals.js, api.js yearGoalsGet / yearGoalsSave), against the real api.js. 30 Dec 2026 (Uriah): the
   goals slide of his slideshow, in the app: last year's number, the goal prayed for, and a bar the app fills. All people and numbers are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import { pinAll } from './clock.mjs';
await pinAll('2027-05-12T10:00:00+07:00');   // the middle of the goal year
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

process.env.GP_SEED_DATA = 'off';
const TMP = tmpDir('yeargoals');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'dee', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }),
  mk({ id: 'gil', name: 'Gil Gp', username: 'gil', dept: 'Campus Leadership', ministry: 'Campus Director', gpRoles: ['director'], gpRole: 'director' }),
  mk({ id: 'nel', name: 'Nel Member', username: 'nel', leads: ['Youth Education|Sports'] }),
  mk({ id: 'cla', name: 'Cla Admin', username: 'cla', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international', isAdmin: true }),
  mk({ id: 'ada', name: 'Ada Min', username: 'ada', dept: 'Skills Training', ministry: 'Technical', isAdmin: true })
];
mem.rocks = { seeded: 'test', rocks: [] };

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
await new Promise((r) => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };


const E = (campus, dept, ministry, metric, year, week, value) => ({ campus, dept, ministry, metric, year, week, value });
mem.entries = [
  E('siemreap', 'Leadership Development', 'GPDTS', 'Students Enrolled', 2027, 3, 10), E('siemreap', 'Leadership Development', 'GPDTS', 'Students Enrolled', 2027, 9, 14), E('siemreap', 'Leadership Development', 'GPDTS', 'Students Enrolled', 2027, 12, 12),
  E('poipet', 'Leadership Development', 'DBS', 'Students Enrolled', 2027, 5, 6),
  E('siemreap', 'Community Service', 'Outreach Teams', 'Teams Hosted', 2027, 4, 2), E('poipet', 'Community Service', 'Outreach Teams', 'Teams Hosted', 2027, 8, 3),
  E('siemreap', 'Community Service', 'Outreach Teams', 'People Heard the Gospel', 2027, 4, 900), E('poipet', 'Leadership Development', 'Evangelism', 'People Heard the Gospel', 2027, 5, 300),
  E('poipet', 'Youth Education', 'YDC', 'Youth Enrolled', 2027, 6, 80), E('poipet', 'Community Service', 'GP Education', 'Students Enrolled', 2027, 6, 40),
  E('siemreap', 'Youth Education', 'GP Media', 'Facebook Views', 2027, 6, 1500000), E('siemreap', 'Youth Education', 'GP Media', 'Facebook Views', 2027, 7, 500000),
  E('siemreap', 'Community Service', 'Outreach Teams', 'Teams Hosted', 2026, 20, 9), E('siemreap', 'Community Service', 'Outreach Teams', 'People Heard the Gospel', 2026, 20, 5000)
];
mem.recapFig = { 2026: { fig: { heard: { siemreap: 7000, both: 1000 } } } };
mem['srq:siemreap'] = { mins: { 'Community Service|LTN': { q: { '2027-Q1': { schools: { a: { a: { x: [20, 30] } } } } } } } };
mem['mediaDash:siemreap'] = { pages: [{ id: 'p1', kind: 'fb', n: 90000 }, { id: 'ig1', kind: 'ig', n: 500 }] };
mem['mediaDash:poipet'] = { pages: [{ id: 'p2', kind: 'fb', n: 12345 }] };
mem.staff.push(mk({ id: 'far', name: 'Far Away', username: 'far', country: 'Brazil' }), mk({ id: 'old', name: 'Old Gone', username: 'old', country: 'Peru', active: false }), mk({ id: 'app', name: 'App Licant', username: 'app', country: 'Chile', kind: 'applicant' }));

console.log('=== beta, and who ===');
ok('in beta it is refused to anyone but leadership and admins', (await call('yearGoalsGet', 'nel', '1234')).err === 'beta' && (await call('yearGoalsGet', 'dee', '1234')).can === false && (await call('yearGoalsSave', 'dee', '1234', 2027, {})).err === 'not_authorized' && (await call('yearGoalsGet', 'ada', '1234')).ok);
ok('a wrong PIN reads nothing', (await call('yearGoalsGet', 'ada', '9')).err === 'auth');
await call('betaRelease', 'ada', '1234', 'yeargoals', true);
let r = await call('yearGoalsGet', 'nel', '1234');
ok('opened to everyone, all staff read it, and only leadership sets it', r.ok && r.year === 2027 && r.can === false && (await call('yearGoalsGet', 'gil', '1234')).can === true, r);
ok('someone else can’t set a goal', (await call('yearGoalsSave', 'nel', '1234', 2027, { goals: { staff: 9 } })).err === 'not_authorized' && !mem.yearGoals);

console.log('=== the app counts ===');
ok('staff and nations: active staff, never an applicant or someone who left', r.live.staff === 6 && r.live.nations === 2, r.live);
ok('students trained: each school’s highest week, both campuses', r.live.trained === 20, r.live);
ok('students in our schools: YDC, the community schools, and the SR Ministries’ quarterly book', r.live.schools === 80 + 40 + 50, r.live);
ok('teams, the gospel and views add up; no followers any more', r.live.teams === 5 && r.live.heard === 1200 && r.live.views === 2000000 && !('followers' in r.live), r.live);
ok('the year before: its settled figure where there is one, else what the app counted', r.start.heard === 8000 && r.start.teams === 9, r.start);
ok('each campus has its own part of every number', JSON.stringify(r.by.live) === JSON.stringify({ staff: { siemreap: 6, poipet: 0 }, nations: { siemreap: 2, poipet: 0 }, trained: { siemreap: 14, poipet: 6 }, schools: { siemreap: 50, poipet: 120 }, teams: { siemreap: 2, poipet: 3 }, heard: { siemreap: 900, poipet: 300 }, views: { siemreap: 2000000, poipet: 0 } }), r.by.live);
ok('… last year’s too, with what they did together left over', JSON.stringify(r.by.start.heard) === '{"siemreap":7000,"poipet":0}' && r.start.heard === 8000, r.by.start);
{ const tx = fs.readFileSync(PUBLIC + '/taxonomy.js', 'utf8'), src = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8'), list = (s, n) => (new RegExp(n + " = \\[([^\\]]*)\\]").exec(s) || [])[1]?.replace(/ /g, '');
  ok('the server’s lists of schools are taxonomy.js’s', list(src, 'YG_CS') === list(tx, 'CS_SCHOOL_MINISTRIES') && !!list(src, 'YG_LD') && list(src, 'YG_LD').replace(/ /g, '') === list(tx, 'LD_SCHOOL_MINISTRIES').replace(/ /g, '')); }

console.log('=== setting them ===');
ok('a number that isn’t one is refused, nothing kept', (await call('yearGoalsSave', 'gil', '1234', 2027, { goals: { staff: 'many' } })).err === 'bad_number' && !mem.yearGoals);
ok('nor a far year', (await call('yearGoalsSave', 'gil', '1234', 2040, { goals: { staff: 9 } })).err === 'bad_year');
r = await call('yearGoalsSave', 'gil', '1234', 2027, { goals: { staff: 10, teams: 5, nope: 3, heard: '' }, start: { staff: 4 } });
ok('goals are kept, only the seven, and an empty one stays open', r.ok && JSON.stringify(r.goals) === '{"staff":10,"teams":5}' && r.start.staff === 4 && r.start.heard === 8000 && r.byName === 'Gil Gp', r);
await call('betaRelease', 'ada', '1234', 'yeargoals', false);
ok('back in beta it is refused again', (await call('yearGoalsGet', 'nel', '1234')).err === 'beta');

console.log('=== the page ===');
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, beta, lang, w) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], ...(w ? { viewport: { width: w, height: 700 } } : {}), timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-beta-view', a.beta ? '1' : '0'); localStorage.setItem('gp-lang', a.l); }, { u: user, beta: !!beta, l: lang || 'en' });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(500);
  return { ctx, page };
}
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
{
  const n = await open('nel', false);
  await n.page.click('#menuBtn'); await n.page.waitForTimeout(200);
  ok('not in the menu for someone outside the beta', !(await n.page.$('[data-menu-item="yeargoals"]')));
  await n.ctx.close();
  const { ctx, page } = await open('ada', true);
  await page.click('#menuBtn'); await page.click('[data-menu-item="yeargoals"]');
  await page.waitForSelector('#ygList');
  ok('☰ opens it: seven numbers, Khmer over the English in either language', (await page.$$('[data-yg]')).length === 7 && /បុគ្គលិក\s*Staff/.test(await page.textContent('[data-yg="staff"] .ygName')));
  ok('a goal has last year, now, what is left and its bar', /Goal\s*10/.test(await page.textContent('[data-yg="staff"] .ygGoal')) && /2026: 4 · Now 6 · 4 to go/.test(await page.textContent('[data-yg="staff"]')) && (await page.getAttribute('[data-yg="staff"] .ygBar', 'aria-valuenow')) === '60', await page.textContent('[data-yg="staff"]'));
  ok('one we reached says so, and is counted', !!(await page.$('[data-yg="teams"].hit')) && /1 of 2/.test(await page.textContent('#ygCount')));
  ok('one with no goal yet is a ? to pray for, big numbers short', /\?/.test(await page.textContent('[data-yg="views"] .ygGoal')) && /Pray for this goal/.test(await page.textContent('[data-yg="views"]')) && /Now 2M/.test(await page.textContent('[data-yg="views"]')) && !(await page.$('[data-yg="views"] .ygBar')));
  ok('Siem Reap and Poipet side by side under a number', /Now, each campus/.test(await page.textContent('[data-ygby="heard"]')) && /900/.test(await page.textContent('[data-ygby="heard"] [data-ygc="siemreap"]')) && /300/.test(await page.textContent('[data-ygby="heard"] [data-ygc="poipet"]')));
  ok('fits a phone', (await wide(page)) <= 0);
  await page.click('#ygEdit');
  ok('the form starts from what is there', (await page.inputValue('[data-ygf="goals|staff"]')) === '10' && (await page.inputValue('[data-ygf="start|heard"]')) === '8,000');
  await page.fill('[data-ygf="goals|views"]', 'lots'); await page.click('#ygSave'); await page.waitForTimeout(200);
  ok('a word for a number is caught, nothing lost', !!(await page.$('#ygForm')) && (await page.inputValue('[data-ygf="goals|views"]')) === 'lots' && !mem.yearGoals['2027'].goals.views);
  await page.fill('[data-ygf="goals|views"]', '2.5m'); await page.fill('[data-ygf="goals|schools"]', '150 K'); await page.fill('[data-ygf="goals|heard"]', '20,000'); await page.fill('[data-ygf="goals|staff"]', '');
  await page.click('#ygSave'); await page.waitForSelector('#ygList');
  ok('2.5m, 150 K and 20,000 are understood; an emptied goal opens again', JSON.stringify(mem.yearGoals['2027'].goals) === '{"schools":150000,"teams":5,"heard":20000,"views":2500000}', mem.yearGoals['2027'].goals);
  await page.click('.pgB, #ygBack'); await page.waitForTimeout(200);
  ok('back goes home', (await page.evaluate(() => S.view)) === 'week');
  await page.evaluate(() => { S.view = 'ywamgp'; render(); }); await page.waitForTimeout(300);
  ok('the YWAM GP page has a card to it', !!(await page.$('#ygCard #ygGo')));
  await ctx.close();
}
for (const th of ['light', 'dark']) {
  const { ctx, page } = await open('ada', true, 'km', 320);
  await page.evaluate((x) => { document.documentElement.setAttribute('data-theme', x); ygOpen_('week'); }, th); await page.waitForSelector('#ygList'); await page.waitForTimeout(300);
  ok('320px in Khmer fits, ' + th, (await wide(page)) <= 0);
  if (process.env.YG_SHOTS) await page.screenshot({ path: process.env.YG_SHOTS + '/yg-km-' + th + '.png', fullPage: true });
  await page.click('#ygEdit'); ok('… the form too', (await wide(page)) <= 0);
  await ctx.close();
}
if (process.env.YG_SHOTS) { const { ctx, page } = await open('ada', true); await page.evaluate(() => ygOpen_('week')); await page.waitForSelector('#ygList'); await page.waitForTimeout(400); await page.screenshot({ path: process.env.YG_SHOTS + '/yg-en.png', fullPage: true }); await page.click('#ygEdit'); await page.waitForTimeout(200); await page.screenshot({ path: process.env.YG_SHOTS + '/yg-form.png' }); await ctx.close(); }
ok('no page errors', errors.length === 0, errors);
await browser.close(); srv.close();

/* the turn of the year, on the server alone: its own process would be cleaner, so only what the clock decides */
await pinAll('2027-12-20T10:00:00+07:00');
r = await call('yearGoalsGet', 'ada', '1234');
ok('in December this year’s goals stay up, with next year beside them', r.year === 2027 && r.years.join() === '2027,2028', r.years);
await pinAll('2026-12-30T10:00:00+07:00'); delete mem.yearGoals;
r = await call('yearGoalsGet', 'ada', '1234');
ok('in late December with none set, the year ahead opens, not yet begun', r.year === 2027 && r.begun === false && r.years.join() === '2027', r);
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
