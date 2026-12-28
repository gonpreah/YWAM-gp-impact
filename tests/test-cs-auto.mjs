/* Community Service counts itself (Dec 2026): local outreach, invite QR scans and Community Night invites become Evangelism's
   and Community Night's numbers (tool:cs), never over a typed number. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-16T10:00:00+07:00');   // well inside a year: these fixtures are 'yesterday' and 'last week', which on 28 December are another week year

const TMP = tmpDir('csauto');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
}
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(new Date());
mem.staff = []; mem.candidates = [];
mem['localOut:siemreap'] = { events: [], sign: {}, res: { ['ev1|' + today]: { reached: 12, salv: 2, note: '' }, ['ev2|' + today]: { reached: 5 } },
  logs: [{ id: 'g1', date: today, min: 'Community Service|Cafe', nums: { reached: 3, salv: 1 } }] };
mem['localOut:poipet'] = { events: [], sign: {}, res: { ['ev9|' + today]: { reached: 4 } }, logs: [] };
mem.evRefs = { by: {}, refs: { r1: { kind: 'staff', id: 's1', campus: 'siemreap' }, r2: { kind: 'staff', id: 's2', campus: 'poipet' } } };
mem.evScans = { refs: { r1: { n: 7, days: { [today]: 7 } }, r2: { n: 2, days: { [today]: 2 } } } };
mem['cnInv:siemreap'] = { inv: [{ id: 'i1', date: today, count: 5, came: 3 }, { id: 'i2', date: today, count: 2, came: null }], door: {} };
await api.runDtsSync();
const E = () => mem.entries || [];
const v = (campus, dept, min, m) => E().filter((r) => r.campus === campus && r.dept === dept && r.ministry === min && r.metric === m).reduce((a, r) => a + Number(r.value), 0);
ok('Siem Reap: three outreaches (two on the calendar, one logged), under Community Service', v('siemreap', 'Community Service', 'Evangelism', 'Local Outreaches Held') === 3, E());
ok('people reached and salvations added up', v('siemreap', 'Community Service', 'Evangelism', 'People Reached in Local Outreach') === 20 && v('siemreap', 'Community Service', 'Evangelism', 'Salvations in Local Outreach') === 3);
ok('QR scans by campus', v('siemreap', 'Community Service', 'Evangelism', 'Invite QR Scans') === 7 && v('poipet', 'Leadership Development', 'Evangelism', 'Invite QR Scans') === 2);
ok('Poipet\'s Evangelism stays in Leadership Development', v('poipet', 'Leadership Development', 'Evangelism', 'People Reached in Local Outreach') === 4);
ok('Community Night: invited and who came', v('siemreap', 'Community Service', 'Community Night', 'People Invited') === 7 && v('siemreap', 'Community Service', 'Community Night', 'Invited Who Came') === 3);
ok('every row is the tool\'s', E().every((r) => r.by === 'tool:cs'));
const typed = E().find((r) => r.metric === 'People Invited'); typed.by = 'st_x'; typed.value = 40;
mem['cnInv:siemreap'].inv = [];
await api.runDtsSync();
ok('a typed number stays', E().some((r) => r.metric === 'People Invited' && r.value === 40));
ok('a row with nothing behind it goes', !E().some((r) => r.metric === 'Invited Who Came'));
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(REPO + '/public/taxonomy.js', 'utf8') + ';this.autoMetricsFor=autoMetricsFor;this.getDepartments=getDepartments;', ctx);
const src = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
const srv = Function('return ' + src.match(/const CS_AUTO = (\{[\s\S]*?\});/)[1])();
ok('the page names the same numbers', JSON.stringify(ctx.autoMetricsFor('siemreap', 'Community Service', 'Evangelism')) === JSON.stringify(srv.Evangelism) && JSON.stringify(ctx.autoMetricsFor('poipet', 'Leadership Development', 'Community Night')) === JSON.stringify(srv['Community Night']));
ok('the numbers are in both ministries\' lists', srv.Evangelism.every((m) => ctx.getDepartments('siemreap')['Community Service'].Evangelism.includes(m)) && srv['Community Night'].every((m) => ctx.getDepartments('poipet')['Leadership Development']['Community Night'].includes(m)));

// Skills Training: Kitchen Finance's meals, SR Hospitality's beds and guests, Technical's finished tasks
const d0 = new Date(today + 'T00:00:00Z'), mon = new Date(d0); mon.setUTCDate(d0.getUTCDate() - ((d0.getUTCDay() + 6) % 7));
const monday = mon.toISOString().slice(0, 10), dow = (d0.getUTCDay() + 6) % 7;
mem['kitchenFin:siemreap'] = { settings: {}, weeks: { [monday]: { heads: { b: 10, l: 20, d: 30 } } } };
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [
  { id: 'b1', category: 'team', name: 'A team', from: today, to: today, count: 6, bedIds: [] },
  { id: 'b2', category: 'student', name: 'A student', from: today, to: today, count: 2, bedIds: [] },
  { id: 'b3', category: 'staff', name: 'Staff', from: today, permanent: true, count: 1, bedIds: [] }] };
mem.gpTasks = { lists: [{ id: 'tl1', campus: 'siemreap', scope: 'ministry', dept: 'Skills Training', ministry: 'Technical' }, { id: 'tl2', campus: 'siemreap', scope: 'ministry', dept: 'Skills Training', ministry: 'Culinary' }],
  tasks: [{ id: 't1', listId: 'tl1', done: true, doneAt: today + 'T03:00:00Z' }, { id: 't2', listId: 'tl1', done: false }, { id: 't3', listId: 'tl2', done: true, doneAt: today + 'T03:00:00Z' }] };
await api.runDtsSync();
const st = (min, m) => v('siemreap', 'Skills Training', min, m);
const days = (list) => list.filter((i) => i <= dow).length;
ok('Culinary: meals from the kitchen\'s people, on the days each is cooked so far', st('Culinary', 'Breakfasts Served') === 10 * days([0, 1, 2, 3, 4]) && st('Culinary', 'Dinners Served') === 30 * days([0, 1, 2, 3, 4, 5]), E().filter((r) => r.ministry === 'Culinary'));
ok('Hospitality: beds made for every arrival but staff, guests welcomed for the team', st('Hospitality', 'Beds Made') === 8 && st('Hospitality', 'Guests Welcomed') === 6);
ok('Technical: only its own list\'s tasks done', st('Technical', 'Projects Completed') === 1);
ok('Skills Training rows are the tool\'s', E().filter((r) => r.dept === 'Skills Training').every((r) => r.by === 'tool:st'));
const srvST = Function('return ' + src.match(/const ST_AUTO = (\{[\s\S]*?\});/)[1])();
ok('the page names the same Skills Training numbers', Object.keys(srvST).every((m) => JSON.stringify(ctx.autoMetricsFor('siemreap', 'Skills Training', m)) === JSON.stringify(srvST[m])));
/* ---- Dec 2026: the rest of the scorecard numbers the app already knows ---- */
const wk = E()[0].week, yr = E()[0].year, at = (d) => d + 'T03:00:00Z', back = (n) => { const x = new Date(d0); x.setUTCDate(d0.getUTCDate() - n); return x.toISOString().slice(0, 10); };
const row = (campus, dept, min, m, w) => E().find((r) => r.campus === campus && r.dept === dept && r.ministry === min && r.metric === m && r.week === (w || wk));
const S = (min, m, w) => (row('siemreap', 'Skills Training', min, m, w) || {}).value;
const T = (id, o) => Object.assign({ id, listId: 'tl1', title: id, status: 'open', created: at(today), done: false }, o);
const fin = { done: true, doneAt: at(today) };
mem.gpTasks.lists.push({ id: 'tl3', campus: 'siemreap', scope: 'ministry', dept: 'Skills Training', ministry: 'Admin' });
mem.gpTasks.tasks = [
  T('own', fin), T('fan', Object.assign({ created: at(back(3)), from: { id: 's9', label: 'Cafe' } }, fin)), T('tap', { from: { id: 's9', label: 'Cafe' }, status: 'request' }),
  T('no', { from: { id: 's9', label: 'Cafe' }, status: 'declined' }), T('leadjob', { from: { id: 's8', label: 'Campus Leadership' } }), T('step', Object.assign({ projId: 'pj_a' }, fin)),
  T('changed', Object.assign({ from: { id: 's9', label: 'Cafe' } }, fin)), T('adm', Object.assign({}, fin, { listId: 'tl3' }))];
