/* The Admin office (Dec 2026, Uriah): Skills Training › Admin's own page — this month's items ticked off, the booklet's year,
   the four program reports (SVI · YDC · YLT · YAP) drawn from what the app gathers with typed budget / challenges, documents
   filed by program like a shared drive, and the letters & MOUs (Province → MoEYS → MOFA). Who may: admins (any campus), Campus
   Leadership of the campus, the Admin ministry's people — nobody else. Real api.js; then the page. */
import { pinAll } from './clock.mjs';
import { PUBLIC, REPO, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('admin-office');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_SEED_DATA = 'off';
await pinAll('2026-12-16T10:00:00+07:00');
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', created: '2025-01-01T00:00:00Z' }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st_vi', name: 'Vichet Admin', username: 'vichet', dept: 'Skills Training', ministry: 'Admin', sex: 'male' }),
  mk({ id: 'st_cd', name: 'Cal Director', username: 'cal', dept: 'Campus Leadership', ministry: 'Campus Director', country: 'USA' }),
  mk({ id: 'st_ad', name: 'Ada Admin', username: 'ada', isAdmin: true, campus: 'poipet', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'st_hr', name: 'Hope HR', username: 'hope', hr: true, dept: 'Skills Training', ministry: 'HR' }),
  mk({ id: 'st_k', name: 'Kim Cook', username: 'kim', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'st_y1', name: 'Yap One', username: 'yap1', staffType: 'yap', sex: 'female', dept: 'Community Service', ministry: 'Cafe', created: '2026-11-03T00:00:00Z', phone: '012 345 678', contracts: [{ id: 'ct1', signed: '2025-06', years: 2 }] }),
  mk({ id: 'st_sr', name: 'Sry Teacher', username: 'srt', staffType: 'ministry', dept: 'Community Service', ministry: 'LTN', contracts: [{ id: 'ct2', signed: '2023-01', years: 1 }] }),
  mk({ id: 'st_y2', name: 'Yap Two', username: 'yap2', staffType: 'yap', sex: 'male', dept: 'Youth Education', ministry: 'YDC' }),
  mk({ id: 'st_dts', name: 'Dee Staff', username: 'dee', dept: 'Leadership Development', ministry: 'DBS', country: 'Norway', sex: 'female' }),
  mk({ id: 'st_off', name: 'Gone Person', username: 'gone', active: false }),
  mk({ id: 'st_ppvi', name: 'Pich Admin', username: 'pich', campus: 'poipet', dept: 'Skills Training', ministry: 'Admin' }),
];
mem.teamTrips = [
  { id: 't1', campus: 'siemreap', name: 'Grace Team', country: 'USA', from: '2026-10-02', to: '2026-10-20', size: 10, males: 4, females: 6, status: 'active', metrics: { 'People Heard the Gospel': 120, 'Total Kids': 50, 'Boys Reached': 20, 'Girls Reached': 30, 'People Served': 200 } },
  { id: 't2', campus: 'siemreap', name: 'Hope Team', country: 'Norway', from: '2026-03-01', to: '2026-03-20', size: 15, males: 7, females: 8, status: 'active', metrics: {} },
  { id: 't3', campus: 'siemreap', name: 'Gone Team', country: 'UK', from: '2026-11-01', to: '2026-11-10', size: 9, status: 'cancelled', metrics: {} },
  { id: 't4', campus: 'poipet', name: 'Poipet Team', country: 'Korea', from: '2026-11-01', to: '2026-11-10', size: 7, status: 'active', metrics: {} }];
