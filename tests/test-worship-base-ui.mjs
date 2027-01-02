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
  person({ id: 'st_lead2', name: 'Bopha Keo', username: 'bopha', campus: 'siemreap', dept: 'Youth Education', ministry: 'Worship', leads: ['Youth Education|Worship'] }),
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
ok('the other base is one tap away', await who() === 'st_lead,st_lead2,st_sr'); await tap('st_sr'); await close(p);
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
ok('someone added by hand is offered no request', /Added by hand/.test(await p.getAttribute('.tpp[title^="Cal Fay"]', 'title')) && !/Cal: Not/.test(await p.innerText('.tpcard')));
const faces = await p.evaluate((r) => { const pos = [...document.querySelectorAll('.tpos')].find(x => x.querySelector('.tpn').textContent === r), L = pos.getBoundingClientRect().left;
  return { names: [...pos.querySelectorAll('.tpp b')].map(b => b.textContent), x: [...pos.querySelectorAll('.tpp')].map(t => { const b = t.getBoundingClientRect(); return [Math.round(b.left - L), Math.round(b.top)]; }), face: pos.querySelector('.gpFace').firstElementChild.getBoundingClientRect().width, font: parseFloat(getComputedStyle(pos.querySelector('.tpp b')).fontSize) }; }, role);
