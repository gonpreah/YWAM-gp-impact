/* Hospitality's finances on Hospitality's My Ministry (teams/52-hospfin.js), against the real api.js (Dec 2026).
   The tab beside Today; a month at a time, no budget; four parts — Overview (spent, guest-nights from the bookings, cost a
   guest-night), Expenses (with receipt ticks), Advances (cash and ABA from the finance tool's Hospitality fund) and Stats;
   nobody else sees the tab; Khmer and a 320px phone don't break it. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('hosp-fin-ui');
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
  mk({ id: 'st_h', name: 'Hana Host', username: 'hana', email: 'h@e.com', dept: 'Skills Training', ministry: 'Hospitality' }),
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
async function toHosp(page, key) {
  await page.evaluate(k => { S.view = 'ministry'; S.mmBrowseDept = 'Skills Training'; S.mmBrowseMinistry = 'Hospitality'; S.mmTab = k || 'ministry'; S.mmTabTouched = !!k; render(); window.scrollTo(0, 0); }, key || '');
  await page.waitForTimeout(900);
}
const txt = async (page, sel) => ((await page.innerText(sel)) || '').replace(/\s+/g, ' ').trim();
const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10), M = today.slice(0, 7);
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [{ id: 'b1', category: 'team', name: 'Team A', from: M + '-01', to: M + '-03', count: 10, bedIds: [] }] };
mem['fin2:siemreap'] = { rev: 1, state: { advances: [
  { id: 'ha1', kind: 'cash', who: 'Hana Host', date: today, fund: 'adm|Hospitality', amt: 100, memo: 'Market run', settled: null },
  { id: 'hb1', kind: 'aba', to: 'Hospitality joint ABA', who: 'Hana Host', date: today, fund: 'adm|Hospitality', amt: 250, memo: 'Bedsheets', settled: null } ] } };

console.log('=== the tab ===');
let { ctx, page } = await open('hana');
await toHosp(page);
const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.getAttribute('data-mmtab') || x.textContent.trim()));
ok('Hospitality’s tabs: Today, then Finance', tabs[1] === 'hfin', tabs.join(','));
await page.click('.mmTabs [data-mmtab="hfin"]');
await page.waitForSelector('#hfPane', { timeout: 8000 });
const subs = await page.$$eval('#hfSubs [data-hfsub]', b => b.map(x => x.getAttribute('data-hfsub')));
ok('Overview · Expenses · Advances · Stats — no Budget', subs.join(',') === 'over,exp,adv,stats', subs.join(','));
ok('it opens on this month', /this month/.test(await txt(page, '#hfMonthBar')) && !(await page.$('#hfThisMonth')));
ok('the advance tile says Cash and ABA apart', /Cash \$100/.test(await txt(page, '#hfTiles [data-advsplit="cash"]')) && /ABA \$250/.test(await txt(page, '#hfTiles [data-advsplit="aba"]')) && /\$350/.test(await txt(page, '#hfTiles')), await txt(page, '#hfTiles'));
ok('the Overview: spent, four tiles, 20 guest-nights from the bookings', !!(await page.$('#hfSum')) && (await page.$$('#hfTiles .kfTile')).length === 4 && /20/.test(await txt(page, '[data-hfnight="teams"]')));
ok('no budget on it', !/budget/i.test((await txt(page, '#hfPane')).replace('No budget yet', '')));
const sub = async (k) => { await page.click('[data-hfsub="' + k + '"]'); await page.waitForTimeout(300); };

console.log('=== expenses ===');
await sub('exp');
await page.click('#hfExpOpen'); await page.click('[data-hfcat="exp|welcome"]'); await page.fill('#hfExpA', '52'); await page.fill('#hfExpM', 'Drinking water'); await page.uncheck('#hfExpR');
await page.click('#hfExpF button[type=submit]'); await page.waitForTimeout(900);
ok('an expense is logged', /Drinking water/.test(await txt(page, '#hfExp')) && mem['hospFin:siemreap'].months[M].exp[0].amt === 52);
ok('without a receipt it counts as missing', /Receipts missing 1/.test(await txt(page, '#hfSpend')));
await page.check('[data-hftick]'); await page.waitForTimeout(800);
ok('ticking the receipt saves', mem['hospFin:siemreap'].months[M].exp[0].rec === true);
await sub('over');
ok('the Overview follows: $52 spent, $2.60 a guest-night', /\$52/.test(await txt(page, '#hfSum')) && /\$2\.6/.test(await txt(page, '#hfTiles')));

console.log('=== advances ===');
await sub('adv');
ok('cash and ABA advances sit apart', !!(await page.$('[data-hfadvgroup="cash"] ~ [data-hfadv="ha1"]')) && !!(await page.$('[data-hfadvgroup="aba"] ~ [data-hfadv="hb1"]')) && /sent to Hospitality joint ABA/.test(await txt(page, '[data-hfadv="hb1"]')));
await page.click('[data-hfopen="adv:hb1"]'); await page.click('[data-hfcat="sp|linen"]'); await page.fill('#hfSpA_hb1', '120'); await page.fill('#hfSpM_hb1', 'Bedsheet sets');
await page.click('[data-hfspf="hb1"] button[type=submit]'); await page.waitForTimeout(900);
ok('a spend from the ABA advance: $250 advanced, $120 spent, $130 left', /Advanced \$250 Spent \$120 Left over \$130/.test(await txt(page, '[data-hfadv="hb1"] .kfSum3')), await txt(page, '[data-hfadv="hb1"] .kfSum3'));
mem['fin2:siemreap'].state.advances[1].settled = { date: today, spent: 120, returned: 130 };
await page.evaluate(() => { S.hf.data = null; render(); }); await page.waitForSelector('#hfAdvDone', { timeout: 8000 });
ok('settled in the finance tool, it folds under Settled', /Settled \(1\)/.test(await txt(page, '#hfAdvDone')) && !(await page.$('[data-hfadv="hb1"]')));
await sub('exp');
ok('and its spends count in Expenses', /Bedsheet sets/.test(await txt(page, '#hfFromAdv')));

console.log('=== stats ===');
await sub('stats');
ok('Stats opens on this quarter, with no month picker', !!(await page.$('#hfStats')) && !(await page.$('#hfMonthBar')) && await page.$eval('[data-hfstp].on', b => b.getAttribute('data-hfstp')) === 'quarter');
ok('hero, four tiles, month by month and where it went', /\$172/.test(await txt(page, '#hfStHero')) && (await page.$$('#hfStTiles .kfTile')).length === 4 && !!(await page.$('#hfStChart')) && !!(await page.$('#hfStWhere')), await txt(page, '#hfStHero'));
await page.click('[data-hfstp="custom"]'); await page.waitForTimeout(300);
ok('Custom: months of your own', !!(await page.$('#hfStFrom')) && !!(await page.$('#hfStTo')));
await ctx.close();

console.log('=== nobody else; Khmer; a small phone ===');
({ ctx, page } = await open('oli'));
ok('another ministry has no Finance tab', (await page.evaluate(() => mmTabsFor_({ dept: 'Community Service', min: 'Cafe' }, true, '').map(x => x[0]))).indexOf('hfin') === -1);
ok('and the server refuses it', (await page.evaluate(() => new Promise(r => run('getHospFin', [S.auth.user, S.auth.pin, ''], r, () => r(null))))).err === 'not_authorized');
await ctx.close();
({ ctx, page } = await open('hana', { km: true, small: true }));
await toHosp(page, 'hfin'); await page.waitForSelector('#hfPane');
ok('in Khmer the parts are Khmer', /[ក-៿]/.test(await txt(page, '#hfSubs')));
for (const k of ['exp', 'adv', 'stats', 'over']) { await page.click('[data-hfsub="' + k + '"]'); await page.waitForTimeout(250);
  ok('320px, Khmer, ' + k + ': no sideways slide', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth)); }
if (process.env.HF_SHOTS) await page.screenshot({ path: process.env.HF_SHOTS + '/km320.png', fullPage: true });
await ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