const lg = (st, at) => ({ at, kind: 'stage', text: st });
mem.candidates = [
  { id: 'c1', type: 'student', school: 'dbs', campus: 'siemreap', name: 'Stu One', country: 'Cambodia', stage: 'arrived', log: [lg('accepted', '2026-09-20T00:00:00Z'), lg('arrived', '2026-10-01T00:00:00Z')], created: '2026-08-01T00:00:00Z', portal: { submittedAt: '2026-08-02T00:00:00Z', form: { answers: { gender: 'Female' } } } },
  { id: 'c2', type: 'student', school: 'bcs', campus: 'siemreap', name: 'Stu Two', country: 'India', stage: 'arrived', log: [lg('arrived', '2026-10-05T00:00:00Z')], created: '2026-08-01T00:00:00Z', portal: { form: { answers: { gender: 'Male' } } } },
  { id: 'c3', type: 'student', school: 'dbs', campus: 'siemreap', name: 'Stu Old', country: 'Cambodia', stage: 'arrived', log: [lg('arrived', '2026-01-05T00:00:00Z')], archived: { at: '2026-06-01T00:00:00Z' }, created: '2026-01-01T00:00:00Z' },
  { id: 'tm1', type: 'team', campus: 'siemreap', name: 'Asha Leader', stage: 'docs', log: [], created: '2026-10-01T00:00:00Z',
    portal: { submittedAt: '2026-10-02T00:00:00Z', form: { answers: { teamName: 'YWAM Shiloh', leaderName: 'Asha Leader', itinerary: [{ place: 'Siem Reap', base: true, from: '2027-01-10', to: '2027-01-24' }, { place: 'Phnom Penh', from: '2027-01-24', to: '2027-01-28' }] } },
      members: [{ id: 'm1', name: 'Ravi Kumar', sex: 'male' }, { id: 'm2', name: 'Priya Das', sex: 'female' }],
      docs: [{ id: 'pdx', kind: 'passports', name: 'p.pdf', mime: 'application/pdf', size: 10, added: '2026-10-03T00:00:00Z' }],
      ppInfo: { m1: { passport: 'Z1234567', nationality: 'India', sex: 'M', src: 'passport' } } } },
  { id: 'c4', type: 'student', school: 'dbs', campus: 'poipet', name: 'Pp Stu', country: 'Cambodia', stage: 'arrived', log: [lg('arrived', '2026-10-05T00:00:00Z')], created: '2026-08-01T00:00:00Z' }];
mem['school:siemreap:Youth Education|YDC'] = { settings: {}, locations: [{ id: 'l1', name: 'Main' }, { id: 'l2', name: 'Village' }], classes: [{ id: 'k1', name: 'Level 5', locationId: 'l1', level: 5, teacher: 'Yan' }],
  students: [{ id: 's1', kh: 'ក', en: 'A', classId: 'k1', sex: 'm', start: '2026-09-01', status: 'active' }, { id: 's2', kh: 'ខ', en: 'B', classId: 'k1', sex: 'f', start: '2026-09-01', status: 'active', level: 9 }], tests: [], payments: [], events: [] };
mem['mbook:siemreap'] = { mins: { 'Youth Education|YDC': { m: { '2026-Q3': { v: { students: 120, passed: 100, failed: 20 } }, '2026-Q4': { v: { students: 130, passed: 110, failed: 20 } }, '2026-Q1': { v: { students: 90 } } } } } };

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
async function call(fn, args) {
  const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return (await r.json().catch(() => null)) || {};
}
const Q4 = ['2026-10-01', '2026-12-31'];

console.log('=== who may open it ===');
ok('Vichet (the Admin ministry) opens his campus', (await call('aoGet', ['vichet', '1234', ''])).ok === true);
ok('Campus Leadership opens its campus', (await call('aoGet', ['cal', '1234', 'siemreap'])).ok === true);
ok('… but not the other campus', (await call('aoGet', ['cal', '1234', 'poipet'])).err === 'not_authorized');
ok('an admin opens either campus', (await call('aoGet', ['ada', '1234', 'siemreap'])).ok === true && (await call('aoGet', ['ada', '1234', 'poipet'])).ok === true);
ok('HR is not let in (leadership and admin only)', (await call('aoGet', ['hope', '1234', 'siemreap'])).err === 'not_authorized');
ok('an ordinary staff member is not let in', (await call('govReport', ['kim', '1234', 'siemreap', ...Q4])).err === 'not_authorized');
ok('a wrong PIN gets nothing', (await call('aoGet', ['vichet', '9999', ''])).ok === false);
ok('a range over 400 days is refused', (await call('govReport', ['vichet', '1234', 'siemreap', '2025-01-01', '2026-12-31'])).err === 'bad_range');

