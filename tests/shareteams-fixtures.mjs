/* The made-up teams and people of tests/test-share-teams.mjs and test-share-teams-ui.mjs. No name here is anyone's. */
import crypto from 'node:crypto';
export const day = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10);   // Cambodia's calendar
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const OT = 'Community Service|Outreach Teams';
export function seed(mem) {
  const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Community Service', ministry: 'Outreach Teams', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), created: '2025-01-01T00:00:00Z' }, o);
  const app = (id, cand, type) => ({ id, kind: 'applicant', name: 'Pat Leader', username: id, campus: 'siemreap', active: true, applicant: { type: type || 'team', candidateId: cand }, pinSalt: id, pinHash: H('1234', id) });
  mem.beta = { open: { shareteams: { at: '2026-12-30', by: 'ada' } } };   // open to everyone, but where a test puts it back in beta
  mem.staff = [mk({ id: 'ada', name: 'Ada Admin', isAdmin: true, dept: 'Skills Training', ministry: 'Technical' }), mk({ id: 'sophea', name: 'Sophea Host', leads: [OT] }), mk({ id: 'vuthy', name: 'Vuthy Host', campus: 'poipet', leads: [OT] }), mk({ id: 'pdir', name: 'Pich Director', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' }),
    mk({ id: 'caf', name: 'Caf Fay', ministry: 'Cafe' }), mk({ id: 'hos', name: 'Hos Pita', dept: 'Skills Training', ministry: 'Hospitality' }), mk({ id: 'phos', name: 'Pho Spita', campus: 'poipet', dept: 'Skills Training', ministry: 'Hospitality' }), mk({ id: 'pkit', name: 'Pi Kitchen', campus: 'poipet', dept: 'Skills Training', ministry: 'Culinary' }),
    app('pat', 'c_harb'), app('rae', 'c_new')];
  const trip = (o) => Object.assign({ campus: 'siemreap', org: '', country: 'Canada', status: 'active', metrics: {}, reached: { male: null, female: null }, staff: '' }, o);
  mem.teamTrips = [
    trip({ id: 'ta_c_harb', candidateId: 'c_harb', name: 'Harbour Church', from: day(20), to: day(30), size: 4, males: 1, females: 3 }),
    trip({ id: 't_hand', name: 'Grace Youth', from: day(12), to: day(22), size: 9, males: 4, females: 5, metrics: {} }),
    trip({ id: 't_river', campus: 'poipet', name: 'River Team', from: day(2), to: day(11), size: 6 })];
  const cand = (id, name, who, from, to, sent) => { const A = { teamName: name, location: 'Canada', leaderName: 'Pat Leader', size: 4, males: 1, females: 3, itinerary: [{ base: true, place: 'YWAM Siem Reap', from, to }] };
    return { id, type: 'team', campus: 'siemreap', name, staffId: who, stage: sent ? 'docs' : 'new', country: 'Canada', portal: Object.assign({ team: { flights: day(-3) }, members: [{ id: 'm1', name: 'Ana Birch', sex: 'f' }, { id: 'm2', name: 'Bea Cole', sex: 'f' }] }, sent ? { submittedAt: day(-20) + 'T00:00:00Z', form: { answers: A } } : { draft: A }) }; };
  mem.candidates = [cand('c_harb', 'Harbour Church', 'pat', day(20), day(30), true), cand('c_new', 'New Hope Team', 'rae', day(50), day(60), false)];
  const visit = (o) => Object.assign({ freq: 'none', days: [], until: '', skip: [], people: 0, note: '', from: '15:00', to: '17:00', min: 'Community Service|LTN' }, o);
  mem['outreach:siemreap'] = { mins: {}, scheds: { ta_c_harb: { items: [visit({ id: 'v1', date: day(21) }), visit({ id: 'v2', date: day(28) })], pub: null, changed: false }, t_hand: { items: [visit({ id: 'v3', date: day(14) }), visit({ id: 'v4', date: day(20) })], pub: null, changed: false } } };
  const beds = (n) => Array.from({ length: n }, (_, i) => ({ id: 'b' + i, label: String.fromCharCode(65 + i) }));
  const book = (n, bk) => ({ buildings: [{ id: 'h', name: 'House' }], rooms: [{ id: 'r1', buildingId: 'h', name: '101', style: 'female', beds: beds(n) }], bookings: bk });
  mem['hosp:siemreap'] = book(14, [{ id: 'k1', category: 'team', name: 'Harbour Church', tripId: 'ta_c_harb', from: day(20), to: day(30), count: 4, bedIds: [] }, { id: 'k2', category: 'team', name: 'Grace Youth', tripId: 't_hand', from: day(12), to: day(22), count: 9, bedIds: [] }]);
  mem['hosp:poipet'] = book(11, []);
}
