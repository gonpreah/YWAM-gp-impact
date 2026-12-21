/* The Community Night rota and the Friday staff development plan (Dec 2026, Uriah). Real api.js, a fake store, then the page.
   Who fills each in, the jobs, people from the campus or a typed name, the quarter's theme, the bell for who is on. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pinAll } from './clock.mjs';

const TMP = tmpDir('rota');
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
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
/* one fixed week mid-quarter: the Fridays tab shows this quarter's Fridays, and "next Friday + 7" left the quarter in late December */
await pinAll('2026-11-18T10:00:00+07:00');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
mem.beta = { open: { cnight: { at: '2026-12-01T00:00:00Z', by: 'test' } } };   // in beta since Dec 2026 (Andrew): opened to everyone here, to test the part itself
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'cn1', name: 'Nita Night', username: 'nita', dept: 'Community Service', ministry: 'Community Night' }),
  mk({ id: 'ev1', name: 'Evan Gelist', username: 'evan', dept: 'Community Service', ministry: 'Evangelism' }),
  mk({ id: 'ld1', name: 'Lida Director', username: 'lida', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 'icd', name: 'Ian Intl', username: 'ian', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international' }),
  mk({ id: 'ncd', name: 'Nara National', username: 'nara', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }),
  mk({ id: 'st1', name: 'Sopheap Staff', username: 'sopheap' }),
  mk({ id: 'pp1', name: 'Pich Poipet', username: 'pich', campus: 'poipet' }),
  mk({ id: 'ap1', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
];
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); } else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); } }
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; };
const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const addD = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
let fri = today; while (new Date(fri + 'T12:00:00Z').getUTCDay() !== 5) fri = addD(fri, 1);
let thu = today; while (new Date(thu + 'T12:00:00Z').getUTCDay() !== 4) thu = addD(thu, 1);   // Community Night is Thursday (Dec 2026)

console.log('=== the Community Night rota ===');
let r = await call('getRota', ['sopheap', '1234', 'cn']);
ok('anyone on staff reads it: Thursdays 18:15–19:30, five jobs, and they cannot change it', r.ok && r.day === 4 && r.time === '18:15' && r.end === '19:30' && r.roles.map((x) => x.name).join('|') === 'Kids ministry|Welcome team|Worship team|MC|Speaker' && r.canEdit === false);
ok('… they cannot fill it in', (await call('rotaSaveDate', ['sopheap', '1234', 'cn', 'siemreap', thu, { who: { mc: [{ id: 'st1' }] } }])).err === 'not_authorized');
ok('an applicant gets nothing', (await call('getRota', ['appl', '1234', 'cn'])).ok === false);
r = await call('rotaSaveDate', ['nita', '1234', 'cn', 'siemreap', thu, { who: { mc: [{ id: 'st1' }], speaker: [{ name: 'Pastor Dara' }], kids: [{ id: 'pp1' }, { id: 'nobody' }], worship: [{ id: 'ev1' }, { id: 'ev1' }] }, topic: 'Hope' }]);
ok('Community Night fills it in: a person from the campus, a typed name; someone on another campus, an unknown id and a repeat are dropped',
  r.ok && JSON.stringify(r.dates[thu].who) === JSON.stringify({ worship: [{ id: 'ev1' }], mc: [{ id: 'st1' }], speaker: [{ name: 'Pastor Dara' }] }) && r.dates[thu].topic === 'Hope', JSON.stringify(r.dates && r.dates[thu]));
ok('Evangelism can fill it in too', (await call('rotaSaveDate', ['evan', '1234', 'cn', 'siemreap', addD(thu, 7), { who: { welcome: [{ id: 'cn1' }] } }])).ok === true);
ok('… and the Community Service director (Siem Reap: Community Night is in Community Service)', (await call('rotaSaveDate', ['lida', '1234', 'cn', 'siemreap', addD(thu, 14), { off: true }])).dates[addD(thu, 14)].off === true);
ok('a day far in the future is refused', (await call('rotaSaveDate', ['nita', '1234', 'cn', 'siemreap', '2099-01-01', { off: true }])).err === 'bad_date');
r = await call('rotaSaveSettings', ['nita', '1234', 'cn', 'siemreap', { day: 4, time: '19:00', roles: [{ id: 'kids', name: 'Kids ministry' }, { name: 'Ushers' }, { name: '' }] }]);
ok('the day, time and jobs can be changed (a new job gets an id; an empty one is dropped)', r.ok && r.day === 4 && r.time === '19:00' && r.roles.length === 2 && r.roles[1].name === 'Ushers' && r.roles[1].id);
ok('… but not down to no jobs', (await call('rotaSaveSettings', ['nita', '1234', 'cn', 'siemreap', { roles: [] }])).err === 'no_roles');
await call('rotaSaveSettings', ['nita', '1234', 'cn', 'siemreap', { day: 4, time: '18:15', end: '19:30', roles: [{ id: 'kids', name: 'Kids ministry' }, { id: 'welcome', name: 'Welcome team' }, { id: 'worship', name: 'Worship team' }, { id: 'mc', name: 'MC' }, { id: 'speaker', name: 'Speaker' }] }]);

