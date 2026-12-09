/* YWAM GP (Oct 2026): Campus Leadership titles (International / National Campus
   Director, Director of <department>), YWAM GP roles, and the advisory board —
   kept apart from staff, seen and contactable by every staff member, with its own
   board-only login that opens nothing staff. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('ywam-gp');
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
fs.copyFileSync(REPO + '/netlify/functions/team-seed.js', TMP + '/team-seed.js');
fs.copyFileSync(REPO + '/netlify/functions/portal-forms-default.js', TMP + '/portal-forms-default.js'); // and the portal's shipped forms // api.js imports it
fs.copyFileSync(REPO + '/netlify/functions/legal-docs-default.js', TMP + '/legal-docs-default.js');  // the legal forms teams sign
fs.copyFileSync(REPO + '/netlify/functions/legal-pdf.js', TMP + '/legal-pdf.js');  // and the signed-PDF builder
fs.copyFileSync(REPO + '/netlify/functions/library-audio-lib.js', TMP + '/library-audio-lib.js');  // the Library audio index
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');


const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: '', staffType: 'campus' }, o);
const STAFF = [
  mk({ id: 'st_admin', name: 'Uriah', username: 'uriah', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true, email: 'u@e.com' }),
  mk({ id: 'st_nat', name: 'Sokha', username: 'sokha', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st_cs', name: 'Dara', username: 'dara', dept: 'Campus Leadership', ministry: 'Community Service' }),
  mk({ id: 'st_pp', name: 'Vanna', username: 'vanna', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  mk({ id: 'st_cafe', name: 'Kanha', username: 'kanha', dept: 'Community Service', ministry: 'Cafe', leads: ['Community Service|Cafe'] })
];
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return { status: res.status, body: await res.json().catch(() => null) };
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}
for (const k of Object.keys(mem)) delete mem[k];
mem.staff = STAFF.map((s) => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) }));

/* ---------- Campus Leadership titles ---------- */
let r = await call('adminUpdateStaff', ['uriah', '1234', 'st_admin', { cdKind: 'international', gpRole: 'director' }]);
ok('an admin marks a Campus Director international and puts them on the YWAM GP team as its Director', r.body.ok && r.body.staff.cdKind === 'international' && r.body.staff.gpRole === 'director');
r = await call('adminUpdateStaff', ['uriah', '1234', 'st_cs', { gpRole: 'Chief Wizard' }]);
ok('… only the team\'s places: Director, or a lead for Campuses, Leaders, Music, Media, Education', r.body.ok && r.body.staff.gpRole === '');
await call('adminUpdateStaff', ['uriah', '1234', 'st_pp', { gpRole: 'media' }]);
await call('adminUpdateStaff', ['uriah', '1234', 'st_nat', { cdKind: 'national' }]);
r = await call('adminUpdateStaff', ['uriah', '1234', 'st_cs', { cdKind: 'bogus' }]);
ok('… only international or national', r.body.ok && r.body.staff.cdKind === '');
r = await call('adminUpdateStaff', ['sokha', '1234', 'st_nat', { cdKind: 'international' }]);
ok('… and only an admin', r.body.ok === false && mem.staff.find((x) => x.id === 'st_nat').cdKind === 'national');
r = await call('getYwamGp', ['kanha', '1234']);
const sr = r.body.campuses.find((c) => c.id === 'siemreap'), pp = r.body.campuses.find((c) => c.id === 'poipet');
ok('every staff member gets the titles: International / National Campus Director, Director of <department>',
  r.body.ok && r.body.titles.st_admin === 'International Campus Director' && r.body.titles.st_nat === 'National Campus Director' &&
  r.body.titles.st_cs === 'Director of Community Service' && r.body.titles.st_pp === 'Director of Youth Education' && !r.body.titles.st_cafe, JSON.stringify(r.body.titles));
