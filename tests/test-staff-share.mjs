/* Share Jesus for all staff (teams/64-stuapp.js; api.js staffOutGet / staffOutSave), and the Khmer verses in gospel.html.
   On the real backend. All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('staff-share');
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
const mk = o => Object.assign({ active: true, campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia',
  surveyToken: 'tok_' + o.id, google: { sub: 'g_' + o.id } }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'adm', name: 'Ada Admin', username: 'ada', email: 'a@e.com', isAdmin: true, campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'pd', name: 'Piseth Dts', username: 'piseth', email: 'p@e.com', dept: 'Leadership Development', ministry: 'DTS' }),
  mk({ id: 'tl', name: 'Tola Leader', username: 'tola', email: 't@e.com', dept: 'Youth Education', ministry: 'Sports' })
];
mem.candidates = [];
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); } }
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10), today = day(0);
let r = await call('staffOutSave', ['piseth', '1234', today, { pray: 3, gospel: 1 }]);
ok('a staff member saves a day', r.ok && r.stuOut.days[today].pray === 3);
r = await call('staffOutSave', ['piseth', '1234', today, { pray: 3, gospel: 1 }]);
ok('a resend changes nothing', r.stuOut.all.pray === 3);
await call('staffOutSave', ['tola', '1234', today, { pray: 2, salv: 1 }]);
r = await call('staffOutGet', ['piseth', '1234']);
ok('I get my own and the campus total, no names or ids', r.stuOut.all.pray === 3 && r.campus.week.pray === 5 && r.campus.all.salv === 1 && !/tl|Tola/.test(JSON.stringify(r)), JSON.stringify(r));
r = await call('staffOutGet', ['ada', '1234']); ok('another campus is apart', r.ok && r.campus.all.pray === 0);
ok('a wrong PIN, a day ahead or too far back: no', !(await call('staffOutGet', ['piseth', '9'])).ok && (await call('staffOutSave', ['piseth', '1234', day(1), { pray: 1 }])).err === 'bad_date' && (await call('staffOutSave', ['piseth', '1234', day(-9), { pray: 1 }])).err === 'bad_date');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let bd = ''; for await (const ch of req) bd += ch;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(bd || '{}'), headers: new Map() }, {});
    const tx = await rr.text(); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(tx); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(rs => srv.listen(0, rs));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
const SHOTS = process.env.SO_SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const snap = async (page, n) => { if (SHOTS) await page.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); };
try {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' }), page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.addInitScript(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'tola', pin: '1234' })));
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('#qaBar [data-qago="evang"]', { timeout: 15000 });
  ok('Share is an app on My Home', true); await snap(page, 'home');
  await page.click('#menuBtn'); ok('… and in the menu', await page.$eval('.drawer [data-menu-item="evang"]', e => !e.hidden && /Share Jesus/.test(e.innerText)));
  await page.click('.drawer [data-menu-item="evang"]'); await page.waitForSelector('#soCounts', { timeout: 8000 });
  ok('it opens with my numbers and the campus total', await page.$eval('[data-son="pray"]', e => e.textContent) === '2' && /5/.test(await page.$eval('#soCampus', e => e.innerText)));
  ok('no team board or moments', !(await page.$('#soBoardGo')) && !(await page.$('#soMomOpen')));
  await page.click('[data-socount="pray|1"]'); await page.waitForTimeout(1500);
  ok('a tap is saved', mem['staffOut:poipet'].counts.tl[today].pray === 3 && /6/.test(await page.$eval('#soCampus', e => e.innerText)));
  await snap(page, 'share');
  await page.click('[data-satool="yes"]'); await page.fill('#soFolName', 'Bopha'); await page.click('#soFolAdd');
  ok('follow-up names stay on the phone', /Bopha/.test(await page.$eval('#saPage', e => e.innerText)) && !/Bopha/.test(JSON.stringify(mem)));
  await page.click('#saBack'); await page.click('#saGospel'); ok('the good news opens in the app', !!(await page.$('#saGospelRoot iframe'))); await page.click('#saGospelClose');
  await page.route('**/.netlify/functions/api', rt => rt.abort()); await page.evaluate(() => evangOpen_()); await page.waitForSelector('#soCounts', { timeout: 20000 });
  ok('with no signal it counts on from what the phone last had', await page.$eval('[data-son="pray"]', e => e.textContent) === '3'); await page.unroute('**/.netlify/functions/api');
  await page.goto(BASE + '/gospel.html'); let km = 0, all = 0, link = 0, same = true;
  const src = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8').replace(/[\u200b»]/g, '');
  for (let k = 0; k < 7; k++) {
    all += (await page.$$('.verse')).length; link += (await page.$$('.verse .vkm')).length;
    for (const v of await page.$$eval('.vkt', L => L.map(e => e.textContent))) { km++; if (!src.includes(v.replace(/[\u200b»]/g, ''))) same = false; }
    if (k === 1 || k === 3) await snap(page, 'gospel' + k);
    ok('screen ' + k + ' fits the phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.click('#next');
  }
  ok('nine of ten verses are in Khmer, word for word; the tenth links out', all === 10 && km === 9 && link === 1 && same, [all, km, link, same].join());
  ok('no page errors', !errors.length, errors.join(' | '));
} catch (e) { fail++; console.log('FAIL ' + e.stack); }
await browser.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
