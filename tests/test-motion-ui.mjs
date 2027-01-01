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
    ok('… by opacity alone: nothing fixed inside the page moves with it', await page.evaluate(() => document.getElementById('main').getAnimations().every((a) => { const k = a.effect.getKeyframes(); return k.every((f) => !f.transform || f.transform === 'none'); })));
    await page.waitForTimeout(1100);
    ok('a redraw the app makes on its own (no tap) moves nothing', await page.evaluate(() => { S.view = 'week'; render(); return document.getElementById('main').getAnimations().length === 0; }));
    await page.waitForTimeout(100);
    const press = await page.evaluate(async () => { const b = document.querySelector('nav.bottom button'); const r = b.getBoundingClientRect(); const ev = (t, dx, dy) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: r.left + 5 + (dx || 0), clientY: r.top + 5 + (dy || 0), pointerType: 'touch' })); const wait = (ms) => new Promise((f) => setTimeout(f, ms));
      ev('pointerdown'); const atOnce = b.getAnimations().length; await wait(140); const held = b.getAnimations().length; ev('pointerup'); const after = b.getAnimations().length; await wait(400);
      ev('pointerdown'); ev('pointermove', 0, 30); await wait(140); const scrolled = b.getAnimations().length; ev('pointercancel'); await wait(200);
      ev('pointerdown'); document.dispatchEvent(new Event('scroll')); await wait(140); const scrolled2 = b.getAnimations().length; ev('pointercancel'); await wait(200);
      ev('pointerdown'); ev('pointerup'); const quick = b.getAnimations().length; await wait(400);
      return { atOnce, held, after, scrolled, scrolled2, quick, left: b.getAnimations().length, down: _mv.down }; });
    ok('a finger that rests on a button makes it sink, and it springs back', press.atOnce === 0 && press.held >= 1 && press.after >= 1, press);
    ok('a finger that lands on a button to scroll never makes it sink', press.scrolled === 0 && press.scrolled2 === 0, press);
    ok('a quick tap still gets its small pulse, and nothing is left behind', press.quick >= 1 && press.left === 0 && !press.down, press);
    const inl = await page.evaluate(async () => { const m = document.getElementById('main'); const d = document.createElement('div'); d.setAttribute('role', 'dialog'); d.id = 'mvInline'; d.textContent = 'a form opened in the page'; d.style.height = '300px'; m.appendChild(d); await new Promise((f) => setTimeout(f, 30)); const opened = d.getAnimations().length; const h = document.documentElement.scrollHeight; d.remove(); await new Promise((f) => setTimeout(f, 30)); return { opened, ghost: !!document.querySelector('.mvGhost'), grew: document.documentElement.scrollHeight > h }; });
    ok('a dialog that is part of the page itself neither zooms nor comes back as a ghost', inl.opened === 0 && !inl.ghost && !inl.grew, inl);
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
  { /* an app's icon opens like an iPhone's: the page grows out of it (Jan 2027, Uriah: "smooth all the app opening zoom effect") */
    const { ctx, page } = await open('dee'); await page.waitForTimeout(700);
    const ids = await page.$$eval('#qaBar [data-qago]', (l) => l.map((b) => b.getAttribute('data-qago'))), zoomed = [], left = [];
    const at = (t) => page.evaluate((t) => { document.getAnimations().forEach((a) => { const n = a.effect.target; if (n && n.closest && n.closest('.hwApp')) { a.pause(); a.currentTime = t; } }); }, t);
    for (const id of ids) {
      await page.evaluate(() => { S.view = 'week'; S.qaEdit = false; render(); window.scrollTo(0, 0); HW_OPEN_MS = 4000; }); await page.waitForTimeout(120);
      const ic = await page.$eval('[data-qago="' + id + '"] .qaIc', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
      await page.$eval('[data-qago="' + id + '"] .qaIc', (e) => e.click()); await page.waitForTimeout(60);
      const z = await page.evaluate(() => { const l = [...document.querySelectorAll('.hwApp')]; if (!l.length) return null; const L = l[l.length - 1];
        const an = document.getAnimations().filter((a) => a.effect.target && a.effect.target.closest && a.effect.target.closest('.hwApp')); an.forEach((a) => { a.pause(); a.currentTime = 0; });
        const r = L.getBoundingClientRect(), g = L.querySelector('.hwGhost').getBoundingClientRect();
        return { n: l.length, r: [r.left, r.top, r.width, r.height], g: [g.left, g.top, g.width, g.height], props: [...new Set(an.flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k))))].filter((k) => !/offset|easing|composite/i.test(k)).sort().join() }; });
      if (z) { zoomed.push({ id, ...z, ic }); if (zoomed.length === 1) { for (const t of [200, 500, 800, 1300]) { await at(t); await shot(page, 'icon-' + t); } } }
      await page.evaluate(() => { HW_OPEN_MS = 440; document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) {} }); }); await page.waitForTimeout(450);
      const end = await page.evaluate(() => ({ l: document.querySelectorAll('.hwApp').length, a: !!S.hwAnim, t: getComputedStyle(document.getElementById('main')).transform, o: getComputedStyle(document.getElementById('main')).opacity, v: S.view }));
      if (end.l || end.a || end.t !== 'none' || end.o !== '1') left.push({ id, end });
      if (z && zoomed.length === 1) {   // home again: back into the same icon
        await page.evaluate(() => { HW_CLOSE_MS = 4000; }); await page.click('nav.bottom [data-tab="week"]'); await page.waitForTimeout(80);
        for (const t of [300, 900]) { await at(t); await shot(page, 'home-' + t); } await at(3999);
        const b = await page.evaluate((id) => { const L = document.querySelector('.hwApp'), i = document.querySelector('[data-qago="' + id + '"] .qaIc'); if (!L) return null; const r = L.getBoundingClientRect(), q = i.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height], q: [q.left, q.top, q.width, q.height], hid: getComputedStyle(i).visibility }; }, id);
        ok('… and My Home shrinks it back into its icon', b && b.hid === 'hidden' && b.r.every((v, k) => Math.abs(v - b.q[k]) < 2), b);
        await page.evaluate(() => { HW_CLOSE_MS = 380; document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) {} }); }); await page.waitForTimeout(400);
        ok('… the icon is there again', await page.$eval('[data-qago="' + id + '"] .qaIc', (e) => getComputedStyle(e).visibility === 'visible') && !(await page.$('.hwApp')));
      }
      await page.evaluate(() => { const c = document.querySelector('[data-cht="close"]'); if (c) c.click(); });
    }
    const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1.5);
    ok('tapping an app’s icon: its page grows out of that icon (' + zoomed.map((z) => z.id).join(' ') + ')', zoomed.length >= 5 && zoomed.every((z) => z.n === 2 && near(z.r, z.ic) && near(z.g, z.ic)), zoomed.filter((z) => !near(z.r, z.ic) || !near(z.g, z.ic) || z.n !== 2));
    ok('… moving only transform and opacity, which a phone does without repainting', zoomed.every((z) => z.props === 'opacity,transform'), zoomed.map((z) => z.props));
    ok('… and nothing of it is left on the page after', !left.length, left);
    await ctx.close(); }
  { const { ctx, page } = await open('dee', { reduce: true }); await page.click('#qaBar [data-qago]'); await page.waitForTimeout(40);
    ok('less motion: an app just opens', await page.evaluate(() => !document.querySelector('.hwApp') && S.view !== 'week')); await ctx.close(); }
  ok('no script errors', errors.length === 0, errors);
} catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
