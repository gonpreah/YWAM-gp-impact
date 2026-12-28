/* Weekly schedules — the cooking schedule (Culinary) and the morning chores
   (Hospitality), against the real api.js.

   Who makes them (the ministry that owns each — members, leaders, its
   overseer — and admins; nobody else); a week is a Sunday; a new week starts
   from the template (rows, no names) and after that from the latest week
   before it, names and all; a saved week is cleaned to its kind's shape;
   drafts stay hidden from everyone else until published; names typed in by
   hand come back as suggestions; the names on offer: campus staff, other
   staff, every member of a team whose dates cover the week, guests booked
   in SR Hospitality; My Home's call carries this week and next; a team sees
   the schedules in the portal only once it has arrived, and keeps its
   member list there. Every name here is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('duty');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
fs.copyFileSync(REPO + '/netlify/functions/api.js', TMP + '/api.js');
fs.writeFileSync(TMP + '/team-seed.js', 'export default [];');
fs.copyFileSync(REPO + '/netlify/functions/portal-forms-default.js', TMP + '/portal-forms-default.js');
fs.copyFileSync(REPO + '/netlify/functions/legal-docs-default.js', TMP + '/legal-docs-default.js');  // the legal forms teams sign
fs.copyFileSync(REPO + '/netlify/functions/legal-pdf.js', TMP + '/legal-pdf.js');  // and the signed-PDF builder
fs.copyFileSync(REPO + '/netlify/functions/library-audio-lib.js', TMP + '/library-audio-lib.js');  // the Library audio index (api.js imports it)
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');

const st = (o) => ({ role: '', active: true, campus: 'siemreap', staffType: 'campus', ...o });
const PEOPLE = [
  st({ id: 'st_k', name: 'Kara Cook', username: 'kara', dept: 'Skills Training', ministry: 'Culinary' }),
  st({ id: 'st_h', name: 'Hana Host', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality' }),
  st({ id: 'st_a', name: 'Adam Admin', username: 'adam', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  st({ id: 'st_c', name: 'Cafe Kim', username: 'kim', dept: 'Community Service', ministry: 'Cafe', staffType: 'ministry' }),
  st({ id: 'st_s1', name: 'Sam One', username: 'sam1', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_s2', name: 'Sam Two', username: 'sam2', dept: 'Community Service', ministry: 'Cafe', staffType: 'yap' }),
  st({ id: 'st_off', name: 'Gone Away', username: 'gone', dept: 'Community Service', ministry: 'Cafe', active: false }),
  st({ id: 'st_pp', name: 'Poipet Pat', username: 'pat', campus: 'poipet', dept: 'Skills Training', ministry: 'Culinary' }),
  st({ id: 'st_app', name: 'Team Leader', username: 'lead', dept: '', ministry: '', kind: 'applicant', applicant: { type: 'team', school: '', candidateId: 'cd_t' } }),
];
mem.staff = PEOPLE.map(s => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) }));

async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
// Sundays, the way the app keys weeks (Cambodia time)
const sunday = (n) => { const d = new Date(Date.now() + 7 * 3600000); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - d.getUTCDay() + 7 * n); return d.toISOString().slice(0, 10); };
const W0 = sunday(0), W1 = sunday(1), W2 = sunday(2);
const K = ['kara', '1234'];
function addD(iso, n) { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

console.log('=== who makes them ===');
let r = await call('getDuty', [...K, 'kitchen', W0]);
ok('the Culinary team opens the cooking schedule to edit', r.ok && r.canEdit === true && r.isNew === true && r.sched.layout === 'grid', JSON.stringify(r).slice(0, 120));
ok('a new week starts from the template: its rows, and no names', r.sched.rows.length === 7 && r.sched.rows[0].label === 'Breakfast 7:30' && Object.keys(r.sched.cells).length === 0 && r.sched.days.join() === 'sun,mon,tue,wed,thu,fri');
ok('Pray – Announcements is one cell for the week, and Sunday has no breakfast', r.sched.rows.find(x => x.id === 'pr').span === true && r.sched.rows[0].off.includes('sun'));
ok('Culinary can’t edit the morning chores', (await call('getDuty', [...K, 'chores', W0])).canEdit === false);
r = await call('getDuty', ['hana', '1234', 'chores', W0]);
ok('Hospitality opens the morning chores: sections of places, no names', r.ok && r.canEdit && r.sched.layout === 'list' && r.sched.sections.length === 2 && r.sched.sections[1].title === 'Family house' && r.sched.sections.every(s => s.rows.every(x => x.people.length === 0)));
ok('an admin can edit both', (await call('getDuty', ['adam', '1234', 'kitchen', W0])).canEdit && (await call('getDuty', ['adam', '1234', 'chores', W0])).canEdit);
r = await call('getDuty', ['kim', '1234', 'kitchen', W0]);
ok('anyone else only reads, and an unpublished week is nothing', r.ok && r.canEdit === false && r.sched === null && !r.people);
ok('saving needs the ministry', (await call('saveDuty', ['kim', '1234', 'kitchen', W0, {}, 'publish'])).err === 'not_authorized');
ok('a week is a Sunday', (await call('getDuty', [...K, 'kitchen', addD(W0, 1)])).err === 'bad_week');
ok('an unknown kind is refused', (await call('getDuty', [...K, 'laundry', W0])).err === 'bad_kind');
ok('a wrong PIN gets nothing', (await call('getDuty', ['kara', '0000', 'kitchen', W0])).ok === false);

console.log('=== names on offer ===');
mem.teamTrips = [
  { id: 'ta_cd_t', candidateId: 'cd_t', campus: 'siemreap', name: 'Example Church', from: W0, to: addD(W0, 10), size: 4, status: 'active', metrics: {} },
  { id: 'tt_later', campus: 'siemreap', name: 'Later Team', from: addD(W0, 30), to: addD(W0, 40), status: 'active', metrics: {} },
];
mem.candidates = [{ id: 'cd_t', type: 'team', campus: 'siemreap', name: 'Team Leader', stage: 'docs', staffId: 'st_app',
  portal: { submittedAt: '2026-01-01', form: { answers: { teamName: 'Example Church', leaderName: 'Lee Leader', coLeaders: [{ name: 'Co Leader' }] } }, docs: [], members: [{ name: 'Member One', sex: 'f' }],
    /* its published outreach schedule, as the team sees it: a visit on day 2, an all-day one over days 4–5, the base's own rhythm (left out), one the week before */
    outreach: { at: '2026-01-02', visits: [{ date: addD(W0, 2), from: '17:00', to: '20:00', ministry: 'Community Night', group: 'Blue', who: ['Member One'] }, { date: addD(W0, 4), end: addD(W0, 5), allDay: true, ministry: 'Kampot trip' },
      { date: addD(W0, 1), from: '07:30', to: '08:00', ministry: 'Breakfast', base: true }, { date: addD(W0, -3), from: '09:00', to: '10:00', ministry: 'Too early' }] } } }];
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [
  { id: 'k1', category: 'speaker', name: 'Pastor Example', from: addD(W0, 2), to: addD(W0, 4), count: 1, bedIds: [] },
  { id: 'k2', category: 'guest', name: 'Long Gone', from: addD(W0, -20), to: addD(W0, -10), count: 1, bedIds: [] },
  { id: 'k3', category: 'team', name: 'Example Church', from: W0, to: addD(W0, 10), count: 4, bedIds: [] },
  { id: 'k4', category: 'student', name: 'DTS Example', from: addD(W0, -30), to: addD(W0, 60), count: 3, bedIds: ['b1', 'b2', 'b3'], bedNames: { b1: 'Stu One', b2: 'Stu Two' } },
  { id: 'k9', category: 'student', name: 'School Two', from: addD(W0, -3), to: addD(W0, 30), count: 2, bedIds: [], people: [{ name: 'Pia Listed', sex: 'f' }, { name: 'Stu One', sex: 'm' }] },
  { id: 'k5', category: 'student', name: 'Solo Student', from: addD(W0, -5), to: '', permanent: true, count: 1, bedIds: [] },
  { id: 'k6', category: 'staff', name: 'Kara Staff-Bed', from: addD(W0, -100), to: '', permanent: true, count: 1, bedIds: ['b9'] },
  { id: 'k7', category: 'team', name: 'Walk-in Team', from: W0, to: addD(W0, 5), count: 2, bedIds: ['b4', 'b5'], bedNames: { b4: 'Wally One', b5: 'Wanda Two' } },
  { id: 'k8', category: 'team', name: 'Example Church', from: W0, to: addD(W0, 10), count: 2, tripId: 'ta_cd_t', bedIds: ['b6'], bedNames: { b6: 'Extra Person' } },
] };
r = await call('getDuty', [...K, 'kitchen', W0]);
const g = Object.fromEntries(r.people.map(x => [x.id, x]));
ok('campus staff and YAP come first, as one group, by full name', r.people[0].id === 'campus' && r.people[0].label === 'Campus staff & YAP' && g.campus.names.includes('Kara Cook') && g.campus.names.includes('Sam One') && g.campus.names.includes('Sam Two') && !g.campus.names.includes('Gone Away'), g.campus.names.join());
ok('ministry staff in their own group; nobody from another campus, no applicants', g.staff && g.staff.names.join() === 'Cafe Kim' && !JSON.stringify(r.people).includes('Poipet') && !g.campus.names.includes('Team Leader'));
ok('a team here that week brings its leader, co-leaders and members', g.team_ta_cd_t && g.team_ta_cd_t.label === 'Example Church' && g.team_ta_cd_t.names.slice(0, 3).join() === 'Lee Leader,Co Leader,Member One', JSON.stringify(g.team_ta_cd_t));
ok('a team that comes later does not', !g.team_tt_later);
{ const b = (g.team_ta_cd_t || {}).busy || [];
  ok('… with when it is out on its outreach this week, by day: the visit, the all-day trip on both days', b.length === 3 && b.some(v => v.d === 2 && v.from === '17:00' && v.to === '20:00' && v.what === 'Community Night' && v.group === 'Blue') && b.filter(v => v.all && v.what === 'Kampot trip').map(v => v.d).join() === '4,5', JSON.stringify(b));
  ok('… a group’s visit carries the names of the group’s people (only they are out)', b.some(v => v.group === 'Blue' && v.who && v.who.join() === 'Member One') && b.filter(v => v.all).every(v => !v.who));
  ok('… never the base’s own weekly rhythm, nor a visit in another week', !b.some(v => v.what === 'Breakfast' || v.what === 'Too early'));
  ok('… and staff carry none', !g.campus.busy); }
