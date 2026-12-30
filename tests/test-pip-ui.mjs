/* Performance improvement plans on the page (teams/33-pip.js): a mentor starts one from their mentee's page,
   writes two goals and shares it; the person reads it (the consequence and its end date plainly there),
   acknowledges it and rates a goal; the mentor checks in, extends it and closes it as improved. And the plan
   page fits a 320px phone. Real api.js, fake store; all names made up. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('pip-ui');
const OUT = tmpDir('pip-ui-out');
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
mem['fin2:siemreap'] = { rev: 1, state: { debt: { asOf: '2026-12-29', people: [{ n: 'Kanha Lim', b: [20, 20, 20, 20, 60] }] } } };
mem.beta = { open: { gptodo: { at: '', by: 'x' }, projects: { at: '', by: 'x' }, l10: { at: '', by: 'x' } }, off: {} };
mem.staff = [
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', mentorId: 'st3', mentorStatus: 'approved' }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st4', name: 'Dee Rector', username: 'dee', email: 'r@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' })
];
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

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}




const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, deviceScaleFactor: 1, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], deviceScaleFactor: 1, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { if (a.u) localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html' + (opts.q || ''), { waitUntil: 'load' });
  if (user) await page.waitForSelector('nav.bottom button', { timeout: 15000 }); else await page.waitForSelector('#loginBtn', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', e => e.innerText);
const plan = () => (mem.pips || [])[0];

/* ---------- 1. the mentor starts one ---------- */
{
  const { ctx, page } = await open('dara', { q: '?view=mentor' });
  await page.waitForSelector('[data-mentee="st2"]', { timeout: 10000 });
  await page.click('[data-mentee="st2"]');
  await page.waitForSelector('#pipMentee', { timeout: 10000 });
  const st = () => page.$eval('#pipMentee', e => e.dataset.pcst), shot = (pg, n, sel) => process.env.PIP_SHOTS && pg.$(sel).then(e => e.screenshot({ path: process.env.PIP_SHOTS + '/' + n + '.png' }));
  ok('the mentee’s page starts with the mentor’s own notes, not a plan', await st() === 'none' && !(await page.$('#pipStartMentee')));
  await page.click('#pcOpen'); await page.click('[data-pc^="save"]'); await page.waitForTimeout(200); ok('an empty note isn’t saved', !mem.pipCare);
  await page.fill('#pcText', 'Late to the cafe three mornings this week.'); await page.click('[data-pc^="save"]'); await page.waitForSelector('#pcHint');
  ok('a note is kept, and the hint says keep walking', mem.pipCare[0].notes.length === 1 && !(await page.$('#pcHint.big')));
  await page.click('[data-pcsign$="|told"]'); await page.waitForTimeout(500); await page.click('[data-pcsign$="|others"]'); await page.waitForSelector('#pcHint.big', { timeout: 5000 });
  ok('talked and still affecting the team: time to bring it to leadership', /bigger issue/.test(await page.$eval('#pcHint', e => e.innerText))); await shot(page, '1-mentor', '#pipMentee');
  await page.click('[data-pc^="up"]'); await page.waitForFunction(() => document.getElementById('pipMentee').dataset.pcst === 'up', null, { timeout: 5000 });
  ok('brought to leadership', mem.pipCare[0].status === 'up'); await shot(page, '2-waiting', '#pipMentee');
  { const L = await open('dee'), q = L.page;
    await q.click('nav.bottom [data-tab="ministry"]'); await q.waitForTimeout(600); await q.evaluate(() => { S.lwTab = 'board'; render(); }); await q.waitForSelector('.lmHubRow[data-lmfilter="agenda"]', { timeout: 10000 });
    ok('the agenda’s row says someone is waiting', /🔒 2/.test(await q.$eval('.lmHubRow[data-lmfilter="agenda"]', e => e.innerText))); await q.click('.lmHubRow[data-lmfilter="agenda"]');
    await q.waitForSelector('#pcAgenda [data-pcrow]', { timeout: 10000 });
    ok('it is on leadership’s agenda, not as a card on the board', /Kanha Lim/.test(await q.$eval('#pcAgenda', e => e.innerText)) && !/Kanha/.test(JSON.stringify(mem['leadBoard:siemreap'] || {})));
    await q.click('#pcAgenda [data-pc^="open"]'); await q.waitForSelector('[data-pcdec]'); await q.fill('[data-pcdec]', 'Agreed together. Meet every Monday.');
    ok('leadership reads the mentor’s notes', /three mornings/.test(await q.$eval('#pcAgenda', e => e.innerText))); await shot(q, '3-leadership', '#pcAgenda');
    ok('fits the phone', await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await q.click('[data-pcfee="st2"] .pipRow'); await q.fill('#pcFee_st2', 'Pays a little each month.'); await shot(q, '3b-fees', '#pcFees');
    ok('someone over 90 days late on staff fees is there too', /Owes \$140 · \$60 is over 90 days late/.test(await q.$eval('#pcFees', e => e.innerText)));
    await q.click('[data-pc^="fee|"]'); await q.waitForFunction(() => !document.querySelector('[data-pcfee]'), null, { timeout: 5000 }); ok('talked about, and put away', mem['debtTalk:siemreap'].st2.note === 'Pays a little each month.');
    await q.click('[data-pc^="plan|"]'); await q.waitForFunction(() => !document.querySelector('[data-pcrow]'), null, { timeout: 5000 });
    ok('decided: an improvement plan', mem.pipCare[0].status === 'plan' && mem.pipCare[0].decision.by === 'st4'); await L.ctx.close();
  }
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => S.me && !S.bootStale && S.pipGlance, null, { timeout: 15000 }); await page.waitForTimeout(500);
  ok('the mentor’s bell says so', await page.evaluate(() => notifItems_().some(i => /agreed to an improvement plan for Kanha/.test(i.text))));
  await page.evaluate(() => { S.view = 'mentor'; S.mentee = null; render(); }); await page.click('[data-mentee="st2"]'); await page.waitForSelector('#pipStartMentee', { timeout: 10000 });
  ok('now the mentor can write the plan, with what leadership said', /every Monday/.test(await page.$eval('#pipMentee', e => e.innerText))); await shot(page, '4-agreed', '#pipMentee');
  await page.click('#pipStartMentee'); await page.waitForSelector('#pipForm');
  await page.fill('#pipConcern', 'Late to the cafe most mornings, and the team carries it.');
  await page.fill('[data-pipg="0|text"]', 'On time for every shift');
  await page.fill('[data-pipg="0|measure"]', 'Five of five shifts a week');
  await page.click('#pipAddGoal'); await page.waitForTimeout(150);
  ok('adding a goal keeps what was typed', await page.$eval('#pipConcern', e => e.value).then(v => /most mornings/.test(v)) && await page.$eval('[data-pipg="0|text"]', e => e.value) === 'On time for every shift');
  await page.fill('[data-pipg="1|text"]', 'Tell the leader early when you can’t come');
  await page.fill('[data-pipg="1|support"]', 'A weekly call on Mondays');
  await page.click('[data-pipdays="30"]'); await page.waitForTimeout(150);
  await page.click('#pipSave'); await page.waitForSelector('#pipTop', { timeout: 10000 });
  ok('saved as a draft with two goals', plan() && plan().status === 'draft' && plan().goals.length === 2 && plan().by === 'st3');
  ok('… only the leaders can see the draft, says the page', !!(await page.$('#pipDraftNote')));
  ok('the consequence is plain, with the end date', /go home/.test(await page.$eval('#pipConseq', e => e.innerText)));
  await page.click('#pipShare'); await page.waitForTimeout(800);
  ok('shared with Kanha', plan().status === 'active' && /Active/.test(await main(page)));
  await ctx.close();
}

