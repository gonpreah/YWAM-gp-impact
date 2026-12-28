/* Teach this book (teams/88-teach.js), on the real backend: the slide words fit every Library book (three points an idea, three questions, real
   Khmer); the card on a book's page; the slides on a phone and a wide screen, in English, Khmer and both, with nothing cut off; the PowerPoint
   is a whole file; the notes print; it is for everyone. TCH_SHOTS=<folder> saves pictures and the PowerPoints. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('teach');
const OUT = tmpDir('teach-out');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', isAdmin: true,
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [ mk({ id: 'st1', name: 'Sreilea Chan', username: 'sreilea', email: 's@e.com' }) ];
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

/* 1. the words */
const c = {}; vm.createContext(c);
for (const [f, n] of [['library.js', 'GP_LIBRARY'], ['library-km.js', 'GP_LIBRARY_KM'], ['library-teach.js', 'GP_TEACH']]) vm.runInContext(fs.readFileSync(PUBLIC + '/' + f, 'utf8') + ';this.' + n + '=' + n, c);
const L = c.GP_LIBRARY.books, T = c.GP_TEACH, KH = /[\u1780-\u17FF]/, bad = [];
for (const b of L) { const x = T[b.id]; if (!x) { bad.push(b.id); continue; }
  const n = b.insights.length; if (x.top.length !== 3 || new Set(x.top).size !== 3 || x.top.some(i => !(i >= 0 && i < n))) bad.push(b.id + ' top');
  for (const l of ['en', 'km']) { const o = x[l], all = [o.open, ...o.i.flat(), ...o.q]; if (o.i.length !== n || o.i.some(p => p.length !== 3) || o.q.length !== 3) bad.push(b.id + ' ' + l + ' shape'); if (all.some(s => !s || s !== s.trim() || (l === 'km') !== KH.test(s))) bad.push(b.id + ' ' + l + ' words'); } }
ok('every book in the Library has its slides, English and Khmer', !bad.length && Object.keys(T).length === L.length, bad.slice(0, 5).join(', ') || L.length + ' books');

const browser = await chromium.launch({ executablePath: CHROMIUM }), errors = [], SHOTS = process.env.TCH_SHOTS;
async function open(opts) {
  const cx = await browser.newContext(Object.assign({ acceptDownloads: true }, opts)); await cx.addInitScript(() => { if (!localStorage.getItem('gp-beta-view')) localStorage.setItem('gp-beta-view', '1'); localStorage.setItem('gp-staff', JSON.stringify({ user: 'sreilea', pin: '1234' })); });
  const p = await cx.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) errors.push(m.text()); });
  await p.route(/fonts\.g/, r => r.abort()); await p.goto(BASE + '/teams.html'); await p.waitForFunction(() => typeof S !== 'undefined' && S.me && S.me.id && S.beta && S.beta.tester && !S.bootStale, null, { timeout: 15000 });
  await p.evaluate(() => { libOpen_(); }); await p.waitForFunction(() => typeof GP_LIBRARY !== 'undefined', null, { timeout: 12000 }).catch(async e => { console.log(errors, (await p.innerText('body')).slice(0, 500)); throw e; }); return p;
}
const book = (p, id) => p.evaluate(i => { S.libBook = i; S.libStep = null; render(); }, id);
const shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: SHOTS + '/' + n + '.png' }); };
/* what of a slide is cut off: a text box wider or taller than the room it has */
const cut = p => p.evaluate(() => { const s = document.querySelector('#tchLayer .tchS'), r = s.getBoundingClientRect(), out = []; s.querySelectorAll('h2, .tchOver, .tchU, .tchSub, .tchSmall, li').forEach(e => { const q = e.getBoundingClientRect(); if (q.top < r.top + r.height * .01 || q.bottom > r.bottom - r.height * .01 || q.right > r.right || e.scrollWidth > e.clientWidth + 2) out.push(e.className + ':' + e.textContent.slice(0, 30)); }); return out; });

