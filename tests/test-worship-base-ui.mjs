/* Worship Hub → a plan's team → each role's + Add (1 Jan 2027): GP Music's leader puts staff from outside the ministry on
   the team by hand. public/worship.html in a browser on the real api.js. WB_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, CHROMIUM, tmpDir } from './env.mjs';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { buildWorshipPage } from '../scripts/build-worship-page.mjs';
let chromium; try { ({ chromium } = await import('playwright')); } catch (e) { ({ chromium } = createRequire(import.meta.url)('playwright')); }
const TMP = tmpDir('worship-base-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `const mem={};
export function getStore(){ return { get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null, setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete: async (k)=>{ delete mem[k]; } };}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const person = (s) => ({ active: true, campus: 'poipet', ...s, pinSalt: s.id, pinHash: crypto.createHash('sha256').update(s.id + ':1234', 'utf8').digest('hex') });
mem.staff = [
  person({ id: 'st_lead', name: 'Sophea Lim', username: 'sophea', dept: 'Youth Education', ministry: 'Worship', leads: ['Youth Education|Worship'] }),
  person({ id: 'st_mem', name: 'Dara Pen', username: 'dara', dept: 'Youth Education', ministry: 'Worship' }),
  person({ id: 'st_dir', name: 'Dee Rector', username: 'dee', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  person({ id: 'st_cafe', name: 'Cal Fay', username: 'cal', dept: 'Community Service', ministry: 'Cafe' }),
  person({ id: 'st_sr', name: 'Siem Rita', username: 'rita', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe' }),
];
let pass = 0, fail = 0;
const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (x !== undefined ? '  → ' + x : '')); };
ok('public/worship.html is what the build makes', fs.readFileSync(PUBLIC + '/worship.html', 'utf8') === buildWorshipPage());
const srv = http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname.includes('/.netlify/functions/api') && q.method === 'POST') {
    let b = ''; for await (const c of q) b += c;
    const a = await api.default({ method: 'POST', json: async () => JSON.parse(b), headers: new Map() }, {});
    r.setHeader('Content-Type', 'application/json'); return r.end(await a.text());
  }
  const f = path.join(PUBLIC, u.pathname);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
  r.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f));
}).listen(0);
const base = 'http://localhost:' + srv.address().port, br = await chromium.launch({ executablePath: CHROMIUM });
const shot = async (p, n) => { if (process.env.WB_SHOTS) await p.screenshot({ path: process.env.WB_SHOTS + '/' + n + '.png' }); };
async function open(user, o) {
  o = o || {};
  const p = await br.newPage({ viewport: { width: o.w || 390, height: 800 } }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(([u, l]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', l); }, [user, o.lang || 'en']);
  await p.goto(base + '/worship.html?embed=1&apptabs=1'); await p.waitForSelector('.tag', { state: 'attached' }); await p.waitForTimeout(700); await p.evaluate(() => { sub = 'teams'; render(); }); return p;
}
const state = () => JSON.parse(mem['whub:poipet:app/state'].json), slots = () => Object.values(state().teams || {})[0] || {};
const p = await open('sophea');
const roles = await p.$$eval('.gpAdd', e => e.map(x => x.dataset.r)), all = await p.evaluate(() => ['Worship leader', ...S.instruments]);
ok('every role has its own + Add', JSON.stringify(roles) === JSON.stringify(all) && roles.length > 5, roles.join(', '));
const role = roles[1], openRole = async (x, r) => { await x.click('.gpAdd[data-r="' + r + '"]'); await x.waitForSelector('#gpBaseList [data-who]'); }, close = async (x) => { await x.click('#gpBase [data-x]'); await x.waitForTimeout(300); };
const who = () => p.$$eval('#gpBaseList [data-who]', e => e.map(x => x.dataset.who).join()), tap = async (id) => { await p.click('[data-add="' + id + '"]'); await p.waitForSelector('[data-who="' + id + '"] .ok'); };
await shot(p, 'team0'); await openRole(p, role); await shot(p, 'open');
ok('it is for that role, me first, then the music team, then my base', await p.innerText('#gpBaseRole') === role && await who() === 'st_lead,st_mem,st_cafe,st_dir', await who());
await tap('st_lead'); await tap('st_cafe'); await shot(p, 'added');
await p.fill('#gpBaseQ', 'cal'); ok('a search narrows it', await who() === 'st_cafe');
await p.fill('#gpBaseQ', ''); await p.click('#gpBaseCamp [data-c="siemreap"]');
ok('the other base is one tap away', await who() === 'st_lead,st_sr'); await tap('st_sr'); await close(p);
await openRole(p, roles[2]); await tap('st_mem');
await p.fill('#gpBaseQ', 'Visiting Vee'); await p.click('[data-typed]'); await p.waitForTimeout(400);
await openRole(p, 'Worship leader'); await tap('st_dir'); await close(p); await p.waitForTimeout(1500);
const names = JSON.stringify(slots().ids);
ok('I am on it, with three people in one role', slots().ids[role] === 'st_lead' && slots().ids[role + ' 2'] === 'st_cafe' && slots().ids[role + ' 3'] === 'st_sr', names);
ok('someone not in the app can still be typed in', Object.values(slots().slots).includes('Visiting Vee'));
ok('…and one leads worship', Object.values(state().leaderIds || {})[0] === 'st_dir');
const rq = (id) => { const d = mem['whub:poipet:requests/' + id]; return d ? (d.json ? JSON.parse(d.json) : d).items : null; }, rs = mem['whub:poipet:responses/st_lead'];
ok('a music team member is asked, as before', (rq('st_mem') || []).length === 1);
ok('I am not left waiting on my own answer', /accepted/.test(JSON.stringify(rs || '')), JSON.stringify(rs));
ok('the team says Added by hand, and offers no request', /Cal Fay: Added by hand/.test(await p.innerText('.tpcard')) && !/Cal Fay: Not/.test(await p.innerText('.tpcard')));
ok('no request was made for them', !mem['whub:poipet:requests/st_cafe'] && !mem['whub:poipet:requests/st_dir']);
ok('nothing wider than the phone', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(p, 'team');
ok('no script errors', !p.errs.length, p.errs.join(' | '));
const dayTeam = (n) => p.evaluate(async (n) => { const m = wkKey(sel), d = pd(m); d.setDate(d.getDate() + n); const was = sel; sel = ymd(d); render(); await new Promise(r => setTimeout(r, 200));
  const o = { day: d.getDay(), svc: svcs().map(x => x.day), txt: [...document.querySelectorAll('.tpp b')].map(x => x.textContent).join() }; sel = was; render(); return o; }, n);
const [mon, wed, thu, nextMon] = [await dayTeam(0), await dayTeam(2), await dayTeam(3), await dayTeam(7)];
ok('Monday\'s team is Wednesday\'s and Thursday\'s too, in the same roles, worship leader and all', mon.day === 1 && wed.day === 3 && thu.day === 4 && [1, 3, 4].every(x => mon.svc.includes(x)) && mon.txt.split(',').length === 6 && wed.txt === mon.txt && thu.txt === mon.txt, [mon.txt, wed.txt, thu.txt].join(' | '));
ok('the week after starts with an empty team', nextMon.day === 1 && nextMon.txt === '', nextMon.txt);
const d = await open('dee'); ok('the director plans teams but has no such list', await d.isVisible('.tpcard') && !(await d.$('.gpAdd')) && !!(await d.$('.tpplus')));
const m = await open('dara'); ok('a member has no such button', !(await m.$('.gpAdd')));
const k = await open('sophea', { lang: 'km', w: 320 }); await openRole(k, role);
ok('in Khmer too, on a small phone', /ក្រុមតន្ត្រីទទួល/.test(await k.innerText('#gpBase')) && !/The music team|Take off|Added|\(me\)/.test(await k.innerText('#gpBase'))); await shot(k, 'km');
await br.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
