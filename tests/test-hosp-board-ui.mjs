/* SR Hospitality: the bed board is the main place (Dec 2026, Andrew). A school that left no longer blocks the beds of a
   team that was already here ("it's still being blocked by BCS"); the Beds tab opens on the bed board; a group with people
   still to place is amber on top — tap it, then "Put n here" on a room, or a free bed — with Undo; a free bed asks who
   sleeps there; every dorm is a men's or a women's room (one tap to switch, a filter, and no man in a women's room); a bed
   someone has later in the stay says so. Against the real api.js; every name is made up. HB_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('hosp-board-ui'), SHOTS = process.env.HB_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; }, list:async()=>({ blobs:Object.keys(mem).map(key=>({key})) }) }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_SEED_DATA = 'off';
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Skills Training', ministry: 'Hospitality', pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id }, username: o.id, leads: [] }, o);
mem.staff = [mk({ id: 'hana', name: 'Hana Host', leads: ['Skills Training|Hospitality'] })];
const day = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10);
const beds = (p, n) => Array.from({ length: n }, (_, i) => ({ id: p + i, label: String.fromCharCode(65 + i) }));
mem['hosp:siemreap'] = {
  buildings: [{ id: 'b1', name: 'Old Base' }, { id: 'b2', name: 'Apartment' }],
  rooms: [
    { id: 'r1', buildingId: 'b1', name: '103', style: 'male', notes: '', beds: beds('a', 6) },
    { id: 'r2', buildingId: 'b1', name: '104', style: 'female', notes: '', beds: beds('b', 8) },
    { id: 'r3', buildingId: 'b1', name: '304', style: 'female', notes: '', beds: beds('c', 6) },
    { id: 'r4', buildingId: 'b1', name: '102', style: 'mixed', notes: '', beds: beds('d', 4) },
    { id: 'r5', buildingId: 'b1', name: '203', style: 'staff', notes: '', beds: beds('e', 4) },
    { id: 'r6', buildingId: 'b1', name: '101', style: 'couple', notes: '', beds: beds('f', 1) },
    { id: 'r7', buildingId: 'b2', name: 'Unit 1', style: 'family', notes: '', beds: beds('g', 2) },
  ],
  bookings: [
    /* the school that left ten days ago: it slept in 104, 102 and 103 during the team's first nights */
    { id: 'ks', category: 'student', name: 'Example School', from: day(-80), to: day(-10), count: 10, males: 2, females: 8, bedIds: ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'd0', 'a0', 'a1'], notes: '', tripId: '' },
    /* the team here since two weeks: 3 men, 8 women; the women were on the apartment floor and now wait for beds */
    { id: 'kt', category: 'team', name: 'Example Mountain Team', from: day(-14), to: day(20), came: day(-14), count: 11, males: 3, females: 8, bedIds: ['e3', 'd0', 'g0', 'g1'],
      bedNames: { e3: 'Joe Example', d0: 'Ana Example', g0: 'Mia Example', g1: 'Eve Example' },
      people: [{ name: 'Joe Example', sex: 'm' }, { name: 'Max Example', sex: 'm' }, { name: 'Sam Example', sex: 'm' }, { name: 'Ana Example', sex: 'f' }, { name: 'Mia Example', sex: 'f' }, { name: 'Eve Example', sex: 'f' }, { name: 'Zoe Example', sex: 'f' }, { name: 'Amy Example', sex: 'f' }],
      notes: '8 girls from this team at the apartment', tripId: '' },
    { id: 'kr', category: 'team', name: 'Example North Team', from: day(-2), to: day(25), came: day(-2), count: 3, males: 0, females: 3, bedIds: ['c0', 'c1', 'd1'], bedNames: { c0: 'Liv Example' }, notes: '', tripId: '' },
    { id: 'kd', category: 'staff', name: 'Dara Example', from: day(-60), to: '', permanent: true, count: 1, males: 1, females: 0, bedIds: ['e0'], notes: '', tripId: '' },
    { id: 'kl', category: 'team', name: 'Later Example Team', from: day(6), to: day(12), count: 2, males: 2, females: 0, bedIds: ['a2', 'a3'], notes: '', tripId: '' },
  ],
  changes: [],
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Headers() }); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const u = req.url.split('?')[0];
  const f = path.join(PUBLIC, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function open(o) {
  o = o || {}; const ctx = await br.newContext(Object.assign({}, devices['iPhone 13'], { timezoneId: 'Asia/Phnom_Penh' }, o.w ? { viewport: { width: o.w, height: 720 } } : {}));
  await ctx.addInitScript(([lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'hana', pin: '1234' })); localStorage.setItem('gp-lang', lang); if (th) localStorage.setItem('gp-theme', th); }, [o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button', { state: 'attached' }); await page.waitForTimeout(600); await page.evaluate(() => { S.view = 'hosp'; render(); }); await page.waitForSelector('#hospBack', { state: 'attached', timeout: 12000 }); await page.waitForTimeout(500);
  return page;
}
const shot = async (p, n, el) => { if (!SHOTS) return; await p.addStyleTag({ content: 'nav.bottom{display:none!important}' }); if (el) { const h = await p.$(el); if (h) { await h.screenshot({ path: SHOTS + '/' + n + '.png' }); return; } } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const bedsOf = (id) => mem['hosp:siemreap'].bookings.find((k) => k.id === id).bedIds.slice().sort().join(',');

const call = async (fn, ...args) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args: ['hana', '1234', ...args] }), headers: new Headers() })).text());
const bk = (id) => JSON.parse(JSON.stringify(mem['hosp:siemreap'].bookings.find((k) => k.id === id)));
const room = (id) => JSON.parse(JSON.stringify(mem['hosp:siemreap'].rooms.find((r) => r.id === id)));

