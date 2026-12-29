/* A team's head count includes its leaders (Dec 2026, Andrew: "check that for teams that are applying, the number of people on
   the team is including team leaders as well … for better clarity when booking beds").

   Against the real api.js: the application's question says "leaders included"; a team that said fewer than its leader,
   co-leaders and listed members count is counted as all of them in the Teams Database once it lists its people (and the men
   and women follow those listed); SR Hospitality's request carries what the application said, how many lead it and who is
   listed, so the page can say which number the beds follow; a team that has said nothing yet still reads "not in yet". */
import { REPO, tmpDir } from './env.mjs';
import { weekYearOf } from './clock.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('team-count');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const forms = (await import(TMP + '/portal-forms-default.js')).default;
const mem = blobs.__mem;
const H = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');

const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
mem.staff = [
  { id: 'st_h', name: 'Hana Host', username: 'hana', campus: 'siemreap', dept: 'Skills Training', ministry: 'Hospitality', active: true, pinSalt: 'st_h', pinHash: H('1234', 'st_h') },
  { id: 'ap_1', kind: 'applicant', name: 'Lena Leader', username: 'lena', email: 'lena@example.org', campus: 'siemreap', active: true,
    applicant: { type: 'team', school: '', candidateId: 'cand_1' }, pinSalt: 'ap_1', pinHash: H('2468', 'ap_1') },
  { id: 'ap_2', kind: 'applicant', name: 'Nia New', username: 'nia', email: 'nia@example.org', campus: 'siemreap', active: true,
    applicant: { type: 'team', school: '', candidateId: 'cand_2' }, pinSalt: 'ap_2', pinHash: H('2468', 'ap_2') }
];
const ANS = { teamName: 'Harbour Church', location: 'Ohio, USA', leaderName: 'Lena Leader', coLeaders: [{ name: 'Tom Co' }, { name: 'Sue Co' }],
  size: 6, males: 2, females: 4, itinerary: [{ base: true, place: 'Siem Reap', from: day(20), to: day(30) }] };
mem.candidates = [
  { id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Harbour Church', staffId: 'ap_1', stage: 'docs', portal: { submittedAt: '2026-09-01T00:00:00Z', form: { answers: ANS } } },
  { id: 'cand_2', type: 'team', campus: 'siemreap', name: 'New Team', staffId: 'ap_2', stage: 'new', portal: { draft: { teamName: 'New Team', leaderName: 'Nia New', itinerary: [{ base: true, place: 'Siem Reap', from: day(40), to: day(45) }] } } }
];

async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}

console.log('=== the question ===');
const team = forms.team || forms.forms && forms.forms.team;
const qs = [].concat(...(team.sections || []).map(s => s.questions || []));
const qSize = qs.find(q => q.id === 'size'), qM = qs.find(q => q.id === 'males'), qF = qs.find(q => q.id === 'females');
ok('“How many people in total” says the leaders are included, in English and Khmer', /leaders included/.test(qSize.label.en) && /អ្នកដឹកនាំ/.test(qSize.label.km) && /co-leaders/.test(qSize.help.en));
ok('… and so do the men and women', /leaders included/.test(qM.label.en) && /leaders included/.test(qF.label.en));

