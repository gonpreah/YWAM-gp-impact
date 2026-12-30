/* Our year: the recap story (public/recap.html, beta part `recap`, Dec 2026, Andrew: "add in that recap thing … the year recap
   with that song in the background … using the real data").

   Against the real api.js: getRecap is for beta testers (admins) only until opened, and carries the Cafe's till report and the
   SR Ministries' quarterly book; the song goes in from an admin, in parts, and only signed-in staff read it back. Then the page,
   on a little server whose API answers from that same api.js: it builds its story from the year's numbers — staff, salvations,
   the ministries ranked, the Cafe's cups from its till report — and a ministry's own story. Made-up numbers and names. */
import { REPO, PUBLIC, CHROMIUM, tmpDir } from './env.mjs';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';

const TMP = tmpDir('recap');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_SEED_DATA = 'off';   // only this test's own made-up numbers, not the imported teams
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const Y = Number(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(new Date()).slice(0, 4));

mem.staff = [
  { id: 'st_a', name: 'Ada Admin', username: 'ada', campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Campus Director', country: 'Canada', isAdmin: true, active: true, pinSalt: 'st_a', pinHash: H('1234', 'st_a') },
  { id: 'st_b', name: 'Bo Staff', username: 'bo', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', country: 'Cambodia', active: true, pinSalt: 'st_b', pinHash: H('1234', 'st_b') },
  { id: 'st_c', name: 'Cy Staff', username: 'cy', campus: 'poipet', dept: 'Youth Education', ministry: 'YDC', country: 'Cambodia', active: true, pinSalt: 'st_c', pinHash: H('1234', 'st_c') }
];
const row = (campus, dept, ministry, metric, week, value) => ({ campus, dept, ministry, metric, week, year: Y, value });
mem.entries = [
  row('siemreap', 'Community Service', 'Outreach Teams', 'Salvations', 10, 30), row('siemreap', 'Community Service', 'Outreach Teams', 'People Heard the Gospel', 10, 400),
  row('siemreap', 'Community Service', 'Cafe', 'Salvations', 12, 4), row('siemreap', 'Community Service', 'Cafe', 'Cups Sold', 12, 50),
  row('poipet', 'Leadership Development', 'Evangelism', 'Salvations', 14, 11), row('poipet', 'Youth Education', 'YDC', 'Youth Enrolled', 14, 24),
  row('siemreap', 'Community Service', 'Outreach Teams', 'Healings', 10, 6)
];
mem['mbook:siemreap'] = { mins: { 'Youth Education|GP Media': { m: { [String(Y)]: { v: { fbViews: 1000000, igViews: 200000 } } } } } };   // Siem Reap's GP Media year (the quarter book is kept by campus)
mem['cafe:siemreap'] = { yearReports: { [String(Y)]: { from: Y + '-01-01', to: Y + '-12-14', cups: 1500, profit: 2000, kinds: [{ name: 'Ice', cups: 1200 }, { name: 'Hot', cups: 300 }], bank: { open: 2211.89, spentAba: 4211.79, spentCash: 1792.78, leftAba: 2054.29, leftCash: 335.27 } } } };
mem['srq:siemreap'] = { mins: { 'Community Service|LTN': { schools: [], ages: [], q: { [Y + '-Q1']: { schools: { s1: { a: { a1: [10, 12] } } }, salv: 2, heal: 1 }, [Y + '-Q2']: { schools: { s1: { a: { a1: [12, 14] } } } } } } } };

async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}

console.log('=== the server ===');
let r = await call('getRecap', ['bo', '1234', Y]);
ok('someone not in beta is told it is in beta', r && r.ok === false && r.err === 'beta', JSON.stringify(r));
r = await call('getRecap', ['ada', '1234', Y]);
ok('a beta tester (an admin) gets the Cafe’s till report for the year', r && r.ok && r.cafe.siemreap && r.cafe.siemreap.cups === 1500, JSON.stringify(r && r.cafe));
ok('… and the SR Ministries’ children on average over the quarters entered', r.srq && r.srq.LTN && r.srq.LTN.kids === 24 && r.srq.LTN.salv === 2, JSON.stringify(r.srq));
ok('… no song until one is put in', r.song === null && r.admin === true);
r = await call('getRecap', ['nobody', '0000', Y]);
ok('a wrong sign-in gets nothing', r && r.ok === false && r.err === 'auth');
const audio = Buffer.from('ID3-made-up-audio-'.repeat(50)).toString('base64');
r = await call('recapSongSave', ['bo', '1234', 0, 1, audio, 'Song', 'audio/mpeg']);
ok('only an admin puts the song in', r && r.ok === false && r.err === 'not_authorized');
r = await call('recapSongSave', ['ada', '1234', 0, 2, audio.slice(0, 400), 'Our song', 'audio/mpeg']);
ok('an admin sends the first part …', r && r.ok && r.done === false);
r = await call('getRecap', ['ada', '1234', Y]);
ok('… and until the last part is in there is no song', r.song === null);
await call('recapSongSave', ['ada', '1234', 1, 2, audio.slice(400), 'Our song', 'audio/mpeg']);
r = await call('getRecap', ['ada', '1234', Y]);
ok('the last part makes it live: two parts, its name', r.song && r.song.of === 2 && r.song.name === 'Our song', JSON.stringify(r.song));
const p0 = await call('recapSong', ['ada', '1234', 0]), p1 = await call('recapSong', ['ada', '1234', 1]);
ok('the parts read back make the whole song', p0.ok && p1.ok && p0.b64 + p1.b64 === audio);
r = await call('recapSongSave', ['ada', '1234', 0, 1, 'not base64!', 'x', 'audio/mpeg']);
ok('anything that isn’t audio data is refused', r && r.ok === false && r.err === 'bad_data');
r = await call('recapSongSave', ['ada', '1234', 0, 1, audio, 'x', 'text/html']);
ok('… and anything that isn’t audio', r && r.ok === false && r.err === 'bad_type');

console.log('\n=== the page ===');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.startsWith('/.netlify/functions/api')) {
    let body = ''; for await (const c of req) body += c;
    const b = JSON.parse(body || '{}'); const out = await call(b.fn, b.args);
    res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(out)); return;
  }
  const f = path.join(PUBLIC, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(PUBLIC) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
await new Promise((ok_) => srv.listen(0, ok_));
const base = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (rt) => rt.abort());
// count play() calls (the test's song isn't real audio, so a real play would fail)
await ctx.addInitScript(() => { HTMLMediaElement.prototype.play = function () { window.__plays = (window.__plays || 0) + 1; return Promise.resolve(); }; });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(base + '/recap.html?year=' + Y);
await page.waitForTimeout(600);
ok('signed out, it says to sign in first', /Sign in to the YWAM GP app first/.test(await page.$eval('#deck', (e) => e.textContent)));
await page.evaluate(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'ada', pin: '1234' })));
await page.goto(base + '/recap.html?year=' + Y);
await page.waitForFunction(() => document.querySelectorAll('#deck .s').length > 4, null, { timeout: 10000 });
const all = await page.$eval('#deck', (e) => e.textContent);
ok('the story is built from the year: its staff and nations', /staff from 2 nations/.test(all) && /Siem Reap 2 · Poipet 1/.test(all), all.slice(0, 300));
ok('… salvations added up across ministries (30 + 4 + 11 + LTN’s 2)', /47/.test(all) && /people said yes to Jesus/.test(all), all.slice(0, 600));
ok('… with the split between the campuses under it (YWAM GP is both, Dec 2026)', /Siem Reap 36 · Poipet 11/.test(all), all.slice(0, 800));
ok('… ministries ranked by salvations, Outreach Teams first', await page.evaluate(() => { const li = document.querySelector('.rank li'); return li && /Outreach Teams/.test(li.textContent); }));
ok('… the Cafe’s cups from its till report, not the 50 the weeks counted', /1,500/.test(all) && /cups poured at the Cafe/.test(all));
ok('… the children: LTN’s average and YDC’s youth', /24/.test(all) && /children in our community schools/.test(all));
ok('… and it ends with the summary', /To God be the glory/.test(all));
ok('the song that was put in is fetched for it', await page.evaluate(() => !!document.getElementById('song').src && /Our song/.test(document.getElementById('now').textContent)));
/* a number rolls up once, in one go: always moving, never resting on the way */
{
  const seen = await page.evaluate(() => new Promise((done) => { const i = [...document.querySelectorAll('#deck .s')].findIndex((x) => /cups poured|said yes to Jesus/.test(x.textContent)); enter(i);
    const el = document.querySelectorAll('#deck .s')[i].querySelector('[data-steps]'), t0 = performance.now(), L = []; (function f() { L.push([performance.now() - t0, Number(el.textContent.replace(/,/g, ''))]); if (performance.now() - t0 < 2000) requestAnimationFrame(f); else done({ L, to: JSON.parse(el.dataset.steps).pop() }); })(); }));
  const at = (seen.L.find((x) => x[1] === seen.to) || [9e9])[0], third = seen.L.filter((x) => x[1] === Math.round(seen.to / 3));
  ok('a number rolls up in one go, there within a second and a half', at < 1600 && seen.L.every((x, i) => !i || x[1] >= seen.L[i - 1][1]) && (!third.length || third[third.length - 1][0] - third[0][0] < 250), { at, to: seen.to });
  await page.evaluate(() => enter(0));
}
ok('… and it plays by itself as the year opens, no touch needed', await page.evaluate(() => (window.__plays || 0) > 0));

