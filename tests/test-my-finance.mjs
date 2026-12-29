/* My finances (Dec 2026, Uriah: a finance button on the Home dashboard — the support tracker, who gave each month, a budget,
   what you owe the base and an easy way to pay it). Real api.js, a fake store, then the page in a phone browser. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('myfin');
const OUT = tmpDir('myfin-out');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus',
  country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha' }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara' }),
  mk({ id: 'st4', name: 'Ben Office', username: 'ben', dept: 'Skills Training', ministry: 'Finances' }),
  mk({ id: 'st5', name: 'Pich Poipet', username: 'pich', campus: 'poipet' }),
  mk({ id: 'st6', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
];
mem['fin2:siemreap'] = { rev: 3, state: { debt: { asOf: 'Nov 30, 2026', people: [
  { n: 'Kanha Lim', staffId: 'st2', b: [50, 20, 0, 0, 5], tot: 75 },
  { n: 'Dara Sok', staffId: 'st3', b: [10, 0, 0, 0, 0], tot: 10 },
  { n: 'Someone Else', staffId: null, b: [999, 0, 0, 0, 0], tot: 999 }] } } };

let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); } else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); } }
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; };
const pnpToday = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10), ym = new Date().toISOString().slice(0, 7);

/* ---------- 1. the server ---------- */
console.log('=== who gave, and the budget, ride on the support record ===');
let r = await call('saveMySupport', ['kanha', '1234', { goal: 1000, partners: [
  { id: 'pa', name: 'Grace Church', amount: 300, freq: 'month', status: 'giving' },
  { id: 'pb', name: 'Aunt May', amount: 1200, freq: 'year', status: 'giving' },
  { id: 'pc', name: 'Tom', amount: 20, freq: 'month', status: 'asked' }],
  received: { [ym]: { pa: 300, pb: -5, ghost: 40 }, 'bad': { pa: 1 }, '2026-13': { pa: 1 } },
  budget: { lines: [{ id: 'l1', kind: 'out', name: 'Food', amount: 150 }, { kind: 'in', name: 'Tutoring', amount: 80 }, { name: '' }], actual: { [ym]: { l1: 60, nope: 9 } } } }]);
ok('a month\'s gifts are kept by partner; a negative amount, an unknown partner and a bad month are dropped', r.ok && JSON.stringify(r.support.received) === JSON.stringify({ [ym]: { pa: 300 } }), JSON.stringify(r.support.received));
ok('budget lines are cleaned (a line with no name goes, a new line gets an id), the actuals only for real lines',
  r.support.budget.lines.length === 2 && r.support.budget.lines[1].id && r.support.budget.lines[1].kind === 'in' && JSON.stringify(r.support.budget.actual) === JSON.stringify({ [ym]: { l1: 60 } }));

console.log('=== what I owe the base ===');
r = await call('getMyFinance', ['kanha', '1234']);
ok('getMyFinance: her own balance from the finance office\'s A/R report, as of its day, with the months', r.ok && r.owed.report && r.owed.total === 75 && r.owed.asOf === 'Nov 30, 2026' && r.owed.people.length === 1 && r.owed.people[0].b[4] === 5);
ok('… and nobody else\'s', !/Dara Sok|Someone Else|999/.test(JSON.stringify(r.owed)));
ok('… with her support answer in the same call (one call per open)', r.support && r.support.partners.length === 3 && r.summary.pledged === 400);
ok('no way to pay until the office sets it, and she is not the office', r.pay === null && r.office === null);
r = await call('getMyFinance', ['pich', '1234']);
ok('a campus with no report says so (no balance, not $0 by mistake)', r.ok && r.owed.report === false && r.owed.total === 0);
ok('an applicant gets nothing', (await call('getMyFinance', ['appl', '1234'])).ok === false);
ok('a wrong PIN gets nothing', (await call('getMyFinance', ['kanha', '9999'])).ok === false);

console.log('=== a husband and wife who share the tracker see each other\'s balance too ===');
await call('supportShareAsk', ['kanha', '1234', 'st3']); await call('supportShareAnswer', ['dara', '1234', true]);
r = await call('getMyFinance', ['dara', '1234']);
ok('Dara sees both balances — hers and Kanha\'s', r.owed.total === 85 && r.owed.people.length === 2 && r.owed.people.some((p) => p.me && p.tot === 10));
ok('… and the shared gifts and budget', r.support.received[ym].pa === 300 && r.support.budget.lines.length === 2);
await call('supportShareStop', ['dara', '1234']);
ok('… and once they stop sharing, only her own', (await call('getMyFinance', ['dara', '1234'])).owed.total === 10);

