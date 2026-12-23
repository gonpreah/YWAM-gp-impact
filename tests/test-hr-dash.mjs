/* HR's Dashboard on the server (api.js "HR's Dashboard on My Ministry", getHrDash): who may open it and for which campus, what each list holds,
   and what never leaves — why someone is away, health, an improvement plan, a birth year, a phone number, an email, a passport, why someone
   left. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2027-01-20T10:00:00+07:00');   // a Wednesday
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('hr-dash');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;

const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const SECRET = { phone: '+855 12 SECRETPHONE', email: 'secret@SECRETMAIL.test' };
const W = (s) => ({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', staffType: 'campus', country: 'Cambodia', username: s.id, surveyToken: 'SECRETTOK_' + s.id, created: '2026-08-01T03:00:00Z', ...SECRET, mentorId: 'han', mentorStatus: 'approved', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
const ct = (signed, years, x) => [{ id: 'c' + signed + years, signed, years, notes: 'SECRETNOTE', files: [], added: signed + '-05T03:00:00Z', ...x }];
mem.staff = [
  W({ id: 'han', name: 'Han Rights', hr: true, dept: 'Skills Training', ministry: 'HR', contracts: ct('2022-02', 5) }),   // ends Feb 2027, five years in February
  W({ id: 'mem', name: 'Mem Ber', dept: 'Skills Training', ministry: 'HR', contracts: ct('2026-01', 2) }),              // in HR, no HR access; one year this month
  W({ id: 'lea', name: 'Lea Lead', dept: 'Campus Leadership', ministry: 'Skills Training', mentorId: '', birthday: '1981-01-22', contracts: ct('2021-05', 9) }),
  W({ id: 'adm', name: 'Ada Admin', isAdmin: true, dept: 'Skills Training', ministry: 'Admin', contracts: ct('2020-06', 10) }),
  W({ id: 'cal', name: 'Cal Fay', country: 'Brazil', staffType: 'yap', birthday: '1999-07-01', contracts: ct('2024-01', 2) }),   // ran out Jan 2026
  W({ id: 'nor', name: 'Nor Nothing', staffType: '', country: '', ministry: '', dept: '', mentorId: 'han', mentorStatus: 'pending', birthday: '2000-02-10' }),   // nothing on file
  W({ id: 'new', name: 'Nia New', created: '2027-01-04T03:00:00Z', photo: 'data:image/png;base64,AAAA', contracts: ct('2027-01', 1), birthday: '2001-01-20' }),
  W({ id: 'ren', name: 'Ren Newal', created: '2026-12-01T03:00:00Z', contracts: ct('2027-01', 2) }),   // only a renewal on file: not new
  W({ id: 'gon', name: 'Gon Away', active: false, archived: { at: '2027-01-08', reason: 'SECRETREASON', by: 'han' }, contracts: ct('2025-01', 1) }),
  W({ id: 'sig', name: 'Sig Nup', active: false, awaiting: true, created: '2027-01-19T03:00:00Z' }),
  W({ id: 'poi', name: 'Poi Pet', campus: 'poipet', birthday: '1990-01-25' }), W({ id: 'pol', name: 'Pol Leader', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', contracts: ct('2026-12', 2) }),
  W({ id: 'app', name: 'App Licant', kind: 'applicant', applicant: { type: 'staff', candidateId: 'c1' } })];
mem.candidates = [
  { id: 'c1', campus: 'siemreap', name: 'Ana Applied', type: 'staff', stage: 'applied', ...SECRET, portal: { submittedAt: '2027-01-10T03:00:00Z', form: { answers: { health: 'SECRETHEALTH', passport: 'SECRETPASS' } } }, log: [], created: '2027-01-02T03:00:00Z' },
  { id: 'c2', campus: 'siemreap', name: 'Val Unteer', type: 'volunteer', stage: 'accepted', expected: '2027-02', nextDate: '2027-01-18', nextStep: 'SECRETSTEP', ...SECRET, log: [], created: '2026-12-02T03:00:00Z' },
  { id: 'c3', campus: 'siemreap', name: 'Lat Er', type: 'staff', stage: 'practical', expected: '', log: [], created: '2026-12-02T03:00:00Z' },
  { id: 'c4', campus: 'siemreap', name: 'Stu Dent', type: 'student', stage: 'applied', nextDate: '2027-01-18', log: [] }, { id: 'c5', campus: 'siemreap', name: 'Clo Sed', type: 'staff', stage: 'applied', archived: { at: '2027-01-01', reason: 'SECRETNO' }, log: [] },
  { id: 'c6', campus: 'poipet', name: 'Pop Applied', type: 'staff', stage: 'applied', log: [], created: '2027-01-02T03:00:00Z' }];
mem.trips = [
  { id: 't1', staffId: 'cal', from: '2027-01-18', to: '2027-01-22', status: 'approved', type: 'special', reason: 'SECRETLEAVE', cover: 'SECRETCOVER', workDays: 5 }, { id: 't2', staffId: 'ren', from: '2027-02-01', to: '2027-02-03', status: 'noted', type: 'personal', reason: 'SECRETLEAVE' },
  { id: 't3', staffId: 'mem', from: '2027-01-19', to: '2027-01-21', status: 'pending', reason: 'SECRETLEAVE' }, { id: 't4', staffId: 'poi', from: '2027-01-19', to: '2027-01-21', status: 'approved', reason: 'SECRETLEAVE' }];
mem.reqDocs = [{ id: 'd1', title: 'Handbook', url: 'https://example.org/h', version: 1 }];
mem.staff.filter((r) => ['han', 'lea', 'adm', 'mem'].includes(r.id)).forEach((r) => { r.signed = { d1: { v: 1, at: '2026-09-01', name: r.name } }; r.legal = { child: { at: '2026-09-01' } }; });
mem.oneOnOnes = [{ id: 'o1', fromId: 'han', toId: 'new', menteeId: 'new', status: 'held', heldOn: '2027-01-12', notes: 'SECRETOO', prep: { emotional: 1 } }];
mem.lastSeen = { started: '2026-09-01', seen: { new: '2027-01-19' } };
mem.survey = [{ token: 'SECRETTOK_cal', year: 2027, week: 3, lonely: 9, porn: 'yes' }];
mem.pips = [{ id: 'p1', staffId: 'cal', campus: 'siemreap', by: 'han', concern: 'SECRETPIP', status: 'active', shared: true, goals: [], checkins: [] }];

let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const answers = [], raw = async (u, campus, pin) => { const s = await (await api.default({ method: 'POST', json: async () => ({ fn: 'getHrDash', args: [u, pin || '1234', campus] }), headers: new Map() }, {})).text(); answers.push(s); return JSON.parse(s); };
const ids = (l) => (l || []).map((x) => x.id).join(' ');

/* 1 · who may open it */
const before = JSON.stringify(mem); let d = await raw('han', '');
ok('someone with HR access opens it, on their own campus first, and may turn to the other', d.ok && d.campus === 'siemreap' && d.both === true);
for (const u of ['mem', 'cal']) { const r = await raw(u, ''); ok((u === 'mem' ? 'in the HR ministry without HR access' : 'ordinary staff') + ': refused, with nothing in the answer', r.ok === false && r.err === 'not_authorized' && Object.keys(r).length === 2, r); }
for (const [u, n] of [['app', 'an applicant'], ['sig', 'a sign-up still waiting'], ['gon', 'someone who has left']]) ok(n + ': refused', (await raw(u, '')).ok === false);
ok('a wrong PIN: refused', (await raw('han', '', '9999')).ok === false);
const L = await raw('lea', 'poipet'), PL = await raw('pol', 'siemreap');
ok('Campus Leadership: its own campus, whatever it asks for', L.ok && L.campus === 'siemreap' && L.both === false && PL.ok && PL.campus === 'poipet' && PL.both === false);
const SR = ['Han Rights', 'Mem Ber', 'Cal Fay', 'Nia New', 'Gon Away', 'Ana Applied', 'Val Unteer', 'Lat Er'], pl = JSON.stringify(PL);
ok('Poipet’s leaders never get a name from Siem Reap, nor Siem Reap’s one from Poipet', !SR.some((n) => pl.includes(n)) && !/Poi Pet|Pop Applied|Pol Leader/.test(JSON.stringify(L)) && /Poi Pet/.test(pl));
const HP = await raw('han', 'poipet'); ok('HR on Poipet: Poipet’s people alone', HP.campus === 'poipet' && !SR.some((n) => JSON.stringify(HP).includes(n)) && ids(HP.need.apps) === 'c6' && ids(HP.away) === 'poi'); ok('a campus that isn’t one falls back to their own', (await raw('han', 'constructor')).campus === 'siemreap');
ok('looking writes nothing', JSON.stringify(Object.fromEntries(Object.entries(mem).filter(([k]) => !k.startsWith('loginTry:') && k !== 'loginThrottle'))) === before);

