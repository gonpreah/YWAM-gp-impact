/* The L10 meeting (beta part `l10`, teams/94-l10.js), in the browser — against the real api.js.

   A tester starts it from the Meeting tab: their own tasks from last week to tick first; then the meeting on one page, the board
   beside it; last week's tasks before rocks & projects; only the rocks and projects that need us open; a task given out for a rock;
   off track asks why and lands on the agenda; big 3 in the wrap-up; a recap to copy. Another leader's phone follows the same parts.
   L10_SHOTS=<folder> saves pictures. Every name is made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('l10-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
mem.beta = { off: { myscore: true, meetfun: true, gptodo: true } };   // this test is about the L10 structure alone
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: '', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, google: { sub: 'g-' + o.id }, leads: [], ministries: [] }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st_d', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st_o', name: 'Oli Overseer', username: 'oli', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 'st_c', name: 'Cafe Cam', username: 'cam', dept: 'Community Service', ministry: 'Cafe' }),
  mk({ id: 'st_a', name: 'Ada Admin', username: 'ada', dept: 'Campus Leadership', ministry: 'Skills Training', isAdmin: true }),
];
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json();
const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dow = new Date(today + 'T12:00:00Z').getUTCDay();
/* the board as the team left it: an agenda item, a project with last week's tasks, two leadership rocks */
const D = ['dee', '1234'], A = ['ada', '1234'];
await call('saveLeadCard', D.concat([{ title: 'Water pump keeps failing', type: 'agenda', col: 'agenda', notes: 'Third time this month' }]));
let rr = await call('saveLeadRock', A.concat([{ title: 'Finish the guest house', owner: 'st_d', status: 'on' }]));
const R1 = rr.rocks.find((x) => x.title === 'Finish the guest house').id;
rr = await call('saveLeadRock', A.concat([{ title: 'Hire a campus director', owner: 'st_o', status: 'on' }]));
const R2 = rr.rocks.find((x) => x.title === 'Hire a campus director').id;
const proj = (await call('saveLeadCard', D.concat([{ title: 'Staff retreat', type: 'project', col: 'doing', rockId: R2 }]))).saved.id;
await call('saveLeadTask', D.concat([proj, { text: 'Book the venue', owner: 'st_o', due: today }]));
await call('saveLeadTask', D.concat([proj, { text: 'Send the invite', owner: 'st_a', due: addDays(today, -1) }]));
await call('saveLeadTask', D.concat([proj, { text: 'Plan the games', owner: 'st_d', due: addDays(today, 5) }]));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const sent = [];
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const body = JSON.parse(b || '{}'); sent.push(body.fn);
    const r = await api.default({ method: 'POST', json: async () => body, headers: new Map() }, {});
    res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return;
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
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: { width: opts.width || 390, height: opts.height || 860 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(o => { sessionStorage.setItem('gp-lw-tab', o.tab); if (o.beta) localStorage.setItem('gp-beta-view', '1'); if (!localStorage.getItem('gp-test-started')) { localStorage.setItem('gp-test-started', '1'); localStorage.setItem('gp-staff', JSON.stringify({ user: o.user, pin: '1234' })); if (o.lang) localStorage.setItem('gp-lang', o.lang); } }, { user, tab: opts.tab || 'board', lang: opts.lang || '', beta: !!opts.beta });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(600);
  await page.click('nav.bottom [data-tab="ministry"]');
  await page.waitForSelector('[data-leadtab], #leadBase, #leadMeet', { timeout: 10000 });
  return { ctx, page };
}
const txt = (page, sel) => page.$eval(sel, e => e.innerText);
const wait = (page, ms) => page.waitForTimeout(ms || 450);
/* Dec 2026: the Meeting tab has no tabs inside it — its parts are rows on one screen, each opening under "← Meeting" */
const hub = async (page) => { for (const b of ['#leadBack', '#lmHubBack']) if (await page.$(b)) { await page.click(b); await page.waitForTimeout(350); } };
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);


const SHOTS = process.env.L10_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: false }); };

