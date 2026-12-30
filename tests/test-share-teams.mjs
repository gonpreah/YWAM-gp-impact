/* One team, two campuses (Dec 2026, Andrew: "sharing teams throughout both campuses").

   Against the real api.js: the application's stop at the other campus becomes a request once it is sent in; the other campus says yes, offers
   other dates or can't; staff ask too (extra days, or splitting the team's dates — our own change only on a yes); on a yes the team is a team at
   both campuses (Teams Database, beds, schedule, chores names, who's here, its app) with one application; dates, names, head counts, cancelling
   and removing follow; each campus counts its own days and the two together count the team once; and nobody else gets any of it. */
import { REPO, tmpDir } from './env.mjs';
import { seed, day } from './shareteams-fixtures.mjs';
import fs from 'node:fs';
import vm from 'node:vm';

const TMP = tmpDir('share-teams');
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
process.env.GP_SEED_DATA = 'off';
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem;
const api = await import(TMP + '/api.js');
const reset = () => { Object.keys(mem).forEach(k => delete mem[k]); seed(mem); };
async function call(fn, who, ...args) { const res = await api.default({ method: 'POST', json: async () => ({ fn, args: who ? [who, '1234', ...args] : args }), headers: new Map() }, {}); return await res.json().catch(() => null); }
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); } }
const raw = (id) => (mem.teamTrips || []).find(t => t.id === id);
const share = (trip) => ((mem.teamShares || {}).list || []).find(x => x.tripId === trip);
const cand = (id) => mem.candidates.find(c => c.id === id);
const itin = (id) => { const p = cand(id).portal; return ((p.form && p.form.answers) || p.draft).itinerary; };
const HOME = 'ta_c_harb', STOP = 'sh_ta_c_harb';
const act = async (who, trip, op, q) => { const b = await call('teamShareDo', who, op, Object.assign({ id: (share(trip) || {}).id, trip }, q)); return b; };

console.log('=== the application ===');
reset();
let r = await call('portalTeamStop', 'rae', { from: day(60), to: day(65) });
ok('a team still writing its application picks the other campus: a stop with its dates, on the trip answer', r.ok && itin('c_new')[1].campus === 'poipet' && itin('c_new')[1].from === day(60) && itin('c_new')[1].place === 'YWAM Poipet', r);
ok('… and nobody is asked before it is sent in', !share('ta_c_new'));
r = await call('portalTeamStop', 'rae', { op: 'no' });
ok('“Not this time” takes it off and is remembered', r.ok && itin('c_new').length === 1 && itin('c_new')[0].other === 'no');
r = await call('portalSaveDraft', 'rae', { teamName: 'New Hope Team', itinerary: [{ place: 'x', from: day(50), to: day(60) }, { place: 'ywam poipet', from: day(60), to: day(63) }, { place: 'Phnom Penh', from: day(63), to: day(66) }] });
ok('a typed place that is plainly the other campus is that campus; another place stays a place', r.ok && itin('c_new')[1].campus === 'poipet' && itin('c_new')[2].campus === undefined && itin('c_new')[2].place === 'Phnom Penh', itin('c_new'));
r = await call('portalTeamStop', 'pat', { from: day(30), to: day(36) });
ok('a team that has applied picks it from its dashboard: the request goes out', r.ok && share(HOME) && share(HOME).st === 'asked' && share(HOME).to === 'poipet' && share(HOME).via === 'team', share(HOME));
ok('… the team sees it was asked', r.application.share && r.application.share.st === 'asked' && r.application.share.campus === 'poipet' && r.application.share.from === day(30));
ok('… and it is no team in Poipet yet', !raw(STOP) && !(await call('getTeamTrips', 'vuthy', 'poipet')).trips.some(t => t.name === 'Harbour Church'));