console.log('=== the server: nights gone by are over ===');
{ const k = bk('kt'); k.notes = 'moved back to the base';
  const r = await call('hospSave', 'booking', k);
  ok('a team that shares a PAST night with the school in bed 102 A can be saved again', r.ok === true && bk('kt').notes === 'moved back to the base', r.err + ' ' + r.with);
  const k2 = bk('kt'); k2.bedIds = k2.bedIds.concat(['b0']);
  const r2 = await call('hospSave', 'booking', k2);
  ok('… and can take a bed the school slept in until ten days ago', r2.ok === true && bk('kt').bedIds.indexOf('b0') > -1, r2.err);
  const k3 = bk('kt'); k3.bedIds = k3.bedIds.concat(['a2']);
  const r3 = await call('hospSave', 'booking', k3);
  ok('a bed another team has on nights still to come is still refused, by name and bed', r3.ok === false && r3.err === 'bed_taken' && r3.with === 'Later Example Team' && r3.bed === '103 C', JSON.stringify(r3).slice(0, 160));
  const k4 = bk('kt'); k4.bedIds = k4.bedIds.filter((b) => b !== 'b0'); await call('hospSave', 'booking', k4);   // back as it was
  const r5 = room('r5'); r5.sex = 'm'; const s5 = await call('hospSave', 'room', r5);
  ok('a staff room keeps men’s or women’s', s5.ok && room('r5').sex === 'm' && room('r5').style === 'staff');
  const r1 = room('r1'); r1.sex = 'f'; await call('hospSave', 'room', r1);
  ok('a men’s dorm is men’s whatever else is sent', room('r1').sex === 'm');
  const r6 = room('r6'); r6.sex = 'f'; await call('hospSave', 'room', r6);
  ok('a couple’s room has neither', room('r6').sex === '');
  const r5b = room('r5'); r5b.sex = ''; await call('hospSave', 'room', r5b);   // unset again for the page
}

