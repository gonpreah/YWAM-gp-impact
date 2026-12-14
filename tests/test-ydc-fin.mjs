/* YDC's finances (Youth Education › YDC), against the real api.js.

   Who may open it (YDC's people, the office; nobody else, never an applicant); the term's number of students; fees
   collected (students, months covered, where it went — no names); expenses paid by the base with receipt ticks;
   transfers to the base (storing funds, rent for a term); the rent setting; cash and ABA advances on the finance tool's
   YDC fund with spends logged. Every name here is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('ydcfin');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
fs.copyFileSync(REPO + '/netlify/functions/api.js', TMP + '/api.js');
fs.writeFileSync(TMP + '/team-seed.js', 'export default [];');
for (const f of ['portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js'])
  fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const st = (o) => ({ role: '', active: true, campus: 'siemreap', staffType: 'campus', ...o });
mem.staff = [
  st({ id: 'st_y', name: 'Yen Teacher', username: 'yen', dept: 'Youth Education', ministry: 'YDC' }),
  st({ id: 'st_c', name: 'Cora Cook', username: 'cora', dept: 'Skills Training', ministry: 'Culinary' }),
  st({ id: 'st_l', name: 'Lee Leader', username: 'lee', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  st({ id: 'st_f', name: 'Fay Finance', username: 'fay', dept: 'Skills Training', ministry: 'Finances' }),
  st({ id: 'st_o', name: 'Oli Other', username: 'oli', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_p', name: 'Poi Cook', username: 'poi', campus: 'poipet', dept: 'Skills Training', ministry: 'Culinary' }),
  st({ id: 'st_app', name: 'App Licant', username: 'appl', dept: '', ministry: '', kind: 'applicant', applicant: { type: 'staff', school: '', candidateId: 'c1' } }),
].map(s => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) }));

async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}

const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const Y = ['yen', '1234'], F = ['fay', '1234'], L = ['lee', '1234'];
const save = (who, op, x) => call('ydcFinSave', [...who, op, x || {}]);
const q = today.slice(0, 4) + '-Q' + (Math.floor((Number(today.slice(5, 7)) - 1) / 3) + 1);

console.log('=== who may open it ===');
let r = await call('getYdcFin', Y);
ok('YDC opens it', r && r.ok === true && r.can.ydc === true && Array.isArray(r.income), JSON.stringify(r && r.err));
ok('no budget in it', r && !('budget' in r));
ok('the Finances office opens it', (await call('getYdcFin', F)).ok === true);
ok('Campus Leadership opens it', (await call('getYdcFin', L)).ok === true);
ok('someone in another ministry can’t', (await call('getYdcFin', ['cora', '1234'])).err === 'not_authorized');
ok('an applicant can’t', (await call('getYdcFin', ['appl', '1234'])).ok !== true);
ok('an unknown change is refused', (await save(Y, 'nope', {})).err === 'bad_op');

console.log('=== students and fees ===');
r = await save(Y, 'students', { q: q, n: 85 });
ok('the term’s students are kept', r.ok && r.students[q] === 85);
ok('a bad term is refused', (await save(Y, 'students', { q: '1999-Q9', n: 3 })).err === 'bad_quarter');
r = await save(Y, 'inc', { m: today.slice(0, 7), n: 30, months: 3, amt: 1080, into: 'aba', date: today });
ok('fees for the whole quarter are logged', r.ok && r.income.length === 1 && r.income[0].months === 3 && r.income[0].n === 30 && r.income[0].into === 'aba');
r = await save(Y, 'inc', { n: 6, months: 7, amt: 144, into: 'cash' });
ok('months out of range fall back to one; cash kept', r.income[1].months === 1 && r.income[1].into === 'cash');
ok('no students is refused', (await save(Y, 'inc', { n: 0, amt: 5 })).err === 'bad_number');
ok('no amount is refused', (await save(Y, 'inc', { n: 3, amt: 0 })).err === 'bad_amount');
ok('no names are kept on a payment', !('name' in r.income[0]) && !('names' in r.income[0]));
r = await save(Y, 'incDel', { id: r.income[1].id });
ok('a payment can be deleted', r.income.length === 1);
ok('deleting with no id removes nothing', (await save(Y, 'incDel', { id: '' })).err === 'not_found');

console.log('=== other income ===');
r = await save(Y, 'oinc', { from: 'Gift from a church', amt: 250, into: 'base', note: 'Christmas' });
ok('other income is logged with where it came from', r.ok && r.other.length === 1 && r.other[0].from === 'Gift from a church' && r.other[0].amt === 250 && r.other[0].into === 'base');
ok('no source is refused', (await save(Y, 'oinc', { from: '  ', amt: 5 })).err === 'no_from');
ok('no amount is refused (other income)', (await save(Y, 'oinc', { from: 'Gift', amt: 0 })).err === 'bad_amount');
r = await save(Y, 'oinc', { from: 'Bake sale', amt: 20, into: 'nowhere' });
ok('an unknown fund falls back to the YDC ABA', r.other[1].into === 'aba');
r = await save(Y, 'oincDel', { id: r.other[1].id });
ok('other income can be deleted', r.other.length === 1);
ok('deleting other income with no id removes nothing', (await save(Y, 'oincDel', { id: '' })).err === 'not_found');

console.log('=== expenses (paid by the base) ===');
r = await save(Y, 'exp', { cat: 'books', amt: 180, memo: 'Level 1 books', rec: false });
ok('an expense is logged', r.ok && r.exp.length === 1 && r.exp[0].cat === 'books' && r.exp[0].rec === false);
r = await save(Y, 'exp', { cat: 'nonsense', amt: 4 });
ok('an unknown category is Other', r.exp[1].cat === 'other');
r = await save(Y, 'tick', { id: r.exp[0].id, on: true });
ok('a receipt can be ticked', r.exp[0].rec === true);
r = await save(F, 'expDel', { id: r.exp[1].id });
ok('the office can delete one', r.exp.length === 1);

console.log('=== transfers and rent ===');
r = await save(Y, 'rent', { per: 100, rooms: 2, days: 5 });
ok('the rent is set', r.rent.per === 100 && r.rent.rooms === 2 && r.rent.days === 5);
ok('days past seven are refused', (await save(Y, 'rent', { per: 100, rooms: 2, days: 9 })).err === 'bad_number');
r = await save(Y, 'sent', { kind: 'store', from: 'aba', amt: 500 });
ok('storing funds at the base is logged', r.sent.length === 1 && r.sent[0].kind === 'store' && r.sent[0].for === '');
ok('storing from the base itself is refused', (await save(Y, 'sent', { kind: 'store', from: 'base', amt: 5 })).err === 'bad_from');
r = await save(Y, 'sent', { kind: 'rent', from: 'base', amt: 600, for: q });
ok('rent for the term can come from the base', r.sent.length === 2 && r.sent[1].kind === 'rent' && r.sent[1].for === q && r.sent[1].from === 'base');
r = await save(Y, 'sentDel', { id: r.sent[1].id });
ok('a transfer can be deleted', r.sent.length === 1);

console.log('=== advances from the finance tool (fund YDC) ===');
mem['fin2:siemreap'] = { rev: 1, state: { advances: [
  { id: 'ya1', kind: 'cash', who: 'Yen Teacher', date: today, fund: 'min|YDC', amt: 100, memo: 'Christmas party', settled: null },
  { id: 'ka1', who: 'Cora', date: today, fund: 'adm|Kitchen', amt: 80, settled: null } ] } };
r = await call('getYdcFin', Y);
ok('only the YDC fund’s advances', r.advances.length === 1 && r.advances[0].id === 'ya1');
ok('another fund’s advance can’t be logged against', (await save(Y, 'advSpend', { advanceId: 'ka1', amt: 5 })).err === 'not_found');
r = await save(Y, 'advSpend', { advanceId: 'ya1', cat: 'snacks', amt: 42, memo: 'Drinks' });
ok('a spend is logged on it', r.advances[0].spent === 42 && r.advances[0].spends[0].cat === 'snacks');
ok('an open advance isn’t in the expenses yet', r.fromAdv.length === 0);
{ const sid = r.advances[0].spends[0].id;
  r = await save(Y, 'advSpend', { advanceId: 'ya1', id: sid, cat: 'books', amt: 45, memo: 'Drinks and cups', rec: false });
  const e = r.advances[0].spends;
  ok('a spend can be changed — still one, new amount, kind and words', e.length === 1 && e[0].amt === 45 && e[0].cat === 'books' && e[0].memo === 'Drinks and cups' && e[0].rec === false);
  ok('changing a spend that isn’t there says so', (await save(Y, 'advSpend', { advanceId: 'ya1', id: 'nope', amt: 5 })).err === 'not_found');
  r = await save(Y, 'advSpend', { advanceId: 'ya1', cat: 'snacks', amt: 70, memo: 'Own money too' });
  ok('spends may go over the advance (own money, the exchange rate)', r.ok !== false && r.advances[0].spent === 115);
  r = await save(Y, 'advSpendDel', { advanceId: 'ya1', id: r.advances[0].spends[1].id });
  ok('a spend can be deleted', r.advances[0].spends.length === 1);
  r = await save(Y, 'advSpend', { advanceId: 'ya1', id: sid, cat: 'snacks', amt: 42, memo: 'Drinks' }); }
mem['fin2:siemreap'].state.advances[0].settled = { date: today, spent: 42, returned: 58 };
r = await call('getYdcFin', Y);
ok('settled: its spends show as expenses', r.fromAdv.length === 1 && r.fromAdv[0].fromAdv === 'ya1');
ok('a settled advance takes no more spends', (await save(Y, 'advSpend', { advanceId: 'ya1', amt: 3 })).err === 'settled');
ok('nothing of it reaches the public getData', !JSON.stringify(await call('getData', ['', ''])).includes('Level 1 books'));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
