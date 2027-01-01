/* The Bible's reading plans on the page (Dec 2026, Andrew): ☰ → Bible, choosing the year plan, today's reading ticked part by
   part, the reader with the ESV's words (a stand-in API), the day done and the Bible reading habit ticked with it, the
   streak, catching up, own pace, a themed plan, Khmer and 320px. Real api.js, fake store.
   (Built from test-votd-ui's set-up:) The verse of the day on the page (Dec 2026, Andrew): My Home's strip, the glowing pop-up with the ESV words (a stand-in
   ESV API), writing an encouragement, reactions, the wall updating live on another phone while typing is kept, taking your
   own down, the Bible widget, Khmer and 320px. Real api.js, fake store. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import { pinAll } from './clock.mjs';
await pinAll('2026-11-20T03:00:00Z');   // a plan started "three days ago" must not cross 1 January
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
  if (u.pathname === '/v3/passage/audio/') { res.statusCode = 302; res.setHeader('Location', 'https://audio.esv.test/' + encodeURIComponent(u.searchParams.get('q')) + '.mp3'); return res.end(); }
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




/* forty seconds of quiet, for either publisher's recording */
const WAV = (() => { const n = 40 * 8000, b = Buffer.alloc(44 + n, 128); b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40); return b; })();
const played = [], calls = []; let audioDown = false;
const SHOTS = process.env.BIBLE_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const shot = async (page, name, full) => { if (SHOTS) { await page.waitForTimeout(250); await page.screenshot({ path: SHOTS + '/' + name + '.png', fullPage: !!full }); } };
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--autoplay-policy=no-user-gesture-required'] });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh', colorScheme: opts.dark ? 'dark' : 'light' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh', colorScheme: opts.dark ? 'dark' : 'light' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.route(/^https:\/\/(audio\.esv\.test|openbible\.com|audio\.bible\.helloao\.org)\//, (r) => { const au = r.request().url(); played.push(au); if (audioDown === true || (audioDown && au.includes(audioDown))) return r.abort();
    const m = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || ''), a = m ? +m[1] : 0, z = m && m[2] ? +m[2] : WAV.length - 1;
    return r.fulfill({ status: m ? 206 : 200, contentType: 'audio/wav', headers: { 'Accept-Ranges': 'bytes', ...(m ? { 'Content-Range': 'bytes ' + a + '-' + z + '/' + WAV.length } : {}) }, body: WAV.subarray(a, z + 1) }); });
  page.on('request', (r) => { if (/functions\/api/.test(r.url())) { try { calls.push(JSON.parse(r.postData()).fn); } catch (e) {} } });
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
  await page.click('#menuBtn'); await page.waitForSelector('[data-menu-item="bible"]');
  ok('☰ has the Bible', /Bible/.test(await txt(page, '[data-menu-item="bible"]')));
  await page.click('[data-menu-item="bible"]'); await page.waitForSelector('#bibSeg');
  ok('the Bible page opens on Today, with the streak and a way to pick a plan', !!(await page.$('#bibStreak')) && !!(await page.$('#bibEmpty')));
  await page.click('#bibEmpty [data-bibtab="plans"]'); await page.waitForSelector('#bibPlans');
  ok('Plans: the year plan, own pace and the five themed plans', (await page.$$('#bibPlans .bibPlanTile')).length === 7 && /in the order it happened/.test(await txt(page, '#bibPlans')) && /Prayer and fasting/.test(await txt(page, '#bibPlans')) && /Identity/.test(await txt(page, '#bibPlans')));
  await page.click('[data-bibplan="chron"]'); await page.waitForSelector('#bibStart');
  ok('the year plan lists its 365 days', (await page.$$('#bibDays .bibDay')).length === 365 && /Genesis 1–3/.test(await txt(page, '#bibDays')));
  const today = await page.evaluate(() => todayStr());
  const startBtns = await page.$$eval('#bibStart [data-bibstart]', (l) => l.map((b) => b.textContent));
  ok('… with a way to start with everyone (1 January) and a way to start today', startBtns.length === 2 && /1 January|Day \d+ today/.test(startBtns[0]) && /Start today from Day 1/.test(startBtns[1]), startBtns.join(' / '));
  await page.click('[data-bibstart="chron|' + today + '"]'); await page.waitForSelector('[data-bibplancard="chron"]');
  ok('started: Today shows Day 1 with its parts', /Day 1 of 365/.test(await txt(page, '[data-bibplancard="chron"]')) && (await page.$$('[data-bibplancard="chron"] .bibPart')).length >= 1);
  ok('… saved on the server', !!(mem.bibleRead && mem.bibleRead.people.st2.plans.chron));
  const parts = await page.$$eval('[data-bibplancard="chron"] .bibPart', (l) => l.length);
  await page.click('[data-bibread="chron|1|0"].bibGo'); await page.waitForSelector('#bibReader');
  await page.waitForSelector('#bibText', { timeout: 8000 });
  ok('the reader shows the ESV words with verse numbers and paragraphs', /Words of Genesis 1, for the test\./.test(await txt(page, '#bibText')) && /Words of Genesis 3,/.test(await txt(page, '#bibText')) && (await page.$$('#bibText sup.bibV')).length === 9 && (await page.$$('#bibText p')).length === 6 && (await page.$$('#bibText .bibChNo')).length === 3);
  ok('… the copyright line, Crossway\'s site and the Bible app link', (await page.$eval('.bibFine a', (a) => a.href)) === 'https://www.esv.org/' && /ESV/.test(await txt(page, '#bibTr')) && /Crossway/.test(await txt(page, '.bibFine')) && /bible\.com\/bible\/59\/GEN\.1\.ESV$/.test(await page.$eval('#bibOpenApp', (a) => a.href)));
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
  await page.click('[data-bibplancard="chron"] .bibPlanName'); await page.waitForSelector('#bibJoin');
  ok('on a round of my own, the plan offers the day everyone is on', /Read with everyone — Day 324 today/.test(await txt(page, '#bibJoin')));
  await page.evaluate(() => { S.bib.plan = null; render(); }); await page.waitForSelector('[data-bibplancard="chron"]');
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
  /* the pop-up has a way to the reading */
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.click('#votdStrip'); await page.waitForSelector('[data-votdread]');
  await page.click('[data-votdread]'); await page.waitForTimeout(400);
  ok('a passage’s name in the verse pop-up opens it in the reader', await page.evaluate(() => S.view === 'bible' && !document.getElementById('votdRoot')));
}
/* ---------- the ESV read aloud, chapter by chapter ---------- */
{
  const page = A.page;
  await page.evaluate(() => { bibOpen_(); S.bib.readFrom = {}; S.bib.read = { plan: 'chron', day: 1, part: 0 }; render(); });
  await page.click('#bibListen'); await page.waitForFunction(() => !BIBA.wait && BIBA.el.currentTime > 0.2, null, { timeout: 8000 });
  ok('Listen plays the ESV\'s own recording of the first chapter', played.some((u) => /audio\.esv\.test\/Genesis%201\.mp3/.test(u)) && /Genesis 1/.test(await txt(page, '#bibAudPart')));
  ok('… the key never reaches the page', !played.some((u) => /ESV-KEY/.test(u)));
  await page.evaluate(() => { BIBA.el.currentTime = BIBA.el.duration - 0.2; });
  await page.waitForFunction(() => BIBA.i === 1 && !BIBA.wait, null, { timeout: 8000 });
  ok('… then the next chapter by itself', /Genesis 2/.test(await txt(page, '#bibAudPart')));
  await page.click('nav.bottom [data-tab]'); await page.waitForTimeout(300);
  ok('leaving the reader stops it', await page.evaluate(() => !BIBA.on && BIBA.el.paused));
}
/* ---------- no key at all: the whole Bible in the app ---------- */
delete process.env.GP_ESV_KEY;
for (const dark of [false, true]) {
  const { ctx, page } = await open('pich', { dark }), T = dark ? '-dark' : '-light';
  await page.evaluate(() => { bibOpen_('read'); }); await page.waitForSelector('#bibFind');
  if (!dark) {
    ok('the Read tab: 39 books and 27', JSON.stringify(await page.$$eval('.bibShelf', (l) => l.map((s) => s.querySelectorAll('[data-bibrbook]').length))) === '[39,27]' && !(await page.$('#bibCarry')));
    await page.fill('#bibFind', 'joh'); ok('… the search narrows it as you type, the box keeping its focus', (await page.$$eval('[data-bibrbook]', (l) => l.filter((b) => b.offsetParent).map((b) => b.dataset.bibrbook))).join() === 'JHN,1JN,2JN,3JN' && await page.evaluate(() => document.activeElement.id === 'bibFind'));
    await page.fill('#bibFind', 'zzz'); ok('… and says when there is none', await page.isVisible('#bibFindNone'));
    await page.fill('#bibFind', '');
    await page.click('[data-bibrbook="JHN"]'); await page.waitForSelector('#bibRChs');
    ok('a book: its chapters', (await page.$$('#bibRChs [data-bibrch]')).length === 21);
    calls.length = 0; await page.click('[data-bibrch="JHN|4"]'); await page.waitForSelector('#bibText');
    ok('a whole chapter in the Berean Standard Bible, said so', /^BSB$/.test(await txt(page, '#bibTr')) && /Samaria/.test(await txt(page, '#bibText')) && (await page.$$('#bibText sup.bibV')).length === 54 && /public domain/.test(await txt(page, '.bibFine')));
    ok('… with no call to the server', !calls.includes('bibleText'), calls.join());
    ok('… its Bible app link is the same version\'s', (await page.$eval('#bibOpenApp', (a) => a.href)) === 'https://www.bible.com/bible/3034/JHN.4.BSB');
    await shot(page, 'reader' + T);
    await page.click('#bibListen'); await page.waitForFunction(() => !BIBA.wait && BIBA.el.currentTime > 0.2, null, { timeout: 8000 });
    ok('Listen streams its recording', played.some((u) => u === 'https://audio.bible.helloao.org/api/BSB/JHN/4/audio/hays.mp3') && !calls.includes('bibleAudio'));
    await page.click('#bibAudFwd'); await page.waitForTimeout(200); ok('… 15 seconds on', await page.evaluate(() => BIBA.el.currentTime >= 15));
    await page.click('#bibAudBack'); await page.waitForTimeout(100); ok('… and back', await page.evaluate(() => BIBA.el.currentTime < 5));
    await page.click('#bibAudRate'); ok('… faster', await page.evaluate(() => BIBA.el.playbackRate) === 1.25 && (await txt(page, '#bibAudRate')) === '1.25×');
    await shot(page, 'reader-listening' + T);
    await page.click('#bibMark'); await page.waitForTimeout(700);
    ok('marking it is the own-pace tick, and doesn\'t stop the listening', JSON.stringify(mem.bibleRead.people.st4.own.JHN) === '[4]' && await page.evaluate(() => BIBA.on && !BIBA.el.paused));
    await page.click('#bibAudPlay'); await page.waitForFunction(() => document.querySelector('#bibAudPlay').getAttribute('aria-label') === 'Play', null, { timeout: 3000 }).catch(() => {}); ok('… pause', await page.evaluate(() => BIBA.el.paused) && (await page.getAttribute('#bibAudPlay', 'aria-label')) === 'Play');
    await page.click('#bibNextPart'); await page.waitForSelector('#bibText'); ok('the next chapter, the old one no longer playing', /John 5/.test(await txt(page, '#bibRef')) && await page.evaluate(() => !BIBA.on) && !!(await page.$('#bibListen')));
    audioDown = 'helloao'; await page.click('#bibListen'); await page.waitForFunction(() => !BIBA.wait && BIBA.el.currentTime > 0.2, null, { timeout: 8000 });
    ok('the first place has nothing: the same recording from the other', played.includes('https://openbible.com/audio/hays/BSB_43_Jhn_005_H.mp3')); await page.click('#bibAudX'); await page.waitForSelector('#bibListen');
    audioDown = true; await page.click('#bibListen'); await page.waitForSelector('#bibListen', { timeout: 8000 }); await page.waitForTimeout(300); ok('a recording that can\'t be had: the button comes back', await page.evaluate(() => !BIBA.on)); audioDown = false;
    await page.click('#bibBack'); ok('back: John\'s chapters, 4 ticked', await page.$eval('[data-bibrch="JHN|4"]', (b) => b.classList.contains('on') && /read/.test(b.getAttribute('aria-label'))) && /1 of 21/.test(await txt(page, '.bibChHead')));
    await page.click('#bibBack'); ok('back again: the books, and Carry on', (await txt(page, '#bibCarry')).includes('Carry on: John 5'));
    await page.fill('#bibFind', 'mal 4'); await page.press('#bibFind', 'Enter'); await page.waitForSelector('#bibText');
    ok('"mal 4" and Enter opens it', /Malachi 4/.test(await txt(page, '#bibRef')));
    await page.click('#bibNextPart'); await page.waitForSelector('#bibText'); ok('next crosses into Matthew', /Matthew 1/.test(await txt(page, '#bibRef')));
    await page.click('#bibPrevPart'); await page.waitForSelector('#bibText'); ok('… and back across', /Malachi 4/.test(await txt(page, '#bibRef')));
    await page.evaluate(() => { bibOpen_(); S.bib.readFrom = {}; S.bib.read = { plan: 'humility', day: 1, part: 0 }; render(); }); await page.waitForSelector('#bibText');
    { const nums = await page.$$eval('#bibText sup.bibV', (l) => l.map((x) => +x.textContent)), want = await page.evaluate(() => bibReadRef_(S.bib.read)); const m = /:(\d+)-(\d+)/.exec(want); ok('a plan\'s passage is only its verses', nums[0] === +m[1] && nums[nums.length - 1] === +m[2], want); }
    await page.evaluate(() => { bibReadGo_('JHN', 4); }); await page.click('[data-biblang="km"]'); await page.waitForSelector('#bibNoKm');
    ok('Khmer: says plainly it isn\'t here yet, and opens that chapter in the Bible app', /isn’t in our app yet/.test(await txt(page, '#bibNoKm')) && (await page.$eval('#bibOpenKm', (a) => a.href)) === 'https://www.bible.com/bible/85/JHN.4.KHSV' && !(await page.$('#bibListen')));
    await shot(page, 'reader-khmer-missing' + T);
    await page.click('#bibNoKm [data-biblang="en"]'); await page.waitForSelector('#bibText'); ok('… or English, a tap away', /Samaria/.test(await txt(page, '#bibText')));
    await page.evaluate(() => { S.view = 'week'; render(); }); await page.click('#votdStrip'); await page.click('#votdChapter'); await page.waitForSelector('#votdChText');
    ok('the verse of the day\'s chapter opens in the pop-up too', (await txt(page, '#votdChText')).length > 200 && /BSB/.test(await txt(page, '#votdCh h2')));
    await page.click('#votdClose'); await page.evaluate(() => { bibOpen_('read'); });
  } else {
    await page.evaluate(() => { bibReadGo_('JHN', 4); }); await page.waitForSelector('#bibText'); await shot(page, 'reader' + T);
    await page.click('#bibListen'); await page.waitForFunction(() => !BIBA.wait && BIBA.el.currentTime > 0.2); await shot(page, 'reader-listening' + T);
    await page.evaluate(() => { bibOpen_('read'); });
  }
  await page.waitForSelector('#bibFind'); await shot(page, 'read-tab' + T);
  await page.click('[data-bibrbook="JHN"]'); await page.waitForSelector('#bibRChs'); await shot(page, 'chapters' + T);
  /* AA contrast of the new screens */
  const low = await page.evaluate(async () => {
    const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number), bg = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] === 1)) return c.slice(0, 3); } return [255, 255, 255]; }, out = [];
    const look = () => document.querySelectorAll('#main *').forEach((e) => { if (!e.offsetParent || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.closest('.bibHero')) return;
      const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), b = lum(bg(e)), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (r < 4.5) out.push(e.className + ' ' + e.textContent.trim().slice(0, 20) + ' ' + r.toFixed(2)); });
    look(); S.bib.rbook = null; render(); look(); bibReadGo_('JHN', 4); await new Promise((r) => setTimeout(r, 500)); look(); bibAudStart_('JHN 4', S.bibText['en JHN 4']); look(); bibAudStop_(); lsSet('gp-bib-lang', 'km'); render(); await new Promise((r) => setTimeout(r, 300)); look(); lsSet('gp-bib-lang', 'en'); return out; });
  ok('every word readable (' + (dark ? 'dark' : 'light') + ')', !low.length, low.slice(0, 5).join(' | '));
  await ctx.close();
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
  const fits = async () => (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1;
  await page.evaluate(() => { bibOpen_('read'); }); await page.waitForSelector('#bibFind'); await shot(page, 'read-tab-km-320');
  ok('the Read tab in Khmer: the books\' Khmer names, fits 320px', /លោកុប្បត្តិ/.test(await txt(page, '[data-bibrbook="GEN"]')) && await fits());
  await page.fill('#bibFind', 'យ៉ូហាន'); ok('… found by their Khmer names', (await page.$$eval('[data-bibrbook]', (l) => l.filter((b) => b.offsetParent).length)) > 0 && await page.isVisible('[data-bibrbook="JHN"]'));
  await page.click('[data-bibrbook="JHN"]'); await page.waitForSelector('#bibRChs'); await shot(page, 'chapters-km-320'); ok('… the chapters fit', await fits());
  await page.click('[data-bibrch="JHN|4"]'); await page.waitForSelector('#bibNoKm'); await shot(page, 'reader-km-320');
  ok('… a Khmer reader is told in Khmer, with the Khmer Bible app link', /មិនទាន់មាន/.test(await txt(page, '#bibNoKm')) && /85\/JHN\.4\.KHSV/.test(await page.$eval('#bibOpenKm', (a) => a.href)) && await fits());
  await page.click('#bibNoKm [data-biblang="en"]'); await page.waitForSelector('#bibText'); await page.click('#bibListen'); await page.waitForSelector('#bibAud'); await page.waitForTimeout(500); await shot(page, 'reader-listening-km-320');
  ok('… English with the player fits too', await fits() && await page.$eval('#bibAud', (e) => e.scrollWidth <= e.clientWidth + 1));
  await ctx.close();
}
await A.ctx.close();
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close(); esv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
