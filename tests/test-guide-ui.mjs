/* The guide, "Learn the YWAM GP app" (teams/95-guide.js) against the real api.js: the card on My Home, the page, every step walked from
   My Home with the ring on something real at each stage, Done, confetti at a chapter's end, what the server keeps. GU_SHOTS=<folder> saves
   pictures. Made-up names. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinAll } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-18T10:00:00+07:00');
const TMP = tmpDir('guide-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ delete mem[k]; },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'poipet', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [mk({ id: 'nel', name: 'Nel Member', username: 'nel', mentorId: 'kim', mentorStatus: 'approved' }), mk({ id: 'kim', name: 'Kim Coach', username: 'kim', leads: ['Youth Education|Sports'] }), mk({ id: 'app', name: 'Ann Applicant', username: 'ann', kind: 'applicant' })];
mem.beta = { open: { gptodo: { at: '', by: 'kim' }, guide: { at: '', by: 'kim' } } };
const call = async (fn, args) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).text());
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) { let b = ''; for await (const c of req) b += c;
    const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); const t = await r.text(); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return; }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html'; const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const errs = [];
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + JSON.stringify(x) : '')); } };

console.log('=== the server ===');
let r = await call('guideSave', ['nel', '1234', ['mentor', 'nonsense', 'goals']]);
ok('guideSave keeps only real steps', r.ok && Object.keys(r.guide.done).sort().join() === 'goals,mentor', r);
r = await call('guideSave', ['nel', '1234', []]);
ok('… and an empty list clears them', r.ok && !Object.keys(r.guide.done).length);
ok('an applicant is refused', !(await call('guideSave', ['ann', '1234', ['mentor']])).ok);
const boot = await call('getMyBoot', ['nel', '1234']);
ok('the boot’s own card carries the guide, the roster nothing', !!boot.staff.guide && !(boot.roster || []).some((x) => x.guide));

console.log('=== the page ===');
const browser = await chromium.launch(CHROMIUM);
const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 800 }, timezoneId: 'Asia/Phnom_Penh' });
const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
await p.route('**fonts.g**', (x) => x.abort());
await p.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'nel', pin: '1234' })); localStorage.setItem('gp-guide-test', '1'); });
await p.goto(BASE + '/teams.html', { waitUntil: 'load' }); await p.waitForSelector('nav.bottom button', { timeout: 15000 });
await p.waitForFunction(() => !S.bootStale && S.me && S.me.id, null, { timeout: 15000 });
const w = (ms) => p.waitForTimeout(ms || 500);
const shot = async (n) => { if (process.env.GU_SHOTS) await p.screenshot({ path: path.join(process.env.GU_SHOTS, n + '.png') }); };
await w(600);
ok('My Home leads with the guide’s card: 0 / 10 and the first step', /0 \/ 10/.test(await p.innerText('#guCard')) && /Find your mentor/.test(await p.innerText('#guCard')), await p.innerText('#guCard').catch(() => ''));
ok('the 32-task starter rock is not made any more', !(mem.rocks && (mem.rocks.rocks || []).some((x) => x.learn)));
await shot('1-home');
await p.click('#guCard [data-gu="open"]'); await w();
ok('the page: four chapters, the first open with its three steps', (await p.$$('[data-guch]')).length === 4 && (await p.$$('[data-guch="people"] [data-gustep]')).length === 3);
await shot('2-page');

/* every step: Show me starts on My Home, and the ring sits on something real until the end */
const ring = () => p.evaluate(() => { const g = document.getElementById('guideRing'); if (!g) return null; return { say: g.getAttribute('data-gusay'), end: g.getAttribute('data-guend') === '1', shown: !g.firstChild.hidden, view: S.view }; });
const tapRing = async () => { const el = await p.evaluateHandle(() => { const f = guFind_(); return f && f.el; }); await el.asElement().click({ force: true }); await w(650); };
const steps = await p.evaluate(() => guSteps_().map((s) => ({ id: s.id, n: s.path.length })));
for (const s of steps) {
  await p.evaluate((id) => guShow_(id), s.id); await w(600);
  let g = await ring(); const seen = [];
  ok(s.id + ': starts on My Home', !!g && g.view === 'week', g);
  if (s.id === 'mentor') await shot('3-ring');
  for (let i = 0; i < s.n + 1 && g && !g.end; i++) { seen.push(g.say); if (!g.shown) break; await tapRing(); g = await ring(); }
  ok(s.id + ': the ring led to the place (' + seen.join(' → ') + ')', !!g && g.end, g);
  if (s.id === 'oneonone') await shot('4-end');
  await p.click('#guideRing [data-gu^="done"]'); await w(500);
  if (await p.$('#guCheer')) { if (s.id === 'oneonone') { ok('a chapter finished: the cheer and confetti', /Chapter done/.test(await p.innerText('#guCheer'))); await shot('5-cheer'); } await p.click('#guCheer .btn'); await w(200); }
}
ok('all ten are kept on the server', Object.keys(mem.staff.find((x) => x.id === 'nel').guide.done).length === 10, mem.staff.find((x) => x.id === 'nel').guide);
await p.evaluate(() => { guStop_(); S.view = 'week'; render(); }); await w();
ok('finished: the card leaves My Home', !(await p.$('#guCard')));
await p.evaluate(() => { S.me.guide = null; localStorage.removeItem('gp-guide'); S.beta = Object.assign({}, S.beta, { open: { gptodo: 1 }, tester: false }); render(); });
ok('in beta: someone without it has no card, no page, and keeps the starter rock', await p.evaluate(() => { const a = !document.getElementById('guCard') && learnAuto_(); S.view = 'guide'; render(); const b = !document.getElementById('guPage'); S.view = 'week'; return a && b; }));
await p.evaluate(() => { localStorage.setItem('gp-beta-view', '1'); S.beta = Object.assign({}, S.beta, { tester: true }); render(); });
ok('… and an admin with the Beta view on has it', await p.evaluate(() => !!document.getElementById('guCard') && !learnAuto_()));
ok('nothing wider than the phone, no errors', !(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) && !errs.length, errs);
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
