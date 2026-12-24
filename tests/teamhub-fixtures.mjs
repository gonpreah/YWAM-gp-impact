/* The made-up teams and people of tests/test-team-hub.mjs and test-team-hub-ui.mjs. No name here is anyone's. */
import crypto from 'node:crypto';
export const day = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10);   // Cambodia's calendar
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
export const OT = 'Community Service|Outreach Teams';
export function seed(mem) {
  const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Community Service', ministry: 'Outreach Teams', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id } }, o);
  mem.staff = [mk({ id: 'lea', name: 'Lea Host', leads: [OT] }), mk({ id: 'sok', name: 'Sok Helper' }), mk({ id: 'adm', name: 'Ada Min', ministry: 'Cafe', isAdmin: true }), mk({ id: 'dir', name: 'Dir Serve', dept: 'Campus Leadership', ministry: 'Community Service' }),
    mk({ id: 'cho', name: 'Cho Vann', dept: 'Leadership Development', ministry: 'Church Partnerships' }), mk({ id: 'eva', name: 'Eva Reach', ministry: 'Evangelism', leads: ['Community Service|Evangelism'] }), mk({ id: 'hos', name: 'Hos Pita', dept: 'Skills Training', ministry: 'Hospitality', ministries: [OT] }),
    mk({ id: 'caf', name: 'Caf Fay', ministry: 'Cafe' }), mk({ id: 'fin', name: 'Fin Book', dept: 'Skills Training', ministry: 'Finances', leads: ['Skills Training|Finances'] }), mk({ id: 'poi', name: 'Poi Pet', campus: 'poipet', isAdmin: true }),
    { id: 'ap_h', kind: 'applicant', name: 'Pat Leader', username: 'pat', campus: 'siemreap', active: true, applicant: { type: 'team', candidateId: 'c_harb' }, pinSalt: 'ap_h', pinHash: H('1234', 'ap_h') }];
  const trip = (o) => Object.assign({ campus: 'siemreap', org: '', country: 'Canada', status: 'active', metrics: {}, reached: { male: null, female: null }, staff: '' }, o);
  mem.teamTrips = [
    trip({ id: 't_harb', candidateId: 'c_harb', name: 'Harbour Church', from: day(-8), to: day(6), size: 3 }),
    trip({ id: 't_riv', candidateId: 'c_riv', name: 'Riverside Youth', country: 'Australia', from: day(6), to: day(20), size: 14 }),
    trip({ id: 't_hill', candidateId: 'c_hill', name: 'Hilltop Fellowship', from: day(40), to: day(54), size: 9 }),
    trip({ id: 't_lake', name: 'Lakeview Friends', from: day(75), to: day(82), size: 6 }),
    trip({ id: 't_mill', candidateId: 'c_mill', name: 'Old Mill Team', from: day(-18), to: day(-5), size: 8, weeks: { 1: { metrics: { 'People Heard the Gospel': 120, Salvations: 7 }, reached: {} } }, metrics: { 'People Heard the Gospel': 120, Salvations: 7 } }),
    trip({ id: 't_val', name: 'Valley Team', country: 'Cambodia', from: day(-20), to: day(-12), size: 5, metrics: { 'People Heard the Gospel': 40 } }),
    trip({ id: 't_long', name: 'Long Ago Team', from: day(-120), to: day(-100), size: 7, metrics: {} }),
    trip({ id: 't_sea', candidateId: 'c_sea', name: 'Seaside Team', from: '', to: '', size: null }),
    trip({ id: 't_no', name: 'Cancelled Team', from: day(9), to: day(12), size: 4, status: 'cancelled' }),
    trip({ id: 't_poi', campus: 'poipet', name: 'Border Team', from: day(3), to: day(9), size: 4 })];
  const doc = (kind) => ({ id: 'd_' + kind, kind, name: 'SECRET-' + kind + '.pdf', mime: 'application/pdf', size: 1, added: day(-30) });
  const app = (id, o, p) => Object.assign({ id, type: 'team', campus: 'siemreap', name: 'x', email: 'secret@example.org', phone: '000 111 222', country: 'Canada', messenger: 'whatsapp' }, o, { portal: Object.assign({ submittedAt: day(-60) + 'T00:00:00Z', form: { answers: { teamName: o.team, leaderName: o.leader || 'Pat Leader', health: 'SECRET-HEALTH' } } }, p) });
  mem.candidates = [
    app('c_harb', { team: 'Harbour Church', stage: 'arrived', staffId: 'ap_h' }, { signLink: { hash: 'h' }, appLink: { hash: 'h' }, members: [{ id: 'm1', name: 'Ana Birch', sex: 'f' }, { id: 'm2', name: 'Ben Cole', sex: 'm' }], bdays: { m1: { md: day(2).slice(5), src: 'typed' }, m2: { md: day(-60).slice(5), src: 'typed' } } }),
    app('c_riv', { team: 'Riverside Youth', stage: 'docs', country: 'Australia', leader: 'Rio Lead' }, { docs: [doc('passports')], team: { call1: day(-30) }, signLink: { hash: 'h' }, members: [{ id: 'm1', name: 'Uma Fields', sex: 'f' }] }),
    app('c_hill', { team: 'Hilltop Fellowship', stage: 'applied', leader: 'Hal Top' }, {}),
    app('c_mill', { team: 'Old Mill Team', stage: 'arrived', leader: 'Mia Mill', archived: { at: day(-4), by: 'auto', left: day(-5) } }, {}),
    app('c_sea', { team: 'Seaside Team', stage: 'new', leader: 'Sea Lead' }, { submittedAt: null })];
  const visit = (o) => Object.assign({ freq: 'none', days: [], until: '', skip: [], people: 0, note: '', from: '15:00', to: '17:00' }, o);
  const LTN = 'Community Service|LTN', YDC = 'Youth Education|YDC';
  mem['outreach:siemreap'] = { mins: {}, scheds: {
    t_harb: { items: [visit({ id: 'v1', min: LTN, date: day(1), freq: 'daily', until: day(3) }), visit({ id: 'v2', min: YDC, date: day(0), from: '00:01', to: '23:58' }), visit({ id: 'v3', min: 'Community Service|Sry Noi', date: day(4) })],
      pub: { items: [], at: day(-9), by: 'lea' }, changed: false, coord: { v3: { ask: 'yes', ride: 'booked' } } },
    t_riv: { items: [visit({ id: 'v4', min: LTN, date: day(8) })], pub: null, changed: true, coord: { v4: { ask: 'no', ride: 'none' } } } } };
  mem['hosp:siemreap'] = { buildings: [{ id: 'b1', name: 'House' }], rooms: [{ id: 'r1', buildingId: 'b1', name: '101', style: 'mixed', beds: [{ id: 'x1', label: 'A' }] }], bookings: [
    { id: 'k1', category: 'team', name: 'Harbour Church', tripId: 't_harb', from: day(-8), to: day(6), count: 3, bedIds: [] }, { id: 'k2', category: 'team', name: 'Riverside Youth', tripId: 't_riv', from: day(6), to: day(20), count: 8, bedIds: [] }] };
  mem.gpTasks = { lists: [{ id: 'l_ot', campus: 'siemreap', scope: 'ministry', dept: 'Community Service', ministry: 'Outreach Teams', title: 'Outreach Teams', order: 0 }, { id: 'l_cho', campus: 'siemreap', scope: 'personal', ownerId: 'cho', title: 'Inbox', order: 1 }], tasks: [
    { id: 'k_ask', listId: 'l_ot', title: 'A team for River Church', notes: 'For their youth day\n📍 By the river', due: '', status: 'request', from: { id: 'cho', label: 'Church Partnerships' }, by: 'cho', created: day(-2) },
    { id: 'k_yes', listId: 'l_ot', title: 'Help paint the wall', status: 'open', from: { id: 'cho', label: 'Church Partnerships' }, by: 'cho', created: day(-6) },
    { id: 'k_own', listId: 'l_ot', title: 'Our own job', status: 'open', from: null, by: 'lea', created: day(-6) }, { id: 'k_done', listId: 'l_ot', title: 'Old ask', status: 'open', done: true, from: { id: 'cho', label: 'x' }, by: 'cho', created: day(-6) }, { id: 'k_cho', listId: 'l_cho', title: 'SECRET-INBOX', status: 'request', from: { id: 'lea', label: 'x' }, by: 'lea', created: day(-1) }] };
}
