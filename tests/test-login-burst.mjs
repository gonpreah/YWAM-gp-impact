/* The sign-in limit holds against a burst (access audit, Nov 2026).

   The old limit read the lock, checked the PIN, then wrote the failure — so a thousand guesses sent at once all read
   "not locked" and the right 4-digit PIN got through in one go. Now every PIN or password try is counted on the
   account's own counter (loginTry:<username>) BEFORE it is checked. This sends a burst of guesses that includes the
   right PIN and checks it never gets in; that a device token (Google) is never held up by it and is never signed out;
   that a locked PIN user is told 'locked', not 'auth' (which would sign the page out); and that a PIN reset lifts it. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('login-burst');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
const tick=()=>new Promise(r=>setTimeout(r, Math.random()*3));
export function getStore(){ return {
  get: async (k)=>{ await tick(); return (k in mem)?JSON.parse(JSON.stringify(mem[k])):null; },
  setJSON: async (k,v)=>{ await tick(); mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const h = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const TOKEN = crypto.randomBytes(24).toString('hex'), TSALT = 'tsalt';
const seed = () => {
  for (const k of Object.keys(mem)) delete mem[k];
  mem.staff = [
    { id: 'st_a', name: 'Sokha', username: 'sokha', campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', active: true, pinSalt: 'st_a', pinHash: h('2468', 'st_a') },
    { id: 'st_admin', name: 'Uriah', username: 'uriah', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', active: true, isAdmin: true, pinSalt: 'st_admin', pinHash: h('1234', 'st_admin') },
    { id: 'st_g', name: 'Dara', username: 'dara', campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', active: true, pinSalt: 'st_g', pinHash: h('1357', 'st_g'), tokens: [{ hash: h(TOKEN, TSALT), salt: TSALT }] },
  ];
};
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json();
}
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + x : '')); } };

seed();
const guesses = []; for (let i = 2000; i < 2600; i++) guesses.push(String(i).padStart(4, '0'));   // 600 guesses, the right one (2468) among them
const out = await Promise.all(guesses.map(p => call('getMyLogs', ['sokha', p])));
const hits = out.filter(r => r && r.ok !== false && !r.err).length;
ok('a burst of 600 guesses at once (the right PIN among them) gets nobody in', hits === 0, hits + ' got in');
let r = await call('getMyBoot', ['sokha', '2468']);
ok('afterwards the account is locked, even for the right PIN', r.ok === false);
ok('… and it says locked, not auth (the page must not sign them out)', r.err === 'locked', JSON.stringify(r).slice(0, 80));
r = await call('adminResetPin', ['uriah', '1234', 'st_a', '9999']);
r = await call('getMyBoot', ['sokha', '9999']);
ok('an admin’s PIN reset lifts the lock', r.ok !== false, JSON.stringify(r).slice(0, 80));

seed();
for (let i = 0; i < 7; i++) await call('getMyLogs', ['dara', '000' + i]);
r = await call('getMyBoot', ['dara', '1357']);
ok('five bad PINs lock the PIN way in', r.ok === false && r.err === 'locked');
r = await call('getMyBoot', ['dara', TOKEN]);
ok('a Google sign-in (device token) is never held up by it — nobody can sign a Google user out', r.ok !== false && !r.err, JSON.stringify(r).slice(0, 80));
r = await call('getMyBoot', ['dara', crypto.randomBytes(24).toString('hex')]);
ok('a made-up token still gets nothing', r.ok === false && r.err === 'auth');

seed();
const before = Object.keys(mem).length;
await Promise.all(Array.from({ length: 50 }, (_, i) => call('getMyLogs', ['nobody' + i, '1111'])));
ok('made-up usernames write nothing', Object.keys(mem).length === before && !mem.loginThrottle, Object.keys(mem).join());
const fine = await Promise.all(Array.from({ length: 12 }, () => call('getMyLogs', ['sokha', '2468'])));
ok('a person’s own calls at once (12 in parallel, right PIN) all go through', fine.every(x => x && x.ok !== false), JSON.stringify(fine.find(x => x && x.ok === false)));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
