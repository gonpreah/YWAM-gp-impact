/* Intercession's simpler Dashboard (end of teams/84-prayhub.js) against the real api.js: one page with this Wednesday (who leads, what we pray
   for), the words board, who leads the coming weeks, the steps, what God spoke; the fast, the needs and the year open from its foot; "How was
   Wednesday?" the day after. Every name is made up. PRS_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmMap } from './env.mjs';
import { pinAll, pinNodeClock } from './clock.mjs';
await pinAll('2026-12-28T03:00:00Z');   // Monday, 10:00 in Cambodia
const { chromium, devices } = await import('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('praysimple-ui'), SHOTS = process.env.PRS_SHOTS || ''; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Youth Education', ministry: 'Intercession', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id) }, o);
mem.staff = [mk({ id: 'ina', name: 'Ina Prayer' }), mk({ id: 'ora', name: 'Ora Lead', leads: ['Youth Education|Intercession'] }), mk({ id: 'tom', name: 'Tom Reed' }), mk({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' })];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { const r = await api.default({ method: req.method, url: 'http://x' + req.url, json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const f = path.join(PUBLIC, req.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function open(user, o) {
  o = o || {}; const ctx = await br.newContext(o.wide ? { viewport: { width: 1180, height: 900 } } : Object.assign({}, devices['iPhone 13'], o.w ? { viewport: { width: o.w, height: 720 } } : {}));
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-notype-test', '1'); localStorage.setItem('gp-prh-simple', '1'); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button', { state: 'attached' }); await page.waitForTimeout(500); await page.evaluate(() => { S.view = 'ministry'; render(); }); await page.waitForTimeout(800); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.waitForTimeout(150); await p.evaluate(() => { scrollTo(0, 0); const n = document.querySelector('nav.bottom'); if (n && innerWidth < 700) n.style.visibility = 'hidden'; }); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth), tap = async (p, s) => { await p.click(s); await p.waitForTimeout(500); };
const W = '2026-12-30', doc = () => mem['icp:siemreap'] || { weds: {} }, wk = (n) => new Date(Date.parse(W) + n * 7 * 864e5).toISOString().slice(0, 10);

try {
  /* ---------- Monday: the leader sets the week up ---------- */
  let p = await open('ora'); const m = await mmMap(p);
  ok('two tabs only: Dashboard and Our plan — no Our tools', m.top.length === 2 && m.top[0] === 'Dashboard' && !/tools/i.test(m.top.join()) && !m.toolNames.length, m);
  ok('this Wednesday on top: the day, the time the base keeps, nobody and no topic yet', /In 2 days[\s\S]*Wednesday,? 30 December[\s\S]*8:30 AM–9:30 AM[\s\S]*Nobody yet[\s\S]*No topic yet/.test(await txt(p, '#prhHero')), await txt(p, '#prhHero'));
  ok('no three moments, no "every ministry in turn"', !(await p.$('.prhSeg')) && !(await p.$('#prhTurn')) && !(await p.$('#prhPlan')) && (await p.getAttribute('#prhDash', 'data-prhpart')) === 'simple');
  const order = await p.$$eval('#prhDash > section', (l) => l.map((x) => x.id)); ok('the words board with its QR is the next thing, before the rota', order.indexOf('icwCard') === 1 && order.indexOf('icwCard') < order.indexOf('prhsRota') && order.indexOf('prhsSteps') > order.indexOf('prhsRota') && order.indexOf('prhGod') > order.indexOf('prhsSteps'), order);
  await tap(p, '.prhsLine'); ok('a tap on who leads opens that week in its place', !!(await p.$('#prhsEd [data-ppickq="prhl"]')) && !!(await p.$('#prhf_focus')));
  await p.fill('[data-ppickq="prhl"]', 'Ina'); await tap(p, '[data-ppickit="prhl|ina"]'); ok('who leads, two taps', doc().weds[W].leaderId === 'ina' && !!(await p.$('#prhsEd')));
  await p.fill('#prhf_focus', 'Peace on the border'); await p.evaluate(() => render()); ok('typing keeps through a redraw', (await p.inputValue('#prhf_focus')) === 'Peace on the border');
  await p.fill('#prhf_ref', 'Psalm 46'); await tap(p, '[data-prh="ssave|plan"]');
  ok('the topic is whatever we pray for — a nation, a conflict, our base', doc().weds[W].focus === 'Peace on the border' && doc().weds[W].scripture === 'Psalm 46' && doc().weds[W].leaderId === 'ina' && /Ina Prayer[\s\S]*Peace on the border[\s\S]*Psalm 46/.test(await txt(p, '#prhHero')) && !(await p.$('#prhsEd')), doc().weds[W]);
  await tap(p, '[data-prh="sed||time"]'); await p.fill('#prhf_place', 'Prayer room'); await tap(p, '[data-prh="ssave|time"]'); ok('the time and place, changed from the top', doc().time.place === 'Prayer room' && /Prayer room/.test(await txt(p, '#prhHero')));
  await shot(p, '1-dashboard');

  /* ---------- who leads the coming weeks ---------- */
  ok('the coming weeks: five to start, from next week', (await p.$$('[data-prhswk]')).length === 5 && !!(await p.$('[data-prhswk="' + wk(1) + '"]')) && /Not chosen/.test(await txt(p, '[data-prhswk="' + wk(1) + '"]')));
  await tap(p, '[data-prh="srot"]'); ok('… or the whole quarter', (await p.$$('[data-prhswk]')).length === 13);
  await tap(p, '[data-prhswk="' + wk(2) + '"]'); await p.fill('[data-ppickq="prhl"]', 'Tom'); await tap(p, '[data-ppickit="prhl|tom"]'); await p.fill('#prhf_focus', 'Our base'); await tap(p, '[data-prh="ssave|plan"]');
  ok('a week is set in its place: who leads it and what we pray for', doc().weds[wk(2)].leaderId === 'tom' && doc().weds[wk(2)].focus === 'Our base' && /Tom Reed[\s\S]*Our base/.test(await txt(p, '[data-prhswk="' + wk(2) + '"]')));
  await p.click('#prhsFill'); await p.waitForFunction((d) => { const w = (S.icp.weds || []).filter((x) => x.date === d)[0]; return w && w.leaderId; }, wk(13), { timeout: 20000 }); await p.waitForTimeout(600);
  const led = []; for (let i = 1; i <= 13; i++) led.push((doc().weds[wk(i)] || {}).leaderId || '');
  ok('fill the empty weeks in turn: the team one after another, the week already set left alone', led.every(Boolean) && led[1] === 'tom' && led[0] === 'ora' && led[2] === 'ina' && led[3] === 'ora' && led[4] === 'tom' && doc().weds[wk(2)].focus === 'Our base', led);
  ok('… and the button goes once nothing is empty', !(await p.$('#prhsFill')));
  await shot(p, '2-rota');

  /* ---------- the steps ---------- */
  ok('how we pray together: our starting steps', (await p.$$('#prhsSteps .prhsOl li')).length === 6 && /Listen/.test(await txt(p, '#prhsSteps')));
  await tap(p, '[data-prh="sed||steps"]'); await p.fill('#prhf_steps', '1. Worship first\n- Ask God what is on his heart\n\nPray it together'); await tap(p, '[data-prh="ssave|steps"]');
  ok('the team writes its own, one a line', (doc().steps || []).join('|') === 'Worship first|Ask God what is on his heart|Pray it together' && (await p.$$('#prhsSteps .prhsOl li')).length === 3, doc().steps);
  await tap(p, '[data-prh="sed||steps"]'); await tap(p, '[data-prh="ssave|stepsBack"]'); ok('… or goes back to the starting ones', !doc().steps && (await p.$$('#prhsSteps .prhsOl li')).length === 6);

  /* ---------- the rest opens from the foot, under ← Dashboard ---------- */
  await api.default({ method: 'POST', json: async () => ({ fn: 'intercessionNeedSend', args: ['cal', '1234', { text: 'A new barista for the cafe', ministry: 'Community Service|Cafe' }] }), headers: new Map() }, {});
  await p.evaluate(() => { icpLoad_(); }); await p.waitForTimeout(600);
  ok('More: prayer needs with how many wait, the fast, the year, every Wednesday', /Prayer needs · 1[\s\S]*21-day fast[\s\S]*This year[\s\S]*Every Wednesday/.test(await txt(p, '#prhsMore')), await txt(p, '#prhsMore'));
  await tap(p, '[data-prh="sub|icreq"]'); ok('the needs open on the same page, with the way back', !!(await p.$('#prhsBack')) && /barista/.test(await txt(p, '#prhDash')) && !(await p.$('#prhHero')));
  await tap(p, '#prhsBack'); ok('← Dashboard', !!(await p.$('#prhHero')) && !(await p.$('#prhsBack')));
  await tap(p, '[data-prh="sub|icfast"]'); ok('the fast too', !!(await p.$('#prhsBack')) && /fast/i.test(await txt(p, '#prhDash'))); await tap(p, '#prhsBack');
  await tap(p, '[data-prh="sub|icdash"]'); ok('and the year', !!(await p.$('#prhsBack'))); await p.click('.mmTabs [data-mmtab="prhdash"]'); await p.waitForTimeout(300); ok('the Dashboard tab always comes back to the page', !!(await p.$('#prhHero')));
  ok('nothing wider than the phone', (await over(p)) <= 0, await over(p)); await p.close();

  /* ---------- Thursday: how was Wednesday? ---------- */
  pinNodeClock('2026-12-31T03:00:00Z'); p = await open('ina');
  ok('the day after: it asks about Wednesday, and the page is on next week', /How was Wednesday,? 30 December/.test(await txt(p, '#prhAsk')) && /6 January/.test(await txt(p, '#prhHero')) && /Ora Lead/.test(await txt(p, '#prhHero')), (await txt(p, '#prhAsk')) + ' / ' + (await txt(p, '#prhHero')));
  await tap(p, '[data-prh="tell|' + W + '"]'); await tap(p, '[data-prh="held|1"]'); await tap(p, '[data-prh="cameSet|10"]');
  ok('it asks who came and how long — not which ministries', !!(await p.$('#prhWent')) && !(await p.$('[data-prh^="wmin|"]')) && !!(await p.$('#prhsBack')));
  await p.fill('#prhf_wtes', 'Peace talks began'); await tap(p, '[data-prh="wentSave"]');
  ok('kept: prayed, ten came, what God did', doc().weds[W].held === true && doc().weds[W].came === 10 && (doc().weds[W].testimonies || []).length === 1, doc().weds[W]);
  await tap(p, '#prhsBack'); ok('back on the Dashboard: no more question, and it is under What God spoke', !(await p.$('#prhAsk')) && /What God spoke[\s\S]*Peace talks began/.test(await txt(p, '#prhGod')), await txt(p, '#prhGod'));
  await shot(p, '3-thursday'); await p.close();

  /* ---------- someone outside the team, Khmer, small, dark; wide ---------- */
  p = await open('ora', { lang: 'km', w: 320, theme: 'dark' });
  ok('Khmer at 320px in the dark: nothing wider than the phone, the words in Khmer', (await over(p)) <= 0 && /អ្នកដឹកនាំ/.test(await txt(p, '#prhDash')) && /របៀបដែលយើងអធិស្ឋាន/.test(await txt(p, '#prhsSteps')), await over(p)); await shot(p, '4-km-320'); await p.close();
  p = await open('ora', { wide: true }); ok('wide: the same page', !!(await p.$('#prhHero')) && !!(await p.$('#prhsRota')) && (await over(p)) <= 0); await shot(p, '5-wide'); await p.close();
  ok('no script errors', !errs.length, errs.slice(0, 3));
} catch (e) { fail++; console.log('CRASH ' + (e && e.stack || e)); }
await br.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
