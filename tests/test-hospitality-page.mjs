/* SR Hospitality in the browser, on a phone and a desktop.

   Drives the real teams.html against a small stand-in for the three
   hospitality calls: who gets the menu item and the My Ministry button (the
   Hospitality ministry and admins, not another ministry); the dashboard's
   tiles for tonight and its week / month / quarter bars with the busy and
   quiet seasons; team requests from the Teams Database with whether they fit
   ("Fits" / "Short by"), pending ones marked; "Book beds" opens a booking
   filled in from the team, "Pick beds for me" puts men in the men's room
   and women in the women's, and the saved booking marks the request booked;
   a bed someone else has those nights can't be picked; rooms and buildings
   are added from the Rooms tab. Nothing scrolls sideways. Made-up people. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { testNow, pinClock } from './clock.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const NOW = testNow('2026-10-12');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = req.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(PUBLIC, p);
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(4497, r));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const base = { campus: 'siemreap', photo: '', mentorId: '', isAdmin: false, leads: [] };
const HANA = { ...base, id: 'st_h', name: 'Hana Example', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality', role: 'Host', hospitality: true };
const ADMIN = { ...base, id: 'st_a', name: 'Adam Example', username: 'adam', dept: 'Campus Leadership', ministry: 'Campus Director', role: '', isAdmin: true, hospitality: true };
const hospDay = (n) => new Date(NOW.getTime() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const KIM = { ...base, id: 'st_k', name: 'Kim Example', username: 'kim', dept: 'Community Service', ministry: 'Cafe', role: '', hospitality: false };
const day = (n) => { const d = new Date(NOW); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const beds = (p, n, out) => Array.from({ length: n }, (_, i) => ({ id: p + i, label: String.fromCharCode(65 + i), out: out === i }));
const FIXTURE = () => ({
  buildings: [{ id: 'b1', name: 'Main House' }],
  rooms: [
    { id: 'r1', buildingId: 'b1', name: '101', style: 'male', notes: '', beds: beds('m', 4) },
    { id: 'r2', buildingId: 'b1', name: '102', style: 'female', notes: '', beds: beds('f', 4, 3) },   // bed D out of use
  ],
  bookings: [
    { id: 'k1', category: 'speaker', name: 'Pastor Example', from: day(-1), to: day(3), males: 1, females: 0, count: 1, family: false, bedIds: ['m0'], notes: '', tripId: '', permanent: false },
  ],
  trips: [
    { tripId: 'tt1', name: 'Example Church', country: 'Nowhere', from: day(1), to: day(6), size: 4, males: 2, females: 2, pending: true, portalStage: 'docs', candidateId: 'cd1', people: [{ name: 'Lee Leader', sex: '' }, { name: 'Max Member', sex: 'm' }, { name: 'Fay Member', sex: 'f' }, { name: 'Gia Member', sex: 'f' }] },
    { tripId: 'tt2', name: 'Huge Example Base', country: '', from: day(20), to: day(30), size: 30, males: 15, females: 15, pending: false, portalStage: '', candidateId: '' },
  ],
});

const browser = await chromium.launch({ executablePath: CHROMIUM });
async function open(who, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 900 }, deviceScaleFactor: opts.dpr || 1 });
  await pinClock(ctx, NOW);
  const page = await ctx.newPage(); page.setDefaultTimeout(8000);
  const errors = [], sent = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.googleapis|ERR_CERT|ERR_CONNECTION/.test(m.text())) errors.push('console: ' + m.text()); });
  const H = FIXTURE(); let n = 0;
  if (opts.extra) H.bookings.push(...opts.extra);
  if (opts.rooms) H.rooms.push(...opts.rooms);
  let hospOut = () => ({ ok: true, campus: 'siemreap', buildings: H.buildings, rooms: H.rooms, bookings: H.bookings,
    requests: H.trips.map(q => ({ ...q, bookingId: (H.bookings.find(k => k.tripId === q.tripId) || {}).id || '' }))
      .concat((opts.gone || []).filter(q => H.bookings.some(k => k.id === q.bookingId)))
      .concat((opts.stays || []).filter(q => !q.declined).map(q => ({ ...q, bookingId: (H.bookings.find(k => k.stayId === q.stayId) || {}).id || '' }))),
    changes: (opts.changes || []).filter(c => !c.done),
    mail: !!opts.mail, ready: H.ready || {},
    away: [{ staffId: 'st_k', name: 'Kim Example', from: hospDay(-2), to: hospDay(3), type: 'personal' }, { staffId: 'st_far', name: 'Sok Away', from: hospDay(12), to: hospDay(16), type: 'outside' }] });
  if (opts.schools) { const base = hospOut; hospOut = () => { const o = base(); o.requests = o.requests.concat(opts.schools.map(q => ({ ...q, bookingId: (H.bookings.find(k => k.schoolId === q.schoolId) || {}).id || '', booked: (H.bookings.find(k => k.schoolId === q.schoolId) || {}).count || 0 }))); return o; }; }
  await ctx.route('**/.netlify/functions/api', r => {
    const b = JSON.parse(r.request().postData() || '{}'); sent.push(b);
    let out = { ok: true };
    if (b.fn === 'getMyBoot') out = { ok: true, staff: who, profile: {}, roster: [HANA, ADMIN, KIM], logs: [], habits: null, mentees: [], mentorRequests: [],
      goals: [], checkins: [], ministry: { ok: true, campus: 'siemreap', dept: who.dept, ministry: who.ministry, entries: {}, daily: {}, prev: {}, pins: [] }, personal: { ok: true, entries: {} },
      trips: { ok: true, trips: [], totals: {}, reasons: { work: [], personal: [] }, hasMentor: false }, tripRequests: [],
      base: { leader: false, entries: { siemreap: {} }, okrs: [], survey: [], metricOverrides: [] }, hospNews: who.hospitality ? (opts.changes || []).filter(c => !c.done) : null };
    else if (b.fn === 'getData') out = { entries: {}, okrs: [], survey: [] };
    else if (b.fn === 'getHospitality') out = who.hospitality ? hospOut() : { ok: false, err: 'not_authorized' };
    else if (b.fn === 'hospSave') {
      const kind = b.args[2], rec = { ...b.args[3] };
      const list = kind === 'building' ? H.buildings : kind === 'room' ? H.rooms : H.bookings;
      if (!rec.id) rec.id = kind[0] + 'new' + (++n);
      if (kind === 'room') rec.beds = rec.beds.map((x, i) => ({ ...x, id: x.id || rec.id + '_' + i }));
      const i = list.findIndex(x => x.id === rec.id); if (i > -1) list[i] = rec; else list.push(rec);
      let mailed = '';
      if (opts.mail && rec.stayId && i === -1) (opts.stays || []).forEach(q => { if (q.stayId === rec.stayId && q.email) { q.mail = { ...(q.mail || {}), booked: NOW.toISOString() }; mailed = 'sent'; } });
      out = { ...hospOut(), saved: rec }; if (mailed) out.mailed = mailed;
    }
    else if (b.fn === 'hospCheck') {   // Arrived / Not here yet / Left / Undo / Ready, as api.js does them
      const [op, id] = b.args.slice(2), today = day(0);
      if (op === 'ready') H.ready = { ...(H.ready || {}), [id]: today };
      else { const k = H.bookings.find(x => x.id === id);
        if (op === 'in') { k.cameWas = { from: k.from }; k.from = today; k.came = today; }
        else if (op === 'late') { k.cameWas = k.cameWas || { from: k.from }; k.from = day(1); }
        else if (op === 'out') { k.wentWas = { to: k.to, permanent: k.permanent }; if (k.permanent || today < k.to) { k.to = today; k.permanent = false; } k.went = today; }
        else if (op === 'undo') { if (k.went) { k.to = k.wentWas.to; k.permanent = k.wentWas.permanent; delete k.went; } else { k.from = k.cameWas.from; delete k.came; delete k.cameWas; } } }
      out = hospOut();
    }
    else if (b.fn === 'opsGet') out = { ok: true, kind: 'hosp', year: NOW.getFullYear(), today: day(0), from: '2024-01-01', can: { write: true, lead: false }, beds: { total: 0, booked: { n: 0 }, teams: { n: 0, count: 0 }, schools: { n: 0, list: [] }, extra: 0 }, birthdays: { n: 0, staff: 0, teams: 0, soon: [] }, events: [] };
    else if (b.fn === 'hospChangeDone') { (opts.changes || []).forEach(c => { if (b.args[2] === 'all' || c.id === b.args[2]) c.done = true; }); out = hospOut(); }
    else if (b.fn === 'hospStayMail') out = { ...hospOut(), mailed: 'booked' };
    else if (b.fn === 'hospStayStatus') { (opts.stays || []).forEach(q => { if (q.stayId === b.args[2]) q.declined = b.args[3] === 'declined'; }); out = hospOut(); }
    else if (b.fn === 'hospStaffBeds') {
      const map = b.args[2];
      Object.keys(map).forEach(id => {
        const i = H.bookings.findIndex(k => k.category === 'staff' && k.permanent && k.bedIds.length === 1 && k.bedIds[0] === id);
        if (i > -1 && H.bookings[i].name !== map[id]) H.bookings.splice(i, 1);
        if (map[id] && !H.bookings.some(k => k.category === 'staff' && k.permanent && k.bedIds[0] === id)) H.bookings.push({ id: 'ks' + (++n), category: 'staff', name: map[id], from: day(0), to: '', permanent: true, males: 0, females: 0, count: 1, family: false, bedIds: [id], bedNames: {}, notes: '', tripId: '' });
      });
      out = hospOut();
    }
    else if (b.fn === 'hospMoveBed') {
      const [id, from, to] = b.args.slice(2), A = H.bookings.find(k => k.id === id);
      const B = to && H.bookings.find(k => k.id !== id && k.bedIds.includes(to) && k.from < A.to && A.from < k.to);
      if (B) B.bedIds = B.bedIds.map(x => x === to ? from : x);
      A.bedIds = from ? A.bedIds.map(x => x === from ? to : x).filter(Boolean) : A.bedIds.concat([to]);
      out = hospOut();
    }
    else if (b.fn === 'hospImport') out = { ...hospOut(), imported: { buildings: 1, rooms: 3, beds: 9, people: 5, skipped: [{ name: 'Taken Example', room: '102', with: 'Someone' }] } };
    else if (b.fn === 'hospDelete') { const kind = b.args[2]; const key = kind + 's'; H[key] = H[key].filter(x => x.id !== b.args[3]); out = hospOut(); }
    else if (b.fn === 'getMinistryFor') out = { ok: true, campus: 'siemreap', dept: b.args[2], ministry: b.args[3], entries: {}, daily: {}, prev: {}, pins: [] };
    else if (/^getMy/.test(b.fn)) out = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
  });
  await page.addInitScript(u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), who.username);
  if (opts.ops) await page.addInitScript(() => localStorage.setItem('gp-ops-test', '1'));   // Hospitality's own Dashboard on My Ministry
  await page.goto('http://localhost:4497/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('.hero', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page, errors, sent, H };
}
const menuItems = async (page) => { await page.click('#menuBtn'); await page.waitForTimeout(200);
  const ids = await page.$$eval('[data-menu-item]', bs => bs.map(b => b.getAttribute('data-menu-item'))); await page.click('#menuCloseBtn'); await page.waitForTimeout(150); return ids; };
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
/* Stays · Beds · Set up since Dec 2026: the old tab names, opened where they live now */
const goTab = async (page, x) => {
  const map = { dash: 'stays', req: 'stays', book: 'stays', cal: 'beds', rooms: 'setup', staff: 'setup' };
  await page.click('[data-hosptab="' + (map[x] || x) + '"]');
  if (x === 'req') { await page.waitForTimeout(80); await sec(page, 'need'); }
  if (x === 'rooms' || x === 'staff') { await page.waitForTimeout(100); await page.click('[data-hospsetup="' + x + '"]'); }
};
/* Stays in four tabs since 30 Dec 2026: need · coming · here · left */
const sec = async (page, x) => { await page.click('#hospSTabs [data-hosps="' + x + '"]'); await page.waitForTimeout(150); };
const secN = (page, x) => page.$eval('#hospSTabs [data-hosps="' + x + '"] b', e => +e.textContent);
const tile = (page, id) => page.$eval('[data-hosptile="' + id + '"] .mmTileNum', e => e.textContent.trim());

