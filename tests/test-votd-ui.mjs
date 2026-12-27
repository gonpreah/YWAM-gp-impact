/* The verse of the day on the page (Dec 2026, Andrew): My Home's strip, the glowing pop-up with the ESV words (a stand-in
   ESV API), writing an encouragement, reactions, the wall updating live on another phone while typing is kept, taking your
   own down, the Bible widget, Khmer and 320px. Real api.js, fake store. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('votd-ui');
const OUT = process.env.VOTD_OUT || tmpDir('votd-ui-out');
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
  res.end(JSON.stringify({ passages: ['Words of ' + u.searchParams.get('q') + ', for the test.'] }));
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

/* ---------- My Home: the strip, the pop-up, writing and reacting ---------- */
const A = await open('kanha');
{
  const page = A.page;
  ok('My Home leads with the verse of the day strip', !!(await page.$('#votdStrip')) && /Verse of the day/.test(await txt(page, '#votdStrip')));
  const firstTop = await page.$eval('#votdStrip', (e) => e.getBoundingClientRect().top), cardTop = await page.$eval('.miniDashHead', (e) => e.getBoundingClientRect().top).catch(() => 9999);
  ok('… under my name and photo, above the dashboard card, the points line in the head above it (Dec 2026, Andrew)', firstTop > cardTop && firstTop < await page.$eval('.myHero', (e) => e.getBoundingClientRect().top) && await page.evaluate(() => { const v = document.getElementById('votdStrip'), g = document.getElementById('gameHome'); return !!v.previousElementSibling && v.previousElementSibling.classList.contains('miniDashHead') && (!g || !!g.closest('.miniDashHead')); }));
  await page.waitForFunction(() => /Words of/.test((document.getElementById('votdStrip') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  ok('before anyone opened it today, the strip fetches the verse and shows it', /Words of .*, for the test\./.test(await txt(page, '#votdStrip')));
  await page.evaluate(() => { S.votdPollMs = 900; });
  await page.click('#votdStrip'); await page.waitForSelector('#votdText');
  await page.waitForFunction(() => /Words of/.test((document.getElementById('votdText') || {}).textContent || ''), null, { timeout: 8000 });
  ok('the pop-up shows the verse in the ESV', /Words of .*, for the test\./.test(await txt(page, '#votdText')) && /ESV/.test(await txt(page, '.votdRef')));
  ok('… with the copyright line', /Crossway/.test(await txt(page, '.votdFine')));
  ok('gone: the Bible app, Read the chapter, Copy and Reading plans buttons, and the Today’s reading heading', !(await page.$('#votdOpenApp, #votdCopy, #votdPlans, .votdLinks, .votdReadHead')));
  await page.click('#votdChapter'); await page.waitForSelector('#votdChText', { timeout: 6000 });
  ok('a tap on the verse reads its whole chapter, right there', /Words of/.test(await txt(page, '#votdChText')) && !!(await page.$('#votdRoot'))); if (OUT) await page.screenshot({ path: OUT + '/votd-chapter.png' });
  await page.click('#votdChBack'); await page.waitForSelector('#votdWall');
  ok('the wall is “What God spoke to me”, and nobody has read yet', /What God spoke to me/.test(await txt(page, '.votdWallHead')) && /Nobody has ticked/.test(await txt(page, '#votdWho')));
  ok('the glowing colour is behind it', (await page.$$('.votdGlow i')).length === 5);
  ok('nobody has written yet', !!(await page.$('#votdEmpty')));
  await page.waitForTimeout(500); if (OUT) await page.screenshot({ path: OUT + '/votd-pop.png' });
  await page.fill('#votdIn', 'Remain in him today, everyone!');
  await page.click('#votdSend'); await page.waitForSelector('#votdList');
  ok('writing an encouragement puts it on the wall', /Remain in him today, everyone!/.test(await txt(page, '#votdList')) && (await page.$eval('#votdIn', (e) => e.value)) === '');
  await page.click('[data-votdreact="|❤️"]'); await page.waitForTimeout(500);
  ok('a heart on the verse', await page.$eval('[data-votdreact="|❤️"]', (b) => b.classList.contains('on') && /1/.test(b.textContent)));
}
/* ---------- someone else, on the other campus: it is live ---------- */
const B = await open('pich');
{
  const page = B.page;
  await page.click('#votdStrip'); await page.waitForSelector('#votdList');
  ok('the other campus sees the encouragement, with who and where', /Kanha Lim/.test(await txt(page, '#votdList')) && /Siem Reap/.test(await txt(page, '#votdList')));
  ok('… and the verse\'s heart as a count, not lit for them', await page.$eval('[data-votdreact="|❤️"]', (b) => !b.classList.contains('on') && /1/.test(b.textContent)));
  const cid = await page.$eval('.votdC', (e) => e.getAttribute('data-votdc'));
  await page.click('[data-votdreact="' + cid + '|🙏"]'); await page.waitForTimeout(400);
  await page.fill('#votdIn', 'Amen from Poipet');
  await page.click('#votdSend'); await page.waitForTimeout(800);
}
{
  const page = A.page;
  await page.click('#votdIn'); await page.keyboard.type('half writ');
  await page.waitForFunction(() => /Amen from Poipet/.test((document.getElementById('votdList') || {}).textContent || ''), null, { timeout: 6000 }).catch(() => {});
  ok('the open pop-up updates by itself: the new one and the 🙏', /Amen from Poipet/.test(await txt(page, '#votdList')) && /🙏\s*1/.test(await txt(page, '#votdList')));
  ok('… without losing what was being typed, or the box\'s focus', (await page.$eval('#votdIn', (e) => e.value)) === 'half writ' && await page.evaluate(() => document.activeElement && document.activeElement.id === 'votdIn'));
  ok('only your own has ✕', (await page.$$('[data-votddel]')).length === 1);
  await page.fill('#votdIn', '');
  await page.click('[data-votddel]'); await page.waitForTimeout(800);
  ok('taking your own down', !/Remain in him today/.test(await txt(page, '#votdList')) && /Amen from Poipet/.test(await txt(page, '#votdList')));
  await page.click('#votdClose'); await page.waitForTimeout(300);
  ok('✕ closes it', !(await page.$('#votdRoot')) && !(await page.evaluate(() => document.body.classList.contains('votdOn'))));
  ok('the strip now has the words and the count', /Words of/.test(await txt(page, '#votdStrip')) && /💬 1/.test(await txt(page, '#votdStrip')));
  await page.evaluate(() => { S.me.dashLayout = { apps: [], widgets: ['goals', 'habits', 'health', 'tasks', 'bible'], rows: ['habits', 'sched', 'base'], order: [], v: 2 }; render(); });
  ok('the Bible widget can sit in the dashboard card', !!(await page.$('[data-dashw="bible"]')));
  await page.click('[data-dashw="bible"] button'); await page.waitForTimeout(500);
  ok('… and opens the Bible page (its reading plans, since step 2)', await page.evaluate(() => S.view) === 'bible');
}
/* ---------- today's reading, ticked off in the pop-up ---------- */
{
  const page = A.page;
  await page.evaluate(() => { S.view = 'week'; render(); });
  await page.click('#votdStrip'); await page.waitForSelector('#votdRead');
  await page.waitForSelector('[data-votdtick]', { timeout: 8000 });
  const n = (await page.$$('[data-votdtick]')).length;
  await page.waitForTimeout(400); if (OUT) await page.screenshot({ path: OUT + '/votd-reading.png' });
  ok('on no plan, The Bible Recap’s boxes for today are there all the same', n >= 1 && /The Bible Recap/.test(await txt(page, '#votdRead')) && !mem.bibleRead);
  await page.click('[data-votdtick]'); await page.waitForTimeout(900);
  ok('a tap ticks it, in the pop-up', await page.$eval('[data-votdtick]', (b) => b.getAttribute('aria-pressed') === 'true'));
  const kanha = Object.values((mem.bibleRead || {}).people || {})[0] || {};
  ok('… and saves it on the server', JSON.stringify((kanha.plans || {}).chron || {}).includes('done') && Object.keys(kanha.log || {}).length === 1);
  ok('… on the plan now, from 1 January, and I am the one who read today', /-01-01$/.test(kanha.plans.chron.start) && /Read today · 1/.test(await txt(page, '#votdWho')) && /You/.test(await txt(page, '#votdWho')), await txt(page, '#votdWho')); if (OUT) { await page.$eval('#votdWho', (e) => e.scrollIntoView({ block: 'center' })); await page.screenshot({ path: OUT + '/votd-who.png' }); }
  await page.click('[data-votdtick]'); await page.waitForTimeout(700);
  ok('a second tap takes it off', await page.$eval('[data-votdtick]', (b) => b.getAttribute('aria-pressed') === 'false'));
  await page.click('[data-votdread]'); await page.waitForTimeout(600);
  ok('the passage’s name opens it in the reader', await page.evaluate(() => S.view === 'bible' && !!(S.bib && S.bib.read)) && !(await page.$('#votdRoot')));
}
/* ---------- Khmer; a small phone ---------- */
{
  const { ctx, page } = await open('dara', { km: true, small: true });
  ok('in Khmer the strip is in Khmer', /ខគម្ពីរប្រចាំថ្ងៃ/.test(await txt(page, '#votdStrip')));
  await page.click('#votdStrip'); await page.waitForSelector('#votdList');
  await page.waitForFunction(() => typeof GP_BIBLE !== 'undefined', null, { timeout: 10000 }); await page.waitForTimeout(300);
  ok('… the reference is written in Khmer, in the pop-up and on the strip', /[\u1780-\u17FF]/.test(await txt(page, '#votdRef')) && /·\s*[\u1780-\u17FF][^·]*\d/.test(await txt(page, '#votdStrip')), await txt(page, '#votdRef'));
  ok('… and a chapter outside the app is the Khmer Standard Version’s', await page.evaluate(() => bibLink_('https://www.bible.com/bible/111/JHN.3.NIV')) === 'https://www.bible.com/bible/85/JHN.3.KHSV');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const inside = await page.$eval('.votdWrite', (e) => e.scrollWidth <= e.clientWidth + 1);
  ok('fits 320px', wide <= 1 && inside, String(wide));
  await page.waitForTimeout(500); if (OUT) await page.screenshot({ path: OUT + '/votd-320-km.png' });
  await ctx.close();
}
await A.ctx.close(); await B.ctx.close();
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close(); esv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
