/* GPDTS → Finances → 💳 Advances in the browser (Dec 2026). The Finance office's advances to the DTS team
   (fund 'min|DTS'): an open $500 advance with $400 logged — one spend with no receipt — and a settled $200
   one. The team ticks a receipt (saved at once), logs a spend (Spent and Left over follow), the "Enter money"
   block is gone while Advances is open, the by-line bars, the settled fold read-only, and the Dashboard's line.
   ADV_SHOTS=<folder> saves pictures. */
import { PUBLIC, CHROMIUM, mmGo } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}
const SHOTS = process.env.ADV_SHOTS || '';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, res) => {
  let p = q.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(PUBLIC, p); if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const PORT = 4547;
await new Promise(res => srv.listen(PORT, res));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const day = n => ymd(new Date(Date.now() + n * 86400000));
const TODAY = day(0);

const ME = { id: 'st_dee', name: 'Dee Teesse', username: 'dee', campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', role: '', photo: '', mentorId: '', isAdmin: false, portal: true, ministries: [] };
const DB = { schools: [{ id: 'sc1', year: Number(TODAY.slice(0, 4)), name: 'January DTS', from: day(-40), to: day(120) }], events: [], resp: [], resources: [], teams: [], policy: '', policyIsDefault: true };
const STUDS = [{ id: 'c_ar', name: 'Arno Here', column: 'arrived', audience: 'international', country: 'Germany', feeCat: 'A', applied: day(-60), arrived: day(-40), graduated: '', potentialStaff: '', schoolId: 'sc1', portal: {}, profile: {} }];
const BUDGETS = { sc1: { students: 10, staff: 4, income: [], lines: [
  { id: 'bl_snack', group: 'students', code: '', name: 'Lecture snacks', each: 22.5, per: 'student', count: 0 },
  { id: 'bl_print', group: 'materials', code: '', name: 'Printing and copies', each: 7, per: 'student', count: 0 },
  { id: 'bl_hon', group: 'honoraria', code: '', name: 'Outside speaker honorarium', each: 200, per: '', count: 4 }] } };
let FIN = [];
let ADV = [
  { id: 'v_open', who: 'Sinin', date: day(-9), amt: 500, memo: 'Snacks, printing and the week 3 speaker', bank: 'acct|cash', budgeted: '', settled: null,
    dts: { schoolId: 'sc1', converted: false, spends: [
      { id: 's1', date: day(-8), amount: 120, memo: 'Snacks for week 2', lineId: 'bl_snack', category: 'food', hasReceipt: true },
      { id: 's2', date: day(-6), amount: 80, memo: 'Handbook copies', lineId: 'bl_print', category: 'supplies', hasReceipt: false },
      { id: 's3', date: day(-3), amount: 200, memo: 'Week 3 speaker', lineId: 'bl_hon', category: 'honorarium', hasReceipt: true }] } },
  { id: 'v_old', who: 'Dee Teesse', date: day(-35), amt: 200, memo: 'Welcome day', bank: 'acct|aba', budgeted: '', settled: { date: day(-20), spent: 180, returned: 20, note: '' },
    dts: { schoolId: 'sc1', converted: true, spends: [
      { id: 'o1', date: day(-34), amount: 130, memo: 'Welcome baskets', lineId: '', category: 'food', hasReceipt: true, expenseId: 'dfx1' },
      { id: 'o2', date: day(-33), amount: 50, memo: 'Tuk-tuk from the airport', lineId: '', category: 'transport', hasReceipt: true, expenseId: 'dfx2' }] } }];
const saves = [];
const board = () => ({ ok: true, campus: 'siemreap', ministry: 'GPDTS', today: TODAY, portal: true,
  counts: { lead: { khmer: 0, international: 0 }, contacted: { khmer: 0, international: 0 }, applied: { khmer: 0, international: 0 }, accepted: { khmer: 0, international: 0 }, arrived: { khmer: 0, international: 1 }, graduated: { khmer: 0, international: 0 } },
  due: [], dueMore: 0, school: [], lectures: [], outreaches: [], past: {}, year: Number(TODAY.slice(0, 4)), db: DB, students: STUDS, fees: { A: 2000, B: 1500, C: 620 },
  fin: FIN, finBudgets: BUDGETS, finAdvances: ADV, data: { ok: true, campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', entries: {}, prev: {}, daily: {} } });

const b = await chromium.launch({ executablePath: CHROMIUM });
const errs = [];
const p = await b.newPage({ viewport: { width: 400, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
p.on('pageerror', e => errs.push(String(e)));
let slow = false;
await p.route('**/.netlify/functions/api', async r => {
  const q = JSON.parse(r.request().postData() || '{}');
  let o = { ok: true };
  if (q.fn === 'getMyBoot') o = { ok: true, staff: ME, profile: {}, roster: [ME], logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [],
    ministry: { ok: true, campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', entries: {}, prev: {}, daily: {} },
    trips: { ok: true, trips: [], totals: {}, ptoCap: 30 }, tripRequests: [], oneOnOnes: [], base: { leader: false, entries: { siemreap: {} }, okrs: [], survey: [], roster: [] } };
  else if (q.fn === 'dtsBoard') o = board();
  else if (q.fn === 'dtsAdvSpendsSave') {
    const [id, pp] = q.args.slice(2); saves.push([id, JSON.parse(JSON.stringify(pp))]);
    ADV = ADV.map(a => a.id === id ? { ...a, dts: { schoolId: pp.schoolId, converted: false, spends: pp.spends.map((e, i) => ({ ...e, id: e.id || 'sn' + i })) } } : a);
    o = { ok: true, advances: ADV };
  } else if (/^getMy/.test(q.fn)) o = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
  if (slow) await new Promise(res => setTimeout(res, 300));
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
});
await p.addInitScript(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'dee', pin: '1234' })));
await p.goto(`http://localhost:${PORT}/teams.html`); await p.waitForSelector('nav.bottom button', { timeout: 15000 });
await p.waitForTimeout(500);
await p.click('nav.bottom [data-tab="ministry"]'); await p.waitForTimeout(700);
const shot = async (name, sel) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); if (sel) await (await p.$(sel)).screenshot({ path: path.join(SHOTS, name) }); else { await p.addStyleTag({ content: 'nav.bottom{display:none!important}' }); await p.screenshot({ path: path.join(SHOTS, name), fullPage: true }); } };

ok('the Dashboard’s finance card has one line for what is out on advance', /\$500 out on advance from the Finance office · \$400 spent · \$100 left over/.test(await p.$eval('#dtsFinAdvLine', e => e.textContent)), await p.$eval('#dtsFinDash', e => e.innerText.replace(/\n/g, ' / ')));
await mmGo(p, 'dtsfin'); await p.waitForTimeout(300);
ok('Advances is a chip after Budget: Overview · Budget · Advances · Students', JSON.stringify(await p.$$eval('.dtsFinLook [data-dtsfinsec]', b => b.map(x => x.getAttribute('data-dtsfinsec')))) === '["overview","budget","advances","students"]');
await p.click('[data-dtsfinsec="advances"]'); await p.waitForTimeout(300);
ok('"Enter money" is gone while Advances is open', !(await p.$('.dtsFinEnter')) && !/Enter money/.test(await p.$eval('#dtsFinSecs', e => e.textContent)));
const tiles = await p.$eval('#dtsAdvTiles', e => e.innerText.replace(/\n/g, ' '));
ok('the tiles: Advanced $500 (1 out now), Spent $400, Left over $100', /Advanced \$500 1 out now/.test(tiles) && /Spent \$400/.test(tiles) && /Left over \$100/.test(tiles), tiles);
const card = await p.$eval('[data-dtsadv="v_open"]', e => e.innerText.replace(/\n/g, ' / '));
ok('one card for the open advance: who, given, days out, the memo', /\$500 cash advance/.test(card) && /Sinin · given .* · 9 days out/.test(card) && /“Snacks, printing and the week 3 speaker”/.test(card), card);
ok('three boxes: Advanced | Spent | Left over (green)', /Advanced \/ \$500 \/ Spent \/ \$400 \/ Left over \/ \$100/.test(card) && !!(await p.$('[data-dtsadv="v_open"] .dtsAdvSum .left')));
ok('a meter, and the spends with their budget line', !!(await p.$('#dtsAdvMeter_v_open')) && (await p.$$('[data-dtsadv="v_open"] [data-dtsadvrow]')).length === 3 && /Lecture snacks/.test(card));
ok('the spend with no receipt has an orange outline and a line under the table', !!(await p.$('[data-dtsadvrow="v_open|s2"] .dtsAdvRc.none')) && /One spend still needs a receipt — tick its box when you have it\./.test(card));
ok('the hint says to bring the receipts and the $100 left over', /Bring the receipts and the \$100 left over to the Finance office/.test(card));
const by = await p.$eval('#dtsAdvByLine', e => e.innerText.replace(/\n/g, ' / '));
ok('Spent from advances, by budget line — counted as spent at once', /Outside speaker honorarium/.test(by) && /Lecture snacks/.test(by) && /Counted as spent in Expenses and the Budget as soon as it is logged\./.test(by), by);
ok('Settled (1) folded at the bottom', /Settled \(1\)/.test(await p.$eval('#dtsAdvSettled', e => e.textContent)) && !(await p.$eval('#dtsAdvSettled', e => e.open)));
await shot('1-advances.png');

/* tick the missing receipt: saved at once */
await p.click('[data-dtsadvrc="v_open|s2"]'); await p.waitForTimeout(400);
ok('ticking a receipt saves the whole list straight away', saves.length === 1 && saves[0][0] === 'v_open' && saves[0][1].schoolId === 'sc1' && saves[0][1].spends.length === 3 && saves[0][1].spends.find(e => e.id === 's2').hasReceipt === true, JSON.stringify(saves[0]));
ok('… and the orange line goes', !(await p.$('.dtsAdvRcNote')) && !(await p.$('.dtsAdvRc.none')));

/* log a spend */
await p.click('[data-dtsadvadd="v_open"]'); await p.waitForTimeout(250);
ok('＋ Log a spend opens an inline form with the receipt ticked', !!(await p.$('[data-dtsadv="v_open"] #dtsAdvForm')) && (await p.$eval('#dav_receipt', e => e.checked)));
await p.fill('#dav_amount', '60'); await p.fill('#dav_memo', 'Coffee for the speakers');
await p.selectOption('#dav_line', 'bl_snack'); await p.waitForTimeout(250);
ok('picking a budget line fills the category', await p.$eval('[data-davcat="food"]', e => e.classList.contains('on')));
await shot('2-log-a-spend.png', '[data-dtsadv="v_open"]');
await p.click('#dtsAdvSave'); await p.waitForTimeout(400);
ok('Save sends four spends', saves.length === 2 && saves[1][1].spends.length === 4 && saves[1][1].spends[3].amount === 60 && saves[1][1].spends[3].lineId === 'bl_snack');
const t2 = await p.$eval('#dtsAdvTiles', e => e.innerText.replace(/\n/g, ' '));
ok('Spent and Left over follow: $460 spent, $40 left over', /Spent \$460/.test(t2) && /Left over \$40/.test(t2), t2);

/* a logged spend is an expense at once (18 Dec 2026): in Expenses, marked as from the advance */
await p.click('[data-dtsfinsec="overview"]'); await p.waitForTimeout(150);
await p.click('.dtsFinEnter [data-dtsfinsec="expenses"]'); await p.waitForTimeout(250);
const exq = await p.$eval('#dtsFinExpenses', e => e.innerText.replace(/\n/g, ' / '));
ok('the spend just logged is in Expenses, from the advance', /Coffee for the speakers/.test(exq) && /From an advance/.test(exq), exq);
ok('… one row for each spend, "with the advance", not given to the office', (await p.$$('[data-dtsfinadv="v_open"]')).length >= 2 && /With the advance/.test(exq));
await p.click('[data-dtsadvgo^="v_open|"]'); await p.waitForTimeout(250);
ok('tapping one opens it on Advances to change', !!(await p.$('#dtsAdvForm')));
if (await p.$('#dtsAdvCancel')) { await p.click('#dtsAdvCancel'); await p.waitForTimeout(150); }

/* overspend: edit to go over */
await p.click('[data-dtsadvedit="v_open|s3"]'); await p.waitForTimeout(200);
await p.fill('#dav_amount', '300'); await p.click('#dtsAdvSave'); await p.waitForTimeout(400);
const c3 = await p.$eval('[data-dtsadv="v_open"]', e => e.innerText.replace(/\n/g, ' / '));
ok('spent more than the advance: "Over the advance" in red, the tile reads Over', /Over the advance \/ \$60/.test(c3) && !!(await p.$('.dtsAdvSum .over')) && /Over \$60/.test(await p.$eval('#dtsAdvTiles', e => e.innerText.replace(/\n/g, ' '))) && !!(await p.$('#dtsAdvTiles .dtsFinNeg')), c3);
ok('… and the hint says so', /You’ve spent \$60 more than the advance/.test(c3));
await shot('3-over.png', '[data-dtsadv="v_open"]');

/* the settled one, read only */
await p.click('#dtsAdvSettled > summary'); await p.waitForTimeout(150);
await p.click('[data-dtsadvfold="v_old"] > summary'); await p.waitForTimeout(150);
const old = await p.$eval('[data-dtsadvfold="v_old"]', e => e.innerText.replace(/\n/g, ' / '));
ok('a settled advance: settled by the office, what was spent and returned, now in Expenses', /\$200 cash advance · Dee Teesse/.test(old) && /Settled by the office: \$180 spent · \$20 returned/.test(old) && /\$180 logged here is now in Expenses/.test(old), old);
ok('… its spends read only: no tick boxes, no edit', (await p.$$('[data-dtsadvfold="v_old"] [data-dtsadvrc]')).length === 0 && (await p.$$('[data-dtsadvfold="v_old"] [data-dtsadvedit]')).length === 0 && /Welcome baskets/.test(old));
await shot('4-settled.png', '#dtsAdvSettled');

/* the office settles it and adds a new one in the finance tool while the app stays open: coming back to GPDTS shows both, no reload */
const ADV0 = JSON.parse(JSON.stringify(ADV));
ADV = ADV.map(a => a.id === 'v_open' ? { ...a, settled: { date: TODAY, spent: 500, returned: 0 }, dts: { ...a.dts, converted: true } } : a);
ADV.unshift({ id: 'v_new', who: 'Sinin', date: TODAY, amt: 150, memo: 'Week 4 snacks', bank: 'acct|cash', budgeted: '', kind: 'cash', to: '', settled: null, dts: null });
await p.click('nav.bottom [data-tab="week"]'); await p.waitForTimeout(400);
await p.click('nav.bottom [data-tab="ministry"]'); await p.waitForTimeout(700);
await mmGo(p, 'dtsfin'); await p.waitForTimeout(200); await p.click('[data-dtsfinsec="advances"]'); await p.waitForTimeout(250);
ok('back on GPDTS without a reload: the new advance is there', !!(await p.$('[data-dtsadv="v_new"]')), await p.$eval('#dtsAdvTiles', e => e.innerText.replace(/\n/g, ' ')));
ok('… and the one the office settled has moved to Settled (2)', !(await p.$('[data-dtsadv="v_open"]')) && /Settled \(2\)/.test(await p.$eval('#dtsAdvSettled', e => e.textContent)));
ADV = ADV0;

/* once the office settles it: the open card leaves, the Dashboard line too */
ADV = ADV.map(a => a.id === 'v_open' ? { ...a, settled: { date: TODAY, spent: 500, returned: 0 }, dts: { ...a.dts, converted: true } } : a);
FIN.push({ id: 'dfa', schoolId: 'sc1', phase: 'lecture', kind: 'expense', date: day(-8), amount: 120, category: 'food', lineId: 'bl_snack', memo: 'Snacks for week 2', whoName: 'Sinin', hasReceipt: true, toOffice: true, advanceId: 'v_open' });
await mmGo(p, 'dtsdash'); await p.waitForTimeout(200); await p.reload(); await p.waitForSelector('nav.bottom button'); await p.waitForTimeout(400);
await p.click('nav.bottom [data-tab="ministry"]'); await p.waitForTimeout(600);
ok('nothing out: no Dashboard line', !(await p.$('#dtsFinAdvLine')));
await mmGo(p, 'dtsfin'); await p.waitForTimeout(200); await p.click('[data-dtsfinsec="advances"]'); await p.waitForTimeout(250);
ok('no advance out: a plain line, both now under Settled (2)', !!(await p.$('#dtsAdvNone')) && /Settled \(2\)/.test(await p.$eval('#dtsAdvSettled', e => e.textContent)));
await p.click('[data-dtsfinsec="overview"]'); await p.waitForTimeout(150);
await p.click('.dtsFinEnter [data-dtsfinsec="expenses"]'); await p.waitForTimeout(250);
ok('… and its spends are expenses now', /Snacks for week 2/.test(await p.$eval('#dtsFinExpenses', e => e.innerText)));

ok('no script errors', errs.length === 0, errs.join(' | '));
await b.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