ok('a big face with a small first name, side by side from the left', faces.names.join() === 'Sophea,Cal,Siem' && faces.face >= 56 && faces.font < 13 && faces.x[0][0] <= 2 && faces.x[1][1] === faces.x[0][1] && faces.x[1][0] > faces.x[0][0], JSON.stringify(faces));
ok('no request was made for them', !mem['whub:poipet:requests/st_cafe'] && !mem['whub:poipet:requests/st_dir']);
ok('nothing wider than the phone', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(p, 'team');
ok('no script errors', !p.errs.length, p.errs.join(' | '));
ok('the ✕ leaves the face showing', await p.$eval('.tpp .x', b => b.getBoundingClientRect().width) <= 24);
const dayTeam = (n) => p.evaluate(async (n) => { const m = wkKey(sel), d = pd(m); d.setDate(d.getDate() + n); const was = sel; sel = ymd(d); render(); await new Promise(r => setTimeout(r, 200));
  const o = { day: d.getDay(), svc: svcs().map(x => x.day), txt: [...document.querySelectorAll('.tpp b')].map(x => x.textContent).join() }; sel = was; render(); return o; }, n);
const [mon, wed, thu, nextMon] = [await dayTeam(0), await dayTeam(2), await dayTeam(3), await dayTeam(7)];
ok('Monday\'s team is Wednesday\'s and Thursday\'s too, in the same roles, worship leader and all', mon.day === 1 && wed.day === 3 && thu.day === 4 && [1, 3, 4].every(x => mon.svc.includes(x)) && mon.txt.split(',').length === 6 && wed.txt === mon.txt && thu.txt === mon.txt, [mon.txt, wed.txt, thu.txt].join(' | '));
ok('the week after starts with an empty team', nextMon.day === 1 && nextMon.txt === '', nextMon.txt);
/* Done with a week */
const wk = await p.evaluate(() => wkKey(sel)), tile = (x, n) => x.evaluate(([w, n]) => { const d = pd(w); d.setDate(d.getDate() + n); wcM = [d.getFullYear(), d.getMonth()]; render(); const k = ymd(d), b = [...document.querySelectorAll('.calc')].find(c => (c.getAttribute('onclick') || '').includes(k)); return b ? b.className + ' ' + getComputedStyle(b).backgroundColor : ''; }, [wk, n]);
const GREEN = 'rgb(43, 125, 60)';
ok('Done can’t be tapped while roles are empty, and says which', await p.$eval('#gpDoneBtn', b => b.disabled) && /Still to fill: .*Slides/.test(await p.innerText('#gpDoneSay')), await p.innerText('#gpDoneSay')); await shot(p, 'done0');
await p.evaluate(() => gpDoneSet(true)); ok('…nor got round', !(await p.$('#gpDoneOn')));
for (const r of roles.slice(3)) { await openRole(p, r); await tap('st_cafe'); await close(p); }
await p.waitForTimeout(300);
ok('every role filled: Done opens, and the calendar is not green until it is tapped', !(await p.$eval('#gpDoneBtn', b => b.disabled)) && / pl-work/.test(await tile(p, 0)));
await p.click('#gpDoneBtn'); await p.waitForTimeout(900);
const now = await p.evaluate(() => ymd(new Date())), days = await p.evaluate(w => [0, 2, 3].filter(n => addD(w, n) >= ymd(new Date())), wk);
const cols = []; for (const n of days) cols.push(await tile(p, n));
ok('tapped: that week’s days turn green', days.length > 0 && cols.every(c => c.includes('gpok') && c.includes(GREEN)), now + ' ' + cols.join(' | '));
ok('…the week after is as it was', / pl-work/.test(await tile(p, 7)));
ok('it is kept', !!state().weekOk[wk]); await tile(p, 0); await shot(p, 'done1'); if (process.env.WB_SHOTS) { const w = await open('sophea', { w: 1200 }); await w.evaluate(() => document.documentElement.dataset.theme = 'dark'); await w.waitForTimeout(300); await w.screenshot({ path: process.env.WB_SHOTS + '/wide.png', fullPage: true }); await w.close(); await p.locator('#gpDone').scrollIntoViewIfNeeded(); await shot(p, 'bar'); }
/* the same team in another week */
const next = await p.evaluate((w) => addD(w, 7), wk), after = await p.evaluate((w) => addD(w, 14), wk), pasteTo = async (w) => { await p.click('[data-to="' + w + '"]'); await p.waitForTimeout(150); if (await p.$('.modal [data-v="1"]')) await p.click('.modal [data-v="1"]'); await p.waitForSelector('[data-wk="' + w + '"] .ok'); };
await p.click('#gpCopy'); ok('Copy to another week lists the weeks ahead, not this one', !(await p.$('[data-to="' + wk + '"]')) && (await p.$$('[data-to]')).length === 12); await shot(p, 'copy');
await pasteTo(next); await pasteTo(after); await shot(p, 'pasted'); await p.click('#gpCopyBox [data-x]'); await p.waitForTimeout(900);
const T3 = state(), same = (w) => JSON.stringify(T3.teams[w].slots) === JSON.stringify(T3.teams[wk].slots) && JSON.stringify(T3.teams[w].ids) === JSON.stringify(T3.teams[wk].ids) && T3.leaderIds[w] === T3.leaderIds[wk];
ok('the same people in the same roles, in both weeks', same(next) && same(after));
ok('…the music team is asked once for each, those added by hand aren’t', [next, after].every(w => rq('st_mem').filter(x => x.date === w).length === 1) && !rq('st_cafe'));
ok('…I am not left waiting on my own answer', JSON.stringify((await p.evaluate(() => Object.keys(resp.st_lead).length))) === String(rq('st_lead').length));
ok('…a pasted week is not green until I tap Done', !T3.weekOk[next] && !!T3.weekOk[wk]);
/* Admin: a picture for each role beside each name, week by week */
{
  const a = await open('sophea'), R = (sel) => a.evaluate((sel) => [...document.querySelectorAll('.gpSch')].map(x => ({ n: +x.querySelector('.pill').textContent, name: x.querySelector('b').textContent, ics: [...x.querySelectorAll('.gpRics [data-ric]')].map(i => i.dataset.ric), wk: [...x.querySelectorAll('.gpWkl')].map(w => ({ w: w.dataset.wk, ics: [...w.querySelectorAll('[data-ric]')].map(i => i.dataset.ric), ok: !!w.querySelector('.gpWkOk'), days: w.querySelector('.mu').textContent })) })));
  await a.evaluate((w) => { const d = pd(addD(w, 7)); rvM = [d.getFullYear(), d.getMonth()]; go('review'); }, wk); await a.waitForSelector('.gpSch');
  const L = await R(), T = state().teams[next], holds = (n) => L.filter(x => x.ics.length).map(x => x.name);
  const roleSets = L.every(x => x.wk.every(w => w.ics.length && w.ics.every(i => x.ics.includes(i))));
  ok('Admin: every name has the pictures of what they do, and each week its own', L.length > 1 && holds().length === L.length && roleSets && L.some(x => x.wk.some(w => w.w === next)), JSON.stringify(L));
  ok('…the same roles as the plan', Object.keys(T.slots).filter(r => T.slots[r]).every(r => L.some(x => x.name === T.slots[r] && x.wk.some(w => w.w === next && w.ics.includes(r.replace(/ \d+$/, ''))))));
  ok('…a person in several roles on one day is counted once that day', L.every(x => x.n === x.wk.reduce((s, w) => s + w.days.replace('✓', '').split('·').length, 0)), JSON.stringify(L.map(x => [x.name, x.n])));
  ok('…✓ only on a week that is Done', L.every(x => x.wk.every(w => w.ok === (w.w === wk))));
  const fits = await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  await a.setViewportSize({ width: 320, height: 800 }); ok('…and it fits a small phone', fits && await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1) && !a.errs.length, a.errs.join());
  await a.setViewportSize({ width: 390, height: 844 }); await shot(a, 'admin'); if (process.env.WB_SHOTS) { await a.evaluate(() => { document.documentElement.dataset.theme = 'dark'; const r = S.instruments; document.querySelector('.gpSch').insertAdjacentHTML('beforebegin', '<div style="display:flex;gap:8px;flex-wrap:wrap">' + Object.keys(GP_RIC).map(k => gpRoleIc(k, 56)).join('') + '</div>'); }); await shot(a, 'admind'); }
  await a.close();
}
ok('closing shows the week pasted into', await p.evaluate(() => wkKey(sel)) === after && (await p.$$('.tpp')).length > 6);
await p.evaluate(async () => { await slotChange('Slides', 'Dara Pen', 'st_mem'); }); await p.waitForTimeout(900);
await p.evaluate((w) => { sel = w; render(); }, wk); await p.click('#gpCopy'); await p.click('[data-to="' + after + '"]'); await p.waitForSelector('.modal [data-v="1"]');
await p.click('.modal [data-v="0"]'); ok('a week with a team is asked about first; Cancel leaves it', state().teams[after].ids.Slides === 'st_mem');
await pasteTo(after); await p.click('#gpCopyBox [data-x]'); await p.waitForTimeout(900);
ok('…Replace puts this team there and takes back what no longer fits', state().teams[after].ids.Slides === 'st_cafe' && rq('st_mem').filter(x => x.date === after).length === 1);
await p.evaluate((w) => { sel = w; wcM = null; render(); }, wk);
const d0 = await open('dee'); ok('only the leader can copy a team', !(await d0.$('#gpCopy')));
ok('the director sees it is done, with nothing to tap', await d0.isVisible('#gpDoneOn') && !(await d0.$('#gpDoneOff')));
await p.evaluate(async (n) => { await slotChange('Slides', ''); }, 0); await p.waitForTimeout(300);
ok('someone taken off: it isn’t green any more', / pl-work/.test(await tile(p, 0)) && await p.$eval('#gpDoneBtn', b => b.disabled));
await p.evaluate(async () => { await slotChange('Slides', 'Dara Pen', 'st_mem'); const it = reqs.st_mem.find(x => x.role === 'Slides'); resp.st_mem = { ...(resp.st_mem || {}), [it.id]: { s: 'declined' } }; render(); });
ok('someone who said no doesn’t fill a role', /Still to fill: Slides$/.test((await p.innerText('#gpDoneSay')).trim()), await p.innerText('#gpDoneSay'));
await p.evaluate(async () => { await slotChange('Slides', 'Cal Fay', 'st_cafe'); }); await p.click('#gpDoneOff'); await p.waitForTimeout(900);
ok('it can be taken back', !state().weekOk[wk] && !!(await p.$('#gpDoneBtn')) && !p.errs.length, p.errs.join());
const d = await open('dee'); ok('the director plans teams but has no such list', await d.isVisible('.tpcard') && !(await d.$('.gpAdd')) && !!(await d.$('.tpplus')));
const m = await open('dara'); ok('a member has no such button', !(await m.$('.gpAdd')));
const k = await open('sophea', { lang: 'km', w: 320 }); await openRole(k, role);
ok('in Khmer too, on a small phone', /ក្រុមតន្ត្រីទទួល/.test(await k.innerText('#gpBase')) && !/The music team|Take off|Added|\(me\)/.test(await k.innerText('#gpBase'))); await shot(k, 'km');
/* each base's leader runs their own base's teams, never the other's */
{
  const before = mem['whub:poipet:app/state'].json, b = await open('bopha');
  ok('Siem Reap’s leader opens Siem Reap’s own plans, none of Poipet’s team', (await b.evaluate(() => GP_WS.me().campus)) === 'siemreap' && !!(await b.$('#gpDoneBtn')) && !(await b.$('.tpp')));
  for (const r of await b.$$eval('.gpAdd', e => e.map(x => x.dataset.r))) { await openRole(b, r); await b.click('[data-add="st_lead2"]'); await b.waitForSelector('[data-who="st_lead2"] .ok'); await close(b); }
  await b.click('#gpDoneBtn'); await b.waitForTimeout(900);
  ok('…fills it and taps Done there', Object.keys(JSON.parse(mem['whub:siemreap:app/state'].json).weekOk || {}).length === 1);
  ok('…and Poipet’s plans are untouched', mem['whub:poipet:app/state'].json === before);
  const sr = mem['whub:siemreap:app/state'].json, p2 = await open('sophea'); await p2.evaluate(() => { S.weekOk = { x: 1 }; save(); }); await p2.waitForTimeout(900);
  ok('Poipet’s leader saving changes nothing in Siem Reap', mem['whub:siemreap:app/state'].json === sr && !b.errs.length && !p2.errs.length);
}
await br.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
