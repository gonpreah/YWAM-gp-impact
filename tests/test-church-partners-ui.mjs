/* Church Partnerships' pages (teams/80-churchp.js) against the real api.js: starting from the base's own churches, the Dashboard, a church's page,
   planning a visit and writing it down, what they asked for, the week's prayer list. Every name is made up. CPT_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('church-ui'), SHOTS = process.env.CPT_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Leadership Development', ministry: 'Church Partnerships', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id } }, o);
mem.staff = [mk({ id: 'cho', name: 'Cho Vann', leads: ['Leadership Development|Church Partnerships'] }), mk({ id: 'dee', name: 'Dee Som' }), mk({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' }), mk({ id: 'dir', name: 'Dir Lead', dept: 'Campus Leadership', ministry: 'Leadership Development' }), mk({ id: 'poi', name: 'Poi Pet', campus: 'poipet' })];
mem['churches:siemreap'] = { list: [{ id: 'chA', name: 'River Church', place: 'By the river', times: 'Sunday 8:00', lang: 'km', people: ['cal'] }, { id: 'chB', name: 'Hill Church', place: 'On the hill' }, { id: 'chC', name: 'Lake Church' }] };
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
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html' + (o.q || '')); await page.waitForSelector('nav.bottom button', { state: 'attached' }); if (o.q === undefined) { await page.waitForTimeout(500); await page.evaluate(() => { S.view = 'ministry'; render(); }); }
  await page.waitForTimeout(700); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => { scrollTo(0, 0); const n = document.querySelector('nav.bottom'); if (n && innerWidth < 700) n.style.visibility = 'hidden'; document.querySelectorAll('.toast,#toast,#msg').forEach((e) => { e.style.visibility = 'hidden'; }); }); await p.waitForTimeout(250); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const tab = async (p, k) => { await p.click('.mmTabs [data-mmtab="' + k + '"]'); await p.waitForTimeout(250); };


const iso = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10), doc = () => mem['churchp:siemreap'];
const say = async (u, op, x) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn: 'cptSave', args: [u, '1234', op, x] }), headers: new Map() }, {})).text());
const p = await open('cho');
ok('it opens on its own Dashboard; few tabs', !!(await p.$('#cptDash')) && (await txt(p, '.mmTabs')).replace(/\s+/g, ' ').trim() === 'Dashboard Churches Our plan', await txt(p, '.mmTabs'));
ok('with nothing yet it says how to start, and offers the churches our staff go to', /Which churches do we walk with/.test(await txt(p, '#cptHero')) && (await p.$$('#cptOffer .chip')).length === 3); await shot(p, 'empty');
await p.click('[data-cpt="offer|chA"]'); await p.click('[data-cpt="offer|chB"]'); ok('ticked; one button', /Make 2 our partners/.test(await txt(p, '[data-cpt="offerGo"]'))); await p.click('[data-cpt="offerGo"]'); await p.waitForTimeout(500);
ok('both are partners, waiting for a first visit', /2 churches are waiting/.test(await txt(p, '#cptHero')) && (await p.$$('#cptWait .cptRow')).length === 2 && /No visit written down yet/.test(await txt(p, '#cptWait')));
/* a church of our own */
await tab(p, 'cptlist'); ok('Churches: a card each, how it stands in words', (await p.$$('.cptCard')).length === 2 && /Visit is due/.test(await txt(p, '.cptCard'))); await p.click('[data-cpt="add"]'); await p.fill('#cptf_name', 'Grace House'); await p.fill('#cptf_place', 'Mango village'); await p.click('[data-cpt="kind|lead"]'); await p.click('[data-cpt="every|30"]');
ok('typing keeps through a redraw', (await p.inputValue('#cptf_name')) === 'Grace House' && (await p.inputValue('#cptf_place')) === 'Mango village' && (await p.$$('.cptForm .chip.on')).length === 2); await p.fill('#cptf_pastor', 'Pastor G'); await p.fill('#cptf_contact', '000 333 444'); await p.fill('#cptf_size', '40'); await p.fill('#cptf_before', iso(-75)); await shot(p, 'form-church');
await tab(p, 'cptdash'); ok('the other tab still opens with a form half done', !!(await p.$('#cptDash'))); await tab(p, 'cptlist'); ok('… and it is still there', (await p.inputValue('#cptf_pastor')) === 'Pastor G');
await p.click('[data-cpt="save"]'); await p.waitForTimeout(500); ok('saved, and its page is open', /Grace House[\s\S]*We lead it · about 40 people[\s\S]*Pastor G · 000 333 444/.test(await txt(p, '#cptInfo')) && (await p.getAttribute('#cptInfo a[href^="tel:"]', 'href')) === 'tel:000333444', await txt(p, '#cptInfo'));
const G = doc().churches.find((c) => c.name === 'Grace House').id;
/* plan a visit */
await p.click('#cptInfo [data-cpt^="plan|"]'); await p.fill('#cptf_date', iso(4)); await p.fill('#cptf_time', '09:00'); await p.click('[data-cpt="what|preach"]'); await p.fill('#cptForm [data-ppickq="cptwho"]', 'Cal'); await p.click('[data-ppickit="cptwho|cal"]'); await p.waitForTimeout(150); ok('who goes: anyone on the campus; the day kept', /Cal Fay/.test(await txt(p, '#cptForm')) && (await p.inputValue('#cptf_date')) === iso(4)); await shot(p, 'form-plan');
await p.click('[data-cpt="save"]'); await p.waitForTimeout(500); ok('planned, on the church’s page', /Going/.test(await txt(p, '#cptInfo .cptTag')) && /9:00 AM · Cho, Cal|Cho, Cal/.test(await txt(p, '#cptVisits')) && mem.gpTasks.tasks.some((t) => t.title === 'Visit Grace House' && t.assignees.length === 2), await txt(p, '#cptVisits'));
await tab(p, 'cptlist'); ok('the tab itself is the whole list again', (await p.$$('.cptCard')).length === 3); await tab(p, 'cptdash'); ok('the Dashboard: coming up, and no longer waiting', /Grace House/.test(await txt(p, '#cptNext')) && !/Grace House/.test(await txt(p, '#cptWait')));
/* I visited a church */
await p.click('[data-cpt="visited"]'); await p.click('[data-cpt="save"]'); ok('which church is asked first', !!(await p.$('#cptForm'))); await p.selectOption('#cptf_church', '_new'); await p.fill('#cptf_newName', 'New Dawn'); await p.click('[data-cpt="day|' + iso(-1) + '"]'); await p.click('[data-cpt="what|pray"]'); await p.fill('#cptf_there', '25'); await p.fill('#cptf_salv', '1'); await p.fill('#cptf_did', 'They sang for us'); await p.click('[data-cpt="nk|bibles"]'); await p.fill('#cptf_nt', 'About twenty'); await p.click('[data-cpt="nx|30"]');
ok('everything typed is still there after the taps', (await p.inputValue('#cptf_newName')) === 'New Dawn' && (await p.inputValue('#cptf_there')) === '25' && (await p.inputValue('#cptf_did')) === 'They sang for us' && (await p.inputValue('#cptf_next')) === iso(30)); ok('nothing wider than the phone', (await over(p)) <= 0, await over(p)); await shot(p, 'form-visit');
await p.click('[data-cpt="save"]'); await p.waitForTimeout(500); ok('saved: a new friend, a need, the next visit', doc().churches.some((c) => c.name === 'New Dawn') && /Bibles: About twenty[\s\S]*New Dawn/.test(await txt(p, '#cptNeeds')) && doc().visits.length === 3, await txt(p, '#cptNeeds'));
/* the day has come */
{ const v = doc().visits.find((x) => x.church === G); v.date = iso(-1); const R = doc().churches.find((c) => c.link === 'chA').id, HI = doc().churches.find((c) => c.link === 'chB').id; doc().churches.find((c) => c.id === R).before = iso(-140); await say('cho', 'need', { church: R, kind: 'team', text: 'A youth camp in the dry season' }); await say('cho', 'need', { church: HI, kind: 'chairs', text: 'Thirty more for Sundays' }); await say('dee', 'done', { church: HI, date: iso(-20), who: ['dee', 'cal'], what: ['worship', 'encourage'], there: 60, did: 'The new roof is on.' }); await say('cho', 'church', { name: 'Morning Star Fellowship of Sala Village', place: 'Behind the market', kind: 'support', every: 91, before: iso(-80), size: 120 }); }
await p.evaluate(() => { cptLoad_(true); }); await p.waitForTimeout(400); ok('a day gone by: how did it go?', /How did it go[\s\S]*Grace House/.test(await txt(p, '#cptHow'))); await shot(p, 'dash');
await p.click('#cptHow [data-cpt^="tell|"]'); ok('… the plan is filled in', /Grace House/.test(await txt(p, '#cptForm h2')) && !!(await p.$('[data-cpt="what|preach"].on')) && /Cal Fay/.test(await txt(p, '#cptForm'))); await p.fill('#cptf_there', '48'); await p.click('[data-cpt="save"]'); await p.waitForTimeout(500); ok('written down', !(await p.$('#cptHow')) && doc().visits.find((x) => x.church === G).status === 'done');
/* needs */
await p.click('[data-cpt^="askTeam|"]'); await p.waitForTimeout(600); ok('a team asked for goes to Outreach Teams', /haven’t answered yet/.test(await txt(p, '#cptNeeds')) && mem.gpTasks.tasks.some((t) => t.status === 'request' && /River Church/.test(t.title))); await p.click('[data-cptneed] [data-cpt$="|done"]'); await p.waitForTimeout(400); ok('one is done with a tap', doc().needs.filter((n) => n.st === 'done').length === 1);
/* pray */
ok('three churches to pray for, names only', (await p.$$('#cptPray .cptPray span')).length === 3 && !/camp|Bibles|Pastor/.test(decodeURIComponent(await p.getAttribute('#cptTg', 'href')))); const turn = await p.evaluate(() => { const T = cptSt_(), t0 = T.d.today, seen = {}; for (let i = 0; i < 6; i++) { T.d.today = addDaysISO_(t0, i * 7); cptPray_().forEach((c) => { seen[c.id] = 1; }); } T.d.today = t0; return Object.keys(seen).length; }); ok('… and everyone has their turn', turn === 5, turn);
/* a church's page, resting */
await p.click('#cptNeeds'); await p.evaluate((g) => { document.querySelector('.mmTabs [data-mmtab="cptlist"]').click(); }, G); await p.waitForTimeout(200); await shot(p, 'list'); await p.click('[data-cpt="open|' + G + '"]'); await p.waitForTimeout(200); await shot(p, 'one');
await p.click('[data-cpt="edit|' + G + '"]'); await p.click('[data-cpt="rest"]'); await p.fill('#cptRestWhy', 'They moved away'); await p.click('[data-cpt="restGo"]'); await p.waitForTimeout(400); ok('put to rest, its history still there', /At rest/.test(await txt(p, '#cptInfo')) && /They moved away/.test(await txt(p, '#cptInfo')) && /about 48 there/.test(await txt(p, '#cptVisits')));
await tab(p, 'cptlist'); ok('… and apart in the list', /At rest · 1/.test(await txt(p, '#cptRest')) && (await p.$$('.cptPage > .cptCards .cptCard')).length === 4); await say('cho', 'back', { id: G }); for (let i = 1; i < 4; i++) await say('cho', 'church', { name: 'Village Church ' + i, kind: 'support' }); await p.evaluate(() => { cptLoad_(true); }); await p.waitForTimeout(400);
await p.fill('[data-cptq]', 'market'); ok('find one by its place, without losing the box', (await p.$$eval('.cptCard', (x) => x.filter((e) => !e.hidden).length)) === 1 && (await p.evaluate(() => document.activeElement.hasAttribute('data-cptq')))); await p.fill('[data-cptq]', 'zzz'); ok('… none by that name says so', await p.isVisible('#cptNoFind')); await p.fill('[data-cptq]', '');
ok('its numbers count themselves', (await p.evaluate(() => autoMetricsFor('siemreap', 'Leadership Development', 'Church Partnerships').length)) === 5 && (mem.entries || []).some((r) => r.metric === 'Partner Churches Supported' && r.by === 'tool:cp'));
const srvSame = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8').match(/CPT_AUTO = \{ 'Church Partnerships': (\[[^\]]+\])/)[1].replace(/'/g, '"'); ok('the page and the server name the same ones', JSON.stringify(JSON.parse(srvSame)) === JSON.stringify(await p.evaluate(() => CPT_AUTO_METRICS)));
await p.click('.mmTabs [data-mmtab="mmplan"]'); await p.waitForTimeout(300); ok('Our plan as in every ministry', !!(await p.$('#mmPlan')));
/* a member without the lead; Khmer; wide; a small target */
const k = await open('dee', { lang: 'km', theme: 'dark', w: 320 }); for (const x of ['cptdash', 'cptlist']) { await tab(k, x); ok('Khmer, dark, 320px, ' + x + ': nothing runs off', (await over(k)) <= 0 && /[ក-៿]/.test(await txt(k, '.mmPane')), await over(k)); await shot(k, 'km-' + x); }
await k.click('.cptCard'); await k.waitForTimeout(150); await shot(k, 'km-one'); ok('… nor a church’s page', (await over(k)) <= 0); await k.click('#cptInfo [data-cpt^="visited|"]'); await k.click('[data-cpt="nk|other"]'); await k.click('[data-cpt="nx|14"]'); ok('… nor the form', (await over(k)) <= 0, await over(k)); await shot(k, 'km-form');
const tiny = await k.$$eval('.cptPage button, .cptPage a, .cptPage input, .cptPage select, .cptPage summary', (l) => l.filter((e) => e.offsetParent && e.getBoundingClientRect().height < 41.5 && !e.closest('.ppick')).map((e) => e.className + ' ' + Math.round(e.getBoundingClientRect().height))); ok('everything to tap is big enough', !tiny.length, tiny);
const w = await open('cho', { wide: true }); await shot(w, 'wide'); await tab(w, 'cptlist'); await shot(w, 'wide-list'); await w.click('[data-cpt="open|' + G + '"]'); await w.waitForTimeout(150); await shot(w, 'wide-one');
ok('one call for the page, however many tabs', calls.filter((x) => x === 'cptGet').length <= 5, calls.filter((x) => x === 'cptGet').length); ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