console.log('=== the four programs for Q4 ===');
const r = await call('govReport', ['vichet', '1234', 'siemreap', ...Q4]);
ok('the report answers', r.ok === true, JSON.stringify(r).slice(0, 200));
ok('SVI: only the teams whose stay overlaps Q4 on this campus, not cancelled', r.svi.teams === 1 && r.svi.list[0].name === 'Grace Team', JSON.stringify(r.svi.list));
ok('SVI: people, men, women, countries', r.svi.people === 10 && r.svi.men === 4 && r.svi.women === 6 && r.svi.countries.join() === 'USA');
ok('SVI: service hours worked out (each team’s hours × its people)', r.svi.hours > 0, r.svi.hours);
ok('SVI: children (boys and girls) and people served, in all and per team', r.svi.kids === 50 && r.svi.boys === 20 && r.svi.girls === 30 && r.svi.served === 200 && r.svi.list[0].kids === 50);
ok('YLT: the schools with students during Q4 (DBS and BCS), not the one who left in June', r.ylt.schools.map(x => x.school + ':' + x.students).sort().join() === 'BCS:1,DBS:1', JSON.stringify(r.ylt.schools));
ok('YLT: male / female and Khmer / international', r.ylt.schools.find(x => x.school === 'DBS').female === 1 && r.ylt.schools.find(x => x.school === 'BCS').intl === 1);
ok('YLT: the schools’ staff (male / female, Khmer / international)', r.ylt.staff.total === 1 && r.ylt.staff.sex.female === 1 && r.ylt.staff.from.intl === 1, JSON.stringify(r.ylt.staff));
ok('YDC: locations, classes, students by sex, by level', r.ydc.locations === 2 && r.ydc.classes === 1 && r.ydc.sex.m === 1 && r.ydc.sex.f === 1 && r.ydc.levels.length === 2, JSON.stringify(r.ydc.levels));
ok('YDC: the teachers and the staff running it', r.ydc.teachers === 1 && r.ydc.team.total === 1, r.ydc.teachers + ' / ' + JSON.stringify(r.ydc.team));
ok('YDC: the quarter book’s Q4 only', r.ydc.quarters.length === 1 && r.ydc.quarters[0].students === 130);
ok('YAP: staff marked YAP, male / female, joined in Q4', r.yap.total === 2 && r.yap.sex.female === 1 && r.yap.sex.male === 1 && r.yap.joined === 1, JSON.stringify(r.yap).slice(0, 160));
const yr = await call('govReport', ['vichet', '1234', 'siemreap', '2026-01-01', '2026-12-31']);
ok('the year: both teams, and the quarter book’s three quarters', yr.svi.teams === 2 && yr.ydc.quarters.length === 3);
const pp = await call('govReport', ['ada', '1234', 'poipet', ...Q4]);
ok('Poipet’s report is Poipet’s own', pp.svi.teams === 1 && pp.svi.list[0].name === 'Poipet Team' && pp.ylt.schools[0].students === 1);

console.log('=== typed fields, kept per program and period ===');
let s = await call('govReportSet', ['vichet', '1234', 'siemreap', ...Q4, 'svi', 'budget', '$1,250.50']);
ok('a budget is kept as a number', s.ok && s.note.budget === '1250.50', JSON.stringify(s.note));
s = await call('govReportSet', ['vichet', '1234', 'siemreap', ...Q4, 'yap', 'challenges', 'Fewer teachers, so classes were combined.']);
ok('challenges and solutions saved with who wrote them', s.ok && s.note.challenges.indexOf('teachers') > 0 && s.note.byName === 'Vichet Admin');
ok('an unknown field is refused', (await call('govReportSet', ['vichet', '1234', 'siemreap', ...Q4, 'svi', 'hack', 'x'])).err === 'bad_field');
ok('… and an unknown program', (await call('govReportSet', ['vichet', '1234', 'siemreap', ...Q4, 'zzz', 'budget', '1'])).err === 'bad_part');
const r2 = await call('govReport', ['cal', '1234', 'siemreap', ...Q4]);
ok('the report carries them back (leadership sees what admin typed)', r2.notes.svi.budget === '1250.50' && /teachers/.test(r2.notes.yap.challenges));
ok('another period has its own (empty) fields', (await call('govReport', ['vichet', '1234', 'siemreap', '2026-07-01', '2026-09-30'])).notes.svi.budget === '');
ok('only Siem Reap was written', !mem['govReport:poipet']);

