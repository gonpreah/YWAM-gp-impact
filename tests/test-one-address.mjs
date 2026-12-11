/* One address (Dec 2026): the app lives at impact.gonpreah.org. The site's own Netlify address served it a second time —
   phones installed from there kept a second copy of every file and made their own server calls. netlify.toml sends that
   address to the new one (but keeps sw.js and the server calls there for now); the worker on the old address keeps
   nothing and opens every page at the new address, carrying the phone's sign-in and unsent saves; the page there takes
   them only from the old address and never over what it already has. */
import { PUBLIC, REPO, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + x : '')); } };
const OLD = 'https://transcendent-crostata-c9b7f4.netlify.app', NEW = 'https://impact.gonpreah.org';

/* 1. the redirect rules, in order */
const toml = fs.readFileSync(path.join(REPO, 'netlify.toml'), 'utf8');
const rules = [...toml.matchAll(/\[\[redirects\]\]\s+from = "([^"]+)"\s+to = "([^"]+)"\s+status = (\d+)\s+force = (\w+)/g)].map(m => ({ from: m[1], to: m[2], status: +m[3], force: m[4] }));
const iSw = rules.findIndex(r => r.from === OLD + '/sw.js'), iFn = rules.findIndex(r => r.from === OLD + '/.netlify/*'), iAll = rules.findIndex(r => r.from === OLD + '/*');
ok('the old address\'s sw.js is served there (a worker can\'t follow a redirect)', iSw > -1 && rules[iSw].to === '/sw.js' && rules[iSw].status === 200);
ok('… and the server calls still answer there, for a copy still open', iFn > -1 && rules[iFn].to === '/.netlify/:splat' && rules[iFn].status === 200);
ok('everything else on the old address is a 301 to impact.gonpreah.org, forced', iAll > -1 && rules[iAll].to === NEW + '/:splat' && rules[iAll].status === 301 && rules[iAll].force === 'true');
ok('… and the two exceptions come first (the first rule that matches wins)', iSw < iAll && iFn < iAll);
ok('no file in the site points at the old address', !fs.readdirSync(PUBLIC).filter(f => /\.(html|js|json)$/.test(f)).some(f => f !== 'sw.js' && /transcendent-crostata/.test(fs.readFileSync(path.join(PUBLIC, f), 'utf8')) && !/gpmove/.test(fs.readFileSync(path.join(PUBLIC, f), 'utf8'))));

