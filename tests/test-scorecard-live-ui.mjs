/* The Scorecard that counts itself (teams/81-scorecard.js) against the real api.js: only numbers that live, a week still going on is never missed,
   26 weeks across New Year, the group chat's text, goals, Khmer at 320px. Every name is made up. LSC_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinAll, weekOf } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
await pinAll('2026-11-18T10:00:00+07:00');   // a Wednesday: this week is still going on
const TMP = tmpDir('scorecard-live-ui'), SHOTS = process.env.LSC_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_SEED_DATA = 'on';
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Skills Training', ministry: 'Technical', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id } }, o);
const EV = 'Community Service|Evangelism', WK = weekOf(new Date('2026-11-18T03:00:00Z'));
mem.staff = [mk({ id: 'eva', name: 'Eva Lead', dept: 'Community Service', ministry: 'Evangelism', leads: [EV] }), mk({ id: 'mem', name: 'Mem Ber', dept: 'Community Service', ministry: 'Evangelism' }),
  mk({ id: 'fin', name: 'Fin Ance', dept: 'Skills Training', ministry: 'Finances' })];
const row = (m, w, v) => ({ campus: 'siemreap', dept: 'Community Service', ministry: 'Evangelism', metric: m, week: w, year: 2026, value: v, by: 'tool:cs' });
mem.entries = [];
const REACH = [30, 45, 40, 0, 55, 60, 52, 70, 41, 66, 80, 75, 20];   // the last is this week, so far
REACH.forEach((v, i) => { if (v) mem.entries.push(row('People Reached in Local Outreach', WK - 12 + i, v)); });
[2, 3, 2, 2].forEach((v, i) => mem.entries.push(row('Local Outreaches Held', WK - 3 + i, v)));
mem.entries.push(row('Salvations in Local Outreach', WK - 1, 4), row('Salvations in Local Outreach', WK - 2, 5));
mem.metricOverrides = [{ campus: 'siemreap', dept: 'Community Service', ministry: 'Evangelism', goals: { 'People Reached in Local Outreach': { goal: 50, dir: 'gte' }, 'Local Outreaches Held': { goal: 2, dir: 'gte' } } }];
const calls = [], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { try { calls.push(JSON.parse(b).fn); } catch (e) {} const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const u = req.url.split('?')[0];
  const f = path.join(PUBLIC, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function open(user, o) {
  o = o || {}; const ctx = await br.newContext(o.wide ? { viewport: { width: 1180, height: 900 } } : Object.assign({}, devices['iPhone 13'], o.w ? { viewport: { width: o.w, height: 720 } } : {}));
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-notype-test', '1'); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html' + (o.q || '')); await page.waitForSelector('nav.bottom button', { state: 'attached' }); if (o.q === undefined) { await page.waitForTimeout(500); await page.evaluate(() => { S.view = 'ministry'; render(); }); }
  await page.waitForTimeout(700); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const tab = async (p, k) => { await p.click('.mmTabs [data-mmtab="' + k + '"]'); await p.waitForTimeout(250); };


const toCard = async (p) => { await p.evaluate(() => { S.mmTab = 'numbers'; render(); }); await p.waitForTimeout(500); };
const row_ = (m) => '[data-sbdrow="' + m + '"]', R1 = row_('People Reached in Local Outreach'), R2 = row_('Local Outreaches Held'), R3 = row_('Salvations in Local Outreach');

const p = await open('eva'); await toCard(p);
const names = await p.$$eval('#scoreBoard [data-sbdrow]', (e) => e.map((x) => x.getAttribute('data-sbdrow')));
ok('the Scorecard shows only numbers that live, the ones with a goal first', names.length === 3 && names[2] === 'Salvations in Local Outreach', names);
ok('how many are on target so far, and how last week went', /1 of 2 on target so far this week/.test(await txt(p, '#sbdHeadline')) && /last week 2 of 2/.test(await txt(p, '#sbdHeadline')), await txt(p, '#sbdHeadline'));
ok('a week still going on says how much is left, never missed', /30 to go this week/.test(await txt(p, R1)) && !/Off target/.test(await txt(p, R1)) && /so far/.test(await txt(p, R1)) && /Last week 75 ✓/.test(await txt(p, R1)), await txt(p, R1));
ok('reached already: on target', /✓ On target/.test(await txt(p, R2)), await txt(p, R2));
ok('no goal: last week against the one before', /Last week 4/.test(await txt(p, R3)) && /down 20% on the week before/.test(await txt(p, R3)), await txt(p, R3));
const on = (await p.$$(R1 + ' .lscB.on')).length, off = (await p.$$(R1 + ' .lscB.off')).length;
ok('thirteen weeks of bars with the goal line across them; a week with nothing counts as missed', (await p.$$(R1 + ' .lscB')).length === 13 && !!(await p.$(R1 + ' .lscGoal')) && on === 7 && off === 5, [on, off]);
ok('what the app counts but has nothing yet waits, folded, with what fills it', !!(await p.$('#lscWait')) && !(await p.$('#lscWait[open]')) && /QR/.test(await p.$eval('#lscWait', (e) => e.textContent)), await p.$eval('#lscWait', (e) => e.textContent).catch(() => 0));
await shot(p, 'card');
await p.click(R1 + ' .lscTop'); await p.waitForTimeout(200);
ok('a tap opens 26 weeks, the quarter, the best week and what it counts', (await p.$$(R1 + ' .lscBars.big button')).length === 26 && /This quarter[\s\S]*Last quarter[\s\S]*Best week[\s\S]*A usual week/.test(await txt(p, R1)) && /What it counts/.test(await txt(p, R1)), await txt(p, R1));
await p.click(R1 + ' [data-lsc="bar|' + (WK - 2) + '"]'); ok('a bar says its week and figure', /80/.test(await txt(p, R1 + ' .lscPick')) && /Nov/.test(await txt(p, R1 + ' .lscPick')), await txt(p, R1 + ' .lscPick'));
await shot(p, 'open'); await p.click(R1 + ' .lscTop'); await p.waitForTimeout(150); ok('and folds again', !(await p.$('.lscMore')));
ok('fits the phone', (await over(p)) <= 0, await over(p));
{ const text = await p.evaluate(() => lscText_(document.querySelector('.lsc').getAttribute('data-sbd'))); ok('the group chat gets the last whole week, with its goals', /✅ People Reached in Local Outreach: 75 \(Goal ≥ 50\)/.test(text) && /✅ Local Outreaches Held: 2 \(Goal ≥ 2\)/.test(text) && /• Salvations in Local Outreach: 4/.test(text) && !/: 20/.test(text), text); }
await p.click('#sbdEdit'); await p.waitForTimeout(200);
ok('goals: the numbers that live, with what a usual week is', (await p.$$('[data-sbdgoal]')).length >= 3 && /usually/.test(await p.getAttribute('[data-sbdgoal="People Reached in Local Outreach"]', 'placeholder')));
await shot(p, 'goals');
await p.fill('[data-sbdgoal="Salvations in Local Outreach"]', '3'); await p.click('#sbdSave'); await p.waitForTimeout(600); ok('a goal saves and the board follows', /of 3 on target/.test(await txt(p, '#sbdHeadline')) && /3 to go this week/.test(await txt(p, R3)), await txt(p, R3));

/* early in a year the bars reach back into the last one */
const jan = await p.evaluate(() => { const real = thisWeek, y = thisWeekYear; window.thisWeek = () => 2; window.thisWeekYear = () => 2027; const R = lscRow_('Local Outreaches Held', { entries: { 'Local Outreaches Held': { 1: 3, 2: 1 } }, last: { 'Local Outreaches Held': { 50: 2, 51: 4, 52: 5 } } }, 2, {}, true); const out = { n: [lscAt_(R, 0), lscAt_(R, -1), lscAt_(R, -2), lscAt_(R, -3)], html: lscMore_(R), name: lscWkName_(0) }; window.thisWeek = real; window.thisWeekYear = y; return out; });
ok('January: last year’s weeks are still there', JSON.stringify(jan.n) === '[5,4,2,null]' && jan.html.includes('<b>11</b><span>Last quarter') && /Dec/.test(jan.name), jan);
const cents = await p.evaluate(() => [lscFmt_(0.62, 'Food Cost per Meal ($)'), lscFmt_(1200, 'Weekly Income ($)'), lscFmt_(2.5, 'Average Days to Fix'), lscFmt_(7, 'Beds Made')]); ok('cents and tenths where they matter', JSON.stringify(cents) === '["$0.62","$1,200","2.5","7"]', cents);
const lower = await p.evaluate(() => { const m = 'Advances Still Open', e = {}; e[m] = {}; e[m][thisWeek()] = 5; e[m][thisWeek() - 1] = 2; const g = {}; g[m] = { goal: 3, dir: 'lte' }; return lscSay_(lscRow_(m, { entries: e }, thisWeek(), g, true)); }); ok('a number that should stay low: over its limit, and rising is not good news', /Over the limit by 2/.test(lower) && /lscCmp bad/.test(lower), lower);

