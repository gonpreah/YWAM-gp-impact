/* Campus Leadership on My Ministry, in the browser — phone and desktop.

   No weekly numbers: the section opens on its OKRs as the dashboard
   (progress, objectives, key results, how many meeting cards each has done),
   and the Monday meeting board — standing agenda items, columns, focus
   areas, cards with an owner, due date and the OKR they serve, moved with
   arrows (or dragged on a computer), added and edited, and the board itself
   edited: columns renamed and added, focus areas, standing items. Every name
   is made up. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { testNow, pinClock } from './clock.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const NOW = testNow('2026-10-07');   // week 41: Q4
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = req.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(PUBLIC, p);
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(4490, r));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const base = { campus: 'siemreap', photo: '', mentorId: '', isAdmin: false, leads: [], ministries: [], staffType: 'campus', role: '' };
const DEE = { ...base, id: 'st_d', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director' };
const OLI = { ...base, id: 'st_o', name: 'Oli Overseer', username: 'oli', dept: 'Campus Leadership', ministry: 'Community Service' };
/* Leadership's rocks for the quarter (they replaced the OKRs, Nov 2026): two of its own and one that is another department's */
const RK = (id, dept, title, status, owner) => ({ id, campus: 'siemreap', dept, ministry: '', owner: owner || '', year: 2026, q: 4, title, status, note: '', by: 'st_d', at: '', updated: '' });
const ROCKS = [RK('k1', 'Campus Leadership', 'Healthy finances', 'on', 'st_o'), RK('k2', 'Campus Leadership', 'Construction started', 'off'), RK('k3', 'Community Service', 'Not leadership', 'on')];
const OKRS = [
  { id: 'o1', campus: 'siemreap', quarter: 4, dept: 'Campus Leadership', objective: 'Healthy finances', krs: [{ text: 'Budget approved', metricKey: '', target: 0, manual: 50, group: '', kind: '', current: 0 }, { text: 'Donors met', metricKey: '', target: 10, manual: 0, group: '', kind: 'count', current: 5 }] },
  { id: 'o2', campus: 'siemreap', quarter: 4, dept: 'Campus Leadership', objective: 'Construction started', krs: [{ text: 'Permit', metricKey: '', target: 0, manual: 0, group: '', kind: '', current: 0 }] },
  { id: 'o3', campus: 'siemreap', quarter: 4, dept: 'Community Service', objective: 'Not leadership', krs: [] },
];
const browser = await chromium.launch({ executablePath: CHROMIUM });
async function open(who, viewport) {
  const ctx = await browser.newContext({ viewport: viewport ? { width: viewport.width, height: viewport.height } : { width: 390, height: 900 }, hasTouch: !!(viewport && viewport.touch) });
  await pinClock(ctx, NOW);
  const page = await ctx.newPage();
  const errors = [], sent = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.googleapis|ERR_CERT|ERR_CONNECTION/.test(m.text())) errors.push('console: ' + m.text()); });
  const board = { cols: [{ id: 'agenda', title: 'Agenda', done: false }, { id: 'doing', title: 'In progress', done: false }, { id: 'done', title: 'Done', done: true }],
    areas: [{ id: 'finances', title: 'Siem Reap finances' }, { id: 'ministries', title: 'Siem Reap ministries' }, { id: 'construction', title: 'Construction' }],
    standing: [{ id: 'updates', title: 'Department and ministry updates' }, { id: 'events', title: 'Events coming up' }],
    cards: [
      { id: 'c1', title: 'Budget draft', type: 'project', col: 'doing', area: 'finances', owner: 'st_o', due: '2026-10-01', okrId: 'o1', notes: '',
        tasks: [{ id: 't1', text: 'Get last year’s numbers', done: true, owner: '', due: '' }, { id: 't2', text: 'Meet the treasurer', done: false, owner: 'st_d', due: '2026-10-09' }] },
      { id: 'c2', title: 'Donor list', type: 'project', col: 'done', area: 'finances', owner: 'st_d', due: '', okrId: 'o1', notes: '', doneAt: '2026-10-05T01:00:00Z' },
      { id: 'c3', title: 'Christmas outreach', type: 'agenda', col: 'agenda', area: 'ministries', owner: '', due: '', okrId: '', notes: '' },
    ], notes: [{ date: '2026-09-28', text: 'Older notes', updated: '2026-09-28T03:00:00Z', updatedBy: 'st_o' }] };
  let n = 0;
  await ctx.route('**/.netlify/functions/api', r => {
    const b = JSON.parse(r.request().postData() || '{}'); sent.push(b);
    let out = { ok: true };
    const bo = () => ({ ok: true, campus: 'siemreap', ...JSON.parse(JSON.stringify(board)) });
    if (b.fn === 'getMyBoot') out = { ok: true, staff: who, profile: {}, roster: [DEE, OLI], logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [],
      ministry: { ok: true, campus: 'siemreap', dept: who.dept, ministry: who.ministry, entries: {}, daily: {}, prev: {}, pins: [] }, personal: { ok: true, entries: {} },
      trips: { ok: true, trips: [], totals: {} }, tripRequests: [], base: { leader: false, entries: { siemreap: {} }, okrs: OKRS, survey: [], metricOverrides: [] }, rocks: ROCKS };
    else if (b.fn === 'getData') out = { entries: {}, okrs: OKRS, survey: [] };
    else if (b.fn === 'getLeadBoard') out = bo();
    else if (b.fn === 'getLeadMeeting') out = { ok: true, campus: 'siemreap', parts: ['checkin', 'score', 'rocks', 'headlines', 'todos', 'issues', 'wrap'], minutes: { checkin: 5, score: 5, rocks: 5, headlines: 5, todos: 5, issues: 60, wrap: 5 },
      score: [], rocks: ROCKS.filter(x => x.dept === 'Campus Leadership'), headlines: [], past: [], weeks: [], run: null, year: 2026, q: 4, board: bo() };
    else if (b.fn === 'saveLeadCard') { const c = { ...b.args[2] }; if (!c.id) c.id = 'new' + (++n); const i = board.cards.findIndex(x => x.id === c.id); if (i > -1) board.cards[i] = c; else board.cards.push(c); out = { ...bo(), saved: c }; }
    else if (b.fn === 'saveLeadTask') { const c = board.cards.find(x => x.id === b.args[2]); c.tasks = c.tasks || []; const tk = { ...b.args[3] }; if (!tk.id) { tk.id = 'nt' + (++n); c.tasks.push(tk); } else c.tasks[c.tasks.findIndex(x => x.id === tk.id)] = tk; out = { ...bo(), saved: tk, card: c.id }; }
    else if (b.fn === 'deleteLeadTask') { const c = board.cards.find(x => x.id === b.args[2]); c.tasks = c.tasks.filter(x => x.id !== b.args[3]); out = bo(); }
    else if (b.fn === 'saveLeadNote') { const nt = b.args[2], prev = board.notes.find(x => x.date === nt.date);
      if (prev && prev.updated !== nt.since && prev.updatedBy !== who.id) out = { ...bo(), ok: false, err: 'changed', latest: prev };
      else { const rec = { date: nt.date, text: nt.text, updated: '2026-10-07T0' + (++n % 10) + ':00:00Z', updatedBy: who.id }; board.notes = board.notes.filter(x => x.date !== nt.date).concat([rec]); out = { ...bo(), saved: rec }; } }
    else if (b.fn === 'deleteLeadCard') { board.cards = board.cards.filter(x => x.id !== b.args[2]); out = bo(); }
    else if (b.fn === 'saveLeadSettings') { const st = b.args[2]; board.cols = st.cols.map((c, i) => ({ ...c, id: c.id || 'col' + i })); board.areas = st.areas.map((a, i) => ({ ...a, id: a.id || 'ar' + i })); board.standing = st.standing.filter(x => x.title).map((a, i) => ({ ...a, id: a.id || 'st' + i })); out = bo(); }
    else if (b.fn === 'saveRock') { const y = b.args[2], i = ROCKS.findIndex(x => x.id === y.id); if (i > -1) Object.assign(ROCKS[i], y); out = { ok: true, saved: y.id, rocks: ROCKS }; }
    else if (b.fn === 'getMinistryFor') out = { ok: true, entries: {}, daily: {}, prev: {}, pins: [] };
    else if (b.fn === 'getMySchedules') out = { ok: true, now: {}, next: {}, canEdit: {} };
    else if (/^getMy/.test(b.fn)) out = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
  });
  await page.addInitScript(u => (sessionStorage.setItem('gp-lw-tab', 'board'), localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' }))), who.username);
  await page.goto('http://localhost:4490/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('.hero', { timeout: 15000 });
  await page.waitForTimeout(500);
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(700);
  return { ctx, page, errors, sent, board };
}
/* Dec 2026: the Meeting tab (the key is still `board`) opens on the meeting; the Kanban opens from its rows, on Issues — "All" shows every card */
const hub = async (page) => { for (const b of ['#leadBack', '#lmHubBack']) if (await page.$(b)) { await page.click(b); await page.waitForTimeout(300); } };
const boardAll = async (page) => { await hub(page); await page.click('[data-leadtab="board"]'); await page.waitForTimeout(250); await page.click('[data-leadfilter="all"]'); await page.waitForTimeout(250); };
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

console.log('=== the rocks: a tile on the dashboard, a tab of their own (they replaced the OKRs, Nov 2026) ===');
const { ctx, page, errors, sent, board } = await open(DEE);
ok('My Ministry opens on Campus Leadership, on the Board tab kept from last time', /Campus Leadership/.test(await page.$eval('#mmBanner', e => e.textContent)) && !!(await page.$('.lwSeg [data-lwtab="board"].on')));
ok('no weekly numbers: no week strip, no number boxes', !(await page.$('#mmWeekCard')) && !(await page.$('#kpiInputBtn')) && !(await page.$('.wkStrip')));
ok('the Meeting tab opens on the meeting: Start, its parts as rows — no tabs inside it (Dec 2026)', !(await page.$('.leadTabs')) && !!(await page.$('#lmStart')) && (await page.$$('#lmHub .lmHubRow')).length === 9 && /Meeting/.test(await page.$eval('.lwSeg [data-lwtab="board"]', e => e.textContent)));
await page.click('.lwSeg [data-lwtab="base"]'); await page.waitForTimeout(500);
ok('the dashboard\'s Rocks tile: how many of this quarter\'s are on track, 1 of 2 — no percentage', /Q4 Rocks/.test(await page.$eval('#lbOkrTile', e => e.textContent)) && (await page.$eval('#lbOkrTile .mmTileNum', e => e.textContent)) === '1/2' && !/%|OKR/.test(await page.$eval('#lbOkrTile', e => e.textContent)));
await page.click('#lbOkrTile'); await page.waitForTimeout(500);
ok('… tapping it opens the Rocks tab: Campus Leadership\'s rocks, not another department\'s', !!(await page.$('.lwSeg [data-lwtab="okrs"].on')) && /Healthy finances/.test(await page.$eval('#rocksTab', e => e.innerText)) && !/Not leadership/.test(await page.$eval('#rocksTab [data-rkscope]', e => e.innerText)) && !/OKR/.test(await page.$eval('#main', e => e.innerText)));
await page.click('.lwSeg [data-lwtab="board"]'); await page.waitForTimeout(500);

console.log('=== the Monday meeting board ===');
await boardAll(page);
ok('the standing agenda items for every Monday', /Department and ministry updates/.test(await page.$eval('#leadStanding', e => e.textContent)) && /Events coming up/.test(await page.$eval('#leadStanding', e => e.textContent)));
ok('the next meeting is the meeting day — Monday Oct 12 (Monday since Dec 2026)', /Next meeting\s*Monday Oct 12/i.test(await page.$eval('.leadHead', e => e.textContent)));
const cols = await page.$$eval('[data-leadcol]', c => c.map(x => x.getAttribute('data-leadcol') + ':' + x.querySelectorAll('[data-leadcard]').length));
ok('three columns with their cards', cols.join() === 'agenda:1,doing:1,done:1', cols.join());
const heads = await page.$$eval('.leadCardCols .leadColHead', h => h.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
ok('each column says what it is and how many', heads.join(' | ') === 'Agenda1 | In progress1 | Done1' || heads.join(' | ') === 'Agenda 1 | In progress 1 | Done 1', heads.join(' | '));
const fit = await page.evaluate(() => { const b = document.querySelector('.leadCols'); return { all: [].every.call(b.querySelectorAll('.leadCol'), c => { const r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; }), scroll: b.scrollWidth > b.clientWidth + 1 }; });
ok('on a phone all three columns fit side by side — no sliding', fit.all && !fit.scroll, JSON.stringify(fit));
const h1 = await page.$eval('[data-leadcard="c3"]', e => e.getBoundingClientRect().height);
ok('a card is small', h1 < 70, h1);
ok('a card shows its owner, late due date and tasks done — not more (an old OKR link is kept but no longer drawn)', await page.$eval('[data-leadcard="c1"]', e => e.querySelector('.leadWho').textContent === 'OO' && !!e.querySelector('.leadDue.late') && e.querySelector('.leadTaskCount').textContent === '☑ 1/2' && !e.querySelector('.leadOkrLine') && !/Siem Reap finances/.test(e.textContent)));
const segs = await page.$$eval('#leadBoard .leadFilters [data-leadfilter]', b => b.map(x => x.textContent.replace(/^[^A-Za-z]+/, '')));
ok('one slim “show” switch: Agenda / Projects / Mine / All', segs.join(' / ') === 'Agenda / Projects / Mine / All', segs.join(' / '));
ok('Edit the board sits with Add a card', !!(await page.$('.leadHead #leadEditBoard')) && !!(await page.$('.leadHead #leadNew')));
await page.click('[data-leadfilter="project"]'); await page.waitForTimeout(150);
ok('Projects shows only projects', (await page.$$eval('[data-leadcard]', c => c.map(x => x.getAttribute('data-leadcard')).sort().join())) === 'c1,c2');
await page.click('[data-leadfilter="mine"]'); await page.waitForTimeout(150);
ok('Mine: cards I own, and cards where I have an open task', (await page.$$eval('[data-leadcard]', c => c.map(x => x.getAttribute('data-leadcard')).sort().join())) === 'c1,c2');
await page.click('[data-leadfilter="all"]'); await page.waitForTimeout(150);

console.log('=== a card opens in a sheet, with its tasks ===');
await page.click('[data-leadcard="c1"]'); await page.waitForTimeout(250);
ok('tapping a card opens it in a sheet over the board', await page.$eval('#leadForm', e => getComputedStyle(e).position === 'fixed') && await page.$eval('[data-lf="title"]', e => e.value) === 'Budget draft' && !!(await page.$('#leadScrim')));
const trows = await page.$$eval('#leadFormTasks .leadTask', r => r.map(x => (x.classList.contains('done') ? '[x] ' : '[ ] ') + x.querySelector('.leadTaskTick').textContent.trim()));
ok('its tasks are listed — done ones ticked', trows.join(' | ') === '[x] Get last year’s numbers | [ ] Meet the treasurer', trows.join(' | '));
await page.click('[data-ltick="c1|t2"]'); await page.waitForTimeout(300);
let tsv = sent.filter(b => b.fn === 'saveLeadTask').pop();
ok('ticking a task saves just that task', tsv && tsv.args[2] === 'c1' && tsv.args[3].id === 't2' && tsv.args[3].done === true);
await page.fill('[data-ltnew="c1"]', 'Send the budget to the board'); await page.press('[data-ltnew="c1"]', 'Enter'); await page.waitForTimeout(300);
tsv = sent.filter(b => b.fn === 'saveLeadTask').pop();
ok('a task can be added (Enter)', tsv.args[2] === 'c1' && tsv.args[3].text === 'Send the budget to the board' && !tsv.args[3].id && (await page.$$('#leadFormTasks .leadTask')).length === 3);
await page.click('[data-ppickq="lt:c1:t1"]'); await page.fill('[data-ppickq="lt:c1:t1"]', 'o'); await page.waitForTimeout(200); await page.click('[data-ppickit="lt:c1:t1|st_o"]'); await page.waitForTimeout(300);
tsv = sent.filter(b => b.fn === 'saveLeadTask').pop();
ok('giving a task an owner saves it at once', tsv.args[3].id === 't1' && tsv.args[3].owner === 'st_o');
await page.click('[data-ltdel="c1|t1"]'); await page.waitForTimeout(300);
const tdl = sent.filter(b => b.fn === 'deleteLeadTask').pop();
ok('a task can be taken away', tdl && tdl.args[2] === 'c1' && tdl.args[3] === 't1' && (await page.$$('#leadFormTasks .leadTask')).length === 2);
ok('… and the card on the board keeps count', await page.$eval('[data-leadcard="c1"] .leadTaskCount', e => e.textContent) === '☑ 1/2');
await page.click('#leadScrim', { position: { x: 20, y: 20 } }); await page.waitForTimeout(200);
ok('tapping outside closes the sheet', !(await page.$('#leadForm')));
await page.click('#leadNew'); await page.waitForTimeout(200);
ok('a new card starts as an agenda item in the first column', await page.$eval('[data-lftype].on', b => b.getAttribute('data-lftype')) === 'agenda' && await page.$eval('[data-lfcol].on', b => b.getAttribute('data-lfcol')) === 'agenda');
await page.click('[data-lftype="project"]'); await page.waitForTimeout(100);
await page.fill('[data-ltnew=""]', 'Get two quotes'); await page.click('[data-ltadd=""]'); await page.waitForTimeout(150);
await page.fill('[data-ltnew=""]', 'Check the permit'); await page.press('[data-ltnew=""]', 'Enter'); await page.waitForTimeout(150);
ok('a new card can be given tasks before it is added', (await page.$$('#leadFormTasks .leadTask')).length === 2 && sent.filter(b => b.fn === 'saveLeadTask').length === 3);
await page.fill('[data-lf="title"]', 'Roof quote');
/* Dec 2026 (Andrew): who owns it is a drop-down, and picking someone or a date doesn't send the card back to its top */
ok('who owns it is a closed drop-down: “Choose someone ▾”, no list showing', await page.$eval('[data-ppickbox="lead"]', e => e.classList.contains('ppickDrop') && !e.classList.contains('open')) && !(await page.isVisible('[data-ppicklist="lead"]')) && /Choose someone/.test(await page.$eval('[data-ppickq="lead"]', e => e.placeholder)));
await page.$eval('#leadForm', e => { e.style.maxHeight = '320px'; e.scrollTop = 0; });
await page.$eval('[data-ppickq="lead"]', e => e.scrollIntoView({ block: 'center' }));
const sheetTop = await page.$eval('#leadForm', e => e.scrollTop);
await page.click('[data-ppickq="lead"]'); await page.waitForTimeout(150);
if (process.env.LB_SHOTS) await page.screenshot({ path: process.env.LB_SHOTS + '/open.png' });
ok('… a tap opens the list under it, without a redraw', await page.isVisible('[data-ppicklist="lead"] [data-ppickit="lead|st_d"]') && await page.$eval('[data-ppickbox="lead"]', e => e.classList.contains('open')) && await page.$eval('[data-lf="title"]', e => e.value) === 'Roof quote');
await page.fill('[data-ppickq="lead"]', 'd'); await page.waitForTimeout(200); await page.click('[data-ppickit="lead|st_d"]'); await page.waitForTimeout(300);
ok('… a tap on a name picks them and closes it: the field shows the name', await page.$eval('[data-ppickbox="lead"]', e => e.classList.contains('has') && !e.classList.contains('open')) && /\S/.test(await page.$eval('[data-ppickq="lead"]', e => e.placeholder)) && !!(await page.$('[data-ppickrm="lead|st_d"]')));
if (process.env.LB_SHOTS) await page.screenshot({ path: process.env.LB_SHOTS + '/picked.png' });
const afterPick = await page.$eval('#leadForm', e => e.scrollTop);
ok('… and the card stays where it was — it doesn’t jump to its top', sheetTop > 40 && Math.abs(afterPick - sheetTop) < 8, sheetTop + ' → ' + afterPick);
await page.fill('[data-lf="due"]', '2026-12-24'); await page.dispatchEvent('[data-lf="due"]', 'change'); await page.waitForTimeout(300);
ok('… nor when a date is picked', Math.abs((await page.$eval('#leadForm', e => e.scrollTop)) - sheetTop) < 8);
await page.$eval('#leadForm', e => { e.style.maxHeight = ''; });
ok('the card form no longer asks which OKR it moves forward', !(await page.$('[data-lf="okrId"]')));
/* Dec 2026: a project belongs to a rock */
const cardsBefore = sent.filter(b => b.fn === 'saveLeadCard').length;
ok('a project asks which rock it moves forward — this quarter’s and next, by department', (await page.$$eval('[data-lf="rockId"] option', o => o.map(x => x.value))).includes('k1') && (await page.$$eval('[data-lf="rockId"] optgroup', g => g.map(x => x.label))).includes('Campus Leadership'));
await page.click('#leadSave'); await page.waitForTimeout(300);
ok('… and with no rock picked it is not saved', sent.filter(b => b.fn === 'saveLeadCard').length === cardsBefore && !!(await page.$('#leadForm')));
await page.selectOption('[data-lf="rockId"]', 'k1'); await page.waitForTimeout(200);
await page.click('#leadSave'); await page.waitForTimeout(300);
let sv = sent.filter(b => b.fn === 'saveLeadCard').pop();
ok('the card form has no focus area (Nov 2026, Andrew)', !(await page.$('[data-lf="area"]')));
ok('the card is saved with its owner and tasks', sv && sv.args[2].title === 'Roof quote' && sv.args[2].owner === 'st_d' && !sv.args[2].okrId && sv.args[2].col === 'agenda' && sv.args[2].rockId === 'k1' && sv.args[2].tasks.map(x => x.text).join() === 'Get two quotes,Check the permit', JSON.stringify(sv && sv.args[2]));
await page.click('[data-leadcard="c3"]'); await page.waitForTimeout(250);
await page.click('[data-lfcol="doing"]'); await page.fill('[data-lf="notes"]', 'Ask the churches'); await page.click('#leadSave'); await page.waitForTimeout(300);
sv = sent.filter(b => b.fn === 'saveLeadCard').pop();
ok('in the sheet a card can be edited and moved to another column', sv.args[2].id === 'c3' && sv.args[2].notes === 'Ask the churches' && sv.args[2].col === 'doing' && !(await page.$('#leadForm')));

console.log('=== hold and drag ===');
const drag = async (id, toCol) => {
  const a = await (await page.$('[data-leadcard="' + id + '"]')).boundingBox(), b = await (await page.$('[data-leadcol="' + toCol + '"]')).boundingBox();
  await page.mouse.move(a.x + 10, a.y + 10); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + 40, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(400);
};
const before = sent.filter(b => b.fn === 'saveLeadCard').length;
await drag('c3', 'done');
sv = sent.filter(b => b.fn === 'saveLeadCard').pop();
ok('dragging a card onto another column moves it, and says so', sent.filter(b => b.fn === 'saveLeadCard').length === before + 1 && sv.args[2].id === 'c3' && sv.args[2].col === 'done' && /Moved to Done/.test(await page.$eval('#msg', e => e.textContent)) && !(await page.$('#leadForm')) && !(await page.$('.leadGhost')));
await drag('c3', 'done');
ok('dropping it back on its own column does nothing', sent.filter(b => b.fn === 'saveLeadCard').length === before + 1 && !(await page.$('#leadForm')));
ok('no sideways page scroll on a phone', !(await overflow(page)));
await drag('c3', 'doing');

console.log('=== meeting notes ===');
await hub(page); await page.click('[data-leadtab=\"notes\"]'); await page.waitForTimeout(300);
ok('a Meeting notes tab opens on this week’s Monday', /Monday Oct 5/.test(await page.$eval('.leadNoteDate', e => e.textContent)) && /This week’s meeting/.test(await page.$eval('.leadNoteDate', e => e.textContent)));
ok('earlier weeks with notes are a tap away', !!(await page.$('[data-lndate="2026-09-28"]')));
const rkLine = await page.$eval('#leadNoteRocks summary', e => e.textContent.replace(/\s+/g, ' ').trim());
ok('the quarter’s rocks sit in one quiet line above the notes, closed', /^🪨 Q4 Rocks · 1 of 2 on track/.test(rkLine) && !(await page.$eval('#leadNoteRocks', d => d.open)) && !(await page.isVisible('.leadNoteOkrRow')), rkLine);
await page.click('#leadNoteRocks summary'); await page.waitForTimeout(150);
const rkRows = await page.$$eval('.leadNoteOkrRow', r => r.map(x => x.textContent.trim()));
ok('tapped, each leadership rock with where it stands (not other departments’)', rkRows.length === 2 && /^Healthy finances.*On track$/.test(rkRows[0]) && /^Construction started.*Off track$/.test(rkRows[1]), rkRows.join(' | '));
await page.click('#leadNoteStart'); await page.waitForTimeout(200);
const started = await page.$eval('#leadNoteText', e => e.value);
ok('“Start from the agenda” lays out the standing items and the agenda items waiting (not projects)', started === 'Department and ministry updates\n- \nEvents coming up\n- ', JSON.stringify(started));
await page.fill('#leadNoteText', 'Department and ministry updates\n- Cafe needs a new fridge\n- Plan the staff retreat\nEvents coming up\n- Meet the treasurer');
await page.waitForTimeout(500);
const lines = await page.$$eval('.leadLine', l => l.map(x => x.querySelector('.leadLineText').textContent + (x.querySelector('.leadLineDone') ? ' ✓' : '')));
ok('each line can go on the board — standing headings are skipped, and a line already a task says so', lines.join(' | ') === 'Cafe needs a new fridge | Plan the staff retreat | Meet the treasurer ✓', lines.join(' | '));
await page.click('[data-lnmake="agenda|0"]'); await page.waitForTimeout(400);
const nsv = sent.filter(b => b.fn === 'saveLeadNote').pop(); sv = sent.filter(b => b.fn === 'saveLeadCard').pop();
ok('turning a line into an agenda item saves the notes first, then adds the card from this meeting', nsv && nsv.args[2].date === '2026-10-05' && /Cafe needs a new fridge/.test(nsv.args[2].text) && sv.args[2].title === 'Cafe needs a new fridge' && sv.args[2].type === 'agenda' && sv.args[2].meeting === '2026-10-05' && sv.args[2].fromNotes === true);
ok('… and the line shows it is on the board', /On the board — /.test(await page.$eval('[data-lnline="0"]', e => e.textContent)));
await page.click('[data-lntask="1"]'); await page.waitForTimeout(200);
await page.selectOption('#leadLnCard', 'c3'); await page.click('[data-lntaskgo="1"]'); await page.waitForTimeout(400);
let tsv2 = sent.filter(b => b.fn === 'saveLeadTask').pop();
ok('a line can become a task on a card, tied to this meeting', tsv2.args[2] === 'c3' && tsv2.args[3].text === 'Plan the staff retreat' && tsv2.args[3].meeting === '2026-10-05' && /Task on “Christmas outreach”/.test(await page.$eval('[data-lnline="1"]', e => e.textContent)));
ok('“From this meeting” lists what came out of it', /Cafe needs a new fridge/.test(await page.$eval('#leadNotes', e => e.textContent)) && /Plan the staff retreat — Christmas outreach/.test(await page.$eval('#leadNotes', e => e.textContent)));
await page.click('[data-lnweek="-7"]'); await page.waitForTimeout(200);
ok('‹ goes back a week to its notes', /Monday Sep 28/.test(await page.$eval('.leadNoteDate', e => e.textContent)) && await page.$eval('#leadNoteText', e => e.value) === 'Older notes');
board.notes.find(x => x.date === '2026-09-28').updatedBy = 'st_o';
board.notes.find(x => x.date === '2026-09-28').text = 'Oli changed this'; board.notes.find(x => x.date === '2026-09-28').updated = '2026-10-07T09:59:00Z';
await page.fill('#leadNoteText', 'My edit'); await page.click('#leadNoteSave'); await page.waitForTimeout(400);
ok('if someone else saved those notes meanwhile, both versions are kept in the box to check', /Oli changed this[\s\S]*your notes[\s\S]*My edit/.test(await page.$eval('#leadNoteText', e => e.value)) && /saved these notes too/.test(await page.$eval('#msg', e => e.textContent)));
await page.click('#leadNoteSave'); await page.waitForTimeout(400);
ok('… then it saves', board.notes.find(x => x.date === '2026-09-28').updatedBy === 'st_d');
ok('no sideways page scroll on the notes', !(await overflow(page)));
await boardAll(page);

console.log('=== editing the board ===');
await page.click('#leadEditBoard'); await page.waitForTimeout(200);
ok('editing the board has no focus areas any more', !!(await page.$('[data-lsetadd="cols"]')) && !(await page.$('[data-lsetadd="areas"]')));
await page.fill('[data-lset="cols|0"]', 'This Monday');
await page.click('[data-lsetadd="cols"]'); await page.waitForTimeout(150);
await page.fill('[data-lset="cols|3"]', 'Parked');
await page.click('[data-lsetadd="standing"]'); await page.waitForTimeout(150);
await page.fill('[data-lset="standing|2"]', 'Prayer');
await page.click('#leadSetSave'); await page.waitForTimeout(300);
const st = sent.filter(b => b.fn === 'saveLeadSettings').pop();
ok('renamed and added columns and a standing item are saved', st && st.args[2].cols.map(c => c.title).join() === 'This Monday,In progress,Done,Parked' && st.args[2].cols[2].done && st.args[2].standing.some(a => a.title === 'Prayer'), JSON.stringify(st && st.args[2].cols));
ok('the board shows them', (await page.$$('[data-leadcol]')).length === 4 && /This Monday/.test(await page.$eval('[data-leadcol="agenda"] .leadColHead', e => e.textContent)) && /Prayer/.test(await page.$eval('#leadStanding', e => e.textContent)));
ok('no errors (phone)', errors.length === 0, errors.join(' | '));
await ctx.close();

console.log('=== a phone: hold, then drag ===');
{
  const { ctx, page, errors, sent } = await open(DEE, { width: 390, height: 844, touch: true });
  await boardAll(page);
  const touch = (id, type, x, y) => page.evaluate(([id, type, x, y]) => {
    const el = document.querySelector('[data-leadcard="' + id + '"]'); const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
    el.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true }));
  }, [id, type, x, y]);
  await page.$eval('[data-leadcol="doing"]', e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);   // the board is below the fold on a phone
  const a = await (await page.$('[data-leadcard="c3"]')).boundingBox(), b = await (await page.$('[data-leadcol="doing"]')).boundingBox();
  await touch('c3', 'touchstart', a.x + 10, a.y + 10); await page.waitForTimeout(100);
  await touch('c3', 'touchmove', a.x + 10, a.y + 60);
  await touch('c3', 'touchend', a.x + 10, a.y + 60); await page.waitForTimeout(300);
  ok('a finger that moves straight away is scrolling — nothing lifts or moves', !sent.some(x => x.fn === 'saveLeadCard') && !(await page.$('.leadGhost')));
  await touch('c3', 'touchstart', a.x + 10, a.y + 10); await page.waitForTimeout(450);
  ok('holding a card lifts it', !!(await page.$('.leadGhost')) && await page.$eval('[data-leadcard="c3"]', e => e.classList.contains('lifted')));
  await touch('c3', 'touchmove', b.x + b.width / 2, b.y + 40); await page.waitForTimeout(100);
  ok('dragging it over a column lights that column up', await page.$eval('[data-leadcol="doing"]', e => e.classList.contains('drop')));
  await touch('c3', 'touchend', b.x + b.width / 2, b.y + 40); await page.waitForTimeout(400);
  const mv = sent.filter(x => x.fn === 'saveLeadCard').pop();
  ok('letting go there moves it', mv && mv.args[2].id === 'c3' && mv.args[2].col === 'doing' && !(await page.$('.leadGhost')) && !(await page.$('#leadForm')));
  const c = await (await page.$('[data-leadcard="c1"]')).boundingBox();
  await touch('c1', 'touchstart', c.x + 10, c.y + 10); await page.waitForTimeout(80); await touch('c1', 'touchend', c.x + 10, c.y + 10); await page.waitForTimeout(300);
  ok('a quick tap opens the card', !!(await page.$('#leadForm')) && await page.$eval('[data-lf="title"]', e => e.value) === 'Budget draft');
  ok('no errors (phone touch)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log('=== desktop ===');
{
  const { ctx, page, errors } = await open(OLI, { width: 1280, height: 900 });
  ok('an overseer also opens on Campus Leadership', !!(await page.$('.lwSeg, #leadOkrs')));
  await boardAll(page);
  ok('desktop: wide, the columns side by side', await page.$eval('main', m => m.classList.contains('wide')) && (await page.$$eval('.leadCardCols .leadCol', c => c.map(x => Math.round(x.getBoundingClientRect().top)))).every((t, i, a) => t === a[0]) && !(await overflow(page)));
  await page.dragAndDrop('[data-leadcard="c3"]', '[data-leadcol="done"]'); await page.waitForTimeout(300);
  ok('desktop: a card can be dragged to another column', /Christmas outreach/.test(await page.$eval('[data-leadcol="done"]', e => e.textContent)));
  await hub(page); await page.click('[data-leadtab=\"notes\"]'); await page.waitForTimeout(300);
  ok('desktop: notes and “Put it on the board” side by side', await page.$eval('.leadNoteGrid', g => getComputedStyle(g).gridTemplateColumns.split(' ').length === 2) && !(await overflow(page)));
  ok('no errors (desktop)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
console.log('=== the rocks lane on top of the Kanban (Dec 2026) ===');
for (const vp of [{ width: 390, height: 900, touch: true, name: 'phone' }, { width: 1280, height: 900, name: 'desktop' }]) {
  const { ctx, page, errors, sent } = await open(DEE, vp);
  await boardAll(page);
  const shot = async (n) => { if (process.env.LB_SHOTS) await page.screenshot({ path: path.join(process.env.LB_SHOTS, vp.name + '-' + n + '.png'), fullPage: true }); };
  ok(vp.name + ': the lane is on top, with leadership\'s own rocks and not another department\'s', !!(await page.$('#leadRockLane')) && (await page.$$('[data-leadrock]')).length === 2 && !/Not leadership/.test(await page.$eval('#leadRockLane', e => e.textContent)) &&
    await page.evaluate(() => document.getElementById('leadRockLane').getBoundingClientRect().top < document.querySelector('.leadCardCols').getBoundingClientRect().top));
  ok(vp.name + ': three columns, To do · Doing · Done; an off-track rock says so and sits in Doing', (await page.$$eval('[data-leadrockcol]', c => c.map(x => x.getAttribute('data-leadrockcol')).join())) === 'todo,doing,done' &&
    /Off track/.test(await page.$eval('[data-leadrockcol="doing"] [data-leadrock="k2"]', e => e.textContent)) && !!(await page.$('[data-leadrockcol="todo"] [data-leadrock="k1"]')));
  ok(vp.name + ': nothing wider than the screen', !(await overflow(page)));
  await shot('1-lane');
  if (!vp.touch) {
    await page.dragAndDrop('[data-leadrock="k1"]', '[data-leadrockcol="done"]'); await page.waitForTimeout(400);
    const sv = sent.filter(x => x.fn === 'saveRock').pop();
    ok('desktop: dragging a rock to Done saves it as done, 100%', !!sv && sv.args[2].id === 'k1' && sv.args[2].status === 'done' && sv.args[2].pct === 100 && !!(await page.$('[data-leadrockcol="done"] [data-leadrock="k1"]')));
    await page.dragAndDrop('[data-leadrock="k1"]', '[data-leadrockcol="doing"]'); await page.waitForTimeout(400);
    const sv2 = sent.filter(x => x.fn === 'saveRock').pop();
    ok('desktop: … and back to Doing: on track again, under 100%', sv2.args[2].status === 'on' && sv2.args[2].stage === 'doing' && sv2.args[2].pct === 90 && !!(await page.$('[data-leadrockcol="doing"] [data-leadrock="k1"]')));
    await page.dragAndDrop('[data-leadcard="c3"]', '[data-leadcol="doing"]'); await page.waitForTimeout(300);
    ok('desktop: the cards under it still move between their own columns', /Christmas outreach/.test(await page.$eval('[data-leadcol="doing"]', e => e.textContent)));
    await shot('2-moved');
  }
  await page.click('[data-leadfilter="agenda"]'); await page.waitForTimeout(250);
  ok(vp.name + ': the Agenda filter has no rocks lane; Projects has', !(await page.$('#leadRockLane')) && (await page.click('[data-leadfilter="project"]'), await page.waitForTimeout(250), !!(await page.$('#leadRockLane'))));
  await page.click('[data-leadfilter="all"]'); await page.waitForTimeout(250);
  await page.click('#leadLaneOpen'); await page.waitForTimeout(400);
  ok(vp.name + ': Open the Rocks tab goes there', !!(await page.$('#rocksTab')));
  ok(vp.name + ': no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
await browser.close();
server.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
