/* The kitchen's Today and Menu (teams/83-cuhome.js) against the real api.js: what is next and the one thing to do, the menu a tap a meal,
   a dish written in, copying a week, showing it to staff, what to buy, the checks, the year folded with nothing lost, Khmer and small phones.
   CUH_SHOTS=<folder> saves pictures. Every name is made up. */
import { pinAll } from './clock.mjs';
import { PUBLIC, REPO, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('cu-home-ui');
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
process.env.GP_SEED_DATA = 'off';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st_k', name: 'Kim Cook', username: 'kim', email: 'k@e.com', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'st_s', name: 'Sok Pan', username: 'sok', email: 's@e.com', dept: 'Skills Training', ministry: 'Culinary', leads: ['Skills Training|Culinary'] }),
  mk({ id: 'st_c', name: 'Cal Fay', username: 'cal', email: 'c@e.com', dept: 'Community Service', ministry: 'Cafe' }),
  mk({ id: 'st_n', name: 'Nary Lim', username: 'nary', email: 'n@e.com', campus: 'poipet', dept: 'Skills Training', ministry: 'Culinary' }),
];
const WK = '2026-12-13', TODAY = '2026-12-16';   // a Wednesday
mem['ops:siemreap'] = { dishes: [{ id: 'di1', name: 'Fish amok', date: '2026-11-04' }, { id: 'di2', name: 'Lok lak', date: '2026-12-01' }] };
mem['kitchenFin:siemreap'] = { weeks: { '2026-12-14': { heads: { b: 22, l: 48, d: 52, byDay: null } } } };
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [{ id: 'b1', category: 'team', name: 'Hope Team', from: '2026-12-10', to: '2026-12-20', count: 12, bedIds: [] }] };
mem['duty:siemreap'] = { kitchen: { extras: [], weeks: { [WK]: { layout: 'grid', published: true, title: 'Cooking schedule', km: '', notes: '', days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri'],
  rows: [{ id: 'bf', label: 'Breakfast 7:30', km: '', time: 'Cooking 6:00', off: ['sun'] }, { id: 'lu', label: 'Lunch 12:30', km: '', time: 'Cooking 11:00', off: ['sun'] }, { id: 'ld', label: 'Lunch dishes', km: '', time: '', off: ['sun'] }, { id: 'di', label: 'Dinner 6:30', km: '', time: 'Cooking 5:00', off: [] }],
  cells: { 'bf|wed': ['Sok Pan'], 'lu|wed': ['Kim Cook', 'Dara Sok'], 'ld|wed': ['Rith Chan', 'Maly Oun'], 'di|wed': ['Sok Pan', 'Vanna Keo'] } } } }, chores: { weeks: {}, extras: [] } };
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
await pinAll('2026-12-16T10:00:00+07:00');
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
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-ops-test', '1'); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}
async function toMin(page, dept, min) {
  await page.evaluate(a => { S.view = 'ministry'; S.mmBrowseDept = a.d; S.mmBrowseMinistry = a.m; S.mmTab = 'ministry'; render(); window.scrollTo(0, 0); }, { d: dept, m: min });
  await page.waitForTimeout(900);
}
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const tabs = (page) => page.$$eval('.mmTabs .gtTab', b => b.map(x => x.getAttribute('data-mmtab') || x.getAttribute('data-cafetab')));

const SHOT = process.env.CUH_SHOTS || '';
const shot = async (page, n) => { if (SHOT) { await page.waitForTimeout(350); await page.screenshot({ path: SHOT + '/' + n + '.png', fullPage: true }); } };
const wait = (page, f, a) => page.waitForFunction(f, a, { timeout: 8000 }).then(() => true, () => false);
const kd = () => mem['kitchen:siemreap'] || {};
const idle = (page) => wait(page, () => S.cuh && !S.cuh.busy && !S.cuh.q.length);
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

