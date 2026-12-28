/* Outreach schedules and the ministries directory (api.js "Outreach schedules", public/teams/36-outreach.js) — the server.

   Against the real api.js: who reads (staff of the campus, admins any) and who writes (Outreach Teams, admins); a ministry's
   directory entry is held to its shape; a team's schedule is kept per team from the Teams Database; a visit can repeat every
   day or every week until the team leaves, and a day can be taken out; publishing copies the schedule, day by day, onto the
   team's portal application (and its step ticks), changes after it are marked, taking it down clears the portal; the page's
   orOccur_ and the server's lay a repeating visit on the same days; the boot's `outreach` gives each person the published
   visits booked with their own ministries — Outreach Teams every one — and nobody's contacts. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';

const TMP = tmpDir('outreach');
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

const TEAMS = { id: 'st_teams', name: 'Sok', username: 'sok', campus: 'siemreap', dept: 'Community Service', ministry: 'Outreach Teams', active: true };
const CAFE = { id: 'st_cafe', name: 'Dara', username: 'dara', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true };
const SPORTS = { id: 'st_sport', name: 'Vanna', username: 'vanna', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', active: true, leads: ['Youth Education|Sports'] };
const POIPET = { id: 'st_pp', name: 'Bopha', username: 'bopha', campus: 'poipet', dept: 'Community Service', ministry: 'Outreach Teams', active: true };
const ADMIN = { id: 'st_admin', name: 'Uriah', username: 'uriah', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', active: true, isAdmin: true };
mem.staff = [TEAMS, CAFE, SPORTS, POIPET, ADMIN].map(s => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) }));

async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const wd = (iso) => new Date(iso + 'T00:00:00Z').getUTCDay();

/* the page's own orOccur_, run as the page runs it */
const pageSrc = fs.readFileSync(REPO + '/public/teams/36-outreach.js', 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(pageSrc, ctx);
const pageOccur = (it, a, b) => Array.from(ctx.orOccur_(it, a, b));

console.log('=== who reads, who writes ===');
let r = await call('outreachBoard', ['sok', '1234', 'siemreap']);
ok('Outreach Teams reads its campus’s board and may edit', r.ok === true && r.canEdit === true && Array.isArray(r.trips) && r.trips.length > 0, JSON.stringify(r).slice(0, 200));
r = await call('outreachBoard', ['dara', '1234', 'siemreap']);
ok('anyone else on the campus reads it (the directory is for staff), but cannot edit', r.ok === true && r.canEdit === false);
r = await call('outreachBoard', ['bopha', '1234', 'siemreap']);
ok('staff of the other campus cannot read it', r.ok === false && r.err === 'not_authorized');
r = await call('outreachBoard', ['uriah', '1234', 'siemreap']);
ok('an admin reads and edits any campus', r.ok === true && r.canEdit === true);
r = await call('outreachBoard', ['sok', '9999', 'siemreap']);
ok('a wrong PIN gets nothing', r.ok === false);

console.log('\n=== the directory ===');
const SPORTS_REC = { location: '  Base football field  ', about: 'Bring water.', contacts: [{ name: 'Vanna', phone: '012 345 678', note: 'Leader' }, { name: '', phone: '' }],
  slots: [{ days: [2, 4], from: '15:00', to: '17:00', cap: 10 }, { days: [], from: '09:00', to: '10:00' }, { days: [1], from: '12:00', to: '11:00' }, { days: [9, 3, 3], from: '08:00', to: '09:30', cap: -4 }],
  closed: [{ from: day(30), to: day(32), note: 'Tournament' }, { from: 'nope' }] };
r = await call('outreachSaveMin', ['dara', '1234', 'siemreap', 'Youth Education|Sports', SPORTS_REC]);
ok('the Cafe cannot change the directory', r.ok === false && r.err === 'not_authorized');
r = await call('outreachSaveMin', ['sok', '1234', 'siemreap', 'Campus Leadership|Campus Director', SPORTS_REC]);
ok('Campus Leadership’s rows are not a ministry teams visit', r.ok === false && r.err === 'bad_ministry');
r = await call('outreachSaveMin', ['sok', '1234', 'siemreap', 'Youth Education|Sports', SPORTS_REC]);
const sp = r.ok && r.mins['Youth Education|Sports'];
ok('Outreach Teams saves a ministry’s place, contacts, times and closed days', !!sp && sp.location === 'Base football field' && sp.about === 'Bring water.', JSON.stringify(r).slice(0, 200));
ok('… an empty contact is dropped', sp && sp.contacts.length === 1 && sp.contacts[0].phone === '012 345 678');
ok('… a time with no day, or ending before it starts, is dropped; days are cleaned; no cap means no limit', sp && sp.slots.length === 2 && sp.slots[0].cap === 10 && JSON.stringify(sp.slots[1].days) === '[3]' && sp.slots[1].cap === 0, JSON.stringify(sp && sp.slots));
ok('… a closed day that isn’t a date is dropped', sp && sp.closed.length === 1 && sp.closed[0].note === 'Tournament');
await call('outreachSaveMin', ['sok', '1234', 'siemreap', 'Youth Education|YDC', { location: 'YDC centre', slots: [{ days: [0, 1, 2, 3, 4, 5, 6], from: '08:00', to: '12:00' }] }]);

console.log('\n=== a team’s schedule ===');
const FROM = day(10), TO = day(20);
r = await call('saveTeamTrip', ['sok', '1234', { name: 'Endeavour DTS', org: 'YWAM Kona', country: 'United States', from: FROM, to: TO, size: 8, status: 'active' }]);
const trip = r.trips.find(t => t.name === 'Endeavour DTS');
ok('a team in the Teams Database', !!trip && trip.from === FROM);
r = await call('getTeamTrips', ['sok', '1234', 'siemreap']);
ok('the Teams Database says it has no schedule yet', r.ok && r.outreach && !r.outreach[trip.id]);
/* the portal application behind it */
const rowT = mem.teamTrips.find(x => x.id === trip.id); rowT.candidateId = 'cand_1';
mem.candidates = [{ id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Endeavour DTS', stage: 'call2', portal: { submittedAt: '2026-01-01T00:00:00Z' } }];

const firstTue = (() => { let d = FROM; while (wd(d) !== 2) d = new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10); return d; })();
const ITEMS = [
  { min: 'Youth Education|Sports', date: firstTue, from: '15:00', to: '17:00', freq: 'weekly', days: [2, 4], note: 'Bring a ball' },   // until: the day they leave
  { min: 'Youth Education|YDC', date: FROM, from: '08:30', to: '11:00', freq: 'daily', until: day(13), skip: [day(11), '2001-01-01'] },
  { min: 'Community Service|Cafe', date: day(15), from: '18:00', to: '20:00', freq: 'none', people: 4 },
  { min: 'Youth Education|Sports', date: FROM, from: '17:00', to: '15:00' },                // ends before it starts — dropped
  { min: 'Campus Leadership|Campus Director', date: FROM, from: '09:00', to: '10:00' }        // not a ministry teams visit — dropped
];
r = await call('outreachSaveSched', ['dara', '1234', 'siemreap', trip.id, { items: ITEMS }, 'save']);
ok('the Cafe cannot make a team’s schedule', r.ok === false && r.err === 'not_authorized');
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', 'tt_nope', { items: ITEMS }, 'save']);
ok('a team that isn’t in the Teams Database is refused', r.ok === false && r.err === 'no_team');
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [], note: '' }, 'publish']);
ok('nothing to publish → refused', r.ok === false && r.err === 'empty');
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: ITEMS, note: 'Meet at the gate.' }, 'save']);
const sc = r.ok && r.scheds[trip.id];
ok('Outreach Teams saves a draft: the good visits kept, the bad ones dropped', !!sc && sc.items.length === 3 && !sc.pub, JSON.stringify(sc).slice(0, 300));
const wk = sc.items[0], dl = sc.items[1], one = sc.items[2];
ok('a weekly visit with no end repeats until the team leaves', wk.freq === 'weekly' && wk.until === TO && JSON.stringify(wk.days) === '[2,4]');
ok('a skipped day outside the visit is dropped, one inside kept', JSON.stringify(dl.skip) === JSON.stringify([day(11)]));
ok('a one-off visit has no repeat', one.freq === 'none' && one.until === '' && one.people === 4);
ok('ids are minted', sc.items.every(x => /^ov/.test(x.id)));
ok('the portal hears nothing of a draft', !(mem.candidates[0].portal.outreach));
r = await call('getTeamTrips', ['sok', '1234', 'siemreap']);
ok('the Teams Database now says: a draft of 3 visits', r.outreach[trip.id] && r.outreach[trip.id].n === 3 && r.outreach[trip.id].pub === false);

