/* Last quarter's rocks in the new quarter's first weeks: changed, deleted, and their old key results made tasks — against the real
   api.js (29 Dec 2026, Uriah). Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-29T10:00:00+07:00');
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('rockleft');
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

/* 29 Dec 2026: week 1 of 2027, so Q4's rocks are last quarter's — still on the page, and still to be worked on */
const P = (u) => [u, '1234'], R = (id) => mem.rocks.rocks.find((r) => r.id === id);
const rk = (id, o) => ({ id, campus: 'siemreap', dept: 'Campus Leadership', ministry: '', owner: 'st_d', year: 2026, q: 4, title: id, status: 'on', note: '', pct: 0, by: 'st_d', at: '', updated: '', ...o });
mem.rocks = { seeded: 'x', rocks: [
  rk('okr', { pct: 35, note: 'Roof first\n• Close the books with the office — 70%\n• A budget for every ministry — 0%\n• Hospitality in the app — 100%\n- Serve in 2 camps' }),
  rk('gone'), rk('done', { status: 'done', pct: 100 }), rk('old', { q: 2 }), rk('plain', { note: 'Just words' }), rk('cs', { dept: 'Community Service', owner: '', note: '• One — 100%\n• Two — 100%' }) ] };
mem.beta = { open: { gptodo: { at: '' } } };
let r = await call('deleteRock', P('dee').concat(['gone']));
ok('last quarter’s unfinished rock can be deleted while the new quarter is young', r.ok && !R('gone'), JSON.stringify(r).slice(0, 120));
ok('… not one that was finished, nor an older one', (await call('deleteRock', P('dee').concat(['done']))).err === 'past' && (await call('deleteRock', P('dee').concat(['old']))).err === 'past');
r = await call('saveRock', P('dee').concat([{ id: 'plain', title: 'Plain, renamed', owner: 'st_d', status: 'on', pct: 20 }]));
ok('… and changed, staying in its own quarter', r.ok && R('plain').title === 'Plain, renamed' && R('plain').q === 4 && R('plain').year === 2026);
ok('nobody else can', (await call('rockNoteTasks', P('cam').concat(['okr']))).ok === false && (await call('rockNoteTasks', P('appy').concat(['okr']))).ok === false && !((mem.gpTasks || {}).tasks || []).some((t) => t.rockId));
r = await call('rockNoteTasks', P('dee').concat(['okr']));
const T = () => mem.gpTasks.tasks.filter((t) => t.rockId === 'okr');
ok('its key results become tasks under it', r.ok && r.made === 4 && T().map((t) => t.title).join('|') === 'Close the books with the office|A budget for every ministry|Hospitality in the app|Serve in 2 camps', JSON.stringify(T().map((t) => t.title)));
ok('… 100% is done, part of the way is Doing and says how far, the rest to do', T().map((t) => (t.done ? 'done' : t.stage || 'todo')).join() === 'doing,todo,done,todo' && T()[0].notes === '70%');
ok('… in the leadership team’s list, to the rock’s owner', T().every((t) => t.assignees.join() === 'st_d') && mem.gpTasks.lists.find((l) => l.id === T()[0].listId).dept === 'Campus Leadership');
ok('… the rock counts them, and its note keeps only the words', R('okr').taskN === 4 && R('okr').taskDone === 1 && R('okr').pct === 25 && R('okr').note === 'Roof first', JSON.stringify(R('okr')));
r = await call('rockNoteTasks', P('dee').concat(['okr'])); ok('a second time makes nothing', r.err === 'none' && T().length === 4);
r = await call('saveGpTask', P('dee').concat([{ id: T()[1].id, done: true }])); ok('ticking one moves last quarter’s rock', r.ok && R('okr').taskDone === 2 && R('okr').pct === 50);
r = await call('deleteGpTask', P('dee').concat([T()[3].id])); ok('a task under it can be deleted', r.ok && T().length === 3 && R('okr').taskN === 3);
r = await call('rockNoteTasks', P('cam').concat(['cs'])); ok('a department’s own people can; all done finishes the rock', r.ok && R('cs').status === 'done' && R('cs').pct === 100, JSON.stringify(r).slice(0, 150));
ok('a rock with no key results says so', (await call('rockNoteTasks', P('dee').concat(['plain']))).err === 'none');
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
