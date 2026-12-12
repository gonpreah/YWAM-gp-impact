/* Each Campus Leadership member's own My Ministry board (teams/04-ministry-strengths.js,
   LW_ROLES). Oct 2026 (Uriah): "for all the campus leadership, each person should have a
   slightly different My Ministry board. Not everyone has the same thing."
   The International Campus Director, the National Campus Director, a Director of a
   department and an untitled Campus Director each open My Ministry on their own Overview:
   their own line under "Your role", their own tab order, their own four numbers at the
   top (a department director gets their department instead, the tab named for it), and
   their own kinds first under "Log something". A tab chosen stays for that visit only; the
   next time the app is opened it starts on the role's Overview again. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('lead-roles-ui');
const OUT = tmpDir('lead-roles-ui-out');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'icd', name: 'Ian Director', country:'Canada', username: 'icd', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international' }),
  mk({ id: 'ncd', name: 'Nary Director', username: 'ncd', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }),
  mk({ id: 'cd', name: 'Cam Director', username: 'cd', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'dcs', name: 'Chea Leader', username: 'chea', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 's1', name: 'Dara Sok', onboardTodo:true, username: 'dara' }),
  mk({ id: 'adm', name: 'Ada Min', username: 'ada', dept: 'Skills Training', ministry: 'Finances', isAdmin: true }),
  mk({ id: 's2', name: 'Vanna Chan', onboardDone:new Date().toISOString(), username: 'vanna', dept: 'Youth Education', ministry: 'Kids Club' })
];
async function call(fn, args) {
  const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return r.json();
}
await call('leadPartnerSave', ['icd', '1234', { name: 'Hope Church', org: 'A made-up church' }]);
await call('leadPartnerSave', ['icd', '1234', { name: 'Ann Giver', org: '' }]);
await call('basePlantSave', ['icd', '1234', { name: 'YWAM Somewhere', place: 'A made-up town', stage: 'planning' }]);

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
await new Promise((r) => srv.listen(0, r));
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
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.route('**fonts.g**', (r) => r.abort());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  await page.evaluate(() => { S.view = 'ministry'; render(); window.scrollTo(0, 0); });
  await page.waitForTimeout(1800);
  return { ctx, page };
}
const tabs = (p) => p.$$eval('[data-lwtab]', (b) => b.filter((x) => x.closest('.lwSeg')).map((x) => x.getAttribute('data-lwtab')));
const tabOn = (p) => p.$eval('.lwSeg .gtTab.on', (b) => b.getAttribute('data-lwtab')).catch(() => '');
const focus = (p) => p.$eval('.lwFocus', (e) => e.textContent).catch(() => '');
const tiles = (p) => p.$$eval('.lbGlance .mmTile:not(.lbNav) .mmTileName', (e) => e.map((x) => x.textContent.replace(/^[^A-Za-z0-9\u1780-\u17FF]+/, '').trim()));
const firstKinds = async (p) => { await p.click('[data-lwtab="week"]'); await p.waitForSelector('[data-lwkind]', { timeout: 10000 }); return p.$$eval('[data-lwkind]', (b) => b.slice(0, 3).map((x) => x.getAttribute('data-lwkind'))); };

/* ---- International Campus Director ---- */
{
  const { ctx, page } = await open('icd');
  ok('International Campus Director: opens on Overview', (await tabOn(page)) === 'base');
  ok('… “People and partnerships”', /People and partnerships/.test(await focus(page)));
  ok('… Overview, Meeting, Fridays (Dec 2026, Uriah: the Friday staff development plan is the Campus Directors\' job), Rocks, My week, Structure, Finances', (await tabs(page)).join() === 'base,board,sdev,okrs,week,struct,money', (await tabs(page)).join());
  const tl = await tiles(page);
  ok('international director sees staff, onboarding, health and quarterly Rocks',tl.join()==='International staff,App onboarding,Campus health' && !!(await page.$('#lbOkrTile')),tl.join());
  ok('international staff and onboarding are scoped to country',await page.evaluate(()=>S.directorSummary.icd.active===1 && S.directorSummary.icd.pending===0));
  ok('health withheld without responses',await page.evaluate(()=>S.directorSummary.health.every(v=>v===null)));
  ok('no Scorecard / Rocks switch on top of a leadership row', !(await page.$('[data-mmtab]')));
  await page.click('[data-review="contact"]');
  ok('partner shortcut prepares the next contact without saving it', !!(await page.inputValue('#lwWho')) && !!(await page.$('[data-lwkind="partner"].on')));
  await page.click('#lwCancel');
  await page.click('.lwSeg [data-lwtab="base"]');
  await page.click('#lbOkrTile'); await page.waitForTimeout(400);
  ok('tapping Rocks opens the Rocks tab — leadership’s rocks', (await tabOn(page)) === 'okrs' && !!(await page.$('#rocksTab')) && /Rocks/.test(await page.$eval('#main', (e) => e.innerText)) && !/OKR/.test(await page.$eval('#main', (e) => e.innerText)));
  await page.click('[data-lwtab="board"]'); await page.waitForTimeout(400);
  ok('the Meeting tab: the meeting itself, its parts as rows — no tabs inside it', !(await page.$('.leadTabs')) && (await page.waitForSelector('#lmHub', { timeout: 8000 }).then(() => true, () => false)) && (await page.$$('#lmHub .lmHubRow')).length === 9);
  await page.click('[data-lwtab="base"]'); await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + '/1-international.png' });
  /* Who leads what: ＋ by a ministry opens a people search; a pick makes them its leader */
  await page.click('#lbLeaders > summary'); await page.waitForTimeout(200);   // Clear leaders is one folded line now (Nov 2026)
  await page.click('#lbLeadsFold summary'); await page.waitForTimeout(200);
  const leadKey = await page.$eval('[data-lbleadpick]', e => e.dataset.lbleadpick);
  await page.click('[data-lbleadpick="' + leadKey + '"]'); await page.waitForTimeout(300);
  ok('Who leads what: ＋ by a ministry opens a people search', !!(await page.$('.lbLeadPick [data-ppickq]')), leadKey);
  await page.fill('.lbLeadPick [data-ppickq]', 'dara'); await page.waitForTimeout(200);
  await page.click('.lbLeadPick [data-ppickit$="|s1"]'); await page.waitForTimeout(700);
  const leadLine = () => page.$eval('[data-lbleadpick="' + leadKey + '"]', b => b.parentNode.textContent);
  ok('… picking Dara makes him its leader — on his profile, and on the line', (mem.staff.find(s => s.id === 's1').leads || []).indexOf(leadKey) > -1 && /Dara Sok/.test(await leadLine()) && !!(await page.$('.lbLeadPick [data-ppickrm$="|s1"]')), await leadLine());
  await page.click('.lbLeadPick [data-ppickrm$="|s1"]'); await page.waitForTimeout(700);
  ok('… and × takes it off again', (mem.staff.find(s => s.id === 's1').leads || []).indexOf(leadKey) === -1 && /—/.test(await leadLine()) && !/Dara Sok/.test(await leadLine()), await leadLine());
  await page.click('[data-lbleadpick="' + leadKey + '"]'); await page.waitForTimeout(200);
  ok('… the same logging shortcuts', (await firstKinds(page)).join() === 'oneonone,partner,church');
  // a tab chosen stays for the visit …
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(300);
  await page.evaluate(() => { S.view = 'ministry'; render(); }); await page.waitForTimeout(800);
  ok('a tab chosen stays while the app is open', (await tabOn(page)) === 'week');
  await page.evaluate(()=>{ S.view='week'; render(); });
  ok('director Home omits the daily activity card', !(await page.$('#leadDay, #dayToggle')) && !(await page.innerText('#main')).includes('What did you do today?'));
  await ctx.close();
  // … and the next time the app is opened, it's back on Overview
  const again = await open('icd');
  ok('… and the next time it’s opened, it starts on Overview again', (await tabOn(again.page)) === 'base');
  await again.ctx.close();
}