console.log('\n=== the request ===');
let b = await call('getMyBoot', 'vuthy');
ok('Poipet’s Outreach Teams hear of it when they open the app', b.teamShare && b.teamShare.items.some(i => i.k === 'ask' && i.name === 'Harbour Church' && i.campus === 'siemreap'), b.teamShare);
b = await call('getMyBoot', 'pdir'); ok('… so does Poipet’s Campus Director', b.teamShare && b.teamShare.items.some(i => i.k === 'ask'));
b = await call('getMyBoot', 'caf'); ok('… nobody else', !b.teamShare);
b = await call('teamShareBoard', 'vuthy');
let sh = b.shares[0];
ok('what they need to decide: nights, people, free beds, who else is there', b.ok && sh.mayAnswer && !sh.mayAsk && sh.size === 4 && sh.free === 11 && sh.others.length === 0, sh);
ok('… and no private answers, papers or people’s names', !/Ana Birch|passport|staffId|answers/i.test(JSON.stringify(b)));
r = await act('sophea', HOME, 'answer', { a: 'yes' }); ok('the campus that asks can’t say yes for the other', !r.ok && r.err === 'not_authorized');
r = await act('pdir', HOME, 'answer', { a: 'yes' }); ok('leadership reads, it doesn’t answer', !r.ok);
r = await act('vuthy', HOME, 'answer', { a: 'other', from: day(31), to: day(35), note: 'Better for us' });
ok('they offer other dates', r.ok && share(HOME).st === 'offered' && !raw(STOP));
r = await call('portalBoot', 'pat'); ok('the team sees the other dates and the note', r.application.share.st === 'offered' && r.application.share.offer.from === day(31) && r.application.share.note === 'Better for us');
r = await call('portalTeamStop', 'pat', { op: 'take' });
ok('its leader takes them: it is on', r.ok && r.application.share.st === 'yes' && share(HOME).st === 'yes' && raw(STOP) && raw(STOP).from === day(31), [share(HOME), raw(STOP)]);

console.log('\n=== a team at both campuses ===');
ok('its own row at Poipet, tied to the home row, with no application of its own', raw(STOP).campus === 'poipet' && raw(STOP).shareOf === HOME && !raw(STOP).candidateId && raw(STOP).size === 4);
ok('… Siem Reap’s dates are as they were', raw(HOME).from === day(20) && raw(HOME).to === day(30));
ok('… and the application has the stop with the new dates', itin('c_harb')[1].from === day(31) && cand('c_harb').portal.stop.campus === 'poipet');
let T = (await call('getTeamTrips', 'vuthy', 'poipet')).trips.find(t => t.id === STOP);
ok('Poipet’s Teams Database has it, with its application', T && T.name === 'Harbour Church' && T.candidateId === 'c_harb');
let ho = await call('getHospitality', 'phos'); let q = ho.requests.find(x => x.tripId === STOP);
ok('Poipet’s hospitality gets the request for beds, with the people', q && q.from === day(31) && q.to === day(35) && q.size === 4 && q.people.some(p => p.name === 'Ana Birch'), q);
await call('hospSave', 'phos', 'booking', { category: 'team', name: 'Harbour Church', tripId: STOP, from: day(31), to: day(35), count: 4, females: 3, males: 1 });
ok('… its beds are kept apart from Siem Reap’s', cand('c_harb').portal.stop.rooms && cand('c_harb').portal.stop.rooms.beds === 4, cand('c_harb').portal);
await call('hospSave', 'hos', 'booking', Object.assign({}, mem['hosp:siemreap'].bookings[0], { count: 4 }));
ok('… and Siem Reap’s from Poipet’s', cand('c_harb').portal.rooms.from === day(20) && cand('c_harb').portal.stop.rooms.from === day(31));
const v = (id, d) => ({ id, min: 'Community Service|LTN', date: d, from: '09:00', to: '11:00', freq: 'none' });
r = await call('outreachSaveSched', 'vuthy', 'poipet', STOP, { items: [Object.assign(v('p1', day(32)), { min: '', title: 'Border visit' })] }, 'publish');
ok('Poipet publishes its schedule for the team', r.ok, r);
await call('outreachSaveSched', 'sophea', 'siemreap', HOME, { items: [v('s1', day(21))] }, 'publish');
await call('outreachBoard', 'sophea', 'siemreap'); await call('outreachBoard', 'vuthy', 'poipet');
let boot = await call('portalViewAs', 'sophea', { candidateId: 'c_harb' });
const vis = (o) => ((o && o.visits) || []).filter(x => !x.base).map(x => x.campus + ' ' + x.date);
ok('the team reads both schedules, each day saying which campus', JSON.stringify(vis(boot.application.outreach)) === JSON.stringify(['siemreap ' + day(21), 'poipet ' + day(32)]), vis(boot.application.outreach));
const TA = await call('teamAppView', 'vuthy', 'c_harb');
ok('Poipet’s Outreach Teams can open the team’s app too', TA.ok, TA);
ok('… its whole stay, both campuses, both sets of weeks', TA.team.from === day(20) && TA.team.to === day(35) && TA.team.stops.length === 2 && TA.weeks.some(w => w.n === 's1' && w.campus === 'poipet') && TA.weeks[0].n === 1, TA.team);
const sunday = (iso) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.toISOString().slice(0, 10); };
r = await call('getDuty', 'pkit', 'kitchen', sunday(day(32)));
ok('Poipet’s kitchen finds their names for that week', (r.people || []).some(g => g.kind === 'team' && g.label === 'Harbour Church' && g.names.includes('Ana Birch')), r.people);
mem['hosp:poipet'].bookings[0].from = day(-1);
r = await call('getWhosHere', 'vuthy', 'poipet'); ok('who’s here has them once they sleep there', r.groups.team[0] && r.groups.team[0].name === 'Harbour Church' && r.groups.team[0].candidateId === 'c_harb');
r = await call('whosHereTeamPhotos', 'pkit', 'c_harb'); ok('… with their faces', r.ok, r);
mem['hosp:poipet'].bookings[0].from = day(31);
r = await call('thGet', 'vuthy'); const hub = r.teams.find(t => t.id === STOP);
ok('Poipet’s Dashboard asks only for its own part: the beds and the schedule', hub && hub.items.map(i => i.k).join() === 'rooms,schedule', hub);

