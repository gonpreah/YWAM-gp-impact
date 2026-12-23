/* Kitchen Finance on Culinary's My Ministry (teams/32-kitchen.js), against the real api.js.
   The tab sits between Today and Our tools; the week opens on this week and the picker moves between weeks; the
   people make the budget; the include-in-budget ticks (off to start with) count the cook's pay and foreigner food;
   five parts (Dec 2026): Overview, Budget (same every day or by the day), Expenses (grocery bills logged with an invoice
   tick, other, foreigner food, a settled advance's spends), Advances (from the finance tool's Kitchen fund) and Stats; nobody else sees the tab; Khmer and a 320px phone don't break it. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo, mmMap } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('kitchen-fin-ui');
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
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st_c', name: 'Cora Cook', username: 'cora', email: 'c@e.com', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'st_l', name: 'Lee Leader', username: 'lee', email: 'l@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'st_o', name: 'Oli Other', username: 'oli', email: 'o@e.com', dept: 'Community Service', ministry: 'Cafe' }),
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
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
  page.on('pageerror', e => errors.push(user + ' PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push(user + ' CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}

async function toCulinary(page, key) {
  await page.evaluate(k => { S.view = 'ministry'; S.mmBrowseDept = 'Skills Training'; S.mmBrowseMinistry = 'Culinary'; S.mmTab = k || 'ministry'; S.mmTabTouched = !!k; render(); window.scrollTo(0, 0); }, key || '');
  await page.waitForTimeout(900);
}
const txt = async (page, sel) => ((await page.innerText(sel)) || '').replace(/\s+/g, ' ').trim();

console.log('=== the tab ===');
let { ctx, page } = await open('cora');
await toCulinary(page);
const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.getAttribute('data-mmtab') || x.textContent.trim()));
ok('Culinary’s tabs: Today, then Kitchen Finance, By month (Dec 2026), then Our tools', tabs[1] === 'kfin' && tabs[2] === 'mbook' && tabs.indexOf('mmtools') === 3, tabs.join(','));
ok('it opens on Today as before', await page.$eval('.mmTabs .gtTab.on', b => b.getAttribute('data-mmtab')) !== 'kfin');
await page.click('.mmTabs [data-mmtab="kfin"]');
await page.waitForSelector('#kfPane', { timeout: 8000 });
const thisWk = await page.inputValue('#kfWeekSel');
ok('it opens on this week', thisWk === await page.evaluate(() => S.kf.data.thisWeek) && !(await page.$('#kfThisWeek')));
ok('Schedule is not a tab of its own on Our tools any more than before (Kitchen Finance is not a tool)', !(await page.$('.mmTool[data-mmtab="kfin"]')));

console.log('=== the five parts ===');
const subs = await page.$$eval('#kfSubs [data-kfsub]', b => b.map(x => x.getAttribute('data-kfsub')));
ok('Overview · Budget · Expenses · Advances · Stats, opening on the Overview', subs.join(',') === 'over,bud,exp,adv,stats' && await page.$eval('#kfSubs .on', b => b.getAttribute('data-kfsub')) === 'over', subs.join(','));
ok('the Overview: this week’s hero, four tiles, where it went and the last 6 weeks', !!(await page.$('#kfSum')) && (await page.$$('#kfTiles .kfTile')).length === 4 && !!(await page.$('#kfLast6')));
const sub = async (k) => { await page.click('[data-kfsub="' + k + '"]'); await page.waitForTimeout(250); };

console.log('=== people → budget ===');
await sub('bud');
await page.fill('#kfH_b', '60'); await page.fill('#kfH_l', '60'); await page.fill('#kfH_d', '60');
ok('60 at every meal is $810 a week', (await txt(page, '#kfBudget .kfBig')) === '$810', await txt(page, '#kfBudget .kfBig'));
await page.click('[data-kfstep="d|1"]');
ok('one more at dinner adds $6 (six dinners)', (await txt(page, '#kfBudget .kfBig')) === '$816');
await page.waitForTimeout(1200);
ok('the people are saved', mem['kitchenFin:siemreap'] && Object.values(mem['kitchenFin:siemreap'].weeks)[0].heads.d === 61);
await page.click('[data-kfbyday="1"]'); await page.waitForTimeout(300);
ok('Change by the day: a grid with a dash where a meal isn’t cooked', (await page.$$('[data-kfcell]')).length === 16 && (await page.$$('.kfGrid .kfOff')).length >= 5);
await page.fill('[data-kfcell="5|d"]', '31');
ok('Saturday dinner at 31 takes $30 off', (await txt(page, '#kfBudget .kfBig')) === '$786', await txt(page, '#kfBudget .kfBig'));
await page.click('#kfFillSame'); await page.waitForTimeout(200);
ok('Fill every day with the usual numbers puts it back', (await txt(page, '#kfBudget .kfBig')) === '$816');
await page.click('[data-kfbyday="0"]'); await page.waitForTimeout(1200);
ok('both ticks are off to start with', !(await page.isChecked('[data-kfinc="cook"]')) && !(await page.isChecked('[data-kfinc="ff"]')));
ok('the cook’s pay is one line, folded', !(await page.$eval('#kfCook', d => d.open)) && /Cook’s pay/.test(await txt(page, '#kfCook summary')));
await page.check('[data-kfinc="cook"]'); await page.waitForTimeout(800);
const cook = await page.evaluate(() => S.kf.data.cook.total);
await sub('over');
ok('ticking cook’s pay counts its share of the week', cook > 30 && cook < 47 && (await txt(page, '#kfSum')).includes('Spent $' + cook), cook);
await sub('bud'); await page.uncheck('[data-kfinc="cook"]'); await page.waitForTimeout(800);

console.log('=== expenses ===');
await sub('exp');
await page.click('[data-kfopen="bill"]'); await page.fill('#kfBillV', 'Example Grocer'); await page.fill('#kfBillA', '498.20'); await page.uncheck('#kfBillI'); await page.click('#kfBillF button[type=submit]'); await page.waitForTimeout(800);
ok('a grocery bill is logged, with no “paid” state', /Example Grocer/.test(await txt(page, '#kfBills')) && !/paid/i.test(await txt(page, '#kfBills')));
ok('without its invoice it counts as missing', /Receipts missing 1/.test(await txt(page, '#kfSpend .kfTiles')), await txt(page, '#kfSpend .kfTiles'));
await page.check('[data-kftick^="bills|"]'); await page.waitForTimeout(800);
ok('ticking the invoice box clears it', /Receipts missing 0/.test(await txt(page, '#kfSpend .kfTiles')));
await page.click('[data-kfopen="bill"]'); await page.fill('#kfBillA', '20'); await page.click('#kfBillF button[type=submit]'); await page.waitForTimeout(800);
ok('a second bill in the same week is fine', (await page.$$('#kfBills .kfRow')).length === 2);
await page.click('#kfBills .kfRow:last-of-type [data-kfdel]'); await page.click('#kfBills .kfRow:last-of-type [data-kfdel]'); await page.waitForTimeout(800);
ok('a bill can be deleted', (await page.$$('#kfBills .kfRow')).length === 1 && /Example Grocer/.test(await txt(page, '#kfBills')));
await page.click('[data-kfopen="other"]'); await page.click('[data-kfcat="other|transport"]'); await page.fill('#kfOtherA', '12.50'); await page.fill('#kfOtherW', 'Paid by the office'); await page.click('#kfOtherF button[type=submit]'); await page.waitForTimeout(800);
ok('other expenses count', /Spent this week \$510\.70/.test(await txt(page, '#kfSpend .kfTiles')), await txt(page, '#kfSpend .kfTiles'));
await page.click('[data-kfopen="ff"]'); await page.fill('#kfFfA', '20'); await page.fill('#kfFfM', 'Cheese'); await page.click('#kfFfF button[type=submit]');
ok('foreigner food needs who bought it', /who bought it/.test(await txt(page, '#kfFfF')));
await page.fill('#kfFfW', 'Anna'); await page.click('#kfFfF button[type=submit]'); await page.waitForTimeout(800);
ok('foreigner food is listed', /bought by Anna/.test(await txt(page, '#kfFf')));
const spent1 = await page.evaluate(() => kfTotals_(S.kf.data).spent);
ok('and not counted until its tick is on', Math.abs(spent1 - (await page.evaluate(() => kfSum_(S.kf.data.rec.bills) + kfSum_(S.kf.data.rec.other)))) < 0.01, spent1);
ok('the kitchen can’t give itself an advance (only the finance tool can)', !(await page.$('#kfGiveF')));

console.log('=== advances from the finance tool ===');
await sub('adv');
ok('no advance yet says where they come from', /finance tool/.test(await txt(page, '#kfNoAdv')));
const today = await page.evaluate(() => (new Date(Date.now() + 7 * 3600000)).toISOString().slice(0, 10));
mem['fin2:siemreap'] = { rev: 3, state: { advances: [
  { id: 'adv1', who: 'Cora Cook', date: today, fund: 'adm|Kitchen', bank: 'acct|cash', amt: 100, memo: 'Market this week', settled: null },
  { id: 'advD', who: 'Someone', date: today, fund: 'min|DTS', amt: 300, settled: null } ] } };
await page.evaluate(() => { S.kf.data = null; render(); }); await page.waitForSelector('[data-kfadv="adv1"]', { timeout: 8000 });
ok('the office’s Kitchen-fund advance shows by itself (not the DTS one)', (await page.$$('[data-kfadv]')).length === 1 && /From the finance tool/.test(await txt(page, '[data-kfadv="adv1"]')) && /Advances · 1/.test(await txt(page, '#kfSubs')));
ok('it is a cash advance, under Cash advances', /\$100 cash advance/.test(await txt(page, '[data-kfadv="adv1"] h3')) && !!(await page.$('[data-kfadvgroup="cash"]')) && !(await page.$('[data-kfadvgroup="aba"]')));
mem['fin2:siemreap'].state.advances.push({ id: 'advA', kind: 'aba', to: 'Kitchen joint ABA', who: 'Cora Cook', date: today, fund: 'adm|Kitchen', amt: 300, memo: 'To the joint ABA', settled: null });
await page.evaluate(() => { S.kf.data = null; render(); }); await page.waitForSelector('[data-kfadv="advA"]', { timeout: 8000 });
ok('an ABA advance sits apart, under ABA advances, naming the joint ABA', !!(await page.$('[data-kfadvgroup="aba"] ~ [data-kfadv="advA"]')) && /\$300 ABA advance/.test(await txt(page, '[data-kfadv="advA"] h3')) && /sent to Kitchen joint ABA/.test(await txt(page, '[data-kfadv="advA"]')) && /joint ABA until they settle/.test(await txt(page, '[data-kfadv="advA"]')));
mem['fin2:siemreap'].state.advances = mem['fin2:siemreap'].state.advances.filter(x => x.id !== 'advA');
await page.evaluate(() => { S.kf.data = null; render(); }); await page.waitForSelector('[data-kfadv="adv1"]', { timeout: 8000 });
await page.click('[data-kfopen="adv:adv1"]'); await page.click('[data-kfcat="sp|water"]'); await page.fill('#kfSpA_adv1', '21'); await page.fill('#kfSpM_adv1', 'Drinking water'); await page.uncheck('#kfSpR_adv1');
await page.click('[data-kfspf="adv1"] button[type=submit]'); await page.waitForTimeout(800);
ok('a spend from it: $100 advanced, $21 spent, $79 left over', /Advanced \$100 Spent \$21 Left over \$79/.test(await txt(page, '[data-kfadv="adv1"] .kfSum3')), await txt(page, '[data-kfadv="adv1"] .kfSum3'));
ok('without a receipt it says so', /without a receipt/.test(await txt(page, '[data-kfadv="adv1"]')));
await page.check('[data-kfsprec="adv1|' + mem['kitchenFin:siemreap'].advSpends.adv1.spends[0].id + '"]'); await page.waitForTimeout(800);
ok('ticking the receipt saves', mem['kitchenFin:siemreap'].advSpends.adv1.spends[0].rec === true);
{ const sid = mem['kitchenFin:siemreap'].advSpends.adv1.spends[0].id;
  await page.click('[data-kfspedit="adv1|' + sid + '"]');
  ok('Edit opens the form filled in, on that spend', await page.$eval('#kfSpA_adv1', i => i.value) === '21' && await page.$eval('#kfSpM_adv1', i => i.value) === 'Drinking water' && !!(await page.$('[data-kfspf="adv1"][data-spid="' + sid + '"]')));
  await page.fill('#kfSpA_adv1', '121'); await page.click('[data-kfspf="adv1"] button[type=submit]'); await page.waitForTimeout(800);
  const e = mem['kitchenFin:siemreap'].advSpends.adv1.spends;
  ok('saved in place: still one spend, now $121', e.length === 1 && e[0].amt === 121);
  ok('over the advance is allowed and said kindly', /Over \$21/.test(await txt(page, '[data-kfadv="adv1"] .kfSum3')) && /That’s fine/.test(await txt(page, '[data-kfadv="adv1"]')));
  await page.click('[data-kfspedit="adv1|' + sid + '"]'); await page.fill('#kfSpA_adv1', '21'); await page.click('[data-kfspf="adv1"] button[type=submit]'); await page.waitForTimeout(800);
  ok('and changed back', mem['kitchenFin:siemreap'].advSpends.adv1.spends[0].amt === 21); }
await sub('exp');
ok('an open advance isn’t in Expenses yet', !(await page.$('#kfFromAdv')));
mem['fin2:siemreap'].state.advances[0].settled = { date: today, spent: 21, returned: 79 };
await page.evaluate(() => { S.kf.data = null; render(); }); await page.waitForSelector('#kfFromAdv', { timeout: 8000 });
ok('settled in the finance tool: its spends count in Expenses', /Drinking water/.test(await txt(page, '#kfFromAdv')) && Math.abs(await page.evaluate(() => kfTotals_(S.kf.data).spent) - (spent1 + 21)) < 0.01);
await sub('adv');
ok('and the advance is folded under Settled', !(await page.$('[data-kfadv]')) && /Settled \(1\)/.test(await txt(page, '#kfAdvDone')));

console.log('=== stats ===');
await sub('stats');
ok('Stats opens on this month, with no week picker', !!(await page.$('#kfStats')) && !(await page.$('#kfWeekSel')) && await page.$eval('[data-kfstp].on', b => b.getAttribute('data-kfstp')) === 'month');
ok('hero, four tiles, the chart and where it went', !!(await page.$('#kfStHero')) && (await page.$$('#kfStTiles .kfTile')).length === 4 && !!(await page.$('#kfStChart')) && !!(await page.$('#kfStWhere')));
await page.click('[data-kfstp="year"]'); await page.waitForTimeout(250);
ok('the year shows month by month', /Month by month/.test(await txt(page, '#kfStats')));
await page.click('[data-kfsti="-1"]'); await page.waitForTimeout(250);
ok('a year with nothing in it says so', !!(await page.$('#kfStNone')));
await page.click('[data-kfstp="custom"]'); await page.waitForTimeout(250);
await page.fill('#kfStFrom', '2030-01-10'); await page.dispatchEvent('#kfStFrom', 'change'); await page.waitForTimeout(250);
ok('Custom: a start after the end says so', /start is after the end/.test(await txt(page, '#kfStNote')));
await sub('over');
await sub('bud'); ok('Budget says who is on campus each day, folded; it stays after a save', !!(await page.$('#kfHere')) && !(await page.$('#kfHere[open]')) && /people now|On campus each day/.test(await page.$eval('#kfHere', (e) => e.textContent)));
await page.click('#kfHere summary'); await page.waitForTimeout(150); if (process.env.KF_SHOTS) await page.screenshot({ path: process.env.KF_SHOTS + '/here.png' });
if (process.env.KF_SHOTS) for (const k of ['over', 'bud', 'exp', 'adv', 'stats']) { await sub(k); if (k === 'stats') { await page.click('[data-kfstp="month"]'); await page.waitForTimeout(200); }
  await page.screenshot({ path: process.env.KF_SHOTS + '/' + k + '.png', fullPage: true }); }
await sub('over');

console.log('=== weeks ===');
const opts = await page.$$eval('#kfWeekSel option', o => o.map(x => x.value));
await page.selectOption('#kfWeekSel', opts[3]); await page.waitForTimeout(900);
ok('another week: its own page, and a way back to this week', (await page.inputValue('#kfWeekSel')) === opts[3] && !!(await page.$('#kfThisWeek')) && /Spent \$0 /.test(await txt(page, '#kfSum')));
await page.click('#kfThisWeek'); await page.waitForTimeout(900);
ok('back to this week', (await page.inputValue('#kfWeekSel')) === thisWk);
/* an advance added or settled in the finance tool shows when you come back: leaving the ministry drops the kept answer */
await page.evaluate(() => { S.kf.data._old = 1; });
await page.click('nav.bottom [data-tab="week"]'); await page.waitForTimeout(400);
await toCulinary(page, 'kfin'); await page.waitForSelector('#kfPane'); await page.waitForTimeout(600);
ok('coming back to Kitchen Finance asks again (not the copy from before)', await page.evaluate(() => !!(S.kf.data && !S.kf.data._old)));
ok('… on the week that was picked', (await page.inputValue('#kfWeekSel')) === thisWk);
await ctx.close();