console.log('=== this month, letters, documents ===');
let tk = await call('aoTick', ['vichet', '1234', '', '2026-12', 'sicms', true]);
ok('an item ticked, with who', tk.ok && tk.tick.byName === 'Vichet Admin');
ok('a bad month or id is refused', (await call('aoTick', ['vichet', '1234', '', '2026-13', 'x', true])).err === 'bad_item' && (await call('aoTick', ['vichet', '1234', '', '2026-12', '<b>', true])).err === 'bad_item');
let g = await call('aoGet', ['cal', '1234', 'siemreap']);
ok('the tick is there for leadership too', g.ticks['2026-12'].sicms.byName === 'Vichet Admin');
await call('aoTick', ['vichet', '1234', '', '2026-12', 'sicms', false]);
ok('… and unticks', !(await call('aoGet', ['vichet', '1234', ''])).ticks['2026-12'].sicms);
let L = await call('aoLetter', ['vichet', '1234', '', 'svi', 'province', { date: '2024-02-01', expires: '2027-02-01' }]);
ok('a letter’s dates kept', L.ok && L.letter.expires === '2027-02-01');
ok('a bad step or date refused', (await call('aoLetter', ['vichet', '1234', '', 'svi', 'king', { date: '2024-02-01' }])).err === 'bad_item' && (await call('aoLetter', ['vichet', '1234', '', 'svi', 'mofa', { date: 'soon' }])).err === 'bad_date');
const pdf = Buffer.from('%PDF-1.4 hello').toString('base64');
let D = await call('aoDocSave', ['vichet', '1234', '', { name: 'SVI support letter 2024', prog: 'svi', kind: 'letter', date: '2024-02-01', expires: '2027-02-01' }, { name: 'letter.pdf', mime: 'application/pdf', data: 'data:application/pdf;base64,' + pdf }]);
ok('a document with its file filed under SVI', D.ok && D.doc.prog === 'svi' && D.doc.file && D.doc.file.name === 'letter.pdf', JSON.stringify(D).slice(0, 160));
const id = D.doc.id, fid = D.doc.file.id;
ok('the file is kept apart from the list', !!mem['admfile:' + fid] && !JSON.stringify(mem['adminDocs:siemreap']).includes(pdf));
let F = await call('aoDocFile', ['cal', '1234', 'siemreap', id]);
ok('leadership opens the file', F.ok && F.data === pdf && F.mime === 'application/pdf');
ok('another campus’s admin office can’t open it', (await call('aoDocFile', ['pich', '1234', '', id])).err === 'not_found');
ok('an ordinary staff member can’t open it', (await call('aoDocFile', ['kim', '1234', 'siemreap', id])).ok === false);
ok('a script is refused', (await call('aoDocSave', ['vichet', '1234', '', { name: 'x' }, { name: 'x.html', mime: 'text/html', data: 'PGI+' }])).err === 'bad_type');
ok('a document needs a name', (await call('aoDocSave', ['vichet', '1234', '', { name: '  ' }, null])).err === 'no_name');
D = await call('aoDocSave', ['vichet', '1234', '', { id, name: 'SVI support letter (renewed)', prog: 'svi', kind: 'letter' }, { name: 'new.pdf', mime: 'application/pdf', data: pdf }]);
ok('a new file replaces the old one, which goes', D.ok && D.doc.file.name === 'new.pdf' && !mem['admfile:' + fid]);
D = await call('aoDocSave', ['vichet', '1234', '', { name: 'Staff list Dec', prog: 'nonsense', kind: 'nonsense' }, null]);
ok('a note with no file; unknown program and kind fall back', D.ok && D.doc.prog === 'general' && D.doc.kind === 'other' && !D.doc.file);
ok('changing a document that isn’t there', (await call('aoDocSave', ['vichet', '1234', '', { id: 'nope', name: 'x' }, null])).err === 'not_found');
const fid2 = (await call('aoGet', ['vichet', '1234', ''])).docs.find(x => x.id === id).file.id;
ok('deleting a document deletes its file', (await call('aoDocDelete', ['vichet', '1234', '', id])).ok && !mem['admfile:' + fid2] && (await call('aoGet', ['vichet', '1234', ''])).docs.length === 1);

