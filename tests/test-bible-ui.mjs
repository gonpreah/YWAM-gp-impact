/* The Bible's reading plans on the page (Dec 2026, Andrew): ☰ → Bible, choosing the year plan, today's reading ticked part by
   part, the reader with the ESV's words (a stand-in API), the day done and the Bible reading habit ticked with it, the
   streak, catching up, own pace, a themed plan, Khmer and 320px. Real api.js, fake store.
   (Built from test-votd-ui's set-up:) The verse of the day on the page (Dec 2026, Andrew): My Home's strip, the glowing pop-up with the ESV words (a stand-in
   ESV API), writing an encouragement, reactions, the wall updating live on another phone while typing is kept, taking your
   own down, the Bible widget, Khmer and 320px. Real api.js, fake store. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('bible-ui');
const OUT = tmpDir('bible-ui-out');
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
/* a stand-in ESV API on a local port */
const esv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); res.setHeader('content-type', 'application/json');
  if (req.headers.authorization !== 'Token ESV-KEY') { res.statusCode = 401; return res.end('{}'); }
  res.end(JSON.stringify({ passages: ['[1] Words of ' + u.searchParams.get('q') + ', for the test. [2] A second verse.\n\n[3] A new paragraph.'] }));
});
await new Promise((r) => esv.listen(0, r));
process.env.GP_ESV_URL = 'http://127.0.0.1:' + esv.address().port;
process.env.GP_ESV_KEY = 'ESV-KEY';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st1', name: 'Uriah Lyford', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', mentorId: 'st3', mentorStatus: 'approved' }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st4', name: 'Pich Poipet', username: 'pich', email: 'p@e.com', campus: 'poipet' })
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