ok('guests booked that week are on offer; ones who left, and team bookings, are not', g.guests && g.guests.names.join() === 'Pastor Example');
ok('students booked into SR Hospitality are on offer by the names in their beds or on the booking’s list (not the school’s booking name, no one twice), or the student’s own booking', g.students && g.students.label === 'Students' && g.students.names.join() === 'Stu One,Stu Two,Pia Listed,Solo Student', JSON.stringify(g.students));
ok('a staff bed adds nobody — staff come from the staff list', !JSON.stringify(r.people).includes('Staff-Bed'));
ok('names Hospitality typed in for a team join that team; a team with no portal list gets a group of its own', g.team_ta_cd_t.names.join() === 'Lee Leader,Co Leader,Member One,Extra Person' && g['hteam_k7'] && g['hteam_k7'].label === 'Walk-in Team' && g['hteam_k7'].names.join() === 'Wally One,Wanda Two', JSON.stringify([g.team_ta_cd_t, g.hteam_k7]));

ok('each team’s people carry a few letters for the team, for the schedule (staff and guests none)', r.tags['Lee Leader'] === 'EC' && r.tags['Member One'] === 'EC' && r.tags['Wally One'] === 'WT' && r.teams.EC === 'Example Church' && r.teams.WT === 'Walk-in Team' && !r.tags['Kara Cook'] && !r.tags['Pastor Example'], JSON.stringify([r.tags, r.teams]));
console.log('=== making a week ===');
const sched = r.sched;
sched.cells['bf|mon'] = ['Kara', 'Sam O.', 'Kara', '  '];
sched.cells['pr|all'] = ['Hana'];
sched.cells['bf|sun'] = ['Nobody'];           // Sunday breakfast is off
sched.cells['ghost|mon'] = ['Nobody'];        // no such row
sched.cells['di|tue'] = ['Visiting Cook'];    // typed in by hand
sched.cells['di|wed'] = ['Lee Leader'];       // on a team
r = await call('saveDuty', [...K, 'kitchen', W0, sched, 'save']);
ok('saved as a draft, cleaned: repeats and blanks dropped, off days and unknown rows ignored', r.ok && r.sched.published === false && r.sched.cells['bf|mon'].join() === 'Kara,Sam O.' && !r.sched.cells['bf|sun'] && !r.sched.cells['ghost|mon'] && r.sched.cells['pr|all'].join() === 'Hana', JSON.stringify(r.sched.cells));
ok('a name typed in by hand is offered again', r.people.find(x => x.id === 'extras') && r.people.find(x => x.id === 'extras').names.includes('Visiting Cook'));
ok('a draft is not seen by anyone else', (await call('getDuty', ['kim', '1234', 'kitchen', W0])).sched === null && (await call('getMySchedules', ['kim', '1234', W0])).now.kitchen === null);
r = await call('saveDuty', [...K, 'kitchen', W0, r.sched, 'publish']);
ok('published', r.ok && r.sched.published === true && !!r.sched.publishedAt);
ok('… it keeps which team the names on it are with — only those on it', r.sched.tags && r.sched.tags['Lee Leader'] === 'EC' && r.sched.teams.EC === 'Example Church' && !r.sched.tags['Member One'] && !r.sched.teams.WT, JSON.stringify([r.sched.tags, r.sched.teams]));
ok('… so everyone reading it sees the team too', (await call('getDuty', ['kim', '1234', 'kitchen', W0])).sched.tags['Lee Leader'] === 'EC' && (await call('getMySchedules', ['kim', '1234', W0])).now.kitchen.teams.EC === 'Example Church');
const pubAt = r.sched.publishedAt;
r = await call('getMySchedules', ['kim', '1234', W0]);
ok('everyone on the campus sees this week’s on My Home', r.ok && r.now.kitchen && r.now.kitchen.cells['bf|mon'].join() === 'Kara,Sam O.' && r.now.chores === null && r.canEdit.kitchen === false && r.nextWeek === W1);
ok('… and the ministry is told it may edit it', (await call('getMySchedules', [...K, W0])).canEdit.kitchen === true);
ok('Poipet sees none of Siem Reap’s', (await call('getMySchedules', ['pat', '1234', W0])).now.kitchen === null);
r = await call('getMyBoot', ['kim', '1234']);
ok('the boot brings this week’s schedules along, so My Home’s card is drawn with its line', r.ok && r.schedules && r.schedules.week === W0 && r.schedules.now.kitchen && r.schedules.now.kitchen.cells['bf|mon'].join() === 'Kara,Sam O.');
r = await call('getDuty', [...K, 'kitchen', W0]);
r.sched.cells['bf|tue'] = ['Kara'];
r = await call('saveDuty', [...K, 'kitchen', W0, r.sched, 'save']);
ok('a later save keeps it published, and when it first went out', r.sched.published === true && r.sched.publishedAt === pubAt && r.sched.cells['bf|tue'].join() === 'Kara');
r = await call('getDuty', [...K, 'kitchen', W1]);
ok('next week starts as a copy of this one, names and all, as a draft', r.isNew && r.from === W0 && r.sched.published === false && r.sched.cells['bf|mon'].join() === 'Kara,Sam O.');
r.sched.rows.push({ label: 'Snack 3:00', km: '', time: '', off: [] });
r.sched.rows[0].label = '';                         // a row without a name goes
r = await call('saveDuty', [...K, 'kitchen', W1, r.sched, 'publish']);
ok('its rows can change: one added, one with no name dropped', r.ok && r.sched.rows.length === 7 && r.sched.rows.some(x => x.label === 'Snack 3:00') && r.sched.rows.every(x => x.id));
ok('… without touching last week’s', (await call('getDuty', [...K, 'kitchen', W0])).sched.rows[0].label === 'Breakfast 7:30');
r = await call('getMySchedules', ['kim', '1234', W0]);
ok('My Home also carries next week, once it is out', r.next.kitchen && r.next.kitchen.week === W1);
r = await call('saveDuty', [...K, 'kitchen', W1, (await call('getDuty', [...K, 'kitchen', W1])).sched, 'unpublish']);
ok('it can be taken down again', r.sched.published === false && (await call('getMySchedules', ['kim', '1234', W0])).next.kitchen === null);

