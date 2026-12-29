/* The Annual Goals page (Oct 2026; Dec 2026 its Tasks tab went — each goal keeps its own tasks).
   Annual goals open into a page
   of their own. 🎯 Goals: year and category, "What is a SMART goal?" with the
   five answers explained, each goal written out as a SMART goal, its quarterly
   and monthly steps ticked off in place, progress following the steps and
   tasks. ✅ Tasks: a Google-Tasks-like list — add with Enter, tick off, a due
   date, linked to a goal, Overdue / Today / Upcoming / No date, Completed
   folded, Clear completed. On the real backend, in a phone-sized window. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('goals-page');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'me', name: 'Sreilea Chan', username: 'sreilea', email: 's@e.com' }),
  mk({ id: 'mt', name: 'Mealea Sok', username: 'mealea', email: 'm@e.com', dept: 'Campus Leadership', ministry: 'Community Service' })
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
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => {
    localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' }));
    if (a.km) localStorage.setItem('gp-lang', 'km');
  }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.click('nav.bottom button[data-tab="week"]');
  await page.waitForTimeout(400);
  return { ctx, page };
}
const text = async (page, sel) => page.$eval(sel, e => e.innerText.replace(/\s+/g, ' ').trim());

// Phnom Penh is UTC+7; the page's "today" is the browser's local date.
const NOW = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10), YR = Number(NOW.slice(0, 4));
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
mem.smartGoals = [
  { id: 'sg1', staffId: 'me', year: YR, category: 'Faith', title: 'Read the whole New Testament', meta: 'by Dec', pct: 70,
    smart: { s: 'All 27 books', m: 'One book every two weeks', a: '', r: 'To know Jesus better', t: 'By 30 November' },
    steps: [{ id: 'st1', kind: 'quarter', period: 1, title: 'The four Gospels', done: true }, { id: 'st2', kind: 'month', period: 5, title: 'Acts', done: false },
            { id: 'st3', kind: 'quarter', period: 2, title: 'Acts to Romans', done: false }] },
  { id: 'sg2', staffId: 'me', year: YR, category: 'Health', title: 'Run a 10k', pct: 30 },
  { id: 'sg3', staffId: 'mt', year: YR, category: 'Faith', title: 'Not mine', pct: 10 }
];
mem.tasks = [
  { id: 'tk1', staffId: 'me', goalId: 'sg1', title: 'Read Acts 1–7', due: NOW, done: false, order: 1 },
  { id: 'tk2', staffId: 'me', goalId: 'sg1', title: 'Read Acts 8–14', due: addDays(NOW, 3), done: false, order: 2 },
  { id: 'tk3', staffId: 'me', goalId: 'sg1', title: 'Buy a reading plan', due: '', done: true, doneAt: NOW + 'T01:00:00Z', order: 3 },
  { id: 'tk4', staffId: 'me', goalId: '', title: 'Call the landlord', due: addDays(NOW, -2), done: false, order: 4 },
  { id: 'tk5', staffId: 'mt', goalId: '', title: 'Theirs', due: NOW, done: false, order: 1 }
];

/* ---------- 1. My Home → the page ---------- */
{
  const { ctx, page } = await open('sreilea');
  /* Dec 2026 (Andrew: "keep the my home short"): the year's goals are in ☰, not on My Home */
  ok('My Home has no annual goals card and no editor', !(await page.$('#goGoalsFromMe')) && !(await page.$('[data-agnew]')) && !(await page.$('#smartToggle')));
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  await page.click('.drawer [data-menu-item="goals"]'); await page.waitForTimeout(400);
  ok('☰ → Annual Goals opens the page', await page.evaluate(() => S.view === 'goals') && (await text(page, '#main h2')) === 'Annual Goals');
  /* Dec 2026 (Andrew): just the year's goals — no Tasks tab; each goal keeps its own tasks */
  ok('no tabs, and no list of every task', !(await page.$('[data-gtab]')) && !(await page.$('[data-goaltasks]')) && !(await page.$('[data-taskfilter]')));
  ok('nav stays on My Home underneath', !!(await page.$('nav.bottom button[data-tab="week"]')));

  /* 🎯 Goals */
  /* 30 Dec 2026 (Uriah: "improve the annual goals"): from the middle of December the page opens on the year ahead */
  if ((await text(page, '.yearNum')) !== String(YR)) { ok('late December opens on the year ahead', (await text(page, '.yearNum')) === String(YR + 1)); await page.click('#smartPrevYear'); await page.waitForTimeout(300); }
  ok('the year on one page: how far along, every goal a line, the empty parts of life offered', (await text(page, '.yearNum')) === String(YR) && /2 goals · 0 finished/.test(await text(page, '.agHero')) &&
    (await page.$$eval('.agRow', (b) => b.length)) === 2 && (await page.$$eval('[data-agnew]', bs => bs.map(b => b.dataset.agnew))).join('|') === 'Finance|Language|Skills|Fun', await text(page, '.agHero'));
  ok('a line shows its next step, ready to tick', /Read the whole New Testament.*Next: May · Acts/.test(await text(page, '[data-goalrow="sg1"]')) && !!(await page.$('[data-goalrow="sg1"] [data-stepdone]')), await text(page, '[data-goalrow="sg1"]'));
  ok('a goal with no steps says so', /Run a 10k.*No steps yet/.test(await text(page, '[data-goalrow="sg2"]')), await text(page, '[data-goalrow="sg2"]'));
  ok('no lesson to read first', !(await page.$('#smartHelpToggle')));
  await page.click('[data-agopen="sg1"]'); await page.waitForTimeout(300);
  ok('its tasks are folded to one line', /Tasks for this goal · 3/.test(await text(page, '.agTasks summary')) && !(await page.$eval('.agTasks', (e) => e.open)));
  await page.click('.agTasks summary'); await page.waitForTimeout(200);
  const g1 = await text(page, '[data-goalcard="sg1"]');
  ok('a goal card: title, progress that follows its steps and tasks (2 of 6 → 33%)', /^Read the whole New Testament 🙏 Faith ▴ by Dec 33% · 1 of 3 steps · 1 of 3 tasks/.test(g1), g1.slice(0, 100));
  ok('… its finish line and why, in plain words, no letters', /Finish line ?One book every two weeks/.test(g1) && /Why ?To know Jesus better/.test(g1) && !(await page.$('.smartLetter')), g1);
  const steps = await page.$$eval('[data-goalcard="sg1"] .stepRow', rs => rs.map(r => (r.classList.contains('done') ? '✓' : '○') + r.querySelector('.stepPeriod').innerText + ' ' + r.querySelector('.stepTitle').innerText));
  ok('its steps: quarters first then months, ticked where done', steps.join(' | ') === '✓Q1 The four Gospels | ○Q2 Acts to Romans | ○May Acts', steps.join(' | '));
  const gts = await page.$$eval('[data-goaltasklist="sg1"] .tkRow .tkTitle', rs => rs.map(r => r.innerText));
  ok('… and its own tasks right under it, the open ones, without repeating the goal’s name', gts.join('|') === 'Read Acts 1–7|Read Acts 8–14' &&
    !/🎯/.test(await text(page, '[data-goaltasklist="sg1"]')), gts.join('|'));
  ok('… its done task folded under "1 done"', /1 done/.test(await text(page, '[data-goaldoneopen="sg1"]')) && !(await page.$('[data-goaltasklist="sg1"] [data-taskrow="tk3"]')));
  ok('a task on no goal, or someone else’s, is not on the page', !/Call the landlord|Theirs/.test(await text(page, '#main')));
  ok('someone else’s goal is nowhere on my page', !/Not mine/.test(await text(page, '#main')));

  /* tick a step */
  await page.click('[data-stepdone="sg1|st2"]'); await page.waitForTimeout(700);
  ok('ticking a step saves it and moves the goal (3 of 6 → 50%)', mem.smartGoals[0].steps[1].done === true && /50% · 2 of 3 steps/.test(await text(page, '[data-goalcard="sg1"]')), await text(page, '[data-goalcard="sg1"] .smartPct'));
  /* add a monthly step */
  await page.click('[data-stepnew="sg1"]'); await page.waitForTimeout(300);
  await page.selectOption('#stepKind', 'month'); await page.waitForTimeout(300);
  ok('the period list follows the kind — twelve months', (await page.$$eval('#stepPeriod option', os => os.length)) === 12);
  await page.selectOption('#stepPeriod', '9');
  await page.fill('#stepTitle', 'Paul’s letters'); await page.keyboard.press('Enter'); await page.waitForTimeout(700);
  ok('Enter adds the step, kept as September, and the box stays open for the next one',
    mem.smartGoals[0].steps.some(s => s.title === 'Paul’s letters' && s.kind === 'month' && s.period === 9) && !!(await page.$('#stepTitle')) && (await page.inputValue('#stepTitle')) === '',
    JSON.stringify(mem.smartGoals[0].steps.map(s => s.title)));
  await page.click('#stepCancelBtn'); await page.waitForTimeout(200);
  /* remove it */
  const newId = mem.smartGoals[0].steps.filter(s => s.title === 'Paul’s letters')[0].id;
  await page.click('[data-stepdel="sg1|' + newId + '"]'); await page.waitForTimeout(700);
  ok('× removes a step', !mem.smartGoals[0].steps.some(s => s.id === newId));

  /* edit: the same short form */
  await page.click('[data-smartedit="sg1"]'); await page.waitForTimeout(300);
  ok('Edit is the same short form, filled in', (await page.inputValue('#ag_title')) === 'Read the whole New Testament' && (await page.inputValue('#ag_m')) === 'One book every two weeks' && (await page.inputValue('#ag_r')) === 'To know Jesus better' && !(await page.$('.agStep')));
  await page.fill('#ag_m', 'Every book read by Christmas'); await page.click('#agSave'); await page.waitForTimeout(700);
  ok('saving keeps the steps and what the form doesn’t ask', mem.smartGoals[0].smart.m === 'Every book read by Christmas' && mem.smartGoals[0].smart.s === 'All 27 books' && mem.smartGoals[0].steps.length === 3 && mem.smartGoals[0].meta === 'by Dec', JSON.stringify(mem.smartGoals[0]));
  /* a new goal has the percent box, empty */
  await page.click('#smartNewBtn'); await page.waitForTimeout(300);
  ok('a new goal is one short card, on a part of life with none yet', !!(await page.$('#agForm')) && (await page.$eval('[data-agcat].on', (e) => e.dataset.agcat)) === 'Finance' && (await page.$$('.agBox')).length === 2 && !(await page.$('.agStep')));
  await page.click('#agSave'); await page.waitForTimeout(200); ok('… it asks for the goal first', !!(await page.$('#agForm')) && mem.smartGoals.filter((g) => g.staffId === 'me').length === 2);
  await page.click('[data-agidea="1"]'); await page.waitForTimeout(200); ok('… an idea fills it in', (await page.inputValue('#ag_title')) === 'Find three new monthly supporters');
  const pic = async (n) => { if (process.env.AG_SHOTS) await page.screenshot({ path: process.env.AG_SHOTS + '/ag-' + n + '.png', fullPage: true }); };
  /* saying it: recorded, sent, and Gemini's words land in the box (a stand-in recorder and answer) */
  ok('no microphone where the site can’t hear', !(await page.$('.agMic')));
  await page.route('**/voice-background', (r) => r.fulfill({ status: 202, body: '' }));
  await page.evaluate(() => { S.voiceHear = true; S.gvPollMs = 50; Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } });
    window.MediaRecorder = class { constructor() { this.mimeType = 'audio/webm'; } start() { this.t = setTimeout(() => this.ondataavailable({ data: new Blob(['aaaa']) }), 50); } stop() { setTimeout(() => this.onstop(), 0); } };
    const real = run; window._said = []; run = function (fn, a, ok2, no) { if (fn === 'voiceAudio') { _said.push(a[4]); return ok2({ ok: true }); } if (fn === 'voiceResult') return ok2({ ok: true, text: 'Run five kilometres  without stopping' }); return real(fn, a, ok2, no); }; render(); });
  ok('a microphone beside each line', (await page.$$('.agMic')).length === 2);
  await page.fill('#ag_title', ''); await page.click('[data-agmic="title"]'); await page.waitForTimeout(900); ok('… it listens', (await page.$eval('[data-agmic="title"]', (e) => e.classList.contains('on'))) && /Listening/.test(await text(page, '.agHear'))); await pic('mic');
  await page.click('[data-agmic="title"]'); await page.waitForTimeout(600); ok('… and what was said is in the box', (await page.inputValue('#ag_title')) === 'Run five kilometres without stopping' && (await page.evaluate(() => _said.length)) === 1 && !(await page.$('.agHear')), await page.inputValue('#ag_title'));
  await page.click('[data-agcat="Faith"]'); await page.waitForTimeout(200); await page.fill('#ag_title', 'Memorise Romans 8'); await page.fill('#ag_m', 'Say it all by heart'); await page.click('#agMore'); await page.waitForTimeout(200); await page.fill('[data-agf="q1"]', 'Verses 1–20'); await page.fill('[data-agf="q3"]', 'All of it');
  await page.click('#agSave'); await page.waitForTimeout(700);
  { const g = mem.smartGoals.find((x) => x.title === 'Memorise Romans 8'); ok('… saves with its finish line and a step a quarter', g && g.year === YR && g.category === 'Faith' && g.smart.m === 'Say it all by heart' && g.steps.map((x) => x.kind + x.period + x.title).join('|') === 'quarter1Verses 1–20|quarter3All of it', g); }
  ok('… and is a line on the page with its first step next', /Memorise Romans 8.*Next: Q1 · Verses 1–20/.test(await page.$$eval('.agRow', (b) => b.map((e) => e.innerText.replace(/\s+/g, ' ')).join(' ~ '))));
  await page.click('#smartNextYear'); await page.waitForTimeout(300); await pic('next');
  ok('next year offers this year’s unfinished goals', /Not finished in/.test(await text(page, '#agCarry')) && (await page.$$('[data-agbring]')).length === 3);
  await page.click('[data-agbring="sg1"]'); await page.waitForTimeout(700);
  { const g = mem.smartGoals.find((x) => x.year === YR + 1 && /New Testament/.test(x.title)); ok('… one tap brings one along, with the steps still to do', g && g.pct === 0 && g.steps.length === 1 && g.steps[0].title === 'Acts to Romans' && (await page.$$('[data-agbring]')).length === 2, JSON.stringify([g, (await page.$$('[data-agbring]')).length])); }
  await page.click('#smartPrevYear'); await page.waitForTimeout(300); await pic('list');
  await page.click('[data-agnew="Fun"]'); await page.waitForTimeout(300); await pic('new'); await page.click('#agCancel'); await page.waitForTimeout(200);
  await page.click('[data-agopen="sg1"]'); await page.waitForTimeout(300); await pic('open');

  /* a goal's own tasks */
  await page.fill('[data-goaltasknew="sg1"]', 'Read Acts 15–21'); await page.fill('[data-goaltaskdue="sg1"]', NOW);
  await page.fill('[data-goaltasknew="sg1"]', 'Read Acts 15–21');
  await page.keyboard.press('Enter'); await page.waitForTimeout(700);
  const added = mem.tasks.filter(x => x.title === 'Read Acts 15–21')[0];
  ok('Enter in the goal’s box adds a task to that goal, with its date, and empties the box',
    added && added.goalId === 'sg1' && added.staffId === 'me' && added.due === NOW && (await page.inputValue('[data-goaltasknew="sg1"]')) === '' &&
    /Read Acts 15–21/.test(await text(page, '[data-goaltasklist="sg1"]')), JSON.stringify(added));
  ok('… and the goal counts it (3 of 7 → 43%)', /43% · 2 of 3 steps · 1 of 4 tasks/.test(await text(page, '[data-goalcard="sg1"] .smartPct')), await text(page, '[data-goalcard="sg1"] .smartPct'));
  await page.click('[data-goalcard="sg1"] [data-taskdone="tk1"]'); await page.waitForTimeout(700);
  ok('ticking a task moves the goal (4 of 7 → 57%) and folds it under done', mem.tasks.filter(x => x.id === 'tk1')[0].done === true &&
    /57%/.test(await text(page, '[data-goalcard="sg1"] .smartPct')) && /2 done/.test(await text(page, '[data-goaldoneopen="sg1"]')));
  await page.click('[data-goaldoneopen="sg1"]'); await page.waitForTimeout(300);
  ok('"2 done" opens to them', !!(await page.$('[data-goaltasklist="sg1"] .tkRow.done[data-taskrow="tk1"]')));
  await page.click('[data-goaltasklist="sg1"] .tkRow.done [data-taskdone="tk1"]'); await page.waitForTimeout(700);
  ok('… and unticking brings it back', mem.tasks.filter(x => x.id === 'tk1')[0].done === false);
  await page.click('[data-goaltasklist="sg1"] [data-taskedit="tk2"]'); await page.waitForTimeout(300);
  ok('tapping a task opens it to edit in place', (await page.inputValue('#tk_title')) === 'Read Acts 8–14' && !!(await page.$('#tk_due')));
  await page.fill('#tk_title', 'Read Acts 8–14 slowly'); await page.click('#tkSaveBtn'); await page.waitForTimeout(700);
  ok('… Save keeps it', mem.tasks.filter(x => x.id === 'tk2')[0].title === 'Read Acts 8–14 slowly');
  await page.click('[data-goaltasklist="sg1"] [data-taskedit="tk2"]'); await page.waitForTimeout(300);
  await page.click('#tkDeleteBtn'); await page.waitForTimeout(700);
  ok('… and Delete removes it', !mem.tasks.some(x => x.id === 'tk2'));

  /* back */
  await page.click('#goalsBack'); await page.waitForTimeout(300);
  ok('← My Home goes back', await page.evaluate(() => S.view === 'week') && !!(await page.$('#qaBar')));
  ok('fits a phone: no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}

/* ---------- 2. in Khmer, and a mentor sees the mentee's goals with steps ---------- */
{
  const { ctx, page } = await open('sreilea', { km: true });
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  await page.click('.drawer [data-menu-item="goals"]'); await page.waitForTimeout(400);
  const h2 = await text(page, '#main h2');
  ok('the page reads in Khmer', /[ក-៿]/.test(h2) && /[ក-៿]/.test(await text(page, '#smartNewBtn')), h2);
  if ((await text(page, '.yearNum')) !== String(YR)) { await page.click('#smartPrevYear'); await page.waitForTimeout(200); }
  await page.click('[data-agopen="sg1"]'); await page.waitForTimeout(300);
  ok('… a goal’s tasks too', /[ក-៿]/.test(await text(page, '[data-goaltasklist="sg1"] .stepAdd input').catch(() => '')) || /[ក-៿]/.test(await page.getAttribute('[data-goaltasknew="sg1"]', 'placeholder')));
  await ctx.close();
}

ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