console.log('=== a balance finds its person by itself, only when there is no doubt ===');
{ const keep = mem['fin2:siemreap'], keepS = mem.staff, R = (n, tot, staffId) => ({ n, staffId: staffId || null, b: [tot, 0, 0, 0, 0], tot });
  mem.staff = keepS.concat([mk({ id: 'n1', name: 'Vanna Chea', username: 'vanna' }), mk({ id: 'n2', name: 'Sok Dara', username: 'two1' }), mk({ id: 'n3', name: 'Sok Dara', username: 'two2', campus: 'poipet' }),
    mk({ id: 'n4', name: 'Rith', username: 'rith' }), mk({ id: 'n5', name: 'Leak Heng', username: 'leak' }), mk({ id: 'n6', name: 'Bopha Kim', username: 'bopha' }), mk({ id: 'n7', name: 'Moni Seng', username: 'moni', campus: 'poipet' })]);
  const state = Object.assign({}, keep.state, { links: { 'L. Heng (staff)': 'n5' }, debt: { asOf: '2026-12-20', people: [R('vanna  chea', 120), R('Sok Dara', 40), R('Rith', 30), R('L. Heng (staff)', 55), R('Bopha', 60), R('Moni Seng', 70), R('Kanha Lim', 75, 'st2'), R('Ben Office', 15, '-')] } });
  mem['fin2:siemreap'] = { rev: 9, state: keep.state };
  const sv = await call('fin2Save', ['ben', '1234', 'siemreap', state, 9]); ok('the office saves a new report', sv.ok === true, sv.err || '');
  { const b0 = await call('getMyBoot', ['vanna', '1234']), f0 = await call('getMyFinance', ['vanna', '1234']), f1 = await call('getMyFinance', ['kanha', '1234']);
    ok('in beta: someone the part is not open to gets no figure on their boot', b0.ok !== false && !b0.staffDebt);
    ok('… and My finances shows only a balance the office itself linked (never one matched by name)', f0.owed.total === 0 && f1.owed.total === 75); }
  const keepBeta = mem.beta; mem.beta = { open: { staffdebt: { at: 't', by: 'test' } } };
  const own = async (u) => { const b = await call('getMyBoot', [u, '1234']), f = await call('getMyFinance', [u, '1234']); return [b.staffDebt, f.owed]; };
  let [d, o] = await own('vanna'); ok('her whole name, whatever the spacing or capitals: on her profile and in My finances', d.total === 120 && d.found && d.asOf === '2026-12-20' && o.total === 120);
  [d, o] = await own('leak'); ok('a spelling the office linked counts', d.total === 55 && o.total === 55);
  [d, o] = await own('two1'); ok('two people with one name: neither is shown it', d.total === 0 && !d.found && o.total === 0 && (await own('two2'))[0].total === 0);
  ok('one word is not enough ("Rith", "Bopha")', (await own('rith'))[1].total === 0 && !(await own('bopha'))[0].found);
  ok('a name on the other campus\'s report is not taken for theirs', (await own('moni'))[1].total === 0 && (await own('moni'))[0].total === 0);
  ok('a row marked not on staff goes to nobody', (await own('ben'))[0].total === 0);
  const bt = await call('getMyBoot', ['vanna', '1234']); ok('a boot carries only their own figure', JSON.stringify(Object.keys(bt.staffDebt).sort()) === '["asOf","found","report","total","two"]' && !/L\. Heng \(staff\)/.test(JSON.stringify(bt)));
  ok('and it is not on the public roster or a teammate\'s page', !/staffDebt|myDebt/.test(JSON.stringify([await call('teamRoster', []), await call('getData', ['']), await call('staffProfile', ['kanha', '1234', 'n1'])])));
  mem['fin2:siemreap'] = keep; mem.staff = keepS; delete mem.myDebt; if (keepBeta) mem.beta = keepBeta; else delete mem.beta; }
