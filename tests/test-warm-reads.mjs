/* A warm server keeps what it read (Dec 2026, Uriah: "our Netlify credits are burning too fast" — calls took ~1.4 s).
   Each blob's text is kept with its ETag; the next read asks the store "changed since?" and the store sends the body
   only when it has. Tested with a store that behaves like Netlify Blobs' getWithMetadata (304 → data null): the second
   open sends no body for the staff list, and a change made anywhere — by this server or another — is seen at once.
   And a PIN is checked once a call, not once for each part of a boot. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
const TMP = tmpDir('warm-reads');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem = {}, tag = {}; let n = 0; const sent = [];
const put = (k, txt) => { mem[k] = txt; tag[k] = '"e' + (++n) + '"'; };
export function getStore(){ return {
  get: async (k, o) => { if (!(k in mem)) return null; sent.push(k); return (o && o.type === 'json') ? JSON.parse(mem[k]) : mem[k]; },
  getWithMetadata: async (k, o) => { if (!(k in mem)) return null;
    if (o && o.etag && o.etag === tag[k]) return { data: null, etag: flags.weak ? 'W/' + tag[k] : flags.none ? undefined : tag[k], metadata: {} };
    sent.push(k); return { data: (o && o.type === 'json') ? JSON.parse(mem[k]) : mem[k], etag: tag[k], metadata: {} }; },
  setJSON: async (k, v) => { put(k, JSON.stringify(v)); },
  delete: async (k) => { delete mem[k]; delete tag[k]; },
  list: async () => ({ blobs: Object.keys(mem).map(k => ({ key: k })) })
};}
const flags = {}; export const __flags = flags;
export const __put = put; export const __del = (k) => { delete mem[k]; delete tag[k]; };
export const __sent = sent;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js'])
  fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const call = async (fn, ...args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json());
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const person = (id, name) => ({ id, name, username: id, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true, staffType: 'campus',
  pinSalt: id, pinHash: H('1234', id), photo: 'data:image/jpeg;base64,' + 'A'.repeat(40000) });
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + x : '')); } };
const staff = [person('sokha', 'Sokha'), person('dara', 'Dara')];
blobs.__put('staff', JSON.stringify(staff));

let b = await call('getMyBoot', 'sokha', '1234');
ok('the first open reads the staff list from the store', b.ok && blobs.__sent.filter(k => k === 'staff').length === 1);
blobs.__sent.length = 0;
b = await call('getMyBoot', 'sokha', '1234');
ok('the next open on the same server: the store sends no body for anything unchanged', b.ok && blobs.__sent.filter(k => !/^loginTry:/.test(k)).length === 0, blobs.__sent.join(','));
/* the PIN's own counter (a try reserved, then settled) is read from the store directly, as it must be — but once a
   call, not once for each of the dozen parts of a boot (it was ~40 tries, ~80 reads, for one open) */
ok('a PIN is checked once a call: its counter is touched by one try, not one for each part of the boot', blobs.__sent.filter(k => /^loginTry:/.test(k)).length <= 4, blobs.__sent.filter(k => /^loginTry:/.test(k)).length);
ok('… and the answer is the same', b.roster.some(r => r.id === 'dara' && r.name === 'Dara'));

staff[1].name = 'Dara Keo'; blobs.__put('staff', JSON.stringify(staff));   // changed by another server
blobs.__sent.length = 0;
b = await call('getMyBoot', 'sokha', '1234');
ok('a change made elsewhere is seen at the very next read', b.roster.some(r => r.id === 'dara' && r.name === 'Dara Keo') && blobs.__sent.includes('staff'));

const r = await call('saveGoals', 'sokha', '1234', 7, [{ text: 'Pray daily', pct: 40 }]);
b = await call('getMyBoot', 'sokha', '1234');
ok('a write by this server is read back by the next call', r.ok !== false && JSON.stringify(b.goals).indexOf('Pray daily') > -1, JSON.stringify(b.goals).slice(0, 200));

/* a store whose "unchanged" answer carries the ETag in another form, or none: still "unchanged", never "the blob is gone"
   (that would hand every reader an empty staff list and sign everyone out) */
blobs.__flags.weak = true;
b = await call('getMyBoot', 'sokha', '1234');
ok('an "unchanged" answer with the ETag in another form still reads the kept copy', b.ok === true && b.roster.some(r => r.id === 'dara'));
blobs.__flags.weak = false; blobs.__flags.none = true;
b = await call('getMyBoot', 'sokha', '1234');
ok('… and so does one with no ETag at all', b.ok === true && b.roster.some(r => r.id === 'dara'));
blobs.__flags.none = false;

blobs.__del('staff');
b = await call('getMyBoot', 'sokha', '1234');
ok('a blob that is gone reads as gone, not as the kept copy', !b.ok);
blobs.__put('staff', JSON.stringify(staff));
b = await call('getMyBoot', 'sokha', '1234');
ok('… and back again when it returns', b.ok);

blobs.__put('staff', '{not json');
b = await call('getMyBoot', 'sokha', '1234');
ok('a broken blob still reads as missing (never a kept good copy)', !b.ok);
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