console.log('=== the staff list ===');
let st = await call('aoStaff', ['vichet', '1234', '']);
ok('everyone active on the campus, nobody from Poipet or switched off', st.ok && st.people.length === 8 && !st.people.some(p => p.id === 'st_ppvi' || p.id === 'st_off'), st.people && st.people.map(p => p.id).join());
const P_ = id => st.people.find(p => p.id === id);
ok('who is YAP, campus staff, ministry staff, SR ministries', P_('st_y1').kind === 'yap' && P_('st_vi').kind === 'campus' && P_('st_sr').kind === 'srmin');
ok('the phone from their profile', P_('st_y1').phone === '012 345 678');
ok('the contract from HR: running, and one that ended', P_('st_y1').contract.state === 'current' && P_('st_y1').contract.ends === '2027-06-01' && P_('st_sr').contract.state === 'expired' && P_('st_vi').contract.state === 'none');
ok('Khmer or international', P_('st_vi').khmer === true && P_('st_cd').khmer === false && !!P_('st_cd').country, P_('st_cd').country);
ok('which program each counts under, worked out', P_('st_y1').auto === 'yap' && P_('st_dts').auto === 'ylt' && P_('st_y2').auto === 'yap' && P_('st_vi').auto === 'base');
ok('ordinary staff and HR can’t read it', (await call('aoStaff', ['kim', '1234', 'siemreap'])).ok === false && (await call('aoStaff', ['hope', '1234', 'siemreap'])).err === 'not_authorized');
let ss = await call('aoStaffSet', ['vichet', '1234', '', 'st_cd', { project: 'svi', passport: 'X1234567', permit: '2027-03-31', visa: 'nope', family: 'Wife and two children', address: 'Siem Reap', position: 'Campus Director' }]);
ok('the office’s record saved: program, passport, permit, family, address', ss.ok && ss.rec.project === 'svi' && ss.rec.passport === 'X1234567' && ss.rec.permit === '2027-03-31' && ss.rec.visa === '' && ss.rec.byName === 'Vichet Admin');
ok('kept apart from the staff record', !mem.staff.find(x => x.id === 'st_cd').passport && mem['adminStaff:siemreap'].people.st_cd.passport === 'X1234567');
ok('… and never in the public roster', !JSON.stringify(await call('teamRoster', [])).includes('X1234567'));
ok('someone on another campus can’t be written', (await call('aoStaffSet', ['vichet', '1234', '', 'st_ppvi', { passport: 'Y' }])).err === 'not_found');
let cp = await call('aoCapsSet', ['vichet', '1234', '', { svi: { expat: 12, local: 30 }, ylt: { expat: '18', local: 50 }, zzz: { expat: 5 } }]);
ok('the agreement’s limits for each program', cp.ok && cp.caps.svi.expat === 12 && cp.caps.ylt.expat === 18 && !cp.caps.zzz);
st = await call('aoStaff', ['cal', '1234', 'siemreap']);
ok('leadership sees the record and the limits', P_('st_cd') && st.people.find(p => p.id === 'st_cd').rec.project === 'svi' && st.caps.ylt.local === 50);

console.log('=== invitation letters ===');
let iv = await call('aoInvTeams', ['vichet', '1234', '']);
ok('the campus’s team applications, with their dates in Cambodia', iv.ok && iv.teams.length === 1 && iv.teams[0].name === 'YWAM Shiloh' && iv.teams[0].from === '2027-01-10' && iv.teams[0].to === '2027-01-28', JSON.stringify(iv.teams && iv.teams[0]).slice(0, 200));
const T0 = iv.teams[0], pM1 = T0.people.find(p => p.key === 'm1');
ok('everyone on the team: leader and members, positions', T0.people.length === 3 && T0.people[0].position === 'SVI Team Leader' && pM1.position === 'SVI Project Intern');
ok('the passport number, nationality and sex read from the passport', pM1.passport === 'Z1234567' && pM1.nationality === 'India' && pM1.sex === 'M' && pM1.fromPassport);
ok('India is flagged (may be asked for more documents)', pM1.hard === true && iv.hard.includes('India'));
ok('the sex from the team list when no passport is read', T0.people.find(p => p.key === 'm2').sex === 'F');
ok('ordinary staff and HR can’t see them', (await call('aoInvTeams', ['kim', '1234', 'siemreap'])).ok === false && (await call('aoInvTeams', ['hope', '1234', 'siemreap'])).err === 'not_authorized');
let is = await call('aoInvSave', ['vichet', '1234', '', 'tm1', { from: '2027-01-11', to: '2027-01-28', date: '2026-12-17', purpose: 'Teach English.', made: true,
  people: { leader: { include: true, name: 'Asha Leader', sex: 'F', nationality: 'india', passport: 'p 765-4321', position: 'SVI Team Leader' }, m2: { include: false } } }]);
