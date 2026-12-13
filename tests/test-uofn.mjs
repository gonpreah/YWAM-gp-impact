/* My UofN degree (teams/55-uofn.js; api.js uofnGet / uofnSave): a person's University of the Nations schools and how close
   they are to an AA/AS or BA/BS, rule by rule, with what to do next. Theirs alone. Server rules first, then the page on a phone.
   All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fakeAnthropic } from './voice-fixtures.mjs';

const TMP = tmpDir('uofn');
const OUT = tmpDir('uofn-out');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
}
process.env.GP_LEADER_CODE = 'leadercode';
process.env.ANTHROPIC_API_KEY = 'sk-test';
const claude = fakeAnthropic(TMP);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', sex: 'female', birthday: '2001-03-04',
    personality: { type: 'ENFP', scores: { E: 80, S: 20, T: 30, J: 25 }, share: true },
    gstrengths: { top: ['welcomer', 'hardworker', 'friendmaker', 'careful', 'goalsetter'], scores: {}, share: true },
    apest: { top: ['a', 'e', 'p', 't', 's'], scores: { a: 92, e: 80, p: 60, t: 30, s: 20 }, share: true },
    wenergy: { top: ['dream', 'rally', 'weigh', 'plan', 'help', 'finish'], scores: { dream: 95, rally: 85, weigh: 50, plan: 40, help: 30, finish: 15 }, share: true } }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st4', name: 'Vuthy Chan', username: 'vuthy', email: 'v@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st5', name: 'Bopha Poi', username: 'bopha', email: 'b@e.com', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  { id: 'ap1', kind: 'applicant', name: 'App Licant', username: 'appl', active: true, campus: 'siemreap', pinSalt: 'ap1', pinHash: H('1234', 'ap1'), applicant: { type: 'student', school: 'dts' } }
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
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, deviceScaleFactor: 1, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], deviceScaleFactor: 1, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { if (a.u) localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html' + (opts.q || ''), { waitUntil: 'load' });
  if (user) await page.waitForSelector('nav.bottom button', { timeout: 15000 }); else await page.waitForSelector('#loginBtn', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', e => e.innerText);
const fits = async (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const call = async (fn, args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json());
const SHOTS = process.env.UO_SHOTS || '';
const shot = async (page, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };

try {
  /* ---------- the server ---------- */
  let r = await call('uofnGet', ['kanha', '1234']);
  ok('nothing yet', r.ok && r.rec === null);
  r = await call('uofnSave', ['kanha', '1234', { goal: 'ba', form: true, advisor: 'x'.repeat(500), evil: 1, schools: [
    { id: 'aaa111', kind: 'dts', year: 2019, where: 'YWAM Siem Reap', lec: 12, field: 12, status: 'done' },
    { id: 'aaa111', kind: 'nope', name: 'A seminar', lec: 999, field: -4, status: 'odd', year: 1800, transfer: 'yes' }] }]);
  ok('a save is cleaned', r.ok && r.rec.goal === 'ba' && r.rec.form === true && r.rec.advisor.length <= 120 && !('evil' in r.rec), JSON.stringify(r.rec).slice(0, 160));
  const s2 = r.rec.schools[1];
  ok('… an unknown kind is "other", numbers are kept in range, ids are unique', s2.kind === 'other' && s2.name === 'A seminar' && s2.lec === 48 && s2.field === 0 && s2.status === 'done' && s2.year === '' && s2.transfer === false && s2.id !== 'aaa111', JSON.stringify(s2));
  r = await call('uofnGet', ['dara', '1234']);
  ok('another person sees only their own (nothing)', r.ok && r.rec === null);
  ok('an applicant is refused', (await call('uofnGet', ['appl', '1234'])).ok === false && (await call('uofnSave', ['appl', '1234', { schools: [] }])).ok === false);
  ok('a wrong PIN is refused', (await call('uofnSave', ['kanha', '9999', { schools: [] }])).ok === false);
  { const pg = fs.readFileSync(PUBLIC + '/teams/55-uofn.js', 'utf8'), ap = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
    const pk = [...pg.matchAll(/^\s*\['([a-z0-9]+)','/gm)].map(m => m[1]).join(',');
    const sk = JSON.parse(ap.match(/const UO_KINDS = (\[[^\]]*\])/)[1].replace(/'/g, '"')).join(',');
    ok('the page and the server know the same schools', pk === sk, pk); }
  /* reading a transcript */
  const READ = { note: 'Your UofN transcript.', schools: [
    { kind: 'dts', name: 'Discipleship Training School', year: 2019, where: 'YWAM Siem Reap', lec: 12, field: 12, done: true },
    { kind: 'dbs', name: 'Discipleship Bible School', year: 0, where: 'YWAM Kona', lec: 12, field: 8, done: true },
    { kind: 'other', name: 'Primary Health Care', year: 2022, where: '', lec: 99, field: 0, done: false },
    { kind: 'nope', name: 'Odd', year: 0, where: '', lec: 4, field: 0, done: true }] };
  claude.reply = READ;
  const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  ok('a file that isn’t a PDF or a photo is refused', (await call('uofnDoc', ['kanha', '1234', 'a'.repeat(32), 'AAAA', 'text/html'])).err === 'bad_file');
  ok('a job id must look like one', (await call('uofnDoc', ['kanha', '1234', 'nope', PNG, 'image/png'])).err === 'bad_id');
  r = await call('uofnDoc', ['kanha', '1234', 'b'.repeat(32), PNG, 'image/png']);
  ok('the file is kept for the reading', r.ok === true && !!mem['uofnDoc:' + 'b'.repeat(32)]);
  ok('… only by its owner', (await call('uofnReadNow', ['dara', '1234', 'b'.repeat(32)])).err === 'not_found');
  await api.runUofnJob('kanha', '1234', 'b'.repeat(32));
  ok('the transcript is deleted once read', !mem['uofnDoc:' + 'b'.repeat(32)] && !(mem.uofnReads.docs || {})['b'.repeat(32)]);
  r = await call('voiceResult', ['kanha', '1234', 'b'.repeat(32)]);
  ok('read in the background, answered through voiceResult', r.ok === true && r.schools.length === 4 && r.note === 'Your UofN transcript.', JSON.stringify(r).slice(0, 200));
  ok('… cleaned: credits kept in range, an unknown kind is "other", in progress is "now"', r.schools[2].lec === 48 && r.schools[2].status === 'now' && r.schools[3].kind === 'other' && r.schools[1].field === 8 && r.schools[1].year === '');
  const req = claude.calls[claude.calls.length - 1];
  ok('Claude is sent the picture and asked for schools in a set shape', req.messages[0].content[0].type === 'image' && !!req.output_config.format.schema.properties.schools);
  claude.reply = 'auth';
  await call('uofnDoc', ['kanha', '1234', 'c'.repeat(32), PNG, 'image/png']);
  ok('a refused key is said plainly', (await call('uofnReadNow', ['kanha', '1234', 'c'.repeat(32)])).err === 'bad_key');
  ok('… and after a failed read too', !mem['uofnDoc:' + 'c'.repeat(32)]);
  await call('uofnDoc', ['kanha', '1234', 'd'.repeat(32), PNG, 'image/png']);
  mem.uofnReads.docs['d'.repeat(32)] = Date.now() - 2 * 3600 * 1000;   /* a page closed before the read began, two hours ago */
  await api.runReminders();
  ok('a transcript left behind is swept within the hour', !mem['uofnDoc:' + 'd'.repeat(32)]);
  claude.reply = READ;
  /* a long transcript screenshotted in pieces: several pictures, read together (Dec 2026) */
  { const E = 'e'.repeat(32), reads = () => ((mem.uofnReads.n || {}).st2 || 0), before = reads();
    ok('a later picture can’t come first', (await call('uofnDoc', ['kanha', '1234', 'f'.repeat(32), PNG, 'image/png', 1, 2])).err === 'bad_file');
    ok('… nor more than six', (await call('uofnDoc', ['kanha', '1234', 'f'.repeat(32), PNG, 'image/png', 0, 7])).err === 'bad_file');
    r = await call('uofnDoc', ['kanha', '1234', E, PNG, 'image/png', 0, 2]);
    ok('the first of two pictures starts the file', r.ok === true && mem['uofnDoc:' + E].of === 2 && mem['uofnDoc:' + E].parts.length === 1);
    ok('… someone else can’t add to it', (await call('uofnDoc', ['dara', '1234', E, PNG, 'image/png', 1, 2])).ok === false);
    ok('a half-sent transcript is never read', (await call('uofnReadNow', ['kanha', '1234', E])).err === 'not_found' && !mem['uofnDoc:' + E]);
    r = await call('uofnDoc', ['kanha', '1234', E, PNG, 'image/png', 0, 2]);
    r = await call('uofnDoc', ['kanha', '1234', E, PNG, 'image/jpeg', 1, 2]);
    ok('the second picture joins it', r.ok === true && mem['uofnDoc:' + E].parts.length === 2);
    ok('each read counts once, however many pictures', reads() === before + 2, reads() - before);
    const n0 = claude.calls.length;
    r = await call('uofnReadNow', ['kanha', '1234', E]);
    const rq = claude.calls[n0];
    ok('both pictures go to Claude in one read, told they are one transcript', r.ok === true && claude.calls.length === n0 + 1 &&
      rq.messages[0].content.filter(c => c.type === 'image').length === 2 && /ONE transcript/.test(rq.messages[0].content[2].text));
    ok('… and the file is gone after', !mem['uofnDoc:' + E]);
    ok('Claude is told a 0-credit course earned nothing', /0 credits/.test(rq.system || JSON.stringify(rq))); }
  await call('uofnSave', ['kanha', '1234', { goal: 'aa', schools: [] }]);

  /* ---------- the page ---------- */
  const { ctx, page } = await open('kanha');
  await page.evaluate(() => { testsOpen_('home'); }); await page.waitForSelector('#testUofn');
  ok('Tests & strengths has the degree tile', /My UofN degree/.test(await page.$eval('#testUofn', e => e.innerText)));
  await page.click('#testUofn'); await page.waitForSelector('#uoMeter');
  ok('the page opens on an Associate’s: 0 of 77', (await page.$eval('#uoCredits', e => e.innerText)) === '0' && /77/.test(await page.$eval('#uoMeter', e => e.innerText)));
  ok('with nothing yet, the first step is a DTS', /Start with a DTS/.test(await page.$eval('#uoNext', e => e.innerText)));
  await page.click('#uoAdd'); await page.waitForSelector('#uoEdit');
  ok('a new school starts as a DTS of 12 + 12', await page.$eval('#uoKind', e => e.value) === 'dts' && await page.$eval('#uoLec', e => e.value) === '12' && await page.$eval('#uoField', e => e.value) === '12');
  await page.fill('#uoYear', '2019'); await page.fill('#uoWhere', 'YWAM Siem Reap'); await page.click('#uoSave'); await page.waitForTimeout(400);
  ok('the DTS counts: 24 of 77, its rule ticked', (await page.$eval('#uoCredits', e => e.innerText)) === '24' && await page.$eval('[data-uorule="0"]', e => e.classList.contains('ok')));
  await page.click('#uoAdd'); await page.waitForSelector('#uoEdit');
  ok('the next school offered is a DBS (12 + 8)', await page.$eval('#uoKind', e => e.value) === 'dbs' && await page.$eval('#uoField', e => e.value) === '8');
  await page.click('[data-uostatus="plan"]'); await page.fill('#uoYear', '2027'); await page.click('#uoSave'); await page.waitForTimeout(400);
  ok('a planned school is shown apart', /44 of 77/.test(await page.$eval('#uoWithPlan', e => e.innerText)) && (await page.$eval('#uoCredits', e => e.innerText)) === '24');
  const nx = await page.$eval('#uoNext', e => e.innerText);
  ok('what to do next: credits left and the planning form, no Bible (the DBS is planned)', /more 12-week schools/.test(nx) && /Planning Form/.test(nx) && !/Bible core course/.test(nx), nx.slice(0, 160));
  await page.click('[data-uogoal="ba"]'); await page.waitForTimeout(300);
  const rules = await page.$eval('#uoRules', e => e.innerText);
  ok('a Bachelor’s: 132, the three core courses and the cross-cultural rule', /132/.test(await page.$eval('#uoMeter', e => e.innerText)) && /Communication core/.test(rules) && /Applied Christian Thinking/.test(rules) && /outside your own nation/.test(rules));
  ok('… and the next steps name a Communication and an ACT course', /School of Communication Foundations/.test(await page.$eval('#uoNext', e => e.innerText)) && /HAS/.test(await page.$eval('#uoNext', e => e.innerText)));
  await page.click('#uoFormDone'); await page.waitForTimeout(1300);
  r = await call('uofnGet', ['kanha', '1234']);
  ok('saved as she went', r.rec.goal === 'ba' && r.rec.form === true && r.rec.schools.length === 2 && r.rec.schools.some(x => x.kind === 'dbs' && x.status === 'plan'), JSON.stringify(r.rec).slice(0, 200));
  ok('fits the phone', (await fits(page)) <= 1);
  await shot(page, '1-degree');
  await page.click('[data-uoedit]'); await page.waitForSelector('#uoDel');
  await page.click('#uoDel'); await page.waitForTimeout(700);
  ok('a school can be removed', (await page.$$('[data-uoschool]')).length === 1);
  ok('a summary to send the advisor', !!(await page.$('#uoCopy')) && await page.evaluate(() => /Discipleship Bible School \(DBS\), 2027 — 12 lecture \+ 8 field credits \(planned\)/.test(uoSummary_(S.uo.d)) && /Credits done: \d+ of 132/.test(uoSummary_(S.uo.d))));
  ok('the transcript reader is offered', !!(await page.$('#uoTrOpen')) && /not kept afterwards/.test(await page.$eval('#uoTr', e => e.innerText)));
  ok('several screenshots can be picked at once', await page.$eval('#uoTrFile', e => e.multiple) && /several screenshots/.test(await page.$eval('#uoTrMany', e => e.innerText)));
  await page.setInputFiles('#uoTrFile', { name: 'transcript.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') });
  await page.waitForSelector('#uoTrFound', { timeout: 15000 });
  ok('what was read is listed to check', (await page.$$('[data-uotrrow]')).length === 4);
  ok('the DBS already in the list is marked and left unticked', await page.$eval('[data-uotrrow="1"]', e => /Already in your list/.test(e.innerText)) && !(await page.$eval('[data-uotrpick="1"]', e => e.checked)));
  await page.click('[data-uotrpick="3"]'); await page.waitForTimeout(150);
  ok('… unticking one changes the count', /Add 2 schools/.test(await page.$eval('#uoTrAdd', e => e.innerText)));
  await page.click('#uoTrAdd'); await page.waitForTimeout(1400);
  ok('the ticked schools are added and saved', (await page.$$('[data-uoschool]')).length === 3 && (await call('uofnGet', ['kanha', '1234'])).rec.schools.length === 3);
  await shot(page, '2-read');
  await page.click('#uoBack'); await page.waitForSelector('#testUofn');
  ok('← goes back to Tests, whose tile now says how far', /BA · \d+ of 132/.test(await page.$eval('#testUofn', e => e.innerText)), await page.$eval('#testUofn', e => e.innerText));
  await page.evaluate(() => { logout(); });
  ok('logging out forgets the degree, the life game and the year’s plan (a shared phone)', await page.evaluate(() => S.uo.d === null && S.lg.d === null && S.jp.draft === null));
  await ctx.close();

  /* leadership sees each person's progress in Everyone's plans */
  r = await call('jobPlansAll', ['vuthy', '1234', 'siemreap']);
  ok('the campus leadership reads each person’s degree record', r.ok && r.uofn && r.uofn.st2 && r.uofn.st2.schools.length === 3 && r.uofn.st2.goal === 'ba');
  ok('… not someone outside leadership', (await call('jobPlansAll', ['dara', '1234', 'siemreap'])).ok === false);
  { const b = await call('jobPlansAll', ['bopha', '1234', 'siemreap']); ok('… and not the other campus’s leadership', !b.ok || !b.uofn || !b.uofn.st2); }
  const L = await open('vuthy', { q: '?view=jobs&tab=all' });
  await L.page.waitForSelector('#uoAll', { timeout: 10000 });
  await L.page.$eval('#uoAll', d => { d.open = true; d.querySelectorAll('details').forEach(x => x.open = true); });
  const lt = await L.page.$eval('#uoAll', e => e.innerText);
  ok('Everyone’s plans lists the degrees: who, how far, their schools and their next step', /UofN degrees · 1/.test(lt) && /Kanha Lim/.test(lt) && /BA · \d+ of 132/.test(lt) && /Primary Health Care/.test(lt) && /Next:/.test(lt), lt.slice(0, 200));
  ok('… fits the phone', (await fits(L.page)) <= 1);
  await L.ctx.close();
  const k = await open('kanha', { km: true, small: true, q: '?view=uofn' }); await k.page.waitForSelector('#uoMeter');
  ok('in Khmer, at 320px', /សញ្ញាបត្រ/.test(await main(k.page)) && (await fits(k.page)) <= 1);
  await k.ctx.close();
  const m = await open('dara'); await m.page.click('#menuBtn'); await m.page.waitForTimeout(300);
  ok('☰ keeps My UofN degree tucked away (search and the quick apps find it)', !!(await m.page.$('[data-menu-item="uofn"][hidden]')));
  await m.ctx.close();
  const errs = errors.filter(e => !/status of 404/.test(e));   /* the test server has no background function: the page then asks directly */
  ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
