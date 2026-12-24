/* The kitchen's day on the server (api.js "The kitchen's day"): today's meals and who cooks read from the other tools, the week's menu, the
   dish book, copying a week, showing it to staff, the list to buy, the kitchen checks, new dishes counted once, and who may do what.
   Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-16T10:00:00+07:00');   // a Wednesday
import fs from 'node:fs';
import crypto from 'node:crypto';
process.env.GP_SEED_DATA = 'off';
const TMP = tmpDir('cu-home');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={}; let writes=0;
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ writes++; __w.push(k); mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem, __w=[];
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js'])
  fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem, W0 = blobs.__w;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const W = (s) => ({ active: true, campus: 'siemreap', dept: 'Skills Training', ministry: 'Culinary', username: s.id, ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [W({ id: 'kim', name: 'Kim Cook' }), W({ id: 'sok', name: 'Sok Pan' }), W({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' }), W({ id: 'lea', name: 'Lea Lead', dept: 'Campus Leadership', ministry: 'Community Service' }),
  W({ id: 'poi', name: 'Poi Pet', campus: 'poipet' }), W({ id: 'app', name: 'App Li', kind: 'applicant', applicant: { type: 'student', candidateId: 'c1' } })];
const WK = '2026-12-13', TODAY = '2026-12-16';
mem['ops:siemreap'] = { dishes: [{ id: 'di1', name: 'Fish amok', date: '2026-11-04', note: '' }, { id: 'di2', name: 'fish Amok ', date: '2026-11-20' }, { id: 'di3', name: 'Lok lak', date: '2026-12-01' }] };
mem['kitchenFin:siemreap'] = { weeks: { '2026-12-07': { heads: { b: 20, l: 45, d: 50, byDay: null } }, '2026-12-14': { heads: { b: 22, l: 48, d: 52, byDay: null } } } };
mem['duty:siemreap'] = { kitchen: { extras: [], weeks: { [WK]: { layout: 'grid', published: true, title: 'Cooking schedule', days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri'],
  rows: [{ id: 'bf', label: 'Breakfast 7:30', km: 'អាហារ-ព្រឹក', time: 'Cooking 6:00', off: ['sun'] }, { id: 'lu', label: 'Lunch 12:30', km: '', time: 'Cooking 11:00', off: ['sun'] }, { id: 'pr', label: 'Pray – Announcements', km: '', time: '', off: [], span: true }, { id: 'ld', label: 'Lunch dishes · Sweep-mop', km: '', time: '', off: [] }, { id: 'di', label: 'Dinner 6:30', km: '', time: 'Cooking 5:00', off: [] }],
  cells: { 'lu|wed': ['Kim Cook', 'Dara Sok'], 'ld|wed': ['Team One'], 'pr|all': ['Hana'], 'di|sun': ['Sok Pan'] } } } } };
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const raw = async (fn, ...a) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args: a }), headers: new Map() }, {})).text());
const get = (u) => raw('cuhGet', u, '1234'), save = (u, op, x) => raw('cuhSave', u, '1234', op, x);
const D = (n) => d.book.find((x) => x.name === n), doc = () => mem['kitchen:siemreap'];

let d = await get('kim');
ok('opening the page writes nothing', !W0.some((k) => !/^loginTry:/.test(k)), W0);
ok('the dishes written down before are the start of the book, each once', d.ok && d.book.map((x) => x.name).join() === 'Fish amok,Lok lak' && D('Lok lak').last === '2026-12-01', d.book);
ok('today: how many eat, from Kitchen Finance', d.around.heads[TODAY].l === 48 && d.around.heads[WK].d === 50, d.around.heads);
ok('… who cooks and who washes up, from the published schedule', d.around.duty[TODAY].l.cook.join() === 'Kim Cook,Dara Sok' && d.around.duty[TODAY].l.wash.join() === 'Team One' && d.around.duty[TODAY].l.start === '11:00' && d.around.duty[WK].d.at === '18:30' && !JSON.stringify(d.around.duty).includes('Hana'), d.around.duty[TODAY]);
ok('… and who is on campus, as counts', d.around.here[TODAY].staff === 4 && d.around.sched[WK] === 'published' && d.around.sched['2026-12-20'] === 'none', d.around.here[TODAY]);
ok('Christmas week is marked: no cooking', !!d.off['2026-12-25'] && !d.off[TODAY]);
/* the menu */
d = await save('kim', 'meal', { date: TODAY, meal: 'l', ids: ['di1'] }); ok('a dish we know goes on a meal', d.menu[TODAY].l.join() === 'di1' && d.book.find((x) => x.id === 'di1').last === TODAY, d.menu);
ok('a save answers without the slow part', !d.around);
d = await save('kim', 'meal', { date: TODAY, meal: 'l', ids: ['di1'], add: { id: 'dsabcdef12', name: ' Steamed  rice ' } }); ok('one written in joins it, and the book', d.menu[TODAY].l.join() === 'di1,dsabcdef12' && D('Steamed rice') && !D('Steamed rice').isNew, d.menu);
d = await save('sok', 'meal', { date: TODAY, meal: 'd', ids: [], add: { name: 'STEAMED rice' } }); ok('the same name is the same dish', d.menu[TODAY].d.join() === 'dsabcdef12' && d.book.length === 3);
d = await save('kim', 'meal', { date: '2026-12-18', meal: 'd', ids: [], add: { name: 'Mango curry', isNew: true } });
ok('a new dish counts only once its day has come', !(await raw('opsGet', 'kim', '1234', 'Skills Training', 'Culinary', 2026)).dishes.some((x) => x.name === 'Mango curry'));
d = await save('kim', 'meal', { date: '2026-12-15', meal: 'd', ids: [], add: { name: 'Pumpkin soup', isNew: true } });
const yr = async () => (await raw('opsGet', 'kim', '1234', 'Skills Training', 'Culinary', 2026)).dishes.filter((x) => x.name === 'Pumpkin soup');
ok('… then it is in the year’s new dishes', (await yr()).length === 1 && (await yr())[0].date === '2026-12-15' && (await yr())[0].fromMenu);
const met = () => (mem.entries || []).filter((r) => r.metric === 'New Meals Tried').reduce((s, r) => s + r.value, 0);
ok('… and on the Scorecard by itself (3 typed, 1 from the menu)', met() === 4, met());
await raw('opsSave', 'kim', '1234', 'Skills Training', 'Culinary', 'dish', { name: 'Pumpkin soup', date: '2026-12-15' }, 2026);
ok('… never twice when someone also typed it', (await yr()).length === 1 && !(await yr())[0].fromMenu && met() === 4, met());
ok('an odd day, meal or dish is refused', (await save('kim', 'meal', { date: '2026-12-99', meal: 'l', ids: [] })).err === 'bad_date' && (await save('kim', 'meal', { date: '2026-11-01', meal: 'l', ids: [] })).err === 'bad_date' && (await save('kim', 'meal', { date: '2027-06-01', meal: 'l', ids: [] })).err === 'bad_date' &&
  (await save('kim', 'meal', { date: TODAY, meal: '__proto__', ids: [] })).err === 'bad_meal' && (await save('kim', 'meal', { date: TODAY, meal: 'l', ids: ['nope'] })).err === 'not_found' && (await save('kim', 'constructor', {})).err === 'bad_op' && (await save('kim', 'meal', null)).err === 'bad_date');
