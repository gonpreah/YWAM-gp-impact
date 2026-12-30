/* The first rock for everyone on staff (Dec 2026, Uriah): made once by learnStart, what they have already done made ticked, nothing ticking
   itself afterwards; the Projects-board steps left out for someone without that page; never for an applicant. Every name is made up. */
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-23T10:00:00+07:00');
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
const TMP = tmpDir('learnall');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', ['const mem={};', 'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,', '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },', '};}', 'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, created: '2026-01-05T03:00:00Z' }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'new', name: 'Nel New', username: 'new' }),
  mk({ id: 'old', name: 'Ola Old', username: 'old', campus: 'poipet', dashLayout: { apps: [] }, libRead: { 'atomic-habits': '2026-11-01' }, lib: { quiz: { 'atomic-habits': { best: 3, of: 3 } } },
    personality: { type: 'INTJ' }, gstrengths: { top: ['a'] }, wenergy: { top: ['dream'] }, photo: 'data:image/jpeg;base64,AA', phone: '012', birthday: '1990-01-01', support: { partners: [{ id: 'p', name: 'A' }] } }),
  mk({ id: 'app', name: 'Ann Applicant', username: 'app', kind: 'applicant', applicant: { type: 'staff' } })
];
mem.goals = [{ staffId: 'old', week: 50, year: 2026, items: [{ text: 'a', pct: 0 }, { text: 'b', pct: 0 }] }];
mem.dailyLogs = [{ staffId: 'old', date: '2026-12-01', habits: { bible: true } }];
mem.survey = [{ token: 'tok_old', week: 50, year: 2026 }];
mem.oneOnOnes = [{ id: 'o1', menteeId: 'old', mentorId: 'new', status: 'held' }];
mem.trips = [{ id: 't1', staffId: 'old', from: '2026-11-01', to: '2026-11-02' }];
mem.jobPlans = [{ staffId: 'old', year: 2027, q: {} }];
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); } };
const call = async (fn, who, ...a) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args: [who, '1234', ...a] }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
const mine = (id) => mem.gpTasks.tasks.filter((t) => t.learn && t.by === id);

let b = await call('getMyBoot', 'new');
ok('the boot says the rock is not made, and writes nothing', b.learn && b.learn.made === false && !mem.rocks);
const r = await call('learnStart', 'new', { lang: 'en', min: 'Sports' });
ok('made for someone new', r.ok && r.made === true && r.pre === 0, r.err);
ok('no Projects page for them: 27 tasks, none of the board steps, no issues', mine('new').length === 27 && !mine('new').some((t) => ['move', 'think', 'issue', 'project', 'rock'].includes(t.learn)) && !(mem.projects && (mem.projects.issues || []).length), mine('new').length);
ok('none ticked', mine('new').every((t) => !t.done));
ok('its rock and a weekly goal', mem.rocks.rocks.some((x) => x.id === 'rk_learn_new' && x.learn) && mem.goals.some((g) => g.staffId === 'new'));
ok('the answer carries the tasks and the glance', r.gpt && r.gpt.ok && r.learn && r.learn.made && r.learn.of === 27);
const again = await call('learnStart', 'new', { lang: 'en' });
ok('asking again makes nothing twice', again.ok && again.made === false && mine('new').length === 27 && mem.rocks.rocks.filter((x) => x.id === 'rk_learn_new').length === 1);
b = await call('getMyBoot', 'new'); ok('the boot then says made', b.learn && b.learn.made === true && b.learn.of === 27 && b.learn.n === 0);

