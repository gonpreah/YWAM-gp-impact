/* The week's board, the server (Nov 2026, Uriah: "gamify the app … see how active people are"): points for a week
   and a day streak worked out from what is already stored. What others get of a person is points, a streak and
   which days they were active — never what they did; the weekly health check-in gives nothing; everyone active on the campus is on it; applicants and archived people are never on it. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('game');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
  list: async ()=>({ blobs: Object.keys(mem).map(k=>({ key:k })) }),
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus' }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const call = (fn, args) => api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}).then(r => r.json());
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('  ✓ ' + name); } else { fail++; console.log('  ✗ ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); } }

/* Cambodia's today, its Monday, and helpers */
const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const day = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dow = new Date(today + 'T00:00:00Z').getUTCDay(), monday = day(today, -((dow + 6) % 7));
const nowIso = new Date().toISOString();
const board = await call('getMyBoot', ['zz', '0000']);   // warm
mem.staff = [
  mk({ id: 'c1', name: 'Cora Cafe', username: 'cora', libRead: { 'atomic-habits': today } }),
  mk({ id: 'c2', name: 'Kanha Cafe', username: 'kanha' }),
  mk({ id: 'c3', name: 'Quiet Cafe', username: 'quiet' }),
  mk({ id: 'h1', name: 'Hana Fourth', username: 'hana', gameHide: true }),   // an old flag: no longer honoured
  mk({ id: 'p1', name: 'Pich Poipet', username: 'pich', campus: 'poipet' }),
  mk({ id: 'ar', name: 'Old Archived', username: 'old', active: false, archived: { at: '2026-01-01' } }),
  mk({ id: 'ap', name: 'Ann Applicant', username: 'ann@e.com', kind: 'applicant', applicant: { type: 'volunteer' } })
];
/* Cora: opened today and the two days before (a 3-day streak), three habits today, a task done, a book, numbers */
mem.lastSeen = { started: '2026-01-01', seen: { c1: today, h1: today, ap: today, ar: today }, days: { c1: [day(today, -2), day(today, -1), today], c2: [today], h1: [today], p1: [today] } };
mem.dailyLogs = [
  { staffId: 'c1', date: today, habits: { bible: true, prayer: true, exercise: true, lang: false }, updated: nowIso },
  { staffId: 'c2', date: today, habits: { bible: true, prayer: true, exercise: true, a: true, b: true, c: true, d: true }, updated: nowIso },
  { staffId: 'h1', date: today, habits: { bible: true }, updated: nowIso }
];
mem.gpTasks = { lists: [], tasks: [{ id: 't1', title: 'x', by: 'c1', created: nowIso, done: true, doneBy: 'c1', doneAt: nowIso }] };
mem.entries = [{ campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Cups', week: 1, value: 3, by: 'c1', updated: nowIso },
  { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Cups', week: 1, value: 3, by: 'tool:cafe', updated: nowIso }];
mem.survey = [{ token: 'tok-c3', campus: 'siemreap', week: 1, updated: nowIso }];   // a check-in: must give nobody anything

console.log('1. points, streak, order');
let g = await call('getGame', ['cora', '1234', 'siemreap']);
ok('answers', g.ok && g.from === monday && g.today === today, g);
const row = id => g.people.filter(p => p.id === id)[0];
const P = g.pts;
const coraBase = P.open * (Math.min(3, ((dow + 6) % 7) + 1)) + 3 * P.habit + P.task + P.numbers + P.book;
ok('Cora: open + habits + task + numbers + book, and +20% for her 3-day streak', row('c1') && row('c1').pts === coraBase + Math.round(coraBase * P.streakBonus), [row('c1'), coraBase]);
ok('Cora has a 3-day streak', row('c1').streak === 3, row('c1'));
ok('Kanha: habits capped a day', row('c2').pts === P.open + P.habitDayCap, row('c2'));
ok('Cora is first, Kanha second', row('c1').rank === 1 && row('c2').rank === 2 && g.people[0].id === 'c1');
ok('the quiet one is listed with nothing', row('c3') && row('c3').pts === 0 && row('c3').streak === 0);
ok('a week string of 7', /^[01-]{7}$/.test(row('c1').week) && row('c1').week.charAt((dow + 6) % 7) === '1');
ok('my own parts add up', g.me && Object.values(g.me.parts).reduce((a, b) => a + b, 0) === g.me.pts && g.me.rank === 1, g.me);

console.log('2. who is on it');
ok('other campus, archived and applicants are not', !row('p1') && !row('ar') && !row('ap'));
ok('an old step-off flag is not honoured: everyone is listed', !!row('h1') && row('h1').pts === P.open + P.habit, row('h1'));
ok('books: a count this week and this year, never which', row('c1').books === 1 && row('c1').booksYear === 1 && row('c2').books === 0);
ok('a book is 30; a task 10, a project 50, a rock 75, a 1-on-1 set 15 and held 60 (Dec 2026, Uriah: "a lot of points for people who finish")', P.book === 30 && P.bookCap === 90 && P.habit === 3 && P.habitDayCap === 15 && P.task === 10 && P.project === 50 && P.rock === 75 && P.oneOnOneSet === 15 && P.oneOnOne === 60 && P.goalsSet === 15 && P.goalsPct === 25 && P.taskCap === 150 && P.santa === 5 && P.santaDayCap === 3 && P.santa * P.santaDayCap < P.book && ['open', 'habit', 'goalsSet', 'goalsPct', 'task', 'numbers', 'oneOnOneSet', 'holiday', 'santa', 'fire'].every(k => P[k] < P.book), P);
ok('the streak bonus is in my parts; a 1-day streak gets none', g.me.parts.streak === Math.round(coraBase * P.streakBonus) && row('c2').streak === 1 && row('c2').pts === P.open + P.habitDayCap, [g.me.parts, row('c2')]);
ok('active counts', g.of === 4 && g.active === 3 && g.activeToday === 3, [g.of, g.active, g.activeToday]);
ok('a row is only id, points, streak, week, rank, book counts and the all-time points and place', g.people.every(p => Object.keys(p).sort().join() === 'all,allRank,books,booksYear,id,pts,rank,streak,week'), g.people[0]);
ok('nothing of what anyone did leaves', !/bible|prayer|atomic|Cups|tok-c3/.test(JSON.stringify(g)));
ok('the ministry board needs two people', g.ministries.length === 1 && g.ministries[0].ministry === 'Cafe' && g.ministries[0].n === 4 && g.ministries[0].active === 3, g.ministries);

console.log('2b. the streak bonus comes and goes');
{
  const keep = JSON.parse(JSON.stringify(mem.lastSeen));
  mem.lastSeen.days.c1 = [day(today, -3), day(today, -2), today];   // yesterday missed: the streak is 1 day
  const g2 = await call('getGame', ['cora', '1234', 'siemreap']);
  const c = g2.people.find(p => p.id === 'c1');
  ok('streak broken: back to the plain points', c.streak === 1 && g2.me.parts.streak === 0 && c.pts === Object.values(g2.me.parts).reduce((a, b) => a + b, 0), [c, g2.me.parts]);
  mem.lastSeen = keep;
}

console.log('2b2. finishing things');
{
  const last = day(monday, -1) + 'T05:00:00Z', keep = [mem.projects, mem.rocks, mem.oneOnOnes, mem.gpTasks];
  const me = async () => (await call('getGame', ['kanha', '1234', 'siemreap'])).me.parts;
  mem.projects = { projects: [{ id: 'p1', campus: 'siemreap', owner: 'c2', status: 'done', doneAt: nowIso, updatedBy: 'c1' }, { id: 'p2', campus: 'siemreap', owner: '', status: 'done', doneAt: nowIso, updatedBy: 'c2' },
    { id: 'p3', campus: 'siemreap', owner: 'c2', status: 'doing' }, { id: 'p4', campus: 'siemreap', owner: 'c2', status: 'done', doneAt: last }, { id: 'p5', campus: 'siemreap', owner: 'p1', status: 'done', doneAt: nowIso, updatedBy: 'c2' }], issues: [] };
  mem.rocks = { seeded: true, rocks: [{ id: 'r1', campus: 'siemreap', dept: '_me', ministry: '', owner: 'c2', year: 2026, q: 4, title: 'x', status: 'done', pct: 100, doneAt: nowIso }, { id: 'r2', campus: 'siemreap', owner: 'c2', title: 'y', status: 'on', pct: 40 }] };
  mem.oneOnOnes = [{ id: 'o1', fromId: 'c2', toId: 'c1', status: 'accepted', when: today + 'T09:00', whenAt: nowIso }, { id: 'o2', fromId: 'c2', toId: 'c1', status: 'pending', when: today + 'T10:00', whenAt: nowIso }, { id: 'o3', fromId: 'c3', toId: 'c2', status: 'held', heldOn: today }];
  mem.gpTasks = { lists: [], tasks: [{ id: 't1', done: true, doneBy: 'c2', doneAt: nowIso, by: 'c2', created: nowIso }, { id: 't2', done: true, pre: true, doneBy: 'c2', doneAt: nowIso, by: 'c2', created: nowIso }] };
  let p = await me();
  ok('a project finished this week counts for its owner — or, with nobody on it, whoever finished it', p.projects === 2 * P.project, p);
  ok('a rock finished, a task ticked (never a learning step marked as done before)', p.rocks === P.rock && p.tasks === P.task, p);
  ok('a 1-on-1 with its time set, and one held; a request still waiting is nothing', p.ooSet === P.oneOnOneSet && p.oneOnOnes === P.oneOnOne, p);
  mem.gpTasks.tasks = Array.from({ length: 40 }, (_, i) => ({ id: 'x' + i, done: true, doneBy: 'c2', doneAt: nowIso, by: 'c2', created: nowIso }));
  mem.projects.projects = Array.from({ length: 9 }, (_, i) => ({ id: 'y' + i, campus: 'siemreap', owner: 'c2', status: 'done', doneAt: nowIso }));
  p = await me(); ok('… each with its most for a week', p.tasks === P.taskCap && p.projects === P.projectCap, p);
  [mem.projects, mem.rocks, mem.oneOnOnes, mem.gpTasks] = keep; ['projects', 'rocks', 'oneOnOnes'].forEach(k => { if (mem[k] === undefined) delete mem[k]; });
}

console.log('2b3. fireworks at New Year');
{
  const md = today.slice(5), rnd = Math.random;
  const b0 = await call('getGame', ['kanha', '1234', 'siemreap']);
  if (!(md >= '12-28' || md <= '01-05')) ok('out of season: none', (await call('catchFirework', ['kanha', '1234'])).err === 'season' && b0.fire === null);
  else {
    Math.random = () => 0.9; let c = await call('catchFirework', ['kanha', '1234']); Math.random = rnd;
    ok('about half hold nothing: no points, and it isn’t counted', c.ok && c.pts === 0 && c.left === P.fireDayCap && !c.game, c);
    ok('not two within seconds', (await call('catchFirework', ['kanha', '1234'])).err === 'soon');
    for (let i = 0; i < 3; i++) { mem.holidayCatch.fireLast.c2 = 0; Math.random = () => 0.1; c = await call('catchFirework', ['kanha', '1234']); Math.random = rnd; }
    ok('a lucky one is 5 points on the board at once', c.ok && c.pts === 5 && c.game.me.parts.fire === 3 * P.fire && c.left === 0, c && c.game && c.game.me);
    mem.holidayCatch.fireLast.c2 = 0; ok('three a day, then no more', (await call('catchFirework', ['kanha', '1234'])).err === 'cap');
    ok('an applicant or a wrong PIN gets none', !(await call('catchFirework', ['ann@e.com', '1234'])).ok && !(await call('catchFirework', ['kanha', '0000'])).ok);
    delete mem.holidayCatch;
  }
}

console.log('2c. the holiday catch');
{
  const md = today.slice(5), season = md >= '11-15' && md <= '12-27';
  const b0 = await call('getGame', ['kanha', '1234', 'siemreap']);
  if (!season) {
    ok('out of season: no catching, and the board says so', (await call('catchHoliday', ['kanha', '1234'])).err === 'season' && b0.holiday === null);
  } else {
    ok('in season: three to catch today', b0.holiday && b0.holiday.left === 3, b0.holiday);
    const c1 = await call('catchHoliday', ['kanha', '1234']);
    ok('a catch is 5 points, on the board at once', c1.ok && c1.pts === 5 && c1.left === 2 && c1.game.me.parts.holiday === 5 && c1.game.me.pts === b0.me.pts + 5, [c1.left, c1.game && c1.game.me]);
    const c2 = await call('catchHoliday', ['kanha', '1234']);
    ok('not two within half a minute', c2.ok === false && c2.err === 'soon', c2);
    mem.holidayCatch.last.c2 = 0; await call('catchHoliday', ['kanha', '1234']);
    mem.holidayCatch.last.c2 = 0; const c4 = await call('catchHoliday', ['kanha', '1234']);
    mem.holidayCatch.last.c2 = 0; const c5 = await call('catchHoliday', ['kanha', '1234']);
    ok('three a day, then no more', c4.ok && c4.left === 0 && c5.ok === false && c5.err === 'cap' && mem.holidayCatch.catches.c2[today] === 3, [c4.left, c5]);
    const b1 = await call('getGame', ['kanha', '1234', 'siemreap']);
    ok('… 15 points, and nothing left today', b1.me.parts.holiday === 15 && b1.holiday.left === 0, [b1.me.parts, b1.holiday]);
    mem.holidayCatch.catches.c2[today] = 99;
    ok('a tampered count still gives at most three', (await call('getGame', ['kanha', '1234', 'siemreap'])).me.parts.holiday === 15);
    delete mem.holidayCatch;
  }
  ok('a bad PIN or an applicant catches nothing', (await call('catchHoliday', ['kanha', '9999'])).ok === false && (await call('catchHoliday', ['ann@e.com', '1234'])).ok === false);
}

console.log('2d. Santa');
{
  const md = today.slice(5), season = md >= '11-15' && md <= '12-27';
  const b0 = await call('getGame', ['kanha', '1234', 'siemreap']);
  if (!season) {
    ok('out of season: no Santa, and the board says so', (await call('catchSanta', ['kanha', '1234'])).err === 'season' && b0.santa === null);
  } else {
    ok('in season: three Santas to catch today', b0.santa && b0.santa.left === 3, b0.santa);
    const c1 = await call('catchSanta', ['kanha', '1234']);
    ok('Santa is 5 points, on the board at once', c1.ok && c1.pts === 5 && c1.left === 2 && c1.game.me.parts.santa === 5 && c1.game.me.pts >= b0.me.pts + 5, [c1.left, c1.game && c1.game.me]);
    ok('not two within a minute', (await call('catchSanta', ['kanha', '1234'])).err === 'soon');
    ok('… and a snowflake still counts on its own', (await call('catchHoliday', ['kanha', '1234'])).ok === true);
    for (let i = 0; i < 2; i++) { mem.holidayCatch.santaLast.c2 = 0; await call('catchSanta', ['kanha', '1234']); }
    mem.holidayCatch.santaLast.c2 = 0;
    const cx = await call('catchSanta', ['kanha', '1234']);
    ok('three a day, then no more', cx.ok === false && cx.err === 'cap' && mem.holidayCatch.santa.c2[today] === 3, cx);
    mem.holidayCatch.santa.c2[today] = 500;
    const b1 = await call('getGame', ['kanha', '1234', 'siemreap']);
    ok('a tampered count still gives at most three catches (15 points)', b1.me.parts.santa === 15 && b1.santa.left === 0, [b1.me.parts, b1.santa]);
    ok('what others see is still points, never a Santa count', b1.people.every(p => !('santa' in p)));
    delete mem.holidayCatch;
  }
  ok('a bad PIN or an applicant catches no Santa', (await call('catchSanta', ['kanha', '9999'])).ok === false && (await call('catchSanta', ['ann@e.com', '1234'])).ok === false);
}

console.log('3. no way off');
ok('there is no handler to step off', (await call('gameSetHide', ['kanha', '1234', true])).ok !== true && !mem.staff.find(s => s.id === 'c2').gameHide);

console.log('4. doors');
ok('a bad PIN gets nothing', (await call('getGame', ['cora', '9999', 'siemreap'])).ok === false);
ok('an applicant gets nothing', (await call('getGame', ['ann@e.com', '1234', 'siemreap'])).ok === false);
const pp = await call('getGame', ['cora', '1234', 'poipet']);
ok('another campus can be read', pp.ok && pp.campus === 'poipet' && pp.people.length === 1 && pp.me === null, pp);
const boot = await call('getMyBoot', ['cora', '1234']);
ok('the boot carries it', boot.ok && boot.game && boot.game.ok && boot.game.me.pts === row('c1').pts, boot.game && boot.game.me);

console.log('5. all time (Nov 2026, Andrew: "can you also show an all time board?")');
{
  const lastMon = day(monday, -7), lastSun = day(monday, -1);
  /* Kanha last week: opened two days, two habits on the first — 10 + 6, no streak by its Sunday */
  mem.lastSeen.days.c2 = [lastMon, day(lastMon, 1), today];
  mem.dailyLogs.push({ staffId: 'c2', date: lastMon, habits: { bible: true, prayer: true }, updated: nowIso });
  /* Pich (Poipet) last week, and someone archived: neither is on Siem Reap's board */
  mem.lastSeen.days.p1 = [lastMon, today];
  delete mem.gameWeeks;
  const weeks = (() => { let n = 0, m = '2026-11-16'; while (m <= monday) { n++; m = day(m, 7); } return n; })();
  const a = await call('getGame', ['kanha', '1234', 'siemreap']);
  const k = a.people.find(p => p.id === 'c2');
  ok('all time = last week (worked out) + this week', k && k.all === 16 + k.pts && a.me.all === k.all, [k, a.me && a.me.all]);
  ok('counted from the week the board began, this week included', a.allTime && a.allTime.from === '2026-11-16' && a.allTime.weeks === weeks, a.allTime);
  ok('an all-time place for everyone, by all-time points', a.people.every(p => p.allRank >= 1) && a.people.slice().sort((x, y) => x.allRank - y.allRank).every((p, i, arr) => !i || arr[i - 1].all >= p.all), a.people);
  ok('reading writes nothing (the board is worked out, not stored)', !('gameWeeks' in mem));
  await call('getMyBoot', ['kanha', '1234']);
  ok('… a page open neither', !('gameWeeks' in mem));
  const r1 = await api.runGameBank();
  ok('the hourly job banks the finished weeks', r1.ok && r1.banked.includes(lastMon) && mem.gameWeeks.weeks[lastMon].c2 === 16 && mem.gameWeeks.weeks[lastMon].p1 === P.open, [r1, mem.gameWeeks]);
  ok('… everyone active on both campuses, nobody archived or applying', !('ar' in mem.gameWeeks.weeks[lastMon]) && !('ap' in mem.gameWeeks.weeks[lastMon]));
  ok('… never this week', !mem.gameWeeks.weeks[monday]);
  const r2 = await api.runGameBank();
  ok('a second run banks nothing again', r2.ok && r2.banked.length === 0, r2);
  /* the opened-days history is kept only 90 days: a banked week keeps its points once it has gone */
  mem.lastSeen.days.c2 = [today];
  mem.dailyLogs = mem.dailyLogs.filter(r => r.date !== lastMon);
  const b = await call('getGame', ['kanha', '1234', 'siemreap']);
  ok('a banked week keeps its points when the evidence has gone', b.people.find(p => p.id === 'c2').all === 16 + b.people.find(p => p.id === 'c2').pts, b.people.find(p => p.id === 'c2'));
  mem.gameWeeks.weeks[lastMon].c2 = 'lots'; mem.gameWeeks.weeks[lastMon].c3 = -50;
  const c = await call('getGame', ['kanha', '1234', 'siemreap']);
  ok('a bad banked value counts as nothing', c.people.find(p => p.id === 'c2').all === c.people.find(p => p.id === 'c2').pts && c.people.find(p => p.id === 'c3').all === c.people.find(p => p.id === 'c3').pts);
  ok('Poipet\'s board has its own people, with their banked weeks', (await call('getGame', ['kanha', '1234', 'poipet'])).people.find(p => p.id === 'p1').all >= P.open);
  ok('nothing of what anyone did leaves', !/bible|prayer|atomic|Cups|tok-c3/.test(JSON.stringify(c)));
}

console.log('6. habits marked the next day carry the day streak on (Nov 2026, Andrew)');
{
  /* Quiet opened the app today and the day before yesterday; yesterday they forgot */
  mem.lastSeen.days.c3 = [day(today, -2), today];
  const before = await call('getGame', ['quiet', '1234', 'siemreap']);
  ok('a missed day breaks the streak', before.me.streak === 1, before.me);
  const r = await call('saveDaily', ['quiet', '1234', day(today, -1), { habits: { bible: true } }]);
  ok('marking yesterday\'s habit answers with the board, the streak carried on', r.ok && r.game && r.game.ok && r.game.me.streak === 3, r.game && r.game.me);
  ok('… and the board says so after', (await call('getGame', ['quiet', '1234', 'siemreap'])).me.streak === 3);
  /* a day in an earlier week counts too: ten days in a row back from yesterday, all marked */
  mem.lastSeen.days.c3 = [today];
  for (let i = 1; i <= 10; i++) await call('saveDaily', ['quiet', '1234', day(today, -i), { habits: { bible: true } }]);
  ok('days in an earlier week carry it on as well', (await call('getGame', ['quiet', '1234', 'siemreap'])).me.streak === 11);
  const t2 = await call('saveDaily', ['quiet', '1234', today, { habits: { bible: true } }]);
  ok('today\'s taps answer without the board (they are many, and opening the app counts today)', t2.ok && t2.game === undefined);
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
