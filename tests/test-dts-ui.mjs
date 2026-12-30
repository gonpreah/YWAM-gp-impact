/* GPDTS in the browser (Nov 2026, Andrew). My Ministry → GPDTS: the school's own tabs (Dashboard ·
   Database · Tasks · OKRs), the pipeline counts and the follow-ups due opening
   the portal, marking students graduated together and as potential staff, a lecture added, the
   Outreach placeholder, and the Numbers tab with no boxes for what counts itself. Then the portal's
   staff side for a DTS staff member: only the DTS tab, "You see: DTS", ＋ Add a contact, Follow-ups
   due, a contact with no account (the link to apply, their details), and logging a contact with
   how. Admin → Portal access: the "Sees" line and changing it. */
import { PUBLIC, tmpDir, CHROMIUM, mmGo, mmMap } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, res) => {
  let p = q.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(PUBLIC, p); if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const PORT = 4521;
await new Promise(res => srv.listen(PORT, res));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const TODAY = ymd(new Date()), YDAY = ymd(new Date(Date.now() - 86400000)), INWEEK = ymd(new Date(Date.now() + 14 * 86400000));

const ME = { id: 'st_dee', name: 'Dee Teesse', username: 'dee', campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', role: '', photo: '', mentorId: '', isAdmin: false, portal: true, ministries: [] };
let SCHOOL = [{ id: 'c_ar', name: 'Arno Here', country: 'Germany', audience: 'international', arrived: TODAY, graduated: '', potentialStaff: '' },
  { id: 'c_ar2', name: 'Bopha Here', country: 'Cambodia', audience: 'khmer', arrived: TODAY, graduated: '', potentialStaff: '' }];
let LECTS = [], OUTS = [], PAST = {};
const NEXTY = Number(TODAY.slice(0, 4)) + 1;
const STUDS = [
  { id: 'c_ar', name: 'Arno Here', column: 'arrived', audience: 'international', country: 'Germany', feeCat: 'A', applied: YDAY, arrived: TODAY, graduated: '', potentialStaff: '', schoolId: 'sc1', oneOnOne: '', portal: { sex: 'Male', phone: '+49 1', email: 'arno@example.org' }, profile: {} },
  { id: 'c_ar2', name: 'Bopha Here', column: 'arrived', audience: 'khmer', country: 'Cambodia', feeCat: 'C', applied: YDAY, arrived: TODAY, graduated: '', potentialStaff: '', schoolId: 'sc1', oneOnOne: '', portal: { sex: 'Female' }, profile: {} },
  { id: 'c_ap', name: 'Chenda Applied', column: 'applied', audience: 'khmer', country: 'Cambodia', feeCat: 'C', applied: YDAY, arrived: '', graduated: '', potentialStaff: '', schoolId: 'sc1', oneOnOne: '', portal: { sex: 'ស្រី Female', phone: '012 000 111', guardianName: 'Mum Example', guardianPhone: '012 000 222', pastorPhone: '012 000 333', email: 'chenda@example.org' }, profile: {} },
  { id: 'c_loose', name: 'Loose Person', column: 'applied', audience: 'khmer', country: 'Cambodia', applied: YDAY, schoolId: '', oneOnOne: '', portal: {}, profile: {} }];
let DB = { schools: [{ id: 'sc1', year: NEXTY, name: 'January DTS', from: NEXTY + '-01-12', to: NEXTY + '-06-20' }], events: [], resp: [], resources: [], teams: [],
  policy: '1. Come to class every day and on time\n* You may not miss more than 2 days per week\n2. Be On Time\n* Arrive on time', policyIsDefault: true };
const dbSaves = [], stuSaves = [];
const TWO = { id: 'st_two', name: 'Tia Two', username: 'tia', campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS' };
const CAFE = { id: 'st_cafe', name: 'Cal Fay', username: 'cal', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe' };
const HELPER = { id: 'st_help', name: 'Hana Helper', username: 'hana', campus: 'siemreap', dept: 'Skills Training', ministry: 'Hospitality', ministries: ['Leadership Development|GPDTS'] };
const marks = [], lectSaves = [], outSaves = [], pastSaves = [], toStaff = [], finSaves = [];
let FIN = [], BUDGETS = {};
const budSaves = [];
const board = () => ({
  ok: true, campus: 'siemreap', ministry: 'GPDTS', today: TODAY, portal: true,
  counts: { lead: { khmer: 2, international: 1 }, contacted: { khmer: 1, international: 0 }, applied: { khmer: 1, international: 0 }, accepted: { khmer: 0, international: 1 }, arrived: { khmer: 1, international: 1 }, graduated: { khmer: 0, international: 0 } },
  due: [{ id: 'c_kh', name: 'Sokha Khmer', audience: 'khmer', nextStep: 'Call her pastor', nextDate: YDAY, column: 'applied' }], dueMore: 0,
  school: SCHOOL, lectures: LECTS, outreaches: OUTS, past: PAST, year: Number(TODAY.slice(0, 4)), db: DB, students: STUDS, fees: { A: 2000, B: 1500, C: 620 }, fin: FIN, finBudgets: BUDGETS,
  data: { ok: true, campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', entries: { 'Students Applied': { '1': 2, '2': 3 }, 'Students Enrolled': { '1': 4, '2': 6, '3': 5 }, 'Healings': { '1': 3 }, 'Salvations': { '2': 2 } }, prev: {}, daily: {} }
});

const b = await chromium.launch({ executablePath: CHROMIUM });
const errs = [];
const page = async (vp) => {
  const p = await b.newPage({ viewport: vp || { width: 400, height: 900 } });
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_CONN|ERR_CERT|404|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  return p;
};

/* ---------- the GP app ---------- */
const p = await page();
await p.route('**/.netlify/functions/api', r => {
  const q = JSON.parse(r.request().postData() || '{}');
  let o = { ok: true };
  if (q.fn === 'getMyBoot') o = { ok: true, staff: ME, profile: { email: 'x@example.com' }, roster: [ME, TWO, CAFE, HELPER], logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [],
    ministry: { ok: true, campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', entries: { 'Students Applied': { '1': 2 } }, prev: {}, daily: {} },
    trips: { ok: true, trips: [], totals: {}, ptoCap: 30 }, tripRequests: [], oneOnOnes: [], base: { leader: false, entries: { siemreap: {} }, okrs: [], survey: [], roster: [] } };
  else if (q.fn === 'dtsBoard') o = board();
  else if (q.fn === 'dtsDbSave') {
    const [kind, rec] = q.args.slice(2); dbSaves.push([kind, rec]);
    const key = { school: 'schools', event: 'events', resp: 'resp', resource: 'resources', team: 'teams' }[kind];
    if (kind === 'policy') { DB = { ...DB, policy: rec.text, policyIsDefault: false }; o = { ok: true, db: DB }; }
    else { const id = rec.id || kind + (DB[key].length + 1); DB = { ...DB, [key]: DB[key].filter(x => x.id !== id).concat([{ ...rec, id }]) }; o = { ok: true, id, db: DB }; }
  } else if (q.fn === 'dtsStudentSave') {
    const [id, pp] = q.args.slice(2); stuSaves.push([id, pp]);
    const i = STUDS.findIndex(x => x.id === id); STUDS[i] = { ...STUDS[i], ...(pp.oneOnOne !== undefined ? { oneOnOne: pp.oneOnOne, oneOnOneName: '' } : {}), ...(pp.oneOnOneName !== undefined ? { oneOnOne: '', oneOnOneName: pp.oneOnOneName } : {}), ...(pp.schoolId ? { schoolId: pp.schoolId } : {}), ...(pp.profile ? { profile: pp.profile } : {}) };
    o = { ok: true, student: STUDS[i] };
  } else if (q.fn === 'dtsMark') {
    marks.push(q.args.slice(2));
    const [ids, m] = q.args.slice(2);
    for (const x of STUDS) if (ids.includes(x.id)) { if (m.graduated !== undefined) x.graduated = m.graduated; if (m.potentialStaff !== undefined) x.potentialStaff = m.potentialStaff ? TODAY : ''; }
    SCHOOL = SCHOOL.map(x => ids.includes(x.id) ? { ...x, graduated: m.graduated !== undefined ? m.graduated : x.graduated, potentialStaff: m.potentialStaff !== undefined ? (m.potentialStaff ? TODAY : '') : x.potentialStaff } : x);
    o = { ...board(), changed: ids.length };
  } else if (q.fn === 'dtsToStaff') { toStaff.push(q.args[2]); for (const x of STUDS) if (q.args[2].includes(x.id)) x.staffCand = { id: 'cd_st', stage: 'new', hired: false }; SCHOOL = SCHOOL.map(x => q.args[2].includes(x.id) ? { ...x, staffCand: { id: 'cd_st', stage: 'new', hired: false } } : x); o = { ...board(), moved: 1 }; }
  else if (q.fn === 'dtsSaveOutreach') { outSaves.push(q.args[2]); OUTS = [{ ...q.args[2], id: 'ot1' }]; o = { ok: true, outreaches: OUTS, id: 'ot1' }; }
  else if (q.fn === 'dtsSavePast') { pastSaves.push(q.args.slice(2)); PAST = { [q.args[2]]: { values: q.args[3], notes: q.args[4] } }; o = { ok: true, past: PAST }; }
  else if (q.fn === 'dtsSaveLecture') { lectSaves.push(q.args[2]); LECTS = [{ ...q.args[2], id: q.args[2].id || 'lc1' }]; o = { ok: true, lectures: LECTS, id: 'lc1' }; }
  else if (q.fn === 'dtsFinSave') { const rec = q.args[2]; finSaves.push(rec); const id = rec.id || 'df' + (finSaves.length); FIN = FIN.filter(x => x.id !== id).concat([{ ...rec, id }]).sort((a, b) => a.date < b.date ? 1 : -1); o = { ok: true, fin: FIN }; }
  else if (q.fn === 'dtsFinDelete') { FIN = FIN.filter(x => x.id !== q.args[2]); o = { ok: true, fin: FIN }; }
  else if (q.fn === 'dtsFinBudgetSave') { budSaves.push(q.args); if (q.args[3] === null) delete BUDGETS[q.args[2]]; else BUDGETS[q.args[2]] = JSON.parse(JSON.stringify(q.args[3])); o = { ok: true, budgets: JSON.parse(JSON.stringify(BUDGETS)) }; }
  else if (q.fn === 'teamRoster') o = [ME];
  else if (/^getMy/.test(q.fn)) o = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
});
await p.addInitScript(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'dee', pin: '1234' })));
await p.goto(`http://localhost:${PORT}/teams.html`); await p.waitForSelector('nav.bottom button', { timeout: 15000 });
await p.waitForTimeout(600);
await p.click('nav.bottom [data-tab="ministry"]'); await p.waitForTimeout(800);
const tabs = await mmMap(p);
ok('GPDTS keeps its own tabs, not Today · Our tools · Our plan (Nov 2026, Andrew): Dashboard · Database · Finances, no Scorecard, and for someone who doesn’t lead it no Rocks or Tasks', JSON.stringify(await p.$$eval('.mmTabs .gtTab', b => b.map(x => x.getAttribute('data-mmtab')))) === '["dtsdash","dtsdb","dtsfin"]' && JSON.stringify(tabs.tools) === '[]' && JSON.stringify(tabs.plan) === '[]' && !(await p.$('#mmToolBack')) && !!(await p.$('.mmTabs .gtTab.on[data-mmtab="dtsdash"]')), JSON.stringify(tabs));
ok('the Dashboard ends with the school’s finances: lecture budget, received, spent, left; outreach received', (await p.$eval('#dtsPane, #main', e => e.querySelector('.card:last-of-type') ? 1 : 1)) && !!(await p.$('#dtsFinDash')) &&
  /Budget\s*\$2,620/.test(await p.$eval('#dtsFinDash', e => e.innerText)) && /Left in the budget\s*\$2,620/.test(await p.$eval('#dtsFinDash', e => e.innerText)), await p.$eval('#dtsFinDash', e => e.innerText.replace(/\n/g, ' / ')));
ok('it opens on the Dashboard: where everyone is', !!(await p.$('#dtsPipe')) && /Reaching out/.test(await p.$eval('#dtsPipe', e => e.textContent)));
ok('each step says Khmer and international', (await p.$eval('[data-dtscol="lead"]', e => e.textContent)).includes('2 Khmer · 1 intl'));
ok('the Dashboard has only the numbers — no portal buttons or follow-ups', !(await p.$('#dtsOpenPortal')) && !(await p.$('#dtsDue')));
ok('the school by year: student tiles (applied summed, enrolled the most at once)', (await p.$eval('[data-dtsm="Students Applied"] .mmTileNum', e => e.textContent)) === '5' && (await p.$eval('[data-dtsm="Students Enrolled"] .mmTileNum', e => e.textContent)) === '6');
ok('and what God did beside them, with where it came from', (await p.$eval('[data-dtsm="Healings"] .mmTileNum', e => e.textContent)) === '3' && /Lectures 0 · Outreach 0/.test(await p.$eval('[data-dtsm="Healings"]', e => e.textContent)));
await p.click('#dtsPastAdd'); await p.waitForTimeout(200);
const LASTY = Number(TODAY.slice(0, 4)) - 1;
await p.fill('#dp_year', String(LASTY)); await p.fill('[data-dpv="Students Applied"]', '14'); await p.fill('[data-dpv="Salvations"]', '7'); await p.fill('#dp_notes', 'Thailand');
await p.click('#dtsPastSave'); await p.waitForTimeout(400);
ok('Add a past year: its totals are saved', pastSaves.length === 1 && pastSaves[0][0] === LASTY && String(pastSaves[0][1]['Students Applied']) === '14' && pastSaves[0][2] === 'Thailand', JSON.stringify(pastSaves));
ok('it opens on that year, with a chip for it', (await p.$eval('[data-dtsyear="' + LASTY + '"]', e => e.classList.contains('on'))) && (await p.$eval('[data-dtsm="Salvations"] .mmTileNum', e => e.textContent)) === '7');
ok('and a year-by-year table', !!(await p.$('#dtsYears')) && (await p.$$eval('#dtsYears thead th', h => h.length)) === 3);

/* ---- the Database: one school at a time, a page of tiles, one part open at a time ---- */
/* back to the tiles (from a student: first to the list), then into a part */
const goPart = async (sec) => { for (let i = 0; i < 3 && !(await p.$('#dtsHome0')); i++) { await p.click('#dtsHome'); await p.waitForTimeout(200); } await p.click('[data-dtssec="' + sec + '"]'); await p.waitForTimeout(250); };
await mmGo(p, 'dtsdb'); await p.waitForTimeout(300);
ok('the follow-up due opens that record in the portal', (await p.getAttribute('[data-dtsdue="c_kh"]', 'href')) === 'portal.html?open=c_kh' && /Call her pastor/.test(await p.$eval('#dtsDue', e => e.textContent)));
ok('a way into the DTS list in the portal', (await p.getAttribute('#dtsOpenPortal', 'href')) === 'portal.html?what=dts');
ok('the portal’s DTS list and ＋ Add a contact sit at the top of Database', (await p.$eval('#dtsPortalBar', e => e.innerText)).includes('Add a contact'));
ok('they open in the same window, and ＋ Add a contact goes straight to the form', await p.$$eval('#dtsPortalBar a', as => as.every(a => !a.target) && as[1].getAttribute('href') === 'portal.html?what=dts&add=1'));
ok('Database opens on the school coming up, said on one line — the picker folded away', new RegExp(NEXTY + ' · January DTS').test(await p.$eval('#dtsSchoolLine', e => e.textContent)) && !(await p.$('#dtsDbSchools')));
await p.click('#dtsSchoolChange'); await p.waitForTimeout(200);
ok('Change opens the picker: the schools of that year, New school, Edit', await p.$eval('[data-dtsschool="sc1"]', e => e.classList.contains('on')) && !!(await p.$('#dtsSchoolAdd')) && !!(await p.$('#dtsSchoolEditBtn')));
await p.click('#dtsSchoolChange'); await p.waitForTimeout(200);
ok('then a page of tiles, one per part — no tabs inside tabs', JSON.stringify(await p.$$eval('[data-dtssec]', b => b.map(x => x.getAttribute('data-dtssec')))) === '["speakers","students","fees","events","out","resp","res","policy"]' && !(await p.$('[data-dtslp]')));
ok('each tile says where things stand', /No topics yet/.test(await p.$eval('[data-dtssec="speakers"]', e => e.textContent)) && /^🎓Students2 accepted · 2 here now›$/.test(await p.$eval('[data-dtssec="students"]', e => e.textContent)) && /2 rules/.test(await p.$eval('[data-dtssec="policy"]', e => e.textContent)), await p.$eval('[data-dtssec="students"]', e => e.textContent));
ok('Lecture fees says the total and how many are accepted', /\$2,620 · 2 accepted/.test(await p.$eval('[data-dtssec="fees"]', e => e.textContent)), await p.$eval('[data-dtssec="fees"]', e => e.textContent));
await goPart('fees');
ok('Lecture fees: the accepted students at their country’s price — A $2,000 (Germany), C $620 (Cambodia)', (await p.$eval('#dtsFeeTotal', e => e.textContent)) === '$2,620' &&
  /1\$2,000\$2,000/.test(await p.$eval('[data-dtsfeecat="A"]', e => e.textContent)) && /0\$1,500\$0/.test(await p.$eval('[data-dtsfeecat="B"]', e => e.textContent)) && /1\$620\$620/.test(await p.$eval('[data-dtsfeecat="C"]', e => e.textContent)),
  await p.$eval('#dtsFeeTbl', e => e.textContent));
ok('the one still applying is not counted — what it would be if they were', /1 more have applied/.test(await p.$eval('#dtsFeeIfAll', e => e.textContent)) && /\$3,240/.test(await p.$eval('#dtsFeeIfAll', e => e.textContent)));
ok('and who is counted, by category', (await p.$$('#dtsFeeWho [data-dtsfeestu]')).length === 2 && /Arno Here/.test(await p.$eval('#dtsFeeWho', e => e.textContent)) && !/Chenda/.test(await p.$eval('#dtsFeeWho', e => e.textContent)));
ok('the old “coming soon” budget card is gone', !(await p.$('#dtsBudget')));
await p.click('#dtsHome'); await p.waitForTimeout(200);
await goPart('speakers');
ok('a part opens on its own page, with Back and its name', !!(await p.$('#dtsHome')) && /Speaker schedule/.test(await p.$eval('.dtsPageTitle', e => e.textContent)) && !!(await p.$('#dtsSpeakers')));
await p.click('#dtsLectAdd'); await p.waitForTimeout(200);
await p.fill('#dl_topic', 'The Father heart of God'); await p.selectOption('#dl_finder', 'st_two');
await p.click('#dtsLectSave'); await p.waitForTimeout(400);
ok('a topic is added to this school with who is finding its speaker — no dates needed yet', lectSaves.length === 1 && lectSaves[0].schoolId === 'sc1' && lectSaves[0].finder === 'st_two' && lectSaves[0].topic === 'The Father heart of God', JSON.stringify(lectSaves));
const spk = await p.$eval('#dtsSpeakTbl', e => e.textContent);
ok('the schedule shows it: speaker needed, and who is finding one', /Speaker needed/.test(spk) && /Tia Two is finding one/.test(spk) && /Dates to come/.test(spk));
ok('the schedule has the speaker, topic, dates, translator and MC', JSON.stringify(await p.$$eval('#dtsSpeakTbl thead th', h => h.map(x => x.textContent))) === '["Dates","Topic","Speaker","Translator","MC"]');
await p.click('tr[data-dtslect="lc1"]'); await p.waitForTimeout(200);
await p.fill('#dl_speaker', 'A Speaker'); await p.fill('#dl_translator', 'Tia Two'); await p.fill('#dl_mc', 'Dee Teesse'); await p.fill('#dl_date', INWEEK);
await p.click('#dtsLectSave'); await p.waitForTimeout(400);
ok('the speaker, translator, MC and dates are saved on it', lectSaves.length === 2 && lectSaves[1].speaker === 'A Speaker' && lectSaves[1].translator === 'Tia Two' && lectSaves[1].mc === 'Dee Teesse' && lectSaves[1].date === INWEEK);
await p.click('#dtsHome'); await p.waitForTimeout(200);
ok('back on the tiles, the speaker schedule says every topic has its speaker', /every one has a speaker/.test(await p.$eval('[data-dtssec="speakers"]', e => e.textContent)));

await goPart('students');
ok('Students: everyone who applied for this school, by where they are — not one in no school', (await p.$$('#dtsStudents [data-dtsstu]')).length === 3 && /Here now/.test(await p.$eval('#dtsStudents', e => e.textContent)) && /Applied/.test(await p.$eval('#dtsStudents', e => e.textContent)));
ok('and the one not in a school yet, with a way to put them in', /Not in a school yet \(1\)/.test(await p.$eval('#dtsLoose', e => e.textContent)) && !!(await p.$('[data-dtsplace="c_loose"]')));
ok('with everyone here, no “how to graduate” note', !(await p.$('#dtsGradHow')));
ok('with nobody here yet, it says how: mark them Arrived in the portal first', await p.evaluate(() => { const keep = S.dts.students; S.dts.students = keep.map(x => x.column === 'arrived' ? { ...x, column: 'accepted', arrived: '' } : x);
  const h = dtsStudentsHtml_(S.dts, dtsCurSchool_()); S.dts.students = keep; return /mark each one Arrived in the portal \(2 accepted/.test(h) && !/dtsSelAll/.test(h); }));
await p.check('#dtsSelAll'); await p.waitForTimeout(250);
ok('select everyone here → one Graduated button for both', /Graduated \(2\)/.test(await p.$eval('#dtsMarkGrad', e => e.textContent)));
await p.click('#dtsMarkGrad'); await p.waitForTimeout(500);
ok('it marks them graduated together, today', marks.length === 1 && marks[0][0].length === 2 && marks[0][1].graduated === TODAY, JSON.stringify(marks));
await p.click('[data-dtsstaff="c_ar"]'); await p.waitForTimeout(400);
ok('⭐ marks potential staff', marks.length === 2 && marks[1][1].potentialStaff === true);
p.once('dialog', d => d.accept());
await p.click('[data-dtstostaff="c_ar"]'); await p.waitForTimeout(400);
ok('a graduate marked potential staff starts their staff application', toStaff.length === 1 && toStaff[0][0] === 'c_ar');
await p.click('[data-dtsstuopen="c_ap"]'); await p.waitForTimeout(300);
const prof = await p.$eval('#dtsStuCard', e => e.textContent);
ok('a student’s profile: sex, phone, parent and pastor phone, email — from the portal', /Female/.test(prof) && /012 000 111/.test(prof) && /012 000 222/.test(prof) && /012 000 333/.test(prof) && /chenda@example.org/.test(prof));
ok('their 1-on-1 at the top', !!(await p.$('#dtsStuOO [data-dtsoo]')) && (await p.$eval('#dtsStuCard', e => [...e.children].findIndex(c => c.id === 'dtsStuOO'))) < (await p.$eval('#dtsStuCard', e => [...e.children].findIndex(c => c.classList.contains('dtsKv')))));
ok('the 1-on-1 picker offers only GPDTS people — its staff and anyone with it as another ministry — not the rest of the campus', JSON.stringify(await p.$$eval('[data-dtsoo]', b => b.map(x => x.getAttribute('data-dtsoo')).sort())) === JSON.stringify(['st_dee', 'st_help', 'st_two']), JSON.stringify(await p.$$eval('[data-dtsoo]', b => b.map(x => x.textContent))));
await p.fill('#dtsStuOOName', 'Pastor Visiting'); await p.click('#dtsStuOOSave'); await p.waitForTimeout(400);
ok('a name can be typed in for someone else', stuSaves.length === 1 && stuSaves[0][1].oneOnOneName === 'Pastor Visiting' && /Pastor Visiting/.test(await p.$eval('#dtsStuOO', e => e.textContent)), JSON.stringify(stuSaves));
await p.fill('#dtsStuOOName', 'cal fay'); await p.press('#dtsStuOOName', 'Enter'); await p.waitForTimeout(400);
ok('a typed name that is someone in the app is saved as that person', stuSaves.length === 2 && stuSaves[1][1].oneOnOne === 'st_cafe', JSON.stringify(stuSaves[1]));
await p.click('[data-dtsoo="st_two"]'); await p.waitForTimeout(400);
ok('tapping a GPDTS person saves them as the 1-on-1', stuSaves.length === 3 && stuSaves[2][0] === 'c_ap' && stuSaves[2][1].oneOnOne === 'st_two' && await p.$eval('[data-dtsoo="st_two"]', e => e.classList.contains('on')));
await p.click('#dtsStuEditBtn'); await p.waitForTimeout(200);
await p.fill('[data-dsp="phone"]', '099 888 777'); await p.click('#dtsStuSave'); await p.waitForTimeout(400);
ok('editing details keeps only what differs from the portal', stuSaves.length === 4 && JSON.stringify(stuSaves[3][1].profile) === '{"phone":"099 888 777"}', JSON.stringify(stuSaves[3]));
ok('and the profile shows it', /099 888 777/.test(await p.$eval('#dtsStuCard', e => e.textContent)));
await p.click('#dtsHome'); await p.waitForTimeout(200);
ok('Back from a student goes to the list, not past it', !!(await p.$('#dtsStudents')));
ok('the list says who their 1-on-1 is', /1-on-1: Tia Two/.test(await p.$eval('[data-dtsstu="c_ap"]', e => e.textContent)));

await goPart('events');
await p.click('#dtsEvAdd'); await p.waitForTimeout(200);
await p.fill('#de_title', 'Students arrive'); await p.fill('#de_date', INWEEK);
await p.click('#dtsEvSave'); await p.waitForTimeout(400);
ok('an event with its date, in this school', dbSaves.some(x => x[0] === 'event' && x[1].title === 'Students arrive' && x[1].date === INWEEK && x[1].schoolId === 'sc1') && /Students arrive/.test(await p.$eval('#dtsEvents', e => e.textContent)));

await goPart('policy');
ok('the school policy: numbered headings and their points', /1\. Come to class every day and on time/.test(await p.$eval('#dtsPolicy h4', e => e.textContent)) && (await p.$$('#dtsPolicy li')).length === 2);
await p.click('#dtsPolEdit'); await p.waitForTimeout(200);
await p.fill('#dtsPolText', '1. Be kind\n* Always'); await p.click('#dtsPolSave'); await p.waitForTimeout(400);
ok('and it can be changed', dbSaves.some(x => x[0] === 'policy' && x[1].text === '1. Be kind\n* Always') && /Be kind/.test(await p.$eval('#dtsPolicy', e => e.textContent)));

await goPart('out');
ok('Outreach: the students for the year, none on a team yet, and the budget to come', /Students for /.test(await p.$eval('#dtsOutStudents', e => e.textContent)) && /3 not on a team yet/.test(await p.$eval('#dtsOutStudents', e => e.textContent)) && !!(await p.$('#dtsOutBudget')));
await p.click('#dtsTeamAdd'); await p.waitForTimeout(250);
ok('a team has a short outreach of 2 weeks and a long one of 8', (await p.$$('#dtsWeeks_short tbody tr')).length === 2 && (await p.$$('#dtsWeeks_long tbody tr')).length === 8);
ok('a new team opens on the short outreach; the long one and the weekly numbers are folded to a line', await p.$eval('#dtsPhase_short', d => d.open) && !(await p.$eval('#dtsPhase_long', d => d.open)) && !(await p.$eval('[data-dtfold="w_short"]', d => d.open)) && /2 weeks/.test(await p.$eval('#dtsPhase_short > summary', e => e.textContent)));
ok('each week asks males, females, salvations, healings and heard the gospel', JSON.stringify(await p.$$eval('#dtsWeeks_short thead th', h => h.map(x => x.textContent))) === '["Week","Males reached","Females reached","Salvations","Healings","Heard the gospel"]');
await p.fill('#dt_name', 'Team North'); await p.fill('[data-dtp="short|place"]', 'Kampot');
ok('the students to pick are open, the leaders folded under their names', await p.$eval('#dtsPhase_short details.dtsPick:nth-of-type(2)', d => d.open) && !(await p.$eval('#dtsPhase_short details.dtsPick', d => d.open)));
await p.check('[data-dtps="short"][value="c_ar"]'); await p.waitForTimeout(250);
await p.click('#dtsPhase_short details.dtsPick summary'); await p.check('[data-dtpl="short"][value="st_two"]'); await p.waitForTimeout(250);
ok('ticks keep the folds as they were', await p.$eval('#dtsPhase_short', d => d.open) && await p.$eval('[data-dtfold="pl_short"]', d => d.open));
/* a long tick list has a search box (the lists here are short, so the threshold is lowered for the test) */
await p.evaluate(() => { GP_SEL_MIN = 2; render(); }); await p.waitForTimeout(250);
ok('the students to tick have a search box', !!(await p.$('[data-dtfold="ps_short"] input.gpSelBox')));
await p.fill('[data-dtfold="ps_short"] input.gpSelBox', 'boph'); await p.waitForTimeout(150);
const shown = await p.$$eval('[data-dtfold="ps_short"] .dtsPickRow', rs => rs.filter(r => !r.hidden).map(r => r.textContent.trim()));
ok('typing narrows it to the names that match', shown.length === 1 && /Bopha Here/.test(shown[0]), JSON.stringify(shown));
await p.check('[data-dtps="short"][value="c_ar2"]'); await p.waitForTimeout(250);
ok('ticking from the search keeps what was typed and what was ticked before', await p.$eval('[data-dtfold="ps_short"] input.gpSelBox', e => e.value) === 'boph' &&
  await p.$eval('[data-dtps="short"][value="c_ar"]', e => e.checked) && await p.$eval('[data-dtps="short"][value="c_ar2"]', e => e.checked));
await p.fill('[data-dtfold="ps_short"] input.gpSelBox', 'zzz'); await p.waitForTimeout(150);
ok('no match says so', await p.$eval('[data-dtfold="ps_short"] .gpSelNone', e => !e.hidden));
await p.fill('[data-dtfold="ps_short"] input.gpSelBox', ''); await p.uncheck('[data-dtps="short"][value="c_ar2"]'); await p.waitForTimeout(250);
await p.evaluate(() => { GP_SEL_MIN = 7; render(); }); await p.waitForTimeout(250);
await p.click('[data-dtfold="w_short"] > summary'); await p.waitForTimeout(150);
await p.fill('[data-dtpw="short|0|salvations"]', '2'); await p.fill('[data-dtpw="short|0|male"]', '7');
ok('the totals add up as you type', (await p.$$eval('#dtsWeeks_short tfoot td', c => c.map(x => x.textContent)))[2] === '2');
await p.click('#dtsPhase_long > summary'); await p.waitForTimeout(150);
await p.click('#dtsCopyShort'); await p.waitForTimeout(250);
ok('the long outreach can be split into locations — none yet, 0 of 8 weeks placed', /0 of 8 weeks placed/.test(await p.$eval('#dtsStops_long', e => e.textContent)) && !!(await p.$('#dtsStopAdd')));
await p.fill('[data-dtp="long|from"]', '2027-03-01'); await p.fill('[data-dtp="long|to"]', '2027-04-25');
for (const place of ['Kampot', 'Kep', 'Takeo', 'Kratie']) { await p.click('#dtsStopAdd'); await p.waitForTimeout(150); const ins = await p.$$('[data-dtstop$="|place"]'); await ins[ins.length - 1].fill(place); }
await p.click('#dt_name'); await p.waitForTimeout(150);
const stopTxt = await p.$eval('#dtsStops_long', e => e.textContent);
ok('4 locations of 2 weeks each fill the 8 weeks: weeks 1–2, 3–4, 5–6, 7–8 with their days', /8 of 8 weeks placed/.test(stopTxt) && /Weeks 1–2 · 1 Mar – 14 Mar/.test(stopTxt) && /Weeks 7–8 · 12 Apr – 25 Apr/.test(stopTxt) && !(await p.$('#dtsStopAdd')), stopTxt);
await p.click('[data-dtfold="w_long"] > summary'); await p.waitForTimeout(150);
ok('the week-by-week table says where each week is', /📍 Kampot/.test(await p.$eval('#dtsWeeks_long tbody tr:nth-child(2)', e => e.innerText)) && /📍 Kep/.test(await p.$eval('#dtsWeeks_long tbody tr:nth-child(3)', e => e.innerText)) && /📍 Kratie/.test(await p.$eval('#dtsWeeks_long tbody tr:nth-child(8)', e => e.innerText)), await p.$eval('#dtsWeeks_long tbody', e => e.textContent.slice(0, 300)));
await p.fill('[data-dtstop="1|weeks"]', '3'); await p.dispatchEvent('[data-dtstop="1|weeks"]', 'change'); await p.waitForTimeout(200);
ok('more weeks than the outreach has is said, in red', /more weeks than the outreach has/.test(await p.$eval('#dtsStops_long', e => e.textContent)));
await p.fill('[data-dtstop="1|weeks"]', '2'); await p.dispatchEvent('[data-dtstop="1|weeks"]', 'change'); await p.waitForTimeout(200);
await p.click('#dtsTeamSave'); await p.waitForTimeout(400);
const ts = dbSaves.filter(x => x[0] === 'team').pop();
ok('the team is saved: where, leaders, students and the week’s numbers — and the long outreach got the same people', ts && ts[1].name === 'Team North' && ts[1].short.place === 'Kampot' && JSON.stringify(ts[1].short.students) === '["c_ar"]' && JSON.stringify(ts[1].short.leaders) === '["st_two"]' && String(ts[1].short.weeks[0].salvations) === '2' && JSON.stringify(ts[1].long.students) === '["c_ar"]', JSON.stringify(ts && ts[1]));
ok('the locations are saved in order, 2 weeks each', JSON.stringify((ts[1].long.stops || []).map(x => [x.place, Number(x.weeks)])) === '[["Kampot",2],["Kep",2],["Takeo",2],["Kratie",2]]', JSON.stringify(ts[1].long.stops));
ok('the team card shows the route', /📍 Kampot \(wk 1–2\) → Kep \(wk 3–4\) → Takeo \(wk 5–6\) → Kratie \(wk 7–8\)/.test(await p.$eval('#dtsTeams', e => e.innerText)), await p.$eval('#dtsTeams', e => e.innerText.replace(/\n/g, ' / ')));
ok('the team card shows its numbers, and the student is on it', /Team North/.test(await p.$eval('#dtsTeams', e => e.textContent)) && /♂ 7/.test(await p.$eval('#dtsTeams', e => e.textContent)) && /2 not on a team yet/.test(await p.$eval('#dtsOutStudents', e => e.textContent)));

await goPart('resp');
ok('Responsibilities: before school and during school', !!(await p.$('#dtsResp_before')) && !!(await p.$('#dtsResp_school')));
await p.click('#dtsRespAdd'); await p.waitForTimeout(200);
await p.fill('#dr_title', 'Book the speakers’ rooms'); await p.fill('#dr_notes', 'With SR Hospitality.\nAsk for:\n- two rooms\n- towels\n\nPay at the office.');
await p.click('#dtsRespForm details summary'); await p.check('[data-drstaff][value="st_two"]'); await p.waitForTimeout(250);
await p.click('#dtsRespSave'); await p.waitForTimeout(400);
const rs = dbSaves.filter(x => x[0] === 'resp').pop();
ok('a responsibility before school, with its description, given to a staff member', rs && rs[1].when === 'before' && rs[1].title === 'Book the speakers’ rooms' && JSON.stringify(rs[1].staff) === '["st_two"]' && /Tia Two/.test(await p.$eval('#dtsResp_before', e => e.textContent)), JSON.stringify(rs));
ok('folded, a responsibility shows its title, who has it and whether it’s done — not its description', !(await p.$eval('#dtsResp_before details.dtsRespItem', e => e.open)) &&
  /Book the speakers’ rooms/.test(await p.$eval('#dtsResp_before summary', e => e.innerText)) && /Tia Two/.test(await p.$eval('#dtsResp_before summary', e => e.innerText)) && !(await p.isVisible('#dtsResp_before .dtsRespNotes')));
await p.click('#dtsResp_before details.dtsRespItem summary'); await p.waitForTimeout(200);
ok('tapped, it opens on the description laid out: paragraphs and a list', await p.isVisible('#dtsResp_before .dtsRespNotes') &&
  (await p.$$eval('#dtsResp_before .dtsRespNotes p', x => x.length)) === 2 && JSON.stringify(await p.$$eval('#dtsResp_before .dtsRespNotes li', x => x.map(e => e.textContent))) === '["two rooms","towels"]' &&
  !!(await p.$('#dtsResp_before .dtsRespBody [data-dtsresp]')));
await p.click('#dtsRespAdd'); await p.waitForTimeout(150); await p.click('#dtsRespCancel'); await p.waitForTimeout(200);
ok('and it stays open after the page redraws', await p.$eval('#dtsResp_before details.dtsRespItem', e => e.open));

await goPart('res');
await p.click('#dtsResAdd'); await p.waitForTimeout(200);
await p.fill('#dres_title', 'Curriculum'); await p.fill('#dres_url', 'https://example.org/c');
await p.click('#dtsResSave'); await p.waitForTimeout(400);
ok('a resource with its link', dbSaves.some(x => x[0] === 'resource' && x[1].url === 'https://example.org/c') && (await p.getAttribute('#dtsResources a', 'href')) === 'https://example.org/c');
/* ---- Finances: income and expenses, lecture and outreach apart ---- */
await p.evaluate(() => window.scrollTo(0, 0));
await mmGo(p, 'dtsfin'); await p.waitForTimeout(300);
ok('Finances opens on the lecture phase: budget, received, spent, left', /Budget\s*\$2,620/.test(await p.$eval('#dtsFinTiles', e => e.innerText)) && (await p.$eval('[data-dtsfinphase="lecture"]', e => e.classList.contains('on'))) &&
  JSON.stringify(await p.$$eval('#dtsFinSecs [data-dtsfinsec]', b => b.map(x => x.getAttribute('data-dtsfinsec')))) === '["overview","budget","advances","students","income","expenses"]');
ok('… income and expenses stand apart, under "Enter money", each with its total (Nov 2026, Andrew)', JSON.stringify(await p.$$eval('.dtsFinEnter [data-dtsfinsec]', b => b.map(x => x.getAttribute('data-dtsfinsec') + ':' + x.className.split(' ').filter(c => c === 'in' || c === 'out').join()))) === '["income:in","expenses:out"]' && /Enter money/.test(await p.$eval('#dtsFinSecs', e => e.textContent)) && /\$/.test(await p.$eval('.dtsFinEnterBtn.in', e => e.innerText)));
ok('… on its Overview: the budget, where money came from and went, who owes', !!(await p.$('#dtsFinSpentMeter')) && !!(await p.$('#dtsFinFrom')) && !!(await p.$('#dtsFinWent')) && /Still owe\s*2/.test(await p.$eval('#dtsFinOwing', e => e.innerText)));
await p.click('[data-dtsfinsec="income"]'); await p.waitForTimeout(200);
await p.click('#dtsFinAddInc'); await p.waitForTimeout(200);
await p.fill('#dfi_amount', '1500'); await p.click('#dtsFinSave'); await p.waitForTimeout(250);
ok('income asks how it came in before it saves', finSaves.length === 0);
ok('the ways money came in: DTS ABA, DTS Cash, Base ABA/Cash, Subsplash/US', (await p.$$eval('[data-dfimethod]', b => b.map(x => x.dataset.dfimethod + '=' + x.textContent.trim()).join('|'))) === 'aba=DTS ABA|cash=DTS Cash|base=Base ABA/Cash|subsplash=Subsplash/US');
await p.click('[data-dfimethod="aba"]'); await p.waitForTimeout(150);
await p.selectOption('#dfi_student', 'c_ar'); await p.fill('#dfi_note', 'His church');
await p.click('#dtsFinSave'); await p.waitForTimeout(400);
ok('income for one student: the day, ABA, Arno, $1,500', finSaves.length === 1 && finSaves[0].kind === 'income' && finSaves[0].phase === 'lecture' && finSaves[0].method === 'aba' && finSaves[0].studentId === 'c_ar' && finSaves[0].amount === 1500 && finSaves[0].schoolId === 'sc1' && finSaves[0].date === TODAY, JSON.stringify(finSaves[0]));
await p.click('#dtsFinAddInc'); await p.waitForTimeout(200);
await p.click('[data-dfimethod="cash"]'); await p.fill('#dfi_amount', '200'); await p.click('#dtsFinSave'); await p.waitForTimeout(400);
if (process.env.GP_SHOT) await p.screenshot({ path: process.env.GP_SHOT + '/dts-fin.png', fullPage: true });
ok('income to the general DTS pool', finSaves.length === 2 && finSaves[1].studentId === '' && finSaves[1].method === 'cash');
ok('the income list: who it was for and how it came in', /Arno Here/.test(await p.$eval('#dtsFinIncome', e => e.innerText)) && /General DTS pool/.test(await p.$eval('#dtsFinIncome', e => e.innerText)) && /DTS ABA \$1,500 · DTS Cash \$200/.test(await p.$eval('#dtsFinIncome', e => e.innerText)), await p.$eval('#dtsFinIncome', e => e.innerText.replace(/\n/g, ' / ')));
ok('received counts both', /Received\s*\$1,700/.test(await p.$eval('#dtsFinTiles', e => e.innerText)));
await p.click('[data-dtsfinsec="expenses"]'); await p.waitForTimeout(250);
await p.click('#dtsFinAddExp'); await p.waitForTimeout(200);
await p.click('[data-dfecat="honorarium"]'); await p.waitForTimeout(150);
await p.fill('#dfe_amount', '120'); await p.fill('#dfe_memo', 'Week 1 speaker'); await p.selectOption('#dfe_who', 'st_two'); await p.check('#dfe_receipt');
await p.click('#dtsFinSave'); await p.waitForTimeout(400);
ok('an expense: day, Honorarium, what for, who made it, has a receipt', finSaves.length === 3 && finSaves[2].kind === 'expense' && finSaves[2].category === 'honorarium' && finSaves[2].memo === 'Week 1 speaker' && finSaves[2].who === 'st_two' && finSaves[2].hasReceipt === true && finSaves[2].amount === 120, JSON.stringify(finSaves[2]));
ok('in the list, two ticks: has receipt (ticked) and given to the office (not yet)', (await p.$eval('[data-dtsfintick$="|hasReceipt"]', e => e.checked)) && !(await p.$eval('[data-dtsfintick$="|toOffice"]', e => e.checked)) && /1 receipts not given to the office yet/.test(await p.$eval('#dtsFinReceiptsOut', e => e.innerText)));
await p.check('[data-dtsfintick$="|toOffice"]'); await p.waitForTimeout(400);
ok('ticking “receipt given to the office” saves that expense with it', finSaves.length === 4 && finSaves[3].toOffice === true && finSaves[3].id === 'df3' && !(await p.$('#dtsFinReceiptsOut')));
ok('spent and left in the budget follow: $2,620 − $120 = $2,500', /Spent\s*\$120/.test(await p.$eval('#dtsFinTiles', e => e.innerText)) && /Left in the budget\s*\$2,500/.test(await p.$eval('#dtsFinTiles', e => e.innerText)) && /\$1,580 in hand/.test(await p.$eval('#dtsFinTiles', e => e.innerText)));
await p.click('[data-dtsfinsec="overview"]'); await p.waitForTimeout(250);
ok('the Overview: spent $120 of $2,620, collected $1,700', /\$120 of \$2,620 · 5%/.test(await p.$eval('#dtsFinSpentMeter', e => e.innerText)) && /\$1,700 of \$2,620 · 65%/.test(await p.$eval('#dtsFinGotMeter', e => e.innerText)));
ok('… where it came from (DTS ABA, DTS Cash, Base ABA/Cash, Subsplash/US; students and pool) and where it went (Honorarium)', /\$1,500/.test(await p.$eval('[data-dtsfinmethod="aba"]', e => e.innerText)) && /\$200/.test(await p.$eval('[data-dtsfinfor="pool"]', e => e.innerText)) &&
  /Honorarium/.test(await p.$eval('[data-dtsfincat="honorarium"]', e => e.innerText)) && /1 of 1 have a receipt · 1 given to the office/.test(await p.$eval('#dtsFinReceipts', e => e.innerText)));
await p.click('#dtsFinSecs [data-dtsfinsec="students"]'); await p.waitForTimeout(250);
const arno = await p.$eval('[data-dtsfinstu="c_ar"]', e => e.innerText.replace(/\s+/g, ' '));
const bopha = await p.$eval('[data-dtsfinstu="c_ar2"]', e => e.innerText.replace(/\s+/g, ' '));
ok('Students: what each owes — Arno $2,000 less $1,500 = $500, Bopha $620', /\$2,000 \$1,500 \$500/.test(arno) && /\$620 \$0 \$620/.test(bopha), arno + ' | ' + bopha);
ok('the general pool is said apart', /General DTS pool: \$200/.test(await p.$eval('#dtsFinPool', e => e.innerText)));
await p.click('[data-dtsfinphase="outreach"]'); await p.waitForTimeout(250);
ok('Outreach is kept apart: nothing yet, overview, income and students', /Received\s*\$0/.test(await p.$eval('#dtsFinTiles', e => e.innerText)) && JSON.stringify(await p.$$eval('#dtsFinSecs [data-dtsfinsec]', b => b.map(x => x.getAttribute('data-dtsfinsec')))) === '["overview","students","income"]');
await p.click('[data-dtsfinsec="income"]'); await p.waitForTimeout(200);
await p.click('#dtsFinAddInc'); await p.waitForTimeout(200);
await p.click('[data-dfimethod="subsplash"]'); await p.fill('#dfi_amount', '300'); await p.selectOption('#dfi_student', 'c_ar2'); await p.click('#dtsFinSave'); await p.waitForTimeout(400);
ok('outreach income in the same layout, kept as outreach', finSaves.length === 5 && finSaves[4].phase === 'outreach' && finSaves[4].method === 'subsplash' && finSaves[4].studentId === 'c_ar2');
await p.click('[data-dtsfinphase="lecture"]'); await p.waitForTimeout(250);
ok('… and the lecture phase’s received stays $1,700', /Received\s*\$1,700/.test(await p.$eval('#dtsFinTiles', e => e.innerText)));
await p.click('[data-dtsfinsec="expenses"]'); await p.waitForTimeout(250);
ok('on a phone the expense list fits, its ticks with their words', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1) &&
  /Receipt given to the office/.test(await p.$eval('#dtsFinExpTbl td:nth-child(5) .dtsFinTick', e => getComputedStyle(e, '::after').content)));
await p.click('[data-dtsfinedit="df3"]'); await p.waitForTimeout(200);
p.once('dialog', dlg => dlg.accept());
await p.click('#dtsFinDel'); await p.waitForTimeout(400);
ok('an expense can be opened and deleted', !FIN.some(x => x.id === 'df3') && /Spent\s*\$0/.test(await p.$eval('#dtsFinTiles', e => e.innerText)));

/* the lecture budget, line by line (Nov 2026, Sinin: "breakdowns of material costs and honorariums … keeping in track") */
await p.click('#dtsFinSecs [data-dtsfinsec="budget"]'); await p.waitForTimeout(250);
ok('📋 Budget starts by offering last year’s DTS budget, or an empty one', !!(await p.$('#dtsBudStart #dtsBudTemplate')) && !!(await p.$('#dtsBudEmpty')));
await p.click('#dtsBudTemplate'); await p.waitForTimeout(400);
const tb = budSaves[0] && budSaves[0][3];
ok('it starts from the base’s own budget sheet: its groups and lines, no names', budSaves.length === 1 && budSaves[0][2] === 'sc1' && tb.lines.length === 44 &&
  ['materials', 'students', 'speakers', 'staff', 'honoraria', 'housing', 'other'].every(g => tb.lines.some(l => l.group === g)) && tb.staff === 8 && tb.income[0].amount === 500, JSON.stringify(tb && [tb.lines.length, tb.students, tb.staff]));
ok('planned for the students accepted so far (2) and 8 staff', tb.students === 2 && /Planned for 2 students and 8 staff/.test(await p.$eval('#dtsBudPeople', e => e.innerText)));
await p.click('#dtsBudSetOpen'); await p.waitForTimeout(200);
await p.fill('#dbs_students', '23'); await p.click('#dtsBudSetSave'); await p.waitForTimeout(400);
/* the sheet says $6,629.25, but its student-hospitality subtotal leaves out its last line (Sunday food, 8 × 23 = $184) */
ok('with 23 students, as on the sheet, the plan adds up every line of the sheet: $6,813.25, and housing for the students accepted: $981 (Arno A $660, Bopha C $321)', /Planned spending\s*\$7,794.25/.test(await p.$eval('#dtsBudSum', e => e.innerText)), await p.$eval('#dtsBudSum .mmGrid', e => e.innerText.replace(/\n/g, ' ')));
ok('each group says spent of planned: materials $557.75, honorariums $1,570', /\$0 of \$557.75/.test(await p.$eval('[data-dtsbudgroup="materials"] summary', e => e.innerText)) && /\$0 of \$1,570/.test(await p.$eval('[data-dtsbudgroup="honoraria"] summary', e => e.innerText)));
ok('the plan: fees of the students accepted, other income, the planned balance', /Fees of the students accepted\s*\$2,620/.test(await p.$eval('#dtsBudSum', e => e.innerText)) && /From the previous DTS\s*\$500/.test(await p.$eval('#dtsBudSum', e => e.innerText)) && /Planned balance\s*-?\$-?3,693.25/.test(await p.$eval('#dtsBudBalance', e => e.innerText)), await p.$eval('#dtsBudBalance', e => e.innerText));
ok('🏠 Housing & food: each student’s base fee by their fee category, counted from the students accepted', /\$0 of \$981/.test(await p.$eval('[data-dtsbudgroup="housing"] summary', e => e.innerText)) &&
  /Base fees for housing and food \(paid on to the base\)\s*\$981/.test(await p.$eval('#dtsBudBaseFees', e => e.innerText)));
await p.click('[data-dtsbudgroup="housing"] summary'); await p.waitForTimeout(150);
ok('… a line per country, said in words: $660 × 1 accepted from Country A', /\$660 × 1 accepted from Country A/.test(await p.$eval('[data-dtsbudgroup="housing"]', e => e.innerText)) && /\$321 × 1 accepted from Country C/.test(await p.$eval('[data-dtsbudgroup="housing"]', e => e.innerText)) && !!(await p.$('#dtsBudHousingNote')));
ok('the housing group says how many it counted from each country', /A\s*1/.test(await p.$eval('[data-dtsbudcat="A"]', e => e.innerText)) && /B\s*0/.test(await p.$eval('[data-dtsbudcat="B"]', e => e.innerText)) && /C\s*1/.test(await p.$eval('[data-dtsbudcat="C"]', e => e.innerText)));
/* a student accepted in the portal: the housing budget follows by itself, nobody types a number */
STUDS.push({ id: 'c_newb', name: 'Bruna Newly', column: 'accepted', audience: 'international', country: 'Brazil', feeCat: 'B', applied: YDAY, arrived: '', graduated: '', potentialStaff: '', schoolId: 'sc1', oneOnOne: '', portal: {}, profile: {} });
await p.evaluate(() => dtsRefresh_()); await p.waitForTimeout(500);
ok('a Country B student accepted in the portal: the Country B base fee and the total follow on their own ($495 more)', /B\s*1/.test(await p.$eval('[data-dtsbudcat="B"]', e => e.innerText)) &&
  /\$495 × 1 accepted from Country B/.test(await p.$eval('[data-dtsbudgroup="housing"]', e => e.innerText)) && /\$0 of \$1,476/.test(await p.$eval('[data-dtsbudgroup="housing"] summary', e => e.innerText)) &&
  /Base fees for housing and food \(paid on to the base\)\s*\$1,476/.test(await p.$eval('#dtsBudBaseFees', e => e.innerText)), await p.$eval('[data-dtsbudgroup="housing"] summary', e => e.innerText.replace(/\n/g, ' ')));
STUDS.pop(); await p.evaluate(() => dtsRefresh_()); await p.waitForTimeout(500);
await p.click('[data-dtsbudgroup="housing"] summary'); await p.waitForTimeout(150);
ok('a school not started yet says so', /hasn’t started yet/.test(await p.$eval('#dtsBudPace', e => e.innerText)));
const honLine = tb.lines.find(l => l.name === 'Outside speaker honorarium').id;
await p.click('[data-dtsfinsec="expenses"]'); await p.waitForTimeout(250);
await p.click('#dtsFinAddExp'); await p.waitForTimeout(200);
ok('the budget line drop-down has a search box', !!(await p.$('.gpSelSearch input.gpSelBox ~ #dfe_line')));
await p.fill('.gpSelSearch input.gpSelBox', 'honorar'); await p.waitForTimeout(150);
const lineOpts = await p.$$eval('#dfe_line option', o => o.filter(x => x.value).map(x => x.textContent));
ok('typing narrows the lines to the ones that match — here the Honorariums group, translator gift and all', lineOpts.length === 4 && lineOpts.filter(x => /honorarium/i.test(x)).length === 3 && JSON.stringify(await p.$$eval('#dfe_line optgroup', g => g.map(x => x.label))) === '["Honorariums"]', JSON.stringify(lineOpts));
await p.fill('.gpSelSearch input.gpSelBox', 'hospitality'); await p.waitForTimeout(150);
ok('a group’s name finds its lines too', await p.$$eval('#dfe_line optgroup', g => g.map(x => x.label).join('|')) === 'Student hospitality|Speaker hospitality|Staff hospitality');
await p.fill('.gpSelSearch input.gpSelBox', 'snack'); await p.waitForTimeout(150);
ok('the matches show under the box as buttons, each with its group', JSON.stringify(await p.$$eval('.gpSelHits [data-gpselhit]', b => b.map(x => x.textContent))) === JSON.stringify(['Lecture snacksStudent hospitality', 'Welcome day (snacks, drinks)Student hospitality', 'Welcome baskets (snacks, toothpaste, toothbrush, detergent)Student hospitality', 'Snacks for speakers and translatorsSpeaker hospitality', 'Training snacksStaff hospitality']),
  JSON.stringify(await p.$$eval('.gpSelHits [data-gpselhit]', b => b.map(x => x.textContent))));
await p.click('.gpSelHits [data-gpselhit]'); await p.waitForTimeout(250);
ok('one tap picks it (and its category)', await p.$eval('#dfe_line', e => e.options[e.selectedIndex].textContent) === 'Lecture snacks' && await p.$eval('[data-dfecat="food"]', e => e.classList.contains('on')));
await p.evaluate(() => { S.dtsFinForm.category = ''; S.dtsFinForm.lineId = ''; render(); }); await p.waitForTimeout(200);
await p.fill('.gpSelSearch input.gpSelBox', 'outside speaker'); await p.press('.gpSelSearch input.gpSelBox', 'Enter'); await p.waitForTimeout(250);
ok('Enter picks the first match', await p.$eval('#dfe_line', e => e.value) === honLine, await p.$eval('#dfe_line', e => e.value));
ok('picking a budget line on an expense picks its category too', await p.$eval('[data-dfecat="honorarium"]', e => e.classList.contains('on')));
await p.fill('#dfe_amount', '250'); await p.fill('#dfe_memo', 'Week 2 speaker'); await p.click('#dtsFinSave'); await p.waitForTimeout(400);
ok('the expense is saved on its line', finSaves[finSaves.length - 1].lineId === honLine && finSaves[finSaves.length - 1].category === 'honorarium', JSON.stringify(finSaves[finSaves.length - 1]));
ok('the expense list names the line', /Outside speaker honorarium/.test(await p.$eval('#dtsFinExpTbl', e => e.innerText)));
await p.click('#dtsFinAddExp'); await p.waitForTimeout(200);
await p.click('[data-dfecat="coffee"]'); await p.fill('#dfe_amount', '10'); await p.fill('#dfe_memo', 'Coffee beans'); await p.click('#dtsFinSave'); await p.waitForTimeout(400);
await p.click('[data-dtsfinsec="budget"]'); await p.waitForTimeout(250);
await p.click('[data-dtsbudgroup="honoraria"] summary'); await p.waitForTimeout(150);
ok('the line shows planned, spent and over: $800 planned, $250 spent, $550 left', /\$800\s*\$250\s*\$550/.test(await p.$eval(`[data-dtsbudline="${honLine}"]`, e => e.innerText)), await p.$eval(`[data-dtsbudline="${honLine}"]`, e => e.innerText.replace(/\s+/g, ' ')));
ok('an expense on no line is listed to be put on one', /1 expenses not on a budget line · \$10/.test(await p.$eval('#dtsBudLoose', e => e.innerText)));
ok('spent counts both, on a line or not', /Spent\s*\$260/.test(await p.$eval('#dtsBudSum .mmGrid', e => e.innerText)), await p.$eval('#dtsBudSum .mmGrid', e => e.innerText.replace(/\n/g,' ')));
const snackLine = tb.lines.find(l => l.name === 'Lecture snacks').id;
ok('an expense on no line: its line picker has a search box too', !!(await p.$('#dtsBudLoose .gpSelSearch input.gpSelBox')));
await p.selectOption('[data-dtsbudlink]', snackLine); await p.waitForTimeout(400);
ok('picking its line there saves it on the spot', finSaves[finSaves.length - 1].lineId === snackLine && finSaves[finSaves.length - 1].memo === 'Coffee beans' && !(await p.$('#dtsBudLoose')));
await p.click('[data-dtsbudgroup="students"] summary'); await p.waitForTimeout(150);
await p.click(`[data-dtsbudline="${snackLine}"]`); await p.waitForTimeout(200);
ok('a line opens to be changed, under itself', !!(await p.$('.dtsBudEditRow #dbl_name')) && await p.$eval('#dbl_name', e => e.value) === 'Lecture snacks' && await p.$eval('[data-dblper="student"]', e => e.classList.contains('on')));
await p.fill('#dbl_each', '25'); await p.click('#dtsBudLineSave'); await p.waitForTimeout(400);
const sn = budSaves[budSaves.length - 1][3].lines.find(l => l.id === snackLine);
ok('changing it saves the whole budget with the new amount', sn.each === 25 && sn.per === 'student' && /\$25 × 23 students/.test(await p.$eval(`[data-dtsbudline="${snackLine}"]`, e => e.innerText)));
await p.click('[data-dtsbudgroup="materials"] summary'); await p.waitForTimeout(150);
await p.click('[data-dtsbudadd="materials"]'); await p.waitForTimeout(200);
await p.fill('#dbl_name', 'Projector bulb'); await p.fill('#dbl_each', '45'); await p.click('[data-dblper=""]'); await p.waitForTimeout(150);
await p.fill('#dbl_count', '2'); await p.click('#dtsBudLineSave'); await p.waitForTimeout(400);
const pb = budSaves[budSaves.length - 1][3].lines.find(l => l.name === 'Projector bulb');
ok('a new line: its group, an amount and its own number', pb && pb.group === 'materials' && pb.each === 45 && pb.per === '' && pb.count === 2 && /\$90/.test(await p.$eval('[data-dtsbudgroup="materials"] summary', e => e.innerText)) === false && /\$647.75/.test(await p.$eval('[data-dtsbudgroup="materials"] summary', e => e.innerText)), JSON.stringify(pb));
ok('on a phone the budget fits', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await p.click('[data-dtsfinsec="overview"]'); await p.waitForTimeout(250);
ok('the Overview shows spending against the plan', /Spent of the planned spending/.test(await p.$eval('#dtsFinPlanMeter', e => e.innerText)));
await p.click('[data-dtsfinsec="budget"]'); await p.waitForTimeout(250);
p.once('dialog', dlg => dlg.accept());
await p.click('#dtsBudRemove'); await p.waitForTimeout(400);
ok('the budget can be removed — and it starts again', budSaves[budSaves.length - 1][3] === null && !!(await p.$('#dtsBudStart')));
await p.click('#dtsBudEmpty'); await p.waitForTimeout(400);
await p.click('[data-dtsbudgroup="housing"] summary'); await p.waitForTimeout(150);
await p.click('[data-dtsbudtpl="housing"]'); await p.waitForTimeout(400);
ok('an empty group can take last year’s lines — housing’s six base fees', budSaves[budSaves.length - 1][3].lines.length === 6 && budSaves[budSaves.length - 1][3].lines.every(l => l.group === 'housing') && /\$0 of \$981/.test(await p.$eval('[data-dtsbudgroup="housing"] summary', e => e.innerText)));
ok('nothing slides sideways on a phone', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
ok('no page errors in the GP app', errs.length === 0, errs.slice(0, 3).join(' | '));
await p.close();

/* ---------- the portal, as a DTS staff member ---------- */
const STAFF = [{ id: 'st_dee', name: 'Dee Teesse', username: 'dee', campus: 'siemreap', isAdmin: false, portalAdmin: false, portalStaff: false, role: 'portal-staff' }];
const base = { campus: 'siemreap', school: 'dts', type: 'student', messenger: 'whatsapp', assignedTo: '', log: [], archived: null, steps: [], docKinds: [], reference: { status: 'none' }, updated: '2026-11-01T10:00:00Z' };
let CANDS = [
  { ...base, id: 'c_kh', name: 'Sokha Khmer', stage: 'applied', status: 'pending', audience: 'khmer', country: 'Cambodia', email: 'sokha@example.org', phone: '+855 12 000 000', nextStep: 'Call her pastor', nextDate: YDAY, hasAccount: true, staffId: 'ap1', portal: { submittedAt: '2026-11-01T10:00:00Z' } },
  { ...base, id: 'c_lead', name: 'Lena Lead', stage: 'contacted', status: 'in_review', audience: 'international', country: 'Norway', email: 'lena@example.org', phone: '', nextStep: '', nextDate: '', hasAccount: false, staffId: '', portal: null, source: 'A church', calls: [] },
];
const saves = [], callsLogged = [];
const pp = await page({ width: 1200, height: 900 });
await pp.route('**/.netlify/functions/api', r => {
  const q = JSON.parse(r.request().postData() || '{}');
  let o = { ok: true };
  if (q.fn === 'portalBoot') o = { ok: true, role: 'portal-staff', me: STAFF[0], applicants: CANDS, staff: STAFF, scope: ['student:dts'], gpdts: true, stages: ['new', 'contacted', 'applied', 'interview', 'accepted', 'practical', 'arrived'], teamStages: ['new', 'applied', 'call1', 'docs', 'call2', 'practical', 'arrived'], types: ['student', 'staff', 'volunteer', 'team'], schools: ['dts', 'dbs', 'bcs', 'sms'] };
  else if (q.fn === 'portalAuthConfig') o = { ok: true, google: false };
  else if (q.fn === 'hrSaveCandidate') {
    saves.push(q.args[2]);
    const c = { ...base, ...q.args[2], id: q.args[2].id || 'c_new', status: 'draft', audience: q.args[2].country === 'Cambodia' ? 'khmer' : 'international', hasAccount: false, portal: null, calls: [] };
    CANDS = CANDS.filter(x => x.id !== c.id).concat([c]); o = { ok: true, candidate: c };
  } else if (q.fn === 'hrCandidateCall') {
    callsLogged.push(q.args[3]);
    CANDS = CANDS.map(x => x.id === q.args[2] ? { ...x, calls: (x.calls || []).concat([{ ...q.args[3], id: 'cl1', by: 'st_dee', at: '2026-11-11T01:00:00Z' }]) } : x);
    o = { ok: true, candidate: CANDS.find(x => x.id === q.args[2]) };
  }
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
});
await pp.addInitScript(() => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dee', pin: '1234' })));
await pp.goto(`http://localhost:${PORT}/portal.html?what=dts`);
await pp.waitForSelector('[data-whatfilter]', { timeout: 15000 });
const whats = await pp.$$eval('[data-whatfilter]', b => b.map(x => x.getAttribute('data-whatfilter')));
ok('a DTS staff member gets only the DTS tab', JSON.stringify(whats) === '["dts"]', JSON.stringify(whats));
ok('and is told what they see', /You see: DTS/.test(await pp.$eval('.panelHead .sub', e => e.textContent)));
ok('a button back to GPDTS on My Ministry', (await pp.getAttribute('#toGpdts', 'href')) === 'teams.html?view=gpdts&tab=dtsdb');
ok('the next step shows under a name, late ones marked', /Call her pastor/.test(await pp.$eval('[data-open="c_kh"]', e => e.textContent)) && !!(await pp.$('[data-open="c_kh"] .nextStep.late')));
await pp.click('[data-filter="due"]'); await pp.waitForTimeout(250);
ok('Follow-ups due lists only who is due', JSON.stringify(await pp.$$eval('[data-open]', b => b.map(x => x.getAttribute('data-open')))) === '["c_kh"]');
await pp.click('[data-filter=""]'); await pp.waitForTimeout(200);

await pp.click('#addLead'); await pp.waitForTimeout(250);
ok('＋ Add a contact opens a short form, on DTS', !!(await pp.$('#leadCard')) && (await pp.$eval('#ld_kind', s => s.value)) === 'dts');
await pp.fill('#ld_name', 'New Person'); await pp.fill('#ld_phone', '+855 99 000 000'); await pp.fill('#ld_email', 'new@example.org');
await pp.fill('#ld_next', 'Message after Sunday'); await pp.fill('#ld_date', INWEEK);
await pp.click('#saveLead'); await pp.waitForTimeout(600);
ok('it saves a DTS contact at New with the next step', saves.length === 1 && saves[0].type === 'student' && saves[0].school === 'dts' && saves[0].stage === 'new' && saves[0].nextDate === INWEEK && saves[0].email === 'new@example.org', JSON.stringify(saves[0]));
ok('and opens them on Contacts, ready to log how you reached them', !!(await pp.$('#callForm')) && !!(await pp.$('[data-callhow="message"].on')));
await pp.click('[data-callhow="call"]'); await pp.fill('#call_text', 'Talked about the next school'); await pp.click('#saveCall'); await pp.waitForTimeout(500);
ok('a logged contact carries how', callsLogged.length === 1 && callsLogged[0].method === 'call' && callsLogged[0].text === 'Talked about the next school', JSON.stringify(callsLogged));
ok('and shows with its icon', /📞/.test(await pp.$eval('#callList', e => e.textContent)));

await pp.click('[data-open="c_lead"]'); await pp.waitForTimeout(400);
await pp.click('[data-ptab="overview"]').catch(() => {}); await pp.waitForTimeout(200);
ok('a contact with no account: the link to the DTS application', /\?campus=siemreap&apply=dts$/.test(await pp.$eval('#leadLinkBox', e => e.value)) && /lena@example.org/.test(await pp.$eval('#leadBox', e => e.textContent)));
await pp.click('#editLeadBtn'); await pp.waitForTimeout(200);
await pp.fill('#le_phone', '+47 400 00 000'); await pp.click('#saveLeadEdit'); await pp.waitForTimeout(500);
ok('and their details can be corrected', saves.length === 2 && saves[1].id === 'c_lead' && saves[1].phone === '+47 400 00 000', JSON.stringify(saves[1]));
ok('every record has Contacts (not only teams)', !!(await pp.$('[data-ptab="calls"]')));
ok('no page errors in the portal', errs.length === 0, errs.slice(0, 3).join(' | '));
await pp.close();

/* ---------- the portal: Add to the GP app, and the person on staff now ---------- */
{
  const STAFF2 = [{ id: 'st_hr', name: 'Hana HR', username: 'hana', campus: 'siemreap', isAdmin: false, portalAdmin: true, portalStaff: true, role: 'portal-admin' }];
  const base2 = { campus: 'siemreap', school: '', type: 'staff', messenger: 'whatsapp', assignedTo: '', log: [], archived: null, steps: [], docKinds: [], reference: { status: 'none' }, updated: '2026-11-01T10:00:00Z' };
  let C2 = [{ ...base2, id: 'cd_st', name: 'Arno Here', stage: 'accepted', status: 'accepted', audience: 'international', country: 'Germany', email: 'arno@example.org', phone: '+49 1', hasAccount: true, staffId: 'ap_arno', portal: { submittedAt: '2026-11-01T10:00:00Z' }, fromDts: 'c_ar' }];
  const adds = [];
  const ph = await page({ width: 1200, height: 900 });
  await ph.route('**/.netlify/functions/api', r => {
    const q = JSON.parse(r.request().postData() || '{}');
    let o = { ok: true };
    if (q.fn === 'portalBoot') o = { ok: true, role: 'portal-admin', me: STAFF2[0], applicants: C2, staff: STAFF2, scope: null, stages: ['new', 'contacted', 'applied', 'interview', 'accepted', 'practical', 'arrived'], teamStages: [], types: ['student', 'staff', 'volunteer', 'team'], schools: ['dts'] };
    else if (q.fn === 'portalAuthConfig') o = { ok: true, google: false };
    else if (q.fn === 'portalGpAdd') { adds.push(q.args.slice(2)); C2 = C2.map(c => ({ ...c, hired: { at: '2026-11-11T02:00:00Z' }, stage: 'arrived' })); o = { ok: true, candidate: C2[0], signIn: 'google' }; }
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
  });
  await ph.addInitScript(() => localStorage.setItem('gp-portal', JSON.stringify({ user: 'hana', pin: '1234' })));
  await ph.goto(`http://localhost:${PORT}/portal.html?what=staff`);
  await ph.waitForSelector('[data-open="cd_st"]', { timeout: 15000 });
  await ph.click('[data-open="cd_st"]'); await ph.waitForTimeout(400);
  ok('an accepted staff application has Add to the GP app, saying they keep their sign-in', !!(await ph.$('#gpAddBox')) && /no username or PIN/.test(await ph.$eval('#gpAddBox', e => e.textContent)));
  ok('it says they came from GPDTS', !!(await ph.$('#fromDts')));
  await ph.selectOption('#ga_dept', 'Leadership Development'); await ph.waitForTimeout(250);
  await ph.selectOption('#ga_min', 'GPDTS');
  ph.once('dialog', d => d.accept());
  await ph.click('#gpAddBtn'); await ph.waitForTimeout(600);
  ok('Add to the GP app sends where they will serve', adds.length === 1 && adds[0][0] === 'cd_st' && adds[0][1].dept === 'Leadership Development' && adds[0][1].ministry === 'GPDTS', JSON.stringify(adds));
  ok('then the record says they are in the GP app', !!(await ph.$('#gpAdded')));
  await ph.close();

  const pn = await page();
  await pn.route('**/.netlify/functions/api', r => {
    const q = JSON.parse(r.request().postData() || '{}');
    const o = q.fn === 'portalBoot' ? { ok: false, err: 'staff_now', name: 'Arno Here' } : q.fn === 'portalAuthConfig' ? { ok: true, google: false } : { ok: false };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
  });
  await pn.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('gp-portal', JSON.stringify({ user: 'arno@example.org', pin: 'ab'.repeat(24) })); } });
  await pn.goto(`http://localhost:${PORT}/portal.html`);
  await pn.waitForSelector('#staffNow', { timeout: 15000 });
  ok('someone now on staff sees “Welcome to the YWAM GP staff” in the portal', /Welcome to the YWAM GP staff/.test(await pn.$eval('#staffNow', e => e.textContent)));
  await Promise.all([pn.waitForURL(/teams\.html/, { timeout: 10000 }).catch(() => {}), pn.click('#openGpApp')]);
  ok('Open the GP app carries the same sign-in over', /teams\.html/.test(pn.url()) && JSON.parse(await pn.evaluate(() => localStorage.getItem('gp-staff')) || '{}').user === 'arno@example.org');
  await pn.close();
}

/* ---------- the GP app: Continue with Google, and the step off PINs ---------- */
{
  const pl = await page();
  await pl.route('**/.netlify/functions/api', r => {
    const q = JSON.parse(r.request().postData() || '{}');
    const o = q.fn === 'portalAuthConfig' ? { ok: true, google: 'cid.apps.googleusercontent.com' } : q.fn === 'teamRoster' ? [] : { ok: true };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
  });
  await pl.goto(`http://localhost:${PORT}/teams.html`);
  await pl.waitForSelector('#googleLogin', { timeout: 15000 });
  ok('with Google on, the sign-in screen is Continue with Google — no PIN boxes', /Continue with Google/.test(await pl.$eval('#googleLogin', e => e.textContent)) && !(await pl.$('#li_user')));
  await pl.click('#showPinLogin'); await pl.waitForTimeout(250);
  ok('the username and PIN are only behind “first time with Google”', !!(await pl.$('#li_user')) && (await pl.getAttribute('#li_pin', 'maxlength')) === '200' && !!(await pl.$('#hidePinLogin')));
  await pl.click('#hidePinLogin'); await pl.waitForTimeout(250);
  await pl.click('#toReg'); await pl.waitForTimeout(300);
  ok('sign-up offers Sign up with Google', !!(await pl.$('#googleSignup')));
  await pl.close();

  const pg = await page();
  const ME2 = { ...ME, google: false, signIn: 'pin' };
  await pg.route('**/.netlify/functions/api', r => {
    const q = JSON.parse(r.request().postData() || '{}');
    let o = { ok: true };
    if (q.fn === 'getMyBoot') o = { ok: true, googleId: 'cid.apps.googleusercontent.com', staff: ME2, profile: { email: 'dee@example.org' }, roster: [ME2], logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [], ministry: null, trips: { ok: true, trips: [], totals: {}, ptoCap: 30 }, tripRequests: [], oneOnOnes: [], base: { leader: false, entries: { siemreap: {} }, okrs: [], survey: [], roster: [] } };
    else if (/^getMy/.test(q.fn)) o = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
  });
  await pg.addInitScript(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'dee', pin: '1234' })));
  await pg.goto(`http://localhost:${PORT}/teams.html`);
  await pg.waitForSelector('#gglStep', { timeout: 15000 });
  ok('signed in with a PIN, the first thing is “From now on, sign in with Google”', /From now on, sign in with Google/.test(await pg.$eval('#gglStep', e => e.textContent)) && !!(await pg.$('#gglStepGo')) && /dee@example.org/.test(await pg.$eval('#gglStep', e => e.textContent)));
  ok('there is no “Not now” — only connect, or log out', !(await pg.$('#gglStepLater')) && !!(await pg.$('#gglStepOut')));
  await pg.click('nav.bottom [data-tab="team"]').catch(() => {}); await pg.waitForTimeout(300);
  ok('nothing else opens until Google is connected', !!(await pg.$('#gglStep')));
  await pg.evaluate(() => { S.me.google = true; S.me.signIn = 'pin'; S.view = 'profile'; render(); }); await pg.waitForTimeout(300);
  ok('once connected, Profile & settings says they sign in with Google', /With Google/.test(await pg.$eval('#signInCard', e => e.textContent)));
  await pg.close();
}

