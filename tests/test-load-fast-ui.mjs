/* Opening the app quickly and without a jump (Nov 2026, Uriah: "when the app loads, it's getting
   a little slow … the card is still like a different size when it hasn't loaded … an awkward like
   plop every time you open it up").
   - scripts/stamp-assets.mjs names each file teams.html loads by its contents (?v=<hash>): the
     scripts, the stylesheet, and the fonts — the preload links and the @font-face url()s alike.
   - sw.js keeps a ?v= file the first time and then serves it with no network: the second open
     asks the server for the page and nothing else it already has; a changed file is asked for
     once, under its new name, and its old copy goes.
   - My Home's card eases to its new size when the fresh boot replaces the kept copy.
   - the "is there a new version" HEADs wait until the fresh boot has landed. */
import { PUBLIC, CHROMIUM, tmpDir } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { stampHtml, stampSite, splitKm, splitCss, swStamp } from '../scripts/stamp-assets.mjs';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

/* ---- the stamping ---- */
const src = fs.readFileSync(PUBLIC + '/teams.html', 'utf8');
const r = stampHtml(src, PUBLIC);
const scripts = [...src.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
ok('every script, the stylesheet and the fonts are named by version', r.missing.length === 0 && scripts.every((u) => r.stamped.indexOf(u) > -1) && r.stamped.indexOf('teams/teams.css') > -1 && r.stamped.filter((u) => /woff2$/.test(u)).length === 5, r.stamped.length + ' files');
const fontNames = (h, f) => [...h.matchAll(new RegExp(f.replace('.', '\\.') + '\\?v=[0-9a-f]{12}', 'g'))].map((m) => m[0]);
const kl = fontNames(r.html, 'fonts/koulen-latin.woff2'), kk = fontNames(r.html, 'fonts/kantumruy-khmer.woff2');
ok('… a font has one name everywhere it appears (preload and @font-face), so it never loads twice', kl.length === 2 && new Set(kl).size === 1 && kk.length === 2 && new Set(kk).size === 1, kl.concat(kk).join(' '));
ok('… nothing else in the page is changed', r.html.replace(/\?v=[0-9a-f]{12}/g, '') === src);
const r2 = stampHtml('<script src="https://x.org/a.js"></script><script src="nope.js"></script><link rel="stylesheet" href="teams/teams.css">', PUBLIC);
ok('… a file elsewhere is left alone, one that isn’t there is left plain', /src="https:\/\/x\.org\/a\.js"/.test(r2.html) && /src="nope\.js"/.test(r2.html) && r2.missing.join() === 'nope.js' && /teams\.css\?v=/.test(r2.html));
const hashOf = (h, f) => (new RegExp(f.replace(/[./]/g, '\\$&') + '\\?v=([0-9a-f]{12})').exec(h) || [])[1];
ok('… and the name is the contents: the same file, the same name', hashOf(stampHtml(src, PUBLIC).html, 'teams/01-core.js') === hashOf(r.html, 'teams/01-core.js'));

/* ---- a deployed copy: stamped, served with ETags, the worker on ---- */
const SITE = tmpDir('load-fast-site');
fs.cpSync(PUBLIC, SITE, { recursive: true });
const did = stampSite(SITE); ok('the deploy step: the two big files in parts, the pages and the worker told every version', /km\.js — \d+ parts/.test(did.join()) && /teams\.css — \d+ parts/.test(did.join()) && /sw\.js — knows/.test(did.join()), did.join(' | ')); ok('… run twice it changes nothing', /stamped already/.test(stampSite(SITE).join()));
/* a later release, on top of the same folder: the repository's files with one change, stamped afresh */
const release = (change) => { for (const f of fs.readdirSync(SITE)) if (/^km-(p-|core)/.test(f)) fs.unlinkSync(SITE + '/' + f); for (const f of fs.readdirSync(SITE + '/teams')) if (/^css-/.test(f)) fs.unlinkSync(SITE + '/teams/' + f); fs.cpSync(PUBLIC, SITE, { recursive: true }); change(); stampSite(SITE); };
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
let hits = [];
const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const ME = { id: 'st1', name: 'Dara Pich', username: 'dara', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: '', photo: '', staffType: 'campus', country: 'Cambodia', leads: [], ministries: [] };
const wkOf = () => { const d = new Date(Date.now() + 7 * 3600e3); const y = d.getUTCFullYear(), j = Date.UTC(y, 0, 1), m = j / 864e5 - ((new Date(j).getUTCDay() + 6) % 7); return Math.max(1, Math.min(52, Math.floor((Math.floor(d / 864e5) - m) / 7) + 1)); };
const BOOT = { ok: true, staff: ME, profile: {}, roster: [ME], logs: [{ date: today, habits: {} }], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [],
  trips: { ok: true, trips: [], totals: {}, reasons: { work: ['x'], personal: ['y'] }, hasMentor: false }, tripRequests: [], ministry: null, base: { leader: false, entries: { siemreap: {} }, okrs: [], survey: [] } };
let FRESH = BOOT, BOOT_WAIT = 0, bootAt = 0;
const srv = http.createServer(async (q, s) => {
  if (q.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of q) b += c; const fn = (JSON.parse(b || '{}')).fn;
    let o = { ok: true };
    if (fn === 'getMyBoot') { if (BOOT_WAIT) await new Promise((w) => setTimeout(w, BOOT_WAIT)); o = FRESH; bootAt = Date.now(); }
    s.writeHead(200, { 'Content-Type': 'application/json' }); s.end(JSON.stringify(o)); return;
  }
  const hit = { url: q.url, method: q.method, at: Date.now(), sent: true }; hits.push(hit);
  let u = q.url.split('?')[0]; if (u === '/') u = '/teams.html';
  const f = path.join(SITE, decodeURIComponent(u));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); s.end(); return; }
  const body = fs.readFileSync(f), etag = '"' + body.length + '-' + fs.statSync(f).mtimeMs + '"';
  if (q.method === 'GET' && q.headers['if-none-match'] === etag) { hit.sent = false; s.writeHead(304, { ETag: etag }); s.end(); return; }   // as Netlify does
  s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate', ETag: etag });
  s.end(q.method === 'HEAD' ? undefined : body);
}).listen(0);
const BASE = 'http://127.0.0.1:' + srv.address().port;
const b = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { localStorage.setItem('gp-sw-test', '1'); localStorage.setItem('gp-staff', JSON.stringify({ user: 'dara', pin: '1234' })); });
const vfiles = (list) => list.filter((h) => /\?v=[0-9a-f]{12}/.test(h.url) && h.method === 'GET');
await p.goto(BASE + '/teams.html'); await p.waitForSelector('.hero'); await p.waitForTimeout(1500);
await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 10000 }).catch(() => {});
hits = [];
await p.reload(); await p.waitForSelector('.hero'); await p.waitForTimeout(1200);   // the worker now in charge: it keeps each ?v= file it serves
const firstUnderWorker = vfiles(hits).length;
hits = [];
await p.reload(); await p.waitForSelector('.hero'); await p.waitForTimeout(1200);
ok('opening again asks the server for none of the files it already has', vfiles(hits).length === 0 && hits.some((h) => /^\/teams\.html/.test(h.url)), 'kept the first time: ' + firstUnderWorker + '; asked again now: ' + vfiles(hits).map((h) => h.url).join(', '));
ok('… the page itself still comes from the network first', hits.filter((h) => /^\/teams\.html/.test(h.url) && h.method === 'GET').length >= 1);
ok('… and the app is drawn from them as before', await p.evaluate(() => !!document.querySelector('.hero') && typeof gpBootFresh_ === 'function'));
// a release changes one file: only that one is asked for, under its new name; its old copy goes
release(() => fs.appendFileSync(SITE + '/teams/12-tasks.js', '\n/* a new release */\n'));
hits = [];
await p.reload(); await p.waitForSelector('.hero'); await p.waitForTimeout(1500);
ok('a release that changes one file: just that file is fetched', vfiles(hits).filter((h) => h.sent).length === 1 && vfiles(hits).every((h) => /teams\/12-tasks\.js\?v=/.test(h.url)), vfiles(hits).map((h) => h.url + (h.sent ? '' : ' (304)')).join(', '));
const kept = await p.evaluate(async () => (await (await caches.open('gp-files')).keys()).map((k) => new URL(k.url).pathname + new URL(k.url).search).filter((u) => /12-tasks/.test(u)));
ok('… and only its new version is kept', kept.length === 1 && kept[0].indexOf(hashOf(stampHtml(src, SITE).html, 'teams/12-tasks.js')) > -1, kept.join(' '));