ok('a letter saved: dates, typed passport cleaned, a person left out, made', is.ok && is.team.from === '2027-01-11' && is.team.people[0].passport === 'P7654321' && is.team.people[0].nationality === 'India' && is.team.people.find(p => p.key === 'm2').include === false && !!is.team.made);
ok('what the passport said stays for those not typed', is.team.people.find(p => p.key === 'm1').passport === 'Z1234567');
ok('another campus can’t write it', (await call('aoInvSave', ['pich', '1234', '', 'tm1', {}])).err === 'not_found');
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
let lh = await call('aoInvSettings', ['vichet', '1234', '', { signer: 'Uri Test', approved: '6 August 2026' }, { mime: 'image/png', data: 'data:image/png;base64,' + png }]);
ok('the letterhead and signer kept (never in the code)', lh.ok && lh.letterhead && lh.settings.signer === 'Uri Test' && mem['aoLetterhead:siemreap'].data === png);
ok('a letterhead must be a picture', (await call('aoInvSettings', ['vichet', '1234', '', {}, { mime: 'text/html', data: 'PGI+' }])).err === 'bad_type');
ok('… and is read back for the letter', (await call('aoInvLetterhead', ['cal', '1234', 'siemreap'])).data === png);
let iu = await call('aoInvUpload', ['vichet', '1234', '', 'tm1', 'Shiloh stamped.pdf', 'application/pdf', Buffer.from('%PDF stamped').toString('base64')]);
const tmRec = mem.candidates.find(c => c.id === 'tm1');
ok('the stamped copy goes on the team’s record as their letter of invitation', iu.ok && iu.team.letter && tmRec.portal.docs.some(d => d.kind === 'invitation') && !!mem['pdoc:' + iu.team.letter.id]);
ok('… logged on the record', tmRec.log.some(l => /Letter of invitation uploaded/.test(l.text)));
ok('the office opens it again', (await call('aoInvDoc', ['cal', '1234', 'siemreap', 'tm1', iu.team.letter.id])).ok === true);
ok('a script is refused', (await call('aoInvUpload', ['vichet', '1234', '', 'tm1', 'x.html', 'text/html', 'PGI+'])).err === 'bad_type');

