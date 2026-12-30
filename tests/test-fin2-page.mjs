/* The finance tool in Impact (public/finance.html, built from docs/drafts/finance-redesign.html), in the
   browser against the real api.js:
     - public/finance.html is exactly what scripts/build-finance-page.mjs builds from the draft;
     - it opens from the server (fin2Get) for the Finances office: no draft bar, no sample amounts or
       names, inside My Ministry (?embed=1) no tab row of its own;
     - what is entered is saved to the server (fin2Save) and is there again on reopening;
     - a save made from an older copy (someone else saved first) shows the newer copy and says so;
     - Campus Leadership opens it read-only: the Dashboard, no Input;
     - the demo's "Copy my entries" text brings everything in, and Undo puts back what was there;
     - nobody signed in, or someone not allowed, gets a plain message.
   All names and figures are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}
let built = true; try { execFileSync('node', [REPO + '/scripts/build-finance-page.mjs', '--check'], { stdio: 'pipe' }); } catch (e) { built = false; }
ok('public/finance.html is up to date with the draft', built);

const TMP = tmpDir('fin2-page');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', pinSalt: o.id, pinHash: H('1234', o.id) }, o);
mem.staff = [
  mk({ id: 'f1', name: 'Bopha Keo', username: 'bopha', dept: 'Skills Training', ministry: 'Finances' }),
  mk({ id: 'l1', name: 'Mark Hill', username: 'mark', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'c1', name: 'Dara Sok', username: 'dara', dept: 'Community Service', ministry: 'Cafe' })
];

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const sent = [];
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const body = JSON.parse(b || '{}'); sent.push(body.fn);
    const r = await api.default({ method: 'POST', json: async () => body, headers: new Map() }, {});
    res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return;
  }
  let u = req.url.split('?')[0];
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(r => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, q) {
  const ctx = await browser.newContext({ viewport: { width: 400, height: 860 } });
  if (user) await ctx.addInitScript((u) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); }, user);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '/finance.html' + (q || ''), { waitUntil: 'load' });
  await page.waitForTimeout(900);
  return { ctx, page };
}
const doc = () => mem['fin2:siemreap'] || {};

/* 1. the office opens it */
let { ctx, page } = await open('bopha', '?embed=1&view=input');
ok('it loads from the server (fin2Get)', sent.indexOf('fin2Get') > -1);
ok('no draft bar, no header of its own, no tab row inside My Ministry', await page.evaluate(() => getComputedStyle(document.querySelector('.draftBar')).display === 'none' && getComputedStyle(document.querySelector('nav.tabs')).display === 'none'));
ok('it opens on Input (?view=input)', await page.evaluate(() => S.tab === 'input') && !!(await page.$('#inBalances')));
ok('with no A/R Ageing report yet, no “Invalid Date” anywhere', !/Invalid Date/.test(await page.evaluate(() => { S.tab = 'dash'; render(); return document.body.innerText; })));
await page.evaluate(() => { S.tab = 'input'; render(); });
ok('no sample amounts or names', await page.evaluate(() => ALLOC.every(g => g.items.every(it => it[1] === 0)) && DEBT.people.length === 0 && !/Sample Person/.test(document.body.innerText)));
ok('the office can bring in the demo’s entries', !!(await page.$('#inImport')));

/* 2. saving */
await page.click('#inBalances summary'); await page.fill('#inB_aba', '50000'); await page.fill('#inB_us', '20000'); await page.fill('#inB_cash', '1671.15'); await page.click('#inBalSave');
await page.waitForTimeout(1500);
ok('what is entered is saved to the server', doc().rev === 1 && doc().state && doc().state.bal.length === 1 && doc().state.bal[0].aba === 50000, JSON.stringify(doc()).slice(0, 80));
ok('it says it is saved', /Saved/.test(await page.$eval('#finSave', e => e.textContent)));
await ctx.close();
({ ctx, page } = await open('bopha', '?embed=1&view=input'));
ok('opened again, it is there', await page.evaluate(() => BAL_DAYS.length === 1 && BAL_DAYS[0].cash === 1671.15));