/* 2 · what needs HR */
ok('contracts run out, ending soon, none on file', ids(d.need.expired) === 'cal' && d.need.expired[0].ends === '2026-01-01' && ids(d.need.soon) === 'han' && ids(d.need.none) === 'nor', d.need);
ok('papers still to sign, and how many', ids(d.need.papers) === 'cal new nor ren' && d.need.papers.every((p) => p.n === 2), d.need.papers);
ok('applications sent in, staff and volunteers only, not the closed one', ids(d.need.apps) === 'c1' && d.need.apps[0].date === '2027-01-10' && d.need.apps[0].portal === true, d.need.apps);
ok('who to contact again', ids(d.need.follow) === 'c2' && d.need.follow[0].date === '2027-01-18'); ok('accepted people, the month first, then those with none', ids(d.arrive) === 'c2 c3' && d.arrive[0].m === '2027-02');
ok('sign-ups waiting: a number, and only for an admin', !('signups' in d.need) && !('signups' in L.need) && (await raw('adm', '')).need.signups === 1);

/* 3 · our people */
ok('who we are: by kind and country, the archived and the waiting left out', d.people.n === 8 && JSON.stringify(d.people.kinds) === '{"campus":6,"yap":1,"ministry":0,"unsaid":1}' && d.people.khmer === 6 && d.people.intl === 1 && d.people.unsaid === 1, d.people);
ok('joined and left this year; a renewal is not joining', ids(d.people.joined) === 'new' && ids(d.people.left) === 'gon', d.people);
ok('missing on profiles: a mentor who hasn’t said yes doesn’t count', ids(d.gaps.mentor) === 'lea nor' && ids(d.gaps.ministry) === 'nor' && ids(d.gaps.kind) === 'nor' && ids(d.gaps.country) === 'nor', d.gaps);
ok('new people, with their first steps', ids(d.fresh) === 'new' && d.fresh[0].exact === false && JSON.stringify(d.fresh[0].steps) === '{"app":true,"photo":true,"contract":true,"papers":false,"mentor":true,"oo":true}', d.fresh);
mem.staff.find((r) => r.id === 'new').starts = { poipet: '2023-03' }; ok('… and not someone HR says began years ago, at either campus', ids((await raw('han', '')).fresh) === ''); delete mem.staff.find((r) => r.id === 'new').starts;
mem.staff.find((r) => r.id === 'new').contracts = []; { const f = (await raw('han', '')).fresh[0]; ok('… nor lost without a contract: the day of their account', f && f.id === 'new' && f.began === '2027-01-04' && f.exact === true && f.steps.contract === false, f); }