console.log('\n=== the same days, on the page and the server ===');
const cases = [wk, dl, one, { date: FROM, freq: 'weekly', days: [0, 6], until: day(40), skip: [] }, { date: FROM, freq: 'daily', until: day(5), skip: [] }];
cases.forEach((it, i) => {
  const a = pageOccur(it, FROM, TO);
  ok('case ' + (i + 1) + ': the page lays it on ' + a.length + ' day(s) within the stay', a.every(d => d >= FROM && d <= TO));
});
const expectN = pageOccur(wk, FROM, TO).length + pageOccur(dl, FROM, TO).length + pageOccur(one, FROM, TO).length;
ok('the daily visit skips its left-out day', pageOccur(dl, FROM, TO).indexOf(day(11)) === -1 && pageOccur(dl, FROM, TO).length === 3);
ok('the weekly one lands only on Tuesdays and Thursdays', pageOccur(wk, FROM, TO).every(d => wd(d) === 2 || wd(d) === 4) && pageOccur(wk, FROM, TO).length >= 2);

console.log('\n=== publishing ===');
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: sc.items, note: 'Meet at the gate.' }, 'publish']);
ok('published', r.ok && r.scheds[trip.id].pub && r.scheds[trip.id].pub.n === 3 && r.scheds[trip.id].changed === false);
let po = mem.candidates[0].portal.outreach;
ok('the team’s application carries it, laid out day by day', po && po.visits.filter(v => !v.base).length === expectN && po.note === 'Meet at the gate.', po && po.visits.length + ' vs ' + expectN);
ok('… the server laid each visit on the page’s days', po && JSON.stringify(po.visits.filter(v => v.id === wk.id).map(v => v.date)) === JSON.stringify(pageOccur(wk, '0000-00-00', '9999-12-31')));
ok('… each with its place and note, never a contact', po && po.visits.some(v => v.location === 'Base football field' && v.note === 'Bring a ball') && !JSON.stringify(po).includes('012 345 678'));
ok('… in order of day and time', po && po.visits.every((v, i, a) => !i || a[i - 1].date < v.date || (a[i - 1].date === v.date && a[i - 1].from <= v.from)));
r = await call('getTeamTrips', ['sok', '1234', 'siemreap']);
ok('the Teams Database says it is published', r.outreach[trip.id].pub === true && r.outreach[trip.id].changed === false);
/* a change after publishing */
const items2 = sc.items.concat([{ min: 'Community Service|Cafe', date: day(16), from: '18:00', to: '20:00', freq: 'none' }]);
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: items2, note: 'Meet at the gate.' }, 'save']);
ok('a change after publishing is marked, and the team still sees the published one', r.scheds[trip.id].changed === true && mem.candidates[0].portal.outreach.visits.filter(v => !v.base).length === expectN);
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: r.scheds[trip.id].items, note: 'Meet at the gate.' }, 'publish']);
ok('publishing the changes brings the team up to date', r.scheds[trip.id].changed === false && mem.candidates[0].portal.outreach.visits.filter(v => !v.base).length === expectN + 1);
/* the directory's place follows onto a published schedule */
await call('outreachSaveMin', ['sok', '1234', 'siemreap', 'Youth Education|Sports', { ...SPORTS_REC, location: 'New field' }]);
ok('a ministry’s new place shows on the team’s published schedule', mem.candidates[0].portal.outreach.visits.some(v => v.location === 'New field'));

