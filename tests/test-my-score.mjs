/* My scorecard, and the stars (api.js myScore*, rockStar; teams/60-homew.js) — against the real api.js. Dec 2026 (Uriah): "on the My
   homepage, it's the scorecard and the rocks for that person's individual role … click a star … those are the ones that then go into
   the shared leaders' scorecards and rocks." Every number is counted; nothing names a person. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { weekOf, weekYearOf } from './clock.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('myscore');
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

/* Cambodia's today, and the week before it */
const now = new Date(Date.now() + 7 * 3600e3), today = now.toISOString().slice(0, 10);
const lastD = new Date(now.getTime() - 7 * 864e5), LW = weekOf(lastD), LY = weekYearOf(lastD), LK = LY + '-' + LW;
const lastDay = lastD.toISOString().slice(0, 10);
mem.staff = [
  mk({ id: 'icd', name: 'Ivy Intl', username: 'icd', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international', country: 'Canada' }),
  mk({ id: 'ncd', name: 'Nara Nat', username: 'ncd', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'national' }),
  mk({ id: 'dd', name: 'Dara Director', username: 'dd', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  mk({ id: 'i1', name: 'Ian Abroad', username: 'i1', country: 'Germany' }),
  mk({ id: 'k1', name: 'Kim Khmer', username: 'k1' }),
  mk({ id: 'mem', name: 'Mo Member', username: 'mem', dept: 'Skills Training', ministry: 'Technical' }),
  mk({ id: 'led', name: 'Lena Leader', username: 'led', leads: ['Youth Education|Sports'] }),
  mk({ id: 'gph', name: 'Gia Gp', username: 'gph', dept: '', ministry: '', gpHome: true, gpRoles: ['campuses'] }),
  mk({ id: 'adm', name: 'Ada Admin', username: 'adm', dept: 'Skills Training', ministry: 'Technical', isAdmin: true })
];
mem.metricOverrides = [{ campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', hidden: [], custom: [], goals: { 'Games Played': { goal: 5, dir: 'gte' } } },
  { campus: 'siemreap', dept: 'Skills Training', ministry: 'Technical', hidden: [], custom: [], goals: { 'Projects Completed': { goal: 2, dir: 'gte' } } }];
mem.entries = [{ campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', metric: 'Games Played', week: LW, year: LY, value: 7 }];
mem.oneOnOnes = [{ id: 'o1', fromId: 'i1', toId: 'dd', menteeId: 'i1', status: 'held', heldOn: lastDay }];
mem.lastSeen = { days: { i1: [lastDay], k1: [lastDay] } };

mem['fin2:siemreap'] = { rev: 1, state: { debt: { asOf: lastDay, people: [{ name: 'Ian Abroad', staffId: 'i1', tot: 40 }, { name: 'Mo Member', staffId: 'mem', tot: 500 }] } } };
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra).slice(0, 500) : '')); } }
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
const row = (M, k) => (M.rows || []).find((r) => r.key === k);

/* 1. each leader's own scorecard, on their boot */
const D = (await call('getMyBoot', 'dd', '1234')).myScore;
ok('a department’s director gets their department’s scorecard', D && D.role.kind === 'dept' && D.role.dept === 'Youth Education' && D.weeks.length === 13, D && D.role);
ok('… its people, counted', row(D, 'dept:Youth Education:staff') && row(D, 'dept:Youth Education:staff').vals[D.weeks[0]] === 3, row(D, 'dept:Youth Education:staff'));
ok('… 1-on-1s held with its people last week, and who used the app', row(D, 'dept:Youth Education:oo').vals[LK] === 1 && row(D, 'dept:Youth Education:app').vals[LK] === 2, [row(D, 'dept:Youth Education:oo'), LK]);
const G = row(D, 'metric:Youth Education|Sports|Games Played');
ok('… each number its ministries gave a goal, with the ministry’s goal and last week’s figure', G && G.fixed && G.goal === 5 && G.vals[LK] === 7, G);
ok('… and no other department’s numbers', !D.rows.some((r) => /Skills Training/.test(r.key)), D.rows.map((r) => r.key));
const I = (await call('getMyBoot', 'icd', '1234')).myScore;
ok('the International Campus Director gets only the international staff’s numbers', I && I.role.kind === 'cd' && I.rows.map((r) => r.key).join() === 'app:staff:intl,app:oo:intl,app:debt:intl,app:mentor:intl,app:contract:intl,app:rocks:intl,app:health:intl,app:checkin:intl,app:app:intl,app:goals:intl', I && I.rows.map((r) => r.key));
ok('… staff from abroad, this week', row(I, 'app:staff:intl').vals[I.weeks[0]] === 2, row(I, 'app:staff:intl'));
{ const r0 = row(I, 'app:staff:intl'), past = I.weeks.slice(1).map((k) => r0.vals[k]).filter((v) => v != null).slice(0, 4), want = past.length ? Math.round(past.reduce((x, y) => x + y, 0) / past.length) : null;
  ok('a number nobody gave a goal has one worked out from its last four finished weeks, marked auto', want > 0 ? (r0.auto === true && r0.goal === want) : (r0.goal == null && !r0.auto), r0);
  ok('… "at least 0" is no goal: a number with nothing in those weeks has none', I.rows.every((r) => !(r.auto && r.dir !== 'lte' && r.goal <= 0)), I.rows.map((r) => [r.key, r.goal, r.auto]));
}
const Nn = (await call('getMyBoot', 'ncd', '1234')).myScore;
ok('the National Campus Director gets the Cambodian staff’s numbers and the campus’s — the two directors share none', Nn && Nn.rows.map((r) => r.key).join() === 'app:staff:nat,app:oo:nat,app:debt:nat,app:checkin,app:app,app:goals,app:leaders,app:mentor:nat,app:contract:nat,app:rocks:nat,app:health:nat' && !Nn.rows.some((r) => I.rows.some((x) => x.key === r.key)), Nn && Nn.rows.map((r) => r.key));
/* everyone has a scorecard for their role (Dec 2026, Uriah: "right scorecards for every person") */
const Me = (await call('getMyBoot', 'mem', '1234')).myScore;
ok('someone in a ministry gets that ministry’s numbers (its goal with it) and their own week', Me && Me.role.kind === 'min' && Me.canStar === true && Me.team === false && row(Me, 'metric:Skills Training|Technical|Projects Completed').fixed === true && ['app', 'goals', 'tasks', 'habits'].every((k) => !!row(Me, 'me:' + k)), Me && Me.rows.map((r) => r.key));
ok('… no people counts for a ministry they don’t lead, and no other ministry’s numbers', !Me.rows.some((r) => r.kind === 'min' || /Sports|dept:|app:/.test(r.key)), Me.rows.map((r) => r.key));
const Le = (await call('getMyBoot', 'led', '1234')).myScore;
ok('a ministry’s leader also gets its people, counted — never the check-in', Le && Le.role.kind === 'min' && row(Le, 'min:Youth Education|Sports:staff').vals[Le.weeks[0]] === 3 && row(Le, 'min:Youth Education|Sports:oo').vals[LK] === 1 && row(Le, 'min:Youth Education|Sports:app').vals[LK] === 2 && !Le.rows.some((r) => /checkin/.test(r.key)), Le && Le.rows.map((r) => r.key));
ok('… and the ministry’s number with last week’s figure', row(Le, 'metric:Youth Education|Sports|Games Played').vals[LK] === 7);
const Gp = (await call('getMyBoot', 'gph', '1234')).myScore;
ok('someone whose job is YWAM GP reads the campus’s numbers; their stars stay on their own list', Gp && Gp.role.kind === 'cd' && Gp.role.view === true && Gp.team === false && !!row(Gp, 'app:staff:nat'), Gp && Gp.role);
const MeS = await call('myScoreSave', 'mem', '1234', { goals: { 'me:app': { goal: 5 } }, stars: ['me:app'] });
ok('everyone can star (Dec 2026, Uriah: “make it for all the people”): a member’s star leads their own list, and never reaches the leadership meeting', MeS.ok && MeS.myScore.stars.join() === 'me:app' && !(await call('getLeadMeeting', 'icd', '1234')).score.some((m) => m.key === 'me:app'), MeS);
await call('myScoreSave', 'mem', '1234', { stars: [] });
const MeG = await call('myScoreSave', 'mem', '1234', { goals: { 'me:tasks': { goal: 5, dir: 'gte' }, 'metric:Skills Training|Technical|Projects Completed': { goal: 99 } } });
ok('… but a goal of their own for their own week is kept (the ministry’s goal stays the ministry’s)', MeG.ok && row(MeG.myScore, 'me:tasks').goal === 5 && row(MeG.myScore, 'metric:Skills Training|Technical|Projects Completed').goal === 2, MeG.myScore && MeG.myScore.rows.map((r) => [r.key, r.goal]));
ok('a member’s own week never names anyone else', !/Ian|Kim|Ivy|Dara|Lena/.test(JSON.stringify(Me)));
const Ad = (await call('getMyBoot', 'adm', '1234')).myScore;
ok('an admin outside Campus Leadership runs the meeting too: the whole campus’s numbers are theirs to star', Ad && Ad.role.kind === 'cd' && Ad.role.admin === true && !!row(Ad, 'app:staff:intl') && !!row(Ad, 'app:checkin'), Ad && Ad.role);
ok('nothing in it names a person', !/Ian|Kim|Ivy|Dara|tok_/.test(JSON.stringify([D, I])));

/* 2. in beta: only once it is opened (or for a tester) */
/* the stars are for every leader, whatever the Beta page says: without them no number reaches the meeting */
const B0 = await call('myScoreSave', 'dd', '1234', { stars: [] });
const Bb = (await call('getMyBoot', 'dd', '1234')).beta, Bm = (await call('getMyBoot', 'mem', '1234')).beta;
ok('a leader who is no beta tester can star while the part is still in beta', B0.ok === true && Bb.tester === false && Bb.open.myscore === true, [B0.err, Bb]);
ok('… everyone has a scorecard, so it is open to a member too; no other beta part is opened', Bm.open.myscore === true && Object.keys(Bb.open).sort().join() === 'chat,myscore' && Object.keys(Bm.open).join() === 'myscore', [Bm.open, Bb.open]);
mem.beta = { off: { myscore: true } };
ok('… and a part deleted from the Beta page is off for leaders too', (await call('myScoreSave', 'dd', '1234', { stars: [] })).err === 'beta' && !(await call('getMyBoot', 'dd', '1234')).beta.open.myscore);
mem.beta = { open: { myscore: { at: today, by: 'adm' } } };
const S4 = await call('myScoreSave', 'dd', '1234', { stars: ['dept:Youth Education:oo', 'dept:Youth Education:app', 'dept:Youth Education:goals', 'dept:Youth Education:staff'] });
ok('four stars are refused: three at most', S4.ok === false && S4.err === 'too_many_stars' && S4.max === 3, S4);
const S0 = await call('myScoreSave', 'dd', '1234', { stars: ['dept:Youth Education:oo'] });
ok('a number with no goal can’t be starred', S0.ok === false && S0.err === 'need_goal' && S0.keys.join() === 'dept:Youth Education:oo' && !(mem['myScore:siemreap'] && mem['myScore:siemreap'].people && mem['myScore:siemreap'].people.dd && (mem['myScore:siemreap'].people.dd.stars || []).length), S0);
ok('… a goal and the star can go in one save', (await call('myScoreSave', 'dd', '1234', { goals: { 'dept:Youth Education:oo': { goal: 1, dir: 'gte' } }, stars: ['dept:Youth Education:oo'] })).ok === true);
const S2 = await call('myScoreSave', 'dd', '1234', { stars: ['dept:Youth Education:oo', 'metric:Youth Education|Sports|Games Played', 'app:staff:intl', 'nope'] });
ok('stars are kept only for my own numbers', S2.ok && S2.myScore.stars.join() === 'dept:Youth Education:oo,metric:Youth Education|Sports|Games Played' && row(S2.myScore, 'dept:Youth Education:oo').star === true, S2.myScore && S2.myScore.stars);
const Gs = await call('myScoreSave', 'dd', '1234', { goals: { 'dept:Youth Education:oo': { goal: 1, dir: 'gte' }, 'metric:Youth Education|Sports|Games Played': { goal: 99 }, 'dept:Skills Training:oo': { goal: 3 } } });
ok('a goal of my own for the app’s numbers; a ministry’s goal stays the ministry’s; the stars stay', Gs.ok && row(Gs.myScore, 'dept:Youth Education:oo').goal === 1 && row(Gs.myScore, 'metric:Youth Education|Sports|Games Played').goal === 5 && Gs.myScore.stars.length === 2 && !mem['myScore:siemreap'].people.dd.goals['dept:Skills Training:oo'], Gs.myScore && Gs.myScore.rows.slice(0, 2));
ok('an admin saves theirs too', (await call('myScoreSave', 'adm', '1234', { stars: [] })).ok === true);
ok('a save answers with the team’s scorecard too, so the page follows at once', Array.isArray(Gs.leadScore && Gs.leadScore.score) && Gs.leadScore.score.some((m) => m.star && m.key === 'dept:Youth Education:oo'), Gs.leadScore && Gs.leadScore.score.map((m) => m.key));

/* 3. the stars are rows of the leadership meeting's scorecard */
mem['leadMeet:siemreap'] = { score: [{ id: 'sc_1', name: '1-on-1s', src: 'app', app: 'oo:intl', goal: 3, dir: 'gte', vals: {} }] };
{ const before = (await call('getMyBoot', 'icd', '1234')).myScore, r0 = before.rows.find((r) => r.key === 'app:staff:intl');
  if (r0.auto) { const st = await call('myScoreSave', 'icd', '1234', { stars: ['app:staff:intl'] }), r1 = st.myScore && st.myScore.rows.find((r) => r.key === 'app:staff:intl');
    ok('starring a number with an auto goal needs no typing: the goal is kept as mine', st.ok === true && r1.star === true && r1.auto === false && r1.goal === r0.goal, st);
    await call('myScoreSave', 'icd', '1234', { goals: {}, stars: [] }); } }
await call('myScoreSave', 'icd', '1234', { goals: { 'app:oo:intl': { goal: 3 }, 'app:staff:intl': { goal: 1 } }, stars: ['app:oo:intl', 'app:staff:intl'] });
const Gx = await call('myScoreSave', 'icd', '1234', { goals: { 'app:oo:intl': { goal: 3 } } });
ok('a goal taken away takes its star with it', Gx.ok && Gx.myScore.stars.join() === 'app:oo:intl', Gx.myScore && Gx.myScore.stars);
await call('myScoreSave', 'icd', '1234', { goals: { 'app:oo:intl': { goal: 3 }, 'app:staff:intl': { goal: 1 } }, stars: ['app:oo:intl', 'app:staff:intl'] });
const M = await call('getLeadMeeting', 'icd', '1234');
const st = (M.score || []).filter((m) => m.star);
ok('the meeting’s scorecard carries each starred number, read from the app', M.ok && st.length === 3 && st.every((m) => m.src === 'star' && Object.keys(m.vals).length === 13), st.map((m) => m.id));
ok('… with whose it is and its goal', st.find((m) => m.key === 'dept:Youth Education:oo').owner === 'dd' && st.find((m) => m.key === 'dept:Youth Education:oo').goal === 1 && st.find((m) => m.key === 'metric:Youth Education|Sports|Games Played').vals[LK] === 7, st[0]);
ok('… but not one the scorecard already has as a row of its own', !st.some((m) => m.key === 'app:oo:intl') && M.score.filter((m) => m.app === 'oo:intl').length === 1);
const V = await call('saveLeadScoreValue', 'icd', '1234', 'st:dept:Youth Education:oo', LK, 9);
ok('a starred row can’t be typed over in the meeting', V.ok === false, V);
ok('My Home’s leadership glance has them too', ((await call('getMyBoot', 'icd', '1234')).leadScore.score || []).some((m) => m.id === 'st:app:staff:intl'));
await call('myScoreSave', 'dd', '1234', { stars: [] });
ok('a star taken off leaves the meeting’s scorecard', !(await call('getLeadMeeting', 'icd', '1234')).score.some((m) => m.owner === 'dd'));

/* 4. rocks: a star shares one of my own with the leadership team */
const R1 = await call('saveRock', 'dd', '1234', { dept: '_me', title: 'Train two new coaches' });
const rid = R1.saved;
ok('my own rock is mine alone to begin with', R1.ok && !(await call('getMyBoot', 'icd', '1234')).rocks.some((r) => r.id === rid));
const St = await call('rockStar', 'dd', '1234', rid, true);
ok('I can star it', St.ok && St.rocks.find((r) => r.id === rid).star === true, St);
ok('… and the leadership team of my campus then sees it', (await call('getMyBoot', 'icd', '1234')).rocks.some((r) => r.id === rid && r.star));
const MR = await call('getLeadMeeting', 'icd', '1234');
ok('the meeting’s answer carries the campus’s starred rocks, apart from leadership’s own', MR.ok && MR.starRocks.length === 1 && MR.starRocks[0].id === rid && !MR.rocks.some((r) => r.id === rid), MR.starRocks);
ok('my boot says two rocks at most, and the meeting’s day', (await call('getMyBoot', 'dd', '1234')).myScore.maxRocks === 2 && (await call('getMyBoot', 'dd', '1234')).myScore.meetDay === 1);
ok('… nobody else does', !(await call('getMyBoot', 'mem', '1234')).rocks.some((r) => r.id === rid) && !(await call('getMyBoot', 'k1', '1234')).rocks.some((r) => r.id === rid));
ok('a save keeps the star', (await call('saveRock', 'dd', '1234', { id: rid, title: 'Train two new coaches', pct: 50 })).rocks.find((r) => r.id === rid).star === true);
ok('nobody stars someone else’s rock', (await call('rockStar', 'icd', '1234', rid, true)).err === 'not_found');
ok('nor anyone outside Campus Leadership', (await call('rockStar', 'mem', '1234', rid, true)).err === 'not_authorized');
for (const tt of ['Two']) { const r = await call('saveRock', 'dd', '1234', { dept: '_me', title: tt }); await call('rockStar', 'dd', '1234', r.saved, true); }
const R4 = await call('saveRock', 'dd', '1234', { dept: '_me', title: 'Three' });
const F = await call('rockStar', 'dd', '1234', R4.saved, true);
ok('two starred rocks a quarter at most', F.ok === false && F.err === 'too_many_stars' && F.max === 2, F);
const Un = await call('rockStar', 'dd', '1234', rid, false);
ok('a star taken off makes it mine alone again', Un.ok && !(await call('getMyBoot', 'icd', '1234')).rocks.some((r) => r.id === rid));

{ const Dd = (await call('getMyBoot', 'dd', '1234')).myScore, r = Dd && Dd.rows.find((x) => x.key === 'dept:Youth Education:debt');
  ok('a department director’s scorecard has the department’s staff debt, from the finance tool', r && r.dir === 'lte' && r.vals[LK] === 40 && Object.values(r.vals).filter((v) => v === 40).length === 2, r); }
/* 1-on-1s as a number like the rest, and the weekly copy of the numbers nothing dates (24 Dec 2026, Uriah) */
{ const day = (n) => new Date(Date.now() + 7 * 36e5 - n * 864e5).toISOString().slice(0, 10), st = mem.staff, led = st.find((x) => x.username === 'led' || x.id === 'led'), two = st.filter((x) => ['mem', 'dd'].includes(x.id));
  two.forEach((x) => { x.mentorId = 'led'; x.mentorStatus = 'approved'; x.created = '2020-01-01T00:00:00Z'; });
  mem.oneOnOnes = (mem.oneOnOnes || []).concat([1, 8, 9].map((n, i) => ({ id: 'oo' + i, fromId: 'led', toId: 'mem', menteeId: 'mem', status: 'held', heldOn: day(n + 7) })));
  let B = (await call('getMyBoot', 'led', '1234')).myScore, r = row(B, 'oop:mine');
  ok('whoever mentors has their 1-on-1s as a % week by week: at most two a person count, of two each', !!led && r && r.vals[B.weeks[0]] === 50 && r.goal === 100 && r.vals[B.weeks[12]] === 0, r);
  ok('… and nobody they mentor mentors anyone: only the one', !row(B, 'oop:theirs')); 
  ok('… starred like any other number', (await call('myScoreSave', 'led', '1234', { stars: ['oop:mine'] })).myScore.stars.join() === 'oop:mine');
  const LV = 'levelWk:siemreap'; ok('a page open keeps no weekly copy', !(LV in mem)); await api.runLevelBank(); const k = Object.keys(mem[LV] || {})[0], I2 = (await call('getMyBoot', 'icd', '1234')).myScore;
  ok('the hourly run keeps this week’s mentors and rocks, once', Object.keys(mem[LV]).length === 1 && k === I2.weeks[0] && 'mentor:intl' in mem[LV][k], mem[LV]);
  const at = I2.weeks[3]; mem[LV][at] = { 'mentor:intl': 7 }; ok('… and a week kept is what that week shows', row((await call('getMyBoot', 'icd', '1234')).myScore, 'app:mentor:intl').vals[at] === 7); }
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
