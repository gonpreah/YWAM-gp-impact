/* YDC's finances on YDC's My Ministry (teams/53-ydcfin.js), against the real api.js (Dec 2026).
   The Finance tab after Today; Month | Quarter; five parts — Overview (came in less spent, students paid / not paid, YDC's
   funds), Income (the term's students, fees for one, two or three months), Expenses (paid by the base, receipt ticks),
   Advances (the finance tool's YDC fund) and Transfers (storing funds, the term's rent); nobody else sees the tab; Khmer
   and a 320px phone don't break it. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('ydc-fin-ui');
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
  mk({ id: 'st_y', name: 'Yen Teacher', username: 'yen', email: 'y@e.com', dept: 'Youth Education', ministry: 'YDC' }),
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
async function toYdc(page, key) {
  await page.evaluate(k => { S.view = 'ministry'; S.mmBrowseDept = 'Youth Education'; S.mmBrowseMinistry = 'YDC'; S.mmTab = k || 'ministry'; S.mmTabTouched = !!k; render(); window.scrollTo(0, 0); }, key || '');
  await page.waitForTimeout(900);
}
const txt = async (page, sel) => ((await page.innerText(sel)) || '').replace(/\s+/g, ' ').trim();
const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10), M = today.slice(0, 7);
const Q = today.slice(0, 4) + '-Q' + (Math.floor((Number(M.slice(5, 7)) - 1) / 3) + 1);
mem['fin2:siemreap'] = { rev: 1, state: { advances: [
  { id: 'ya1', kind: 'cash', who: 'Yen Teacher', date: today, fund: 'min|YDC', amt: 100, memo: 'Christmas party', settled: null } ] } };

console.log('=== the tab ===');
let { ctx, page } = await open('yen');
await toYdc(page);
const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.getAttribute('data-mmtab') || x.textContent.trim()));
ok('YDC’s tabs (classroom tracking live): Finance is under Our tools, last', tabs.indexOf('yfin') === -1 && tabs.indexOf('mmtools') > -1, tabs.join(','));
await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForSelector('#mmTools');
await page.click('#mmTools [data-mmtab="yfin"]');
await page.waitForSelector('#yfPane', { timeout: 8000 });
const subs = await page.$$eval('#yfSubs [data-yfsub]', b => b.map(x => x.getAttribute('data-yfsub')));
ok('Overview · Income · Expenses · Advances · Transfers', subs.join(',') === 'over,inc,exp,adv,xfer', subs.join(','));
ok('it opens on this month, with Month | Quarter', /this month/.test(await txt(page, '#yfPeriod')) && !!(await page.$('[data-yfview="quarter"]')));
ok('no students set yet: it says where to set them', !!(await page.$('#yfStuNone')));
const sub = async (k) => { await page.click('[data-yfsub="' + k + '"]'); await page.waitForTimeout(300); };

console.log('=== income ===');
await sub('inc');
await page.fill('#yfStuN', '40'); await page.dispatchEvent('#yfStuN', 'change'); await page.waitForTimeout(800);
ok('the term’s students are saved', mem['ydcFin:siemreap'] && mem['ydcFin:siemreap'].students[Q] === 40);
await page.click('#yfIncOpen');
await page.fill('#yfIncN', '30'); await page.fill('#yfIncA', '360');
ok('it says what each paid a month', /\$12 a student a month/.test(await txt(page, '#yfIncEach')), await txt(page, '#yfIncEach'));
await page.click('[data-yfinto="cash"]');
await page.click('#yfIncF button[type=submit]'); await page.waitForTimeout(900);
const inc = mem['ydcFin:siemreap'].income[0];
ok('fees logged: 30 students, this month, into YDC Cash', inc && inc.n === 30 && inc.months === 1 && inc.into === 'cash' && inc.m === M, JSON.stringify(inc));
ok('the students card: 30 paid, 10 not', /30 Paid/.test(await txt(page, '#yfStu')) && /10 Not paid yet/.test(await txt(page, '#yfStu')), await txt(page, '#yfStu'));

console.log('=== expenses ===');
await sub('exp');
await page.click('#yfExpOpen'); await page.click('[data-yfcat="exp|print"]'); await page.fill('#yfExpA', '40'); await page.fill('#yfExpM', 'Worksheets'); await page.uncheck('#yfExpR');
await page.click('#yfExpF button[type=submit]'); await page.waitForTimeout(900);
ok('an expense is logged as paid by the base', /Worksheets/.test(await txt(page, '#yfExpList')) && /Paid by the base/.test(await txt(page, '#yfExpList')) && mem['ydcFin:siemreap'].exp[0].cat === 'print');
await page.check('[data-yftick]'); await page.waitForTimeout(800);
ok('ticking the receipt saves', mem['ydcFin:siemreap'].exp[0].rec === true);

console.log('=== overview and funds ===');
await sub('over');
ok('came in $360, spent $40, $320 net', /\$320/.test(await txt(page, '#yfNet')) && /\$360/.test(await txt(page, '#yfIn')) && /\$40/.test(await txt(page, '#yfOut')));
ok('YDC’s funds: $360 in YDC Cash', /\$360/.test(await txt(page, '#yfFundsTotal')) && /\$360/.test(await txt(page, '[data-yffund="cash"]')));
await page.click('[data-yfview="quarter"]'); await page.waitForTimeout(300);
ok('the quarter view: month by month and students per month', !!(await page.$('#yfMonths')) && (await page.$$('[data-yfstum]')).length === 3);

console.log('=== transfers and rent ===');
await sub('xfer');
await page.fill('#yfRentPer', '100'); await page.fill('#yfRentRooms', '2'); await page.fill('#yfRentDays', '5');
await page.click('#yfRentSave'); await page.waitForTimeout(800);
ok('the rent: 2 classrooms × $100 × 3 = $600 for the term', /\$600 for the term/.test(await txt(page, '#yfRent')), await txt(page, '#yfRent'));
await page.click('#yfSendRent'); await page.waitForTimeout(300);
ok('Send this term’s rent opens the form on rent, $600', await page.inputValue('#yfSentA') === '600' && !!(await page.$('[data-yfsk="rent"].on')));
await page.click('[data-yfsf="cash"]');
await page.click('#yfSentF button[type=submit]'); await page.waitForTimeout(900);
const sn = mem['ydcFin:siemreap'].sent[0];
ok('the rent is logged for this term, from YDC Cash', sn && sn.kind === 'rent' && sn.for === Q && sn.from === 'cash' && sn.amt === 600, JSON.stringify(sn));
ok('the term shows it sent, and the funds are $360 − $600', !!(await page.$('#yfRentSent')) && /240/.test(await txt(page, '#yfFundsTotal')), await txt(page, '#yfFundsTotal'));

console.log('=== advances ===');
await sub('adv');
await page.click('[data-yfopen="adv:ya1"]'); await page.click('[data-yfcat="sp|snacks"]'); await page.fill('#yfSpA_ya1', '42'); await page.fill('#yfSpM_ya1', 'Snacks and drinks');
await page.click('[data-yfspf="ya1"] button[type=submit]'); await page.waitForTimeout(900);
ok('a spend from the cash advance: $100 advanced, $42 spent, $58 left', /Advanced \$100 Spent \$42 Left over \$58/.test(await txt(page, '[data-yfadv="ya1"] .kfSum3')), await txt(page, '[data-yfadv="ya1"] .kfSum3'));
await page.click('[data-yfopen="adv:ya1"]'); await page.fill('#yfSpA_ya1', '80'); await page.fill('#yfSpM_ya1', 'Own money too');
await page.click('[data-yfspf="ya1"] button[type=submit]'); await page.waitForTimeout(900);
ok('spends may go over the advance', /Over \$22/.test(await txt(page, '[data-yfadv="ya1"] .kfSum3')) && /That’s fine/.test(await txt(page, '[data-yfadv="ya1"]')));
{ const L = () => mem['ydcFin:siemreap'].advSpends.ya1.spends, extra = L()[1].id, first = L()[0].id;
  await page.click('[data-yfspdel="ya1|' + extra + '"]'); ok('Delete asks for a second tap', L().length === 2);
  await page.click('[data-yfspdel="ya1|' + extra + '"]'); await page.waitForTimeout(900);
  ok('a spend can be deleted', L().length === 1);
  await page.click('[data-yfspedit="ya1|' + first + '"]'); await page.fill('#yfSpM_ya1', 'Snacks, drinks and cups'); await page.click('[data-yfspf="ya1"] button[type=submit]'); await page.waitForTimeout(900);
  ok('a spend can be edited', L().length === 1 && L()[0].memo === 'Snacks, drinks and cups' && L()[0].amt === 42); }

console.log('=== other income ===');
await sub('inc');
ok('other income sits at the bottom of Income', !!(await page.$('#yfOtherList')) && !!(await page.$('#yfNoOther')));
await page.click('#yfOtherOpen');
await page.click('#yfOtherF button[type=submit]'); await page.waitForTimeout(300);
ok('no source: it asks where it came from', !mem['ydcFin:siemreap'].other || !mem['ydcFin:siemreap'].other.length);
await page.fill('#yfOthFrom', 'Gift from a church'); await page.fill('#yfOthA', '50'); await page.click('[data-yfointo="base"]');
await page.click('#yfOtherF button[type=submit]'); await page.waitForTimeout(900);
const oi = (mem['ydcFin:siemreap'].other || [])[0];
ok('other income logged: from, $50, to the base', oi && oi.from === 'Gift from a church' && oi.amt === 50 && oi.into === 'base', JSON.stringify(oi));
ok('it shows in the list', /Gift from a church/.test(await txt(page, '#yfOtherList')));
await sub('over');
ok('the Overview counts it as came in', /\$410/.test(await txt(page, '#yfIn')), await txt(page, '#yfIn'));
ok('and YDC’s funds: Base ABA/Cash +$50', /50/.test(await txt(page, '[data-yffund="base"]')), await txt(page, '[data-yffund="base"]'));
ok('the advance tile on the Overview says Cash and ABA apart', /Cash \$58/.test(await txt(page, '#yfTiles [data-advsplit="cash"]')) && /ABA \$0/.test(await txt(page, '#yfTiles [data-advsplit="aba"]')), await txt(page, '#yfTiles'));
ok('the split adds each kind up on its own', await page.evaluate(() => { const d=document.createElement('div'); d.innerHTML=kfAdvSplitHtml_([{kind:'cash',amt:100,spent:40},{kind:'aba',amt:300,spent:0},{amt:20,spent:0}]); return d.querySelector('[data-advsplit="cash"]').textContent.includes('$80') && d.querySelector('[data-advsplit="aba"]').textContent.includes('$300') && /1 out now/.test(d.querySelector('[data-advsplit="aba"]').textContent); }));
await ctx.close();

console.log('=== nobody else; Khmer; a small phone ===');
({ ctx, page } = await open('oli'));
ok('another ministry can’t see YDC’s Finance tab', (await page.evaluate(() => schTabs_({ dept: 'Youth Education', min: 'YDC' }).map(x => x[0]))).indexOf('yfin') === -1);
ok('and the server refuses it', (await page.evaluate(() => new Promise(r => run('getYdcFin', [S.auth.user, S.auth.pin], r, () => r(null))))).err === 'not_authorized');
await ctx.close();
({ ctx, page } = await open('yen', { km: true, small: true }));
await toYdc(page, 'yfin'); await page.waitForSelector('#yfPane');
ok('in Khmer the parts are Khmer', /[ក-៿]/.test(await txt(page, '#yfSubs')));
for (const k of ['inc', 'exp', 'adv', 'xfer', 'over']) { await page.click('[data-yfsub="' + k + '"]'); await page.waitForTimeout(250);
  ok('320px, Khmer, ' + k + ': no sideways slide', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth)); }
if (process.env.YF_SHOTS) await page.screenshot({ path: process.env.YF_SHOTS + '/km320.png', fullPage: true });
await ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
