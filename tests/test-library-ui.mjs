/* The Library on the page, on the real backend: in the menu; the books load
   only when it opens; the home is swipeable rows (Start here, each shelf, See all)
   of tiles with drawn covers — one series look, nothing fetched, neighbours never
   the same pattern; a book page has every part; the reader goes one key idea per
   screen (Next, swipe, Close keeps your place, Continue reading, Done marks it
   read); Khmer at 320px; a failed load offers Try again. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('library-ui');
const OUT = tmpDir('library-ui-out');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [ mk({ id: 'st1', name: 'Sreilea Chan', username: 'sreilea', email: 's@e.com' }) ];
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
const errors = [], imageFetches = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  if (opts.at) await page.clock.setFixedTime(opts.at);
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.route('**fonts.g**', r => r.abort());
  page.on('request', r => { if (r.resourceType() === 'image' && !r.url().startsWith(BASE) && !r.url().startsWith('data:')) imageFetches.push(r.url()); });
  await page.addInitScript(a => {
    localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' }));
    if (a.km) localStorage.setItem('gp-lang', 'km');
  }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.click('nav.bottom button[data-tab="week"]');
  await page.waitForTimeout(400);
  return { ctx, page };
}




const C = {}; vm.createContext(C); vm.runInContext(fs.readFileSync(PUBLIC + '/library.js', 'utf8') + ';this.L=GP_LIBRARY;', C);
const BOOKS = C.L.books;
const START = C.L.startHere || [];
const AH = BOOKS.find(b => b.id === 'atomic-habits'), AHN = AH.insights.length;
const openLib = async page => { await page.click('#menuBtn'); await page.waitForTimeout(250); await page.$eval('[data-menu-item="library"]', (b) => b.click()); await page.waitForTimeout(900); };
{
  const { ctx, page } = await open('sreilea');
  const loadedAtStart = await page.evaluate(() => typeof GP_LIBRARY !== 'undefined');
  ok('the books are not loaded until the Library is opened', !loadedAtStart);
  ok('Library is in the ☰ menu (Profile took its place in the bottom bar)', !(await page.$('nav.bottom [data-tab="library"]')) && !!(await page.$('nav.bottom [data-tab="profile"]')));
  await page.click('#menuBtn'); await page.waitForTimeout(250); await page.$eval('[data-menu-item="library"]', (b) => b.click()); await page.waitForTimeout(900);
  const rows = await page.$$eval('.libSecHead', hs => hs.map(h => h.innerText.replace(/\s+/g, ' ')));
  ok('the home is short: Start here, then six rows, each with See all', rows.length === 7 && /Start here/.test(rows[0]) && /Made at YWAM GP/.test(rows[1]) && rows.slice(1).every(r => /See all/.test(r)), rows.join(' | '));
  ok('… with six places to jump to, two tabs, and no topic chips or reading totals in the way', (await page.$$('#libGroups [data-libshelf]')).length === 6 && (await page.$$('#libTabs [data-libtab]')).length === 2 && !(await page.$('#libTags')) && !(await page.$('.libProgress')) && !(await page.$('#libMine')));
  const ids = new Set(await page.$$eval('.libTile', ts => ts.map(t => t.getAttribute('data-libbook'))));
  ok('every book is on its shelf’s row', ids.size === BOOKS.length && BOOKS.every(b => ids.has(b.id)), ids.size + ' of ' + BOOKS.length);
  const shelfRows = await page.$$eval('.libRow', rs => rs.slice(1).map(r => [...r.querySelectorAll('.libTile')].map(t => ({
    id: t.getAttribute('data-libbook'), title: t.querySelector('.libCoverTitle').innerText, svg: t.querySelector('.libCover svg').innerHTML,
    ratio: (b => b.height / b.width)(t.querySelector('.libCover').getBoundingClientRect()), meta: t.querySelector('.libTileMeta').innerText }))));
  const flat = shelfRows.flat();
  ok('every book has a drawn cover with its title on it', flat.length === BOOKS.length && flat.every(c => c.title.toLowerCase() === BOOKS.find(b => b.id === c.id).title.toLowerCase() && c.svg.length > 50));
  ok('… all the same shape', flat.every(c => Math.abs(c.ratio - 1.5) < 0.02));
  ok('… and no two side by side on a shelf share a pattern', shelfRows.every(r => r.every((c, i) => i === 0 || c.svg !== r[i - 1].svg)));
  ok('under each: the minutes, nothing more', flat.every(c => /(9|1[04]) min/.test(c.meta)), flat[0].meta);
  ok('each book has its own cover design — a motif, in the app’s colours', flat.every(c => /<(path|circle|rect|text|ellipse|line)/.test(c.svg)) && new Set(flat.map(c => c.svg)).size === flat.length);
  ok('covers move only while on screen: the ones in view are live', await page.evaluate(() => { const v = [...document.querySelectorAll('.libCover.cv')].filter(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; }); return v.length > 0 && v.every(e => e.classList.contains('live')); }));
  ok('no cover is fetched from anywhere — they show at once, offline too', imageFetches.length === 0 && !(await page.$('.libCover img')), imageFetches.slice(0, 3).join(' '));
  const clipped = await page.$$eval('.libCoverTitle', ts => ts.filter(t => { const lh = parseFloat(getComputedStyle(t).fontSize) * 1.02;   // a line clamped away, not Koulen's tall caps
      return t.scrollWidth > t.clientWidth + 1 || t.scrollHeight - t.clientHeight > lh * 0.5; }).map(t => t.innerText.replace(/\n/g, ' ') + ':' + (t.scrollHeight - t.clientHeight)));
  ok('every title fits whole on its cover', clipped.length === 0, clipped.join(' | '));
  ok('the rows swipe sideways inside themselves; the page does not', await page.evaluate(() => { const r = document.querySelector('.libRow'); return r.scrollWidth > r.clientWidth && document.documentElement.scrollWidth <= window.innerWidth + 1; }));
  await page.screenshot({ path: OUT + '/library.png' });
  await page.click('.libSeeAll[data-libshelf="start"]'); await page.waitForTimeout(250);
  const startIds = await page.$$eval('.libGrid .libTile', els => els.map(e => e.getAttribute('data-libbook')));
  ok('See all on Start here: the ten picks, in order, with a line on why', startIds.join() === START.join() && !!(await page.$('.libStartNote')), startIds.length + ' books');
  ok('a shelf is a page of its own, no search or tabs', !(await page.$('#libFind')) && !(await page.$('#libTabs')) && /Start here/.test(await page.$eval('#libShelfTitle', e => e.innerText)));
  await page.click('#libBack'); await page.waitForTimeout(250);
  await page.click('#libGroups [data-libshelf="g-work"]'); await page.waitForTimeout(250);
  ok('a shelf shows only its books, two shelves that belong together under their names', (await page.$$('.libGrid .libTile')).length === BOOKS.filter(b => b.shelf === 'habits' || b.shelf === 'create').length && (await page.$$('.libHead2')).length === 2);
  await page.screenshot({ path: OUT + '/shelf.png' });
  await page.click('[data-libbook="atomic-habits"]'); await page.waitForTimeout(400);
  const txt = await page.$eval('#main', e => e.innerText);
  ok('a book page: cover, title, author, minutes, key ideas, the vibe line', !!(await page.$('.libHead .libCover')) && /Atomic Habits/.test(txt) && /James Clear/.test(txt) && /10 min/.test(txt) && new RegExp(AHN + ' key ideas').test(txt) && txt.includes(AH.vibe.slice(0, 24)));
  ok('three ways in, side by side: Read, Listen, Slideshow', await page.$$eval('#libWays .libWay b', bs => bs.map(b => b.innerText.trim()).join()) === 'Read,Listen,Slideshow' && await page.$$eval('#libWays .libWay', bs => new Set(bs.map(b => Math.round(b.getBoundingClientRect().top))).size === 1));
  ok('… all three on the first screen of a phone', await page.$eval('#libWays', e => e.getBoundingClientRect().bottom < innerHeight - 70), await page.$eval('#libWays', e => Math.round(e.getBoundingClientRect().bottom) + ' of ' + innerHeight));
  ok('… and the rest is folded under More options', !(await page.$eval('#libMore', e => e.open)) && !(await page.isVisible('#libMarkRead')));
  ok('… what it’s about, what’s inside and for us at YWAM GP', /What’s it about\?/.test(txt) && (await page.$$('.libInsideItem')).length === AHN && /For us at YWAM GP/i.test(txt));
  await page.screenshot({ path: OUT + '/book.png' });
  await page.click('#libStart'); await page.waitForTimeout(300);
  let r = await page.$eval('#libReader', e => e.innerText);
  ok('an ordinary book has no FIGHT overview', !(await page.$('#fightOv')));
  ok('the reader opens on the intro, with a bar of every step', /Intro/i.test(r) && (await page.$$('.libSegs span')).length === AHN + 2 && (await page.$$('.libSegs span.on')).length === 1 && !(await page.$('#libPrev')));
  ok('… a "Swipe to turn the page" hint the first time, and no Back / Next buttons along the bottom',
    /Swipe to turn the page/.test(await page.$eval('#libSwipeHint', e => e.innerText)) && !(await page.$('.libReaderNav')) && !!(await page.$('.libEdge.next')));
  await page.click('#libNext'); await page.waitForTimeout(200);
  r = await page.$eval('#libReader', e => e.innerText);
  ok('Next: key idea 1 of all, one idea on the screen', new RegExp('Key idea 1 of ' + AHN, 'i').test(r) && !!(await page.$('.libReaderEmoji')) && (await page.$$('.libSegs span.on')).length === 2);
  await page.screenshot({ path: OUT + '/reader.png' });
  await page.evaluate(() => {   // a swipe to the left
    const el = document.getElementById('libReader');
    const tt = (x) => [new Touch({ identifier: 1, target: el, clientX: x, clientY: 400 })];
    el.dispatchEvent(new TouchEvent('touchstart', { touches: tt(320), changedTouches: tt(320), bubbles: true }));
    el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: tt(120), bubbles: true }));
  });
  await page.waitForTimeout(200);
  ok('a swipe to the left goes on to key idea 2', new RegExp('Key idea 2 of ' + AHN, 'i').test(await page.$eval('#libReader', e => e.innerText)));
  await page.click('#libClose'); await page.waitForTimeout(250);
  ok('closing keeps your place: Continue — key idea 2', /Continue[\s\S]*Key idea 2/.test(await page.$eval('#libStart', e => e.innerText)));
  await page.click('#libBack'); await page.waitForTimeout(250);
  if (await page.$('#libShelfTitle')) { await page.click('#libBack'); await page.waitForTimeout(250); }
  ok('… and the home has a Continue reading row with it, and a progress bar on its tile', /Continue reading/.test(await page.$eval('.libSecHead', e => e.innerText)) && !!(await page.$('.libRow [data-libbook="atomic-habits"] .libTileBar')));
  await page.click('.libRow [data-libbook="atomic-habits"]'); await page.waitForTimeout(300);
  await page.click('#libStart'); await page.waitForTimeout(250);
  ok('Continue opens where you were', new RegExp('Key idea 2 of ' + AHN, 'i').test(await page.$eval('#libReader', e => e.innerText)));
  for (let i = 0; i < AHN - 1; i++) { await page.click('#libNext'); await page.waitForTimeout(120); }
  r = await page.$eval('#libReader', e => e.innerText);
  ok('the last screen is the final summary: in one line, try this week, for us at YWAM GP', /Final summary/i.test(r) && /In one line/i.test(r) && /Try this week/i.test(r) && /For us at YWAM GP/i.test(r) && !!(await page.$('#libFinish')));
  const full = await page.evaluate(() => { const r = document.getElementById('libReader').getBoundingClientRect(), cs = getComputedStyle(document.getElementById('libReader'));
    return { pos: cs.position, top: Math.round(r.top), bottom: Math.round(innerHeight - r.bottom), w: Math.round(r.width - innerWidth), tabs: getComputedStyle(document.querySelector('nav.bottom')).display, bg: cs.backgroundColor, bodyBg: getComputedStyle(document.body).backgroundColor }; });
  ok('reading is full-screen on the plain page colour, the tab bar out of the way', full.pos === 'fixed' && full.top === 0 && full.bottom === 0 && full.w === 0 && full.tabs === 'none', JSON.stringify(full));
  ok('… the only button at the end is Done — mark as read, no Back / Next', (await page.$$('.libReaderNav button')).length === 1 && !!(await page.$('.libReaderNav #libFinish')));
  ok('nothing in the reader scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.screenshot({ path: OUT + '/summary.png' });
  await page.click('#libFinish'); await page.waitForTimeout(250);
  ok('… and leaving the reader brings the tab bar back', await page.evaluate(() => getComputedStyle(document.querySelector('nav.bottom')).display !== 'none'));
  ok('Done marks it read, on this phone only, and clears the place', /Read again/.test(await page.$eval('#libStart', e => e.innerText)) &&
    await page.evaluate(() => !!JSON.parse(localStorage.getItem('gp-lib-read'))['atomic-habits'] && !JSON.parse(localStorage.getItem('gp-lib-progress') || '{}')['atomic-habits']));
  const next = 'grit'; await page.click('#libBack'); await page.waitForTimeout(250);
  await page.click('.libRow [data-libbook="' + next + '"]'); await page.waitForTimeout(300); await page.click('#libMore > summary');
  await page.click('#libMarkRead'); await page.waitForTimeout(200);
  await page.click('#libBack'); await page.waitForTimeout(250);
  await page.click('.libRow [data-libbook="working-well-with-cambodians"]'); await page.waitForTimeout(300);
  ok('a GP guide says it is an original, not a published book', /Original GP guide/.test(await page.$eval('#main', e => e.innerText)) && /not a published book/.test(await page.$eval('#main .pFine', e => e.innerText)));
  await page.click('#libBack'); await page.waitForTimeout(250);
  await page.click('.libRow [data-libbook="' + next + '"]'); await page.waitForTimeout(300);
  ok('Mark as read works without reading through', await page.evaluate(n => !!JSON.parse(localStorage.getItem('gp-lib-read'))[n], next));
  await page.click('#libBack'); await page.waitForTimeout(300);
  const tick = !!(await page.$('[data-libbook="atomic-habits"] .libReadTag')), going = /Continue reading/.test(await page.$eval('#main', e => e.innerText)); await page.click('[data-libtab="mine"]'); await page.waitForTimeout(250);
  ok('back home the read books have a tick, and My reading has the count', tick && !going && /\b2\s*\/\s*\d+\s*read/.test(await page.$eval('.libProgress', e => e.innerText)));
  ok('nothing scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  ok('reading in English never loads the Khmer', await page.evaluate(() => typeof GP_LIBRARY_KM === 'undefined'));
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'sreilea', pin: '1234' })); localStorage.setItem('gp-lang', 'km'); });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await openLib(page);
  ok('in Khmer the Library’s own words are Khmer', /បណ្ណាល័យ/.test(await page.$eval('#main h2', e => e.innerText)));
  ok('… and the home fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await page.click('[data-libbook]'); await page.waitForTimeout(600);
  ok('… and a book page fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  const kmAbout = await page.$eval('.libSec p', e => e.innerText);
  ok('in Khmer the summary itself is Khmer, with no separate language switch — the Library follows the app', /[\u1780-\u17FF]{5}/.test(kmAbout) && !(await page.$('[data-liblang]')), kmAbout.slice(0, 40));
  ok('… the cover, title and author are Khmer too', /[\u1780-\u17FF]{3}/.test(await page.$eval('.libHead .libCover', e => e.textContent)) &&
    /[\u1780-\u17FF]{3}/.test(await page.$eval('.libHead .libTitle', e => e.innerText)) && /[\u1780-\u17FF]{3}/.test(await page.$eval('.libHead .libAuthor', e => e.innerText)));
  await page.click('#langBtn'); await page.waitForTimeout(400);
  const enAbout = await page.$eval('.libSec p', e => e.innerText);
  ok('… switching the app to English turns the whole Library English, cover included', !/[\u1780-\u17FF]/.test(enAbout) && !/[\u1780-\u17FF]/.test(await page.$eval('.libHead', e => e.textContent)), enAbout.slice(0, 40));
  await page.click('#langBtn'); await page.waitForTimeout(400);
  await page.click('#libStart'); await page.waitForTimeout(250); await page.click('#libNext'); await page.waitForTimeout(200);
  ok('… and the reader too, in Khmer — the key idea itself Khmer', await page.evaluate(() => document.documentElement.scrollWidth <= 321) && /គំនិត(សំខាន់|គន្លឹះ)ទី 1/.test(await page.$eval('#libReader', e => e.innerText)) &&
    /[\u1780-\u17FF]{5}/.test(await page.$eval('.libReaderBody p', e => e.innerText)));
  await page.screenshot({ path: OUT + '/reader-km.png' });
  await ctx.close();
}
/* FIGHT: Our Values opens on the same overview the 1-on-1 check-in shows */
for (const km of [false, true]) {
  const { ctx, page } = await open('sreilea', { km });
  await openLib(page);
  await page.click('[data-libbook="fight-our-values"]'); await page.waitForTimeout(500);
  await page.click('#libStart'); await page.waitForTimeout(300);
  const ov = await page.evaluate(() => {
    const o = document.getElementById('fightOv'); if (!o) return null;
    return { vals: [...o.querySelectorAll('[data-fightval]')].map(v => v.getAttribute('data-fightval')).join(), letters: [...o.querySelectorAll('.ooLetter')].map(b => b.textContent).join(''),
      beh: o.querySelectorAll('.fightBeh li').length, folds: o.querySelectorAll('details.fightMore').length, text: o.innerText, kicker: document.querySelector('.libReaderKicker').innerText };
  });
  if (!km) {
    ok('FIGHT’s first page has the overview: how they build, then F-I-G-H-T, each with its statement and three “I…” behaviours', ov && /Intro/i.test(ov.kicker) && ov.vals === 'faithful,innovative,generous,humble,tenacious' && ov.letters === 'FIGHT' && ov.beh === 15 &&
      /They build on each other/.test(ov.text) && /I change what I can in myself before I critique others\./.test(ov.text) && /Nation over location/.test(ov.text), JSON.stringify(ov && { ...ov, text: ov.text.slice(0, 80) }));
    ok('… the verse and what it isn’t under a fold for each', ov && ov.folds === 5 && !(await page.$eval('details.fightMore', d => d.open)));
    await page.click('details.fightMore summary'); await page.waitForTimeout(150);
    ok('… which opens to the verse and the guardrail', /Luke 16:10/.test(await page.$eval('details.fightMore', d => d.innerText)) && /Not perfectionism or burnout/.test(await page.$eval('details.fightMore', d => d.innerText)));
    await page.screenshot({ path: OUT + '/fight-overview.png', fullPage: true });
  } else {
    ok('… in Khmer, the overview is Khmer, YWAM GP’s value names first', ov && ov.vals.split(',').length === 5 && /ស្មោះត្រង់/.test(ov.text) && /ការចុះចូល/.test(ov.text) && /[ក-៿]\s*FIGHT|FIGHT\s*[ក-៿]/.test(ov.text));
  }
  ok('… and fits the phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}
{
  const { ctx, page } = await open('sreilea');
  await page.route('**/library.js', r => r.abort());
  await openLib(page);
  ok('if the books cannot load, it says so and offers Try again', !!(await page.$('#libRetry')));
  await page.unroute('**/library.js');
  await page.click('#libRetry'); await page.waitForTimeout(900);
  ok('… and Try again loads them', new Set(await page.$$eval('.libTile', ts => ts.map(t => t.getAttribute('data-libbook')))).size === BOOKS.length);
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
