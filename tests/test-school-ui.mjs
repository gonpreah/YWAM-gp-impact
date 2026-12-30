/* The school tool on the page (YDC, Nov 2026, Uriah), against the real api.js: the leader sets up a
   location, a class and the fee; a teacher adds a student and takes their photo with the phone's
   camera (a file here), takes the roll — once online, once with no connection (kept on the phone, sent
   later) — types a paper test's scores, records a payment and sees the receipt; the dashboard adds it
   up, and YDC's numbers have filled in by themselves. Every name is made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('school-ui');
const OUT = tmpDir('school-ui-out');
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
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_|Failed to load/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); if (a.beta) localStorage.setItem('gp-beta-view', '1'); }, { u: user, km: !!opts.km, beta: !!opts.beta });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  await page.evaluate(() => { S.view = 'ministry'; render(); window.scrollTo(0, 0); });
  await page.waitForTimeout(1200);
  return { ctx, page };
}
const KEY = 'siemreap:Youth Education|YDC';
const doc = () => mem['school:' + KEY] || {};
const ent = m => (mem.entries || []).filter(r => r.ministry === 'YDC' && r.metric === m);
const txt = p => p.$eval('#main', e => e.innerText);
const wait = (p, ms) => p.waitForTimeout(ms || 900);
const noSideways = p => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

/* 1. the leader sets the school up */
{
  const { ctx, page } = await open('lina');
  const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.textContent));
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForSelector('#mmTools');
  const tools = await page.$$eval('#mmTools .mmTool b', b => b.map(x => x.textContent));
  await page.click('.mmTabs [data-mmtab="mmplan"]'); await page.waitForSelector('#mmPlan');
  const plan = await page.$$eval('[data-mmplan]', b => b.map(x => x.getAttribute('data-mmplan')));
  await page.click('.mmTabs [data-mmtab="sctoday"]'); await wait(page, 300);
  ok('YDC (classroom tracking, live since 18 Dec 2026): Dashboard · Class · Grades · Students · By quarter · Our tools (Parents · Level test · Tests · Payments · Finance) · Our plan (Rocks · Tasks) — no Scorecard', tabs.join() === 'Dashboard,Class,Grades,Students,By quarter,Our tools,Our plan' && tools.join() === 'Parents,Level test,Tests,Payments,Finance' && plan.join() === 'okr,tasks', tabs.join() + ' / ' + tools.join() + ' / ' + plan.join());
  ok('with no classes yet, Today says to set up', !!(await page.$('#schNoClass')) && !!(await page.$('#schSetupGo')));
  await page.click('#schSetupGo'); await wait(page, 400);
  await page.click('#schAddLoc'); await wait(page, 300);
  await page.fill('#scf_name', 'Village Hall'); await page.click('#schFormSave'); await wait(page);
  ok('a location is added and Back brings the set-up again', /Village Hall/.test(await txt(page)) && !!(await page.$('#schSetup')) && doc().locations.length === 1);
  await page.click('#schAddClass'); await wait(page, 300);
  await page.fill('#scf_name', 'Level 1');
  await page.fill('[data-ppickq="sct"]', 'Tom'); await wait(page, 200);
  await page.click('[data-ppickit="sct|st2"]'); await wait(page, 300);
  await page.click('[data-scday="1"]'); await page.click('[data-scday="3"]'); await page.fill('#scf_time', '16:00');
  await page.click('#schFormSave'); await wait(page);
  const c = (doc().classes || [])[0];
  ok('a class with its teacher (picked from the people picker), days and time', c && c.teacherId === 'st2' && c.days.join() === '1,3' && c.time === '16:00');
  await page.fill('#scs_fee', '5'); await page.fill('#scs_pass', '60'); await page.click('#schSaveSettings'); await wait(page);
  ok('the fee and the pass mark are saved', doc().settings && doc().settings.fee.amount === 5 && doc().settings.passMark === 60);
  ok('the set-up page fits a phone', await noSideways(page));
  await page.screenshot({ path: OUT + '/setup.png', fullPage: true });
  await ctx.close();
}
/* 2. a teacher adds students, takes a photo, the roll, a test, a payment */
{
  const { ctx, page } = await open('tom');
  await mmGo(page, 'scstu'); await wait(page, 400);
  ok('a teacher gets no Set up button', !(await page.$('#schSetupGo')));
  for (const [kh, en, sex] of [['សុខា', 'Sokha Test', 'f'], ['', 'Dara Test', 'm'], ['', 'Bopha Test', 'f']]) {
    await mmGo(page, 'scstu'); await wait(page, 300);
    await page.click('#schAddStu'); await wait(page, 300);
    if (kh) await page.fill('#scf_kh', kh);
    await page.fill('#scf_en', en); await page.selectOption('#scf_sex', sex);
    await page.fill('#scf_start', await page.evaluate(() => schAddDays_(schToday_(), -30)));
    await page.fill('#scf_guardian', 'Parent ' + en); await page.fill('#scf_guardianPhone', '012 000 111');
    if (en === 'Bopha Test') await page.selectOption('#scf_feemode', 'free');
    await page.click('#schFormSave'); await wait(page);
  }
  ok('three students added; a new one opens on their page', (doc().students || []).length === 3 && !!(await page.$('#schStu')));
  // the photo, from the phone's camera (a file here)
  ok('the photo button asks for the camera', await page.$eval('#schPhotoIn', e => e.getAttribute('capture') === 'environment' && e.accept === 'image/*'));
  await mmGo(page, 'scstu'); await wait(page, 300);
  const sokha = doc().students.find(s => s.en === 'Sokha Test');
  await page.click('[data-scstu="' + sokha.id + '"]'); await wait(page, 400);
  await page.setInputFiles('#schPhotoIn', path.join(PUBLIC, 'icon-512.png')); await wait(page, 1800);
  ok('the photo is shrunk and kept in its own blob, a thumb for the grid', !!mem['schphoto:' + KEY + ':' + sokha.id] && !!(mem['schthumbs:' + KEY] || {})[sokha.id] &&
    mem['schphoto:' + KEY + ':' + sokha.id].data.length < 400 * 1024 && doc().students.find(s => s.id === sokha.id).hasPhoto === true);
  ok('… and shows on their page', !!(await page.$('#schStu .schStuPhoto')));
  await page.click('[data-scfaith="salv"]'); await wait(page);
  ok('a faith tick saves with today’s date and counts a salvation', !!doc().students.find(s => s.id === sokha.id).faith.salv && ent('Salvations').reduce((a, r) => a + r.value, 0) === 1);
  await page.screenshot({ path: OUT + '/student.png', fullPage: true });
  // the roll
  await mmGo(page, 'sctoday'); await wait(page, 500);
  ok('Today: the class, everyone here to start', (await page.$$('#schRoll [data-scmark]')).length === 3 && (await page.$$('#schRoll .schFace.m-p')).length === 3);
  const dara = doc().students.find(s => s.en === 'Dara Test'), bopha = doc().students.find(s => s.en === 'Bopha Test');
  await page.click('[data-scmark="' + dara.id + '"]'); await wait(page, 150);
  await page.click('[data-scmark="' + bopha.id + '"]'); await page.click('[data-scmark="' + bopha.id + '"]'); await page.click('[data-scmark="' + bopha.id + '"]'); await wait(page, 150);
  ok('a tap: absent, then excused, then late', /1 here · 1 absent · 1 late/.test(await page.$eval('#schRollCount', e => e.innerText)));
  await page.click('#schRollSave'); await wait(page);
  const rolls = Object.values((mem['schoolRoll:' + KEY] || {}).rolls || {});
  ok('the roll is saved', rolls.length === 1 && rolls[0].marks[dara.id] === 'a' && rolls[0].marks[bopha.id] === 'l');
  ok('Days with Classes and Youth Enrolled count themselves', ent('Days with Classes').some(r => r.value === 1 && r.by === 'tool:school') && ent('Youth Enrolled').some(r => r.value === 3));
  await page.screenshot({ path: OUT + '/roll.png', fullPage: true });
  // yesterday's roll with no connection
  const yest = await page.evaluate(() => schAddDays_(schToday_(), -1));
  await page.fill('#schRollDate', yest); await page.dispatchEvent('#schRollDate', 'change'); await wait(page, 300);
  ok('another day starts with everyone here again', (await page.$$('#schRoll .schFace.m-p')).length === 3);
  await page.click('[data-scmark="' + sokha.id + '"]'); await wait(page, 150);
  offline = true; await ctx.setOffline(true);
  await page.click('#schRollSave'); await wait(page, 600);
  ok('no connection: the roll is kept on this phone, and says so', /will send when online/i.test(await page.$eval('#msg', e => e.innerText)) && !!(await page.$('#schPending')) && Object.keys(mem['schoolRoll:' + KEY].rolls).length === 1);
  offline = false; await ctx.setOffline(false);
  await page.evaluate(() => gpQueueFlush()); await wait(page, 1500);
  ok('back online, it is sent', Object.keys(mem['schoolRoll:' + KEY].rolls).length === 2 && !(await page.$('#schPending')));
  await page.evaluate(() => { gpQueuePut_(schQueueKey_(S.schRoll.classId, S.schRoll.date), 'schoolRoll', [S.auth.user, S.auth.pin, schScope_(), S.schRoll.classId, S.schRoll.date, S.schRoll.marks]); gpQueueFlush(); }); await wait(page, 1500);
  ok('sending it again changes nothing (one roll a class a day)', Object.keys(mem['schoolRoll:' + KEY].rolls).length === 2);
  // a test
  await mmGo(page, 'sctest'); await wait(page, 400);
  await page.click('#schAddTest'); await wait(page, 300);
  await page.fill('#scf_subject', 'Maths'); await page.fill('#scf_outOf', '20'); await page.dispatchEvent('#scf_outOf', 'change'); await wait(page, 300);
  await page.fill('#scsc_' + sokha.id, '18'); await page.fill('#scsc_' + dara.id, '9');
  await page.click('#schFormSave'); await wait(page);
  const test = (doc().tests || [])[0];
  ok('the paper test’s scores are typed in; blank is absent', test && test.scores[sokha.id] === 18 && test.scores[dara.id] === 9 && !(bopha.id in test.scores));
  ok('Tests Held and Passing Rate count themselves (1 of 2 at 60%)', ent('Tests Held').some(r => r.value === 1) && ent('Passing Rate (%)').some(r => r.value === 50));
  ok('the list shows the average and who passed', /avg 68% · 1 of 2 passed/.test(await page.$eval('#schTests', e => e.innerText)));
  await page.click('[data-scedit="test|' + test.id + '"]'); await wait(page, 400);
  await page.setInputFiles('#schPaperIn', path.join(PUBLIC, 'icon-512.png')); await wait(page, 1800);
  ok('a photo of the marked papers is kept with the test', (doc().tests[0].papers || []).length === 1 && !!(await page.$('.schPaper img')));
  await page.click('#schFormCancel'); await wait(page, 300);
  // a payment
  await mmGo(page, 'scpay'); await wait(page, 400);
  const owesText = await page.$eval('#schPay', e => e.innerText);
  ok('who still owes this month: the two paying ones, not the sponsored one', (await page.$$('#schOwes [data-scowe]')).length === 2 && !/Bopha Test/.test(owesText) && /\$10/.test(await page.$eval('#schOwedTotal', e => e.innerText)));
  await page.click('#schOwes [data-scpayfor="' + sokha.id + '"]'); await wait(page, 300);
  ok('Record fills in what they owe', (await page.$eval('#scf_amount', e => e.value)) === '5');
  await page.selectOption('#scf_method', 'aba'); await page.click('#schFormSave'); await wait(page);
  ok('the payment opens its receipt', !!(await page.$('#schReceipt')) && /\$5/.test(await page.$eval('#schReceipt', e => e.innerText)) && /ABA/.test(await page.$eval('#schReceipt', e => e.innerText)));
  await page.screenshot({ path: OUT + '/receipt.png', fullPage: true });
  await page.click('#schBack'); await wait(page, 300);
  ok('… and Sokha no longer owes', (await page.$$('#schOwes [data-scowe]')).length === 1 && /\$5/.test(await page.$eval('#schMonthTotal', e => e.innerText)));
  // the report card
  await mmGo(page, 'scstu'); await wait(page, 300);
  await page.click('[data-scstu="' + sokha.id + '"]'); await wait(page, 400);
  await page.click('[data-screport="' + sokha.id + '"]'); await wait(page, 400);
  ok('the report card: attendance and the test', /Maths/.test(await page.$eval('#schReport', e => e.innerText)) && /90%/.test(await page.$eval('#schReport', e => e.innerText)) && !!(await page.$('#schPrint')));
  await page.evaluate(() => { window.print = () => { window.__printed = document.body.classList.contains('schPrintOn'); }; });
  await page.click('#schPrint'); await wait(page, 200);
  ok('Print prints the report card alone', await page.evaluate(() => window.__printed === true));
  // events and the dashboard
  await mmGo(page, 'scdash'); await wait(page, 400);
  await page.click('#schAddEvent'); await wait(page, 300);
  await page.fill('#scf_title', 'Christmas party'); await page.click('#schFormSave'); await wait(page);
  ok('a party counts in Parties Thrown', ent('Parties Thrown').some(r => r.value === 1));
  const dash = await txt(page);
  ok('the dashboard: students, by location, attendance, owed, fruit', (await page.$eval('#schDashStudents', e => e.innerText)) === '3' && /Village Hall/.test(dash) && /%/.test(await page.$eval('#schDashAtt', e => e.innerText)) && !!(await page.$('#schFruit')) && !!(await page.$('#schFollow')));
  ok('nothing scrolls sideways', await noSideways(page));
  await page.screenshot({ path: OUT + '/dash.png', fullPage: true });
  await ctx.close();
}
/* 3. Khmer, and someone outside YDC */
{
  const { ctx, page } = await open('tom', { km: true });
  ok('in Khmer the tabs are Khmer', /[ក-៿]/.test(await page.$eval('.mmTabs', e => e.innerText)));
  await mmGo(page, 'scstu'); await wait(page, 400);
  ok('a student’s Khmer name shows first in Khmer', /សុខា/.test(await page.$eval('#schStudents', e => e.innerText)));
  ok('fits a phone in Khmer', await noSideways(page));
  await ctx.close();
}
{
  const { ctx, page } = await open('cal');
  const can = await page.evaluate(() => (mmOptions_() || []).some(o => o.min === 'YDC'));
  ok('someone outside YDC has no way to it', !can);
  const r = await page.evaluate(() => new Promise(res => run('schoolBoard', [S.auth.user, S.auth.pin, { dept: 'Youth Education', ministry: 'YDC' }], res, () => res(null))));
  ok('… and the server says no', r && r.ok === false && !r.data);
  await ctx.close();
}
/* 4. a community school (GP Education, Poipet — Ponlork School until Dec 2026, when the SR Ministries got their own quarter page): a Dashboard of its own (teams/85-schoolhome.js, Dec 2026), the school tool beside it, its Scorecard as it was,
      and the tool counts nothing until its leader switches it on. Made-up names. */
{
  mem.staff.push(mk({ id: 'cs1', name: 'Pola Lead', username: 'pola', email: 'p@e.com', campus: 'poipet', dept: 'Community Service', ministry: 'GP Education', leads: ['Community Service|GP Education'] }));
  const d0 = new Date(), yr0 = d0.getFullYear();
  const { ctx, page } = await open('pola');
  const wkNow = await page.evaluate(() => Number(thisWeek())), wy = await page.evaluate(() => thisWeekYear());
  mem.entries.push({ campus: 'poipet', dept: 'Community Service', ministry: 'GP Education', metric: 'Students Enrolled', week: wkNow - 1, year: wy, value: 120, updated: new Date().toISOString(), by: 'cs1' });
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('nav.bottom button'); await wait(page, 400);
  await page.evaluate(() => { S.view = 'ministry'; render(); window.scrollTo(0, 0); }); await wait(page, 1500);
  const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.textContent.trim()));
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForSelector('#mmTools');
  const tools2 = await page.$$eval('#mmTools .mmTool b', b => b.map(x => x.textContent.trim()));
  await page.click('.mmTabs [data-mmtab="mmplan"]'); await page.waitForSelector('#mmPlan');
  const plan2 = await page.$$eval('[data-mmplan]', b => b.map(x => x.getAttribute('data-mmplan')));
  await page.click('.mmTabs [data-mmtab="skhome"]'); await wait(page, 400);
  ok('a community school: Dashboard · Roll · Students, the rest on Our tools, the Scorecard in Our plan', tabs.join('|') === 'Dashboard|Roll|Students|Our tools|Our plan' && tools2.join('|') === 'Tests|Payments|Year and set-up' && plan2.join('|') === 'numbers|okr|tasks', tabs.join('|') + ' / ' + tools2.join('|') + ' / ' + plan2.join('|'));
  ok('it opens on the Dashboard: three steps to start (Dec 2026)', /set up your school/.test(await page.$eval('#skhHero', e => e.innerText)) && (await page.$$('#skhStart li')).length === 3 && !!(await page.$('#skhStart [data-skh="setup"]')));
  if (process.env.SKH_SHOTS) await page.screenshot({ path: process.env.SKH_SHOTS + '/start.png', fullPage: true });
  await page.click('#skhStart [data-skh="setup"]'); await wait(page, 300); ok('the first step opens the set-up', !!(await page.$('#schSetup'))); await page.click('#schBack'); await wait(page, 300);
  await mmGo(page, 'numbers'); await wait(page, 600);
  ok('the Scorecard is as it was: Students Enrolled is still there, with the typed 120', /Students Enrolled/.test(await txt(page)) && /120/.test(await txt(page)));
  /* classes, children and two weeks of rolls through the real handlers: one child has stopped coming */
  const r = await page.evaluate(async () => {
    const call = (fn, extra) => new Promise(res => run(fn, [S.auth.user, S.auth.pin, { dept: 'Community Service', ministry: 'GP Education' }].concat(extra), res, () => res(null)));
    const l = await call('schoolSave', ['location', { name: 'Made-up village' }]), every = [0, 1, 2, 3, 4, 5, 6];
    const c = await call('schoolSave', ['class', { name: 'Grade 1', locationId: l.saved, days: every, time: '08:00' }]), c2 = await call('schoolSave', ['class', { name: 'Grade 2', locationId: l.saved, days: every, time: '14:00' }]);
    const day = (n) => { const x = new Date(l.today + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }, ids = [];
    for (const k of [{ en: 'Rith Madeup', guardian: 'Aunt Example', guardianPhone: '012 000 111', dob: '2016' + day(3).slice(4) }, { en: 'Mealea Madeup', fee: { mode: 'free' } }, { en: 'Bopha Madeup', guardianPhone: '012 000 222' }]) ids.push((await call('schoolSave', ['student', Object.assign({ classId: c.saved, start: '2026-01-05' }, k)])).saved);
    ids.push((await call('schoolSave', ['student', { en: 'Dara Madeup', classId: c2.saved, start: '2026-01-05' }])).saved);
    for (const n of [-10, -7, -3, -2, -1]) { const m = {}; m[ids[0]] = n > -8 ? 'a' : 'p'; m[ids[1]] = 'p'; m[ids[2]] = n === -1 ? 'a' : 'p'; await call('schoolRoll', [c.saved, day(n), m]); }
    S.sch = null; S.mmTab = 'skhome'; render();
    return { ids, c: c.saved };
  });
  await page.waitForSelector('#skhToday'); const H = () => page.$eval('#skhHome', e => e.innerText);
  ok('with children in it: two rolls to take, one tap to the first', /2 rolls to take today/.test(await H()) && !!(await page.$('#skhHero [data-skh="roll|' + r.c + '"]')) && (await page.$$('#skhToday [data-skh^="roll|"]')).length === 2, await H());
  ok('the child who stopped coming, with the family to call; not one who missed a day', (await page.$$('#schFollow [data-skhf]')).length === 1 && /Rith Madeup[\s\S]*4 in a row/.test(await page.$eval('#schFollow', e => e.innerText)) && (await page.getAttribute('#schFollow a[href^="tel:"]', 'href')) === 'tel:012000111');
  ok('a birthday in the next two weeks; who is sponsored; no phone for two', /Rith Madeup/.test(await page.$eval('#skhBdays', e => e.innerText)) && /1\s*sponsored/.test(await page.$eval('#skhKids', e => e.innerText)) && /2 children have no family phone/.test(await page.$eval('#skhNeed', e => e.innerText)));
  if (process.env.SKH_SHOTS) await page.screenshot({ path: process.env.SKH_SHOTS + '/home.png', fullPage: true });
  await page.click('#schFollow [data-skh^="open|"]'); await wait(page, 150); await page.click('[data-skh="say|c_sick"]'); await wait(page, 150);
  ok('what they found out is a tap', (await page.inputValue('#skhNote')) === 'Sick'); await page.fill('#skhNote', 'Sick, back on Monday'); await page.click('[data-skh^="save|"]'); await wait(page, 800);
  const chk = mem['school:poipet:Community Service|GP Education'].students.find(x => x.id === r.ids[0]).check;
  ok('checked: kept with who and when, and no longer waiting', chk && chk.by === 'cs1' && chk.note === 'Sick, back on Monday' && !(await page.$('#schFollow [data-skh^="open|"]')) && /Pola Lead checked on/.test(await page.$eval('#schFollow', e => e.innerText)), JSON.stringify(chk));
  ok('… and the tool has written no number', !(mem.entries || []).some(e => e.ministry === 'GP Education' && e.by === 'tool:school'));
  ok('nothing scrolls sideways', await noSideways(page));
  await page.click('#skhHero [data-skh^="roll|"]'); await wait(page, 400); ok('the button opens that class’s roll', !!(await page.$('#schRoll')) && !!(await page.$('.mmTabs [data-mmtab="sctoday"].on')));
  await page.evaluate(() => { LANG = 'km'; document.documentElement.setAttribute('data-theme', 'dark'); S.mmTab = 'skhome'; render(); }); await page.setViewportSize({ width: 320, height: 720 }); await wait(page, 400);
  ok('Khmer at 320px fits', await noSideways(page) && /តើអ្នកណាឈប់មករៀន/.test(await H())); if (process.env.SKH_SHOTS) await page.screenshot({ path: process.env.SKH_SHOTS + '/km.png', fullPage: true });
  await page.evaluate(() => { LANG = 'en'; document.documentElement.setAttribute('data-theme', 'light'); render(); }); await page.setViewportSize({ width: 390, height: 844 });
  await mmGo(page, 'scdash'); await page.waitForSelector('#schCount');
  ok('the Dashboard says the count is off, and names what it would count', (await page.getAttribute('#schCount', 'data-on')) === '0' && /Students Enrolled/.test(await page.$eval('#schCount', e => e.innerText)) && /Off/.test(await page.$eval('#schCount', e => e.innerText)));
  await page.click('#schCountBtn'); await page.waitForSelector('#schCount[data-on="1"]');
  const mine = (mem.entries || []).filter(e => e.ministry === 'GP Education' && e.metric === 'Students Enrolled');
  ok('its leader switches it on: this week counts from the tool, last week’s typed 120 stays', mine.some(e => e.week === wkNow && e.by === 'tool:school' && e.value === 4) && mine.some(e => e.week === wkNow - 1 && e.by === 'cs1' && e.value === 120), mine.map(e => [e.week, e.value, e.by]));
  await ctx.close();
}
/* YDC's classroom tracking (Dec 2026, from YDC's own app; live for everyone since 18 Dec 2026) */
{
  const { ctx, page } = await open('ana', { beta: true });
  await page.evaluate(() => { S.mmBrowseDept = 'Youth Education'; S.mmBrowseMinistry = 'YDC'; S.mmTab = 'sctoday'; S.sch = null; render(); });
  await page.waitForSelector('#schRoll', { timeout: 15000 });
  const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.textContent));
  ok('YDC has a Grades tab beside Today and Finance', tabs.indexOf('Grades') > -1, tabs.join());
  const sid = await page.$eval('[data-scmark]', b => b.getAttribute('data-scmark'));
  await page.evaluate(id => { S.schRoll.marks[id] = 'p'; render(); }, sid); await wait(page, 150);
  await page.click('[data-scmark="' + sid + '"]'); await wait(page, 150); await page.click('[data-scmark="' + sid + '"]'); await wait(page, 150);
  ok('the roll: a tap goes absent, a second excused', /Excused/.test(await page.$eval('[data-scmark="' + sid + '"]', e => e.innerText)) && /excused/.test(await page.$eval('#schRollCount', e => e.innerText)));
  await page.click('[data-scmark="' + sid + '"]'); await wait(page, 150); await page.click('[data-scmark="' + sid + '"]'); await wait(page, 150);
  ok('… late, then here again', /Here/.test(await page.$eval('[data-scmark="' + sid + '"]', e => e.innerText)));
  ok('under the faces, each student’s homework and quiz for the day', !!(await page.$('#ydDay [data-ydhw="' + sid + '"]')) && !!(await page.$('#ydDay [data-ydqz="' + sid + '"]')));
  await page.fill('[data-ydhw="' + sid + '"]', '8'); await page.dispatchEvent('[data-ydhw="' + sid + '"]', 'input');
  await page.fill('[data-ydqz="' + sid + '"]', '9'); await page.dispatchEvent('[data-ydqz="' + sid + '"]', 'input');
  await page.click('#schRollSave'); await wait(page);
  const rl = Object.values((mem['schoolRoll:' + KEY] || {}).rolls || {}).find(r => r.hw && r.hw[sid] != null);
  ok('saved with the roll', rl && rl.hw[sid] === 8 && rl.qz[sid] === 9, JSON.stringify(rl));
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-roll.png', fullPage: true });
  await mmGo(page, 'scgrade'); await page.waitForSelector('#ydGrades');
  ok('Grades opens on the week: quizzes of 3 and homework of 2', /1\/3/.test(await page.$eval('#ydWeekTbl', e => e.innerText)) && /1\/2/.test(await page.$eval('#ydWeekTbl', e => e.innerText)), await page.$eval('#ydWeekTbl', e => e.innerText));
  await page.click('[data-ydview="month"]'); await wait(page, 200);
  ok('the month: attendance, homework and quiz as percentages', /80%/.test(await page.$eval('#ydMonthTbl', e => e.innerText)) && /90%/.test(await page.$eval('#ydMonthTbl', e => e.innerText)));
  await page.click('[data-ydview="units"]'); await wait(page, 200);
  await page.fill('[data-ydunit="' + sid + '|0"]', '40'); await page.dispatchEvent('[data-ydunit="' + sid + '|0"]', 'input');
  await page.fill('[data-ydunit="' + sid + '|1"]', '45'); await page.dispatchEvent('[data-ydunit="' + sid + '|1"]', 'input');
  ok('unit tests: the average follows as you type', (await page.$eval('[data-ydavg="' + sid + '"]', e => e.textContent)) === '42.5');
  await page.click('#ydUnitsSave'); await wait(page);
  const Qk = Object.keys(doc().units || {})[0];
  ok('… and they are saved for the quarter', Qk && JSON.stringify(doc().units[Qk][sid]) === JSON.stringify([40, 45, null, null]), JSON.stringify(doc().units));
  await page.click('[data-ydview="grades"]'); await wait(page, 200);
  ok('report cards: the final comes from the unit tests, homework and quiz from the roll', /42\.5\/50/.test(await page.$eval('[data-ydgrade="' + sid + '"]', e => e.innerText)) && /8\/10/.test(await page.$eval('[data-ydgrade="' + sid + '"]', e => e.innerText)), await page.$eval('[data-ydgrade="' + sid + '"]', e => e.innerText));
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-grades.png', fullPage: true });
  await page.click('[data-ydgrade="' + sid + '"]'); await page.waitForSelector('#ydGradeForm');
  for (const [k, v] of [['lg', '85'], ['rw', '90'], ['sp', '24']]) { await page.fill('#ydg_' + k, v); await page.dispatchEvent('#ydg_' + k, 'input'); }
  await page.fill('#ydg_comment', 'Works hard.'); await page.dispatchEvent('#ydg_comment', 'input');
  await page.click('#ydGradeSave'); await wait(page);
  const gr = doc().grades && doc().grades[Qk] && doc().grades[Qk][sid];
  ok('the teacher types the rest and the comment; saved', gr && gr.lg === 85 && gr.rw === 90 && gr.sp === 24 && gr.comment === 'Works hard.', JSON.stringify(gr));
  const sum = await page.$eval('#ydGradeSum', e => e.innerText);
  ok('the report card weighs it all into an overall and a letter', /Overall/.test(sum) && /% · [ABCDF] · /.test(sum), sum);
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-card.png', fullPage: true });
  ok('it fits a phone', await noSideways(page));
  await page.click('#ydGradeBack'); await wait(page, 200);
  await page.evaluate(() => { S.schPage = 'setup'; render(); }); await wait(page, 300);
  await page.click('[data-scedit^="class|"]'); await wait(page, 300);
  ok('a class can be given a level', !!(await page.$('#scf_level')) && (await page.$$eval('#scf_level option', o => o.length)) === 13);
  // YDC like its own app: Students and the Level test beside Today and Grades
  await page.click('#schBack').catch(() => {}); await page.evaluate(() => { S.schForm = null; S.schPage = null; render(); }); await wait(page, 200);
  const tops = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.textContent.trim()));
  ok('YDC’s tabs, condensed: Dashboard · Class · Grades · Students · Our tools (Dec 2026)', tops.slice(0, 6).join('|') === 'Dashboard|Class|Grades|Students|By quarter|Our tools', tops.join(' | '));
  await mmGo(page, 'mmtools'); await page.waitForSelector('#mmTools');
  const toolKeys = await page.$$eval('#mmTools [data-mmtab]', b => b.map(x => x.getAttribute('data-mmtab')));
  ok('… the Level test, Tests, Payments and Finance are Our tools, Finance last', ['scplace', 'sctest', 'scpay'].every(k => toolKeys.indexOf(k) > -1) && (toolKeys.indexOf('yfin') === -1 || toolKeys.indexOf('yfin') === toolKeys.length - 1), toolKeys.join(','));
  // the Dashboard comes first, with today's classes to take the roll for
  await page.click('.mmTabs .gtTab:first-child'); await wait(page, 400);
  ok('the Dashboard opens on what to do today: each class with its roll', !!(await page.$('#ydHome [data-ydgoroll]')) && !!(await page.$('#ydJobs')) && !!(await page.$('#ydMonth')), await page.$eval('#main', e => e.innerText.slice(0, 300)));
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-dash.png', fullPage: true });
  const firstCls = await page.$eval('#ydHome [data-ydgoroll]', b => b.getAttribute('data-ydgoroll'));
  await page.click('#ydHome [data-ydgoroll]'); await wait(page, 400);
  ok('… a tap on a class opens its roll on the Class tab, with the steps', !!(await page.$('#schRoll')) && !!(await page.$('#ydRollSteps')) && (await page.$eval('[data-scrollclass].on', b => b.getAttribute('data-scrollclass'))) === firstCls);
  ok('it fits a phone', await noSideways(page));
  await mmGo(page, 'scstu'); await page.waitForSelector('#schStudents');
  ok('Students: the level chips (the levels we run first), no class chips', !!(await page.$('#ydLevels [data-ydlevel="5"]')) && !!(await page.$('#ydLevels [data-ydlevel="9"]')) && !(await page.$('[data-scclassf]')));
  await page.click('#schAddStu'); await page.waitForSelector('#schForm');
  ok('the student form asks their level, age and phone', !!(await page.$('#scf_level')) && !!(await page.$('#scf_age')) && !!(await page.$('#scf_phone')));
  await page.fill('#scf_en', 'Kosal Madeup'); await page.dispatchEvent('#scf_en', 'input');
  await page.selectOption('#scf_level', '9'); await wait(page, 200);
  await page.fill('#scf_phone', '012 345 678'); await page.dispatchEvent('#scf_phone', 'input');
  await page.fill('#scf_age', '15'); await page.dispatchEvent('#scf_age', 'input');
  await page.click('#schFormSave'); await page.waitForSelector('#ydStuTop');
  const kos = (doc().students || []).find(s => s.en === 'Kosal Madeup');
  ok('saved with their level, age and phone; their profile shows them', kos && kos.level === 9 && kos.age === 15 && kos.phone === '012 345 678' && /Level 9/.test(await page.$eval('#ydStuTop', e => e.innerText)));
  ok('… and this quarter’s attendance, homework, quiz, unit tests and grade, and their last days', !!(await page.$('#ydStuQ .ydStuUnits')) && !!(await page.$('#ydStuDays')) && !!(await page.$('[data-ydopencard]')));
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-profile.png', fullPage: true });
  await page.click('#schBack'); await wait(page, 300);
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-students.png', fullPage: true });
  // the level test
  await mmGo(page, 'scplace'); await page.waitForSelector('#ydtPage #ydtEdit, #ydtNone', { timeout: 15000 });
  ok('the Level test: no test yet, and the leader can put it in', !!(await page.$('#ydtNone')) && !!(await page.$('#ydtEdit')));
  ok('the levels we run: 5 and 9 until the leader picks', (await page.$$eval('[data-ydtrun].on', b => b.map(x => x.getAttribute('data-ydtrun')).join())) === '5,9');
  await page.click('#ydtEdit'); await page.waitForSelector('#ydtEditor');
  await page.fill('#ydtPasteIn', 'Part: Grammar\n1. She ___ to school every day.\na) go\n*b) goes\nc) going\n2. I ___ a student.\na) am *\nb) is\nPart: Writing\n3. Tell me about your family. [5]');
  await page.dispatchEvent('#ydtPasteIn', 'input'); await page.click('#ydtPasteGo'); await wait(page, 300);
  ok('pasted questions become questions: the right answers found, a written one with its points', (await page.$$('.ydtQ')).length === 3 &&
    (await page.$eval('[data-ydtans="0|1"]', e => e.checked)) && (await page.$eval('[data-ydtans="1|0"]', e => e.checked)) && (await page.$eval('[data-ydtq="2|kind"]', e => e.value)) === 'open' && (await page.$eval('[data-ydtq="2|pts"]', e => e.value)) === '5');
  await page.fill('#ydtTitle', 'YDC placement'); await page.dispatchEvent('#ydtTitle', 'input');
  await page.check('#ydtShow');
  await page.click('#ydtBandAuto'); await wait(page, 200);
  ok('the scores for each level spread over the levels we run', (await page.$$('.ydtBand')).length === 2);
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-test-edit.png', fullPage: true });
  await page.click('#ydtSave'); await page.waitForSelector('#ydtStart');
  const tst = mem['ydcTest:' + KEY].test;
  ok('the test is saved', tst.questions.length === 3 && tst.title === 'YDC placement' && tst.bands.length === 2 && tst.show === true);
  await page.click('#ydtLinkOpen'); await page.waitForSelector('#ydtUrl'); await page.waitForSelector('#ydtQr svg', { timeout: 8000 }).catch(() => {});
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-link.png', fullPage: true });
  const url = await page.$eval('#ydtUrl', e => e.value);
  ok('a link for students, with its QR code', /\/ydctest\.html\?t=[0-9a-f]{32}$/.test(url) && !!(await page.$('#ydtQr svg')), url);
  // a student takes it
  const sp = await ctx.newPage();
  await sp.goto(url.replace(/^https?:\/\/[^/]+/, BASE), { waitUntil: 'load' }); await sp.waitForSelector('#w_name');
  ok('the test page asks who they are, in English and Khmer', /Your name/.test(await sp.innerText('main')) && /ឈ្មោះ/.test(await sp.innerText('main')) && (await sp.innerText('#title')) === 'YDC placement');
  await sp.fill('#w_name', 'Dara Madeup'); await sp.fill('#w_age', '12'); await sp.fill('#w_phone', '097 000 111');
  await sp.click('#go'); await sp.waitForSelector('[data-opt]');
  await sp.click('[data-opt$="|1"]'); await sp.click('#next'); await sp.waitForSelector('[data-open]');
  await sp.fill('[data-open]', 'I have two sisters.'); await sp.dispatchEvent('[data-open]', 'input');
  await sp.click('#next'); await sp.waitForSelector('#send');
  await sp.click('#send'); await sp.waitForSelector('#doneCard');
  ok('they send it and see thanks (and their level, when the leader allows it)', /Thank you, Dara Madeup/.test(await sp.innerText('#doneCard')));
  if (process.env.YD_SHOTS) await sp.screenshot({ path: process.env.YD_SHOTS + '/ydc-test-done.png', fullPage: true });
  ok('the test page fits a phone', await sp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await sp.close();
  await page.evaluate(() => { S.ydt.data = null; S.ydt.err = ''; render(); }); await page.waitForSelector('[data-ydtres]');
  ok('the result waits in the Level test tab', /Dara Madeup/.test(await page.$eval('#ydtResults', e => e.innerText)) && /to mark/.test(await page.$eval('#ydtResults', e => e.innerText)));
  await page.click('[data-ydtres]'); await page.waitForSelector('#ydtResult');
  ok('a result shows each answer right or wrong, and the written one to mark', (await page.$$('.ydtAns.ok')).length === 1 && (await page.$$('.ydtAns.bad')).length === 1 && /two sisters/.test(await page.$eval('.ydtAns.open', e => e.innerText)));
  const oq = await page.$eval('[data-ydtmark]', e => e.getAttribute('data-ydtmark'));
  await page.fill('[data-ydtmark="' + oq + '"]', '4'); await page.dispatchEvent('[data-ydtmark="' + oq + '"]', 'input');
  await page.click('#ydtMarkSave'); await wait(page);
  ok('the teacher marks it and the score moves', /5 of 7/.test(await page.$eval('#ydtScore', e => e.innerText)), await page.$eval('#ydtScore', e => e.innerText));
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-test-result.png', fullPage: true });
  await page.click('#ydtPlaceNew'); await page.waitForSelector('#ydtPlacedCard');
  const dar = (doc().students || []).find(s => s.en === 'Dara Madeup');
  ok('placed: a new student with their phone, level and the test on their profile', dar && dar.phone === '097 000 111' && dar.level >= 1 && dar.test && dar.test.score === 5);
  // bringing in the old app
  await page.evaluate(() => { S.mmTab = 'scstu'; S.schPage = 'setup'; render(); }); await page.waitForSelector('#ydImport');
  const CSVS = OUT + '/old'; fs.mkdirSync(CSVS, { recursive: true });
  fs.writeFileSync(CSVS + '/students.csv', 'id,first_name,family_name,level,sex,age,phone,parent_name,parent_phone,address,notes,status,created_at\n1111-aaaa,Old,"Student, One",Level 5,Male,13,011,Dad,012,Village,,Old Student,2025-11-26T10:00:00Z\n2222-bbbb,Old,Two,Level 9,Female,,,,,,,New Student,2026-01-05T00:00:00Z\n');
  fs.writeFileSync(CSVS + '/daily_tracking.csv', 'id,student_id,date,attendance_status,attended,homework_score,quiz_score\nd1,1111-aaaa,' + new Date(Date.now() - 20 * 864e5).toISOString().slice(0, 10) + ',Tardy,true,7,null\n');
  fs.writeFileSync(CSVS + '/monthly_tracking.csv', 'id,student_id,month,year,attendance_count\nm1,1111-aaaa,January,2026,3\n');
  await page.setInputFiles('#ydiFiles', [CSVS + '/students.csv', CSVS + '/daily_tracking.csv', CSVS + '/monthly_tracking.csv']);
  await page.waitForSelector('#ydiPreview', { timeout: 10000 });
  const pv = await page.$eval('#ydiPreview', e => e.innerText);
  ok('the files are read on the phone and shown first: students by level, days, what isn’t needed', /2 students/.test(pv) && /Level 5 · 1/.test(pv) && /1 days/.test(pv) && /monthly_tracking/.test(pv), pv);
  if (process.env.YD_SHOTS) await page.screenshot({ path: process.env.YD_SHOTS + '/ydc-import.png', fullPage: true });
  await page.click('#ydiGo'); await page.waitForSelector('#ydiDone');
  const o1 = (doc().students || []).find(s => s.src === '1111-aaaa');
  ok('… and brought in: a name with a comma, the level, the late day', o1 && o1.en === 'Old Student, One' && o1.level === 5 && Object.values(mem['schoolRoll:' + KEY].rolls).some(r => r.marks && r.marks[o1.id] === 'l' && r.hw && r.hw[o1.id] === 7));
  ok('it all fits a phone', await noSideways(page));
  await ctx.close();
}
ok('no script errors', errors.length === 0, errors.slice(0, 5).join(' | '));
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