console.log('\n=== the Teams Database counts the leaders ===');
/* the team lists its members — six people besides the leader and two co-leaders: nine in all, though it said six */
const MEMBERS = [['Ann', 'f'], ['Ben', 'm'], ['Cat', 'f'], ['Dan', 'm'], ['Eve', 'f'], ['Fay', 'f']].map(([n, s], i) => ({ id: 'm' + i, name: n + ' Member', sex: s }));
let r = await call('portalSaveTeamMembers', ['lena', '2468', MEMBERS]);
ok('the team saves its members', r && r.ok === true, JSON.stringify(r).slice(0, 200));
const trip = (mem.teamTrips || []).find(t => t.candidateId === 'cand_1');
ok('the team is counted as the leader, two co-leaders and six members: 9, not the 6 it said', trip && trip.size === 9, trip && trip.size);
ok('… the men and women never fewer than those listed (2 men, 4 women listed)', trip && trip.males === 2 && trip.females === 4, trip && [trip.males, trip.females].join());
/* a team whose total already counts everyone is left as it said */
mem.candidates[0].portal.form.answers = Object.assign({}, ANS, { size: 12, males: 5, females: 7 });
r = await call('portalSaveTeamMembers', ['lena', '2468', MEMBERS]);
const trip2 = (mem.teamTrips || []).find(t => t.candidateId === 'cand_1');
ok('a total that already covers everyone stays as it is', trip2 && trip2.size === 12 && trip2.males === 5 && trip2.females === 7, trip2 && [trip2.size, trip2.males, trip2.females].join());
mem.candidates[0].portal.form.answers = ANS;
await call('portalSaveTeamMembers', ['lena', '2468', MEMBERS]);

console.log('\n=== SR Hospitality’s request says where the number comes from ===');
r = await call('getHospitality', ['hana', '1234', 'siemreap']);
const q = r && r.ok && (r.requests || []).find(x => x.candidateId === 'cand_1');
ok('the request has the team, with its size counting everyone', q && q.size === 9, q && q.size);
ok('… what the application said in total', q && q.said === 6);
ok('… how many lead it (the leader and two co-leaders)', q && q.leaders === 3);
ok('… and the names listed', q && q.people.length === 9);
/* a slip in the form: "-4" as the total (Dec 2026, YWAM Santa Cruz) is nothing said — never "their application says -4" */
mem.candidates[0].portal.form.answers = Object.assign({}, ANS, { size: '-4' });
{ const rr = await call('getHospitality', ['hana', '1234', 'siemreap']);
  const qq = rr && rr.ok && (rr.requests || []).find(x => x.candidateId === 'cand_1');
  ok('a total below 1 in the application is not passed on as what it said', qq && qq.said === null && qq.size === 9, qq && [qq.said, qq.size].join()); }
mem.candidates[0].portal.form.answers = ANS;
const q2 = r && r.ok && (r.requests || []).find(x => x.candidateId === 'cand_2');
ok('a team that has said nothing yet is not given a made-up number', !q2 || !q2.size, q2 && q2.size);

