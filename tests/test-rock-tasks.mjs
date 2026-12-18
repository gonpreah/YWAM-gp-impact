/* Rocks and tasks, joined (beta part 'rocktasks') — against the real api.js.
   Dec 2026 (Uriah): "if we have a bunch of rocks that are disconnected from our to-do list … our EOS meeting needs to update and
   push the rocks." A GP task may belong to a rock; a rock with tasks is as far along as its tasks; the leadership meeting reads the
   same rocks, and a task made in the meeting can be for a rock. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-11-20T10:00:00+07:00');
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('rocktasks');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const st = (o) => ({ role: '', active: true, campus: 'siemreap', ...o });
mem.staff = [
  st({ id: 'st_d', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  st({ id: 'st_o', name: 'Oli Overseer', username: 'oli', dept: 'Campus Leadership', ministry: 'Community Service' }),
  st({ id: 'st_c', name: 'Cafe Cam', username: 'cam', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_s', name: 'Sam Skills', username: 'sam', dept: 'Skills Training', ministry: 'Finances' }),
  st({ id: 'st_a', name: 'Ada Admin', username: 'ada', dept: 'Skills Training', ministry: 'Finances', isAdmin: true }),
  st({ id: 'st_x', name: 'Appy Applicant', username: 'appy', kind: 'applicant', applicant: { type: 'staff' } }),
].map(s => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) }));
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const P = (u) => [u, '1234'];
const rock = (d, id) => (d.rocks || []).find(r => r.id === id);

console.log('=== in beta: only testers until it is opened ===');
let r = await call('saveRock', [...P('cam'), { ministry: 'Cafe', title: 'New menu launched', owner: 'st_c' }]);
ok('a ministry rock is made', r.ok && r.saved, r);
const cafeRock = r.saved;
r = await call('saveGpTask', [...P('cam'), { rockId: cafeRock, title: 'Taste test' }]);
ok('not a tester, not opened: a rock task with no list has nowhere to go', r.ok === false, r);
r = await call('saveGpTask', [...P('ada'), { rockId: cafeRock, title: 'Admin’s step' }]);
ok('an admin (a tester) can', r.ok && r.saved && Array.isArray(r.rocks), r);
ok('the rock now counts one task, none done', rock(r, cafeRock).taskN === 1 && rock(r, cafeRock).taskDone === 0 && rock(r, cafeRock).pct === 0, rock(r, cafeRock));
const adminTask = r.saved;
mem.beta = { open: { rocktasks: { at: 'now', by: 'Ada' } } };

console.log('=== a task under a rock: where it goes, who gets it, how the rock moves ===');
r = await call('saveGpTask', [...P('cam'), { rockId: cafeRock, title: 'Taste test' }]);
ok('opened to everyone: the cafe’s own person adds one', r.ok && r.saved, r);
let tk = r.tasks.find(t => t.id === r.saved), L = r.lists.find(l => l.id === tk.listId);
ok('it is in the ministry’s list', L && L.scope === 'ministry' && L.ministry === 'Cafe', L);
ok('it is given to the rock’s owner', tk.assignees.join() === 'st_c' && tk.rockId === cafeRock, tk);
ok('two tasks, none done', rock(r, cafeRock).taskN === 2 && rock(r, cafeRock).pct === 0);
const t1 = r.saved;
r = await call('saveGpTask', [...P('cam'), { id: t1, done: true }]);
ok('one ticked: the rock is at 50%', rock(r, cafeRock).taskDone === 1 && rock(r, cafeRock).pct === 50 && rock(r, cafeRock).status === 'on', rock(r, cafeRock));
r = await call('saveGpTask', [...P('ada'), { id: adminTask, done: true }]);
ok('all ticked: the rock is done', rock(r, cafeRock).pct === 100 && rock(r, cafeRock).status === 'done', rock(r, cafeRock));
r = await call('saveGpTask', [...P('cam'), { id: t1, done: false }]);
ok('one unticked: on track again at 50%', rock(r, cafeRock).pct === 50 && rock(r, cafeRock).status === 'on', rock(r, cafeRock));
r = await call('saveGpTask', [...P('cam'), { id: t1, rockId: '' }]);
ok('taken off the rock: one task left, done → 100%', rock(r, cafeRock).taskN === 1 && rock(r, cafeRock).pct === 100 && !r.tasks.find(t => t.id === t1).rockId, rock(r, cafeRock));
r = await call('saveGpTask', [...P('cam'), { id: t1, rockId: cafeRock }]);
ok('put back', rock(r, cafeRock).taskN === 2 && rock(r, cafeRock).pct === 50);
r = await call('deleteGpTask', [...P('cam'), t1]);
ok('deleted: the rock follows', r.ok && rock(r, cafeRock).taskN === 1 && rock(r, cafeRock).pct === 100, r.rocks && rock(r, cafeRock));
r = await call('saveGpTask', [...P('cam'), { rockId: 'rk_nope', title: 'x' }]);
ok('a rock that isn’t there is refused', r.ok === false && r.err === 'no_rock', r);
r = await call('saveGpTask', [...P('appy'), { rockId: cafeRock, title: 'x' }]);
ok('an applicant gets nothing', r.ok === false, r);
r = await call('getRocksNow', P('appy'));
ok('nor the rocks', r.ok === false, r);

console.log('=== someone’s own rock is theirs alone ===');
r = await call('saveRock', [...P('sam'), { dept: '_me', title: 'Learn the books' }]);
const samRock = r.saved;
r = await call('saveGpTask', [...P('sam'), { rockId: samRock, title: 'Read chapter one' }]);
tk = r.tasks.find(t => t.id === r.saved); L = r.lists.find(l => l.id === tk.listId);
ok('a task for my own rock goes in my Inbox', r.ok && L.scope === 'personal' && L.ownerId === 'st_s', L);
r = await call('saveGpTask', [...P('cam'), { rockId: samRock, title: 'Sneak' }]);
ok('nobody else can hang a task on it', r.ok === false && r.err === 'no_rock', r);

console.log('=== the leadership meeting ===');
r = await call('saveLeadRock', [...P('dee'), { title: 'Every leader has a mentor', owner: 'st_o' }]);
ok('the meeting makes a leadership rock', r && r.ok, r && r.err);
const leadRock = (await call('getRocksNow', P('dee'))).rocks.find(x => x.title === 'Every leader has a mentor').id;
r = await call('leadMeetTodo', [...P('dee'), { text: 'Ask three people', owner: 'st_o', rockId: leadRock }]);
ok('a meeting task for that rock', r && r.ok && r.todo, r && r.err);
const todoId = r.todo, cardId = r.board.card;
let g = await call('getGpTasks', P('oli'));
tk = g.tasks.find(t => t.leadId === todoId);
ok('it is Oli’s GP task and carries the rock', tk && tk.rockId === leadRock && tk.assignees.join() === 'st_o', tk);
let m = await call('getLeadMeeting', P('dee'));
ok('the meeting’s rock counts it', m.rocks.find(x => x.id === leadRock).taskN === 1 && m.rocks.find(x => x.id === leadRock).pct === 0, m.rocks.find(x => x.id === leadRock));
r = await call('saveLeadTask', [...P('dee'), cardId, { id: todoId, text: 'Ask three people', owner: 'st_o', done: true }]);
ok('ticked in the meeting', r && r.ok, r && r.err);
m = await call('getLeadMeeting', P('dee'));
ok('the rock is done in the meeting', m.rocks.find(x => x.id === leadRock).pct === 100 && m.rocks.find(x => x.id === leadRock).status === 'done', m.rocks.find(x => x.id === leadRock));
r = await call('saveGpTask', [...P('oli'), { id: tk.id, done: false }]);
ok('unticked in GP Tasks: the meeting’s rock is back to 0%', rock(r, leadRock).pct === 0 && rock(r, leadRock).status === 'on', rock(r, leadRock));
r = await call('saveGpTask', [...P('oli'), { rockId: leadRock, title: 'Write the list' }]);
tk = r.tasks.find(t => t.id === r.saved); L = r.lists.find(l => l.id === tk.listId);
ok('a task added on the rock goes in the Leadership team list, to its owner', L.dept === 'Campus Leadership' && tk.assignees.join() === 'st_o', L);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