ok('eight dishes a meal at most', (await save('kim', 'meal', { date: TODAY, meal: 'b', ids: Array(30).fill('di1') })).menu[TODAY].b.length === 1);
/* copying a week */
d = await save('kim', 'meal', { date: '2026-12-21', meal: 'd', ids: ['di3'] }); d = await save('kim', 'copy', { week: '2026-12-27' });
ok('copying fills only the empty meals of days that cook, from the last week planned', d.ok && d.added === 1 && d.menu['2026-12-28'].d.join() === 'di3', d);
d = await save('kim', 'copy', { week: '2026-12-20' }); ok('… Christmas week is a holiday: nothing to fill', d.err === 'nothing', d);
ok('… and not a week far away, nor one that is not a week', (await save('kim', 'copy', { week: '2027-08-01' })).err === 'bad_week' && (await save('kim', 'copy', { week: '2026-12-22' })).err === 'bad_week');
/* a dish's own page */
d = await save('kim', 'dish', { id: 'di1', name: 'Fish amok with egg', prep: 'Soak the leaves', needs: ['fish', 'Fish', ' coconut milk ', ''] });
ok('a dish keeps what to do the day before and what to buy', D('Fish amok with egg').prep === 'Soak the leaves' && D('Fish amok with egg').needs.join() === 'fish,coconut milk');
ok('… its old name doesn’t come back as another dish', d.book.length === 5 && !D('Fish amok'), d.book.map((x) => x.name));
ok('two dishes can’t have one name', (await save('kim', 'dish', { id: 'di3', name: 'steamed RICE' })).err === 'exists');
d = await save('kim', 'dishOff', { id: 'di3' }); ok('a dish we stopped making stays on past menus', D('Lok lak').off && d.menu['2026-12-28'].d.join() === 'di3');
/* what staff see */
ok('the note is the kitchen’s own', (await save('kim', 'note', { week: WK, text: '3 no pork' })).notes[WK].text === '3 no pork');
ok('staff see no menu until the kitchen shows it', (await raw('getDuty', 'cal', '1234', 'kitchen', WK)).menu === null);
await save('kim', 'pub', { week: WK, on: true }); const seen = await raw('getDuty', 'cal', '1234', 'kitchen', WK);
ok('… then the dishes by name, never the note', seen.menu[TODAY].l.join() === 'Fish amok with egg,Steamed rice' && !JSON.stringify(seen).includes('pork') && !JSON.stringify(seen.menu).includes('di1'), seen.menu);
ok('… not on the other campus, nor on the chores', (await raw('getDuty', 'poi', '1234', 'kitchen', WK)).menu === null && (await raw('getDuty', 'cal', '1234', 'chores', WK)).menu === null);
await save('kim', 'pub', { week: WK, on: false }); ok('… and it can be taken back', (await raw('getDuty', 'cal', '1234', 'kitchen', WK)).menu === null);
/* to buy */
d = await save('kim', 'buy', { names: ['rice', 'eggs', 'Rice', ''] }); ok('several in one go, none twice', d.buy.map((b) => b.name).join() === 'rice,eggs' && d.buy[0].byName === 'Kim Cook');
const rice = d.buy[0].id; d = await save('sok', 'buyTick', { id: rice, on: true }); d = await save('sok', 'buyTick', { id: rice, on: true });
ok('bought, by whom; the same tap twice is once; and offered to buy again', d.buy[0].done && d.buy[0].doneByName === 'Sok Pan' && d.usual.join() === 'rice' && doc().usual[0].n === 1, d.usual);
d = await save('kim', 'buy', { names: ['rice'] }); ok('on the list again, it isn’t offered', d.usual.length === 0 && d.buy.filter((b) => b.name === 'rice').length === 2);
d = await save('sok', 'buyTick', { id: rice, on: false }); ok('a tick by mistake comes off, and doesn’t count', doc().usual[0].n === 0);
ok('taken off; and one that isn’t there', (await save('kim', 'buyDel', { id: rice })).buy.length === 2 && (await save('kim', 'buyDel', { id: rice })).err === 'not_found');
/* the checks */
ok('six checks to begin with', d.checks.length === 6 && d.checks[0].id === 'fridge');
d = await save('kim', 'check', { id: 'gas', on: true }); ok('ticked for today, by whom', d.ticks.gas.byName === 'Kim Cook' && d.days[6].d === TODAY && d.days[6].n === 1);
ok('only a check on the list', (await save('kim', 'check', { id: '__proto__', on: true })).err === 'not_found');
d = await save('kim', 'checks', { list: [{ id: 'gas', name: '' }, { id: 'gas', name: 'x' }, { name: 'Wash the towels' }, { name: ' ' }] }); ok('the list is the team’s to change', d.checks.length === 2 && d.checks[1].name === 'Wash the towels' && d.ticks.gas, d.checks);
ok('… never empty', (await save('kim', 'checks', { list: [] })).err === 'no_name');
/* who */
ok('Campus Leadership reads, and changes nothing', (await get('lea')).ok && (await get('lea')).can.write === false && (await save('lea', 'buy', { names: ['x'] })).err === 'not_authorized');
ok('another ministry, an applicant and a wrong PIN get nothing', (await get('cal')).err === 'not_authorized' && (await save('cal', 'check', { id: 'gas', on: true })).err === 'not_authorized' && !(await get('app')).ok && !(await save('app', 'buy', { names: ['x'] })).ok && !(await raw('cuhGet', 'kim', '0000')).ok);
d = await get('poi'); ok('Poipet’s kitchen has its own', d.ok && d.book.length === 0 && d.buy.length === 0 && !d.notes[WK]); await save('poi', 'buy', { names: ['salt'] }); ok('… and writes only its own', mem['kitchen:poipet'].buy.length === 1 && !doc().buy.some((b) => b.name === 'salt'));
/* what is old goes */
doc().menu['2025-01-01'] = { l: ['di1'] }; doc().log['2026-01-01'] = { gas: {} }; doc().buy.push({ id: 'old', name: 'oil', at: '2026-11-01T00:00:00Z', done: '2026-11-02T00:00:00Z' }); await save('kim', 'buy', { names: ['soap'] });
ok('what is old is tidied away', !doc().menu['2025-01-01'] && !doc().log['2026-01-01'] && !doc().buy.some((b) => b.id === 'old'));
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