console.log('=== the morning chores ===');
r = await call('getDuty', ['hana', '1234', 'chores', W0]);
r.sched.sections[0].rows[0].people = ['Hana', 'Pastor Example'];
r.sched.sections[0].rows.push({ place: 'New place', duty: 'Something new', people: ['Kara'] });
r.sched.sections[0].rows.push({ place: '', duty: 'no place', people: [] });
r = await call('saveDuty', ['hana', '1234', 'chores', W0, r.sched, 'publish']);
const base = r.sched.sections[0];
ok('people are kept per place, a place can be added, one without a name goes', r.ok && base.rows[0].people.join() === 'Hana,Pastor Example' && base.rows.some(x => x.place === 'New place' && x.id) && !base.rows.some(x => x.duty === 'no place'));
ok('a week of chores is published for everyone', (await call('getMySchedules', ['kim', '1234', W0])).now.chores.sections[0].rows[0].people.includes('Hana'));

console.log('=== the team in the portal ===');
const tripT = mem.teamTrips.find(t => t.id === 'ta_cd_t'), tripDates = { from: tripT.from, to: tripT.to };
Object.assign(tripT, { from: addD(W0, 30), to: addD(W0, 40) });   // not here yet: their dates are next month
r = await call('portalSaveTeamMembers', ['lead', '1234', [{ name: '  Member  One ', sex: 'f' }, { name: '' }, 'Plain Name', { name: 'x'.repeat(200), sex: 'zz' }]]);
ok('the leader keeps the team’s member list: names cleaned, blanks dropped', r.ok && r.application.members.length === 3 && r.application.members[0].name === 'Member One' && r.application.members[1].name === 'Plain Name' && r.application.members[2].name.length === 80 && r.application.members[2].sex === '', JSON.stringify(r.application && r.application.members));
ok('before the team has arrived, the portal shows no schedules — only that they are not here yet', r.schedules && r.schedules.here === false && !r.schedules.kitchen && !r.schedules.chores, JSON.stringify(r.schedules));
Object.assign(mem.teamTrips.find(t => t.id === 'ta_cd_t'), tripDates);   // the store was written since (saving the members syncs the team): find it again
r = await call('portalBoot', ['lead', '1234']);
ok('a team whose dates in Cambodia take in this week sees them, even before it is marked arrived', r.schedules && r.schedules.here === true && !!r.schedules.kitchen);
mem.candidates[0].stage = 'arrived';
r = await call('portalBoot', ['lead', '1234']);
ok('once arrived, it shows this week’s published schedules', r.schedules && r.schedules.here === true && r.schedules.week === W0 && r.schedules.kitchen && r.schedules.kitchen.cells['bf|mon'] && r.schedules.chores);
ok('only portal team accounts keep a member list', (await call('portalSaveTeamMembers', ['kim', '1234', []])).ok === false);
r = await call('getDuty', [...K, 'kitchen', W0]);
ok('the new member list is on offer to the kitchen', r.people.find(x => x.id === 'team_ta_cd_t').names.includes('Plain Name'));