ok('each campus\'s leadership team, the international director first', sr.clt.map((p) => p.id).join() === 'st_admin,st_nat,st_cs' && pp.clt.map((p) => p.id).join() === 'st_pp');
ok('… with who leads each ministry, and the YWAM GP roles', JSON.stringify(sr.leaders['Community Service|Cafe']) === '["Kanha"]' && r.body.gp.map((p) => p.gpRole).join() === 'director,media' && r.body.gpRoles.join() === 'director,campuses,leaders,music,media,education');
ok('the roster gains nothing new', (await call('teamRoster', ['kanha', '1234'])).body.every((p) => !('cdKind' in p) && !('gpRole' in p)));

/* ---------- the advisory board ---------- */
r = await call('adminSaveBoardMember', ['uriah', '1234', { name: 'Mary Board', role: 'President', email: 'MARY@board.org', phone: '+855 12 345 678', bio: 'Pastor in Phnom Penh.', username: 'mary', newPin: '4321', safeguarding: true }]);
const mary = r.body.board && r.body.board.find((b) => b.name === 'Mary Board');
ok('an admin adds a board member with their own login', r.body.ok && mary && mary.role === 'President' && mary.email === 'mary@board.org' && mary.hasLogin && mary.username === 'mary');
r = await call('adminSaveBoardMember', ['uriah', '1234', { staffId: 'st_admin', role: 'Advisor' }]);
ok('a staff member can sit on the board, linked — their name from their profile, no second login', r.body.ok && r.body.board.some((b) => b.staffId === 'st_admin' && b.name === 'Uriah' && !b.hasLogin));
await call('adminSaveBoardMember', ['uriah', '1234', { name: 'Tom Treasurer', role: 'Treasurer', email: 't@board.org' }]);
r = await call('adminSaveBoardMember', ['uriah', '1234', { name: 'Clash', username: 'kanha', newPin: '1111' }]);
ok('a board username can\'t be a staff one', r.body.ok === false && r.body.err === 'username_taken');
r = await call('staffRegister', [{ username: 'mary', pin: '1234', name: 'X', email: 'x@e.com', campus: 'siemreap', dept: 'Community Service' }]);
ok('… nor a new staff sign-up a board one', r.body.ok === false && r.body.err === 'taken');
r = await call('adminSaveBoardMember', ['kanha', '1234', { name: 'Sneaky' }]);
ok('only an admin manages the board', r.body.ok === false && mem.board.length === 3);
r = await call('getYwamGp', ['kanha', '1234']);
ok('every staff member sees the board, President first, with how to reach them',
  r.body.board.length === 3 && r.body.board[0].role === 'President' && r.body.board[0].email === 'mary@board.org' && r.body.board[0].phone && r.body.board.map((b) => b.role).join() === 'President,Treasurer,Advisor', r.body.board.map((b) => b.role).join());
ok('… and never their login details', r.body.board.every((b) => !('username' in b) && !('pinHash' in b)));
ok('… and which of them are the safeguarding contacts', r.body.board.filter((b) => b.safeguarding).map((b) => b.name).join() === 'Mary Board');

/* ---------- a board member's own view ---------- */
r = await call('boardLogin', ['mary', '4321']);
ok('a board member logs in with their own username and PIN', r.body.ok && r.body.member.name === 'Mary Board');
r = await call('boardLogin', ['mary', '0000']);
ok('… a wrong PIN is refused', r.body.ok === false);
r = await call('getYwamGp', ['mary', '4321']);
ok('… and sees both campuses, their leadership and the board', r.body.ok && r.body.viewer === 'board' && r.body.me.name === 'Mary Board' && r.body.campuses.length === 2 && r.body.board.length === 3);
for (let i = 0; i < 7; i++) await call('getYwamGp', ['mary', '4321']);
ok('… many requests never lock a board member out', (await call('getYwamGp', ['mary', '4321'])).body.ok === true);
const staffFns = [['getMyBoot', ['mary', '4321']], ['getMyLogs', ['mary', '4321']], ['getDeptPulse', ['mary', '4321', 'Community Service']], ['adminListStaff', ['mary', '4321']]];
let closed = true;
for (const [fn, args] of staffFns) { const x = await call(fn, args); if (x.body && (x.body.ok === true || Array.isArray(x.body) && x.body.length)) { closed = false; console.log('open:', fn, JSON.stringify(x.body).slice(0, 160)); } }
ok('a board login opens nothing for staff — no boot, logs, pulse or admin', closed);
ok('… and the roster answers it exactly as it answers someone signed out',
  JSON.stringify((await call('teamRoster', ['mary', '4321'])).body) === JSON.stringify((await call('teamRoster', [])).body));
