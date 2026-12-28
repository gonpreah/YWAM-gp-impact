/* The weekly goals widget on My Home's card (Dec 2026, Andrew: "for the widget for weekly goals, nothing happens when I tap on it"):
   on the live My Home a tap brings the goals card into sight and lights it up; on the beta My Home, which has no goals card, it opens the
   goals widget's own page. Against the real api.js; made-up names. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('goals-widget-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; }, list:async()=>({ blobs:Object.keys(mem).map(key=>({key})) }) }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_SEED_DATA = 'off';
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Community Service', ministry: 'Cafe', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id }, leads: [] }, o);
const L = { rows: ['wgoals', 'sched', 'base', 'habits'], v: 3 };
mem.staff = [mk({ id: 'sam', name: 'Sam Staff', dashLayout: L }), mk({ id: 'ada', name: 'Ada Admin', isAdmin: true, dashLayout: L })];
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
async function home(user, beta) {
  const ctx = await br.newContext(devices['iPhone 13']);
  await ctx.addInitScript(([u, b]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-beta-view', b ? '1' : '0'); }, [user, !!beta]);
  const page = await ctx.newPage(); page.setDefaultTimeout(8000); page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button', { state: 'attached' }); await page.waitForTimeout(900);
  return page;
}
const p = await home('sam');
ok('the weekly goals widget is on the card', !!(await p.$('#wgWidget')));
await p.evaluate(() => scrollTo(0, 0)); await p.click('#wgWidget'); await p.waitForTimeout(250);
ok('a tap lights up the goals card', await p.evaluate(() => !!document.querySelector('.wgwFlash')));
await p.waitForTimeout(900);
ok('… and brings it into sight', await p.evaluate(() => { const c = document.querySelector('.hmGoals') || document.getElementById('sec-goals'); const r = c.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
const b = await home('ada', true);
const beta = await b.evaluate(() => typeof hwOn_ === 'function' && hwOn_());
if (beta) {
  ok('beta My Home: the widget is there and there is no goals card', !!(await b.$('#wgWidget')) && !(await b.$('.hmGoals')));
  await b.click('#wgWidget'); await b.waitForTimeout(1200);
  ok('… a tap opens the goals page', await b.evaluate(() => S.hmOpen === 'goals' || !!document.querySelector('[data-hmfull="goals"]')));
} else ok('beta My Home is on for an admin with the beta view on', false);
ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
