/* Prayer hub (api.js "Prayer hub", teams/84-prayhub.js): one Wednesday planned, prayed and told through intercessionDo, on a pinned Wednesday
   (Cambodia's 30 December 2026, which is week 1 of 2027). Who may, what is cleaned, that two phones never undo each other, what a tick, a Begin
   and a Finish count for, and that nothing private leaves the team. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
import fs from 'node:fs'; import crypto from 'node:crypto';
pinNodeClock('2026-12-30T01:20:00Z');   // 8:20 in the morning
const TMP = tmpDir('prayhub');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', username: o.id, dept: 'Youth Education', ministry: 'Intercession', pinSalt: o.id, pinHash: H('1234', o.id) }, o);
mem.staff = [mk({ id: 'ina', name: 'Ina Prayer' }), mk({ id: 'ora', name: 'Ora Lead', leads: ['Youth Education|Intercession'] }), mk({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' }),
  mk({ id: 'poi', name: 'Poi Pet', campus: 'poipet' }), mk({ id: 'app', name: 'App Licant', kind: 'applicant', applicant: { type: 'student' } }), mk({ id: 'old', name: 'Old Friend', active: false })];
const call = async (fn, ...args) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).text());
const go = (u, op, x) => call('intercessionDo', u, '1234', op, x), get = (u) => call('getIntercession', u, '1234');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const W = '2026-12-30', LAST = '2026-12-23', NEXT = '2027-01-06', CAFE = 'Community Service|Cafe', SPORT = 'Youth Education|Sports', YDC = 'Youth Education|YDC';
const wed = (r, d) => (r.weds || []).find((x) => x.date === d), num = (m, wk, yr) => { const r = (mem.entries || []).find((x) => x.campus === 'siemreap' && x.ministry === 'Intercession' && x.metric === m && +x.week === wk && +x.year === yr); return r ? r.value : undefined; };

/* who */
for (const [u, why] of [['cal', 'another ministry'], ['app', 'an applicant'], ['old', 'someone who left']]) for (const op of ['set', 'tick', 'start', 'finish', 'need', 'time', 'tesDel']) { const r = await go(u, op, { date: W, focus: 'x', from: '08:00', key: CAFE, on: true }); if (r.ok) ok(why + ' cannot ' + op, false, r); }
ok('only the ministry’s people write', !mem['icp:siemreap'] && (await go('cal', 'set', { date: W, focus: 'x' })).err === 'not_authorized');
ok('… and a wrong PIN nothing', (await call('intercessionDo', 'ina', '9', 'set', { date: W })).ok === false && !mem['icp:siemreap']);
let r = await get('ina'); ok('reading writes nothing', r.ok && !mem['icp:siemreap']);
ok('the time is the base’s own weekly rhythm until the team sets one', r.time.from === '08:30' && r.time.to === '09:30' && r.time.own === false, r.time);
ok('Poipet, with no rhythm, has none', (await get('poi')).time.from === ''); ok('nobody else is sent it', (await get('cal')).time === undefined);

/* the plan, a part at a time */
r = await go('ina', 'set', { date: W, leaderId: 'cal', focus: 'Families', scripture: 'Joshua 24:15', mins: [CAFE, SPORT, 'junk', CAFE] }); let w = wed(r, W);
ok('planned: who, focus, ministries once each', r.ok && w.leaderName === 'Cal Fay' && w.focus === 'Families' && w.mins.join() === [CAFE, SPORT].join(), w);
await Promise.all([go('ina', 'set', { date: W, focus: 'The nation' }), go('ora', 'set', { date: W, items: ['Rain'] })]); r = await get('ina'); w = wed(r, W);
ok('two people change two parts: both stay, and so does the rest', w.focus === 'The nation' && w.items.join() === 'Rain' && w.leaderId === 'cal' && w.mins.length === 2, w);
w = wed(await go('ina', 'set', { date: W, leaderName: 'Pastor Guest' }), W); ok('a guest’s name takes the leader’s place', w.leaderId === '' && w.leaderName === 'Pastor Guest');
w = wed(await go('ina', 'set', { date: W, leaderId: 'poi' }), W); ok('someone on the other campus can’t be put on it', w.leaderId === '');
ok('only a real Wednesday, near enough', (await go('ina', 'set', { date: '2026-12-31', focus: 'x' })).err === 'not_wednesday' && (await go('ina', 'set', { date: '2027-02-31', focus: 'x' })).err === 'not_wednesday' && (await go('ina', 'set', { date: '2030-01-02', focus: 'x' })).err === 'bad_date' && (await go('ina', 'set', { focus: 'x' })).err === 'not_wednesday');
ok('an op that isn’t one', (await go('ina', 'constructor', { date: W })).err === 'bad_op');
ok('a bad time is refused, a good one kept', (await go('ina', 'time', { from: '25:00' })).err === 'bad_time' && (await go('ina', 'time', { from: '09:00', to: '08:00' })).err === 'bad_time' && (await go('ina', 'time', { from: '08:15', to: '09:30', place: 'Prayer room\nupstairs' })).time.place === 'Prayer room upstairs');
ok('… without losing the plans', wed(await get('ina'), W).focus === 'The nation');