r = await call('teamRoster', ['kanha', '1234']);
ok('the board is not staff: not in the roster or any headcount', r.body.length === STAFF.length && !r.body.some((p) => /Board|Treasurer/.test(p.name)));
r = await call('getYwamGp', ['', '']);
ok('nobody signed out sees the board', r.body.ok === false);

/* ---------- removing ---------- */
r = await call('adminDeleteBoardMember', ['uriah', '1234', mary.id]);
ok('an admin removes a board member', r.body.ok && r.body.board.length === 2);
r = await call('getYwamGp', ['mary', '4321']);
ok('… whose login then stops working', r.body.ok === false);

/* ---------- Campus Leadership picks its own title — once, in the steps after sign-up (Nov 2026: afterwards an admin or
   the quarter's structure sets where someone serves; Profile & settings only shows it) ---------- */
r = await call('updateProfile', ['vanna', '1234', { dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }]);
ok('a set-up profile can’t change its own title any more', mem.staff.find((x) => x.id === 'st_pp').cdKind !== 'national');
mem.staff.forEach((x) => { if (x.id === 'st_pp' || x.id === 'st_cafe') x.setupTodo = true; });   // the steps after sign-up
r = await call('updateProfile', ['vanna', '1234', { dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }]);
let g = await call('getYwamGp', ['kanha', '1234']);
ok('a Campus Leadership member makes themselves the National Campus Director', r.body.ok && g.body.titles.st_pp === 'National Campus Director');
r = await call('updateProfile', ['vanna', '1234', { dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'emperor' }]);
g = await call('getYwamGp', ['kanha', '1234']);
ok('… only International or National', r.body.ok && g.body.titles.st_pp === 'Campus Director');
r = await call('updateProfile', ['vanna', '1234', { dept: 'Campus Leadership', ministry: 'Youth Education', cdKind: '' }]);
g = await call('getYwamGp', ['kanha', '1234']);
ok('… or Director of a department', r.body.ok && g.body.titles.st_pp === 'Director of Youth Education');

