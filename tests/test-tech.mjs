/* Technical on the server (api.js "Technical: every A/C on the base"): the A/C list from SR Hospitality's rooms, its two jobs and when each is
   due, a broken one becoming a repair and back, the power tools' statuses, lending, what to buy, who may do what, and the Scorecard.
   Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-16T10:00:00+07:00');   // a Wednesday
import fs from 'node:fs';
import crypto from 'node:crypto';

process.env.GP_SEED_DATA = 'on';   // the starting rooms: every room of Siem Reap
const TMP = tmpDir('tech');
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
const W = (s) => ({ active: true, campus: 'siemreap', dept: 'Skills Training', ministry: 'Technical', username: s.id, ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [W({ id: 'tom', name: 'Tom Tech', leads: ['Skills Training|Technical'] }), W({ id: 'pov', name: 'Pov Pipe' }), W({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' }), W({ id: 'lea', name: 'Lea Lead', dept: 'Campus Leadership', ministry: 'Community Service' }), W({ id: 'poi', name: 'Poi Pet', campus: 'poipet' })];
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const raw = async (fn, ...a) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args: a }), headers: new Map() }, {})).text());
const get = (u) => raw('opsGet', u, '1234', 'Skills Training', 'Technical', 2026), save = (u, op, x) => raw('opsSave', u, '1234', 'Skills Training', 'Technical', op, x, 2026);
const plus = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10), TODAY = '2026-12-16';

let d = await get('tom'); ok('no A/C yet; every room of the base offered, with its building', d.acs.length === 0 && d.rooms.length === 23 && d.rooms.some((r) => r.name === '101' && r.place === 'Old Base') && d.rooms.some((r) => r.place === 'Peace House'), d.rooms && d.rooms.length);
d = await save('tom', 'acAdd', { list: d.rooms.map((r) => ({ name: r.name, place: r.place, roomId: r.id })).concat([{ name: 'Cafe 1' }, { name: 'Cafe 2' }, { name: ' ' }]) });
ok('every A/C on the list in one go; the rooms are not offered again', d.acs.length === 25 && d.rooms.length === 0, [d.acs.length, d.rooms.length]);
const weeks = {}; d.acs.forEach((u) => { const w = Math.floor((Date.parse(u.due.filter) - Date.parse(TODAY)) / 6048e5); weeks[w] = (weeks[w] || 0) + 1; });
ok('the first filters are spread over the month, never all at once, never on a weekend', Object.keys(weeks).length >= 4 && Math.max(...Object.values(weeks)) <= 8 && d.acs.every((u) => u.due.filter >= TODAY && u.due.filter <= plus(TODAY, 32) && ![0, 6].includes(new Date(u.due.filter + 'T00:00:00Z').getUTCDay())), weeks);
ok('… and the full cleans over half a year', Math.max(...d.acs.map((u) => Date.parse(u.due.clean))) > Date.parse(plus(TODAY, 150)));
const [a, b, c] = d.acs.map((u) => u.id), ac = (id) => d.acs.find((u) => u.id === id);
d = await save('pov', 'acDone', { ids: [a, b, 'nope'], k: 'filter' }); ok('two rinsed at once, by whom, due again in a month', ac(a).last.filter === TODAY && ac(b).lastBy.filter === 'Pov Pipe' && ac(a).due.filter === plus(TODAY, 30) && !ac(c).last.filter);
await save('pov', 'acDone', { ids: [a], k: 'filter' }); ok('the same tap twice is one cleaning', mem['ops:siemreap'].acs[0].log.length === 1);
d = await save('tom', 'acDone', { ids: [c], k: 'clean', date: '2026-12-15' }); ok('a full clean washes the filter too', ac(c).last.clean === '2026-12-15' && ac(c).last.filter === '2026-12-15' && ac(c).due.clean === plus('2026-12-15', 182));
d = await save('tom', 'acUndo', { ids: [c], k: 'clean', date: '2026-12-15' }); ok('undone', !ac(c).last.clean, ac(c));
ok('not ahead of today, not an odd job', (await save('tom', 'acDone', { ids: [a], k: 'filter', date: '2026-12-17' })).err === 'bad_date' && (await save('tom', 'acDone', { ids: [a], k: 'gas' })).err === 'bad_op');
d = await save('tom', 'acEvery', { filter: 60, clean: 7 }); ok('how often is ours to choose, from the choices', d.acEvery.filter === 60 && d.acEvery.clean === 182 && ac(a).due.filter === plus(TODAY, 60)); await save('tom', 'acEvery', { filter: 30 });
/* broken → a repair → working again */
d = await save('tom', 'acBroken', { id: b, note: 'Water dripping' }); let p = d.projects.find((x) => /A\/C not working/.test(x.title));
ok('not working: a repair in Jobs and in Technical’s tasks', ac(b).broken && ac(b).broken.note === 'Water dripping' && p && p.kind === 'repair' && p.taskId && mem.gpTasks.tasks.some((t) => t.id === p.taskId), p);
await save('tom', 'acBroken', { id: b }); ok('said twice, one repair', (await get('tom')).projects.filter((x) => /A\/C not/.test(x.title)).length === 1);
d = await save('tom', 'projectDone', { id: p.id, doneOn: TODAY, hours: 2 }); ok('the repair finished: it works again', !ac(b).broken);
d = await save('tom', 'acSet', { id: a, name: '101 bedroom', place: 'Old Base', note: 'Panasonic' }); ok('renamed, with a note, its history kept', ac(a).name === '101 bedroom' && ac(a).note === 'Panasonic' && ac(a).last.filter === TODAY);
/* the power tools */
await save('tom', 'tool', { name: 'Angle grinder', power: true }); await save('tom', 'tool', { name: 'Drill', power: true, note: 'Makita' }); d = await save('tom', 'tool', { name: 'Ladder' });
const T = (n) => d.tools.find((x) => x.name === n); ok('power tools and the rest, working to begin with', d.tools.length === 3 && T('Drill').power && T('Drill').st === 'ok' && !T('Ladder').power);
d = await save('pov', 'toolSt', { id: T('Angle grinder').id, st: 'broken' }); ok('its status, since when and who said', T('Angle grinder').st === 'broken' && T('Angle grinder').stAt === TODAY && T('Angle grinder').stBy === 'Pov Pipe');
ok('only the four statuses', (await save('tom', 'toolSt', { id: T('Drill').id, st: 'fine' })).err === 'bad_op'); ok('a broken tool isn’t lent', (await save('tom', 'toolTake', { id: T('Angle grinder').id, who: 'cal' })).err === 'not_working');
d = await save('tom', 'toolTake', { id: T('Drill').id, who: 'cal', until: '2026-12-18' }); ok('Cal has the drill', T('Drill').whoName === 'Cal Fay' && T('Drill').until === '2026-12-18'); ok('nobody else can take it; nobody from the other base', (await save('tom', 'toolTake', { id: T('Drill').id, who: 'pov' })).err === 'taken' && (await save('tom', 'toolTake', { id: T('Ladder').id, who: 'poi' })).err === 'no_name');
d = await save('tom', 'toolBack', { id: T('Drill').id }); ok('back', !T('Drill').out);
d = await save('tom', 'buy', { name: 'LED bulbs', qty: '10' }); d = await save('pov', 'buyDone', { id: d.buy[0].id }); ok('something to buy, bought', d.buy[0].done === TODAY && d.buy[0].doneBy === 'Pov Pipe');
/* the rooms: Hospitality's own list */
const ALL = (o) => Object.assign({ toilet: 'ok', sink: 'ok', drain: 'ok', light: 'ok', fan: 'ok', plug: 'ok', heater: 'none' }, o); d = await get('tom'); const RM = (n) => d.roomChecks.find((r) => r.name === n), R1 = RM('101').id, R2 = RM('102').id;
ok('every room of SR Hospitality, with its building and floor, none checked yet', d.roomChecks.length === 23 && RM('101').place === 'Old Base' && /First floor/.test(RM('101').notes) && !RM('101').last && d.roomEvery === 90);
d = await save('pov', 'roomCheck', { roomId: R1, items: ALL({ sink: 'fix', light: 'fix' }), notes: { sink: 'Tap drips' } }); const job = (t) => d.projects.find((x) => x.title === t);
ok('a room checked: who, when, and again in three months', RM('101').last === TODAY && RM('101').lastBy === 'Pov Pipe' && RM('101').due === plus(TODAY, 90) && RM('101').items.heater.st === 'none');
ok('two things to fix are two repairs, each in Technical’s tasks', ['Sink: 101, Old Base', 'Lights: 101, Old Base'].every((t) => job(t) && job(t).kind === 'repair' && job(t).taskId && mem.gpTasks.tasks.some((k) => k.id === job(t).taskId)) && job('Sink: 101, Old Base').notes === 'Tap drips', d.projects.map((x) => x.title));
await save('pov', 'roomCheck', { roomId: R1, items: ALL({ sink: 'fix', light: 'fix' }), notes: { sink: 'Tap drips a lot' } }); d = await get('tom'); ok('said again, no second repair; the note follows; one check a day', d.projects.filter((x) => /101, Old Base/.test(x.title)).length === 2 && job('Sink: 101, Old Base').notes === 'Tap drips a lot' && RM('101').log.length === 1);
d = await save('tom', 'projectDone', { id: job('Sink: 101, Old Base').id, doneOn: TODAY, hours: 1 }); ok('the repair finished: the sink works', RM('101').items.sink.st === 'ok' && RM('101').items.light.st === 'fix');
{ const L = job('Lights: 101, Old Base'); await raw('saveGpTask', 'tom', '1234', { id: L.taskId, done: true }); d = await get('tom'); ok('… or ticked in GP Tasks', RM('101').items.light.st === 'ok' && d.projects.find((x) => x.id === L.id).status === 'done', RM('101').items.light); }
d = await save('tom', 'roomCheck', { roomId: R2, items: { toilet: 'fix' } }); ok('one broken toilet told is a repair, not a check of the room', RM('102').items.toilet.st === 'fix' && !RM('102').last && !!job('Toilet: 102, Old Base'));
d = await save('tom', 'roomCheck', { roomId: R2, items: { toilet: 'ok' } }); { const T2 = d.projects.find((x) => x.title === 'Toilet: 102, Old Base'); ok('it works again: its repair and its task are finished', T2.status === 'done' && mem.gpTasks.tasks.find((k) => k.id === T2.taskId).done); }
/* checked with no signal, sent later (Dec 2026) */
{ const keep = JSON.stringify(mem['ops:siemreap']), ent = JSON.stringify(mem.entries || []), at = (h) => new Date(Date.now() - h * 36e5).toISOString(), day = (h) => new Date(Date.now() - h * 36e5 + 7 * 36e5).toISOString().slice(0, 10), R = d.roomChecks.find((r) => !r.last && !Object.keys(r.items).length), go = (h, o) => save('pov', 'roomCheck', { roomId: R.id, items: ALL(o), when: at(h) }), it = async () => (await get('tom')).roomChecks.find((r) => r.id === R.id);
  await go(50, { fan: 'fix' }); ok('a check sent later counts for its own day', (await it()).last === day(50) && (await it()).items.fan.st === 'fix', await it()); const n = mem['ops:siemreap'].projects.length; await go(50, { fan: 'fix' }); ok('… sent twice: one repair, one line', mem['ops:siemreap'].projects.length === n && (await it()).log.length === 1);
  await save('tom', 'roomCheck', { roomId: R.id, items: ALL() }); const old = await go(2, { sink: 'fix' }); ok('… never over a check someone made after it', old.err === 'newer' && (await it()).items.sink.st === 'ok' && (await it()).last === TODAY, old);
  await save('pov', 'roomCheck', { roomId: R.id, items: ALL(), when: new Date(Date.now() + 9e8).toISOString() }); ok('… a phone whose clock runs ahead writes today', (await it()).last === TODAY); mem['ops:siemreap'] = JSON.parse(keep); mem.entries = JSON.parse(ent); }
