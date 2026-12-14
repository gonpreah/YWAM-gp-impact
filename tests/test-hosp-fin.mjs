/* Hospitality's finances (Skills Training › Hospitality), against the real api.js — and its tab on the page.

   Who may open it (Hospitality's people, the office, admins; nobody else, never an applicant); a month at a time:
   expenses with receipt ticks, guest-nights from SR Hospitality's bookings (not staff or lasting stays), cash and ABA
   advances from the finance tool's Hospitality fund with spends logged, counting in the month bought once settled.
   No budget. Every name here is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('hospfin');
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
  st({ id: 'st_h', name: 'Hana Host', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality' }),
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

const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10), M = today.slice(0, 7);
const prevM = (() => { const d = new Date(M + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); })();
const H = ['hana', '1234'], F = ['fay', '1234'], L = ['lee', '1234'];
const save = (who, op, x, m) => call('hospFinSave', [...who, m || M, op, x || {}]);
const add = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

console.log('=== who may open it ===');
let r = await call('getHospFin', [...H, '']);
ok('Hospitality opens it, on this month', r && r.ok && r.month === M && r.can.hosp === true, JSON.stringify(r && r.month));
ok('no budget in it', r && !('budget' in r) && !('rec' in r && 'budget' in r.rec));
ok('the Finances office opens it', (await call('getHospFin', [...F, ''])).ok === true);
ok('Campus Leadership opens it', (await call('getHospFin', [...L, ''])).ok === true);
ok('someone in another ministry can’t', (await call('getHospFin', ['cora', '1234', ''])).err === 'not_authorized');
ok('an applicant can’t', (await call('getHospFin', ['appl', '1234', ''])).ok !== true);
ok('a month still to come is refused', (await save(H, 'exp', { amt: 5 }, '2099-01')).err === 'bad_month');

console.log('=== expenses ===');
r = await save(H, 'exp', { cat: 'clean', amt: 38.5, memo: 'Bleach and sponges', rec: false });
ok('an expense is logged in this month', r.ok && r.rec.exp.length === 1 && r.rec.exp[0].cat === 'clean' && r.rec.exp[0].rec === false && r.rec.exp[0].date.slice(0, 7) === M);
ok('a bad amount is refused', (await save(H, 'exp', { amt: 0 })).err === 'bad_amount');
const e1 = r.rec.exp[0].id;
r = await save(H, 'tick', { id: e1, on: true });
ok('its receipt can be ticked', r.rec.exp[0].rec === true);
r = await save(F, 'exp', { cat: 'welcome', amt: 52, memo: 'Drinking water' });
ok('the office can log one too', r.ok && r.rec.exp.length === 2);
const hm = r.hist.filter(x => x.month === M)[0];
ok('the month’s total and where it went', hm.spent === 90.5 && hm.cats.clean === 38.5 && hm.cats.welcome === 52);
r = await save(H, 'exp', { cat: 'repair', amt: 20, date: prevM + '-15' }, prevM);
ok('last month can be filled in', r.ok && r.month === prevM && r.rec.exp[0].date === prevM + '-15');
r = await save(H, 'expDel', { id: e1 });
ok('an expense can be deleted', r.rec.exp.length === 1);

console.log('=== guest-nights from the bookings ===');
const first = M + '-01';
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [
  { id: 'b1', category: 'team', name: 'Team A', from: first, to: add(first, 3), count: 10, bedIds: [] },
  { id: 'b2', category: 'guest', name: 'G', from: add(first, -2), to: add(first, 2), count: 2, bedIds: [] },
  { id: 'b3', category: 'staff', name: 'S', from: first, to: add(first, 5), count: 4, bedIds: [] },
  { id: 'b4', category: 'student', name: 'Stu', from: add(first, -30), permanent: true, count: 6, bedIds: [] } ] };
r = await call('getHospFin', [...H, '']);
ok('team and guest nights count, staff and lasting stays don’t', r.nights.teams === 30 && r.nights.guests === 4 && r.nights.students === 0 && r.nights.total === 34, JSON.stringify(r.nights));

console.log('=== advances from the finance tool (fund Hospitality) ===');
mem['fin2:siemreap'] = { rev: 1, state: { advances: [
  { id: 'ha1', kind: 'cash', who: 'Hana Host', date: today, fund: 'adm|Hospitality', amt: 100, memo: 'Market', settled: null },
  { id: 'hb1', kind: 'aba', to: 'Hospitality joint ABA', who: 'Hana Host', date: today, fund: 'adm|Hospitality', amt: 250, settled: null },
  { id: 'ka1', who: 'Cora', date: today, fund: 'adm|Kitchen', amt: 80, settled: null } ] } };
r = await call('getHospFin', [...H, '']);
ok('only the Hospitality fund’s advances, cash and ABA', r.advances.length === 2 && r.advances.some(a => a.kind === 'aba' && a.to === 'Hospitality joint ABA') && r.advances.some(a => a.kind === 'cash'));
ok('another fund’s advance can’t be logged against', (await save(H, 'advSpend', { advanceId: 'ka1', amt: 5 })).err === 'not_found');
r = await save(H, 'advSpend', { advanceId: 'hb1', cat: 'linen', amt: 120, memo: 'Bedsheets', rec: false });
const hb = r.advances.filter(a => a.id === 'hb1')[0];
ok('a spend is logged on the ABA advance', hb.spent === 120 && hb.spends[0].cat === 'linen');
r = await save(H, 'advSpendRec', { advanceId: 'hb1', id: hb.spends[0].id, on: true });
ok('its receipt can be ticked', r.advances.filter(a => a.id === 'hb1')[0].spends[0].rec === true);
{ const sid = r.advances.filter(a => a.id === 'hb1')[0].spends[0].id;
  r = await save(H, 'advSpend', { advanceId: 'hb1', id: sid, cat: 'linen', amt: 300, memo: 'Bedsheets and towels' });
  const e = r.advances.filter(a => a.id === 'hb1')[0];
  ok('a spend can be changed, and may go over the advance', e.spends.length === 1 && e.spent === 300 && e.spends[0].memo === 'Bedsheets and towels');
  r = await save(H, 'advSpend', { advanceId: 'hb1', id: sid, cat: 'linen', amt: 120, memo: 'Bedsheets' }); }
const before = r.hist.filter(x => x.month === M)[0].spent;
ok('an open advance isn’t in the month’s spending yet', r.fromAdv.length === 0);
mem['fin2:siemreap'].state.advances[1].settled = { date: today, spent: 120, returned: 130 };
r = await call('getHospFin', [...H, '']);
ok('settled in the finance tool: its spends count in their month', r.fromAdv.length === 1 && Math.abs(r.hist.filter(x => x.month === M)[0].spent - before - 120) < 0.011);
ok('a settled advance takes no more spends', (await save(H, 'advSpend', { advanceId: 'hb1', amt: 3 })).err === 'settled');
mem['fin2:siemreap'].state.advances[1].settled = null;
r = await call('getHospFin', [...H, '']);
ok('unsettled again, nothing was copied', r.fromAdv.length === 0 && r.advances.filter(a => a.id === 'hb1')[0].spends.length === 1);
r = await save(H, 'advSpendDel', { advanceId: 'hb1', id: r.advances.filter(a => a.id === 'hb1')[0].spends[0].id });
ok('a spend can be deleted while it’s open', r.advances.filter(a => a.id === 'hb1')[0].spends.length === 0);
ok('nothing of it reaches the public getData', !JSON.stringify(await call('getData', ['', ''])).includes('Bleach'));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