{ const keep = JSON.stringify(mem['rota:siemreap']);
  mem['rota:siemreap'].cn.day = 5; mem['rota:siemreap'].cn.time = '18:30'; delete mem['rota:siemreap'].cn.chosen; delete mem['rota:siemreap'].cn.end;
  const o = await call('getRota', ['sopheap', '1234', 'cn']);
  ok('a rota still on the old default (Friday 18:30, never chosen) reads Thursday 18:15–19:30', o.day === 4 && o.time === '18:15' && o.end === '19:30');
  mem['rota:siemreap'] = JSON.parse(keep); }
console.log('=== Friday staff development ===');
ok('Community Night cannot plan it', (await call('rotaSaveDate', ['nita', '1234', 'sd', 'siemreap', fri, { who: { lead: [{ id: 'icd' }] } }])).err === 'not_authorized');
r = await call('rotaSaveDate', ['ian', '1234', 'sd', 'siemreap', fri, { who: { lead: [{ id: 'ncd' }] }, topic: 'Leading from rest' }]);
ok('the International Campus Director plans a Friday: who leads and the topic', r.ok && r.dates[fri].who.lead[0].id === 'ncd' && r.dates[fri].topic === 'Leading from rest' && r.roles.map((x) => x.name).join('|') === 'Leads|Translator');
const yq = today.slice(0, 4) + '-Q' + (Math.floor((Number(today.slice(5, 7)) - 1) / 3) + 1);
r = await call('rotaSaveQuarter', ['nara', '1234', 'sd', 'siemreap', yq, { theme: 'Character', note: 'Week by week through the fruit of the Spirit' }]);
ok('… the National Campus Director the quarter\'s theme', r.ok && r.quarters[yq].theme === 'Character');
ok('everyone reads it', (await call('getRota', ['sopheap', '1234', 'sd'])).dates[fri].topic === 'Leading from rest');
ok('Poipet has its own', !Object.keys((await call('getRota', ['pich', '1234', 'sd'])).dates).length);

console.log('=== the bell: who is on ===');
let b = await call('getMyBoot', ['sopheap', '1234']);
ok('the boot says Sopheap is MC on Community Night this Thursday', (b.rota || []).some((x) => x.kind === 'cn' && x.date === thu && x.roles.join() === 'MC'), JSON.stringify(b.rota));
b = await call('getMyBoot', ['nara', '1234']);
ok('… and Nara leads staff development', (b.rota || []).some((x) => x.kind === 'sd' && x.date === fri && x.roles.join() === 'Leads' && x.topic === 'Leading from rest'));
ok('nobody else\'s boot carries anyone\'s rota', !(await call('getMyBoot', ['pich', '1234'])).rota.length);

