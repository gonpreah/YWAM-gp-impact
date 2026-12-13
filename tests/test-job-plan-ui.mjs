/* Jobs & the year's plan on the page (teams/39-jobs.js): a staff member opens it from the menu, reads the rules and
   the roles that fit them, picks a 1st and 2nd choice for each quarter with EOS's three questions, pioneers in one
   quarter, commits with their name and hands it in; the job descriptions open with the ideal fit; Campus Leadership
   see everyone's plans and who fits where; a teammate doesn't. Fits a 320px phone, and in Khmer. Real api.js, fake
   store; all names made up. */
import vm from 'node:vm';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('jobs-ui');
const OUT = tmpDir('jobs-ui-out');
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
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com',
    personality: { type: 'ESFJ', share: true }, gstrengths: { top: ['welcomer', 'hardworker', 'friendmaker', 'careful', 'goalsetter'], share: true },
    apest: { top: ['e', 's', 'a', 't', 'p'], share: true } }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 'st4', name: 'Vanna Chea', username: 'vanna', email: 'v@e.com', dept: 'Skills Training', ministry: 'Finances',
    personality: { type: 'ISTJ', share: true }, gstrengths: { top: ['careful', 'factfinder', 'valuesdriven', 'orderly', 'dependable'], share: true } }),
  mk({ id: 'st5', name: 'Sopheap Ly', username: 'sopheap', email: 's@e.com' })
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
const row = (id) => (mem.jobPlans || []).find(r => r.staffId === id);
const fits = async (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function pickQ(page, a, b, gwc) {
  await page.selectOption('#jpA', a); await page.waitForTimeout(120);
  if (b) { await page.selectOption('#jpB', b); await page.waitForTimeout(120); }
  for (const k of ['get', 'want', 'cap']) if (gwc && gwc[k]) { await page.click('[data-jpgwc="' + k + '|' + gwc[k] + '"]'); await page.waitForTimeout(80); }
}

/* ---------- 1. a staff member makes their plan ---------- */
{
  const { ctx, page } = await open('kanha');
  await page.click('#menuBtn'); await page.waitForSelector('[data-menu-item="jobs"]', { state: 'attached' });
  await page.$eval('[data-menu-item="jobs"]', (b) => b.click()); await page.waitForSelector('#jobsPage', { timeout: 10000 });
  await page.waitForSelector('#jpIntro', { timeout: 10000 });
  ok('the plan opens with why and the rules', /fully and joyfully/.test(await page.$eval('#jpRules', e => e.innerText)) && /another YWAM base/.test(await page.$eval('#jpRules', e => e.innerText)) && /asked to leave/.test(await page.$eval('#jpRules', e => e.innerText)));
  ok('… and EOS’s three questions', /Do I get it\?[\s\S]*Do I want it\?[\s\S]*capacity/.test(await page.$eval('#jpIntro', e => e.innerText)));
  const best = await page.$eval('#jpBest', e => e.innerText);
  ok('their own top three are marked best for them', (await page.$$('#jpBest .jpBestTag')).length === 3);
  ok('roles that fit them, from their tests — hospitality and the cafe in the top five for a welcomer and evangelist', /Cafe · Community Service/.test(best) && /Hospitality · Skills Training/.test(best) && /Strong fit/.test(best), best.slice(0, 200));
  /* what the coach is told: their own results and every job (the “Copy for my AI” card it came from is gone — Dec 2026) */
  ok('“Copy for my AI” is gone from My plan', !(await page.$('[data-jpai]')) && !(await page.$('[data-jpaisite]')));
  const aiText = await page.evaluate(() => jpAiPrompt_());
  ok('the coach’s text has instructions, their results and the jobs', /career and calling coach/.test(aiText) && /ways I could grow/.test(aiText)
    && /Personality type \(working style\): ESFJ/.test(aiText) && /GP Strengths[\s\S]*Welcomer/.test(aiText) && /Fivefold gifts[\s\S]*1\. Evangelist/.test(aiText)
    && /\n## /.test(aiText) && /Key responsibilities:/.test(aiText) && /Ideal fit:/.test(aiText) && /Pioneer something new/.test(aiText), aiText.slice(0, 300));
  ok('… says which test isn’t taken yet', /Not taken yet: Energy at work/.test(aiText));
  ok('… and never a teammate’s results', !/Vanna|ISTJ/.test(aiText));
  ok('no leaders’ tabs for a staff member', !(await page.$('[data-jptab="all"]')) && !(await page.$('[data-jptab="fit"]')));
  await page.click('#jpStart'); await page.waitForSelector('#jpQ1');
  await page.click('#jpNext'); await page.waitForTimeout(200);
  ok('Next needs a first choice', !!(await page.$('#jpQ1')) && !row('st2'));
  await pickQ(page, 'Community Service|Cafe', 'Skills Training|Hospitality');
  ok('the fit shows under the first choice', /Strong fit|Good fit/.test(await page.$eval('#jpFitA', e => e.innerText)));
  ok('the second choice can’t be the same as the first', await page.$eval('#jpB option[value="Community Service|Cafe"]', e => e.disabled));
  await page.click('[data-jpgwc="get|yes"]'); await page.click('[data-jpgwc="want|yes"]'); await page.waitForTimeout(100);
  await page.click('#jpNext'); await page.waitForTimeout(200);
  ok('… and all three questions answered', !!(await page.$('#jpQ1')) && !row('st2'));
  await page.click('[data-jpgwc="cap|unsure"]'); await page.waitForTimeout(120);
  { const bgs = await page.evaluate(() => ['get|yes','cap|unsure','want|no'].map(k => { const b = document.querySelector('[data-jpgwc="' + k + '"]'); return [getComputedStyle(b).backgroundColor, b.getAttribute('aria-pressed')]; }));
    const plain = await page.$eval('[data-jpgwc="get|no"]', b => getComputedStyle(b).backgroundColor);
    ok('a picked Yes and Not sure look picked', bgs[0][0] !== plain && bgs[1][0] !== plain && bgs[0][1] === 'true' && bgs[1][1] === 'true');
    if (process.env.SHOTS) await page.screenshot({ path: OUT + '/gwc.png', fullPage: false }); }
  ok('a “Not sure” says to talk to the director', /department director/.test(await page.$eval('#jpTalk', e => e.innerText)));
  ok('the job description is a fold away', /Cafe Manager|Run daily cafe operations/.test(await page.$eval('.jpJd', e => e.innerText)) || !!(await page.$('.jpJd')));
  await page.click('#jpNext'); await page.waitForSelector('#jpQ2', { timeout: 8000 });
  ok('Q1 saved as a draft', row('st2') && row('st2').q['1'].a === 'Community Service|Cafe' && row('st2').q['1'].gwc.cap === 'unsure' && !row('st2').submitted);
  await page.click('#jpSame'); await page.waitForTimeout(150);
  ok('“Same as the quarter before” copies Q1', await page.$eval('#jpA', e => e.value) === 'Community Service|Cafe');
  ok('time off, a school, away, our other campus and another base are buttons on every quarter', (await page.$$('#jpAway [data-jpaway]')).length === 5
    && /Personal time off/.test(await page.$eval('#jpAway', e => e.innerText)) && /Serve at another YWAM base/.test(await page.$eval('#jpAway', e => e.innerText)));
  ok('… and the first group in the list', await page.$eval('#jpA optgroup', g => g.label) === 'Time off, a school or away from the base');
  await page.click('[data-jpaway="x:timeoff"]'); await page.waitForTimeout(150);
  ok('tapping Personal time off makes it the first choice — no three questions, a note on a Leave Request', await page.$eval('#jpA', e => e.value) === 'x:timeoff'
    && !(await page.$('#jpGwc')) && !!(await page.$('#jpAwayLeave')) && /how long/i.test(await page.$eval('label[for="jpNote"]', e => e.innerText)));
  await page.click('[data-jpaway="x:timeoff"]'); await page.waitForTimeout(150);
  ok('… and tapping it again takes it off', await page.$eval('#jpA', e => e.value) === '');
  await page.click('#jpSame'); await page.waitForTimeout(150);
  await page.click('#jpNext'); await page.waitForSelector('#jpQ3', { timeout: 8000 });
  await pickQ(page, 'x:pioneer', 'Community Service|Cafe');
  ok('pioneering asks what', !!(await page.$('#jpNote')) && !(await page.$('#jpGwc')));
  await page.click('#jpNext'); await page.waitForTimeout(200);
  ok('… and needs it said', !!(await page.$('#jpQ3')));
  await page.fill('#jpNote', 'A coffee cart at the university');
  await page.click('#jpNext'); await page.waitForSelector('#jpQ4', { timeout: 8000 });
  await pickQ(page, 'Community Service|Evangelism', 'x:elsewhere', { get: 'yes', want: 'yes', cap: 'yes' });
  await page.fill('#jpNote', 'Maybe YWAM Battambang');
  await page.click('#jpNext'); await page.waitForSelector('#jpCommit', { timeout: 8000 });
  const sum = await page.$eval('#jpSum', e => e.innerText);
  ok('the summary shows all four quarters', /Q1[\s\S]*Cafe[\s\S]*Q3[\s\S]*Pioneer[\s\S]*coffee cart[\s\S]*Q4[\s\S]*Evangelism/.test(sum), sum.replace(/\s+/g, ' ').slice(0, 200));
  await page.click('#jpSubmit'); await page.waitForTimeout(200);
  ok('handing in needs the commitment', !(await page.$('#jpDone')));
  await page.check('#jpYes'); await page.fill('#jpName', 'Kanha Lim');
  if (process.env.SHOTS) await page.screenshot({ path: OUT + '/commit.png', fullPage: true });
  await page.click('#jpSubmit'); await page.waitForSelector('#jpDone', { timeout: 8000 });
  ok('handed in, with their name', row('st2').submitted && row('st2').submitted.name === 'Kanha Lim' && row('st2').q['4'].b === 'x:elsewhere');
  ok('the page says it’s in', /plan is in/.test(await page.$eval('#jpDone', e => e.innerText)));
  ok('no bell item once it’s in', await page.evaluate(() => !notifItems_().some(i => /plan/.test(i.text) && /quarter/.test(i.text))));
  await page.click('[data-jptab="jobs"]'); await page.waitForTimeout(200);
  ok('job descriptions: every department on the campus', /Campus Leadership[\s\S]*Community Service[\s\S]*Skills Training/.test(await main(page)));
  await page.click('[data-jpjob="Skills Training|Finances"]'); await page.waitForSelector('#jpJob');
  const jd = await page.$eval('#jpJob', e => e.innerText);
  ok('a job: its responsibilities, measures of the leader, and the ideal fit', /Accountant/.test(jd) && /Record all income and spending/.test(jd) && /Expected of every ministry leader/.test(jd) && /The ideal fit/.test(jd) && /Teacher/.test(jd));
  ok('… and how they fit it', !!(await page.$('#jpMyFit')));
  ok('no “who fits this best” for a staff member', !(await page.$('#jpWhoFits')));
  ok('fits the phone', (await fits(page)) <= 1);
  await ctx.close();
}

/* ---------- 2. the bell, before it's in ---------- */
{
  const { ctx, page } = await open('sopheap');
  const has = await page.evaluate(() => notifItems_().some(i => /Make your \d{4} plan/.test(i.text)));
  const m = new Date().getMonth();
  ok('the bell asks for the plan (November to February)', (m >= 10 || m <= 1) ? has : !has);
  await page.evaluate(() => testsOpen_('home')); await page.waitForSelector('#testJobPlan');
  await page.click('#testJobPlan'); await page.waitForSelector('#jpIntro', { timeout: 8000 });
  ok('the Tests page has the plan too', /plan/.test(await page.$eval('#jpIntro', e => e.innerText)));
  ok('no tests taken: it points to the tests', !!(await page.$('#jpTests')));
  await ctx.close();
}

/* ---------- 3. Campus Leadership: everyone's plans, who fits where ---------- */
{
  const { ctx, page } = await open('dara', { q: '?view=jobs&tab=all' });
  await page.waitForSelector('#jpTiles', { timeout: 10000 });
  ok('tiles: one handed in of the campus', /^1\b/.test(await page.$eval('#jpTiles .jpTile b', e => e.innerText)));
  ok('who hasn’t handed in, by name', /Sopheap Ly/.test(await page.$eval('#jpNotIn', e => e.textContent)) && /Vanna Chea/.test(await page.$eval('#jpNotIn', e => e.textContent)));
  ok('Q1 by job: Kanha’s first choice under the cafe', /Kanha Lim/.test(await page.$eval('[data-jpalljob="Community Service|Cafe"]', e => e.innerText)));
  ok('a “Not sure” is flagged for a conversation', /Kanha Lim[\s\S]*capacity/i.test(await page.$eval('#jpFlags', e => e.innerText)));
  await page.click('[data-jpallq="3"]'); await page.waitForTimeout(150);
  ok('Q3: pioneering, with what', /coffee cart/.test(await page.$eval('[data-jpspecial="x:pioneer"]', e => e.innerText)));
  await page.click('[data-jpallq="4"]'); await page.waitForTimeout(150);
  ok('… Q4 lists who might serve elsewhere only as a second choice — not as a special', !(await page.$('[data-jpspecial="x:elsewhere"]')));
  const dl = page.waitForEvent('download'); await page.click('#jpCsv'); const d = await dl;
  ok('CSV download', /plans/.test(d.suggestedFilename()));
  await page.click('[data-jptab="fit"]'); await page.waitForTimeout(200);
  const byp = await page.$eval('[data-jpperson="st4"]', e => e.innerText);
  ok('who fits where, by person: the accountant-minded one fits Finances first', /^1\. (Finances|Accountant)/m.test(byp.split('\n').filter(l => /^\d\./.test(l)).join('\n')), byp.replace(/\s+/g, ' '));
  ok('people with no tests shared are counted and named', /Sopheap Ly/.test(await page.$eval('#jpNoTests', e => e.innerText)));
  await page.click('[data-jpseen="st5"] summary'); await page.waitForTimeout(100);
  await page.selectOption('#jpSeenSel_st5', 'Skills Training|Culinary');
  await page.click('[data-jpseenset="st5|proven"]'); await page.waitForTimeout(900);
  ok('a leader marks what they’ve seen: Sopheap proven in the kitchen', !!(((mem.jobSeen || {}).st5 || {})['Skills Training|Culinary']) && mem.jobSeen.st5['Skills Training|Culinary'].v === 'proven');
  const sop = await page.$eval('[data-jpperson="st5"]', e => e.innerText);
  ok('… and with no tests, that mark alone puts the kitchen first for her', /1\. Culinary[\s\S]*Strong fit/.test(sop), sop.replace(/\s+/g, ' ').slice(0, 200));
  await page.click('[data-jpseendel="st5|Skills Training|Culinary"]'); await page.waitForTimeout(900);
  ok('… and can take it off', !((mem.jobSeen || {}).st5));
  await page.click('[data-jpfitmode="role"]'); await page.waitForTimeout(200);
  ok('by role: the cafe’s best fit is Kanha', /Kanha Lim/.test(await page.$eval('[data-jprole="Community Service|Cafe"]', e => e.innerText)));
  await page.click('[data-jptab="jobs"]'); await page.click('[data-jpjob="Community Service|Cafe"]'); await page.waitForSelector('#jpWhoFits');
  ok('a job shows leaders who fits it best', /Kanha Lim/.test(await page.$eval('#jpWhoFits', e => e.innerText)));
  await ctx.close();
}

/* ---------- 4. 320px and Khmer ---------- */
{
  const { ctx, page } = await open('vanna', { small: true, km: true, q: '?view=jobs' });
  await page.waitForSelector('#jpIntro', { timeout: 10000 });
  ok('Khmer: the page is in Khmer', /[ក-៿]/.test(await page.$eval('#jpRules', e => e.innerText)));
  ok('320px: the intro fits', (await fits(page)) <= 1);
  await page.click('#jpStart'); await page.waitForSelector('#jpQ1');
  await pickQ(page, 'Skills Training|Finances', 'Skills Training|Admin', { get: 'yes', want: 'no', cap: 'yes' });
  ok('320px: a quarter fits, with the questions', (await fits(page)) <= 1);
  await page.click('[data-jpstep="5"]'); await page.waitForSelector('#jpCommit');
  ok('320px: the commitment fits', (await fits(page)) <= 1);
  if (process.env.SHOTS) await page.screenshot({ path: OUT + '/km-320.png', fullPage: true });
  await ctx.close();
}

ok('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