console.log('=== the bed board ===');
const p = await open();
await p.click('[data-hosptab="beds"]'); await p.waitForTimeout(300);
ok('the Beds tab opens on the bed board', (await p.$$('[data-hboard]')).length === 31 && !(await p.$('#hospFree')));
ok('first in the row of three: Bed board · Free beds · Calendar', (await p.$$eval('[data-hospcalmode]', (bs) => bs.map((b) => b.dataset.hospcalmode))).join() === 'board,free,cal');
const who = await p.$$eval('#hospBoardWho [data-hospbhi]', (bs) => bs.map((b) => [b.dataset.hospbhi, b.classList.contains('wait'), b.innerText.replace(/\s+/g, ' ').trim()]));
ok('on top: who is here tonight — the team with people to place first and amber, staff as one', who[0][0] === 'kt' && who[0][1] && /7 need a bed/.test(who[0][2]) && who.some((w) => w[0] === 'staff' && /Staff 1/.test(w[2])) && !who.some((w) => w[0] === 'ks' || w[0] === 'kl'), who);
ok('it says how many people are here', /Here this night · 15 people/.test(await txt(p, '#hospBoardWho')));
ok('the school that left is not on tonight’s board', !/Example School/.test(await txt(p, '#hospPage')));
await shot(p, '1-board');

/* light up a group */
await p.click('[data-hospbhi="kr"]'); await p.waitForTimeout(200);
ok('a tap on a group lights up its beds and dims everyone else’s — free beds stay as they are', (await p.$$('.hospBed.board.hi')).length === 3 && (await p.$$('.hospBed.board.dim')).length === 5 && (await p.$$('.hospBed.board.free.dim')).length === 0);
await shot(p, '2-highlight');
await p.click('[data-hospbhi="kr"]'); await p.waitForTimeout(150);
ok('… and again puts it back', (await p.$$('.hospBed.board.hi')).length === 0);

/* place the team: 5 women into 104 with one tap, the rest one by one */
await p.click('[data-hospbhi="kt"]'); await p.waitForTimeout(250);
const bar = await txt(p, '#hospMoveBar');
ok('a tap on the amber group starts placing: how many still need a bed, men and women', /Placing Example Mountain Team/.test(bar) && /7 people still need a bed/.test(bar) && /♂ 2/.test(bar) && /♀ 5/.test(bar), bar);
const puts = await p.$$eval('[data-hospputroom]', (bs) => Object.fromEntries(bs.map((b) => [b.dataset.hospputroom, b.dataset.n])));
ok('each room says how many it can take: the women’s rooms the 5 women (304 has 4 free), the men’s room the 2 men', puts.r2 === '5' && puts.r3 === '4' && puts.r1 === '2', puts);
ok('the beds the later team has are marked, not offered', await p.$eval('[data-hboard="a2"]', (b) => b.classList.contains('later') && !b.classList.contains('target') && /Later Example Team/.test(b.innerText)));
await shot(p, '3-placing');
await p.click('[data-hboard="a2"]'); await p.waitForTimeout(250);
ok('… and a tap on one says why, moving nobody', bedsOf('kt') === 'd0,e3,g0,g1');
await p.click('[data-hospputroom="r2"]'); await p.waitForTimeout(500);
ok('“Put 5 here” on 104 puts five of them in at once', mem['hosp:siemreap'].bookings.find((k) => k.id === 'kt').bedIds.filter((b) => /^b/.test(b)).length === 5);
ok('… the group stays picked: two still need a bed, both men', /2 people still need a bed/.test(await txt(p, '#hospPlaceLeft')) && /♂ 2/.test(await txt(p, '#hospMoveBar')) && !/♀/.test(await txt(p, '#hospMoveBar')));
ok('… and it can be undone', /5 people put in 104/.test(await txt(p, '#hospBoardDone')) && !!(await p.$('#hospBoardUndo')));
await shot(p, '4-put-here');
ok('now no women’s room offers “Put here” — only men are left', !(await p.$('[data-hospputroom="r2"]')) && !(await p.$('[data-hospputroom="r3"]')) && !!(await p.$('[data-hospputroom="r1"]')));
const n0 = mem['hosp:siemreap'].bookings.find((k) => k.id === 'kt').bedIds.length;
await p.click('[data-hboard="c3"]'); await p.waitForTimeout(300);
ok('a man is never put in a women’s room: nothing moves', mem['hosp:siemreap'].bookings.find((k) => k.id === 'kt').bedIds.length === n0);
await p.click('#hospBoardUndo'); await p.waitForTimeout(500);
ok('Undo takes the five out again', bedsOf('kt') === 'd0,e3,g0,g1' && /Moved back/.test(await txt(p, '#hospBoardDone')));
await p.click('[data-hospbhi="kt"]'); await p.waitForTimeout(200);
await p.click('[data-hospputroom="r2"]'); await p.waitForTimeout(500);
await p.click('[data-hboard="a4"]'); await p.waitForTimeout(400);
await p.click('[data-hboard="a5"]'); await p.waitForTimeout(400);
ok('a free bed takes one person a tap; with the last one the placing ends', !(await p.$('#hospMoveBar')) && mem['hosp:siemreap'].bookings.find((k) => k.id === 'kt').bedIds.length === 11);
ok('… and the group is no longer amber', !(await p.$('[data-hospbhi="kt"].wait')));

