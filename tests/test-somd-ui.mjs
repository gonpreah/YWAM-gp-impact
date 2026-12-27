/* SOMD on the page (Dec 2026, Uriah): HR's two tabs, a person's 90-day plan and its card on My Home, the skill beside every name,
   the mentor's sign-off, Khmer and a small phone. Real api.js; every name is made up. */
import { pinAll } from './clock.mjs';
await pinAll('2026-12-23');
const today = '2026-12-23';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('somd-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'ada', name: 'Ada Admin', username: 'ada', dept: 'Skills Training', ministry: 'HR', isAdmin: true, created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'hal', name: 'Hal Helper', username: 'hal', dept: 'Skills Training', ministry: 'HR', hr: true, leads: ['Skills Training|HR'], created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'mo', name: 'Mo Mentor', username: 'mo', dept: 'Community Service', ministry: 'Cafe', created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'nia', name: 'Nia New', username: 'nia', dept: 'Community Service', ministry: 'Cafe', mentorId: 'mo', mentorStatus: 'approved', created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'pat', name: 'Pat Portal', username: 'pat', dept: 'Community Service', ministry: 'Cafe', created: '2026-01-05T03:00:00Z', fromCand: 'c1', applicantHistory: [{ at: '2026-12-10T03:00:00Z' }] }),
  mk({ id: 'pop', name: 'Pop Poipet', username: 'pop', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'cam', name: 'Cam Director', username: 'cam', dept: 'Campus Leadership', ministry: 'Campus Director', created: '2026-01-05T03:00:00Z' })
];

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const q = JSON.parse(b || '{}');

    const r = await api.default({ method: 'POST', json: async () => q, headers: new Map() }, {});
    const t = await r.text(); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

