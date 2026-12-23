/* The Scorecard that counts itself, on the server: Finances' two numbers from the finance tool, visas renewed, and last year's weeks in January. Every name and figure is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2027-01-06T10:00:00+07:00');   // week 2 of 2027: last year's weeks must still be there

const TMP = tmpDir('scorecard-live');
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
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Skills Training', ministry: 'Admin', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id) }, o);
mem.staff = [mk({ id: 'adm', name: 'Ada Min', isAdmin: true }), mk({ id: 'wes', name: 'Wes Tern', ministry: 'Finances' })];
const call = async (fn, ...args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json());
const get = (min, m, w) => { const r = (mem.entries || []).filter((x) => x.campus === 'siemreap' && x.ministry === min && x.metric === m && x.week === w && x.year === 2027)[0]; return r ? Number(r.value) : null; };

/* Finances: how old the last reconciliation is and what is still out, never an amount */
mem['fin2:siemreap'] = { rev: 1, state: { bal: [{ date: '2026-12-20', rec: '2026-12-20', cash: 911 }, { date: '2027-01-04', rec: '', cash: 5 }],
  advances: [{ id: 'a', date: '2026-12-10', amt: 777, settled: { date: '2027-01-05' } }, { id: 'b', date: '2027-01-02', amt: 333 }, { id: 'c', date: '2026-11-01', amt: 1, settled: { date: '2026-11-20' } }] } };
mem.entries = [{ campus: 'siemreap', dept: 'Skills Training', ministry: 'Admin', metric: 'Requests Handled', week: 50, year: 2026, value: 4, by: 'tool:st' },
  { campus: 'siemreap', dept: 'Skills Training', ministry: 'Admin', metric: 'Requests Handled', week: 20, year: 2026, value: 9, by: 'tool:st' }];
await api.runDtsSync();
ok('days since the books were last reconciled, as each week ended', get('Finances', 'Days Since Reconciled', 1) === 14 && get('Finances', 'Days Since Reconciled', 2) === 17, [get('Finances', 'Days Since Reconciled', 1), get('Finances', 'Days Since Reconciled', 2)]);
ok('advances still open: two at the end of week 1, one now', get('Finances', 'Advances Still Open', 1) === 2 && get('Finances', 'Advances Still Open', 2) === 1, [get('Finances', 'Advances Still Open', 1), get('Finances', 'Advances Still Open', 2)]);
ok('never an amount', !mem.entries.some((r) => r.ministry === 'Finances' && [911, 777, 333].includes(Number(r.value))));

/* a visa moved to a later end is one renewed; typing in the first date is not */
await call('aoStaffSet', 'adm', '1234', 'siemreap', 'wes', { visa: '2027-02-01', permit: '2027-03-01' });
ok('writing down the dates we have counts nothing', get('Admin', 'Visas Processed', 2) === null, get('Admin', 'Visas Processed', 2));
await call('aoStaffSet', 'adm', '1234', 'siemreap', 'wes', { visa: '2028-02-01', permit: '2027-03-01' });
ok('a visa renewed counts one', get('Admin', 'Visas Processed', 2) === 1, get('Admin', 'Visas Processed', 2));
await call('aoStaffSet', 'adm', '1234', 'siemreap', 'wes', { visa: '2028-02-01', permit: '2027-03-01', note: 'x' });
ok('saving again does not count it twice', get('Admin', 'Visas Processed', 2) === 1);

/* early in a year the ministry's answer brings the end of the last one, apart, so nothing adds up across years */
const d = await call('getMyMinistry', 'adm', '1234'), M = d;
ok('January: last year’s last weeks come apart from this year’s', M.last && M.last['Requests Handled'] && M.last['Requests Handled']['50'] === 4 && !M.last['Requests Handled']['20'] && !((M.entries || {})['Requests Handled'] || {})['50'], [M.last, M.entries]);
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
