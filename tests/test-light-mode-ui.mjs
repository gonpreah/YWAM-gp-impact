/* Light mode follows the page (Dec 2026, Andrew: "on the white version it pops too much … have the top white as well, not
   just that black bar"): in light mode the header is paper with the logo drawn dark, My Home's card is a white card, the
   verse of the day is washed pale with ink text, the Bible's tiles too; in dark mode all of it is as before. An iPhone Home
   Screen app keeps a dark band under the white status-bar clock. The browser's bar follows a theme chosen in the app.
   Real api.js, fake store. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('light-mode-ui');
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
/* a stand-in ESV API on a local port */
const esv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); res.setHeader('content-type', 'application/json');
  if (req.headers.authorization !== 'Token ESV-KEY') { res.statusCode = 401; return res.end('{}'); }
  res.end(JSON.stringify({ passages: ['Words of ' + u.searchParams.get('q') + ', for the test.'] }));
});
await new Promise((r) => esv.listen(0, r));
process.env.GP_ESV_URL = 'http://127.0.0.1:' + esv.address().port;
process.env.GP_ESV_KEY = 'ESV-KEY';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st1', name: 'Uriah Lyford', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', mentorId: 'st3', mentorStatus: 'approved' }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st4', name: 'Pich Poipet', username: 'pich', email: 'p@e.com', campus: 'poipet' })
];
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

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}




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
  await page.addInitScript(a => { if (a.u) localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); if (a.theme) localStorage.setItem('gp-theme', a.theme); if (a.ios) Object.defineProperty(navigator, 'standalone', { value: true }); }, { u: user, km: !!opts.km, theme: opts.theme || '', ios: !!opts.ios });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  if (user) await page.waitForSelector('nav.bottom button', { timeout: 15000 }); else await page.waitForSelector('#loginBtn', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', e => e.innerText);




const txt = (page, sel) => page.$eval(sel, (e) => e.innerText).catch(() => '');


const lum = (c) => { const m = String(c).match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const look = (page) => page.evaluate(() => {
  const cs = (sel, p) => { const e = document.querySelector(sel); return e ? getComputedStyle(e)[p] : ''; };
  return { header: cs('header', 'backgroundColor'), headerInk: cs('header .brandKh', 'color'), logo: cs('#brandLogo', 'filter'),
    page: cs('body', 'backgroundColor'), hero: cs('.myHero', 'backgroundColor'), heroInk: cs(document.querySelector('.myHero .heroWLabel') ? '.myHero .heroWLabel' : '.myHero .homeBaseCell', 'color'),
    strip: cs('#votdStrip', 'color'), wash: getComputedStyle(document.getElementById('votdStrip'), '::before').backgroundColor,
    html: getComputedStyle(document.documentElement).backgroundColor,
    tc: [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content) };
});
/* ---------- light ---------- */
{
  const { ctx, page } = await open('kanha', { theme: 'light' });
  const L = await look(page);
  ok('light: the header is the page\'s own paper', L.header === L.page && lum(L.header) > 0.85, L.header + ' / ' + L.page);
  ok('light: its words are dark ink', lum(L.headerInk) < 0.1, L.headerInk);
  ok('light: the white logo is drawn dark', /brightness\(0\)/.test(L.logo), L.logo);
  ok('light: the page edge above the header is paper too', L.html === L.page, L.html);
  ok('light: My Home\'s card is a white card with dark words', lum(L.hero) > 0.9 && lum(L.heroInk) < 0.1, L.hero + ' / ' + L.heroInk);
  ok('light: the verse strip is washed pale, with ink words', lum(L.strip) < 0.1 && /rgba\(250, 246, 240, 0\.66\)/.test(L.wash), L.strip + ' / ' + L.wash);
  ok('light: the browser\'s bar is paper', L.tc.every((c) => c === '#FAF6F0'), L.tc.join());
  await page.click('#votdStrip'); await page.waitForSelector('#votdText');
  const pop = await page.evaluate(() => ({ bg: getComputedStyle(document.querySelector('.votdPop')).backgroundColor, ink: getComputedStyle(document.getElementById('votdText')).color }));
  ok('light: the verse pop-up is on paper with ink words', lum(pop.bg) > 0.85 && lum(pop.ink) < 0.1, JSON.stringify(pop));
  await page.click('#votdClose');
  await page.click('#menuBtn'); await page.waitForSelector('[data-menu-item="bible"]'); await page.click('[data-menu-item="bible"]'); await page.waitForSelector('#bibSeg');
  await page.click('[data-bibtab="plans"]'); await page.waitForSelector('.bibPlanTile');
  const tile = await page.$eval('.bibPlanTile', (e) => getComputedStyle(e).color);
  ok('light: the Bible\'s plan tiles have ink words', lum(tile) < 0.1, tile);
  /* switching to dark in the app turns it all back, and the browser's bar with it */
  await page.evaluate(() => { applyTheme('dark'); });
  await page.waitForTimeout(100);
  const D = await page.evaluate(() => ({ h: getComputedStyle(document.querySelector('header')).backgroundColor, tc: [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content) }));
  ok('switching to dark: the header is dark again', lum(D.h) < 0.02, D.h);
  ok('… and so is the browser\'s bar', D.tc.every((c) => c === '#0C0B09'), D.tc.join());
  await ctx.close();
}
/* ---------- dark: as it was ---------- */
{
  const { ctx, page } = await open('kanha', { theme: 'dark' });
  const L = await look(page);
  ok('dark: the header is near-black, the words light', lum(L.header) < 0.02 && lum(L.headerInk) > 0.7, L.header);
  ok('dark: the logo is drawn as it is', L.logo === 'none', L.logo);
  ok('dark: My Home\'s card is dark', lum(L.hero) < 0.02, L.hero);
  ok('dark: the verse strip has no wash, light words', /rgba\(0, 0, 0, 0\)/.test(L.wash) && lum(L.strip) > 0.7, L.wash);
  await ctx.close();
}
/* ---------- a card with the reader's own photo keeps its dark look in light mode ---------- */
{
  const { ctx, page } = await open('kanha', { theme: 'light' });
  const c = await page.evaluate(() => { const h = document.querySelector('.myHero'); h.classList.add('custom'); const r = { bg: getComputedStyle(h).backgroundColor, ink: getComputedStyle((h.querySelector('.heroWLabel') || h.querySelector('.homeBaseCell'))).color }; h.classList.remove('custom'); return r; });
  ok('light: a card with its own picture keeps light words on dark', lum(c.ink) > 0.7 && lum(c.bg) < 0.02, JSON.stringify(c));
  await ctx.close();
}
/* ---------- an iPhone Home Screen app: a dark band under the white clock, only there ---------- */
{
  const { ctx, page } = await open('kanha', { theme: 'light', ios: true });
  const b = await page.evaluate(() => ({ cls: document.documentElement.className, img: getComputedStyle(document.querySelector('header')).backgroundImage }));
  ok('an iPhone Home Screen app is marked', /iosApp/.test(b.cls), b.cls);
  ok('… and in light mode the header carries a dark band for the status bar', /linear-gradient\(rgb\(23, 21, 15\)/.test(b.img), b.img);
  await ctx.close();
  const o = await open('kanha', { theme: 'light' });
  ok('a browser tab has no band', (await o.page.evaluate(() => getComputedStyle(document.querySelector('header')).backgroundImage)) === 'none');
  await o.ctx.close();
}
ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close(); esv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
