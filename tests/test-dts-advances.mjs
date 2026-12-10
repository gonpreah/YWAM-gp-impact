/* GPDTS → Finances → Advances, against the real api.js (Dec 2026). The Finance office's advances to the DTS team
   (fin2:<campus>.state.advances, fund 'min|DTS') ride on dtsBoard as finAdvances, with the spends the team logged;
   dtsAdvSpendsSave keeps the whole list (cleaned, ids made, a line only if the school's budget has it), refuses an
   unknown advance, another ministry's, a settled one, bad amounts, no memo or a bad category, and only the DTS team
   may write; once the office settles the advance (through fin2Save, or seen on the next dtsBoard) each spend becomes
   one lecture expense, exactly once. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('dts-advances');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
  list: async ()=>({ blobs: Object.keys(mem).map(k=>({ key:k })) }),
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ active: true, campus: 'siemreap', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  withPin({ id: 'st_dts', name: 'Dee Teesse', username: 'dee', dept: 'Leadership Development', ministry: 'GPDTS' }),
  withPin({ id: 'st_fin', name: 'Fin Office', username: 'fin', dept: 'Skills Training', ministry: 'Finances', leads: ['Skills Training|Finances'] }),
  withPin({ id: 'st_cafe', name: 'Cal Fay', username: 'cal', dept: 'Community Service', ministry: 'Cafe' }),
];
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return { status: res.status, body: await res.json().catch(() => null) };
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const pnp = (ms) => new Date(ms + 7 * 3600 * 1000).toISOString().slice(0, 10);
const TODAY = pnp(Date.now()), Y = Number(TODAY.slice(0, 4));
mem['dtsDb:siemreap'] = { schools: [{ id: 'sc1', year: Y, name: 'January DTS', from: Y + '-01-12', to: Y + '-12-31' }], events: [], resp: [], resources: [], teams: [] };
mem['dtsFin:siemreap'] = { entries: [], budgets: { sc1: { students: 10, staff: 2, income: [], lines: [{ id: 'bl_snack', group: 'students', code: '', name: 'Lecture snacks', each: 20, per: 'student', count: 0 }] } } };
mem['fin2:siemreap'] = { rev: 3, state: { advances: [
  { id: 'v1', at: 1, who: 'Sinin', date: TODAY, fund: 'min|DTS', bank: 'acct|cash', amt: 500, budgeted: '', memo: 'Week 2', settled: null },
  { id: 'v2', at: 2, who: 'Someone', date: TODAY, fund: 'min|Cafe', bank: 'acct|cash', amt: 90, budgeted: '', memo: 'Cafe beans', settled: null }] } };

const DEE = ['dee', '1234'];
let r = (await call('dtsBoard', DEE)).body;
ok('dtsBoard carries the DTS advances only (fund min|DTS)', r.ok && r.finAdvances.length === 1 && r.finAdvances[0].id === 'v1' && r.finAdvances[0].amt === 500 && r.finAdvances[0].who === 'Sinin' && r.finAdvances[0].dts === null, JSON.stringify(r.finAdvances));
const spends = [
  { date: TODAY, amount: 120.456, memo: ' Snacks ', lineId: 'bl_snack', category: 'food', hasReceipt: true },
  { id: 'mine', date: TODAY, amount: 80, memo: 'Copies', lineId: 'nope', category: 'supplies', hasReceipt: false }];
r = (await call('dtsAdvSpendsSave', [...DEE, 'v1', { schoolId: 'sc1', spends }])).body;
const sp = r.ok && r.advances[0].dts.spends;
ok('saved: amounts to cents, memo trimmed, an id made, a line only if the budget has it', r.ok && sp.length === 2 && sp[0].amount === 120.46 && sp[0].memo === 'Snacks' && sp[0].id && sp[1].id === 'mine' && sp[0].lineId === 'bl_snack' && sp[1].lineId === '' && sp[1].hasReceipt === false && r.advances[0].dts.schoolId === 'sc1', JSON.stringify(sp));
ok('nothing is an expense yet', mem['dtsFin:siemreap'].entries.length === 0);
for (const [name, args, err] of [
  ['an unknown advance', ['nope', { schoolId: 'sc1', spends: [] }], 'not_found'],
  ['another ministry’s advance', ['v2', { schoolId: 'sc1', spends: [] }], 'not_found'],
  ['no amount', ['v1', { schoolId: 'sc1', spends: [{ date: TODAY, amount: 0, memo: 'x', category: 'food' }] }], 'bad_amount'],
  ['no memo', ['v1', { schoolId: 'sc1', spends: [{ date: TODAY, amount: 5, memo: '  ', category: 'food' }] }], 'no_memo'],
  ['a bad category', ['v1', { schoolId: 'sc1', spends: [{ date: TODAY, amount: 5, memo: 'x', category: 'yachts' }] }], 'bad_category'],
  ['an unknown school', ['v1', { schoolId: 'scX', spends: [] }], 'no_school']]) {
  const x = (await call('dtsAdvSpendsSave', [...DEE, ...args])).body;
  ok('refused: ' + name, x.ok === false && x.err === err, JSON.stringify(x));
}
const cafe = (await call('dtsAdvSpendsSave', ['cal', '1234', 'v1', { schoolId: 'sc1', spends: [] }])).body;
ok('someone outside the DTS team can’t write', cafe.ok === false);
ok('the bad tries changed nothing', mem['dtsFin:siemreap'].advSpends.v1.spends.length === 2);

/* the office settles it on its page: fin2Save turns the spends into expenses */
const st = JSON.parse(JSON.stringify(mem['fin2:siemreap'].state));
st.advances[0].settled = { date: TODAY, spent: 200.46, returned: 299.54, type: '', bank: 'acct|cash', note: '', at: 3 };
const fs2 = (await call('fin2Save', ['fin', '1234', 'siemreap', st, 3])).body;
const ent = mem['dtsFin:siemreap'].entries;
ok('settling it (fin2Save) makes one lecture expense per spend', fs2.ok && ent.length === 2 && ent.every(e => e.phase === 'lecture' && e.kind === 'expense' && e.schoolId === 'sc1' && e.advanceId === 'v1' && e.toOffice === true && e.whoName === 'Sinin'), JSON.stringify(ent));
ok('… with its amount, line, category and receipt', ent[0].amount === 120.46 && ent[0].lineId === 'bl_snack' && ent[0].category === 'food' && ent[0].hasReceipt === true && ent[1].hasReceipt === false);
ok('… each spend keeps its expense id, the advance is converted', mem['dtsFin:siemreap'].advSpends.v1.converted === true && mem['dtsFin:siemreap'].advSpends.v1.spends.every(e => ent.some(x => x.id === e.expenseId)));
r = (await call('dtsBoard', DEE)).body;
ok('the board opens again: still two expenses, nothing twice', mem['dtsFin:siemreap'].entries.length === 2 && r.fin.length === 2 && r.finAdvances[0].settled.spent === 200.46);
const locked = (await call('dtsAdvSpendsSave', [...DEE, 'v1', { schoolId: 'sc1', spends: [] }])).body;
ok('a settled advance’s spends are locked', locked.ok === false && locked.err === 'settled');

/* settled seen on the board only (an older office save): converted on the next dtsBoard */
mem['fin2:siemreap'].state.advances.push({ id: 'v3', who: 'Sinin', date: TODAY, fund: 'min|DTS', amt: 50, memo: '', settled: null });
await call('dtsAdvSpendsSave', [...DEE, 'v3', { schoolId: 'sc1', spends: [{ date: TODAY, amount: 50, memo: 'Tuk-tuk', category: 'transport', hasReceipt: true }] }]);
mem['fin2:siemreap'].state.advances[2].settled = { date: TODAY, spent: 50, returned: 0 };
await call('dtsBoard', DEE);
ok('a settlement first seen by dtsBoard converts there', mem['dtsFin:siemreap'].entries.length === 3 && mem['dtsFin:siemreap'].entries[2].memo === 'Tuk-tuk');
const before = JSON.stringify(mem['dtsFin:siemreap']);
await call('dtsBoard', DEE);
ok('and an ordinary open writes nothing', JSON.stringify(mem['dtsFin:siemreap']) === before);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
