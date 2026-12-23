/* Community Night's page (teams/79-cnight.js) against the real api.js: getting ready, the door, a new friend, how it went, following up,
   and the page of someone a friend was given to. Every name and number is made up. CNH_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('cn-hub-ui'), SHOTS = process.env.CNH_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Community Service', ministry: 'Cafe', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id } }, o);
mem.staff = [mk({ id: 'nita', name: 'Nita Night', ministry: 'Community Night', leads: ['Community Service|Community Night'] }), mk({ id: 'pov', name: 'Pov Welcome', ministry: 'Community Night' }), mk({ id: 'cook', name: 'Cora Cafe' }), mk({ id: 'fin', name: 'Finn Money', dept: 'Skills Training', ministry: 'Finances', leads: ['Skills Training|Finances'] }), mk({ id: 'pich', name: 'Pich Poipet', campus: 'poipet', dept: 'Leadership Development', ministry: 'Community Night' })];
const iso = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10), T = iso(0), dow = new Date(T + 'T00:00:00Z').getUTCDay();
const roles = [['kids', 'Kids ministry'], ['welcome', 'Welcome team'], ['worship', 'Worship team'], ['mc', 'MC'], ['speaker', 'Speaker']].map((r) => ({ id: r[0], name: r[1] }));
const DATES = {}; DATES[T] = { who: { kids: [{ id: 'cook' }], welcome: [{ id: 'pov' }, { name: 'Dara Helper' }], mc: [{ id: 'nita' }] }, topic: 'Light in the dark', note: '' };
mem['rota:siemreap'] = { cn: { day: dow, time: '18:15', end: '19:30', chosen: true, roles, dates: DATES, quarters: {} } };
const door = {}, N = [52, 48, 0, 61, 55, 70, 66, 58, 74, 81, 77]; N.forEach((n, i) => { if (n) door[iso(-7 * (11 - i))] = { guests: i % 4, total: n, salv: i % 3, note: '' }; });
const inv = (id, n, names, min, came, by) => ({ id, by: by || 'cook', min, date: T, count: n, names, note: '', came: came == null ? null : came, at: '2026-12-01T00:00:00Z' });
mem['cnInv:siemreap'] = { inv: [inv('i1', 3, 'Sopheak and two cousins', 'Community Service|Cafe'), inv('i2', 1, 'Rithy', 'Community Service|Evangelism', null, 'pov'), Object.assign(inv('i3', 6, '', 'Community Service|Cafe', 5), { date: iso(-7) }), Object.assign(inv('i4', 4, '', 'Youth Education|Sports', 3), { date: iso(-14) })], door };
const fr = (o) => Object.assign({ st: 'todo', stAt: o.date, back: [], added: 'nita', at: '2026-12-01T00:00:00Z', minor: false, contact: '', guardian: '', by: '', notes: '', who: '', due: '', touched: T }, o);
mem['cnHub:siemreap'] = { ready: null, ticks: {}, friends: [fr({ id: 'f1', date: iso(-7), name: 'Bora', contact: '012 000 111', by: 'cook', notes: 'Likes music and came with a friend' }), fr({ id: 'f2', date: iso(-7), name: 'Little Mey', minor: true, guardian: 'Aunt: 012 000 222', who: 'pov', due: iso(-3) }), fr({ id: 'f3', date: iso(-14), name: 'Chan', contact: '@chan_example', who: 'nita', st: 'contacted', stAt: iso(-10) }), fr({ id: 'f4', date: iso(-28), name: 'Vuthy', st: 'church', stAt: iso(-9), back: [iso(-21), iso(-14)] })] };
let fail401 = false; const calls = [], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { try { calls.push(JSON.parse(b)); } catch (e) {} if (fail401 && /"count"/.test(b)) { res.writeHead(500); res.end('{}'); return; } const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const f = path.join(PUBLIC, req.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
/* hm = the clock on the page (Cambodia's), today's date kept: the page changes with the hour */
async function open(user, o) {
  o = o || {}; const ctx = await br.newContext(o.wide ? { viewport: { width: 1180, height: 900 } } : Object.assign({}, devices['iPhone 13'], o.w ? { viewport: { width: o.w, height: 720 } } : {}));
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-notype-test', '1'); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html' + (o.q || '')); await page.waitForSelector('nav.bottom button', { state: 'attached' }); await page.waitForTimeout(500);
  await page.evaluate((hm) => { window.nowHm_ = () => hm; }, o.hm || '10:00');
  if (!o.q) { await page.evaluate(() => { S.view = 'ministry'; render(); }); } await page.waitForTimeout(700); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth), wait = (p, n) => p.waitForTimeout(n || 350);
