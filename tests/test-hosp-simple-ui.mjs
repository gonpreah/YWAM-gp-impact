/* SR Hospitality, simpler (Dec 2026, Andrew): Move people in two taps (a team here now included), the how-to, the
   "← SR Hospitality" way back from inside a booking or a move, the booking form in numbered steps, and the lines saying a
   team has left or its head count changed. Against the real api.js; every name is made up. HS_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('hosp-simple-ui'), SHOTS = process.env.HS_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; }, list:async()=>({ blobs:Object.keys(mem).map(key=>({key})) }) }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_SEED_DATA = 'off';
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Skills Training', ministry: 'Hospitality', pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id }, username: o.id, leads: [] }, o);
mem.staff = [mk({ id: 'hana', name: 'Hana Host', leads: ['Skills Training|Hospitality'] })];
const day = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10);
const beds = (p, n) => Array.from({ length: n }, (_, i) => ({ id: p + i, label: String.fromCharCode(65 + i) }));
mem['hosp:siemreap'] = {
  buildings: [{ id: 'b1', name: 'Old Base' }],
  rooms: [
    { id: 'r1', buildingId: 'b1', name: '101', style: 'male', notes: '', beds: beds('a', 4) },
    { id: 'r2', buildingId: 'b1', name: '102', style: 'female', notes: '', beds: beds('b', 4) },
    { id: 'r3', buildingId: 'b1', name: '103', style: 'male', notes: '', beds: beds('c', 4) },
    { id: 'r4', buildingId: 'b1', name: '104', style: 'female', notes: '', beds: beds('d', 2) },
  ],
  bookings: [
    { id: 'kt', category: 'team', name: 'Example Church', from: day(-3), to: day(5), came: day(-3), count: 4, males: 2, females: 2, bedIds: ['a0', 'a1', 'b0', 'b1'],
      bedNames: { a0: 'Lee Leader', a1: 'Sam Example', b0: 'Ana Example', b1: 'Mia Example' }, notes: '', tripId: '' },
    { id: 'kg', category: 'speaker', name: 'Pastor Example', from: day(-1), to: day(4), came: day(-1), count: 1, males: 1, females: 0, bedIds: ['c0'], notes: '', tripId: '' },
    { id: 'kf', category: 'guest', name: 'Fay Guest', from: day(-2), to: day(6), came: day(-2), count: 2, males: 0, females: 2, bedIds: ['d0', 'd1'], notes: '', tripId: '' },
  ],
  changes: [
    { id: 'hc1', at: new Date().toISOString(), kind: 'left', team: true, name: 'Gone Example Team', on: day(-1), dropped: ['102 C', '102 D'], bookingId: 'x' },
    { id: 'hc2', at: new Date().toISOString(), kind: 'size', name: 'Cascade Example', was: 11, now: 10, freed: ['101 D'], via: 'portal', byName: 'Lee Leader' },
  ],
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Headers() }); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const u = req.url.split('?')[0];
  const f = path.join(PUBLIC, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function open(o) {
  o = o || {}; const ctx = await br.newContext(Object.assign({}, devices['iPhone 13'], o.w ? { viewport: { width: o.w, height: 720 } } : {}));
  await ctx.addInitScript(([lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'hana', pin: '1234' })); localStorage.setItem('gp-lang', lang); if (th) localStorage.setItem('gp-theme', th); }, [o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button', { state: 'attached' }); await page.waitForTimeout(600); await page.evaluate(() => { S.view = 'hosp'; render(); }); await page.waitForSelector('#hospBack', { state: 'attached', timeout: 12000 }); await page.waitForTimeout(500);
  return page;
}
const shot = async (p, n, el) => { if (!SHOTS) return; await p.addStyleTag({ content: 'nav.bottom{display:none!important}' }); if (el) { const h = await p.$(el); if (h) { await h.screenshot({ path: SHOTS + '/' + n + '.png' }); return; } } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const bedsOf = (id) => mem['hosp:siemreap'].bookings.find((k) => k.id === id).bedIds.slice().sort().join(',');

const p = await open();
ok('Stays: Move people beside New booking and the guest link', !!(await p.$('.hospNewRow #hospMoveGo')) && !!(await p.$('.hospNewRow #hospNewBtn')) && !!(await p.$('.hospNewRow #hospLinkBtn')));
ok('the how-to is there, folded', !!(await p.$('#hospHow')) && !(await p.$eval('#hospHow', (e) => e.open)));
await p.click('#hospHow summary'); ok('it opens to the six things people do', (await p.$$('#hospHow .hospHowRow')).length === 6); await shot(p, '1-howto', '#hospHow');
ok('the way out of the page is My Ministry', /My Ministry/.test(await txt(p, '#hospBack')));
const ch = await p.evaluate(() => document.body.innerText);
ok('a team that left says its beds are free', /Gone Example Team has left/.test(ch) && /beds are free: 102 C, 102 D/.test(ch));
ok('a head count that changed says so, and where', /11 → 10 people/.test(ch) && /Beds freed: 101 D/.test(ch) && /portal by Lee Leader/.test(ch));
{ const h = await p.$('[data-hospchange="hc1"]'); if (h && SHOTS) { const box = await p.evaluate(() => { const a = document.querySelector('[data-hospchange="hc1"]').parentElement; return a.id || ''; }); await shot(p, '2-changes', box ? '#' + box : '[data-hospchange="hc1"]'); } }
ok('a card of someone here has Move rooms', !!(await p.$('[data-hospmoverooms="kt"]')));
await shot(p, '0-stays');

/* Move people: the team here now, two men from 101 to 103 */
await p.click('#hospMoveGo'); await p.waitForTimeout(250);
ok('step 1: who is moving — everyone in a bed', (await p.$$('[data-hmvpick]')).length === 3, (await p.$$('[data-hmvpick]')).length);
ok('inside a move, the top button goes back to SR Hospitality', /SR Hospitality/.test(await txt(p, '#hospBack')));
await shot(p, '3-move-who');
await p.click('[data-hmvpick="kt"]'); await p.waitForTimeout(200);
ok('their people by the room they are in', (await p.$$('[data-hmvroomall]')).length === 2 && /Lee Leader/.test(await txt(p, '#hmvPeople')));
await p.click('[data-hmvroomall="r1"]'); await p.waitForTimeout(200);
ok('a whole room picked in one tap', /2 picked/.test(await txt(p, '#hmvSelN')));
const fit = await p.$eval('[data-hmvroom="r3"] .hmvFit', (e) => e.textContent).catch(() => '');
ok('each room says if they fit', /Room for all 2/.test(fit) && /Full/.test(await p.$eval('[data-hmvroom="r4"] .hmvFit', (e) => e.textContent)), fit);
ok('a women’s room is flagged for men', /Women’s room/.test(await txt(p, '[data-hmvroom="r2"]')));
await shot(p, '4-move-pick');
await p.click('[data-hmvroom="r3"]'); await p.waitForTimeout(250);
ok('the room opens with one button and its beds', /Move 2 people here/.test(await txt(p, '#hmvGo')) && (await p.$$('[data-hmvroomcard="r3"] .hospBed')).length === 4);
await shot(p, '5-move-room', '[data-hmvroomcard="r3"]');
await p.click('#hmvGo'); await p.waitForTimeout(600);
ok('moved, said, and the team holds beds in 103 now', /Moved 2 people to 103/.test(await txt(p, '#hmvDone')) && bedsOf('kt') === 'b0,b1,c1,c2', bedsOf('kt'));
await shot(p, '6-move-done');
await p.click('#hmvUndo'); await p.waitForTimeout(600);
ok('Undo puts them back', bedsOf('kt') === 'a0,a1,b0,b1' && /Moved back/.test(await txt(p, '#hmvDone')), bedsOf('kt'));
/* a full room: move whoever is in it out first, then come back */
await p.click('[data-hmvroomall="r2"]'); await p.waitForTimeout(150); await p.click('[data-hmvroom="r4"]'); await p.waitForTimeout(250);
ok('a full room says how to make space', /To make space/.test(await txt(p, '[data-hmvroomcard="r4"]')));
await p.click('[data-hmvtaken^="kf|d0"]'); await p.waitForTimeout(200);
ok('tapping whoever is there offers to move them out', /Move Fay Guest somewhere else/.test(await txt(p, '#hmvTakenAsk')));
await p.click('#hmvMoveOut'); await p.waitForTimeout(250);
ok('now moving the guest, with a way back to the team', /Back to moving Example Church/.test(await txt(p, '#hmvBackTo')) && /1 picked/.test(await txt(p, '#hmvSelN')));
await p.click('#hmvBackTo'); await p.waitForTimeout(200);
ok('back to moving the team', /Example Church/.test(await txt(p, '.hmvWho')));
await p.click('#hospBack'); await p.waitForTimeout(250);
ok('← SR Hospitality leaves the move, not the page', !(await p.$('#hmv')) && !!(await p.$('#hospMoveGo')));