/* ---------- 2. the person reads, acknowledges, rates ---------- */
{
  const { ctx, page } = await open('kanha', { q: '?view=mentor' });
  await page.waitForSelector('#pipMineTop', { timeout: 10000 });
  ok('Mentorship leads with “Your improvement plan”', /Please read it/.test(await page.$eval('#pipMineTop', e => e.innerText)));
  ok('the bell has it too', await page.evaluate(() => notifItems_().some(i => /waiting for you to read it/.test(i.text))));
  await page.click('#pipMineTop [data-gopip]'); await page.waitForSelector('#pipTop', { timeout: 10000 });
  const txt = await main(page);
  ok('they see the concern, both goals and what happens if nothing changes', /most mornings/.test(txt) && /On time for every shift/.test(txt) && /Tell the leader early/.test(txt) && /go home/.test(await page.$eval('#pipConseq', e => e.innerText)));
  ok('… and no leader buttons', !(await page.$('#pipEdit')) && !(await page.$('#pipCkOpen')) && !(await page.$('[data-pipclose]')));
  await page.fill('#pipAckNote', 'I understand. I want to stay.');
  await page.click('#pipAckBtn'); await page.waitForTimeout(300); ok('it can’t be signed without a name', !plan().ack);
  await page.fill('#pipAckName', 'Kanha Lim'); if (process.env.PIP_SHOTS) await (await page.$('#pipAck')).screenshot({ path: process.env.PIP_SHOTS + '/5-sign.png' });
  await page.click('#pipAckBtn'); await page.waitForTimeout(800); ok('signed with their name', plan().ack.name === 'Kanha Lim' && /Signed/.test(await page.$eval('#pipAck', e => e.innerText)));
  ok('they acknowledge it', plan().ack && plan().ack.note === 'I understand. I want to stay.' && /read and understood/.test(await page.$eval('#pipAck', e => e.innerText)));
  const g1 = plan().goals[0].id;
  await page.click('[data-pipself="' + g1 + '|progress"]'); await page.waitForTimeout(150);
  await page.fill('[data-pipselfnote="' + g1 + '"]', 'Better this week');
  await page.click('[data-pipselfsave="' + g1 + '"]'); await page.waitForTimeout(800);
  ok('they rate a goal themselves', plan().self[g1] && plan().self[g1].rating === 'progress' && plan().self[g1].note === 'Better this week');
  await ctx.close();
}