const tab = async (p, k) => { await p.click('.mmTabs [data-mmtab="' + k + '"]'); await wait(p, 250); }, part = async (p, k) => { await p.click('[data-cnh="part|' + k + '"]'); await wait(p, 150); };
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dow];

console.log('=== getting ready ===');
const p = await open('nita');
ok('opens on This ' + DAY + ', the rota’s own weekday', new RegExp('^This ' + DAY + ' Follow up Rota Our tools Our plan$').test((await txt(p, '.mmTabs')).replace(/\s+/g, ' ').trim()), await txt(p, '.mmTabs'));
ok('the morning of the night: getting ready', (await p.getAttribute('#cnhPage', 'data-cnhpart')) === 'ready' && /Tonight[\s\S]*6:15 PM–7:30 PM · Light in the dark/i.test(await txt(p, '#cnhHero')), await txt(p, '#cnhHero'));
ok('friends nobody follows up, or late, lead the page', /Bora[\s\S]*Nobody is contacting them yet[\s\S]*Little Mey[\s\S]*Pov was going to by/.test(await txt(p, '#cnhLead')), await txt(p, '#cnhLead'));
ok('each job, and the ones with nobody said in words', /2 still to fill/.test(await txt(p, '#cnhJobs')) && /Cora Cafe\s+Kids ministry/.test(await txt(p, '#cnhJobs')) && /Nobody yet/.test(await txt(p, '[data-cnhjob="speaker"]')), await txt(p, '#cnhJobs'));
ok('who is invited, by ministry', /4\s+Cafe\s+3\s+Evangelism\s+1/.test(await txt(p, '#cnhInv')), await txt(p, '#cnhInv')); ok('nothing wider than the phone', (await over(p)) <= 0, await over(p));
await shot(p, 'ready');
await p.click('[data-cnh="job|speaker"]'); await wait(p); ok('a tap opens the rota’s own form there', !!(await p.$('#cnhJobs #rotaForm'))); await p.selectOption('[data-rotasel="speaker"]', 'cook'); await wait(p, 150); await shot(p, 'job'); await p.click('#rotaSave'); await wait(p, 500);
ok('… saved in the rota', mem['rota:siemreap'].cn.dates[T].who.speaker[0].id === 'cook' && /1 still to fill/.test(await txt(p, '#cnhJobs')), await txt(p, '#cnhJobs'));
await p.click('[data-cnh="tick|chairs"]'); await wait(p); ok('a tick, with who', /1 of 8 ready/.test(await txt(p, '#cnhReady')) && (await p.getAttribute('[data-cnh="tick|chairs"]', 'aria-checked')) === 'true' && /Nita/.test(await txt(p, '[data-cnh="tick|chairs"]')));
await p.click('[data-cnh="list"]'); await p.fill('[data-cnhin="li|2"]', 'Forty chairs'); await p.click('[data-cnh="liAdd"]'); ok('adding a line keeps what was typed', (await p.inputValue('[data-cnhin="li|2"]')) === 'Forty chairs'); await p.keyboard.type('Lights outside'); await p.click('[data-cnh="liSave"]'); await wait(p); ok('the list is theirs', /Forty chairs[\s\S]*Lights outside/.test(await txt(p, '#cnhReady')) && /1 of 9/.test(await txt(p, '#cnhReady')));
const msg = await p.$eval('#cnhMsgTx', (e) => e.textContent); ok('the message for the team', /Community Night[\s\S]*Theme: Light in the dark[\s\S]*Welcome team: Pov Welcome, Dara Helper[\s\S]*Worship team: we still need someone/.test(msg) && !/Bora|Mey/.test(msg) && /t\.me\/share/.test(await p.getAttribute('#cnhTg', 'href')), msg);
await p.click('[data-cnh="qr"]'); await wait(p, 200); ok('my QR', !!(await p.$('#evSheet'))); await p.click('#evClose');
ok('the last 12 nights: a column each, a night nobody counted said so, and a table', (await p.$$('.cnhCol')).length === 11 && (await p.$$('.cnhCol.none')).length === 1 && /About 64 people a night/.test(await txt(p, '#cnhTime')) && /not counted/.test(await p.$eval('#cnhTime table', (e) => e.textContent)), await txt(p, '#cnhTime'));
ok('who brings people', /Cafe\s+5[\s\S]*Sports\s+3/.test(await txt(p, '#cnhTime')));