/* 1b. how long phones keep files (Dec 2026) */
const hdr = [...toml.matchAll(/\[\[headers\]\]\s+for = "([^"]+)"\s+\[headers\.values\]\s+Cache-Control = "([^"]+)"/g)].reduce((o, m) => (o[m[1]] = m[2], o), {});
ok('fonts are kept a year, as they never change', /max-age=31536000/.test(hdr['/fonts/*'] || '') && /immutable/.test(hdr['/fonts/*']));
ok('vendor libraries a month, icons and pictures a week', /max-age=2592000/.test(hdr['/vendor/*'] || '') && /max-age=604800/.test(hdr['/*.png'] || '') && /max-age=604800/.test(hdr['/*.jpg'] || ''));
ok('the worker is always checked', hdr['/sw.js'] === 'no-cache');
ok('no long cache on a script, a stylesheet or a page by its plain name (pages load some without ?v=)', !Object.keys(hdr).some(k => /\.(js|css|html)$|^\/\*$|^\/teams\//.test(k) && /max-age=[1-9]/.test(hdr[k])), JSON.stringify(hdr));
ok('the portal is named by its files\' contents at deploy, like teams.html and tasks.html', /const PAGES = \['teams\.html', 'tasks\.html', 'portal\.html'\]/.test(fs.readFileSync(path.join(REPO, 'scripts/stamp-assets.mjs'), 'utf8')));

/* 2. the worker, on each address */
const swSrc = fs.readFileSync(path.join(PUBLIC, 'sw.js'), 'utf8');
function worker(host) {
  const L = {}; const ctx = { self: { location: { hostname: host, origin: 'https://' + host }, addEventListener: (n, f) => { L[n] = f; }, skipWaiting: () => Promise.resolve('skip') },
    Response: class { constructor(b, o) { this.body = b; this.opts = o; } }, URL, JSON, Promise, caches: { open: () => { throw new Error('precache on the old address'); } } };
  vm.createContext(ctx); vm.runInContext(swSrc, ctx); return { L, ctx };
}
const oldW = worker('transcendent-crostata-c9b7f4.netlify.app');
let waited = null; oldW.L.install({ waitUntil: p => { waited = p; } });
ok('on the old address the worker downloads nothing when it installs', !!waited && await waited === 'skip');
const nav = (u, dest) => { let got = null; oldW.L.fetch({ request: { method: 'GET', url: u, mode: 'navigate', destination: dest || 'document' }, respondWith: r => { got = r; } }); return got; };
const page = nav(OLD + '/?view=mentor');
ok('… and answers a page with the move to the new address', page && /impact\.gonpreah\.org\/teams\.html\?view=mentor/.test(page.body) && /no-store/.test(page.opts.headers['Cache-Control']));
ok('… the portal to the portal', /impact\.gonpreah\.org\/portal\.html\?apply=team/.test(nav(OLD + '/portal.html?apply=team').body));
ok('… GP Tasks to GP Tasks', /impact\.gonpreah\.org\/tasks\.html"/.test(nav(OLD + '/tasks.html').body));
ok('… a frame inside a page is left to the network', nav(OLD + '/finance.html', 'iframe') === null);
let other = 'none'; oldW.L.fetch({ request: { method: 'GET', url: OLD + '/km.js', mode: 'no-cors', destination: 'script' }, respondWith: () => { other = 'answered'; } });
ok('… and it keeps no files there (the network answers)', other === 'none');
const newW = worker('impact.gonpreah.org');
let precached = false; try { newW.L.install({ waitUntil: () => {} }); } catch (e) { precached = /precache/.test(e.message); }
ok('on impact.gonpreah.org the worker keeps its files as before', precached);
ok('the worker\'s cache name moved on (phones take the new worker)', /gp-shell-v(\d+)/.exec(swSrc)[1] >= 62);

/* 3. a real move, in a browser: sign-in carried, hash dropped, never from anywhere else, never over what's there */
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const b = await chromium.launch({ executablePath: CHROMIUM });
async function ctxWithSites() {
  const ctx = await b.newContext();
  await ctx.route(OLD + '/**', r => {
    const u = new URL(r.request().url());
    if (u.pathname === '/seed.html') return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>seed</title>' });
    return r.fulfill({ status: 200, contentType: 'text/html', body: nav(u.href).body });
  });
  await ctx.route(NEW + '/**', r => {
    const u = new URL(r.request().url());
    if (/\.netlify\/functions/.test(u.pathname)) return r.abort();
    const f = path.join(PUBLIC, u.pathname === '/' ? 'teams.html' : decodeURIComponent(u.pathname));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await ctx.route('**fonts.g**', r => r.abort());
  return ctx;
}
const ctx = await ctxWithSites(); const p = await ctx.newPage();
await p.goto(OLD + '/seed.html');
await p.evaluate(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'dara', pin: 'tok' })); localStorage.setItem('gp-offline-queue', '[{"k":"goals"}]');
  localStorage.setItem('gp-boot-cache', 'x'.repeat(50)); localStorage.setItem('other-thing', 'no'); });
await p.goto(OLD + '/?view=mentor', { waitUntil: 'commit' });
await p.waitForURL(u => u.host === 'impact.gonpreah.org', { timeout: 10000 });
await p.waitForLoadState('domcontentloaded');
const got = await p.evaluate(() => ({ url: location.href, staff: localStorage.getItem('gp-staff'), q: localStorage.getItem('gp-offline-queue'), boot: localStorage.getItem('gp-boot-cache'), other: localStorage.getItem('other-thing') }));
ok('opening the old address lands on impact.gonpreah.org, same view', /^https:\/\/impact\.gonpreah\.org\/teams\.html\?view=mentor$/.test(got.url), got.url);
ok('… signed in: the sign-in came along', got.staff === JSON.stringify({ user: 'dara', pin: 'tok' }), got.staff);
ok('… and the saves not yet sent', got.q === '[{"k":"goals"}]');
ok('… but not the big kept copy (the new address fetches its own) nor anything not the app\'s', got.boot === null && got.other === null);
/* carried once: logging out at the new address stays logged out, though the old address still holds the sign-in */
await p.evaluate(() => localStorage.removeItem('gp-staff'));
await p.goto(OLD + '/teams.html', { waitUntil: 'commit' }); await p.waitForURL(u => u.host === 'impact.gonpreah.org' && !/view=mentor/.test(u.href)); await p.waitForLoadState('domcontentloaded');
ok('opened again from the old address after logging out: still logged out', await p.evaluate(() => localStorage.getItem('gp-staff')) === null && await p.evaluate(() => location.hash) === '');
await ctx.close();

const ctx2 = await ctxWithSites(); const p2 = await ctx2.newPage();
const carry = encodeURIComponent(JSON.stringify({ 'gp-staff': JSON.stringify({ user: 'mallory', pin: 'x' }) }));
await p2.goto(NEW + '/teams.html#gpmove=' + carry, { waitUntil: 'domcontentloaded' });
const g2 = await p2.evaluate(() => ({ s: localStorage.getItem('gp-staff'), h: location.hash }));
ok('a link that didn\'t come from the old address signs nobody in', g2.s === null, g2.s);
ok('… and the address is tidied all the same', g2.h === '');
await p2.evaluate(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'me', pin: '1' })));
await p2.goto(OLD + '/seed.html'); await p2.evaluate(c => localStorage.setItem('gp-staff', c), JSON.stringify({ user: 'old', pin: '2' }));
await p2.goto(OLD + '/teams.html', { waitUntil: 'commit' }); await p2.waitForURL(u => u.host === 'impact.gonpreah.org'); await p2.waitForLoadState('domcontentloaded');
ok('a phone already signed in here keeps its own sign-in', await p2.evaluate(() => localStorage.getItem('gp-staff')) === JSON.stringify({ user: 'me', pin: '1' }));
await ctx2.close();

const ctx3 = await ctxWithSites(); const p3 = await ctx3.newPage();
await p3.goto(OLD + '/seed.html'); await p3.evaluate(() => localStorage.setItem('gp-portal', JSON.stringify({ user: 'ann@x.org', pin: 't' })));
await p3.goto(OLD + '/portal.html', { waitUntil: 'commit' }); await p3.waitForURL(u => u.host === 'impact.gonpreah.org'); await p3.waitForLoadState('domcontentloaded');
ok('the portal moves with its own sign-in too', /portal\.html$/.test(p3.url()) && await p3.evaluate(() => localStorage.getItem('gp-portal')) === JSON.stringify({ user: 'ann@x.org', pin: 't' }));
await ctx3.close();
await b.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
