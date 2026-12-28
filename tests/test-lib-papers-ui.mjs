/* 📘 Our papers in the Library (Dec 2026, Andrew: the staff manual "into the library"): HR's required papers show as a row in the
   Library for staff, signed ones ticked, and a tap opens the paper through the same private door as My contract. With none uploaded,
   HR and admins are told where to put them; others see nothing. Against the real api.js; every name is made up, and no real paper. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('lib-papers-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; }, list:async()=>({ blobs:Object.keys(mem).map(key=>({key})) }) }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_SEED_DATA = 'off';
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Community Service', ministry: 'Cafe', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id }, leads: [] }, o);
mem.staff = [mk({ id: 'sam', name: 'Sam Staff', signed: { rd1: { v: 1, at: '2026-12-01T00:00:00Z', name: 'Sam Staff' } } }), mk({ id: 'hal', name: 'Hal Hr', hr: true })];
mem.reqDocs = [{ id: 'rd1', title: 'Example Handbook', url: 'https://example.org/handbook', version: 1, order: 0 }, { id: 'rd2', title: 'Example Policy', url: 'https://example.org/policy', version: 1, order: 1 }];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Headers() }); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const f = path.join(PUBLIC, req.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function library(user) {
  const ctx = await br.newContext(devices['iPhone 13']); await ctx.route('https://example.org/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'paper' }));
  await ctx.addInitScript((u) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); }, user);
  const page = await ctx.newPage(); page.setDefaultTimeout(8000); page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button', { state: 'attached' }); await page.waitForTimeout(600);
  await page.evaluate(() => libOpen_()); await page.waitForFunction(() => typeof GP_LIBRARY !== 'undefined', null, { timeout: 15000 }); await page.waitForTimeout(600);
  return page;
}
const p = await library('sam');
ok('the Library has Our papers, with HR’s papers in it', (await p.$$('#libPapers [data-libpaper]')).length === 2 && /Example Handbook/.test(await p.$eval('#libPapers', (e) => e.innerText)));
ok('a paper I signed is ticked, the other says to read and sign', /✓ Signed/.test(await p.$eval('[data-libpaper="rd1"]', (e) => e.innerText)) && /To read and sign/.test(await p.$eval('[data-libpaper="rd2"]', (e) => e.innerText)));
const pop = p.context().waitForEvent('page', { timeout: 5000 }).catch(() => null);
await p.click('[data-libpaper="rd1"]'); const w = await pop;
ok('a tap opens the paper', !!w && /example\.org\/handbook/.test(w.url()), w && w.url());
mem.reqDocs = [];
const h = await library('hal');
ok('none uploaded: HR is told where to put them', !(await h.$('#libPapers')) && /HR → ✍️ Required/.test(await h.$eval('#libPapersHint', (e) => e.innerText).catch(() => '')));
const s2 = await library('sam');
ok('… and everyone else sees nothing', !(await s2.$('#libPapers')) && !(await s2.$('#libPapersHint')));
ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