console.log('=== the door ===');
const q = await open('pov', { hm: '18:20' }); ok('when it opens, the page is the door', (await q.getAttribute('#cnhPage', 'data-cnhpart')) === 'door');
for (let i = 0; i < 6; i++) await q.click('[data-cnh="tap|1"]'); await q.click('[data-cnh="tap|-1"]'); ok('the count moves at once', (await txt(q, '#cnhCount')) === '5'); await wait(q, 1300);
ok('… and is sent together, once', mem['cnInv:siemreap'].door[T].total === 5 && calls.filter((c) => c.fn === 'cnhSave' && c.args[3] === 'count').length === 1, mem['cnInv:siemreap'].door[T]);
fail401 = true; await q.click('[data-cnh="tap|1"]'); await wait(q, 1500); ok('no connection: kept, and said', (await q.isVisible('#cnhWaitN')) && (await txt(q, '#cnhCount')) === '6'); fail401 = false; await q.evaluate(() => window.dispatchEvent(new Event('online'))); await wait(q, 900); ok('… sent when it is back', mem['cnInv:siemreap'].door[T].total === 6 && !(await q.isVisible('#cnhWaitN')), mem['cnInv:siemreap'].door[T]);
await q.click('[data-cnhinv="i2"] [data-cnh^="came"]'); await wait(q); await q.click('[data-cnhinv="i1"] [data-cnh="came|i1|1"]'); await wait(q); await q.click('[data-cnhinv="i1"] [data-cnh="came|i1|2"]'); await wait(q); ok('the invited, ticked', /3 of 4 came/.test(await txt(q, '#cnhInvited')) && mem['cnInv:siemreap'].inv[0].came === 2);
await q.click('#cnhBackT [data-cnh="back|f3"]'); await wait(q); ok('a friend from before, seen again', mem['cnHub:siemreap'].friends[2].back.join() === T && /✓ Chan/.test(await txt(q, '#cnhBackT'))); await shot(q, 'door');
await q.click('[data-cnh^="new|"]'); ok('a new friend: the cursor is in the name', (await q.evaluate(() => document.activeElement.id)) === 'cnhI_name'); await q.keyboard.type('Sina'); await q.click('[data-cnh="saveF"]'); ok('it asks if they are under 18', !!(await q.$('#cnhForm')) && !(await q.$('#cnhI_contact')));
await q.click('[data-cnh="minor|0"]'); await q.keyboard.type('012 000 333'); await q.click('[data-cnh="minor|1"]'); ok('under 18: a guardian’s contact is asked for, and how to make contact', !(await q.$('#cnhI_contact')) && /parent’s or guardian’s/i.test(await txt(q, '#cnhForm')) && /two adults together/.test(await txt(q, '#cnhForm')) && (await q.inputValue('#cnhI_name')) === 'Sina'); await q.keyboard.type('Mother: 012 000 444'); await shot(q, 'friend');
await q.click('[data-cnh="saveF"]'); await wait(q, 500); ok('saved; the child’s own number never left the phone', mem['cnHub:siemreap'].friends.some((f) => f.name === 'Sina' && f.minor && f.guardian === 'Mother: 012 000 444') && !calls.some((c) => JSON.stringify(c).includes('000 333')));

console.log('=== how it went ===');
await part(q, 'after'); ok('the count and the new friend are there already', (await q.inputValue('#cnhN_total')) === '6' && (await q.inputValue('#cnhN_guests')) === '1' && /Sina/.test(await txt(q, '#cnhMetT')));
await q.click('[data-cnh="n|salv|1"]'); await q.fill('#cnhLine', 'Two families stayed late to talk'); await shot(q, 'after'); await q.click('[data-cnh="saveN"]'); await wait(q, 500); ok('saved, and the ministry’s numbers count themselves', mem['cnInv:siemreap'].door[T].salv === 1 && mem['cnInv:siemreap'].door[T].note.startsWith('Two families') && mem.entries.some((e) => e.metric === 'Community Nights Held' && e.ministry === 'Community Night'));