console.log('\n=== the Calendar (the boot) ===');
let b = await call('getMyBoot', ['sok', '1234']);
ok('Outreach Teams sees every published visit', b.outreach && b.outreach.canEdit === true && b.outreach.visits.length === expectN + 1, b.outreach && b.outreach.visits.length);
b = await call('getMyBoot', ['vanna', '1234']);
ok('Sports’ leader sees only the visits booked with Sports', b.outreach && b.outreach.visits.length === pageOccur(wk, FROM, TO).length && b.outreach.visits.every(v => v.ministry === 'Sports' && v.team === 'Endeavour DTS'));
ok('… and no contacts', !JSON.stringify(b.outreach).includes('012 345 678'));
b = await call('getMyBoot', ['dara', '1234']);
ok('the Cafe sees its own two evenings (the Cafe is one of the Work duties, and says so)', b.outreach && b.outreach.visits.length === 2 && b.outreach.visits.every(v => v.ministry === 'Work duties · Cafe'));
b = await call('getMyBoot', ['bopha', '1234']);
ok('Poipet sees none of Siem Reap’s', b.outreach && b.outreach.visits.length === 0);

console.log('\n=== taking it down ===');
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: items2, note: '' }, 'unpublish']);
ok('taken off the portal', r.ok && !r.scheds[trip.id].pub && mem.candidates[0].portal.outreach === null);
b = await call('getMyBoot', ['vanna', '1234']);
ok('… and off the Calendar', b.outreach.visits.length === 0);
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [], note: '' }, 'save']);
ok('an empty, unpublished schedule is gone', r.ok && !r.scheds[trip.id]);

console.log('\n=== Outreach Teams’ own list of ministries: base, outside, added by hand (Dec 2026) ===');
r = await call('outreachBoard', ['sok', '1234', 'siemreap']);
const L0 = r.list || [];
ok('until it is saved, the list is the base ministries and Siem Reap’s outside ones', L0.filter(x => x.group === 'base').map(x => x.name).join() === 'Evangelism,Sports,Media,YDC,Cafe,Hospitality,Kitchen' &&
  L0.filter(x => x.group === 'outside').map(x => x.name).join() === 'LTN,Ponlork Hope School,Sry Noi', L0.map(x => x.name).join());
