/* Operations: Kitchen, Hospitality and Technical (Dec 2026, Andrew), against the real api.js: meals prepared from the calendar
   (breakfast, lunch and dinner Monday to Friday, dinner on Sunday, none on a national holiday), new dishes; beds made from the
   bookings and the estimate before them (teams with no booking, the schools' students, a number typed in), birthdays
   celebrated, events; Technical's projects (its own, Campus Leadership's, its tasks — each finished with hours and a photo, and
   the task ticked), the year's goal, maintenance checks; who may; in beta; the numbers in Our year. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-16T10:00:00+07:00');
import fs from 'node:fs';
import crypto from 'node:crypto';

process.env.GP_SEED_DATA = 'off';
const TMP = tmpDir('ops');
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
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js'])
  fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const W = (s) => ({ active: true, campus: 'siemreap', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  W({ id: 'st_cook', name: 'Kim Cook', username: 'kim', dept: 'Skills Training', ministry: 'Culinary', birthday: '1990-12-25' }),
  W({ id: 'st_host', name: 'Hana Host', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality', birthday: '1992-03-05' }),
  W({ id: 'st_tech', name: 'Tom Tech', username: 'tom', dept: 'Skills Training', ministry: 'Technical', birthday: '1988-12-30' }),
  W({ id: 'st_cd', name: 'Cal Director', username: 'cal', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  W({ id: 'st_ydc', name: 'Yan Teacher', username: 'yan', dept: 'Youth Education', ministry: 'YDC' }),
  W({ id: 'st_pp', name: 'Pich Poipet', username: 'pich', campus: 'poipet', dept: 'Skills Training', ministry: 'Culinary' }),
  W({ id: 'st_old', name: 'Old Friend', username: 'old', active: false, dept: 'Skills Training', ministry: 'Culinary', birthday: '1980-02-02' }),
  W({ id: 'st_app', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
];
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [
  { id: 'b1', category: 'team', name: 'Grace Team', from: '2026-11-02', to: '2026-11-20', count: 10, bedIds: [], tripId: 't1' },
  { id: 'b2', category: 'guest', name: 'A guest', from: '2026-06-01', to: '2026-06-04', count: 2, bedIds: [] },
  { id: 'b3', category: 'staff', name: 'Staff', from: '2026-01-01', permanent: true, count: 4, bedIds: [] },
  { id: 'b4', category: 'guest', name: 'Coming', from: '2026-12-28', to: '2026-12-30', count: 3, bedIds: [] }] };
mem.teamTrips = [
  { id: 't1', campus: 'siemreap', name: 'Grace Team', from: '2026-11-02', to: '2026-11-20', size: 10, status: 'active', metrics: {} },
  { id: 't2', campus: 'siemreap', name: 'Hope Team', from: '2026-03-01', to: '2026-03-20', size: 15, status: 'active', metrics: {} },
  { id: 't3', campus: 'siemreap', name: 'Gone Team', from: '2026-04-01', to: '2026-04-10', size: 9, status: 'cancelled', metrics: {} },
  { id: 't4', campus: 'poipet', name: 'Poipet Team', from: '2026-05-01', to: '2026-05-10', size: 7, status: 'active', metrics: {} }];
mem.entries = [
  { campus: 'siemreap', dept: 'Leadership Development', ministry: 'DBS', metric: 'Students Enrolled', week: 10, year: 2026, value: 8 },
  { campus: 'siemreap', dept: 'Leadership Development', ministry: 'DBS', metric: 'Students Enrolled', week: 20, year: 2026, value: 12 },
  { campus: 'siemreap', dept: 'Leadership Development', ministry: 'DBS', metric: 'Students Enrolled', week: 20, year: 2025, value: 30 }];
mem.gpTasks = { lists: [{ id: 'tl_tech', campus: 'siemreap', scope: 'ministry', dept: 'Skills Training', ministry: 'Technical', title: 'Technical', order: 0 }],
  tasks: [
    { id: 'tk_req', listId: 'tl_tech', title: 'Fix the dorm door', status: 'request', done: false, from: { id: 'st_ydc', label: 'YDC' }, created: '2026-12-01T00:00:00Z' },
    { id: 'tk_done', listId: 'tl_tech', title: 'Paint the office', status: 'open', done: true, doneAt: '2026-08-10T03:00:00Z', created: '2026-08-01T00:00:00Z' }] };
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return (await res.json().catch(() => null)) || {};
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const K = ['Skills Training', 'Culinary'], H = ['Skills Training', 'Hospitality'], T = ['Skills Training', 'Technical'];

mem.beta = { open: { recap: { at: 'x', by: 'x' } } };   // Our year is in beta; the operations pages are not

console.log('=== the kitchen: meals from the calendar ===');
/* our own count, written apart: Mon–Fri three meals, Sunday one, none in Khmer New Year week (13–17 Apr 2026) or Pchum Ben (12–14 Oct) */
let want = 0, off = 0;
const hol = d => (d >= '2026-04-13' && d <= '2026-04-17') || (d >= '2026-10-12' && d <= '2026-10-14');
for (let t = Date.UTC(2026, 0, 1); t <= Date.UTC(2026, 11, 16); t += 86400000) {
  const d = new Date(t), iso = d.toISOString().slice(0, 10), dow = d.getUTCDay(), n = dow >= 1 && dow <= 5 ? 3 : dow === 0 ? 1 : 0;
  if (!n) continue; if (hol(iso)) { off++; continue; } want += n;
}
let a = await call('opsGet', ['kim', '1234', ...K, 2026]);
ok('2026 so far: breakfast, lunch and dinner on weekdays, dinner on Sunday, holidays left out', a.ok && a.meals.n === want, a.meals && a.meals.n + ' vs ' + want);
ok('… the holiday days are said', a.meals.off === off && off === 8, a.meals.off);
ok('… today (a Wednesday): all three', a.meals.today.join() === 'b,l,d');
ok('… month by month adds up', Object.values(a.meals.byMonth).reduce((s, n) => s + n, 0) === want);
const y25 = await call('opsGet', ['kim', '1234', ...K, 2025]);
ok('2025: the whole year', y25.ok && y25.meals.n > want && y25.year === 2025);
a = await call('opsSave', ['kim', '1234', ...K, 'dish', { name: 'Fish amok', date: '2026-12-10' }, 2026]);
ok('a new dish, one tap', a.ok && a.dishes.length === 1 && a.dishes[0].name === 'Fish amok' && a.dishes[0].byName === 'Kim Cook');
ok('… not a day still to come', (await call('opsSave', ['kim', '1234', ...K, 'dish', { name: 'Later', date: '2026-12-31' }, 2026])).err === 'bad_date');
ok('… nor without a name', (await call('opsSave', ['kim', '1234', ...K, 'dish', { name: '  ' }, 2026])).err === 'no_name');
ok('… nor an op that isn\'t the kitchen\'s', (await call('opsSave', ['kim', '1234', ...K, 'event', { name: 'x' }, 2026])).err === 'bad_op');
ok('someone outside the kitchen may not', (await call('opsGet', ['yan', '1234', ...K, 2026])).err === 'not_authorized');
ok('… nor an applicant', !(await call('opsGet', ['appl', '1234', ...K, 2026])).ok);
const cd = await call('opsGet', ['cal', '1234', ...K, 2026]);
ok('Campus Leadership reads, not writes', cd.ok && cd.can.write === false && cd.can.lead === true && (await call('opsSave', ['cal', '1234', ...K, 'dish', { name: 'x' }, 2026])).err === 'not_authorized');
a = await call('opsSave', ['kim', '1234', ...K, 'dishDel', { id: a.dishes[0].id }, 2026]);
ok('a dish taken off', a.ok && a.dishes.length === 0);