console.log('=== the first time ===');
let { ctx, page } = await open('kim');
await toMin(page, 'Skills Training', 'Culinary'); await page.waitForSelector('#cuhPage');
ok('tabs: Today, Menu, Kitchen Finance, the Scorecard', (await page.$$eval('.mmTabs .gtTab', (b) => b.map((x) => x.textContent.trim()))).join('|') === 'Today|Menu|Kitchen Finance|Scorecard', (await page.$$eval('.mmTabs .gtTab', (b) => b.map((x) => x.textContent.trim()))).join('|'));
ok('the head says what is next, for how many, and the one thing to do', /Next: Lunch · 12:30/.test(await txt(page, '#cuhHero')) && /about 48/.test(await txt(page, '#cuhHero')) && /Plan this week’s menu/.test(await txt(page, '#cuhAct')), await txt(page, '#cuhHero'));
ok('today’s meals: who cooks and who washes up, from the cooking schedule', /Cooking: Kim Cook, Dara Sok \(from 11:00 AM\)/.test(await txt(page, '[data-cuhmeal="l"]')) && /Dishes: Rith Chan, Maly Oun/.test(await txt(page, '[data-cuhmeal="l"]')), await txt(page, '[data-cuhmeal="l"]'));
ok('breakfast is over: said in words, not only grey', /Done/.test(await txt(page, '[data-cuhmeal="b"]')));
ok('who is on campus, as counts', /15 people on campus today/.test(await txt(page, '#cuhHere')) && /12 on teams/.test(await txt(page, '#cuhHere')), await txt(page, '#cuhHere'));
ok('empty parts say how to start', /Nothing to buy/.test(await txt(page, '#cuhBuy')) && /Nothing is chosen/.test(await txt(page, '#cuhTom')));
await shot(page, '01-today-first');