ok('… a base ministry keeps its own key (Media is GP Media, Kitchen is Culinary)', L0.find(x => x.name === 'Media').key === 'Youth Education|GP Media' && L0.find(x => x.name === 'Kitchen').key === 'Skills Training|Culinary');
r = await call('outreachBoard', ['bopha', '1234', 'poipet']);
ok('Poipet starts with the base ministries only', r.ok && r.list.length === 7 && r.list.every(x => x.group === 'base'));
r = await call('outreachSaveList', ['dara', '1234', 'siemreap', L0]);
ok('the Cafe cannot change the list', r.ok === false && r.err === 'not_authorized');
const L1 = L0.map(x => ({ ...x })).concat([{ key: '', name: '  Angkor Kids Home  ', group: 'outside' }, { key: '', name: '', group: 'base' }]);
L1.find(x => x.name === 'Media').name = 'GP Media & Socials';
L1.find(x => x.name === 'Hospitality').off = true;
r = await call('outreachSaveList', ['sok', '1234', 'siemreap', L1.filter(x => x.name !== 'Sry Noi')]);
const own = r.ok && r.list.find(x => x.name === 'Angkor Kids Home');
ok('Outreach Teams adds its own, outside the base (a key of its own; no name, no ministry)', !!own && /^c\|om/.test(own.key) && own.group === 'outside' && !r.list.some(x => !x.name), JSON.stringify(r).slice(0, 300));
ok('… renames one and takes one off — kept, switched off', r.list.find(x => x.key === 'Youth Education|GP Media').name === 'GP Media & Socials' && r.list.find(x => x.key === 'Skills Training|Hospitality').off === true);
ok('… and one left out of the list it sent is kept, switched off (its name stays for visits booked with it)', r.list.find(x => x.key === 'Community Service|Sry Noi').off === true);
r = await call('outreachSaveList', ['sok', '1234', 'siemreap', r.list.map(x => ({ ...x, off: true }))]);
ok('the list can’t be left empty', r.ok === false && r.err === 'empty_list');
r = await call('outreachSaveMin', ['sok', '1234', 'siemreap', own.key, { location: 'Road 6', contacts: [{ name: 'Srey', phone: '011 222 333' }] }]);
ok('a ministry added by hand has a directory card like any other', r.ok && r.mins[own.key].location === 'Road 6');
/* booked and published: the team sees its name; nobody's Calendar but Outreach Teams' has it */
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [{ min: own.key, date: FROM, from: '09:00', to: '11:00' }, { min: 'Youth Education|GP Media', date: FROM, from: '13:00', to: '14:00' }], note: '' }, 'publish']);
const pv = mem.candidates[0].portal.outreach;
ok('the team’s schedule names it as written, with no department', r.ok && pv.visits.some(v => v.ministry === 'Angkor Kids Home' && v.dept === '' && v.location === 'Road 6'), JSON.stringify(pv && pv.visits));
ok('… and a renamed base ministry by its new name', pv.visits.some(v => /GP Media & Socials$/.test(v.ministry)));
b = await call('getMyBoot', ['sok', '1234']);
ok('Outreach Teams’ Calendar has both', b.outreach.visits.length === 2 && b.outreach.visits.some(v => v.ministry === 'Angkor Kids Home'));
b = await call('getMyBoot', ['vanna', '1234']);
ok('Sports’ leader sees neither', b.outreach.visits.length === 0);
r = await call('outreachSaveList', ['sok', '1234', 'siemreap', (await call('outreachBoard', ['sok', '1234', 'siemreap'])).list.map(x => x.key === own.key ? { ...x, name: 'Angkor Kids' } : x)]);
ok('renaming it later renames it on the team’s published schedule too', mem.candidates[0].portal.outreach.visits.some(v => v.ministry === 'Angkor Kids'));

console.log('\n=== every week at the base: meals, chores, worship, Community Night (Dec 2026) ===');
r = await call('outreachBoard', ['sok', '1234', 'siemreap']);
const RH = r.rhythm || [];
const at = (name, wdays) => RH.find(x => x.name === name && JSON.stringify(x.days) === JSON.stringify(wdays));
ok('Siem Reap starts with the week Andrew gave: breakfast, chores and lunch Mon–Fri', !!at('Breakfast', [1, 2, 3, 4, 5]) && at('Breakfast', [1, 2, 3, 4, 5]).from === '07:30' && at('Breakfast', [1, 2, 3, 4, 5]).to === '08:00' &&
  at('Morning chores', [1, 2, 3, 4, 5]).from === '08:00' && at('Lunch', [1, 2, 3, 4, 5]).from === '12:30' && at('Lunch', [1, 2, 3, 4, 5]).to === '13:30', JSON.stringify(RH));