/* ---- National Campus Director ---- */
{
  const { ctx, page } = await open('ncd');
  ok('National Campus Director: opens on Overview', (await tabOn(page)) === 'base');
  ok('… “People and partnerships”', /People and partnerships/.test(await focus(page)));
  ok('… Overview, Meeting, Staff development, Rocks, My week, Structure, Finances', (await tabs(page)).join() === 'base,board,sdev,okrs,week,struct,money', (await tabs(page)).join());
  const tl = await tiles(page);
  ok('national director sees the same four measures',tl.join()==='National staff,App onboarding,Campus health' && !!(await page.$('#lbOkrTile')),tl.join());
  ok('national staff and pending and completed onboarding',await page.evaluate(()=>S.directorSummary.ncd.active===6 && S.directorSummary.ncd.pending===1 && S.directorSummary.ncd.completed===1));
  await page.screenshot({ path: OUT + '/2-national.png' });
  await page.click('[data-review="coach"]');
  await page.waitForSelector('#lwWho');
  ok('national director can start a one-on-one from overview', !!(await page.$('[data-lwkind="oneonone"].on')));
  await page.click('#lwCancel');
  ok('… and 1-on-1s first when logging', (await firstKinds(page)).join() === 'oneonone,partner,church');
  await ctx.close();
}

/* ---- Director of a department ---- */
{
  const { ctx, page } = await open('chea');
  ok('Director of Community Service: opens on their department', (await tabOn(page)) === 'base' && /My department/.test(await page.$eval('.lwSeg .gtTab.on', (b) => b.textContent)));
  ok('… “Your department: its ministries, leaders and numbers”', /Your department/.test(await focus(page)));
  ok('… their department’s week at the top, no whole-base numbers (only the Rocks and Board tiles)', (await tiles(page)).length === 0 && !!(await page.$('#lbOkrTile')) && /Community Service this week/.test(await page.$eval('#leadBase', (e) => e.innerText)) && !/Youth Education this week/.test(await page.$eval('#leadBase', (e) => e.innerText)));
  await page.screenshot({ path: OUT + '/3-department.png' });
  ok('… and department coaching first when logging', (await firstKinds(page)).join() === 'oneonone,teaching,gospel');
  await ctx.close();
}

