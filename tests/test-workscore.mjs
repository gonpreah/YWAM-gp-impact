/* Projects & tasks scorecard (getWorkScore, beta part 'workscore'): what is counted, in which week, for which department, and who may see it.
   Made-up names; the clock is one Wednesday. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
import fs from 'node:fs'; import crypto from 'node:crypto';
pinNodeClock('2026-11-18T10:00:00+07:00');
const TMP = tmpDir('workscore');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `const mem={}; let w=0;
export function getStore(){ return { get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null, setJSON: async (k,v)=>{ w++; mem[k]=JSON.parse(JSON.stringify(v)); }, delete: async (k)=>{ delete mem[k]; } }; }
export const __mem=mem, writes=()=>w;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const { __mem: mem } = await import(TMP + '/node_modules/@netlify/blobs/index.js'); const api = await import(TMP + '/api.js');
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + JSON.stringify(x) : '')); } };
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus' }, o, { name: o.id, username: o.id, pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [mk({ id: 'nel' }), mk({ id: 'dara', leads: ['Youth Education|Sports'] }), mk({ id: 'oli', dept: 'Campus Leadership', ministry: 'Youth Education' }), mk({ id: 'pat', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'ada', dept: 'Skills Training', ministry: 'Technical', isAdmin: true }), mk({ id: 'app', kind: 'applicant' })];
const L = (id, dept, ministry, o) => Object.assign({ id, campus: 'siemreap', scope: ministry ? 'ministry' : 'dept', dept, ministry, title: id }, o), T = (id, listId, created, doneAt, o) => Object.assign({ id, listId, title: 'SECRET ' + id, created: created + 'T03:00:00Z', done: !!doneAt, doneAt: doneAt ? doneAt + 'T03:00:00Z' : '', status: 'open', due: '', assignees: [], order: 0 }, o);
mem.gpTasks = { lists: [L('sports', 'Youth Education', 'Sports'), L('cafe', 'Community Service', 'Cafe'), L('mine', '', '', { scope: 'personal', ownerId: 'nel' }), L('pp', 'Youth Education', 'Sports', { campus: 'poipet' }), L('tech', 'Skills Training', 'Technical')], tasks: [
  T('a', 'sports', '2026-11-02', '2026-11-11'), T('b', 'sports', '2026-11-10', '', { due: '2026-11-12' }), T('c', 'sports', '2026-11-16', '2026-11-17'), T('d', 'sports', '2026-06-01', '2026-06-20'),
  T('e', 'cafe', '2026-10-20', ''), T('p1', 'mine', '2026-11-10', ''), T('p2', 'pp', '2026-11-10', ''), T('l', 'sports', '2026-11-10', '', { learn: 'x' }), T('r', 'sports', '2026-11-10', '', { status: 'request' }), T('o', 'mine', '2026-11-10', '', { ooId: 'q' }),
  T('k1', 'sports', '2026-11-10', '2026-11-12', { projId: 'pj1' }), T('k2', 'sports', '2026-11-10', '', { projId: 'pj1' }), T('fix', 'tech', '2026-11-10', '')] };
mem.projects = { issues: [], projects: [{ id: 'pj1', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'SECRET', status: 'doing', at: '2026-11-03T03:00:00Z' }, { id: 'pj2', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', title: 'x', status: 'done', at: '2026-10-06T03:00:00Z', doneAt: '2026-11-12T03:00:00Z' },
  { id: 'pj3', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', title: 'x', status: 'stuck', at: '2026-11-10T03:00:00Z', due: '2026-11-01' }, { id: 'pj4', campus: 'siemreap', dept: '_me', owner: 'nel', title: 'x', status: 'doing', at: '2026-11-10T03:00:00Z' }] };
const R = (id, dept, ministry, status, pct, o) => Object.assign({ id, campus: 'siemreap', dept, ministry, owner: '', year: 2026, q: 4, title: 'SECRET', status, pct, at: '2026-10-01T03:00:00Z', updated: '2026-11-05T03:00:00Z' }, o);
mem.rocks = { seeded: 'x', rocks: [R('r1', 'Youth Education', 'Sports', 'on', 40), R('r2', 'Youth Education', '', 'off', 10), R('r3', 'Campus Leadership', '', 'done', 100, { doneAt: '2026-10-28T03:00:00Z' }), R('r4', '_me', '', 'on', 5, { owner: 'nel' }), R('r5', 'Youth Education', 'Sports', 'on', 20, { q: 3, at: '2026-07-01T03:00:00Z' }), R('r6', 'Youth Education', 'Sports', 'on', 0, { year: 2027, q: 1 }), R('r7', 'Youth Education', 'Sports', 'on', 0, { learn: 1 })] };
mem['ops:siemreap'] = { projects: [{ id: 'op1', title: 'Roof', status: 'done', doneOn: '2026-11-14', at: '2026-11-01T03:00:00Z' }, { id: 'op2', title: 'Pump', status: 'todo', at: '2026-11-10T03:00:00Z', taskId: 'fix' }] };
mem['leadBoard:siemreap'] = { cards: [{ id: 'c1', type: 'project', title: 'Dorm', col: 'x1', created: '2026-11-02T03:00:00Z', tasks: [{ id: '1', done: true }, { id: '2' }] }, { id: 'c2', type: 'agenda', title: 'talk', col: 'x1' }] };
const get = (u, c) => call('getWorkScore', [u, '1234', c]);
ok('in beta: a ministry leader outside leadership is told so', (await get('dara')).err === 'beta');
mem.beta = { open: { workscore: { at: '', by: 'ada' } } };
const before = JSON.stringify(mem);
const o = await get('oli'); ok('Campus Leadership gets the whole campus', o.ok && o.scope === 'base' && !!o.all, o);
ok('thirteen weeks, this Monday first', o.weeks.length === 13 && o.weeks[0] === '2026-11-16' && o.weeks[12] === '2026-08-24', o.weeks);
const D = (x, d) => x.depts.find((y) => y.dept === d), ye = D(o, 'Youth Education'), M = (d, m) => d.mins.find((y) => y.min === m);
ok('tasks finished, in the week they were ticked', ye.t.fin[0] === 1 && ye.t.fin[1] === 2 && ye.t.fin.slice(2).every((n) => !n), ye.t);
ok('… still open, and late', ye.t.open === 2 && ye.t.late === 1, ye.t);
ok('… and how many were still going as each week ended', ye.t.run[0] === 2 && ye.t.run[1] === 2 && ye.t.run[2] === 1 && ye.t.run[3] === 0 && ye.t.made[1] === 3, ye.t);
ok('personal lists, the other campus, the starter project, requests: not counted', o.all.t.open === 3, o.all.t);
ok('projects and this quarter’s rocks run together', M(ye, 'Sports').p.open === 2 && M(ye, '').p.open === 1 && ye.p.open === 3, ye.p);
ok('… stuck = off track or stuck', ye.p.stuck === 1 && D(o, 'Community Service').p.stuck === 1);
ok('… how far along: tasks ticked, or the rock’s own %', M(ye, 'Sports').p.pct === 45, M(ye, 'Sports').p);
ok('last quarter’s unfinished rock ran until its quarter ended, and is not “finished”', M(ye, 'Sports').p.run[12] === 1 && M(ye, 'Sports').p.fin.reduce((a, b) => a + b) === 1, M(ye, 'Sports').p);
ok('next quarter’s rock has not started', M(ye, 'Sports').p.run[0] === 2);
const cl = D(o, 'Campus Leadership'); ok('leadership: its rock finished in its week, its board project half way', cl.p.fin[3] === 1 && cl.p.open === 1 && cl.p.pct === 50, cl.p);
const st = D(o, 'Skills Training'); ok('Technical’s own projects count once (the linked task isn’t counted again)', st.p.fin[1] === 1 && st.p.open === 1 && st.t.open === 0, st);
ok('the base is the departments added up', o.all.p.open === o.depts.reduce((n, d) => n + d.p.open, 0) && o.all.t.fin.every((n, i) => n === o.depts.reduce((a, d) => a + d.t.fin[i], 0)));
ok('counts only: no titles, no names, no ids', !/SECRET|nel|pj1|Dorm|Roof/.test(JSON.stringify(o)));
const d = await get('dara'); ok('a ministry’s leader: their department alone, no base total', d.ok && d.all === null && d.depts.length === 1 && d.depts[0].dept === 'Youth Education', d);
ok('someone who leads nothing, an applicant, a wrong PIN: no', !(await get('nel')).ok && !(await get('app')).ok && !(await call('getWorkScore', ['oli', '9999'])).ok);
ok('a director can’t open the other campus; an admin can', (await get('oli', 'poipet')).campus === 'siemreap' && (await get('ada', 'poipet')).campus === 'poipet' && (await get('ada', 'poipet')).all.t.open === 1);
ok('reading it writes nothing', Object.keys(JSON.parse(before)).filter((k) => !/loginT/.test(k)).every((k) => JSON.stringify(mem[k]) === JSON.stringify(JSON.parse(before)[k])));
/* a rock's own finishing day is kept from now on */
const s1 = await call('saveRock', ['oli', '1234', { id: 'r2', title: 'SECRET', status: 'done' }]); ok('finishing a rock stamps the day', s1.ok && /^2026-11-18/.test(mem.rocks.rocks.find((r) => r.id === 'r2').doneAt || ''), s1.err);
await call('saveRock', ['oli', '1234', { id: 'r2', title: 'SECRET', status: 'on', pct: 50 }]); ok('… and taking it back takes it off', !mem.rocks.rocks.find((r) => r.id === 'r2').doneAt);
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