ok('… dinner 6:30 on Sun, Mon, Tue, Wed and Fri, and late on Thursday after Community Night (6:15–7:30)', at('Dinner', [0, 1, 2, 3, 5]).from === '18:30' && at('Dinner', [4]).from === '19:30' && at('Dinner', [4]).to === '20:30' &&
  at('Community Night', [4]).from === '18:15' && at('Community Night', [4]).to === '19:30');
ok('… base worship Monday 8:30, Monday night worship 7:30, base intercession Wednesday 8:30 — no staff meeting, nothing Thu or Fri morning', at('Base worship', [1]).from === '08:30' && at('Monday night worship', [1]).from === '19:30' &&
  at('Base intercession', [3]).from === '08:30' && !RH.some(x => /staff/i.test(x.name)) && !RH.some(x => (x.days.includes(4) || x.days.includes(5)) && x.from > '08:30' && x.from < '12:00'));
r = await call('outreachBoard', ['bopha', '1234', 'poipet']);
ok('Poipet starts with none', r.ok && Array.isArray(r.rhythm) && r.rhythm.length === 0);
r = await call('outreachSaveRhythm', ['dara', '1234', 'siemreap', RH]);
ok('the Cafe cannot change it', r.ok === false && r.err === 'not_authorized');
/* published: every day of the team's stay carries the week at the base */
await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [{ min: 'Youth Education|Sports', date: FROM, from: '15:00', to: '17:00' }], note: '' }, 'publish']);
let vs = mem.candidates[0].portal.outreach.visits;
const days = []; for (let d = trip.from; d <= trip.to; d = new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10)) days.push(d);
const want = days.reduce((n, d) => n + RH.filter(x => x.days.includes(wd(d))).length, 0);
ok('the team’s published schedule has the week at the base on each day of its stay, beside its visits', vs.filter(v => v.base).length === want && vs.filter(v => !v.base).length === 1, vs.filter(v => v.base).length + ' vs ' + want);
const thu = days.find(d => wd(d) === 4);
ok('… a Thursday: Community Night, then dinner at 7:30', !thu || (vs.some(v => v.date === thu && v.base && v.ministry === 'Community Night' && v.from === '18:15') && vs.some(v => v.date === thu && v.base && v.ministry === 'Dinner' && v.from === '19:30')));
ok('… all in order of day and time', vs.every((v, i, a) => !i || a[i - 1].date < v.date || (a[i - 1].date === v.date && a[i - 1].from <= v.from)));
b = await call('getMyBoot', ['vanna', '1234']);
ok('nobody’s Calendar gets the teams’ breakfasts', !b.outreach.visits.some(v => v.base));
const RH2 = RH.filter(x => x.name !== 'Monday night worship').map(x => x.name === 'Lunch' ? { ...x, from: '12:00', to: '13:00' } : x).concat([{ name: 'Team debrief', icon: '💬', days: [5], from: '16:00', to: '17:00' }, { name: '', days: [1], from: '09:00', to: '10:00' }, { name: 'Bad', days: [], from: '09:00', to: '10:00' }, { name: 'Back', days: [2], from: '11:00', to: '10:00' }]);
r = await call('outreachSaveRhythm', ['sok', '1234', 'siemreap', RH2]);
ok('Outreach Teams changes it (a time moved, one taken off, one added; nameless, dayless and backwards ones dropped)', r.ok && r.rhythm.length === RH.length && r.rhythm.find(x => x.name === 'Lunch').from === '12:00' && r.rhythm.some(x => x.name === 'Team debrief' && /^rb/.test(x.id)) && !r.rhythm.some(x => x.name === 'Monday night worship'), JSON.stringify(r.rhythm && r.rhythm.map(x => x.name)));
vs = mem.candidates[0].portal.outreach.visits;
ok('… and every published schedule follows at once', vs.some(v => v.base && v.ministry === 'Lunch' && v.from === '12:00') && !vs.some(v => v.ministry === 'Monday night worship'));