const wide = await open({ viewport: { width: 1280, height: 720 } });
await book(wide, 'atomic-habits'); await wide.waitForSelector('#tchGo').catch(() => {});
ok('a book has Slideshow beside Read and Listen', await wide.locator('#libWays #tchGo').count() === 1);
ok('its words are not loaded until it is opened', await wide.evaluate(() => typeof GP_TEACH === 'undefined'));
await shot(wide, 'book');
await wide.click('#tchGo'); await wide.waitForSelector('#tchLayer .tch-cover'); ok('one tap opens it, with nothing to choose first', true);
const count = l => wide.evaluate(l => tchDeck_(libById_('atomic-habits'), l).map(d => d.k), l), all = await count('all'), of = (a, k) => a.filter(x => x === k).length;
ok('it has every idea', of(all, 'idea') === L.find(b => b.id === 'atomic-habits').insights.length && await wide.evaluate(() => S.tch.len === 'all'));
await wide.keyboard.press('ArrowRight'); ok('the arrow turns to the opening question', await wide.locator('#tchLayer .tch-ask').count() === 1);
await wide.mouse.click(1000, 300); ok('a tap on the right goes on', await wide.locator('#tchLayer .tch-big').count() === 1);
await wide.mouse.click(60, 300); ok('a tap on the left goes back', await wide.locator('#tchLayer .tch-ask').count() === 1);
ok('the notes stay off the big screen until N', !(await wide.isVisible('#tchNote'))); await wide.keyboard.press('n'); ok('N shows them', await wide.isVisible('#tchNote')); await wide.keyboard.press('n');
await wide.keyboard.press('Escape'); ok('Esc closes it', await wide.locator('#tchLayer').count() === 0);
await wide.click('#tchGo'); for (const want of ['both', 'km', 'en']) { await wide.click('#tchLang'); await wide.waitForSelector('#tchLayer .tch-cover', { timeout: 15000 }); ok('🌐 turns it to ' + want, await wide.evaluate(w => S.tch.lang === w, want)); } await wide.keyboard.press('Escape');

/* 2. every slide of every book, in both languages at once (the fullest) and each alone, on the wide screen: nothing cut off */
await wide.evaluate(() => { S.tch.lang = 'both'; S.tch.len = 'all'; render(); }); await wide.waitForFunction(() => typeof GP_LIBRARY_KM !== 'undefined');
const over = await wide.evaluate(() => { const out = []; let n = 0; const H = document.createElement('div'); H.style.cssText = 'position:fixed;left:0;top:0;width:1280px;z-index:9999'; document.body.appendChild(H);
  for (const lang of ['en', 'km', 'both']) for (const b of GP_LIBRARY.books) { const D = tchDeck_(b, 'all'); D.forEach((d, i) => { H.innerHTML = tchSlideHtml_(b, d, lang, i + 1, D.length); n++; const s = H.firstChild, r = s.getBoundingClientRect(), last = s.querySelector('.tchIn'); const kids = [...last.children], top = kids[0].getBoundingClientRect().top, bot = kids[kids.length - 1].getBoundingClientRect().bottom; if (top < r.top + 6 || bot > r.bottom - 6 || [...s.querySelectorAll('h2, li, p')].some(e => e.getBoundingClientRect().right > r.right + 1 || e.scrollWidth > e.clientWidth + 3)) out.push(lang + ' ' + b.id + ' ' + d.k + ' ' + (i + 1) + ' ' + Math.round(top) + '–' + Math.round(bot)); }); } H.remove(); return { out, n }; });
ok('no slide of any book is cut off, in English, Khmer or both', !over.out.length, over.out.length ? over.out.length + ' of ' + over.n + ': ' + over.out.slice(0, 12).join(' | ') : over.n + ' slides');

