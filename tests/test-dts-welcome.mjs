/* GPDTS's Welcome Day project (api.js runDtsWelcome): put in once, seen by the GPDTS team, nobody else's page changed. Made-up names. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
import fs from 'node:fs'; import crypto from 'node:crypto';
pinNodeClock('2026-12-31T15:00:00+07:00');
const TMP = tmpDir('dtswelcome'); fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `const mem={};
export function getStore(){ return { get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null, setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete: async (k)=>{ delete mem[k]; } }; }
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const { __mem: mem } = await import(TMP + '/node_modules/@netlify/blobs/index.js'), api = await import(TMP + '/api.js');
const call = async (fn, args) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).text());
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + JSON.stringify(x).slice(0, 600) : '')); } };
const mk = (id, o) => Object.assign({ active: true, id, name: id, username: id, pinSalt: id, pinHash: H('1234', id), campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', staffType: 'campus' }, o);
mem.staff = [mk('ana'), mk('bo'), mk('cafe', { dept: 'Community Service', ministry: 'Cafe' }), mk('pp', { campus: 'poipet', ministry: 'DTS' })];
mem.beta = { open: { projects: { at: 'x' }, gptodo: { at: 'x' } } };   // as on the live app since 29 Dec 2026
mem.projects = { projects: [{ id: 'old', campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS', owner: 'ana', title: 'Ours', status: 'todo', by: 'ana', at: 'x' }], issues: [] };
const r = await api.runDtsWelcome(); ok('it is put in', r.ok && r.tasks === 3, r);
for (const u of ['ana', 'bo']) {
  const p = await call('getProjects', [u, '1234']), g = await call('getGpTasks', [u, '1234']);
  ok(u + ' on the GPDTS team sees the project, beside their own', p.ok && p.projects.some((x) => x.id === 'pj_dts_welcome_2027') && p.projects.some((x) => x.id === 'old'), p.err || p);
  ok(u + ' sees Banner, Books and Welcome Day with their steps', JSON.stringify(g.tasks.filter((t) => t.projId === 'pj_dts_welcome_2027').map((t) => [t.title, t.due, t.subs.length])) === JSON.stringify([['Banner', '2027-01-02', 4], ['Books', '2027-01-01', 4], ['Welcome Day', '2027-01-03', 6]]), g.err || g.tasks);
}
for (const u of ['cafe', 'pp']) { const g = await call('getGpTasks', [u, '1234']); ok(u + ' elsewhere is not sent it', g.ok && !g.tasks.some((t) => t.projId === 'pj_dts_welcome_2027'), g.err); }
const s = await call('saveGpTask', ['bo', '1234', { id: 'tk_dts_welcome_2027_1', assignees: ['ana'], done: true }]);
ok('anyone on the team can give out and tick a task', s.ok && mem.gpTasks.tasks[0].done && mem.gpTasks.tasks[0].assignees[0] === 'ana', s);
mem.gpTasks.tasks = mem.gpTasks.tasks.slice(1); const again = await api.runDtsWelcome();
ok('put in once: what was deleted stays deleted', again.already && mem.gpTasks.tasks.length === 2 && mem.projects.projects.length === 2);
delete mem['once:dtsWelcome']; mem.projects.projects = []; pinNodeClock('2027-01-05T09:00:00+07:00');
ok('never after the day itself', (await api.runDtsWelcome()).already && !mem.projects.projects.length);
ok('the hourly run asks for it', /runDtsWelcome\(\)/.test(fs.readFileSync(REPO + '/netlify/functions/reminders.js', 'utf8')));
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
