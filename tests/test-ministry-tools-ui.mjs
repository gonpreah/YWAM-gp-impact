/* Ministry tools on the page: Campus Leadership's "My week" and the Cafe's
   Today / Till / Rota / Week / Set up, each filling its numbers by itself. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium, devices } from 'playwright';
import { pinAll } from './clock.mjs';
/* one fixed moment (a Friday in Cambodia, mid-November): on the real clock, 28-31 December are week 1 of the next year, where there is
   no "last week" to compare with and this week's goals start empty (Dec 2026). */
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-20T10:00:00+07:00');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('mtools-ui');
const OUT = tmpDir('mtools-ui-out');
const SHOT = async (page, name) => { if (process.env.CAFE_SHOTS) await page.screenshot({ path: process.env.CAFE_SHOTS + '/' + name + '.png', fullPage: true }); };   // CAFE_SHOTS=<folder> saves the Cafe's screens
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st1', name: 'Uriah Lyford', username: 'cd', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st2', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st3', name: 'Vanna Chea', username: 'vanna', email: 'v@e.com', dept: 'Community Service', ministry: 'Cafe' }),
  mk({ id: 'st5', name: 'Sophea Meas', username: 'sophea', email: 'so@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st6', name: 'Poipet Leader', username: 'ppl', email: 'pl@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', campus: 'poipet' }),
  mk({ id: 'st4', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', dept: 'Community Service', ministry: 'Cafe', leads: ['Community Service|Cafe'] })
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
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km');
    if (a.lw) sessionStorage.setItem('gp-lw-tab', a.lw); if (a.code) localStorage.setItem('gp-leadercode', a.code); }, { u: user, km: !!opts.km, lw: opts.lw || '', code: opts.code || '' });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  await page.evaluate(() => { S.view = 'ministry'; render(); window.scrollTo(0, 0); });
  await page.waitForTimeout(900);
  return { ctx, page };
}
const ent = (min, metric) => (mem.entries || []).find(r => r.ministry === min && r.metric === metric);
const txt = p => p.$eval('#main', e => e.innerText);