console.log('\n=== something of our own: orientation, a base tour… (Dec 2026) ===');
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [
  { min: '', title: '  Orientation  ', note: 'Welcome, the base rules and staying safe.', place: 'Meeting room', date: FROM, from: '09:00', to: '10:00' },
  { min: '', title: 'Base tour', date: FROM, from: '10:00', to: '11:00', freq: 'daily', until: day(11) },
  { min: '', title: '', date: FROM, from: '13:00', to: '14:00' },                            // no title — dropped
  { min: 'Not a key', title: 'Sneaky', date: FROM, from: '13:00', to: '14:00' },              // a bad ministry is never taken as our own
  { min: 'Youth Education|Sports', date: FROM, from: '15:00', to: '17:00' }
], note: '' }, 'publish']);
const ownItems = r.ok ? r.scheds[trip.id] : null;
const kept = (r.ok && (await call('outreachBoard', ['sok', '1234', 'siemreap'])).scheds[trip.id].items) || [];
ok('Outreach Teams adds things of its own: a title (trimmed), a place, a description — no title, or a bad ministry, is dropped', kept.length === 3 && kept[0].min === '' && kept[0].title === 'Orientation' && kept[0].place === 'Meeting room' && kept[0].note === 'Welcome, the base rules and staying safe.', JSON.stringify(kept).slice(0, 300));
let po2 = mem.candidates[0].portal.outreach.visits.filter(v => !v.base);
ok('the team’s schedule shows them by their title, place and description', po2.some(v => v.ministry === 'Orientation' && v.location === 'Meeting room' && v.note === 'Welcome, the base rules and staying safe.' && v.custom && v.dept === '' && v.key === ''));
ok('… a repeating one on each of its days', po2.filter(v => v.ministry === 'Base tour').length === 2);
b = await call('getMyBoot', ['vanna', '1234']);
ok('… and nobody’s Calendar but Outreach Teams’ has them', !b.outreach.visits.some(v => v.custom) && b.outreach.visits.some(v => v.ministry === 'Sports'));
b = await call('getMyBoot', ['sok', '1234']);
ok('… Outreach Teams’ Calendar does', b.outreach.visits.some(v => v.ministry === 'Orientation'));

console.log('\n=== a ministry’s schools: LTN’s three (Dec 2026) ===');
const ltn = L0.find(x => x.name === 'LTN').key;
r = await call('outreachSaveMin', ['sok', '1234', 'siemreap', ltn, { location: 'Siem Reap', subs: [
  { name: 'LTN School 1', location: 'Village A', slots: [{ days: [1, 3], from: '08:00', to: '11:00', cap: 10 }] },
  { name: 'LTN School 2', location: 'Village B', slots: [{ days: [2, 4], from: '14:00', to: '16:00' }, { days: [5], from: '16:00', to: '15:00' }] },
  { name: '  ', slots: [] }
] }]);
const subs = r.ok ? r.mins[ltn].subs : [];
ok('LTN keeps its schools, each with its place and times (a nameless one, and a backwards time, dropped)', subs.length === 2 && subs[0].name === 'LTN School 1' && subs[0].location === 'Village A' && subs[0].slots[0].cap === 10 && subs[1].slots.length === 1 && subs.every(x => /^ob/.test(x.id)), JSON.stringify(subs));
const mon = (() => { let d = FROM; while (wd(d) !== 1) d = new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10); return d; })();
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [{ min: ltn, sub: subs[0].id, date: mon, from: '08:30', to: '10:30' }], note: '' }, 'publish']);
po2 = mem.candidates[0].portal.outreach.visits.filter(v => !v.base);
ok('a visit booked at one of them names the school and is at its place', r.ok && po2.length === 1 && po2[0].ministry === 'LTN · LTN School 1' && po2[0].location === 'Village A', JSON.stringify(po2));
r = await call('outreachSaveMin', ['sok', '1234', 'siemreap', 'Youth Education|Sports', { ...SPORTS_REC }]);
ok('a ministry saved without schools has none', r.ok && Array.isArray(r.mins['Youth Education|Sports'].subs) && r.mins['Youth Education|Sports'].subs.length === 0);


console.log('\n=== Work duties; all day; several days in a row (Dec 2026, Andrew) ===');
r = await call('outreachBoard', ['sok', '1234', 'siemreap']);
ok('Media, Cafe, Hospitality and Kitchen are Work duties on a list saved before there was such a thing', ['Youth Education|GP Media', 'Community Service|Cafe', 'Skills Training|Culinary'].every(k => (r.list.find(x => x.key === k) || {}).cat === 'work') && (r.list.find(x => x.key === 'Youth Education|Sports') || {}).cat === '');
{ const L2 = r.list.map(x => ({ ...x })); L2.find(x => x.key === 'Youth Education|Sports').cat = 'work'; L2.find(x => x.key === 'Community Service|Cafe').cat = ''; L2.find(x => x.key === 'Community Service|LTN').cat = 'work';
  r = await call('outreachSaveList', ['sok', '1234', 'siemreap', L2]);
  ok('the list keeps each one’s choice — never on an outside ministry', r.ok && r.list.find(x => x.key === 'Youth Education|Sports').cat === 'work' && r.list.find(x => x.key === 'Community Service|Cafe').cat === '' && r.list.find(x => x.key === 'Community Service|LTN').cat === ''); }
