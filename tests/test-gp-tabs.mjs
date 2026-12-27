/* GP Tasks' four tabs (beta part 'gptabs', teams/90-gptabs.js; api.js gptLinks_) — Dec 2026, Andrew: "the tasks … in that project and rocks
   … underneath it shows like in small text like what rock or what project is linked with that task … when you mark a task, it automatically
   moves the progress bar". Against the real api.js; every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-11-20T10:00:00+07:00');
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('gptabs');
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
  st({ id: 'st_c', name: 'Cafe Cam', username: 'cam', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_k', name: 'Kim Cafe', username: 'kim', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_m', name: 'Mia Media', username: 'mia', dept: 'Youth Education', ministry: 'GP Media' }),
  st({ id: 'st_p', name: 'Pip Poipet', username: 'pip', campus: 'poipet', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_a', name: 'Ada Admin', username: 'ada', dept: 'Skills Training', ministry: 'Finances', isAdmin: true }),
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

console.log('=== the beta part ===');
ok('not opened: no projects', (await call('getProjects', P('cam'))).err === 'beta');
let r = await call('betaRelease', [...P('ada'), 'gptabs', true]);
ok('an admin opens GP Tasks’ four tabs to everyone', r.ok, r);
r = await call('getProjects', P('cam'));
ok('… and the projects and issues behind them open with it', r.ok, r);
const boot = await call('getMyBoot', P('cam'));
ok('… the boot says both are open', boot.beta && boot.beta.open && boot.beta.open.gptabs && boot.beta.open.projects, boot.beta);

console.log('=== a project in a rock ===');
r = await call('saveRock', [...P('cam'), { title: 'Open on Saturdays', status: 'on', dept: 'Community Service', ministry: 'Cafe' }]);
const rk = (r.rocks || []).find((x) => x.title === 'Open on Saturdays');
ok('a rock for the Cafe', !!rk && rk.ministry === 'Cafe', r);
r = await call('saveProject', [...P('cam'), { title: 'Train baristas', rockId: rk.id, rid: 'pjtrain1' }]);
const pjt = (r.projects || []).find((x) => x.title === 'Train baristas');
ok('a project can be part of a rock', !!pjt && pjt.rockId === rk.id, r);
r = await call('saveRock', [...P('mia'), { title: 'Media rock', status: 'on' }]);
const mrk = (r.rocks || []).find((x) => x.title === 'Media rock');
r = await call('saveRock', [...P('pip'), { title: 'Poipet rock', status: 'on' }]);
const prk = (r.rocks || []).find((x) => x.title === 'Poipet rock');
ok('… not of a rock on the other campus', (await call('saveProject', [...P('cam'), { id: pjt.id, rockId: prk.id }])).err === 'no_rock');
ok('… nor one that doesn’t exist', (await call('saveProject', [...P('cam'), { title: 'X', rockId: 'rk_nope' }])).err === 'no_rock');
ok('… another ministry’s rock on the campus is fine', !!mrk);

console.log('=== tasks move the bars ===');
const G0 = await call('getGpTasks', P('cam'));
const cafeL = G0.lists.find((l) => l.ministry === 'Cafe');
r = await call('saveGpTask', [...P('cam'), { listId: cafeL.id, title: 'First training', projId: pjt.id, rid: 'tsk00001' }]);
const t1 = r.tasks.find((x) => x.title === 'First training');
r = await call('saveGpTask', [...P('cam'), { listId: cafeL.id, title: 'Second training', projId: pjt.id, rid: 'tsk00002' }]);
r = await call('saveGpTask', [...P('cam'), { listId: cafeL.id, title: 'Ask who can serve', rockId: rk.id, rid: 'tsk00003' }]);
const t3 = r.tasks.find((x) => x.title === 'Ask who can serve');
ok('tasks go in under the project and the rock', t1.projId === pjt.id && t3.rockId === rk.id);
const L = r.links || {};
ok('GP Tasks says what each task belongs to: the project’s name and bar', L.proj && L.proj[pjt.id] && L.proj[pjt.id].title === 'Train baristas' && L.proj[pjt.id].n === 2 && L.proj[pjt.id].done === 0 && L.proj[pjt.id].rockId === rk.id, L);
ok('… and the rock’s, with its project’s tasks counted', L.rock && L.rock[rk.id] && L.rock[rk.id].title === 'Open on Saturdays' && L.rock[rk.id].n === 3, L.rock);
r = await call('saveGpTask', [...P('cam'), { id: t1.id, done: true }]);
ok('ticking a project’s task moves the project’s bar', r.links.proj[pjt.id].done === 1 && r.links.proj[pjt.id].pct === 50, r.links.proj);
ok('… and its rock’s', mem.rocks.rocks.find((x) => x.id === rk.id).pct === 33 && r.links.rock[rk.id].pct === 33, mem.rocks.rocks.find((x) => x.id === rk.id));
r = await call('saveGpTask', [...P('cam'), { id: t3.id, done: true }]);
ok('a task of the rock itself moves it too', mem.rocks.rocks.find((x) => x.id === rk.id).pct === 67);
r = await call('saveProject', [...P('cam'), { id: pjt.id, rockId: '' }]);
ok('taking the project out of the rock leaves the rock its own tasks', !r.projects.find((x) => x.id === pjt.id).rockId && mem.rocks.rocks.find((x) => x.id === rk.id).pct === 100, mem.rocks.rocks.find((x) => x.id === rk.id));
r = await call('saveProject', [...P('cam'), { id: pjt.id, rockId: rk.id }]);
ok('… and putting it back counts its tasks again', mem.rocks.rocks.find((x) => x.id === rk.id).pct === 67);

console.log('=== who sees what ===');
const K = await call('getGpTasks', P('kim'));
ok('someone else in the Cafe sees the same names', K.links.proj[pjt.id] && K.links.rock[rk.id]);
const M = await call('getGpTasks', P('mia'));
ok('Media sees none of the Cafe’s', !Object.keys(M.links.proj).length && !Object.keys(M.links.rock).length);
const TB = await call('getTasksBoot', P('cam'));
ok('the separate GP Tasks app gets them in its one call', TB.gpTasks && TB.gpTasks.links && TB.gpTasks.links.proj[pjt.id] && TB.gpTasks.links.rock[rk.id], TB.gpTasks && TB.gpTasks.links);

r = await call('deleteProject', [...P('cam'), pjt.id]);
ok('deleting the project: its tasks stay, the rock counts only its own', mem.gpTasks.tasks.some((x) => x.id === t1.id && !x.projId) && mem.rocks.rocks.find((x) => x.id === rk.id).pct === 100);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
