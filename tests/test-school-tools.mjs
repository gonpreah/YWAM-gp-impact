/* DBS, BCS, SMS and SOMD on GPDTS's tools (api.js schoolTool / dtsScope): each school's own list, students, money, policy and prices;
   only its own people through its door; the DTS's untouched; what they add counting itself; SR Hospitality seeing them as groups.
   Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-11-20T10:00:00+07:00');
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('school-tools');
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
const W = (s) => ({ active: true, campus: 'siemreap', dept: 'Leadership Development', username: s.id, ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [W({ id: 'dee', name: 'Dee Teesse', ministry: 'GPDTS' }), W({ id: 'bib', name: 'Bib Bee', ministry: 'DBS' }), W({ id: 'cou', name: 'Cou Nsel', ministry: 'BCS' }), W({ id: 'lib', name: 'Lib Leader', ministry: 'Cafe', dept: 'Community Service', leads: ['Leadership Development|SMS'] }),
  W({ id: 'ser', name: 'Ser Vant', ministry: 'SOMD' }), W({ id: 'dir', name: 'Di Rector', dept: 'Campus Leadership', ministry: 'Leadership Development' }), W({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' }), W({ id: 'pib', name: 'Pib Pet', ministry: 'DBS', campus: 'poipet' }), W({ id: 'adm', name: 'Ad Min', dept: 'Community Service', ministry: 'Cafe', isAdmin: true })];
const NOW = new Date().toISOString(), cand = (o) => ({ campus: 'siemreap', type: 'student', stage: 'accepted', log: [{ at: NOW, by: 'x', kind: 'stage', text: 'accepted' }], archived: null, created: NOW, updated: NOW, portal: { submittedAt: NOW, form: { answers: { gender: 'Female' } } }, ...o });
mem.candidates = [cand({ id: 'c1', name: 'Dora Dibs', school: 'dbs', country: 'Cambodia' }), cand({ id: 'c2', name: 'Dan Dibs', school: 'dbs', country: 'Australia', stage: 'arrived', log: [{ at: NOW, kind: 'stage', text: 'arrived' }] }), cand({ id: 'c3', name: 'Tess Tee', school: 'dts', country: 'Cambodia' }), cand({ id: 'c4', name: 'Bea Cee', school: 'bcs', country: 'Cambodia' }), cand({ id: 'c5', name: 'Poi Dibs', school: 'dbs', campus: 'poipet', country: 'Cambodia' })];
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const raw = async (fn, ...a) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args: a }), headers: new Map() }, {})).text());
const T = (u, key, fn, ...a) => raw('schoolTool', u, '1234', key, fn, a), names = (b) => (b.students || []).map((x) => x.name).sort().join();

let d = await T('bib', 'dbs', 'dtsBoard'); ok('DBS opens its own school: its own students, nobody else’s', d.ok && d.ministry === 'DBS' && d.tool.key === 'dbs' && d.tool.students && names(d) === 'Dan Dibs,Dora Dibs', d.ok ? names(d) : d);
ok('… its policy in its own name', /DBS/.test(d.db.policy) && !/DTS/.test(d.db.policy));
const doors = { dbs: ['bib', 'dir', 'adm'], bcs: ['cou', 'dir', 'adm'], sms: ['lib', 'dir', 'adm'], somd: ['ser', 'dir', 'adm'] }, all = ['dee', 'bib', 'cou', 'lib', 'ser', 'dir', 'cal', 'adm'], wrong = [];
for (const k of Object.keys(doors)) for (const u of all) { const r = await T(u, k, 'dtsBoard'); if (!!r.ok !== doors[k].includes(u)) wrong.push([k, u, r.ok, r.err]); }
ok('each door opens only for its own people, its leader, the department’s director and admins', !wrong.length, wrong);
ok('GPDTS’s own door is as it was: not for DBS', (await raw('dtsBoard', 'bib', '1234')).err === 'not_authorized' && (await raw('dtsBoard', 'dee', '1234')).ok);
ok('no school we don’t have, no other handler, no school inside a school', (await T('adm', 'dts', 'dtsBoard')).err === 'not_allowed' && (await T('adm', '__proto__', 'dtsBoard')).err === 'not_allowed' && (await T('adm', 'dbs', 'adminListStaff')).err === 'not_allowed' && (await T('adm', 'dbs', 'schoolTool', 'bcs', 'dtsBoard', [])).err === 'not_allowed');
ok('a wrong PIN is refused', !(await raw('schoolTool', 'bib', '0000', 'dbs', 'dtsBoard', [])).ok);

const sc = (await T('bib', 'dbs', 'dtsDbSave', 'school', { year: 2027, name: 'January DBS', from: '2027-01-11', to: '2027-04-02' })).id; await raw('dtsDbSave', 'dee', '1234', 'school', { year: 2027, name: 'January DTS', from: '2027-01-12', to: '2027-06-20' });
d = await T('bib', 'dbs', 'dtsBoard'); const t = await raw('dtsBoard', 'dee', '1234'), b = await T('cou', 'bcs', 'dtsBoard');
ok('each keeps its own schools', d.db.schools.length === 1 && d.db.schools[0].name === 'January DBS' && t.db.schools.length === 1 && t.db.schools[0].name === 'January DTS' && b.db.schools.length === 0);
ok('its students are put in its school', d.students.every((x) => x.schoolId === sc) && names(t) === 'Tess Tee');
await T('bib', 'dbs', 'dtsSaveLecture', { schoolId: sc, topic: 'Reading the Bible', speaker: 'Sam Speaker', date: '2026-11-17', fruit: { salvations: 2, gospel: 30 } }); d = await T('bib', 'dbs', 'dtsBoard');
ok('a lecture is on its schedule, not the DTS’s', d.lectures.length === 1 && (await raw('dtsBoard', 'dee', '1234')).lectures.length === 0);
const row = (min, m) => (mem.entries || []).filter((r) => r.campus === 'siemreap' && r.ministry === min && r.metric === m).reduce((a, r) => a + r.value, 0);
ok('what God did counts in DBS’s week, never GPDTS’s; its students still count', row('DBS', 'Salvations') === 2 && row('DBS', 'People Heard the Gospel') === 30 && row('GPDTS', 'Salvations') === 0 && row('DBS', 'Students Enrolled') === 1, [row('DBS', 'Salvations'), row('DBS', 'Students Enrolled')]);
ok('its students this year, counted', d.tool.year['Students Applied'] === 2 && d.tool.year['Students Accepted'] === 2, d.tool.year);
/* money */
ok('no price of its own yet: nothing made up', d.fees.A === 0 && d.fees.C === 0 && t.fees.A === 2000);
let r = await T('bib', 'dbs', 'dtsDbSave', 'prices', { A: 1800, B: 1200, C: 500, D: 9 }); d = await T('bib', 'dbs', 'dtsBoard'); ok('it sets its own; the DTS’s can’t be changed that way', r.ok && d.fees.A === 1800 && d.fees.C === 500 && !d.fees.D && (await raw('dtsDbSave', 'dee', '1234', 'prices', { A: 1 })).err === 'bad_kind' && (await raw('dtsBoard', 'dee', '1234')).fees.A === 2000);
r = await T('bib', 'dbs', 'dtsFinSave', { schoolId: sc, phase: 'lecture', kind: 'income', date: '2026-11-19', amount: 500, method: 'aba', studentId: 'c1' }); ok('a payment for its own student; not for another school’s', r.ok && r.fin.length === 1 && (await T('bib', 'dbs', 'dtsFinSave', { schoolId: sc, phase: 'lecture', kind: 'income', date: '2026-11-19', amount: 500, method: 'aba', studentId: 'c3' })).err === 'bad_student' && (await raw('dtsBoard', 'dee', '1234')).fin.length === 0);
mem['fin2:siemreap'] = { rev: 1, state: { advances: [{ id: 'a1', fund: 'min|DBS', who: 'Bib', date: '2026-11-18', amt: 100, memo: 'Books' }, { id: 'a2', fund: 'min|DTS', who: 'Dee', date: '2026-11-18', amt: 90, memo: 'Coffee' }] } };
ok('the advances the office gave IT', (await T('bib', 'dbs', 'dtsBoard')).finAdvances.map((x) => x.id).join() === 'a1' && (await raw('dtsBoard', 'dee', '1234')).finAdvances.map((x) => x.id).join() === 'a2' && (await T('bib', 'dbs', 'dtsAdvSpendsSave', 'a2', { schoolId: sc, spends: [] })).err === 'not_found');
r = await T('bib', 'dbs', 'dtsAdvSpendsSave', 'a1', { schoolId: sc, spends: [{ date: '2026-11-19', amount: 60, memo: 'Bibles', category: 'supplies', hasReceipt: true }] }); mem['fin2:siemreap'].state.advances[0].settled = { date: '2026-11-20', spent: 60, returned: 40 }; d = await T('bib', 'dbs', 'dtsBoard'); ok('settled: its spend is an expense, once', r.ok && d.fin.filter((x) => x.kind === 'expense').length === 1 && (await T('bib', 'dbs', 'dtsBoard')).fin.length === 2);
/* students */
ok('its students’ details; never another school’s student', (await T('bib', 'dbs', 'dtsStudentSave', 'c1', { oneOnOne: 'bib' })).ok && (await T('bib', 'dbs', 'dtsStudentSave', 'c3', { oneOnOne: 'bib' })).err === 'not_found' && (await T('bib', 'dbs', 'dtsMark', ['c4'], { graduated: '2026-11-19' })).changed === 0);
ok('the log names the right school', mem.candidates.find((c) => c.id === 'c1').log.some((l) => /^DBS: /.test(l.text)));
await T('bib', 'dbs', 'dtsMark', ['c2'], { graduated: '2026-11-19', potentialStaff: true }); r = await T('bib', 'dbs', 'dtsToStaff', ['c2']); ok('a graduate on to the staff pipeline, from DBS', r.moved === 1 && mem.candidates.some((c) => c.type === 'staff' && c.source === 'DBS graduate'), r.err);
ok('Poipet’s DBS: its own', names(await T('pib', 'dbs', 'dtsBoard')) === 'Poi Dibs' && (await T('pib', 'dbs', 'dtsBoard')).db.schools.length === 0);
/* SOMD */
d = await T('ser', 'somd', 'dtsBoard'); ok('SOMD: a school with no applications', d.ok && d.tool.students === false && d.students.length === 0); r = await T('ser', 'somd', 'dtsDbSave', 'school', { year: 2027, name: 'SOMD' }); r = await T('ser', 'somd', 'dtsDbSave', 'resp', { schoolId: r.id, title: 'Book the room', when: 'before', staff: ['ser'] }); ok('… with its own responsibilities', r.ok && r.db.resp.length === 1);
/* Hospitality */
const h = await raw('getHospitality', 'adm', '1234'), g = (h.requests || []).filter((x) => x.kind === 'school').map((x) => x.name); ok('SR Hospitality sees each school with dates as a group to house', g.some((n) => /DBS/.test(n)) && g.some((n) => /DTS/.test(n)), g);
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