const fr = (n) => new Date(Date.parse(FROM + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const xmas = [{ title: 'Christmas holiday', date: FROM, end: fr(6), allDay: true, from: '07:00', to: '06:00', freq: 'none', note: 'Rest' },
  { min: 'Youth Education|Sports', date: fr(2), end: fr(4), from: '15:00', to: '17:00', freq: 'none' },
  { title: 'Too long', date: FROM, end: fr(200), allDay: true, freq: 'none' },
  { title: 'Ends before it starts', date: fr(5), end: fr(1), allDay: true, freq: 'none' }];
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: xmas, note: '' }, 'publish']);
const xi = r.ok ? r.scheds[trip.id].items : [];
ok('an all-day visit is kept all day (00:00–23:59, whatever times were sent), across its days', xi[0] && xi[0].allDay === true && xi[0].from === '00:00' && xi[0].to === '23:59' && xi[0].end === fr(6), JSON.stringify(xi[0]));
ok('… a timed one over three days keeps its times', xi[1] && !xi[1].allDay && xi[1].end === fr(4) && xi[1].from === '15:00');
ok('… no more than two months, and an end before the start is no end', xi[2] && xi[2].end === fr(62) && xi[3] && !xi[3].end);
ok('the page lays several days out as the server does', JSON.stringify(pageOccur(xi[0], FROM, TO)) === JSON.stringify([0, 1, 2, 3, 4, 5, 6].map((n) => fr(n))) && JSON.stringify(pageOccur(xi[1], fr(3), TO)) === JSON.stringify([fr(3), fr(4)]));
po2 = mem.candidates[0].portal.outreach.visits.filter(v => !v.base && v.ministry === 'Christmas holiday');
ok('the team sees each day of it, marked all day', po2.length === 7 && po2.every(v => v.allDay === true));
r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [], note: '' }, 'unpublish']);

console.log('\n=== Saturdays are Sabbath (Dec 2026, Andrew) ===');
{ const saved = mem['outreach:siemreap'];
  const keep = { rhythm: saved.rhythm, sabbathSeen: saved.sabbathSeen };
  saved.rhythm = (saved.rhythm || []).filter(x => !x.allDay); delete saved.sabbathSeen;   // a week saved before the Sabbath was in it
  r = await call('outreachBoard', ['sok', '1234', 'siemreap']);
  const sab = (r.rhythm || []).find(x => x.allDay);
  ok('a week saved before gets the Sabbath: Saturday, all day', !!sab && sab.name === 'Sabbath' && JSON.stringify(sab.days) === '[6]' && sab.from === '00:00' && sab.to === '23:59');
  r = await call('outreachSaveRhythm', ['sok', '1234', 'siemreap', r.rhythm.filter(x => !x.allDay)]);
  ok('… taken out and saved, it stays out (that save’s choice)', r.ok && !r.rhythm.some(x => x.allDay));
  r = await call('outreachSaveRhythm', ['sok', '1234', 'siemreap', r.rhythm.concat([{ name: 'Sabbath', icon: '🕊️', days: [6], allDay: true, from: '10:00', to: '09:00' }])]);
  ok('… put back all day: kept as 00:00–23:59, whatever times came with it', r.ok && r.rhythm.some(x => x.allDay && x.from === '00:00' && x.to === '23:59'));
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [{ min: 'Youth Education|YDC', date: FROM, from: '09:00', to: '10:00' }], note: '' }, 'publish']);
  const sats = mem.candidates[0].portal.outreach.visits.filter(v => v.base && v.ministry === 'Sabbath');
  ok('the team’s schedule has each Saturday of its stay as Sabbath, all day', sats.length >= 1 && sats.every(v => v.allDay === true && wd(v.date) === 6));
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [], note: '' }, 'unpublish']); }

