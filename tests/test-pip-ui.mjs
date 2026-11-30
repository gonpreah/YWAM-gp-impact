/* Performance improvement plans on the page (teams/32-pip.js): a mentor starts one from their mentee's page,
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
mem.staff = [
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', mentorId: 'st3', mentorStatus: 'approved' }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' })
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
  ok('the mentee’s page has an improvement-plan card with a kind word and Start', /For when things aren’t improving/.test(await page.$eval('#pipMentee', e => e.innerText)) && !!(await page.$('#pipStartMentee')));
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
  await page.click('#pipAckBtn'); await page.waitForTimeout(800);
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
