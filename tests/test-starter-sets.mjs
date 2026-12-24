/* A starter rock and two projects for every ministry (starter-sets.js, runStarterSets): every ministry of the taxonomy has one, everyone in it gets a
   task, it is put in once and never put back. Made-up names. */
import { REPO, PUBLIC, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto';
pinNodeClock('2026-12-24T15:00:00+07:00');
const TMP = tmpDir('starter'); fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `const mem={};
export function getStore(){ return { get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null, setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete: async (k)=>{ delete mem[k]; } }; }
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const { __mem: mem } = await import(TMP + '/node_modules/@netlify/blobs/index.js'), api = await import(TMP + '/api.js'), { starterPlaces } = await import(TMP + '/starter-sets.js');
const call = async (fn, args) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).text());
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + JSON.stringify(x).slice(0, 600) : '')); } };
const c = { window: {}, localStorage: { getItem() { return null; } } }; vm.createContext(c); vm.runInContext(fs.readFileSync(PUBLIC + '/taxonomy.js', 'utf8'), c);
const P = starterPlaces(), key = (p) => p.campus + '|' + p.dept + '|' + p.ministry, want = [];
for (const cam of ['siemreap', 'poipet']) { const d = c.getDepartments(cam); for (const x in d) if (x !== 'Campus Leadership') for (const m in d[x]) want.push(cam + '|' + x + '|' + m); }
ok('every ministry on both campuses has a set, and no others', JSON.stringify(P.map(key).sort()) === JSON.stringify(want.sort()), want.filter((w) => !P.some((p) => key(p) === w)));
const items = P.flatMap((p) => [p.rock, ...p.projects]);
ok('a rock with four tasks and two projects with three', P.every((p) => p.rock.tasks.length === 4 && p.projects.length === 2 && p.projects.every((x) => x.tasks.length === 3)));
ok('every line in English and Khmer, inside the lengths the app keeps', items.concat(items.flatMap((x) => x.tasks)).every((x) => x.en && /[\u1780-\u17ff]/.test(x.km) && x.en.length <= 120));
const mk = (id, o) => Object.assign({ active: true, id, name: id, username: id, pinSalt: id, pinHash: H('1234', id), campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', staffType: 'campus' }, o);
mem.staff = [mk('kim', { leads: ['Community Service|Cafe'] }), mk('nel'), mk('off', { active: false }), mk('app', { kind: 'applicant' }), mk('pp', { campus: 'poipet' })].concat(Array.from({ length: 24 }, (_, i) => mk('s' + i, { dept: 'Youth Education', ministry: 'Sports' })));
mem.rocks = { seeded: 'x', rocks: [{ id: 'own', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', year: 2027, q: 1, title: 'Ours', status: 'on', pct: 0 }] };
mem.gpTasks = { lists: [{ id: 'cl', campus: 'siemreap', scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', title: 'Cafe' }], tasks: [{ id: 'mine', listId: 'cl', title: 'ours', created: '2026-12-01T00:00:00Z' }] };
const r = await api.runStarterSets(P); ok('put in for every ministry', r.ok && r.made === P.length && r.projects === P.length * 2 && r.rocks === P.length - 1, r);
ok('a week before the quarter ends, it is for the next one', r.quarter === '2027-Q1');
const T = mem.gpTasks.tasks, cafe = T.filter((t) => t.listId === 'cl' && t.example), R = mem.rocks.rocks.find((x) => x.ministry === 'Cafe' && x.campus === 'siemreap');
ok('into the ministry’s own list, beside what was there', cafe.length === 10 && T.some((t) => t.id === 'mine') && mem.gpTasks.lists.filter((l) => l.campus === 'siemreap' && l.ministry === 'Cafe').length === 1);
ok('the rock and projects are the leader’s', R.owner === 'kim' && R.q === 1 && R.year === 2027 && R.taskN === 4 && mem.projects.projects.filter((x) => x.ministry === 'Cafe' && x.campus === 'siemreap').every((x) => x.owner === 'kim' && x.status === 'todo'));
ok('the tasks are shared out between those who serve there now', cafe.every((t) => t.assignees.length === 1 && ['kim', 'nel'].includes(t.assignees[0])) && cafe.filter((t) => t.assignees[0] === 'nel').length === 5);
ok('… each on a working day inside the quarter', T.filter((t) => t.example).every((t) => t.due >= '2026-12-28' && t.due <= '2027-03-28' && new Date(t.due + 'T00:00:00Z').getUTCDay() === 5), T.filter((t) => t.example).map((t) => t.due).sort().slice(0, 2));
const sp = T.filter((t) => t.example && /_siemreap_sports_/.test(t.id)); ok('in a big ministry everyone still has one', new Set(sp.flatMap((t) => t.assignees)).size === 24 && sp.length === 6, sp.map((t) => t.assignees.length));
ok('a ministry with a rock of its own keeps just that one', mem.rocks.rocks.filter((x) => x.campus === 'siemreap' && x.ministry === 'Sports').length === 1);
const G = await call('getGpTasks', ['nel', '1234']); ok('someone in the Cafe sees them in GP Tasks', G.ok && G.tasks.filter((t) => (t.assignees || []).includes('nel')).length === 5, G.err);
const B = await call('getMyBoot', ['nel', '1234']); ok('… and they aren’t told one by one in the bell', !((B.gpTaskInfo || {}).notices || []).length, B.gpTaskInfo);
await call('saveGpTask', ['nel', '1234', { id: cafe.find((t) => t.rockId).id, done: true }]); ok('a tick moves the rock', mem.rocks.rocks.find((x) => x.id === R.id).pct === 25);
mem.rocks.rocks = mem.rocks.rocks.filter((x) => x.id !== R.id); mem.gpTasks.tasks = mem.gpTasks.tasks.filter((t) => t.id !== cafe[1].id); const n0 = mem.gpTasks.tasks.length;
const again = await api.runStarterSets(P); ok('put in once: what was deleted stays deleted', again.made === 0 && mem.gpTasks.tasks.length === n0 && !mem.rocks.rocks.some((x) => x.id === R.id));
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