/* ---------- moving yourself INTO Campus Leadership waits for an admin ---------- */
r = await call('updateProfile', ['kanha', '1234', { dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national', phone: '012 999' }]);
let kan = mem.staff.find((x) => x.id === 'st_cafe');
ok('a staff member who picks Campus Leadership is not moved: it becomes a request', r.body.ok && r.body.cltPending === true && kan.dept === 'Community Service' && kan.ministry === 'Cafe' && !kan.cdKind);
ok('… the rest of the profile still saves', kan.phone === '012 999');
ok('… and they can see it waiting', r.body.profile.cltRequest && r.body.profile.cltRequest.ministry === 'Campus Director' && r.body.profile.cltRequest.cdKind === 'national');
g = await call('getYwamGp', ['kanha', '1234']);
ok('… with no title meanwhile', !g.body.titles.st_cafe);
r = await call('updateProfile', ['kanha', '1234', { ministries: ['Campus Leadership|Youth Education', 'Community Service|Hospitality'] }]);
kan = mem.staff.find((x) => x.id === 'st_cafe');
ok('… nor through an extra ministry', !(kan.ministries || []).some((k) => /^Campus Leadership\|/.test(k)));
r = await call('updateProfile', ['kanha', '1234', { dept: 'Community Service', ministry: 'Cafe', phone: '012 998' }]);
kan = mem.staff.find((x) => x.id === 'st_cafe');
ok('saving the profile again keeps the request', !!kan.cltRequest && kan.phone === '012 998');
r = await call('adminDecideCltRequest', ['kanha', '1234', 'st_cafe', true]);
ok('only an admin can approve it', r.body.ok === false && mem.staff.find((x) => x.id === 'st_cafe').dept === 'Community Service');
r = await call('adminListStaff', ['uriah', '1234']);
ok('the admin sees the request', r.body.staff.find((x) => x.id === 'st_cafe').cltRequest.cdKind === 'national');
r = await call('adminDecideCltRequest', ['uriah', '1234', 'st_cafe', true]);
kan = mem.staff.find((x) => x.id === 'st_cafe');
g = await call('getYwamGp', ['kanha', '1234']);
ok('the admin approves: moved, with the title they picked', r.body.ok && kan.dept === 'Campus Leadership' && kan.ministry === 'Campus Director' && kan.cdKind === 'national' && !kan.cltRequest && g.body.titles.st_cafe === 'National Campus Director');
await call('adminUpdateStaff', ['uriah', '1234', 'st_cafe', { dept: 'Community Service', ministry: 'Cafe' }]);
await call('updateProfile', ['kanha', '1234', { dept: 'Campus Leadership', ministry: 'Community Service' }]);
r = await call('adminDecideCltRequest', ['uriah', '1234', 'st_cafe', false]);
kan = mem.staff.find((x) => x.id === 'st_cafe');
ok('… or declines: they stay where they are', r.body.ok && kan.dept === 'Community Service' && !kan.cltRequest);
await call('updateProfile', ['kanha', '1234', { dept: 'Campus Leadership', ministry: 'Community Service' }]);
r = await call('updateProfile', ['kanha', '1234', { cancelCltRequest: true }]);
ok('and someone can cancel their own request', r.body.ok && !r.body.profile.cltRequest && !mem.staff.find((x) => x.id === 'st_cafe').cltRequest);
mem.staff.forEach((x) => { if (x.id === 'st_pp' || x.id === 'st_cafe') delete x.setupTodo; });

/* ---------- several positions for one person (Oct 2026) ---------- */
r = await call('adminUpdateStaff', ['uriah', '1234', 'st_nat', { gpRoles: ['campuses', 'leaders', 'campuses', 'wizard'], board: { on: true, role: 'Secretary' } }]);
ok('one person can hold several YWAM GP places (the same one once, only real ones)', r.body.ok && r.body.staff.gpRoles.join() === 'campuses,leaders' && r.body.staff.gpRole === 'campuses');
let seat = JSON.parse(JSON.stringify(mem.board)).find((b) => b.staffId === 'st_nat');
ok('… and a seat on the Advisory Board, made and linked to them from their account', seat && seat.role === 'Secretary' && seat.active === true && !seat.username);
r = await call('getYwamGp', ['kanha', '1234']);
ok('YWAM GP shows them in each place they hold, and on the board', r.body.gp.filter((p) => p.id === 'st_nat').map((p) => p.gpRole).join() === 'campuses,leaders' && r.body.board.some((b) => b.staffId === 'st_nat' && b.role === 'Secretary'));
r = await call('adminListStaff', ['uriah', '1234']);
const nat = r.body.staff.find((x) => x.id === 'st_nat');
ok('the admin list shows all their positions together', nat.gpRoles.join() === 'campuses,leaders' && nat.board && nat.board.role === 'Secretary' && nat.cdKind === 'national');
r = await call('adminUpdateStaff', ['uriah', '1234', 'st_admin', { gpRole: 'music' }]);
ok('setting one place the old way still works', r.body.ok && r.body.staff.gpRoles.join() === 'music');
r = await call('adminUpdateStaff', ['uriah', '1234', 'st_nat', { board: { on: true, role: 'Treasurer' } }]);
ok('changing their board role keeps the one seat', JSON.parse(JSON.stringify(mem.board)).filter((b) => b.staffId === 'st_nat').length === 1 && JSON.parse(JSON.stringify(mem.board)).find((b) => b.staffId === 'st_nat').role === 'Treasurer');
r = await call('adminUpdateStaff', ['uriah', '1234', 'st_nat', { board: { on: false } }]);
seat = JSON.parse(JSON.stringify(mem.board)).find((b) => b.staffId === 'st_nat');
ok('taking them off the board keeps the record (bio, photo) but not the seat', seat && seat.active === false && !(await call('getYwamGp', ['kanha', '1234'])).body.board.some((b) => b.staffId === 'st_nat'));
r = await call('adminUpdateStaff', ['sokha', '1234', 'st_nat', { gpRoles: ['director'], board: { on: true } }]);
ok('… and only an admin sets any of it', r.body.ok === false && mem.staff.find((x) => x.id === 'st_nat').gpRoles.join() === 'campuses,leaders' && JSON.parse(JSON.stringify(mem.board)).find((b) => b.staffId === 'st_nat').active === false);
ok('the roster still gains nothing', (await call('teamRoster', ['kanha', '1234'])).body.every((p) => !('gpRoles' in p) && !('board' in p)));

/* ---------- YWAM GP's own job titles, and a job in YWAM GP itself (Nov 2026) ---------- */
const U = ['uriah', '1234'], gpOf = async (who) => (await call('getYwamGp', [who || 'kanha', '1234'])).body;
r = await call('adminSaveGpRole', ['kanha', '1234', { en: 'Chief Wizard' }]);
ok('only an admin adds a YWAM GP job title', r.body.ok === false && !mem.gpRolesCustom);
r = await call('adminSaveGpRole', U.concat([{ en: '  New Ministries Lead ', km: 'អ្នកដឹកនាំកិច្ចការបម្រើថ្មី' }]));
const NM = r.body.id;
ok('an admin adds one: a title in English, Khmer if given', r.body.ok && NM === 'c_new_ministries_lead' && r.body.gpRolesCustom.length === 1 && r.body.gpRolesCustom[0].en === 'New Ministries Lead' && /ថ្មី/.test(r.body.gpRolesCustom[0].km));
ok('… not the same title twice, and not an empty one', (await call('adminSaveGpRole', U.concat([{ en: 'new ministries lead' }]))).body.err === 'exists' && (await call('adminSaveGpRole', U.concat([{ en: '  ' }]))).body.err === 'bad_title');
r = await call('adminSaveGpRole', U.concat([{ en: 'Campus Health Lead' }]));
const CH = r.body.id;
r = await call('adminSaveGpRole', U.concat([{ id: CH, en: 'Campus Health & Care Lead' }]));
ok('… and renames one (its id, and whoever holds it, stay)', r.body.ok && r.body.id === CH && r.body.gpRolesCustom.find((x) => x.id === CH).en === 'Campus Health & Care Lead');
let G = await gpOf();
ok('everyone is told the titles: the six built in, then YWAM GP’s own', G.gpRoles.join() === 'director,campuses,leaders,music,media,education,' + NM + ',' + CH && G.gpRolesCustom.length === 2);
r = await call('adminUpdateStaff', U.concat(['st_cafe', { gpRoles: [NM, 'c_made_up', 'wizard'] }]));
ok('a person can be given a title that exists — never one that doesn’t', r.body.ok && r.body.staff.gpRoles.join() === NM);
G = await gpOf();
ok('… and shows under it on the YWAM GP page', G.gp.some((p) => p.id === 'st_cafe' && p.gpRole === NM && !p.home));

r = await call('adminUpdateStaff', U.concat(['st_cs', { gpHome: true }]));
ok('“Works for YWAM GP” needs a YWAM GP role', r.body.ok === false && r.body.err === 'gp_role_needed' && !mem.staff.find((x) => x.id === 'st_cs').gpHome && mem.staff.find((x) => x.id === 'st_cs').dept === 'Campus Leadership');
const beforeGp = await gpOf();
ok('(before) Sokha is Siem Reap’s National Campus Director', beforeGp.campuses.find((c) => c.id === 'siemreap').clt.some((p) => p.id === 'st_nat' && p.title === 'National Campus Director'));
r = await call('adminUpdateStaff', ['sokha', '1234', 'st_nat', { gpHome: true }]);
ok('nobody ticks it for themselves', r.body.ok === false && !mem.staff.find((x) => x.id === 'st_nat').gpHome);
r = await call('updateProfile', ['sokha', '1234', { gpHome: true, gpRoles: ['director'] }]);
ok('… nor through their own profile', !mem.staff.find((x) => x.id === 'st_nat').gpHome && mem.staff.find((x) => x.id === 'st_nat').gpRoles.join() === 'campuses,leaders');
r = await call('adminUpdateStaff', U.concat(['st_nat', { gpHome: true, dept: 'Community Service', ministry: 'Cafe', leads: ['Community Service|Cafe'], ministries: ['Community Service|LTN'], cdKind: 'national' }]));
let sok = mem.staff.find((x) => x.id === 'st_nat');
ok('an admin moves someone to YWAM GP: no campus department, ministry, title, other ministry or ministry led', r.body.ok && r.body.staff.gpHome === true && sok.gpHome === true && sok.dept === '' && sok.ministry === '' && !sok.cdKind && !sok.ministries.length && !sok.leads.length);
ok('… their campus stays (where they live), and what they had is kept to offer back', sok.campus === 'siemreap' && sok.gpWas.dept === 'Campus Leadership' && sok.gpWas.ministry === 'Campus Director' && sok.gpWas.cdKind === 'national' && r.body.staff.gpWas.ministry === 'Campus Director');
G = await gpOf();
const srC = G.campuses.find((c) => c.id === 'siemreap');
ok('they still count in their campus’s staff number', srC.staff === beforeGp.campuses.find((c) => c.id === 'siemreap').staff && srC.staff === 4);
ok('… but hold no seat on its leadership team: the director’s seat is free', !srC.clt.some((p) => p.id === 'st_nat') && !G.titles.st_nat && !srC.clt.some((p) => p.title === 'National Campus Director'));
ok('… listed as YWAM GP team living there, and under their roles with where they live', srC.gpHome.map((p) => p.id).join() === 'st_nat' && G.gp.filter((p) => p.id === 'st_nat').every((p) => p.home === true && p.campus === 'siemreap') && G.gp.filter((p) => p.id === 'st_nat').length === 2);
const rosGp = (await call('teamRoster', ['kanha', '1234'])).body;
ok('the roster keeps them on their campus, marked, and marks nobody else', rosGp.find((p) => p.id === 'st_nat').campus === 'siemreap' && rosGp.find((p) => p.id === 'st_nat').gpHome === true && rosGp.filter((p) => 'gpHome' in p).length === 1);
r = await call('updateProfile', ['sokha', '1234', { dept: 'Community Service', ministry: 'Cafe', ministries: ['Community Service|LTN'], role: 'Starting new things' }]);
sok = mem.staff.find((x) => x.id === 'st_nat');
ok('they cannot give themselves a campus job back (the rest of their profile saves)', r.body.ok && sok.dept === '' && sok.ministry === '' && !sok.ministries.length && sok.role === 'Starting new things' && r.body.staff.gpHome === true);
r = await call('updateProfile', ['sokha', '1234', { dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }]);
ok('… nor ask to move into Campus Leadership', !mem.staff.find((x) => x.id === 'st_nat').cltRequest && r.body.cltPending !== true);
r = await call('setMinistryLeader', U.concat(['Community Service', 'Cafe', 'st_nat', true]));
ok('… nor be made a campus ministry’s leader', r.body.ok === false && r.body.err === 'gp_home');
r = await call('adminUpdateStaff', U.concat(['st_nat', { gpRoles: [] }]));
ok('their last YWAM GP role cannot be taken while YWAM GP is their job', r.body.err === 'gp_role_needed' && mem.staff.find((x) => x.id === 'st_nat').gpRoles.length === 2);

/* the rights they lose, and the reading they gain */
ok('Campus Leadership’s rights are gone: the leadership meeting is not theirs', (await call('getLeadMeeting', ['sokha', '1234'])).body.ok === false);
r = await call('saveRock', ['sokha', '1234', { campus: 'siemreap', dept: 'Campus Leadership', title: 'A leadership rock' }]);
ok('… nor a leadership rock', r.body.ok === false && r.body.err === 'not_authorized');
r = await call('getBoardOverview', ['sokha', '1234']);
ok('they read the big picture of both campuses (as the board does)', r.body.ok && r.body.campuses.poipet && r.body.campuses.siemreap && r.body.me.member === false);
ok('… each campus’s leadership team, to read', (await call('getBoardLeadership', ['sokha', '1234', 'poipet'])).body.ok === true);
r = await call('fin2Get', ['sokha', '1234', 'poipet']);
ok('… and its finances, never to edit', r.body.ok && r.body.canEdit === false && (await call('fin2Save', ['sokha', '1234', 'poipet', {}, 0])).body.ok === false);
ok('… and the quarterly report of the other campus', (await call('getQuarterReport', ['sokha', '1234', 'poipet', new Date().getFullYear(), 4])).body.ok === true);
ok('the Board room stays the board’s', (await call('boardRoom', ['sokha', '1234', 'getLeadBoard', []])).body.err === 'not_authorized');
ok('someone with a YWAM GP title but a campus job reads none of it', (await call('getBoardOverview', ['kanha', '1234'])).body.err === 'not_authorized' && (await call('fin2Get', ['kanha', '1234', 'poipet'])).body.ok !== true);
ok('getYwamGp tells each of them', (await gpOf('sokha')).oversee === true && (await gpOf('kanha')).oversee === false);
r = await call('adminUpdateStaff', U.concat(['st_pp', { gpRoles: ['director'] }]));
ok('YWAM GP’s Director reads it too, with a campus job', (await call('getBoardOverview', ['vanna', '1234'])).body.ok === true && mem.staff.find((x) => x.id === 'st_pp').dept === 'Campus Leadership');

/* YWAM GP's own rocks */
r = await call('saveRock', ['sokha', '1234', { title: 'Start two new ministries' }]);
const gpRock = r.body.ok && r.body.rocks.find((x) => x.title === 'Start two new ministries');
ok('a rock from someone whose job is YWAM GP is YWAM GP’s own', gpRock && gpRock.campus === 'gp' && gpRock.dept === 'YWAM GP' && gpRock.ministry === '');
r = await call('saveRock', ['sokha', '1234', Object.assign({}, gpRock, { status: 'off', owner: 'st_nat' })]);
ok('… they move it and own it', r.body.ok && r.body.rocks.find((x) => x.id === gpRock.id).status === 'off' && r.body.rocks.find((x) => x.id === gpRock.id).owner === 'st_nat');
r = await call('saveRock', ['kanha', '1234', { campus: 'gp', dept: 'YWAM GP', title: 'Sneak' }]);
ok('nobody else writes one — not with a YWAM GP title and a campus job', r.body.ok === false && r.body.err === 'not_authorized');
ok('… nor changes or deletes it', (await call('saveRock', ['kanha', '1234', Object.assign({}, gpRock, { title: 'Mine now' })])).body.ok === false && (await call('deleteRock', ['kanha', '1234', gpRock.id])).body.ok === false);
ok('an admin does', (await call('saveRock', U.concat([{ campus: 'gp', dept: 'YWAM GP', title: 'Both campuses healthy' }]))).body.ok === true);
ok('a made-up place is still refused', (await call('saveRock', U.concat([{ campus: 'gp', dept: 'Community Service', title: 'x' }]))).body.err === 'bad_target' && (await call('saveRock', U.concat([{ campus: 'mars', dept: 'YWAM GP', title: 'x' }]))).body.err === 'bad_target');
ok('every staff member reads YWAM GP’s rocks (their boot)', (await call('getMyBoot', ['kanha', '1234'])).body.rocks.filter((x) => x.campus === 'gp').length === 2);

/* new campus directors, and back again */
r = await call('adminUpdateStaff', U.concat(['st_cafe', { dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }]));
G = await gpOf();
ok('the page’s one pick “Campus Director#international” is the ministry and which one — never saved as written', (await call('adminUpdateStaff', U.concat(['st_cs', { dept: 'Campus Leadership', ministry: 'Campus Director#international' }]))).body.staff.ministry === 'Campus Director' && mem.staff.find((x) => x.id === 'st_cs').cdKind === 'international');
await call('adminUpdateStaff', U.concat(['st_cs', { dept: 'Campus Leadership', ministry: 'Community Service', cdKind: '' }]));
ok('the free seat is given to someone else the usual way', r.body.ok && G.campuses.find((c) => c.id === 'siemreap').clt.some((p) => p.id === 'st_cafe' && p.title === 'National Campus Director'));
r = await call('adminUpdateStaff', U.concat(['st_cafe', { gpHome: true, gpRoles: [CH] }]));
r = await call('adminDeleteGpRole', U.concat([CH]));
ok('a title that is someone’s only YWAM GP job is not removed', r.body.ok === false && r.body.err === 'only_role' && r.body.names.join() === 'Kanha' && mem.gpRolesCustom.length === 2);
await call('adminUpdateStaff', U.concat(['st_cafe', { gpRoles: [CH, NM, 'media'] }]));
ok('only an admin removes one', (await call('adminDeleteGpRole', ['sokha', '1234', CH])).body.ok === false);
r = await call('adminDeleteGpRole', U.concat([CH]));
ok('removed, it comes off whoever held it', r.body.ok && r.body.removedFrom === 1 && r.body.gpRolesCustom.length === 1 && mem.staff.find((x) => x.id === 'st_cafe').gpRoles.join() === NM + ',media');
G = await gpOf();
ok('… and off the YWAM GP page', G.gpRoles.indexOf(CH) === -1 && !G.gp.some((p) => p.gpRole === CH));
mem.staff.find((x) => x.id === 'st_cafe').gpRoles.push('c_ghost');
ok('an id whose title is gone is never listed', !(await gpOf()).gp.some((p) => p.gpRole === 'c_ghost'));
r = await call('adminUpdateStaff', U.concat(['st_nat', { gpHome: false }]));
sok = mem.staff.find((x) => x.id === 'st_nat');
ok('unticked, they are given back the campus job they had', r.body.ok && !sok.gpHome && !sok.gpWas && sok.dept === 'Campus Leadership' && sok.ministry === 'Campus Director' && sok.cdKind === 'national' && r.body.staff.gpHome === false);
ok('… and are staff of that campus’s chart again, without the reading', (await gpOf()).campuses.find((c) => c.id === 'siemreap').clt.some((p) => p.id === 'st_nat') && (await call('getBoardOverview', ['sokha', '1234'])).body.err === 'not_authorized');
r = await call('adminUpdateStaff', U.concat(['st_cafe', { gpHome: false, dept: 'Community Service', ministry: 'LTN' }]));
ok('… or put straight into another one', r.body.ok && r.body.staff.dept === 'Community Service' && r.body.staff.ministry === 'LTN' && !mem.staff.find((x) => x.id === 'st_cafe').gpHome);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
