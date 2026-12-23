/* Secret Santa (Dec 2026, Uriah): the draw on the server — Siem Reap's staff only, in December, nobody themselves, nobody
   twice, locked in, and secret (my pick is in my own boot alone) — and the page: the big button on My Home with the days
   till Christmas, the slot machine landing on the person the server drew, confetti, locked in after a reload, Khmer, 320px.
   Real api.js, fake store; the clock is pinned to 16 December 2026, after the draw opened (Tuesday 15 December);
   tests/test-secret-santa-start.mjs has the countdown before it, and the fresh start. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinAll } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

await pinAll('2026-12-16T10:00:00+07:00');
const TMP = tmpDir('secret-santa');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st1', name: 'Uriah Lyford', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com' }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st4', name: 'Pich Poipet', username: 'pich', email: 'p@e.com', campus: 'poipet' }),
  mk({ id: 'st5', name: 'Sophea Chan', username: 'sophea', email: 's@e.com' }),
  mk({ id: 'st6', name: 'Vuthy Keo', username: 'vuthy', email: 'v@e.com' }),
  mk({ id: 'st7', name: 'Bopha Meas', username: 'bopha', email: 'b@e.com' }),
  mk({ id: 'st9', name: 'Mina Ministry', username: 'mina', email: 'm@e.com', staffType: 'ministry' }),
  mk({ id: 'st10', name: 'Yara Yap', username: 'yara', email: 'y@e.com', staffType: 'yap' }),
  mk({ id: 'st11', name: 'Nora Notsaid', username: 'nora', email: 'n@e.com', staffType: '' }),
  mk({ id: 'st8', name: 'Gone Away', username: 'gone', email: 'g@e.com', active: false }),
  mk({ id: 'ap1', name: 'Anna Applicant', username: 'anna', email: 'a@e.com', kind: 'applicant', applicant: { type: 'staff' } })
];
const SR = ['uriah', 'kanha', 'dara', 'sophea', 'vuthy', 'bopha', 'yara'], ID = { uriah: 'st1', kanha: 'st2', dara: 'st3', sophea: 'st5', vuthy: 'st6', bopha: 'st7', yara: 'st10' };
const call = async (fn, ...args) => {
  const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return JSON.parse(await r.text());
};
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

/* ---------- the server ---------- */
{
  const b = await call('getMyBoot', 'kanha', '1234');
  ok('Siem Reap staff: the boot says Secret Santa is on, nobody drawn', b.secretSanta && b.secretSanta.on && b.secretSanta.mine === null && b.secretSanta.drawn === 0);
  ok('… the pool is the campus staff and YAP on the campus (no applicant, nobody switched off, nobody from Poipet)', b.secretSanta.total === 7, String(b.secretSanta.total));
  /* only campus staff and YAP (Dec 2026, Andrew) */
  ok('ministry staff: no Secret Santa in the boot', !(await call('getMyBoot', 'mina', '1234')).secretSanta);
  ok('… and a draw is refused', (await call('secretSantaDraw', 'mina', '1234')).err === 'not_here');
  ok('someone whose kind of staff isn’t set: none either', !(await call('getMyBoot', 'nora', '1234')).secretSanta && (await call('secretSantaDraw', 'nora', '1234')).err === 'not_here');
  ok('YAP: on', !!((await call('getMyBoot', 'yara', '1234')).secretSanta || {}).on);
  ok('… $5 at most, draw by Friday 18 December, open (no countdown)', b.secretSanta.max === 5 && b.secretSanta.by === '2026-12-18' && b.secretSanta.soon === false);
  ok('… someone not in leadership isn’t told who hasn’t drawn', !('notYet' in b.secretSanta));
  const p = await call('getMyBoot', 'pich', '1234');
  ok('Poipet: no Secret Santa in the boot', !p.secretSanta);
  ok('… and a draw is refused', (await call('secretSantaDraw', 'pich', '1234')).err === 'closed');
  ok('an applicant can’t draw', (await call('secretSantaDraw', 'anna', '1234')).ok === false);
  ok('a wrong PIN can’t draw', (await call('secretSantaDraw', 'kanha', '9999')).ok === false);
  ok('a page open wrote nothing', !('secretSanta' in mem));

  let bad = 0, selfs = 0;
  for (let round = 0; round < 40; round++) {
    delete mem.secretSanta;
    const order = SR.slice().sort(() => Math.random() - 0.5), got = {};
    for (const u of order) { const r = await call('secretSantaDraw', u, '1234'); if (!r.ok || !r.to) { bad++; continue; } got[u] = r.to.id; if (r.to.id === ID[u]) selfs++; }
    const tos = Object.values(got);
    if (tos.length !== SR.length || new Set(tos).size !== SR.length || tos.some((x) => Object.values(ID).indexOf(x) < 0)) bad++;
  }
  ok('40 rounds in any order: everyone gets one person, nobody themselves', selfs === 0, 'selfs ' + selfs);
  ok('… and everyone is drawn exactly once (nobody twice, nobody left out)', bad === 0, 'bad ' + bad);

  delete mem.secretSanta;
  const all = await Promise.all(SR.map((u) => call('secretSantaDraw', u, '1234')));
  const tos = all.map((r) => r.to && r.to.id);
  ok('all seven at the same moment: still one each', all.every((r) => r.ok) && new Set(tos).size === 7 && tos.every((x, i) => x !== ID[SR[i]]));
  const again = await call('secretSantaDraw', 'kanha', '1234');
  ok('drawing again gives the same person — locked in', again.ok && again.again === true && again.to.id === tos[1]);
  const kb = await call('getMyBoot', 'kanha', '1234'), db = await call('getMyBoot', 'dara', '1234'), ub = await call('getMyBoot', 'uriah', '1234');
  ok('my boot carries my own person', kb.secretSanta.mine.id === tos[1] && !!kb.secretSanta.mine.name);
  ok('… and "7 of 7 have drawn"', kb.secretSanta.drawn === 7 && kb.secretSanta.total === 7);
  ok('nobody’s boot carries the list of who drew whom', [kb, db, ub].every((x) => JSON.stringify(x).indexOf('"picks"') < 0));
  ok('an admin is told who hasn’t drawn (nobody now), never who has whom', Array.isArray(ub.secretSanta.notYet) && ub.secretSanta.notYet.length === 0 && ub.secretSanta.mine.id === tos[0]);
  const ug = await call('secretSantaGlance', 'uriah', '1234'), kg = await call('secretSantaGlance', 'kanha', '1234');
  ok('the glance asked afresh: an admin is told who hasn’t drawn, as the boot is', ug.ok && Array.isArray(ug.secretSanta.notYet) && ug.secretSanta.drawn === 7);
  ok('… someone not in leadership gets their own person and no list', kg.ok && kg.secretSanta.mine.id === tos[1] && !('notYet' in kg.secretSanta) && JSON.stringify(kg).indexOf('"picks"') < 0);
  ok('… an applicant or a wrong PIN gets nothing', (await call('secretSantaGlance', 'anna', '1234')).ok === false && (await call('secretSantaGlance', 'kanha', '9999')).ok === false);
  ok('the public roster and the public data say nothing of it', JSON.stringify(await call('teamRoster')).indexOf('secretSanta') < 0 && JSON.stringify(await call('getData', '')).indexOf('secretSanta') < 0);
  /* who's here for Christmas (Dec 2026, Andrew: "xuan, sheela, and angelica won't be here … sandi will be here") */
  ok('someone not in leadership can’t say who’s here', (await call('secretSantaPeople', 'kanha', '1234', 'st5', false)).err === 'not_authorized');
  ok('an admin has the list of the campus’s staff with who is in', Array.isArray(ub.secretSanta.people) && ub.secretSanta.people.length === 9 && ub.secretSanta.people.find(x => x.id === 'st9').who === 'no' && ub.secretSanta.people.find(x => x.id === 'st2').who === 'type');
  const giverOfSophea = SR.find((u, i) => tos[i] === 'st5'), sopheaHad = tos[SR.indexOf('sophea')];
  let r = await call('secretSantaPeople', 'uriah', '1234', 'st5', false);
  ok('Sophea taken out: she is out of the pool', r.ok && r.secretSanta.total === 6 && r.secretSanta.people.find(x => x.id === 'st5').who === 'out' && r.secretSanta.pool.indexOf('st5') < 0);
  ok('… her own draw is gone (whoever she had is free again)', !mem.secretSanta['2026'].siemreap.picks.st5);
  const gb = await call('getMyBoot', giverOfSophea, '1234');
  ok('… whoever drew her draws again, and is told why', gb.secretSanta.mine === null && gb.secretSanta.redraw === true);
  ok('… Sophea has no Secret Santa any more', !(await call('getMyBoot', 'sophea', '1234')).secretSanta && (await call('secretSantaDraw', 'sophea', '1234')).err === 'not_here');
  r = await call('secretSantaDraw', giverOfSophea, '1234');
  /* the draw is random: when Sophea and her giver had drawn each other, the one left free is the giver themself, so they get a second
     gift (someone already taken) instead — never themself */
  ok('… the redraw lands on the one left free — the person Sophea had (or, when that is themself, someone else)', r.ok && r.to.id !== ID[giverOfSophea] && r.to.id !== 'st5' &&
    (sopheaHad === ID[giverOfSophea] || r.to.id === sopheaHad), r.to && r.to.id);
  ok('… and the "draw again" note goes', (await call('getMyBoot', giverOfSophea, '1234')).secretSanta.redraw === undefined);
  r = await call('secretSantaPeople', 'uriah', '1234', 'st9', true);
  ok('Mina (ministry staff) let in: in the pool, marked added', r.ok && r.secretSanta.people.find(x => x.id === 'st9').who === 'in' && (await call('getMyBoot', 'mina', '1234')).secretSanta.on === true);
  r = await call('secretSantaDraw', 'mina', '1234');
  ok('… and she can draw', r.ok && r.to && r.to.id !== 'st9');
  ok('someone from another campus can’t be added', (await call('secretSantaPeople', 'uriah', '1234', 'st4', true)).err === 'not_found');
  const dc = await call('demoCall', 'secretSantaDraw', ['demo', '0000']);
  ok('the preview can’t draw', !dc || dc.ok !== true);
}