mem.projects = { projects: [{ id: 'pj_a', campus: 'siemreap', dept: 'Skills Training', ministry: 'Technical', title: 'Gate', status: 'doing', at: at(today) },
  { id: 'pj_b', campus: 'siemreap', dept: 'Skills Training', ministry: 'Culinary', title: 'Not ours', status: 'done', at: at(today), doneAt: at(today) }], issues: [] };
mem['ops:siemreap'] = { projects: [{ id: 'p1', title: 'Leadership asked', from: 'lead', status: 'open', taskId: 'leadjob', at: at(today) }, { id: 'p2', title: 'Alone', from: 'team', status: 'done', doneOn: today, at: at(today) }],
  kinds: { changed: 'project' }, dishes: [{ id: 'd1', name: 'Amok', date: today }], maint: [{ id: 'm1', name: 'ACs', every: 30, log: [{ date: today }, { date: today }] }] };
await api.runDtsSync();
ok('Technical: projects are its own jobs, one it was told is a project, and one with no task', S('Technical', 'Projects Completed') === 3, S('Technical', 'Projects Completed'));
ok('… a job another ministry asked for is a repair', S('Technical', 'Repairs Completed') === 1);
ok('… a step of a project on the board is not a job of its own', S('Technical', 'Projects in Process') === 2, S('Technical', 'Projects in Process'));
ok('… a repair still asked for waits, a declined one does not', S('Technical', 'Repairs Waiting') === 1);
ok('… how long the repair took', S('Technical', 'Average Days to Fix') === 3);
ok('… maintenance checks', S('Technical', 'Maintenance Checks Done') === 2);
ok('Culinary: new dishes', S('Culinary', 'New Meals Tried') === 1);
ok('Admin: its own tasks done', S('Admin', 'Requests Handled') === 1);
mem.gpTasks.tasks.find((t) => t.id === 'tap').done = true; mem.gpTasks.tasks.find((t) => t.id === 'tap').doneAt = at(today);
await api.runDtsSync();
ok('nothing waiting any more is a 0, not a gap', S('Technical', 'Repairs Waiting') === 0 && S('Technical', 'Average Days to Fix') === 1.5, S('Technical', 'Average Days to Fix'));