/* a free bed with nobody picked */
await p.click('[data-hboard="c4"]'); await p.waitForTimeout(250);
ok('a tap on a free bed asks who sleeps there', /304 E/.test(await txt(p, '#hospBedAsk')) && /Who sleeps here\?/.test(await txt(p, '#hospBedAsk')) && /Nobody is waiting/.test(await txt(p, '#hospBedAsk')) && !!(await p.$('#hospAskNew')));
await shot(p, '5-ask', '[data-hospboardroom="r3"]');
await p.click('#hospAskNew'); await p.waitForTimeout(300);
ok('… “New booking in this bed” opens the booking with the bed picked and the night as its first', (await p.evaluate(() => S.hospForm && S.hospForm.bedIds.join() + '|' + S.hospForm.from)) === 'c4|' + day(0));
await p.evaluate(() => { S.hospForm = null; render(); }); await p.waitForTimeout(250);

/* men's and women's rooms */
ok('every dorm has ♂ | ♀; a couple’s or family’s room has none', !!(await p.$('[data-hospboardroom="r1"] .hospSexTog')) && !!(await p.$('[data-hospboardroom="r5"] .hospSexTog')) && !(await p.$('[data-hospboardroom="r6"] .hospSexTog')) && !(await p.$('[data-hospboardroom="r7"] .hospSexTog')));
ok('a room nobody has set says so (dashed)', await p.$eval('[data-hospboardroom="r4"] .hospSexTog', (e) => e.classList.contains('unset')) && await p.$eval('[data-hospboardroom="r1"] .hospSexTog button.m', (e) => e.classList.contains('on')));
await p.click('[data-hosproomsex="r4|f"]'); await p.waitForTimeout(500);
ok('one tap makes 102 a women’s room (asked first, since people sleep in it)', room('r4').style === 'female' && room('r4').sex === 'f');
await p.click('[data-hosproomsex="r5|m"]'); await p.waitForTimeout(500);
ok('a staff room stays a staff room and becomes a men’s one', room('r5').style === 'staff' && room('r5').sex === 'm');
const f = await p.$$eval('#hospBoardSexF [data-hospbsex]', (bs) => Object.fromEntries(bs.map((b) => [b.dataset.hospbsex, b.dataset.free])));
ok('the filter counts the free beds: all, men’s, women’s, couples and families', Number(f.all) === Number(f.m) + Number(f.f) + Number(f.fam) + Number(f.unset || 0) && Number(f.f) > 0, f);
await p.click('[data-hospbsex="f"]'); await p.waitForTimeout(250);
ok('♀ Women shows only the women’s rooms', (await p.$$eval('[data-hospboardroom]', (rs) => rs.map((r) => r.dataset.hospboardroom))).join() === 'r2,r3,r4');
await shot(p, '6-women-only');
await p.click('[data-hospbsex="m"]'); await p.waitForTimeout(250);
ok('♂ Men only the men’s', (await p.$$eval('[data-hospboardroom]', (rs) => rs.map((r) => r.dataset.hospboardroom))).join() === 'r1,r5');
await p.click('[data-hospbsex="all"]'); await p.waitForTimeout(250);
/* moving a named man towards a women's room */
await p.click('[data-hboard="e3"]'); await p.waitForTimeout(250);
ok('a person picked up shows who it is, where, and a place for their name', /Joe Example/.test(await txt(p, '#hospMoveBar')) && /203 D/.test(await txt(p, '#hospMoveBar')) && !!(await p.$('#hospBedNameIn')));
const before = bedsOf('kt');
await p.click('[data-hboard="c4"]'); await p.waitForTimeout(300);
ok('Joe is not moved into the women’s room', bedsOf('kt') === before);
await p.click('#hospMoveCancel'); await p.waitForTimeout(200);
/* name the person in a bed, from the board */
const girlBed = mem['hosp:siemreap'].bookings.find((k) => k.id === 'kt').bedIds.find((b) => /^b/.test(b));
await p.click('[data-hboard="' + girlBed + '"]'); await p.waitForTimeout(250);
const offer = await p.$$eval('[data-hospbname]', (bs) => bs.map((b) => b.dataset.hospbname));
ok('in a women’s room the women on their list are offered, never the men', offer.indexOf('Zoe Example') > -1 && offer.indexOf('Max Example') === -1, offer);
await p.click('[data-hospbname="Zoe Example"]'); await p.waitForTimeout(500);
ok('a tap puts her name on the bed', mem['hosp:siemreap'].bookings.find((k) => k.id === 'kt').bedNames[girlBed] === 'Zoe Example' && /Zoe Example/.test(await txt(p, '[data-hboard="' + girlBed + '"]')));