/* ---------- the page ---------- */
delete mem.secretSanta;
await call('secretSantaDraw', 'dara', '1234');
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
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-ss-test', '1'); if (a.pop) localStorage.setItem('gp-sspop-test', '1'); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km, pop: !!opts.pop });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const txt = (page, sel) => page.$eval(sel, (e) => e.innerText).catch(() => '');
const SHOTS = process.env.SS_SHOTS;
const shot = async (page, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: SHOTS + '/' + name + '.png' }); } };

const A = await open('kanha');
{
  const page = A.page;
  ok('My Home has the big Secret Santa button', !!(await page.$('#ssHome')) && /Secret Santa/.test(await txt(page, '#ssHome')));
  ok('… with the Christmas countdown (16 Dec → 9 days)', /9 days till Christmas/.test(await txt(page, '#ssHome')));
  ok('… and the $5 limit', /\$5 at most/.test(await txt(page, '#ssHome')));
  const top = await page.$eval('#ssHome', (e) => e.getBoundingClientRect().top), card = await page.$eval('.miniDashHead', (e) => e.getBoundingClientRect().top).catch(() => 9999);
  ok('… on top of My Home, above the dashboard card (Dec 2026, Andrew)', top < card);
  ok('… and no pop-up for a test that didn’t ask for one', !(await page.$('#ssRoot')));
  await shot(page, 'home');
  await page.click('#ssHome', { force: true }); await page.waitForSelector('#ssSpin');
  ok('the sheet: the rules and how many have drawn', /\$5 at most/.test(await txt(page, '.ssRules')) && /Friday.*18 December/.test(await txt(page, '.ssRules')) && /1 of 7 have drawn/.test(await txt(page, '#ssTally')));
  ok('… no list of who hasn’t drawn for someone not in leadership', !(await page.$('#ssNotYet')));
  await shot(page, 'sheet');
  await page.evaluate(() => { S.ssSpinMs = 500; });
  await page.click('#ssSpin');
  await page.waitForFunction(() => { const n = document.getElementById('ssName'); return n && n.classList.contains('tick'); }, null, { timeout: 4000 });
  const names = new Set(); for (let i = 0; i < 5; i++) { names.add(await txt(page, '#ssName')); await page.waitForTimeout(80); }
  ok('the names spin like a slot machine', names.size >= 2, [...names].join(' | '));
  ok('… and Santa spins too', await page.$eval('#ssSanta', (e) => e.classList.contains('spin')).catch(() => false) || !!(await page.$('#ssWho')));
  await page.waitForSelector('#ssWho', { timeout: 12000 });
  const confetti = await page.waitForSelector('.confettiWrap', { timeout: 3000 }).then(() => true).catch(() => false);
  const who = (await txt(page, '#ssWho')).trim(), pick = mem.secretSanta['2026'].siemreap.picks.st2;
  const real = mem.staff.filter((r) => r.id === pick.to)[0];
  ok('it lands on the person the server drew', !!real && who === real.name, who);
  ok('… never themselves, never someone already taken', pick.to !== 'st2' && pick.to !== mem.secretSanta['2026'].siemreap.picks.st3.to);
  ok('confetti!', confetti);
  ok('… locked in, with the $5 reminder', /Locked in/.test(await txt(page, '#ssLock')) && /\$5 at most/.test(await txt(page, '.ssPop')) && !(await page.$('#ssSpin')));
  await shot(page, 'won');
  await page.click('#ssDone');
  ok('Done closes it', !(await page.$('#ssRoot')));
  const home = await txt(page, '#ssHome');
  ok('the button now says I’ve drawn — without showing the name on My Home', /tap to see who/.test(home) && home.indexOf(real.name) < 0);
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#ssHome', { timeout: 15000 }); await page.waitForTimeout(500);
  await page.click('#ssHome', { force: true }); await page.waitForSelector('#ssWho');
  ok('after a reload it is the same person, and there is no second spin', (await txt(page, '#ssWho')).trim() === real.name && !(await page.$('#ssSpin')));
  await page.keyboard.press('Escape');
}
await A.ctx.close();

