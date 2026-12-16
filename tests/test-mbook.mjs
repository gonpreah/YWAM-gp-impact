/* Month by month (Dec 2026, Andrew), against the real api.js: Culinary's meals, Hospitality's beds and nights, Technical's
   repairs / projects / hours and the Cafe's cups, a month at a time from 2025-01 up to this month; what the app already knows
   (Kitchen Finance's people at each meal, SR Hospitality's bookings, the Cafe's weekly figures) sent beside it; who may
   (the ministry writes, Campus Leadership reads, nobody else; Siem Reap only); clearing a month. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-11-20T10:00:00+07:00');
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('mbook');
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
  W({ id: 'st_cook', name: 'Kim Cook', username: 'kim', dept: 'Skills Training', ministry: 'Culinary' }),
  W({ id: 'st_hosp', name: 'Hana Host', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality' }),
  W({ id: 'st_tech', name: 'Tom Tech', username: 'tom', dept: 'Skills Training', ministry: 'Technical' }),
  W({ id: 'st_ppc', name: 'Pong Poipet', username: 'pong', campus: 'poipet', dept: 'Skills Training', ministry: 'Technical' }),
  W({ id: 'st_ltn', name: 'Lina Teach', username: 'lina', dept: 'Community Service', ministry: 'LTN' }),
  W({ id: 'st_lead', name: 'Leo Lead', username: 'leo', dept: 'Community Service', ministry: 'Sry Noi', leads: ['Community Service|LTN'] }),
  W({ id: 'st_dir', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Community Service' }),
  W({ id: 'st_cd', name: 'Cal Director', username: 'cal', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  W({ id: 'st_cafe', name: 'Cora Cafe', username: 'cora', dept: 'Community Service', ministry: 'Cafe' }),
  W({ id: 'st_pp', name: 'Pich Poipet', username: 'pich', campus: 'poipet', dept: 'Community Service', ministry: 'LTN' }),
  W({ id: 'st_ydc', name: 'Yan Teacher', username: 'yan', dept: 'Youth Education', ministry: 'YDC' }),
  W({ id: 'st_med', name: 'Mey Media', username: 'mey', dept: 'Youth Education', ministry: 'GP Media' }),
  W({ id: 'st_pmed', name: 'Pov Media', username: 'pov', campus: 'poipet', dept: 'Youth Education', ministry: 'GP Media' }),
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

const C = ['Skills Training', 'Culinary'], H = ['Skills Training', 'Hospitality'], T = ['Skills Training', 'Technical'], F = ['Community Service', 'Cafe'];
console.log('=== a fresh book ===');
let a = await call('mbookGet', ['tom', '1234', ...T]);
ok('Technical opens it: three numbers, months from January 2025 to this month', a.ok && a.can.write && a.fields.map((f) => f.k).join() === 'repairs,projects,hours' && a.months[0] === '2025-01' && a.months[a.months.length - 1] === '2026-11', a.months.length);
ok('… nothing entered yet', Object.keys(a.book.m).length === 0);

console.log('\n=== entering a month ===');
a = await call('mbookSave', ['tom', '1234', ...T, '2026-03', { v: { repairs: 14, projects: '2', hours: 61.5, bogus: 9 }, note: 'The roof over the dorm' }]);
ok('March saved: repairs, projects, hours and a note', a.ok && a.book.m['2026-03'].v.repairs === 14 && a.book.m['2026-03'].v.projects === 2 && a.book.m['2026-03'].v.hours === 61.5 && a.book.m['2026-03'].note === 'The roof over the dorm');
ok('… a field it does not have is dropped', !('bogus' in a.book.m['2026-03'].v));
ok('… with who and when', a.book.m['2026-03'].by === 'st_tech' && a.book.m['2026-03'].byName === 'Tom Tech');
ok('an empty box is not entered', (await call('mbookSave', ['tom', '1234', ...T, '2026-04', { v: { repairs: 3, projects: '' } }])).book.m['2026-04'].v.projects === undefined);
ok('a month still to come is refused', (await call('mbookSave', ['tom', '1234', ...T, '2026-12', { v: { repairs: 1 } }])).err === 'bad_month');
ok('… and one before January 2025', (await call('mbookSave', ['tom', '1234', ...T, '2024-12', { v: { repairs: 1 } }])).err === 'bad_month');
ok('… and nonsense', (await call('mbookSave', ['tom', '1234', ...T, '2026-13', { v: { repairs: 1 } }])).err === 'bad_month');
ok('a negative number is not kept', (await call('mbookSave', ['tom', '1234', ...T, '2026-05', { v: { repairs: -4 } }])).book.m['2026-05'] === undefined);
a = await call('mbookSave', ['tom', '1234', ...T, '2026-04', null]);
ok('clearing a month takes it away', a.ok && !a.book.m['2026-04'] && a.book.m['2026-03']);

console.log('\n=== who may ===');
ok('someone in another ministry may not', (await call('mbookGet', ['kim', '1234', ...T])).err === 'not_authorized');
const cd = await call('mbookGet', ['cal', '1234', ...T]);
ok('the Campus Director reads, not writes', cd.ok && cd.can.write === false && cd.book.m['2026-03'] && (await call('mbookSave', ['cal', '1234', ...T, '2026-03', { v: { repairs: 1 } }])).err === 'not_authorized');
ok('Poipet: not yet', (await call('mbookGet', ['pong', '1234', ...T])).err === 'not_here');
ok('an applicant: nothing', !(await call('mbookGet', ['appl', '1234', ...T])).ok);
ok('a ministry without a book', (await call('mbookGet', ['lina', '1234', 'Community Service', 'LTN'])).err === 'bad_ministry');
ok('a wrong PIN', !(await call('mbookGet', ['tom', '9999', ...T])).ok);

console.log('\n=== what the app already knows ===');
/* Kitchen Finance: a week across October / November, 40 at breakfast and lunch, 30 at dinner */
mem['kitchenFin:siemreap'] = { settings: {}, weeks: { '2026-10-26': { heads: { b: 40, l: 40, d: 30 } } } };
a = await call('mbookGet', ['kim', '1234', ...C]);
ok('Culinary: the meals counted from Kitchen Finance — Monday–Saturday 26–31 Oct is six days, Sunday 1 Nov has no meals', a.auto['2026-10'].meals === 40 * 5 + 40 * 5 + 30 * 6 && !(a.auto['2026-11'] && a.auto['2026-11'].meals), JSON.stringify(a.auto));
/* SR Hospitality: a team of 12 arriving 28 Oct for 5 nights, a guest of 2 for 2 nights, a staff member staying */
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [
  { id: 'b1', category: 'team', name: 'Team', from: '2026-10-28', to: '2026-11-02', count: 12, bedIds: [] },
  { id: 'b2', category: 'guest', name: 'Guest', from: '2026-11-10', to: '2026-11-12', count: 1, bedIds: ['x', 'y'] },
  { id: 'b3', category: 'staff', name: 'Staff', from: '2026-01-01', permanent: true, count: 1, bedIds: ['z'] } ] };