console.log('=== the menu ===');
await page.click('#cuhAct'); await page.waitForSelector('#cuhMenu');
ok('the week, Sunday to Saturday: Saturday rests', (await page.$$('#cuhDays [data-cuhday]')).length === 4 && /Rest day/.test(await txt(page, '[data-cuhday="2026-12-19"]')) && /Earlier this week · Sun 13 Dec – Tue 15 Dec/.test(await txt(page, '.cuhGone')));
await page.click('.cuhGone'); ok('… the days gone by unfold: Sunday is dinner alone', (await page.$$('#cuhDays [data-cuhday]')).length === 7 && (await page.$$('[data-cuhday="2026-12-13"] [data-cuhslot]')).length === 1); await page.evaluate(() => { S.cuh.gone = false; render(); });
await shot(page, '02-menu-empty');
await page.click('[data-cuhslot="2026-12-16|l"]'); await page.waitForSelector('#cuhPick');
ok('the dishes we know are there to tap, with when we last had them', /Fish amok/.test(await txt(page, '#cuhSug')) && /2 weeks ago/.test(await txt(page, '#cuhSug')), await txt(page, '#cuhSug'));
await page.click('#cuhSug [data-cuh="on|di1"]');
ok('a tap shows at once', /Fish amok/.test(await txt(page, '[data-cuhslot="2026-12-16|l"]')));
await page.fill('#cuhFind', 'steamed rice'); await page.keyboard.press('Enter'); await idle(page);
await page.fill('#cuhFind', 'Morning'); ok('writing a name we don’t have offers to add it', /Add “Morning”/.test(await txt(page, '#cuhSug')) && /new for us/.test(await txt(page, '#cuhSug')));
await shot(page, '03-menu-pick');
await page.fill('#cuhFind', 'Morning glory'); await page.click('[data-cuh="addD|1"]'); await idle(page);
{ const bk = kd().book, ids = kd().menu['2026-12-16'].l; ok('three dishes on lunch, two of them written in, one new for us', ids.length === 3 && ids[0] === 'di1' && bk.some((x) => x.name === 'steamed rice' && !x.isNew) && bk.some((x) => x.name === 'Morning glory' && x.isNew && x.tried === '2026-12-16'), JSON.stringify(kd().menu)); }
ok('the next empty meal is one tap away', /Next: Dinner/.test(await txt(page, '#cuhPick .btnRow')));
await page.click('#cuhPick .btnRow [data-cuh^="pick|"]'); await page.click('#cuhSug [data-cuh="on|di2"]');
await page.click('[data-cuhslot="2026-12-17|d"]'); ok('a dish we had the day before says so, further down', /Lok lak ↻ also Wed/.test(await txt(page, '#cuhSug')), await txt(page, '#cuhSug'));
await page.click('#cuhSug [data-cuh="on|di2"]'); await page.click('[data-cuh="pickNo"]'); await idle(page);
ok('… and on the week too', /Lok lak · also/.test(await txt(page, '[data-cuhslot="2026-12-17|d"]')));
/* two quick taps: both kept */
await page.click('[data-cuhslot="2026-12-17|l"]'); await page.evaluate(() => { document.querySelector('#cuhSug [data-cuh="on|di1"]').click(); const r = [...document.querySelectorAll('#cuhSug .cuhD')].find((x) => /steamed rice/.test(x.textContent)); r.click(); }); await idle(page);
ok('two quick taps are both kept', kd().menu['2026-12-17'].l.length === 2, JSON.stringify(kd().menu['2026-12-17']));
await page.click('[data-cuh="off|di1"]'); await idle(page); ok('a dish comes off', kd().menu['2026-12-17'].l.length === 1); await page.click('[data-cuh="pickNo"]');
/* the dish's own page */
await page.click('#cuhBook > summary'); await page.waitForSelector('#cuhBook[open]'); await page.click('[data-cuhdish="di2"]');
await page.fill('#cuhD_prep', 'Take the beef out of the freezer'); await page.fill('#cuhD_needs', 'beef, limes, rice'); await page.click('[data-cuh="dSave"]'); await wait(page, () => !document.getElementById('cuhDF'));
ok('a dish keeps what to do the day before and what to buy', kd().book.find((x) => x.id === 'di2').needs.join() === 'beef,limes,rice' && /🌙 Take the beef/.test(await txt(page, '[data-cuhdish="di2"]')));
/* the note, and showing the menu */
await page.click('#cuhWkNote [data-cuh^="note|"]'); await page.fill('#cuhNoteIn', '3 don’t eat pork'); await page.click('[data-cuh="noteSave"]'); await idle(page);
ok('the message has the days and dishes, not the note', /Wednesday/.test(await page.textContent('#cuhMsgTx')) && /Fish amok/.test(await page.textContent('#cuhMsgTx')) && !/pork/.test(await page.textContent('#cuhMsgTx')));
await page.click('.cuhPub'); await idle(page); ok('shown to all staff with one switch', !!kd().pub[WK] && /All staff can see/.test(await txt(page, '#cuhShare')) && (await page.getAttribute('.cuhPub', 'aria-checked')) === 'true');
await shot(page, '04-menu-week');
await page.click('[data-cuh="wk|2026-12-20"]'); ok('Christmas week: no cooking, said why, and it can be planned anyway', /No cooking · Christmas/.test(await txt(page, '[data-cuhday="2026-12-23"]')) && !!(await page.$('[data-cuh="any|2026-12-23"]')), await txt(page, '[data-cuhday="2026-12-23"]'));
await page.click('[data-cuh="any|2026-12-23"]'); ok('… all three meals to choose', (await page.$$('[data-cuhday="2026-12-23"] [data-cuhslot]')).length === 3);
await page.click('[data-cuh="wk|2026-12-27"]'); await page.click('[data-cuh="copyW"]'); await idle(page);
ok('the last menu copied into the empty week', kd().menu['2026-12-30'] && kd().menu['2026-12-30'].l.length === 3 && /5 of 16|4 of 16/.test(await txt(page, '.cuhWk')), await txt(page, '.cuhWk'));