console.log('=== follow up ===');
await p.evaluate(() => cnhLoad_()); await wait(p, 500); await tab(p, 'cnfollow'); const gr = await p.$$eval('[data-cnhgroup]', (l) => l.map((e) => e.getAttribute('data-cnhgroup'))); ok('who needs someone first, then late, in touch, done', gr.join() === 'none,late,touch,done', gr);
await p.click('[data-cnh="open|f1"]'); ok('a friend: a tap to call, who brought them', (await p.getAttribute('[data-cnhf="f1"] .cnhTel', 'href')) === 'tel:012000111' && /brought by Cora/.test(await txt(p, '[data-cnhf="f1"]'))); await p.selectOption('#cnhGw', 'cook'); await wait(p, 200); await shot(p, 'follow'); await p.click('[data-cnh="give|f1"]'); await wait(p, 600);
ok('given to Cora: a task, without the name', mem.gpTasks.tasks.some((t) => t.cnh === 'f1' && t.assignees[0] === 'cook' && !/Bora/.test(t.title)) && /Cora/.test(await txt(p, '[data-cnhf="f1"]')));
await p.click('[data-cnh="open|f2"]'); ok('under 18 is said, with how to make contact', /Under 18/.test(await txt(p, '[data-cnhf="f2"]')) && /same sex/.test(await txt(p, '[data-cnhf="f2"]')) && /Parent or guardian/.test(await txt(p, '[data-cnhf="f2"]')));
const c = await open('cook', { q: '?view=tasks' }); await wait(c, 500); await c.click('[data-gptopen="' + mem.gpTasks.tasks.find((t) => t.cnh === 'f1').id + '"]'); await wait(c, 200); ok('on Cora’s task: Who is it?', !!(await c.$('.cnhTaskB'))); await c.click('.cnhTaskB'); await wait(c, 600);
ok('… her friend, and only hers', /Bora/.test(await txt(c, '#cnhMine')) && !/Mey|Chan|Sina/.test(await txt(c, '#cnhMine'))); await shot(c, 'mine'); await c.click('[data-cnh="mSt|f1|contacted"]'); await wait(c, 600); ok('she did it: the friend and the task both say so', mem['cnHub:siemreap'].friends[0].st === 'contacted' && mem.gpTasks.tasks.find((t) => t.cnh === 'f1').done);

console.log('=== the other pages, and who may not ===');
await tab(p, 'cnrota'); ok('the Rota as it was', !!(await p.$('#rotaPage [data-rotaopen]'))); await tab(p, 'mmtools'); ok('Invites on Our tools', /Invites/.test(await txt(p, '#mmTools')) && !/rota/i.test(await txt(p, '#mmTools')), await txt(p, '#mmTools'));
const f = await open('fin'); await f.evaluate(() => { S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Community Night'; S.mmTab = 'ministry'; render(); }); await wait(f, 600); ok('the Finances leader is told why it is closed', !!(await f.$('#cnhOnly')) && !/Bora/.test(await txt(f, '#main')));
const o = await open('pich'); await part(o, 'ready'); ok('Poipet, with nothing yet: how to start', /Thursday/.test(await txt(o, '.mmTabs')) && /Nobody is invited yet/.test(await txt(o, '#cnhInv')) && /5 still to fill/.test(await txt(o, '#cnhJobs')) && /Once the door has counted/.test(await txt(o, '#cnhTime')), await txt(o, '#cnhPage')); await shot(o, 'empty'); await tab(o, 'cnfollow'); ok('… and what Follow up is for', /No new friends written down yet/.test(await txt(o, '#cnhFollow'))); await shot(o, 'empty-follow');
const k = await open('nita', { lang: 'km', theme: 'dark', w: 320 }); for (const x of ['ready', 'door', 'after']) { await part(k, x); ok('Khmer, dark, 320px, ' + x + ': nothing runs off', (await over(k)) <= 0 && /[ក-៿]/.test(await txt(k, '#cnhPage')), await over(k)); await shot(k, 'km-' + x); } await k.click('[data-cnh="part|door"]'); await k.click('[data-cnh^="new|"]'); await k.click('[data-cnh="minor|1"]'); ok('… the form', (await over(k)) <= 0); await shot(k, 'km-form'); await tab(k, 'cnfollow'); await k.click('[data-cnh="open|f2"]'); ok('… Follow up', (await over(k)) <= 0); await shot(k, 'km-follow');
const s2 = await open('nita', { w: 320 }); ok('320px in English: the tabs fit', (await over(s2)) <= 0 && await s2.$$eval('.mmTabs .gtTab', (l) => l.every((e) => e.scrollWidth <= e.clientWidth + 1))); await shot(s2, 'en-320'); ok('… and at 390', await p.$$eval('.mmTabs .gtTab', (l) => l.every((e) => e.scrollWidth <= e.clientWidth + 1 && e.offsetHeight < 60)));
const w = await open('nita', { wide: true }); await shot(w, 'wide'); await tab(w, 'cnfollow'); await shot(w, 'wide-follow');
ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