/* ---------- the page ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let s = ''; for await (const c of req) s += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(s || '{}'), headers: new Map() }, {});
    res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(await rr.text()); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((res) => srv.listen(0, res));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', (d) => d.accept());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); try { sessionStorage.removeItem('gp-lw-tab'); } catch (e) {} }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', (e) => e.innerText);
{
  const { ctx, page } = await open('nita');
  ok('Community Night and Evangelism have the rota among their tools', await page.evaluate(() => mmTabsFor_({ dept: 'Community Service', min: 'Community Night' }).some((x) => x[0] === 'cnrota') &&
    mmTabsFor_({ dept: 'Community Service', min: 'Evangelism' }).some((x) => x[0] === 'cnrota') && !mmTabsFor_({ dept: 'Community Service', min: 'Cafe' }).some((x) => x[0] === 'cnrota')));
  await page.evaluate(() => rotaOpenPage_('cn')); await page.waitForSelector('#rotaPage [data-rotadate]', { timeout: 8000 });
  let txt = await main(page);
  ok('the page: eight Thursdays, the first filled — MC Sopheap, Speaker Pastor Dara, kids and welcome still needed', (await page.$$('[data-rotadate]')).length >= 8 && /Sopheap Staff/.test(txt) && /Pastor Dara/.test(txt) && /Needed/.test(txt));
  const next = await page.$eval('[data-rotadate]:nth-of-type(1)', (e) => e.getAttribute('data-rotadate')).catch(() => '');
  await page.click('[data-rotaopen="' + thu + '"]'); await page.waitForTimeout(300);
  await page.selectOption('[data-rotasel="kids"]', 'cn1'); await page.waitForTimeout(200);
  await page.fill('[data-rotaname="welcome"]', 'Visiting team'); await page.click('#rotaSave'); await page.waitForTimeout(800);
  const rec = mem['rota:siemreap'].cn.dates[thu];
  ok('… a job is filled from the campus, another with a typed name (typed but not added still counts), and saved', rec.who.kids[0].id === 'cn1' && rec.who.welcome[0].name === 'Visiting team', JSON.stringify(rec.who));
  ok('… the date says how many are still to fill', /still to fill|All filled/.test(await page.$eval('[data-rotadate="' + thu + '"]', (e) => e.innerText)));
  await ctx.close();
}
{
  const { ctx, page } = await open('ian');
  await page.evaluate(() => { S.view = 'ministry'; S.mmTab = 'ministry'; render(); }); await page.waitForTimeout(800);
  ok('the International Campus Director has a Fridays (staff development) tab', !!(await page.$('[data-lwtab="sdev"]')));
  await page.click('[data-lwtab="sdev"]'); await page.waitForSelector('#rotaQTheme', { timeout: 8000 });
  let txt = await main(page);
  ok('… the quarter\'s Fridays, the theme, and who leads with the topic', /Character/.test(await page.$eval('#rotaQTheme', (e) => e.value)) && /Nara National/.test(txt) && /Leading from rest/.test(txt));
  await page.click('[data-rotaopen="' + addD(fri, 7) + '"]').catch(() => {}); await page.waitForTimeout(300);
  if (await page.$('[data-rotasel="lead"]')) { await page.selectOption('[data-rotasel="lead"]', 'icd'); await page.fill('#rotaTopic', 'Hearing God'); await page.click('#rotaSave'); await page.waitForTimeout(800); }
  const nx = (mem['rota:siemreap'].sd.dates || {})[addD(fri, 7)];
  ok('… a Friday is planned from the tab: who leads, the topic', nx && nx.who.lead[0].id === 'icd' && nx.topic === 'Hearing God', JSON.stringify(nx));
  await ctx.close();
}
{
  const { ctx, page } = await open('nara');
  await page.evaluate(() => { S.view = 'ministry'; S.mmTab = 'ministry'; render(); }); await page.waitForTimeout(800);
  ok('the National Campus Director has it too', !!(await page.$('[data-lwtab="sdev"]')));
  await ctx.close();
}
{
  const { ctx, page } = await open('lida');
  await page.evaluate(() => { S.view = 'ministry'; S.mmTab = 'ministry'; render(); }); await page.waitForTimeout(800);
  ok('the Community Service director has a Rota (Community Night) tab, and no Fridays', !!(await page.$('[data-lwtab="cnrota"]')) && !(await page.$('[data-lwtab="sdev"]')));
  await ctx.close();
}
{
  const { ctx, page } = await open('sopheap');
  const bell = await page.evaluate(() => notifItems_().map((x) => x.text).join(' | '));
  ok('the bell tells Sopheap she is MC on Community Night', /Community Night on .*you are MC/.test(bell), bell.slice(0, 200));
  ok('☰ has the Community Night rota for everyone', await page.evaluate(() => { S.menuOpen = true; renderMenu(); return !!document.querySelector('#menuRoot [data-menu-item="cnrota"]'); }));
  await page.evaluate(() => { S.menuOpen = false; renderMenu(); rotaOpenPage_('cn'); }); await page.waitForSelector('#rotaPage [data-rotadate]', { timeout: 8000 });
  ok('… she reads it, with no way to change it', !(await page.$('[data-rotasetopen]')) && /Sopheap Staff/.test(await main(page)));
  await ctx.close();
}
{
  const { ctx, page } = await open('nita', { small: true });
  await page.evaluate(() => rotaOpenPage_('cn')); await page.waitForSelector('#rotaPage [data-rotadate]', { timeout: 8000 });
  await page.click('[data-rotaopen="' + thu + '"]'); await page.waitForTimeout(300);
  ok('the rota and its form fit a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await ctx.close();
}
{
  const { ctx, page } = await open('nita', { km: true });
  await page.evaluate(() => rotaOpenPage_('cn')); await page.waitForSelector('#rotaPage [data-rotadate]', { timeout: 8000 });
  const txt = await main(page);
  ok('in Khmer the page is Khmer', !/Needed|still to fill|Kids ministry|Community Night rota/.test(txt), txt.slice(0, 200).replace(/\n/g, ' | '));
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
