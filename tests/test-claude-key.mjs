/* Connect Claude: a personal key that signs Claude in as its owner, with their rights only (Dec 2026, Uriah). Real api.js, a fake store, then the card. */
import { chromium, devices } from 'playwright';
import http from 'node:http';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('claude-key');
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

const callH = async (fn, args, key) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map(key ? [['authorization', 'Bearer ' + key]] : []) }, {}); return (await r.json().catch(() => null)) || {}; };
let r = await call('claudeKeyMake', ['sopheap', '1234']);
const key = r.key;
ok('a staff member makes a key: gpc_ and 48 hex, shown once', r.ok && /^gpc_[a-f0-9]{48}$/.test(key || ''));
const rec = mem.staff.find((x) => x.id === 'st1');
ok('… kept only as a salted hash', rec.claudeKey && rec.claudeKey.hash && JSON.stringify(mem).indexOf(key) < 0);
let b = await call('getMyBoot', ['sopheap', '1234']);
ok('her boot says it is on, with no hash or key in it', b.staff && b.staff.claude && b.staff.claude.on === true && JSON.stringify(b).indexOf(rec.claudeKey.hash) < 0);
ok('nobody else’s card carries it', !JSON.stringify(b.roster || []).includes('claudeKey'));
b = await callH('getMyBoot', ['', ''], key);
ok('Claude, with the key in the header, opens her app as her', b.ok !== false && b.staff && b.staff.id === 'st1', JSON.stringify(b).slice(0, 120));
b = await callH('getMyBoot', ['nita', '0000'], key);
ok('… whatever user the call names, it is her', b.staff && b.staff.id === 'st1');
r = await callH('getRota', ['', '', 'cn'], key);
ok('… and her rights: she reads the rota and can’t change it', r.ok && r.canEdit === false);
ok('a wrong key gets nothing', (await callH('getMyBoot', ['', ''], 'gpc_' + 'a'.repeat(48))).err === 'auth');
ok('the key can’t change her PIN, make a new key or turn itself off', (await callH('changePin', ['', '', '9999'], key)).err === 'not_through_claude' &&
  (await callH('claudeKeyMake', ['', ''], key)).err === 'not_through_claude' && (await callH('claudeKeyOff', ['', ''], key)).err === 'not_through_claude');
ok('… nor in the body instead of a PIN', (await call('changePin', ['sopheap', key, '9999'])).ok !== true && (await call('claudeKeyMake', ['sopheap', key])).ok !== true);
ok('… nor use an admin’s account tools', (await callH('adminResetPin', ['', '', 'cn1'], key)).err === 'not_through_claude');
ok('it never counts as a wrong sign-in', !Object.keys(mem).some((k) => k.indexOf('loginTry:') === 0 && JSON.stringify(mem[k]).indexOf('fail') > -1));
r = await call('claudeKeyMake', ['sopheap', '1234']);
ok('a new key: the old one stops working', r.ok && r.key !== key && (await callH('getMyBoot', ['', ''], key)).err === 'auth' && (await callH('getMyBoot', ['', ''], r.key)).staff.id === 'st1');
const key2 = r.key;
r = await call('claudeKeyOff', ['sopheap', '1234']);
ok('turned off, it stops at once', r.ok && r.claude.on === false && (await callH('getMyBoot', ['', ''], key2)).err === 'auth' && !mem.staff.find((x) => x.id === 'st1').claudeKey);
ok('an applicant can’t make one', (await call('claudeKeyMake', ['appl', '1234'])).ok === false);
ok('nor someone with a wrong PIN', (await call('claudeKeyMake', ['sopheap', '0000'])).ok === false);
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
{
  const { ctx, page } = await open('nita');
  await page.evaluate(() => { S.view = 'profile'; render(); }); await page.waitForSelector('#claudeCard', { timeout: 8000 });
  ok('Profile & settings has Connect Claude', /Connect Claude/.test(await page.$eval('#claudeCard', (e) => e.innerText)));
  await page.click('#claudeKeyFold summary');   // the key is for Claude Code now, under a fold (1 Jan 2027)
  await page.click('#claudeMake'); await page.waitForSelector('#claudeKeyOut', { timeout: 8000 });
  const k = await page.$eval('#claudeKeyOut', (e) => e.value);
  ok('… Make my key shows the key once, and it works', /^gpc_[a-f0-9]{48}$/.test(k) && (await callH('getMyBoot', ['', ''], k)).staff.id === 'cn1');
  await page.click('#claudeDone'); await page.waitForTimeout(200);
  ok('… then the card says it is connected, and the key is gone from the page', !!(await page.$('#claudeOn')) && (await page.content()).indexOf(k) < 0);
  await page.$eval('#claudeKeyFold', (e) => { e.open = true; }); await page.click('#claudeOff'); await page.waitForTimeout(800);
  ok('… Turn it off ends it', (await callH('getMyBoot', ['', ''], k)).err === 'auth' && !!(await page.$('#claudeMake')));
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