console.log('=== hospitality: beds made, birthdays, events ===');
a = await call('opsGet', ['hana', '1234', ...H, 2026]);
ok('beds from the bookings: the team and the guest, not staff, not one still to come', a.ok && a.beds.booked.n === 12 && a.beds.booked.byCat.team === 10, JSON.stringify(a.beds && a.beds.booked));
ok('… a team never booked counts its people; a booked one, a cancelled one and another campus\'s don\'t', a.beds.teams.n === 15 && a.beds.teams.count === 1, JSON.stringify(a.beds.teams));
ok('… the training schools: each school\'s highest week this year', a.beds.schools.n === 12 && a.beds.schools.list[0].min === 'DBS');
a = await call('opsSave', ['hana', '1234', ...H, 'bedsExtra', { year: 2026, n: 30, note: 'Guests and speakers before July' }, 2026]);
ok('… others typed in: the total adds every part', a.ok && a.beds.extra === 30 && a.beds.total === 12 + 15 + 12 + 30, a.beds.total);
ok('… not for a year still to come', (await call('opsSave', ['hana', '1234', ...H, 'bedsExtra', { year: 2027, n: 1 }, 2026])).err === 'bad_year');
ok('birthdays: staff whose birthday has come this year (not one who left, not the 25th yet)', a.birthdays.staff === 1, JSON.stringify(a.birthdays));
ok('… the next 30 days: Kim on the 25th, Tom on the 30th', a.birthdays.soon.map(b => b.name).join() === 'Kim Cook,Tom Tech');
a = await call('opsSave', ['hana', '1234', ...H, 'event', { name: 'Christmas party', date: '2026-12-12', people: 60 }, 2026]);
ok('an event hosted, with how many came', a.ok && a.events.length === 1 && a.events[0].people === 60);
mem.hosp_student = 1;
mem['hosp:siemreap'].bookings.push({ id: 'b5', category: 'student', name: 'DBS', from: '2026-09-01', to: '2026-12-01', count: 6, bedIds: [] });
a = await call('opsGet', ['hana', '1234', ...H, 2026]);
ok('once students are booked, the schools\' estimate steps aside', a.beds.booked.n === 18 && a.beds.schools.n === 0);