console.log('=== the page ===');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    const t = await rr.text(); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(rs => srv.listen(0, rs));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(user + ' PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push(user + ' CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', rt => rt.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
let { ctx, page } = await open('vichet');
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Skills Training'; S.mmBrowseMinistry = 'Admin'; render(); });
await page.waitForSelector('#aoPage', { timeout: 8000 });
ok('the Admin ministry’s My Ministry is the Admin office, not the ministry tabs', !!(await page.$('.aoPane #aoPage')) && !(await page.$('.mmTabs')));
await page.waitForSelector('#aoDue');
ok('this month: December’s SICMS and ministry reports, and the monthly items', /SICMS report submitted/.test(await txt(page, '#aoDue')) && /Payroll computed/.test(await txt(page, '#aoDue')), (await txt(page, '#aoDue')).slice(0, 120));
ok('start preparing: the Q4 form', /Open the Q4 form/.test(await txt(page, '#aoPrep')));
ok('a letter expiring within a year is flagged', /SVI/.test(await txt(page, '#aoLetSoon')));
await page.click('[data-aotick="2026-12|pay"]');
await page.waitForFunction(() => S.ao.data.ticks['2026-12'] && S.ao.data.ticks['2026-12'].pay);
ok('ticking an item saves it, with who', /Done by Vichet Admin/.test(await txt(page, '[data-aoitem="pay"]')));
if (process.env.AO_SHOTS) await page.screenshot({ path: process.env.AO_SHOTS + '/ao-1-month.png', fullPage: true });
await page.click('[data-aotab="year"]');
ok('the year: twelve months and every month', (await page.$$('#aoYearTbl [data-aoyrow]')).length === 12 && /Q2 program report/.test(await txt(page, '#aoYearTbl')));
ok('the five areas of compliance', /FPCS/.test(await txt(page, '#aoComply')) && /SICMS/.test(await txt(page, '#aoComply')));
if (process.env.AO_SHOTS) await page.screenshot({ path: process.env.AO_SHOTS + '/ao-2-year.png', fullPage: true });
await page.click('[data-aotab="reports"]');
await page.waitForSelector('#govProgs');
ok('reports open on this quarter (Q4 2026)', /Q4 2026/.test(await txt(page, '#govRange')));
ok('four programs, each with its goal', (await page.$$('[data-govsec]')).length === 4 && /250/.test(await txt(page, '[data-govgoal="svi"]')) && /500/.test(await txt(page, '[data-govgoal="ydc"]')));
ok('SVI shows the team and the budget typed earlier', /Grace Team/.test(await page.innerHTML('#govSec_svi')) && (await page.inputValue('[data-govf="svi|budget"]')) === '1250.50');
await page.fill('[data-govf="ylt|challenges"]', 'Students not finishing the term.');
await page.click('#govRange');
await page.waitForFunction(() => S.gov.data.notes.ylt.challenges);
ok('typing challenges saves on leaving the box', mem['govReport:siemreap'].notes['2026-10-01_2026-12-31'].ylt.challenges === 'Students not finishing the term.');
/* the campus's own figures, typed from its report (Dec 2026, Andrew — Poipet's report into the recap) */
await page.click('#govNums_yap summary');
await page.fill('[data-govf="yap|n:students"]', '16');
await page.click('#govRange');
await page.waitForFunction(() => S.gov.data.notes.yap.nums && S.gov.data.notes.yap.nums.students === 16);
ok('📋 From the campus’s own report: a figure typed saves as a number for the period', mem['govReport:siemreap'].notes['2026-10-01_2026-12-31'].yap.nums.students === 16);
await page.click('[data-govper="y"]');
await page.waitForFunction(() => S.gov.data && S.gov.data.from === '2026-01-01');
ok('the year’s (annual) report', /Year 2026/.test(await txt(page, '#govRange')) && /Hope Team/.test(await page.innerHTML('#govSec_svi')));
if (process.env.AO_SHOTS) await page.screenshot({ path: process.env.AO_SHOTS + '/ao-3-reports.png', fullPage: true });
await page.click('[data-aotab="docs"]');
await page.click('#aoDocAdd');
await page.fill('#aodName', 'YDC MOU 2025'); await page.selectOption('#aodProg', 'ydc'); await page.selectOption('#aodKind', 'mou');
await page.setInputFiles('#aodFile', { name: 'mou.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 mou') });
await page.click('#aodSave');
await page.waitForFunction(() => (S.ao.data.docs || []).some(d => d.name === 'YDC MOU 2025'));
ok('a document added with its file, under YDC', /YDC MOU 2025/.test(await txt(page, '#aoDocs')) && mem['adminDocs:siemreap'].docs.some(d => d.prog === 'ydc' && d.file));
if (process.env.AO_SHOTS) await page.screenshot({ path: process.env.AO_SHOTS + '/ao-5-documents.png', fullPage: true });
await page.click('[data-aodprog="svi"]');
ok('filter by program', !/YDC MOU/.test(await txt(page, '#aoBody')));
await page.click('[data-aotab="letters"]');
ok('letters: four programs, three steps each', (await page.$$('[data-aolet]')).length === 4 && (await page.$$('[data-aostep]')).length === 12);
await page.fill('[data-aolf="ydc|moeys|date"]', '2025-05-01'); await page.dispatchEvent('[data-aolf="ydc|moeys|date"]', 'change');
await page.waitForFunction(() => S.ao.data.letters.ydc.moeys && S.ao.data.letters.ydc.moeys.date === '2025-05-01');
ok('a letter’s date saved', mem['govReport:siemreap'].letters.ydc.moeys.date === '2025-05-01');
ok('the YDC MOU shows under its program', /YDC MOU 2025/.test(await txt(page, '[data-aolet="ydc"]')));
ok('the MOU is listed among the agreements', /YDC MOU 2025/.test(await txt(page, '#aoAgree')));
if (process.env.AO_SHOTS) await page.screenshot({ path: process.env.AO_SHOTS + '/ao-6-letters.png', fullPage: true });
await page.click('[data-aotab="staff"]');
await page.waitForSelector('#aosList');
ok('the Staff tab: everyone, with who is YAP', (await page.$$('[data-aosrow]')).length === 8 && /2/.test(await txt(page, '[data-aosgrp="yap"]')));
await page.click('[data-aosgrp="yap"]');
ok('tap YAP: only YAP', (await page.$$('[data-aosrow]')).length === 2);
await page.click('[data-aosgrp="yap"]');
ok('a phone and a contract on the row', /012 345 678/.test(await txt(page, '[data-aosrow="st_y1"]')) && /Contract to/.test(await txt(page, '[data-aosrow="st_y1"]')));
ok('staff on each program, against the limits', /1 \/ 12/.test(await txt(page, '[data-aospj="svi"]')), await txt(page, '[data-aospj="svi"]'));
ok('needs attention: no contract, no work permit', !!(await page.$('#aosAtt')));
await page.click('[data-aosopen="st_dts"]');
await page.fill('#aosPass', 'N9876543'); await page.fill('#aosPermit', '2027-08-01');
await page.click('#aosSave');
await page.waitForFunction(() => !S.aos.open && S.aos.data.people.find(p => p.id === 'st_dts').rec.passport === 'N9876543');
ok('a person’s government record saved from the page', mem['adminStaff:siemreap'].people.st_dts.permit === '2027-08-01' && /Work permit to/.test(await txt(page, '[data-aosrow="st_dts"]')));
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#aosCsv')]);
const csv = fs.readFileSync(await dl.path(), 'utf8');
ok('the staff list downloads (the government’s fields)', /Full name,Nationality,Passport or ID number/.test(csv) && /N9876543/.test(csv) && csv.split('\n').length === 9);
if (process.env.AO_SHOTS) await page.screenshot({ path: process.env.AO_SHOTS + '/ao-staff.png', fullPage: true });
await page.fill('#aosFind', 'yap');
ok('find someone', (await page.$$eval('[data-aosrow]', r => r.filter(x => x.style.display !== 'none').length)) === 2);
await page.click('[data-aotab="invite"]');
await page.waitForSelector('#aoiList');
ok('Invitations: the team, its flag for India, the stamped copy sent', /YWAM Shiloh/.test(await txt(page, '#aoiList')) && /India/.test(await txt(page, '#aoiList')) && /Stamped letter sent/.test(await txt(page, '#aoiList')));
await page.click('[data-aoiteam="tm1"]');
await page.waitForSelector('#aoiEd');
ok('the editor: the check-before-flights note and every person', !!(await page.$('#aoiHard')) && (await page.$$('[data-aoip]')).length === 3);
ok('the letter drawn with names, passport numbers and dates', /Z1234567/.test(await txt(page, '#aoiLetter')) && /11 January 2027 to 28 January 2027/.test(await txt(page, '#aoiLetter')) && /ordinary visa/.test(await txt(page, '#aoiLetter')), (await txt(page, '#aoiLetter')).slice(0, 200));
await page.fill('[data-aoipf="1|passport"]', 'X9988776');
ok('typing changes the letter at once', /X9988776/.test(await txt(page, '#aoiLetter')));
await page.click('#aoiSave');
await page.waitForFunction(() => !S.aoi.busy);
await page.waitForTimeout(300);
ok('saved', ((mem.candidates.find(c => c.id === 'tm1').portal.invLetter.people || {}).m1 || {}).passport === 'X9988776');
if (process.env.AO_SHOTS) await page.screenshot({ path: process.env.AO_SHOTS + '/ao-invite.png', fullPage: true });
await page.click('#aoiBack');
await page.click('[data-aotab="docs"]');
await page.click('#aoWhere summary');
ok('documents: what goes where', /Registration & tax/.test(await page.innerText('#aoWhere')));
await page.click('[data-aotab="letters"]');
ok('letters: the agreements card', !!(await page.$('#aoAgree')));
await ctx.close();

