/* Saves that can't undo each other, and Admin → App problems (Dec 2026, Uriah: "start on the lost saves and error list").
   The real api.js against a store that is slow, interleaves, and can refuse a write unless the blob is still what was
   read (onlyIfMatch / onlyIfNew), as Netlify Blobs does: forty people answer the check-in, save goals, tick habits and
   log ministry numbers in the same moment — everyone told "saved" is in the store. Then the older stores (no such write;
   ETags that never match) still save, 'busy' writes nothing, and the problems list keeps no names. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
const TMP = tmpDir('safe-saves');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem = {}, tag = {}; let n = 0; export const __flags = { nap: 6, refuse: '' }, __writes = [];
const nap = () => new Promise(r => setTimeout(r, 1 + Math.random() * __flags.nap));
const put = (k, txt) => { mem[k] = txt; tag[k] = '"e' + (++n) + '"'; __writes.push(k); return { modified: true, etag: tag[k] }; };
export function getStore(){ return {
  get: async (k, o) => { await nap(); return k in mem ? ((o && o.type === 'json') ? JSON.parse(mem[k]) : mem[k]) : null; },
  getWithMetadata: async (k, o) => { await nap(); if (!(k in mem)) return null;
    if (o && o.etag && o.etag === tag[k]) return { data: null, etag: tag[k], metadata: {} };
    return { data: mem[k], etag: tag[k], metadata: {} }; },
  setJSON: async (k, v, o) => { const txt = JSON.stringify(v); await nap();
    if (__flags.refuse === k) { put(k, mem[k]); return { modified: false }; }   // someone else always gets in first
    if ((__flags.weird && o && o.onlyIfMatch)) return { modified: false };
    if (o && o.onlyIfNew && k in mem) return { modified: false };
    if (o && o.onlyIfMatch && o.onlyIfMatch !== tag[k]) return { modified: false };
    const w = put(k, txt);
    if (__flags.lost === k && o) { __flags.lost = ''; return { modified: false }; }
    return w; },
  delete: async (k) => { await nap(); delete mem[k]; delete tag[k]; },
  list: async () => ({ blobs: Object.keys(mem).map(k => ({ key: k })) })
};}
export const __mem = mem, __put = put;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const F = blobs.__flags, get = (k) => k in blobs.__mem ? JSON.parse(blobs.__mem[k]) : null, set = (k, v) => blobs.__put(k, JSON.stringify(v));
const call = async (fn, ...args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json());
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
let pass = 0, fail = 0;
const ok = (name, c, x) => { if (c) { pass++; console.log('ok   ' + name + (x !== undefined ? '  → ' + x : '')); } else { fail++; console.log('FAIL ' + name + (x !== undefined ? '  → ' + x : '')); } };
const N = 40, MINS = ['Cafe', 'LTN', 'Sry Noi', 'Outreach Teams'];
set('staff', Array.from({ length: N }, (_, i) => ({ id: 'st' + i, name: 'Person ' + i, username: 'u' + i, active: true, isAdmin: i === 0, campus: 'siemreap',
  dept: 'Community Service', ministry: MINS[i % 4], role: 'Staff', staffType: 'campus', surveyToken: i < 30 ? 'tok' + i : undefined, debt: i % 5 === 0,
  habits: [{ id: 'bible', mentorVisible: true }], pinSalt: 'st' + i, pinHash: H('1234', 'st' + i) })));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(new Date());
const everyone = (fn) => Promise.all(Array.from({ length: N }, (_, i) => fn('u' + i, i)));
/* the phone asks again when it is told 'busy' (run() in 01-core.js) */
const save = async (fn, ...a) => { let r; for (let i = 0; i < 4; i++) { r = await call(fn, ...a); if (r.err !== 'busy') return r; await new Promise(z => setTimeout(z, 200 + Math.random() * 600)); } return r; };
const answers = { lonely: 3, clarity: 7, growth: 8, porn: false, oneOnOne: true, exercise: true, quietTime: true, debt: false, sharedFaith: true, sabbath: true, langHours: 2 };

