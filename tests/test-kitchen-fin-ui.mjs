/* Kitchen Finance on Culinary's My Ministry (teams/32-kitchen.js), against the real api.js.
   The tab sits between Today and Our tools; the week opens on this week and the picker moves between weeks; the
   people make the budget; the include-in-budget ticks (off to start with) count the cook's pay and foreigner food;
   a grocery bill, the cash advance from given (the office) to handed in (the kitchen) to checked (the office), other
   expenses and foreigner food; nobody else sees the tab; Khmer and a 320px phone don't break it. Names are made up. */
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

console.log('=== people → budget ===');
await page.fill('#kfH_b', '60'); await page.fill('#kfH_l', '60'); await page.fill('#kfH_d', '60');
ok('60 at every meal is $810 a week', (await txt(page, '#kfBudget .kfBig')) === '$810', await txt(page, '#kfBudget .kfBig'));
await page.click('[data-kfstep="d|1"]');
ok('one more at dinner adds $6 (six dinners)', (await txt(page, '#kfBudget .kfBig')) === '$816');
await page.waitForTimeout(1200);
ok('the people are saved', mem['kitchenFin:siemreap'] && Object.values(mem['kitchenFin:siemreap'].weeks)[0].heads.d === 61);

console.log('=== spending ===');
ok('both ticks are off to start with', !(await page.isChecked('[data-kfinc="cook"]')) && !(await page.isChecked('[data-kfinc="ff"]')));
ok('the cook’s pay is one line, folded', !(await page.$eval('#kfCook', d => d.open)) && /Cook’s pay/.test(await txt(page, '#kfCook summary')));
ok('nothing spent yet', /Spent \$0 /.test(await txt(page, '#kfSum')), await txt(page, '#kfSum'));
await page.check('[data-kfinc="cook"]'); await page.waitForTimeout(800);
const cook = await page.evaluate(() => S.kf.data.cook.total);
ok('ticking cook’s pay counts its share of the week', cook > 30 && cook < 47 && (await txt(page, '#kfSum')).includes('Spent $' + cook), cook);
await page.uncheck('[data-kfinc="cook"]'); await page.waitForTimeout(800);
await page.click('[data-kfopen="bill"]'); await page.fill('#kfBillV', 'Example Grocer'); await page.fill('#kfBillA', '498.20'); await page.click('#kfBillF button[type=submit]'); await page.waitForTimeout(800);
ok('a grocery bill counts', /Spent \$498\.20/.test(await txt(page, '#kfSum')) && /Example Grocer/.test(await txt(page, '#kfBills')));
ok('the kitchen can’t give itself an advance', !(await page.$('#kfGiveF')));
await ctx.close();

({ ctx, page } = await open('lee'));
await toCulinary(page, 'kfin'); await page.waitForSelector('#kfPane');
await page.fill('#kfGiveA', '100'); await page.click('#kfGiveF button[type=submit]'); await page.waitForTimeout(800);
ok('the office gives the advance', /Kitchen has it/.test(await txt(page, '#kfAdv')));
await ctx.close();

({ ctx, page } = await open('cora'));
await toCulinary(page, 'kfin'); await page.waitForSelector('#kfPane');
await page.click('[data-kfcat="adv|water"]'); await page.fill('#kfAdvA', '21'); await page.fill('#kfAdvM', 'Drinking water'); await page.click('#kfAdvF button[type=submit]'); await page.waitForTimeout(800);
ok('an expense from the advance: $100 given, $21 spent, $79 left', /\$100 given \$21 spent \$79 left/.test(await txt(page, '.kfAdvLine')), await txt(page, '.kfAdvLine'));
await page.fill('#kfAdvA', ''); await page.click('#kfAdvF button[type=submit]');
ok('an empty amount says so, in the form', /amount above zero/.test(await txt(page, '#kfAdvF')));
await page.click('[data-kfopen="other"]'); await page.click('[data-kfcat="other|transport"]'); await page.fill('#kfOtherA', '12.50'); await page.fill('#kfOtherW', 'Paid by the office'); await page.click('#kfOtherF button[type=submit]'); await page.waitForTimeout(800);
ok('other expenses count towards the budget', /Spent \$531\.70/.test(await txt(page, '#kfSum')), await txt(page, '#kfSum'));
await page.click('[data-kfopen="ff"]'); await page.fill('#kfFfA', '20'); await page.fill('#kfFfM', 'Cheese'); await page.click('#kfFfF button[type=submit]');
ok('foreigner food needs who bought it', /who bought it/.test(await txt(page, '#kfFfF')));
await page.fill('#kfFfW', 'Anna'); await page.click('#kfFfF button[type=submit]'); await page.waitForTimeout(800);
ok('foreigner food is listed, not counted', /bought by Anna/.test(await txt(page, '#kfFf')) && /Spent \$531\.70/.test(await txt(page, '#kfSum')));
await page.check('[data-kfinc="ff"]'); await page.waitForTimeout(800);
ok('until its tick is on', /Spent \$551\.70/.test(await txt(page, '#kfSum')));
await page.fill('#kfHandB', '79'); await page.click('#kfHandF button[type=submit]'); await page.waitForTimeout(800);
ok('receipts handed in; it waits for the office', /Receipts handed in/.test(await txt(page, '#kfAdv')) && !(await page.$('#kfCheck')));

console.log('=== weeks ===');
const opts = await page.$$eval('#kfWeekSel option', o => o.map(x => x.value));
await page.selectOption('#kfWeekSel', opts[3]); await page.waitForTimeout(900);
ok('another week: its own page, and a way back to this week', (await page.inputValue('#kfWeekSel')) === opts[3] && !!(await page.$('#kfThisWeek')) && /Spent \$0 /.test(await txt(page, '#kfSum')));
await page.click('#kfThisWeek'); await page.waitForTimeout(900);
ok('back to this week', (await page.inputValue('#kfWeekSel')) === thisWk);
await ctx.close();

({ ctx, page } = await open('lee'));
await toCulinary(page, 'kfin'); await page.waitForSelector('#kfPane');
await page.click('#kfCheck'); await page.waitForTimeout(800);
ok('the office checks it', /Checked ✓/.test(await txt(page, '#kfAdv')));
await page.click('[data-kfpaid]'); await page.waitForTimeout(800);
ok('and marks the bill paid', /✓ Paid/.test(await txt(page, '#kfBills')));
await ctx.close();

console.log('=== nobody else; Khmer; a small phone ===');
({ ctx, page } = await open('oli'));
const oliTabs = await page.evaluate(() => mmTabsFor_({ dept: 'Community Service', min: 'Cafe' }, true, '').map(x => x[0]));
ok('another ministry has no Kitchen Finance', oliTabs.indexOf('kfin') === -1);
ok('and the server refuses it', (await page.evaluate(() => new Promise(r => run('getKitchenFin', [S.auth.user, S.auth.pin, ''], r, () => r(null))))).err === 'not_authorized');
await ctx.close();
({ ctx, page } = await open('cora', { km: true, small: true }));
await toCulinary(page, 'kfin'); await page.waitForSelector('#kfPane');
ok('in Khmer the tab and headings are Khmer', /[ក-៿]/.test(await txt(page, '.mmTabs [data-mmtab="kfin"]')) && /[ក-៿]/.test(await txt(page, '#kfSpend h3')));
await page.click('#kfCook summary');
ok('a 320px phone doesn’t slide sideways', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth));
if (process.env.KF_SHOTS) await page.screenshot({ path: process.env.KF_SHOTS + '/km320.png', fullPage: true });
await ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