console.log('=== who gets in ===');
{
  const { ctx, page } = await open(KIM);
  ok('another ministry has no SR Hospitality in the menu', !(await menuItems(page)).includes('hosp'));
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(400);
  ok('… nor a button on My Ministry', !(await page.$('#goHosp')));
  await ctx.close();
}
{
  const { ctx, page, errors } = await open(ADMIN);
  ok('an admin has SR Hospitality in the menu', (await menuItems(page)).includes('hosp'));
  await page.click('#menuBtn'); await page.waitForTimeout(150);
  await page.click('[data-menu-item="hosp"]'); await page.waitForTimeout(500);
  ok('… and it opens the page', !!(await page.$('#hospPage .hospTabs')));
  ok('no errors (admin)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log('=== a Hospitality member, on a phone ===');
const { ctx, page, errors, sent, H } = await open(HANA);
ok('the menu has SR Hospitality', (await menuItems(page)).includes('hosp'));
await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(400);
await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForSelector('#mmTools');   // three tabs since Nov 2026: SR Hospitality is a button on Our tools
ok('My Ministry has the button, on Our tools', !!(await page.$('#mmTools #goHosp')));
await page.click('#goHosp'); await page.waitForTimeout(500);
ok('it loads the book once', sent.filter(b => b.fn === 'getHospitality').length === 1);
ok('the overview has a New booking button for quick access', !!(await page.$('[data-hosptab="stays"].on')) && !!(await page.$('#hospNewBtn')));
ok('tonight: one here, of seven beds in use (one is out)', await tile(page, 'tonight') === '1' && await tile(page, 'free') === '6', [await tile(page, 'tonight'), await tile(page, 'free')].join());
ok('two team requests waiting', await secN(page, 'need') === 2);
ok('the Stays tab carries the count', /2/.test(await page.$eval('[data-hosptab="stays"]', b => b.textContent)));
await goTab(page, 'cal'); await page.waitForTimeout(200);   // how full we are: under Beds now
let rows = await page.$$eval('[data-hospbucket]', rs => rs.length);
ok('months: twelve bars for the year', rows === 12, rows);
await page.click('[data-hospperiod="week"]'); await page.waitForTimeout(200);
rows = await page.$$eval('[data-hospbucket]', rs => rs.map(r => ({ pct: +r.dataset.pct, req: +r.dataset.req, now: r.classList.contains('now') })));
ok('weeks: twelve, this one first and marked', rows.length === 12 && rows[0].now, JSON.stringify(rows.slice(0, 2)));
ok('this week shows the speaker and the requested team on top', rows[0].pct > 0 && rows[0].req > 0, JSON.stringify(rows[0]));
await page.click('[data-hospperiod="quarter"]'); await page.waitForTimeout(200);
ok('quarters: four', (await page.$$('[data-hospbucket]')).length === 4);
ok('the busiest and quietest season are named', /Busiest: Q4/.test(await page.$eval('#hospSeason', e => e.textContent)), await page.$eval('#hospSeason', e => e.textContent));
ok('no sideways scroll on the dashboard', !(await overflow(page)));

await goTab(page, 'req'); await page.waitForTimeout(200);
const fits = await page.$$eval('[data-hospreq]', cs => cs.map(c => ({ id: c.dataset.hospreq, fit: (c.querySelector('[data-fit]') || {}).dataset?.fit, pending: !!c.querySelector('[data-pending]') })));
ok('the small team fits and is pending; the big one is short', fits[0].id === 'tt1' && fits[0].fit === 'yes' && fits[0].pending && fits[1].fit === 'no' && !fits[1].pending, JSON.stringify(fits));
ok('the short one says by how much', /Short by 23 beds/.test(await page.$eval('[data-hospreq="tt2"]', c => c.textContent)), await page.$eval('[data-hospreq="tt2"] [data-fit]', c => c.textContent));
await page.click('[data-hospbookreq="tt1"]'); await page.waitForTimeout(300);
const form = await page.evaluate(() => ({ name: document.querySelector('[data-hf="name"]').value, from: document.querySelector('[data-hf="from"]').value,
  to: document.querySelector('[data-hf="to"]').value, males: document.querySelector('[data-hf="males"]').value, cat: document.querySelector('[data-hfcat]:checked').dataset.hfcat }));
ok('Book beds fills the booking from the team', form.name === 'Example Church' && form.from === day(1) && form.to === day(6) && form.males === '2' && form.cat === 'team', JSON.stringify(form));
ok('the speaker’s bed is taken those nights', await page.$eval('[data-hbed="m0"]', b => b.disabled && b.classList.contains('taken')));
ok('the bed out of use can’t be picked', await page.$eval('[data-hbed="f3"]', b => b.disabled && b.classList.contains('out')));
await page.click('#hospAutoBtn'); await page.waitForTimeout(200);
const picked = await page.$$eval('.hospBed.sel', bs => bs.map(b => b.dataset.hbed));
ok('Pick beds for me: two men in 101, two women in 102', picked.length === 4 && picked.filter(id => id[0] === 'm').length === 2 && picked.filter(id => id[0] === 'f').length === 2 && !picked.includes('m0'), picked.join());
ok('no gender warning', !(await page.$('#hospWarn')));
ok('with all four beds picked, the other free beds grey out so nobody over-books', !!(await page.$('#hospBedsFull')) &&
  await page.$eval('[data-hbed="m3"]', b => b.disabled && b.classList.contains('full')) && await page.$eval('[data-hbed="f2"]', b => b.disabled && b.classList.contains('full')));
await page.click('[data-hbed="' + picked.filter(id => id[0] === 'f')[0] + '"]'); await page.waitForTimeout(100);
await page.click('#hospWhoRemove'); await page.waitForTimeout(100);
ok('… take one woman’s bed off and the women’s beds open again, the men’s stay grey (2 of 2 men picked)', /Men’s beds 2 of 2 · Women’s beds 1 of 2/.test(await page.$eval('#hospBedsQuota', e => e.textContent)) &&
  await page.$eval('[data-hbed="f2"]', b => !b.disabled && b.classList.contains('free')) && await page.$eval('[data-hbed="m3"]', b => b.disabled && b.classList.contains('full')), await page.$eval('#hospBedsQuota', e => e.textContent));
await page.click('[data-hbed="' + picked.filter(id => id[0] === 'f')[0] + '"]'); await page.waitForTimeout(100);
await page.click('#hospWhoClose'); await page.waitForTimeout(100);
const kinds = await page.$$eval('.hospKind', k => k.map(x => x.textContent.trim().replace(/^\S+ /, '') + (x.querySelector('input').checked ? '*' : '')));
ok('beside the name, tick-boxes: Staff, Student, Volunteer, Team (ticked), Guest / speaker', kinds.join(' | ') === 'Staff | Student | Volunteer | Team* | Guest / speaker', kinds.join(' | '));
const menBed = picked.filter(id => id[0] === 'm')[0];
ok('the picked beds ask "who?" — no separate Who sleeps where section', (await page.$$eval('.hospBed.sel small', ss => ss.map(x => x.textContent))).join() === 'who?,who?,who?,who?' && !(await page.$('.hospWhoRow')));
await page.click('[data-hbed="' + menBed + '"]'); await page.waitForTimeout(150);
const offered = await page.$$eval('#hospWho [data-hbwho]', bs => bs.map(b => b.textContent.trim()));
ok('tapping a bed in the men’s room offers the men (and anyone not marked), never the women', !!(await page.$('#hospWho')) && /Who sleeps here\?/.test(await page.$eval('#hospWho', e => e.textContent)) &&
  offered.length === 2 && offered.some(x => /Max Member/.test(x)) && offered.some(x => /Lee Leader/.test(x)) && !offered.some(x => /Fay|Gia/.test(x)), offered.join(' | '));
await page.click('#hospWho [data-hbwho="' + menBed + '|Max Member"]'); await page.waitForTimeout(150);
ok('tapping the name puts him in the bed and closes the chooser', !(await page.$('#hospWho')) && (await page.$eval('[data-hbed="' + menBed + '"] small', e => e.textContent)) === 'Max Member');
ok('… and he is off the waiting list', /Not in a bed yet: Lee Leader, Fay Member, Gia Member$/.test(await page.$eval('#hospNamesLeft', e => e.textContent.trim())));
const womenBed = picked.filter(id => id[0] === 'f')[0];
await page.click('[data-hbed="' + womenBed + '"]'); await page.waitForTimeout(150);
const offeredW = await page.$$eval('#hospWho [data-hbwho]', bs => bs.map(b => b.textContent.trim()));
ok('a bed in the women’s room offers the women and the unmarked one, not the men', offeredW.some(x => /Fay/.test(x)) && offeredW.some(x => /Gia/.test(x)) && offeredW.some(x => /Lee Leader/.test(x)) && !offeredW.some(x => /Max/.test(x)), offeredW.join(' | '));
await page.fill('#hospWho [data-hbname]', 'Zed Extra'); await page.dispatchEvent('#hospWho [data-hbname]', 'change'); await page.waitForTimeout(150);
ok('a name can still be typed', await page.evaluate(() => Object.values(S.hospForm.bedNames).includes('Zed Extra')));
await page.click('#hospWhoRemove'); await page.waitForTimeout(150);
ok('Remove this bed gives the bed back and drops the name', (await page.$$eval('.hospBed.sel', bs => bs.length)) === 3 && !(await page.evaluate(() => Object.values(S.hospForm.bedNames).includes('Zed Extra'))));
await page.click('[data-hbed="' + womenBed + '"]'); await page.waitForTimeout(150);
await page.click('#hospWhoClose'); await page.waitForTimeout(100);
await page.click('#hospNamesAuto'); await page.waitForTimeout(150);
ok('Fill the beds in order puts everyone else in a bed', !(await page.$('#hospNamesLeft')) && (await page.evaluate(() => Object.keys(S.hospForm.bedNames).length)) === 4);
const placed = await page.evaluate(() => S.hospForm.bedNames);
ok('… women in the women’s room', ['Fay Member', 'Gia Member'].every(n => Object.keys(placed).filter(id => id[0] === 'f').map(id => placed[id]).includes(n)), JSON.stringify(placed));
ok('no sideways scroll on the booking form', !(await overflow(page)));
await page.click('#hospSaveBtn'); await page.waitForTimeout(400);
const save = sent.filter(b => b.fn === 'hospSave').pop();
ok('it saves a team booking linked to the request', save && save.args[2] === 'booking' && save.args[3].tripId === 'tt1' && save.args[3].bedIds.length === 4 && save.args[3].count === 4, JSON.stringify(save && save.args[3]));
ok('… with who sleeps in each bed', Object.keys(save.args[3].bedNames).length === 4 && save.args[3].bedNames[menBed] === 'Max Member' && Object.values(save.args[3].bedNames).sort().join() === 'Fay Member,Gia Member,Lee Leader,Max Member', JSON.stringify(save.args[3].bedNames));
await goTab(page, 'cal'); await page.waitForTimeout(200);
await page.click('[data-hospcalmode="board"]'); await page.waitForTimeout(200);
await page.fill('#hospBoardDay', day(2)); await page.dispatchEvent('#hospBoardDay', 'change'); await page.waitForTimeout(250);
ok('on the bed board each of them shows as “Name (Team)”', /Max Member \(Example Church\)/.test(await page.$eval('[data-hboard="' + menBed + '"]', e => e.textContent)), await page.$eval('[data-hboard="' + menBed + '"]', e => e.textContent));
await page.click('[data-hospcalmode="cal"]').catch(() => {}); await goTab(page, 'req'); await page.waitForTimeout(200);
const gone1 = !(await page.$('#hospWaiting [data-hospreq="tt1"]')); await sec(page, 'coming');
ok('the request now leaves Needs beds and shows under Coming, booked', gone1 && !!(await page.$('[data-hospwhen] [data-hospfrom="tt1"]')));
ok('one request left waiting', /1/.test(await page.$eval('[data-hosptab="stays"]', b => b.textContent)));

console.log('=== a new booking by hand ===');
await goTab(page, 'book'); await page.waitForTimeout(200);
const nC = await secN(page, 'coming'), nH = await secN(page, 'here');
ok('the tabs count who is coming (the team, and the speaker nobody marked as arrived) and who is here', nC === 2 && nH === 0, nC + ',' + nH);
await page.click('#hospNewBtn'); await page.waitForTimeout(200);
await page.click('[data-hfcat="volunteer"]'); await page.waitForTimeout(100);
ok('ticking Volunteer makes it a volunteer booking (and offers Permanent)', await page.$eval('[data-hfcat="volunteer"]', i => i.checked) && !(await page.$eval('[data-hfcat="team"]', i => i.checked)) && !!(await page.$('[data-hfchk="permanent"]')));
await page.click('[data-hfcat="staff"]'); await page.waitForTimeout(100);
ok('ticking Staff makes it a staff booking (and offers Permanent)', await page.$eval('[data-hfcat="staff"]', i => i.checked) && !(await page.$eval('[data-hfcat="guest"]', i => i.checked)) && !!(await page.$('[data-hfchk="permanent"]')));
await page.click('[data-hfcat="guest"]'); await page.waitForTimeout(100);
ok('ticking another moves the tick — one at a time', await page.$eval('[data-hfcat="guest"]', i => i.checked) && !(await page.$eval('[data-hfcat="staff"]', i => i.checked)));
await page.fill('[data-hf="name"]', 'Guest Example');
await page.fill('[data-hf="from"]', day(2)); await page.dispatchEvent('[data-hf="from"]', 'change'); await page.waitForTimeout(100);
await page.fill('[data-hf="to"]', day(4)); await page.dispatchEvent('[data-hf="to"]', 'change'); await page.waitForTimeout(100);
ok('a guest starts as one person — no numbers to work out', await page.$eval('[data-hfwho="one"]', b => b.classList.contains('on')) && !(await page.$('[data-hf="males"]')));
await page.click('[data-hfwho="group"]'); await page.waitForTimeout(100);
await page.fill('[data-hf="females"]', '1'); await page.dispatchEvent('[data-hf="females"]', 'change'); await page.waitForTimeout(150);
ok('the team’s beds are taken those nights now', await page.$eval('[data-hbed="f0"]', b => b.disabled));
await page.click('[data-hbed="m3"]'); await page.waitForTimeout(100);
ok('a woman in the men’s room gets a warning', !!(await page.$('#hospWarn')));
await page.click('[data-hbed="m3"]'); await page.click('[data-hbed="f2"]'); await page.waitForTimeout(100);
ok('… which goes when she’s moved', !(await page.$('#hospWarn')));
ok('with only Women filled in, nothing greys by gender — just the total: her one bed is picked, the rest grey', !(await page.$('#hospBedsQuota')) && !!(await page.$('#hospBedsFull')) &&
  await page.$eval('[data-hbed="m3"]', b => b.disabled && b.classList.contains('full')));
await page.fill('[data-hf="males"]', '1'); await page.dispatchEvent('[data-hf="males"]', 'change'); await page.waitForTimeout(150);
ok('Men 1 and Women 1: her bed fills the women’s quota and the men’s room opens up', /Men’s beds 0 of 1 · Women’s beds 1 of 1/.test(await page.$eval('#hospBedsQuota', e => e.textContent)) &&
  await page.$eval('[data-hbed="m3"]', b => !b.disabled && b.classList.contains('free')), await page.$eval('#hospBedsQuota', e => e.textContent));
await page.fill('[data-hf="males"]', ''); await page.dispatchEvent('[data-hf="males"]', 'change'); await page.waitForTimeout(150);
await page.click('#hospSaveBtn'); await page.waitForTimeout(300);
const g = sent.filter(b => b.fn === 'hospSave').pop().args[3];
ok('the guest is saved with her bed', g.category === 'guest' && g.name === 'Guest Example' && g.bedIds.join() === 'f2' && g.count === 1, JSON.stringify(g));
await page.selectOption('#hospCatSel', 'speaker'); await page.waitForTimeout(150);
ok('the category filter narrows the list', (await page.$$eval('[data-hospedit]', bs => bs.map(b => b.textContent))).every(t => /Pastor Example/.test(t)));

console.log('=== rooms ===');
await goTab(page, 'rooms'); await page.waitForTimeout(200);
ok('the building and its rooms are listed', /Main House/.test(await page.$eval('[data-hospbld="b1"]', e => e.textContent)) && (await page.$$('[data-hosproom]')).length === 2);
await page.click('#hospAddBld'); await page.fill('#hospBldName', 'Guest House'); await page.click('#hospBldSave'); await page.waitForTimeout(300);
ok('a building is added', H.buildings.some(b => b.name === 'Guest House'));
const nb = H.buildings.find(b => b.name === 'Guest House').id;
await page.click('[data-hospaddroom="' + nb + '"]'); await page.waitForTimeout(200);
await page.fill('[data-hrf="name"]', '201'); await page.selectOption('[data-hrf="style"]', 'couple');
await page.click('#hospAddBed'); await page.waitForTimeout(100);
ok('a new room starts with two beds and Add a bed adds C', (await page.$$('[data-hrbed]')).length === 3 && await page.$eval('[data-hrbed="2"]', i => i.value) === 'C');
await page.click('[data-hrdel="2"]'); await page.waitForTimeout(100);
await page.click('#hospRoomSave'); await page.waitForTimeout(300);
const room = sent.filter(b => b.fn === 'hospSave').pop().args;
ok('the room is saved with its building, style and beds', room[2] === 'room' && room[3].buildingId === nb && room[3].style === 'couple' && room[3].beds.map(b => b.label).join() === 'A,B', JSON.stringify(room[3]));
ok('the new building can’t be deleted now it has a room', !(await page.$('[data-hospbldel="' + nb + '"]')));
ok('no sideways scroll on Rooms', !(await overflow(page)));
ok('no errors (phone)', errors.length === 0, errors.join(' | '));
await ctx.close();

console.log('=== the calendar ===');
const UNPLACED = { id: 'k2', category: 'volunteer', name: 'Volunteer Example', from: day(0), to: day(2), males: 3, females: 0, count: 3, family: false, bedIds: ['m2'], notes: '', tripId: '', permanent: false };
{
  const { ctx, page, errors, sent } = await open(HANA, { extra: [UNPLACED] });
  await page.click('#menuBtn'); await page.waitForTimeout(150);
  await page.click('[data-menu-item="hosp"]'); await page.waitForTimeout(500);
  await goTab(page, 'cal'); await page.waitForTimeout(200);
  ok('the Beds tab opens on the bed board', (await page.$$('[data-hboard]')).length > 0 && !(await page.$('#hospFree')));
  await page.click('[data-hospcalmode="cal"]'); await page.waitForTimeout(200);
  const cal = await page.evaluate(() => ({
    days: [].map.call(document.querySelectorAll('[data-hospday]'), d => d.dataset.hospday),
    today: (document.querySelector('.hospCalDay.today') || {}).dataset?.hospday,
    pastor: (document.querySelector('[data-calbar="k1"]') || {}).style?.gridColumn,
    cont: document.querySelector('[data-calbar="k1"]')?.classList.contains('cont'),
    bars: document.querySelectorAll('[data-calbar="k2"]').length,
    waitText: [].map.call(document.querySelectorAll('[data-calbar="k2"]'), b => b.textContent),
    pct: (document.querySelector('.hospCalDay.today') || {}).dataset?.pct,
  }));
  ok('fourteen days from this Monday, today marked', cal.days.length === 14 && cal.days[0] === day(0) && cal.today === day(0), JSON.stringify(cal.days.slice(0, 2)));
  ok('the speaker is a bar on his bed from before the window to the morning he leaves', cal.pastor === '2 / 5' && cal.cont, cal.pastor);
  ok('a booking with beds still to pick also sits in “No bed yet”', cal.bars === 2 && cal.waitText.some(x => /×2/.test(x)), JSON.stringify(cal.waitText));
  ok('each day says how full it is', cal.pct === String(Math.round(4 / 7 * 100)), cal.pct);
  ok('the calendar scrolls inside its card, not the page', !(await overflow(page)));
  await page.click('#hospCalNext'); await page.waitForTimeout(150);
  ok('› moves a week on', await page.$eval('[data-hospday]', d => d.dataset.hospday) === day(7) && !!(await page.$('#hospCalToday')));
  await page.click('#hospCalToday'); await page.waitForTimeout(150);
  await page.click('[data-calbar="k1"]'); await page.waitForTimeout(200);
  ok('tapping a bar opens the booking', await page.$eval('[data-hf="name"]', i => i.value) === 'Pastor Example');
  await page.click('#hospCancelBtn'); await page.waitForTimeout(150);
  ok('… and Cancel comes back to the calendar', !!(await page.$('#hospCal')));

  console.log('=== the bed board ===');
  await page.click('[data-hospcalmode="board"]'); await page.waitForTimeout(200);
  const occ = () => page.$$eval('[data-hboard]', bs => Object.fromEntries(bs.map(b => [b.dataset.hboard, b.dataset.hmove || ''])));
  let o = await occ();
  ok('tonight: who is in which bed', o.m0 === 'k1' && o.m2 === 'k2' && o.m1 === '', JSON.stringify(o));
  ok('people still without a bed are the amber group on top', /Volunteer Example/.test(await page.$eval('[data-hospbhi="k2"]', e => e.textContent)) && /2 need a bed/.test(await page.$eval('[data-hospbhi="k2"] .hospNeed', e => e.textContent)) && await page.$eval('[data-hospbhi="k2"]', e => e.classList.contains('wait')));
  const col = await page.evaluate(() => {
    const c = id => document.querySelector('[data-hboard="' + id + '"]').className;
    return { m0: c('m0'), m1: c('m1'), m2: c('m2'), f0: c('f0'), f3: c('f3'), key: !!document.querySelector('#hospBoardSexF .hospChip.sx-m') && !!document.querySelector('#hospBoardSexF .hospChip.sx-f'),
      fam: hospBedSex_({ family: true, males: 1, females: 1 }, 'm0', { style: 'male' }),
      mixed: hospBedSex_({ males: 1, females: 1, bedNames: { f1: 'Fay' }, people: [{ name: 'Fay', sex: 'f' }] }, 'f1', { style: 'mixed' }),
      blue: getComputedStyle(document.querySelector('[data-hboard="m0"]')).borderColor };
  });
  ok('beds are coloured: men blue, women pink, a family green', /\bheld\b/.test(col.m0) && /bed-m/.test(col.m0) && /bed-m/.test(col.m2) && /free/.test(col.m1) && /bed-m/.test(col.m1) && /bed-f/.test(col.f0) && !/bed-/.test(col.f3) && col.fam === 'fam' && col.mixed === 'f' && col.blue === 'rgb(37, 99, 235)', JSON.stringify(col));
  ok('a key says what the colours mean', col.key);
  await page.click('[data-hboard="m0"]'); await page.waitForTimeout(150);
  ok('tapping a person picks them up', !!(await page.$('#hospMoveBar')) && await page.$eval('[data-hboard="m0"]', b => b.classList.contains('moving')));
  await page.click('[data-hboard="m1"]'); await page.waitForTimeout(300);
  let mv = sent.filter(b => b.fn === 'hospMoveBed').pop();
  ok('… and tapping an empty bed moves them there', mv && mv.args.slice(2).join() === 'k1,m0,m1' && (await occ()).m1 === 'k1', JSON.stringify(mv && mv.args));
  await page.click('[data-hboard="m1"]'); await page.waitForTimeout(150);
  await page.click('[data-hboard="m2"]'); await page.waitForTimeout(300);
  o = await occ();
  ok('tapping someone else’s bed swaps the two', o.m2 === 'k1' && o.m1 === 'k2', JSON.stringify(o));
  await page.click('[data-hospbhi="k2"]'); await page.waitForTimeout(150);
  ok('tapping the amber group starts placing its people', /2 people still need a bed/.test(await page.$eval('#hospPlaceLeft', e => e.textContent)));
  const before = sent.filter(b => b.fn === 'hospMoveBed').length;
  await page.click('[data-hboard="f0"]'); await page.waitForTimeout(300);
  ok('three men never go into the women’s room: nothing is sent', sent.filter(b => b.fn === 'hospMoveBed').length === before && (await occ()).f0 === '');
  await page.click('[data-hboard="m0"]'); await page.waitForTimeout(300);
  mv = sent.filter(b => b.fn === 'hospMoveBed').pop();
  ok('someone waiting is put in a free men’s bed with one tap', mv.args.slice(2).join() === 'k2,,m0' && (await occ()).m0 === 'k2');
  ok('… and the group stays picked while someone still waits', /1 person still needs a bed/.test(await page.$eval('#hospPlaceLeft', e => e.textContent).catch(() => '')));
  ok('… with a way back', !!(await page.$('#hospBoardUndo')));
  await page.click('#hospMoveCancel'); await page.waitForTimeout(150);
  await page.click('[data-hboard="m2"]'); await page.waitForTimeout(150);
  await page.click('#hospMoveOff'); await page.waitForTimeout(300);
  mv = sent.filter(b => b.fn === 'hospMoveBed').pop();
  ok('Take off this bed frees it', mv.args.slice(2).join() === 'k1,m2,' && (await occ()).m2 === '');
  await page.click('[data-hboard="m0"]'); await page.waitForTimeout(150);
  await page.click('#hospMoveCancel'); await page.waitForTimeout(150);
  ok('Cancel puts them down without a move', !(await page.$('#hospMoveBar')) && sent.filter(b => b.fn === 'hospMoveBed').length === 4);
  await page.click('#hospBoardNext'); await page.waitForTimeout(200);
  ok('› shows the next night', await page.$eval('#hospBoardDay', i => i.value) === day(1) && !!(await page.$('#hospBoardToday')));
  ok('no sideways scroll on the bed board', !(await overflow(page)));
  ok('no errors (calendar + board)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log('=== uploading the rooms sheet ===');
{
  // the base's sheet, in its own layout (made-up names): a dorm block, a family room with its total, Peace House units
  const SHEET = [
    'First floor,,,,,,,,Family,,,,Floor,Peace House,,Parent,Kid,People',
    'Boys Room 102(students),,,Girl Room 205,,,Example house 201,,Couple - R402,,,,Floor 0,Unit 1,,,,',
    '6 Bunk,,,Bunk 6,,,Parent,2,Parent,,,,Floor 1,Unit 2,Example family,2,1,3',
    'Student Example,A,,,A,,kid,1,Kid,,,,,,,,,',
    'Staff Example (Staff),B,,,B,,Total:,3,Total:,0,,,,,,,,',
    ',C,,,C,,,,,,,,,,,,,',
  ].join('\n');
  const { ctx, page, errors, sent } = await open(HANA);
  await page.click('#menuBtn'); await page.waitForTimeout(150);
  await page.click('[data-menu-item="hosp"]'); await page.waitForTimeout(500);
  await goTab(page, 'rooms'); await page.waitForTimeout(200);
  ok('Rooms has the sheet upload, with no template to fill in', /Upload your rooms sheet/.test(await page.$eval('#hospImportCard', e => e.textContent)) && !(await page.$('#hospCsvTemplate')));
  await page.setInputFiles('#hospCsvFile', { name: 'rooms.csv', mimeType: 'text/csv', buffer: Buffer.from(SHEET) });
  await page.waitForTimeout(300);
  ok('it reads the sheet as it is and says what it found', /2 buildings, 6 rooms, 12 beds, 4 people/.test(await page.$eval('#hospImportPreview', e => e.textContent)), await page.$eval('#hospImportCard', e => e.textContent));
  await page.click('#hospImportGo'); await page.waitForTimeout(400);
  const rows = (sent.filter(b => b.fn === 'hospImport').pop() || { args: [] }).args[2] || [];
  const at = (room, bed) => rows.find(r => r.room === room && r.bed === bed) || {};
  ok('a dorm’s names go to their bed letters, (staff) makes staff, others students', at('102', 'A').name === 'Student Example' && at('102', 'A').category === 'student' && at('102', 'B').name === 'Staff Example' && at('102', 'B').category === 'staff' && at('102', 'A').style === 'male' && at('102', 'A').building === 'Old Base', JSON.stringify(rows.slice(0, 3)));
  ok('an empty bed comes along empty', at('102', 'C').name === '' && at('205', 'A').style === 'female');
  ok('a family room fills as many beds as its total, as one family', ['A', 'B', 'C'].every(l => at('201', l).name === 'Example house' && at('201', l).style === 'family') && !at('201', 'D').room);
  ok('an empty couple room adds no one', rows.filter(r => r.room === '402').every(r => !r.name) && rows.find(r => r.room === '402').style === 'couple');
  ok('Peace House units: the family and how many', ['A', 'B', 'C'].every(l => at('Unit 2', l).name === 'Example family' && at('Unit 2', l).building === 'Peace House') && rows.some(r => r.room === 'Unit 1' && !r.name));
  ok('it says what was added and who was left out', /Added 1 buildings, 3 rooms, 9 beds and 5 people/.test(await page.$eval('#hospImportDone', e => e.textContent)) && /Taken Example/.test(await page.$eval('#hospImportCard', e => e.textContent)));
  ok('no errors (upload)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log('=== desktop ===');
{
  const { ctx, page, errors, sent } = await open(HANA, { viewport: { width: 1280, height: 900 } });
  await page.click('#menuBtn'); await page.waitForTimeout(150);
  await page.click('[data-menu-item="hosp"]'); await page.waitForTimeout(500);
  ok('desktop: Stays renders without sideways scroll', !!(await page.$('#hospStaysList')) && !(await overflow(page)));
  ok('desktop: SR Hospitality takes the width, not the phone column', await page.$eval('main', m => m.classList.contains('wide') && m.getBoundingClientRect().width > 1000), await page.$eval('main', m => m.getBoundingClientRect().width));
  ok('desktop: the four tabs sit side by side', await page.$eval('#hospSTabs', g => getComputedStyle(g).gridTemplateColumns.split(' ').length === 4));
  await goTab(page, 'book'); await page.waitForTimeout(150);
  ok('desktop: bookings sit in columns', await page.$eval('#hospStaysList .hospGrid', g => getComputedStyle(g).display === 'grid' && getComputedStyle(g).gridTemplateColumns.split(' ').length >= 2));
  await goTab(page, 'dash'); await page.waitForTimeout(150);
  await goTab(page, 'req'); await page.waitForTimeout(150);
  await page.click('[data-hospbookreq="tt1"]'); await page.waitForTimeout(200);
  ok('desktop: the bed picker fits', !(await overflow(page)) && (await page.$$('[data-hbed]')).length === 8);
  await page.click('#hospCancelBtn'); await page.waitForTimeout(150);
  await goTab(page, 'cal'); await page.waitForTimeout(150);
  await page.click('[data-hospcalmode="free"]'); await page.waitForTimeout(150);
  ok('desktop: the calendar fits the page', !(await overflow(page)) && await page.$eval('.hospCalScroll', e => e.scrollWidth <= e.clientWidth + 1));
  await page.click('[data-hospcalmode="board"]'); await page.waitForTimeout(150);
  await page.dragAndDrop('[data-hboard="m0"]', '[data-hboard="m3"]'); await page.waitForTimeout(300);
  ok('desktop: dragging a person to an empty bed moves them', sent.filter(b => b.fn === 'hospMoveBed').pop()?.args.slice(2).join() === 'k1,m0,m3');
  await page.click('#hospBack'); await page.waitForTimeout(300);
  ok('desktop: the rest of the app keeps its column', await page.$eval('main', m => !m.classList.contains('wide')));
  ok('no errors (desktop)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log('=== a school: its students, in their beds ===');
{
  const { ctx, page, errors, sent } = await open(HANA);
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(300);
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.click('#mmTools #goHosp'); await page.waitForTimeout(500);
  await goTab(page, 'book'); await page.click('#hospNewBtn'); await page.waitForTimeout(200);
  ok('a guest booking has no people list', !(await page.$('#hospPeople')));
  await page.click('[data-hfcat="student"]'); await page.waitForTimeout(150);
  ok('ticking Student offers names for a school, folded to one line', !!(await page.$('#hospNamesFold')) && !(await page.$eval('#hospNamesFold', d => d.open)));
  await page.click('#hospNamesFold summary'); await page.waitForTimeout(100);
  ok('… opened, it is the people list', await page.$eval('#hospPeople', e => e.offsetParent !== null));
  await page.fill('[data-hf="name"]', 'DTS Example');
  await page.fill('[data-hf="from"]', day(-3)); await page.dispatchEvent('[data-hf="from"]', 'change'); await page.waitForTimeout(100);
  await page.fill('[data-hf="to"]', day(80)); await page.dispatchEvent('[data-hf="to"]', 'change'); await page.waitForTimeout(150);
  await page.click('#hospPersonAdd'); await page.waitForTimeout(100);
  await page.fill('[data-hpname="0"]', 'Sam Student'); await page.click('[data-hpsex="0|m"]'); await page.waitForTimeout(100);
  await page.click('#hospPasteOpen'); await page.waitForTimeout(100);
  await page.fill('#hospPasteText', '1. Tia Student (f)\n- Uma Student f\nVic Student, M\n\nSam Student');
  await page.click('#hospPasteAdd'); await page.waitForTimeout(150);
  const ppl = await page.$$eval('.hospPerson', r => r.map(x => x.querySelector('input').value + ':' + ((x.querySelector('.hospSex .on') || {}).textContent || '')));
  ok('students are added one by one or pasted as a list — numbers, dashes and (f)/M marks read, repeats dropped', ppl.join() === 'Sam Student:M,Tia Student:F,Uma Student:F,Vic Student:M', ppl.join());
  ok('the men / women / beds follow the list', await page.$eval('[data-hf="males"]', i => i.value) === '2' && await page.$eval('[data-hf="females"]', i => i.value) === '2' && await page.$eval('[data-hf="count"]', i => i.value) === '4');
  await page.click('#hospAutoBtn'); await page.waitForTimeout(200);
  const names = await page.evaluate(() => S.hospForm.bedNames);
  ok('Pick beds for me picks four beds and puts the students in them — men in the men’s room, women in the women’s', Object.keys(names).length === 4 && Object.keys(names).filter(id => id[0] === 'm').map(id => names[id]).sort().join() === 'Sam Student,Vic Student' && Object.keys(names).filter(id => id[0] === 'f').map(id => names[id]).sort().join() === 'Tia Student,Uma Student', JSON.stringify(names));
  await page.click('[data-hpdel="3"]'); await page.waitForTimeout(150);
  ok('taking a student off the list takes them out of their bed', !Object.values(await page.evaluate(() => S.hospForm.bedNames)).includes('Vic Student') && await page.$eval('[data-hf="males"]', i => i.value) === '1');
  await page.click('#hospSaveBtn'); await page.waitForTimeout(300);
  const sv = sent.filter(b => b.fn === 'hospSave').pop().args[3];
  ok('the school is saved with its students and who is in which bed', sv.category === 'student' && sv.name === 'DTS Example' && sv.people.map(p => p.name + ':' + p.sex).join() === 'Sam Student:m,Tia Student:f,Uma Student:f' && Object.values(sv.bedNames).sort().join() === 'Sam Student,Tia Student,Uma Student', JSON.stringify(sv));
  await sec(page, await page.evaluate(() => hospSecOf_(S.hosp, S.hosp.bookings[S.hosp.bookings.length - 1].id)));
  ok('the booking says how many are named', /3 named/.test(await page.$eval('#hospStaysList', e => e.textContent)));
  // a team: the names from its portal in one tap
  await goTab(page, 'req'); await page.waitForTimeout(200);
  await page.click('[data-hospbookreq="tt1"]'); await page.waitForTimeout(250);
  ok('a team gets the same list, with its portal names a tap away', /The 4 names from their portal/.test(await page.$eval('#hospFromPortal', e => e.textContent)));
  await page.click('#hospFromPortal'); await page.waitForTimeout(150);
  ok('… which adds them, with man / woman where the portal says', (await page.$$eval('.hospPerson', r => r.map(x => x.querySelector('input').value + ':' + ((x.querySelector('.hospSex .on') || {}).textContent || '')))).join() === 'Lee Leader:,Max Member:M,Fay Member:F,Gia Member:F' && !(await page.$('#hospFromPortal')));
  ok('no sideways scroll; no errors', !(await overflow(page)) && errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log('=== staff beds ===');
{
  const { ctx, page, errors, sent, H } = await open(HANA, { extra: [{ id: 'kst', category: 'staff', name: 'Kim Example', from: day(-100), to: '', permanent: true, males: 0, females: 0, count: 1, family: false, bedIds: ['m3'], notes: '', tripId: '' }] });
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(300);
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.click('#mmTools #goHosp'); await page.waitForTimeout(500);
  await goTab(page, 'staff'); await page.waitForTimeout(300);
  ok('a Staff beds tab: every bed with a name box; staff already living here are filled in', (await page.$$('[data-hstaff]')).length >= 5 && await page.$eval('[data-hstaff="m3"]', i => i.value) === 'Kim Example');
  ok('a bed someone else has shows who, and can’t be typed in', /Pastor Example/.test(await page.$eval('[data-staffheld="m0"]', e => e.textContent)) && !(await page.$('[data-hstaff="m0"]')));
  ok('the names to pick from are the campus staff', (await page.$$eval('#hospStaffList option', o => o.map(x => x.value))).includes('Hana Example'));
  ok('nothing to save yet', await page.$eval('#hospStaffSave', b => b.disabled));
  await page.fill('[data-hstaff="f0"]', 'Hana Example');
  await page.fill('[data-hstaff="m3"]', '');
  ok('typing a name lets you save', !(await page.$eval('#hospStaffSave', b => b.disabled)));
  await page.click('#hospStaffSave'); await page.waitForTimeout(400);
  const sv = sent.filter(b => b.fn === 'hospStaffBeds').pop();
  ok('Save sends who is in every bed it shows (and the one emptied)', sv && sv.args[2].f0 === 'Hana Example' && sv.args[2].m3 === '' && !('m0' in sv.args[2]), JSON.stringify(sv && sv.args[2]));
  ok('… and the beds show it', await page.$eval('[data-hstaff="f0"]', i => i.value) === 'Hana Example' && await page.$eval('[data-hstaff="m3"]', i => i.value) === '' && await page.$eval('#hospStaffSave', b => b.disabled));
  await goTab(page, 'cal'); await page.waitForTimeout(200);
  await page.click('[data-hospcalmode="board"]'); await page.waitForTimeout(250);
  ok('the staff bed is taken on the bed board', /Hana Example/.test(await page.$eval('[data-hboard="f0"]', e => e.textContent)));
  await goTab(page, 'book'); await page.click('#hospNewBtn'); await page.waitForTimeout(200);
  await page.fill('[data-hf="name"]', 'Guest'); await page.fill('[data-hf="from"]', day(40)); await page.dispatchEvent('[data-hf="from"]', 'change'); await page.waitForTimeout(100);
  await page.fill('[data-hf="to"]', day(42)); await page.dispatchEvent('[data-hf="to"]', 'change'); await page.waitForTimeout(200);
  ok('… and in the bed picker, even months ahead', await page.$eval('[data-hbed="f0"]', b => b.disabled && b.classList.contains('taken')));
  ok('no sideways scroll; no errors', !(await overflow(page)) && errors.length === 0, errors.join(' | '));
  await ctx.close();
}

{
  /* a team closed or deleted in the portal while its beds are booked */
  const kGone = { id: 'kgone', category: 'team', name: 'Closed Team', from: day(4), to: day(9), males: 2, females: 1, count: 3, family: false, bedIds: ['m1', 'm2', 'f0'], notes: '', tripId: 'ta_gone', permanent: false };
  const { ctx, page, errors, sent } = await open(HANA, { extra: [kGone], gone: [{ tripId: 'ta_gone', name: 'Closed Team', country: '', from: day(4), to: day(9), size: null, males: 2, females: 1, couples: null, pending: false, portalStage: '', candidateId: '', bookingId: 'kgone', people: [], cancelled: 'deleted', count: 3 }] });
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(300);
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.click('#mmTools #goHosp'); await page.waitForTimeout(500);
  ok('the overview says a cancelled team still holds beds', (await sec(page, 'need'), /beds still booked/.test(await page.$eval('#hospGone', e => e.textContent))));
  ok('… and the Requests tab counts it', /3/.test(await page.$eval('[data-hosptab="stays"]', b => b.textContent)));
  await goTab(page, 'req'); await page.waitForTimeout(200);
  ok('Requests shows it first, marked deleted, with the beds still booked and a button to free them', /Cancelled — beds still booked/.test(await page.evaluate(() => document.body.textContent)) && /Deleted/.test(await page.$eval('[data-hospreq="ta_gone"]', e => e.textContent)) && /3 beds still booked/.test(await page.$eval('[data-hospreq="ta_gone"]', e => e.textContent)) && !!(await page.$('[data-hospfree="kgone"]')) && !(await page.$('[data-hospreq="ta_gone"] [data-hospbookreq]')));
  page.once('dialog', d => d.accept());
  await page.click('[data-hospfree="kgone"]'); await page.waitForTimeout(400);
  const del = sent.filter(b => b.fn === 'hospDelete').pop();
  ok('Free the beds deletes that booking, and the card goes', del && del.args[2] === 'booking' && del.args[3] === 'kgone' && !(await page.$('[data-hospreq="ta_gone"]')));
  ok('no errors (cancelled team)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

{
  /* a guest and a speaker asked from the link */
  const stays = [
    { stayId: 'sr_1', kind: 'stay', category: 'speaker', tripId: '', name: 'Pastor Visit', country: '', from: day(3), to: day(6), size: 2, males: 1, females: 1, couples: null, pending: false, portalStage: '', candidateId: '', people: [{ name: 'Pastor Visit', sex: '' }], phone: '+855 12 000 000', email: 'pastor@example.org', org: 'Example Church', notes: 'Vegetarian' },
    { stayId: 'sr_2', kind: 'stay', category: 'guest', tripId: '', name: 'Quick Visitor', country: '', from: day(8), to: day(9), size: 1, males: 0, females: 1, couples: null, pending: false, portalStage: '', candidateId: '', people: [{ name: 'Quick Visitor', sex: '' }], phone: '', email: 'q@example.org', org: '', notes: '' }];
  const { ctx, page, errors, sent } = await open(HANA, { stays });
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(300);
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.click('#mmTools #goHosp'); await page.waitForTimeout(500);
  await goTab(page, 'req'); await page.waitForTimeout(200);
  ok('the guest booking link sits beside New booking, folded until tapped', !!(await page.$('.hospNewRow #hospNewBtn')) && !!(await page.$('.hospNewRow #hospLinkBtn')) &&
    await page.$eval('#hospStayLink', e => e.hidden) && await page.$eval('#hospLinkBtn', b => b.getAttribute('aria-expanded')) === 'false');
  await page.click('#hospLinkBtn'); await page.waitForTimeout(150);
  ok('… a tap shows the link for guests and speakers, ready to copy', await page.$eval('#hospStayLink', e => !e.hidden && e.offsetHeight > 0) &&
    /portal\.html\?stay=siemreap$/.test(await page.$eval('#hospStayUrl', i => i.value)) && !!(await page.$('#hospStayCopy')) && await page.$eval('#hospLinkBtn', b => b.getAttribute('aria-expanded')) === 'true');
  const card = await page.$eval('[data-hospreq="sr:sr_1"]', e => e.textContent);
  ok('a speaker’s request shows like a team’s: who, speaker, the dates, how many, how to reach them, the notes', /Pastor Visit/.test(card) && /Speaker/.test(card) && /Example Church/.test(card) && /\+855 12 000 000/.test(card) && /Vegetarian/.test(card) && !!(await page.$('[data-hospbookreq="sr:sr_1"]')) && !!(await page.$('[data-hospstaydecline="sr_1"]')));
  ok('… and counts in the Requests badge', /4/.test(await page.$eval('[data-hosptab="stays"]', b => b.textContent)));
  await page.click('[data-hospbookreq="sr:sr_1"]'); await page.waitForTimeout(250);
  const f = await page.evaluate(() => S.hospForm);
  ok('Book beds fills the booking in from it: speaker, name, dates, men and women, contact in the notes', f && f.category === 'speaker' && f.name === 'Pastor Visit' && f.from && f.stayId === 'sr_1' && String(f.males) === '1' && /Example Church/.test(f.notes) && /pastor@example\.org/.test(f.notes), JSON.stringify(f));
  await page.click('#hospSaveBtn'); await page.waitForTimeout(300);
  const sv = sent.filter(b => b.fn === 'hospSave').pop();
  ok('… saved with its stayId, so the request shows as booked', sv && sv.args[3].stayId === 'sr_1');
  await goTab(page, 'req').catch(() => {}); await page.waitForTimeout(200);
  page.once('dialog', d => d.accept());
  await page.click('[data-hospstaydecline="sr_2"]'); await page.waitForTimeout(300);
  const dc = sent.filter(b => b.fn === 'hospStayStatus').pop();
  ok('Decline takes a request off the list', dc && dc.args[2] === 'sr_2' && dc.args[3] === 'declined' && !(await page.$('[data-hospreq="sr:sr_2"]')));
  ok('no errors (guest requests)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

{
  /* Dec 2026 (Andrew): the guest is emailed — the card says what was sent, and Send again */
  const stays = [
    { stayId: 'sr_m1', kind: 'stay', category: 'guest', tripId: '', name: 'Grace Visitor', country: '', from: day(3), to: day(6), size: 2, males: 0, females: 2, couples: null, pending: false, portalStage: '', candidateId: '', people: [{ name: 'Grace Visitor', sex: '' }], phone: '', email: 'grace@example.org', org: '', notes: '', mail: { got: day(0) + 'T02:00:00.000Z' } },
    { stayId: 'sr_m2', kind: 'stay', category: 'guest', tripId: '', name: 'Phone Only', country: '', from: day(8), to: day(9), size: 1, males: 0, females: 1, couples: null, pending: false, portalStage: '', candidateId: '', people: [{ name: 'Phone Only', sex: '' }], phone: '012 345 678', email: '', org: '', notes: '', mail: {} }];
  const { ctx, page, errors, sent } = await open(HANA, { stays, mail: true });
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(300);
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.click('#mmTools #goHosp'); await page.waitForTimeout(500);
  await goTab(page, 'req'); await page.waitForTimeout(200);
  ok('the card says their request confirmation was emailed', /Request confirmation emailed/.test(await page.$eval('[data-hospreq="sr:sr_m1"] [data-staymail="got"]', e => e.textContent)));
  ok('… and nothing about a booking email before it is booked', !(await page.$('[data-hospreq="sr:sr_m1"] [data-staymail="booked"]')));
  await page.click('[data-hospbookreq="sr:sr_m1"]'); await page.waitForTimeout(250);
  await page.click('#hospSaveBtn'); await page.waitForTimeout(400);
  ok('saving the booking says they have been emailed', /Grace Visitor has been emailed that their room is booked/.test(await page.evaluate(() => document.body.textContent)));
  await goTab(page, 'req').catch(() => {}); await page.waitForTimeout(200);
  const bk = await page.$eval('[data-hospfrom="sr:sr_m1"] [data-staymail="booked"]', e => e.textContent);
  ok('the card then says “Your room is booked” was emailed, with Send again', /Your room is booked” emailed/.test(bk) && /Send again/.test(bk));
  await page.click('[data-hospstaymail="sr_m1"]'); await page.waitForTimeout(300);
  const sm = sent.filter(b => b.fn === 'hospStayMail').pop();
  ok('Send again sends it again', sm && sm.args[2] === 'sr_m1' && sm.args[3] === 'booked');
  await page.click('[data-hospbookreq="sr:sr_m2"]'); await page.waitForTimeout(250);
  await page.click('#hospSaveBtn'); await page.waitForTimeout(400);
  await goTab(page, 'req').catch(() => {}); await page.waitForTimeout(200);
  ok('one who gave no email: call or message them', /No email given/.test(await page.$eval('[data-hospfrom="sr:sr_m2"] [data-staymail="none"]', e => e.textContent)));
  ok('no errors (guest emails)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
{
  const { ctx, page } = await open(HANA, { stays: [{ stayId: 'sr_x', kind: 'stay', category: 'guest', tripId: '', name: 'Off Visitor', country: '', from: day(3), to: day(6), size: 1, males: 1, females: 0, couples: null, pending: false, portalStage: '', candidateId: '', people: [{ name: 'Off Visitor', sex: '' }], phone: '', email: 'o@example.org', org: '', notes: '' }] });
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(300);
  await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.click('#mmTools #goHosp'); await page.waitForTimeout(500);
  await goTab(page, 'req'); await page.waitForTimeout(200);
  ok('with emails not set up, the card says nothing about them', !(await page.$('[data-staymail]')));
  await ctx.close();
}

/* ---------- Nov 2026 (Andrew): extra spaces, free beds by day, a clearer board, a team's new dates, someone who left ---------- */
{
  const changes = [
    { id: 'hc1', at: day(0) + 'T03:00:00.000Z', kind: 'dates', name: 'Example Church', tripId: 'tt1', bookingId: 'k1', booked: true, was: { from: day(1), to: day(6) }, now: { from: day(3), to: day(8) }, bookingNow: { from: day(3), to: day(8) }, dropped: ['101 B'], via: 'portal', byName: 'Lee Leader' },
    { id: 'hc2', at: day(0) + 'T02:00:00.000Z', kind: 'left', name: 'Judah Example', dropped: ['102 A'], byName: 'Hara' }];
  const { ctx, page, errors, sent } = await open(HANA, { changes, extra: [{ id: 'kNo', category: 'guest', name: 'No Bed Guest', from: day(2), to: day(4), males: 1, females: 0, count: 2, family: false, bedIds: [], notes: '', tripId: '', permanent: false }] });
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(300);
  const news = await page.$eval('#hospNews', e => e.textContent).catch(() => '');
  ok('My Ministry for Hospitality says what changed: a team’s new dates (and who changed them where) and someone who left', /2 changes in SR Hospitality/.test(news) && /Example Church/.test(news) && /new dates/.test(news) && /Changed on the portal by Lee Leader/.test(news) && /Judah Example has left/.test(news) && /102 A/.test(news), news.slice(0, 300));
  ok('… with the beds that came off the moved booking, to pick again', /Pick beds again — someone else has 101 B/.test(news));
  await page.click('#bellBtn').catch(() => {}); await page.waitForTimeout(250);
  ok('the bell says it too, with Open', /SR Hospitality: Example Church has new dates/.test(await page.$eval('#notifRoot', e => e.textContent).catch(() => '')) && !!(await page.$('#notifRoot [data-gohosp]')));
  await page.click('#notifRoot [data-gohosp]').catch(() => {}); await page.waitForTimeout(500);
  ok('… Open goes to SR Hospitality, where the Overview leads with the same changes', !!(await page.$('#hospPage #hospChanges')) && !!(await page.$('#hospChanges [data-hospedit="k1"]')));
  ok('Stays shows the booking with beds to pick, the requests waiting as a list, and one line to the Dashboard (not Needs you twice)', /2 beds to pick/.test(await page.$eval('[data-hospstay="kNo"]', e => e.textContent)) && !!(await page.$('#hospWaiting [data-hospreq]')) && !!(await page.$('[data-hospstay="kNo"] [data-hosppick]')) && !(await page.$('#hospPage #hospAttn')));
  await sec(page, 'coming');
  ok('… and Coming says how many more still need beds, one tap away', /still need beds/.test(await page.$eval('#hospAlsoNeed', e => e.textContent)) && !(await page.$('#hospStaysList [data-hospstay="kNo"]')));
  await page.click('#hospChanges [data-hospnewsok="hc2"]'); await page.waitForTimeout(300);
  ok('Got it takes one off — in SR Hospitality and on My Ministry', sent.some(b => b.fn === 'hospChangeDone' && b.args[2] === 'hc2') && !(await page.$('[data-hospchange="hc2"]')) && (await page.evaluate(() => S.hospNews.length)) === 1);
  // Beds: free beds by day
  await goTab(page, 'cal'); await page.waitForTimeout(250);
  { const aw = await page.$eval('#hospAway', e => e.textContent);
    ok('Beds has the staff away: off base now (with the day they are back) and coming up', /Off base now · 1/.test(aw) && /Kim Example/.test(aw) && /On break/.test(aw) && /Back /.test(aw) && /Coming up · 1/.test(aw) && /Sok Away/.test(aw) && /Serving off campus/.test(aw), aw); }
  await page.click('[data-hospcalmode="free"]'); await page.waitForTimeout(200);
  ok('Free beds: a row per room, 14 nights', !!(await page.$('#hospFree')) && (await page.$$('#hospFree thead th')).length === 15 && (await page.$$('[data-hospfreeroom]')).length === 2);
  const tonight = await page.$eval('.hospFreeAll [data-hospfreeday="' + day(0) + '"]', e => e.textContent);
  ok('… the whole base on top: 7 usable beds, the speaker in one — 6 free tonight', tonight === '6', tonight);
  ok('… each room’s own free beds: 101 has 3 of 4, 102 all 3', (await page.$eval('[data-hospfreeroom="r1"] [data-hospfreeday="' + day(0) + '"]', e => e.textContent)) === '3' && (await page.$eval('[data-hospfreeroom="r2"] [data-hospfreeday="' + day(0) + '"]', e => e.className)).includes('f-all'));
  ok('… and the people booked with no bed yet, under it', /Booked, no bed yet/.test(await page.$eval('#hospFree', e => e.textContent)));
  await page.click('[data-hospfreeroom="r1"] [data-hospfreeday="' + day(2) + '"]'); await page.waitForTimeout(250);
  ok('tapping a night opens the bed board for that night, said in words', (await page.evaluate(() => S.hospCalMode)) === 'board' && (await page.$eval('#hospBoardDay', i => i.value)) === day(2) && /Night of/.test(await page.$eval('.hospNightHead', e => e.textContent)));
  ok('the board says who arrives that day, free beds by kind of room, and each room’s free count', /No Bed Guest/.test(await page.$eval('#hospComeGo', e => e.textContent)) && Number(await page.$eval('#hospBoardSexF [data-hospbsex="all"]', e => e.dataset.free)) > 0 && /of 4 free|of 3 free|Full/.test(await page.$eval('[data-hospboardroom="r1"]', e => e.textContent)));
  await page.check('#hospBoardOnlyFree'); await page.waitForTimeout(200);
  ok('… and can show only the rooms with a free bed', (await page.$$('[data-hospboardroom]')).length >= 1);
  // Rooms: fits more than its beds
  await goTab(page, 'rooms'); await page.waitForTimeout(200);
  await page.click('[data-hosproom="r2"]'); await page.waitForTimeout(200);
  await page.fill('#hrFit', '9'); await page.dispatchEvent('#hrFit', 'change'); await page.waitForTimeout(200);
  ok('a room can fit more than its beds: 9 adds five extra spaces (+1 … +5)', (await page.$$('.hospBedEdit.spot')).length === 5 && /4 beds \+ 5 extra spaces/.test(await page.$eval('#hrFitHint', e => e.textContent)));
  await page.fill('#hrFit', '2'); await page.dispatchEvent('#hrFit', 'change'); await page.waitForTimeout(200);
  ok('… fewer than its beds keeps the beds and says how', (await page.$$('.hospBedEdit.spot')).length === 0 && (await page.$$('.hospBedEdit')).length === 4);
  await page.fill('#hrFit', '6'); await page.dispatchEvent('#hrFit', 'change'); await page.waitForTimeout(200);
  await page.click('#hospRoomSave'); await page.waitForTimeout(300);
  const rs = sent.filter(b => b.fn === 'hospSave' && b.args[2] === 'room').pop();
  ok('… saved with the extra spaces marked as such', rs && rs.args[3].beds.length === 6 && rs.args[3].beds.filter(b => b.spot).map(b => b.label).join() === '+1,+2');
  ok('… and the room list says it fits more than its beds', /4 beds \+ 2 extra · fits 5/.test(await page.$eval('[data-hosproom="r2"]', e => e.textContent)), await page.$eval('[data-hosproom="r2"]', e => e.textContent));
  ok('no sideways scroll', !(await overflow(page)));
  ok('no errors (Nov 2026 changes)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------- a school is a group in SR Hospitality (Nov 2026) ---------- */
{
  const schools = [{ schoolId: 'sc1', kind: 'school', tripId: '', name: 'January DTS 2027', country: '', from: day(28), to: day(121), size: 3, males: 1, females: 2, couples: null, pending: false, portalStage: '', candidateId: '', applied: 4,
    people: [{ name: 'Dana Student', sex: 'f', arrive: day(28) }, { name: 'Eli Student', sex: 'm', arrive: '' }, { name: 'Fay Student', sex: 'f', arrive: '' }] }];
  const { ctx, page, errors, sent, H } = await open(HANA, { schools });
  await page.click('#menuBtn'); await page.waitForTimeout(150);
  await page.click('[data-menu-item="hosp"]'); await page.waitForTimeout(500);
  await goTab(page, 'req'); await page.waitForTimeout(200);
  const card = await page.$eval('[data-hospreq="sc:sc1"]', e => e.textContent);
  ok('the January DTS is a request: School, its students accepted (men / women), how many still applying, when they arrive', /January DTS 2027/.test(card) && /School/.test(card) && /3 students accepted/.test(card) && /1 men/.test(card) && /2 women/.test(card) && /4 still applying/.test(card) && /2 on the first day/.test(card), card);
  await page.click('[data-hospbookreq="sc:sc1"]'); await page.waitForTimeout(250);
  const f = await page.evaluate(() => S.hospForm);
  ok('Book beds fills a student booking for the school, its students named', f && f.category === 'student' && f.schoolId === 'sc1' && String(f.count) === '3' && f.people.length === 3, JSON.stringify(f));
  await page.evaluate(() => { S.hospForm.count = 2; S.hospForm.males = 1; S.hospForm.females = 1; S.hospForm.people = S.hospForm.people.slice(0, 2); });   // booked before the third was accepted
  await page.click('#hospSaveBtn'); await page.waitForTimeout(300);
  const sv = sent.filter(b => b.fn === 'hospSave').pop();
  ok('… saved with its schoolId', sv && sv.args[3].schoolId === 'sc1');
  await goTab(page, 'req'); await page.waitForTimeout(200);
  ok('booked for fewer than its students: the card says so, with a way to add the beds', /1 more students than beds booked \(2 booked\)/.test(await page.$eval('[data-hospfrom="sc:sc1"]', e => e.textContent)) && !!(await page.$('[data-hospschoolup="sc1"]')));
  await goTab(page, 'dash'); await page.waitForTimeout(200);
  ok('… and Stays has it under Needs beds too', (await secN(page, 'need')) > 0);
  await goTab(page, 'req'); await page.waitForTimeout(200);
  await page.click('[data-hospschoolup="sc1"]'); await page.waitForTimeout(250);
  const f2 = await page.evaluate(() => S.hospForm);
  ok('Add beds opens the booking with everyone in it now', f2 && f2.schoolId === 'sc1' && Number(f2.count) === 3 && f2.people.map(p => p.name).join() === 'Dana Student,Eli Student,Fay Student');
  ok('no errors (schools)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------- Dec 2026 (Andrew): Stays · Beds · Set up, ✨ Book it, Arrived / Left, rooms to get ready ---------- */
{
  const extra = [
    { id: 'kDue', category: 'guest', name: 'Due Today', from: day(0), to: day(3), males: 0, females: 1, count: 1, family: false, bedIds: [], notes: '', tripId: '', permanent: false },
    { id: 'kLate', category: 'guest', name: 'Late One', from: day(-1), to: day(4), males: 0, females: 1, count: 1, family: false, bedIds: [], notes: '', tripId: '', permanent: false },
    { id: 'kGo', category: 'volunteer', name: 'Leaving Today', from: day(-3), to: day(0), males: 1, females: 0, count: 1, family: false, bedIds: ['m2'], notes: '', tripId: '', permanent: false },
    { id: 'kWas', category: 'guest', name: 'Just Left', from: day(-4), to: day(-1), males: 1, females: 0, count: 1, family: false, bedIds: ['m3'], notes: '', tripId: '', permanent: false },
    { id: 'kFar', category: 'guest', name: 'Far Off', from: day(40), to: day(42), males: 1, females: 0, count: 1, family: false, bedIds: [], notes: '', tripId: '', permanent: false },
    { id: 'kLive', category: 'staff', name: 'Lives Here', from: day(-90), to: '', males: 1, females: 0, count: 1, family: false, bedIds: [], notes: '', tripId: '', permanent: true },
  ];
  const SHOTS = process.env.HP_SHOTS;   // HP_SHOTS=<folder> saves pictures of each step
  const shot = async (page, name, el) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await page.addStyleTag({ content: 'nav.bottom{display:none!important}' }); if (el) { const h = await page.$(el); if (h) await h.screenshot({ path: path.join(SHOTS, name + '.png') }); } else await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); };
  const { ctx, page, errors, sent } = await open(HANA, { extra, ops: true, dpr: SHOTS ? 2 : 1 });
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForSelector('#opsAttn', { timeout: 4000 }).catch(() => {});
  const dashChk = await page.$$eval('#opsAttn [data-hospcheck]', bs => bs.map(b => b.getAttribute('data-hospcheck'))).catch(() => []);
  await shot(page, '1-dashboard-next7', '#opsAttn');
  ok('Hospitality’s Dashboard: the next 7 days have ✓ Arrived and ✓ Left on the stays due', dashChk.includes('in|kDue') && dashChk.includes('out|kGo'), dashChk.join());
  ok('the Dashboard is the home: Needs you, then Rooms to get ready', !!(await page.$('#opsAttn #hospAttn')) && /101/.test(await page.$eval('#opsAttn #hospTurn', e => e.textContent).catch(() => '')));
  await page.fill('#opsAttn #hospFind', 'pastor'); await page.waitForTimeout(150);
  await shot(page, '7-dashboard-search', '#opsAttn');
  ok('“Where is ___ sleeping?” finds a person and their bed, as you type', /Pastor Example/.test(await page.$eval('#hospFindOut', e => e.textContent)) && /101 A/.test(await page.$eval('#hospFindOut', e => e.textContent)));
  await page.fill('#opsAttn #hospFind', 'nobody here'); await page.waitForTimeout(150);
  ok('… and says when nobody matches', /Nobody by that name/.test(await page.$eval('#hospFindOut', e => e.textContent)));
  await page.fill('#opsAttn #hospFind', 'pastor'); await page.waitForTimeout(150);
  await page.click('#hospFindOut [data-hospopen="k1"]'); await page.waitForTimeout(400);
  ok('… a tap opens their stay', (await page.evaluate(() => S.view + ':' + (S.hospForm && S.hospForm.id))) === 'hosp:k1');
  await page.evaluate(() => { S.hospForm = null; S.hospFindQ = ''; render(); }); await page.waitForTimeout(300);
  await page.evaluate(() => { S.view = 'ministry'; render(); }); await page.waitForTimeout(300);
  await page.click('#goHosp'); await page.waitForTimeout(500);
  ok('three tabs: Stays · Beds · Set up, opening on Stays', (await page.$$eval('.hospTabs .hospTab', bs => bs.map(b => b.getAttribute('data-hosptab')).join())) === 'stays,beds,setup' && !!(await page.$('[data-hosptab="stays"].on')));
  await shot(page, '2-stays');
  const tabsNow = await page.$$eval('#hospSTabs .hospSTab', bs => bs.map(b => b.dataset.hosps + (b.classList.contains('on') ? '*' : '')).join());
  ok('Stays is four tabs — Needs beds, Coming, Here now, Left — opening on what needs doing', tabsNow === 'need*,coming,here,left', tabsNow);
  const heads = await page.$eval('#hospPage', e => e.textContent);
  ok('nothing is called “Coming later” or “Waiting for beds” any more', !/Coming later|Waiting for beds/.test(heads));
  const order = await page.$$eval('#hospWaiting .hospGrid > *', cs => cs.map(c => c.dataset.hospstay || c.dataset.hospreq));
  ok('Needs beds is one list by day: people asking to stay and bookings with beds to pick', order.includes('tt1') && order.includes('kDue') && order.includes('kLate') && order.indexOf('kLate') < order.indexOf('kDue') && order.indexOf('kDue') < order.indexOf('tt1') && order.includes('kFar'), order.join());
  const arr = await page.$eval('#hospWaiting', e => e.textContent);
  ok('… today’s arrival, and one a day late asking “here yet?”', /Due Today/.test(arr) && /Arriving today/.test(arr) && /Late One/.test(arr) && /here yet\?/.test(arr), arr);
  ok('… with ✓ Arrived and Not here yet on the one that’s late', !!(await page.$('[data-hospstay="kLate"] [data-hospcheck="in|kLate"]')) && !!(await page.$('[data-hospstay="kLate"] [data-hospcheck="late|kLate"]')));
  await page.click('[data-hospcheck="in|kDue"]'); await page.waitForTimeout(300);
  await page.click('[data-hospcheck="late|kLate"]'); await page.waitForTimeout(300);
  ok('Not here yet moves their first night to tomorrow', /Tomorrow/.test(await page.$eval('[data-hospstay="kLate"]', e => e.textContent)));
  await sec(page, 'here'); await shot(page, '3-after-arrived');
  ok('Here now: who leaves today first, with ✓ Left', (await page.$$eval('#hospHere [data-hospstay]', cs => cs.map(c => c.dataset.hospstay)))[0] === 'kGo' && /Leaving today/.test(await page.$eval('[data-hospstay="kGo"]', e => e.textContent)) && !!(await page.$('[data-hospcheck="out|kGo"]')));
  ok('✓ Arrived marks it and moves it to Here now', sent.some(b => b.fn === 'hospCheck' && b.args[2] === 'in' && b.args[3] === 'kDue') && !!(await page.$('#hospHere [data-hospstay="kDue"]')) && /Arrived/.test(await page.$eval('[data-hospstay="kDue"]', e => e.textContent)));
  ok('… and can be taken back', !!(await page.$('[data-hospcheck="undo|kDue"]')));
  await page.click('[data-hospcheck="out|kGo"]'); await page.waitForTimeout(300);
  const offHere = !(await page.$('#hospHere [data-hospstay="kGo"]')); await sec(page, 'left');
  ok('✓ Left moves it to Left', offHere && !!(await page.$('#hospLeft [data-hospstay="kGo"]')));
  await page.fill('#hospPage #hospFind', 'far off'); await page.waitForTimeout(150);
  ok('a name can be found from any tab', /Far Off/.test(await page.$eval('#hospFindOut', e => e.textContent)) && !(await page.$('#hospPage #hospTurn')));
  await page.fill('#hospPage #hospFind', '');
  await page.selectOption('#hospCatSel', 'staff'); await page.waitForTimeout(150);
  ok('Show narrows every tab to one kind', (await secN(page, 'need')) === 0 && (await secN(page, 'here')) === 1);
  await page.selectOption('#hospCatSel', 'all'); await page.waitForTimeout(150);
  await sec(page, 'here');
  await page.click('#hospToDash'); await page.waitForTimeout(500);
  ok('… rooms to get ready: its line goes to Hospitality’s Dashboard', !!(await page.$('#opsAttn #hospAttn')));
  const turn = await page.$eval('#hospTurn', e => e.textContent);
  ok('Rooms to get ready: the room someone just left, with whose stay it was', /Rooms to get ready/.test(turn) && /101/.test(turn) && /Just Left|Leaving Today/.test(turn), turn);
  await page.click('[data-hospcheck="ready|r1"]'); await page.waitForTimeout(300);
  ok('✓ Ready takes it off the list', !(await page.$('[data-hospturn="r1"]')));
  await page.click('#goHosp'); await page.waitForTimeout(500);
  ok('Living here is folded, with the count', /Living here · 1/.test(await page.$eval('#hospLiving summary', e => e.textContent)) && !(await page.$eval('#hospLiving', d => d.open)));
  await sec(page, 'need');
  /* Cancel changes nothing, and says so */
  const sentN = sent.length;
  await page.click('[data-hospbookreq="tt1"]'); await page.waitForTimeout(250); await page.click('#hospCancelBtn'); await page.waitForTimeout(250);
  ok('Choose beds myself, then Cancel: nothing is saved and they are still under Needs beds', sent.length === sentN && !!(await page.$('#hospWaiting [data-hospreq="tt1"]')) && /nothing was changed/.test(await page.evaluate(() => document.body.textContent)));
  await page.click('[data-hospbookreq="tt1"]'); await page.waitForTimeout(250);
  ok('saving without beds says where it will be', /4 beds still to pick/.test(await page.$eval('#hospSaveShort', e => e.textContent)));
  await page.click('#hospBack'); await page.waitForTimeout(250);
  await page.click('[data-hospbookit="tt1"]'); await page.waitForTimeout(300);
  await shot(page, '4-book-it');
  const note = await page.$eval('#hospBookItNote', e => e.textContent).catch(() => '');
  ok('✨ Book it opens the booking with its beds picked and the names in them, to check', /Picked 4 of 4 beds and put 4 names in them/.test(note), note);
  const f = await page.evaluate(() => S.hospForm);
  ok('… men in the men’s room, women in the women’s', f.bedIds.filter(x => /^m/.test(x)).length === 2 && f.bedIds.filter(x => /^f/.test(x)).length === 2, f.bedIds.join());
  await page.click('#hospSaveBtn'); await page.waitForTimeout(300);
  const sv = sent.filter(b => b.fn === 'hospSave').pop();
  ok('… and Save books it, beds and names', sv && sv.args[3].tripId === 'tt1' && sv.args[3].bedIds.length === 4 && Object.keys(sv.args[3].bedNames).length === 4);
  ok('… which leaves Needs beds, and a line says it is under Coming', !(await page.$('#hospWaiting [data-hospreq="tt1"]')) && /is booked.*under Coming/.test(await page.$eval('#hospSavedLine', e => e.textContent)));
  await page.click('#hospSavedLine [data-hosps="coming"]'); await page.waitForTimeout(200);
  ok('… See it opens Coming', !!(await page.$('[data-hospwhen] [data-hospfrom="tt1"]')));
  await goTab(page, 'cal'); await page.waitForTimeout(250); await shot(page, '5-beds');
  await goTab(page, 'setup'); await page.waitForTimeout(200); await shot(page, '6-setup');
  ok('Set up has Rooms and Staff beds', !!(await page.$('[data-hospsetup="rooms"].on')) && !!(await page.$('[data-hospsetup="staff"]')) && !!(await page.$('[data-hosproom="r1"]')));
  await page.click('[data-hospsetup="staff"]'); await page.waitForTimeout(200);
  ok('… Staff beds is the staff bed list', !!(await page.$('#hospStaffSave')));
  await page.evaluate(() => { S.hospTab = 'req'; render(); }); await page.waitForTimeout(200);
  ok('an old link to Requests still lands on Stays', !!(await page.$('[data-hosptab="stays"].on')));
  ok('no sideways scroll on Stays', !(await overflow(page)));
  ok('no errors (Stays)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------- 30 Dec 2026 (Andrew: "when you add in a couple or a family, it's quite confusing") ---------- */
{
  const rooms = [{ id: 'rc', buildingId: 'b1', name: '201', style: 'couple', notes: '', beds: beds('c', 2) }, { id: 'rf', buildingId: 'b1', name: '202', style: 'family', notes: '', beds: beds('y', 5) }];
  const stays = [{ stayId: 'sr1', kind: 'stay', category: 'guest', tripId: '', name: 'Ann Couple', from: day(5), to: day(8), size: 2, males: 1, females: 1, family: true, people: [{ name: 'Ann Couple', sex: '' }], email: '', phone: '012', org: '', notes: '', mail: {} },
    { stayId: 'sr2', kind: 'stay', category: 'guest', tripId: '', name: 'Bo Family', from: day(5), to: day(8), size: 4, males: 0, females: 0, family: true, people: [{ name: 'Bo Family', sex: '' }], email: '', phone: '013', org: '', notes: '', mail: {} }];
  const SHOTS = process.env.HP_SHOTS;
  const shot = async (page, name) => { if (!SHOTS) return; await page.addStyleTag({ content: 'nav.bottom{display:none!important}' }); await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); };
  const { ctx, page, errors, sent } = await open(HANA, { rooms, stays, dpr: SHOTS ? 2 : 1 });
  await page.evaluate(() => { S.view = 'hosp'; render(); }); await page.waitForSelector('#hospSTabs');
  ok('a request says it is a couple, or a family', /💑 A couple/.test(await page.$eval('[data-hospreq="sr:sr1"]', e => e.textContent)) && /A family · 4 people/.test(await page.$eval('[data-hospreq="sr:sr2"]', e => e.textContent)));
  await shot(page, 'f1-needs-beds');
  await page.click('[data-hospbookit="sr:sr1"]'); await page.waitForTimeout(250);
  let f = await page.evaluate(() => S.hospForm);
  ok('✨ Book it on a couple: both beds of the couple’s room, never split', f.family && f.bedIds.join() === 'c0,c1', f.bedIds.join());
  ok('… the form says A couple, with no numbers to fill in', await page.$eval('[data-hfwho="couple"]', b => b.classList.contains('on')) && !(await page.$('[data-hf="males"]')) && !!(await page.$('#hospCoupleNote')));
  await page.click('#hospSaveBtn'); await page.waitForTimeout(300);
  await page.click('[data-hospbookit="sr:sr2"]'); await page.waitForTimeout(250);
  f = await page.evaluate(() => S.hospForm);
  ok('a family of four: four beds in the family room', f.bedIds.length === 4 && f.bedIds.every(x => x[0] === 'y'), f.bedIds.join());
  await page.click('#hospCancelBtn'); await page.waitForTimeout(200);
  await page.click('#hospNewBtn'); await page.waitForTimeout(200);
  await page.fill('[data-hf="name"]', 'Kim and Lee'); await page.fill('[data-hf="from"]', day(20)); await page.dispatchEvent('[data-hf="from"]', 'change'); await page.fill('[data-hf="to"]', day(22)); await page.dispatchEvent('[data-hf="to"]', 'change'); await page.waitForTimeout(150);
  await page.click('[data-hfwho="couple"]'); await page.waitForTimeout(150); await shot(page, 'f2-couple');
  const put = await page.$$eval('[data-hospfamroom]', bs => bs.map(b => b.dataset.hospfamroom));
  ok('the rooms that hold them, one tap each — never a men’s or women’s dorm while one is free', put.includes('rc') && put.includes('rf') && !put.includes('r1') && !put.includes('r2'), put.join());
  await page.click('[data-hospfamroom="rf"]'); await page.waitForTimeout(200);
  ok('… one tap puts them there', (await page.evaluate(() => S.hospForm.bedIds.join())) === 'y0,y1' && /202/.test(await page.$eval('#hospPickedSum', e => e.textContent)));
  await page.click('[data-hfwho="family"]'); await page.waitForTimeout(100);
  await page.fill('[data-hf="count"]', '4'); await page.dispatchEvent('[data-hf="count"]', 'change'); await page.waitForTimeout(150);
  await page.click('#hospAutoBtn'); await page.waitForTimeout(150); await shot(page, 'f3-family');
  ok('changed to a family of four, Pick beds for me keeps them in that room', (await page.evaluate(() => S.hospForm.bedIds.join())) === 'y0,y1,y2,y3');
  await page.evaluate(() => { S.hospForm.bedIds = ['y0', 'y1', 'y2', 'm1']; S.hospBedsOpen = true; render(); });
  ok('spread over two rooms: it says so', /2 different rooms/.test(await page.$eval('#hospFamSplit', e => e.textContent)));
  await page.click('[data-hfwho="one"]'); await page.waitForTimeout(100); await page.click('[data-hfone="f"]'); await page.waitForTimeout(100);
  f = await page.evaluate(() => S.hospForm);
  ok('one person: a tap for a man or a woman, one bed', f.females === 1 && !f.family && f.count === 1 && f.bedIds.length === 1);
  ok('no sideways scroll (families)', !(await overflow(page)));
  await page.setViewportSize({ width: 320, height: 700 }); await page.waitForTimeout(150);
  ok('… nor at 320px', !(await overflow(page)));
  await page.click('#hospCancelBtn'); await page.waitForTimeout(150);
  ok('… nor the tabs at 320px', !(await overflow(page)) && await page.$$eval('.hospSTab', bs => bs.every(b => b.scrollWidth <= b.clientWidth + 1)));
  await page.evaluate(() => { LANG = 'km'; render(); }); await page.waitForTimeout(150);
  ok('… in Khmer too', /ត្រូវការគ្រែ/.test(await page.$eval('#hospSTabs', e => e.textContent)) && !(await overflow(page)));
  ok('no errors (families)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------- Dec 2026 (Andrew): full? mattresses on the floor; ✨ Pick for me; how to read the beds ---------- */
{
  const big = { id: 'kBig', category: 'team', name: 'Big Girls Team', from: day(1), to: day(5), males: 0, females: 30, count: 30, family: false, bedIds: [], notes: '', tripId: '', permanent: false };
  const SHOTS = process.env.HP_SHOTS;
  const shot = async (page, name, el) => { if (!SHOTS) return; await page.addStyleTag({ content: 'nav.bottom{display:none!important}' }); const h = el ? await page.$(el) : null; if (h) await h.screenshot({ path: path.join(SHOTS, name + '.png') }); else await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); };
  const { ctx, page, errors, sent } = await open(HANA, { extra: [big], ops: true, dpr: SHOTS ? 2 : 1 });
  await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForSelector('#opsAttn', { timeout: 4000 }).catch(() => {});
  ok('Needs you: a booking with beds to pick has ✨ Pick for me beside it', !!(await page.$('#opsAttn [data-hosppick="kBig"]')) && /Big Girls Team: 30 beds to pick/.test(await page.$eval('#opsAttn #hospAttn', e => e.textContent)));
  await page.click('#opsAttn [data-hosppick="kBig"]'); await page.waitForTimeout(400);
  const f0 = await page.evaluate(() => S.hospForm);
  const note = await page.$eval('#hospBookItNote', e => e.textContent).catch(() => '');
  ok('… it opens the booking with the free beds picked, and says how many more need a place', !!f0 && f0.id === 'kBig' && f0.bedIds.length > 0 && f0.bedIds.length < 30 && /more need a place/.test(note), note);
  ok('the bed picker says the base is short, and how mattresses fix it', /short by/.test(await page.$eval('#hospShortMat', e => e.textContent).catch(() => '')));
  const room = await page.$eval('[data-hosppickroom] [data-hospmat]', b => b.getAttribute('data-hospmat'));
  await page.click('[data-hosppickroom="' + room + '"] [data-hospmat]'); await page.waitForTimeout(200);
  ok('＋ Mattresses opens a counter on that room', !!(await page.$('[data-hosppickroom="' + room + '"] #hospMatRow')));
  for (let i = 0; i < 4; i++) await page.click('#hospMatRow [data-hospmatn="1"]');
  ok('… the counter goes up without redrawing', (await page.$eval('#hospMatN', e => e.textContent)) === '5' && /Add 5/.test(await page.$eval('#hospMatAdd', e => e.textContent)));
  await shot(page, '8-mattresses', '[data-hosppickroom="' + room + '"]');
  const before = f0.bedIds.length;
  await page.click('#hospMatAdd'); await page.waitForTimeout(400);
  const saved = sent.filter(b => b.fn === 'hospSave' && b.args[2] === 'room').pop();
  ok('Add saves the room with 5 more extra spaces', !!saved && saved.args[3].id === room && saved.args[3].beds.filter(x => x.spot).length >= 5);
  const f1 = await page.evaluate(() => S.hospForm);
  ok('… and the 5 mattresses are picked for the booking straight away', f1.bedIds.length === before + 5, before + ' → ' + f1.bedIds.length);
  ok('… shown dashed in the room', (await page.$$('[data-hosppickroom="' + room + '"] .hospBed.spot.sel')).length === 5);
  await page.click('[data-hosppickroom="' + room + '"] [data-hospmat]'); await page.waitForTimeout(200);
  ok('mattresses picked for a booking can’t be taken away as empty', !(await page.$('#hospMatTake')));
  await page.click('#hospMatCancel'); await page.waitForTimeout(150);
  await page.evaluate(() => { S.hospForm = null; render(); }); await page.waitForTimeout(250);
  await page.click('[data-hosptab="beds"]'); await page.waitForTimeout(250);
  await page.click('[data-hospcalmode="free"]'); await page.waitForTimeout(200);
  const how = await page.$eval('#hospFreeHow', e => e.textContent).catch(() => '');
  ok('Free beds says how to read it: green, yellow, grey, tap a box', /Green — the whole room is free/.test(how) && /Yellow/.test(how) && /Tap any box/.test(how), how);
  await shot(page, '9-free-key', '#hospFreeHow');
  await page.click('[data-hospfreeday="' + day(0) + '"]'); await page.waitForTimeout(250);
  ok('the bed board says what the boxes mean and how to move someone', /tap them, then tap the bed/.test(await page.$eval('#hospBoardHow', e => e.textContent).catch(() => '')) && !!(await page.$('[data-hospboardroom] [data-hospmat]')));
  await page.click('[data-hospboardroom="' + room + '"] [data-hospmat]'); await page.waitForTimeout(200);
  ok('… with ＋ Mattresses on each room there too', !!(await page.$('[data-hospboardroom="' + room + '"] #hospMatRow')));
  await shot(page, '10-board', '#hospPage');
  ok('no sideways scroll (mattresses)', !(await overflow(page)));
  ok('no errors (mattresses)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

await browser.close();
server.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
