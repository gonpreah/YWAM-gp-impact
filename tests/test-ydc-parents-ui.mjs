/* YDC for parents in the browser (Dec 2026, Uriah): the leader opens enrolling and gets the link, its QR and Telegram; a parent on a
   phone makes an account, adds a child, the child takes the test, they pay; a teacher lets them in; the parent sees the child's page.
   Every name is made up. YDP_SHOTS=<folder> keeps screenshots. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('ydc-parents-ui');
const OUT = tmpDir('ydc-parents-ui-out');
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
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'YDC', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id },
  o, { pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g' + o.id } });
mem.staff = [
  mk({ id: 'st1', name: 'Lina Leader', username: 'lina', email: 'l@e.com', leads: ['Youth Education|YDC'] }),
  mk({ id: 'st2', name: 'Tom Teacher', username: 'tom', email: 't@e.com' }),
  mk({ id: 'st3', name: 'Cal Fay', username: 'cal', email: 'c@e.com', dept: 'Community Service', ministry: 'Cafe' }),
  mk({ id: 'st9', name: 'Ana Admin', username: 'ana', email: 'a@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
let offline = false;
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    if (offline) { req.socket.destroy(); return; }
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
const SH = process.env.YDP_SHOTS, wait = (p, ms = 400) => p.waitForTimeout(ms), KEY = 'siemreap:Youth Education|YDC';
const shot = async (p, n) => { if (SH) await p.screenshot({ path: SH + '/' + n + '.png', fullPage: true }); };
mem['school:' + KEY] = { settings: { fee: { amount: 5, per: 'month' }, runLevels: [5, 9] }, locations: [{ id: 'lo1', name: 'Base' }],
  classes: [{ id: 'cl5', name: 'Level 5', level: 5, locationId: 'lo1', days: [1, 2, 3, 4, 5], time: '17:00', end: '18:00', teacherId: 'st2' }, { id: 'cl9', name: 'Level 9', level: 9, locationId: 'lo1', days: [1, 3], time: '18:00', end: '19:00' }],
  students: [{ id: 'stx', kh: '', en: 'Old Kid', classId: 'cl5', start: '2026-01-01', status: 'active', fee: { mode: 'full' }, faith: {}, level: 5, sex: '', dob: '', village: '', guardian: 'Dad', guardianPhone: '', notes: '' }], tests: [], payments: [], events: [], units: {}, grades: {} };
mem['ydcTest:' + KEY] = { test: { title: 'YDC', intro: '', show: false, questions: [1, 2, 3, 4].map(i => ({ id: 'q' + i, sec: 'Grammar', q: 'She ___ a student. (' + i + ')', kind: 'mc', opts: ['is', 'are', 'am'], a: 0, pts: 1 })), bands: [{ min: 0, level: 2 }, { min: 2, level: 6 }, { min: 4, level: 12 }] }, link: null, results: [] };
const ctx = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined }), page = await ctx.newPage(), errs = [];
page.on('pageerror', e => errs.push('staff: ' + e.message)); page.on('dialog', d => d.accept());
await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'lina', pin: '1234' })); });
const open = async (who) => { await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForFunction(() => typeof S !== 'undefined' && S.me && S.me.id, null, { timeout: 30000 }); await wait(page, 600);
  await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Youth Education'; S.mmBrowseMinistry = 'YDC'; S.mmTab = 'scdash'; S.mmTabTouched = true; render(); }); await page.waitForFunction(() => S.sch && S.sch.d, null, { timeout: 15000 }); await wait(page); };
try {
  await open();
  await mmGo(page, 'scfam'); await page.waitForSelector('#ydfPage [data-ydfset="on"]', { timeout: 15000 });
  await page.click('[data-ydfset="on"]'); await page.waitForSelector('#ydfUrl'); await page.waitForSelector('#ydfQr svg', { timeout: 8000 });
  const url = await page.$eval('#ydfUrl', e => e.value);
  ok('opened: a link, its QR code, Telegram and a poster', /\/ydc\.html\?c=siemreap$/.test(url) && /^https:\/\/t\.me\/share\/url\?url=http/.test(await page.$eval('#ydfTg', e => e.href)) && /poster=1/.test(await page.$eval('#ydfPoster', e => e.href)), url);
  ok('the poster button is clear of the QR code', await page.evaluate(() => document.querySelector('#ydfPoster').getBoundingClientRect().top >= document.querySelector('#ydfQr svg').getBoundingClientRect().bottom + 4));
  await page.click('#ydfPay summary'); await page.fill('#ydfp_name', 'YDC SIEM REAP'); await page.fill('#ydfp_acct', '000 123 456'); await page.click('#ydfPaySave'); await wait(page);
  ok('how to pay is saved', mem['ydcFam:' + KEY].pay.acct === '000 123 456'); await shot(page, 's1-parents-tab');

  const pc = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined }), p = await pc.newPage(); p.on('pageerror', e => errs.push('parent: ' + e.message));
  const fits = async (n) => ok(n + ' fits a phone', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await p.goto(url, { waitUntil: 'load' }); await p.waitForSelector('#join'); await wait(p); await shot(p, 'p1-front'); await fits('the front');
  const kh = await p.$eval('#join', e => e.innerText); ok('Khmer first, English under it', kh.search(/[\u1780-\u17ff]/) === 0 && /Enroll my child/.test(kh));
  await p.click('#join'); await p.fill('#name', 'Mum Madeup'); await p.fill('#phone', '012 000 111'); await p.fill('#pin', '123456'); await p.fill('#pin2', '123450'); await p.click('#joinGo');
  ok('two PINs that differ are caught, and what was typed stays', /aren’t the same/.test(await p.innerText('#err')) && (await p.inputValue('#phone')) === '012 000 111'); await shot(p, 'p2-join');
  await p.fill('#pin', '123456'); await p.fill('#pin2', '123456'); await p.click('#joinGo'); await p.waitForSelector('#childGo');
  await p.fill('#kh', 'ចាន់ សុខា'); await p.fill('#en', 'Chan Madeup'); await p.fill('#dob', '2014-03-12'); await p.click('[data-sex="f"]'); await p.check('#agree'); await shot(p, 'p3-child'); await fits('adding a child');
  await p.click('#childGo'); await p.waitForSelector('#testGo'); await shot(p, 'p4-intro'); await p.click('#testGo'); await p.waitForSelector('[data-opt]');
  await p.click('[data-opt="0"]'); await shot(p, 'p5-test'); await p.click('#next'); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('[data-req]'); await p.click('[data-req]'); await p.click('#testGo'); await p.waitForSelector('[data-opt]');
  ok('a half-done test goes on where it stopped', /Question 2 of 4/.test(await p.innerText('main')));
  await p.click('[data-opt="0"]'); await p.click('#next'); await p.click('#next'); await p.click('#send'); await p.waitForSelector('#lvl');
  ok('tested Level 6, put in Level 5, and told why', /5/.test(await p.innerText('#lvl')) && /Level 6.*nearest class/s.test(await p.innerText('#near'))); await shot(p, 'p6-result'); await fits('the result');
  await p.click('#toPay'); await p.waitForSelector('#total'); await p.click('[data-months="2"]');
  ok('two months is $10, to the account the leader gave', (await p.innerText('#total')) === '$10' && /000 123 456/.test(await p.innerText('#how'))); await shot(p, 'p7-pay'); await fits('paying');
  ok('nothing is a student yet', mem['school:' + KEY].students.length === 1);
  await p.fill('#ref', 'TX77'); await p.click('#paid'); await p.waitForSelector('#home'); await shot(p, 'p8-thanks'); await p.click('#home'); await p.waitForSelector('[data-reqcard]'); await shot(p, 'p9-home');
  ok('the parent’s home says YDC is checking', /checking the payment/.test(await p.innerText('[data-reqcard]')));

  await open(); ok('the Dashboard says a child is waiting', /waiting to start: 1/.test(await page.innerText('#ydfHome'))); await page.click('#ydfHome'); await page.waitForSelector('[data-ydfrow]');
  await page.click('[data-ydfopen]'); await page.waitForSelector('#ydfIn'); await shot(page, 's2-waiting');
  ok('class, amount and months are filled in', (await page.inputValue('#ydfClass')) === 'cl5' && (await page.inputValue('#ydfAmount')) === '5' && (await page.inputValue('#ydfMonths')) === '2' && (await page.inputValue('#ydfHow')) === 'aba');
  await page.click('#ydfIn'); await page.waitForFunction(() => !document.querySelector('[data-ydfrow]')); const s = mem['school:' + KEY].students[1];
  ok('one tap: a student in Level 5, two payments', s && s.en === 'Chan Madeup' && s.classId === 'cl5' && mem['school:' + KEY].payments.length === 2);
  const D = n => new Date(Date.now() + 7 * 36e5 - n * 864e5).toISOString().slice(0, 10), R = {}; [9, 8, 7, 6, 5, 2, 1, 0].forEach((n, i) => { R['r' + n] = { classId: 'cl5', date: D(n), marks: { [s.id]: 'ppplpaep'[i], stx: 'p' }, hw: { [s.id]: 8 }, qz: { [s.id]: 7 + i % 3 } }; });
  mem['schoolRoll:' + KEY] = { rolls: R };
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('[data-kid]'); await p.click('[data-kid]'); await p.waitForSelector('#att'); await shot(p, 'p10-kid'); await fits('the child’s page');
  const kt = await p.innerText('main'); ok('the parent sees attendance, late, absent and weekly scores', /Late \(L\)/.test(kt) && /Quiz/.test(kt) && (await p.$$('#weeks tbody tr')).length >= 2 && (await p.$$('.day')).length === 8 && !/Old Kid/.test(kt));

  await page.evaluate(() => { S.mmTab = 'scstu'; S.schPage = 'student:stx'; render(); }); await page.waitForSelector('#ydfStuGo'); await page.click('#ydfStuGo'); await page.waitForSelector('#ydfStuUrl'); await shot(page, 's3-student');
  const inv = await page.$eval('#ydfStuUrl', e => e.value), q = await (await browser.newContext({ viewport: { width: 320, height: 640 } })).newPage(); q.on('pageerror', e => errs.push('inv: ' + e.message));
  await q.goto(inv, { waitUntil: 'load' }); await q.waitForSelector('#invGo'); await q.fill('#name', 'Dad Madeup'); await q.fill('#phone', '098 222 333'); await q.fill('#pin', '654321'); await q.click('#invGo'); await q.waitForSelector('[data-kid]');
  ok('a student already here: their parent’s own link opens their page', /Old Kid/.test(await q.innerText('main')) && !/inv=/.test(q.url())); ok('… at 320px too', await q.evaluate(() => document.documentElement.scrollWidth <= 321));
  await q.goto(url + '&poster=1', { waitUntil: 'load' }); await q.waitForSelector('#qr svg'); await q.setViewportSize({ width: 794, height: 1123 }); await shot(q, 'x-poster'); ok('a poster with the QR code to print', !!(await q.$('#print')));
  await page.evaluate(() => { LANG = 'km'; S.schPage = null; S.mmTab = 'scfam'; render(); }); await wait(page); ok('YDC’s tab in Khmer', /ឪពុកម្តាយ/.test(await page.innerText('#ydfPage')) && !/Before you send it|Waiting to start/.test(await page.innerText('#main')));
  ok('YDC’s tab fits a phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
} catch (e) { ok('ran to the end', false, e.stack); await shot(page, 'fail'); }
ok('no script errors', !errs.length, errs.join(' | '));
console.log(`\n${pass} passed, ${fail} failed`);
await browser.close(); srv.close(); process.exit(fail ? 1 : 0);
