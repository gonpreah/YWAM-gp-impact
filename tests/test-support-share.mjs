/* Support raising: one tracker for a husband and wife (Nov 2026, Uriah), against the real api.js. Nothing is shared until
   the other says yes; then both read and change one list (the two merged); a mentor's totals and the boot's follow it;
   nobody else is let in; stopping leaves each a copy; one can't share with two people at once. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('supshare');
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
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  withPin({ id: 'st_h', name: 'Hal Husband', username: 'hal', support: { goal: 1500, partners: [{ name: 'Grace Church', amount: 200, freq: 'month', status: 'giving', channel: 'via GP' }], mentorVisible: true } }),
  withPin({ id: 'st_w', name: 'Wren Wife', username: 'wren', mentorId: 'st_m', mentorStatus: 'approved',
    support: { goal: 1000, partners: [{ name: 'Grace Church', amount: 200, freq: 'month', status: 'giving', channel: 'via GP' }, { name: 'Aunt May', amount: 50, freq: 'month', status: 'giving' }], giving: [{ name: 'Sokha', amount: 20, freq: 'month' }] } }),
  withPin({ id: 'st_o', name: 'Otto Other', username: 'otto' }),
  withPin({ id: 'st_m', name: 'Mia Mentor', username: 'mia' }),
  withPin({ id: 'st_app', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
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
const names = (d) => (d.support.partners || []).map((p) => p.name).sort().join(', ');

console.log('=== asking ===');
ok('asking for an applicant is refused', (await call('supportShareAsk', ['hal', '1234', 'st_app'])).err === 'no_person');
ok('asking for yourself is refused', (await call('supportShareAsk', ['hal', '1234', 'st_h'])).err === 'no_person');
let d = await call('supportShareAsk', ['hal', '1234', 'st_w']);
ok('Hal asks Wren: his page says he is waiting', d.ok && d.share.state === 'asked' && d.share.with.name === 'Wren Wife');
d = await call('getMySupport', ['wren', '1234']);
ok('Wren sees the ask — and still only her own list', d.share.state === 'invited' && d.share.with.name === 'Hal Husband' && names(d) === 'Aunt May, Grace Church' && d.support.goal === 1000);
ok('someone else can’t answer it', (await call('supportShareAnswer', ['otto', '1234', true])).err === 'no_invite');
ok('nobody can ask Wren while she has an ask waiting', (await call('supportShareAsk', ['otto', '1234', 'st_w'])).err === 'they_share');

console.log('=== a no, then a yes ===');
d = await call('supportShareAnswer', ['wren', '1234', false]);
ok('Wren says not now: nothing shared, both back to none', d.share.state === 'none' && (await call('getMySupport', ['hal', '1234'])).share.state === 'none');
await call('supportShareAsk', ['hal', '1234', 'st_w']);
d = await call('supportShareAnswer', ['wren', '1234', true]);
ok('Wren says yes: one list, the two put together (Grace Church once), goals added up', d.share.state === 'on' && names(d) === 'Aunt May, Grace Church' && d.support.goal === 2500 && d.support.giving.length === 1, names(d) + ' · ' + d.support.goal);
const h = await call('getMySupport', ['hal', '1234']);
ok('Hal sees the same list', h.share.state === 'on' && names(h) === 'Aunt May, Grace Church' && h.support.goal === 2500);

console.log('=== both change one list ===');
const next = JSON.parse(JSON.stringify(h.support)); next.partners.push({ name: 'New Friend', amount: 30, freq: 'month', status: 'giving' });
await call('saveMySupport', ['hal', '1234', next]);
d = await call('getMySupport', ['wren', '1234']);
ok('Hal adds a partner; Wren sees it', names(d).includes('New Friend'));
const n2 = JSON.parse(JSON.stringify(d.support)); n2.goal = 2600;
await call('saveMySupport', ['wren', '1234', n2]);
ok('Wren changes the goal; Hal sees it', (await call('getMySupport', ['hal', '1234'])).support.goal === 2600);
ok('Otto still sees only his own (empty) list', (await call('getMySupport', ['otto', '1234'])).support.partners.length === 0);
ok('one can’t share with someone else on top', (await call('supportShareAsk', ['hal', '1234', 'st_o'])).err === 'already_shared');

console.log('=== the boot and the mentor follow the shared list ===');
const boot = await call('getMyBoot', ['wren', '1234']);
ok('Wren’s My Home totals are the couple’s', boot.supportSummary && boot.supportSummary.goal === 2600 && boot.supportSummary.pledged === 280, JSON.stringify(boot.supportSummary));
const ml = await call('getMenteeLogs', ['mia', '1234', 'st_w']);
ok('her mentor sees the couple’s totals (Hal had said a mentor may) — never the names', ml.support && ml.support.goal === 2600 && !JSON.stringify(ml.support).includes('Aunt May'), JSON.stringify(ml.support));

console.log('=== stopping ===');
d = await call('supportShareStop', ['wren', '1234']);
ok('Wren stops: she keeps a copy', d.share.state === 'none' && names(d) === 'Aunt May, Grace Church, New Friend');
const h2 = await call('getMySupport', ['hal', '1234']);
ok('… and so does Hal; they are apart again', h2.share.state === 'none' && names(h2) === 'Aunt May, Grace Church, New Friend');
const n3 = JSON.parse(JSON.stringify(h2.support)); n3.partners = n3.partners.filter((p) => p.name !== 'Aunt May');
await call('saveMySupport', ['hal', '1234', n3]);
ok('a change by one no longer reaches the other', names(await call('getMySupport', ['wren', '1234'])).includes('Aunt May'));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
