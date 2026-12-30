/* SR Hospitality — rooms, beds and bookings, against the real api.js.

   Who may open it (the Hospitality ministry under Skills Training — members,
   other-ministry members, leaders, the Skills Training overseer — and
   admins; nobody else, no applicant); the boot flag that shows the menu
   item; buildings → rooms → beds; a booking is cleaned (category, dates the
   right way round, a permanent stay only for staff, count at least the
   people and the named beds); a named bed can't be in two bookings on the
   same night, but can the night after; a bed out for maintenance takes
   nobody; a building with rooms can't go, nor a room someone still sleeps
   in; every upcoming team in the Teams Database is a request until a booking
   points at it, and a team's request says when it is still pending. All
   fixtures are made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('hospitality');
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
fs.writeFileSync(TMP + '/team-seed.js', 'export default [];');   // no imported teams: only the ones below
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

const st = (o) => ({ role: '', active: true, campus: 'siemreap', ...o });
const PEOPLE = [
  st({ id: 'st_h', name: 'Hana', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality' }),
  st({ id: 'st_m2', name: 'Mali', username: 'mali', dept: 'Community Service', ministry: 'Cafe', ministries: ['Skills Training|Hospitality'] }),
  st({ id: 'st_ld', name: 'Lida', username: 'lida', dept: 'Community Service', ministry: 'Cafe', leads: ['Skills Training|Hospitality'] }),
  st({ id: 'st_ov', name: 'Ovi', username: 'ovi', dept: 'Campus Leadership', ministry: 'Skills Training' }),
  st({ id: 'st_ad', name: 'Adam', username: 'adam', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  st({ id: 'st_c', name: 'Cafe Kim', username: 'kim', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_t', name: 'Teams Tom', username: 'tom', dept: 'Community Service', ministry: 'Outreach Teams' }),
  st({ id: 'st_off', name: 'Gone', username: 'gone', dept: 'Skills Training', ministry: 'Hospitality', active: false }),
  st({ id: 'st_app', name: 'Applicant', username: 'appl', dept: '', ministry: '', applicant: true, kind: 'applicant' }),
  st({ id: 'st_pp', name: 'Poipet Hosp', username: 'pph', campus: 'poipet', dept: 'Skills Training', ministry: 'Hospitality' }),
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
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const H = ['hana', '1234'];

console.log('=== who may open it ===');
for (const u of ['hana', 'mali', 'lida', 'ovi', 'adam']) {
  const r = await call('getHospitality', [u, '1234']);
  ok(u + ' opens SR Hospitality', r && r.ok === true && Array.isArray(r.rooms), JSON.stringify(r).slice(0, 80));
  const b = await call('getMyBoot', [u, '1234']);
  ok(u + "'s boot says hospitality", b && b.staff && b.staff.hospitality === true);
}
for (const u of ['kim', 'tom']) {
  const r = await call('getHospitality', [u, '1234']);
  ok(u + ' (another ministry) is turned away', r && r.ok === false && r.err === 'not_authorized', JSON.stringify(r));
  const b = await call('getMyBoot', [u, '1234']);
  ok(u + "'s boot says no hospitality", b && b.staff && b.staff.hospitality === false);
  const w = await call('hospSave', [u, '1234', 'building', { name: 'Sneaky' }]);
  ok(u + ' cannot save a building', w && w.ok === false);
}
for (const u of ['gone', 'appl']) {
  const r = await call('getHospitality', [u, '1234']);
  ok(u + ' (inactive / applicant) gets nothing', r && r.ok === false && !r.rooms);
}
ok('a wrong PIN gets nothing', (await call('getHospitality', ['hana', '9999'])).ok === false);

console.log('=== the rooms it starts from ===');
{ const r0 = await call('getHospitality', ['hana', '1234']);
  const n = (b) => r0.rooms.filter(x => x.buildingId === r0.buildings.find(y => y.name === b).id);
  ok('Siem Reap starts with the base’s rooms from its sheet: the Old Base and Peace House', r0.buildings.map(b => b.name).join() === 'Old Base,Peace House' && n('Old Base').length === 16 && n('Peace House').length === 7, r0.rooms.length);
  const room = (x) => r0.rooms.find(y => y.name === x);
  ok('with their beds and who each room is for', room('104').beds.map(b => b.label).join('') === 'ABCDEFGH' && room('104').style === 'female' && room('203').style === 'male' && room('201').style === 'family' && room('402').style === 'couple' && room('Unit 7').beds.length === 3);
  ok('but nobody in them — names never live in the code', r0.bookings.length === 0);
  ok('nothing is written until the book is first saved', !mem['hosp:siemreap']);
  ok('Poipet starts empty', (await call('getHospitality', ['pph', '1234'])).rooms.length === 0); }
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [] };   // the rest starts from an empty book
console.log('=== buildings, rooms, beds ===');
let r = await call('hospSave', [...H, 'building', { name: 'Main House' }]);
ok('a building is saved', r.ok && r.buildings.length === 1 && r.buildings[0].name === 'Main House');
const B = r.buildings[0].id;
ok('a building needs a name', (await call('hospSave', [...H, 'building', { name: '  ' }])).err === 'bad_record');
ok('a room needs a building that exists', (await call('hospSave', [...H, 'room', { name: '101', buildingId: 'nope', beds: [] }])).err === 'bad_record');
r = await call('hospSave', [...H, 'room', { name: '101', buildingId: B, style: 'male', beds: [{ label: 'A' }, { label: 'B' }, { label: 'C' }, { label: '' }] }]);
ok('a room is saved with its beds (a blank bed dropped)', r.ok && r.rooms.length === 1 && r.rooms[0].beds.length === 3 && r.rooms[0].style === 'male', JSON.stringify(r.rooms));
const R1 = r.rooms[0];
r = await call('hospSave', [...H, 'room', { name: '102', buildingId: B, style: 'weird', beds: [{ label: 'A' }, { label: 'B', out: true }] }]);
const R2 = r.rooms.find(x => x.name === '102');
ok('an unknown room style becomes mixed', R2.style === 'mixed');
ok('a bed can be out for maintenance', R2.beds[1].out === true);
r = await call('hospSave', [...H, 'room', { ...R1, name: '101 Men' }]);
ok('editing a room keeps its bed ids', r.rooms.find(x => x.id === R1.id).name === '101 Men' && r.rooms.find(x => x.id === R1.id).beds[0].id === R1.beds[0].id);
ok('Poipet sees its own (empty) book, not Siem Reap’s', (await call('getHospitality', ['pph', '1234'])).rooms.length === 0);
ok('the blob is per campus', !!mem['hosp:siemreap'] && !mem['hosp:poipet']);

console.log('=== bookings ===');
const bed = (i) => R1.beds[i].id;
r = await call('hospSave', [...H, 'booking', { category: 'speaker', name: 'Pastor Example', from: day(3), to: day(6), males: 1, bedIds: [bed(0)] }]);
ok('a booking is saved', r.ok && r.bookings.length === 1 && r.saved.count === 1 && r.saved.bedIds[0] === bed(0), JSON.stringify(r.saved));
ok('a booking needs a known category', (await call('hospSave', [...H, 'booking', { category: 'alien', name: 'X', from: day(1), to: day(2) }])).err === 'bad_record');
ok('a booking needs to leave after it arrives', (await call('hospSave', [...H, 'booking', { category: 'guest', name: 'X', from: day(5), to: day(5) }])).err === 'bad_record');
ok('a booking without a leave date is refused (not staff)', (await call('hospSave', [...H, 'booking', { category: 'guest', name: 'X', from: day(5), permanent: true }])).err === 'bad_record');
r = await call('hospSave', [...H, 'booking', { category: 'staff', name: 'Long-term Staff', from: day(-30), permanent: true, females: 1 }]);
ok('a staff booking can be permanent', r.ok && r.saved.permanent === true && r.saved.to === '');
r = await call('hospSave', [...H, 'booking', { category: 'guest', name: 'Family Example', from: day(1), to: day(4), males: 2, females: 2, count: 1, family: true }]);
ok('count is at least the people', r.ok && r.saved.count === 4 && r.saved.family === true && r.saved.bedIds.length === 0);
r = await call('hospSave', [...H, 'booking', { category: 'guest', name: 'Clash', from: day(5), to: day(8), bedIds: [bed(0)] }]);
ok('a named bed can’t be in two bookings on the same night', r.ok === false && r.err === 'bed_taken' && r.with === 'Pastor Example', JSON.stringify(r));
r = await call('hospSave', [...H, 'booking', { category: 'guest', name: 'Next Guest', from: day(6), to: day(8), bedIds: [bed(0)] }]);
ok('the bed is free again the morning they leave', r.ok === true);
ok('a bed out for maintenance takes nobody', (await call('hospSave', [...H, 'booking', { category: 'guest', name: 'X', from: day(20), to: day(21), bedIds: [R2.beds[1].id] }])).err === 'bed_out');
ok('a bed that doesn’t exist is refused', (await call('hospSave', [...H, 'booking', { category: 'guest', name: 'X', from: day(20), to: day(21), bedIds: ['bd_nope'] }])).err === 'no_such_bed');
r = await call('hospSave', [...H, 'booking', { category: 'staff', name: 'Clash Staff', from: day(4), permanent: true, bedIds: [bed(0)] }]);
ok('a permanent stay clashes with a stay later on its bed', r.ok === false && r.err === 'bed_taken');
const pastor = (await call('getHospitality', H)).bookings.find(b => b.name === 'Pastor Example');
r = await call('hospSave', [...H, 'booking', { ...pastor, to: day(7) }]);
ok('editing a booking into its own nights is fine; into the next guest’s is not', r.ok === false && r.err === 'bed_taken' && r.with === 'Next Guest');
r = await call('hospSave', [...H, 'booking', { ...pastor, notes: 'Vegetarian' }]);
ok('editing a booking keeps its bed', r.ok && r.bookings.filter(b => b.name === 'Pastor Example').length === 1 && r.saved.notes === 'Vegetarian');
ok('kim cannot delete a booking', (await call('hospDelete', ['kim', '1234', 'booking', pastor.id])).ok === false);

console.log('=== deleting ===');
ok('a building with rooms can’t be deleted', (await call('hospDelete', [...H, 'building', B])).err === 'not_empty');
ok('a room someone still sleeps in can’t be deleted', (await call('hospDelete', [...H, 'room', R1.id])).err === 'in_use');
r = await call('hospDelete', [...H, 'room', R2.id]);
ok('an empty room can be deleted', r.ok && r.rooms.length === 1);
r = await call('hospSave', [...H, 'room', { ...r.rooms[0], beds: r.rooms[0].beds.filter(b => b.id !== bed(0)) }]);
ok('a bed taken out of a room comes out of every booking that held it', r.ok && r.bookings.every(b => b.bedIds.indexOf(bed(0)) === -1));
r = await call('hospDelete', [...H, 'booking', pastor.id]);
ok('a booking can be deleted', r.ok && !r.bookings.some(b => b.id === pastor.id));

console.log('=== teams from the Teams Database are requests ===');
mem.teamTrips = [
  { id: 'tt_soon', campus: 'siemreap', name: 'Example Church', country: 'Nowhere', from: day(10), to: day(20), size: 12, males: 5, females: 7, status: 'active', metrics: {} },
  { id: 'ta_cd1', candidateId: 'cd1', campus: 'siemreap', name: 'Example Base', from: day(30), to: day(40), size: 8, males: 4, females: 4, status: 'active', metrics: {} },
  { id: 'tt_past', campus: 'siemreap', name: 'Gone Team', from: day(-20), to: day(-10), size: 5, status: 'active', metrics: {} },
  { id: 'tt_off', campus: 'siemreap', name: 'Cancelled Team', from: day(10), to: day(20), size: 5, status: 'cancelled', metrics: {} },
  { id: 'tt_pp', campus: 'poipet', name: 'Poipet Team', from: day(10), to: day(20), size: 5, status: 'active', metrics: {} },
];
mem.candidates = [{ id: 'cd1', type: 'team', name: 'Example Base', campus: 'siemreap', stage: 'docs', portal: { form: { answers: { teamName: 'Example Base' } }, docs: [] } }];
r = await call('getHospitality', H);
ok('upcoming teams on this campus are requests, soonest first', r.ok && r.requests.map(q => q.tripId).join() === 'tt_soon,ta_cd1', JSON.stringify(r.requests.map(q => q.tripId)));
const soon = r.requests[0], portalTeam = r.requests[1];
ok('a request carries its dates and head counts', soon.from === day(10) && soon.to === day(20) && soon.size === 12 && soon.males === 5 && soon.females === 7);
ok('a portal team still waiting for flights is pending', portalTeam.pending === true && portalTeam.portalStage === 'docs' && soon.pending === false);
r = await call('hospSave', [...H, 'booking', { category: 'team', name: soon.name, from: soon.from, to: soon.to, males: 5, females: 7, tripId: soon.tripId }]);
ok('booking a team links it to its request', r.ok && r.requests.find(q => q.tripId === 'tt_soon').bookingId === r.saved.id);
ok('a team is booked once', (await call('hospSave', [...H, 'booking', { category: 'team', name: 'Again', from: soon.from, to: soon.to, tripId: soon.tripId }])).err === 'already_booked');
ok('a team request reaches nobody outside Hospitality', (await call('getHospitality', ['tom', '1234'])).requests === undefined);

console.log('=== a team cancelled or deleted with beds booked ===');
r = await call('hospSave', [...H, 'booking', { category: 'team', name: portalTeam.name, from: portalTeam.from, to: portalTeam.to, males: 4, females: 4, tripId: portalTeam.tripId }]);
let cdBooking = r.saved.id;
let cdRooms = mem.candidates.find(c => c.id === 'cd1').portal.rooms;
ok('booking a portal team ticks its “Rooms booked” step: beds and nights on its application', cdRooms && cdRooms.beds === 8 && cdRooms.from === portalTeam.from && cdRooms.to === portalTeam.to, JSON.stringify(cdRooms));
r = await call('hospDelete', [...H, 'booking', cdBooking]);
ok('… deleting the booking unticks it', mem.candidates.find(c => c.id === 'cd1').portal.rooms === null);
r = await call('hospSave', [...H, 'booking', { category: 'team', name: portalTeam.name, from: portalTeam.from, to: portalTeam.to, males: 4, females: 4, tripId: portalTeam.tripId }]);
cdBooking = r.saved.id;
ok('… and booking it again ticks it again', mem.candidates.find(c => c.id === 'cd1').portal.rooms.beds === 8);
mem.candidates.find(c => c.id === 'cd1').portal.rooms = null;   // as if booked before the step existed
await call('getHospitality', H);
ok('opening SR Hospitality catches up a team booked before', mem.candidates.find(c => c.id === 'cd1').portal.rooms && mem.candidates.find(c => c.id === 'cd1').portal.rooms.beds === 8);
mem.teamTrips = mem.teamTrips.map(t => t.id === 'ta_cd1' ? { ...t, status: 'cancelled' } : t);   // closed in the portal
r = await call('getHospitality', H);
let gq = r.requests.find(q => q.tripId === 'ta_cd1');
ok('a team closed in the portal still holding beds shows as cancelled, with its booking — not as waiting', gq && gq.cancelled === 'cancelled' && gq.bookingId === cdBooking && gq.count === 8 && gq.candidateId === 'cd1', JSON.stringify(gq));
ok('… and the booking itself is untouched until someone frees the beds', r.bookings.some(k => k.id === cdBooking));
ok('a cancelled team with no beds booked just drops off', !r.requests.some(q => q.tripId === 'tt_off'));
mem.teamTrips = mem.teamTrips.map(t => t.id === 'ta_cd1' ? { ...t, status: 'active' } : t);
mem.candidates = [];   // the application was deleted in the portal
r = await call('getHospitality', H);
gq = r.requests.find(q => q.tripId === 'ta_cd1');
ok('a team whose application was deleted shows as deleted, with no link to the application', gq && gq.cancelled === 'deleted' && gq.bookingId === cdBooking && gq.candidateId === '', JSON.stringify(gq));
mem.teamTrips = mem.teamTrips.filter(t => t.id !== 'ta_cd1');
r = await call('getHospitality', H);
ok('… and so does one removed from the Teams Database', r.requests.find(q => q.tripId === 'ta_cd1').cancelled === 'deleted');
r = await call('hospDelete', [...H, 'booking', cdBooking]);
ok('freeing the beds deletes the booking, and the request goes', r.ok && !r.bookings.some(k => k.id === cdBooking) && !(r.requests || []).some(q => q.tripId === 'ta_cd1'));

console.log('=== the bed board: move, swap, place, take off ===');
mem['hosp:siemreap'] = {
  buildings: [{ id: 'b1', name: 'House' }],
  rooms: [{ id: 'r1', buildingId: 'b1', name: '1', style: 'mixed', notes: '', beds: [{ id: 'x1', label: 'A' }, { id: 'x2', label: 'B' }, { id: 'x3', label: 'C' }, { id: 'x4', label: 'D', out: true }] }],
  bookings: [
    { id: 'kA', category: 'guest', name: 'Ann', from: day(1), to: day(5), count: 1, males: 0, females: 1, bedIds: ['x1'], tripId: '' },
    { id: 'kB', category: 'guest', name: 'Ben', from: day(2), to: day(6), count: 1, males: 1, females: 0, bedIds: ['x2'], tripId: '' },
    { id: 'kC', category: 'guest', name: 'Cat', from: day(5), to: day(9), count: 1, males: 0, females: 1, bedIds: ['x1'], tripId: '' },
    { id: 'kD', category: 'team', name: 'Dee Team', from: day(1), to: day(3), count: 2, males: 1, females: 1, bedIds: [], tripId: '' },
    { id: 'kE', category: 'guest', name: 'Eve', from: day(7), to: day(9), count: 1, males: 0, females: 1, bedIds: ['x3'], tripId: '' },
  ],
};
const bedsOf = (r, id) => r.bookings.find(k => k.id === id).bedIds.join();
r = await call('hospMoveBed', ['kim', '1234', 'kA', 'x1', 'x3']);
ok('another ministry can’t move anyone', r.ok === false && r.err === 'not_authorized');
r = await call('hospMoveBed', [...H, 'kA', 'x1', 'x3']);
ok('a move to a free bed', r.ok && bedsOf(r, 'kA') === 'x3', JSON.stringify(r).slice(0, 120));
r = await call('hospMoveBed', [...H, 'kA', 'x3', 'x2']);
ok('a move onto someone sharing nights swaps the two', r.ok && bedsOf(r, 'kA') === 'x2' && bedsOf(r, 'kB') === 'x3');
r = await call('hospMoveBed', [...H, 'kB', 'x3', 'x1']);
ok('a swap that would put the other one in a third person’s bed is refused', r.ok === false && r.err === 'bed_taken' && r.with === 'Eve', JSON.stringify(r).slice(0, 120));
ok('… and nothing moved', bedsOf(await call('getHospitality', H), 'kB') === 'x3' && bedsOf(await call('getHospitality', H), 'kC') === 'x1');
r = await call('hospMoveBed', [...H, 'kA', 'x2', 'x4']);
ok('a bed out of use takes nobody', r.ok === false && r.err === 'bed_out');
r = await call('hospMoveBed', [...H, 'kA', 'x9', 'x1']);
ok('they have to be in the bed they move from', r.ok === false && r.err === 'not_in_bed');
r = await call('hospMoveBed', [...H, 'kD', '', 'x1']);
ok('someone not in a bed yet can be placed', r.ok && bedsOf(r, 'kD') === 'x1', JSON.stringify(r).slice(0, 120));
r = await call('hospMoveBed', [...H, 'kD', '', 'x2']);
ok('placing onto a taken bed is refused (no bed to swap back)', r.ok === false && r.err === 'bed_taken' && r.with === 'Ann');
r = await call('hospMoveBed', [...H, 'kA', 'x2', '']);
ok('taking someone off their bed', r.ok && bedsOf(r, 'kA') === '');
r = await call('hospMoveBed', [...H, 'kD', '', 'x2']);
ok('… frees it for the next', r.ok && bedsOf(r, 'kD') === 'x1,x2');
r = await call('hospMoveBed', [...H, 'kD', '', 'x3']);
ok('a booking with all its beds can’t take another', r.ok === false && r.err === 'all_placed');
r = await call('hospMoveBed', [...H, 'kA', '', '']);
ok('a move to nowhere from nowhere is refused', r.ok === false && r.err === 'bad_move');
r = await call('hospMoveBed', [...H, 'nope', '', 'x1']);
ok('an unknown booking is refused', r.ok === false && r.err === 'not_found');

console.log('=== importing a house from a spreadsheet ===');
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [] };
const ROWS = [
  { building: 'Old House', room: '102', style: 'male', bed: 'A', name: 'Student One', category: 'student' },
  { building: 'Old House', room: '102', style: 'male', bed: 'B', name: 'Staff Two', category: 'staff' },
  { building: 'Old House', room: '102', style: 'male', bed: 'C', name: '', category: '' },
  { building: 'Old House', room: '304', style: 'female', bed: 'D', name: 'Same Name', category: 'student' },
  { building: 'Old House', room: '304', style: 'female', bed: 'E', name: 'Same Name', category: 'student' },
  { building: 'Old House', room: '201', style: 'family', bed: 'A', name: 'Example Family', category: 'staff' },
  { building: 'Old House', room: '201', style: 'family', bed: 'B', name: 'Example Family', category: 'staff' },
  { building: 'Old House', room: '201', style: 'family', bed: 'C', name: 'Example Family', category: 'staff' },
  { building: 'Old House', room: '402', style: 'couple', bed: 'A', name: '', category: '' },
  { building: 'Old House', room: '402', style: 'couple', bed: 'B', name: '', category: '' },
  { building: 'Garden House', room: 'Unit 1', style: 'weird', bed: '', name: '', category: '' },
];
ok('only Hospitality (or an admin) may import', (await call('hospImport', ['kim', '1234', ROWS])).ok === false && mem['hosp:siemreap'].rooms.length === 0);
r = await call('hospImport', [...H, ROWS]);
ok('buildings, rooms and beds are made', r.ok && r.imported.buildings === 2 && r.imported.rooms === 5 && r.imported.beds === 10, JSON.stringify(r.imported));
const room = (n) => r.rooms.find(x => x.name === n);
ok('rooms keep their type; an unknown type is mixed; a room with no beds listed is still made', room('201').style === 'family' && room('Unit 1').style === 'mixed' && room('Unit 1').beds.length === 0 && room('102').beds.map(b => b.label).join() === 'A,B,C');
ok('everyone named is in their bed from today, staying (no leaving date)', r.imported.people === 5 && r.bookings.every(k => k.permanent && k.to === '' && k.from), JSON.stringify(r.bookings.map(k => k.name)));
const bk = (n) => r.bookings.filter(k => k.name === n);
ok('staff and students keep their kind', bk('Staff Two')[0].category === 'staff' && bk('Student One')[0].category === 'student');
ok('a family room’s rows with one name are one booking over its beds', bk('Example Family').length === 1 && bk('Example Family')[0].bedIds.length === 3 && bk('Example Family')[0].count === 3 && bk('Example Family')[0].family === true);
ok('in a dorm two people with one name stay two people', bk('Same Name').length === 2 && bk('Same Name').every(k => k.bedIds.length === 1));
r = await call('hospImport', [...H, ROWS]);
ok('importing again adds nothing twice, and says whose beds were already taken', r.ok && r.imported.rooms === 0 && r.imported.beds === 0 && r.imported.people === 0 && r.imported.skipped.length === 5 && r.bookings.length === 5, JSON.stringify(r.imported));
ok('an empty import is refused', (await call('hospImport', [...H, []])).err === 'empty');
r = await call('hospSave', [...H, 'booking', { category: 'student', name: 'Long Stay', from: day(1), permanent: true }]);
ok('a student or volunteer can stay without a leaving date too; a guest can’t', r.ok && r.saved.permanent === true && (await call('hospSave', [...H, 'booking', { category: 'guest', name: 'X', from: day(1), permanent: true }])).err === 'bad_record');

console.log('=== who of a team sleeps where ===');
mem['hosp:siemreap'] = { buildings: [{ id: 'b1', name: 'House' }],
  rooms: [{ id: 'r1', buildingId: 'b1', name: '1', style: 'mixed', notes: '', beds: [{ id: 'y1', label: 'A' }, { id: 'y2', label: 'B' }, { id: 'y3', label: 'C' }] }],
  bookings: [{ id: 'kP', category: 'guest', name: 'Pia', from: day(1), to: day(4), count: 1, males: 0, females: 1, bedIds: ['y3'], tripId: '' }] };
r = await call('hospSave', [...H, 'booking', { category: 'team', name: 'Example Team', from: day(1), to: day(4), count: 2, bedIds: ['y1'], bedNames: { y1: '  Max Member ', y9: 'Nobody', y3: 'Not theirs' } }]);
const kT = r.saved;
ok('a booking keeps who is in each of its beds — names for beds it doesn’t hold are dropped', r.ok && JSON.stringify(kT.bedNames) === JSON.stringify({ y1: 'Max Member' }), JSON.stringify(kT.bedNames));
r = await call('hospMoveBed', [...H, kT.id, 'y1', 'y2']);
ok('moving a person to another bed takes their name with them', r.ok && r.bookings.find(k => k.id === kT.id).bedNames.y2 === 'Max Member' && !r.bookings.find(k => k.id === kT.id).bedNames.y1, JSON.stringify(r.bookings.find(k => k.id === kT.id)));
r = await call('hospSave', [...H, 'booking', { ...r.bookings.find(k => k.id === kT.id), bedIds: ['y1', 'y2'], bedNames: { y1: 'Fay Member', y2: 'Max Member' } }]);
r = await call('hospMoveBed', [...H, kT.id, 'y2', 'y3']);
const tb = r.bookings.find(k => k.id === kT.id), pb = r.bookings.find(k => k.id === 'kP');
ok('a swap with someone else swaps the beds and keeps each name with its person', r.ok && tb.bedNames.y3 === 'Max Member' && tb.bedIds.includes('y3') && pb.bedIds.join() === 'y2', JSON.stringify([tb, pb]));
r = await call('hospMoveBed', [...H, kT.id, 'y3', '']);
ok('taking someone off a bed takes their name off it', r.ok && !r.bookings.find(k => k.id === kT.id).bedNames.y3 && r.bookings.find(k => k.id === kT.id).bedNames.y1 === 'Fay Member');
// a team's people, from its portal, come with its request
mem.teamTrips = [{ id: 'tt_names', campus: 'siemreap', name: 'Names Team', from: day(3), to: day(9), size: 4, status: 'active', candidateId: 'cdN', metrics: {}, reached: {} }];
mem.candidates = [{ id: 'cdN', type: 'team', name: 'Lee Leader', campus: 'siemreap', stage: 'arrived', portal: { form: { answers: { teamName: 'Names Team', leaderName: 'Lee Leader', coLeaders: [{ name: 'Co Leader', sex: 'f' }] } }, members: [{ name: 'Max Member', sex: 'm' }, { name: 'Lee Leader', sex: 'm' }, { name: 'Fay Member', sex: 'f' }], docs: [] } }];
r = await call('getHospitality', H);
const nq = r.requests.find(q => q.tripId === 'tt_names');
ok('a team’s request carries everyone on its portal list — leader, co-leaders, members — once each (the leader, listed again among the members, takes the sex given there)', nq && nq.people.map(p => p.name + ':' + p.sex).join() === 'Lee Leader:m,Co Leader:f,Max Member:m,Fay Member:f', JSON.stringify(nq && nq.people));
ok('… and nobody outside Hospitality gets them', (await call('getHospitality', ['tom', '1234'])).requests === undefined);

console.log('=== a group’s people ===');
r = await call('hospSave', [...H, 'booking', { category: 'student', name: 'DTS Example', from: day(1), to: day(60), count: 1, bedIds: [], people: [{ name: ' Sam Student ', sex: 'm' }, { name: 'sam student', sex: 'f' }, { name: '', sex: 'f' }, { name: 'Tia Student', sex: 'x' }] }]);
ok('a booking keeps its people — trimmed, one each, no blanks, a sex only if m or f — and holds a bed for each', r.ok && r.saved.people.map(p => p.name + ':' + p.sex).join() === 'Sam Student:m,Tia Student:' && r.saved.count === 2, JSON.stringify(r.saved.people));

console.log('=== staff beds ===');
mem['hosp:siemreap'] = { buildings: [{ id: 'b1', name: 'House' }],
  rooms: [{ id: 'r1', buildingId: 'b1', name: '1', style: 'mixed', notes: '', beds: [{ id: 's1', label: 'A' }, { id: 's2', label: 'B' }, { id: 's3', label: 'C' }, { id: 's4', label: 'D', out: true }] }],
  bookings: [{ id: 'kS', category: 'student', name: 'DTS Oct', from: day(-10), to: day(60), count: 1, bedIds: ['s3'], tripId: '' },
             { id: 'kOld', category: 'staff', name: 'Old Staff', from: day(-200), to: '', permanent: true, count: 1, bedIds: ['s2'], tripId: '' }] };
const sb = (r) => Object.fromEntries(r.bookings.filter(k => k.category === 'staff' && k.permanent).map(k => [k.bedIds[0], k.name]));
r = await call('hospStaffBeds', ['kim', '1234', { s1: 'Kim' }]);
ok('only Hospitality can set staff beds', r.ok === false && r.err === 'not_authorized');
r = await call('hospStaffBeds', [...H, { s1: '  Dara Pen ', s2: 'Old Staff' }]);
ok('a name on a bed makes a permanent staff booking from today; one already there stays as it was', r.ok && JSON.stringify(sb(r)) === JSON.stringify({ s2: 'Old Staff', s1: 'Dara Pen' }) && r.bookings.find(k => k.id === 'kOld').from === day(-200) && r.bookings.find(k => k.name === 'Dara Pen').from === day(0), JSON.stringify(sb(r)));
r = await call('hospStaffBeds', [...H, { s1: 'Old Staff', s2: 'Dara Pen' }]);
ok('swapping two staff moves their bookings — Old Staff keeps the date they came', r.ok && JSON.stringify(sb(r)) === JSON.stringify({ s1: 'Old Staff', s2: 'Dara Pen' }) && r.bookings.find(k => k.id === 'kOld').bedIds[0] === 's1' && r.bookings.find(k => k.id === 'kOld').from === day(-200) && r.bookings.filter(k => k.category === 'staff').length === 2, JSON.stringify(r.bookings.filter(k => k.category === 'staff')));
r = await call('hospStaffBeds', [...H, { s1: '', s2: 'Dara Pen' }]);
const gone = r.bookings.find(k => k.id === 'kOld');
ok('emptying a bed ends that staff booking today — the history stays', r.ok && !gone.permanent && gone.to === day(0) && JSON.stringify(sb(r)) === JSON.stringify({ s2: 'Dara Pen' }));
r = await call('hospStaffBeds', [...H, { s2: '' }]);
ok('a staff bed set today and emptied today just goes', r.ok && !r.bookings.some(k => k.name === 'Dara Pen'));
r = await call('hospStaffBeds', [...H, { s3: 'Somebody' }]);
ok('a bed someone else holds (the school) can’t be given to staff', r.ok === false && r.err === 'bed_taken' && r.with === 'DTS Oct');
ok('… nor a bed out of use', (await call('hospStaffBeds', [...H, { s4: 'Somebody' }])).err === 'bed_out');
ok('… nor a bed that isn’t there', (await call('hospStaffBeds', [...H, { zz: 'Somebody' }])).err === 'no_such_bed');
r = await call('hospStaffBeds', [...H, { s1: 'Kara' }]);
const kara = r.bookings.find(k => k.name === 'Kara');
ok('a staff bed is taken in the booking book: a booking for that bed is refused', (await call('hospSave', [...H, 'booking', { category: 'guest', name: 'G', from: day(30), to: day(32), count: 1, bedIds: ['s1'] }])).err === 'bed_taken' && kara.permanent);

console.log('=== guests and speakers ask from a link ===');
{
  const ask = (p) => call('stayRequest', ['siemreap', { name: 'Pastor Visit', category: 'speaker', from: day(40), to: day(44), males: 1, females: 1, phone: '+855 12 000 000', email: '', org: 'Example Church', notes: 'Vegetarian', ...p }]);
  ok('a guest or speaker asks for a room with no account', (await ask({})).ok === true);
  ok('… a name is needed', (await ask({ name: ' ' })).err === 'name_required');
  ok('… dates the right way round', (await ask({ to: day(39) })).err === 'bad_dates');
  ok('… not in the past', (await ask({ from: day(-10), to: day(-5) })).err === 'bad_dates');
  ok('… a phone or an email', (await ask({ phone: '', email: '' })).err === 'contact_required');
  { const fam = await ask({ name: 'Bo Family', males: 0, females: 0, family: true, people: 4 });
    const q = (await call('getHospitality', H)).requests.find(x => x.name === 'Bo Family');
    ok('a family says only how many: it arrives marked as a family, for four', fam.ok && q && q.family === true && q.size === 4, JSON.stringify(q));
    if (q) await call('hospStayStatus', [...H, q.stayId, 'declined']); }
  ok('… a real campus', (await call('stayRequest', ['nowhere', { name: 'X', from: day(40), to: day(41), phone: '1' }])).err === 'bad_campus');
  const n0 = (mem['stayReq:siemreap'] || { reqs: [] }).reqs.length;
  ok('a robot filling the hidden box is thanked and nothing is kept', (await ask({ website: 'http://spam.example' })).ok === true && mem['stayReq:siemreap'].reqs.length === n0);
  let r = await call('getHospitality', H);
  const q = r.requests.find(x => x.stayId);
  ok('it shows in Hospitality’s requests: who, guest or speaker, the dates, how many, how to reach them', q && q.name === 'Pastor Visit' && q.category === 'speaker' && q.from === day(40) && q.to === day(44) && q.size === 2 && q.males === 1 && q.phone === '+855 12 000 000' && q.org === 'Example Church' && q.notes === 'Vegetarian' && !q.bookingId, JSON.stringify(q));
  ok('… and only to Hospitality', (await call('getHospitality', ['tom', '1234'])).requests === undefined);
  r = await call('hospSave', [...H, 'booking', { category: 'speaker', name: q.name, from: q.from, to: q.to, males: 1, females: 1, stayId: q.stayId }]);
  ok('booking from it links the two — the request shows as booked', r.ok && r.saved.stayId === q.stayId && r.requests.find(x => x.stayId === q.stayId).bookingId === r.saved.id);
  ok('… booked once', (await call('hospSave', [...H, 'booking', { category: 'speaker', name: 'Again', from: q.from, to: q.to, stayId: q.stayId }])).err === 'already_booked');
  await ask({ name: 'Second Guest', category: 'guest' });
  r = await call('getHospitality', H);
  const q2 = r.requests.find(x => x.name === 'Second Guest');
  ok('a guest is a guest', q2 && q2.category === 'guest');
  ok('only Hospitality declines', (await call('hospStayStatus', ['tom', '1234', q2.stayId, 'declined'])).ok === false);
  r = await call('hospStayStatus', [...H, q2.stayId, 'declined']);
  ok('declining takes it off the list', r.ok && !r.requests.some(x => x.stayId === q2.stayId));
}

console.log('=== the guest is emailed: their request, then their booking (Dec 2026) ===');
{
  const http = await import('node:http');
  const got = []; let status = 200;
  const srv = http.createServer((req, res) => { let b = ''; req.on('data', c => b += c); req.on('end', () => {
    got.push({ auth: req.headers.authorization, body: JSON.parse(b || '{}') }); res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(status === 200 ? '{"id":"m1"}' : '{"message":"nope"}'); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const ask = (p) => call('stayRequest', ['siemreap', { name: 'Grace Visitor', category: 'guest', from: day(50), to: day(53), males: 0, females: 2, phone: '', email: 'grace@example.org', org: '', notes: '', ...p }]);
  let r = await ask({});
  ok('with no email key set, the request still goes in and nobody is emailed', r.ok === true && r.emailed === false && got.length === 0);
  let h = await call('getHospitality', H);
  ok('… and Hospitality’s page knows emails are off', h.mail === false);
  process.env.GP_EMAIL_KEY = 're_test_key'; process.env.GP_EMAIL_FROM = 'YWAM Siem Reap <stay@example.org>';
  process.env.GP_EMAIL_REPLY_TO = 'hospitality@example.org'; process.env.GP_EMAIL_URL = 'http://127.0.0.1:' + srv.address().port + '/emails';
  r = await ask({ name: 'Hope Guest' });
  const m1 = got[0];
  ok('sending the request emails them that we have it', r.ok && r.emailed === true && got.length === 1 && m1.body.to[0] === 'grace@example.org', JSON.stringify(m1 && m1.body));
  ok('… from the site’s address, with the key only in the header, replies to Hospitality', m1.auth === 'Bearer re_test_key' && m1.body.from === 'YWAM Siem Reap <stay@example.org>' && m1.body.reply_to === 'hospitality@example.org' && JSON.stringify(m1.body).indexOf('re_test_key') === -1);
  ok('… saying it isn’t a booking yet, with their dates and how many', /We have your request to stay at YWAM Siem Reap/.test(m1.body.subject) && /Hi Hope/.test(m1.body.text) && /not a booking yet/.test(m1.body.text) && /3 nights/.test(m1.body.text) && /2 people/.test(m1.body.text) && /<p/.test(m1.body.html));
  h = await call('getHospitality', H);
  const qh = h.requests.find(x => x.name === 'Hope Guest');
  ok('Hospitality sees it was emailed', h.mail === true && qh && qh.mail && qh.mail.got);
  r = await ask({ name: 'Phone Only', email: '', phone: '012 345 678' });
  ok('no email given → nothing sent', r.ok && r.emailed === false && got.length === 1);
  r = await ask({ name: 'Sokha Khmer', lang: 'km' });
  ok('filled in in Khmer → the email is in Khmer, with the English under it', r.emailed && /[\u1780-\u17FF]/.test(got[1].body.subject) && /សួស្តី/.test(got[1].body.text) && /Hi Sokha/.test(got[1].body.text));
  ok('… and one nobody may book yet can’t be "booked" by hand', (await call('hospStayMail', [...H, qh.stayId, 'booked'])).err === 'not_booked');
  got.length = 0;
  r = await call('hospSave', [...H, 'booking', { category: 'guest', name: qh.name, from: day(51), to: day(53), females: 2, count: 3, stayId: qh.stayId }]);
  const mb = got[0];
  ok('booking beds from it emails them that their room is booked', r.ok && r.mailed === 'sent' && got.length === 1 && /is booked/.test(mb.body.subject), JSON.stringify(r.mailed));
  ok('… with the booking’s own dates and beds (Hospitality moved the first night)', mb.body.text.indexOf('2 nights') > -1 && /3 beds for 2 people/.test(mb.body.text) && /If your plans change, just reply/.test(mb.body.text));
  h = await call('getHospitality', H);
  ok('… and the card says so', h.requests.find(x => x.stayId === qh.stayId).mail.booked);
  r = await call('hospSave', [...H, 'booking', { ...r.saved, notes: 'changed' }]);
  ok('changing the booking later sends nothing more', r.ok && !r.mailed && got.length === 1);
  r = await call('hospStayMail', [...H, qh.stayId, 'booked']);
  ok('Send again sends it again', r.ok && r.mailed === 'booked' && got.length === 2);
  ok('… only for Hospitality', (await call('hospStayMail', ['tom', '1234', qh.stayId, 'booked'])).ok === false);
  ok('… a request that isn’t there', (await call('hospStayMail', [...H, 'sr_nope', 'booked'])).err === 'not_found');
  const po = (await call('getHospitality', H)).requests.find(x => x.name === 'Phone Only');
  r = await call('hospSave', [...H, 'booking', { category: 'guest', name: po.name, from: po.from, to: po.to, females: 2, stayId: po.stayId }]);
  ok('booking one who gave no email sends nothing', r.ok && !r.mailed && got.length === 2);
  status = 500;
  const sk = (await call('getHospitality', H)).requests.find(x => x.name === 'Sokha Khmer');
  r = await call('hospSave', [...H, 'booking', { category: 'guest', name: sk.name, from: sk.from, to: sk.to, females: 2, stayId: sk.stayId }]);
  ok('an email the service refuses doesn’t stop the booking, and says so', r.ok && r.mailed === 'failed' && r.requests.find(x => x.stayId === sk.stayId).mail.bookedErr === 'refused');
  ok('… and Send again says it failed', (await call('hospStayMail', [...H, sk.stayId, 'booked'])).err === 'refused');
  status = 200;
  delete process.env.GP_EMAIL_KEY; delete process.env.GP_EMAIL_FROM; delete process.env.GP_EMAIL_REPLY_TO; delete process.env.GP_EMAIL_URL;
  srv.close();
}

console.log('=== a room fits more than its beds (Nov 2026) ===');
{
  mem['hosp:siemreap'] = { buildings: [{ id: 'b2', name: 'Second Building' }], rooms: [], bookings: [] };
  let r = await call('hospSave', [...H, 'room', { buildingId: 'b2', name: 'Apartment', style: 'female', beds: [{ label: 'A' }, { label: 'B' }, { label: '+1', spot: true }, { label: '+2', spot: true }] }]);
  const apt = r.ok && r.rooms.find(x => x.name === 'Apartment');
  ok('extra spaces past the beds are kept as spaces — the room fits 4', apt && apt.beds.length === 4 && apt.beds.filter(b => b.spot).map(b => b.label).join() === '+1,+2' && !apt.beds[0].spot);
  r = await call('hospSave', [...H, 'booking', { category: 'student', name: 'Girls', from: day(1), to: day(30), females: 4, bedIds: apt.beds.map(b => b.id) }]);
  ok('… and all four can be booked like beds', r.ok && r.saved.bedIds.length === 4);
}

console.log('=== a team’s new dates move its booking (Nov 2026) ===');
{
  mem.teamTrips = [{ id: 'tt_mv', campus: 'siemreap', name: 'Moving Team', from: day(10), to: day(20), size: 3, males: 1, females: 2, status: 'active', metrics: {} },
                   { id: 'tt_nb', campus: 'siemreap', name: 'Unbooked Team', from: day(40), to: day(45), size: 2, status: 'active', metrics: {} }];
  mem['hosp:siemreap'] = { buildings: [{ id: 'b3', name: 'House' }],
    rooms: [{ id: 'r3', buildingId: 'b3', name: '7', style: 'mixed', notes: '', beds: [{ id: 'x1', label: 'A' }, { id: 'x2', label: 'B' }, { id: 'x3', label: 'C' }] }],
    bookings: [{ id: 'kTeam', category: 'team', name: 'Moving Team', from: day(10), to: day(20), count: 3, bedIds: ['x1', 'x2'], bedNames: { x2: 'Bea' }, tripId: 'tt_mv' },
               { id: 'kG', category: 'guest', name: 'A Guest', from: day(21), to: day(24), count: 1, bedIds: ['x2'], tripId: '' }] };
  let r = await call('saveTeamTrip', ['tom', '1234', { id: 'tt_mv', campus: 'siemreap', name: 'Moving Team', from: day(12), to: day(23), size: 3, males: 1, females: 2, status: 'active', metrics: {} }]);
  ok('the Teams Database saves the new dates', r.ok);
  let h = await call('getHospitality', H);
  const k = h.bookings.find(x => x.id === 'kTeam');
  ok('the booking follows them — two days later in, three days later out', k.from === day(12) && k.to === day(23), k.from + '→' + k.to);
  ok('… a bed someone else holds on the new nights comes off it (to pick again), the rest stay', JSON.stringify(k.bedIds) === '["x1"]' && !(k.bedNames || {}).x2 && k.count === 3);
  const c = h.changes.find(x => x.tripId === 'tt_mv');
  ok('… and SR Hospitality is told: was, now, booked, the bed that came off, who and where', c && c.kind === 'dates' && c.was.from === day(10) && c.now.from === day(12) && c.now.to === day(23) && c.booked && c.dropped.join() === '7 B' && c.byName === 'Teams Tom' && c.via === 'teamsdb', JSON.stringify(c));
  r = await call('saveTeamTrip', ['tom', '1234', { id: 'tt_mv', campus: 'siemreap', name: 'Moving Team', from: day(13), to: day(23), size: 3, status: 'active', metrics: {} }]);
  h = await call('getHospitality', H);
  ok('another change soon after is the same line — from the first dates to the newest', h.changes.filter(x => x.tripId === 'tt_mv').length === 1 && h.changes.find(x => x.tripId === 'tt_mv').was.from === day(10) && h.changes.find(x => x.tripId === 'tt_mv').now.from === day(13));
  r = await call('saveTeamTrip', ['tom', '1234', { id: 'tt_mv', campus: 'siemreap', name: 'Moving Team', from: day(10), to: day(20), size: 3, status: 'active', metrics: {} }]);
  h = await call('getHospitality', H);
  ok('… and changed back, there is nothing to say', !h.changes.some(x => x.tripId === 'tt_mv') && h.bookings.find(x => x.id === 'kTeam').from === day(10));
  r = await call('saveTeamTrip', ['tom', '1234', { id: 'tt_nb', campus: 'siemreap', name: 'Unbooked Team', from: day(42), to: day(47), size: 2, status: 'active', metrics: {} }]);
  h = await call('getHospitality', H);
  const nb = h.changes.find(x => x.tripId === 'tt_nb');
  ok('a team not booked yet is noted too, as not booked', nb && nb.booked === false && nb.now.from === day(42));
  const boot = await call('getMyBoot', H);
  ok('the boot brings the changes to the Hospitality ministry (My Ministry, the bell) …', Array.isArray(boot.hospNews) && boot.hospNews.some(x => x.tripId === 'tt_nb'));
  ok('… and to nobody else', (await call('getMyBoot', ['kim', '1234'])).hospNews === null);
  ok('only Hospitality marks one seen', (await call('hospChangeDone', ['kim', '1234', nb.id])).ok === false);
  r = await call('hospChangeDone', [...H, nb.id]);
  ok('Got it takes it off the list', r.ok && !r.changes.some(x => x.id === nb.id));
}

console.log('=== someone archived leaves SR Hospitality (Nov 2026) ===');
{
  mem.staff.push({ ...st({ id: 'st_j', name: 'Judah Example', username: 'judah', dept: 'Community Service', ministry: 'Cafe' }), pinSalt: 'st_j', pinHash: mkHash('1234', 'st_j') });
  mem.staff.push({ ...st({ id: 'st_q', name: 'Quinn Example', username: 'quinn', dept: 'Community Service', ministry: 'Cafe' }), pinSalt: 'st_q', pinHash: mkHash('1234', 'st_q') });
  mem.staff.push({ ...st({ id: 'st_hr', name: 'Hara', username: 'hara', dept: 'Community Service', ministry: 'Cafe', hr: true }), pinSalt: 'st_hr', pinHash: mkHash('1234', 'st_hr') });
  mem['hosp:siemreap'] = { buildings: [{ id: 'b4', name: 'House' }],
    rooms: [{ id: 'r4', buildingId: 'b4', name: '203', style: 'male', notes: '', beds: [{ id: 'y1', label: 'A' }, { id: 'y2', label: 'B' }, { id: 'y3', label: 'C' }, { id: 'y4', label: 'D' }] }],
    bookings: [{ id: 'kQ', category: 'volunteer', name: 'Q Family', from: day(-30), to: '', permanent: true, count: 2, bedIds: ['y3', 'y4'], bedNames: { y3: 'Quinn Example', y4: 'Kid Example' }, people: [{ name: 'Quinn Example', sex: '' }, { name: 'Kid Example', sex: '' }], tripId: '' },
               { id: 'kT', category: 'team', name: 'Judah Example', from: day(1), to: day(5), count: 1, bedIds: [], tripId: '' }] };
  let r = await call('hospStaffBeds', [...H, { y1: 'judah example' }]);
  const jb = r.bookings.find(k => k.bedIds && k.bedIds[0] === 'y1');
  ok('a staff bed given by name knows who it is (staffId)', jb && jb.staffId === 'st_j');
  r = await call('hospSave', [...H, 'booking', { category: 'staff', name: 'Long Ago Bed', from: day(-90), permanent: true, count: 1, bedIds: ['y2'], staffId: 'st_j' }]);
  ok('a booking keeps its staffId', r.ok && r.saved.staffId === 'st_j');
  r = await call('hrArchive', ['hara', '1234', 'st_j', { reason: 'Finished' }]);
  ok('HR archives Judah', r.ok);
  let h = await call('getHospitality', H);
  ok('… the bed given today just goes, the one held for months ends today — both free', !h.bookings.some(k => k.id === jb.id) && h.bookings.find(k => k.name === 'Long Ago Bed').to === day(0) && !h.bookings.find(k => k.name === 'Long Ago Bed').permanent);
  ok('… a team or guest booking that happens to share the name is left alone', h.bookings.find(k => k.id === 'kT').to === day(5));
  const lc = h.changes.find(c => c.kind === 'left' && c.staffId === 'st_j');
  ok('… and SR Hospitality is told which beds came free', lc && lc.dropped.sort().join() === '203 A,203 B' && lc.byName === 'Hara', JSON.stringify(lc));
  r = await call('hrArchiveMany', ['hara', '1234', ['st_q'], { reason: 'Left' }]);
  h = await call('getHospitality', H);
  const q = h.bookings.find(k => k.id === 'kQ');
  ok('one of a family archived (several at once): just their bed comes free, the family stays', r.ok && q.permanent && JSON.stringify(q.bedIds) === '["y4"]' && !q.bedNames.y3 && q.people.map(p => p.name).join() === 'Kid Example' && q.count === 1);
  mem.staff.push({ ...st({ id: 'st_me', name: 'Mentee Example', username: 'mentee', dept: 'Community Service', ministry: 'Cafe', mentorId: 'st_z', mentorStatus: 'approved' }), pinSalt: 'st_me', pinHash: mkHash('1234', 'st_me') });
  mem.staff.push({ ...st({ id: 'st_z', name: 'Zed Mentor', username: 'zed', dept: 'Community Service', ministry: 'Cafe' }), pinSalt: 'st_z', pinHash: mkHash('1234', 'st_z') });
  mem.gpTasks = { lists: [{ id: 'gl1', scope: 'personal', ownerId: 'st_me', title: 'Mine', campus: 'siemreap', members: ['st_z', 'st_hr'] }],
    tasks: [{ id: 'gt1', listId: 'gl1', title: 'Open one', done: false, assignees: ['st_z', 'st_me'], assignedAt: { st_z: 'x', st_me: 'y' } },
            { id: 'gt2', listId: 'gl1', title: 'Done one', done: true, assignees: ['st_z'], assignedAt: { st_z: 'x' } }] };
  r = await call('hrArchive', ['hara', '1234', 'st_z', { reason: 'Left' }]);
  const me = mem.staff.find(x => x.id === 'st_me');
  ok('the rest of the app lets go too: a mentee of someone archived has no mentor (free to pick a new one)', r.ok && me.mentorId === '' && me.mentorStatus === '');
  ok('… open GP Tasks given to them let go of them, done ones keep their history', JSON.stringify(mem.gpTasks.tasks[0].assignees) === '["st_me"]' && !mem.gpTasks.tasks[0].assignedAt.st_z && JSON.stringify(mem.gpTasks.tasks[1].assignees) === '["st_z"]');
  ok('… and lists shared with them do too', JSON.stringify(mem.gpTasks.lists[0].members) === '["st_hr"]');
  mem.staff.push({ ...st({ id: 'st_dup', name: 'Kid Example', username: 'kid2', dept: 'Community Service', ministry: 'Cafe', active: false, awaiting: true }), pinSalt: 'st_dup', pinHash: mkHash('1234', 'st_dup') });
  r = await call('adminDeleteStaff', ['adam', '1234', 'st_dup']);
  h = await call('getHospitality', H);
  ok('deleting a sign-up never let in, with the same name as someone housed, frees nothing', r.ok && h.bookings.find(k => k.id === 'kQ').bedIds.length === 1);
}

console.log('=== a school is a group in SR Hospitality (Nov 2026) ===');
{
  mem['hosp:siemreap'] = { buildings: [{ id: 'b9', name: 'House' }], rooms: [{ id: 'r9', buildingId: 'b9', name: '9', style: 'mixed', notes: '', beds: [{ id: 'z1', label: 'A' }, { id: 'z2', label: 'B' }, { id: 'z3', label: 'C' }] }], bookings: [] };
  mem['dtsDb:siemreap'] = { schools: [{ id: 'sc1', year: 2027, name: 'January DTS', from: day(30), to: day(120) }] };
  mem.candidates = (mem.candidates || []).concat([
    { id: 'cs1', type: 'student', school: 'dts', campus: 'siemreap', name: 'Dana Student', stage: 'accepted', portal: { submittedAt: day(-10), form: { answers: { gender: 'Female' } } }, dts: {} },
    { id: 'cs2', type: 'student', school: 'dts', campus: 'siemreap', name: 'Eli Student', stage: 'accepted', portal: { submittedAt: day(-10), form: { answers: { gender: 'Male' } } }, dts: { arrive: day(28) } },
    { id: 'cs3', type: 'student', school: 'dts', campus: 'siemreap', name: 'Fay Applying', stage: 'applied', portal: { submittedAt: day(-10) } }]);
  let h = await call('getHospitality', H);
  let q = h.requests.find(x => x.schoolId === 'sc1');
  ok('the January DTS is a request like a team: its students accepted (m / f, each with the day they arrive), how many still applying', q && q.kind === 'school' && q.name === 'January DTS 2027' && q.size === 2 && q.males === 1 && q.females === 1 && q.applied === 1 && q.people.map(p => p.name + ':' + p.sex + ':' + (p.arrive || '-')).join() === 'Dana Student:f:-,Eli Student:m:' + day(28), JSON.stringify(q));
  ok('… from the first student’s arrival (earlier than the school) to the morning after its last day', q.from === day(28) && q.to === day(121));
  let r = await call('hospSave', [...H, 'booking', { category: 'student', name: q.name, from: q.from, to: q.to, females: 1, males: 1, count: 2, schoolId: 'sc1', bedIds: ['z1', 'z2'], people: q.people }]);
  ok('a booking for it links to the school — booked, with its beds', r.ok && r.saved.schoolId === 'sc1' && r.requests.find(x => x.schoolId === 'sc1').bookingId === r.saved.id && r.requests.find(x => x.schoolId === 'sc1').booked === 2);
  ok('… booked once', (await call('hospSave', [...H, 'booking', { category: 'student', name: 'Again', from: q.from, to: q.to, count: 1, schoolId: 'sc1' }])).err === 'already_booked');
  mem.candidates.find(c => c.id === 'cs3').stage = 'accepted';
  h = await call('getHospitality', H);
  q = h.requests.find(x => x.schoolId === 'sc1');
  ok('a student accepted after the booking: the request has 3, the booking 2 — Hospitality can see it is short', q.size === 3 && q.booked === 2 && q.applied === 0);
}

/* ---------- staff away: who is off base now and in the next 60 days (Dec 2026) ---------- */
{
  const dd = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
  const tr = (o) => ({ id: o.id, staffId: o.staffId, from: o.from, to: o.to, days: 3, workDays: 3, type: o.type || 'personal', reason: 'Private reason', coverage: 'Someone', status: o.status, created: '' });
  mem.trips = [
    tr({ id: 'a_now', staffId: 'st_c', from: dd(-2), to: dd(3), status: 'approved' }),
    tr({ id: 'a_now2', staffId: 'st_c', from: dd(4), to: dd(8), status: 'approved' }),
    tr({ id: 'a_soon', staffId: 'st_t', from: dd(10), to: dd(14), status: 'noted', type: 'outside' }),
    tr({ id: 'a_far', staffId: 'st_ov', from: dd(90), to: dd(95), status: 'approved' }),
    tr({ id: 'a_wait', staffId: 'st_m2', from: dd(5), to: dd(6), status: 'pending' }),
    tr({ id: 'a_no', staffId: 'st_ld', from: dd(5), to: dd(6), status: 'declined' }),
    tr({ id: 'a_done', staffId: 'st_ld', from: dd(-20), to: dd(-15), status: 'approved' }),
    tr({ id: 'a_gone', staffId: 'st_off', from: dd(-1), to: dd(2), status: 'approved' }),
    tr({ id: 'a_pp', staffId: 'st_pp', from: dd(-1), to: dd(2), status: 'approved' }),
  ];
  const h = await call('getHospitality', H);
  const ids = (h.away || []).map(x => x.staffId);
  ok('SR Hospitality is told who is off base now and in the next 60 days — approved, noted or still waiting, its own campus, active staff', JSON.stringify(ids) === JSON.stringify(['st_c', 'st_m2', 'st_t']), JSON.stringify(h.away));
  ok('… with names, dates and the kind, never the reason or the cover', h.away[0].name === 'Cafe Kim' && h.away[2].type === 'outside' && !/Private reason|Someone/.test(JSON.stringify(h.away)));
  ok('… two requests that follow on from each other are one time away: back after the second one ends', h.away[0].from === dd(-2) && h.away[0].to === dd(8) && h.away[0].parts === 2 && !h.away[0].wait, JSON.stringify(h.away[0]));
  ok('… one still waiting for a yes is shown, marked', h.away[1].wait === true && !h.away[2].wait);
}

