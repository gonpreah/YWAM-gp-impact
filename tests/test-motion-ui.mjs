/* Smooth motion (beta part 'motion', teams/91-motion.js), against the real api.js. MV_SHOTS=<folder> saves pictures. Made-up names. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { testNow, weekOf, quarterOf, weekYearOf, pinAll } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
/* one moment for the test and the page: a Wednesday in Cambodia. On the real clock the test counted the week in the machine's own time and
   the page in Cambodia's, so from Sunday 17:00 UTC (Monday in Cambodia) every "this week" figure sat a week apart (Dec 2026). */
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-18T10:00:00+07:00');

const TMP = tmpDir('motion-ui');
const SHOTS = process.env.MV_SHOTS || tmpDir('motion-ui-out');
fs.mkdirSync(SHOTS, { recursive: true });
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'kim', name: 'Kim Coach', username: 'kim', leads: ['Youth Education|Sports'] }),
  mk({ id: 'dara', name: 'Dara Sok', username: 'dara', leads: ['Youth Education|Sports'] }),   // Rocks are for those who lead (Nov 2026)
  mk({ id: 'nel', name: 'Nel Member', username: 'nel' }),
  mk({ id: 'dee', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'oli', name: 'Oli Overseer', username: 'oli', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  mk({ id: 'ada', name: 'Ada Min', username: 'ada', dept: 'Skills Training', ministry: 'Technical', isAdmin: true }),
  mk({ id: 'pat', name: 'Pat Poipet', username: 'pat', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' })
];
const now = testNow();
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
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); } }

mem.beta = { open: { motion: { at: '', by: 'ada' } } };   // opened to everyone, as the Beta page does
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, o) {
  o = o || {};
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Phnom_Penh', reducedMotion: o.reduce ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(user + ': ' + e.message));
  page.on('dialog', (d) => d.accept());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.test) localStorage.setItem('gp-motion-test', '1'); }, { u: user, test: o.test !== false });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(500);
  return { ctx, page };
}
const shot = (page, n) => page.screenshot({ path: SHOTS + '/' + n + '.png' }).catch(() => {});
try {
  { const { ctx, page } = await open('kim');
    ok('with the part open, the page says motion is on', await page.evaluate(() => document.body.classList.contains('gpMotion') && _mv.on === true));
    await page.evaluate(() => { gptOpenPage_(); }); await page.waitForSelector('#gtAdd', { timeout: 8000 }); await page.waitForTimeout(600);
    const fab = await page.$eval('#gtAdd', (b) => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.click('#gtAdd');
    const a = await page.evaluate(() => {
      const el = document.querySelector('.gtSheet#gtNew:not(.mvGhost)'); if (!el) return null;
      const an = el.getAnimations().find((x) => x.effect && x.effect.composite === 'add'); if (!an) return { none: true };
      const k = an.effect.getKeyframes()[0].transform; an.finish(); const r = el.getBoundingClientRect();
      const m = /translate\((-?\d+)px, ?(-?\d+)px\) scale\(([\d.]+)\)/.exec(k);
      return { k, dx: m && +m[1], dy: m && +m[2], s: m && +m[3], cx: r.left + r.width / 2, cy: r.top + r.height / 2, scrimFades: !!document.getElementById('gtNewScrim').getAnimations().length };
    });
    ok('the new-task sheet grows out of the ＋ it was opened from', a && a.s && a.s < .6 && Math.abs(a.cx + a.dx - fab.x) < 4 && Math.abs(a.cy + a.dy - fab.y) < 4, { a, fab });
    ok('… and its dimmed background fades in', a && a.scrimFades);
    await page.waitForTimeout(550); await shot(page, 'open');
    const settled = await page.evaluate(() => { const el = document.querySelector('#gtNew'); const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 20); return { anims: el.getAnimations().length, inSheet: !!(hit && hit.closest('#gtNew')) }; });
    ok('once it has opened nothing is still moving, and it is the thing under a finger', settled.anims === 0 && settled.inSheet, settled);
    await page.fill('#gtNew input, #gtNew textarea', 'Mend the nets').catch(() => {});
    await page.evaluate(() => render()); await page.waitForTimeout(50);
    ok('a redraw while it is open moves nothing', await page.evaluate(() => { const el = document.querySelector('#gtNew'); return !!el && !el.getAnimations().length && !document.querySelector('.mvGhost'); }));
    await page.evaluate(() => document.getElementById('gtNewScrim').click()); await page.waitForTimeout(40);
    const g = await page.evaluate(() => { const gh = document.querySelector('.gtSheet.mvGhost'); return gh ? { inert: gh.hasAttribute('inert'), pe: getComputedStyle(gh).pointerEvents, last: gh.parentNode === document.body, moving: gh.getAnimations().length > 0 } : null; });
    ok('closing it, the sheet shrinks back as a ghost nothing can tap', g && g.inert && g.pe === 'none' && g.moving, g);
    await page.waitForTimeout(500);
    ok('… and is gone a moment later', await page.evaluate(() => !document.querySelector('.mvGhost') && !document.querySelector('#gtNew')));
    await page.evaluate(() => { S.view = 'week'; render(); }); await page.waitForTimeout(400);
    await page.click('nav.bottom button[data-tab="team"]').catch(() => {});
    await page.waitForTimeout(30);
    ok('moving to another page eases it in', await page.evaluate(() => document.getElementById('main').getAnimations().length > 0));
    await page.waitForTimeout(400);
    const press = await page.evaluate(() => { const b = document.querySelector('nav.bottom button'); const r = b.getBoundingClientRect();
      b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerType: 'touch' }));
      const down = b.getAnimations().length > 0; b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerType: 'touch' }));
      return { down, after: b.getAnimations().length }; });
    ok('a pressed button sinks and springs back', press.down && press.after >= 1, press);
    await ctx.close(); }
  { const { ctx, page } = await open('kim', { reduce: true });
    ok('with Reduce Motion on in the phone, nothing moves', await page.evaluate(() => !document.body.classList.contains('gpMotion') && !_mv.on));
    await ctx.close(); }
  { mem.beta = { open: {} };
    const { ctx, page } = await open('kim');
    ok('outside the beta, nothing moves', await page.evaluate(() => !document.body.classList.contains('gpMotion')));
    await ctx.close(); }
  { mem.beta = { open: { motion: { at: '', by: 'ada' } } };
    const { ctx, page } = await open('kim', { test: false });
    ok('a test browser keeps it off unless it asks', await page.evaluate(() => !document.body.classList.contains('gpMotion')));
    await ctx.close(); }
  ok('no script errors', errors.length === 0, errors);
} catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
