/* Secret Santa, once the gifts are given (Dec 2026, Uriah: "one of our guys did not get a gift … who got him?"): an admin can ask
   who had one person, from 24 December to the end of January — nobody else, and not a day before. Real api.js, fake store. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinAll } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

await pinAll('2026-12-24T10:00:00+07:00');
const TMP = tmpDir('secret-santa-who');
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
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st1', name: 'Uriah Lyford', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com' }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st4', name: 'Pich Poipet', username: 'pich', email: 'p@e.com', campus: 'poipet' }),
  mk({ id: 'st5', name: 'Sophea Chan', username: 'sophea', email: 's@e.com' }),
  mk({ id: 'st6', name: 'Vuthy Keo', username: 'vuthy', email: 'v@e.com' }),
  mk({ id: 'st7', name: 'Bopha Meas', username: 'bopha', email: 'b@e.com' }),
  mk({ id: 'st9', name: 'Mina Ministry', username: 'mina', email: 'm@e.com', staffType: 'ministry' }),
  mk({ id: 'st10', name: 'Yara Yap', username: 'yara', email: 'y@e.com', staffType: 'yap' }),
  mk({ id: 'st11', name: 'Nora Notsaid', username: 'nora', email: 'n@e.com', staffType: '' }),
  mk({ id: 'st8', name: 'Gone Away', username: 'gone', email: 'g@e.com', active: false }),
  mk({ id: 'ap1', name: 'Anna Applicant', username: 'anna', email: 'a@e.com', kind: 'applicant', applicant: { type: 'staff' } })
];
const call = async (fn, ...args) => {
  const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return JSON.parse(await r.text());
};
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

const at = (d) => Date.parse(d + 'T10:00:00+07:00');
mem.secretSanta = { 2026: { siemreap: { picks: {
  st2: { to: 'st3', at: at('2026-12-16') }, st5: { to: 'st6', at: at('2026-12-16') }, gone_1: { to: 'st7', at: at('2026-12-16') },
  st7: { to: 'st10', at: at('2026-12-09') } } } } };   // the last one: before the draw was started again
let r = await call('secretSantaWho', 'uriah', '1234', 'st3');
ok('an admin is told who had Dara', r.ok && r.had.join() === 'Kanha Lim' && r.before.length === 0, JSON.stringify(r));
r = await call('secretSantaWho', 'uriah', '1234', 'st2');
ok('… and that nobody drew Kanha', r.ok && r.had.length === 0 && r.before.length === 0);
r = await call('secretSantaWho', 'uriah', '1234', 'st10');
ok('… a draw from before the fresh start is told apart', r.ok && r.had.length === 0 && r.before.join() === 'Bopha Meas');
r = await call('secretSantaWho', 'uriah', '1234', 'st7');
ok('… a giver no longer in the app is still a giver', r.ok && r.had.length === 1 && r.had[0] === '');
ok('nobody else can ask, a wrong PIN or an applicant neither', (await call('secretSantaWho', 'kanha', '1234', 'st3')).err === 'not_authorized' && (await call('secretSantaWho', 'uriah', '9999', 'st3')).ok === false && (await call('secretSantaWho', 'anna', '1234', 'st3')).ok === false);
ok('someone who isn’t on staff is not found', (await call('secretSantaWho', 'uriah', '1234', '')).err === 'not_found' && (await call('secretSantaWho', 'uriah', '1234', 'ap1')).err === 'not_found');
{ const real = Date.now; Date.now = () => at('2026-12-23'); const OD = Date;
  const R = class extends OD { constructor(...a) { if (a.length) super(...a); else super(at('2026-12-23')); } static now() { return at('2026-12-23'); } };
  globalThis.Date = R; r = await call('secretSantaWho', 'uriah', '1234', 'st3'); globalThis.Date = OD; Date.now = real;
  ok('the day before, not even an admin', r.ok === false && r.err === 'not_yet', JSON.stringify(r)); }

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
await new Promise(r => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-ss-test', '1'); if (a.pop) localStorage.setItem('gp-sspop-test', '1'); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km, pop: !!opts.pop });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}

const U = await open('uriah'), page = U.page;
await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'accounts'; render(); });
await page.waitForSelector('[data-adminperson="st3"]', { timeout: 8000 }); await page.click('[data-adminperson="st3"]');
await page.waitForSelector('[data-sswhohad="st3"]'); await page.click('[data-sswhohad="st3"]');
await page.waitForFunction(() => !document.getElementById('admSsWhoOut').hidden);
ok('Admin → the person: one tap says who had them', await page.textContent('#admSsWhoOut') === 'Kanha Lim had Dara Sok.', await page.textContent('#admSsWhoOut'));
await U.ctx.close();
ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