{
  const { ctx, page } = await open('cd', { lw: 'week' });   // each role opens on its Overview now (test-lead-roles-ui.mjs); My week is a tab away
  ok('“My week” is no longer a tab (Dec 2026, Uriah: finished GP Tasks count instead — test-task-wins.mjs)', !(await page.$('[data-lwtab="week"]')) && !(await page.$('[data-lwkind]')));
  await page.click('[data-lwtab="board"]'); await page.waitForTimeout(600);
  ok('the leadership board is a tab away', await page.evaluate(() => S.lwTab === 'board') && !(await page.$('.lwKinds')));
  ok('nothing scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}
{
  const { ctx, page } = await open('vanna');
  ok('the cafe’s My Ministry opens on Today — Today · Dashboard · By month · Our tools, and no Scorecard to type into (Dec 2026)', !!(await page.$('.mmTabs .gtTab.on[data-cafetab="today"]')) && (await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.textContent))).join() === 'Today,Dashboard,By month,Our tools' && !!(await page.$('#cafeStartDay')));
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForSelector('#mmTools');
  ok('Our tools is one page of big buttons: Rota (no Till — sales are on the POS, Dec 2026), each with a line under it', (await page.$$eval('#mmTools .mmTool', b => b.map(x => x.getAttribute('data-cafetab')).join())) === 'rota' && await page.$$eval('#mmTools .mmTool', b => b.every(x => x.querySelector('small') && x.querySelector('small').textContent.length > 5 && x.getBoundingClientRect().height >= 44)));
  ok('… and a barista gets no Set up tab', !(await page.$('[data-cafetab="setup"]')));
  await page.click('#mmTools [data-cafetab="rota"]'); await page.waitForTimeout(300);
  ok('a button opens that tool in place, under one “← Our tools” line', !!(await page.$('#mmToolBack')) && !!(await page.$('.mmTabs .gtTab.on[data-mmtab="mmtools"]')) && !(await page.$('#mmTools')));
  await page.click('#mmToolBack'); await page.waitForSelector('#mmTools');
  await page.click('.mmTabs [data-cafetab="today"]'); await page.waitForTimeout(300);
  /* Dec 2026 (Andrew): Today is one big Start my day, then one job a slide, then the cash, then open */
  await SHOT(page, '1-start');
  ok('Today before opening is one big “Start my day” — no list of everything at once, and no win strip', !!(await page.$('#cafeStartDay')) && !(await page.$('[data-cafetick]')) && !(await page.$('#tdBar')) && !(await page.$('#tdToday')));
  await page.click('#cafeStartDay'); await page.waitForSelector('#cfWrap');
  ok('… which walks through the opening list one job a slide, with Step n of m', /Step 1 of \d+/i.test(await page.$eval('#cfWrap', e => e.innerText)) && !!(await page.$('#cfNext')) && !(await page.$('#cafeStartCash')));
  const fit = await page.evaluate(() => { const n = document.getElementById('cfNext').getBoundingClientRect(), q = document.getElementById('cfQuit').getBoundingClientRect(), w = document.getElementById('cfWrap').getBoundingClientRect(); return { inside: n.right <= w.right + 1 && n.left >= w.left - 1, sideBySide: Math.abs(n.top - q.top) < 4, wide: n.width > q.width }; });
  ok('… Stop for now and Done ✓ side by side, Done the bigger one, both on the screen', fit.inside && fit.sideBySide && fit.wide, JSON.stringify(fit));
  await page.screenshot({ path: OUT + '/cafe-open.png' }); await SHOT(page, '2-slide');
  for (let i = 0; i < 12 && !(await page.$('#cafeStartCash')); i++) { await page.click('#cfNext'); await page.waitForTimeout(120); }
  await page.click('#cafeOpenBtn'); await page.waitForTimeout(500);
  ok('"Open for the day" waits until the cash in the drawer is counted (Dec 2026)', !(await page.$('.cafeStatus.open')) && !!(await page.$('#cafeStartCash')));
  await page.fill('#cafeStartCash', '20'); await page.click('#cafeOpenBtn'); await page.waitForTimeout(1200);
  ok('"Open for the day" opens the day and counts it, with the cash it started with and the jobs ticked', /Open since/.test(await txt(page)) && /started with \$20\.00/.test(await txt(page)) && ent('Cafe', 'Days Open').value === 1 && !(await page.$('#cfWrap')));
  ok('no till: no Go to the till button, no Customers or Takings tiles', !(await page.$('#cafeGoTill')) && !/Takings/.test(await txt(page)));
  ok('… the counters and expenses are on Today', !!(await page.$('#cafeCounters')) && !!(await page.$('#cafeExpenses')));
  await page.click('[data-cafecount="gospel|1"]'); await page.waitForTimeout(1000);
  await page.click('[data-cafecount="salvations|1"]'); await page.waitForTimeout(1000);
  ok('the conversation and salvation counters fill their numbers', ent('Cafe', 'Gospel Conversations').value === 1 && ent('Cafe', 'Salvations').value === 1);
  await page.fill('#cafeExpAmt', '4'); await page.fill('#cafeExpNote', 'ice'); await page.click('#cafeExpAdd'); await page.waitForTimeout(1200);
  ok('an expense goes into the week’s expenses', ent('Cafe', 'Weekly Expenses ($)').value === 4);
  await page.fill('#cafeEvName', 'Friday game night'); await page.click('[data-cafeev="game"]'); await page.waitForTimeout(1200);
  ok('an event hosted today is logged on Today, and counts as Events Hosted', /Friday game night/.test(await page.$eval('#cafeEvents', e => e.innerText)) && ent('Cafe', 'Events Hosted').value === 1);
  await mmGo(page, 'cafedash'); await page.waitForTimeout(400); await SHOT(page, '6-dashboard');
  ok('the Dashboard: Week · Quarter · Year, opening on the quarter, its tiles from what the tool filled', (await page.$$eval('[data-cafeper]', b => b.map(x => x.getAttribute('data-cafeper')).join())) === 'week,quarter,year' &&
    !!(await page.$('[data-cafeper="quarter"].on')) && /\b1\b/.test(await page.$eval('[data-cafetile="Events Hosted"]', e => e.innerText)) && (await page.$$('#cafeQBars .cafeBar')).length === 13);
  ok('… with the quarter as Q1–Q4 chips, the ones still to come shut', (await page.$$('[data-cafeq]')).length === 4 && !!(await page.$('[data-cafeq].blue')));
  ok('… and no goals yet says so — the scoreboard waits for them (a barista can’t set them)', /No goals yet/.test(await page.$eval('#cafeGoals', e => e.innerText)) && !!(await page.$('#scbEmpty')) && !(await page.$('#cafeQgEdit')) && !(await page.$('#cafeQgStart')));
  ok('… and what goals are, in a line', /what we aim for each quarter/.test(await page.$eval('#cafeGoalsWhat', e => e.textContent)));
  await page.click('[data-cafeper="week"]'); await page.waitForTimeout(300);
  ok('Week shows the numbers the tool fills in, and the Friday card for cups and income', /Gospel conversations\s*1/i.test(await txt(page)) && (await page.$$('.cafeBars:not(.cafeQBars) .cafeBar')).length === 7 && !!(await page.$('#cafeWkCups')) && !!(await page.$('#cafeWkIncome')));
  await page.screenshot({ path: OUT + '/cafe-week.png', fullPage: true });
  await mmGo(page, 'rota'); await page.waitForTimeout(400);
  await page.click('[data-cafecell="0|0"]'); await page.waitForTimeout(300);
  await page.click('[data-cafewho="st3"]'); await page.waitForTimeout(1200);
  ok('the rota: tap a shift, pick who', /Vanna/.test(await page.$eval('[data-cafecell="0|0"]', e => e.innerText)));
  await page.screenshot({ path: OUT + '/cafe-rota.png' });
  await page.click('[data-cafetab="today"]'); await page.waitForTimeout(300);
  await SHOT(page, '3-open');
  ok('while open, one big “Close for the day”', !!(await page.$('#cafeCloseDay')));
  await page.click('#cafeCloseDay'); await page.waitForSelector('#cfWrap');
  for (let i = 0; i < 12 && !(await page.$('#cafeCash')); i++) { await page.click('#cfNext'); await page.waitForTimeout(120); }
  ok('closing walks the closing jobs, then the cash (it reminds what the day started with)', !!(await page.$('#cafeCash')) && /\$20\.00/.test(await page.$eval('#cafeCashStart', e => e.textContent)));
  await page.fill('#cafeCash', '25.5'); await page.click('#cfNext'); await page.waitForSelector('#cafePosSales');
  ok('… then what the POS machine says', true);
  await SHOT(page, '4-pos'); await page.fill('#cafePosSales', '120'); await page.click('#cfNext'); await page.waitForSelector('#cfSlide #cafeExpenses');
  ok('… then any expenses', true);
  for (let i = 0; i < 4 && !(await page.$('#cafeCloseBtn')); i++) { await page.click('#cfNext'); await page.waitForTimeout(120); }
  await page.click('#cafeCloseBtn'); await page.waitForTimeout(1600);
  await SHOT(page, '5-closed');
  ok('closing for the day keeps the cash and the POS’s sales, and says well done', /Closed at/.test(await txt(page)) && /Cash: \$20\.00 → \$25\.50/.test(await txt(page)) && /POS sales \$120\.00/.test(await txt(page)) && !!(await page.$('#cfClosed')));
  ok('… and says how much more cash is in the drawer than at opening', /Started with \$20\.00 · closed with \$25\.50 · \$5\.50 more cash/.test(await page.innerText('#cafeCashDay').catch(() => '')), await page.innerText('#cafeCashDay').catch(() => ''));
  ok('no Scorecard and no week boxes to type into', !(await page.$('[data-mmtab="mmplan"]')) && !(await page.$('#kpiInputBtn')) && !(await page.$('#scoreBoard')));
  await mmGo(page, 'cafedash'); await page.waitForTimeout(300);
  /* Nov 2026 (Uriah): a ministry's page opens on its first tab every time the app is opened; a tab chosen stays for the visit (31-today.js) */
  ok('… and the tab chosen is kept for this visit (not on the phone: the next open is Today again)', await page.evaluate(() => (JSON.parse(sessionStorage.getItem('gp-mm-tab') || '{}')['Community Service|Cafe']) === 'cafedash' && !localStorage.getItem('gp-mm-tab')));
  ok('nothing scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}
{
  const { ctx, page } = await open('kanha');
  await mmGo(page, 'setup'); await page.waitForTimeout(300);
  ok('the cafe’s leader has Set up: the checklists and shifts — no menu, no till (sales are on the POS)', !(await page.$('.cafeMenuRow')) && !!(await page.$('#cafeSetOpen')) && !!(await page.$('#cafeSetShifts')));
  await page.fill('#cafeSetShifts', 'Morning, Evening'); await page.click('#cafeSetSave'); await page.waitForTimeout(1200);
  ok('… and they save', /Evening/.test(JSON.stringify(mem['cafe:siemreap'] || {})));
  /* the quarter's goals: the cafe's leader sets them on the Dashboard */
  await mmGo(page, 'cafedash'); await page.waitForTimeout(400);
  await page.click('#cafeQgEdit'); await page.waitForTimeout(200);
  await page.fill('[data-cafeqg="Cups Sold"]', '2000'); await page.fill('[data-cafeqg="Gospel Conversations"]', '120'); await page.fill('[data-cafeqg="Salvations"]', '12'); await page.fill('[data-cafeqg="Events Hosted"]', '6'); await page.fill('[data-cafeqg="Weekly Income ($)"]', '9000');
  await page.click('#cafeQgSave'); await page.waitForTimeout(1200);
  const row = (mem.metricOverrides || []).find(r => r.dept === 'Community Service' && r.ministry === 'Cafe');
  ok('the leader sets the quarter’s goals — cups, gospel, salvations, events — and they are saved', row && row.qgoals && row.qgoals['Cups Sold'] === 2000 && row.qgoals['Events Hosted'] === 6, JSON.stringify(row && row.qgoals));
  ok('… income too', row && row.qgoals && row.qgoals['Weekly Income ($)'] === 9000);
  /* the scoreboard (Dec 2026, Andrew: "like a soccer scoreboard with home and away") */
  ok('the goals are a scoreboard: home (so far) against away (the goal), a match clock, one row a goal', !!(await page.$('#cafeScb .scbTeams')) && /\d+′|FT/.test(await page.$eval('#cafeScb .scbClock', e => e.textContent)) &&
    (await page.$$('#cafeGoals [data-cafegoal]')).length === 5 && /2,000/.test(await page.$eval('[data-cafegoal="Cups Sold"] .scbDig.away', e => e.textContent)) && /\$9,000/.test(await page.$eval('[data-cafegoal="Weekly Income ($)"] .scbDig.away', e => e.textContent)));
  ok('… each row says how many more to go', /more to go|Goal reached|Beat it|short|Kick-off/i.test(await page.$eval('[data-cafegoal="Cups Sold"] .scbLine', e => e.textContent)));
  await page.click('[data-scbrow="Cups Sold"]'); await page.waitForTimeout(250);
  ok('… a tap on a row opens its details, without a redraw', await page.$eval('[data-scbrow="Cups Sold"]', e => e.getAttribute('aria-expanded') === 'true' && !e.querySelector('.scbMore').hidden) && /week|quarter|No weeks/i.test(await page.$eval('[data-scbrow="Cups Sold"] .scbMore', e => e.textContent)));
  await page.screenshot({ path: OUT + '/cafe-dash-quarter.png', fullPage: true });
  await page.click('[data-cafeper="year"]'); await page.waitForTimeout(300);
  ok('Year: the year so far and a table of quarters', !!(await page.$('#cafeYear table')) && (await page.$$('#cafeYear thead th')).length === 6);
  ok('Year: a place for the till’s report for the year', !!(await page.$('#cafeTill #ctOpen')));
  await page.click('#ctOpen'); await page.waitForSelector('#ctSave');
  ok('… it starts with Ice, Hot and Blended to fill in', (await page.$$eval('[data-ctk$="|name"]', i => i.map(x => x.value).join())) === 'Ice,Hot,Blended');
  for (const [sel, v] of [['#ctCups', '1200'], ['#ctProfit', '2500.5'], ['[data-ctk="0|cups"]', '900'], ['[data-ctk="1|cups"]', '250'], ['[data-ctk="2|cups"]', '50'],
    ['#ctB_open', '2211.89'], ['#ctB_spentAba', '4211.79'], ['#ctB_spentCash', '1792.78'], ['#ctB_leftAba', '2054.29'], ['#ctB_leftCash', '335.27']]) { await page.fill(sel, v); await page.dispatchEvent(sel, 'input'); }
  await page.click('#ctSave'); await page.waitForSelector('#ctCupsN');
  ok('… saved: the cups, the profit and each kind with its share', (await page.$eval('#ctCupsN', e => e.textContent)) === '1,200' && /\$2,500\.50/.test(await page.$eval('#ctProfitN', e => e.textContent)) && /75%/.test(await page.$eval('[data-ctkind="Ice"]', e => e.innerText)));
  ok('… and the bank report: started with, spent (ABA and cash), left over (ABA and cash)', /\$2,211\.89/.test(await page.$eval('[data-ctbank="open"]', e => e.innerText)) && /\$6,004\.57/.test(await page.$eval('[data-ctbank="spent"]', e => e.innerText)) && /\$2,389\.56/.test(await page.$eval('[data-ctbank="left"]', e => e.innerText)) && /cash \$335\.27/.test(await page.$eval('[data-ctbank="left"]', e => e.innerText)));
  await page.screenshot({ path: OUT + '/cafe-year-report.png', fullPage: true });
  { const y0 = await page.evaluate(() => thisWeekYear()), yrs = await page.$$eval('[data-cafeyr]', b => b.map(x => Number(x.getAttribute('data-cafeyr'))));
    ok('a year at a time: from 2024 to next year, this year marked', yrs[0] === 2024 && yrs[yrs.length - 1] === y0 + 1 && !!(await page.$(`[data-cafeyr="${y0}"].blue`)), yrs.join());
    await page.click(`[data-cafeyr="${y0 + 1}"]`); await page.waitForTimeout(250);
    ok('next year: not started, its quarters show the goals to aim for', !!(await page.$('#cafeYrNext')) && /🎯/.test(await page.$eval('#cafeYear tbody', e => e.textContent)));
    await page.click('[data-cafeper="quarter"]'); await page.waitForTimeout(250);
    ok('… and its quarter’s scoreboard waits for kick-off, Q1 to Q4 all open', /Kick-off/i.test(await page.$eval('#cafeGoals', e => e.textContent)) && (await page.$$('[data-cafeq]:not([disabled])')).length === 4);
    ok('… until it has its own, next year uses this year’s goals, and says so', /2,000/.test(await page.$eval('[data-cafegoal="Cups Sold"] .scbDig.away', e => e.textContent)) && !!(await page.$('#cafeGoalsFrom')));
    await page.click('#cafeQgEdit'); await page.waitForTimeout(200);
    ok('… setting them says which year', new RegExp('Goals for ' + (y0 + 1)).test(await page.$eval('#cafeGoals', e => e.textContent)));
    await page.fill('[data-cafeqg="Cups Sold"]', '3000'); await page.click('#cafeQgSave'); await page.waitForTimeout(1200);
    { const rw = (mem.metricOverrides || []).find(r => r.dept === 'Community Service' && r.ministry === 'Cafe');
      ok('next year’s own goals are saved apart; this year’s stay', rw.qgoalsYr && rw.qgoalsYr[String(y0 + 1)]['Cups Sold'] === 3000 && rw.qgoals['Cups Sold'] === 2000, JSON.stringify(rw.qgoalsYr));
      ok('… and its scoreboard aims for them', /3,000/.test(await page.$eval('[data-cafegoal="Cups Sold"] .scbDig.away', e => e.textContent)) && !(await page.$('#cafeGoalsFrom'))); }
    await page.click(`[data-cafeyr="${y0}"]`); await page.waitForTimeout(250);
    ok('… this year’s scoreboard is as it was', /2,000/.test(await page.$eval('[data-cafegoal="Cups Sold"] .scbDig.away', e => e.textContent)));
    await page.click(`[data-cafeyr="${y0 - 1}"]`); await page.waitForFunction(() => !!document.querySelector('#cafeGoals'), null, { timeout: 8000 }).catch(() => {});
    ok('last year loads on its own and opens on its Q4, every quarter open', !!(await page.$('#cafeGoals')) && !!(await page.$('[data-cafeq="3"].blue')) && (await page.$$('[data-cafeq]:not([disabled])')).length === 4 && !(await page.$('#cafeYrNext')));
    await page.click(`[data-cafeyr="${y0}"]`); await page.waitForTimeout(250);
    await page.click('[data-cafeper="year"]'); await page.waitForTimeout(250); }
  await page.screenshot({ path: OUT + '/cafe-dash-year.png', fullPage: true });
  await page.click('.mmTabs [data-cafetab="today"]'); await page.waitForTimeout(300);
  await page.screenshot({ path: OUT + '/cafe-today.png', fullPage: true });
  ok('Today has a little scoreboard — the cups against their goal — which opens the Dashboard', !!(await page.$('#cafeGoalsLine.scbMini')) && /2,000/.test(await page.$eval('#cafeGoalsLine', e => e.textContent)));
  await page.click('#cafeGoalsLine'); await page.waitForTimeout(300);
  ok('… on its quarter', !!(await page.$('#cafeGoals')) && !!(await page.$('[data-cafeper="quarter"].on')));
  await ctx.close();
}
{
  const { ctx, page } = await open('vanna', { small: true, km: true });
  ok('in Khmer at 320px the cafe tool fits', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await ctx.close();
}
{
  const { ctx, page } = await open('kanha');
  await mmGo(page, 'setup'); await page.waitForTimeout(300);
  ok('Set up has no till choice (sales are on the POS)', !(await page.$('[data-cafetill]')));
  /* Friday: the week's cups sold and total income, typed once (Dec 2026, Andrew) */
  await mmGo(page, 'cafedash'); await page.waitForTimeout(300); await page.click('[data-cafeper="week"]'); await page.waitForTimeout(300);
  await page.fill('#cafeWkCups', '412'); await page.fill('#cafeWkIncome', '980.5'); await page.click('#cafeWkCupsSave'); await page.waitForTimeout(1200);
  ok('the week’s cups and income typed on Friday are the week’s Cups Sold and Weekly Income, and Profit follows', ent('Cafe', 'Cups Sold').value === 412 && ent('Cafe', 'Weekly Income ($)').value === 980.5 &&
    ent('Cafe', 'Weekly Profit ($)').value === Math.round((980.5 - ent('Cafe', 'Weekly Expenses ($)').value) * 100) / 100 && /Saved/.test(await page.$eval('#cafeCups', e => e.innerText)), JSON.stringify([ent('Cafe', 'Cups Sold'), ent('Cafe', 'Weekly Income ($)')]));
  ok('… and with goals set, GOAL! pops up — the scoreboard counting up, and how many more to go', !!(await page.$('#scbPop')) && /GOAL|beat the goal/i.test(await page.$eval('#scbPop .scbGoalWord', e => e.textContent)) &&
    /412/.test(await page.$eval('#scbPop [data-scbhome="Cups Sold"]', e => e.textContent)) && /more to go|Beat it|reached/i.test(await page.$eval('#scbPop [data-scbrow="Cups Sold"] .scbLine', e => e.textContent)) && /☕ \+\d+/.test(await page.$eval('#scbPop .scbPopSub', e => e.textContent)));
  await page.screenshot({ path: OUT + '/cafe-goal.png' });
  await page.click('#scbPopDone'); await page.waitForTimeout(200);
  ok('… and Let’s go! closes it', !(await page.$('#scbPop')));
  await page.screenshot({ path: OUT + '/cafe-hangpopok.png', fullPage: true });
  await ctx.close();
}
{
  const { ctx, page } = await open('cd', { lw: 'base' });
  ok('a Director’s Overview: the departments’ pulse and who leads what', !!(await page.$('#leadBase')) && (await page.$$('.pulseCard')).length >= 3 && /Clear leaders/.test(await txt(page)));
  ok('Clear leaders is one folded line, with its count', !(await page.$eval('#lbLeaders', d => d.open)) && /Clear leaders\s*1 \/ \d+/.test(await page.$eval('#lbLeaders > summary', e => e.innerText)));
  await page.click('#lbLeaders > summary'); await page.waitForTimeout(150);
  ok('… with the ministries that have no leader yet', (await page.$$('.lbDeptLine')).length >= 3 && /\b1 \/ \d+/.test(await page.$eval('.lbBig', e => e.innerText)));
  ok('… and the money ahead, a tile that opens the Finances tab (no leadership code any more)', !!(await page.$('.mmTile[data-lwtab="money"]')) && !(await page.$('#lmUnlock')) && !(await page.$('.lmTable')));
  await page.click('.mmTabs [data-lwtab="board"]'); await page.waitForTimeout(800); await page.click('[data-leadtab="tues"]'); await page.waitForTimeout(800);
  ok('the Meeting tab’s "Who leads each week" opens the next eight', (await page.$$('.leadTue')).length === 8 && await page.evaluate(() => S.lwTab === 'board' && S.leadTab === 'tues'));
  await page.click('.leadTue [data-ltopen]'); await page.waitForTimeout(300);
  await page.waitForFunction(() => !!S.lead && !S.leadLoading, null, { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(500);
  const facOpts = await page.$$eval('[data-ltwho="facilitator"] option', o => o.map(x => x.textContent));
  ok('facilitator and translator: this campus\'s leadership team only (and Someone else…)', JSON.stringify(facOpts) === JSON.stringify(['—', 'Sophea Meas', 'Uriah Lyford', 'Someone else…']), JSON.stringify(facOpts));
  await page.selectOption('[data-ltwho="facilitator"]', 'st5'); await page.waitForTimeout(200);
  await page.selectOption('[data-ltwho="translator"]', '__other'); await page.waitForTimeout(200);
  await page.fill('[data-ltname="translator"]', 'Pastor Sokha');
  await page.fill('[data-tuesnew="topics"]', 'Outreach week'); await page.press('[data-tuesnew="topics"]', 'Enter'); await page.waitForTimeout(200);
  await page.fill('[data-tuesnew="topics"]', 'Prayer for the DTS');
  await page.fill('[data-tuesnew="announcements"]', 'Water off Thursday morning');
  await page.click('#ltSave'); await page.waitForTimeout(1200);
  const first = await page.$eval('.leadTue', e => e.innerText);
  ok('a facilitator, a guest translator, the topics and an announcement, saved', /Sophea Meas/.test(first) && /Pastor Sokha/.test(first) && /Outreach week/.test(first) && /Prayer for the DTS/.test(first) && /Water off Thursday morning/.test(first), first.replace(/\n/g, ' | '));
  ok('… on this campus\'s board for the whole leadership team', (mem['leadBoard:siemreap'].tues || []).length === 1 && mem['leadBoard:siemreap'].tues[0].announcements[0] === 'Water off Thursday morning' && !mem['leadBoard:poipet']);
  await page.click('.leadTue [data-ltopen]'); await page.waitForTimeout(300);
  await page.fill('[data-tuesline="topics"][data-i="0"]', 'Outreach week — who is going');
  await page.click('[data-tueslinedel="topics"][data-i="1"]'); await page.waitForTimeout(200);
  await page.click('#ltSave'); await page.waitForTimeout(1200);
  ok('a topic can be edited in place, and removed', JSON.stringify(mem['leadBoard:siemreap'].tues[0].topics) === JSON.stringify(['Outreach week — who is going']));
  const api = (fn, args) => page.evaluate(([fn, args]) => new Promise(r => run(fn, args, r, () => r(null))), [fn, args]);
  const tue2 = await page.evaluate(() => leadTuesdays_(2)[1]);
  const r = await api('saveLeadTuesday', ['cd', '1234', { date: tue2, facilitator: { id: 'st2' }, translator: { id: 'st6' }, topics: ['x'] }]);
  const r2 = r && r.tues.find(x => x.date === tue2);
  ok('the server won\'t take someone off the leadership team, or from another campus', r && r.ok && r2 && !r2.facilitator && !r2.translator, JSON.stringify(r && r.tues));
  await page.evaluate(() => { S.lead = null; render(); }); await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: OUT + '/lead-tues.png', fullPage: true });
  await page.click('[data-lwtab="base"]'); await page.waitForTimeout(600);
  ok('the Overview shows who is facilitating and translating', /Facilitating\s*Sophea Meas/.test(await txt(page)) && /Translating\s*Pastor Sokha/.test(await txt(page)) && /Water off Thursday morning/.test(await txt(page)));
  ok('nothing scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}
{
  /* a leader's Finances tab is the finance tool's Dashboard (public/finance.html, read-only for them —
     tests/test-fin2-page.mjs drives the page itself) */
  const { ctx, page } = await open('cd', { lw: 'money' });
  ok('a leader’s Finances tab shows the finance tool’s Dashboard', /finance\.html\?embed=1&view=dash/.test(await page.$eval('#fin2Frame', e => e.getAttribute('src'))));
  await page.click('[data-lwtab="base"]'); await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: OUT + '/lead-overview.png', fullPage: true });
  ok('nothing scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}
{
  const { ctx, page } = await open('cd', { lw: 'base', small: true, km: true });
  ok('in Khmer at 320px the Overview fits', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await page.click('[data-lwtab="board"]'); await page.waitForTimeout(500);
  await page.click('[data-leadtab="tues"]'); await page.waitForTimeout(500);
  await page.click('.leadTue [data-ltopen]'); await page.waitForTimeout(300);
  ok('… and so do the Tuesdays', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
