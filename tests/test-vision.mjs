/* Our vision: one plan for all of YWAM GP (api.js "Our vision", teams/58-vision.js) — against the real api.js.
   Dec 2026 (Uriah): "Make sure we as a directors team and a leaders team have one of our tabs be the V/TO." Everyone on staff reads
   it; YWAM GP's leadership team and admins change it; each rock may name the year's goal it serves. Every name is made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import { pinAll } from './clock.mjs';
/* one fixed moment (a Friday in Cambodia, mid-November): on the real clock, 28-31 December are week 1 of the next year, where there is
   no "last week" to compare with and this week's goals start empty (Dec 2026). */
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-20T10:00:00+07:00');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('vision');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'dee', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }),
  mk({ id: 'gil', name: 'Gil Gp', username: 'gil', dept: 'Campus Leadership', ministry: 'Campus Director', gpRoles: ['director'], gpRole: 'director' }),
  mk({ id: 'nel', name: 'Nel Member', username: 'nel', leads: ['Youth Education|Sports'] }),
  mk({ id: 'cla', name: 'Cla Admin', username: 'cla', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international', isAdmin: true }),
  mk({ id: 'ada', name: 'Ada Min', username: 'ada', dept: 'Skills Training', ministry: 'Technical', isAdmin: true })
];
mem.rocks = { seeded: 'test', rocks: [] };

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
await new Promise((r) => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

console.log('=== the server ===');
let r = await call('getVision', 'nel', '1234');
ok('anyone on staff reads it; until saved it is the starting draft', r.ok && r.draft && r.doc.multiplyTitle === 'Multiplying campuses, leaders and movements' && r.doc.goals.length === 5 && r.canEdit === false, r);
ok('the long-range goals come by theme, for 2033', r.doc.tenYear === 2033 && r.doc.tenGoals.length === 5 && r.doc.tenGoals[0].title === 'Serve the community' && r.doc.tenGoals.every((g) => g.lines.length >= 4), r.doc.tenGoals);
const olderDoc = Object.assign({}, r.doc, { why: 'Older.' }); delete olderDoc.tenGoals;
let o = await call('saveVision', 'ada', '1234', olderDoc);
ok('a save from an older page, without them, still shows them', o.ok && o.doc.tenGoals.length === 5 && !('tenGoals' in mem.vision.doc));
o = await call('saveVision', 'ada', '1234', Object.assign({}, r.doc, { tenGoals: [{ title: 'One', lines: ['a', '', ' b '] }, { title: '', lines: ['x'] }, { title: 'Empty', lines: [] }] }));
ok('changed ones are tidied and kept', JSON.stringify(o.doc.tenGoals) === '[{"title":"One","lines":["a","b"]}]', o.doc.tenGoals);
o = await call('saveVision', 'ada', '1234', olderDoc);
ok('… and an older page saving later doesn’t undo them', o.doc.tenGoals.length === 1 && o.doc.tenGoals[0].title === 'One');
o = await call('saveVision', 'ada', '1234', Object.assign({}, r.doc, { tenGoals: [] }));
ok('taking them all out keeps them out', o.ok && o.doc.tenGoals.length === 0);
ok('a wrong PIN reads nothing', !(await call('getVision', 'nel', '9999')).ok);
const doc = Object.assign({}, r.doc, { why: 'Our own words.', goals: [{ id: 'g_strong', title: 'Strengthen the campuses', finish: 'Full teams', ways: '' }, { title: 'A new goal', finish: '', ways: '' }, { id: 'g_strong', title: 'Twice', finish: '', ways: '' }, { title: '' }] });
ok('someone without a YWAM GP role can’t change it, Campus Leadership included', (await call('saveVision', 'dee', '1234', doc)).err === 'not_authorized' && (await call('saveVision', 'nel', '1234', doc)).err === 'not_authorized');
r = await call('saveVision', 'gil', '1234', doc);
ok('YWAM GP’s director saves it: no longer a draft, said who', r.ok && !r.draft && r.doc.why === 'Our own words.' && r.byName === 'Gil Gp' && r.canEdit, r);
ok('a goal with no name is dropped; a new one gets its own id; a repeated id gets a fresh one', r.ok && r.doc.goals.length === 3 && r.doc.goals[0].id === 'g_strong' && /^g_[0-9a-f]{8}$/.test(r.doc.goals[1].id) && r.doc.goals[2].id !== 'g_strong', r.doc && r.doc.goals);
ok('an admin saves it too', (await call('saveVision', 'ada', '1234', r.doc)).ok);
ok('nothing to say is refused', (await call('saveVision', 'ada', '1234', { why: '', goals: [], multiply: [] })).err === 'empty');
const boot = await call('getMyBoot', 'nel', '1234');
ok('the boot carries it (no call of its own on open)', !!(boot.vision && boot.vision.doc && boot.vision.doc.why === 'Our own words.' && boot.vision.canEdit === false));
let s = await call('saveRock', 'dee', '1234', { dept: 'Campus Leadership', title: 'Full leadership team', goalId: 'g_strong' });
ok('a rock keeps the goal it serves', s.ok && mem.rocks.rocks.find((x) => x.id === s.saved).goalId === 'g_strong', s);
s = await call('saveRock', 'dee', '1234', { dept: 'Campus Leadership', title: 'Odd goal', goalId: '<script>' });
ok('a goal id that isn’t one is dropped', s.ok && mem.rocks.rocks.find((x) => x.id === s.saved).goalId === '');

console.log('=== beta ===');
ok('only admins are beta testers: not Campus Leadership, not YWAM GP’s director, not a ministry leader', (await call('getMyBoot', 'cla', '1234')).beta.tester === true && (await call('getMyBoot', 'ada', '1234')).beta.tester === true && (await call('getMyBoot', 'dee', '1234')).beta.tester === false && (await call('getMyBoot', 'gil', '1234')).beta.tester === false && boot.beta.tester === false && boot.beta.open.vision !== true);
ok('the coach refuses someone outside the beta, before anything is asked of it', (await call('coachTurn', 'nel', '1234', { messages: [{ role: 'user', content: 'hi' }] })).err === 'beta' && (await call('callTurn', 'nel', '1234', { mode: 'week', messages: [] })).err === 'beta');
ok('only an admin opens a part to everyone', !(await call('betaRelease', 'dee', '1234', 'vision', true)).ok && (await call('betaRelease', 'ada', '1234', 'nope', true)).err === 'bad_feature');

console.log('=== the page ===');
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, beta) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', (rt) => rt.abort());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-beta-view', a.beta ? '1' : '0'); }, { u: user, beta: !!beta });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}
{
  const d = await open('dee', true);
  await d.page.evaluate(() => { S.view = 'ministry'; S.lwTab = 'vision'; render(); }); await d.page.waitForTimeout(400);
  ok('Campus Leadership who aren’t admins don’t see the Vision tab, even with the beta view set', !(await d.page.$('[data-lwtab="vision"]')));
  await d.ctx.close();
  const { ctx, page } = await open('cla', true);
  await page.evaluate(() => { S.view = 'ministry'; S.lwTab = 'vision'; render(); window.scrollTo(0, 0); });
  await page.waitForTimeout(500);
  ok('Campus Leadership has Vision (a tab, or with the tabs as tiles its own page under ← Overview)', !!(await page.$('[data-lwtab="vision"].on')) || /Vision/.test(await page.textContent('#lwTileBack b').catch(() => '')), await page.$$eval('[data-lwtab]', (b) => b.map((x) => x.textContent)));
  ok('… it shows why we exist, the three multiplies and the year’s goals', /Our own words/.test(await page.textContent('#vsWhy').catch(() => '')) && (await page.$$('[data-vsmult]')).length === 3 && (await page.$$('[data-vsgoal]')).length >= 3);
  ok('… the goal shows the rock that serves it this quarter', /Full leadership team/.test(await page.textContent('[data-vsgoal="g_strong"]').catch(() => '')));
  await page.evaluate(() => { S.view = 'ministry'; S.lwTab = 'okrs'; render(); });
  await page.waitForTimeout(300);
  ok('a rock says which goal it serves', /🎯 Strengthen the campuses/.test(await page.textContent('#rocksTab').catch(() => '')));
  await page.evaluate(() => { const rk = (S.rocks || []).find((x) => x.title === 'Full leadership team'); const b = document.querySelector('[data-rockedit="' + rk.id + '"]'); if (b) b.click(); });
  await page.waitForTimeout(300);
  ok('the rock form asks which of this year’s goals it serves', (await page.$eval('#rkGoal', (e) => e.value).catch(() => '')) === 'g_strong');
  await ctx.close();
}
{
  const { ctx, page } = await open('cla', true);
  await page.evaluate(() => { S.view = 'vision'; render(); window.scrollTo(0, 0); });
  await page.waitForTimeout(400);
  ok('the whole page opens on its own, with Edit for an admin', !!(await page.$('#vsPage')) && !!(await page.$('#vsEdit')));
  ok('the ten-year goals show under the target, a card a theme', (await page.$$('#vsTenGoals [data-vsten]')).length === 5 && /5,000 students enrolled/.test(await page.textContent('[data-vsten="1"]')));
  if (process.env.VS_SHOTS) { for (const th of ['light', 'dark']) { await page.evaluate((x) => { document.documentElement.setAttribute('data-theme', x); document.getElementById('vsTen').scrollIntoView(); window.scrollBy(0, -70); }, th); await page.waitForTimeout(300); await page.screenshot({ path: process.env.VS_SHOTS + '/ten-' + th + '.png' }); } }
  await page.click('#vsEdit');
  await page.fill('[data-vsf="tenGoals.0.text"]', 'First line\n\nSecond line');
  await page.click('[data-vsrm="tenGoals|4"]');
  await page.fill('[data-vsf="why"]', 'Typed on the page.');
  await page.click('[data-vsadd="goals"]');
  await page.fill('[data-vsf="goals.3.title"]', 'Grow the hub');
  await page.click('#vsSave');
  await page.waitForTimeout(800);
  ok('editing saves it for everyone', /Typed on the page/.test(await page.textContent('#vsWhy').catch(() => '')) && mem.vision.doc.why === 'Typed on the page.' && mem.vision.doc.goals.some((g) => g.title === 'Grow the hub'));
  ok('the ten-year goals are edited there too, one a line', mem.vision.doc.tenGoals.length === 4 && mem.vision.doc.tenGoals[0].lines.join('|') === 'First line|Second line', mem.vision.doc.tenGoals);
  ok('fits a phone', (await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0);
  await page.evaluate(() => { S.view = 'ywamgp'; render(); });
  await page.waitForTimeout(400);
  ok('the YWAM GP page has a card opening it', !!(await page.$('#vsCard #vsOpen')));
  await ctx.close();
}
{
  const { ctx, page } = await open('nel');
  await page.evaluate(() => { S.view = 'ywamgp'; render(); }); await page.waitForTimeout(400);
  ok('outside the beta: no vision card on the YWAM GP page, and no 🧪 Beta in the menu', !(await page.$('#vsCard')) && !(await page.evaluate(() => /🧪/.test(document.getElementById('menuSheet') ? document.getElementById('menuSheet').textContent : ''))));
  await page.evaluate(() => { S.view = 'vision'; render(); }); await page.waitForTimeout(300);
  ok('… and ?view=vision goes to My Home instead', !(await page.$('#vsPage')) && (await page.evaluate(() => S.view)) === 'week');
  await ctx.close();
}
{
  const { ctx, page } = await open('ada');
  await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Campus Leadership'; render(); }); await page.waitForTimeout(300);
  ok('a beta tester with the beta view off sees the live view: no vision card on YWAM GP', await page.evaluate(() => { S.view = 'ywamgp'; render(); return !document.getElementById('vsCard'); }));
  /* ☰: the Beta row has its switch; the words open the Beta page (Dec 2026, Andrew) */
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.click('#menuBtn'); await page.waitForSelector('#menuBetaSw');
  ok('☰: no item prints “undefined” (the Beta row had no icon)', !/undefined/.test(await page.textContent('#menuRoot, .drawer').catch(() => '')) && !!(await page.$('.drawerBeta .drawerIcon svg')));
  ok('☰ → Beta carries its own switch, off', await page.$eval('#menuBetaSw', (b) => b.getAttribute('aria-checked') === 'false') && /Beta view off/.test(await page.textContent('#menuBetaState')));
  await page.click('#menuBetaSw'); await page.waitForTimeout(300);
  ok('… a tap turns the beta view on, the menu still open', (await page.evaluate(() => localStorage.getItem('gp-beta-view'))) === '1' && !!(await page.$('#menuBetaSw[aria-checked="true"]')) && /Beta view on/.test(await page.textContent('#menuBetaState')) && !!(await page.$('#betaBar')));
  await page.click('#menuBetaSw'); await page.waitForTimeout(300);
  ok('… and off again', (await page.evaluate(() => localStorage.getItem('gp-beta-view'))) === '0' && !(await page.$('#betaBar')));
  await page.click('.drawerBetaGo'); await page.waitForTimeout(300);
  ok('… a tap on the words opens the Beta page', await page.evaluate(() => S.view) === 'beta' && !!(await page.$('#betaList')) && !(await page.$('#menuBetaSw')));
  await page.evaluate(() => { S.view = 'beta'; render(); }); await page.waitForTimeout(400);
  await page.click('#betaViewBtn'); await page.waitForTimeout(300);
  ok('… the Beta view switch turns it on, and a bar says so', (await page.evaluate(() => localStorage.getItem('gp-beta-view'))) === '1' && !!(await page.$('#betaBar')));
  await page.evaluate(() => { S.view = 'ywamgp'; render(); }); await page.waitForTimeout(300);
  ok('… then the vision card shows, tagged 🧪 Beta', !!(await page.$('#vsCard')));
  await page.evaluate(() => { S.view = 'beta'; render(); }); await page.waitForTimeout(300);
  ok('☰ → Beta lists what is in beta, each 🧪', (await page.$$('[data-betarow]')).length === 27 && /In beta/.test(await page.textContent('[data-betarow="vision"]')));
  page.on('dialog', (d) => d.accept());
  await page.click('[data-betarel="vision|1"]'); await page.waitForTimeout(800);
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.waitForTimeout(200);
  ok('My Home has the vision on one line; a tap opens our values, the target and the goals', !!(await page.$('#vsHome:not([open])')) && /Typed on the page/.test(await page.textContent('.vsHomeWhy')));
  await page.click('#vsHome summary'); await page.waitForTimeout(150);
  if (process.env.VS_SHOTS) { await page.evaluate(() => document.getElementById('vsHome').scrollIntoView({ block: 'center' })); await page.screenshot({ path: process.env.VS_SHOTS + '/home-en.png' });
    await page.evaluate(() => { LANG = 'km'; S.vision.doc = Object.assign({}, S.vision.doc, { why: Object.keys(VS_KM)[0], ten: Object.keys(VS_KM)[1] }); render(); document.getElementById('vsHome').scrollIntoView({ block: 'center' }); }); await page.screenshot({ path: process.env.VS_SHOTS + '/home-km.png' }); await page.evaluate(() => { LANG = 'en'; render(); }); }
  ok('… and the whole plan is a tap away, with ← back to My Home', !!(await page.$('.vsHomeVals span')) && (await page.$$('.vsHomeIn li')).length > 0);
  await page.click('#vsHomeGo'); await page.waitForSelector('#vsPage'); await page.click('.pgB, #vsBack'); await page.waitForTimeout(200);
  ok('… back', (await page.evaluate(() => S.view)) === 'week' && !!(await page.$('#vsHome[open]')));
  await page.evaluate(() => { S.view = 'beta'; render(); }); await page.waitForTimeout(200);
  ok('an admin opens the Vision to everyone', mem.beta && mem.beta.open && !!mem.beta.open.vision && /Open to everyone/.test(await page.textContent('[data-betarow="vision"] .betaState')));
  ok('… Approve takes it off the waiting list, down to Approved', !(await page.$('[data-betaswipe="vision"]')) && !!(await page.$('#betaApproved')) && !!(await page.$('[data-betarow="vision"].done [data-betarel="vision|0"]')));
  await page.click('[data-betareject="hpbar"]'); await page.waitForTimeout(800);
  ok('… Reject takes a part off the list too, down to Rejected, off for everyone', !!(mem.beta.off && mem.beta.off.hpbar) && !(await page.$('[data-betarow="hpbar"]')) && !!(await page.$('[data-betagone="hpbar"]')));
  await page.click('[data-betaback="hpbar"]'); await page.waitForTimeout(800);
  ok('… and Bring it back puts it back on the waiting list', !!(await page.$('[data-betaswipe="hpbar"] [data-betareject="hpbar"]')));
  /* slide a part to the left to delete it (Dec 2026, Andrew) */
  const rr = await page.$eval('[data-betaswipe="cnight"] .betaRow', (e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.7, y: r.top + 20 }; });
  await page.mouse.move(rr.x, rr.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(rr.x - i * 18, rr.y); await page.mouse.up(); await page.waitForTimeout(350);
  ok('☰ → Beta: sliding a part to the left shows its Delete button', !!(await page.$('[data-betaswipe="cnight"].open')) && (await page.$eval('[data-betadel="cnight"]', (b) => getComputedStyle(b).visibility)) === 'visible');
  await page.click('[data-betadel="cnight"]'); await page.waitForTimeout(800);
  ok('… Delete switches it off for everyone and lists it under Rejected', !!(mem.beta.off && mem.beta.off.cnight) && !(await page.$('[data-betaswipe="cnight"]')) && !!(await page.$('[data-betagone="cnight"]')) && (await page.evaluate(() => featureOn_('cnight'))) === false);
  await page.click('[data-betaback="cnight"]'); await page.waitForTimeout(800);
  ok('… Bring it back puts it back in beta', !(mem.beta.off && mem.beta.off.cnight) && !!(await page.$('[data-betaswipe="cnight"]')) && (await page.evaluate(() => featureOn_('cnight'))) === true);
  const rr2 = await page.$eval('[data-betaswipe="wins"] .betaRow', (e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.7, y: r.top + 20 }; });
  await page.mouse.move(rr2.x, rr2.y); await page.mouse.down(); await page.mouse.move(rr2.x - 20, rr2.y); await page.mouse.move(rr2.x - 30, rr2.y); await page.mouse.up(); await page.waitForTimeout(350);
  ok('… a short slide snaps back closed', !(await page.$('[data-betaswipe="wins"].open')));
  await ctx.close();
}
{
  /* Accomplishments and Community Night in the menu are in beta (Dec 2026, Andrew) */
  let { ctx, page } = await open('ada', false);
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.click('#menuBtn'); await page.waitForTimeout(300);
  const live = await page.evaluate(() => ({ wins: !!document.querySelector('[data-menu-item="wins"]'), cninv: !!document.querySelector('[data-menu-item="cninv"]'), cnrota: !!document.querySelector('[data-menu-item="cnrota"]') }));
  ok('in the live view the menu has no Accomplishments and no Community Night', !live.wins && !live.cninv && !live.cnrota, JSON.stringify(live));
  const tw = await call('taskWinsGet', 'nel', '1234');
  ok('… and the server answers Accomplishments only to beta testers', !tw.ok && tw.err === 'beta', JSON.stringify(tw));
  await ctx.close();
  ({ ctx, page } = await open('ada', true));
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.click('#menuBtn'); await page.waitForTimeout(300);
  const bv = await page.evaluate(() => ({ wins: !!document.querySelector('[data-menu-item="wins"]'), cninv: !!document.querySelector('[data-menu-item="cninv"]'), cnrota: !!document.querySelector('[data-menu-item="cnrota"]') }));
  ok('… with the beta view on, they are there', bv.wins && bv.cninv && bv.cnrota, JSON.stringify(bv));
  await ctx.close();
}
{
  const { ctx, page } = await open('nel');
  await page.evaluate(() => { S.view = 'ywamgp'; render(); }); await page.waitForTimeout(400);
  ok('… then everyone sees it, without a Beta tag', !!(await page.$('#vsCard')) && !(await page.$('[data-betatag]')));
  await ctx.close();
}
{
  mem.beta = Object.assign({}, mem.beta, { off: Object.assign({}, (mem.beta || {}).off, { projects: true }) });   // the boxes as they are without Projects (tests/test-projects-ui.mjs has them with it)
  const { ctx, page } = await open('cla', true);
  await page.evaluate(() => { S.view = 'week'; render(); window.scrollTo(0, 0); }); await page.waitForTimeout(400);
  ok('My Home in beta: four widgets, the habit row in the dashboard, the verse on top as in the live view', (await page.$$('#hmWidgets [data-hmw]')).length === 4 && !!(await page.$('.miniDash #sec-habits, .miniDash .dashHabits, [data-dashblock="row:habits"]')) && await page.evaluate(() => { const v = document.getElementById('votdStrip'), c = document.querySelector('.myHero'); return !!v && !!c && !c.contains(v) && !!(v.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING); }) && !(await page.$('#hmQuarter')));
  /* beta follows live (Dec 2026, Andrew): the same round habits with their ▾ and streak badges, and the line between the card's parts */
  ok('beta follows live: the round habits with their ▾, and the line between the card’s parts', !!(await page.$('.myHero #sec-habits.dhSleek .dhDot')) && !!(await page.$('#dhMore')) && !(await page.$('.myHero #sec-habits .hRun')) && await page.$eval('.myHero .dashBlock[data-dashblock="row:habits"]', (e) => getComputedStyle(e).borderTopStyle === 'solid'));
  if (process.env.HW_SHOTS) { fs.mkdirSync(process.env.HW_SHOTS, { recursive: true }); await page.screenshot({ path: process.env.HW_SHOTS + '/beta-top.png', clip: { x: 0, y: 0, width: 390, height: 760 } }); }
  ok('… its numbers stay inside the box', await page.$eval('#hmWidgets [data-hmw="score"]', (w) => { const r = w.getBoundingClientRect(); return [...w.querySelectorAll('[data-hwds] .hwLWhen, [data-hwds] .hwLTxt')].every((x) => { const b = x.getBoundingClientRect(); return b.right <= r.right - 4 && b.left >= r.left; }); }));
  ok('… a Campus Director’s Scorecard is their own role’s numbers (only what the app counts); empty rocks, goals and tasks say so', (await page.$$('#hmWidgets [data-hmw="score"] [data-hwms]')).length === 4 && (await page.$$eval('#hmWidgets .hwSub', (e) => e.every((x) => x.textContent.trim()))));
  /* rocks, goals and tasks show what was written (Dec 2026, Andrew) — made-up words */
  await page.evaluate(() => new Promise((res) => { const Q = rkQ_('now'); let n = 0; const done = () => { if (++n === 4) res(); };
    run('saveRock', [S.auth.user, S.auth.pin, { campus: S.me.campus, dept: '_me', ministry: '', title: 'Plan the January staff retreat', owner: S.me.id, year: Q.year, q: Q.q, status: 'on', pct: 40 }], (d) => { if (d && d.rocks) S.rocks = d.rocks; done(); }, done);
    run('saveRock', [S.auth.user, S.auth.pin, { campus: S.me.campus, dept: '_me', ministry: '', title: 'Finish the base handbook', owner: S.me.id, year: Q.year, q: Q.q, status: 'off', pct: 10 }], (d) => { if (d && d.rocks) S.rocks = d.rocks; done(); }, done);
    run('saveGoals', [S.auth.user, S.auth.pin, thisWeek(), [{ text: 'Meet with each department director', pct: 100 }, { text: 'Write the newsletter', pct: 50 }, { text: 'Pray with the cafe team', pct: 0 }]], (d) => { if (d && d.goals) S.goals = d.goals; done(); }, done);
    run('getGpTasks', [S.auth.user, S.auth.pin], (g) => { const inbox = ((g && g.lists) || []).find((l) => l.scope === 'personal'); if (!inbox) return done();
      run('saveGpTask', [S.auth.user, S.auth.pin, { listId: inbox.id, title: 'Call the printer about the booklet', due: todayStr() }], (d) => { if (d && d.lists) { S.gpt = d; } done(); }, done); }, done);
  })); await page.evaluate(() => render()); await page.waitForTimeout(400);
  const wt = async (k) => page.$eval('[data-hmw="' + k + '"]', (e) => e.innerText);
  ok('… the rocks widget shows each rock’s words, with how far along', /Plan the January staff retreat/.test(await wt('rocks')) && /Finish the base handbook/.test(await wt('rocks')) && (await page.$$('[data-hmw="rocks"] [data-hwrock] .hwLBar')).length >= 2, await wt('rocks'));
  ok('… the goals widget shows this week’s goals, the done one ticked', /Meet with each department director/.test(await wt('goals')) && /Write the newsletter/.test(await wt('goals')) && (await page.$$('[data-hmw="goals"] [data-hwgoal] .hwLBar')).length === 3 && (await page.$$('[data-hmw="goals"] .hwLine.done')).length === 1, await wt('goals'));
  ok('… the tasks widget shows what is due', /Call the printer about the booklet/.test(await wt('tasks')) && /Today/.test(await wt('tasks')), await wt('tasks'));
  /* Dec 2026, Uriah: every open task of mine (one with no day too), leadership's scorecard, and the four widgets one size on an iPad */
  await page.evaluate(() => new Promise((res) => {
    const inbox = (S.gpt.lists || []).find((l) => l.scope === 'personal');
    run('saveGpTask', [S.auth.user, S.auth.pin, { listId: inbox.id, title: 'Think about the retreat venue' }], (d) => { if (d && d.lists) S.gpt = d;
      run('saveLeadScore', [S.auth.user, S.auth.pin, { name: 'Leaders met one-on-one', goal: 4, dir: 'gte' }], (m) => {
        const id = m.score[0].id, last = m.weeks[1].key;
        run('saveLeadScoreValue', [S.auth.user, S.auth.pin, id, last, 5], () => {
          run('getMyBoot', [S.auth.user, S.auth.pin], (b) => { S.leadScore = b.leadScore; res(); }, res); }, res); }, res); }, res);
  })); await page.evaluate(() => render()); await page.waitForTimeout(300);
  ok('… the tasks widget lists every open task of mine, one with no day too', /Think about the retreat venue/.test(await wt('tasks')), await wt('tasks'));
  ok('… the leadership meeting’s scorecard is there too, for those who aren’t Campus Directors', await page.evaluate(() => { const d = S.dirScore, m = S.myScore; S.dirScore = null; S.myScore = null; const h = hwWidgetsHtml_(); S.dirScore = d; S.myScore = m; return /100%/.test(h) && /1 of 1/.test(h); }));
  await page.setViewportSize({ width: 820, height: 1180 }); await page.waitForTimeout(300);
  const hs = await page.$$eval('#hmWidgets [data-hmw]', (e) => e.map((x) => Math.round(x.getBoundingClientRect().height)));
  ok('… on an iPad the four widgets are one size', hs.length === 4 && Math.max(...hs) - Math.min(...hs) <= 1, hs.join(','));
  if (process.env.HW_SHOTS) { await page.addStyleTag({ content: 'nav.bottom{display:none!important}' }); const r = await page.$eval('.hwSec', (e) => e.getBoundingClientRect().top + scrollY), bt = await page.$eval('#hmWidgets', (e) => e.getBoundingClientRect().bottom + scrollY);
    await page.screenshot({ path: process.env.HW_SHOTS + '/widgets-ipad.png', clip: { x: 0, y: r - 8, width: 820, height: bt - r + 16 }, fullPage: true }); }
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(200);
  await page.click('[data-hmw="score"]'); await page.waitForTimeout(900);
  if (process.env.HW_SHOTS) await page.screenshot({ path: process.env.HW_SHOTS + '/scorecard-page.png' });
  ok('… opened, it is my own scorecard: a row a number with thirteen weeks, nothing folded away in another format, and a way to the meeting’s', (await page.$$('#hmFull #msCard [data-msrow]')).length >= 8 && (await page.$$('#hmFull #msCard [data-msrow] [data-msstar]')).length === (await page.$$('#hmFull #msCard [data-msrow]')).length && (await page.$$eval('#msCard [data-msrow] .msStrip', (e) => e.every((x) => x.children.length === 13))) && !(await page.$('#hmFull #dsCard')) && !!(await page.$('#hwOpenMeet')));
  ok('… nothing wider than the phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  /* stars: up to three of my numbers go on the leadership team's scorecard */
  await page.click('[data-msstar="app:staff:intl"]'); await page.waitForTimeout(400);
  ok('… a number with no goal isn’t starred yet: its goal is asked right under it, last week’s figure filled in, and nothing is saved', !!(await page.$('[data-msrow="app:staff:intl"] + #msStarGoal #msStarGoalIn')) && !(await page.$('#msGoalsForm')) && !((mem['myScore:siemreap'] || {}).people || {}).cla);
  await page.fill('#msStarGoalIn', ''); await page.click('#msStarGo'); await page.waitForTimeout(300);
  ok('… with no goal typed it still isn’t saved', !!(await page.$('#msStarGoal')) && !((mem['myScore:siemreap'] || {}).people || {}).cla);
  await page.fill('#msStarGoalIn', '1'); await page.click('#msStarGo'); await page.waitForTimeout(700);
  ok('… a goal of my own turns its weeks green or red', /≥ 1/.test(await page.textContent('[data-msrow="app:staff:intl"] .msVal')) && (await page.$$('[data-msrow="app:staff:intl"] .msStrip i.on, [data-msrow="app:staff:intl"] .msStrip i.off')).length >= 1, await page.textContent('[data-msrow="app:staff:intl"]'));
  ok('… and in the same tap the star is kept, and it leads the list', !(await page.$('#msStarGoal')) && (await page.$eval('#msCard [data-msrow]', (e) => e.getAttribute('data-msrow'))) === 'app:staff:intl' && !!(await page.$('[data-msstar="app:staff:intl"][aria-pressed="true"]')) && /1 of 3/.test(await page.textContent('#msStarN')) && (mem['myScore:siemreap'].people.cla.stars || []).join() === 'app:staff:intl', mem['myScore:siemreap']);
  /* a goal is a button: tap it, − / +, Save — the star stays where it was */
  await page.click('[data-msgoaledit="app:staff:intl"]'); await page.waitForSelector('#msStarGoalIn');
  await page.click('#msGoalMore'); await page.click('#msGoalMore');
  const typedGoal = await page.inputValue('#msStarGoalIn'); await page.click('#msStarGo'); await page.waitForTimeout(700);
  ok('a tap on a goal opens it with − and +, and Save keeps the new goal and the star', typedGoal === '3' && mem['myScore:siemreap'].people.cla.goals['app:staff:intl'].goal === 3 && (mem['myScore:siemreap'].people.cla.stars || []).join() === 'app:staff:intl' && !(await page.$('#msStarGoal')), [typedGoal, mem['myScore:siemreap']]);
  await page.click('[data-msgoaledit="app:staff:intl"]'); await page.waitForSelector('#msStarGoalIn'); await page.fill('#msStarGoalIn', '1'); await page.click('#msStarGo'); await page.waitForTimeout(700);
  ok('… the day of the meeting (and the day before) My Home says what of mine is off track', await page.evaluate(() => { const keep = S.myScore.meetDay, d = new Date(todayStr() + 'T12:00:00').getDay(); const out = [];
    S.myScore.meetDay = d; out.push(/data-msprep="today"/.test(msPrepHtml_()) && /data-msprepoff/.test(msPrepHtml_()) && /International staff/.test(msPrepHtml_()));
    S.myScore.meetDay = (d + 1) % 7; out.push(/data-msprep="tomorrow"/.test(msPrepHtml_()));
    S.myScore.meetDay = (d + 3) % 7; out.push(msPrepHtml_() === '');
    S.myScore.meetDay = keep; return out.every(Boolean); }));
  ok('… in a quarter’s last weeks the card asks whether the stars are still right', await page.evaluate(() => { const keep = window.rkWeeksLeft_; window.rkWeeksLeft_ = () => 2; const a = /id="msQEnd"/.test(msCardHtml_()); window.rkWeeksLeft_ = () => 9; const b = !/id="msQEnd"/.test(msCardHtml_()); window.rkWeeksLeft_ = keep; return a && b; }));
  if (process.env.HW_SHOTS) await page.screenshot({ path: process.env.HW_SHOTS + '/my-scorecard.png', fullPage: true });
  ok('… the meeting’s scorecard has the starred number, read only, saying whose', await page.evaluate(() => new Promise((res) => run('getLeadMeeting', [S.auth.user, S.auth.pin], (m) => { S.meet = m; const r = (m.score || []).find((x) => x.star); const h = r ? lmScoreRowHtml_(r, false) : ''; res(!!r && /International staff/.test(h) && /starred by Cla/.test(h) && !/data-lmval=/.test(h) && !/data-lmscoreedit/.test(h)); }, () => res(false)))));
  ok('… a number typed by hand is no longer on the meeting’s scorecard, and the page says so', await page.evaluate(() => { S.meet.score.unshift({ id: 'sc_typed', name: 'Typed by hand', src: 'manual', goal: 1, dir: 'gte', vals: {} });
    const h = lmScoreHtml_(false), okk = !/Typed by hand/.test(h) && /id="lmTypedGone"/.test(h) && /International staff/.test(h); S.meet.score.shift(); return okk; }));
  ok('… a star made on another phone shows when the meeting opens, and one taken off goes', await page.evaluate(() => { const keep = S.rocks.slice();
    S.rocks.push({ id: 'rk_old', campus: S.me.campus, dept: '_me', ministry: '', owner: 'someone', star: true, title: 'Old', year: 2026, q: 4 });
    rocksStarsFromMeet_({ campus: S.me.campus, starRocks: [{ id: 'rk_new', campus: S.me.campus, dept: '_me', ministry: '', owner: 'other', star: true, title: 'New', year: 2026, q: 4 }] });
    const okk = S.rocks.some((r) => r.id === 'rk_new') && !S.rocks.some((r) => r.id === 'rk_old'); S.rocks = keep; return okk; }));
  await page.click('#hmBack'); await page.waitForTimeout(900);
  if (process.env.HW_SHOTS) { fs.mkdirSync(process.env.HW_SHOTS, { recursive: true });
    for (const th of ['light', 'dark']) { await page.evaluate((x) => document.documentElement.setAttribute('data-theme', x), th); await page.waitForTimeout(150);
      const r = await page.$eval('.hwSec', (e) => e.getBoundingClientRect().top + scrollY), b = await page.$eval('#hmWidgets', (e) => e.getBoundingClientRect().bottom + scrollY);
      await page.screenshot({ path: process.env.HW_SHOTS + '/widgets-' + th + '.png', clip: { x: 0, y: r - 8, width: 390, height: b - r + 16 }, fullPage: true }); }
    await page.evaluate(() => document.documentElement.removeAttribute('data-theme')); }
  ok('… the bar says how many parts are in beta and opens the list; the widgets carry 🧪 Beta', /[0-9] parts in beta/.test(await page.textContent('#betaBar').catch(() => '')) && !!(await page.$('.hwSec [data-betatag="home"]')));
  await page.$eval('[data-hmw="rocks"]', (e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(150);
  const y0 = await page.evaluate(() => scrollY);
  const frame = async (n) => { if (process.env.HW_SHOTS) await page.screenshot({ path: process.env.HW_SHOTS + '/zoom-' + n + '.png' }); };
  await page.evaluate(() => { HW_OPEN_MS = 2400; HW_CLOSE_MS = 2400; });   // slowed down, to see it moving
  await page.click('[data-hmw="rocks"]'); await page.waitForTimeout(250); await frame('open-1');
  const mid = await page.evaluate(() => { const L = document.querySelector('.hwApp'); return L ? { t: getComputedStyle(L).transform, ghost: !!L.querySelector('.hwGhost [data-hwrock]'), hidden: getComputedStyle(document.querySelector('[data-hmw="rocks"]')).visibility === 'hidden', full: !!document.querySelector('#main #hmFull') } : null; });
  ok('opening a widget: the page grows out of the widget, its face growing with it, the widget itself hidden', !!mid && mid.t !== 'none' && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(mid.t) && mid.ghost && mid.hidden && !mid.full, JSON.stringify(mid));
  await page.waitForTimeout(500); await frame('open-2'); await page.waitForTimeout(2200);
  ok('a widget opens its page, with ← Home', !!(await page.$('#hmFull[data-hmfull="rocks"] #hmQuarter')) && !!(await page.$('#hmBack')) && !(await page.$('.hwApp')));
  await page.click('#hmBack'); await page.waitForTimeout(700); await frame('close-1');
  const mid2 = await page.evaluate(() => { const L = document.querySelector('.hwApp'); const w = document.querySelector('[data-hmw="rocks"]'); return { layer: !!L, hidden: !!w && getComputedStyle(w).visibility === 'hidden', full: !!document.querySelector('#main #hmFull') }; });
  await page.waitForTimeout(700); await frame('close-2');
  ok('… ← Home shrinks the page back into its widget, the widgets already behind it', mid2.layer && mid2.hidden && !mid2.full, JSON.stringify(mid2));
  await page.waitForTimeout(1600); await page.evaluate(() => { HW_OPEN_MS = 460; HW_CLOSE_MS = 400; });
  ok('… ← Home goes back to the widgets, where you were on the page', !(await page.$('#hmFull')) && (await page.$$('#hmWidgets [data-hmw]')).length === 4 && !(await page.$('.hwApp')) && Math.abs((await page.evaluate(() => scrollY)) - y0) < 4 && (await page.$eval('[data-hmw="rocks"]', (e) => getComputedStyle(e).visibility)) === 'visible');
  ok('the verse of the day sits under your photo, above the streak line', await page.evaluate(() => { const v = document.getElementById('votdStrip'); return !!v && !!v.previousElementSibling && v.previousElementSibling.classList.contains('miniDashHead'); }));
  await page.$eval('[data-hmw="tasks"]', (e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(100);
  await page.click('[data-hmw="tasks"]'); await page.waitForTimeout(900);
  ok('the Tasks widget opens GP Tasks itself, the whole list', await page.evaluate(() => S.view === 'tasks' && !S.hmOpen) && !!(await page.$('#gptBack')) && !(await page.$('.hwApp')));
  await page.waitForTimeout(500); await page.click('#gptBack'); await page.waitForTimeout(900);
  ok('… back to My Home shrinks it back into the widget', await page.evaluate(() => S.view === 'week') && !!(await page.$('[data-hmw="tasks"]')) && !(await page.$('.hwApp')) && (await page.$eval('[data-hmw="tasks"]', (e) => getComputedStyle(e).visibility)) === 'visible');
  for (const k of ['goals', 'tasks', 'score']) { await page.evaluate((k) => { S.hmOpen = k; render(); }, k); await page.waitForTimeout(200); }
  ok('… every widget’s page draws', !!(await page.$('#hmFull[data-hmfull="score"]')));
  await page.evaluate(() => { S.hmOpen = null; render(); });
  await ctx.close();
}
{
  const { ctx, page } = await open('nel');
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.waitForTimeout(400);
  ok('outside the beta My Home is as it was: no widgets', !(await page.$('#hmWidgets')) && !!(await page.$('#hmToday')));
  await ctx.close();
}
/* ---------- your health bar (beta part hpbar) ---------- */
{
  const shots = process.env.HP_SHOTS; if (shots) fs.mkdirSync(shots, { recursive: true });
  let { ctx, page } = await open('ada', true);
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.waitForTimeout(300);
  ok('health bar (beta): a row after the habits and a bar under the photo; the small ring steps aside', !!(await page.$('[data-dashblock="row:habits"] + [data-dashblock="row:hp"] #hpRow')) && !!(await page.$('.miniDashHead .hpAv .hpAvBar')) && !(await page.$('.miniDashHead .hmHealth')));
  ok('… the bar under the photo has a heart beside it and the word Health', !!(await page.$('.miniDashHead .hpAv .hpAvLine .hpAvHeart')) && /^Health$/i.test((await page.textContent('.miniDashHead .hpAv .hpAvLbl')).trim()));
  ok('… with no check-in the blocks are empty and it asks you to check in', (await page.$$('#hpRow .hpSeg i')).length === 10 && (await page.$$('#hpRow .hpSeg i.on')).length === 0 && /Check in to fill your bar/.test(await page.textContent('#hpRow')) && (await page.getAttribute('#hpRow .hpMain', 'data-gohealth')) === 'open');
  const wk = await page.evaluate(() => thisWeek());
  await ctx.close();
  await call('saveMyWeek', 'ada', '1234', wk - 1, { lonely: 4, clarity: 7, growth: 6, exercise: true, quietTime: true, oneOnOne: false, porn: false, debt: false });
  await call('saveMyWeek', 'ada', '1234', wk, { lonely: 2, clarity: 8, growth: 8, exercise: true, quietTime: true, oneOnOne: true, porn: false, debt: false });
  ({ ctx, page } = await open('ada', true));
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.waitForTimeout(300);
  const st = await page.evaluate(() => { const H = homeHealth_(); return { v: H.score, p: H.prevScore, on: document.querySelectorAll('#hpRow .hpSeg i.on').length, num: document.querySelector('#hpRow .hpNum').textContent, tone: document.querySelector('#hpRow').className, bar: document.querySelector('.hpAvBar i').style.width, sub: document.querySelector('#hpRow .hpSub').textContent }; });
  ok('… a good week: blocks filled to the score, green, the change since last week', st.v !== null && st.on === Math.round(st.v) && st.num === st.v.toFixed(1) && /tone-hi/.test(st.tone) && st.bar === Math.round(st.v * 10) + '%' && /▲/.test(st.sub) && /week/.test(st.sub), JSON.stringify(st));
  if (shots) for (const th of ['light', 'dark']) { await page.evaluate((x) => { document.documentElement.setAttribute('data-theme', x); }, th); await page.waitForTimeout(150);
    const b = await page.$eval('.myHero', (e) => { const r = e.getBoundingClientRect(); return r.bottom + scrollY; });
    await page.screenshot({ path: shots + '/hp-good-' + th + '.png', clip: { x: 0, y: 0, width: 390, height: b + 8 }, fullPage: true }); }
  ok('… the score sits beside the bar under the photo', (await page.textContent('.hpAvNum')).trim() === st.v.toFixed(1));
  await page.click('.hpAvBtn'); await page.waitForTimeout(300);
  const bk = await page.evaluate(() => ({ open: !!document.getElementById('hpSheet'), score: (document.getElementById('hpSheetScore') || {}).textContent, parts: document.querySelectorAll('#hpSheetList [data-hppart]').length,
    year: (document.getElementById('hpSheetYear') || {}).textContent || '', up: document.querySelectorAll('#hpSheetList .up').length, view: S.view, lonely: (document.querySelector('[data-hppart="lonely"] .hpPartPts') || {}).textContent }));
  ok('… a tap on it opens the breakdown: the score, each answer out of 10, this year’s average, ▲ where it rose', bk.open && bk.score === st.v.toFixed(1) && bk.parts >= 8 && /2 check-ins/.test(bk.year) && bk.up >= 2 && bk.lonely === '8' && bk.view === 'week', JSON.stringify(bk));
  if (shots) await page.screenshot({ path: shots + '/hp-breakdown.png' });
  await page.click('#hpSheetX'); await page.waitForTimeout(150);
  ok('… and ✕ closes it', !(await page.$('#hpSheet')));
  await page.click('#hpRow .hpMain'); await page.waitForTimeout(300);
  ok('… one line between each part of the card: none for the empty schedule row', await page.evaluate(() => { const b = document.querySelector('[data-dashblock="row:sched"]'); return !b || getComputedStyle(b).borderTopWidth === '0px'; }));
  ok('… a tap opens Health', await page.evaluate(() => S.view === 'health'));
  await ctx.close();
  await call('saveMyWeek', 'ada', '1234', wk, { lonely: 9, clarity: 2, growth: 2, exercise: false, quietTime: false, oneOnOne: false, porn: false, debt: false });
  ({ ctx, page } = await open('ada', true));
  await page.evaluate(() => { document.documentElement.removeAttribute('data-theme'); S.view = 'week'; render(); }); await page.waitForTimeout(300);
  ok('… a hard week: red, ▼, and a kind line to your mentor', /tone-lo/.test(await page.getAttribute('#hpRow', 'class')) && /▼/.test(await page.textContent('#hpRow .hpSub')) && !!(await page.$('#hpRow .hpHard[data-gomentorship]')) && !!(await page.$('.hpAvBar i.lo')));
  if (shots) for (const th of ['light', 'dark']) { await page.evaluate((x) => { document.documentElement.setAttribute('data-theme', x); }, th); await page.waitForTimeout(150);
    const b = await page.$eval('.myHero', (e) => { const r = e.getBoundingClientRect(); return r.bottom + scrollY; });
    await page.screenshot({ path: shots + '/hp-hard-' + th + '.png', clip: { x: 0, y: 0, width: 390, height: b + 8 }, fullPage: true }); }
  await ctx.close();
  ({ ctx, page } = await open('ada', false));
  await page.evaluate(() => { S.view = 'week'; render(); }); await page.waitForTimeout(300);
  ok('… with the beta view off, My Home is as it was', !(await page.$('#hpRow')) && !(await page.$('.hpAvBar')));
  await ctx.close();
}
ok('no script errors', errors.length === 0, errors);
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