ok('only Hospitality’s rooms, only our words', (await save('tom', 'roomCheck', { roomId: 'nope', items: ALL() })).err === 'not_found' && (await save('tom', 'roomCheck', { roomId: '__proto__', items: ALL() })).err === 'not_found' && (await save('tom', 'roomCheck', { roomId: R2, items: { toilet: 'meh' } })).err === 'bad_op' && (await save('tom', 'roomEvery', { n: 5 })).err === 'bad_op');
{ const h = await raw('getHospitality', 'tom', '1234'); mem['hosp:siemreap'] = { buildings: [{ id: 'b1', name: 'Old Base' }], rooms: [{ id: R1, buildingId: 'b1', name: '101 A', notes: '', beds: [{ id: 'x1', label: '1' }] }, { id: 'new', buildingId: 'b1', name: '999', beds: [] }], bookings: [{ id: 'k', category: 'guest', name: 'Gwen Guest', from: '2026-12-15', to: '2026-12-18', count: 1, bedIds: ['x1'] }] };
  d = await get('tom'); ok('Hospitality renames, adds or takes off a room: it follows, its checks kept; who stays is not said, only that someone does', d.roomChecks.length === 2 && RM('101 A').last === TODAY && RM('101 A').empty === false && RM('999').empty === true && !JSON.stringify(d).includes('Gwen'), [h.ok, d.roomChecks]); delete mem['hosp:siemreap']; d = await get('tom'); }