const K = await open('sophea', { km: true, small: true });
{
  const page = K.page;
  ok('Khmer: the button is in Khmer', /សាន់តាសម្ងាត់/.test(await txt(page, '#ssHome')) && /បុណ្យណូអែល/.test(await txt(page, '#ssHome')));
  await page.click('#ssHome', { force: true }); await page.waitForSelector('#ssSpin');
  const wide = await page.evaluate(() => { const s = document.querySelector('.ssScroll'); return Math.max(document.documentElement.scrollWidth, s ? s.scrollWidth : 0) - window.innerWidth; });
  ok('… and the sheet fits a 320px phone', wide <= 1, String(wide));
  await shot(page, 'km-320');
}
await K.ctx.close();

const U = await open('uriah');
{
  const page = U.page;
  await page.click('#ssHome', { force: true }); await page.waitForSelector('#ssSpin');
  ok('an admin sees who hasn’t drawn yet', /Not drawn yet \(5\)/.test(await txt(page, '#ssNotYet')));
  /* Dec 2026, Andrew: the list still named Tinh after he had drawn — it was the one from when the app loaded */
  await page.click('#ssClose'); await page.waitForTimeout(150);
  await call('secretSantaDraw', 'vuthy', '1234');
  await page.click('#ssHome', { force: true }); await page.waitForSelector('#ssSpin');
  await page.waitForFunction(() => /Not drawn yet \(4\)/.test((document.getElementById('ssNotYet') || {}).textContent || ''), null, { timeout: 4000 }).catch(() => {});
  const ny = await txt(page, '#ssNotYet');
  ok('… someone who drew after the app loaded drops off the list when the sheet opens again', /Not drawn yet \(4\)/.test(ny) && ny.indexOf('Vuthy') < 0, ny);
  await call('secretSantaPeople', 'uriah', '1234', 'st6', false); await call('secretSantaPeople', 'uriah', '1234', 'st6', true);   // Vuthy back to not drawn for the pop-up check below
}
await U.ctx.close();
// the pop-up: opening the app, someone who hasn't drawn gets the sheet by itself — once a day
const V = await open('vuthy', { pop: true });
{
  const page = V.page;
  const popped = await page.waitForSelector('#ssSpin', { timeout: 4000 }).then(() => true).catch(() => false);
  ok('the pop-up: the spin opens by itself for someone who hasn’t drawn', popped);
  await page.click('#ssClose'); await page.waitForTimeout(200);
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#ssHome', { timeout: 15000 }); await page.waitForTimeout(1600);
  ok('… only once a day on a phone', !(await page.$('#ssRoot')));
}
await V.ctx.close();
await call('secretSantaDraw', 'kanha', '1234');   // taking Vuthy out above sends whoever drew Vuthy back to draw again — by chance that can be Kanha
const KD = await open('kanha', { pop: true });
await KD.page.waitForTimeout(1600);
ok('… and never for someone who has drawn already', !(await KD.page.$('#ssRoot')));
await KD.ctx.close();
const P = await open('pich');
ok('Poipet has no button', !(await P.page.$('#ssHome')));
await P.ctx.close();

/* switched off for everyone: without the test's flag there is no button */
{
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'bopha', pin: '1234' })); });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(700);
  ok('Secret Santa is switched off: no button on My Home', !(await page.$('#ssHome')) && await page.evaluate(() => SECRET_SANTA_ON === false));
  await ctx.close();
}

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