a = await call('mbookGet', ['hana', '1234', ...H]);
ok('Hospitality: beds made in the month each booking arrived (a lasting stay is not counted)', a.auto['2026-10'].beds === 12 && a.auto['2026-11'].beds === 2, JSON.stringify(a.auto));
ok('… nights hosted in the months they fall: 4 in October, 1 + 2×2 in November', a.auto['2026-10'].nights === 12 * 4 && a.auto['2026-11'].nights === 12 + 4, JSON.stringify(a.auto));
ok('… what Hospitality types is added to them (add)', a.fields.find((f) => f.k === 'beds').add === true);
/* the Cafe's weekly figures: week 10 of 2026 (2–8 March, Thursday 5 March) */
mem.entries = [{ campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Cups Sold', week: 10, year: 2026, value: 210 },
  { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Cups Sold', week: 11, year: 2026, value: 190 },
  { campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', metric: 'Cups Sold', week: 10, year: 2026, value: 999 },
  { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Events Hosted', week: 10, year: 2026, value: 1 }];
a = await call('mbookGet', ['cora', '1234', ...F]);
ok('the Cafe: its weekly cups and events, each week in the month of its Thursday, this campus only', a.ok && a.auto['2026-03'].cups === 400 && a.auto['2026-03'].events === 1, JSON.stringify(a.auto));
a = await call('mbookSave', ['cora', '1234', ...F, '2025-06', { v: { cups: 1800 } }]);
ok('… and a month before the app counted, typed', a.ok && a.book.m['2025-06'].v.cups === 1800);


console.log('=== By quarter: YDC and GP Media (Dec 2026) ===');
const Y = ['Youth Education', 'YDC'], M = ['Youth Education', 'GP Media'];
a = await call('mbookGet', ['yan', '1234', ...Y]);
ok('YDC: a quarterly book, from 2025-Q1 to this quarter', a.ok && a.per === 'q' && a.months[0] === '2025-Q1' && a.months[a.months.length - 1] === '2026-Q4' && a.months.length === 8, a.months && a.months.join(','));
ok('… its three numbers', a.fields.map(f => f.k).join() === 'students,passed,failed');
a = await call('mbookSave', ['yan', '1234', ...Y, '2026-Q3', { v: { students: 24, passed: 20, failed: 4 } }]);
ok('a quarter is saved', a.ok && a.book.m['2026-Q3'].v.passed === 20);
ok('a quarter still to come is refused', (await call('mbookSave', ['yan', '1234', ...Y, '2027-Q1', { v: { students: 1 } }])).err === 'bad_month');
ok('… and a month', (await call('mbookSave', ['yan', '1234', ...Y, '2026-03', { v: { students: 1 } }])).err === 'bad_month');
ok('… and a year before 2025', (await call('mbookSave', ['yan', '1234', ...Y, '2024', { v: { students: 1 } }])).err === 'bad_month');
a = await call('mbookSave', ['yan', '1234', ...Y, '2026-Q4', { v: { students: 26, passed: 25, failed: 1 } }]);
ok('a second quarter', a.ok && a.book.m['2026-Q4'].v.students === 26);
a = await call('mbookSave', ['pov', '1234', ...M, '2026', { v: { fbViews: 24134730, igViews: 639736, igReach: 145200, fbPosts: 138 }, note: 'Top posts: Mar 16' }]);
ok('Poipet may keep one too, a whole year in one figure, big numbers kept', a.ok && a.book.m['2026'].v.fbViews === 24134730 && a.book.m['2026'].note === 'Top posts: Mar 16');
ok('someone outside GP Media may not', (await call('mbookSave', ['yan', '1234', ...M, '2026-Q1', { v: { fbViews: 1 } }])).err === 'not_authorized');
a = await call('mbookSave', ['mey', '1234', ...M, '2026-Q1', { v: { fbViews: 1000, igReach: 50 } }]);
await call('mbookSave', ['mey', '1234', ...M, '2026-Q2', { v: { fbViews: 2000, igReach: 70 } }]);
ok('the Siem Reap book is its own', a.ok && !a.book.m['2026']);
mem.beta = { open: { recap: { at: 'x', by: 'x' } } };
const rc = await call('getRecap', ['yan', '1234', 2026]);
ok('Our year: YDC is its latest quarter (a level), not added up', rc.ok && rc.qbook.YDC.students === 26 && rc.qbook.YDC.passed === 25 && rc.qbook.YDC.failed === 1, JSON.stringify(rc.qbook));
ok('… GP Media adds its quarters, both campuses, a whole year as entered', rc.qbook['GP Media'].fbViews === 24134730 + 3000 && rc.qbook['GP Media'].fbPosts === 138);
ok('… reach is never added up across quarters (only a whole year counts)', rc.qbook['GP Media'].igReach === 145200);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
