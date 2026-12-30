/* The guide, "Learn the YWAM GP app" (teams/95-guide.js) against the real api.js: the first rock in Projects (board, list, Kanban), the line under My top 3 in the Inbox, nothing on My Home, the page, every step walked from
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
mem.staff.push(mk({ id: 'non', name: 'Non Mentor', username: 'non' }), mk({ id: 'pen', name: 'Pen Waiting', username: 'pen', mentorId: 'kim', mentorStatus: 'pending' }),
  mk({ id: 'has', name: 'Has Asked', username: 'has', mentorId: 'kim', mentorStatus: 'approved' }), mk({ id: 'adm', name: 'Adm In', username: 'adm', isAdmin: true, mentorId: 'kim', mentorStatus: 'approved' }));
mem.projects = { projects: [{ id: 'pj1', campus: 'poipet', dept: 'Youth Education', ministry: 'Sports', title: 'Paint the field', owner: 'has', status: 'todo', at: '2026-11-10T00:00:00Z' }], issues: [] };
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
const flat = async (sel) => (await p.innerText(sel).catch(() => '')).replace(/\s+/g, ' ').replace(/ ?\/ ?/g, '/');
ok('My Home says nothing of it', !(await p.$('#main [data-gu], #main .guRing')) && !/Learn the YWAM GP app/.test(await flat('#main')));
ok('the 32-task starter rock is not made any more', !(mem.rocks && (mem.rocks.rocks || []).some((x) => x.learn)));
/* the Inbox: one line right under My top 3, taking none of its places */
await p.evaluate(() => { S.view = 'tasks'; gdGo_('today'); }); await w(900);
ok('the Inbox: one line right under My top 3, with the ring and the next step', await p.evaluate(() => { const g = document.getElementById('guIn'); return !!g && g.previousElementSibling === document.getElementById('gdTop3') && !!g.querySelector('.guRing'); }) && /0\/10/.test(await flat('#guIn')) && /Next: Find your mentor/.test(await flat('#guIn')) && /0 of 3/.test(await flat('#gdTop3 h3')), await flat('#guIn'));
await shot('1-inbox');
await p.click('#guIn .guInB'); await w(700);
ok('… a tap on it is Show me: My Home, with the ring', await p.evaluate(() => S.view === 'week' && S.guide && S.guide.id === 'mentor' && !!document.getElementById('guideRing')));
/* in Projects: the first rock, its steps as its tasks; ticking one fills the ring */
await p.evaluate(() => { guStop_(); S.view = 'tasks'; gdGo_('projects'); gdT_().look = 'board'; render(); }); await w(900);
ok('Projects, board: the first column, a rock like the others, its ten steps as its tasks, under Team too', (await p.$$('#gdGuide.gdCol.rk .gdTask[data-guln]')).length === 10 && await p.evaluate(() => gdT_().kt !== 'own' && document.querySelector('#gdCols').firstElementChild.id === 'gdGuide') && /🪨 Learn the YWAM GP app/.test(await flat('#gdGuide .gdColH')));
const vars = () => p.evaluate(() => { const c = getComputedStyle(document.querySelector('#gdGuide .guRing')); return [parseFloat(c.getPropertyValue('--ga')), parseFloat(c.getPropertyValue('--gb'))]; });
const o0 = (await vars())[1]; await p.click('#gdGuide [data-guln="goals"] .gdCk'); await w(300); const o1 = await vars();
ok('a step ticked there fills the ring, from where it was, says 1/10 and leaves the open ones', o1[1] < o0 && o1[0] > o1[1] && /1\/10/.test(await flat('#gdGuide .guRing')) && (await p.$$('#gdGuide [data-guln]')).length === 9, [o0, o1]);
await w(1300); await shot('1b-board');
await p.evaluate(() => { gdT_().look = 'list'; render(); }); await w(300);
ok('list: first under Rocks, one line', await p.evaluate(() => /Rocks/.test(document.getElementById('gdGuide').previousElementSibling.textContent) && !document.querySelector('#gdGuide [data-guln]')));
await shot('1c-list'); await p.click('#gdGuide [data-gu="list"]'); await w(300);
ok('… that drops down to its steps', (await p.$$('#gdGuide.gdAc.open [data-guln]')).length === 9); await shot('1d-list-open');
await p.evaluate(() => { gdT_().look = 'kanban'; render(); }); await w(300);
ok('Kanban: a card in the rocks’ Doing, counted there', await p.evaluate(() => { const c = document.querySelector('[data-gdlane="rock"] [data-gdkcol="doing"]'); return !!c && !!c.querySelector('#gdGuide') && c.querySelector('.leadColN').textContent === '1'; })); await shot('1e-kanban');
await p.evaluate(() => { gdT_().look = 'board'; gdT_().pf = 'r'; render(); }); await w(300);
ok('asked for rocks alone it is there; for one team it is not', !!(await p.$('#gdGuide')) && await p.evaluate(() => { gdT_().pf = ''; gdT_().kt = 'own'; render(); const own = !!document.getElementById('gdGuide'); gdT_().kt = 'team'; gdT_().show = pjTeams_()[0].key; render(); const team = !!document.getElementById('gdGuide'); gdT_().show = ''; render(); return own && !team; }));
ok('it is no rock in the store', !(mem.rocks && (mem.rocks.rocks || []).length) && await p.evaluate(() => !gdItems_().some((i) => i.k === 'rock')));
await p.evaluate(() => { guMark_('goals', false); render(); }); await w(200);
await p.click('#gdGuide [data-gu="open"]'); await w();
ok('the page: four chapters, the first open with its three steps', (await p.$$('[data-guch]')).length === 4 && (await p.$$('[data-guch="people"] [data-gustep]')).length === 3);
await shot('2-page');
await p.click('#guPage [data-gu="back"]'); await w(); ok('← goes back to Projects', await p.evaluate(() => S.view === 'tasks' && gdT_().v === 'projects'));
await p.evaluate(() => gdGo_('today')); await w(); await p.click('#guIn [data-gu="hide"]'); await w(300);
ok('✕ hides it in the Inbox only', !(await p.$('#guIn')) && await p.evaluate(() => { gdGo_('projects'); return !!document.getElementById('gdGuide'); }));
await p.evaluate(() => { localStorage.removeItem('gp-gd-noguide'); S.view = 'week'; render(); });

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
ok('finished: it is gone from the Inbox and from Projects', await p.evaluate(() => { gdGo_('today'); const a = !document.getElementById('guIn'); gdGo_('projects'); const b = !document.getElementById('gdGuide'); S.view = 'week'; render(); return a && b; }));
await p.evaluate(() => { S.me.guide = null; localStorage.removeItem('gp-guide'); S.beta = Object.assign({}, S.beta, { open: { gptodo: 1 }, tester: false }); render(); });
ok('in beta: someone without it has no card, no page, and keeps the starter rock', await p.evaluate(() => { gdGo_('today'); const a = !document.getElementById('guIn') && learnAuto_(); S.view = 'guide'; render(); const b = !document.getElementById('guPage'); S.view = 'week'; return a && b; }));
await p.evaluate(() => { localStorage.setItem('gp-beta-view', '1'); S.beta = Object.assign({}, S.beta, { tester: true }); render(); });
ok('… and an admin with the Beta view on has it', await p.evaluate(() => { gdGo_('today'); return !!document.getElementById('guIn') && !learnAuto_(); }));
ok('… and nothing of it on the Beta view’s My Home', await p.evaluate(() => { S.view = 'week'; render(); return !!document.getElementById('hmWidgets') && !document.querySelector('#main [data-gu], #main .guRing'); }));
ok('nothing wider than the phone, no errors', !(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) && !errs.length, errs);