console.log('=== Technical: projects and maintenance ===');
a = await call('opsGet', ['tom', '1234', ...T, 2026]);
ok('Technical\'s tasks are its projects: the request to do, the done one counted', a.ok && a.tasks.length === 2 && a.done === 1 && a.tasks.find(t => t.id === 'tk_req').request);
a = await call('opsSave', ['tom', '1234', ...T, 'project', { title: 'New shelves in the store', due: '2027-01-15' }, 2026]);
const pj = a.projects.find(p => p.title === 'New shelves in the store');
ok('the team adds a project — and it is in Technical\'s tasks too', a.ok && pj && pj.from === 'team' && pj.taskId && mem.gpTasks.tasks.some(t => t.id === pj.taskId && t.listId === 'tl_tech'));
a = await call('opsSave', ['cal', '1234', ...T, 'project', { title: 'Build the new classroom' }, 2026]);
const lp = a.projects.find(p => p.title === 'Build the new classroom');
ok('Campus Leadership adds one: from leadership, in the team\'s tasks with who asked', a.ok && lp.from === 'lead' && mem.gpTasks.tasks.find(t => t.id === lp.taskId).from.label === 'Campus Leadership');
ok('… but can\'t finish one or tick a check', (await call('opsSave', ['cal', '1234', ...T, 'projectDone', { id: lp.id, hours: 3 }, 2026])).err === 'not_authorized');
const photo = Buffer.alloc(300, 7).toString('base64');
a = await call('opsSave', ['tom', '1234', ...T, 'projectDone', { id: pj.id, hours: 6.5, doneOn: '2026-12-15', photo: photo }, 2026]);
const pd = a.projects.find(p => p.id === pj.id);
ok('finished with the hours and a photo', a.ok && pd.status === 'done' && pd.hours === 6.5 && pd.photo && a.hours === 6.5);
ok('… its task is ticked done', mem.gpTasks.tasks.find(t => t.id === pj.taskId).done === true);
ok('… the photo opens', (await call('opsPhoto', ['tom', '1234', ...T, pj.id])).data === photo);
ok('… a bad photo is refused', (await call('opsSave', ['tom', '1234', ...T, 'projectDone', { id: lp.id, photo: 'not base64!' }, 2026])).err === 'bad_photo');
a = await call('opsSave', ['tom', '1234', ...T, 'taskDone', { taskId: 'tk_req', title: 'Fix the dorm door', hours: 2 }, 2026]);
ok('a task finished from the page: a project of its own, the request ticked done', a.ok && a.projects.some(p => p.taskId === 'tk_req' && p.status === 'done') && mem.gpTasks.tasks.find(t => t.id === 'tk_req').done && mem.gpTasks.tasks.find(t => t.id === 'tk_req').status === 'open');
ok('… counted once (not as a task too): 3 done', a.done === 3, a.done);
a = await call('opsSave', ['tom', '1234', ...T, 'projectOpen', { id: pj.id }, 2026]);
ok('"not finished after all" opens it and its task again', a.projects.find(p => p.id === pj.id).status === 'open' && mem.gpTasks.tasks.find(t => t.id === pj.taskId).done === false);
a = await call('opsSave', ['cal', '1234', ...T, 'goal', { year: 2026, n: 20 }, 2026]);
ok('a goal for the year (Campus Leadership may set it)', a.ok && a.goal === 20);
a = await call('opsSave', ['tom', '1234', ...T, 'maint', { name: 'AC filters', area: 'Dorms', every: 30 }, 2026]);
const m = a.maint[0];
ok('a maintenance check: due now until it is done', a.ok && m.late && m.every === 30 && !m.last);
a = await call('opsSave', ['tom', '1234', ...T, 'maintCheck', { id: m.id }, 2026]);
ok('ticked today: next due in a month, counted', !a.maint[0].late && a.maint[0].due === '2027-01-15' && a.checks === 1 && a.maint[0].lastBy === 'Tom Tech');
ok('… an unknown how-often becomes monthly', (await call('opsSave', ['tom', '1234', ...T, 'maint', { name: 'Lights', every: 3 }, 2026])).maint.find(x => x.name === 'Lights').every === 30);

console.log('=== Our year ===');
const rc = await call('getRecap', ['kim', '1234', 2026]);
ok('getRecap carries the operations\' year (Siem Reap\'s and Poipet\'s kitchens both cook)', rc.ok && rc.ops && rc.ops.meals === want * 2 && rc.ops.beds === 18 + 15 + 30 + 7 && rc.ops.events === 1 && rc.ops.projects === 2 && rc.ops.checks === 1, JSON.stringify(rc.ops));
ok('… and each campus\'s own, for Our year\'s campus split', rc.ops.by && rc.ops.by.poipet.meals === want && rc.ops.by.siemreap.meals === want && rc.ops.by.siemreap.beds + rc.ops.by.poipet.beds === rc.ops.beds, JSON.stringify(rc.ops.by));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