const browser = await chromium.launch(CHROMIUM);
const open = async (who, lang, theme) => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  await page.route('**fonts.g**', (rt) => rt.abort());
  await page.addInitScript(([u, l, th]) => { if (th) localStorage.setItem('gp-theme', th); localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-ops-test', '1'); if (l) localStorage.setItem('gp-lang', l); }, [who, lang, theme]);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForFunction(() => !S.bootStale && S.me && S.me.id, null, { timeout: 15000 });
  return page;
};

const shot = async (p, n) => { if (process.env.SO_SHOTS) await p.screenshot({ path: process.env.SO_SHOTS + '/' + n + '.png', fullPage: true }); };
const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const txt = (p, s) => p.$eval(s, (e) => e.textContent.replace(/\s+/g, ' '));
const errs = []; const watch = (p) => p.on('pageerror', (e) => errs.push(String(e)));
mem['fin2:siemreap'] = { rev: 1, state: { debt: { asOf: '2026-12-15', people: [{ n: 'Mo Mentor', staffId: 'mo', b: [100, 0, 0, 0, 700] }] } } };
{ // before it is opened, nobody but an admin sees any of it
  const p = await open('nia'); watch(p);
  await p.evaluate(() => { S.view = 'profile'; render(); });
  ok('not opened yet: no skill card, no plan', !(await p.$('#skCard')) && !(await p.$('.skTag')));
  await p.context().close();
}
mem.beta = { open: { somd: { at: today, by: 'Ada' } } };
{
  const p = await open('hal'); watch(p);
  await p.evaluate(() => { S.view = 'ministry'; render(); });
  await p.click('.mmTabs [data-mmtab="somdhr"]'); await p.waitForSelector('#soHr', { timeout: 8000 });
  ok('HR\'s own ministry page has SOMD and Needs help as tabs', !!(await p.$('.mmTabs [data-mmtab="somdhelp"]')) && /Pat Portal/.test(await txt(p, '#soGoing')));
  await p.selectOption('#soWho', 'nia'); await p.fill('#soFrom', '2026-11-01'); await p.click('[data-so="add"]');
  await p.waitForSelector('[data-soperson="nia"]');
  ok('HR adds someone, and sees what is behind', /11 behind/.test(await txt(p, '[data-soperson="nia"]')) && /Pick the skill/.test(await txt(p, '[data-soperson="nia"]')), await txt(p, '[data-soperson="nia"]'));
  await p.click('#soBooks > summary'); await p.waitForSelector('#soB_eos', { timeout: 10000 });
  ok('only books with a quiz can be training', await p.evaluate(() => [...document.querySelectorAll('#soB_eos option')].slice(1).every((o) => (GP_LIBRARY.books.find((b) => b.id === o.value).quiz || []).length)));
  await p.click('[data-so="bookOff|read|atomic-habits"]'); await p.waitForFunction(() => !document.querySelector('[data-so="bookOff|read|atomic-habits"]'));
  ok('HR takes a book off', !mem.somd.books.siemreap.read.includes('atomic-habits'));
  ok('fits a small phone', await fits(p)); await shot(p, 'hr');
  await p.click('[data-soperson="nia"]'); await p.waitForSelector('#soHead');
  await p.click('[data-so="hand|papers|1"]'); await p.waitForFunction(() => /ticked by Hal Helper/.test(document.querySelector('[data-soitem="papers"]').textContent));
  ok('HR ticks one by hand', mem.somd.people.nia.hand.papers.by === 'hal');
  await p.click('[data-so="back"]'); await p.waitForSelector('#soHr'); ok('back to HR\'s list', !!(await p.$('.mmTabs [data-mmtab="somdhr"]')));
  await p.click('.mmTabs [data-mmtab="somdhelp"]'); await p.waitForSelector('#soHelpTop');
  await p.click('[data-so="sort|debt"]');
  ok('who owes most, first', /^.*Mo Mentor.*Owes \$800/.test(await txt(p, '#soHelpTop')) && (await p.$$('#soHelpTop [data-sohelp]')).length === 1, await txt(p, '#soHelpTop'));
  await p.click('[data-sohelp="mo"] summary'); await p.fill('[data-sod="note:mo"]', 'Lunch on Friday');
  await p.click('[data-so="sort|both"]'); ok('a redraw keeps what was typed', await p.$eval('[data-sod="note:mo"]', (e) => e.value) === 'Lunch on Friday');
  await p.$eval('[data-sohelp="mo"]', (e) => { e.open = true; }); await p.click('[data-so="note|mo"]'); await p.waitForSelector('.sdNote');
  ok('HR\'s note is kept', mem.hrCare.mo[0].note === 'Lunch on Friday' && await fits(p)); await shot(p, 'help');
  await p.evaluate(() => { S.view = 'hr'; S.hrTab = 'staff'; render(); }); await p.click('[data-hrtab="somd"]'); await p.waitForSelector('#soHr'); ok('the same on ☰ → HR', true);
  await p.context().close();
}
{
  const p = await open('nia'); watch(p);
  await p.waitForSelector('#soHome');
  ok('her plan is a card on My Home, in place of the first 30 days', /Day 53 of 90/.test(await txt(p, '#soHome')) && !(await p.$('.f30Card'))); await shot(p, 'home');
  await p.click('#soHome'); await p.waitForSelector('[data-soitem="skill"]');
  ok('seventeen steps in four parts', (await p.$$('.soItem')).length === 17 && (await p.$$('.soPart')).length === 4);
  await p.selectOption('#soSkill', 'culinary'); await p.waitForFunction(() => document.querySelector('[data-soitem="skill"]').classList.contains('done'));
  ok('she picks her skill and the step ticks', mem.staff.find((r) => r.id === 'nia').skill === 'culinary');
  await p.click('[data-so="form|skillplan"]'); await p.fill('#so_goal', 'Run a kitchen'); await p.click('[data-so="formSave|skillplan"]'); await p.waitForTimeout(500);
  ok('an unfinished plan is not lost', await p.$eval('#so_goal', (e) => e.value) === 'Run a kitchen');
  await p.fill('#so_how', 'Two shifts a week'); await p.fill('#so_who', 'Mo'); await p.click('[data-so="formSave|skillplan"]');
  await p.waitForFunction(() => document.querySelector('[data-soitem="skillplan"]').classList.contains('done'));
  ok('her skill plan is saved and ticks', true); await p.waitForTimeout(300); ok('fits a small phone', await fits(p)); await shot(p, 'plan');
  for (const [k, v] of [['tests', 'tests'], ['goals', 'goals'], ['life', 'jobs'], ['contract', 'mycontract'], ['money', 'finance'], ['meet', 'mentor'], ['lang', 'khmer']]) {
    await p.evaluate(() => soOpen_('', 'week')); await p.waitForSelector(`[data-so="go|${k}"]`); await p.click(`[data-so="go|${k}"]`);
    const at = await p.evaluate(() => S.view); if (at !== v) ok('the step opens its page: ' + k, false, at);
  }
  ok('each step opens the page it is done on', true);
  await p.evaluate(() => { S.view = 'profile'; render(); });
  ok('Profile has the skill', await p.$eval('#skSel', (e) => e.value) === 'culinary');
  await p.selectOption('#skSel', 'c:'); await p.fill('[data-sod="skOther"]', 'Coffee roasting'); await p.click('[data-so="skillOther"]'); await p.waitForFunction(() => S.me.skill === 'c:Coffee roasting');
  ok('… or one named by hand', mem.staff.find((r) => r.id === 'nia').skill === 'c:Coffee roasting');
  /* growing it, quarter by quarter */
  ok('under the skill: this quarter and the next', /Q4 2026/.test(await txt(p, '#skQuarter .campusSeg')) && /Q1 2027/.test(await txt(p, '#skQuarter .campusSeg')) && !(await p.$('#skQuarter .skqDid')));
  await p.fill('#skqGrow', 'Roast one batch a week'); await p.click('[data-so="skqRate|2026-Q4|3"]');
  ok('a tap on a number keeps what is typed', await p.$eval('#skqGrow', (e) => e.value) === 'Roast one batch a week');
  await p.click('[data-so="skqSave|2026-Q4"]'); await p.waitForSelector('#skQuarter .skqDid');
  await p.click('[data-so="skqDone|2026-Q4|yes"]'); await p.waitForSelector('#skQuarter .skqBtn.yes.on');
  let q4 = mem.staff.find((r) => r.id === 'nia').skillQ['2026-Q4']; ok('saved, and marked done', q4.grow === 'Roast one batch a week' && q4.rate === 3 && q4.done === 'yes', q4);
  await p.click('[data-so="skq|2027-Q1"]'); await p.fill('#skqGrow', 'Train someone else'); await p.click('[data-so="skqRate|2027-Q1|5"]'); await p.click('[data-so="skqSave|2027-Q1"]');
  await p.waitForFunction(() => S.me.skillQ['2027-Q1'] && S.me.skillQ['2027-Q1'].rate === 5);
  ok('the next quarter has no done button, and Q4 is listed below with its bar', !(await p.$('#skQuarter > .skqDid')) && /Q4 2026.*3\/10.*Roast/.test(await txt(p, '.skqHist')) && await p.$eval('.skqBar i', (e) => e.offsetWidth > 20)); ok('fits a small phone', await fits(p)); await shot(p, 'skq');
  await p.$eval('#skCard', (e) => e.scrollIntoView()); if (process.env.SO_SHOTS) await (await p.$('#skCard')).screenshot({ path: process.env.SO_SHOTS + '/skq-card.png' });
  /* last quarter's, never marked, asks */
  await p.evaluate(() => { S.me.skillQ = Object.assign({ '2026-Q3': { skill: 'culinary', grow: 'Cook for ten', rate: 2 } }, S.me.skillQ); render(); });
  ok('last quarter’s still to mark comes first', /Q3 2026.*Cook for ten.*Done/.test(await txt(p, '#skqLast')));
  await p.context().close();
  const k = await open('nia', 'km', 'dark'); watch(k); await k.evaluate(() => { S.view = 'profile'; render(); }); await k.waitForSelector('#skQuarter');
  ok('in Khmer and dark, it fits', /អភិវឌ្ឍវា/.test(await txt(k, '#skQuarter')) && await fits(k)); if (process.env.SO_SHOTS) await (await k.$('#skCard')).screenshot({ path: process.env.SO_SHOTS + '/skq-card-km.png' });
  await k.context().close();
  const mm = await open('mo'); watch(mm); await mm.evaluate(() => { S.view = 'mentor'; S.mentee = S.mentees.find((x) => x.id === 'nia'); S.menteeLogs = []; render(); }); await mm.waitForSelector('#skqMentee');
  ok('her mentor sees it on her page, to talk about', /Coffee roasting/.test(await txt(mm, '#skqMentee')) && /Train someone else/.test(await txt(mm, '#skqMentee')) && !(await mm.$('#skqMentee button')) && await fits(mm)); if (process.env.SO_SHOTS) await (await mm.$('#skqMentee')).screenshot({ path: process.env.SO_SHOTS + '/skq-mentor.png' });
  await mm.context().close();
}
{ // the first rock: made by itself, walked through, ticked by hand
  const p = await open('nia'); watch(p); await p.evaluate(() => { window.confirm = () => true; });
  ok('her first rock was made the first time she opened the app', (mem.rocks.rocks || []).some((r) => r.id === 'rk_learn_nia') && mem.gpTasks.tasks.filter((t) => t.learn).length === 32 && mem.projects.issues.filter((i) => i.learn).length === 3);
  await p.evaluate(() => soOpen_('', 'week')); await p.waitForSelector('[data-learnrow="move"]'); ok('her plan shows the next three, each with Show me', (await p.$$('.learnRow')).length === 3 && await fits(p)); await shot(p, 'learn-plan');
  await p.click('[data-learnrow="move"] [data-learn]'); await p.waitForSelector('#learnGuide .learnRing:not([hidden])');
  ok('Show me goes to the board and rings her rock', /Tap your rock/.test(await txt(p, '.learnBox'))); await shot(p, 'learn-1');
  await p.click('[data-pjcard="rock|rk_learn_nia"]'); await p.waitForFunction(() => /Tap Doing/.test(document.querySelector('.learnBox').textContent)); await shot(p, 'learn-2');
  await p.click('#pjSheet [data-pjst="doing"]'); await p.waitForFunction(() => document.querySelector('[data-pjst="doing"]').classList.contains('on'));
  ok('nothing ticks itself', !mem.gpTasks.tasks.find((t) => t.learn === 'move').done);
  await p.click('.learnBox [data-learn="tick"]'); await p.waitForFunction(() => /tick it yourself/.test(document.querySelector('.learnBox').textContent)); await shot(p, 'learn-3');
  const mv = mem.gpTasks.tasks.find((t) => t.learn === 'move').id; await p.click(`[data-pjtick="${mv}"]`); await p.waitForFunction(() => /1 of 32 done/.test(document.querySelector('.learnBox').textContent));
  ok('she ticks it, and is offered the next', mem.gpTasks.tasks.find((t) => t.id === mv).done && !!(await p.$('.learnBox [data-learn^="show|"]'))); await shot(p, 'learn-4');
  const lost = [];
  for (const k of await p.evaluate(() => Object.keys(LEARN_AT))) {
    await p.evaluate((x) => { learnStop_(); S.libBook = null; learnShow_(x); }, k);
    const okk = await p.waitForFunction((x) => { const g = document.getElementById('learnGuide'); if (!g || g.getAttribute('data-learnkey') !== x) return false; const say = g.getAttribute('data-learnsay'); const L = LEARN_AT[x]; if (/^done/.test(g.getAttribute('data-k'))) return true; return !!say && (!L || !L.at.length || !g.firstChild.hidden); }, k, { timeout: 5000 }).then(() => true, () => false);
    if (!okk) lost.push(k + ':' + await p.evaluate(() => S.view)); if (k === 'think' || k === 'goals' || k === 'team') await shot(p, 'learn-' + k);
    if (!(await fits(p))) lost.push(k + ' too wide');
  }
  ok('every step shows where it is done, with a ring on it', !lost.length, lost);
  await p.evaluate(() => learnShow_('think')); await p.waitForSelector('[data-pjlearn]'); ok('her three issues are about the Cafe, and marked as hers alone', (await p.$$('[data-pjlearn]')).length === 3 && /Only for me/.test(await txt(p, '[data-pjlearn]')));
  await p.click('.learnBox [data-learn="tick"]'); await p.waitForSelector('#pjSheet'); await p.click('.learnX'); ok('the guide closes', !(await p.$('#learnGuide')));
  await p.evaluate(() => { S.view = 'week'; pjT_().sheet = null; render(); }); ok('the rock is one of this week\'s goals', /Learn the YWAM GP app/.test(await txt(p, '#main')));
  ok('My Home says her ministry once in her name\'s line', (await txt(p, '.miniDashHead')).split('Cafe').length === 2, await txt(p, '.miniDashHead'));
  const bad = await p.evaluate(() => Object.keys(LG2_TX).filter((k) => !LG2_TX[k].km)); ok('the guide has Khmer for every word', !bad.length, bad);
  await p.context().close();
}
{
  const p = await open('mo'); watch(p);
  await p.evaluate(() => { S.view = 'team'; S.teamMode = 'dir'; render(); }); await p.waitForSelector('[data-person="nia"]');
  ok('the directory says her role and skill beside her name', /Nia New.*Cafe.*Coffee roasting/.test(await txt(p, '[data-person="nia"]')), await txt(p, '[data-person="nia"]'));
  await p.click('[data-person="nia"]'); await p.waitForSelector('#personBack'); await p.waitForSelector('.pcard .skSkill');
  ok('… and so does her page, in bold', await p.$eval('.pcard .skSkill', (e) => Number(getComputedStyle(e).fontWeight) >= 700)); await shot(p, 'person');
  mem.projects = { projects: [{ id: 'pj1', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', owner: 'nia', title: 'Open mic', status: 'done', at: '2026-11-10T03:00:00Z', updated: '2026-12-20T03:00:00Z' }], issues: [] };
  mem.gpTasks = Object.assign(mem.gpTasks || { lists: [] }, { tasks: [1, 2, 3].map((n) => ({ id: 't' + n, listId: 'l', projId: 'pj1', title: 'x', done: true, doneAt: today, status: 'open' })) });
  await p.evaluate(() => soOpen_('nia', 'mentor')); await p.waitForSelector('[data-so="sign|1"]'); await p.click('[data-so="sign|1"]');
  await p.waitForFunction(() => /Signed off by Mo Mentor/.test(document.querySelector('[data-soitem="project"]').textContent));
  ok('her mentor signs off the project, and has no HR buttons', !(await p.$('.soHrActs')) && !(await p.$('[data-so^="hand|"]')));
  await p.context().close();
}
{ // Khmer, and dark: nothing left in English, nothing too faint
  const p = await open('hal', 'km', 'dark'); watch(p);
  await p.evaluate(() => { S.view = 'hr'; S.hrTab = 'somd'; render(); }); await p.waitForSelector('#soHr');
  ok('in Khmer, on a small phone', /៩០ ថ្ងៃដំបូង/.test(await txt(p, '#soHr')) && await fits(p));
  await p.click('[data-hrtab="help"]'); await p.waitForSelector('#soHelpPage'); await shot(p, 'help-km-dark'); ok('… the help list too', /ត្រូវការជំនួយបំផុត/.test(await txt(p, '#soHelpPage')) && await fits(p));
  const src = await p.evaluate(() => Object.keys(SO_TX).filter((k) => !SO_TX[k].km || JSON.stringify((SO_TX[k].en.match(/\{\w+\}/g) || []).sort()) !== JSON.stringify((SO_TX[k].km.match(/\{\w+\}/g) || []).sort())));
  ok('every word has Khmer, with the same blanks', !src.length, src);
  await p.context().close();
}
ok('no page errors', !errs.length, errs);
await browser.close(); srv.close();
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