console.log('=== other people, with real taps: what the ring is on must be what a finger hits ===');
ok('(a 1-on-1 already asked for)', (await call('requestOneOnOne', ['has', '1234', 'kim', '', null])).ok);
const WHO = [['non', 'en', 0, 390], ['pen', 'en', 0, 390], ['has', 'km', 0, 320], ['adm', 'en', 1, 390]];
const SAY = { non: 'eAskNo', pen: 'eAskWait', has: 'eAskHas', adm: 'eAsk' };
await Promise.all(WHO.map(async ([u, lang, beta, W]) => {
  const c = await browser.newContext({ viewport: { width: W, height: 680 }, hasTouch: true, isMobile: true, timezoneId: 'Asia/Phnom_Penh' }); const q = await c.newPage(); q.on('pageerror', (e) => errs.push(u + ': ' + e.message));
  await q.route('**fonts.g**', (x) => x.abort());
  await q.addInitScript(([u, lang, beta]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-guide-test', '1'); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-beta-view', beta ? '1' : '0'); }, [u, lang, beta]);
  await q.goto(BASE + '/teams.html'); await q.waitForFunction(() => !S.bootStale && S.me && S.me.id && document.querySelector('nav.bottom button'), null, { timeout: 40000 }); await q.waitForTimeout(700);
  if (u === 'has') { const wide = []; for (const [v, look] of [['today', 'board'], ['projects', 'board'], ['projects', 'list']]) { await q.evaluate(([v, look]) => { gdT_().look = look; S.guList = true; document.documentElement.dataset.theme = 'dark'; gdGo_(v); }, [v, look]); await q.waitForTimeout(700); if (await q.evaluate(() => document.documentElement.scrollWidth > innerWidth || !document.querySelector('#guIn, #gdGuide'))) wide.push(v + look); if (process.env.GU_SHOTS) await q.screenshot({ path: path.join(process.env.GU_SHOTS, 'km-' + v + '-' + look + '.png') }); }
    ok('in Khmer, 320px: the line and the rock fit', !wide.length, wide); }
  const bad = []; let said = '';
  for (const s of steps) {
    await q.evaluate((id) => guShow_(id), s.id); let end = false, trail = [];
    for (let i = 0; i < 6 && !end; i++) {
      await q.waitForTimeout(900);
      const g = await q.evaluate(() => { const f = guFind_(); if (!f) return null; const o = { say: f.say, end: !!f.end };
        if (f.el) { const r = f.el.getBoundingClientRect(); o.x = r.left + r.width / 2; o.y = Math.min(innerHeight - 6, Math.max(4, r.top + Math.min(r.height, 80) / 2)); const h = document.elementFromPoint(o.x, o.y); o.hit = !!h && (f.el.contains(h) || h.contains(f.el)); } return o; });
      if (!g) { trail.push('LOST'); break; }
      trail.push(g.say); end = g.end; if (g.end) { if (s.id === 'oneonone') said = g.say; break; }
      if (!g.hit) { trail.push('covered'); break; }
      await q.touchscreen.tap(g.x, g.y);
    }
    if (!end) bad.push(s.id + ': ' + trail.join(' > '));
  }
  ok(u + ' (' + lang + (beta ? ', Beta view' : '') + '): all ten steps reach the place', !bad.length, bad);
  ok(u + ': the 1-on-1 step says how it stands', said === SAY[u], said);
  if (u === 'has') {
    await q.evaluate(() => guShow_('leave')); await q.waitForTimeout(800); await q.evaluate(() => guFind_().el.click()); await q.waitForTimeout(900);
    const tall = await q.evaluate(() => document.querySelector('#guideRing .learnBox').getBoundingClientRect().height); await q.touchscreen.tap(W / 2, 300); await q.waitForTimeout(500);
    ok('once they touch the page, the box is one line', await q.evaluate((t) => { const b = document.querySelector('#guideRing .learnBox'); return b.classList.contains('mini') && b.getBoundingClientRect().height < t * 0.6 && !!b.querySelector('[data-gu^="done"]'); }, tall));
  }
  await c.close();
}));
ok('no errors for any of them', !errs.length, errs);
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