/* 3. the PowerPoint */
for (const [id, lang] of [['atomic-habits', 'both'], ['traction', 'both'], ['fight-our-values', 'both']]) {
  await book(wide, id); await wide.evaluate(() => { S.libMore = true; render(); }); await wide.waitForSelector('#tchPptx');
  const [dl] = await Promise.all([wide.waitForEvent('download'), wide.click('#tchPptx')]), f = (SHOTS || OUT) + '/' + id + '-' + lang + '.pptx'; await dl.saveAs(f); const z = fs.readFileSync(f);
  /* read the zip back by its own directory */
  let e = z.length - 22; const n = z.readUInt16LE(e + 10); let at = z.readUInt32LE(e + 16), names = {}; for (let i = 0; i < n; i++) { const l = z.readUInt32LE(at + 24), nl = z.readUInt16LE(at + 28), o = z.readUInt32LE(at + 42), nm = z.toString('utf8', at + 46, at + 46 + nl); names[nm] = z.toString('utf8', o + 30 + nl, o + 30 + nl + l); at += 46 + nl; }
  const slides = Object.keys(names).filter(k => /slides\/slide\d+\.xml$/.test(k)).length, want = await wide.evaluate(i => tchDeck_(libById_(i), 'all').length, id);
  const xmlOk = await wide.evaluate(xs => xs.every(x => !new DOMParser().parseFromString(x, 'application/xml').querySelector('parsererror')), Object.values(names));
  ok('the PowerPoint is whole: ' + id + ' (' + lang + ')', slides === want && xmlOk && /\.pptx$/.test(dl.suggestedFilename()) && names['ppt/notesSlides/notesSlide3.xml'].length > 900, slides + ' slides');
}
/* 4. the notes on paper */
await wide.evaluate(() => { window.print = () => { window._pr = [document.body.className, document.querySelectorAll('#tchPaper section').length]; window.dispatchEvent(new Event('afterprint')); }; });
await wide.click('#tchPrint'); const pr = await wide.evaluate(() => [window._pr, !!document.getElementById('tchPaper')]); ok('the notes print, a part a slide, and tidy up after', /tchPrintOn/.test(pr[0][0]) && pr[0][1] > 8 && !pr[1]);

/* 5. on a phone, held up: the slide on top, the notes under it */
const ph = await open(Object.assign({}, devices['iPhone 13'], { defaultBrowserType: undefined })); await ph.evaluate(() => { LANG = 'km'; render(); }); await book(ph, 'atomic-habits'); ok('in Khmer the button is in Khmer', /[\u1780-\u17FF]/.test(await ph.innerText('#tchGo'))); await shot(ph, 'phone-book');
ok('nothing is wider than the phone', await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await ph.tap('#tchGo'); await ph.waitForSelector('#tchLayer .tch-cover', { timeout: 15000 }); ok('… and it starts in Khmer, the bar no wider than the phone', await ph.evaluate(() => S.tch.lang === 'km' && document.querySelector('.tchBar').scrollWidth <= innerWidth)); await ph.tap('#tchLayer .tchNx'); await ph.tap('#tchLayer .tchNx'); await ph.tap('#tchLayer .tchNx');
ok('the notes are under the slide', await ph.isVisible('#tchNote') && (await ph.innerText('#tchNote')).length > 200 && !(await cut(ph)).length); await shot(ph, 'phone-idea');
await ph.tap('[data-tch="close"]'); ok('✕ closes it', await ph.locator('#tchLayer').count() === 0);
if (SHOTS) for (const [id, lang, at] of [['atomic-habits', 'both', 0], ['atomic-habits', 'both', 1], ['atomic-habits', 'both', 3], ['atomic-habits', 'en', 3], ['traction', 'km', 4], ['traction', 'both', 2], ['atomic-habits', 'both', 8], ['traction', 'both', 10], ['atomic-habits', 'km', -1]]) { await wide.evaluate(([i, l, a]) => { S.tch.lang = l; S.tch.len = '30'; const D = tchDeck_(libById_(i), '30'); tchOpen_(libById_(i), a < 0 ? D.length - 1 : a); }, [id, lang, at]); await wide.waitForTimeout(150); await shot(wide, id + '-' + lang + '-' + at); await wide.evaluate(() => tchClose_()); }

/* 6. for everyone */
await wide.evaluate(() => { localStorage.setItem('gp-beta-view', '0'); render(); }); ok('it is there without the Beta view, on every book', await wide.locator('#tchGo').count() === 1);
ok('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