/* ---------- 3. the mentor checks in, extends, closes ---------- */
{
  const id = plan().id, g1 = plan().goals[0].id;
  const { ctx, page } = await open('dara', { q: '?view=pip&pip=' + id });
  await page.waitForSelector('#pipTop', { timeout: 10000 });
  ok('the mentor sees Kanha’s own rating beside the goal', /Better this week/.test(await main(page)));
  await page.click('#pipCkOpen'); await page.waitForSelector('#pipCkForm');
  await page.fill('#pipCkNotes', 'Two lates this week.');
  await page.click('[data-pipck="' + g1 + '|met"]'); await page.waitForTimeout(150);
  ok('picking a rating keeps the notes', await page.$eval('#pipCkNotes', e => e.value) === 'Two lates this week.');
  await page.click('#pipCkSave'); await page.waitForTimeout(800);
  ok('a check-in is saved, with Kanha’s own ratings kept beside it', plan().checkins.length === 1 && plan().checkins[0].ratings[g1] === 'met' && plan().checkins[0].selfSnapshot[g1].rating === 'progress' && !!(await page.$('#pipCks')));
  await page.click('[data-pipclose="extended"]'); await page.waitForSelector('#pipNewEnd');
  const newEnd = await page.$eval('#pipNewEnd', e => e.value);
  await page.fill('#pipCloseNote', 'Real progress — four more weeks.');
  await page.click('#pipCloseGo'); await page.waitForTimeout(800);
  ok('extended to a later end, still open', plan().status === 'extended' && plan().end === newEnd && /Extended/.test(await main(page)));
  await page.click('[data-pipclose="improved"]'); await page.waitForTimeout(150);
  await page.click('#pipCloseGo'); await page.waitForTimeout(800);
  ok('closed as improved', plan().status === 'improved' && !!(await page.$('#pipOutcome')) && !(await page.$('#pipCkOpen')));
  await ctx.close();
}

/* ---------- 4. a 320px phone ---------- */
{
  const id = plan().id;
  const { ctx, page } = await open('kanha', { q: '?view=pip&pip=' + id, small: true });
  await page.waitForSelector('#pipTop', { timeout: 10000 });
  await page.screenshot({ path: OUT + '/pip-320.png', fullPage: true });
  ok('the plan page fits 320px with no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await browser.close(); srv.close();
process.exit(fail ? 1 : 0);