/* nights gone by read as they were */
await p.fill('#hospBoardDay', day(-12)); await p.dispatchEvent('#hospBoardDay', 'change'); await p.waitForTimeout(300);
ok('twelve nights ago the school is in its beds — the team’s later beds don’t hide it', /Example School/.test(await txt(p, '[data-hboard="b0"]')) && /Example School/.test(await txt(p, '[data-hboard="d0"]')) && !(await p.$('#hospBoardDbl')));
await p.click('#hospBoardToday'); await p.waitForTimeout(250);

/* the picker in the booking form */
await p.click('[data-hosptab="stays"]'); await p.waitForTimeout(250);
const taken = await p.evaluate((d) => hospTaken_(S.hosp, { id: '', from: d[0], to: d[1] }), [day(-20), day(8)]);
ok('the booking form’s picker: beds the school left are free (103 A), the later team’s are taken (103 C)', !taken.a0 && !taken.a1 && taken.a2 === 'Later Example Team', taken);
await p.evaluate(() => { S.hospForm = null; render(); });

/* more people than beds */
mem['hosp:siemreap'].bookings.push({ id: 'kx', category: 'team', name: 'Big Example Team', from: day(3), to: day(5), count: 30, males: 15, females: 15, bedIds: [], notes: '', tripId: '' });
const p2 = await open();
const attn = await txt(p2, '#hospPage');
await p2.click('[data-hosptab="beds"]'); await p2.waitForTimeout(300);
await p2.fill('#hospBoardDay', day(3)); await p2.dispatchEvent('#hospBoardDay', 'change'); await p2.waitForTimeout(300);
ok('a night with more people than beds says so on the board', /more people than beds on this night/.test(await txt(p2, '#hospBoardOver')));
await shot(p2, '7-over');
ok('no sideways scroll on a phone', (await over(p2)) <= 1 && (await over(p)) <= 1);

/* dark, Khmer, a wide screen */
const p3 = await open({ theme: 'dark', lang: 'km', w: 1200 });
await p3.click('[data-hosptab="beds"]'); await p3.waitForTimeout(300);
ok('wide, dark and Khmer: the board draws with its rooms', (await p3.$$('[data-hospboardroom]')).length === 7 && (await over(p3)) <= 1);
await shot(p3, '8-wide-dark-km');
ok('no page errors', errs.length === 0, errs.join(' | '));
await br.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
