/* Sports on the server (api.js "Sports"): a team and its practice days, who came, a day with no practice, games, players gone quiet, coaches,
   equipment, who may see a child's name, and the Scorecard. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-16T10:00:00+07:00');   // a Wednesday, week 51
import fs from 'node:fs';
import crypto from 'node:crypto';
const TMP = tmpDir('sports');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + pin, 'utf8').digest('hex'), KEY = 'Youth Education|Sports';
const W = (s) => ({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', username: s.id, ...s, pinSalt: s.id, pinHash: H('1234', s.id) });
mem.staff = [W({ id: 'kim', name: 'Kim Coach', leads: [KEY] }), W({ id: 'dee', name: 'Dee Som' }), W({ id: 'two', name: 'Two Jobs', dept: 'Community Service', ministry: 'Cafe', ministries: [KEY] }), W({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' }),
  W({ id: 'dir', name: 'Dir Youth', dept: 'Campus Leadership', ministry: 'Youth Education' }), W({ id: 'lea', name: 'Lea Lead', dept: 'Campus Leadership', ministry: 'Community Service' }), W({ id: 'fin', name: 'Fin Book', dept: 'Skills Training', ministry: 'Finances', leads: ['Skills Training|Finances'] }),
  W({ id: 'adm', name: 'Ada Min', dept: 'Community Service', ministry: 'Cafe', isAdmin: true }), W({ id: 'poi', name: 'Poi Pet', campus: 'poipet' })];
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const raw = async (fn, ...a) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args: a }), headers: new Map() }, {})).text());
const get = (u) => raw('sprGet', u, '1234'), save = (u, op, x) => raw('sprSave', u, '1234', op, x), T = '2026-12-16';   // a Wednesday
const plus = (n) => new Date(Date.parse(T + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10), store = () => mem['sports:siemreap'];
const row = (m, w, c) => (mem.entries || []).find((r) => r.campus === (c || 'siemreap') && r.ministry === 'Sports' && r.metric === m && Number(r.week) === (w || 51)) || {};

let d = await get('kim'); ok('nothing yet, and opening the page writes nothing', d.ok && d.can.write && !d.teams.length && !mem['sports:siemreap']);
/* who */
ok('other staff, a wrong PIN: nothing', (await get('cal')).err === 'not_authorized' && (await save('cal', 'team', { name: 'X' })).err === 'not_authorized' && !(await raw('sprGet', 'kim', '9999')).ok);
ok('the Finances leader opens ministries, but not these children', (await get('fin')).err === 'not_authorized');
/* a team */
d = await save('kim', 'coach', { staff: 'kim' }); const CK = d.saved; d = await save('kim', 'coach', { name: 'Coach Outside', st: 'train' }); const CO = d.saved;
ok('coaches: someone on staff, and someone learning', d.counts.coaches === 1 && d.counts.train === 1 && d.coaches.find((c) => c.id === CK).name === 'Kim Coach'); ok('… nobody from the other campus, no empty name', (await save('kim', 'coach', { staff: 'poi' })).err === 'no_name');
ok('a team needs a name', (await save('kim', 'team', { name: ' ' })).err === 'no_name');
d = await save('kim', 'team', { name: 'Girls football', sport: 'football', days: [3, 1, 9, 3, '5'], time: '16:00', place: 'The field', coaches: [CK, 'nope'] }); const G = d.saved, team = () => d.teams.find((t) => t.id === G);
ok('… kept clean', team().days.join() === '1,3,5' && team().time === '16:00' && team().coaches.join() === CK); ok('the same name twice', (await save('dee', 'team', { name: ' girls FOOTBALL ' })).err === 'exists');
ok('today is a practice day: it asks who came — and not about days before the team was here', d.due.length === 1 && d.due[0].date === T, d.due);
/* who came */
ok('a team, a real day, not tomorrow', (await save('kim', 'sess', { date: T, guests: 1 })).err === 'no_team' && (await save('kim', 'sess', { team: G, date: '2026-02-31' })).err === 'bad_date' && (await save('kim', 'sess', { team: G, date: plus(1) })).err === 'bad_date' && (await save('kim', 'sess', { team: G, date: plus(-90) })).err === 'bad_date');
d = await save('kim', 'sess', { team: G, date: T, fresh: ['Bopha', 'Srey  Mom', 'bopha', ' '], guests: 2, salv: 1, note: 'Rain at the end', rid: 'abcdef123456' }); const S1 = d.saved, P = (n) => d.players.find((p) => p.name === n);
ok('new names join the team, once each', d.players.length === 2 && P('Bopha').teams.join() === G && P('Bopha').last === T && P('Srey Mom')); ok('… and it no longer asks', d.due.length === 0 && d.sess.length === 1 && d.sess[0].came.length === 2);
await save('kim', 'sess', { team: G, date: T, fresh: ['Bopha'], rid: 'abcdef123456' }); ok('the same form sent twice is one practice', store().sess.length === 1 && store().sess[0].guests === 2);
d = await save('dee', 'sess', { team: G, date: T, came: [P('Bopha').id, 'nobody'], guests: 2, salv: 1 }); ok('the same team and day again changes that practice', store().sess.length === 1 && d.sess[0].came.length === 1);
d = await save('dee', 'sess', { id: S1, date: T, came: [P('Bopha').id, P('Srey Mom').id], guests: 2, salv: 1 });
ok('the Scorecard: a session, four young people, a salvation', row('Sessions / Leagues Run').value === 1 && row('Youth Participating').value === 4 && row('Salvations').value === 1 && row('Current Coaches').value === 1 && row('Coaches in Training').value === 1, [row('Youth Participating').value, row('Current Coaches').value]);
ok('… marked as the tool’s', row('Sessions / Leagues Run').by === 'tool:sports');
/* a game */
ok('a game is planned from today on', (await save('kim', 'plan', { team: G, date: plus(-1), opp: 'River' })).err === 'bad_date');
/* two coaches, one practice, one of them with no signal (Dec 2026): the lists are joined, never replaced */
{ const keep = JSON.stringify(store().sess), pl = JSON.stringify(store().players), was = { came: [], guests: 0, salv: 0, note: '' }, D = plus(-6), at = () => store().sess.find((s) => s.date === D && s.team === G), nm = () => at().came.map((i) => store().players.find((x) => x.id === i).name).sort().join();
  await save('kim', 'sess', { team: G, date: D, fresh: ['Bopha', 'Aaa'], guests: 1, salv: 1, note: 'Warm', rid: 'online000001', was });
  const x = { team: G, date: D, fresh: ['Bopha', 'Bbb'], guests: 3, salv: 0, note: 'Good game', rid: 'offline00001', was }; await save('kim', 'sess', x);
  ok('sent later: joined to what another coach wrote', nm() === 'Aaa,Bbb,Bopha' && at().guests === 3 && at().salv === 1 && at().note === 'Warm\nGood game', at());
  await save('kim', 'sess', x); ok('… sent twice (the answer was lost): the same', nm() === 'Aaa,Bbb,Bopha' && at().note.split('Good game').length === 2 && store().sess.filter((s) => s.date === D).length === 1, at());
  const now = at(), a = now.came.find((i) => store().players.find((q) => q.id === i).name === 'Aaa'), rest = now.came.filter((i) => i !== a); await save('kim', 'sess', { id: now.id, team: G, date: D, came: rest, guests: 0, salv: 1, note: '', was: { came: now.came, guests: 3, salv: 1, note: now.note } });
  ok('… one I took off goes, a number I changed is mine', nm() === 'Bbb,Bopha' && at().guests === 0 && at().salv === 1 && at().note === '', at());
  store().sess = JSON.parse(keep); store().players = JSON.parse(pl); }