/* ---- the card, when the fresh boot has more in it than the kept copy ---- */
FRESH = Object.assign({}, BOOT, { gpTaskInfo: { open: 4, due: 1, inbox: 0, bell: [] }, goals: [{ week: wkOf(), pct: 30, updated: '', items: [{ text: 'Meet the Khmer leadership about the base plant', pct: 50 }, { text: 'Finish the 2027 budget', pct: 0 }] }] });
BOOT_WAIT = 1200;
await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('gp-boot-cache')); c.d.goals = []; delete c.d.gpTaskInfo; localStorage.setItem('gp-boot-cache', JSON.stringify(c)); });
hits = [];
const t0 = Date.now();
await p.reload(); await p.waitForSelector('.hero');
const samples = await p.evaluate(() => new Promise((res) => {
  const out = [], t0 = performance.now();
  (function tick() { const h = document.querySelector('.hero'); out.push([Math.round(performance.now() - t0), h ? Math.round(h.getBoundingClientRect().height) : 0, !!(window.S && S.bootStale)]);
    if (performance.now() - t0 < 2600) requestAnimationFrame(tick); else res(out); })();
}));
const staleH = samples.filter((x) => x[2]).map((x) => x[1]), freshH = samples.filter((x) => !x[2]).map((x) => x[1]);
const small = Math.max.apply(null, staleH), big = freshH[freshH.length - 1];
const between = freshH.filter((h) => h > small + 1 && h < big - 1);
/* Since Nov 2026 the card is widgets of a fixed size: goals and GP Tasks arriving with the fresh boot fill a widget
   instead of adding a row, so there is nothing left to ease — the card simply stays the size it was. */