console.log('=== nobody else; Khmer; a small phone ===');
({ ctx, page } = await open('oli'));
const oliTabs = await page.evaluate(() => mmTabsFor_({ dept: 'Community Service', min: 'Cafe' }, true, '').map(x => x[0]));
ok('another ministry has no Kitchen Finance', oliTabs.indexOf('kfin') === -1);
ok('and the server refuses it', (await page.evaluate(() => new Promise(r => run('getKitchenFin', [S.auth.user, S.auth.pin, ''], r, () => r(null))))).err === 'not_authorized');
await ctx.close();
({ ctx, page } = await open('cora', { km: true, small: true }));
await toCulinary(page, 'kfin'); await page.waitForSelector('#kfPane');
ok('in Khmer the tab and the parts are Khmer', /[ក-៿]/.test(await txt(page, '.mmTabs [data-mmtab="kfin"]')) && /[ក-៿]/.test(await txt(page, '#kfSubs')));
for (const k of ['bud', 'exp', 'adv', 'stats', 'over']) { await page.click('[data-kfsub="' + k + '"]'); await page.waitForTimeout(250);
  ok('320px, Khmer, ' + k + ': no sideways slide', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth)); }
ok('a 320px phone doesn’t slide sideways', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth));
if (process.env.KF_SHOTS) await page.screenshot({ path: process.env.KF_SHOTS + '/km320.png', fullPage: true });
await ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
