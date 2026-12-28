/* Every school counts its students from the portal (Dec 2026, Uriah: "only pull numbers that the app gets as a byproduct").
   Against the real api.js: Siem Reap's DBS, BCS and SMS and Poipet's DTS and DBS get enrolled, graduated and the next
   school's applied / contacted from their applications — tagged 'tool:pipe', never over a typed number, gone when nothing
   holds them — and the page's autoMetricsFor names the same. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-16T10:00:00+07:00');   // well inside a year: these fixtures are 'yesterday' and 'last week', which on 28 December are another week year

const TMP = tmpDir('schoolpipe');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
}
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(new Date());
const dayAgo = (n) => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
const iso = (n) => dayAgo(n) + 'T05:00:00.000Z';
const stage = (s, n) => ({ at: iso(n), by: 'x', kind: 'stage', text: s });
mem.staff = [];
mem.candidates = [
  { id: 'c1', type: 'student', school: 'dbs', campus: 'siemreap', name: 'Here Now', country: 'Cambodia', stage: 'arrived', log: [stage('arrived', 1)], created: iso(30) },
  { id: 'c2', type: 'student', school: 'dbs', campus: 'siemreap', name: 'Finished', country: 'Norway', stage: 'arrived', log: [stage('arrived', 3)], archived: { at: dayAgo(1), reason: 'School finished' }, created: iso(30) },
  { id: 'c3', type: 'student', school: 'dbs', campus: 'siemreap', name: 'Cancelled', country: 'Norway', stage: 'arrived', log: [stage('arrived', 3)], archived: { at: dayAgo(1), outcome: 'cancelled' }, created: iso(30) },
  { id: 'c4', type: 'student', school: 'dbs', campus: 'siemreap', name: 'Applied', country: 'Cambodia', stage: 'applied', portal: { submittedAt: iso(0) }, calls: [{ date: dayAgo(0) }], created: iso(0) },
  { id: 'c5', type: 'student', school: 'sms', campus: 'siemreap', name: 'Sms One', country: 'Cambodia', stage: 'applied', portal: { submittedAt: iso(0) }, created: iso(0) },
  { id: 'c6', type: 'student', school: 'dts', campus: 'poipet', name: 'Poipet Dts', country: 'Cambodia', stage: 'arrived', log: [stage('arrived', 0)], created: iso(5) },
  { id: 'c7', type: 'student', school: 'dts', campus: 'siemreap', name: 'Gpdts Person', country: 'Cambodia', stage: 'arrived', log: [stage('arrived', 0)], created: iso(5) }
];
await api.runDtsSync();
const E = () => mem.entries || [];
const val = (campus, min, metric) => E().filter((r) => r.campus === campus && r.ministry === min && r.metric === metric).reduce((a, r) => Math.max(a, Number(r.value) || 0), 0);
const sum = (campus, min, metric) => E().filter((r) => r.campus === campus && r.ministry === min && r.metric === metric).reduce((a, r) => a + (Number(r.value) || 0), 0);
/* this week's level — early in a week, last week's row still has the two who have since left (they were here then) */
const nowLevel = (campus, min, metric) => { const rs = E().filter((r) => r.campus === campus && r.ministry === min && r.metric === metric).sort((a, b) => (b.year - a.year) || (b.week - a.week)); return rs.length ? Number(rs[0].value) : 0; };
ok('DBS: one here now (the finished and the cancelled are not)', nowLevel('siemreap', 'DBS', 'Students Enrolled') === 1, E().filter((r) => r.ministry === 'DBS'));
ok('DBS: one graduated — archived when the school finished, not the cancelled one', sum('siemreap', 'DBS', 'Students Graduated') === 1);
ok('DBS: applications count by where they are from (the local one sent in and the local one who arrived; the Norwegians are international)', sum('siemreap', 'DBS', 'Local Students Applied (Next School)') === 2 && sum('siemreap', 'DBS', 'Intl Students Applied (Next School)') === 2, E().filter((r) => /Applied/.test(r.metric)));
ok('DBS: the first contact counts', sum('siemreap', 'DBS', 'Local Students Contacted (Next School)') === 1);
ok('every row is the tool\'s', E().filter((r) => r.ministry === 'DBS').every((r) => r.by === 'tool:pipe'));
ok('SMS keeps no next-school numbers', !E().some((r) => r.ministry === 'SMS' && /Next School/.test(r.metric)));
ok('Poipet\'s DTS counts its student', val('poipet', 'DTS', 'Students Enrolled') === 1);
ok('Siem Reap\'s GPDTS is left to its own tool', !E().some((r) => r.ministry === 'GPDTS' && r.by === 'tool:pipe'));
// a typed number stays
const wk = E().find((r) => r.ministry === 'DBS' && r.metric === 'Students Enrolled' && Number(r.value) === 1);
wk.by = 'st_someone'; wk.value = 9;
await api.runDtsSync();
ok('a number typed by hand is never overwritten', E().some((r) => r.ministry === 'DBS' && r.metric === 'Students Enrolled' && r.by === 'st_someone' && Number(r.value) === 9));
// nothing behind it any more → the tool's rows go
mem.candidates = mem.candidates.filter((c) => c.school !== 'sms');
await api.runDtsSync();
ok('a row with nothing behind it any more is taken away', !E().some((r) => r.ministry === 'SMS' && r.by === 'tool:pipe'));

// the page names the same numbers, so the Scorecard stops asking for them
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(REPO + '/public/taxonomy.js', 'utf8') + ';this.autoMetricsFor=autoMetricsFor;', ctx);
const src = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
const pipeAll = JSON.parse(src.match(/const PIPE_ALL = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
ok('Siem Reap DBS: the page leaves the counted numbers out', JSON.stringify(ctx.autoMetricsFor('siemreap', 'Leadership Development', 'DBS')) === JSON.stringify(pipeAll));
ok('Poipet DBS too; Poipet DTS counts through its GPDTS tool', ctx.autoMetricsFor('poipet', 'Leadership Development', 'DBS').length === 6 && ctx.autoMetricsFor('poipet', 'Leadership Development', 'DTS').length === 11);
ok('SMS: only enrolled and graduated', JSON.stringify(ctx.autoMetricsFor('siemreap', 'Leadership Development', 'SMS')) === '["Students Enrolled","Students Graduated"]');
ok('SOMD counts from HR\'s 90-day plans (api.js SOMD_AUTO)', JSON.stringify(ctx.autoMetricsFor('siemreap', 'Leadership Development', 'SOMD')) === '["Students Enrolled","Students Graduated"]');
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
