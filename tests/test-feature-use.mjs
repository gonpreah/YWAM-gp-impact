/* Admin → What people use (api.js adminFeatureUse, teams/61-featureuse.js) — against the real api.js.
   Dec 2026 (Uriah): "what are the things people use the most?" Counts from what is saved; admins only; counts, never what
   anyone wrote. Every name is made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('featureuse');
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
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(new Date());
const dayAgo = (n) => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
const iso = (n) => dayAgo(n) + 'T05:00:00.000Z';
mem.staff.push(mk({ id: 'poi', name: 'Poi Pet', username: 'poi', campus: 'poipet', libRead: { 'atomic-habits': dayAgo(1) } }));
mem.staff[2].libRead = { 'atomic-habits': dayAgo(2), 'deep-work': dayAgo(20), 'old-book': dayAgo(90) };
mem.rocks = { seeded: 'test', rocks: [] };
mem.lastSeen = { started: dayAgo(40), daysFrom: dayAgo(40), seen: {}, days: { dee: [dayAgo(0), dayAgo(1), dayAgo(10)], nel: [dayAgo(3)], poi: [dayAgo(0)] } };
mem.dailyLogs = [{ staffId: 'dee', date: dayAgo(1), habits: { bible: true }, updated: iso(1) }, { staffId: 'dee', date: dayAgo(2), habits: { bible: false } },
  { staffId: 'nel', date: dayAgo(12), habits: { pray: true } }, { staffId: 'poi', date: dayAgo(1), habits: { pray: true } }];
mem.survey = [{ campus: 'siemreap', week: 1, year: 2026, device: 'x', source: 'weekly', updated: iso(2), private: 'SECRET-ANSWER' }, { campus: 'poipet', source: 'weekly', updated: iso(2) }];
mem.gpTasks = { lists: [], tasks: [{ id: 't1', by: 'nel', created: iso(1), title: 'SECRET-TASK', done: true, doneBy: 'dee', doneAt: iso(0) }] };
mem.trips = [{ staffId: 'nel', created: iso(5), reason: 'SECRET-REASON' }];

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
{
  const r = await call('adminFeatureUse', 'cla', '1234', 'siemreap');
  ok('an admin gets the counts', r.ok && Array.isArray(r.features), r);
  const f = (id) => (r.features || []).find((x) => x.id === id) || {};
  ok('staff on the campus counted (5)', r.staff === 5, r.staff);
  ok('opened the app: 2 people, 3 times in 7 days, 4 in 30; not the other campus', f('open').p7 === 2 && f('open').p30 === 2 && f('open').n30 === 4 && f('open').n7 === 3, f('open'));
  ok('habits: a day with nothing ticked doesn’t count; the other campus doesn’t', f('habits').p7 === 1 && f('habits').p30 === 2 && f('habits').n30 === 2, f('habits'));
  ok('the check-in is a count only, this campus', f('checkin').anon && f('checkin').n7 === 1 && f('checkin').p7 === 0, f('checkin'));
  ok('GP Tasks: made and done, two people', f('tasks').p7 === 2 && f('tasks').n7 === 2, f('tasks'));
  ok('books finished in the window (not one from 90 days ago, not the other campus)', f('books').p30 === 1 && f('books').n30 === 2 && f('books').n7 === 1, f('books'));
  ok('leave requests', f('leave').n7 === 1, f('leave'));
  const txt = JSON.stringify(r);
  ok('nothing anyone wrote leaves', !/SECRET/.test(txt));
  const p = await call('adminFeatureUse', 'cla', '1234', 'poipet');
  ok('another campus on request', p.ok && p.staff === 1 && p.features.find((x) => x.id === 'books').p7 === 1);
  ok('not for someone who isn’t an admin', !(await call('adminFeatureUse', 'dee', '1234', 'siemreap')).ok);
}
console.log('=== the page ===');
const browser = await chromium.launch(CHROMIUM);
const errors = [];
{
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', (rt) => rt.abort());
  await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'cla', pin: '1234' })); });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); });
  await page.waitForTimeout(300);
  ok('no separate card: it is inside App use', !(await page.$('[data-adminsub="feat"]')) && !!(await page.$('[data-adminsub="use"]')));
  await page.click('[data-adminsub="use"]');
  await page.waitForSelector('#useView', { timeout: 8000 }).catch(() => {});
  ok('App use opens on who uses it, with a switch', !!(await page.$('[data-useview="people"].on')) && !!(await page.$('[data-useview="feat"]')));
  await page.click('[data-useview="feat"]');
  await page.waitForSelector('#fuList', { timeout: 8000 }).catch(() => {});
  const rows = await page.$$eval('[data-furow]', (r) => r.map((x) => x.getAttribute('data-furow')));
  ok('every part is listed, most used first', rows.length === 14 && rows[0] === 'open', rows);
  ok('a row says how many of the staff and how many times', /3 of 5 staff · 5 times/.test(await page.textContent('[data-furow="open"]').catch(() => '')), await page.textContent('[data-furow="open"]').catch(() => ''));
  await page.click('[data-fuwin="7"]'); await page.waitForTimeout(200);
  ok('the last 7 days (the admin opening it counts today)', /3 of 5 staff · 4 times/.test(await page.textContent('[data-furow="open"]').catch(() => '')));
  ok('the check-in says it has no names', /anonymous/.test(await page.textContent('[data-furow="checkin"]').catch(() => '')));
  ok('says what can’t be counted', /Learn Khmer/.test(await page.textContent('#fuNote').catch(() => '')));
  const wide = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  ok('fits the phone', wide);
  await page.evaluate(() => { LANG = 'km'; render(); }); await page.waitForTimeout(200);
  ok('in Khmer', /បុគ្គលិក/.test(await page.textContent('[data-furow="open"]').catch(() => '')));
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors);
await browser.close(); srv.close();
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
