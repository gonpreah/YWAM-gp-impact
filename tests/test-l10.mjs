/* The L10 meeting (beta part `l10`) — against the real api.js.

   The same leadership meeting, started as an L10 by someone with the part: its order and minutes belong to the RUN, so every phone
   follows the same part; a rock keeps a one-line why; a task given out for a rock carries the rock; the record keeps the rocks that
   were off track and what went into people's big 3. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('l10');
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
fs.writeFileSync(TMP + '/team-seed.js', 'export default [];');
fs.copyFileSync(REPO + '/netlify/functions/portal-forms-default.js', TMP + '/portal-forms-default.js');
fs.copyFileSync(REPO + '/netlify/functions/legal-docs-default.js', TMP + '/legal-docs-default.js');
fs.copyFileSync(REPO + '/netlify/functions/legal-pdf.js', TMP + '/legal-pdf.js');
fs.copyFileSync(REPO + '/netlify/functions/library-audio-lib.js', TMP + '/library-audio-lib.js');
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const st = (o) => ({ role: '', active: true, campus: 'siemreap', ...o });
mem.staff = [
  st({ id: 'st_d', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  st({ id: 'st_o', name: 'Oli Overseer', username: 'oli', dept: 'Campus Leadership', ministry: 'Community Service' }),
  st({ id: 'st_c', name: 'Cafe Cam', username: 'cam', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_a', name: 'Ada Admin', username: 'ada', dept: 'Community Service', ministry: 'Cafe', isAdmin: true }),
  st({ id: 'st_p', name: 'Pat Poipet', username: 'pat', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  st({ id: 'st_x', name: 'Appy Applicant', username: 'appy', kind: 'applicant', applicant: { type: 'staff' } }),
].map(s => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) }));
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const D = ['dee', '1234'], O = ['oli', '1234'];
const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };


const A = ['ada', '1234'];
mem.staff.find((s) => s.id === 'st_a').dept = 'Campus Leadership'; mem.staff.find((s) => s.id === 'st_a').ministry = 'Skills Training';

console.log('=== starting it ===');
mem.beta = Object.assign({}, mem.beta, { off: { l10: true, rocktasks: true, projects: true } });   // Campus Leadership tries what is in beta too (Jan 2027): "without the part" is now one switched off
let r = await call('leadMeetStart', D.concat([{ l10: true }]));
ok('someone without the part starts the usual meeting', r.ok && r.run && !r.run.l10 && !r.run.order, JSON.stringify(r.run && r.run.order));
r = await call('leadMeetEnd', D.concat([{ cancel: true }]));
mem.beta = Object.assign({}, mem.beta, { off: {} });
r = await call('leadMeetStart', A.concat([{ l10: true }]));
ok('a tester starts an L10', r.ok && r.run && r.run.l10 === true);
ok('its order: tasks before rocks', r.run.order.join() === 'checkin,score,todos,rocks,headlines,issues,wrap', r.run.order.join());
ok('its minutes: 30 on rocks, 30 on the rest, 90 in all', r.run.minutes.rocks === 30 && r.run.minutes.issues === 30 && Object.values(r.run.minutes).reduce((a, b) => a + b, 0) === 90);
r = await call('getLeadMeeting', O);
ok('another leader in the same meeting gets the same order', r.run.l10 === true && r.run.order[2] === 'todos');
ok('and the rocks’ tasks (none yet)', r.rockTasks && typeof r.rockTasks === 'object' && !Object.keys(r.rockTasks).length);

console.log('=== time is kept by the part’s name ===');
mem['leadMeet:siemreap'].run.partAt = new Date(Date.now() - 120000).toISOString();
r = await call('leadMeetUpdate', A.concat([{ part: 2 }]));
ok('moving on from check-in', r.ok && r.run.part === 2 && r.run.spent.checkin >= 119, JSON.stringify(r.run.spent));
mem['leadMeet:siemreap'].run.partAt = new Date(Date.now() - 60000).toISOString();
r = await call('leadMeetUpdate', A.concat([{ part: 3 }]));
ok('part 3 of an L10 is the tasks, so the minute went to todos', r.run.spent.todos >= 59 && !r.run.spent.rocks, JSON.stringify(r.run.spent));

console.log('=== a rock, its why and its tasks ===');
r = await call('saveLeadRock', A.concat([{ title: 'Finish the guest house', owner: 'st_d', status: 'on' }]));
const rock = r.rocks.find((x) => x.title === 'Finish the guest house');
ok('a leadership rock', !!rock);
r = await call('saveLeadRock', A.concat([Object.assign({}, rock, { status: 'off', why: 'The roof sheets are late.  ' })]));
let rk = r.rocks.find((x) => x.id === rock.id);
ok('off track, with why in one line', rk.status === 'off' && rk.why === 'The roof sheets are late.', rk.why);
r = await call('saveLeadRock', A.concat([Object.assign({}, rk, { status: 'on', why: undefined })]));
ok('a save that doesn’t send why keeps it', r.rocks.find((x) => x.id === rock.id).why === 'The roof sheets are late.');
r = await call('saveLeadRock', A.concat([Object.assign({}, rk, { status: 'off', why: 'x'.repeat(400) })]));
ok('why is cut to 200', r.rocks.find((x) => x.id === rock.id).why.length === 200);
r = await call('saveLeadRock', A.concat([Object.assign({}, rk, { status: 'off', why: 'The roof sheets are late.' })]));
r = await call('leadMeetTodo', O.concat([{ text: 'Call the roof supplier', owner: 'st_o', due: addDays(today, 3), rockId: rock.id, cardTitle: 'Meeting tasks' }]));
ok('a leader without the part gives out a task for the rock in an L10', r.ok && r.run.todos.length === 1, r.err);
const gt = mem.gpTasks.tasks.find((t) => t.title === 'Call the roof supplier');
ok('its GP task carries the rock', gt && gt.rockId === rock.id && gt.assignees[0] === 'st_o' && gt.due === addDays(today, 3));
ok('the meeting lists it under the rock', r.rockTasks[rock.id] && r.rockTasks[rock.id].length === 1 && r.rockTasks[rock.id][0].title === 'Call the roof supplier' && r.rockTasks[rock.id][0].owner === 'st_o' && r.rockTasks[rock.id][0].leadId === r.todo);
ok('the rock counts it', (r.rocks.find((x) => x.id === rock.id).taskN || 0) === 1);
const todoId = r.todo;

console.log('=== big 3 from the wrap-up ===');
r = await call('leadMeetBig3', O.concat([todoId, true]));
ok('into its owner’s big 3, with no `projects` part', r.ok && r.big3[todoId] === true, r.err);

console.log('=== the record ===');
r = await call('leadMeetUpdate', A.concat([{ part: 6, rating: 9 }]));
r = await call('leadMeetEnd', A.concat([{}]));
const rec = r.past[r.past.length - 1];
ok('ended', r.ok && !r.run && rec && rec.l10 === true);
ok('planned 90 minutes', rec.planned === 90, rec.planned);
ok('minutes by part', rec.mins.checkin === 2 && rec.mins.todos === 1, JSON.stringify(rec.mins));
ok('the rocks off track, with why', rec.off.length === 1 && rec.off[0].title === 'Finish the guest house' && rec.off[0].why === 'The roof sheets are late.' && rec.off[0].owner === 'Dee Director');
ok('who took what, and what is in their big 3', rec.newTodos.length === 1 && rec.newTodos[0].text === 'Call the roof supplier' && rec.newTodos[0].owner === 'Oli Overseer' && rec.newTodos[0].big3 === true);

console.log('=== outside an L10 ===');
mem.beta = Object.assign({}, mem.beta, { off: { l10: true, rocktasks: true, projects: true } });
r = await call('leadMeetStart', D);
ok('the usual meeting again', r.ok && !r.run.l10 && r.rockTasks === undefined);
r = await call('leadMeetTodo', D.concat([{ text: 'Another', owner: 'st_d', rockId: rock.id }]));
const g2 = mem.gpTasks.tasks.find((t) => t.title === 'Another');
ok('a task there carries no rock for someone without the rock parts', r.ok && g2 && !g2.rockId);
r = await call('leadMeetBig3', D.concat([r.todo, true]));
ok('and big 3 needs its own part', r.ok === false && r.err === 'beta', r.err);
mem['leadMeet:siemreap'].run.partAt = new Date(Date.now() - 60000).toISOString();
r = await call('leadMeetUpdate', D.concat([{ part: 2 }]));
r = await call('leadMeetUpdate', D.concat([{ part: 3 }]));
ok('its part 3 is still the rocks', r.run.spent.checkin >= 59 && 'rocks' in r.run.spent && !('todos' in r.run.spent), JSON.stringify(r.run.spent));
r = await call('leadMeetEnd', D.concat([{}]));
ok('its record has no L10 extras', r.ok && !r.past[r.past.length - 1].l10 && r.past[r.past.length - 1].off === undefined);
r = await call('leadMeetStart', ['pat', '1234', { l10: true }]);
ok('Poipet’s director, the part switched off: the usual one', r.ok && !r.run.l10);
r = await call('leadMeetStart', ['cam', '1234', { l10: true }]);
ok('someone outside leadership: refused', r.ok === false);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
