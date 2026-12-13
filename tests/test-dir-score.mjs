/* The Campus Directors' scorecard (api.js dirScore_, teams/60-homew.js) — against the real api.js. Dec 2026 (Uriah): "only put numbers
   that are automatically added up … international … national … divide them across." Nothing typed; nothing names a person.
   Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('dirscore');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
/* last month, on Cambodia's calendar */
const now = new Date(Date.now() + 7 * 3600e3); const lm = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 10));
const LM = lm.toISOString().slice(0, 7), day = (d) => LM + '-' + String(d).padStart(2, '0');
mem.staff = [
  mk({ id: 'icd', name: 'Ivy Intl', username: 'icd', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international', country: 'Canada' }),
  mk({ id: 'ncd', name: 'Nara Nat', username: 'ncd', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }),
  mk({ id: 'i1', name: 'Ian Abroad', username: 'i1', country: 'Germany', mentorId: 'icd', mentorStatus: 'approved', leads: ['Youth Education|Sports'] }),
  mk({ id: 'i2', name: 'Ira Abroad', username: 'i2', country: 'United States' }),
  mk({ id: 'k1', name: 'Kim Khmer', username: 'k1', mentorId: 'ncd', mentorStatus: 'approved' }),
  mk({ id: 'u1', name: 'Una Unsaid', username: 'u1', country: '' }),
  mk({ id: 'mem', name: 'Mo Member', username: 'mem' })
];
mem.oneOnOnes = [
  { id: 'o1', fromId: 'i1', toId: 'icd', menteeId: 'i1', status: 'held', heldOn: day(5) },
  { id: 'o2', fromId: 'i1', toId: 'icd', menteeId: 'i1', status: 'held', heldOn: day(19) },
  { id: 'o3', fromId: 'k1', toId: 'ncd', menteeId: 'k1', status: 'held', heldOn: day(8) },
  { id: 'o4', fromId: 'k1', toId: 'ncd', menteeId: 'k1', status: 'accepted' }
];
mem.lastSeen = { days: { i1: [day(3)], i2: [], k1: [day(4), day(6)] } };
mem['fin2:siemreap'] = { rev: 1, state: { debt: { asOf: day(28), people: [{ name: 'Ian Abroad', staffId: 'i1', b: [100, 50] }, { name: 'Kim Khmer', staffId: 'k1', tot: 30 }] } } };

let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra).slice(0, 400) : '')); } }
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

const I = await call('getDirScore', 'icd', '1234');
ok('the International Campus Director gets the international group only', I.ok && Object.keys(I.groups).join() === 'intl', I);
const g = I.groups.intl;
ok('… its staff: those from another country (the directors themselves are staff too)', g.staff === 3, g);
ok('… their debt from the Finances report', g.debt === 150 && g.owing === 1, g);
ok('… last month’s 1-on-1s, and who had two', g.now.oo === 2 && g.now.oo2 === 1, g.now);
ok('… who used the app', g.now.app === 1, g.now);
ok('… leading a ministry or department, a mentor', g.leaders === 2 && g.mentor === 1, g);
const N = await call('getDirScore', 'ncd', '1234');
ok('the National Campus Director gets the Cambodian group', N.ok && Object.keys(N.groups).join() === 'nat' && N.groups.nat.now.oo === 1 && N.groups.nat.debt === 30, N);
ok('someone who hasn’t said where they’re from is in neither, and said so', N.unsaid === 1);
const M = await call('getDirScore', 'mem', '1234');
ok('anyone else is refused', M.ok === false && M.err === 'not_authorized');
const B = await call('getMyBoot', 'icd', '1234');
ok('the boot carries it to the director', !!(B.dirScore && B.dirScore.groups && B.dirScore.groups.intl));
const Bm = await call('getMyBoot', 'mem', '1234');
ok('… and to nobody else', Bm.dirScore === null || Bm.dirScore === undefined);
ok('nothing in it names a person', !/Ian|Ira|Kim|Una|Abroad|Khmer/.test(JSON.stringify(I) + JSON.stringify(N)));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