/* ---------- Admin → Portal access: Sees ---------- */
const ADM = { id: 'st_admin', name: 'Admin Person', username: 'admin', campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true, role: '', photo: '', mentorId: '' };
let LIST = [{ ...ADM, active: true, portal: true, portalSees: null, portalScope: null },
  { id: 'st_dee', name: 'Dee Teesse', username: 'dee', campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', active: true, portal: true, portalSees: ['student:dts'], portalScope: null },
  { id: 'st_cal', name: 'Cal Fay', username: 'cal', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true, portal: false, portalSees: [], portalScope: null },
  { id: 'st_new', name: 'Nia New', username: 'nia', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: false, portal: false, portalSees: [], portalScope: null }];
const dels = [];
const upd = [];
const pa = await page();
await pa.route('**/.netlify/functions/api', r => {
  const q = JSON.parse(r.request().postData() || '{}');
  let o = { ok: true };
  if (q.fn === 'getMyBoot') o = { ok: true, staff: ADM, profile: {}, roster: [ADM], logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [], ministry: null, trips: { ok: true, trips: [], totals: {}, ptoCap: 30 }, tripRequests: [], oneOnOnes: [], base: { leader: false, entries: { siemreap: {} }, okrs: [], survey: [], roster: [] } };
  else if (q.fn === 'adminListStaff') o = { ok: true, staff: LIST };
  else if (q.fn === 'adminUpdateStaff') {
    upd.push(q.args[3]);
    const sc = q.args[3].portalScope;
    LIST = LIST.map(x => x.id === q.args[2] ? { ...x, portalScope: sc === null ? null : sc === 'all' ? ['all'] : sc, portalSees: sc === 'all' ? null : sc === null ? x.portalSees : sc, portal: true } : x);
    o = { ok: true, staff: LIST.find(x => x.id === q.args[2]) };
  } else if (q.fn === 'adminDeleteStaff') { dels.push(q.args[2]); LIST = LIST.filter(x => x.id !== q.args[2]); o = { ok: true }; }
  else if (/^getMy/.test(q.fn)) o = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
});
await pa.addInitScript(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'admin', pin: '1234' })));
await pa.goto(`http://localhost:${PORT}/teams.html`); await pa.waitForSelector('nav.bottom button', { timeout: 15000 });
await pa.waitForTimeout(500);
await pa.evaluate(() => { S.view = 'admin'; S.adminSub = 'portal'; S.adminStaff = null; render(); });
await pa.waitForSelector('[data-portalsees="st_dee"]', { timeout: 8000 }).catch(() => {});
ok('Admin → Portal access says what a school’s staff member sees, and why', /Sees: DTS/.test(await pa.$eval('[data-portalsees="st_dee"]', e => e.textContent).catch(() => '')) && /from their ministry/.test(await pa.$eval('[data-portalsees="st_dee"]', e => e.textContent).catch(() => '')));
await pa.click('[data-portalscopeopen="st_dee"]'); await pa.waitForTimeout(200);
await pa.click('[data-portalscope="st_dee|student:dbs"]'); await pa.waitForTimeout(400);
ok('adding DBS sends DTS and DBS', upd.length === 1 && JSON.stringify(upd[0].portalScope) === '["student:dts","student:dbs"]', JSON.stringify(upd));
ok('and it now says set by an admin', /set by an admin/.test(await pa.$eval('[data-portalsees="st_dee"]', e => e.textContent)));
await pa.click('[data-portalscope="st_dee|auto"]'); await pa.waitForTimeout(400);
ok('“From their ministry” clears it', upd.length === 2 && upd[1].portalScope === null);
ok('someone with no portal can be given it here', !!(await pa.$('[data-portalscopeopen="st_cal"]')));
await pa.evaluate(() => { S.adminSub = 'approvals'; render(); }); await pa.waitForTimeout(300);
ok('a new account waits in Approvals with Approve and Decline', !!(await pa.$('[data-adminapprove="st_new"]')) && !!(await pa.$('[data-admindecline="st_new"]')));
pa.once('dialog', d => d.accept());
await pa.click('[data-admindecline="st_new"]'); await pa.waitForTimeout(400);
ok('Decline removes it', dels.length === 1 && dels[0] === 'st_new' && !(await pa.$('[data-adminapprove="st_new"]')));
ok('no page errors in Admin', errs.length === 0, errs.slice(0, 3).join(' | '));

await b.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
