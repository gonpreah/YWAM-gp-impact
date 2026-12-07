/* Admin → Add people (Dec 2026, Andrew: "make it easier for admin to add new people"), against the real api.js with Google's
   tokeninfo stood in: an admin adds people by name and Gmail — active at once, the campus / department / ministry given, no
   PIN anyone knows, the setup steps still to do; an email already on a profile (however its Gmail is written), the same
   email twice, no name or no email are skipped and said why; only admins; and the person's first Continue with Google with
   that Gmail signs them straight in. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('admin-add');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
  list: async ()=>({ blobs: Object.keys(mem).map(k=>({ key:k })) }),
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';
process.env.GP_GOOGLE_CLIENT_ID = 'cid.apps.googleusercontent.com';
delete process.env.GP_GOOGLE_REDIRECT;
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ active: true, campus: 'siemreap', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  withPin({ id: 'st_admin', name: 'Ada Admin', username: 'ada', email: 'ada@gmail.com', dept: 'Community Service', ministry: 'Cafe', isAdmin: true }),
  withPin({ id: 'st_staff', name: 'Sam Staff', username: 'sam', email: 'Sam.Staff@gmail.com', dept: 'Community Service', ministry: 'Cafe' }),
];
/* Google's tokeninfo, stood in: the token names the account */
const ACCOUNTS = { 'tok-sokha': { email: 'sokha.chan@gmail.com', sub: 'g-sokha' }, 'tok-dara': { email: 'dara@gmail.com', sub: 'g-dara' } };
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.indexOf('tokeninfo') > -1) {
    const tok = decodeURIComponent(u.split('access_token=')[1] || '');
    const a = ACCOUNTS[tok];
    if (!a) return { ok: false, json: async () => ({}) };
    return { ok: true, json: async () => ({ aud: 'cid.apps.googleusercontent.com', email: a.email, email_verified: 'true', expires_in: '3500', sub: a.sub }) };
  }
  if (u.indexOf('userinfo') > -1) return { ok: true, json: async () => ({ name: 'Someone' }) };
  return { ok: false, json: async () => ({}) };
};
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return { status: res.status, body: await res.json().catch(() => null) };
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}


const add = (who, p) => call('adminAddStaff', [who, '1234', p]).then((x) => x.body);
let r = await add('ada', { campus: 'siemreap', dept: 'Skills Training', ministry: 'Culinary', people: [
  { name: '  Sokha   Chan ', email: 'Sokha.Chan@gmail.com' },
  { name: 'Dara Lim', email: 'dara@gmail.com' },
  { name: 'Again Sam', email: 'samstaff@gmail.com' },
  { name: 'Twice Dara', email: 'D.A.R.A@gmail.com' },
  { name: '', email: 'nobody@gmail.com' },
  { name: 'No Mail', email: 'not-an-email' },
] });
ok('two added', r && r.ok && r.added.length === 2 && r.added.map((x) => x.name).join() === 'Sokha Chan,Dara Lim', JSON.stringify(r && r.added));
ok('… an email already on a profile, however its Gmail is written, is skipped and names whose it is', r.skipped.some((x) => x.err === 'email_taken' && x.who === 'Sam Staff'));
ok('… the same Gmail twice in one go is skipped', r.skipped.some((x) => x.err === 'twice' && x.name === 'Twice Dara'));
ok('… no name, and not an email, are skipped', r.skipped.some((x) => x.err === 'no_name') && r.skipped.some((x) => x.err === 'bad_email' && x.name === 'No Mail'));
const sok = mem.staff.find((s) => s.name === 'Sokha Chan');
ok('the new profile is active, on its campus, department and ministry, with the email lower-cased', sok && sok.active === true && sok.campus === 'siemreap' && sok.dept === 'Skills Training' && sok.ministry === 'Culinary' && sok.email === 'sokha.chan@gmail.com');
ok('… no approval waiting, the setup steps still to do, who added them kept', !sok.awaiting && sok.setupTodo === true && sok.addedBy && sok.addedBy.adminId === 'st_admin');
ok('… a username made from the Gmail', sok.username === 'sokhachan' || sok.username === 'sokha.chan', sok.username);
ok('… and no PIN anyone knows', !!sok.pinHash && (await call('staffLogin', [sok.username, '1234'])).body.ok !== true && (await call('staffLogin', [sok.username, '0000'])).body.ok !== true);

r = (await call('staffLoginGoogle', ['tok-sokha'])).body;
ok('their first Continue with Google with that Gmail signs them straight in', r && r.ok && r.user === sok.username, JSON.stringify(r && (r.user || r.err)));
ok('… and the Google account is linked to the profile', mem.staff.find((s) => s.id === sok.id).google.sub === 'g-sokha');
ok('… the app then asks the setup questions', r.staff && r.staff.setupTodo === true);

r = await add('ada', { campus: 'poipet', people: [{ name: 'Sokha Two', email: 'sokhachan@gmail.com' }] });
ok('adding the same Gmail again later is refused', r.ok && r.added.length === 0 && r.skipped[0].err === 'email_taken' && r.skipped[0].who === 'Sokha Chan');
r = await add('ada', { campus: 'poipet', people: [{ name: 'Pich Poipet', email: 'pich@gmail.com' }] });
ok('no department given: the person chooses later', r.ok && r.added.length === 1 && mem.staff.find((s) => s.name === 'Pich Poipet').campus === 'poipet' && mem.staff.find((s) => s.name === 'Pich Poipet').dept === '');
const before = mem.staff.length;
ok('someone not an admin may not', (await add('sam', { campus: 'siemreap', people: [{ name: 'X', email: 'x@gmail.com' }] })).ok === false && mem.staff.length === before);
ok('a wrong PIN may not', (await call('adminAddStaff', ['ada', '9999', { campus: 'siemreap', people: [{ name: 'X', email: 'x@gmail.com' }] }])).body.ok === false);
ok('a campus that is not one is refused', (await add('ada', { campus: 'mars', people: [{ name: 'X', email: 'x@gmail.com' }] })).err === 'campus');
ok('nobody to add', (await add('ada', { campus: 'siemreap', people: [] })).err === 'none');
const many = Array.from({ length: 60 }, (_, i) => ({ name: 'P' + i, email: 'p' + i + '@gmail.com' }));
r = await add('ada', { campus: 'siemreap', people: many });
ok('at most 50 at once', r.ok && r.added.length === 50);
ok('usernames never clash: dara and another dara@… get two', (() => { const u = mem.staff.map((s) => s.username); return new Set(u).size === u.length; })());

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