/* praying */
await call('intercessionNeedSend', 'cal', '1234', { text: 'A new barista', ministry: CAFE }); await call('intercessionNeedSend', 'cal', '1234', { text: 'My family', private: true });
mem['icp:siemreap'].needs.push({ id: 'wait1', text: 'A teacher for us', ministry: YDC, wed: '2026-12-16', private: false, byId: 'cal', byName: 'Cal Fay', status: 'open', answer: '', at: '2026-12-15T02:00:00Z' });
ok('nothing is ticked, begun or finished ahead of its day', (await go('ina', 'tick', { date: NEXT, key: CAFE, on: true })).err === 'not_yet' && (await go('ina', 'start', { date: NEXT })).err === 'not_yet' && (await go('ina', 'finish', { date: NEXT })).err === 'not_yet' && (await go('ina', 'need', { date: NEXT, id: 'wait1', on: true })).err === 'not_yet');
ok('… nor begun a week late', (await go('ina', 'start', { date: LAST })).err === 'not_yet');
r = await go('ina', 'start', { date: W }); w = wed(r, W); ok('begun: the server keeps the time, nothing is counted yet', !!w.startAt && w.held === null && num('Prayer Meetings Held', 1, 2027) === undefined, w);
const began = w.startAt; ok('a second Begin on another phone changes nothing', wed(await go('ora', 'start', { date: W }), W).startAt === began);
await Promise.all([go('ina', 'tick', { date: W, key: CAFE, on: true }), go('ora', 'tick', { date: W, key: 'i:Rain', on: true })]); w = wed(await get('ina'), W);
ok('two phones tick at once: both stay', w.ticks.slice().sort().join() === [CAFE, 'i:Rain'].sort().join(), w.ticks);
await go('ina', 'tick', { date: W, key: SPORT, on: true }); w = wed(await go('ina', 'tick', { date: W, key: SPORT, on: false }), W); ok('unticked again', w.ticks.length === 2);
ok('rubbish is not a tick', (await go('ina', 'tick', { date: W, key: 'nonsense', on: true })).err === 'bad_key');
r = await go('ina', 'need', { date: W, id: 'wait1', on: true }); let n = r.needs.find((x) => x.id === 'wait1'); ok('a need waiting for two weeks counts for the day it was prayed for', n.status === 'prayed' && n.wed === W, n);
ok('a need that isn’t there', (await go('ina', 'need', { date: W, id: 'nope', on: true })).err === 'not_found');
mem['icp:siemreap'].weds[W].startAt = new Date(Date.now() - 62 * 6e4).toISOString();   // an hour ago
r = await go('ina', 'finish', { date: W }); w = wed(r, W); ok('finished: it happened, and the hour is worked out', w.held === true && w.hours === 1 && !!w.endAt && w.came === null, w);
ok('counted by itself: a meeting, its hour, and only the ministries really prayed for (Cafe, and YDC through its need)', num('Prayer Meetings Held', 1, 2027) === 1 && num('Prayer Hours Covered', 1, 2027) === 1 && num('Ministries Covered in Prayer', 1, 2027) === 2, [num('Prayer Hours Covered', 1, 2027), num('Ministries Covered in Prayer', 1, 2027)]);
mem['icp:siemreap'].weds[W].startAt = new Date(Date.now() - 9 * 36e5).toISOString(); w = wed(await go('ora', 'finish', { date: W }), W); ok('Finish tapped again changes nothing', w.hours === 1);
w = wed(await go('ina', 'start', { date: W }), W); ok('not finished after all: it goes on', w.endAt === '' && w.held === true); mem['icp:siemreap'].weds[W].startAt = new Date(Date.now() - 9 * 36e5).toISOString();
w = wed(await go('ina', 'finish', { date: W }), W); ok('a Finish forgotten for hours counts the usual length instead', w.hours === 1.25, w.hours);