ok('when the fresh boot brings goals and GP Tasks the kept copy lacked, My Home’s card stays exactly the same size', staleH.length > 0 && freshH.length > 0 && Math.max.apply(null, freshH) === small && Math.min.apply(null, freshH) === small, 'copy ' + small + 'px → fresh ' + big + 'px; ' + staleH.length + ' stale, fresh ' + Math.min.apply(null, freshH) + '–' + Math.max.apply(null, freshH));
const heads = hits.filter((h) => h.method === 'HEAD' && /\?ver=/.test(h.url));
ok('the new-version check waits until the fresh boot has landed', heads.length > 0 && heads.every((h) => h.at >= bootAt), heads.length + ' HEADs, first ' + (heads.length ? heads[0].at - bootAt : '-') + 'ms after the boot');
/* a release with a new worker, a new Khmer phrase and a new style: only those parts come down (Dec 2026: it used to be all 3.3 MB) */
release(() => { const w = (f, fn) => fs.writeFileSync(SITE + '/' + f, fn(fs.readFileSync(SITE + '/' + f, 'utf8'))); w('sw.js', (x) => x.replace("SHELL = 'gp-shell-v", "SHELL = 'gp-shell-v9")); w('km.js', (x) => x.replace('var PENDING_KM = {', 'var PENDING_KM = {\n  "A phrase from the next release": "ឃ្លាថ្មី",')); fs.appendFileSync(SITE + '/teams/teams.css', '\n.fromTheNextRelease { color:var(--ink); }\n'); });
hits = []; await p.reload(); await p.waitForSelector('.hero'); await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update())); await p.waitForTimeout(3500);
const got = hits.filter((h) => h.sent && h.method === 'GET' && !/\.html|sw\.js|manifest|^\/$/.test(h.url)), bytes = got.reduce((n, h) => n + fs.statSync(path.join(SITE, h.url.split('?')[0])).size, 0);
ok('a new worker, a new phrase and a new style: a handful of files, not the app again', hits.some((h) => /sw\.js/.test(h.url)) && got.length > 0 && got.length <= 12, got.length + ' files, ' + Math.round(bytes / 1024) + ' KB: ' + got.map((h) => h.url).join(' ')); console.log('     ' + got.length + ' files, ' + Math.round(bytes / 1024) + ' KB before compression');
ok('… the phrase and the style are there', await p.evaluate(() => BUILTIN_KM['A phrase from the next release'] === 'ឃ្លាថ្មី' && [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((r) => r.selectorText === '.fromTheNextRelease'); } catch (e) { return false; } })));
const stale = await p.evaluate(async () => { const ks = (await (await caches.open('gp-files')).keys()).map((k) => new URL(k.url)); const n = {}; ks.forEach((u) => { n[u.pathname] = (n[u.pathname] || 0) + 1; }); return { twice: Object.keys(n).filter((k) => n[k] > 1), parts: ks.filter((u) => /km-p-/.test(u.pathname)).length }; });
ok('… and nothing old is left behind', !stale.twice.length && stale.parts === fs.readdirSync(SITE).filter((f) => /^km-p-/.test(f)).length, stale);
/* offline, right after that release: the whole app opens, the Library's books and Learn Khmer's words too */
await ctx.setOffline(true); await p.reload(); await p.waitForSelector('.hero'); ok('offline after a release it opens whole', await p.evaluate(async () => { const r = await fetch('library.js'); return typeof gpBootFresh_ === 'function' && Object.keys(PENDING_KM).length > 3000 && r.ok; })); await ctx.setOffline(false);
/* the other two pages load the same parts, in Khmer */
for (const pg of ['tasks.html', 'portal.html']) { const q = await ctx.newPage(); const bad = []; q.on('pageerror', (e) => bad.push(e.message)); await q.goto(BASE + '/' + pg + '?lang=km'); await q.waitForTimeout(900);
  const r = await q.evaluate(() => ({ n: Object.keys(PENDING_KM).length, km: BUILTIN_KM['A phrase from the next release'], text: /[\u1780-\u17FF]/.test(document.body.innerText), parts: document.querySelectorAll('script[src^="km-"]').length })); ok(pg + ' has the whole dictionary from the parts, and draws', r.n > 3000 && r.km === 'ឃ្លាថ្មី' && r.parts > 5 && r.text && !bad.length, JSON.stringify(r) + bad.join('|')); await q.close(); }