console.log('\n=== what changes follows ===');
r = await call('portalTeamQuick', 'pat', { from: day(20), to: day(30), size: 6, males: 2, females: 4 });
ok('more people: both campuses, and both bookings', raw(HOME).size === 6 && raw(STOP).size === 6 && mem['hosp:poipet'].bookings[0].count === 6, [raw(STOP), mem['hosp:poipet'].bookings[0]]);
r = await call('portalTeamStop', 'pat', { from: day(32), to: day(37) });
ok('new dates at the second campus: its row and its beds move, still a yes', share(HOME).st === 'yes' && raw(STOP).from === day(32) && raw(STOP).to === day(37) && mem['hosp:poipet'].bookings[0].from === day(32), raw(STOP));
T = Object.assign({}, (await call('getTeamTrips', 'vuthy', 'poipet')).trips.find(t => t.id === STOP), { from: day(30), to: day(36), name: 'Wrong Name', size: 99 });
r = await call('saveTeamTrip', 'vuthy', T);
ok('Poipet changes its own days in the Teams Database; the name and head count stay the team’s', raw(STOP).from === day(30) && raw(STOP).name === 'Harbour Church' && raw(STOP).size === 6 && !raw(STOP).candidateId && raw(STOP).shareOf === HOME, raw(STOP));
ok('… the application follows, and Siem Reap’s days do not', itin('c_harb')[1].from === day(30) && raw(HOME).to === day(30));
r = await call('portalTeamQuick', 'pat', { from: day(22), to: day(33) });
ok('the home days move and the stop that began on the leaving day moves with it', raw(HOME).to === day(33) && raw(STOP).from === day(33) && raw(STOP).to === day(39), [raw(HOME), raw(STOP)]);
r = await call('saveTeamTrip', 'vuthy', Object.assign({}, raw(HOME), { campus: 'poipet' })); ok('Poipet can’t take over Siem Reap’s row', !r.ok && raw(HOME).campus === 'siemreap');