const o = await call('learnStart', 'old', { lang: 'km', min: 'កីឡា' });
const done = mine('old').filter((t) => t.done).map((t) => t.learn).sort();
ok('what they had already done is ticked', ['book', 'check', 'goals', 'habit', 'home', 'leave', 'meet', 'money', 'plan', 'prof', 'quiz', 'tests'].every((k) => done.includes(k)), done);
ok('what they had not done is not', !done.includes('bible') && !done.includes('task') && !done.includes('qr') && !done.includes('invite'), done);
ok('it says how many', o.pre >= 12 && o.learn.n === done.length, [o.pre, o.learn]);
ok('the rock is as far along as its tasks', (mem.rocks.rocks.find((x) => x.id === 'rk_learn_old') || {}).taskDone === done.length);
ok('in Khmer for a Khmer reader, on their own campus', /[\u1780-\u17ff]/.test(mine('old')[0].title) && mem.rocks.rocks.find((x) => x.id === 'rk_learn_old').campus === 'poipet');
mem.dailyLogs.push({ staffId: 'new', date: '2026-12-23', habits: { bible: true } });
await call('learnStart', 'new', {}); await call('getMyBoot', 'new');
ok('nothing ticks itself afterwards', mine('new').every((t) => !t.done));
const t1 = mine('new')[0]; const tk = await call('saveGpTask', 'new', { id: t1.id, done: true });
ok('they tick it themselves, and the rock follows', tk.ok && mem.rocks.rocks.find((x) => x.id === 'rk_learn_new').taskDone === 1, tk.err);
ok('an applicant gets none', (await call('learnStart', 'app', {})).ok === false && !mine('app').length);

/* ---- the guide of ten is open to everyone: the 32-task rocks go, once (30 Dec 2026, Andrew) ---- */
{
  mem.projects = mem.projects || { projects: [], issues: [] };
  mem.projects.issues = (mem.projects.issues || []).concat([{ id: 'is1', campus: 'siemreap', dept: '_me', ministry: '', owner: 'new', title: 'What slows us down?', status: 'open', by: 'new', at: 'x', learn: true }, { id: 'is2', campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', owner: 'new', title: 'Given to my team', status: 'open', by: 'new', at: 'x', updated: 'y', learn: true }]);
  const L = mem.gpTasks.lists.find((l) => l.learn && l.ownerId === 'new'); mem.gpTasks.tasks.push({ id: 'own1', listId: L.id, title: 'My own', by: 'new', assignees: [], status: 'open', created: 'x' });
  let g = await api.runLearnGone(); ok('nothing goes while the guide is not open to everyone', g.waiting && mine('old').length > 0);
  mem.beta = { open: { guide: { at: 'x', by: 'a' } } }; const goalsBefore = JSON.stringify(mem.goals.filter((r) => Number(r.week) === 50));
  g = await api.runLearnGone(); ok('open: the rocks and every one of their tasks are gone', g.ok && g.rocks === 2 && !mine('old').length && !mine('new').length && !mem.rocks.rocks.some((r) => r.learn), g);
  ok('… their untouched questions too; one given to a team stays', !mem.projects.issues.some((i) => i.id === 'is1') && mem.projects.issues.some((i) => i.id === 'is2'));
  ok('… and their place in this week’s top 3; older weeks are left', !mem.goals.some((r) => Number(r.week) !== 50 && (r.items || []).some((i) => /rk_learn_/.test(i.ref || ''))) && JSON.stringify(mem.goals.filter((r) => Number(r.week) === 50)) === goalsBefore);
  ok('a list with a task of their own in it stays; an empty one goes', mem.gpTasks.lists.some((l) => l.id === L.id) && mem.gpTasks.tasks.some((t) => t.id === 'own1') && !mem.gpTasks.lists.some((l) => l.learn && l.ownerId === 'old'));
  ok('a copy of it all is kept', mem.learnGone.rocks.length === 2 && mem.learnGone.tasks.length > 40);
  ok('it happens once', (await api.runLearnGone()).already === true);
  const again2 = await call('learnStart', 'new', { lang: 'en' }); b = await call('getMyBoot', 'new'); ok('nobody is given the rock again: the boot counts the ten steps', !mine('new').length && again2.ok && b.learn.made === true && b.learn.of === 10, b.learn);
}
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