({ ctx, page } = await open('cal'));
await page.click('#menuBtn'); await page.waitForTimeout(300);
ok('☰ → Admin office for Campus Leadership', !!(await page.$('[data-menu-item="adminoffice"]')));
await page.$eval('[data-menu-item="adminoffice"]', b => b.click());
await page.waitForSelector('#aoPage #aoDue');
ok('it opens as its own page', await page.evaluate(() => S.view === 'adminoffice'));
await ctx.close();
({ ctx, page } = await open('kim'));
await page.click('#menuBtn'); await page.waitForTimeout(300);
ok('an ordinary staff member has no Admin office in ☰', !(await page.$('[data-menu-item="adminoffice"]')));
await page.evaluate(() => { S.view = 'adminoffice'; render(); });
ok('… and the page doesn’t open for them', !(await page.$('#aoPage')));
await ctx.close();
({ ctx, page } = await open('vichet', { small: true, km: true }));
await page.evaluate(() => { S.view = 'adminoffice'; render(); });
await page.waitForSelector('#aoDue');
ok('in Khmer', /ការិយាល័យរដ្ឋបាល/.test(await txt(page, '.aoHead') + await txt(page, '.pgTop')));
ok('fits a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= 322), await page.evaluate(() => document.documentElement.scrollWidth));
await page.click('[data-aotab="reports"]'); await page.waitForSelector('#govProgs');
ok('the reports fit a 320px phone too', await page.evaluate(() => document.documentElement.scrollWidth <= 322), await page.evaluate(() => document.documentElement.scrollWidth));
if (process.env.AO_SHOTS) await page.screenshot({ path: process.env.AO_SHOTS + '/ao-reports-km.png', fullPage: true });
await ctx.close();
ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