const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { if (a.u) localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  if (user) await page.waitForSelector('nav.bottom button', { timeout: 15000 }); else await page.waitForSelector('#loginBtn', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', e => e.innerText);




const txt = (page, sel) => page.$eval(sel, (e) => e.innerText).catch(() => '');
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

const A = await open('kanha');
{
  const page = A.page;
  await page.click('#menuBtn'); await page.waitForTimeout(300);
  ok('☰ has the Bible', !!(await page.$('[data-menu="bible"], #drawer [data-id="bible"], .drawerItem[data-menu="bible"]')) || /Bible/.test(await page.$eval('body', (e) => e.innerText)));
  await page.evaluate(() => { bibOpen_(); }); await page.waitForSelector('#bibSeg');
  ok('the Bible page opens on Today, with the streak and a way to pick a plan', !!(await page.$('#bibStreak')) && !!(await page.$('#bibEmpty')));
  await page.click('#bibEmpty [data-bibtab="plans"]'); await page.waitForSelector('#bibPlans');
  ok('Plans: the year plan, own pace and the five themed plans', (await page.$$('#bibPlans .bibPlanTile')).length === 7 && /in the order it happened/.test(await txt(page, '#bibPlans')) && /Prayer and fasting/.test(await txt(page, '#bibPlans')) && /Identity/.test(await txt(page, '#bibPlans')));
  await page.click('[data-bibplan="chron"]'); await page.waitForSelector('#bibStart');
  ok('the year plan lists its 365 days', (await page.$$('#bibDays .bibDay')).length === 365 && /Genesis 1–4/.test(await txt(page, '#bibDays')));
  const today = await page.evaluate(() => todayStr());
  const startBtns = await page.$$eval('#bibStart [data-bibstart]', (l) => l.map((b) => b.textContent));
  ok('… with a way to start with everyone (1 January) and a way to start today', startBtns.length === 2 && /1 January|Day \d+ today/.test(startBtns[0]) && /Start today from Day 1/.test(startBtns[1]), startBtns.join(' / '));
  await page.click('[data-bibstart="chron|' + today + '"]'); await page.waitForSelector('[data-bibplancard="chron"]');
  ok('started: Today shows Day 1 with its parts', /Day 1 of 365/.test(await txt(page, '[data-bibplancard="chron"]')) && (await page.$$('[data-bibplancard="chron"] .bibPart')).length >= 1);
  ok('… saved on the server', !!(mem.bibleRead && mem.bibleRead.people.st2.plans.chron));
  const parts = await page.$$eval('[data-bibplancard="chron"] .bibPart', (l) => l.length);
  await page.click('[data-bibread="chron|1|0"].bibGo'); await page.waitForSelector('#bibReader');
  await page.waitForSelector('#bibText', { timeout: 8000 });
  ok('the reader shows the ESV words with verse numbers and paragraphs', /Words of Genesis 1-4, for the test\./.test(await txt(page, '#bibText')) && (await page.$$('#bibText sup.bibV')).length === 3 && (await page.$$('#bibText p')).length === 2);
  ok('… the copyright line and the Bible app link', /Crossway/.test(await txt(page, '.bibFine')) && /bible\.com\/bible\/59\/GEN\.1\.ESV$/.test(await page.$eval('#bibOpenApp', (a) => a.href)));
  const habitBefore = await page.evaluate(() => !!todayHabitMap().bible);
  await page.click('#bibMark'); await page.waitForTimeout(900);
  ok('Mark as read ticks it, on the server too', /Read/.test(await txt(page, '#bibMark')) && (() => { const d = mem.bibleRead.people.st2.plans.chron.done['1']; return d === 1 || (Array.isArray(d) && d.indexOf(0) > -1); })());
  ok('… and ticks the Bible reading habit for today', !habitBefore && await page.evaluate(() => !!todayHabitMap().bible));
  if (parts > 1) { await page.click('#bibNextPart'); await page.waitForTimeout(400); ok('Next goes to the second part', /2\/\d/.test(await txt(page, '.bibReadHead'))); await page.click('#bibMark'); await page.waitForTimeout(700); }
  await page.click('#bibBack'); await page.waitForSelector('[data-bibplancard="chron"]');
  ok('back on Today: the day is done, and the streak counts it', /Today’s reading is done/.test(await txt(page, '[data-bibplancard="chron"]')) && /1 days in a row|1 day/.test(await txt(page, '#bibStreak')));
  /* a gap: the plan started three days ago, days 1 read, 2 and 3 not */
  mem.bibleRead.people.st2.plans.chron.start = addDays(today, -3);
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(500);
  await page.evaluate(() => { bibOpen_(); }); await page.waitForSelector('[data-bibplancard="chron"]');
  ok('days missed: "2 days behind — catch up from Day 2"', /2 days behind — catch up from Day 2/.test(await txt(page, '[data-bibplancard="chron"]')) && /Day 4 of 365/.test(await txt(page, '[data-bibplancard="chron"]')));
  await page.click('[data-bibplancard="chron"] .bibTick[data-bibtick="chron|4|0"]'); await page.waitForTimeout(700);
  ok('a part ticked straight from Today', await page.$eval('[data-bibtick="chron|4|0"]', (b) => b.getAttribute('aria-pressed') === 'true'));
  /* own pace */
  await page.click('[data-bibtab="plans"]'); await page.click('[data-bibownopen]'); await page.waitForSelector('.bibBooks');
  ok('own pace: every book, Old and New Testament', (await page.$$('.bibBookRow')).length === 66);
  await page.click('[data-bibbook="MRK"]'); await page.waitForSelector('#bibChs');
  ok('… a book opens its chapters', (await page.$$('#bibChs .bibCh')).length === 16);
  await page.click('[data-bibch="MRK|1"]'); await page.click('[data-bibch="MRK|2"]'); await page.waitForTimeout(900);
  ok('… ticked as you go, saved', JSON.stringify(mem.bibleRead.people.st2.own.MRK) === '[1,2]' && /2\/16/.test(await txt(page, '[data-bibbook="MRK"]')));
  /* a themed plan */
  await page.click('#bibBack'); await page.click('[data-bibtab="plans"]'); await page.click('[data-bibplan="humility"]'); await page.waitForSelector('#bibStart');
  ok('a themed plan: five days, its passages', (await page.$$('#bibDays .bibDay')).length === 5 && /John 13:1–17/.test(await txt(page, '#bibDays')));
  await page.click('[data-bibstart="humility|' + today + '"]'); await page.waitForSelector('[data-bibplancard="humility"]');
  ok('… on Today with the day\'s thought', /Have the same mind as Christ/.test(await txt(page, '[data-bibplancard="humility"]')));
  if (OUT) { await page.waitForTimeout(300); await page.screenshot({ path: OUT + '/bible-today.png', fullPage: true }); }
  await page.evaluate(() => { S.bib.plan = 'humility'; render(); }); await page.waitForSelector('[data-bibstop]');
  await page.evaluate(() => { localStorage.setItem('gp-ask-test', '1'); });
  await page.click('[data-bibstop]'); await page.waitForTimeout(300);
  if (await page.$('#askYes')) { await page.click('#askYes'); }
  await page.waitForTimeout(800);
  ok('stopping a plan', !mem.bibleRead.people.st2.plans.humility);
  await page.evaluate(() => { S.view = 'week'; S.me.dashLayout = { apps: [], widgets: ['goals', 'habits', 'health', 'tasks', 'bible'], rows: ['habits', 'sched', 'base'], order: [], v: 2 }; render(); });
  ok('the Bible widget shows the streak', /🔥1/.test(await txt(page, '[data-dashw="bible"]')));
  await page.click('[data-dashw="bible"] button'); await page.waitForTimeout(400);
  ok('… and opens the Bible page', await page.evaluate(() => S.view) === 'bible');
  /* the pop-up has a way to the plans */
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.click('#votdStrip'); await page.waitForSelector('#votdPlans');
  await page.click('#votdPlans'); await page.waitForTimeout(400);
  ok('the verse pop-up has "Reading plans"', await page.evaluate(() => S.view === 'bible' && !document.getElementById('votdRoot')));
}
/* ---------- nobody else sees it ---------- */
{
  const r = await api.default({ method: 'POST', json: async () => ({ fn: 'getBible', args: ['dara', '1234'] }), headers: new Map() }, {});
  const d = await r.json();
  ok('someone else\'s Bible page has none of it', JSON.stringify(d.me) === JSON.stringify({ plans: {}, own: {}, log: {} }));
}
/* ---------- Khmer; a small phone ---------- */
{
  const { ctx, page } = await open('dara', { km: true, small: true });
  await page.evaluate(() => { bibOpen_('plans'); }); await page.waitForSelector('#bibPlans');
  ok('in Khmer the plans are in Khmer', /ព្រះគម្ពីរក្នុងមួយឆ្នាំ/.test(await txt(page, '#bibPlans')) && /ការបន្ទាបខ្លួន/.test(await txt(page, '#bibPlans')));
  await page.click('[data-bibplan="chron"]'); await page.waitForSelector('#bibDays');
  ok('… and the books', /លោកុប្បត្តិ/.test(await txt(page, '#bibDays')));
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok('fits 320px', wide <= 1, String(wide));
  if (OUT) { await page.waitForTimeout(300); await page.screenshot({ path: OUT + '/bible-320-km.png' }); }
  await ctx.close();
}
await A.ctx.close();
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close(); esv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