console.log('=== before it starts ===');
const { ctx, page } = await open('ada', { tab: 'board', beta: true, width: 1280, height: 900 });
await page.waitForSelector('#lmStart', { timeout: 8000 });
ok('the head says it is on one page, with the board beside it', /seven parts on one page/.test(await txt(page, '.lmHead')));
ok('my own tasks from last week, to tick first', /Send the invite/.test(await txt(page, '#l10Before')) && !/Book the venue/.test(await txt(page, '#l10Before')));
await page.click('#l10Going summary'); await wait(page, 150);
ok('what we will go through: seven parts, tasks before rocks, 30 minutes on rocks', (await page.$$eval('#l10Going .l10GoRow', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()).join(' | '))).startsWith('1 Check-in 5 min | 2 Scorecard 5 min | 3 Last week’s tasks 5 min | 4 Rocks & projects 30 min'), await page.$$eval('#l10Going .l10GoRow', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()).join(' | ')));
await shot(page, '1-before');
await page.check('#l10Before [data-lmtick]'); await wait(page, 600);
ok('ticked from the lobby, it is done on the board', mem['leadBoard:siemreap'].cards.find((c) => c.id === proj).tasks.find((k) => k.text === 'Send the invite').done === true);

console.log('=== the meeting on one page ===');
await page.click('#lmStart'); await page.waitForSelector('#lmRun.l10Run', { timeout: 8000 });
ok('started as an L10', mem['leadMeet:siemreap'].run.l10 === true && mem['leadMeet:siemreap'].run.order[2] === 'todos');
ok('seven parts on the page, in the L10 order', (await page.$$eval('.l10Part', (l) => l.map((x) => x.getAttribute('data-l10part')).join())) === 'checkin,score,todos,rocks,headlines,issues,wrap');
ok('only the part going on is open', (await page.$$('.l10PartBody')).length === 1 && (await page.$eval('.l10Part.now', (e) => e.getAttribute('data-l10part'))) === 'checkin');
ok('the clock counts against 5 minutes of 90', / \/ 5:00/.test(await txt(page, '#lmPartClock')) && / \/ 90:00/.test(await txt(page, '#lmTotalClock')), await txt(page, '#lmTotalClock'));
const side = await page.$eval('#l10Side', (e) => { const r = e.getBoundingClientRect(), m = document.querySelector('.l10Main').getBoundingClientRect(); return { vis: getComputedStyle(e).display !== 'none', right: r.left >= m.right - 2, w: Math.round(r.width) }; });
ok('on a wide screen the board is beside the meeting', side.vis && side.right && side.w > 400, JSON.stringify(side));
ok('every column of the board is on the screen — nothing slides sideways', await page.$eval('#l10Side .leadCols', (e) => e.scrollWidth <= e.clientWidth + 1) && !(await overflow(page)));
ok('the board shows the agenda item and the project', /Water pump keeps failing/.test(await txt(page, '#l10Side')) && /Staff retreat/.test(await txt(page, '#l10Side')));
await shot(page, '2-checkin-wide');

console.log('=== another leader’s phone follows ===');
const two = await open('dee', { tab: 'board' });
await two.page.waitForSelector('#lmRun.l10Run', { timeout: 8000 });
ok('someone without the part is in the same L10 meeting', (await two.page.$$eval('.l10Part', (l) => l.map((x) => x.getAttribute('data-l10part')).join())) === 'checkin,score,todos,rocks,headlines,issues,wrap');
ok('on a phone the board is behind a button', !(await two.page.$eval('#l10Side', (e) => getComputedStyle(e).display !== 'none')) && await two.page.isVisible('#l10BoardBtn'));
await two.page.click('#l10BoardBtn'); await wait(two.page, 300);
const cols = await two.page.$eval('#l10Side .leadCols', (e) => ({ fit: e.scrollWidth <= e.clientWidth + 1, n: e.children.length, two: getComputedStyle(e).gridTemplateColumns.split(' ').length }));
ok('the board opens over the meeting, all of it on the screen, two columns a row', cols.fit && cols.two === 2 && !(await overflow(two.page)), JSON.stringify(cols));
await shot(two.page, '3-board-phone');
await two.page.click('#l10BoardClose'); await wait(two.page, 250);
ok('and closes back to the meeting', !(await two.page.$eval('#l10Side', (e) => getComputedStyle(e).display !== 'none')));

console.log('=== last week’s tasks come before the rocks ===');
await page.click('#lmNext'); await wait(page, 600); await page.click('#lmNext'); await wait(page, 600);
ok('part 3 is last week’s tasks', (await page.$eval('.l10Part.now', (e) => e.getAttribute('data-l10part'))) === 'todos' && /3 of 7 · Last week’s tasks/.test(await txt(page, '.l10Now')));
ok('a bar, and how many are done', !!(await page.$('.l10Prog')) && /1 of 2 done \(50%\)/.test(await txt(page, '.l10PartBody')), (await txt(page, '.l10PartBody')).slice(0, 80));
ok('the parts behind are ticked and say where they stand', (await page.$$('.l10Part.past')).length === 2 && /here/.test(await txt(page, '.l10Part[data-l10part="checkin"] .l10Sum')));
await shot(page, '4-tasks');