console.log('\n=== numbers: each campus its own days, YWAM GP once ===');
cand('c_harb').stage = 'arrived';
mem.teamTrips.forEach(t => { if (t.id === HOME) { t.from = day(-16); t.to = day(-9); } if (t.id === STOP) { t.from = day(-9); t.to = day(-3); } });
r = await call('teamAppView', 'sophea', 'c_harb');
ok('the team’s weeks at Poipet have started', r.weeks.find(w => w.n === 's1').open);
r = await call('portalSaveTeamWeek', 'pat', 1, { Salvations: 5 }); ok('a week at Siem Reap is Siem Reap’s', raw(HOME).metrics.Salvations === 5, r);
r = await call('portalSaveTeamWeek', 'pat', 's1', { Salvations: 2 }); ok('a week at Poipet is Poipet’s', raw(STOP).metrics.Salvations === 2 && raw(HOME).metrics.Salvations === 5 && raw(STOP).shareOf === HOME, r);
const box = { console }; vm.createContext(box);
vm.runInContext(fs.readFileSync(REPO + '/public/taxonomy.js', 'utf8') + '\n' + fs.readFileSync(REPO + '/public/rollup.js', 'utf8'), box);
const sum = (E, ids, m) => { box.E = E; box.ids = ids; box.m = m; return vm.runInContext('gpRollup({entries:E, week:53}).outreachRollup(ids, m)', box); };
const years = new Set([day(-9), day(-3)].map(d => +d.slice(0, 4)).concat([+day(5).slice(0, 4)])); let sr = 0, pp = 0, both = 0, vb = 0, sb = 0, dr = 0;
for (const y of years) { const E = (await call('getData', null, '', y)).entries; sr += sum(E, ['siemreap'], 'Teams Hosted') || 0; pp += sum(E, ['poipet'], 'Teams Hosted') || 0; both += sum(E, ['poipet', 'siemreap'], 'Teams Hosted') || 0; vb += sum(E, ['poipet', 'siemreap'], 'Volunteers Mobilized') || 0; sb += sum(E, ['poipet', 'siemreap'], 'Salvations') || 0;
  box.E = E; dr += vm.runInContext("gpRollup({entries:E, week:53}).drillRows(function(c,d,m,x){ return x==='Teams Hosted'; }).reduce(function(a,r){ return a+r.total; }, 0)", box); }
const hosted = mem.teamTrips.filter(t => t.to && !t.deleted);
ok('each campus counts the team', sr === hosted.filter(t => t.campus === 'siemreap').length && pp === hosted.filter(t => t.campus === 'poipet').length, [sr, pp]);
ok('YWAM GP counts the team once', both === sr + pp - 1, [both, sr, pp]);
ok('… its people once', vb === hosted.filter(t => !t.shareOf).reduce((a, t) => a + (t.size || 0), 0), vb);
ok('… and every salvation', sb === 7, sb);
ok('the rows behind the total still add up to it', dr === both, dr);

console.log('\n=== staff ask: split the dates ===');
reset();
r = await act('caf', 't_hand', 'ask', { how: 'split', when: 'after', from: day(18), to: day(22) }); ok('another ministry can’t', !r.ok);
r = await act('sophea', 't_hand', 'check', { how: 'split', when: 'after', from: day(18), to: day(22) });
ok('first: what would fall outside the days we keep', r.ok && r.loses.n === 1 && r.loses.visits[0].date === day(20) && r.loses.beds === 9 && r.loses.nights === 4, r);
r = await act('sophea', 't_hand', 'ask', { how: 'split', when: 'after', from: day(18), to: day(23) }); ok('a split keeps the same nights in all', !r.ok && r.err === 'bad_split');
r = await act('sophea', 't_hand', 'ask', { how: 'add', when: 'after', from: day(18), to: day(25) }); ok('added days can’t sit on top of ours', !r.ok && r.err === 'overlap');
r = await act('sophea', 't_hand', 'ask', { how: 'split', when: 'after', from: day(18), to: day(22), note: 'Can you take this team for these dates?' });
sh = r.shares.find(x => x.trip === 't_hand');
ok('asked, with the note', r.ok && sh.st === 'asked' && sh.note.startsWith('Can you take'));
ok('… our own dates have not changed', raw('t_hand').to === day(22) && sh.keep.to === day(18) && mem['hosp:siemreap'].bookings[1].to === day(22));
r = await act('sophea', 't_hand', 'ask', { how: 'add', when: 'after', from: day(22), to: day(25) }); ok('one request at a time', !r.ok && r.err === 'already');
r = await act('vuthy', 't_hand', 'back', {}); ok('only the side that asked takes it back', !r.ok);
r = await act('sophea', 't_hand', 'back', {}); ok('it can be taken back while it waits', r.ok && share('t_hand').st === 'off' && !r.shares.length);
await act('sophea', 't_hand', 'ask', { how: 'split', when: 'after', from: day(18), to: day(22) });
r = await act('vuthy', 't_hand', 'answer', { a: 'other', from: day(19), to: day(23) });
ok('Poipet offers a day later: what we would keep changes with it', r.shares[0].keep.to === day(19), r.shares[0]);
r = await act('vuthy', 't_hand', 'take', {}); ok('they can’t take their own offer', !r.ok);
r = await act('sophea', 't_hand', 'take', {});
ok('we take it: our days, our beds, and the team at Poipet', raw('t_hand').to === day(19) && mem['hosp:siemreap'].bookings[1].to === day(19) && raw('sh_t_hand').from === day(19) && raw('sh_t_hand').to === day(23), [raw('t_hand'), raw('sh_t_hand')]);
sh = r.shares[0]; ok('… and what is still planned outside our days stays in sight', sh.loses && sh.loses.n === 1 && sh.loses.visits[0].date === day(20), sh.loses);
await act('sophea', HOME, 'ask', { how: 'split', when: 'before', from: day(20), to: day(24) });
await act('vuthy', HOME, 'answer', { a: 'yes' });
ok('a split first, for a team with an application: its trip answer changes on the yes', raw(HOME).from === day(24) && raw(STOP).to === day(24) && itin('c_harb')[0].from === day(24) && itin('c_harb')[1].campus === 'poipet', itin('c_harb'));
r = await call('portalBoot', 'pat'); ok('… and the team is told', r.application.share.st === 'yes' && r.application.share.from === day(20));

