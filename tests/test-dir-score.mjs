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
mem['fin2:siemreap'] = { rev: 1, state: { debt: { asOf: new Date(now.getTime() - 28 * 864e5).toISOString().slice(0, 10), people: [{ name: 'Ian Abroad', staffId: 'i1', b: [100, 50] }, { name: 'Kim Khmer', staffId: 'k1', tot: 30 }] } } };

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

/* ---- the leadership meeting's scorecard: numbers counted by the app, and Poipet's one-time set-up (runPoipetEos) ---- */
const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
mem.staff.push(
  mk({ id: 'pcd', name: 'Pia Poipet', username: 'pcd', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', country: 'Australia', isAdmin: false }),
  mk({ id: 'p1', name: 'Pov One', username: 'p1', campus: 'poipet', leads: ['Youth Education|Sports'] }),
  mk({ id: 'p2', name: 'Pat Two', username: 'p2', campus: 'poipet', country: 'Kenya' }));
mem.oneOnOnes.push({ id: 'po1', fromId: 'p1', toId: 'pcd', menteeId: 'p1', status: 'held', heldOn: today });
mem.lastSeen.days.p1 = [today]; mem.lastSeen.days.p2 = [today];
const E = await api.runPoipetEos();
ok('Poipet’s set-up adds the app’s scorecard numbers and five example rocks', E.ok && E.score === 10 && E.rocks === 5, E);
const E2 = await api.runPoipetEos();
ok('… and runs only once', E2.skipped === 'done', E2);
const E3 = await api.runPoipetEos({ force: true });
ok('… adds nothing twice even when run again', E3.ok && E3.score === 0 && E3.rocks === 0, E3);
const LM2 = await call('getLeadMeeting', 'pcd', '1234');
const row = (k) => (LM2.score || []).find((m) => m.app === k), wk = LM2.weeks && LM2.weeks[0].key;
ok('the meeting shows them, counted by the app', LM2.ok && (LM2.score || []).length === 10 && (LM2.score || []).every((m) => m.src === 'app'), LM2.score);
ok('… staff by where they are from, this week', row('staff:intl').vals[wk] === 2 && row('staff:nat').vals[wk] === 1, [row('staff:intl'), row('staff:nat')]);
ok('… this week’s 1-on-1s and who used the app', row('oo:nat').vals[wk] === 1 && row('oo:intl').vals[wk] === 0 && row('app').vals[wk] === 2);
ok('… ministries with a leader', row('leaders').vals[wk] === 1);
ok('… with goals set, debt at most 0', row('oo:nat').goal === 1 && row('debt:intl').dir === 'lte' && row('debt:intl').goal === 0);
ok('… and the list of what can be counted', Array.isArray(LM2.appScore) && LM2.appScore.length === 21);
ok('the example rocks are leadership’s, this quarter, marked as examples', (LM2.rocks || []).length === 5 && LM2.rocks.every((r) => /\(example\)$/.test(r.title) && r.q === LM2.q));
const T = await call('saveLeadScoreValue', 'pcd', '1234', row('app').id, wk, '7');
ok('a number the app counts can’t be typed over', T.ok === false && T.err === 'linked', T);
const A = await call('saveLeadScore', 'icd', '1234', { name: 'Check-ins', src: 'app', app: 'checkin', goal: 5 });
ok('Siem Reap can add one too', A.ok && A.score.some((m) => m.src === 'app' && m.app === 'checkin'), A);
const Bad = await call('saveLeadScore', 'icd', '1234', { name: 'X', src: 'app', app: 'nope' });
ok('… only one the app knows', Bad.ok === false && Bad.err === 'bad_metric', Bad);
/* staff debt comes from the finance tool by itself, week by week */
const D1 = await call('saveLeadScore', 'icd', '1234', { name: 'Debt', src: 'app', app: 'debt:intl', goal: 0, dir: 'lte' });
const dRow = (R) => (R.score || []).find((m) => m.app === 'debt:intl'), wks = D1.weeks.map((w) => w.key);
ok('staff debt is read from the finance tool’s report this week', dRow(D1) && dRow(D1).vals[wks[0]] === 150, dRow(D1));
ok('… and back to the day the report is dated, no further', dRow(D1).vals[wks[3]] === 150 && dRow(D1).vals[wks[8]] === null, dRow(D1).vals);
mem['fin2:siemreap'].debtWk = { [wks[2]]: { intl: 90, nat: 10, depts: { 'Youth Education': 100 } } };
const D2 = await call('getLeadMeeting', 'icd', '1234');
ok('a week the office saved a report keeps its own figure, carried on until the next', dRow(D2).vals[wks[2]] === 90 && dRow(D2).vals[wks[1]] === 90 && dRow(D2).vals[wks[0]] === 150 && dRow(D2).vals[wks[3]] === null, dRow(D2).vals);
/* Dec 2026: the office had linked almost no names, so every scorecard read 0 — a name nobody linked is matched to staff by itself */
{ const asOf = mem['fin2:siemreap'].state.debt.asOf;
  mem['fin2:siemreap'].state.debt.people = [{ n: 'Ian Abroad', b: [100, 50] }, { n: 'Kim Khmer', tot: 30 }, { n: 'Somebody Else', tot: 999 }, { n: 'Ian Abroad', staffId: '-', tot: 500 }];
  mem['fin2:siemreap'].debtWk = { [wks[1]]: { intl: 0, nat: 0, depts: {}, asOf: asOf } };
  const I2 = await call('getDirScore', 'icd', '1234'), D3 = await call('getLeadMeeting', 'icd', '1234');
  ok('a row the office never linked is matched to staff by its name (a stranger, or one marked "not on staff", is not)', I2.groups.intl.debt === 150 && I2.groups.intl.owing === 1 && dRow(D3).vals[wks[0]] === 150, [I2.groups.intl.debt, dRow(D3).vals]);
  ok('… and a week kept as 0 from that same report reads the report again', dRow(D3).vals[wks[1]] === 150, dRow(D3).vals); }
ok('Siem Reap’s meeting is untouched by Poipet’s set-up', !(mem['leadMeet:siemreap'].score || []).some((m) => m.by === 'tool:setup'));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