console.log('=== rocks & projects: only what needs us ===');
await page.click('#lmNext'); await wait(page, 600);
ok('part 4 is rocks & projects, with 30 minutes', (await page.$eval('.l10Part.now', (e) => e.getAttribute('data-l10part'))) === 'rocks' && / \/ 30:00/.test(await txt(page, '#lmPartClock')));
const needs = await page.$$eval('#l10Rocks > .l10Item', (l) => l.map((x) => x.getAttribute('data-l10item')));
ok('the rock with nothing planned needs us', needs.length === 1 && needs[0] === 'rock|' + R1 && /nothing planned/.test(await txt(page, '#l10Rocks > .l10Item')), needs.join());
ok('the rest are folded to one line', /2 on track, with work planned/.test(await txt(page, '#l10Fine')) && /Hire a campus director · Staff retreat/.test(await txt(page, '.l10FineList')));
await page.click('[data-l10open="rock|' + R1 + '"]'); await wait(page, 200);
ok('it opens to its tasks and Give out a task', /No open tasks/.test(await txt(page, '.l10Item.open')) && !!(await page.$('.l10Give')));
await page.fill('[data-l10givein="rock|' + R1 + '"]', 'Call the roof supplier');
await page.click('[data-l10who="rock|' + R1 + '|st_o"]'); await wait(page, 150);
await page.fill('#l10Due_' + R1, addDays(today, 3));
await shot(page, '5-rocks-give');
await page.click('[data-l10give="rock|' + R1 + '"]'); await wait(page, 900);
const gt = (mem.gpTasks.tasks || []).find((t) => t.title === 'Call the roof supplier');
ok('the task is given out: Oli’s GP task, with the day, carrying the rock', gt && gt.rockId === R1 && gt.assignees[0] === 'st_o' && gt.due === addDays(today, 3));
ok('now every rock and project has work planned', /Every rock and project is on track/.test(await txt(page, '#l10Rocks')) && /3 on track/.test(await txt(page, '#l10Fine')));
ok('the part says a task was given out', /1 given out/.test(await txt(page, '.l10Part.now .l10Sum')));
await page.click('#l10Fine'); await wait(page, 200);
ok('opened again, the task is under the rock', /Call the roof supplier/.test(await txt(page, '.l10Item.open')) && /Oli/.test(await txt(page, '.l10Item.open')));
await page.click('[data-l10st="' + R2 + '|off"]'); await wait(page, 1200);
ok('off track asks why, in one line', !!(await page.$('#l10WhyIn')) && (mem.rocks.rocks.find((x) => x.id === R2) || {}).status === 'off');
ok('and it is on the agenda by itself', mem['leadBoard:siemreap'].cards.some((c) => c.title === 'Rock off track: Hire a campus director' && c.type !== 'project'));
await page.fill('#l10WhyIn', 'Two candidates pulled out.'); await page.click('[data-l10whysave="' + R2 + '"]'); await wait(page, 1200);
ok('the why is kept on the rock and shown', (mem.rocks.rocks.find((x) => x.id === R2) || {}).why === 'Two candidates pulled out.' && /Why: “Two candidates pulled out\.”/.test(await txt(page, '#l10Rocks')));
ok('and on its agenda card', /Two candidates pulled out\./.test((mem['leadBoard:siemreap'].cards.find((c) => c.title === 'Rock off track: Hire a campus director') || {}).notes || ''));
ok('the board beside the meeting shows it', /Rock off track: Hire a campus director/.test(await txt(page, '#l10Side')));
ok('it now needs us', (await page.$$eval('#l10Rocks > .l10Item', (l) => l.map((x) => x.getAttribute('data-l10item')).join())).indexOf('rock|' + R2) > -1);
await shot(page, '6-rocks-off');