console.log('\n=== the handover ===');
r = await act('vuthy', HOME, 'hand', { date: day(24), time: '09:00', how: 'Van from Poipet', who: 'Dara' });
ok('the travel day, set by either side', r.ok && r.shares.find(x => x.trip === HOME).travel.how === 'Van from Poipet');
r = await act('sophea', HOME, 'note', { text: 'They love working with kids.' });
ok('a note carries the name and the campus', r.ok && (sh = r.shares.find(x => x.trip === HOME)).msgs[0].name === 'Sophea Host' && sh.msgs[0].campus === 'siemreap');
b = await call('getMyBoot', 'vuthy'); ok('… and waits in the other side’s bell', b.teamShare.items.some(i => i.k === 'note' && i.who === 'Sophea Host'));
r = await act('pdir', HOME, 'note', { text: 'x' }); ok('leadership only reads it', !r.ok);
r = await call('portalBoot', 'pat'); ok('the team sees its travel day, never the notes', r.application.share.travel.time === '09:00' && !/working with kids/.test(JSON.stringify(r)));

console.log('\n=== not this time, cancelled, removed ===');
r = await act('vuthy', HOME, 'answer', { a: 'no', note: 'Full that week' });
ok('they can’t after all: the row goes, with its beds left for Hospitality to free', r.ok && raw(STOP).deleted && raw(STOP).shareOf === HOME && !raw(STOP).candidateId && !cand('c_harb').portal.stop);
ok('… Siem Reap still has the team', (await call('getTeamTrips', 'sophea', 'siemreap')).trips.some(t => t.id === HOME && t.candidateId === 'c_harb'));
await act('sophea', HOME, 'ask', { how: 'add', when: 'after', from: day(30), to: day(34) }); await act('vuthy', HOME, 'answer', { a: 'yes' });
ok('asked again and yes: the same row comes back', raw(STOP) && !raw(STOP).deleted && raw(STOP).from === day(30));
cand('c_harb').archived = null; r = await call('hrArchiveCandidate', 'sophea', 'c_harb', { reason: 'Not coming' });
ok('the application is closed: both campuses’ teams are cancelled', raw(HOME).status === 'cancelled' && raw(STOP).status === 'cancelled', [r && r.err, raw(STOP)]);
r = await call('hrArchiveCandidate', 'sophea', 'c_harb', null); ok('… and opened again: both are back', raw(HOME).status === 'active' && raw(STOP).status === 'active');
r = await call('portalTeamStop', 'pat', { op: 'no' }); ok('the team takes the visit off: the row goes, the home stays', raw(STOP).deleted && raw(HOME).status === 'active' && share(HOME).st === 'off', r);
r = await call('deleteTeamTrip', 'sophea', 't_hand'); ok('a team deleted at home goes at the other campus too', raw('t_hand').deleted && raw('sh_t_hand').deleted);