/* 4 · coming up */
ok('away now and going: approved or noted, never one still waiting', ids(d.away) === 'cal' && ids(d.going) === 'ren' && Object.keys(d.away[0]).join() === 'id,name,from,to', [d.away, d.going]);
ok('birthdays in the next 30 days, by the day they come round', d.bdays.map((b) => b.id + b.date).join() === 'new2027-01-20,lea2027-01-22,nor2027-02-10', d.bdays);
ok('years with YWAM GP, this month and next', d.years.map((y) => y.id + y.years + ' ' + y.m).join() === 'cal3 2027-01,mem1 2027-01,han5 2027-02', d.years);
ok('contracts ending, six months ahead', d.renew.length === 6 && d.renew[0].m === '2027-02' && ids(d.renew[0].people) === 'han' && d.renew[5].m === '2027-07');

/* 5 · what never leaves, in any answer above */
const all = answers.join('\n'); ok('no reason for leave or its kind, health, plan, note, phone, email, token, passport, next step or why someone left', !/SECRET|"type":"(special|personal|outside)"|lonely|"reason"|"cover"|"phone"|"email"|"birthday"|pinHash|surveyToken|"username"/i.test(all), (all.match(/.{30}(SECRET|"reason"|"birthday"|"username").{20}/) || [])[0]);
ok('no birth year', !/1981|1999|2000|2001|1990/.test(all));
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
