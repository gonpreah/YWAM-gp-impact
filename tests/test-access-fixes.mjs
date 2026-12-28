/* The access audit of Nov 2026, and Andrew's "where someone serves is set by an admin or the quarter's structure", held
   against the real api.js:
   · nobody moves themselves (campus, department, ministry, other ministries) once their profile is set up;
   · an admin's placements are overrides the structure keeps (other ministries, leaders), a main ministry held until a
     later quarter goes live;
   · the leaders whose role opens more of the app (Finances, Outreach Teams, the schools, Hospitality) only an admin sets;
   · the public getData has no staff-debt totals and no survey token that lasts past a quarter;
   · the public roster has no usernames or mentor pairings;
   · HR → Candidates follows the portal's scope; HR can't archive an admin; a new couple-check-up counsellor needs both. */
import { weekYearOf } from './clock.mjs';
import { REPO, PUBLIC, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('access-fixes');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const h = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const P = (o) => ({ campus: 'poipet', active: true, role: '', ...o, pinSalt: o.id, pinHash: h('1234', o.id) });
mem.staff = [
  P({ id: 'ad', name: 'Uriah Admin', username: 'uriah', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  P({ id: 'cl', name: 'Vanna Lead', username: 'vanna', dept: 'Campus Leadership', ministry: 'Community Service' }),
  P({ id: 'a', name: 'Rith Sam', username: 'rith', dept: 'Community Service', ministry: 'Cafe', mentorId: 'cl', mentorStatus: 'approved', surveyToken: 'TOKEN-RITH' }),
  P({ id: 'b', name: 'Maly Ouk', username: 'maly', dept: 'Community Service', ministry: 'Cafe' }),
  P({ id: 'n', name: 'New Person', username: 'newp', dept: '', ministry: '', setupTodo: true }),
  P({ id: 'hr', name: 'Hana HR', username: 'hana', dept: 'Skills Training', ministry: 'Culinary', hr: true }),
  P({ id: 'dts', name: 'Dee School', username: 'dee', campus: 'siemreap', dept: 'Leadership Development', ministry: 'GPDTS' }),
];
const prof = id => mem.staff.find(x => x.id === id);
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json();
}
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + x : '')); } };