console.log('=== who is here, day by day; last week’s copy keeps only who is here (Nov 2026) ===');
{
  const W5 = sunday(5), W6 = sunday(6);
  mem.teamTrips = [
    { id: 'ta_cd_t', candidateId: 'cd_t', campus: 'siemreap', name: 'Example Church', from: addD(W5, -10), to: addD(W5, 3), status: 'active', size: 4, metrics: {} }];
  mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [
    { id: 'kg', category: 'guest', name: 'Two Nights', from: addD(W5, 1), to: addD(W5, 3), count: 1, bedIds: [] },
    { id: 'kv', category: 'volunteer', name: 'Vera Volunteer', from: addD(W5, -5), to: addD(W5, 40), count: 1, bedIds: [] }] };
  mem['dtsDb:siemreap'] = { schools: [{ id: 'sc1', year: 2027, name: 'January DTS', from: addD(W5, 5), to: addD(W5, 90) }] };
  mem.candidates.push({ id: 'cs1', type: 'student', school: 'dts', campus: 'siemreap', name: 'Dana Student', stage: 'accepted', portal: { submittedAt: addD(W5, -60), form: { answers: { gender: 'Female' } } }, dts: {} });
  mem.candidates.push({ id: 'cs2', type: 'student', school: 'dts', campus: 'siemreap', name: 'Eli Student', stage: 'accepted', portal: { submittedAt: addD(W5, -60), form: { answers: { gender: 'Male' } } }, dts: { arrive: addD(W5, 6) } });
  mem.candidates.push({ id: 'cs3', type: 'student', school: 'dts', campus: 'siemreap', name: 'Fay Applying', stage: 'applied', portal: { submittedAt: addD(W5, -60) } });
  let r2 = await call('getDuty', [...K, 'kitchen', W5]);
  const G = Object.fromEntries(r2.people.map(x => [x.id, x]));
  ok('a team leaving midweek (Wednesday): here Sun–Tue — the group and each of its people', G.team_ta_cd_t && G.team_ta_cd_t.kind === 'team' && JSON.stringify(G.team_ta_cd_t.days) === '[0,1,2]' && JSON.stringify(r2.here['Lee Leader']) === '[0,1,2]', JSON.stringify(G.team_ta_cd_t));
  ok('the school is a group: its accepted students in the weeks they are here — from the first day, or the day they arrive; nobody still applying', G.school_sc1 && G.school_sc1.kind === 'school' && G.school_sc1.label === 'January DTS 2027' && G.school_sc1.names.join() === 'Dana Student,Eli Student' && JSON.stringify(r2.here['Dana Student']) === '[5,6]' && JSON.stringify(r2.here['Eli Student']) === '[6]' && !JSON.stringify(r2.people).includes('Fay Applying'), JSON.stringify(G.school_sc1));
  ok('guests and volunteers each in their own group, with their days', G.guests && G.guests.label === 'Guests & speakers' && G.guests.names.join() === 'Two Nights' && JSON.stringify(r2.here['Two Nights']) === '[1,2]' && G.volunteers && G.volunteers.names.join() === 'Vera Volunteer' && !r2.here['Vera Volunteer']);
  ok('staff are there all week (no days), in the set order: staff first', r2.people[0].kind === 'staff' && !r2.here['Kara Cook']);
  const sc = r2.sched, cell = sc.rows.find(x => !x.span && !(x.off || []).includes('mon')).id + '|mon';   // an earlier test took the breakfast row off these weeks
  sc.cells[cell] = ['Lee Leader', 'Dana Student', 'Kara Cook'];
  r2 = await call('saveDuty', [...K, 'kitchen', W5, sc, 'save']);
  ok('saved with a team member, a student and a staff member', r2.ok && r2.sched.cells[cell].length === 3);
  const r3 = await call('getDuty', [...K, 'kitchen', W6]);
  ok('next week starts as a copy — without the team that left (and says who came off), keeping who is still here', r3.isNew && r3.from === W5 && r3.sched.cells[cell].join() === 'Dana Student,Kara Cook' && r3.removed.includes('Lee Leader') && !r3.removed.includes('Kara Cook'), JSON.stringify([r3.sched.cells[cell], r3.removed]));
}