await page.click('#bMin'); await page.waitForTimeout(300);
{ /* opened again: the year this phone has shows at once, before the server has answered; with no connection too */
  const p2 = await ctx.newPage(); await p2.route('**/.netlify/functions/api', (rt) => rt.abort()); await p2.goto(base + '/recap.html?year=' + Y); await p2.waitForTimeout(400);
  ok('opened again, the year is there without waiting', /people said yes to Jesus/.test(await p2.$eval('#deck', (e) => e.textContent))); await p2.close();
}
const opts = await page.$$eval('#minSel option', (o) => o.map((x) => x.textContent));
ok('a ministry’s own story: the ministries with numbers', opts.includes('Cafe') && opts.includes('Outreach Teams'), opts.join());
await page.selectOption('#minSel', 'Cafe'); await page.waitForTimeout(300);
const cafe = await page.$eval('#deck', (e) => e.textContent);
ok('… the Cafe’s has its best sellers from the till (Ice, then Hot) and the profit', /Best sellers/.test(cafe) && /Ice/.test(cafe) && /\$2,000/.test(cafe), cafe.slice(0, 300));
ok('… and the bank report: what it spent, and what was left over (never called income)', /\$6,005/.test(cafe) && /spent running the cafe/.test(cafe) && /\$2,390/.test(cafe) && /left over for next year/.test(cafe), cafe.slice(0, 400));
await page.selectOption('#minSel', 'Outreach Teams'); await page.waitForTimeout(300);
ok('… GP Media’s views come from Siem Reap’s own book, split like the rest', /views on Facebook and Instagram/.test(all) && /All in Siem Reap/.test(all), all.slice(0, 1200));
ok('… a ministry’s story says which campus its numbers are from', /All in Siem Reap/.test(await page.$eval('#deck', (e) => e.textContent)));
/* Dec 2026 (Andrew): YWAM GP for both campuses, or each campus on its own */
ok('a campus picker: YWAM GP, Siem Reap, Poipet', (await page.$$eval('#campSel option', (o) => o.map((x) => x.value).join())) === 'all,siemreap,poipet');
await page.selectOption('#campSel', 'poipet'); await page.waitForTimeout(400);
const pp = await page.$$eval('#minSel option', (o) => o.map((x) => x.textContent));
ok('… Poipet alone: only its ministries to pick', pp.includes('Evangelism') && !pp.includes('Cafe'), pp.join());
await page.click('#bBase'); await page.waitForTimeout(300);
const ppAll = await page.$eval('#deck', (e) => e.textContent);
ok('… and its own story: 11 salvations, no split line', /Ready, YWAM Poipet\?/.test(ppAll) && /11/.test(ppAll) && !/Siem Reap 36/.test(ppAll), ppAll.slice(0, 400));
await page.selectOption('#campSel', 'all'); await page.waitForTimeout(300);
ok('… back to YWAM GP with the split', /Siem Reap 36 · Poipet 11/.test(await page.$eval('#deck', (e) => e.textContent)));
// Opened from the app: the app's tap unlocked one <audio> (window._gpRecapAudio) and the story plays the song through it
await ctx.route(base + '/host.html', (rt) => rt.fulfill({ contentType: 'text/html', body: '<!doctype html><body><script>window._gpRecapAudio=new Audio();</script><iframe id="f" src="recap.html?year=' + Y + '" style="width:390px;height:800px"></iframe></body>' }));
await page.goto(base + '/host.html');
await page.waitForFunction(() => { const a = window._gpRecapAudio; return a && /^blob:/.test(a.src || ''); }, null, { timeout: 10000 }).catch(() => {});
ok('opened from the app, the song plays through the app’s unlocked audio', await page.evaluate(() => /^blob:/.test(window._gpRecapAudio.src || '') && window._gpRecapAudio.loop === true));
{ const kd = await page.evaluate(() => new Promise((ok_) => { const r = indexedDB.open('yr-story', 1); r.onsuccess = () => { const q = r.result.transaction('song').objectStore('song').get('srv'); q.onsuccess = () => ok_(JSON.stringify(q.result && { at: q.result.at, blob: !!q.result.blob, name: q.result.name })); q.onerror = () => ok_('err ' + q.error); }; r.onerror = () => ok_('open ' + r.error); })); ok('… and its own copy is kept on the phone, so the next open needs no download', /"blob":true/.test(kd) && /"at":"/.test(kd), kd); }
// the app's own opener unlocks it inside the tap and stops it on close
const beta = fs.readFileSync(path.join(PUBLIC, 'teams/59-beta.js'), 'utf8');
ok('the app unlocks the sound in the tap that opens Our year, and stops it on close', /window\._gpRecapAudio=au/.test(beta) && /var close=function\(\)\{ recapAudioStop_\(\);/.test(beta));
/* a campus's own report, typed in the Admin office (Dec 2026, Andrew — Poipet's report into the recap) */
console.log('\n=== a campus report ===');
const H2 = [Y + '-07-01', Y + '-12-31'], H1 = [Y + '-01-01', Y + '-06-30'];
let g = await call('govReportSet', ['bo', '1234', 'poipet', ...H2, 'ydc', 'n:students', '95']);
ok('someone outside the Admin office can’t type a campus’s figures', g && g.ok === false);
g = await call('govReportSet', ['ada', '1234', 'poipet', ...H2, 'ydc', 'n:students', '95']);
ok('an admin types Poipet’s YDC students for the second half', g && g.ok && g.note.nums.students === 95, JSON.stringify(g));
for (const [part, f, v] of [['ydc', 'csStudents', '92'], ['ydc', 'followers', '21,000'], ['ydc', 'total', '333'], ['ylt', 'students', '21'], ['yap', 'students', '16'], ['yap', 'female', '12'], ['svi', 'teams', '5'], ['svi', 'people', '34']])
  await call('govReportSet', ['ada', '1234', 'poipet', ...H2, part, 'n:' + f, v]);
await call('govReportSet', ['ada', '1234', 'poipet', ...H1, 'svi', 'n:people', '10']);
await call('govReportSet', ['ada', '1234', 'poipet', ...H1, 'ydc', 'n:students', '60']);
ok('a figure that isn’t one of the program’s is refused', (await call('govReportSet', ['ada', '1234', 'poipet', ...H2, 'yap', 'n:followers', '5'])).err === 'bad_field');
ok('… and one that isn’t a whole number', (await call('govReportSet', ['ada', '1234', 'poipet', ...H2, 'yap', 'n:students', '1.5'])).err === 'bad_number');
const rr = await call('govReport', ['ada', '1234', 'poipet', ...H2]);
ok('the report reads them back for the period', rr && rr.ok && rr.notes.ydc.nums.followers === 21000 && rr.notes.yap.nums.students === 16, JSON.stringify(rr && rr.notes && rr.notes.ydc));
r = await call('getRecap', ['ada', '1234', Y]);
const rp = (r.rep || {}).poipet || {};
ok('the recap gets the year: a level from the last period (YDC 95, not the first half’s 60), a count added up (people 10 + 34)', rp.ydc && rp.ydc.students === 95 && rp.svi.people === 44 && rp.ylt.students === 21 && rp.yap.students === 16, JSON.stringify(r.rep));
await page.goto(base + '/recap.html?year=' + Y);
await page.waitForFunction(() => document.querySelectorAll('#deck .s').length > 4, null, { timeout: 10000 });
const all2 = await page.$eval('#deck', (e) => e.textContent);
ok('… the story counts Poipet’s community school (LTN’s 24 + GP Community School’s 92)', /116/.test(all2) && /children in our community schools/.test(all2), all2.slice(0, 1400));
ok('… YDC as the larger of the app’s 24 and the report’s 95, with its followers', /95 youth at YDC/.test(all2) && /21,000 follow YDC online/.test(all2));
ok('… the training school’s students from the report (21)', /21/.test(all2) && /students in our training schools/.test(all2));
ok('… and the YAP: 16 young people, 12 of them girls', /16/.test(all2) && /young people given a home/.test(all2) && /12 of them girls/.test(all2));
ok('… split by campus, all in Poipet', /Siem Reap 0 · Poipet 16/.test(all2) || /Siem Reap 24 · Poipet 92/.test(all2), all2.slice(0, 1600));
/* the year's settled figures over what the app counted (30 Dec 2026, Andrew) */
ok('only an admin puts the year’s figures in', (await call('recapFigures', ['bo', '1234', Y, { salv: { both: 5 } }])).ok === false);
ok('… whole numbers only', (await call('recapFigures', ['ada', '1234', Y, { salv: { both: 1.5 } }])).err === 'bad_number');
r = await call('recapFigures', ['ada', '1234', Y, { salv: { siemreap: 104, poipet: 198, both: 67 }, relief: { both: 5200 }, yap: { poipet: 16 }, nope: { both: 3 } }]);
ok('… kept by campus and for both together; an unknown figure is dropped', r.ok && r.fig.salv.both === 67 && !r.fig.nope, JSON.stringify(r));
await page.goto(base + '/recap.html?year=' + Y);
await page.waitForFunction(() => document.querySelectorAll('#deck .s').length > 4, null, { timeout: 10000 });
let all3 = await page.$eval('#deck', (e) => e.textContent);
ok('… the story says them, with what was done together', /369/.test(all3) && /Siem Reap 104 · Poipet 198 · Together 67/.test(all3), all3.slice(0, 900));
ok('… the war relief has its own screens', /5,200/.test(all3) && /families with food and finance/.test(all3));
ok('… a figure of one campus says so', /All in Poipet/.test(all3));
await page.selectOption('#campSel', 'poipet');
all3 = await page.$eval('#deck', (e) => e.textContent);
ok('… Poipet’s own story has only Poipet’s', /198/.test(all3) && !/369/.test(all3) && !/5,200/.test(all3), all3.slice(0, 900));
await page.evaluate(() => localStorage.setItem('gp-lang', 'km')); await page.reload();
await page.waitForFunction(() => document.querySelectorAll('#deck .s').length > 4, null, { timeout: 10000 });
ok('… and every screen has its Khmer, first for a Khmer reader', await page.evaluate(() => [...document.querySelectorAll('#deck .s')].every((s) => /[\u1780-\u17ff]/.test(s.textContent)) && document.querySelector('#deck .s .l').classList.contains('km')));
await call('betaRelease', ['ada', '1234', 'recap', true]);
r = await call('getRecap', ['bo', '1234', Y]);
ok('opened to everyone, the Cafe’s money stays with admins', r.ok && r.cafe.siemreap.cups === 1500 && r.cafe.siemreap.profit === undefined && r.cafe.siemreap.bank === undefined, JSON.stringify(r.cafe));
ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