console.log('\n=== a big team in groups (Dec 2026, Andrew) ===');
{ const G = [{ id: 'og_a', name: '  Blue ', n: 7 }, { id: 'og_b', name: '', n: 5 }, { id: 'og_a', name: 'Twin', n: 2 }, { name: 'X', n: -3 }];
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [
    { min: 'Youth Education|YDC', date: FROM, from: '09:00', to: '10:00', group: 'og_a' },
    { min: 'Youth Education|Sports', date: FROM, from: '15:00', to: '17:00', group: 'og_gone' }], note: '', groups: G }, 'save']);
  const gs = r.ok ? r.scheds[trip.id].groups : [];
  ok('groups are kept cleaned: a name, a size, ids made unique, a nameless one named', gs.length === 4 && gs[0].name === 'Blue' && gs[0].n === 7 && gs[1].name === 'Group 2' && gs[2].id !== 'og_a' && gs[3].n === 0, JSON.stringify(gs));
  const its = r.ok ? r.scheds[trip.id].items : [];
  ok('a visit keeps its group; one naming a group that isn’t there is the whole team’s', its[0].group === 'og_a' && !its[1].group, JSON.stringify(its));
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: its, note: '' }, 'save']);
  ok('a save that sends no groups keeps them', r.ok && r.scheds[trip.id].groups.length === 4);
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: its, note: '' }, 'publish']);
  const gv = mem.candidates[0].portal.outreach.visits.filter(v => !v.base);
  ok('published: the team sees which group goes, with the group’s size', gv.some(v => v.group === 'Blue' && v.people === 7) && gv.some(v => !v.group), JSON.stringify(gv));
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: its, note: '', groups: [{ id: 'og_a', name: 'Blue', n: 6 }] }, 'save']);
  ok('changing a group after publishing marks the schedule changed', r.ok && r.scheds[trip.id].changed === true);
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: its, note: '', groups: [] }, 'save']);
  ok('back to one team: the groups go and the visits are the whole team’s', r.ok && r.scheds[trip.id].groups.length === 0 && !r.scheds[trip.id].items.some(x => x.group));
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', trip.id, { items: [], note: '' }, 'unpublish']); }

/* Update every team's schedule at once (Dec 2026, Andrew: "a button like update schedule for all teams") */
{ const tid = trip.id;
  let r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: ITEMS, note: 'All at once' }, 'save']);
  ok('a draft waits, not published', r.ok && !r.scheds[tid].pub);
  ok('someone outside Outreach Teams can’t publish everyone', (await call('outreachPublishAll', ['dara', '1234', 'siemreap', [tid]])).ok === false);
  r = await call('outreachPublishAll', ['sok', '1234', 'siemreap', [tid, 'tt_nope']]);
  ok('Update all teams: the draft is published, a team that isn’t there is ignored', r.ok && r.published.length === 1 && r.published[0] === tid && r.scheds[tid].pub && r.scheds[tid].changed === false, JSON.stringify(r.published));
  ok('… the team’s portal has it straight away', !!(mem.candidates[0].portal.outreach && mem.candidates[0].portal.outreach.note === 'All at once'));
  r = await call('outreachPublishAll', ['sok', '1234', 'siemreap', [tid]]);
  ok('… again with nothing new: nobody published, nothing changed', r.ok && r.published.length === 0);
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: r.scheds[tid].items.slice(0, 1), note: 'All at once' }, 'save']);
  ok('a change after publishing waits again', r.scheds[tid].changed === true);
  r = await call('outreachPublishAll', ['sok', '1234', 'siemreap', [tid]]);
  ok('… and Update all teams publishes it', r.published.length === 1 && r.scheds[tid].changed === false && r.scheds[tid].pub.n === 1, JSON.stringify(r.scheds[tid].pub));
  await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: [], note: '' }, 'unpublish']); }

console.log('\n=== two people adding at once: nobody’s visit is wiped (Dec 2026, Andrew) ===');
{ const tid = trip.id, V = (id, h) => ({ id: id, min: 'Youth Education|YDC', date: FROM, from: h + ':00', to: h + ':30' });
  let r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: [V('ov_a', '09')], note: '', base: [] }, 'save']);
  ok('one visit saved', r.ok && r.scheds[tid].items.length === 1);
  /* a second phone loaded before that save: it knew no visits, and adds its own */
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: [V('ov_b', '10')], note: '', base: [] }, 'save']);
  const ids = r.ok ? r.scheds[tid].items.map(x => x.id).sort().join() : '';
  ok('a save from a page that never saw the first visit keeps it — both are there', ids === 'ov_a,ov_b', ids);
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: [V('ov_b', '10')], note: '', base: ['ov_a', 'ov_b'] }, 'save']);
  ok('… a visit the page saw and left out is taken away on purpose', r.ok && r.scheds[tid].items.map(x => x.id).join() === 'ov_b');
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: [V('ov_b', '10'), V('ov_c', '11')], note: '', base: ['ov_b'] }, 'save']);
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: [V('ov_b', '10'), V('ov_c', '11')], note: '', base: ['ov_b'] }, 'save']);
  ok('the same save sent twice (a retry after a dropped connection) makes nothing twice', r.ok && r.scheds[tid].items.length === 2, JSON.stringify(r.scheds[tid].items.map(x => x.id)));
  r = await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: [V('ov_z', '12')], note: '' }, 'save']);
  ok('an older page that sends no list of what it knew replaces the list, as before', r.ok && r.scheds[tid].items.map(x => x.id).join() === 'ov_z');
  await call('outreachSaveSched', ['sok', '1234', 'siemreap', tid, { items: [], note: '' }, 'save']); }

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