console.log('\n=== dates and team size, changed in one place (both ends) ===');
mem.staff.push({ id: 'st_p', name: 'Pia Portal', username: 'pia', campus: 'siemreap', dept: 'Community Service', ministry: 'Outreach Teams', active: true, portalStaff: true, pinSalt: 'st_p', pinHash: H('1234', 'st_p') });
const ansOf = () => mem.candidates[0].portal.form.answers;
const tripOf = () => (mem.teamTrips || []).find(t => t.candidateId === 'cand_1');
r = await call('portalTeamQuick', ['lena', '2468', { from: day(25), to: day(22) }]);
ok('the team: a leaving day before the arriving day is refused', r && r.ok === false && r.err === 'bad_dates');
r = await call('portalTeamQuick', ['lena', '2468', { size: 0 }]);
ok('… and a team of nobody', r && r.ok === false && r.err === 'bad_number');
r = await call('portalTeamQuick', ['lena', '2468', { from: day(22), to: day(33), size: 11, males: 4, females: 7 }]);
ok('the team changes its dates and head count from its dashboard', r && r.ok === true && r.application && r.application.quick && r.application.quick.side === 'team', JSON.stringify(r && r.err));
const base = (ansOf().itinerary || []).find(x => x.base);
ok('… the application’s answers follow (the base’s days, the numbers), other places untouched', base && base.from === day(22) && base.to === day(33) && ansOf().size === 11 && ansOf().males === 4 && ansOf().teamName === 'Harbour Church');
ok('… and so does the Teams Database', tripOf().from === day(22) && tripOf().to === day(33) && tripOf().size === 11);
ok('… the change is in the record’s log', /Changed their dates/.test(mem.candidates[0].log.slice(-1)[0].text) && /size 6 → 11/.test(mem.candidates[0].log.slice(-1)[0].text), mem.candidates[0].log.slice(-1)[0].text);
r = await call('portalStaffTeamQuick', ['lena', '2468', 'cand_1', { size: 40 }]);
ok('the team cannot use the staff door', r && r.ok === false);
r = await call('portalStaffTeamQuick', ['pia', '1234', 'cand_1', { to: day(35), couples: 1 }]);
ok('staff change it on the record: only what they changed moves', r && r.ok === true && ansOf().itinerary.find(x => x.base).from === day(22) && ansOf().itinerary.find(x => x.base).to === day(35) && ansOf().couples === 1 && ansOf().size === 11);
ok('… marked as staff’s change, by name', mem.candidates[0].portal.quick.side === 'staff' && mem.candidates[0].portal.quick.byName === 'Pia Portal');
ok('… the Teams Database follows', tripOf().to === day(35) && tripOf().couples === 1);
r = await call('portalTeamQuick', ['lena', '2468', { size: 11 }]);
ok('saving nothing new changes nothing', r && r.ok === true && mem.candidates[0].portal.quick.side === 'staff');
/* the Teams Database is the other end: a change there goes back into the application */
const t = Object.assign({}, tripOf(), { from: day(23), to: day(36), size: 12, males: 5 });
r = await call('saveTeamTrip', ['pia', '1234', t]);
ok('a change in the Teams Database is saved', r && r.ok === true, JSON.stringify(r && r.err));
ok('… and written back into the team’s application, so the two ends agree', ansOf().itinerary.find(x => x.base).from === day(23) && ansOf().itinerary.find(x => x.base).to === day(36) && ansOf().size === 12 && ansOf().males === 5);
ok('… the team sees it was staff', mem.candidates[0].portal.quick.side === 'staff');
r = await call('portalTeamQuick', ['lena', '2468', { couples: 2 }]);
ok('… and a later change by the team keeps those dates (no going back)', tripOf().from === day(23) && tripOf().to === day(36) && tripOf().size === 12);

console.log('\n=== the team’s numbers, week by week, on its own dates ===');
mem.candidates[0].stage = 'arrived';
await call('portalStaffTeamQuick', ['pia', '1234', 'cand_1', { from: day(-10), to: day(5) }]);   // here now: three weeks, the last one still to come
const M = 'People Served';
r = await call('portalSaveTeamNumbers', ['lena', '2468', { [M]: 40 }, { male: 10, female: 12 }]);
ok('(a total typed the old way first)', r && r.ok === true && tripOf().metrics[M] === 40);
r = await call('portalBoot', ['lena', '2468']);
ok('the team’s weeks follow its dates: week 1 starts the day it arrived', r.application.trip && r.application.trip.from === day(-10) && r.application.trip.to === day(5));
r = await call('portalSaveTeamWeek', ['lena', '2468', 3, { [M]: 5 }, {}]);
ok('a week that hasn’t started can’t be filled in by the team', r && r.ok === false && r.err === 'not_yet');
r = await call('portalSaveTeamWeek', ['lena', '2468', 9, { [M]: 5 }, {}]);
ok('nor a week outside its stay', r && r.ok === false && r.err === 'bad_week');
r = await call('portalSaveTeamWeek', ['lena', '2468', 1, { [M]: 30, 'Salvations': 2 }, { male: 6, female: 9 }]);
ok('the team saves week 1', r && r.ok === true && r.application.trip.weeks && r.application.trip.weeks['1'].metrics[M] === 30);
ok('… the total typed before is kept as an earlier total, and counted', tripOf().weeks['0'] && tripOf().weeks['0'].metrics[M] === 40 && tripOf().metrics[M] === 70 && tripOf().metrics['Salvations'] === 2);
ok('… men and women reached add up too', tripOf().reached.male === 16 && tripOf().reached.female === 21);
r = await call('portalSaveTeamWeek', ['lena', '2468', 2, { [M]: 25 }, {}]);
ok('week 2 adds to the visit', tripOf().metrics[M] === 95);
r = await call('portalSaveTeamWeek', ['lena', '2468', 2, { [M]: 20 }, {}]);
ok('changing a week changes it, not adds again', tripOf().metrics[M] === 90);
r = await call('portalStaffSaveTeamWeek', ['pia', '1234', 'cand_1', 3, { [M]: 7 }, {}]);
ok('staff can fill in any week, even one still to come', r && r.ok === true && tripOf().weeks['3'].metrics[M] === 7 && r.candidate.teamTrip.weeks['3']);
r = await call('portalStaffSaveTeamWeek', ['pia', '1234', 'cand_1', 3, {}, {}]);
ok('an emptied week is taken away', !tripOf().weeks['3'] && tripOf().metrics[M] === 90);
/* the Teams Database: totals are the weeks' sum, whatever is typed there */
r = await call('saveTeamTrip', ['pia', '1234', Object.assign({}, tripOf(), { metrics: { [M]: 999 } })]);
ok('a total typed in the Teams Database can’t disagree with the weeks', r && r.ok === true && tripOf().metrics[M] === 90 && tripOf().weeks['1']);
await call('portalStaffTeamQuick', ['pia', '1234', 'cand_1', { from: day(-9) }]);
ok('new dates keep each week’s numbers (week 1 stays week 1)', tripOf().weeks['1'].metrics[M] === 30 && tripOf().metrics[M] === 90);
r = await call('getTeamTrips', ['pia', '1234', 'siemreap']);
ok('the Teams Database reads the visit’s total (what the dashboards count)', r.trips.find(t => t.candidateId === 'cand_1').metrics[M] === 90);