console.log('=== support and advances from the finance tool (its Link tab) ===');
{ const keep = mem['fin2:siemreap'], keepP = mem['fin2:poipet'];
  mem['fin2:siemreap'] = { rev: 4, state: Object.assign({}, keep.state, {
    supLinks: { 'K. Lim': 'st2', 'Ghost Name': 'none' }, advLinks: {}, aliases: { st3: ['Dara S.'] },
    support: [
      { id: 'r1', send: '2026-12-15', people: [{ n: 'K. Lim', sup: [{ n: 'Sample Church', a: 120 }, { n: 'Sample Family', a: 30 }] }, { n: 'Dara S.', sup: [{ n: 'Dara Giver', a: 40 }] }, { n: 'Ghost Name', sup: [{ n: 'X', a: 1 }] }] },
      { id: 'r2', send: '2026-12-28', people: [{ n: 'K. Lim', sup: [{ n: 'Sample Family', a: 20 }] }] },
      { id: 'r3', send: '2026-11-15', people: [{ n: 'Kanha Lim', sup: ['Old Giver'] }] }],
    advances: [{ id: 'a1', who: 'Kanha Lim', amt: 100, date: '2026-12-01', memo: 'Groceries', kind: 'cash', settled: null },
      { id: 'a2', who: 'Kanha Lim', amt: 50, date: '2026-11-01', memo: 'Done one', settled: { date: '2026-11-05', spent: 50 } },
      { id: 'a3', who: 'Dara S.', amt: 70, date: '2026-12-02', memo: 'Tuk-tuk', kind: 'aba', to: 'Kitchen joint ABA', settled: null }] }) };
  mem['fin2:poipet'] = { rev: 1, state: { support: [{ id: 'p1', send: '2026-12-15', people: [{ n: 'Kanha Lim', sup: [{ n: 'Poipet Giver', a: 5 }] }] }] } };
  r = await call('getMyFinance', ['kanha', '1234']);
  const F = r.fromFin || {}, dec = (F.support || []).find((x) => x.ym === '2026-12');
  ok('getMyFinance: her support by month, both payouts of December together, a linked spelling counted, both campuses',
    dec && dec.sup.find((x) => x.n === 'Sample Family').a === 50 && dec.sup.find((x) => x.n === 'Sample Church').a === 120 && dec.sup.some((x) => x.n === 'Poipet Giver'), JSON.stringify(F.support));
  ok('… newest month first, an older report (her name as it is) too, names without amounts kept', F.support[0].ym === '2026-12' && F.support[1].ym === '2026-11' && F.support[1].sup[0].n === 'Old Giver' && F.support[1].sup[0].a === null);
  ok('… only hers: not Dara\'s supporters, not a name marked not on staff', !/Dara Giver|"X"/.test(JSON.stringify(F)));
  ok('the base money she holds: only advances not settled yet', F.held.length === 1 && F.held[0].amt === 100 && F.held[0].memo === 'Groceries');
  r = await call('getMyFinance', ['dara', '1234']);
  ok('a spelling kept in the Name database links Dara\'s support and her ABA advance', r.fromFin.support[0].sup[0].n === 'Dara Giver' && r.fromFin.held[0].kind === 'aba' && r.fromFin.held[0].to === 'Kitchen joint ABA');
  r = await call('getMyFinance', ['ben', '1234']);
  ok('someone with nothing linked gets nothing', r.fromFin.support.length === 0 && r.fromFin.held.length === 0);
  ok('fin2Save keeps the Link tab\'s lists', await (async () => { const g = await call('fin2Get', ['ben', '1234', 'siemreap']); const st = Object.assign({}, g.state, { aliases: { st2: ['KL'] } });
    const sv = await call('fin2Save', ['ben', '1234', 'siemreap', st, g.rev]); return sv.ok && mem['fin2:siemreap'].state.aliases.st2[0] === 'KL' && mem['fin2:siemreap'].state.support.length === 3; })());
  mem['fin2:siemreap'] = keep; if (keepP) mem['fin2:poipet'] = keepP; else delete mem['fin2:poipet']; }