d = await save('kim', 'plan', { team: G, date: plus(3), time: '09:00', opp: 'River School', place: 'River field', rid: 'gamegame1234' }); const g1 = d.saved; ok('planned; not a number yet', d.games.length === 1 && d.games[0].opp === 'River School' && row('Games Played').value === undefined);
pinNodeClock(plus(3) + 'T17:00:00+07:00'); d = await save('kim', 'sess', { id: g1, date: plus(3), came: [P('Bopha').id], opp: 'River School', us: 3, them: 1 });
ok('played and won; she is one young person this week, not two', !d.games.length && row('Games Played').value === 1 && row('Games Won').value === 1 && row('Youth Participating').value === 4 && row('Sessions / Leagues Run').value === 1, row('Youth Participating').value);
ok('a practice day nobody wrote down is asked about', d.due.length === 1 && d.due[0].date === plus(2)); d = await save('kim', 'skip', { team: G, date: plus(2) }); ok('… until it is marked no practice, which counts nothing', !d.due.length && row('Sessions / Leagues Run').value === 1 && d.sess.length === 2);
ok('a practice already written down can’t be marked none', (await save('kim', 'skip', { team: G, date: T })).err === 'exists');
/* gone quiet */
const mom = P('Srey Mom').id, bo = P('Bopha').id; for (const n of [5, 7, 9]) { pinNodeClock(plus(n) + 'T17:00:00+07:00'); d = await save('kim', 'sess', { team: G, date: plus(n), came: [bo] }); }
ok('three practices missed: gone quiet, the other isn’t', d.quiet.join() === mom, d.quiet); d = await save('dee', 'reached', { id: mom }); ok('someone checked on her: two weeks’ peace', !d.quiet.length);
{ pinNodeClock(plus(24) + 'T17:00:00+07:00'); const q = await get('kim'); ok('… then it asks again', q.quiet.join() === mom); pinNodeClock(plus(9) + 'T17:00:00+07:00'); }
/* a player */
ok('a second one with the same name is asked about', (await save('kim', 'player', { name: 'BOPHA' })).err === 'exists'); d = await save('kim', 'player', { name: 'Bopha', sure: true, teams: [G], disc: true, phone: '000 111 222', note: 'Her mother is Sok' }); const b2 = d.saved; ok('… and added when we are sure', d.players.length === 3 && d.players.find((p) => p.id === b2).disc && d.counts.disc === 1 && row('Players Being Discipled', 52).value === 1, row('Players Being Discipled', 52));
ok('one with practices behind them stays; one added by mistake goes', (await save('kim', 'playerDel', { id: bo })).err === 'in_use' && (await save('kim', 'playerDel', { id: b2 })).ok);
d = await save('kim', 'playerOff', { id: mom, on: true }); ok('not playing now: out of the count, still in the past', d.counts.players === 1 && d.players.find((p) => p.id === mom).off && d.sess.some((s) => s.came.indexOf(mom) > -1));
/* kit, a team that stops */
d = await save('kim', 'kit', { name: 'Footballs', n: 6, st: 'fix' }); ok('equipment, and what needs fixing', d.kit[0].n === 6 && d.kit[0].st === 'fix'); await save('kim', 'kitDel', { id: d.kit[0].id });
ok('a team with practices can’t be deleted', (await save('kim', 'teamDel', { id: G })).err === 'in_use'); await save('kim', 'plan', { team: G, date: plus(20), opp: 'Z' }); d = await save('kim', 'teamOff', { id: G, on: true }); ok('it can stop: no more asking, its planned games go', team().off && !d.due.length && !d.games.length && d.counts.teams === 0);
d = await save('kim', 'coachSt', { id: CK, st: '' }); ok('a coach who stops leaves the count and the team', d.counts.coaches === 0 && !team().coaches.length && row('Current Coaches', 52).value === 0);
/* children */
await save('kim', 'player', { id: bo, name: 'Bopha', teams: [G], phone: '000 333 444', note: 'Private words' });
for (const u of ['kim', 'dee', 'two', 'dir', 'adm']) ok(u + ' sees the players', /Bopha/.test(JSON.stringify(await get(u))));
d = await get('lea'); ok('Campus Leadership gets counts and nothing about a child', d.ok && !d.can.write && d.counts.players === 1 && d.year.game === 1 && !/Bopha|Srey|000 333|Private|River/.test(JSON.stringify(d)), d); ok('… and changes nothing', (await save('lea', 'skip', { team: G, date: T })).err === 'not_authorized');
{ const all = JSON.stringify([await raw('getMyBoot', 'cal', '1234'), await raw('getData', ''), await raw('teamRoster'), await raw('getMinistryFor', 'lea', '1234', 'Youth Education', 'Sports'), await raw('getQuarterReport', 'lea', '1234', 'siemreap', 2026, 4)]); ok('nothing of a child in a boot, the public data, the roster or the report', !/Bopha|000 333|Private words/.test(all)); }
d = await get('poi'); ok('the other base has its own', d.ok && !d.teams.length && (await save('poi', 'sess', { team: G, date: T })).err === 'no_team');
/* never over a typed number; the levels follow the calendar */
mem.entries.push({ campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', metric: 'Salvations', week: 52, year: 2026, value: 9, by: 'kim', updated: '2026-12-22T00:00:00Z' }); await save('kim', 'teamOff', { id: G, on: false }); await save('kim', 'sess', { team: G, date: plus(9), came: [bo], salv: 2 }); ok('a number someone typed stays', row('Salvations', 52).value === 9);
pinNodeClock('2027-01-06T10:00:00+07:00'); { const r = await api.runDtsSync(), y27 = mem.entries.find((e) => e.ministry === 'Sports' && e.metric === 'Coaches in Training' && e.year === 2027); ok('a new year’s weeks have their levels by themselves', r['spr:siemreap'] !== undefined && y27 && y27.value === 1, y27); }
ok('an unknown change', (await save('kim', 'zap', {})).err === 'bad_op');
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
