/* Community Night invites (Dec 2026, Uriah). Real api.js, a fake store, then the page: invites, who came, the door team, names kept to
   the one who invited them and the door, the bell, the results. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('cninvite');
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
let fri = today; while (new Date(fri + 'T12:00:00Z').getUTCDay() !== 4) fri = addD(fri, 1);

let lastFri = addD(fri, -7); if (fri === today) { lastFri = today; }
const past = fri === today ? today : lastFri;
const fut = fri === today ? addD(fri, 7) : fri;   // a night still to come, even on a Friday

console.log('=== inviting ===');
let r = await call('cnInvBoard', ['sopheap', '1234', 'siemreap']);
ok('anyone on staff opens it: the nights are Thursdays, and she isn’t the door team', r.ok && r.nights.indexOf(fut) > -1 && r.door === false && r.time === '18:15' && r.end === '19:30');
ok('an applicant gets nothing', (await call('cnInvBoard', ['appl', '1234', 'siemreap'])).ok === false);
r = await call('cnInvite', ['sopheap', '1234', 'siemreap', '', { date: fut, count: 2, names: 'Dara and Srey', min: 'Community Service|Cafe', note: 'From the cafe' }]);
const inv1 = r.ok && r.inv.find((x) => x.mine);
ok('Sopheap invites two people to Thursday, through the Cafe', !!inv1 && inv1.count === 2 && inv1.names === 'Dara and Srey' && inv1.min === 'Community Service|Cafe' && inv1.came === null);
ok('a day that isn’t a Community Night is refused', (await call('cnInvite', ['sopheap', '1234', 'siemreap', '', { date: addD(fri, 1), count: 1 }])).err === 'bad_night');
ok('… and so is no one, or too many', (await call('cnInvite', ['sopheap', '1234', 'siemreap', '', { date: fri, count: 0 }])).err === 'bad_count' &&
  (await call('cnInvite', ['sopheap', '1234', 'siemreap', '', { date: fri, count: 99 }])).err === 'bad_count');
r = await call('cnInvBoard', ['evan', '1234', 'siemreap']);
const seen = r.inv.find((x) => x.id === inv1.id);
ok('someone else sees the invite as a count — no names, no note', seen && seen.count === 2 && !('names' in seen) && !('note' in seen));
r = await call('cnInvBoard', ['nita', '1234', 'siemreap']);
ok('the Community Night team (the door) sees the names', r.door === true && r.inv.find((x) => x.id === inv1.id).names === 'Dara and Srey');
ok('… and so does the Community Service director (Siem Reap)', (await call('cnInvBoard', ['lida', '1234', 'siemreap'])).door === true);
ok('nobody else can change her invite', (await call('cnInvite', ['evan', '1234', 'siemreap', inv1.id, { date: fri, count: 5 }])).err === 'not_authorized');
ok('a night still to come can’t say who came', (await call('cnInvCame', ['sopheap', '1234', 'siemreap', inv1.id, 2])).err === 'not_yet');

console.log('=== who came ===');
r = await call('cnInvite', ['sopheap', '1234', 'siemreap', '', { date: past, count: 3, names: 'Mony, Lina, Vuthy' }]);
const inv2 = r.inv.find((x) => x.mine && x.date === past);
ok('an invite to the last night', !!inv2);
let b = await call('getMyBoot', ['sopheap', '1234']);
ok('her boot carries her invites (the bell asks who came)', (b.cnInv || []).some((x) => x.id === inv2.id && x.came === null));
r = await call('cnInvCame', ['sopheap', '1234', 'siemreap', inv2.id, 2]);
ok('she says two came', r.ok && r.inv.find((x) => x.id === inv2.id).came === 2);
ok('more than were invited is kept to the invite', (await call('cnInvCame', ['nita', '1234', 'siemreap', inv2.id, 9])).inv.find((x) => x.id === inv2.id).came === 3);
ok('someone not at the door can’t say who came for her', (await call('cnInvCame', ['evan', '1234', 'siemreap', inv2.id, 0])).err === 'not_authorized');
r = await call('cnDoor', ['nita', '1234', 'siemreap', past, { guests: 7, note: 'Rainy night' }]);
ok('the door team counts the new guests with no invite', r.ok && r.doorLog[past].guests === 7 && r.doorLog[past].note === 'Rainy night');
ok('… only the door team', (await call('cnDoor', ['sopheap', '1234', 'siemreap', past, { guests: 1 }])).err === 'not_authorized');
ok('… and others see the number, not the note', (await call('cnInvBoard', ['evan', '1234', 'siemreap'])).doorLog[past].note === '');
ok('Poipet has its own', !(await call('cnInvBoard', ['pich', '1234', 'poipet'])).inv.length);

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
  const { ctx, page } = await open('evan');
  ok('☰ → Operations has Community Night invites for everyone', await page.evaluate(() => { S.menuOpen = true; renderMenu(); return !!document.querySelector('#menuRoot [data-menu-item="cninv"]'); }));
  await page.evaluate(() => { S.menuOpen = false; renderMenu(); cniOpen_(); }); await page.waitForSelector('#cniNew', { timeout: 8000 });
  ok('the page names the next Community Night', /Next Community Night/.test(await main(page)));
  await page.click('#cniNew'); await page.waitForSelector('#cniForm');
  await page.click('[data-cnistep="1"]'); await page.waitForTimeout(150);
  await page.fill('#cniNames', 'Bona and Kosal'); await page.click('#cniSave'); await page.waitForTimeout(900);
  const mine = (mem['cnInv:siemreap'].inv || []).find((x) => x.by === 'ev1');
  ok('“I invited someone”: the next night, how many, names, his ministry', mine && mine.count === 2 && mine.names === 'Bona and Kosal' && mine.date === fri && mine.min === 'Community Service|Evangelism', JSON.stringify(mine));
  ok('… it shows under My invites', /Bona and Kosal/.test(await main(page)));
  await ctx.close();
}
{
  const { ctx, page } = await open('sopheap');
  ok('the bell asks Sopheap whether the people she invited came', await page.evaluate(() => { S.cnInvMine = [{ id: 'x', date: orAddDays_(todayStr(), -2), count: 1, names: 'Dara', came: null }]; return cniNotifItems_().some((x) => /Did Dara come to Community Night/.test(x.text)); }));
  await ctx.close();
}
{
  const { ctx, page } = await open('nita');
  await page.evaluate(() => { cniOpen_('door'); }); await page.waitForSelector('#cniGuests', { timeout: 8000 });
  const txt = await main(page);
  ok('At the door: the last night’s invites with names and who invited them', /Mony, Lina, Vuthy/.test(txt) && /invited by Sopheap Staff/.test(txt));
  await page.fill('#cniGuestN', '9'); await page.fill('#cniTotalN', '55'); await page.fill('#cniSalvN', '1'); await page.click('#cniGuestSave'); await page.waitForTimeout(900);
  ok('… and the new guests are saved', mem['cnInv:siemreap'].door[past].guests === 9 && mem['cnInv:siemreap'].door[past].total === 55 && mem['cnInv:siemreap'].door[past].salv === 1);
  await page.click('[data-cnitab="res"]'); await page.waitForSelector('#cniNights');
  ok('Results: night by night — invited, came, new guests', /3/.test(await page.$eval('#cniNights [data-cninight="' + past + '"]', (e) => e.innerText)) && /9/.test(await page.$eval('#cniNights [data-cninight="' + past + '"]', (e) => e.innerText)));
  ok('Community Night has Invites among its tools', await page.evaluate(() => mmTabsFor_({ dept: 'Community Service', min: 'Community Night' }).some((x) => x[0] === 'cninv')));
  await ctx.close();
}
{
  const { ctx, page } = await open('nita', { small: true });
  await page.evaluate(() => cniOpen_('door')); await page.waitForSelector('#cniGuests', { timeout: 8000 });
  ok('it fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  await ctx.close();
}
{
  const { ctx, page } = await open('sopheap', { km: true });
  await page.evaluate(() => cniOpen_()); await page.waitForSelector('#cniNew', { timeout: 8000 });
  ok('in Khmer the page is Khmer', !/I invited someone|My invites|Next Community Night|Did they come/.test(await main(page)));
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