console.log('=== the office and media room: their bathroom and the trash too ===');
{
  const WX = sunday(-3);
  const doc = mem['duty:siemreap'];
  doc.chores.weeks[WX] = { layout: 'list', title: 'Morning chores', km: '', notes: '', published: true, sections: [{ id: 's1', title: 'Base', km: '', rows: [
    { id: 'c05', place: 'Office room', km: '', duty: 'Sweep and mop inside and outside the room.', people: ['Kara'] },
    { id: 'c06', place: 'Media room', km: '', duty: 'Sweep and mop inside and outside the room.', people: [] },
    { id: 'c07', place: 'Office room', km: '', duty: 'Our own words.', people: [] }] }] };
  let q = await call('getDuty', ['hana', '1234', 'chores', WX]);
  const rows = q.sched.sections[0].rows;
  ok('a week made before says to clean the bathroom and take out the trash, for the office and the media room', rows[0].duty === 'Sweep and mop inside and outside the room. Clean the bathroom and take out the trash.' && rows[1].duty === rows[0].duty, JSON.stringify(rows.map(x => x.duty)));
  ok('… words Hospitality wrote themselves stay as they are', rows[2].duty === 'Our own words.');
  ok('… and so does anyone reading it', (await call('getDuty', ['kim', '1234', 'chores', WX])).sched.sections[0].rows[1].duty.indexOf('take out the trash') > -1);
}
console.log('=== the courtyard and the parking, two jobs ===');
{
  const doc = mem['duty:siemreap'], W0 = sunday(0), NX = sunday(1), old = { place: 'Courtyard and parking area', km: '', duty: 'Sweep and clean the road in front of the base, the eating area and the coffee shop.' };
  const wk = () => ({ layout: 'list', title: 'Morning chores', km: '', notes: '', published: true, sections: [{ id: 'base', title: 'Base', km: '', rows: [{ id: 'c17', place: 'Hallway 1', km: '', duty: '', people: [] }, { id: 'c18', ...old, people: ['Kara Cook', 'Hana', 'Kim', 'Dana Student'] }] },
    { id: 'house', title: 'Family house', km: '', rows: [{ id: 'h1', ...old, people: ['Kara Cook'] }] }] });
  Object.keys(doc.chores.weeks).filter(w => w >= W0).forEach(w => delete doc.chores.weeks[w]);
  doc.chores.weeks[W0] = wk();
  ok('the week people are working now stays as it was given out', (await call('getDuty', ['hana', '1234', 'chores', W0])).sched.sections[0].rows.length === 2);
  const n = (await call('getDuty', ['hana', '1234', 'chores', NX])).sched.sections, b = n[0].rows;
  ok('next week has two jobs, one after the other', b.map(r => r.place).join() === 'Hallway 1,Courtyard,Parking and garbage area', b.map(r => r.place).join());
  ok('… the parking with at least as many people, nobody lost', b[1].people.length + b[2].people.length > 1 && b[2].people.length >= b[1].people.length && b[2].people.length - b[1].people.length <= 1, JSON.stringify([b[1].people, b[2].people]));
  ok('… the family house’s own row is left alone', n[1].rows.length === 1 && n[1].rows[0].place === old.place);
  doc.chores.weeks[NX] = wk();
  const d2 = (await call('getDuty', ['hana', '1234', 'chores', NX])).sched.sections[0].rows;
  ok('… and so does a next week already begun', d2.length === 3 && d2[2].place === 'Parking and garbage area'); delete doc.chores.weeks[NX];
}
console.log('=== Khmer for what they typed themselves ===');
{
  const { fakeAnthropic } = await import('./voice-fixtures.mjs');
  const doc = mem['duty:siemreap'], W0 = sunday(0), src = fs.readFileSync(REPO + '/public/km.js', 'utf8');
  doc.chores.weeks[W0] = { layout: 'list', title: 'Morning chores', km: 'x', notes: '', published: true, sections: [{ id: 's1', title: 'Base', km: 'មូលដ្ឋាន', rows: [
    { id: 'a', place: 'Rooftop', km: '', duty: 'Sweep and mop the rooftop.', people: ['Kara Cook'] }, { id: 'b', place: 'Bike shed', km: '', duty: 'Tidy the bikes.', people: ['Kara Cook'] }] }] };
  ok('without the key nothing is asked', (await (delete process.env.ANTHROPIC_API_KEY, api.runDutyKm())).n === 0);
  const cl = fakeAnthropic(TMP); process.env.ANTHROPIC_API_KEY = 'sk-test';
  cl.reply = q => ({ items: JSON.parse(q.messages[0].content).map(x => ({ n: x.n, km: x.text === 'Bike shed' ? 'រោងកង់' : 'no khmer' })) });
  const n0 = cl.calls.length; await api.runDutyKm();
  const asked = JSON.stringify(cl.calls.slice(n0).map(q => q.messages));
  ok('only what we don’t ship is asked about, and never a name', /Bike shed/.test(asked) && /Tidy the bikes/.test(asked) && !/Sweep and mop the rooftop/.test(asked) && !/Kara/.test(asked), asked.slice(0, 160));
  const g = (await call('getDuty', ['kim', '1234', 'chores', W0])).sched;
  ok('the Khmer goes out with the schedule; an answer that isn’t Khmer is not used', g.tr['Bike shed'] === 'រោងកង់' && !('Tidy the bikes.' in g.tr), JSON.stringify(g.tr));
  const n1 = cl.calls.length; await api.runDutyKm();
  ok('… and nothing is asked twice', cl.calls.length === n1); delete process.env.ANTHROPIC_API_KEY;
  const shipped = []; const add = x => { if (x && shipped.indexOf(x) === -1) shipped.push(x); };
  for (const k of ['kitchen', 'chores']) { const s = (await call('getDuty', ['hana', '1234', k, sunday(-40)])).sched; if (s) { (s.rows || []).forEach(r => { add(r.label); add(r.time); }); (s.sections || []).forEach(x => x.rows.forEach(r => { add(r.place); add(r.duty); })); } }
  const has = x => src.indexOf(JSON.stringify(x) + ':') > -1, miss = shipped.filter(x => !has(x) && !(x.match(/[^.]+\.?/g) || []).every(p => !p.trim() || has(p.trim())));
  ok('every chore and meal we ship has its Khmer in km.js', shipped.length > 30 && !miss.length, shipped.length + ' · ' + miss.join(' | '));
}
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
