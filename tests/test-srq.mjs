/* SR Ministries' quarter book (Dec 2026, Andrew), against the real api.js: schools and their own age groups, a quarter's
   students by age group and boys / girls with staff, volunteers, salvations and healings; past years entered, the quarter
   after this one at most; who may (the ministry's people and leader, the Community Service director, admins write;
   Campus Leadership reads; nobody else, not applicants); an age group or school with numbers can't be taken off; only
   Sry Noi, LTN and Ponlork School; no numbers-due reminders for them. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('srq');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js'])
  fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const W = (s) => ({ active: true, campus: 'siemreap', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  W({ id: 'st_ltn', name: 'Lina Teach', username: 'lina', dept: 'Community Service', ministry: 'LTN' }),
  W({ id: 'st_lead', name: 'Leo Lead', username: 'leo', dept: 'Community Service', ministry: 'Sry Noi', leads: ['Community Service|LTN'] }),
  W({ id: 'st_dir', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Community Service' }),
  W({ id: 'st_cd', name: 'Cal Director', username: 'cal', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  W({ id: 'st_cafe', name: 'Cora Cafe', username: 'cora', dept: 'Community Service', ministry: 'Cafe' }),
  W({ id: 'st_pp', name: 'Pich Poipet', username: 'pich', campus: 'poipet', dept: 'Community Service', ministry: 'LTN' }),
  W({ id: 'st_app', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
];
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return (await res.json().catch(() => null)) || {};
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const L = ['Community Service', 'LTN'];

console.log('=== a fresh book ===');
let a = await call('srqGet', ['lina', '1234', ...L]);
ok('a member opens it: no schools yet, five age groups to start with', a.ok && a.can.write && a.book.schools.length === 0 && a.book.ages.length === 5 && a.book.ages[0].label === 'Under 6');
ok('… with this quarter and the year it begins', a.now.q >= 1 && a.now.q <= 4 && a.from === 2024);
const { y, q } = a.now;

console.log('\n=== who may ===');
ok('its leader (main ministry elsewhere) and the Community Service director write', (await call('srqGet', ['leo', '1234', ...L])).can.write === true && (await call('srqGet', ['dee', '1234', ...L])).can.write === true);
const cd = await call('srqGet', ['cal', '1234', ...L]);
ok('the Campus Director reads, not writes', cd.ok && cd.can.write === false && (await call('srqSave', ['cal', '1234', ...L, 'school', { name: 'X' }])).err === 'not_authorized');
ok('someone in another ministry may not', (await call('srqGet', ['cora', '1234', ...L])).err === 'not_authorized');
ok('an applicant and a wrong PIN may not', (await call('srqGet', ['appl', '1234', ...L])).ok === false && (await call('srqGet', ['lina', '0000', ...L])).ok === false);
ok('only the SR Ministries', (await call('srqGet', ['cora', '1234', 'Community Service', 'Cafe'])).err === 'bad_ministry');
ok('another campus has its own book', (await call('srqSave', ['pich', '1234', ...L, 'school', { name: 'Poipet school' }])).ok === true && !(mem['srq:siemreap'] || { mins: {} }).mins['Community Service|LTN']);

console.log('\n=== schools ===');
a = await call('srqSave', ['lina', '1234', ...L, 'school', { name: '  LTN Main  ', place: 'Svay Dangkum' }]);
a = await call('srqSave', ['lina', '1234', ...L, 'school', { name: 'LTN Village' }]);
ok('two schools added, names tidied', a.ok && a.book.schools.map((s) => s.name).join() === 'LTN Main,LTN Village' && a.book.schools[0].place === 'Svay Dangkum');
const [s1, s2] = a.book.schools.map((s) => s.id);
ok('a school needs a name', (await call('srqSave', ['lina', '1234', ...L, 'school', { name: '  ' }])).err === 'no_name');
a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: s2, name: 'LTN Village', off: true }]);
ok('a school marked not running any more', a.book.schools.find((s) => s.id === s2).off === true);

console.log('\n=== age groups, their own ===');
const ages0 = a.book.ages;
a = await call('srqSave', ['lina', '1234', ...L, 'ages', { list: [{ id: ages0[0].id, label: 'Kindergarten' }, { id: ages0[1].id, label: 'Primary' }, { label: 'Secondary' }] }]);
ok('renamed, taken off and a new one added, in their order', a.ok && a.book.ages.map((g) => g.label).join() === 'Kindergarten,Primary,Secondary' && a.book.ages[0].id === ages0[0].id && !!a.book.ages[2].id);
ok('at least one', (await call('srqSave', ['lina', '1234', ...L, 'ages', { list: [{ label: ' ' }] }])).err === 'no_ages');
const G = a.book.ages.map((g) => g.id);

console.log('\n=== a quarter ===');
const rec = { schools: { [s1]: { a: { [G[0]]: [10, 12], [G[1]]: ['8', 9.4], [G[2]]: [-3, 99999], nope: [5, 5] } }, ghost: { a: { [G[0]]: [1, 1] } } }, staff: 4, vols: '6', salv: 3, heal: 2, note: '  A good quarter  ' };
a = await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: y, q: q, rec: rec }]);
const Q = a.book && a.book.q[y + '-Q' + q];
ok('saved, cleaned: numbers whole, out-of-range ones left out, unknown schools and age groups dropped', Q && JSON.stringify(Q.schools[s1].a) === JSON.stringify({ [G[0]]: [10, 12], [G[1]]: [8, 9] }) && !Q.schools.ghost, JSON.stringify(Q && Q.schools));
ok('… staff, volunteers, salvations, healings, the note, and who saved it', Q.staff === 4 && Q.vols === 6 && Q.salv === 3 && Q.heal === 2 && Q.note === 'A good quarter' && Q.byName === 'Lina Teach');
a = await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: 2025, q: 2, rec: { schools: { [s2]: { a: { [G[0]]: [3, 4] } } }, staff: 2 } }]);
ok('a past year can be entered', !!a.book.q['2025-Q2']);
const nextQ = q === 4 ? { y: y + 1, q: 1 } : { y: y, q: q + 1 }, farQ = q >= 3 ? { y: y + 1, q: q - 2 } : { y: y, q: q + 2 };
ok('the next quarter can be, not one further on', (await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: nextQ.y, q: nextQ.q, rec: {} }])).ok === true &&
  (await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: farQ.y, q: farQ.q, rec: {} }])).err === 'bad_quarter');
ok('before 2024, or not a quarter, is refused', (await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: 2023, q: 4, rec: {} }])).err === 'bad_quarter' && (await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: y, q: 5, rec: {} }])).err === 'bad_quarter');
a = await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: nextQ.y, q: nextQ.q, rec: null }]);
ok('a quarter cleared', !a.book.q[nextQ.y + '-Q' + nextQ.q]);

console.log('\n=== what has numbers stays ===');
const busy = await call('srqSave', ['lina', '1234', ...L, 'ages', { list: [{ id: G[1], label: 'Primary' }, { id: G[2], label: 'Secondary' }] }]);
ok('an age group with numbers can\'t be taken off, and says which', busy.err === 'in_use' && busy.ages.join() === 'Kindergarten');
ok('a school with numbers can\'t be removed', (await call('srqSave', ['lina', '1234', ...L, 'school', { id: s1, remove: true }])).err === 'in_use');
a = await call('srqSave', ['lina', '1234', ...L, 'school', { name: 'Spare' }]);
const s3 = a.book.schools.find((s) => s.name === 'Spare').id;
a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: s3, remove: true }]);
ok('one with none can', !a.book.schools.some((s) => s.id === s3));

console.log('\n=== a school: who leads it, its classes, its own teachers and volunteers (Dec 2026) ===');
a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: s1, name: 'LTN Main', place: 'Svay Dangkum', lead: '  Kim Yan  ', classes: 'Preschool to Level 5' }]);
ok('a school keeps who leads it and its classes', a.ok && a.book.schools.find((s) => s.id === s1).lead === 'Kim Yan' && a.book.schools.find((s) => s.id === s1).classes === 'Preschool to Level 5');
a = await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: 2025, q: 1, rec: { schools: { [s1]: { a: { [G[0]]: [5, 6] }, staff: 7, vols: '12' } }, staff: 2 } }]);
ok('a school’s own teachers and volunteers are kept with its quarter', a.book.q['2025-Q1'].schools[s1].staff === 7 && a.book.q['2025-Q1'].schools[s1].vols === 12 && a.book.q['2025-Q1'].staff === 2);

console.log('\n=== bringing numbers in from a spreadsheet ===');
const imp = { quarters: [
  { y: 2025, q: 3, salv: 4, heal: 2, note: 'Christmas party', staff: 1, schools: [
    { name: 'ltn main', a: { Kindergarten: [10, 11], Primary: ['8', 7] }, staff: 6, vols: 9 },
    { name: 'Grandfather Lake Village', a: { Kindergarten: [4, 5], 'All ages': [2, 3] }, staff: 1, vols: 3 }] },
  { y: 2025, q: 4, schools: [{ name: 'LTN Main', a: { Primary: [1, 1] } }] }] };
a = await call('srqSave', ['lina', '1234', ...L, 'import', imp]);
const Q3 = a.book && a.book.q['2025-Q3'], newS = a.book && a.book.schools.find((s) => s.name === 'Grandfather Lake Village'), allA = a.book && a.book.ages.find((g) => g.label === 'All ages');
ok('two quarters brought in in one go', a.ok && a.quarters.join() === '2025-Q3,2025-Q4' && !!a.book.q['2025-Q4'] && a.book.q['2025-Q4'].imported === true);
ok('… a school is matched by its name whatever the case, a new one is added', Q3 && JSON.stringify(Q3.schools[s1].a) === JSON.stringify({ [G[0]]: [10, 11], [G[1]]: [8, 7] }) && !!newS && a.added.schools.join() === 'Grandfather Lake Village');
ok('… a new age group is added too, and the school’s own team is kept', !!allA && a.added.ages.join() === 'All ages' && JSON.stringify(Q3.schools[newS.id].a[allA.id]) === '[2,3]' && Q3.schools[s1].staff === 6 && Q3.schools[newS.id].vols === 3);
ok('… the quarter’s salvations, healings, its own staff and what happened', Q3.salv === 4 && Q3.heal === 2 && Q3.staff === 1 && Q3.note === 'Christmas party');
ok('a quarter that hasn’t come yet is refused, and nothing is written', (await call('srqSave', ['lina', '1234', ...L, 'import', { quarters: [{ y: 2025, q: 2, schools: [{ name: 'Brand new' }] }, { y: farQ.y, q: farQ.q, schools: [] }] }])).err === 'bad_quarter' &&
  !(await call('srqGet', ['lina', '1234', ...L])).book.schools.some((s) => s.name === 'Brand new'));
ok('nothing to bring in, or someone who may not write, is refused', (await call('srqSave', ['lina', '1234', ...L, 'import', { quarters: [] }])).err === 'nothing' && (await call('srqSave', ['cal', '1234', ...L, 'import', imp])).err === 'not_authorized');
const many = { quarters: [{ y: 2025, q: 1, schools: [{ name: 'LTN Main', a: Object.fromEntries(Array.from({ length: 9 }, (_, i) => ['Age ' + i, [1, 1]])) }] }] };
ok('more than ten age groups is refused, and nothing is written', (await call('srqSave', ['lina', '1234', ...L, 'import', many])).err === 'too_many_ages' && (await call('srqGet', ['lina', '1234', ...L])).book.ages.length === 4);


console.log('\n=== a school’s weekly times, and Outreach Teams’ directory (Dec 2026) ===');
mem.staff.push(W({ id: 'st_ot', name: 'Otto Teams', username: 'otto', dept: 'Community Service', ministry: 'Outreach Teams' }));
a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: s1, name: 'LTN Main', place: 'Svay Dangkum', lead: 'Kim Yan', classes: 'Preschool to Level 5',
  times: [{ days: [1, 2, 3, 4], from: '08:00', to: '11:00', what: 'Classes' }, { days: [5], from: '08:00', to: '10:00', what: '  Friday Christian values  ' },
    { days: [3], from: '11:00', to: '09:00', what: 'Backwards' }, { days: [], from: '08:00', to: '09:00' }, { days: [9], from: '25:00', to: '26:00' }] }]);
let T = a.book && a.book.schools.find((s) => s.id === s1).times;
ok('a school keeps its weekly times, cleaned: a time needs a day and ends after it starts', a.ok && T.length === 2 && T[0].what === 'Classes' && T[0].days.join() === '1,2,3,4' && T[1].what === 'Friday Christian values' && T[1].from === '08:00' && T[1].to === '10:00');
a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: s1, name: 'LTN Main', place: 'Svay Dangkum', lead: 'Kim Yan', classes: 'Preschool to Level 5' }]);
ok('a save that doesn’t send its times keeps them', a.book.schools.find((s) => s.id === s1).times.length === 2);
a = await call('srqSave', ['lina', '1234', ...L, 'school', { name: 'LTN Hill', place: 'Chreav', times: [{ days: [6], from: '09:00', to: '10:30', what: 'Church service' }] }]);
const sHill = a.book.schools.find((s) => s.name === 'LTN Hill');
ok('a new school can have its times from the start', sHill && sHill.times.length === 1 && sHill.times[0].what === 'Church service');
const many2 = Array.from({ length: 20 }, (_, i) => ({ days: [i % 7], from: '0' + (i % 9) + ':00', to: '0' + (i % 9) + ':30' }));
a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: sHill.id, name: 'LTN Hill', place: 'Chreav', times: many2 }]);
ok('fourteen times at most', a.book.schools.find((s) => s.id === sHill.id).times.length === 14);
await call('srqSave', ['lina', '1234', ...L, 'school', { id: sHill.id, name: 'LTN Hill', place: 'Chreav', times: [{ days: [6], from: '09:00', to: '10:30', what: 'Church service' }] }]);
// Outreach Teams typed LTN Main in by hand before, with a booking to it: it keeps its id and takes the ministry's times
mem['outreach:siemreap'] = { mins: { 'Community Service|LTN': { location: 'LTN office', subs: [{ id: 'obManual', name: 'ltn main', location: 'Old place', slots: [{ id: 'x1', days: [2], from: '13:00', to: '14:00', cap: 0 }] }, { id: 'obOther', name: 'LTN Night school', location: 'Town', slots: [] }] } } };
const ob = await call('outreachBoard', ['otto', '1234', 'siemreap']);
const ltn = ob.mins && ob.mins['Community Service|LTN'];
const sub = (n) => ltn && ltn.subs.find((x) => x.name === n);
ok('Outreach Teams sees LTN’s running schools as its schools or places', ob.ok && !!sub('LTN Main') && !!sub('LTN Hill') && !sub('LTN Village'));
ok('… one it had typed with the same name keeps its id, takes My Ministry’s place and times', sub('LTN Main').id === 'obManual' && sub('LTN Main').srq === s1 && sub('LTN Main').location === 'Svay Dangkum' &&
  sub('LTN Main').slots.length === 2 && sub('LTN Main').slots[1].what === 'Friday Christian values' && sub('LTN Main').slots[0].days.join() === '1,2,3,4');
ok('… a new one gets its own id; one typed by hand that isn’t a school stays; the ministry’s own details stay', sub('LTN Hill').id === 'srq_' + sHill.id && !!sub('LTN Night school') && !sub('LTN Night school').srq && ltn.location === 'LTN office');
ok('… nothing of it is written into Outreach Teams’ own store', JSON.stringify(mem['outreach:siemreap'].mins['Community Service|LTN'].subs.map((x) => x.name)) === '["ltn main","LTN Night school"]');
ok('another campus’s schools stay on their own campus', !JSON.stringify(ob.mins).includes('Poipet school'));


console.log('\n=== a school’s classes, counted class by class (Dec 2026) ===');
{
  let b = (await call('srqGet', ['lina', '1234', ...L])).book;
  const G0 = b.ages.map((g) => g.id), sc = b.schools.find((x) => x.name === 'LTN Main');
  a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: sc.id, name: 'LTN Main', place: 'Svay Dangkum', cls: [
    { name: '  Preschool ', age: G0[0], teacher: 'Srey Mom' }, { name: 'Level 1', age: G0[1] }, { name: 'Level 2', age: 'nope' }, { name: '   ' }] }]);
  let C = a.book.schools.find((x) => x.id === sc.id).cls;
  ok('a school keeps its classes: a name each, its age group (the first when it isn’t one) and teacher', a.ok && C.length === 3 && C[0].name === 'Preschool' && C[0].teacher === 'Srey Mom' && C[1].age === G0[1] && C[2].age === G0[0], JSON.stringify(C));
  ok('… a save that doesn’t send them keeps them, the times too', (await call('srqSave', ['lina', '1234', ...L, 'school', { id: sc.id, name: 'LTN Main', place: 'Svay Dangkum' }])).book.schools.find((x) => x.id === sc.id).cls.length === 3);
  a = await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: 2026, q: 1, rec: { schools: { [sc.id]: { c: { [C[0].id]: [5, 6], [C[1].id]: ['7', 8], [C[2].id]: [1, 0], ghost: [9, 9] }, a: { [G0[3]]: [50, 50] } } } } }]);
  const R = a.book.q['2026-Q1'].schools[sc.id];
  ok('a quarter counted by class keeps each class, and its age groups are worked out from them (any by age replaced)', JSON.stringify(R.c) === JSON.stringify({ [C[0].id]: [5, 6], [C[1].id]: [7, 8], [C[2].id]: [1, 0] }) &&
    JSON.stringify(R.a) === JSON.stringify({ [G0[0]]: [6, 6], [G0[1]]: [7, 8] }), JSON.stringify(R));
  a = await call('srqSave', ['lina', '1234', ...L, 'quarter', { y: 2026, q: 2, rec: { schools: { [sc.id]: { c: {}, a: { [G0[2]]: [3, 4] } } } } }]);
  ok('with no class typed, the age groups typed are kept', JSON.stringify(a.book.q['2026-Q2'].schools[sc.id].a) === JSON.stringify({ [G0[2]]: [3, 4] }) && !a.book.q['2026-Q2'].schools[sc.id].c);
  const busy2 = await call('srqSave', ['lina', '1234', ...L, 'school', { id: sc.id, name: 'LTN Main', cls: [C[0], C[2]] }]);
  ok('a class with numbers in a quarter can’t be taken off, and says which', busy2.err === 'in_use' && busy2.classes.join() === 'Level 1');
  a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: sc.id, name: 'LTN Main', place: 'Svay Dangkum', cls: C.concat([{ name: 'Level 3', age: G0[2] }]) }]);
  const C3 = a.book.schools.find((x) => x.id === sc.id).cls;
  a = await call('srqSave', ['lina', '1234', ...L, 'school', { id: sc.id, name: 'LTN Main', place: 'Svay Dangkum', cls: C3.filter((k) => k.name !== 'Level 3') }]);
  ok('one with none can', a.ok && a.book.schools.find((x) => x.id === sc.id).cls.length === 3);
  ok('twenty classes at most', (await call('srqSave', ['lina', '1234', ...L, 'school', { id: sc.id, name: 'LTN Main', cls: C.concat(Array.from({ length: 30 }, (_, i) => ({ name: 'Extra ' + i }))) }])).book.schools.find((x) => x.id === sc.id).cls.length === 20);
  await call('srqSave', ['lina', '1234', ...L, 'school', { id: sc.id, name: 'LTN Main', place: 'Svay Dangkum', cls: C }]);
  ok('the times set on the weekly schedule are still there', a.book.schools.find((x) => x.id === sc.id).times.length === 2);
}


console.log('\n=== bringing a list in by class (Dec 2026) ===');
{
  const imp2 = { quarters: [{ y: 2026, q: 3, schools: [
    { name: 'Hill Village', a: { '6–11': [3, 4], '12–14': [2, 1], 'Age not known': [0, 1] }, c: { 'Kim - L1': [3, 3], 'Christian Values': [2, 3] }, cage: { 'Kim - L1': '6–11', 'Christian Values': '12–14' } }] }] };
  a = await call('srqSave', ['lina', '1234', ...L, 'import', imp2]);
  const HV = a.book && a.book.schools.find((x) => x.name === 'Hill Village'), R = a.book && HV && a.book.q['2026-Q3'].schools[HV.id];
  const kim = HV && HV.cls.find((k) => k.name === 'Kim - L1'), cv = HV && HV.cls.find((k) => k.name === 'Christian Values');
  ok('the classes named are added to the school, with the age group most are in and the teacher from “Kim - L1”', a.ok && !!kim && !!cv && kim.teacher === 'Kim' && cv.teacher === '' &&
    a.book.ages.find((g) => g.id === kim.age).label === '6–11' && a.added.classes.length === 2, JSON.stringify(HV && HV.cls));
  ok('… the quarter keeps each class and the age groups exactly as counted (they add up to the classes)', R && JSON.stringify(R.c) === JSON.stringify({ [kim.id]: [3, 3], [cv.id]: [2, 3] }) &&
    Object.keys(R.a).length === 3 && R.a[a.book.ages.find((g) => g.label === 'Age not known').id][1] === 1, JSON.stringify(R));
  a = await call('srqSave', ['lina', '1234', ...L, 'import', imp2]);
  ok('bringing the same in again adds no class twice', a.ok && a.book.schools.find((x) => x.name === 'Hill Village').cls.length === 2 && a.added.classes.length === 0);
  const big = { quarters: [{ y: 2026, q: 3, schools: [{ name: 'Hill Village', c: Object.fromEntries(Array.from({ length: 25 }, (_, i) => ['C' + i, [1, 0]])) }] }] };
  const r2 = await call('srqSave', ['lina', '1234', ...L, 'import', big]);
  ok('more than 20 classes in a school is refused, and nothing is written', r2.err === 'too_many_classes' && r2.school === 'Hill Village' &&
    (await call('srqGet', ['lina', '1234', ...L])).book.schools.find((x) => x.name === 'Hill Village').cls.length === 2);
}

console.log('\n=== nothing else of theirs is touched ===');
ok('no numbers-due reminder for them', !JSON.stringify((await call('getMyBoot', ['lina', '1234'])).numbers || {}).includes('"LTN"'));
ok('nothing of it on the public getData', !JSON.stringify(await call('getData', [''])).includes('Kindergarten'));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