console.log('=== how to pay: the finance office sets it ===');
ok('someone not in the office cannot set it', (await call('basePaySave', ['kanha', '1234', { acct: '000 111 222' }])).err === 'not_authorized');
ok('a link that is not https is refused', (await call('basePaySave', ['ben', '1234', { acct: '000 111 222', link: 'http://evil.example' }])).err === 'bad_link');
ok('an account with letters is refused', (await call('basePaySave', ['ben', '1234', { acct: 'abc' }])).err === 'bad_account');
ok('a picture that is not an image is refused', (await call('basePaySave', ['ben', '1234', { acct: '000 111 222', qr: 'data:text/html;base64,PGI+' }])).err === 'bad_qr');
const QR = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
r = await call('basePaySave', ['ben', '1234', { name: 'YWAM Siem Reap', acct: '000 111 222', link: 'https://pay.ababank.com/abc123', qr: QR, note: 'Put your name in the remark.' }]);
ok('the office saves the base\'s ABA account, link, KHQR and a note', r.ok && r.office && r.office.settings.acct === '000 111 222' && r.office.settings.link === 'https://pay.ababank.com/abc123');
r = await call('getMyFinance', ['kanha', '1234']);
ok('… and staff on the campus see how to pay', r.pay && r.pay.acct === '000 111 222' && r.pay.qr === QR && r.pay.note === 'Put your name in the remark.');
ok('… but not on the other campus', (await call('getMyFinance', ['pich', '1234'])).pay === null);

console.log('=== "I\'ve paid" tells the office ===');
ok('an amount of 0 is refused', (await call('basePayReport', ['kanha', '1234', { amount: 0 }])).err === 'bad_amount');
ok('a day in the future is refused', (await call('basePayReport', ['kanha', '1234', { amount: 20, date: '2099-01-01' }])).err === 'bad_date');
r = await call('basePayReport', ['kanha', '1234', { amount: 75, date: pnpToday, how: 'aba', ref: 'TX 123' }]);
ok('a payment is reported, waiting for the office', r.ok && r.myReports.length === 1 && r.myReports[0].amount === 75 && !r.myReports[0].done);
const rid = r.myReports[0].id;
r = await call('getMyFinance', ['ben', '1234']);
ok('the office sees it, with who and how', r.office.reports.some((x) => x.id === rid && x.name === 'Kanha Lim' && x.ref === 'TX 123'));
ok('another staff member does not', !JSON.stringify(await call('getMyFinance', ['dara', '1234'])).includes('TX 123'));
ok('someone else cannot take it back', (await call('basePayDelete', ['dara', '1234', rid])).err === 'not_found');
ok('nor mark it recorded', (await call('basePayMark', ['dara', '1234', rid, true])).err === 'not_authorized');
r = await call('basePayMark', ['ben', '1234', rid, true]);
ok('the office marks it recorded', r.ok && r.office.reports.find((x) => x.id === rid).done.byName === 'Ben Office');
r = await call('getMyFinance', ['kanha', '1234']);
ok('… and Kanha sees who recorded it', r.myReports[0].done && r.myReports[0].done.byName === 'Ben Office');
ok('a recorded payment cannot be taken back', (await call('basePayDelete', ['kanha', '1234', rid])).err === 'not_found');
r = await call('basePayReport', ['kanha', '1234', { amount: 5 }]);
const rid2 = r.myReports[0].id;
ok('a waiting one can', (await call('basePayDelete', ['kanha', '1234', rid2])).myReports.length === 1);
ok('the roster and a teammate\'s page carry none of it', !/000 111 222|TX 123|received|budget/.test(JSON.stringify(await call('teamRoster', ['dara', '1234'])) + JSON.stringify(await call('staffProfile', ['dara', '1234', 'st2']))));

/* the Cafe's scorecard: this month and last month (weeks counted the app's way: week 1 holds 1 January) */
const pnp = (d) => new Date(d.getTime() + 7 * 3600000);
const weekOfDate = (iso) => { const d = new Date(iso + 'T00:00:00Z'), y = d.getUTCFullYear(); const j = new Date(Date.UTC(y, 0, 1)); const m1 = new Date(j); m1.setUTCDate(1 - ((j.getUTCDay() + 6) % 7));
  const md = new Date(d); md.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return { y, w: Math.floor((md - m1) / 604800000) + 1 }; };
