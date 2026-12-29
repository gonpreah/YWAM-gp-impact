/* YDC for parents (Dec 2026, Uriah), against the real api.js: a parent's own account, a child enrolled and tested, put in the nearest
   level taught, let in only once the fee is in, and nobody ever reading another family's child, a note or a faith tick. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-11-20T10:00:00+07:00');   // one fixed scenario: its fixtures assume a day well inside a year (Q4) — not 28 Dec – 3 Jan
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('ydc-parents');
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
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ active: true, campus: 'siemreap', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  withPin({ id: 'st_lead', name: 'Lina Leader', username: 'lina', dept: 'Youth Education', ministry: 'YDC', leads: ['Youth Education|YDC'] }),
  withPin({ id: 'st_teach', name: 'Tom Teacher', username: 'tom', dept: 'Youth Education', ministry: 'YDC' }),
  withPin({ id: 'st_other', name: 'Mia Other', username: 'mia', dept: 'Community Service', ministry: 'Cafe', ministries: ['Youth Education|YDC'] }),
  withPin({ id: 'st_cafe', name: 'Cal Fay', username: 'cal', dept: 'Community Service', ministry: 'Cafe' }),
  withPin({ id: 'st_dir', name: 'Dan Director', username: 'dan', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  withPin({ id: 'st_adm', name: 'Ada Admin', username: 'ada', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  withPin({ id: 'st_pp', name: 'Pip Poipet', username: 'pip', campus: 'poipet', dept: 'Youth Education', ministry: 'YDC' }),
  withPin({ id: 'ap_x', name: 'App Licant', username: 'app', kind: 'applicant', applicant: { type: 'student', school: 'dts', candidateId: 'c1' } }),
];
let IP = '1.1.1.1';
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map([['x-nf-client-connection-ip', IP]]) }, {});
  return { status: res.status, body: await res.json().catch(() => null) };
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const pnpDay = (ms) => new Date(ms + 7 * 3600 * 1000).toISOString().slice(0, 10);
const TODAY = pnpDay(Date.now());
const dayAdd = (n) => pnpDay(Date.now() + n * 86400000);
const SC = { dept: 'Youth Education', ministry: 'YDC' };
const KEY = 'siemreap:Youth Education|YDC';
const B64 = 'A'.repeat(400);
const rows = (m) => (mem.entries || []).filter(r => r.campus === 'siemreap' && r.ministry === 'YDC' && r.metric === m);


const go = async (fn, ...a) => (await call(fn, a)).body;
const st = (o) => ({ id: o.id, kh: '', en: o.en, sex: '', dob: '', village: 'Secret village', guardian: '', guardianPhone: '', classId: o.classId, start: '2026-01-01', status: o.status || 'active', leftOn: o.status ? '2026-02-01' : '', notes: 'SECRET NOTE', fee: { mode: 'full', amount: 0 }, faith: { salv: '2026-01-05' }, level: 5, hasPhoto: false });
mem['school:' + KEY] = { settings: { fee: { amount: 5, per: 'month' }, runLevels: [5, 9] }, locations: [{ id: 'lo1', name: 'Base' }],
  classes: [{ id: 'cl5', name: 'Five', level: 5, locationId: 'lo1', days: [1, 3], time: '17:00', end: '18:00', teacherId: 'st_teach' }, { id: 'cl9a', name: 'Nine A', level: 9, locationId: 'lo1', days: [1], time: '18:00' }, { id: 'cl9b', name: 'Nine B', level: 9, locationId: 'lo1', days: [2], time: '18:00' }, { id: 'cl2', name: 'Two', level: 2, locationId: 'lo1', days: [] }],
  students: [st({ id: 'st1', en: 'Old Kid', classId: 'cl5' }), st({ id: 'st2', en: 'Other Kid', classId: 'cl5' })], tests: [{ id: 't1', classId: 'cl5', subject: 'Unit', date: '2026-11-10', outOf: 10, scores: { st1: 8, st2: 3 }, papers: [] }], payments: [], events: [], units: {}, grades: {} };
mem['schoolRoll:' + KEY] = { rolls: { a: { classId: 'cl5', date: '2026-11-16', marks: { st1: 'l', st2: 'a' }, hw: { st1: 7 }, qz: { st1: 9, st2: 1 } }, b: { classId: 'cl5', date: '2026-11-18', marks: { st1: 'a', st2: 'p' }, hw: {}, qz: {} } } };
const W = { name: 'Mum One', phone: '+855 12 345 678', pin: '123456' };

console.log('=== opening it ===');
{
  let r = await go('ydcFamInfo', 'siemreap'); ok('closed until the leader opens it', r.ok && r.open === false && r.fee.amount === 5);
  ok('… nobody joins while closed', (await go('ydcFamJoin', 'siemreap', W)).err === 'closed');
  ok('a teacher can’t open it', (await go('ydcFamSet', 'tom', '1234', SC, { open: true })).err === 'not_setup');
  ok('someone outside YDC sees nothing', (await go('ydcFamGet', 'cal', '1234', SC)).err === 'not_authorized');
  ok('a wrong campus opens nothing', (await go('ydcFamInfo', 'mars')).err === 'not_found');
  ok('a payment link has to be https', (await go('ydcFamSet', 'lina', '1234', SC, { pay: { link: 'javascript:alert(1)' } })).err === 'bad_link');
  r = await go('ydcFamSet', 'lina', '1234', SC, { open: true, pay: { name: 'YDC', acct: '000 111', link: 'https://pay.example/x', qr: B64 } });
  ok('the leader opens it and says how to pay', r.ok && r.open && r.pay.acct === '000 111' && r.pay.qr === B64);
  r = await go('ydcFamSet', 'lina', '1234', SC, { pay: { name: 'YDC', acct: '000 111' } }); ok('… saving without a picture keeps the picture', r.pay.qr === B64);
}
console.log('=== the parent ===');
let tok, req;
{
  ok('a name, a phone and six numbers are needed', (await go('ydcFamJoin', 'siemreap', { ...W, name: '' })).err === 'name_needed' && (await go('ydcFamJoin', 'siemreap', { ...W, phone: '12' })).err === 'bad_phone' && (await go('ydcFamJoin', 'siemreap', { ...W, pin: '1234' })).err === 'bad_pin');
  let r = await go('ydcFamJoin', 'siemreap', W); tok = r.token; ok('a parent makes an account', r.ok && /^fa\w+\.[a-f0-9]{48}$/.test(tok) && r.phone === '012345678');
  ok('the same phone written another way is the same account', (await go('ydcFamJoin', 'siemreap', { ...W, phone: '012 345 678' })).err === 'have');
  const raw = JSON.stringify(mem['ydcFam:' + KEY]); ok('the PIN and the session are kept only as hashes', !raw.includes('123456"') && !raw.includes(tok.split('.')[1]));
  ok('no token, no page', (await go('ydcFamHome', 'siemreap', '')).err === 'auth' && (await go('ydcFamHome', 'siemreap', tok.slice(0, -1) + (tok.endsWith('0') ? '1' : '0'))).err === 'auth' && (await go('ydcFamHome', 'poipet', tok)).err === 'auth');
  ok('a child needs a birthday and the parent’s agreement', (await go('ydcFamChild', 'siemreap', tok, { en: 'Kid A', agree: true })).err === 'bad_date' && (await go('ydcFamChild', 'siemreap', tok, { en: 'Kid A', dob: '2015-02-03' })).err === 'agree');
  r = await go('ydcFamChild', 'siemreap', tok, { en: 'No Test', dob: '2015-02-03', agree: true }); ok('with no level test written, straight to paying', r.reqs[0].state === 'pay' && r.reqs[0].level === 0);
  ok('… and the school has no new student from it', mem['school:' + KEY].students.length === 2);
  await go('ydcFamDecline', 'tom', '1234', SC, r.made); r = await go('ydcFamHome', 'siemreap', tok); ok('YDC can take one off the list', r.reqs.length === 0);
}
console.log('=== the test, and the nearest class ===');
{
  await go('ydcTestSave', 'lina', '1234', SC, { title: 'T', questions: Array.from({ length: 12 }, (_, i) => ({ q: 'Q' + i, opts: ['a', 'b'], a: 0 })), bands: Array.from({ length: 12 }, (_, i) => ({ min: i + 1, level: i + 1 })) });
  const place = async (right, name) => { const m = await go('ydcFamChild', 'siemreap', tok, { en: name, dob: '2015-02-03', sex: 'f', agree: true }), t = await go('ydcFamTest', 'siemreap', tok, m.made);
    if (name === 'L7') ok('the questions come without the answers', t.questions.length === 12 && t.questions.every(q => !('a' in q)));
    const a = {}; t.questions.forEach((q, i) => { a[q.id] = i < right ? 0 : 1; }); const r = await go('ydcFamAnswer', 'siemreap', tok, m.made, a); return r.reqs.find(x => x.id === m.made); };
  const L7 = await place(7, 'L7'), L8 = await place(8, 'L8'), L0 = await place(0, 'L0'), L12 = await place(12, 'L12');
  ok('Level 7 (between 5 and 9) goes to the lower, 5', L7.qual === 7 && L7.level === 5 && L7.classId === 'cl5', JSON.stringify(L7));
  ok('Level 8 goes to 9, the nearest', L8.level === 9); ok('nothing right goes to the lowest we teach — not Level 2, which isn’t running', L0.level === 5); ok('Level 12 goes to 9', L12.level === 9);
  ok('two classes at that level: the parent picks', L8.classes.length === 2 && L8.classId === '');
  ok('… not one of another level', (await go('ydcFamPick', 'siemreap', tok, L8.id, 'cl5')).err === 'bad_class');
  let r = await go('ydcFamPick', 'siemreap', tok, L8.id, 'cl9b'); ok('… a class of theirs is kept', r.reqs.find(x => x.id === L8.id).classId === 'cl9b');
  ok('a test is taken once', (await go('ydcFamAnswer', 'siemreap', tok, L7.id, {})).err === 'not_found');
  req = L7; for (const x of [L0, L12]) await go('ydcFamDecline', 'tom', '1234', SC, x.id);
  r = await go('ydcTestGet', 'tom', '1234', SC); const res = r.results.find(x => x.enroll === req.id);
  ok('the teachers see the answers in the Level test tab', res && res.total === 7 && res.parentPhone === '012345678' && r.results.length === 2);
  ok('… but can’t put them in a class before the fee', (await go('ydcTestPlace', 'tom', '1234', SC, res.id, { classId: 'cl5' })).err === 'waiting_pay');
}
console.log('=== paying, and coming in ===');
{
  let r = await go('ydcFamPaid', 'siemreap', tok, req.id, { how: 'aba', ref: 'TX9', months: 2 }); ok('"I’ve paid" waits for YDC', r.reqs.find(x => x.id === req.id).paid.ref === 'TX9' && mem['school:' + KEY].students.length === 2 && !mem['school:' + KEY].payments.length);
  r = await go('schoolBoard', 'tom', '1234', SC); ok('the Dashboard says who waits', r.famWait.reqs === 2 && r.famWait.paid === 1);
  ok('no fee, no start', (await go('ydcFamAccept', 'tom', '1234', SC, req.id, { classId: 'cl5' })).err === 'bad_amount'); ok('only the leader lets someone come free', (await go('ydcFamAccept', 'tom', '1234', SC, req.id, { classId: 'cl5', free: true })).err === 'not_setup');
  ok('someone outside YDC can’t let anyone in', (await go('ydcFamAccept', 'cal', '1234', SC, req.id, { classId: 'cl5', amount: 5 })).err === 'not_authorized');
  r = await go('ydcFamAccept', 'tom', '1234', SC, req.id, { classId: 'cl5', amount: 5, months: 2, period: '2026-12', how: 'aba', ref: 'TX9' }); const s = r.data.students.find(x => x.id === r.placed);
  ok('the fee in: a student in their class, with their parent and test', s.en === 'L7' && s.classId === 'cl5' && s.guardian === 'Mum One' && s.guardianPhone === '012345678' && s.test.qualifies === 7 && s.start === '2026-12-01', JSON.stringify(s));
  ok('… two months are two payments, December and January', r.data.payments.map(p => p.period + p.amount + p.method).join() === '2026-125aba,2027-015aba', r.data.payments.map(p => p.period).join());
  ok('a second tap changes nothing', (await go('ydcFamAccept', 'lina', '1234', SC, req.id, { classId: 'cl5', amount: 5 })).err === 'done' && mem['school:' + KEY].students.length === 3);
  ok('their level test result is placed', (await go('ydcTestGet', 'tom', '1234', SC)).results.find(x => x.enroll === req.id).status === 'placed');
  r = await go('ydcFamHome', 'siemreap', tok); ok('the parent sees them', r.kids.length === 1 && r.kids[0].en === 'L7' && r.kids[0].class.teacher === 'Tom Teacher');
}
console.log('=== a child already at YDC ===');
let two;
{
  ok('a link for a student who isn’t there', (await go('ydcFamInvite', 'tom', '1234', SC, { sid: 'nope' })).err === 'bad_student');
  const inv = (await go('ydcFamInvite', 'tom', '1234', SC, { sid: 'st1' })).inv; let r = await go('ydcFamInv', 'siemreap', inv); ok('the link says whose it is', r.kind === 'child' && r.child === 'Old Kid');
  r = await go('ydcFamInv', 'siemreap', inv, { name: 'Dad Two', phone: '098 111 222', pin: '222333' }); two = r.token; const k = r.kids[0];
  ok('their parent sees attendance, lateness and scores', r.ok && k.month.l === 1 && k.month.a === 1 && k.days.length === 2 && k.weeks[0].qz === 9 && k.weeks[0].hw === 7 && k.tests[0].v === 8 && k.owes === 5, JSON.stringify(k));
  const all = JSON.stringify(r); ok('… never the notes, the faith ticks, the village or another child', !/SECRET|Secret|faith|salv|Other Kid|L7/.test(all));
  ok('the link works once', (await go('ydcFamInv', 'siemreap', inv)).err === 'not_found');
  ok('one parent can’t report or read for another’s child', (await go('ydcFamPaid', 'siemreap', two, req.id, {})).err === 'not_found' && (await go('ydcFamPaid', 'siemreap', two, 'st2', {})).err === 'not_found' && (await go('ydcFamTest', 'siemreap', tok, 'x')).err === 'not_found');
  await go('ydcFamPaid', 'siemreap', two, 'st1', { how: 'aba', months: 1 }); const pay = (await go('ydcFamGet', 'tom', '1234', SC)).pays[0];
  r = await go('ydcFamPayDone', 'tom', '1234', SC, pay.id, { amount: 5, months: 1 }); ok('YDC records what they paid', r.ok && r.data.payments.some(p => p.studentId === 'st1' && p.amount === 5) && !r.fam.pays.length);
  ok('… once', (await go('ydcFamPayDone', 'tom', '1234', SC, pay.id, { amount: 5 })).err === 'not_found'); ok('… and nothing is owed', (await go('ydcFamHome', 'siemreap', two)).kids[0].owes === 0);
}
console.log('=== PINs ===');
{
  for (let i = 0; i < 5; i++) await go('ydcFamIn', 'siemreap', '098111222', '000000');
  ok('five wrong PINs and even the right one waits', (await go('ydcFamIn', 'siemreap', '098111222', '222333')).err === 'locked');
  const g = await go('ydcFamGet', 'tom', '1234', SC), f = g.fams.find(x => x.phone === '098111222'); ok('staff never see a PIN or its hash', !/hash|salt|sess/.test(JSON.stringify(g.fams)));
  const inv = (await go('ydcFamInvite', 'tom', '1234', SC, { fam: f.id })).inv; let r = await go('ydcFamInv', 'siemreap', inv, { pin: '777888' }); ok('a new-PIN link lets them back in', r.ok && r.kids.length === 1);
  ok('… and signs the old phone out', (await go('ydcFamHome', 'siemreap', two)).err === 'auth'); ok('… the new PIN works', (await go('ydcFamIn', 'siemreap', '098111222', '777888')).ok);
  await go('ydcFamUnlink', 'tom', '1234', SC, f.id, 'st1'); ok('unlinked, they no longer see the child', (await go('ydcFamHome', 'siemreap', r.token)).kids.length === 0);
  await go('ydcFamOut', 'siemreap', r.token); ok('signing out ends it', (await go('ydcFamHome', 'siemreap', r.token)).err === 'auth');
  const boot = JSON.stringify(await go('getMyBoot', 'tom', '1234')) + JSON.stringify(await go('getData', '')); ok('no parent or child in anyone’s boot or the public data', !/Mum One|Dad Two|Old Kid/.test(boot));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
