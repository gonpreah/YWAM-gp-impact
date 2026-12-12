/* Another YWAM base can run its own copy (Dec 2026, Uriah: "other YWAM bases … fork … they can do anything they want with it").

   Against the real api.js:
   - YWAM GP's own starting data (the imported Siem Reap teams, Siem Reap's rooms) shows only on YWAM GP's own address;
     a copy on another address starts empty, and GP_SEED_DATA=on|off overrides it;
   - a new site has no admin, so the first person in can type the site's admin code on the waiting page and become its
     first admin — and only while no admin exists;
   - the repo carries an MIT licence, and docs/SETUP.md names every setting the functions read. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('fork-ready');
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
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js'])
  fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const seed = (await import(TMP + '/team-seed.js')).default;
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const acct = s => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
const ADMIN = { id: 'st_admin', name: 'Admin', username: 'admin', campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Campus Director', role: '', active: true, isAdmin: true };

async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return { status: res.status, body: await res.json().catch(() => null) };
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
async function counts() {
  const t = await call('getTeamTrips', ['admin', '1234', 'siemreap']);
  const h = await call('getHospitality', ['admin', '1234']);
  return { teams: (t.body && t.body.trips || []).length, rooms: (h.body && h.body.rooms || []).length };
}

console.log('=== what a copy starts with ===');
mem.staff = [acct(ADMIN)];
process.env.URL = 'https://impact.gonpreah.org';
let c = await counts();
ok('YWAM GP’s own site keeps its imported teams and rooms', c.teams === seed.length && c.rooms > 0, JSON.stringify(c));
process.env.URL = 'https://ywam-somewhere.netlify.app';
c = await counts();
ok('another base’s site starts with no teams and no rooms', c.teams === 0 && c.rooms === 0, JSON.stringify(c));
process.env.GP_SEED_DATA = 'on';
c = await counts();
ok('GP_SEED_DATA=on brings them back', c.teams === seed.length && c.rooms > 0);
process.env.URL = 'https://impact.gonpreah.org'; process.env.GP_SEED_DATA = 'off';
c = await counts();
ok('GP_SEED_DATA=off leaves them out, even on YWAM GP’s site', c.teams === 0 && c.rooms === 0);
delete process.env.GP_SEED_DATA;
process.env.URL = 'https://ywam-somewhere.netlify.app';

console.log('=== the first admin of a new site ===');
const NEW = { id: 'st_new', name: 'First Person', username: 'first', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: '', active: false, awaiting: true, setupTodo: true };
const NEXT = { id: 'st_next', name: 'Second Person', username: 'second', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: '', active: false, awaiting: true };
mem.staff = [acct(NEW), acct(NEXT)];
let r = await call('getMyBoot', ['first', '1234']);
ok('the waiting page knows the site has no admin yet', r.body && r.body.awaiting === true && r.body.firstAdmin === true);
r = await call('staffJoinCode', ['first', '1234', 'not-the-code']);
ok('a wrong code doesn’t let them in', r.body && r.body.ok === false);
r = await call('staffJoinCode', ['first', '1234', 'admincode']);
const me = mem.staff.find(s => s.id === 'st_new');
ok('the site’s admin code makes them the first admin', r.body && r.body.ok === true && r.body.firstAdmin === true && me.isAdmin === true && me.active === true && !me.awaiting);
ok('in Campus Leadership, as an admin must be', me.dept === 'Campus Leadership' && me.ministry === 'Campus Director');
r = await call('getMyBoot', ['second', '1234']);
ok('once there is an admin, nobody else is offered it', r.body && r.body.awaiting === true && !r.body.firstAdmin);
r = await call('staffJoinCode', ['second', '1234', 'admincode']);
const two = mem.staff.find(s => s.id === 'st_next');
ok('and the admin code no longer lets anyone in', r.body && r.body.ok === false && !two.isAdmin && two.awaiting === true);
mem.staff = [acct(ADMIN), acct(NEXT)];
r = await call('staffJoinCode', ['second', '1234', 'admincode']);
ok('on a site with admins (YWAM GP’s), the admin code opens nothing', r.body && r.body.ok === false && !mem.staff.find(s => s.id === 'st_next').isAdmin);

console.log('=== the licence and the setup guide ===');
const lic = fs.readFileSync(REPO + '/LICENSE', 'utf8');
ok('an MIT licence', /MIT License/.test(lic) && /Permission is hereby granted, free of charge/.test(lic));
ok('package.json says so', JSON.parse(fs.readFileSync(REPO + '/package.json', 'utf8')).license === 'MIT');
const guide = fs.readFileSync(REPO + '/docs/SETUP.md', 'utf8');
const names = new Set();
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (!f.endsWith('.js')) continue;
  const src = fs.readFileSync(REPO + '/netlify/functions/' + f, 'utf8');
  for (const m of src.matchAll(/process\.env\.([A-Z][A-Z0-9_]+)/g)) names.add(m[1]);
  for (const m of src.matchAll(/process\.env\[\s*'([A-Z][A-Z0-9_]+)'/g)) names.add(m[1] + '<CAMPUS>');
}
// set by Netlify itself, or only pointed elsewhere by the tests
const SKIP = /^(URL|DEPLOY_URL|CONTEXT|SITE_ID|SITE_NAME|NODE_ENV)$|_URL$|_BASE$/;
const missing = [...names].filter(n => !SKIP.test(n)).filter(n => guide.indexOf(n.replace('<CAMPUS>', '')) === -1);
ok('the setup guide names every setting the app reads', missing.length === 0, missing.join(', ') || [...names].length + ' settings');
ok('the README points to the setup guide', /docs\/SETUP\.md/.test(fs.readFileSync(REPO + '/README.md', 'utf8')));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