/* 3. someone else saved first */
const d = doc(); d.rev = 5; d.state.bal[0].cash = 999; mem['fin2:siemreap'] = d;
if (!(await page.evaluate(() => document.getElementById('inBalances').open))) await page.click('#inBalances summary');
await page.fill('#inB_aba', '50000'); await page.fill('#inB_us', '20000'); await page.fill('#inB_cash', '1700'); await page.click('#inBalSave'); await page.waitForTimeout(1500);
ok('a save from an older copy is refused and the newer copy is shown', await page.evaluate(() => BAL_DAYS[0].cash === 999) && doc().rev === 5);
ok('… and it says so', /Someone else saved first/.test(await page.evaluate(() => document.body.innerText)));

/* 4. the demo's entries */
const demo = { gpFinDemo: 1, state: { bal: [{ asOf: '2026-11-16', aba: 1, us: 2, cash: 3, at: 1 }], incomes: [], expenses: [] } };
await page.click('#inImport summary'); await page.fill('#impText', 'not it'); await page.click('#impGo');
ok('text that isn’t the demo’s is refused', /isn’t the text the demo copies/.test(await page.$eval('#inImport', e => e.innerText)));
/* 4a. adding only what's new (26 Nov 2026): nothing twice */
const inc = (id, date, amt) => ({ id, at: 1, date, amt, type: 'Staff contributions', who: '', memo: 'm', bank: 'acct|aba', split: [{ f: 'adm|Office/General', amt }] });
const day0 = await page.evaluate(() => BAL_DAYS[0].asOf), dayNew = day0 === '2026-11-18' ? '2026-11-17' : '2026-11-18';
const more = { gpFinDemo: 1, state: { bal: [{ asOf: day0, aba: 1, us: 2, cash: 3, at: 1 }, { asOf: dayNew, aba: 7, us: 8, cash: 9, at: 1 }], incomes: [inc('dA', '2026-11-10', 25), inc('dB', '2026-11-11', 30)], expenses: [] } };
await page.fill('#impText', JSON.stringify(more)); await page.click('#impCheck');
const plan = await page.$eval('#impPlan', e => e.innerText);
ok('Check what’s new lists what Impact doesn’t have', /2 new entries/.test(plan) && /1 balances day/.test(plan) && /differ — Impact’s are kept/.test(plan), plan.replace(/\n/g, ' | '));
await page.click('#impAdd'); await page.waitForTimeout(1500);
ok('Add brings in only the new, and saves', await page.evaluate(() => INCOMES.length === 2 && BAL_DAYS.length === 2 && BAL_DAYS.some(r => r.cash === 999)) && doc().state.incomes.length === 2);
const rev0 = doc().rev;
await page.click('#inImport summary').catch(() => {}); if (!(await page.evaluate(() => document.getElementById('inImport').open))) await page.click('#inImport summary');
await page.fill('#impText', JSON.stringify(more)); await page.click('#impCheck');
ok('the same paste again adds nothing — no double entries', /Nothing new/.test(await page.$eval('#impPlan', e => e.innerText)) && await page.evaluate(() => INCOMES.length === 2));
await page.click('#impCancel');
/* 4b. replace everything, still there behind a second tap */
await page.fill('#impText', JSON.stringify(demo)); await page.click('#impGo');
ok('with entries already here, it asks first', /replaces everything/.test(await page.$eval('#impGo', e => e.textContent)));
await page.click('#impGo'); await page.waitForTimeout(1500);
ok('the demo’s entries are brought in and saved', await page.evaluate(() => BAL_DAYS.length === 1 && BAL_DAYS[0].aba === 1) && doc().rev === rev0 + 1 && doc().state.bal[0].aba === 1);
await page.click('#undoLast'); await page.click('#undoLast'); await page.waitForTimeout(800); await page.click('#undoLast'); await page.click('#undoLast'); await page.waitForTimeout(1500);
ok('Undo puts back what was there', await page.evaluate(() => BAL_DAYS[0].cash === 999) && doc().state.bal[0].cash === 999);
/* an allocation can go below zero — even approved — and the report says how much is over */
await page.evaluate(() => { S.inAl = {}; S.inAl[ALLOC[2].id + '|0'] = '-250'; (S.foldOpen = S.foldOpen || {}).alloc = true; render(); document.getElementById('inAlSave').click(); });
ok('a negative allocation saves', await page.evaluate(() => !S.inAlErr && ALLOC[2].items[0][1] === -250));
await page.click('#pubDay'); if (await page.$('#pubDay.warn')) await page.click('#pubDay');
await page.evaluate(() => { S.tab = 'dash'; S.dashMode = 'approved'; render(); });
ok('the approved report warns how much is over budget', /\$250\.00 over budget/.test(await page.$eval('#alOver', e => e.innerText).catch(() => '')));
/* the bulk import: changing one line's category changes only that line, then asks (7 Dec 2026) */
const bkSetup = () => page.evaluate(() => { const t = EXP_TYPES[0], f0 = fundList_()[0].k;
  S.tab = 'input'; S.bulk = { file: 'x.csv', rows: [0, 1, 2, 3].map(i => ({ date: '2026-12-0' + (i + 1), amt: 10 + i, desc: 'Line ' + i, kind: 'exp', type: t, fund: f0, cls: i < 3 ? 'Office' : 'Kitchen', bank: 'acct|aba', ok: true })) };
  S.bulkEdit = 0; S.bulkEditKey = bulkGroupKey_(S.bulk.rows[0]); S.bulkSame = null; (S.foldOpen = S.foldOpen || {}).bulk = true; render();
  return fundList_().map(f => f.k).filter(k => k !== f0)[0]; });
