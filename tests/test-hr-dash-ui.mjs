/* HR's Dashboard and People (teams/78-hrdash.js) against the real api.js: what needs HR and where each line goes, the way back, new people's first
   steps, HR without HR access, both languages and small screens. Every name is made up. HD_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('hr-dash-ui'), SHOTS = process.env.HD_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Community Service', ministry: 'Cafe', created: '2026-08-01T03:00:00Z', mentorId: 'han', mentorStatus: 'approved', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id } }, o);
const day = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10), mon = (n) => { const d = new Date(Date.now() + 7 * 36e5); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)).toISOString().slice(0, 7); };
const ct = (m, years) => [{ id: 'c' + m + years, signed: m, years, notes: '', files: [], added: m + '-05T03:00:00Z' }], bd = (n) => '1990' + day(n).slice(4), done = { signed: { d1: { v: 1, at: '2026-09-01', name: 'x' } }, legal: { child: { at: '2026-09-01' } } };
const HRM = { dept: 'Skills Training', ministry: 'HR' };
mem.reqDocs = [{ id: 'd1', title: 'Handbook', url: 'https://example.org/h', version: 1 }];
mem.staff = [mk({ id: 'han', name: 'Han Rights', hr: true, ...HRM, ...done, leads: ['Skills Training|HR'], contracts: ct(mon(-12), 3), mentorId: 'lea' }), mk({ id: 'mem', name: 'Mem Ber', ...HRM, ...done, contracts: ct(mon(-20), 4) }),
  mk({ id: 'lea', name: 'Lea Lead', dept: 'Campus Leadership', ministry: 'Skills Training', ...done, contracts: ct(mon(-59), 9), mentorId: 'adm', birthday: bd(1) }), mk({ id: 'adm', name: 'Ada Admin', isAdmin: true, ...HRM, ...done, contracts: ct(mon(-40), 9), mentorId: 'lea' }),
  mk({ id: 'cal', name: 'Cal Fay', contracts: ct(mon(-14), 1), ...done }), mk({ id: 'dov', name: 'Dov Tail', staffType: 'yap', contracts: ct(mon(-26), 2), ...done }), mk({ id: 'new', name: 'Nia New', staffType: 'ministry', country: 'Brazil', starts: { siemreap: mon(0) }, contracts: ct(mon(0), 2), mentorId: '' }),
  mk({ id: 'kai', name: 'Kai Fresh', staffType: 'yap', starts: { siemreap: mon(-1) }, contracts: ct(mon(-1), 1), birthday: bd(12), ...done, photo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' }),
  mk({ id: 'soo', name: 'Soo N. Ending', contracts: ct(mon(-10), 1), ...done, country: 'South Korea' }), mk({ id: 'gon', name: 'Gon Away', active: false, archived: { at: day(0), reason: 'x', by: 'han' } }), mk({ id: 'sig', name: 'Sig Nup', active: false, awaiting: true }),
  mk({ id: 'poi', name: 'Poi Pet', campus: 'poipet' })].concat(['Ari', 'Bea', 'Cy', 'Dee', 'Eli', 'Fay', 'Gil', 'Hoa'].map((n, i) => mk({ id: 'x' + i, name: n + ' Many', ...(i % 2 ? done : {}), contracts: i === 7 ? ct(mon(-30), 9) : [] })));
mem.candidates = [{ id: 'c1', campus: 'siemreap', name: 'Ana Applied', type: 'staff', stage: 'applied', portal: { submittedAt: day(-6) + 'T03:00:00Z' }, log: [], created: day(-9) + 'T03:00:00Z' }, { id: 'c2', campus: 'siemreap', name: 'Val Unteer', type: 'volunteer', stage: 'accepted', expected: mon(1), nextDate: day(-2), log: [], created: day(-30) + 'T03:00:00Z' }];
mem.trips = [{ id: 't1', staffId: 'cal', from: day(-1), to: day(3), status: 'approved', type: 'personal', reason: 'x' }, { id: 't2', staffId: 'dov', from: day(5), to: day(9), status: 'noted', reason: 'x' }];
mem.lastSeen = { started: '2026-09-01', seen: { kai: day(-1) } };
const calls = [], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { try { calls.push(JSON.parse(b).fn); } catch (e) {} const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const u = req.url.split('?')[0];
  const f = path.join(PUBLIC, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function open(user, o) {
  o = o || {}; const ctx = await br.newContext(o.wide ? { viewport: { width: 1180, height: 900 } } : Object.assign({}, devices['iPhone 13'], o.w ? { viewport: { width: o.w, height: 720 } } : {}));
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-ops-test', '1'); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html' + (o.q || '')); await page.waitForSelector('nav.bottom button', { state: 'attached' }); if (o.q === undefined) { await page.waitForTimeout(500); await page.evaluate(() => { S.view = 'ministry'; render(); }); }
  await page.waitForTimeout(700); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const tab = async (p, k) => { await p.click('.mmTabs [data-mmtab="' + k + '"]'); await p.waitForTimeout(250); };


const p = await open('han');
ok('HR opens on its Dashboard; few tabs', !!(await p.$('#hdDash')) && (await txt(p, '.mmTabs')).replace(/\s+/g, ' ').trim() === 'Dashboard People Our plan', await txt(p, '.mmTabs'));
ok('one call, when the tab opens', calls.filter((f) => f === 'getHrDash').length === 1, calls);
const keys = await p.$$eval('#hdNow [data-hdg]', (l) => l.map((e) => e.getAttribute('data-hdg')).join(' ')); ok('what needs HR, worst first', keys === 'expired none apps follow soon fresh arrive papers', keys);
ok('said in words, with names; no sign-ups for someone not an admin', /2 contracts have run out[\s\S]*Cal Fay, Dov Tail/.test(await txt(p, '#hdNow')) && /7 people have no contract/.test(await txt(p, '#hdNow')) && !(await p.$('[data-hdg="signups"]')), await txt(p, '#hdNow'));
ok('who is away, until when, never why', /Cal Fay[\s\S]*until/.test(await txt(p, '#hdAway')) && !/personal/i.test(await txt(p, '#hdAway .hdLine')));
const nx = await txt(p, '#hdNext'); ok('coming up: a birthday, leave, an arrival, years served', /Tomorrow[\s\S]*Lea Lead’s birthday/.test(nx) && /Dov Tail is away/.test(nx) && /Val Unteer arrives/.test(nx) && /Lea Lead: 5 years with YWAM GP/.test(nx) && /Han Rights: 1 year with/.test(nx) && !/1990/.test(nx), nx); await shot(p, 'dash');
await p.click('[data-hdg="none"] > button'); await p.waitForTimeout(150); ok('a line opens to its people, six at first, then all in HR', (await p.$$('[data-hdg="none"] .hdP')).length === 6 && /See all 7 in HR/.test(await txt(p, '[data-hdg="none"] .hdL')) && (await p.getAttribute('[data-hdg="none"] > button', 'aria-expanded')) === 'true'); await shot(p, 'dash-open');
await p.click('[data-hdg="expired"] > button'); await p.click('[data-hdg="expired"] [data-hdp="cal"]'); await p.waitForSelector('#hrSendContract'); ok('a name opens their HR page, where the contract is made', /Cal Fay/.test(await txt(p, '#main'))); ok('← says where it goes', /HR Dashboard/.test(await txt(p, '#hrBack')));
await p.click('#hrBack'); await p.waitForSelector('#hdDash'); await p.waitForTimeout(500); ok('… and comes back here, the line still open, asked afresh', !!(await p.$('[data-hdg="expired"].open')) && calls.filter((f) => f === 'getHrDash').length === 2);
await p.click('[data-hdg="none"] .linkbtn'); await p.waitForSelector('#hrList'); ok('See all: HR’s own list, on No contract', (await p.$$('#hrList [data-hrperson]')).length >= 7 && !!(await p.$('[data-hrstatusf="none"].on')), await txt(p, '#main')); await p.click('#hrList [data-hrperson]'); await p.click('#hrBack'); await p.waitForSelector('#hrList'); ok('from a list, a person goes back to the list', /HR Dashboard/.test(await txt(p, '#hrBack'))); await p.click('#hrBack'); await p.waitForSelector('#hdDash');
await p.click('[data-hdg="follow"] > button'); await p.waitForTimeout(600); ok('only one person: one tap, straight to their record', /Val Unteer/.test(await txt(p, '#main')) && (await p.evaluate(() => S.hrSub)) === 'cand'); await p.click('#hrBack'); await p.waitForSelector('#hdDash');
ok('an application, for HR without the portal, is their record in HR', (await p.getAttribute('[data-hdg="apps"] > button', 'data-hd')) === 'cand|c1');
await p.click('[data-hdg="papers"] > button'); await p.click('[data-hdg="papers"] .linkbtn'); await p.waitForSelector('[data-reqfilter="open"].on'); ok('papers open on who is unfinished', true); await p.click('#hrBack'); await p.waitForSelector('#hdDash');
await p.click('#menuBtn'); await p.click('[data-menu-item="hr"]'); await p.waitForSelector('#hrBack'); ok('HR from the menu goes back to My Home, as before', /My Home/.test(await txt(p, '#hrBack')));
await p.evaluate(() => { S.view = 'ministry'; render(); }); await p.click('[data-hdg="fresh"] > button'); await p.waitForSelector('#hdPeople'); ok('new people: over to People', !!(await p.$('.mmTabs [data-mmtab="hrpeople"].on')));
const st = (id) => p.$$eval('[data-hdfresh="' + id + '"] .hdS.ok', (l) => l.map((e) => e.getAttribute('data-hdstep')).join(' ')); ok('each one’s first steps, ticked by themselves', (await p.$$('[data-hdfresh]')).length === 2 && (await st('new')) === 'contract' && (await st('kai')) === 'app photo contract papers mentor', [await st('new'), await st('kai')]);
ok('our people', /17/.test(await txt(p, '#hdOur .hdBig')) && (await p.$$('#hdOur [data-hdkind]')).length === 3 && /Left in \d{4} · 1/.test(await txt(p, '#hdOur')), await txt(p, '#hdOur')); ok('contracts by month; what is missing', (await p.$$('#hdRenew .hdM')).length === 1 && /Soo N\. Ending/.test(await txt(p, '#hdRenew')) && /1 with no mentor yet/.test(await txt(p, '#hdGaps'))); await shot(p, 'people');
await p.click('[data-hdg="g_mentor"] > button'); await p.waitForTimeout(500); ok('a gap opens their profile', /Nia New/.test(await txt(p, '#main')) && (await p.evaluate(() => S.view)) === 'team'); await p.evaluate(() => { S.person = null; S.view = 'ministry'; render(); });
await p.click('[data-hdcamp="poipet"]'); await p.waitForTimeout(500); ok('the other campus', /^\s*1\b/.test(await txt(p, '#hdOur .hdBig')) && !/Nia New/.test(await txt(p, '#hdPeople'))); await tab(p, 'hrdash'); await shot(p, 'poipet'); await p.click('.mmTabs [data-mmtab="mmplan"]'); await p.waitForTimeout(300); ok('Our plan: the Scorecard as it was', /Contracts Signed|Scorecard/.test(await txt(p, '.mmPane')));

const m = await open('mem'); ok('in HR without HR access: what to ask for, and the shared Today under it', !!(await m.$('#hdLock')) && /Ask an admin/.test(await txt(m, '#hdLock')) && !!(await m.$('#tdToday')) && !(await m.$('#hdDash')) && !(await m.$('[data-mmtab="hrpeople"]')), await txt(m, '.mmTabs')); await shot(m, 'noaccess');
ok('… and nothing is even asked for', !calls.slice(calls.lastIndexOf('getMyBoot')).includes('getHrDash')); await m.click('[data-hd="see|who"]'); await m.waitForTimeout(400); ok('… Who’s here opens', (await m.evaluate(() => S.view)) === 'whoshere');
mem.beta = { open: { somd: { at: day(0), by: 'Ada' } } }; const a = await open('adm'); ok('an admin is told of sign-ups', /1 new sign-up waits/.test(await txt(a, '[data-hdg="signups"]'))); ok('an application opens in the portal for those who have it', (await a.getAttribute('[data-hdg="apps"] > button', 'data-hd')) === 'portal|c1');
ok('with SOMD on, its two lists are still tabs', (await txt(a, '.mmTabs')).replace(/\s+/g, ' ').trim() === 'Dashboard People SOMD Needs help Our plan', await txt(a, '.mmTabs')); await tab(a, 'somdhr'); await a.waitForSelector('#soHr'); ok('… and open as they did', true); await tab(a, 'hrdash'); await shot(a, 'admin'); await a.click('[data-hdg="signups"] > button'); await a.waitForTimeout(500); ok('… to Approvals', (await a.evaluate(() => S.view + S.adminSub)) === 'adminapprovals');
const n = await open('han', { w: 320 }); ok('320px: nothing runs off', (await over(n)) <= 0, await over(n));
const k = await open('adm', { lang: 'km', theme: 'dark', w: 320 }); for (const x of ['hrdash', 'hrpeople']) { await tab(k, x); if (x === 'hrdash') await k.click('[data-hdg="none"] > button'); ok('Khmer, dark, 320px, ' + x + ': nothing runs off', (await over(k)) <= 0 && /[ក-៿]/.test(await txt(k, '.mmPane')), await over(k)); await shot(k, 'km-' + x); }
const l = await open('mem', { lang: 'km', w: 320 }); ok('Khmer, without access', (await over(l)) <= 0); await shot(l, 'km-noaccess');
const w = await open('han', { wide: true }); await shot(w, 'wide'); await tab(w, 'hrpeople'); await shot(w, 'wide-people');
{ const few = mem.staff; mem.staff = few.filter((r) => ['han', 'lea', 'adm'].includes(r.id)); mem.candidates = []; mem.trips = []; const e = await open('han'); ok('nothing waiting: it says so', /Nothing is waiting/.test(await txt(e, '#hdHero')) && /up to date/.test(await txt(e, '#hdNow'))); await shot(e, 'calm'); mem.staff = few; }
ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