mem.adminDocs = null; mem['adminDocs:siemreap'] = { docs: [{ id: 'ad1', name: 'Letter', created: at(today) }] };
mem.candidates = [{ id: 'c1', campus: 'siemreap', type: 'staff', name: 'A', stage: 'interview', calls: [{ id: 'k1', date: today }, { id: 'k2', date: today }], log: [{ kind: 'stage', text: 'interview', at: at(today) }] },
  { id: 'c2', campus: 'siemreap', type: 'student', name: 'B', stage: 'contacted', calls: [{ id: 'k3', date: today }] },
  { id: 'c3', campus: 'siemreap', type: 'volunteer', name: 'C', stage: 'arrived', staffId: 's3', hired: { staffId: 's3', at: at(today) } }];
mem.staff = [{ id: 's1', name: 'One', campus: 'siemreap', active: true, created: at(today), contracts: [{ id: 'x1', signed: '2019-01', years: 2, added: at(today) }, { id: 'x2', signed: today.slice(0, 7), years: 2, added: at(today) },
  { id: 'x3', signed: today.slice(0, 7), years: 2, added: at(today), digital: { status: 'awaiting_staff' } }] }];
mem['hosp:siemreap'] = { buildings: [{ id: 'b', name: 'B' }], rooms: [{ id: 'r', buildingId: 'b', name: '1', beds: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e', out: true }] }],
  bookings: [{ id: 'b1', category: 'guest', name: 'G', from: today, to: '2099-01-01', count: 1, bedIds: ['a'] }, { id: 'b2', category: 'staff', name: 'S', from: today, permanent: true, count: 1, bedIds: ['b'] }] };
await api.runDtsSync();
ok('HR: a contract signed this month, not an old one typed in or one still waiting', S('HR', 'Contracts Signed') === 1, S('HR', 'Contracts Signed'));
ok('HR: each candidate once a week, staff and volunteers only', S('HR', 'Candidates Followed Up') === 1 && S('HR', 'Interviews Held') === 1);
ok('HR: someone who came through the portal is new staff; an account made in 2026 is not', S('HR', 'New Staff Welcomed') === (yr >= 2027 ? 2 : 1));
ok('Admin: documents filed', S('Admin', 'Documents Processed') === 1);
ok('Hospitality: guest nights without staff, and how full the beds in use are with them', S('Hospitality', 'Guest Nights') === 1 && S('Hospitality', 'Occupancy Rate (%)') === 50, [S('Hospitality', 'Guest Nights'), S('Hospitality', 'Occupancy Rate (%)')]);

mem['cnInv:siemreap'] = { inv: [], door: { [today]: { guests: 4, total: 60, salv: 2 } } };
mem['localOut:siemreap'].res['ev1|' + today].gospel = 9;
const cs = (min, m) => (row('siemreap', 'Community Service', min, m) || {}).value;
mem.entries.push({ campus: 'siemreap', dept: 'Community Service', ministry: 'Community Night', metric: 'Salvations', week: wk, year: yr, value: 7, by: 'tool:tasks' });
await api.runDtsSync();
ok('Community Night from the door', cs('Community Night', 'Community Nights Held') === 1 && cs('Community Night', 'People Attended') === 60 && cs('Community Night', 'First-Time Guests') === 4);
ok('… and its count takes the place of the guess read from finished tasks', cs('Community Night', 'Salvations') === 2);
ok('Evangelism: heard the gospel', cs('Evangelism', 'People Reached with Gospel') === 9);
// food cost: a finished week only
{ const m = new Date(monday + 'T00:00:00Z'); m.setUTCDate(m.getUTCDate() - 7); const last = m.toISOString().slice(0, 10);
  mem['kitchenFin:siemreap'].weeks[last] = { heads: { b: 10, l: 10, d: 10 }, bills: [{ id: 'k1', amt: 70, date: last }], other: [{ id: 'k2', amt: 10, cat: 'food', date: last }, { id: 'k3', amt: 99, cat: 'gas', date: last }] };
  mem['kitchenFin:siemreap'].weeks[monday].bills = [{ id: 'k4', amt: 500, date: monday }];
  await api.runDtsSync();
  const costs = E().filter((r) => r.metric === 'Food Cost per Meal ($)');
  const meals = 10 * 5 + 10 * 5 + 10 * 6;
  ok('Culinary: food money over meals for the finished week, not this one', costs.length === 1 && costs[0].value === Math.round(80 / meals * 100) / 100, costs);
  const pub = await api.default({ method: 'POST', json: async () => ({ fn: 'getData', args: [''] }), headers: new Map() }, {});
  ok('… and it is not in the public numbers', !(await pub.text()).includes('Food Cost')); }
ok('no number is counted twice', new Set(E().map((r) => [r.campus, r.dept, r.ministry, r.metric, r.week, r.year].join('|'))).size === E().length);
const lists = ctx.getDepartments('siemreap')['Skills Training'];
ok('every number the server counts is in its ministry’s list', Object.keys(srvST).every((m) => srvST[m].every((x) => lists[m].includes(x))));
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