/* who */
ok('another ministry neither sees nor changes it', !(await get('cal')).ok && !(await save('cal', 'toolSt', { id: T('Drill').id, st: 'lost' })).ok); d = await get('lea'); ok('Campus Leadership reads it, and changes nothing', d.ok && d.acs.length === 25 && (await save('lea', 'acDone', { ids: [a], k: 'filter' })).err === 'not_authorized' && (await save('lea', 'roomCheck', { roomId: R2, items: { toilet: 'ok' } })).err === 'not_authorized');
ok('the other base has its own', (await get('poi')).acs.length === 0); ok('an A/C op isn’t the kitchen’s', (await raw('opsSave', 'tom', '1234', 'Skills Training', 'Culinary', 'acAdd', { list: [{ name: 'x' }] })).ok !== true);
/* the Scorecard */
const row = (m) => (mem.entries || []).find((r) => r.campus === 'siemreap' && r.ministry === 'Technical' && r.metric === m) || {}; ok('the Scorecard: A/Cs cleaned, and how many are on schedule', row('A/Cs Cleaned').value === 2 && row('A/Cs on Schedule (%)').value === 100, [row('A/Cs Cleaned').value, row('A/Cs on Schedule (%)').value]);
ok('a room checked is a maintenance check', row('Maintenance Checks Done').value === 1, row('Maintenance Checks Done').value); mem['ops:siemreap'].acs[5].start.filter = '2026-12-01'; await save('tom', 'acSet', { id: a, name: '101' }); ok('one late: 24 of 25', row('A/Cs on Schedule (%)').value === 96, row('A/Cs on Schedule (%)').value);
ok('two hundred at most', (await save('tom', 'acAdd', { list: Array.from({ length: 190 }, (_, i) => ({ name: 'X' + i })) })).err === 'too_many');
d = await save('tom', 'acDel', { id: a }); ok('taken off; its room is offered again', d.acs.length === 24 && d.rooms.length === 1);
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
