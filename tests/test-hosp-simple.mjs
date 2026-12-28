/* SR Hospitality made simpler (Dec 2026, Andrew), against the real api.js:
   - Move people: several moves in one write (hospMoveMany), all or nothing, and only nights from tonight count — a team that
     has been here a week moves into a bed a guest slept in on Monday and has left.
   - A team's head count follows into its booking (hospTripSized_): 11 → 10 frees a bed (an unnamed one first), 10 → 12 leaves
     beds to pick, and SR Hospitality says so.
   - A team marked Arrived still follows a new leaving day (hospTripMoved_).
   - Teams that have left free their beds by themselves (runHospLeftSweep): their Teams Database leaving day has come and is
     earlier than the booking's → marked Left that day; a cancelled team is left alone.
   - The leader listed again among the members is counted once.
   All fixtures are made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('hosp-simple');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
fs.copyFileSync(REPO + '/netlify/functions/api.js', TMP + '/api.js');
fs.writeFileSync(TMP + '/team-seed.js', 'export default [];');
for (const f of ['portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const st = (o) => ({ role: '', active: true, campus: 'siemreap', ...o });
mem.staff = [
  st({ id: 'st_h', name: 'Hana', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality' }),
  st({ id: 'st_t', name: 'Teams Tom', username: 'tom', dept: 'Community Service', ministry: 'Outreach Teams' }),
].map(s => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) }));
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return res.json();
}
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok  ', name); } else { fail++; console.log('FAIL', name, extra !== undefined ? ' → ' + extra : ''); } };
const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const day = (n) => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const H = ['hana', '1234'];
const book = (r) => r.bookings ? r : null;
const bk = (r, id) => (r.bookings || []).find(k => k.id === id) || {};

console.log('=== Move people: several at once, all or nothing, from tonight ===');
mem['hosp:siemreap'] = {
  buildings: [{ id: 'b1', name: 'Old Base' }],
  rooms: [
    { id: 'r1', buildingId: 'b1', name: '101', style: 'mixed', notes: '', beds: [{ id: 'a1', label: 'A' }, { id: 'a2', label: 'B' }, { id: 'a3', label: 'C' }] },
    { id: 'r2', buildingId: 'b1', name: '102', style: 'mixed', notes: '', beds: [{ id: 'b1x', label: 'A' }, { id: 'b2x', label: 'B' }, { id: 'b3x', label: 'C' }, { id: 'b4x', label: 'D', out: true }] },
  ],
  bookings: [
    { id: 'kT', category: 'team', name: 'Here Team', from: day(-6), to: day(4), came: day(-6), count: 3, males: 1, females: 2, bedIds: ['a1', 'a2', 'a3'], bedNames: { a1: 'Ann' }, tripId: '' },
    { id: 'kG', category: 'guest', name: 'Gone Guest', from: day(-5), to: day(-2), count: 1, males: 1, females: 0, bedIds: ['b1x'], tripId: '' },
    { id: 'kN', category: 'guest', name: 'Next Guest', from: day(2), to: day(8), count: 1, males: 0, females: 1, bedIds: ['b3x'], tripId: '' },
  ],
};
let r = await call('hospMoveMany', ['tom', '1234', [{ bookingId: 'kT', from: 'a1', to: 'b1x' }]]);
ok('only SR Hospitality’s people may move anyone', r.ok === false && r.err === 'not_authorized');
r = await call('hospMoveMany', [...H, [{ bookingId: 'kT', from: 'a1', to: 'b1x' }, { bookingId: 'kT', from: 'a2', to: 'b2x' }]]);
ok('two people move in one go — into a bed a guest slept in until two days ago (nights gone by don’t count)', r.ok !== false && bk(r, 'kT').bedIds.join() === 'b1x,b2x,a3' && r.moved === 2, JSON.stringify(r).slice(0, 200));
ok('… and the name moves with the person', bk(r, 'kT').bedNames && bk(r, 'kT').bedNames.b1x === 'Ann' && !bk(r, 'kT').bedNames.a1);
r = await call('hospMoveMany', [...H, [{ bookingId: 'kT', from: 'a3', to: 'a1' }, { bookingId: 'kT', from: 'b1x', to: 'b4x' }]]);
ok('one move in the batch that can’t be done (a bed out of use) refuses the batch, saying which', r.ok === false && r.err === 'bed_out' && r.at === 1, JSON.stringify(r).slice(0, 160));
r = await call('getHospitality', H);
ok('… and nothing of that batch was saved — the first move didn’t happen either', bk(r, 'kT').bedIds.join() === 'b1x,b2x,a3');
r = await call('hospMoveMany', [...H, []]);
ok('nothing to move is refused', r.ok === false && r.err === 'no_moves');
r = await call('hospMoveMany', [...H, [{ bookingId: 'kT', from: 'b2x', to: 'a2' }, { bookingId: 'kT', from: 'b1x', to: 'a1' }]]);
ok('undo is just the moves back', r.ok !== false && bk(r, 'kT').bedIds.join() === 'a1,a2,a3' && bk(r, 'kT').bedNames.a1 === 'Ann');
r = await call('hospMoveBed', [...H, 'kT', 'a3', 'b1x']);
ok('the bed board’s single move also counts only nights from tonight', r.ok !== false && bk(r, 'kT').bedIds.indexOf('b1x') > -1, JSON.stringify(r).slice(0, 160));

console.log('=== a team’s head count follows into its booking ===');
mem.teamTrips = [{ id: 'tt1', campus: 'siemreap', name: 'Cascade Team', from: day(3), to: day(10), size: 11, males: 5, females: 6, status: 'active', metrics: {}, reached: {} }];
mem['hosp:siemreap'] = {
  buildings: [{ id: 'b1', name: 'Old Base' }],
  rooms: [{ id: 'r1', buildingId: 'b1', name: '201', style: 'mixed', notes: '', beds: Array.from({ length: 14 }, (_, i) => ({ id: 'c' + i, label: String.fromCharCode(65 + i) })) }],
  bookings: [{ id: 'kC', category: 'team', name: 'Cascade Team', from: day(3), to: day(10), count: 11, males: 5, females: 6,
    bedIds: Array.from({ length: 11 }, (_, i) => 'c' + i), bedNames: { c0: 'Lee' }, tripId: 'tt1' }],
};
const trip = (o) => ({ id: 'tt1', campus: 'siemreap', name: 'Cascade Team', from: day(3), to: day(10), size: 11, males: 5, females: 6, status: 'active', ...o });
r = await call('saveTeamTrip', ['tom', '1234', trip({ size: 10, males: 5, females: 5 })]);
ok('the Teams Database takes the new head count', r.ok !== false, JSON.stringify(r).slice(0, 160));
r = await call('getHospitality', H);
ok('11 → 10: the booking holds 10 beds, one freed — not the named one', bk(r, 'kC').count === 10 && bk(r, 'kC').bedIds.length === 10 && bk(r, 'kC').bedIds.indexOf('c0') > -1 && bk(r, 'kC').females === 5, JSON.stringify(bk(r, 'kC')).slice(0, 220));
let ch = (r.changes || []).find(c => c.kind === 'size');
ok('… and SR Hospitality says so: 11 → 10, which bed came free', ch && ch.was === 11 && ch.now === 10 && ch.freed.length === 1 && /201/.test(ch.freed[0]), JSON.stringify(ch));
r = await call('saveTeamTrip', ['tom', '1234', trip({ size: 12, males: 6, females: 6 })]);
r = await call('getHospitality', H);
ok('10 → 12: the booking is for 12, with 2 beds to pick', bk(r, 'kC').count === 12 && bk(r, 'kC').bedIds.length === 10 && (r.changes || [])[0].toPick === 2, JSON.stringify((r.changes || [])[0]));
r = await call('saveTeamTrip', ['tom', '1234', trip({ size: 12, males: 6, females: 6, focus: 'kids' })]);
r = await call('getHospitality', H);
ok('a change that isn’t the head count adds no line', (r.changes || []).filter(c => c.kind === 'size').length === 2);

console.log('=== an arrived team still follows a new leaving day ===');
mem.teamTrips = [{ id: 'tt2', campus: 'siemreap', name: 'Early Team', from: day(-4), to: day(5), size: 2, males: 1, females: 1, status: 'active', metrics: {}, reached: {} }];
mem['hosp:siemreap'] = { buildings: [{ id: 'b1', name: 'Old Base' }], rooms: [{ id: 'r1', buildingId: 'b1', name: '301', style: 'mixed', notes: '', beds: [{ id: 'd1', label: 'A' }, { id: 'd2', label: 'B' }] }],
  bookings: [{ id: 'kE', category: 'team', name: 'Early Team', from: day(-4), to: day(5), came: day(-4), count: 2, males: 1, females: 1, bedIds: ['d1', 'd2'], tripId: 'tt2' }] };
r = await call('saveTeamTrip', ['tom', '1234', { id: 'tt2', campus: 'siemreap', name: 'Early Team', from: day(-4), to: day(1), size: 2, males: 1, females: 1, status: 'active' }]);
r = await call('getHospitality', H);
ok('marked Arrived, then the leaving day moves earlier: the booking ends then (the day they came stays)', bk(r, 'kE').to === day(1) && bk(r, 'kE').from === day(-4), JSON.stringify(bk(r, 'kE')).slice(0, 200));

console.log('=== teams that have left free their beds by themselves ===');
mem.teamTrips = [
  { id: 'tt3', campus: 'siemreap', name: 'Went Home Team', from: day(-8), to: day(-1), size: 2, status: 'active', metrics: {}, reached: {} },
  { id: 'tt4', campus: 'siemreap', name: 'Cancelled Team', from: day(-8), to: day(-1), size: 2, status: 'cancelled', metrics: {}, reached: {} },
  { id: 'tt5', campus: 'siemreap', name: 'Still Here Team', from: day(-8), to: day(3), size: 2, status: 'active', metrics: {}, reached: {} },
];
mem['hosp:siemreap'] = { buildings: [{ id: 'b1', name: 'Old Base' }], rooms: [{ id: 'r1', buildingId: 'b1', name: '401', style: 'mixed', notes: '', beds: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'].map((id, i) => ({ id, label: 'ABCDEF'[i] })) }],
  bookings: [
    { id: 'kW', category: 'team', name: 'Went Home Team', from: day(-8), to: day(6), came: day(-8), count: 2, bedIds: ['e1', 'e2'], tripId: 'tt3' },
    { id: 'kX', category: 'team', name: 'Cancelled Team', from: day(-8), to: day(6), count: 2, bedIds: ['e3', 'e4'], tripId: 'tt4' },
    { id: 'kS', category: 'team', name: 'Still Here Team', from: day(-8), to: day(3), count: 2, bedIds: ['e5', 'e6'], tripId: 'tt5' },
  ] };
const out = await api.runHospLeftSweep();
r = await call('getHospitality', H);
ok('a team whose leaving day has come (earlier than its booking) is marked Left on that day — its beds are free', bk(r, 'kW').went === day(-1) && bk(r, 'kW').to === day(-1) && bk(r, 'kW').wentWas && bk(r, 'kW').wentWas.to === day(6), JSON.stringify(bk(r, 'kW')).slice(0, 200));
ok('… and SR Hospitality says it has left, with its beds', (r.changes || []).some(c => c.kind === 'left' && c.bookingId === 'kW' && c.team && c.dropped.length === 2));
ok('a cancelled team is left for “Free the beds”', !bk(r, 'kX').went && bk(r, 'kX').to === day(6));
ok('a team still here is untouched', !bk(r, 'kS').went && bk(r, 'kS').to === day(3) && out.length === 1);
r = await call('hospCheck', [...H, 'undo', 'kW']);
r = await call('getHospitality', H);
ok('Undo left puts it back', !bk(r, 'kW').went && bk(r, 'kW').to === day(6), JSON.stringify(bk(r, 'kW')).slice(0, 160));

console.log('=== the leader listed again among the members counts once ===');
mem.teamTrips = [];
mem.candidates = [{ id: 'cd1', type: 'team', name: 'Jane Doe', campus: 'siemreap', stage: 'docs',
  portal: { submittedAt: new Date().toISOString(), form: { answers: { teamName: 'Doe Team', leaderName: 'Jane Doe', size: 3, males: 1, females: 2,
    itinerary: [{ place: 'YWAM Siem Reap', base: true, from: day(20), to: day(30) }] } },
    members: [{ name: 'Jane', sex: 'f' }, { name: 'Bob Lee', sex: 'm' }, { name: 'Ana Ruiz', sex: 'f' }], docs: [] } }];
r = await call('getHospitality', H);
const q = (r.requests || []).find(x => x.name === 'Doe Team');
ok('“Jane Doe” the leader and “Jane” in the members are one person: 3 people, not 4', q && q.people && q.people.length === 3 && q.people[0].sex === 'f', JSON.stringify(q && q.people));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