console.log('=== anything else, and the wrap-up ===');
await page.click('#lmNext'); await wait(page, 600); await page.click('#lmNext'); await wait(page, 600);
ok('part 6 is “Anything else”, with the off-track rock and its why', (await page.$eval('.l10Part.now', (e) => e.getAttribute('data-l10part'))) === 'issues' && /Rock off track: Hire a campus director/.test(await txt(page, '#lmIssues')));
await page.click('[data-lmrank]:has-text("Rock off track")'); await wait(page, 600);
await page.click('#lmWork'); await wait(page, 700);
ok('working on it shows the why', /Two candidates pulled out\./.test(await txt(page, '#lmIds')));
await page.fill('#lmDecision', 'Ask the Poipet team for names.'); await page.click('#lmSolve'); await wait(page, 900);
await shot(page, '7-anything-else');
await page.click('#lmNext'); await wait(page, 600);
ok('part 7: the new task is read back', (await page.$eval('.l10Part.now', (e) => e.getAttribute('data-l10part'))) === 'wrap' && /Call the roof supplier/.test(await txt(page, '#lmNewTodos')));
await page.click('#lmNewTodos [data-lmbig3]'); await wait(page, 900);
ok('⭐ puts it into its owner’s big 3', (mem.goals || []).some((g) => g.staffId === 'st_o' && (g.items || []).some((i) => i && /^task\|/.test(i.ref || ''))) && /✓/.test(await txt(page, '#lmNewTodos [data-lmbig3]')));
await page.selectOption('[data-lmrate="st_a"]', '9'); await wait(page, 600);
await shot(page, '8-wrap');
await page.click('#lmEnd'); await page.waitForSelector('#l10Done', { timeout: 8000 });
const recap = await txt(page, '#l10Recap');
ok('the end is a recap to copy', /Leadership meeting/.test(recap) && /Last week’s tasks: 1 of 2 done/.test(recap) && /Off track:\n• Hire a campus director — Two candidates pulled out\./.test(recap) && /Decided:\n• Rock off track: Hire a campus director — Ask the Poipet team for names\./.test(recap) && /Who took what:\n• Oli: Call the roof supplier/.test(recap) && /⭐ Big 3 this week:\n• Oli: Call the roof supplier/.test(recap) && /We rated it 9\/10/.test(recap), recap);
ok('with the numbers of the meeting and a Copy button', /1\s*new tasks/.test(await txt(page, '.l10Stats')) && /1\s*in big 3/.test(await txt(page, '.l10Stats')) && !!(await page.$('#l10Copy')));
await shot(page, '9-recap');
await page.click('#l10DoneOk'); await wait(page, 300);
ok('Done puts the meeting page back', !(await page.$('#l10Done')) && !!(await page.$('#lmStart')));
ok('the other phone is out of the meeting too, once it looks again', await (async () => { await two.page.click('#lmRefresh').catch(() => {}); await wait(two.page, 900); return !(await two.page.$('#lmRun')); })());

console.log('=== someone without the part ===');
ok('sees the usual meeting page, and starts the usual meeting', !(await two.page.$('#l10Before')) && !/one page/.test(await txt(two.page, '.lmHead')));
await two.page.click('#lmStart'); await two.page.waitForSelector('#lmRun', { timeout: 8000 });
ok('one part a screen, as before', !(await two.page.$('.l10Run')) && (await two.page.$$('.lmDot')).length === 7 && !mem['leadMeet:siemreap'].run.l10);
await call('leadMeetEnd', D.concat([{ cancel: true }]));

console.log('=== Khmer, and a small phone ===');
const km = await open('ada', { tab: 'board', beta: true, lang: 'km', width: 320, height: 640 });
await km.page.waitForSelector('#lmStart', { timeout: 8000 });
await km.page.click('#lmStart'); await km.page.waitForSelector('#lmRun.l10Run', { timeout: 8000 });
ok('the parts are named in Khmer', /កិច្ចការសប្តាហ៍មុន/.test(await txt(km.page, '.l10Part[data-l10part="todos"]')) && /ថ្មធំ និងគម្រោង/.test(await txt(km.page, '.l10Part[data-l10part="rocks"]')));
ok('nothing is wider than a 320px phone', !(await overflow(km.page)));
for (let i = 0; i < 3; i++) { await km.page.click('#lmNext'); await wait(km.page, 600); }
ok('nor on rocks & projects', (await km.page.$eval('.l10Part.now', (e) => e.getAttribute('data-l10part'))) === 'rocks' && !(await overflow(km.page)));
await shot(km.page, '10-khmer-320');
await call('leadMeetEnd', A.concat([{ cancel: true }]));

ok('no script errors', errors.length === 0, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