/* how it went */
r = await go('ina', 'set', { date: W, held: true, came: 14, hours: 1, ticks: [CAFE, 'Skills Training|Technical', 'i:Rain'], tes: 'Rain came', tesId: 'tt1' }); w = wed(r, W);
ok('told: how many, how long, a ministry that was not on the plan, what God did', w.came === 14 && w.mins.indexOf('Skills Training|Technical') > -1 && w.testimonies.length === 1 && w.notes === '' && w.focus === 'The nation', w);
w = wed(await go('ina', 'set', { date: W, tes: 'Rain came', tesId: 'tt1' }), W); ok('sent twice, written once', w.testimonies.length === 1);
ok('the week’s numbers follow', num('Ministries Covered in Prayer', 1, 2027) === 3 && num('Answered-Prayer Testimonies', 1, 2027) === 1);
/* the old Wednesday form knows nothing of ticks and keeps them */
r = await call('intercessionSaveWed', 'ina', '1234', W, { focus: 'The nation', mins: [CAFE, SPORT, YDC], items: ['Rain'], held: true, came: 14, hours: 1, testimonies: w.testimonies }); w = wed(r, W);
ok('the Wednesday form keeps the ticks: one taken off goes, one added to a held day counts, one never prayed for stays so', w.ticks.indexOf(CAFE) > -1 && w.ticks.indexOf(YDC) > -1 && w.ticks.indexOf(SPORT) < 0 && w.ticks.indexOf('Skills Training|Technical') < 0 && !!w.endAt, w.ticks);
r = await go('ina', 'set', { date: LAST, held: true, mins: [CAFE, SPORT] }); ok('a Wednesday nobody ticked counts its whole plan, as before', num('Ministries Covered in Prayer', 52, 2026) === 2);
r = await go('ina', 'set', { date: LAST, held: false }); ok('didn’t happen: its numbers go', num('Prayer Meetings Held', 52, 2026) === undefined);
r = await go('ina', 'tesDel', { date: W, id: 'tt1' }); ok('a testimony taken off', wed(r, W).testimonies.length === 0);
r = await go('ina', 'set', { date: W, focus: 'F'.repeat(500), mins: Array.from({ length: 60 }, (_, i) => 'A|M' + i), came: -4, hours: 90 }); w = wed(r, W); ok('capped and cleaned', w.focus.length === 200 && w.mins.length <= 30 && w.came === null && w.hours === null);

/* privacy: what someone outside the team is sent */
const pub = JSON.stringify(await get('cora').catch(() => ({}))) + JSON.stringify(await (async () => { mem.staff.push(mk({ id: 'cora', name: 'Cora Bean', dept: 'Community Service', ministry: 'Cafe' })); return get('cora'); })());
ok('others on staff: the plan and the shared needs; never a private need, a sender, the ticks, the count or the clock', /A new barista/.test(pub) && !/My family|Cal Fay"|"ticks"|"came"|startAt|endAt/.test(pub));
ok('the other campus sees nothing of ours', (await get('poi')).weds.length === 0 && (await get('poi')).needs.length === 0);
ok('and its team writes only its own', (await go('poi', 'set', { date: W, focus: 'Poipet' })).ok && mem['icp:poipet'].weds[W].focus === 'Poipet' && mem['icp:siemreap'].weds[W].focus !== 'Poipet');
/* the steps of intercession, the team's own (the simpler Dashboard) */
ok('the steps start as none of our own', (await get('ina')).steps === null);
{ const r = await go('ina', 'steps', { steps: ['  Worship first ', '', 'Listen', 'x'.repeat(300)] }); ok('the team writes its own steps: tidied, cut to length', r.ok && r.steps.length === 3 && r.steps[0] === 'Worship first' && r.steps[2].length <= 140 && mem['icp:siemreap'].steps.length === 3, r.steps); }
ok('… no steps at all is refused', (await go('ina', 'steps', { steps: [' ', ''] })).err === 'no_steps' && mem['icp:siemreap'].steps.length === 3);
ok('… ten at most', (await go('ina', 'steps', { steps: Array.from({ length: 14 }, (_, i) => 'Step ' + i) })).steps.length === 10);
ok('… only the team', (await go('cal', 'steps', { steps: ['Mine'] })).err === 'not_authorized' && (await go('poi', 'steps', { steps: ['Poipet'] })).ok && mem['icp:siemreap'].steps[0] === 'Step 0');
ok('… others on staff are not sent them', (await get('cora')).steps === undefined);
ok('… and null goes back to the starting ones', (await go('ina', 'steps', { steps: null })).steps === null && !('steps' in mem['icp:siemreap']));
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
