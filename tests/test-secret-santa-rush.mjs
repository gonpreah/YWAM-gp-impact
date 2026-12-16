/* Secret Santa when everyone spins in the same minute (Dec 2026, Uriah: "the clicky thing doesn't pick people's names sometimes").
   Real api.js against a store that is slow and interleaves like the real one, and writes "only if new" in one step: thirty
   people draw at once — everyone gets a name, nobody themselves, nobody is drawn twice, and every draw is kept. Then the
   person someone drew leaves the base: that giver draws again. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

pinNodeClock('2026-12-16T10:00:00+07:00');
const TMP = tmpDir('secret-santa-rush');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
const nap=()=>new Promise(r=>setTimeout(r, 1+Math.random()*6));
export function getStore(){ return {
  get: async (k)=>{ await nap(); return (k in mem)?JSON.parse(JSON.stringify(mem[k])):null; },
  setJSON: async (k,v,o)=>{ await nap();
    if(o && o.onlyIfNew){ if(k in mem) return { modified:false }; mem[k]=JSON.parse(JSON.stringify(v)); return { modified:true, etag:'e' }; }
    mem[k]=JSON.parse(JSON.stringify(v)); return { modified:true, etag:'e' }; },
  delete: async (k)=>{ await nap(); delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const N = 30;
mem.staff = Array.from({ length: N }, (_, i) => ({ id: 'st' + i, name: 'Person ' + i, username: 'u' + i, email: 'u' + i + '@e.com', active: true,
  campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia',
  surveyToken: 'tok' + i, pinSalt: 'st' + i, pinHash: H('1234', 'st' + i) }));
const call = async (fn, ...args) => {
  const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return JSON.parse(await r.text());
};
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}
/* a phone asks again while its reel turns, as the page does */
async function spin(u) {
  for (let i = 0; i < 5; i++) { const r = await call('secretSantaDraw', u, '1234'); if (r.ok && r.to && r.to.name) return r; if (r.err !== 'busy') return r; await new Promise(z => setTimeout(z, 100)); }
  return { ok: false, err: 'busy' };
}
for (let round = 1; round <= 3; round++) {
  delete mem.secretSanta;
  const all = await Promise.all(mem.staff.map(r => spin(r.username)));
  const bad = all.filter(r => !r.ok || !r.to || !r.to.name).length;
  const tos = all.map(r => r.to && r.to.id), self = all.filter((r, i) => r.to && r.to.id === 'st' + i).length;
  ok('round ' + round + ': thirty at once — everyone is given a name', bad === 0, bad + ' without');
  ok('… nobody themselves, nobody drawn twice', self === 0 && new Set(tos).size === N, new Set(tos).size + ' different');
  const picks = (((mem.secretSanta || {})['2026'] || {}).siemreap || {}).picks || {};
  ok('… and every draw is kept, as the person was told', Object.keys(picks).length === N && all.every((r, i) => picks['st' + i] && picks['st' + i].to === (r.to || {}).id), Object.keys(picks).length + ' kept');
  const boots = await Promise.all([0, 7, 19].map(i => call('getMyBoot', 'u' + i, '1234')));
  ok('… and it is still theirs on the next open', boots.every((b, k) => b.secretSanta && b.secretSanta.mine && b.secretSanta.mine.id === tos[[0, 7, 19][k]]));
  ok('… the lock is let go', !Object.keys(mem).some(k => k.startsWith('ssLock:')));
}
{ /* a lock left by a run that died is taken over */
  mem['ssLock:2026:siemreap'] = { id: 'dead', at: Date.now() - 60000 };
  const r = await call('secretSantaDraw', 'u3', '1234');
  ok('a lock left behind by a run that died doesn’t stop the draw', r.ok && !!r.to, JSON.stringify(r).slice(0, 80));
}
{ /* the person I drew leaves the base */
  const picks = mem.secretSanta['2026'].siemreap.picks, was = picks.st5.to;
  mem.staff.find(r => r.id === was).active = false;
  const b = await call('getMyBoot', 'u5', '1234');
  ok('the person I drew left: my boot says to draw again, with no blank name', b.secretSanta && b.secretSanta.mine === null && b.secretSanta.redraw === true);
  const r = await call('secretSantaDraw', 'u5', '1234');
  ok('… and I draw someone who is here', r.ok && r.to && r.to.id !== was && !!r.to.name && r.to.id !== 'st5', JSON.stringify(r.to));
}
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
