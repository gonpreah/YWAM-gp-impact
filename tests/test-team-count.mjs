/* A team's head count includes its leaders (Dec 2026, Andrew: "check that for teams that are applying, the number of people on
   the team is including team leaders as well … for better clarity when booking beds").

   Against the real api.js: the application's question says "leaders included"; a team that said fewer than its leader,
   co-leaders and listed members count is counted as all of them in the Teams Database once it lists its people (and the men
   and women follow those listed); SR Hospitality's request carries what the application said, how many lead it and who is
   listed, so the page can say which number the beds follow; a team that has said nothing yet still reads "not in yet". */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('team-count');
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
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const forms = (await import(TMP + '/portal-forms-default.js')).default;
const mem = blobs.__mem;
const H = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');

const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
mem.staff = [
  { id: 'st_h', name: 'Hana Host', username: 'hana', campus: 'siemreap', dept: 'Skills Training', ministry: 'Hospitality', active: true, pinSalt: 'st_h', pinHash: H('1234', 'st_h') },
  { id: 'ap_1', kind: 'applicant', name: 'Lena Leader', username: 'lena', email: 'lena@example.org', campus: 'siemreap', active: true,
    applicant: { type: 'team', school: '', candidateId: 'cand_1' }, pinSalt: 'ap_1', pinHash: H('2468', 'ap_1') },
  { id: 'ap_2', kind: 'applicant', name: 'Nia New', username: 'nia', email: 'nia@example.org', campus: 'siemreap', active: true,
    applicant: { type: 'team', school: '', candidateId: 'cand_2' }, pinSalt: 'ap_2', pinHash: H('2468', 'ap_2') }
];
const ANS = { teamName: 'Harbour Church', location: 'Ohio, USA', leaderName: 'Lena Leader', coLeaders: [{ name: 'Tom Co' }, { name: 'Sue Co' }],
  size: 6, males: 2, females: 4, itinerary: [{ base: true, place: 'Siem Reap', from: day(20), to: day(30) }] };
mem.candidates = [
  { id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Harbour Church', staffId: 'ap_1', stage: 'docs', portal: { submittedAt: '2026-09-01T00:00:00Z', form: { answers: ANS } } },
  { id: 'cand_2', type: 'team', campus: 'siemreap', name: 'New Team', staffId: 'ap_2', stage: 'new', portal: { draft: { teamName: 'New Team', leaderName: 'Nia New', itinerary: [{ base: true, place: 'Siem Reap', from: day(40), to: day(45) }] } } }
];

async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}

console.log('=== the question ===');
const team = forms.team || forms.forms && forms.forms.team;
const qs = [].concat(...(team.sections || []).map(s => s.questions || []));
const qSize = qs.find(q => q.id === 'size'), qM = qs.find(q => q.id === 'males'), qF = qs.find(q => q.id === 'females');
ok('“How many people in total” says the leaders are included, in English and Khmer', /leaders included/.test(qSize.label.en) && /អ្នកដឹកនាំ/.test(qSize.label.km) && /co-leaders/.test(qSize.help.en));
ok('… and so do the men and women', /leaders included/.test(qM.label.en) && /leaders included/.test(qF.label.en));

console.log('\n=== the Teams Database counts the leaders ===');
/* the team lists its members — six people besides the leader and two co-leaders: nine in all, though it said six */
const MEMBERS = [['Ann', 'f'], ['Ben', 'm'], ['Cat', 'f'], ['Dan', 'm'], ['Eve', 'f'], ['Fay', 'f']].map(([n, s], i) => ({ id: 'm' + i, name: n + ' Member', sex: s }));
let r = await call('portalSaveTeamMembers', ['lena', '2468', MEMBERS]);
ok('the team saves its members', r && r.ok === true, JSON.stringify(r).slice(0, 200));
const trip = (mem.teamTrips || []).find(t => t.candidateId === 'cand_1');
ok('the team is counted as the leader, two co-leaders and six members: 9, not the 6 it said', trip && trip.size === 9, trip && trip.size);
ok('… the men and women never fewer than those listed (2 men, 4 women listed)', trip && trip.males === 2 && trip.females === 4, trip && [trip.males, trip.females].join());
/* a team whose total already counts everyone is left as it said */
mem.candidates[0].portal.form.answers = Object.assign({}, ANS, { size: 12, males: 5, females: 7 });
r = await call('portalSaveTeamMembers', ['lena', '2468', MEMBERS]);
const trip2 = (mem.teamTrips || []).find(t => t.candidateId === 'cand_1');
ok('a total that already covers everyone stays as it is', trip2 && trip2.size === 12 && trip2.males === 5 && trip2.females === 7, trip2 && [trip2.size, trip2.males, trip2.females].join());
mem.candidates[0].portal.form.answers = ANS;
await call('portalSaveTeamMembers', ['lena', '2468', MEMBERS]);

console.log('\n=== SR Hospitality’s request says where the number comes from ===');
r = await call('getHospitality', ['hana', '1234', 'siemreap']);
const q = r && r.ok && (r.requests || []).find(x => x.candidateId === 'cand_1');
ok('the request has the team, with its size counting everyone', q && q.size === 9, q && q.size);
ok('… what the application said in total', q && q.said === 6);
ok('… how many lead it (the leader and two co-leaders)', q && q.leaders === 3);
ok('… and the names listed', q && q.people.length === 9);
const q2 = r && r.ok && (r.requests || []).find(x => x.candidateId === 'cand_2');
ok('a team that has said nothing yet is not given a made-up number', !q2 || !q2.size, q2 && q2.size);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