console.log('=== today, with a menu ===');
await page.click('.mmTabs [data-mmtab="opshome"]'); await page.waitForSelector('#cuhToday');
ok('today’s dishes, and the cooks’ note on top', /Fish amok, steamed rice, Morning glory/.test(await txt(page, '[data-cuhmeal="l"]')) && /3 don’t eat pork/.test(await txt(page, '#cuhNote')));
ok('tomorrow: the dishes, and what to do the day before', /Take the beef out of the freezer/.test(await txt(page, '#cuhTom')) && /steamed rice/.test(await txt(page, '#cuhTom')));
ok('what the menu needs is offered for the list', /beef/.test(await txt(page, '#cuhWant')) && /limes/.test(await txt(page, '#cuhWant')));
await page.fill('#cuhBuyIn', 'eggs, dish soap'); await page.keyboard.press('Enter'); await page.fill('#cuhBuyIn', 'sal'); await idle(page); await page.waitForTimeout(150);
ok('two things in one line; what is being typed stays', kd().buy.length === 2 && (await page.inputValue('#cuhBuyIn')) === 'sal' && await page.evaluate(() => document.activeElement.id === 'cuhBuyIn'));
await page.fill('#cuhBuyIn', ''); await page.click('#cuhWant .chip'); await idle(page); ok('a tap puts what the menu needs on the list', kd().buy.length === 3 && !/＋ beef/.test(await txt(page, '#cuhWant')));
await page.click('#cuhBuy [role="checkbox"]'); await idle(page); ok('bought: ticked, with who', !!kd().buy[0].done && /bought by Kim/.test(await txt(page, '#cuhBuy')));
await page.click('[data-cuh="check|fridge"]'); await page.click('[data-cuh="check|bins"]'); await idle(page);
ok('the kitchen checks, a tap each', Object.keys(kd().log[TODAY]).length === 2 && /2 of 6 today/.test(await txt(page, '#cuhChecks')));
await page.click('[data-cuh="ckEdit"]'); await page.click('[data-cuh="ckAdd"]'); await page.fill('[data-cuhin="ck|6"]', 'Wash the kitchen towels'); await page.click('[data-cuh="ckSave"]'); await idle(page);
ok('… and the list is ours', /Wash the kitchen towels/.test(await txt(page, '#cuhChecks')) && /2 of 7/.test(await txt(page, '#cuhChecks')) && kd().checks[0].name === '');
ok('one thing to do: finish the week', /Finish this week’s menu \(\d left\)/.test(await txt(page, '#cuhAct')), await txt(page, '#cuhAct'));
ok('everything to tap is big enough', (await page.$$eval('.cuhPage button, .cuhPage summary, .cuhPage a.btn', (l) => l.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 41.5).map((x) => x.textContent.trim().slice(0, 30)))).length === 0, (await page.$$eval('.cuhPage button, .cuhPage summary', (l) => l.filter((x) => x.offsetParent && x.getBoundingClientRect().height < 41.5).map((x) => x.textContent.trim().slice(0, 30)))).join('|'));
await shot(page, '05-today');
/* nothing lost: the year, the schedule, Kitchen Finance */
await page.click('#cuhYear > summary'); await page.waitForSelector('#opsPage[data-opskind="kitchen"]');
ok('the year is folded at the foot, whole: meals from the calendar, month by month, new dishes', /Meals prepared/.test(await txt(page, '[data-opstile="meals"]')) && !!(await page.$('.opsMonths')) && /Morning glory/.test(await txt(page, '#opsDishes')) && !!(await page.$('[data-opsopen="dish"]')), await txt(page, '#opsDishes'));
ok('… a dish from the menu has no ✕ there', !(await page.$('[data-opsdish^="ds"] [data-opsdel]')) && !!(await page.$('[data-opsdish="di1"] [data-opsdel]')));
await page.click('[data-cuh="heads"]'); ok('how many eat opens Kitchen Finance’s Budget', !!(await page.waitForSelector('#kfBudget', { timeout: 8000 }).catch(() => null)));
await page.click('.mmTabs [data-mmtab="opshome"]'); await page.waitForSelector('#goSchedEdit'); await page.click('#goSchedEdit'); await page.waitForTimeout(700);
ok('the cooking schedule is still made from here', await page.evaluate(() => S.view === 'sched' && S.schedEdit && S.schedKind === 'kitchen'));
await ctx.close();