/* the booking form */
await p.click('#hospNewBtn'); await p.waitForTimeout(300);
ok('the form is four numbered steps', (await p.$$('.hospFStep')).length === 4 && /Who is coming/.test(await txt(p, '.hospFStep')), (await p.$$('.hospFStep')).length);
ok('Save and Cancel stay at the bottom', !!(await p.$('.hospFormBar')) && (await p.$eval('.hospFormBar', (e) => getComputedStyle(e).position)) === 'sticky');
ok('notes are folded', !!(await p.$('#hospNotesFold')) && !(await p.$eval('#hospNotesFold', (e) => e.open)));
ok('inside the form, the top button goes back to SR Hospitality', /SR Hospitality/.test(await txt(p, '#hospBack')));
if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.screenshot({ path: SHOTS + '/7-new-booking.png' }); await p.evaluate(() => { const e = document.querySelectorAll('.hospFStep')[3]; if (e) e.scrollIntoView(); scrollBy(0, -80); }); await p.waitForTimeout(200); await p.screenshot({ path: SHOTS + '/7b-new-booking-beds.png' }); }
await p.click('#hospBack'); await p.waitForTimeout(250); ok('and back it goes', !(await p.$('.hospFStep')) && !!(await p.$('#hospNewBtn')));
ok('nothing scrolls sideways', (await over(p)) <= 0, await over(p));

const k = await open({ lang: 'km', theme: 'dark', w: 320 }); await k.click('#hospMoveGo'); await k.waitForTimeout(200); await k.click('[data-hmvpick="kt"]'); await k.waitForTimeout(200);
ok('Khmer, dark, 320px: Move people fits', (await over(k)) <= 0, await over(k)); await shot(k, '8-move-km');
ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