/* ---- a Campus Director with no title yet ---- */
{
  const { ctx, page } = await open('cd');
  ok('a Campus Director with no title: the whole base, as before', (await tabOn(page)) === 'base' && !(await focus(page)) && (await tiles(page)).length === 4 && /Clear leaders/.test((await tiles(page))[0]));
  await ctx.close();
}

/* ---- a Campus Director opens another leadership role's board ---- */
{
  const { ctx, page } = await open('icd');
  await page.click('#mmSwitch'); await page.waitForTimeout(250);
  const picks = await page.$$eval('[data-mmpick^="Campus Leadership|"]', (b) => b.map((x) => x.textContent.trim()));
  ok('Campus Leadership lists every leadership role, theirs marked', picks.length === 6 && /International Campus Director · you/.test(picks[0]) && picks.some((x) => /National Campus Director/.test(x)) && picks.some((x) => /Director of Youth Education/.test(x)), picks.join(' | '));
  await page.click('#mmSwitch', { timeout: 1500 }).catch(() => {}); await page.waitForTimeout(250); await page.click('[data-mmpick="Campus Leadership|@ncd"]'); await page.waitForTimeout(1500);
  const you = await page.$eval('.orgYou', (e) => e.textContent);
  ok('picking the National Campus Director opens their board, with who holds it', /Viewing: National Campus Director · Nary Director/.test(you), you);
  const tl = await tiles(page);
  ok('… viewing the national staff group', /National staff/.test(tl[0]) && /App onboarding/.test(tl[1]), tl.join(' | '));
  ok('… and their tabs, without their own week', (await tabs(page)).join() === 'base,board,sdev,okrs,struct,money');
  await page.screenshot({ path: OUT + '/5-viewing-national.png' });
  await page.click('#mmSwitch', { timeout: 1500 }).catch(() => {}); await page.waitForTimeout(250); await page.click('[data-mmpick="Campus Leadership|Youth Education"]'); await page.waitForTimeout(1500);
  const lb = await page.$eval('#leadBase', (e) => e.innerText);
  ok('picking a department’s Director opens that department', /Viewing: Director of Youth Education · Nobody yet/.test(await page.$eval('.orgYou', (e) => e.textContent)) && /Youth Education this week/.test(lb) && !/Community Service this week/.test(lb) && (await tiles(page)).length === 0);
  await page.click('#mmSwitch', { timeout: 1500 }).catch(() => {}); await page.waitForTimeout(250); await page.click('[data-mmpick="Campus Leadership|@icd"]'); await page.waitForTimeout(1000);
  ok('… and back to their own, with My week', /Your role: International Campus Director/.test(await page.$eval('.orgYou', (e) => e.textContent)) && (await tabs(page)).join() === 'base,board,sdev,okrs,week,struct,money');
  await ctx.close();
}
{
  // an admin: Switch ▾ lists the leadership roles under Campus Leadership
  const { ctx, page } = await open('ada');
  await page.click('#mmSwitch'); await page.waitForTimeout(300);
  const opts = await page.$$eval('[data-mmpick^="Campus Leadership|"]', (o) => o.map((x) => x.getAttribute('data-mmpick').split('|')[1] + '=' + x.textContent.trim()));
  ok('an admin: under Campus Leadership, each leadership role', opts.length === 6 && opts[0].startsWith('@icd=') && /International Campus Director/.test(opts[0]), opts.join(' | '));
  await page.click('#mmSwitch', { timeout: 1500 }).catch(() => {}); await page.waitForTimeout(250); await page.click('[data-mmpick="Campus Leadership|@icd"]'); await page.waitForTimeout(1500);
  ok('… and picking one opens that role’s board', /Viewing: International Campus Director · Ian Director/.test(await page.$eval('.orgYou', (e) => e.textContent)) && /People and partnerships/.test(await focus(page)) && (await tiles(page))[0] === 'International staff');
  await page.screenshot({ path: OUT + '/6-admin-picks.png' });
  await ctx.close();
}
{
  const { ctx, page } = await open('chea');
  await page.click('#mmSwitch').catch(() => {}); await page.waitForTimeout(300);
  ok('a department’s Director doesn’t get the other roles to open', !(await page.$('[data-mmpick="Campus Leadership|@icd"]')));
  await ctx.close();
}

/* ---- Khmer ---- */
{
  const { ctx, page } = await open('ncd', { km: true });
  ok('Khmer: the line and the numbers in Khmer, nothing scrolls sideways', !/[a-z]/i.test(await focus(page)) && /[ក-៿]/.test((await tiles(page)).join(' ')) &&
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.screenshot({ path: OUT + '/4-national-km.png' });
  await ctx.close();
}

ok('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