console.log('=== everyone else ===');
({ ctx, page } = await open('cal'));
await page.evaluate(() => schedOpen_('kitchen')); await page.waitForSelector('#cuhStaff', { timeout: 8000 });
ok('all staff read the menu under the cooking schedule: dishes, never the note', /Fish amok/.test(await txt(page, '#cuhStaff')) && !/pork/.test(await page.textContent('#main')), await txt(page, '#cuhStaff'));
ok('it fits the phone', await fits(page)); await shot(page, '06-staff-menu');
await ctx.close();
({ ctx, page } = await open('sok'));
await toMin(page, 'Skills Training', 'Culinary'); await page.waitForSelector('#cuhPage');
ok('its leader has Our plan at the end', (await page.$$eval('.mmTabs .gtTab', (b) => b.map((x) => x.textContent.trim()))).join('|') === 'Today|Menu|Kitchen Finance|Our plan');
ok('a second cook sees the same list and ticks', /dish soap/.test(await txt(page, '#cuhBuy')) && /2 of 7/.test(await txt(page, '#cuhChecks')) && /Kim/.test(await txt(page, '#cuhChecks')));
await page.evaluate(() => { S.cuh.d.can.write = false; render(); });
ok('someone who only reads has nothing to change', !(await page.$('#cuhBuyIn')) && !(await page.$('#cuhAct')) && !(await page.$('#goSchedEdit')) && /You can read this page/.test(await txt(page, '#cuhPage')));
await page.evaluate(() => { S.mmTab = 'cumenu'; render(); }); ok('… nor on the menu', !(await page.$('#cuhMenu button.cuhSlot')) && !(await page.$('.cuhPub')) && !(await page.$('#cuhMenu [data-cuh^="note|"]')));
await ctx.close();

console.log('=== Khmer, dark, 320px; and wide ===');
({ ctx, page } = await open('kim', { km: true, small: true }));
await page.evaluate(() => applyTheme('dark')); await toMin(page, 'Skills Training', 'Culinary'); await page.waitForSelector('#cuhPage');
ok('Today at 320px in Khmer: nothing wider than the phone', await fits(page) && /អាហារថ្ងៃនេះ/.test(await txt(page, '#cuhToday'))); await shot(page, '07-today-km-dark-320');
await page.click('.mmTabs [data-mmtab="cumenu"]'); await page.click('[data-cuhslot="2026-12-18|l"]'); await page.waitForSelector('#cuhPick');
ok('the Menu too, with a meal open', await fits(page)); await shot(page, '08-menu-km-dark-320');
await ctx.close();
({ ctx, page } = await open('nary', { small: true })); await toMin(page, 'Skills Training', 'Culinary'); await page.waitForSelector('#cuhPage');
ok('Poipet’s kitchen, with nothing yet: how many eat is explained, nothing of Siem Reap’s', /How many eat/.test(await txt(page, '#cuhToday')) && !/Fish amok|dish soap/.test(await txt(page, '#cuhPage')) && await fits(page)); await shot(page, '09-poipet-empty-320');
await ctx.close();
({ ctx, page } = await open('kim')); await page.setViewportSize({ width: 1180, height: 900 }); await toMin(page, 'Skills Training', 'Culinary'); await page.waitForSelector('#cuhPage'); await shot(page, '10-today-wide');
await page.click('.mmTabs [data-mmtab="cumenu"]'); await page.waitForSelector('#cuhMenu'); await page.click('[data-cuhslot="2026-12-18|d"]'); await shot(page, '11-menu-wide'); ok('wide: it fits', await fits(page));
await ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