console.log('\n=== nobody else ===');
console.log('\n=== in beta: only those who test it ===');
{ const keep = JSON.stringify(mem); reset(); mem.beta = {};
  r = await call('teamShareBoard', 'vuthy'); ok('Outreach Teams’ people are told it is in beta', !r.ok && r.err === 'beta'); b = await call('getMyBoot', 'vuthy'); ok('… and their app says nothing of it', !b.teamShare);
  r = await call('portalTeamStop', 'pat', { from: day(30), to: day(36) }); ok('a team can’t pick it yet', !r.ok && r.err === 'beta'); r = await call('portalBoot', 'pat'); ok('… and isn’t offered it', r.ok && r.shareOn === false && !r.application.share);
  r = await call('portalUpdateAnswers', 'pat', Object.assign({}, mem.candidates[0].portal.form.answers, { itinerary: [{ base: true, place: 'YWAM Siem Reap', from: day(20), to: day(30) }, { place: 'Poipet', from: day(30), to: day(33) }] })); ok('Poipet typed as any other place asks nobody', !share(HOME), share(HOME));
  r = await call('portalBoot', 'sophea'); ok('the portal’s staff side: off for staff', r.ok && r.shareOn === false); r = await call('portalBoot', 'ada'); ok('… on for a tester', r.ok && r.shareOn === true); r = await call('portalViewAs', 'ada', { candidateId: 'c_harb' }); ok('… who sees the team’s card through View as applicant', r.ok && r.shareOn === true);
  r = await call('teamShareDo', 'ada', 'ask', { trip: 't_hand', how: 'split', when: 'after', from: day(18), to: day(22), note: '' }); ok('a tester can ask', r.ok && share('t_hand').st === 'asked', r); r = await call('teamShareDo', 'ada', 'answer', { id: share('t_hand').id, a: 'yes' }); ok('… and answer', r.ok && !!raw('sh_t_hand'));
  Object.keys(mem).forEach((k) => delete mem[k]); Object.assign(mem, JSON.parse(keep)); }

console.log('\n=== Teams on campus: both campuses ===');
{ const keep = JSON.stringify(mem); reset(); r = await call('getTeamsHere', 'caf'); const names = (L) => L.map((g) => g.name).join();
  ok('any staff member gets both campuses’ teams coming, beds booked or not', r.ok && names(r.at.siemreap.coming) === 'Grace Youth,Harbour Church' && names(r.at.poipet.coming) === 'River Team', r.at); ok('… name, days and how many, nothing else', Object.keys(r.at.poipet.coming[0]).sort().join() === 'count,from,name,to');
  mem.teamTrips.find((x) => x.id === 't_river').from = day(-1); r = await call('getTeamsHere', 'caf'); ok('… and the one here now', names(r.at.poipet.here) === 'River Team' && !r.at.poipet.coming.length, r.at.poipet);
  b = await call('getMyBoot', 'phos'); ok('Poipet has it among its first apps once a team is here or coming', b.teamsHere === true); mem.teamTrips = mem.teamTrips.filter((x) => x.campus !== 'poipet'); b = await call('getMyBoot', 'phos'); ok('… not without', b.teamsHere === false);
  r = await call('getTeamsHere', 'pat'); ok('not for a team', !r.ok);
  Object.keys(mem).forEach((k) => delete mem[k]); Object.assign(mem, JSON.parse(keep)); }

for (const who of ['caf', 'pat']) { r = await call('teamShareBoard', who); ok(who + ' gets none of the shared teams', !r.ok && !r.teams); r = await call('teamShareDo', who, 'note', { id: share(HOME).id, text: 'x' }); ok('… and can do nothing there', !r.ok); }
b = await call('teamShareBoard', 'pdir'); ok('leadership sees the calendar', b.ok && b.teams.length && !b.run.length);
ok('a team with one stop is as it always was', !('shareOf' in raw('t_river')) && b.teams.find(t => t.id === 't_river').of === '');

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
