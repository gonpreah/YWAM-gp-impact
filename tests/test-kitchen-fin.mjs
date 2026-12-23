/* Kitchen Finance (Skills Training › Culinary), against the real api.js.

   Who may open it (the kitchen — Culinary's people, its leader, admins; the office — Campus Leadership, the Finances
   office, admins; nobody else, never an applicant); the week's people set the budget (breakfast $0.50, lunch and dinner
   $1 a person, breakfast and lunch Monday–Friday, dinner Monday–Saturday) and a new week starts from last week's people;
   the grocery bill; the cash advance from given to checked, with the office's steps the office's alone; other expenses;
   foreigner food listed but never counted. Every name here is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('kitchenfin');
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
const monday = (n) => { const d = new Date(Date.now() + 7 * 3600000); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 7 * n); return d.toISOString().slice(0, 10); };
const M0 = monday(0), MP = monday(-1);
const C = ['cora', '1234'], L = ['lee', '1234'], F = ['fay', '1234'];
const save = (who, op, x, wk) => call('kitchenFinSave', [...who, wk || M0, op, x || {}]);

console.log('=== who may open it ===');
let r = await call('getKitchenFin', [...C, '']);
ok('the kitchen opens this week', r.ok && r.week === M0 && r.thisWeek === M0 && r.can.kitchen && !r.can.office, JSON.stringify(r.can));
ok('the rates and the days each meal is cooked come with it', r.rates.b === 0.5 && r.rates.l === 1 && r.days.b.length === 5 && r.days.d.length === 6);
ok('Campus Leadership is the office', (await call('getKitchenFin', [...L, ''])).can.office === true);
ok('the Finances office is the office', (await call('getKitchenFin', [...F, ''])).can.office === true);
ok('anyone else is refused', (await call('getKitchenFin', ['oli', '1234', ''])).err === 'not_authorized');
ok('an applicant gets nothing', (await call('getKitchenFin', ['appl', '1234', ''])).ok === false);
ok('a wrong PIN gets nothing', (await call('getKitchenFin', ['cora', '0000', ''])).ok === false);

console.log('=== the budget comes from the people ===');
r = await save(C, 'heads', { b: 60, l: 60, d: 60 });
ok('60 at every meal: 5 × 60 × $0.50 + 5 × 60 × $1 + 6 × 60 × $1 = $810', r.ok && r.totals.budget === 810, r.totals && r.totals.budget);
const byDay = Array.from({ length: 7 }, () => ({ b: 60, l: 60, d: 60 })); byDay[5].d = 0; byDay[6] = { b: 99, l: 99, d: 99 };
r = await save(C, 'heads', { b: 60, l: 60, d: 60, byDay });
ok('day by day: no Saturday dinner takes $60 off; the weekend’s other meals never count', r.totals.budget === 750, r.totals.budget);
ok('people can’t be negative or silly', (await save(C, 'heads', { b: -5, l: 'x', d: 99999 })).rec.heads.b === 0);
await save(C, 'heads', { b: 50, l: 60, d: 55 }, MP);
r = await call('getKitchenFin', [...C, monday(1)]);
ok('a new week starts from the last week with people', r.rec.heads.b === 0 && !r.rec.headsSaved, JSON.stringify(r.rec.heads));
await save(C, 'heads', { b: 60, l: 60, d: 60 });

console.log('=== the grocery bill ===');
r = await save(C, 'bill', { vendor: 'Example Grocer', amt: 498.2 });
const B1 = r.rec.bills[0];
ok('a bill is logged (no "paid" state), its invoice in hand by default, and counts as spending', r.ok && B1.vendor === 'Example Grocer' && B1.paid === undefined && B1.inv === true && r.totals.spent === 498.2);
r = await save(C, 'tick', { list: 'bills', id: B1.id, on: false });
ok('the invoice box can be unticked and ticked again', r.rec.bills[0].inv === false && (await save(C, 'tick', { list: 'bills', id: B1.id, on: true })).rec.bills[0].inv === true);
ok('a tick on a list that isn’t one is refused', (await save(C, 'tick', { list: 'nope', id: B1.id, on: true })).err === 'bad_op');
ok('a bill needs an amount', (await save(C, 'bill', { amt: 0 })).err === 'bad_amount');
ok('the kitchen can’t mark it paid', (await save(C, 'billPaid', { id: B1.id, paid: true })).err === 'not_authorized');
ok('the office marks it paid', (await save(F, 'billPaid', { id: B1.id, paid: true })).rec.bills[0].paid === true);

console.log('=== the cash advance ===');
ok('nothing to spend from before an advance', (await save(C, 'advItem', { amt: 5, cat: 'food' })).err === 'no_advance');
ok('the kitchen can’t give itself an advance', (await save(C, 'advGive', { amt: 100 })).err === 'not_authorized');
r = await save(L, 'advGive', { amt: 100 });
ok('the office gives $100', r.rec.adv.amt === 100 && r.rec.adv.status === 'out' && r.rec.adv.givenByName === 'Lee Leader');
r = await save(C, 'advItem', { amt: 21, cat: 'water', memo: 'Drinking water' });
r = await save(C, 'advItem', { amt: 10, cat: 'nonsense', memo: 'Lemongrass', rec: false });
ok('each expense has its type (an unknown one is Other) and its receipt', r.rec.adv.items.length === 2 && r.rec.adv.items[1].cat === 'other' && r.rec.adv.items[1].rec === false && r.totals.cash === 31);
ok('the office can’t record the kitchen’s spending', (await save(F, 'advItem', { amt: 1 })).err === 'not_authorized');
r = await save(C, 'advHand', { back: 60 });
ok('handing in: the cash back is kept and the advance waits to be checked', r.rec.adv.status === 'handed' && r.rec.adv.back === 60);
ok('nothing more can be added once handed in', (await save(C, 'advItem', { amt: 5 })).err === 'adv_done');
ok('the kitchen can’t check its own advance', (await save(C, 'advClose', {})).err === 'not_authorized');
r = await save(L, 'advReopen', {});
ok('the office can send it back', r.rec.adv.status === 'out' && r.rec.adv.back === null);
await save(C, 'advHand', { back: 69 });
r = await save(L, 'advClose', {});
ok('then check it', r.rec.adv.status === 'closed' && r.rec.adv.checkedByName === 'Lee Leader');

console.log('=== other expenses and foreigner food ===');
r = await save(C, 'other', { amt: 12.5, cat: 'transport', memo: 'Delivery', where: 'Paid by the office' });
ok('an other expense counts against the budget', r.rec.other[0].where === 'Paid by the office' && r.totals.spent === 498.2 + 31 + 12.5, r.totals.spent);
r = await save(C, 'ff', { amt: 20, memo: 'Cheese' });
ok('foreigner food needs who bought it', r.err === 'no_who');
r = await save(C, 'ff', { amt: 20, memo: 'Cheese', who: 'Anna' });
ok('foreigner food is listed but never counted', r.rec.ff.length === 1 && r.totals.ff === 20 && r.totals.spent === 498.2 + 31 + 12.5);
r = await save(C, 'dish', { text: 'Tacos' });
ok('the dish is kept', r.rec.dish === 'Tacos');
r = await save(C, 'ffDel', { id: r.rec.ff[0].id });
ok('and an expense can be deleted', r.rec.ff.length === 0);

console.log('=== advances from the finance tool (fund Kitchen) ===');
const TODAY = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
mem['fin2:siemreap'] = { rev: 1, state: { advances: [
  { id: 'ka1', who: 'Cora Cook', date: TODAY, fund: 'adm|Kitchen', amt: 100, memo: 'Market', settled: null },
  { id: 'da1', who: 'Dee', date: TODAY, fund: 'min|DTS', amt: 400, settled: null } ] } };
r = await call('getKitchenFin', [...C, '']);
ok('only the Kitchen fund’s advances reach the kitchen', r.advances.length === 1 && r.advances[0].id === 'ka1' && r.advances[0].spent === 0);
ok('a cash advance says so', r.advances[0].kind === 'cash' && r.advances[0].to === '');
mem['fin2:siemreap'].state.advances.push({ id: 'kb1', kind: 'aba', to: 'Kitchen joint ABA', who: 'Cora Cook', date: TODAY, fund: 'adm|Kitchen', amt: 250, settled: null });
r = await call('getKitchenFin', [...C, '']);
const kb = r.advances.filter(x => x.id === 'kb1')[0];
ok('an ABA advance comes through with its joint ABA', kb && kb.kind === 'aba' && kb.to === 'Kitchen joint ABA');
ok('spends can be logged on an ABA advance too', (await save(C, 'advSpend', { advanceId: 'kb1', amt: 12, cat: 'food' }, r.week)).ok === true);
mem['fin2:siemreap'].state.advances = mem['fin2:siemreap'].state.advances.filter(x => x.id !== 'kb1'); delete mem['kitchenFin:siemreap'].advSpends.kb1;
r = await call('getKitchenFin', [...C, '']);
ok('another fund’s advance can’t be logged against', (await save(C, 'advSpend', { advanceId: 'da1', amt: 5 }, r.week)).err === 'not_found');
ok('the office doesn’t log the kitchen’s spends', (await save(F, 'advSpend', { advanceId: 'ka1', amt: 5 }, r.week)).err === 'not_authorized');
r = await save(C, 'advSpend', { advanceId: 'ka1', amt: 18.5, cat: 'gas', memo: 'Gas bottle', rec: false }, r.week);
ok('a spend is logged on it', r.advances[0].spent === 18.5 && r.advances[0].spends[0].cat === 'gas' && r.advances[0].spends[0].rec === false);
const sp1 = r.advances[0].spends[0].id, spentBefore = r.totals.spent;
ok('an open advance isn’t spending in the week yet', r.fromAdv.length === 0);
r = await save(C, 'advSpendRec', { advanceId: 'ka1', id: sp1, on: true }, r.week);
ok('its receipt can be ticked', r.advances[0].spends[0].rec === true);
ok('a spend needs an amount', (await save(C, 'advSpend', { advanceId: 'ka1', amt: 0 }, r.week)).err === 'bad_amount');
r = await save(C, 'advSpend', { advanceId: 'ka1', id: sp1, amt: 20, cat: 'food', memo: 'Gas bottle (fixed)' }, r.week);
ok('a spend can be changed in place', r.advances[0].spends.length === 1 && r.advances[0].spends[0].amt === 20 && r.advances[0].spends[0].cat === 'food' && r.advances[0].spends[0].memo === 'Gas bottle (fixed)');
ok('changing one that isn’t there says so', (await save(C, 'advSpend', { advanceId: 'ka1', id: 'nope', amt: 5 }, r.week)).err === 'not_found');
r = await save(C, 'advSpend', { advanceId: 'ka1', amt: 95, cat: 'food', memo: 'Market, own money too' }, r.week);
ok('spends may take the advance over what was given', r.advances[0].spent === 115);
r = await save(C, 'advSpendDel', { advanceId: 'ka1', id: r.advances[0].spends[1].id }, r.week);
r = await save(C, 'advSpend', { advanceId: 'ka1', id: sp1, amt: 18.5, cat: 'gas', memo: 'Gas bottle' }, r.week);
ok('and back to how it was', r.advances[0].spends.length === 1 && r.advances[0].spent === 18.5);
mem['fin2:siemreap'].state.advances[0].settled = { date: TODAY, spent: 18.5, returned: 81.5 };
r = await call('getKitchenFin', [...C, '']);
ok('settled in the finance tool: its spends count in their week', r.fromAdv.length === 1 && Math.abs(r.totals.spent - spentBefore - 18.5) < 0.011 && r.advances[0].settled.returned === 81.5);
ok('and the week’s history has it, by kind', r.hist.some(h => h.week === r.week && h.cats.gas === 18.5));
ok('a settled advance can’t change', (await save(C, 'advSpendDel', { advanceId: 'ka1', id: sp1 }, r.week)).err === 'settled');
mem['fin2:siemreap'].state.advances[0].settled = null;
r = await call('getKitchenFin', [...C, '']);
ok('unsettled again, it goes back to open — nothing was copied', r.fromAdv.length === 0 && r.advances[0].spends.length === 1);
r = await save(C, 'advSpendDel', { advanceId: 'ka1', id: sp1 }, r.week);
ok('a spend can be deleted while it’s open', r.advances[0].spends.length === 0);
delete mem['fin2:siemreap'];

console.log('=== cook’s pay and the include-in-budget ticks ===');
r = await call('getKitchenFin', [...C, M0]);
const daysIn = (iso) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7), 0)).getUTCDate();
let expect = 0; for (let i = 0; i < 7; i++) { const d = new Date(M0 + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + i); expect += 180 / daysIn(d.toISOString().slice(0, 10)); }
ok('the cook’s $180 a month is spread day by day over the week', Math.abs(r.cook.total - Math.round(expect * 100) / 100) < 0.011 && r.cook.parts.reduce((t, p) => t + p.days, 0) === 7, r.cook.total);
ok('both ticks are off to start with, so neither counts', r.inc.cook === false && r.inc.ff === false && r.totals.spent === 498.2 + 31 + 12.5);
await save(C, 'ff', { amt: 20, memo: 'Cheese', who: 'Anna' });
r = await save(C, 'inc', { cook: true });
ok('ticking cook’s pay counts it', r.inc.cook === true && Math.abs(r.totals.spent - (498.2 + 31 + 12.5 + r.cook.total)) < 0.011, r.totals.spent);
r = await save(F, 'inc', { ff: true });
ok('ticking foreigner food counts it too (the office may change it as well)', r.inc.ff === true && r.inc.cook === true && Math.abs(r.totals.spent - (498.2 + 31 + 12.5 + r.cook.total + 20)) < 0.011);
r = await call('getKitchenFin', [...C, MP]);
ok('the ticks are one setting for every week', r.inc.cook === true && r.inc.ff === true);

console.log('=== campuses and weeks ===');
ok('Poipet’s kitchen has its own book', (await call('getKitchenFin', ['poi', '1234', M0])).rec.bills.length === 0);
ok('more than a week ahead is refused', (await save(C, 'heads', { b: 1 }, monday(2))).err === 'bad_week');
ok('an unknown change is refused', (await save(C, 'explode', {})).err === 'bad_op');

console.log('=== who is on campus, to help decide how many to cook for ===');
{
  const day = (n) => { const d = new Date(M0 + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  mem.trips = (mem.trips || []).concat([{ id: 'tz', staffId: 'st_o', status: 'approved', from: day(1), to: day(2), reason: 'private words' }]);
  mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [{ id: 'b1', category: 'team', name: 'Team Test', from: day(0), to: day(3), count: 12, bedIds: [] }, { id: 'b2', category: 'staff', name: 'Lee', from: day(0), permanent: true, count: 1, bedIds: [] }, { id: 'b3', category: 'speaker', name: 'Sue', from: day(4), to: day(5), count: 1, bedIds: [] }] };
  const h = (await call('getKitchenFin', [...C, M0])).here, base = h && h[0].staff;
  ok('six days, staff away left out of their days', h && h.length === 6 && h[1].staff === base - 1 && h[2].staff === base - 1 && h[3].staff === base, JSON.stringify(h));
  ok('a team eats until the day it leaves; a speaker is a guest; a staff bed isn’t counted twice', h && h[3].team === 12 && h[4].team === 0 && h[4].guest === 1 && h[0].guest === 0);
  ok('counts only — no names, no reasons', !/Team Test|private|Lee/.test(JSON.stringify(h)));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
