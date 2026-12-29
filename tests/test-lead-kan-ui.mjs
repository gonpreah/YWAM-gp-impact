/* Leadership's board and agenda (teams/96-leadkan.js, Dec 2026, Andrew), in the browser against the real api.js: the board is rocks and
   projects only, the very ones in GP Tasks; the agenda is its own list and each thing on it becomes talked about, a task, a project or a
   rock; a one-off task needs only a person and a day. LK_SHOTS=<folder> saves pictures. Every name is made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('lead-kan-ui');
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
mem.beta = { open: { gptodo: { at: '', by: 'x' }, projects: { at: '', by: 'x' }, l10: { at: '', by: 'x' } }, off: { myscore: true, meetfun: true } };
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
  const ctx = await browser.newContext({ viewport: { width: opts.width || 390, height: opts.height || 860 }, hasTouch: false, timezoneId: 'Asia/Phnom_Penh' });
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



const SHOTS = process.env.LK_SHOTS || ''; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
const cards = () => mem['leadBoard:siemreap'].cards, card = (t) => cards().find((c) => c.title === t), projs = () => (mem.projects || { projects: [] }).projects, tasks = () => mem.gpTasks.tasks;
const col = (page, c, lane) => page.$$eval('[data-lklane="' + lane + '"] [data-lkcol="' + c + '"] .leadTitle', (l) => l.map((x) => x.textContent));
const drag = async (page, sel, to) => { const a = await (await page.$(sel)).boundingBox(), b = await (await page.$(to)).boundingBox(); await page.mouse.move(a.x + 20, a.y + 12); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + 30, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(700); };
await call('saveProject', D.concat([{ title: 'Base handbook', dept: 'Campus Leadership', ministry: '' }]));
await call('saveProject', D.concat([{ title: 'New coffee menu', dept: 'Community Service', ministry: 'Cafe' }]));
await call('saveLeadCard', D.concat([{ title: 'Who speaks on Friday?', type: 'agenda', col: 'agenda' }]));
await call('saveLeadCard', D.concat([{ title: 'Buy a second van', type: 'agenda', col: 'agenda', notes: 'The old one broke' }]));
await call('saveLeadCard', D.concat([{ title: 'Staff welcome week', type: 'agenda', col: 'agenda' }]));

console.log('=== the board: rocks and projects only ===');
let { page } = await open('dee', { tab: 'board' });
await page.waitForSelector('#lmHub'); ok('no “what is it about” when adding to the agenda', !(await page.$('.lmKinds')));
await shot(page, '1-meeting');
await page.click('[data-leadseg="kanban"]'); await page.waitForSelector('#lkBoard');
ok('To do · Doing · Done', (await page.$$eval('[data-lklane="rock"] .leadColHead span:first-child', (l) => l.map((x) => x.textContent).join())) === 'To do,Doing,Done');
ok('leadership’s rocks, and its projects', (await col(page, 'todo', 'rock')).length === 2 && (await col(page, 'todo', 'project')).includes('Base handbook'), JSON.stringify([await col(page, 'todo', 'rock'), await col(page, 'todo', 'project')]));
ok('nothing from the agenda is on it, nor another team’s project', !/Water pump|Friday|coffee menu/.test(await txt(page, '#lkPage')));
ok('an older project card of the board still shows', (await col(page, 'doing', 'project')).includes('Staff retreat'));
ok('nothing wider than the phone', !(await overflow(page))); await shot(page, '2-board');
await page.selectOption('#lkTeam', 'Community Service'); await wait(page);
ok('a department’s own work, from its drop-down', (await col(page, 'todo', 'project')).join() === 'New coffee menu'); await page.selectOption('#lkTeam', 'lead'); await wait(page);
await drag(page, '[data-lkk^="project|"]', '[data-lklane="project"] [data-lkcol="doing"]');
ok('dragged to Doing: the one GP Tasks shows moves too', projs().find((p) => p.title === 'Base handbook').status === 'doing' && (await col(page, 'doing', 'project')).includes('Base handbook'));
await page.click('[data-lkk^="project|"] .leadTitle'); await page.waitForSelector('#gdAddIn');
ok('a tap opens it in its place, still on the Meeting tab', await page.evaluate(() => S.view === 'ministry') && /Base handbook/.test(await txt(page, '#lkPage'))); await shot(page, '3-one');
await page.fill('#gdAddIn', 'Write the welcome page'); await page.press('#gdAddIn', 'Enter'); await wait(page, 800);
ok('a task typed there is the project’s', tasks().some((x) => x.title === 'Write the welcome page' && x.projId === projs().find((p) => p.title === 'Base handbook').id));
await page.click('#lkPage [data-gda="edit"]'); await page.waitForSelector('#gdSheet'); ok('Edit is GP Tasks’ own', /Whose is it/.test(await txt(page, '#gdSheet'))); await page.click('.gdScrim', { position: { x: 10, y: 10 } }); await wait(page, 300);
await page.click('#lkPage [data-gda="back"]'); await page.waitForSelector('#lkBoard'); ok('‹ Back is the board again', true);
await page.click('#lkNew'); await page.waitForSelector('#gdPName'); ok('＋ New asks project, rock or list, for leadership', (await page.$eval('#gdPTeam', (e) => e.value)) === 'siemreap|Campus Leadership|');
await page.fill('#gdPName', 'Paint the hall'); await page.click('#gdSheet [data-gda="pgo"]'); await wait(page, 900);
ok('… and it is there, and in GP Tasks', (await col(page, 'todo', 'project')).includes('Paint the hall') && projs().some((p) => p.title === 'Paint the hall' && p.dept === 'Campus Leadership'));

console.log('=== the agenda, on its own ===');
await page.click('[data-leadseg="meet"]'); await wait(page); await page.click('.lmHubRow[data-lmfilter="agenda"]'); await page.waitForSelector('#lkAgenda');
ok('a plain list', (await page.$$('.lkItem')).length === 4 && !(await page.$('#lkBoard'))); await shot(page, '4-agenda');
await page.fill('#lkAgIn', 'Holiday dates'); await page.press('#lkAgIn', 'Enter'); await wait(page, 700);
ok('one line adds to it', !!card('Holiday dates') && (await page.$$('.lkItem')).length === 5);
ok('… and it is in no list of tasks or projects', !tasks().some((x) => x.title === 'Holiday dates') && !projs().some((p) => p.title === 'Holiday dates')); ok('the box is empty again', (await page.inputValue('#lkAgIn')) === '');
const openIt = async (pg, t) => { await pg.click('[data-lkopen="' + card(t).id + '"]'); await wait(pg, 250); };
await openIt(page, 'Who speaks on Friday?'); await page.fill('[data-lkd^="dec:"]', 'Oli speaks'); await shot(page, '5-item'); await page.click('[data-lkbec^="talk"]'); await wait(page, 700);
ok('talked about: off the list, what was decided kept', card('Who speaks on Friday?').col === 'done' && /Oli speaks/.test(card('Who speaks on Friday?').notes) && (await page.$$('.lkItem')).length === 4);

console.log('=== in the meeting ===');
await page.click('#leadBack'); await wait(page); await page.click('#lmStart'); await page.waitForSelector('#lmRun.l10Run');
const part = async (k) => { await page.click('.l10Part[data-l10part="' + k + '"] .l10PartHead'); await wait(page, 700); };
await part('rocks');
ok('leadership’s shared projects are with its rocks', !!(await page.$('[data-l10item^="project|"]')) || /Paint the hall/.test(await txt(page, '#l10Rocks'))); 
const pid = projs().find((p) => p.title === 'Paint the hall').id; await page.click('[data-l10open="project|' + pid + '"]'); await wait(page, 250);
await page.fill('[data-l10givein="project|' + pid + '"]', 'Choose the colour'); await page.click('[data-l10who="project|' + pid + '|st_o"]'); await page.click('[data-l10give="project|' + pid + '"]'); await wait(page, 1200);
let g = tasks().find((x) => x.title === 'Choose the colour'); ok('a task given out for one is its own, and that person’s', g && g.projId === pid && g.assignees.join() === 'st_o', JSON.stringify(g));
await page.click('[data-lkone]'); await wait(page, 200); await page.fill('#lkW_one', 'Call the electrician'); await page.click('[data-lkgo="one"]'); await wait(page, 200); ok('someone has to do it', !tasks().some((x) => x.title === 'Call the electrician'));
await page.click('[data-lkwho="one|st_c"]').catch(() => page.click('[data-lkwho="one|st_o"]')); await shot(page, '6-rocks'); await page.click('[data-lkgo="one"]'); await wait(page, 1100);
g = tasks().find((x) => x.title === 'Call the electrician'); ok('a one-off task needs no project: a person and a day', g && !g.projId && !g.rockId && g.assignees.length === 1 && !!g.due, JSON.stringify(g));
await part('issues'); ok('the agenda, not a list of issues', (await page.$$('#lmIssues .lkItem')).length === 4); await shot(page, '7-in-meeting');
await openIt(page, 'Water pump keeps failing'); await page.click('[data-lkbec^="task"]'); await wait(page, 250); await page.fill('.lkGive input[type="text"]', 'Order a new pump'); await page.click('.lkItem [data-lkwho$="|st_o"]'); await shot(page, '8-give'); await page.click('.lkItem [data-lkgo]'); await wait(page, 1600);
g = tasks().find((x) => x.title === 'Order a new pump'); ok('it became a task, and left the agenda', g && g.assignees.join() === 'st_o' && card('Water pump keeps failing').col === 'done', JSON.stringify([g && g.assignees, card('Water pump keeps failing').col]));
await page.waitForFunction(() => S.gpt && pjT_().d); await openIt(page, 'Buy a second van'); await page.click('[data-lkbec^="project"]'); await page.waitForSelector('#gdPName'); await page.selectOption('#gdPTeam', 'siemreap|Community Service|'); await page.click('#gdSheet [data-gda="pgo"]'); await wait(page, 1600);
ok('it became a project, for the team it belongs to', projs().some((p) => p.title === 'Buy a second van' && p.dept === 'Community Service' && /broke/.test(p.note)) && card('Buy a second van').col === 'done');
await page.waitForFunction(() => S.gpt && pjT_().d); await openIt(page, 'Staff welcome week'); await page.click('[data-lkbec^="rock"]'); await page.waitForSelector('#gdPName'); await page.click('#gdSheet [data-gda="pgo"]'); await wait(page, 1600);
ok('it became a rock', mem.rocks.rocks.some((x) => x.title === 'Staff welcome week' && x.dept === 'Campus Leadership') && card('Staff welcome week').col === 'done');
ok('the meeting’s record has what came of each', mem['leadMeet:siemreap'].run.solved.length === 3, JSON.stringify(mem['leadMeet:siemreap'].run.solved));
await part('rocks'); ok('and the new rock is in the meeting', /Staff welcome week/.test(await txt(page, '#l10Rocks')));
await page.context().close();

console.log('=== wide, and in Khmer ===');
const lum = `(() => { const px = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return c.startsWith('color(') ? m.map((v, i) => i < 3 ? v * 255 : v) : m; }, L = (c) => { const f = c.slice(0,3).map((v) => { v /= 255; return v <= .03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }); return .2126*f[0]+.7152*f[1]+.0722*f[2]; }, bad = [];
  document.querySelectorAll('#lkAgenda *, #lkPage *').forEach((e) => { if (e.closest('.avatar,svg') || !e.offsetWidth || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; let b = e, bg; while (b) { bg = px(getComputedStyle(b).backgroundColor); if (bg.length < 4 || bg[3] === 1) break; b = b.parentElement; } if (!b) return; const a = L(px(getComputedStyle(e).color)), c = L(bg), r = (Math.max(a, c)+.05)/(Math.min(a, c)+.05); if (r < 4.45) bad.push([e.className, e.textContent.slice(0, 20), +r.toFixed(2)]); }); return bad; })()`;
for (const [lang, w, dark] of [['en', 1280, false], ['km', 320, false], ['km', 390, true]]) {
  const o = await open('dee', { tab: 'board', lang, width: w, height: 820 }); page = o.page; if (dark) await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  const seen = async (n) => { ok(n + ' ' + lang + ' ' + w + ': nothing runs off the screen', !(await overflow(page))); const cr = await page.evaluate(lum); ok(n + ' ' + lang + ' ' + w + ': everything is readable', !cr.length, JSON.stringify(cr.slice(0, 6))); await shot(page, n + '-' + lang + w); };
  await page.waitForSelector('#lmRun'); await page.click('.l10Part[data-l10part="issues"] .l10PartHead'); await wait(page, 900); const f = await page.$('.lkItem [data-lkopen]'); if (f) { await f.click(); await wait(page, 250); } await seen('meet');
  if (w < 900) { await page.click('#l10BoardBtn'); await wait(page); } await page.waitForSelector('#lkBoard'); await seen('side');
}
ok('no script errors', !errors.length, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