const todayIso = pnp(new Date()).toISOString().slice(0, 10);
const thisW = weekOfDate(todayIso.slice(0, 8) + '15'), lastMonthIso = new Date(Date.UTC(+todayIso.slice(0, 4), +todayIso.slice(5, 7) - 2, 15)).toISOString().slice(0, 10), lastW = weekOfDate(lastMonthIso);
mem.entries = [
  { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Salvations', week: thisW.w, year: thisW.y, value: 3 },
  { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Cups Sold', week: thisW.w, year: thisW.y, value: 420 },
  { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Cups Sold', week: lastW.w, year: lastW.y, value: 300 },
];

/* ---------- 2. the page ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(await rr.text()); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((res) => srv.listen(0, res));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', (d) => d.accept());
  await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', (e) => e.innerText);
{ const keep = mem['fin2:siemreap'];
  mem['fin2:siemreap'] = { rev: 5, state: Object.assign({}, keep.state, { supLinks: { 'K. Lim': 'st2' },
    support: [{ id: 'r1', send: '2026-12-15', people: [{ n: 'K. Lim', sup: [{ n: 'Sample Church', a: 120 }, { n: 'Sample Family', a: 30 }] }] },
      { id: 'r3', send: '2026-11-15', people: [{ n: 'Kanha Lim', sup: [{ n: 'Old Giver', a: 25 }] }] }],
    advances: [{ id: 'a1', who: 'Kanha Lim', amt: 100, date: '2026-12-01', memo: 'Groceries', kind: 'cash', settled: null }] }) };
  const { ctx, page } = await open('kanha');
  await page.click('#qaBar [data-qago="finance"]'); await page.waitForSelector('#mfFinSup', { timeout: 8000 });
  let tx = await page.$eval('#mfFinSup', (e) => e.innerText);
  ok('My finances: Your support from the finance office, the newest month, its total and who gave what', /Support received in Dec 2026/.test(tx) && /\$150/.test(tx) && /Sample Church/.test(tx));
  await page.click('#mfFinSup [aria-label="Month before"]'); await page.waitForTimeout(200);
  tx = await page.$eval('#mfFinSup', (e) => e.innerText);
  ok('… ‹ goes to the month before', /Nov 2026/.test(tx) && /Old Giver/.test(tx) && /\$25/.test(tx));
  ok('… and the base money she holds', /Base money you’re holding/.test(await page.$eval('#mfHeld', (e) => e.innerText)) && (await page.$$('#mfHeld [data-mfheld]')).length === 1);
  await page.screenshot({ path: OUT + '/from-finance.png', fullPage: true });
  await ctx.close(); mem['fin2:siemreap'] = keep; }
{
  mem.myDebt = { siemreap: { asOf: 'Nov 30, 2026', people: { st2: 75 } } };
  { const { ctx, page } = await open('kanha'); await page.click('nav.bottom [data-tab="profile"]'); await page.waitForSelector('#profPlace, #signInCard'); await page.waitForTimeout(300);
    ok('Profile & settings: no Staff debt card while the part is in beta', !(await page.$('#profDebt'))); await ctx.close(); }
  mem.beta = { open: { staffdebt: { at: 't', by: 'test' } } };
  { const { ctx, page } = await open('kanha'); await page.click('nav.bottom [data-tab="profile"]'); await page.waitForSelector('#profDebt');
    ok('Profile & settings: Staff debt $75, as of its day', /Staff debt: \$75/.test(await page.innerText('#profDebt')) && /As of Nov 30, 2026/.test(await page.innerText('#profDebt')));
    await page.screenshot({ path: OUT + '/profile-debt.png' }); await page.click('#profDebt'); await page.waitForSelector('#mfPage'); await page.waitForTimeout(300); ok('… a tap opens Pay the base', await page.evaluate(() => S.view === 'finance' && S.mfTab === 'base')); await ctx.close(); }
  const { ctx, page } = await open('kanha');
  const first = await page.$eval('#qaBar .qaItem', (e) => e.getAttribute('data-qa')).catch(() => '');
  ok('My Home\'s dashboard has 💰 Finance as its first quick app', first === 'finance' && /Finance/.test(await page.$eval('#qaBar [data-qago="finance"]', (e) => e.innerText)));
  await page.click('#qaBar [data-qago="finance"]'); await page.waitForSelector('#mfPage', { timeout: 8000 });
  let txt = await main(page);
  ok('it opens My finances on the Overview: owed, this month\'s support, the budget, support raising', /My finances/.test(txt) && /Owed to the base\s*\$75/.test(txt) && /Support in/.test(txt) && /\$300/.test(txt) && /Support raising/.test(txt));
  ok('… with Pay the base and the months strip', !!(await page.$('#mfPayNow')) && (await page.$$('#mfStrip [data-mfbar]')).length === 6);
  await page.screenshot({ path: OUT + '/overview.png', fullPage: true });
  ok('no support from the finance office and no advance → neither card shows', !(await page.$('#mfFinSup')) && !(await page.$('#mfHeld')));
  await page.click('[data-mftab="gave"]'); await page.waitForTimeout(300);
  ok('Who gave: the giving partners, not-yet first, with ✓ for what they pledged', /Aunt May/.test(await main(page)) && !!(await page.$('[data-mfgave="pb"]')) && !(await page.$('[data-mfgrow="pc"]')));
  await page.click('[data-mfgave="pb"]'); await page.waitForTimeout(800);
  let k = mem.staff.find((s) => s.id === 'st2').support;
  ok('… a tap on ✓ puts in what they pledged that month ($100 — a year as a twelfth)', k.received[ym].pb === 100 && /\$400/.test(await page.$eval('#mfGot', (e) => e.textContent)));
  await page.fill('[data-mfrcv="pa"]', '250'); await page.press('[data-mfrcv="pa"]', 'Tab'); await page.waitForTimeout(800);
  k = mem.staff.find((s) => s.id === 'st2').support;
  ok('… or a typed amount', k.received[ym].pa === 250);
  await page.click('#mfPrevM'); await page.waitForTimeout(300);
  ok('last month starts empty, and the month can\'t go past this one', /\$0/.test(await page.$eval('#mfGot', (e) => e.textContent)) && !!(await page.$('#mfThisM')));
  await page.click('#mfThisM'); await page.waitForTimeout(200);
  await page.screenshot({ path: OUT + '/gave.png', fullPage: true });
  await page.click('[data-mftab="budget"]'); await page.waitForTimeout(300);
  txt = await main(page);
  ok('Budget: support that came in counts as income, with your own lines', /Support from your partners/.test(txt) && /\$350/.test(txt) && /Food/.test(txt) && /Tutoring/.test(txt));
  const food = k.budget.lines.find((l) => l.name === 'Food').id;
  await page.fill('[data-mfact="' + food + '"]', '200'); await page.press('[data-mfact="' + food + '"]', 'Tab'); await page.waitForTimeout(800);
  k = mem.staff.find((s) => s.id === 'st2').support;
  ok('… typing what was spent saves it, and shows over plan', k.budget.actual[ym][food] === 200 && !!(await page.$('[data-mfact="' + food + '"].over')));
  ok('… and "Left" is what came in less what went out ($350 − $200)', /\$150/.test(await page.$eval('#mfLeft', (e) => e.textContent)));
  await page.click('[data-mfaddline="out"]'); await page.fill('#mfLineName', 'Transport'); await page.fill('#mfLineAmt', '40'); await page.click('#mfLineSave'); await page.waitForTimeout(800);
  ok('… a line can be added', mem.staff.find((s) => s.id === 'st2').support.budget.lines.some((l) => l.name === 'Transport' && l.amount === 40));
  await page.screenshot({ path: OUT + '/budget.png', fullPage: true });
  await page.click('[data-mftab="base"]'); await page.waitForTimeout(300);
  txt = await main(page);
  ok('Pay the base: what is owed by month, the ABA account, the link, the QR and the note', /\$75/.test(txt) && /Over 3 months/.test(txt) && /000 111 222/.test(txt) && /Put your name in the remark/.test(txt) &&
    await page.$eval('#mfAbaLink', (e) => e.href) === 'https://pay.ababank.com/abc123' && !!(await page.$('#mfQrImg')));
  await page.click('#mfPaidOpen'); await page.waitForTimeout(200);
  ok('"I\'ve paid" starts with what is owed', await page.$eval('#mfPaidAmt', (e) => e.value) === '75');
  await page.fill('#mfPaidRef', 'TX 999'); await page.click('#mfPaidSend'); await page.waitForTimeout(900);
  ok('… and sends it to the office, waiting', (mem['basePay:siemreap'].reports || []).some((x) => x.ref === 'TX 999' && !x.done) && /Waiting for the office/.test(await main(page)));
  await page.screenshot({ path: OUT + '/base.png', fullPage: true });
  await page.click('[data-mftab="home"]'); await page.waitForTimeout(400);
  ok('the Overview shows this month\'s numbers from her ministry\'s Scorecard', /My ministry in/.test(await page.$eval('#mfNewsCard', (e) => e.innerText)) && /420/.test(await page.$eval('#mfNewsCard', (e) => e.innerText)));
  await page.click('#mfNewsCard [data-mfgo="news"]'); await page.waitForTimeout(500);
  let nt = await page.$eval('#mfNewsText', (e) => e.value);
  ok('Updates: the Cafe\'s numbers this month, with the change on last month', /Cups Sold/.test(await main(page)) && /▲ 40% vs last month/.test(await main(page)));
  ok('… and an update built from them', /Here is what God did through Cafe in/.test(nt) && /• Cups Sold: 420/.test(nt) && /• Salvations: 3/.test(nt) && /— Kanha/.test(nt), nt.replace(/\n/g, ' | '));
  await page.uncheck('[data-mfpick="Community Service|Cafe|Cups Sold"]');
  await page.fill('#mfNewsStory', 'A student came to Jesus over coffee.'); await page.fill('#mfNewsPray', 'our new barista');
  nt = await page.$eval('#mfNewsText', (e) => e.value);
  ok('… unticking a number takes it out; the story and prayer go in as typed', !/Cups Sold/.test(nt) && /A student came to Jesus over coffee\./.test(nt) && /Please pray for: our new barista/.test(nt));
  ok('… the Telegram link carries the text', decodeURIComponent(await page.$eval('#mfNewsTg', (e) => e.href)).includes('our new barista'));
  await page.click('[data-mfnewslang="km"]'); await page.waitForTimeout(300);
  ok('… in Khmer at a tap', /សួស្តីមិត្តភក្តិ/.test(await page.$eval('#mfNewsText', (e) => e.value)));
  await page.click('[data-mfnewslang="en"]'); await page.waitForTimeout(300);
  await page.click('#mfNewsSave'); await page.waitForTimeout(800);
  ok('… "Keep this update" saves it on her record, and lists it', (mem.staff.find((x) => x.id === 'st2').support.updates || []).some((u) => /our new barista/.test(u.text)) && !!(await page.$('#mfNewsPast')));
  await page.screenshot({ path: OUT + '/news.png', fullPage: true });
  await page.click('[data-mftab="support"]'); await page.waitForTimeout(300);
  ok('the Support tab is the support raising tracker, as it was', !!(await page.$('#supGoal')) && /Grace Church/.test(await main(page)));
  await ctx.close();
}
{
  const { ctx, page } = await open('ben');
  await page.evaluate(() => mfOpen_('base')); await page.waitForSelector('#mfOffice', { timeout: 8000 });
  ok('the finance office sees the payments staff told it about', /Kanha Lim/.test(await page.$eval('#mfOffice', (e) => e.innerText)) && /TX 999/.test(await page.$eval('#mfOffice', (e) => e.innerText)));
  const id = mem['basePay:siemreap'].reports.find((x) => x.ref === 'TX 999').id;
  await page.click('[data-mfmark="' + id + '"]'); await page.waitForTimeout(800);
  ok('… and marks one recorded', !!mem['basePay:siemreap'].reports.find((x) => x.id === id).done);
  await page.click('#mfOfficeOpen'); await page.waitForTimeout(200);
  await page.fill('#mfSetAcct', '000 111 333'); await page.click('#mfSetSave'); await page.waitForTimeout(800);
  ok('… and changes how staff pay', mem['basePay:siemreap'].settings.acct === '000 111 333' && mem['basePay:siemreap'].settings.qr.indexOf('data:image/png') === 0);
  await ctx.close();
}
{
  const { ctx, page } = await open('kanha', { small: true });
  for (const tab of ['home', 'gave', 'budget', 'base', 'support', 'news']) {
    await page.evaluate((tb) => { S.view = 'finance'; S.mfTab = tb; render(); }, tab); await page.waitForTimeout(tab === 'home' ? 900 : 300);
    ok('the ' + tab + ' tab fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 321));
  }
  await ctx.close();
}
{
  const { ctx, page } = await open('kanha', { km: true });
  await page.evaluate(() => mfOpen_('home')); await page.waitForSelector('#mfPage', { timeout: 8000 });
  const txt = await main(page);
  ok('in Khmer the page is Khmer', /ហិរញ្ញវត្ថុ/.test(txt) && !/Owed to the base|Support raising|Who gave/.test(txt), txt.slice(0, 200).replace(/\n/g, ' | '));
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