console.log('=== Arrived, Not here yet, Left, rooms got ready (Dec 2026) ===');
{
  const cd = (n) => new Date(Date.now() + 7 * 3600e3 + n * 86400000).toISOString().slice(0, 10);   // the base's own day (Cambodia)
  let x = await call('hospSave', [...H, 'building', { name: 'Check House' }]);
  const bid = x.buildings.find(b => b.name === 'Check House').id;
  x = await call('hospSave', [...H, 'room', { name: 'C1', buildingId: bid, style: 'mixed', beds: [{ label: 'A' }, { label: 'B' }, { label: 'C' }, { label: 'D' }, { label: 'E' }] }]);
  const room = x.rooms.find(r => r.name === 'C1'), b = room.beds.map(y => y.id);
  const save = async (rec) => (await call('hospSave', [...H, 'booking', rec])).saved;
  const find = (r, id) => r.bookings.find(k => k.id === id);
  const leaver = await save({ category: 'guest', name: 'Leaving Early', from: cd(-2), to: cd(3), bedIds: [b[0]] });
  x = await call('hospCheck', [...H, 'out', leaver.id]);
  ok('Left: the stay ends this morning, so its bed is free tonight', x.ok && find(x, leaver.id).to === cd(0) && find(x, leaver.id).went === cd(0), JSON.stringify(find(x, leaver.id)));
  const taker = await save({ category: 'guest', name: 'Takes The Bed', from: cd(0), to: cd(2), bedIds: [b[0]] });
  ok('… and someone else can have that bed from tonight', !!taker);
  x = await call('hospCheck', [...H, 'undo', leaver.id]);
  ok('Undo left won’t give the bed back while someone else has it', x.ok === false && x.err === 'bed_taken' && x.with === 'Takes The Bed', JSON.stringify(x));
  await call('hospDelete', [...H, 'booking', taker.id]);
  x = await call('hospCheck', [...H, 'undo', leaver.id]);
  ok('… once it is free, Undo puts the leaving date back', x.ok && find(x, leaver.id).to === cd(3) && !find(x, leaver.id).went);
  ok('Left on a stay that hasn’t started is refused', (await call('hospCheck', [...H, 'out', (await save({ category: 'guest', name: 'Future', from: cd(5), to: cd(7), bedIds: [b[3]] })).id])).err === 'not_yet');
  const early = await save({ category: 'guest', name: 'Here Early', from: cd(2), to: cd(5), bedIds: [b[1]] });
  x = await call('hospCheck', [...H, 'in', early.id]);
  ok('Arrived early: the first night moves to today', x.ok && find(x, early.id).from === cd(0) && find(x, early.id).came === cd(0));
  ok('… Arrived twice is refused', (await call('hospCheck', [...H, 'in', early.id])).err === 'already');
  x = await call('hospCheck', [...H, 'undo', early.id]);
  ok('… Undo arrived puts the first night back', x.ok && find(x, early.id).from === cd(2) && !find(x, early.id).came);
  await save({ category: 'guest', name: 'Has C Tonight', from: cd(0), to: cd(1), bedIds: [b[2]] });
  const blocked = await save({ category: 'guest', name: 'Wants C Early', from: cd(1), to: cd(4), bedIds: [b[2]] });
  x = await call('hospCheck', [...H, 'in', blocked.id]);
  ok('Arrived early is refused when someone else has their bed tonight', x.ok === false && x.err === 'bed_taken' && x.with === 'Has C Tonight');
  const late = await save({ category: 'guest', name: 'Running Late', from: cd(0), to: cd(3), bedIds: [b[3]] });
  x = await call('hospCheck', [...H, 'late', late.id]);
  ok('Not here yet: the first night moves a day on', x.ok && find(x, late.id).from === cd(1) && !find(x, late.id).came);
  ok('… only once the day has come', (await call('hospCheck', [...H, 'late', late.id])).err === 'not_yet');
  const lateIn = await save({ category: 'guest', name: 'Came Late', from: cd(-1), to: cd(3) });
  x = await call('hospCheck', [...H, 'in', lateIn.id]);
  ok('Arrived a day late: the nights they didn’t come are given back', x.ok && find(x, lateIn.id).from === cd(0) && find(x, lateIn.id).came === cd(0));
  const lives = await save({ category: 'staff', name: 'Moving Out', from: cd(-60), permanent: true, bedIds: [b[4]] });
  x = await call('hospCheck', [...H, 'out', lives.id]);
  ok('Moved out: a stay with no leaving date ends today', x.ok && find(x, lives.id).permanent === false && find(x, lives.id).to === cd(0));
  x = await call('hospCheck', [...H, 'ready', room.id]);
  ok('a room marked ready after a stay', x.ok && x.ready && x.ready[room.id] === cd(0));
  ok('a room that doesn’t exist can’t be marked', (await call('hospCheck', [...H, 'ready', 'nope'])).err === 'not_found');
  ok('another ministry can’t mark anything', (await call('hospCheck', ['kim', '1234', 'out', leaver.id])).err === 'not_authorized');
  ok('a booking edited in the form keeps its Arrived', await (async () => { await call('hospCheck', [...H, 'in', early.id]); const r2 = await call('hospSave', [...H, 'booking', { ...find(await call('getHospitality', H), early.id), came: undefined, notes: 'Edited' }]); return r2.ok && find(r2, early.id).came === cd(0); })());
  // a team marked Arrived: its application is ticked Arrived too
  mem.teamTrips.push({ id: 'ta_cd9', candidateId: 'cd9', campus: 'siemreap', name: 'Arriving Team', from: cd(0), to: cd(8), size: 2, males: 1, females: 1, status: 'active', metrics: {} });
  mem.candidates.push({ id: 'cd9', type: 'team', name: 'Arriving Team', campus: 'siemreap', stage: 'practical', portal: { form: { answers: { teamName: 'Arriving Team' } }, docs: [] }, log: [] });
  const tb = await save({ category: 'team', name: 'Arriving Team', from: cd(0), to: cd(8), males: 1, females: 1, tripId: 'ta_cd9' });
  x = await call('hospCheck', [...H, 'in', tb.id]);
  const c9 = mem.candidates.find(c => c.id === 'cd9');
  ok('a team marked Arrived: its application is at Arrived, logged as from SR Hospitality', x.ok && c9.stage === 'arrived' && c9.log.some(l => /marked by SR Hospitality/.test(l.text)), c9.stage);
}

console.log('=== Hospitality hears of a new team on their phone (Dec 2026) ===');
{
  const cd = (n) => new Date(Date.now() + 7 * 3600e3 + n * 86400000).toISOString().slice(0, 10);
  const r = await call('saveTeamTrip', ['tom', '1234', { campus: 'siemreap', name: 'Brand New Team', from: cd(20), to: cd(30), size: 6, status: 'active' }]);
  const told = mem['hospTold:siemreap'] && mem['hospTold:siemreap'].trips;
  ok('a new team on the campus is noted once for Hospitality (and pushed)', r && r.ok !== false && told && Object.keys(told).length >= 1, JSON.stringify(r).slice(0, 120));
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
