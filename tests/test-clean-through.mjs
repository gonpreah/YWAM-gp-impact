/* The clean-through of Dec 2026: the loopholes a read of the whole server found, each against the real api.js.
   - an empty id with "delete" never removes the last row of a list (invites, outreach logs and events, cafe events)
   - the access code lets a sign-up into the app, never into Campus Leadership
   - a Connect Claude key can't change the email (the email is how Google finds a profile)
   - a plan handed in, then saved with quarters missing, is no longer "handed in" */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('cleanthrough');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, pinSalt: 's' + o.id, pinHash: H('1234', 's' + o.id) }, o);
mem.staff = [
  mk({ id: 'ad1', name: 'Ada Admin', username: 'ada', isAdmin: true, dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'ev1', name: 'Evan Gelist', username: 'evan', ministry: 'Evangelism' }),
  mk({ id: 'st1', name: 'Sopheap Staff', username: 'sopheap' }),
  mk({ id: 'st2', name: 'Dara Other', username: 'dara' }),
];
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); } else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); } }
const callH = async (fn, args, key) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map(key ? [['authorization', 'Bearer ' + key]] : []) }, {}); return (await r.json().catch(() => null)) || {}; };
const call = (fn, args) => callH(fn, args);
const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const addD = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

console.log('=== "delete" with no id removes nothing ===');
let thu = addD(today, 1); while (new Date(thu + 'T12:00:00Z').getUTCDay() !== 4) thu = addD(thu, 1);
let r = await call('cnInvite', ['sopheap', '1234', 'siemreap', '', { date: thu, count: 2, names: 'A and B' }]);
ok('Sopheap invites two people', r.ok === true, r.err);
r = await call('cnInvite', ['dara', '1234', 'siemreap', '', null]);
ok('someone else deleting "nothing" is refused, and her invite is still there', r.ok === false && r.err === 'not_found' && mem['cnInv:siemreap'].inv.length === 1, r.err);
r = await call('localOutLog', ['evan', '1234', 'siemreap', '', { date: today, min: 'Community Service|Evangelism', title: 'Park outreach', nums: { reached: 12 } }]);
ok('Evan logs an outreach', r.ok === true, r.err);
r = await call('localOutLog', ['dara', '1234', 'siemreap', '', null]);
ok('… which nobody deletes with an empty id', r.err === 'not_found' && mem['localOut:siemreap'].logs.length === 1, r.err);
r = await call('localOutSave', ['evan', '1234', 'siemreap', '', { title: 'English corner', kind: 'english', date: addD(today, 3), from: '16:00', to: '17:00' }]);
ok('Evan plans an outreach', r.ok === true, r.err);
r = await call('localOutSave', ['evan', '1234', 'siemreap', '', null]);
ok('… and an empty id deletes none', r.err === 'not_found' && mem['localOut:siemreap'].events.length === 1, r.err);
r = await call('cafeEventPlan', ['sopheap', '1234', '', { name: 'Game night', kind: 'game', date: addD(today, 2), from: '18:00' }]);
ok('the Cafe plans an event', r.ok === true, r.err);
r = await call('cafeEventPlan', ['sopheap', '1234', '', null]);
ok('… and an empty id deletes none', r.err === 'not_found' && mem['cafeEvents:siemreap'].events.length === 1, r.err);

console.log('=== the access code never opens Campus Leadership ===');
r = await call('adminJoinCode', ['ada', '1234', { code: 'open sesame' }]);
ok('an admin sets the code', r.ok === true, r.err);
await call('staffRegister', [{ name: 'Lenny Leader', email: 'lenny@e.com', username: 'lenny', pin: '2468', campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international' }]);
await call('staffRegister', [{ name: 'Cody Cafe', email: 'cody@e.com', username: 'cody', pin: '2468', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe' }]);
r = await call('staffJoinCode', ['lenny', '2468', 'open sesame']);
const lenny = mem.staff.find((x) => x.username === 'lenny');
ok('a sign-up naming Campus Leadership gets in with the code, but not into Campus Leadership', r.ok === true && lenny.active === true && lenny.dept !== 'Campus Leadership' && !lenny.cdKind, JSON.stringify({ d: lenny.dept, m: lenny.ministry }));
ok('… the move waits for an admin instead', !!lenny.cltRequest && lenny.cltRequest.ministry === 'Campus Director' && lenny.cltRequest.cdKind === 'international');
ok('… and the leadership board stays shut', (await call('getLeadBoard', ['lenny', '2468', 'siemreap'])).ok !== true);
r = await call('staffJoinCode', ['cody', '2468', 'open sesame']);
const cody = mem.staff.find((x) => x.username === 'cody');
ok('an ordinary sign-up keeps the place it named', r.ok === true && cody.active === true && !cody.cltRequest, JSON.stringify({ d: cody.dept, m: cody.ministry }));

console.log('=== a Claude key can’t change the email ===');
mem.staff.find((x) => x.id === 'st1').email = 'sopheap@e.com';
r = await call('claudeKeyMake', ['sopheap', '1234']);
const key = r.key;
ok('Sopheap makes a key', /^gpc_[a-f0-9]{48}$/.test(key || ''));
r = await callH('updateProfile', ['', '', { email: 'attacker@e.com', phone: '012 345 678' }], key);
const sop = mem.staff.find((x) => x.id === 'st1');
ok('through the key the rest of the profile saves, the email does not', sop.email === 'sopheap@e.com' && sop.phone === '012 345 678', sop.email);
r = await call('updateProfile', ['sopheap', key, { email: 'attacker@e.com' }]);
ok('… nor with the key in the PIN’s place', mem.staff.find((x) => x.id === 'st1').email === 'sopheap@e.com');
r = await call('updateProfile', ['sopheap', '1234', { email: 'new@e.com' }]);
ok('with her own sign-in she changes it as before', mem.staff.find((x) => x.id === 'st1').email === 'new@e.com', r.err);

console.log('=== a plan changed after handing in ===');
const g = await call('jobPlanGet', ['dara', '1234']);
const y = g.year || g.planYear;
const q = { a: 'Community Service|Cafe', b: 'x:pioneer', note: 'A new thing', gwc: { get: 'yes', want: 'yes', cap: 'yes' } };
const full = { q: { 1: q, 2: q, 3: q, 4: q }, why: 'Because' };
r = await call('jobPlanSave', ['dara', '1234', y, full, true, { yes: true, name: 'Dara Other' }]);
ok('Dara hands a whole plan in', r.ok === true && !!mem.jobPlans[0].submitted, r.err);
r = await call('jobPlanSave', ['dara', '1234', y, full, false]);
ok('saving it again, still whole, leaves it handed in', r.ok === true && !!mem.jobPlans[0].submitted);
r = await call('jobPlanSave', ['dara', '1234', y, { q: { 1: q }, why: '' }, false]);
ok('saved with quarters missing, it is no longer handed in', r.ok === true && !mem.jobPlans[0].submitted);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
