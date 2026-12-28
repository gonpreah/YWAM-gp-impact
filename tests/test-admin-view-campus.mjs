/* Admin → Look at a campus is only a view (Dec 2026, Andrew: "don't physically move that person into that campus … just like
   an eye into it"), against the real api.js: an admin's `view` puts them on that campus for the call alone, never on their
   record; nobody else's view counts; personal saves keep their own campus. Names are made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('admin-view-campus');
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
const P = (o) => ({ campus: 'siemreap', active: true, role: '', ...o, pinSalt: o.id, pinHash: h('1234', o.id) });
mem.staff = [
  P({ id: 'ad', name: 'Ada Admin', username: 'ada', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true, staffType: 'campus' }),
  P({ id: 'pl', name: 'Plain Staff', username: 'plain', dept: 'Community Service', ministry: 'Cafe' }),
  P({ id: 'pp', name: 'Poipet Person', username: 'pp', campus: 'poipet', dept: 'Youth Education', ministry: 'YDC', mentorId: 'pl', mentorStatus: 'approved' }),
  P({ id: 'cl', name: 'Leader Lee', username: 'lee', dept: 'Campus Leadership', ministry: 'Community Service' }),
  P({ id: 'cp', name: 'Poipet Leader', username: 'pl2', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  P({ id: 'gone', name: 'Gone Person', username: 'gone', active: false, archived: { at: '2026-01-01' } }),
  { id: 'app', name: 'An Applicant', username: 'app@example.org', kind: 'applicant', campus: 'siemreap', active: true, pinSalt: 'app', pinHash: h('5678', 'app') },
];
async function call(fn, args, view) {
  const body = view ? { fn, args, view } : { fn, args };
  const res = await api.default({ method: 'POST', json: async () => body, headers: new Map() }, {});
  return await res.json();
}
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + x : '')); } };
const rec = id => mem.staff.find(x => x.id === id);

let r = await call('getMyBoot', ['ada', '1234'], 'poipet');
ok('an admin looking at Poipet is on Poipet for the call, their own campus said beside it', r.ok && r.staff.campus === 'poipet' && r.staff.homeCampus === 'siemreap', JSON.stringify(r.staff && { c: r.staff.campus, h: r.staff.homeCampus }));
ok('… and their staff record still says Siem Reap', rec('ad').campus === 'siemreap');
r = await call('getMinistryFor', ['ada', '1234', 'Youth Education', 'YDC'], 'poipet');
ok('… they can open a Poipet ministry while looking', r.ok !== false, JSON.stringify(r).slice(0, 120));
r = await call('getMinistryFor', ['ada', '1234', 'Youth Education', 'YDC']);
ok('without the view it is their own campus again', r.ok !== false);
r = await call('getMyBoot', ['ada', '1234']);
ok('… the boot says Siem Reap, no home campus beside it', r.staff.campus === 'siemreap' && !r.staff.homeCampus);
r = await call('teamRoster', ['ada', '1234'], 'poipet');
const meIn = (r.staff || r.roster || []).find(x => x.id === 'ad');
ok('in the roster they are still in Siem Reap', !meIn || meIn.campus === 'siemreap', meIn && meIn.campus);
r = await call('getMyBoot', ['plain', '1234'], 'poipet');
ok('anyone who is not an admin: the view is ignored', r.ok && r.staff.campus === 'siemreap' && !r.staff.homeCampus);
r = await call('getMyBoot', ['ada', '1234'], 'atlantis');
ok('a campus that is not one is ignored', r.ok && r.staff.campus === 'siemreap');
await call('saveMyWeek', ['ada', '1234', 30, { mood: 7 }], 'poipet');
const sv = (mem.survey || []).filter(x => x.source === 'weekly');
ok('their own weekly check-in counts in their own campus', sv.every(x => x.campus === 'siemreap'), JSON.stringify(sv.map(x => x.campus)));
ok('no write anywhere moved them', rec('ad').campus === 'siemreap' && !rec('ad').homeCampus);
console.log('=== Campus Leadership → Mentors ===');
r = await call('leadMentors', ['lee', '1234', 'poipet']);
ok('leadership reads their own campus (asking for another is ignored)', r.ok && r.campus === 'siemreap', JSON.stringify(r).slice(0, 80));
const ids = (r.people || []).map(x => x.id).sort().join();
ok('… its active staff, and the mentor of someone there even on another campus; not the archived or applicants', ids === 'ad,cl,pl', ids);
ok('… each with name, place and mentor only', r.people.every(x => !('pinHash' in x) && !('username' in x) && 'mentorId' in x));
r = await call('leadMentors', ['plain', '1234']);
ok('someone outside Campus Leadership is refused', r.ok === false && r.err === 'not_authorized');
r = await call('leadMentors', ['ada', '1234', 'poipet']);
ok('an admin reads either campus, with the mentor from the other campus beside them', r.ok && r.campus === 'poipet' && r.people.some(x => x.id === 'pl' && x.campus === 'siemreap') && r.people.some(x => x.id === 'pp' && x.mentorId === 'pl'));
r = await call('leadSetMentor', ['lee', '1234', 'pl', 'ad', true]);
ok('leadership sets a mentor on their campus, approved', r.ok && rec('pl').mentorId === 'ad' && rec('pl').mentorStatus === 'approved');
r = await call('leadSetMentor', ['lee', '1234', 'pl', 'cl', false]);
ok('… or waiting for the mentor to accept', r.ok && rec('pl').mentorId === 'cl' && rec('pl').mentorStatus === 'pending');
r = await call('leadSetMentor', ['lee', '1234', 'pp', 'cl', true]);
ok('… not for someone on the other campus', r.ok === false && r.err === 'not_authorized' && rec('pp').mentorId === 'pl');
r = await call('leadSetMentor', ['lee', '1234', 'pl', 'pl', true]);
ok('nobody mentors themselves', r.ok === false && r.err === 'self_mentor');
r = await call('leadSetMentor', ['lee', '1234', 'pl', 'gone', true]);
ok('an archived person can\'t be a mentor', r.ok === false && r.err === 'mentor_not_found');
r = await call('leadSetMentor', ['lee', '1234', 'pl', 'app', true]);
ok('nor an applicant', r.ok === false && r.err === 'mentor_not_found');
r = await call('leadSetMentor', ['lee', '1234', 'pl', '', false]);
ok('a mentor can be taken off', r.ok && rec('pl').mentorId === '' && rec('pl').mentorStatus === '');
r = await call('leadSetMentor', ['plain', '1234', 'pl', 'cl', true]);
ok('someone outside Campus Leadership can\'t set one', r.ok === false && rec('pl').mentorId === '');
r = await call('leadSetMentor', ['pl2', '1234', 'pp', 'cp', true]);
ok('Poipet\'s leadership sets Poipet\'s', r.ok && rec('pp').mentorId === 'cp');
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