{
  const r = await everyone((u) => save('saveMyWeek', u, '1234', 20, answers));
  ok('forty check-ins at once: everyone is told it saved', r.every(x => x.ok), r.filter(x => !x.ok).length + ' not');
  const toks = get('staff').map(s => s.surveyToken);
  ok('… and every one of them is kept, one each', get('survey').length === N && new Set(get('survey').map(x => x.device)).size === N && get('survey').every(x => toks.includes(x.device)), get('survey').length);
  ok('… the debt answer reached each profile, and nobody else’s record changed', get('staff').every(s => s.debt === false) && get('staff').length === N);
  const g = await everyone((u, i) => save('saveGoals', u, '1234', 20, [{ text: 'Goal of ' + i, pct: 50 }]));
  ok('forty sets of goals at once are all kept', g.every(x => x.ok && x.goals.length === 1) && get('goals').length === N && get('goals').every(x => x.items[0].text === 'Goal of ' + x.staffId.slice(2)), get('goals').length);
  const h = await everyone((u) => save('saveDaily', u, '1234', today, { habits: { bible: true } }));
  ok('forty habit ticks at once are all kept', h.every(x => x.ok) && get('dailyLogs').filter(x => x.habits.bible).length === N, get('dailyLogs').length);
  const m = await everyone((u, i) => save('saveMyMinistry', u, '1234', 20, [{ metric: 'Test number ' + i, value: i + 1 }]));
  ok('forty weekly ministry numbers at once are all kept', m.every(x => x.ok) && get('entries').length === N && get('entries').every(e => e.value === Number(e.metric.slice(12)) + 1), get('entries').length);
  const k = await everyone((u, i) => save('saveMyKpiDay', u, '1234', today, [{ metric: 'Day number ' + i, mode: 'sum', value: 5 }]));
  ok('forty day counts at once: the days and the weeks made from them', k.every(x => x.ok) && get('kpiDaily').length === N && get('entries').length === 2 * N, get('kpiDaily').length + ' / ' + get('entries').length);
  const d = await Promise.all([...Array(10)].map((_, i) => save('deleteMyWeek', 'u' + i, '1234', 20)).concat([...Array(10)].map((_, i) => save('saveMyWeek', 'u' + (i + 10), '1234', 21, answers))));
  ok('taking ten back while ten others answer: both happen', d.every(x => x.ok) && get('survey').length === N && get('survey').filter(x => x.week === 21).length === 10, get('survey').length);
}
{
  const before = blobs.__mem.goals; F.refuse = 'goals';
  const r = await call('saveGoals', 'u1', '1234', 20, [{ text: 'Never lands', pct: 0 }]);
  F.refuse = '';
  ok('a save that can’t get in says so, and writes nothing', r.ok === false && blobs.__mem.goals === before, JSON.stringify(r));
  F.lost = 'goals';
  const l = await call('saveGoals', 'u2', '1234', 22, [{ text: 'Once', pct: 0 }]);
  ok('a write whose answer was lost isn’t made twice', l.ok && get('goals').filter(x => x.staffId === 'st2' && x.week === 22).length === 1);
}
{
  blobs.__mem.appErrors && delete blobs.__mem.appErrors;
  await call('reportProblem', 'u1', '1234', { msg: 'Cannot read properties of undefined (reading "x")', at: 'teams/01-core.js?v=abcdef123456:77', page: 'week' });
  await call('reportProblem', 'u1', '1234', { msg: 'Cannot read properties of undefined (reading "x")', at: 'teams/01-core.js?v=999999999999:77', page: 'week' });
  await call('reportProblem', 'u2', '1234', { msg: 'Cannot read properties of undefined (reading "x")', at: 'teams/01-core.js:77', page: 'week' });
  await call('reportProblem', 'u2', '1234', { msg: 'bad: sokha@example.com 012 345 678 gpc_' + 'a1'.repeat(24) + ' "' + 'my private words '.repeat(3) + '" សុខា', at: 'x.js:1' });
  const L = await call('adminProblems', 'u0', '1234');
  const a = L.rows.find(r => /Cannot read/.test(r.msg)), b = L.rows.find(r => /^bad/.test(r.msg)), raw = blobs.__mem.appErrors;
  ok('the same problem is one row, whatever version of the file: 3 times, 2 people', L.ok && L.rows.length === 2 && a.n === 3 && a.people === 2 && a.at === 'teams/01-core.js:77', a && (a.n + ' / ' + a.people + ' / ' + a.at));
  ok('an email, a phone number, a key, quoted words and Khmer are cut out', !/sokha|345|gpc_|private|សុខា/.test(b.msg), b.msg);
  ok('nothing kept says who', !/"st1"|"st2"|u1|Person/.test(raw) && !('who' in a));
  ok('only an admin reads it; a report needs a sign-in', (await call('adminProblems', 'u1', '1234')).err === 'not_authorized' && (await call('reportProblem', 'u1', '0000', { msg: 'x' })).ok === false);
  const f = await call('adminProblems', 'u0', '1234', 'fixed', a.key);
  ok('fixed takes one off', f.rows.length === 1 && f.rows[0].key === b.key);
  for (let i = 0; i < 90; i++) await call('reportProblem', 'u1', '1234', { msg: 'Problem ' + String.fromCharCode(97 + i % 26) + String.fromCharCode(97 + Math.floor(i / 26)), at: 'y.js' });
  ok('the list stays short', Object.keys(get('appErrors').rows).length === 80, Object.keys(get('appErrors').rows).length);
  ok('clear empties it', (await call('adminProblems', 'u0', '1234', 'clear')).rows.length === 0);
  const crash = await api.default({ method: 'POST', json: async () => ({ fn: 'saveGoals', args: [{ toString() { throw new Error('Boom inside'); } }, '1'] }), headers: new Map() }, {});
  ok('a crash on the server is listed with the call’s name', crash.status !== 500 || get('appErrors') && Object.values(get('appErrors').rows).some(r => r.kind === 'server' && r.at === 'saveGoals'), crash.status);
  F.refuse = 'dailyLogs'; await call('saveDaily', 'u4', '1234', today, { habits: {} }); F.refuse = '';
  ok('a save turned away is listed too', Object.values(get('appErrors').rows).some(r => r.kind === 'busy' && r.at === 'saveDaily'));
}
{ /* the lists that are read whole and put back whole (writeJSON): two at once keep both */
  const st = get('staff'); st.forEach((x, i) => { x.isAdmin = i < 2; x.mentorId = i % 2 ? '' : 'st' + (i + 1); x.mentorStatus = 'approved'; if (i >= 30) { x.dept = 'Campus Leadership'; x.ministry = 'Campus Director'; } }); set('staff', st);
  await everyone((u) => save('getGpTasks', u, '1234'));
  const d = get('gpTasks'); ok('forty people open GP Tasks for the first time together: an Inbox each', d.lists.filter(l => l.scope === 'personal').length === N, JSON.stringify(d.lists.reduce((m, l) => { const k = l.scope + (l.scope === 'personal' ? '' : l.dept + l.ministry); m[k] = (m[k] || 0) + 1; return m; }, {})));
  await save('getGpTasks', 'u0', '1234'); { const m = get('gpTasks').lists.filter(l => l.scope !== 'personal').map(l => l.dept + l.ministry); ok('… and one list a ministry once it is read again', new Set(m).size === m.length, m.length); }
  const again = await everyone((u) => save('getGpTasks', u, '1234')), inbox = (i) => again[i].lists.find(l => l.scope === 'personal' && l.ownerId === 'st' + i).id;
  const t = await everyone((u, i) => save('saveGpTask', u, '1234', { title: 'Task of ' + i, listId: inbox(i), rid: 'rid' + i }));
  ok('forty tasks at once are all kept', t.every(x => x.ok) && new Set(get('gpTasks').tasks.map(x => x.title)).size === N, get('gpTasks').tasks.length);
  const ids = get('gpTasks').tasks, mine = (i) => ids.find(x => x.title === 'Task of ' + i).id;
  const k = await everyone((u, i) => i % 3 === 0 ? save('deleteGpTask', u, '1234', mine(i)) : save('saveGpTask', u, '1234', i % 3 === 1 ? { id: mine(i), done: true } : { id: mine(i), notes: 'Note ' + i }));
  const after = get('gpTasks').tasks; ok('ticking, writing and deleting in the same moment: each does just what it said', k.every(x => x.ok) && after.length === N - 14 && after.every(x => { const i = Number(x.title.slice(8)); return i % 3 === 1 ? x.done : x.notes === 'Note ' + i; }), after.length);
  const c = await Promise.all(Array.from({ length: 20 }, (_, i) => save('hrSaveCandidate', 'u' + (i % 2), '1234', { name: 'New ' + i, type: 'volunteer', campus: 'siemreap' })));
  ok('twenty new candidates at once', c.every(x => x.ok) && get('candidates').length === 20, get('candidates').length);
  const one = get('candidates')[0].id, n = await Promise.all(Array.from({ length: 12 }, (_, i) => i % 2 ? save('hrCandidateNote', 'u0', '1234', one, 'Note ' + i) : save('hrCandidateCall', 'u1', '1234', one, { date: today, with: 'Her', text: 'Call ' + i })));
  const who = get('candidates').find(x => x.id === one); ok('six notes and six calls on ONE person at once: all twelve are on their record', n.every(x => x.ok) && who.calls.length === 6 && who.log.filter(x => x.kind === 'note' && /^Note/.test(x.text)).length === 6, who.calls.length + ' / ' + who.log.length);
  const b = await Promise.all(Array.from({ length: 10 }, (_, i) => save('saveLeadCard', 'u' + (30 + i), '1234', { title: 'Agenda ' + i, type: 'agenda' })));
  ok('ten agenda items on the leadership board at once', b.every(x => x.ok) && get('leadBoard:siemreap').cards.length === 10, get('leadBoard:siemreap').cards.length);
  const o = await everyone((u, i) => i % 2 ? { ok: true } : save('requestOneOnOne', u, '1234', 'st' + (i + 1), 'Please')); ok('twenty 1-on-1s asked for at once', o.every(x => x.ok) && get('oneOnOnes').length === 20, JSON.stringify(o.find(x => !x.ok)) + ' ' + (get('oneOnOnes') || []).length);
  F.refuse = 'gpTasks'; const tb = get('gpTasks').tasks.length, z = await call('saveGpTask', 'u5', '1234', { title: 'Never', listId: inbox(5) }); F.refuse = ''; ok('one that can’t get in says so, not a crash, and writes nothing', z.err === 'busy' && get('gpTasks').tasks.length === tb, JSON.stringify(z));
}
{ /* last: this server then stops trying the checked write for good */
  F.weird = true; set('goals', []);
  const w = await everyone((u, i) => save('saveGoals', u, '1234', 23, [{ text: 'Turn of ' + i, pct: 0 }]).then(r => r.ok ? r : save('saveGoals', u, '1234', 23, [{ text: 'Turn of ' + i, pct: 0 }])));
  ok('a store whose ETags never match: they take turns, and everyone told "saved" is kept', w.filter(x => x.ok).length === get('goals').length && get('goals').length >= N - 4, w.filter(x => x.ok).length + ' told, ' + get('goals').length + ' kept');
  ok('… and no lock is left behind', !Object.keys(blobs.__mem).some(k => k.startsWith('saveLock:')), Object.keys(blobs.__mem).filter(k => /Lock/.test(k)).join());
}
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
