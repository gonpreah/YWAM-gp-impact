/* Secret Santa starting again (Dec 2026, Andrew: "reset the secret santa with the updated things and let's start it next week. have a
   countdown to when we will start it, which will be next Tuesday"): on 9 December the draw isn't open — a countdown to Tuesday
   15 December on the button and in the sheet, a draw refused, and the draws made before the start no longer count; leaders can
   already say who's here for Christmas. Real api.js, fake store. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinAll } from './clock.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

await pinAll('2026-12-09T10:00:00+07:00');
const TMP = tmpDir('secret-santa-start');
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


/* draws made before the fresh start (the first round) — they no longer count */
const OLD = Date.parse('2026-12-03T09:00:00+07:00');
mem.secretSanta = { '2026': { siemreap: { picks: { st2: { to: 'st3', at: OLD }, st3: { to: 'st2', at: OLD } } } } };
{
  const b = await call('getMyBoot', 'kanha', '1234');
  ok('9 December: Secret Santa is on, with the countdown — it opens Tuesday 15 December', b.secretSanta && b.secretSanta.on && b.secretSanta.soon === true && b.secretSanta.start === '2026-12-15');
  ok('… the draws from before the fresh start don’t count: nobody has drawn, Kanha has nobody', b.secretSanta.drawn === 0 && b.secretSanta.mine === null);
  ok('… a draw is refused until then', (await call('secretSantaDraw', 'kanha', '1234')).err === 'not_yet');
  ok('… and nothing was written by it', mem.secretSanta['2026'].siemreap.picks.st2.at === OLD);
  let r = await call('secretSantaPeople', 'uriah', '1234', 'st6', false);
  ok('leaders can already take someone out who won’t be here', r.ok && r.secretSanta.total === 6 && r.secretSanta.people.find(x => x.id === 'st6').who === 'out');
  ok('… without telling anyone to draw again (nobody has drawn this time)', !((await call('getMyBoot', 'kanha', '1234')).secretSanta.redraw));
  r = await call('secretSantaPeople', 'uriah', '1234', 'st6', true);
  ok('… and put them back', r.ok && r.secretSanta.total === 7 && r.secretSanta.people.find(x => x.id === 'st6').who === 'type');
}

/* ---------- the page ---------- */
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
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); localStorage.setItem('gp-ss-test', '1'); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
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
  const home = await txt(page, '#ssHome');
  ok('My Home: the button says when it starts and how long to go', /Starts Tuesday.*15 December/.test(home) && /5 days to go/.test(home), home.replace(/\s+/g, ' '));
  await page.click('#ssHome', { force: true }); await page.waitForSelector('#ssCount');
  ok('the sheet: a countdown to Tuesday, no spin yet', /The draw opens Tuesday/.test(await txt(page, '.ssPop')) && (await page.$$('.ssCBox')).length === 4 && !(await page.$('#ssSpin')));
  const a = await txt(page, '#ssCount'); await page.waitForTimeout(1300); const b2 = await txt(page, '#ssCount');
  ok('… and it ticks', a !== b2 && /days/i.test(a), a.replace(/\s+/g, ' '));
  ok('… with how many are in the draw', /7 people in the draw/.test(await txt(page, '#ssTally')));
  ok('… no "who’s here" list for someone not in leadership', !(await page.$('#ssPeople')));
  await shot(page, 'countdown');
}
await A.ctx.close();
const U = await open('uriah');
{
  const page = U.page;
  await page.evaluate(() => localStorage.setItem('gp-ask-test', '1'));
  await page.click('#ssHome', { force: true }); await page.waitForSelector('#ssPeople');
  await page.click('#ssPeople summary');
  ok('an admin: “Who’s here for Christmas (7)”, campus staff and YAP ticked, the others not', /Who’s here for Christmas \(7\)/.test(await txt(page, '#ssPeople summary')) && await page.$eval('[data-sswho="st2"]', e => e.checked) && !(await page.$eval('[data-sswho="st9"]', e => e.checked)));
  await page.click('[data-sswho="st5"]');
  await page.waitForFunction(() => /\(6\)/.test(document.querySelector('#ssPeople summary').innerText), null, { timeout: 8000 });
  ok('unticking Sophea takes her out — away for Christmas', /away for Christmas/.test(await txt(page, '#ssPeople')) && mem.secretSanta['2026'].siemreap.out.indexOf('st5') > -1);
  await page.click('[data-sswho="st9"]');
  await page.waitForFunction(() => /\(7\)/.test(document.querySelector('#ssPeople summary').innerText), null, { timeout: 8000 });
  ok('ticking Mina (ministry staff) lets her in — added', /added/.test(await txt(page, '#ssPeople')) && mem.secretSanta['2026'].siemreap.in.indexOf('st9') > -1);
  await shot(page, 'people');
}
await U.ctx.close();
const M = await open('mina');
ok('Mina, let in, now has the button with the countdown', /days to go/.test(await txt(M.page, '#ssHome')));
await M.ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
