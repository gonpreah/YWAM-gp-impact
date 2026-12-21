/* An accepted staff applicant opens the YWAM GP staff app themself, from the portal (Dec 2026, Andrew: "when a staff
   gets accepted on the portal, can you have a button show up that logs them into the impact staff app?").
   portalOpenStaffApp turns their own portal account into their staff account — as HR's Add to the GP app does — and the
   portal's button carries their sign-in over. The real api.js, in Node and behind the portal and the GP app in a browser. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('portal-school');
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
delete process.env.GP_GOOGLE_CLIENT_ID;
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json();
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap' }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const NOW = new Date().toISOString();
const pnpDay = ms => new Date(ms + 7 * 3600e3).toISOString().slice(0, 10);
const dayAdd = n => pnpDay(Date.now() + n * 864e5);
const yr = d => Number(d.slice(0, 4));


const ap = (id, type, cand) => mk({ id, name: id, username: id + '@example.org', email: id + '@example.org', kind: 'applicant', applicant: { type, candidateId: cand } });
mem.staff = [
  mk({ id: 'st_admin', name: 'Ada Admin', username: 'ada', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  ap('ap_ok', 'staff', 'c_ok'), ap('ap_wait', 'staff', 'c_wait'), ap('ap_vol', 'volunteer', 'c_vol'), ap('ap_stu', 'student', 'c_stu'),
  ap('ap_arch', 'staff', 'c_arch'), ap('ap_web', 'staff', 'c_web')
];
const cand = o => Object.assign({ campus: 'poipet', school: '', stage: 'accepted', log: [], archived: null, created: NOW, updated: NOW,
  portal: { submittedAt: NOW, form: { answers: { dob: '1997-03-09', gender: 'Male' } } } }, o);
mem.candidates = [
  cand({ id: 'c_ok', name: 'Ok', type: 'staff', staffId: 'ap_ok', country: 'Kenya' }),
  cand({ id: 'c_wait', name: 'Wait', type: 'staff', staffId: 'ap_wait', stage: 'interview' }),
  cand({ id: 'c_vol', name: 'Vol', type: 'volunteer', staffId: 'ap_vol' }),
  cand({ id: 'c_stu', name: 'Stu', type: 'student', school: 'dts', staffId: 'ap_stu' }),
  cand({ id: 'c_arch', name: 'Arch', type: 'staff', staffId: 'ap_arch', archived: { at: NOW, reason: 'x' } }),
  cand({ id: 'c_web', name: 'Web', type: 'staff', staffId: 'ap_web', stage: 'practical' })
];

/* ---------- 1. the server ---------- */
let r = await call('portalOpenStaffApp', ['ap_wait@example.org', '1234']);
ok('not accepted yet → refused', r.ok === false && r.err === 'not_accepted');
r = await call('portalOpenStaffApp', ['ap_vol@example.org', '1234']);
ok('a volunteer application → not this way (HR adds them)', r.ok === false && r.err === 'not_staff');
r = await call('portalOpenStaffApp', ['ap_stu@example.org', '1234']);
ok('a student → their own student app, not this', r.ok === false && r.err === 'not_staff');
r = await call('portalOpenStaffApp', ['ap_arch@example.org', '1234']);
ok('a closed application → refused', r.ok === false && r.err === 'closed');
r = await call('portalOpenStaffApp', ['ap_ok@example.org', '9999']);
ok('a wrong PIN → auth', r.ok === false && r.err === 'auth');
r = await call('portalOpenStaffApp', ['ada', '1234']);
ok('a staff member → auth (it is for applicants)', r.ok === false && r.err === 'auth');
r = await call('portalOpenStaffApp', ['ap_ok@example.org', '1234']);
const me = mem.staff.find(x => x.id === 'ap_ok'), c = mem.candidates.find(x => x.id === 'c_ok');
ok('accepted → their account is now a staff account', r.ok && r.user === 'ap_ok@example.org' && me.kind === 'staff' && me.active === true && !me.applicant);
ok('… on the application’s campus, with the setup steps to do, filled in from the application', me.campus === 'poipet' && me.setupTodo && me.onboardTodo && me.birthday === '1997-03-09' && me.sex === 'male' && me.country === 'Kenya');
ok('… never an admin, no ministry set (the steps ask)', me.isAdmin === false && !me.dept && !me.ministry);
ok('the application says they joined, themself, and stays at accepted', c.hired && c.hired.self === true && c.hired.staffId === 'ap_ok' && c.stage === 'accepted' && /staff app/.test(c.log[c.log.length - 1].text));
let boot = await call('getMyBoot', ['ap_ok@example.org', '1234']);
ok('the same sign-in opens the staff app, on the setup steps', boot.ok && boot.staff.setupTodo === true && boot.staff.fromApp === true);
r = await call('portalOpenStaffApp', ['ap_ok@example.org', '1234']);
ok('tapping again does nothing more', r.ok === false);
r = await call('portalBoot', ['ap_ok@example.org', '1234']);
ok('the portal now says “Welcome to the YWAM GP staff!”', r.ok === false && r.err === 'staff_now');

/* ---------- 4. in the browser ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    const t = await rr.text(); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(rs => srv.listen(0, rs));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
const open = async (key, sess, url, vp) => {
  const ctx = await browser.newContext({ viewport: vp || { width: 390, height: 860 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(String(e.message)));
  await p.route('**fonts.g**', rt => rt.abort());
  await p.addInitScript(([k, v]) => { localStorage.setItem(k, v); }, [key, JSON.stringify(sess)]);
  await p.goto(BASE + url, { waitUntil: 'load' });
  return p;
};

let p = await open('gp-portal', { user: 'ap_wait@example.org', pin: '1234' }, '/portal.html');
await p.waitForSelector('#staffAppLater', { timeout: 15000 });
ok('before they are accepted, the dashboard says a button will come', (await p.$('#goStaffApp')) === null);
await p.context().close();

p = await open('gp-portal', { user: 'ap_web@example.org', pin: '1234' }, '/portal.html');
await p.waitForSelector('#goStaffApp', { timeout: 15000 });
if (process.env.PSA_SHOTS) await p.screenshot({ path: process.env.PSA_SHOTS + '/portal-button.png' });
ok('accepted: the dashboard has “Open the YWAM GP staff app”', /staff app/.test(await p.$eval('#goStaffApp', e => e.textContent)));
await Promise.all([p.waitForURL(/teams\.html/, { timeout: 15000 }), p.click('#goStaffApp')]);
await p.waitForSelector('#setup', { timeout: 20000 });
if (process.env.PSA_SHOTS) await p.screenshot({ path: process.env.PSA_SHOTS + '/staff-app.png' });
ok('a tap opens the staff app, signed in, on “Set up my profile”', true);
ok('… their account is staff now', mem.staff.find(x => x.id === 'ap_web').kind === 'staff');
ok('… and the portal’s sign-in was handed over', await p.evaluate(() => JSON.parse(localStorage.getItem('gp-staff') || '{}').user === 'ap_web@example.org'));
await p.context().close();

await browser.close(); srv.close();
ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