console.log('=== your own main ministry is yours to change; the rest is not ===');
let r = await call('updateProfile', ['rith', '1234', { campus: 'siemreap', dept: 'Skills Training', ministry: 'Technical', ministries: ['Youth Education|YDC'], name: 'Rith S.' }]);
ok('a set-up profile saves the rest (the name) …', r.ok && prof('a').name === 'Rith S.');
ok('… and the main department and ministry (Dec 2026, Uriah), but not campus or other ministries', prof('a').campus === 'poipet' && prof('a').ministry === 'Technical' && !(prof('a').ministries || []).length, JSON.stringify([prof('a').campus, prof('a').dept, prof('a').ministry, prof('a').ministries]));
await call('updateProfile', ['rith', '1234', { dept: 'Community Service', ministry: 'Cafe' }]);
for (const [d, m] of [['Skills Training', 'Finances'], ['Youth Education', 'YDC'], ['Community Service', 'GP Education'], ['Leadership Development', 'DTS'], ['Leadership Development', 'DBS']]) {
  r = await call('updateProfile', ['rith', '1234', { dept: d, ministry: m }]);
  ok(m + ' waits for an admin', r.ok && r.cltPending === true && prof('a').ministry === 'Cafe' && prof('a').cltRequest.dept === d && r.profile.cltRequest.ministry === m, JSON.stringify(prof('a').cltRequest));
}
r = await call('updateProfile', ['rith', '1234', { ministry: 'GP Education' }]); ok('… nor by naming the ministry alone', prof('a').ministry === 'Cafe' && r.cltPending === true);
await call('updateProfile', ['rith', '1234', { dept: 'Skills Training', ministry: 'Finances' }]);
r = await call('fin2Get', ['rith', '1234', 'poipet']); ok('… and the finance tool stays shut meanwhile', r.ok === false || !r.canEdit);
r = await call('adminDecideCltRequest', ['uriah', '1234', 'a', true]); ok('an admin’s yes moves them there', r.ok && prof('a').dept === 'Skills Training' && prof('a').ministry === 'Finances' && !prof('a').cltRequest);
await call('updateProfile', ['rith', '1234', { dept: 'Community Service', ministry: 'Cafe' }]);
ok('… and back again', prof('a').ministry === 'Cafe' && prof('a').dept === 'Community Service');
r = await call('updateProfile', ['newp', '1234', { campus: 'poipet', dept: 'Youth Education', ministry: 'YDC', setupDone: true }]);
ok('a new person who picks a school in the steps after sign-up waits for an admin', r.ok && r.cltPending === true && prof('n').ministry !== 'YDC' && prof('n').cltRequest.ministry === 'YDC' && !prof('n').setupTodo, JSON.stringify(prof('n')));
prof('n').setupTodo = true; r = await call('updateProfile', ['newp', '1234', { ministries: ['Youth Education|YDC', 'Skills Training|Finances', 'Community Service|Cafe'] }]);
ok('… nor through other ministries', JSON.stringify(prof('n').ministries) === '["Community Service|Cafe"]', JSON.stringify(prof('n').ministries)); prof('n').ministries = []; delete prof('n').setupTodo;
await call('adminDecideCltRequest', ['uriah', '1234', 'n', true]); ok('… until the admin says yes', prof('n').ministry === 'YDC');
r = await call('updateProfile', ['newp', '1234', { dept: 'Youth Education', ministry: 'Worship' }]);
ok('… and can change it later', prof('n').ministry === 'Worship'); await call('updateProfile', ['newp', '1234', { dept: 'Youth Education', ministry: 'YDC' }]); await call('adminDecideCltRequest', ['uriah', '1234', 'n', true]);
r = await call('updateProfile', ['newp', '1234', { dept: 'Campus Leadership', ministry: 'Campus Director' }]);
ok('… but Campus Leadership waits for an admin', r.cltPending === true && prof('n').dept === 'Youth Education' && !!prof('n').cltRequest); await call('updateProfile', ['newp', '1234', { cancelCltRequest: true }]);

console.log('=== an admin’s placements stand apart from the structure ===');
const st = await call('getStructure', ['vanna', '1234', 'poipet']);
const Y = st.year, Q = st.quarter, NY = Q === 4 ? Y + 1 : Y, NQ = Q === 4 ? 1 : Q + 1;
r = await call('adminUpdateStaff', ['uriah', '1234', 'b', { ministries: ['Youth Education|Worship'], leads: ['Community Service|Cafe'] }]);
ok('an admin adds Maly to Worship and makes her the Cafe’s leader — kept as theirs', r.ok && JSON.stringify(prof('b').adminSet.also) === '["Youth Education|Worship"]' && JSON.stringify(prof('b').adminSet.leads) === '["Community Service|Cafe"]', JSON.stringify(prof('b').adminSet));
r = await call('adminUpdateStaff', ['uriah', '1234', 'a', { dept: 'Youth Education', ministry: 'YDC' }]);
ok('an admin moves Rith to YDC — held as an admin’s main ministry for this quarter', r.ok && prof('a').ministry === 'YDC' && prof('a').adminSet.main.ministry === 'YDC' && prof('a').adminSet.main.q === Q, JSON.stringify(prof('a').adminSet));
r = await call('teamRoster', ['vanna', '1234']);
const mb = (r || []).find(p => p.id === 'b');
ok('the structure board is told which of Maly’s are the admin’s (so it starts from the rest)', mb && JSON.stringify(mb.adminAlso) === '["Youth Education|Worship"]' && JSON.stringify(mb.adminLeads) === '["Community Service|Cafe"]');
// this quarter's structure: Rith in the Cafe, Maly in the Cafe with no second job and no leading
const place = { a: { dept: 'Community Service', ministry: 'Cafe' }, b: { dept: 'Community Service', ministry: 'Cafe' } };
r = await call('saveStructurePlan', ['vanna', '1234', 'poipet', Y, Q, {}, place, { 'Community Service|Cafe': [] }, [], null, { b: [] }]);
r = await call('applyStructure', ['vanna', '1234', 'poipet', Y, Q, {}]);
ok('this quarter made live: Rith stays where the admin put him', prof('a').ministry === 'YDC', JSON.stringify(r).slice(0, 200));
ok('… Maly keeps the admin’s second job and leading', (prof('b').ministries || []).indexOf('Youth Education|Worship') > -1 && (prof('b').leads || []).indexOf('Community Service|Cafe') > -1, JSON.stringify([prof('b').ministries, prof('b').leads]));
r = await call('applyStructure', ['vanna', '1234', 'poipet', Y, Q, { dry: true }]);
ok('… and nobody “differs” because of it', r.ok && !r.changes.some(c => c.id === 'a' || c.id === 'b'), JSON.stringify(r.changes));
r = await call('saveStructurePlan', ['vanna', '1234', 'poipet', NY, NQ, {}, place, null, [], null, null]);
r = await call('applyStructure', ['vanna', '1234', 'poipet', NY, NQ, {}]);
ok('next quarter made live: the structure places Rith again, and the admin’s hold is gone', prof('a').ministry === 'Cafe' && !(prof('a').adminSet && prof('a').adminSet.main), JSON.stringify([prof('a').ministry, prof('a').adminSet]));
r = await call('adminUpdateStaff', ['uriah', '1234', 'a', { dept: 'Youth Education', ministry: 'YDC' }]);
r = await call('adminUpdateStaff', ['uriah', '1234', 'a', { adminMain: false }]);
ok('“Hand it back to the structure” takes the hold off', r.ok && !(prof('a').adminSet && prof('a').adminSet.main));

