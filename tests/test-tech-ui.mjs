/* Technical's pages (teams/77-tech.js) against the real api.js: Dashboard, Jobs, the schedule with every A/C, and Tools with the power tools'
   statuses. Every name is made up; the rooms are the app's own starting ones. TC_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('tech-ui'), SHOTS = process.env.TC_SHOTS || '';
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
mem.staff = [mk({ id: 'tom', name: 'Tom Tech', leads: ['Skills Training|Technical'] }), mk({ id: 'pov', name: 'Pov Pipe' }), mk({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' })];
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
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-ops-test', '1'); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html' + (o.q || '')); await page.waitForSelector('nav.bottom button', { state: 'attached' }); if (o.q === undefined) { await page.waitForTimeout(500); await page.evaluate(() => { S.view = 'ministry'; render(); }); }
  await page.waitForTimeout(700); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const tab = async (p, k) => { await p.click('.mmTabs [data-mmtab="' + k + '"]'); await p.waitForTimeout(250); };


const p = await open('tom'), iso = (n) => new Date(Date.now() + 7 * 36e5 - n * 864e5).toISOString().slice(0, 10);
ok('Technical opens on its Dashboard', !!(await p.$('#tcDash')) && (await txt(p, '.mmTabs')).replace(/\s+/g, ' ').trim() === 'Dashboard Jobs Schedule Rooms Tools Our plan', await txt(p, '.mmTabs'));
ok('with nothing yet, it says where to start', /Let’s put every A\/C/.test(await txt(p, '#tcHero'))); await p.click('[data-tc="goAdd"]'); await p.waitForTimeout(200);
ok('every room is there to tick', (await p.$$('#tcAdd [data-tc^="room|"]')).length === 23 && /Add 23 A\/Cs/.test(await txt(p, '#tcAddGo')), await txt(p, '#tcAddGo'));
await p.click('#tcAdd [data-tc^="room|"]'); await p.fill('#tcAddPl', 'Cafe'); await p.fill('#tcAddN', '2'); ok('one unticked, a place with two added; typing keeps its box', /Add 24 A\/Cs/.test(await txt(p, '#tcAddGo')) && (await p.inputValue('#tcAddPl')) === 'Cafe', await txt(p, '#tcAddGo'));
await p.click('#tcAddGo'); await p.waitForTimeout(500); ok('a tile for every A/C, by building', (await p.$$('.tcAc')).length === 24 && /Old Base[\s\S]*Peace House[\s\S]*Other places/.test(await txt(p, '#tcAcs')));
{ const A = mem['ops:siemreap'].acs; A[0].start.filter = iso(5); A[1].start.filter = iso(2); A[2].start.filter = iso(0); } await p.evaluate(() => { opsLoad_(true); }); await p.waitForTimeout(400);
ok('late, due this week and fine are told apart, in words too', (await p.$$('.tcAc.late')).length === 2 && !!(await p.$('.tcAc.ok')) && /5 d late/.test(await txt(p, '.tcAc.late')), await txt(p, '.tcAc.late')); const wideEl = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed').slice(0, 5).map((e) => e.tagName + '.' + e.className + '#' + e.id + ' ' + Math.round(e.getBoundingClientRect().right))); ok('nothing wider than the phone', (await over(p)) <= 0, [await over(p), wideEl]);
await shot(p, 'sched');
await p.click('[data-tc="pickDue"]'); ok('pick all that are due; one button', /Done: \d+ A\/Cs/.test(await txt(p, '#tcBar'))); await shot(p, 'picked');
await p.click('#tcBar [data-tc="done"]'); await p.waitForTimeout(500); ok('cleaned: none late, and it can be taken back', (await p.$$('.tcAc.late')).length === 0 && !!(await p.$('#tcToast [data-tc="undo"]')));
await p.click('#tcToast [data-tc="undo"]'); await p.waitForTimeout(500); ok('Undo', (await p.$$('.tcAc.late')).length === 2);
await p.click('.tcAc.late'); ok('one A/C: both jobs, when next', /Rinse the filter[\s\S]*Full clean/.test(await txt(p, '#tcOne'))); await p.click('[data-tc="broke"]'); await p.fill('[data-tcin="why"]', 'No cold air'); await p.click('[data-tc="brokeGo"]'); await p.waitForTimeout(500); ok('not working: shown on the wall', !!(await p.$('.tcAc.broken')));
ok('the next eight weeks, and the other checks under them', (await p.$$('#tcWeeks .tcWk')).length === 8 && !!(await p.$('#opsForm_maint')));
await p.emulateMedia({ media: 'print' }); await p.evaluate(() => document.body.classList.add('tcPrintOn')); ok('printed for the wall: the table, and only that', (await p.isVisible('#tcPrint')) && !(await p.isVisible('#tcAcs')) && (await p.$$('#tcPrint tr')).length === 25); if (SHOTS) await p.screenshot({ path: SHOTS + '/print.png' }); await p.evaluate(() => document.body.classList.remove('tcPrintOn')); await p.emulateMedia({ media: 'screen' });

await tab(p, 'techrooms'); ok('every room of Hospitality’s, by building; seven things on top', (await p.$$('[data-tcroom]')).length === 23 && (await p.$$('#tcRSum [data-tcri]')).length === 7 && /0 of 23 checked/.test(await txt(p, '#tcRSum')) && (await over(p)) <= 0, await over(p)); await shot(p, 'rooms0');
await p.click('[data-tcroom]'); await p.waitForTimeout(700); ok('the check comes into sight', await p.$eval('#tcRoom', (e) => { const t = e.getBoundingClientRect().top; return t >= 0 && t < innerHeight / 2; })); ok('a room: water, then electric', /101, Old Base[\s\S]*Water[\s\S]*Toilet[\s\S]*Drains[\s\S]*Electric[\s\S]*Lights/.test(await txt(p, '#tcRoom')), await txt(p, '#tcRoom')); for (const k of ['toilet', 'drain', 'light', 'fan', 'plug']) await p.click('[data-tc="rSet|' + k + '|ok"]'); await p.click('[data-tc="rSet|heater|none"]'); await p.click('[data-tc="rSet|sink|fix"]'); await p.keyboard.type('Tap drips'); ok('every answer in; the note under the sink', !(await p.$('#tcRLeft')) && (await p.inputValue('[data-tcrn="sink"]')) === 'Tap drips'); await shot(p, 'room');
await p.click('[data-tc="rSave|1"]'); await p.waitForTimeout(500); ok('saved, and the next room is open', /102, Old Base/.test(await txt(p, '#tcRoom')) && /1 to fix/.test(await txt(p, '[data-tcri="sink"]')) && /1 working/.test(await txt(p, '[data-tcri="toilet"]')) && !!(await p.$('.tcAc.late[data-tcroom]')));
await p.click('[data-tc="rGood"]'); await p.waitForTimeout(500); ok('everything works: one tap a room', /103, Old Base/.test(await txt(p, '#tcRoom')) && /2 of 23 checked/.test(await txt(p, '#tcRSum'))); await p.click('[data-tcri="sink"]'); ok('one thing across the base', (await p.$$('#tcRWall .tcAc.late')).length === 1 && (await p.$$('#tcRWall .tcAc.ok')).length === 1 && /Sink/.test(await txt(p, '#tcRWall h3'))); await shot(p, 'rooms');
await tab(p, 'techtools'); for (const i of [0, 0, 3, 8, 11]) { await p.click('[data-tc="pow|' + i + '"]'); await p.waitForTimeout(350); }
ok('power tools added with a tap; a second one is numbered', /Drill 2/.test(await txt(p, '#tcPower')) && (await p.$$('#tcPower [data-tctool]')).length === 5, await txt(p, '#tcPower'));
const tl = (n) => mem['ops:siemreap'].tools.find((x) => x.name === n).id; await p.click('[data-tc="st|' + tl('Welder') + '"]'); await p.click('[data-tc="setSt|' + tl('Welder') + '|broken"]'); await p.waitForTimeout(350); await p.click('[data-tc="st|' + tl('Generator') + '"]'); await p.click('[data-tc="setSt|' + tl('Generator') + '|service"]'); await p.waitForTimeout(350);
ok('every tool with its status; the broken ones first', /3 of 5 working/.test(await txt(p, '#tcPower')) && /Welder/.test(await txt(p, '#tcPower [data-tctool]')) && /since .*Tom/.test(await txt(p, '#tcPower [data-tctool]')), await txt(p, '#tcPower'));
await p.click('[data-tc="lend|' + tl('Drill') + '"]'); await p.selectOption('#tcTakeWho', 'cal'); await p.click('[data-tc="lendGo"]'); await p.waitForTimeout(350); ok('who has the drill', /Cal Fay has it/.test(await txt(p, '#tcPower')));
await p.fill('[data-tcin="bn"]', 'LED bulbs'); await p.fill('[data-tcin="bq"]', '10'); await p.press('[data-tcin="bq"]', 'Enter'); await p.waitForTimeout(400); ok('something to buy, added with Enter', /LED bulbs 10/.test((await txt(p, '#tcBuy')).replace(/\s+/g, ' ')) && (await p.inputValue('[data-tcin="bn"]')) === ''); await shot(p, 'tools');
await tab(p, 'techdash'); const now = await txt(p, '#tcNow'); ok('the Dashboard: what needs someone now', /A\/C not working/.test(now) && /101, Old Base: sink/.test(now) && /Welder: broken/.test(now), now);
ok('four numbers, each a way in', (await p.$$('[data-tctile]')).length === 4 && /1/.test(await txt(p, '[data-tctile="broken"]'))); await shot(p, 'dash'); await p.click('[data-tctile="jobs"]'); await p.waitForTimeout(200); ok('… Jobs, with the A/C as a repair', /A\/C not working/.test(await txt(p, '#opsOpen')));
/* no signal in the back rooms (Dec 2026) */
{ const q = await open('pov'), O = () => mem['ops:siemreap'], R = () => Object.values(O().roomChecks); await tab(q, 'techrooms'); const n0 = Object.keys(O().roomChecks).length; await q.route('**/.netlify/functions/api', (r) => r.abort()); await q.evaluate(() => { const r = tcRSort_(tcRooms_(opsSt_().d)).filter((x) => !x.last)[0]; tcROpen_(r.id); render(); });
  const id = await q.evaluate(() => S.tc.rc.id); await q.click('[data-tc="rGood"]'); await q.waitForTimeout(500); ok('no signal: the check is kept, the wall shows it, the next room opens', Object.keys(O().roomChecks).length === n0 && !!(await q.$('[data-tcroom="' + id + '"].ok')) && /1 room waits/.test(await txt(q, '#tcNoSig')) && (await q.evaluate(() => S.tc.rc.id)) !== id, await txt(q, '#tcNoSig'));
  await q.click('[data-tc="rGood"]'); await q.waitForTimeout(400); await shot(q, 'nosignal'); await q.reload(); await q.waitForSelector('nav.bottom button', { state: 'attached' }); await q.waitForTimeout(800); await q.evaluate(() => { S.view = 'ministry'; S.mmTab = 'techrooms'; render(); }); await q.waitForSelector('#tcNoSig'); ok('opened with no signal: the rooms as they were, two waiting', /No signal here[\s\S]*2 rooms wait/.test(await txt(q, '#tcNoSig')) && (await q.$$('[data-tcroom]')).length > 1 && !!(await q.$('[data-tcroom="' + id + '"].ok')), await txt(q, '#tcNoSig'));
  await q.unrouteAll(); await q.evaluate(() => gpSignal_()); await q.waitForTimeout(1500); ok('signal again: both sent by themselves', Object.keys(O().roomChecks).length === n0 + 2 && !!O().roomChecks[id].last && !(await q.$('#tcNoSig')), await txt(q, '#tcNoSig'));
  await q.evaluate((id) => { gpQueuePut_('room:siemreap|' + id, 'opsSave', [S.auth.user, S.auth.pin, 'Skills Training', 'Technical', 'roomCheck', { roomId: id, items: { toilet: 'fix' }, notes: {}, when: new Date(Date.now() - 36e5).toISOString() }, 0], true); gpQueueFlush(); }, id); await q.waitForTimeout(700); ok('someone checked it after: theirs stays, and it says so', /Someone checked this room after you/.test(await txt(q, '#tcNoSig')) && O().roomChecks[id].items.toilet.st === 'ok', await txt(q, '#tcNoSig')); await q.click('[data-tc="wOk|0"]'); ok('… Got it takes it away', !(await q.$('#tcNoSig'))); await q.context().close(); }
const k = await open('tom', { lang: 'km', theme: 'dark', w: 320 }); for (const x of ['techdash', 'opsproj', 'opsmaint', 'techrooms', 'techtools']) { await tab(k, x); ok('Khmer, dark, 320px, ' + x + ': nothing runs off', (await over(k)) <= 0 && /[ក-៿]/.test(await txt(k, '.mmPane')), await over(k)); await shot(k, 'km-' + x); }
const w = await open('tom', { wide: true }); await shot(w, 'wide');
ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
