/* Community Night's own page, the server (api.js "Community Night's own page"): who may open it, what is kept about a guest — a child above
   all — the count from two phones, a follow-up as a GP Task and back, and the numbers that count themselves. Real api.js, a fake store.
   Every name and number is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs'; import crypto from 'node:crypto';
const TMP = tmpDir('cn-hub');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', dept: 'Community Service', ministry: 'Cafe', surveyToken: 't_' + o.id, username: o.id, pinSalt: o.id, pinHash: H('1234', o.id) }, o);
mem.staff = [mk({ id: 'nita', name: 'Nita Night', ministry: 'Community Night' }), mk({ id: 'boss', name: 'Lida Director', dept: 'Campus Leadership', ministry: 'Community Service' }), mk({ id: 'also', name: 'Also Here', ministries: ['Community Service|Community Night'] }),
  mk({ id: 'adm', name: 'Ada Admin', isAdmin: true }), mk({ id: 'fin', name: 'Finn Money', dept: 'Skills Training', ministry: 'Finances', leads: ['Skills Training|Finances'] }), mk({ id: 'cd', name: 'Cam Director', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'cook', name: 'Cook Cafe' }), mk({ id: 'evan', name: 'Evan Gelist', ministry: 'Evangelism' }), mk({ id: 'pich', name: 'Pich Poipet', campus: 'poipet', dept: 'Leadership Development', ministry: 'Community Night' }), mk({ id: 'app', name: 'App Licant', kind: 'applicant', applicant: { type: 'student' } })];
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; };
const get = (u, c) => call('cnhGet', u, '1234', c || 'siemreap'), save = (u, op, x, c) => call('cnhSave', u, '1234', c || 'siemreap', op, x);
const today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), addD = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10), dow = new Date(today + 'T00:00:00Z').getUTCDay();
const rota = () => ({ day: dow, time: '18:15', end: '19:30', chosen: true, roles: [{ id: 'kids', name: 'Kids ministry' }, { id: 'mc', name: 'MC' }], dates: {}, quarters: {} });
mem['rota:siemreap'] = { cn: rota() }; mem['rota:poipet'] = { cn: rota() };

console.log('=== who ===');
for (const u of ['nita', 'boss', 'also', 'adm']) ok(u + ' opens it', (await get(u)).ok === true);
for (const u of ['fin', 'cd', 'cook', 'evan']) ok(u + ' does not, nor writes', (await get(u)).err === 'not_authorized' && (await save(u, 'friend', { date: today, name: 'X' })).err === 'not_authorized');
ok('an applicant and a wrong PIN get nothing', (await get('app')).ok === false && (await call('cnhGet', 'nita', '9999')).ok === false && (await call('cnhMine', 'app', '1234')).ok === false);
ok('Poipet’s team (Leadership Development there) sees Poipet, whatever campus it names', (await get('pich', 'siemreap')).campus === 'poipet');

console.log('=== getting ready ===');
let r = await get('nita'); ok('a list to start from; nothing written by opening', r.ready.length === 8 && !mem['cnHub:siemreap']);
r = await save('nita', 'tick', { date: today, id: 'chairs', on: true }); ok('a tick, with who', r.ticks[today].chairs.by === 'nita' && !r.ticks[addD(today, 7)]);
ok('… another night has its own', !((await save('boss', 'tick', { date: addD(today, 7), id: 'food', on: true })).ticks[addD(today, 7)] || {}).chairs);
ok('not on a day without a Community Night; not an unknown line', (await save('nita', 'tick', { date: addD(today, 1), id: 'chairs', on: true })).err === 'bad_night' && (await save('nita', 'tick', { date: today, id: '__proto__', on: true })).err === 'not_found');
r = await save('nita', 'ready', { list: [{ id: 'chairs', text: 'Forty chairs' }, { id: 'nope', text: 'Lights' }, { text: '  ' }] }); ok('the list is theirs to change; the tick stays', r.ready.length === 2 && r.ready[0].id === 'chairs' && r.ready[1].id !== 'nope' && r.ticks[today].chairs);

console.log('=== the door ===');
await Promise.all([save('nita', 'count', { date: today, add: 5, rid: 'aaaaaa1' }), save('boss', 'count', { date: today, add: 3, rid: 'bbbbbb1' })]);
r = await save('nita', 'count', { date: today, add: 5, rid: 'aaaaaa1' }); ok('two phones count together; the same taps sent again count once', r.board.doorLog[today].total === 8, r.board.doorLog);
r = await save('nita', 'count', { date: today, add: -20, rid: 'cccccc1' }); ok('never below zero', r.board.doorLog[today].total === 0);
ok('not a night to come, not without its code', (await save('nita', 'count', { date: addD(today, 7), add: 1, rid: 'dddddd1' })).err === 'bad_night' && (await save('nita', 'count', { date: today, add: 1 })).err === 'bad_count');
await save('nita', 'nums', { date: today, total: 41, salv: 2, note: 'A good night' }); r = await call('cnDoor', 'nita', '1234', 'siemreap', today, { guests: 1, note: 'A good night' }); ok('the invites page reads and keeps the same record', r.doorLog[today].total === 41 && r.doorLog[today].salv === 2);

console.log('=== new friends ===');
r = await save('nita', 'friend', { rid: 'friend1', date: today, name: 'Bora', minor: false, contact: '012 000 111', by: 'cook', notes: 'Likes music', who: 'cook', due: addD(today, 2) });
r = await save('nita', 'friend', { rid: 'friend1', date: today, name: 'Bora', minor: false }); ok('a new friend, once', r.friends.length === 1 && r.friends[0].contact === '012 000 111'); const bora = r.friends[0].id;
r = await save('nita', 'friend', { rid: 'friend2', date: today, name: 'Little Mey', minor: true, contact: '012 999 888', guardian: 'Aunt: 012 000 222' }); const mey = r.friends.find((f) => f.name === 'Little Mey');
ok('under 18: the child’s own contact is not kept, the guardian’s is', !mey.contact && mey.guardian === 'Aunt: 012 000 222' && !JSON.stringify(mem).includes('999 888'));
r = await save('nita', 'friend', { id: bora, date: today, name: 'Bora', minor: true }); ok('found to be under 18 later: their contact goes', !JSON.stringify(mem['cnHub:siemreap']).includes('000 111'));
await save('nita', 'friend', { id: bora, date: today, name: 'Bora', minor: false, contact: '012 000 111', by: 'cook', who: 'cook', due: addD(today, 2) });
ok('a phone number in the name or the notes is refused, in Khmer digits too', (await save('nita', 'friend', { date: today, name: 'Bora 012000111' })).err === 'no_number' && (await save('nita', 'friend', { date: today, name: 'Bora', notes: 'លេខ ០១២ ៣៤៥ ៦៧៨' })).err === 'no_number');
ok('a name is needed; a night that has come; someone on our campus; a real day', (await save('nita', 'friend', { date: today, name: ' ' })).err === 'no_name' && (await save('nita', 'friend', { date: addD(today, 7), name: 'A' })).err === 'bad_night' && (await save('nita', 'friend', { date: today, name: 'A', who: 'pich' })).err === 'bad_person' && (await save('nita', 'friend', { date: today, name: 'A', who: 'cook', due: '2026-02-31' })).err === 'bad_date');
ok('notes stop at 200', (await save('nita', 'friend', { id: mey.id, date: today, name: 'Little Mey', minor: true, notes: 'x'.repeat(500) })).friends.find((f) => f.id === mey.id).notes.length === 200);

console.log('=== the follow-up is a task ===');
const task = () => mem.gpTasks.tasks.find((t) => t.cnh === bora);
ok('one task, given to them, in Community Night’s list, with its day', mem.gpTasks.tasks.length === 1 && task().assignees[0] === 'cook' && task().due === addD(today, 2) && mem.gpTasks.lists.find((l) => l.id === task().listId).ministry === 'Community Night');
ok('… which says neither the name nor the number', !/Bora|012/.test(JSON.stringify(mem.gpTasks)));
r = await call('cnhMine', 'cook', '1234'); ok('the one it was given to sees that friend, and no other', r.friends.length === 1 && r.friends[0].contact === '012 000 111');
ok('… someone else sees none, and can’t change it', (await call('cnhMine', 'evan', '1234')).friends.length === 0 && (await call('cnhMine', 'evan', '1234', bora, 'church')).err === 'not_found');
for (const u of ['cd', 'evan', 'cook', 'fin']) { const all = JSON.stringify([await call('getMyBoot', u, '1234'), await call('getGpTasks', u, '1234'), await call('cnInvBoard', u, '1234', 'siemreap'), await call('getData', '')]); ok(u + ': no guest in their page, tasks, invites or the public numbers', !/Bora|Little Mey|012 000/.test(all)); }
await call('saveGpTask', 'cook', '1234', { id: task().id, done: true }); r = await get('nita'); ok('ticked in GP Tasks: contacted here', r.friends.find((f) => f.id === bora).st === 'contacted');
r = await save('nita', 'st', { id: bora, st: 'todo' }); ok('put back here: the task is open again', task().done === false && r.friends.find((f) => f.id === bora).st === 'todo');
r = await call('cnhMine', 'cook', '1234', bora, 'contacted'); ok('said on their own page: the task is ticked', r.friends[0].st === 'contacted' && task().done === true);
await save('nita', 'give', { id: mey.id, who: 'also', due: addD(today, 1) }); await save('nita', 'give', { id: mey.id, who: 'nita', due: addD(today, 1) }); ok('given to someone else: the same task moves', mem.gpTasks.tasks.filter((t) => t.cnh === mey.id).length === 1 && mem.gpTasks.tasks.find((t) => t.cnh === mey.id).assignees.join() === 'nita');
mem.staff.find((s) => s.id === 'nita').active = false; r = await get('boss'); ok('someone who left the base is nobody', r.friends.find((f) => f.id === mey.id).who === '' && r.friends.find((f) => f.id === mey.id).left === true); mem.staff.find((s) => s.id === 'nita').active = true;
await save('nita', 'give', { id: mey.id, who: '' }); ok('nobody: its task goes', !mem.gpTasks.tasks.some((t) => t.cnh === mey.id));

console.log('=== letting go ===');
const raw = (id) => mem['cnHub:siemreap'].friends.find((f) => f.id === id);
await save('nita', 'st', { id: bora, st: 'church' }); ok('in a church: the contact stays for now', raw(bora).contact === '012 000 111');
raw(bora).stAt = addD(today, -91); ok('90 days on it is not shown', (await get('nita')).friends.find((f) => f.id === bora).contact === ''); await save('nita', 'tick', { date: today, id: 'chairs', on: true }); ok('… and the next write takes it away', raw(bora).contact === '');
raw(mey.id).touched = addD(today, -181); await save('nita', 'tick', { date: today, id: 'chairs', on: false }); ok('nobody did anything for half a year: gone too', raw(mey.id).guardian === '');
r = await save('nita', 'friend', { rid: 'friend3', date: today, name: 'Sok', minor: false, contact: '@sok_example' }); const sok = r.friends.find((f) => f.name === 'Sok').id; await save('nita', 'st', { id: sok, st: 'stop' }); ok('no more contact: at once', raw(sok).contact === '');

console.log('=== came again, and the numbers ===');
raw(sok).date = addD(today, -7); raw(sok).st = 'todo'; r = await save('nita', 'back', { id: sok, date: today, on: true }); ok('seen again tonight', r.friends.find((f) => f.id === sok).back.join() === today && r.friends.find((f) => f.id === sok).st === 'again');
await save('nita', 'nums', { date: today, total: 41, guests: 0, salv: 2 });
const E = (m) => { const l = (mem.entries || []).filter((e) => e.ministry === 'Community Night' && e.metric === m && e.campus === 'siemreap').sort((a, b) => b.week - a.week); return l.length ? l[0] : null; };
ok('the ministry’s numbers come from here, in Community Service', E('People Attended').value === 41 && E('Salvations').value === 2 && E('People Attended').dept === 'Community Service' && E('People Attended').by === 'tool:cs');
ok('first-time guests: never fewer than the new friends written down', E('First-Time Guests').value === 2, E('First-Time Guests')); ok('nights held', E('Community Nights Held').value === 1);
E('People Attended').value = 99; E('People Attended').by = 'nita'; await save('nita', 'nums', { date: today, total: 50 }); ok('a number someone typed is left alone', E('People Attended').value === 99);
await save('nita', 'friendDel', { id: bora }); ok('deleted: gone, with its task', !raw(bora) && !mem.gpTasks.tasks.some((t) => t.cnh === bora));
ok('unknown ids and ops are refused', (await save('nita', 'st', { id: 'zz', st: 'church' })).err === 'not_found' && (await save('nita', 'st', { id: sok, st: 'nope' })).err === 'bad_op' && (await save('nita', 'constructor', {})).err === 'bad_op');
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