const q = await open('mem', { lang: 'km', theme: 'dark', w: 320 }); await toCard(q); ok('a member: no Goals button; Khmer; fits 320px', !(await q.$('#sbdEdit')) && /សម្រេចគោលដៅ/.test(await txt(q, '#sbdHeadline')) && (await over(q)) <= 0, [await txt(q, '#sbdHeadline'), await over(q)]);
await q.click(R1 + ' .lscTop'); await q.waitForTimeout(200); ok('opened, still fits', (await over(q)) <= 0, await over(q)); await shot(q, 'km');
const f = await open('fin'); await f.evaluate(() => { const d = document.createElement('div'); d.id = 'probe'; d.className = 'mmPane'; d.innerHTML = scoreBoardHtml_('siemreap', 'Skills Training', 'Finances', { entries: {} }, thisWeek()); document.getElementById('main').appendChild(d); });
ok('a ministry with nothing in yet says so, and what will fill it', /Nothing has come in yet/.test(await txt(f, '#probe #lscEmpty')) && /Days Since Reconciled/.test(await f.$eval('#probe #lscWait', (e) => e.textContent)), await txt(f, '#probe'));
const w = await open('eva', { wide: true }); await toCard(w); await w.click(R1 + ' .lscTop'); await w.waitForTimeout(200); await shot(w, 'wide');
ok('no page errors', !errs.length, errs); await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