const bkFunds = () => page.evaluate(() => S.bulk.rows.map(r => r.fund));
let bkTo = await bkSetup(); await page.selectOption('[data-bulkf="0|fund"]', bkTo);
let bf = await bkFunds(); ok('a new category moves only that line', bf[0] === bkTo && bf.slice(1).every(f => f !== bkTo), JSON.stringify(bf));
await page.click('[data-bulkdone="0"]');
ok('Done asks: the group, the class, pick some, or just this one', !!(await page.$('#bulkSameAll')) && !!(await page.$('#bulkSameCls')) && !!(await page.$('#bulkSamePickOn')) && !!(await page.$('#bulkSameNo')));
await page.click('#bulkSameNo'); bf = await bkFunds(); ok('Just this one leaves the others', bf.slice(1).every(f => f !== bkTo));
bkTo = await bkSetup(); await page.selectOption('[data-bulkf="0|fund"]', bkTo); await page.click('[data-bulkdone="0"]');
await page.click('#bulkSamePickOn'); await page.check('[data-bulksamepick="2"]'); await page.click('#bulkSamePicked');
bf = await bkFunds(); ok('Pick which ones changes only the ticked', bf[2] === bkTo && bf[1] !== bkTo && bf[3] !== bkTo, JSON.stringify(bf));
bkTo = await bkSetup(); await page.selectOption('[data-bulkf="0|fund"]', bkTo); await page.click('[data-bulkdone="0"]'); await page.click('#bulkSameCls');
bf = await bkFunds(); ok('the class button changes that class only', bf[1] === bkTo && bf[2] === bkTo && bf[3] !== bkTo, JSON.stringify(bf));
await page.evaluate(() => { S.bulk = null; S.bulkEdit = null; S.bulkSame = null; render(); });
/* two kinds of advance (11 Dec 2026): cash handed over, or sent to a joint ABA */
await page.evaluate(() => { S.tab = 'input'; S.adv = null; (S.foldOpen = S.foldOpen || {}).adv = true; render(); });
ok('Give an advance starts on Cash advance', await page.$eval('[data-advkind="cash"]', b => b.classList.contains('on')) && !(await page.$('#advTo')));
await page.click('[data-advkind="aba"]');
const kfund = await page.evaluate(() => (fundList_().filter(f => f.k === 'adm|Kitchen')[0] || fundList_()[0]).k);
await page.fill('#advWho', 'Cora Cook'); await page.fill('#advAmt', '300'); await page.selectOption('#advFund', kfund); await page.click('[data-advbud="yes"]');
await page.click('#advSave');
ok('an ABA advance needs its joint ABA', /which joint ABA/.test(await page.$eval('#inAdv', e => e.innerText)));
await page.fill('#advTo', 'Kitchen joint ABA'); await page.click('#advSave'); await page.waitForTimeout(1500);
ok('the ABA advance is saved with its kind and joint ABA', await page.evaluate(() => ADVANCES[0].kind === 'aba' && ADVANCES[0].to === 'Kitchen joint ABA') && doc().state.advances.some(a => a.kind === 'aba' && a.to === 'Kitchen joint ABA'));
await page.click('[data-advkind="cash"]'); await page.fill('#advWho', 'Dee'); await page.fill('#advAmt', '40'); await page.selectOption('#advFund', kfund); await page.click('[data-advbud="no"]'); await page.click('#advSave'); await page.waitForTimeout(600);
ok('a cash advance is saved as cash', await page.evaluate(() => ADVANCES[0].kind === 'cash' && ADVANCES[0].to === ''));
const outTxt = await page.$eval('#inAdv', e => e.innerText);
ok('Out now shows them apart: Cash advances, ABA advances', !!(await page.$('[data-advgroup="cash"]')) && !!(await page.$('[data-advgroup="aba"]')) && /ABA advance · Kitchen joint ABA/.test(outTxt), outTxt.slice(0, 200));
ok('a joint ABA used before is offered again', await page.evaluate(() => { advForm_().kind = 'aba'; render(); return !!document.querySelector('[data-advto="Kitchen joint ABA"]'); }));
/* Other attachments (Dec 2026): any other report added on Input, shown at the very bottom of the Dashboard */
await page.evaluate(() => { S.tab = 'input'; render(); });
ok('Input ends with Other attachments', await page.evaluate(() => { const c = [...document.querySelectorAll('#pane .inCard')]; return c.length && c[c.length - 1].id === 'inAtt' && /Other attachments/.test(c[c.length - 1].innerText); }));
await page.click('#inAtt summary'); await page.fill('#attTitle', 'Audit letter'); await page.fill('#attNote', 'From the auditor');
ok('a redraw while a file is being chosen doesn’t lose the box it goes to', await page.evaluate(() => { const a = document.getElementById('attFile'); render(); return document.getElementById('attFile') === a; }));
await page.setInputFiles('#attFile', { name: 'audit.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 made up') });
for (let i = 0; i < 40 && !(((mem['fin2att:siemreap'] || {}).list || []).length && /Audit letter/.test(await page.$eval('#inAtt', e => e.innerText))); i++) await page.waitForTimeout(500);
ok('a PDF is added and listed', /Audit letter/.test(await page.$eval('#inAtt', e => e.innerText)) && (mem['fin2att:siemreap'] || {}).list && mem['fin2att:siemreap'].list.length === 1, await page.evaluate(() => JSON.stringify([S.foldOpen, S.attBusy, S.tab, ATT.length, document.getElementById('inAtt').textContent.slice(-300)])));
ok('… kept apart from the finance document', !JSON.stringify(doc().state || {}).includes('Audit letter'));
await page.setInputFiles('#attFile', { name: 'tool.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') });
await page.waitForTimeout(500);
ok('a program is turned away', mem['fin2att:siemreap'].list.length === 1);
await page.evaluate(() => { S.tab = 'dash'; render(); });
ok('the office sees it at the very bottom of the Dashboard', await page.evaluate(() => { const secs = [...document.querySelectorAll('#pane section.sec')]; return secs.length && secs[secs.length - 1].id === 'dashAtt'; }));
await ctx.close();
({ ctx, page } = await open('mark', ''));
ok('Campus Leadership sees Other attachments at the bottom of the Dashboard', /Audit letter/.test(await page.$eval('#dashAtt', e => e.innerText).catch(() => '')) && !(await page.$('#dashAtt [data-attdel]')));
await page.click('#dashAtt [data-attopen]'); await page.waitForTimeout(800);
ok('… and opens it', !!(await page.$('#attOpenLink')) && !!(await page.$('#attDown')));
await ctx.close();


/* 5. leadership: read-only */
({ ctx, page } = await open('mark', ''));
ok('Campus Leadership opens the Dashboard, with no Input', await page.evaluate(() => S.tab === 'dash' && document.body.classList.contains('ro') && getComputedStyle(document.querySelector('.tab[data-tab="input"]')).display === 'none'));
ok('… and sees the office’s figures', /1,000|999/.test(await page.evaluate(() => document.getElementById('pane').innerText)) || await page.evaluate(() => BAL_DAYS.length === 1));
ok('… no Tasks or OKRs of its own (the app has them)', await page.evaluate(() => getComputedStyle(document.querySelector('.tab[data-tab="tasks"]')).display === 'none'));
await ctx.close();

/* 6. not allowed, not signed in */
({ ctx, page } = await open('dara', ''));
ok('someone else is told who can open it', /Only the Finances office, Campus Leadership and the Advisory Board/.test(await page.evaluate(() => document.body.innerText)));
await ctx.close();
({ ctx, page } = await open('', ''));
ok('nobody signed in is sent to sign in', /Sign in to the YWAM GP app first/.test(await page.evaluate(() => document.body.innerText)));
await ctx.close();

ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