/* the parts themselves */
{ const km = fs.readFileSync(PUBLIC + '/km.js', 'utf8'), css = fs.readFileSync(PUBLIC + '/teams/teams.css', 'utf8'), names = (l) => l.map((x) => x.name), diff = (a, c) => names(c).filter((x) => names(a).indexOf(x) < 0).length;
  const all = (files) => new Function(files.map((f) => f.text).join('\n') + '\nreturn BUILTIN_KM;')(), whole = new Function(km + '\nreturn BUILTIN_KM;')(); ok('km.js in parts is the same dictionary', JSON.stringify(all(splitKm(km))) === JSON.stringify(whole));
  ok('one phrase changed in the middle moves one part', diff(splitKm(km), splitKm(km.replace('"Setting up this site?": "', '"Setting up this site?": "X'))) === 1); ok('teams.css in parts is the same text; one rule more, one part', splitCss(css).map((x) => x.text).join('\n') === css && diff(splitCss(css), splitCss(css + '\n.x { top:0; }\n')) === 1);
  let threw = 0; for (const f of [() => splitCss('a { b'), () => splitKm('var x = 1;'), () => swStamp('nothing', PUBLIC, {})]) try { f(); } catch (e) { threw++; } ok('a file that isn’t as expected is refused, so it goes out whole', threw === 3); }
ok('no page errors', errs.length === 0, errs.join(' | '));
await b.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