console.log('=== leaders only an admin sets ===');
r = await call('setMinistryLeader', ['vanna', '1234', 'Skills Training', 'Finances', 'cl', true]);
ok('Campus Leadership can’t make anyone (themselves included) the Finances leader', r.ok === false && r.err === 'admin_only' && !(prof('cl').leads || []).includes('Skills Training|Finances'));
r = await call('setMinistryLeader', ['vanna', '1234', 'Leadership Development', 'GPDTS', 'b', true]);
ok('… nor a school’s leader (portal access)', r.ok === false && r.err === 'admin_only');
r = await call('setMinistryLeader', ['vanna', '1234', 'Community Service', 'Sry Noi', 'b', true]);
ok('… other ministries as before', r.ok === true);
r = await call('setMinistryLeader', ['uriah', '1234', 'Skills Training', 'Finances', 'hr', true]);
ok('an admin can', r.ok === true && prof('hr').leads.includes('Skills Training|Finances'));
r = await call('saveStructurePlan', ['vanna', '1234', 'poipet', NY, NQ, {}, place, { 'Skills Training|Finances': ['b'], 'Community Service|Cafe': ['b'] }, [], null, null]);
r = await call('applyStructure', ['vanna', '1234', 'poipet', NY, NQ, {}]);
ok('the structure made live by Campus Leadership doesn’t add a Finances leader — or take Hana off', !(prof('b').leads || []).includes('Skills Training|Finances') && prof('hr').leads.includes('Skills Training|Finances') && prof('b').leads.includes('Community Service|Cafe'), JSON.stringify([prof('b').leads, prof('hr').leads]));
const srv = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8'), page = fs.readFileSync(PUBLIC + '/teams/04-ministry-strengths.js', 'utf8');
const body = (src, name) => (src.match(new RegExp('function ' + name + '\\(k\\)\\s*\\{([\\s\\S]*?)\\n\\}')) || [])[1] || '';
const norm = s => s.replace(/\bconst\b|\bvar\b/g, 'V').replace(/\s+/g, '').replace(/"/g, "'");
ok('the page’s list of admin-only leaders is the server’s', norm(body(srv, 'rightsLeadKey_')) === norm(body(page, 'rightsLeadKeyClient_')) && body(srv, 'rightsLeadKey_').length > 50);

console.log('=== what anyone on the internet gets ===');
mem.entries = [{ campus: 'poipet', dept: 'Campus Leadership', ministry: 'Community Service', metric: 'Staff Debt ($)', week: 10, value: 1234, year: weekYearOf(new Date()) },
  { campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', metric: 'Cups Sold', week: 10, value: 40, year: weekYearOf(new Date()) }];
r = await call('getData', ['']);
const pub = JSON.stringify(r);
ok('no staff-debt totals in the public figures (the rest are there)', !pub.includes('Staff Debt') && pub.includes('Cups Sold'));
r = await call('getData', ['leadercode']);
ok('… the leadership code still sees them', JSON.stringify(r).includes('Staff Debt'));
const yr = r.year;
mem.survey = [{ campus: 'poipet', week: 5, year: yr, device: 'TOKEN-RITH', lonely: 3 }, { campus: 'poipet', week: 6, year: yr, device: 'TOKEN-RITH', lonely: 3 }, { campus: 'poipet', week: 20, year: yr, device: 'TOKEN-RITH', lonely: 3 }];
r = await call('getData', ['']);
const tags = r.survey.map(x => x.device);
ok('a check-in’s tag is never the survey token', !JSON.stringify(r.survey).includes('TOKEN-RITH'));
ok('… one person’s weeks share it within a quarter, and it changes the next quarter', tags[0] === tags[1] && tags[0] !== tags[2] && tags[0].length > 8, tags.join());
r = await call('teamRoster', []);
ok('the public roster has no usernames or mentor pairings', Array.isArray(r) && r.length && r.every(p => !('username' in p) && !('mentorId' in p)));
r = await call('teamRoster', ['vanna', '1234']);
ok('… signed in, staff still get them', r.some(p => p.username === 'rith' && p.mentorId === 'cl'));

console.log('=== HR → Candidates, archiving, the couple check-up ===');
mem.candidates = [{ id: 'c1', campus: 'siemreap', type: 'student', school: 'dts', name: 'DTS Student', stage: 'applied' }, { id: 'c2', campus: 'siemreap', type: 'staff', name: 'Staff Applicant', stage: 'applied', notes: 'health: private' }];
r = await call('hrCandidates', ['dee', '1234']);
ok('a GPDTS worker (portal by their ministry) sees only DTS applications', r.ok && r.candidates.map(c => c.id).join() === 'c1', JSON.stringify(r).slice(0, 120));
r = await call('hrCandidates', ['hana', '1234']);
ok('HR sees every one', r.ok && r.candidates.length === 2);
r = await call('hrArchive', ['hana', '1234', 'ad', { reason: 'x' }]);
ok('HR can’t archive an admin', r.ok === false && r.err === 'admin_only' && prof('ad').active);
r = await call('hrArchiveMany', ['hana', '1234', ['ad', 'n'], { reason: 'x' }]);
ok('… not in a batch either (the others are archived)', prof('ad').active && !prof('ad').archived && prof('n').archived);
r = await call('mcStart', ['rith', '1234', { partnerId: 'b', stage: 'engaged' }]);
const mcId = mem.mcheck[0].id, ans = {}; for (let i = 0; i < 50; i++) ans['q' + i] = 3;   // a check-up started now has fifty statements (Dec 2026)
await call('mcAnswer', ['rith', '1234', mcId, ans]); await call('mcAnswer', ['maly', '1234', mcId, ans]);
r = await call('mcSetCounselor', ['rith', '1234', mcId, 'hr']);
ok('after they have answered, one partner alone can’t name a new counsellor', r.ok && r.asked && mem.mcheck[0].counselor !== 'hr');
r = await call('mcList', ['hana', '1234']);
ok('… who sees nothing of it yet', r.ok && !(r.list || []).length);
r = await call('mcSetCounselor', ['maly', '1234', mcId, 'hr']);
ok('when the other partner picks the same person, they are the counsellor', r.ok && mem.mcheck[0].counselor === 'hr');
r = await call('mcSetCounselor', ['rith', '1234', mcId, '']);
ok('either partner alone can take the counsellor off', r.ok && !mem.mcheck[0].counselor);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