console.log('\n=== fewer boxes (Dec 2026): kids as boys + girls, hours worked out, men / women kept when not sent ===');
r = await call('portalSaveTeamWeek', ['lena', '2468', 2, { [M]: 20, 'Boys Reached': 12, 'Girls Reached': 15 }, null]);
ok('boys and girls add up to Total Kids for the week', r && r.ok === true && tripOf().weeks['2'].metrics['Total Kids'] === 27, JSON.stringify(tripOf().weeks['2']));
ok('… and for the visit', tripOf().metrics['Total Kids'] === 27 && tripOf().metrics['Boys Reached'] === 12 && tripOf().metrics['Girls Reached'] === 15);
r = await call('portalSaveTeamWeek', ['lena', '2468', 1, { [M]: 30, 'Salvations': 2 }, null]);
ok('a week saved without men / women reached keeps what it had', tripOf().weeks['1'].reached.male === 6 && tripOf().weeks['1'].reached.female === 9);
r = await call('getData', ['', weekYearOf(new Date(day(5) + 'T12:00:00Z'))]);   // the week year the team leaves in: in late December that is next year's week 1
const sr = ((r && r.entries) || {}).siemreap || {}, wk = k => Object.values(sr['Community Service|Outreach Teams|' + k] || {});
ok('Community Service Hours is worked out: 30 a week each for the nights with us (14 nights → 60)', wk('Community Service Hours').includes(60), JSON.stringify(wk('Community Service Hours')));
ok('the dashboards read the kids’ total', wk('Total Kids').includes(27), JSON.stringify(wk('Total Kids')));

console.log('\n=== “View as applicant” shows staff what the team sees ===');
r = await call('portalViewAs', ['pia', '1234', { candidateId: 'cand_1' }]);
ok('the record’s preview carries the weekly schedules, as the team’s own page does', r && r.ok === true && r.schedules && r.schedules.here === true && 'kitchen' in r.schedules, JSON.stringify(r && r.schedules).slice(0, 120));
ok('… and its dates and weekly numbers', r.application.trip && r.application.trip.weeks && r.application.trip.weeks['1']);
const own = await call('portalBoot', ['lena', '2468']);
ok('… the same as the team’s own', JSON.stringify(own.schedules) === JSON.stringify(r.schedules));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
