/* The access audit's smaller items, fixed (Nov 2026, Andrew: "Yes let's fix. But for the student app, they can open it when
   they're accepted"), against the real api.js:
   1. the old way to enter numbers writes only ministries the person may enter;
   2. a school's staff see only their school's students (and their invite links);
   3. an admin's PIN reset signs every phone out;
   4. a waiting leave request goes to the person's mentor now, not the old one;
   5. a note or prayer shared with "my mentor" stays with that mentor;
   6. a team's faces only while it stays on campus tonight (or for Hospitality / those who work its application);
   7. the student app opens once the student is accepted;
   8. an admin can't switch their own account off;
   9. the leadership and admin codes have a limit on wrong guesses, per caller;
   10. a one-person invite can't make two accounts at the same moment. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('access-fixes-2');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
const tick=()=>new Promise(r=>setTimeout(r, Math.random()*3));
export function getStore(){ return {
  get: async (k)=>{ await tick(); return (k in mem)?JSON.parse(JSON.stringify(mem[k])):null; },
  setJSON: async (k,v,o)=>{ await tick();
    // like the real store: onlyIfNew is checked and written in one step
    if(o && o.onlyIfNew){ if(k in mem) return { modified:false }; mem[k]=JSON.parse(JSON.stringify(v)); return { modified:true, etag:'e' }; }
    mem[k]=JSON.parse(JSON.stringify(v)); return { modified:true, etag:'e' }; },
  delete: async (k)=>{ await tick(); delete mem[k]; },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'the-real-leader-code';
process.env.GP_ADMIN_CODE = 'the-real-admin-code';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const h = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const TOK = crypto.randomBytes(24).toString('hex');
const P = (o) => ({ campus: 'siemreap', active: true, role: '', ...o, pinSalt: o.id, pinHash: h('1234', o.id) });
mem.staff = [
  P({ id: 'ad', name: 'Uriah Admin', username: 'uriah', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  P({ id: 'a', name: 'Rith Sam', username: 'rith', dept: 'Community Service', ministry: 'Cafe', mentorId: 'm1', mentorStatus: 'approved', tokens: [{ hash: h(TOK, 'ts'), salt: 'ts' }] }),
  P({ id: 'm1', name: 'Mentor One', username: 'm1', dept: 'Youth Education', ministry: 'YDC' }),
  P({ id: 'm2', name: 'Mentor Two', username: 'm2', dept: 'Youth Education', ministry: 'Sports' }),
  P({ id: 'dts', name: 'Dee School', username: 'dee', dept: 'Leadership Development', ministry: 'GPDTS' }),
  P({ id: 'plain', name: 'Plain Staff', username: 'plain', dept: 'Community Service', ministry: 'Cafe' }),
  { id: 'app', name: 'Sam Student', username: 'sam@example.org', kind: 'applicant', campus: 'siemreap', active: true, applicant: { type: 'student', school: 'dts', candidateId: 'c_stu' }, pinSalt: 'app', pinHash: h('5678', 'app') },
];
mem.candidates = [
  { id: 'c_stu', campus: 'siemreap', type: 'student', school: 'dts', name: 'Sam Student', stage: 'applied', staffId: 'app' },
  { id: 'c_dts', campus: 'siemreap', type: 'student', school: 'dts', name: 'Dara DTS', stage: 'arrived', portal: { invite: { token: 'INVITE-DTS' } } },
  { id: 'c_dbs', campus: 'siemreap', type: 'student', school: 'dbs', name: 'Bopha DBS', stage: 'arrived', portal: { invite: { token: 'INVITE-DBS' } } },
  { id: 'c_team', campus: 'siemreap', type: 'team', name: 'Team Lead', stage: 'arrived', portal: { form: { answers: { teamName: 'Visiting Team' } } } },
];
const prof = id => mem.staff.find(x => x.id === id);
async function call(fn, args, ip) {
  const headers = new Map(); if (ip) headers.set('x-nf-client-connection-ip', ip);
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers }, {});
  return await res.json();
}
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + x : '')); } };

console.log('=== 1. the old way to enter numbers ===');
let r = await call('saveEntries', ['siemreap', [{ dept: 'Community Service', ministry: 'Cafe', metric: 'Cups Sold', week: 10, value: 5 },
  { dept: 'Campus Leadership', ministry: 'Community Service', metric: 'Staff Debt ($)', week: 10, value: 99999 },
  { dept: 'Youth Education', ministry: 'YDC', metric: 'Youth Enrolled', week: 10, value: 7 }], '', 'plain', '1234']);
const ent = mem.entries || [];
ok('a staff member writes their own ministry’s numbers …', ent.some(e => e.metric === 'Cups Sold' && Number(e.value) === 5));
ok('… and not another ministry’s, nor Campus Leadership’s', !ent.some(e => e.metric === 'Staff Debt ($)') && !ent.some(e => e.metric === 'Youth Enrolled'), JSON.stringify(ent.map(e => e.metric)));

console.log('=== 2. students and their invite links ===');
r = await call('studentsList', ['dee', '1234']);
const ids = r.ok ? [...(r.staying || []).map(x => x.profile && x.profile.candId), ...(r.others || []).map(x => x.candId)].filter(Boolean) : [];
ok('a GPDTS worker (portal through their school) sees only DTS students', r.ok && ids.includes('c_dts') && !ids.includes('c_dbs') && !JSON.stringify(r).includes('INVITE-DBS'), JSON.stringify(r).slice(0, 200));
r = await call('studentsList', ['uriah', '1234']);
ok('an admin sees every one', r.ok && JSON.stringify(r).includes('INVITE-DBS') && JSON.stringify(r).includes('INVITE-DTS'));

console.log('=== 3. a PIN reset signs every phone out ===');
r = await call('getMyLogs', ['rith', TOK]);
ok('Rith’s phone is signed in with Google', r.ok !== false);
await call('adminResetPin', ['uriah', '1234', 'a', '4321']);
r = await call('getMyLogs', ['rith', TOK]);
ok('after an admin resets his PIN, that phone is signed out', r.ok === false);
r = await call('getMyLogs', ['rith', '4321']);
ok('… and the new PIN works', r.ok !== false);

console.log('=== 4. a waiting leave request goes to the mentor now ===');
const today = new Date(Date.now() + 7 * 3600e3), day = d => new Date(today.getTime() + d * 864e5).toISOString().slice(0, 10);
mem.trips = [{ id: 'tr1', staffId: 'a', campus: 'siemreap', from: day(20), to: day(21), days: 2, type: 'personal', reason: 'surgery', coverage: '', mentorId: 'm1', status: 'pending', created: new Date().toISOString() }];
r = await call('getTripRequests', ['m1', '1234']);
ok('Rith’s mentor sees his request', r.ok && r.requests.length === 1);
Object.assign(prof('a'), { mentorId: 'm2', mentorStatus: 'approved' });
r = await call('getTripRequests', ['m1', '1234']);
ok('after he changes mentor, the old mentor no longer sees it (or the reason)', r.ok && r.requests.length === 0 && !JSON.stringify(r).includes('surgery'));
r = await call('respondToTrip', ['m1', '1234', 'tr1', true]);
ok('… and can’t decide it', r.ok === false && mem.trips[0].status === 'pending');
r = await call('getTripRequests', ['m2', '1234']);
ok('the new mentor sees it', r.ok && r.requests.length === 1);
r = await call('respondToTrip', ['m2', '1234', 'tr1', true]);
ok('… and decides it', mem.trips[0].status === 'approved' && mem.trips[0].decidedBy === 'm2');

console.log('=== 5. shared with "my mentor": that mentor ===');
r = await call('savePrayer', ['rith', '4321', { text: 'For my sister', scope: 'mentor' }]);
ok('a prayer for his mentor (Mentor Two) is saved', r.ok !== false);
r = await call('getPrayers', ['m2', '1234']);
ok('Mentor Two sees it', r.ok && r.prayers.some(p => p.text === 'For my sister'));
Object.assign(prof('a'), { mentorId: 'm1', mentorStatus: 'approved' });
r = await call('getPrayers', ['m1', '1234']);
ok('when Mentor One is his mentor again, they don’t see what was written for Mentor Two', r.ok && !r.prayers.some(p => p.text === 'For my sister'));
r = await call('getPrayers', ['m2', '1234']);
ok('… nor does Mentor Two, who isn’t his mentor any more', r.ok && !r.prayers.some(p => p.text === 'For my sister'));

console.log('=== 6. a team’s faces ===');
mem['tphotos:c_team'] = { photos: { leader: { data: 'data:image/jpeg;base64,AAAA' } } };
r = await call('whosHereTeamPhotos', ['plain', '1234', 'c_team']);
ok('a staff member can’t load the faces of a team that isn’t staying tonight', r.ok === false);
mem.teamTrips = [{ id: 'ta_c_team', campus: 'siemreap', candidateId: 'c_team', name: 'Visiting Team', from: day(-2), to: day(3), status: 'active' }];
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [{ id: 'bk1', category: 'team', name: 'Visiting Team', from: day(-2), to: day(3), count: 5, bedIds: [], tripId: 'ta_c_team' }] };
r = await call('whosHereTeamPhotos', ['plain', '1234', 'c_team']);
ok('… and can while it is (Who’s here)', r.ok === true, JSON.stringify(r).slice(0, 120));

console.log('=== 7. the student app opens once they are accepted ===');
r = await call('studentCall', ['sam@example.org', '5678', 'getMyBoot', []]);
ok('a student who has only applied gets “not yet”', r.ok === false && r.err === 'not_yet', JSON.stringify(r).slice(0, 120));
mem.candidates.find(c => c.id === 'c_stu').stage = 'accepted';
r = await call('studentCall', ['sam@example.org', '5678', 'getMyBoot', []]);
ok('… accepted, the app opens', r.ok !== false && r.err !== 'not_yet', JSON.stringify(r).slice(0, 120));

console.log('=== 8. an admin can’t switch themselves off ===');
r = await call('adminSetActive', ['uriah', '1234', 'ad', false]);
ok('refused', r.ok === false && r.err === 'self_off' && prof('ad').active === true);

console.log('=== 9. the codes have a limit on wrong guesses ===');
for (let i = 0; i < 10; i++) await call('getData', ['guess-' + i], '203.0.113.7');
r = await call('getData', ['the-real-leader-code'], '203.0.113.7');
ok('after ten wrong leadership codes from one address, even the right one is refused there for a while', r.leader === false);
r = await call('getData', ['the-real-leader-code'], '198.51.100.9');
ok('… someone else (another address) isn’t locked out', r.leader === true);
r = await call('getData', [''], '203.0.113.7');
ok('… and the public figures still load without a code', r.leader === false && !!r.entries);
for (let i = 0; i < 10; i++) await call('grantAdmin', ['nope-' + i, 'plain', true], '192.0.2.44');
r = await call('grantAdmin', ['the-real-admin-code', 'plain', true], '192.0.2.44');
ok('the admin code too', r.ok === false && !prof('plain').isAdmin);

console.log('=== 10. a one-person invite at the same moment ===');
r = await call('adminMakeInvite', ['uriah', '1234', { campus: 'siemreap', uses: 1, days: 7 }]);
const token = r.token;
const two = await Promise.all(['one', 'two'].map(n => call('staffRegister', [{ name: 'New ' + n, username: 'new' + n, email: n + '@example.org', pin: '2468', invite: token }])));
const made = mem.staff.filter(x => /^new(one|two)$/.test(x.username));
ok('two people opening a one-person link at once: one account, the other told it’s used', made.length === 1 && two.filter(x => x.ok !== false).length === 1 && two.some(x => x.err === 'invite_used'), JSON.stringify(two.map(x => x.err || 'ok')));
r = await call('adminMakeInvite', ['uriah', '1234', { campus: 'siemreap', uses: 2, days: 7 }]);
const tok2 = r.token;
r = await call('staffRegister', [{ name: 'Taken Name', username: 'uriah', email: 'x1@example.org', pin: '2468', invite: tok2 }]);
ok('a sign-up that can’t be made (username taken) gives its use back', r.err === 'taken' && !Object.keys(mem).some(k => k.startsWith('inviteUse:') && mem[k].staffId && !mem.staff.some(x => x.id === mem[k].staffId)), JSON.stringify(r));
r = await call('staffRegister', [{ name: 'Pair One', username: 'pairone', email: 'p1@example.org', pin: '2468', invite: tok2 }]);
const r2 = await call('staffRegister', [{ name: 'Pair Two', username: 'pairtwo', email: 'p2@example.org', pin: '2468', invite: tok2 }]);
const r3 = await call('staffRegister', [{ name: 'Pair Three', username: 'pairthree', email: 'p3@example.org', pin: '2468', invite: tok2 }]);
ok('… so a two-person link still lets two people in, and not a third', r.ok !== false && r2.ok !== false && r3.err === 'invite_used', JSON.stringify([r, r2, r3].map(x => x.err || 'ok')));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
