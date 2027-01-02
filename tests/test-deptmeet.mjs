/* The department meeting (beta part 'deptmeet') on the server, against the real api.js: who runs it and who is in it, and that its
   scorecard, rocks, issues and tasks are the very ones the rest of the app uses. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-11-20T10:00:00+07:00');
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('deptmeet');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
fs.copyFileSync(REPO + '/netlify/functions/api.js', TMP + '/api.js');
fs.writeFileSync(TMP + '/team-seed.js', 'export default [];');
for (const f of ['portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const st = (o) => ({ role: '', active: true, campus: 'siemreap', ...o });
mem.staff = [
  st({ id: 'st_d', name: 'Dee Director', username: 'dee', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  st({ id: 'st_o', name: 'Oli Overseer', username: 'oli', dept: 'Campus Leadership', ministry: 'Community Service' }),
  st({ id: 'st_c', name: 'Cafe Cam', username: 'cam', dept: 'Community Service', ministry: 'Cafe', leads: ['Community Service|Cafe'], surveyToken: 'tok_cam' }),
  st({ id: 'st_e', name: 'Eve Evangelist', username: 'eve', dept: 'Community Service', ministry: 'Evangelism', leads: ['Community Service|Evangelism'] }),
  st({ id: 'st_n', name: 'Nan Member', username: 'nan', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_y', name: 'Yan Youth', username: 'yan', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  st({ id: 'st_m', name: 'Mia Media', username: 'mia', dept: 'Youth Education', ministry: 'GP Media' }),
  st({ id: 'st_p', name: 'Pip Poipet', username: 'pip', campus: 'poipet', dept: 'Community Service', ministry: 'Cafe' }),
  st({ id: 'st_s', name: 'Sam Skills', username: 'sam', dept: 'Skills Training', ministry: 'Finances' }),
  st({ id: 'st_a', name: 'Ada Admin', username: 'ada', dept: 'Skills Training', ministry: 'Finances', isAdmin: true }),
  st({ id: 'st_x', name: 'Appy Applicant', username: 'appy', kind: 'applicant', applicant: { type: 'staff' } }),
].map(s => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) }));
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json().catch(() => null);
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const P = (u) => [u, '1234'], CS = 'Community Service';
const get = (u, d) => call('deptMeetGet', [...P(u), d || '']), doit = (u, op, x) => call('deptMeetDo', [...P(u), CS, op, x || {}]);
const is = (d, t) => (d.issues || []).find((x) => x.title === t);
mem.entries = [46, 45, 44].map((w, i) => ({ campus: 'siemreap', dept: CS, ministry: 'Cafe', metric: 'Cups Sold', week: w, year: 2026, value: 100 + i * 10, updated: '2026-11-1' + (6 - i) + 'T03:00:00.000Z' }));
mem.metricOverrides = [{ campus: 'siemreap', dept: CS, ministry: 'Cafe', hidden: [], custom: [], cadence: {}, goals: { 'Cups Sold': { goal: 120, dir: 'gte' } } }];

console.log('=== who ===');
let r = await get('cam', CS);
ok('in beta: not yet, outside leadership', r.err === 'beta', r);
await call('betaRelease', [...P('ada'), 'deptmeet', true]);
r = await get('oli');
ok('a director opens their own department and runs it', r.ok && r.dept === CS && r.canRun === true, r);
ok('its people: the director first, then the ministries’ leaders', r.team.map((p) => p.id).join() === 'st_o,st_c,st_e' && r.team[0].director, r.team);
ok('a ministry leader is in it, and doesn’t run it', await get('cam').then((x) => x.ok && x.canRun === false && x.waiting === undefined));
for (const u of ['nan', 'mia', 'yan', 'pip', 'appy', 'sam']) ok(u + ' can’t open it', (await get(u, CS)).ok === false);
r = await get('dee');
ok('a Campus Director picks from the departments', r.ok && r.dept === '' && r.can[CS] === 'run' && r.glance[CS].last === null, r);
ok('an admin too', (await get('ada', CS)).canRun === true);

console.log('=== the same numbers, rocks, issues and tasks ===');
r = await get('oli');
const cups = r.score.rows.find((x) => x.metric === 'Cups Sold');
const mine = (await call('getMyBoot', P('oli'))).myScore.rows.find((x) => x.metric === 'Cups Sold');
ok('the scorecard is the director’s own, goal and weeks', cups && cups.goal === 120 && JSON.stringify(cups.vals) === JSON.stringify(mine.vals), [cups, mine]);
ok('never the check-ins or the staff debt', !r.score.rows.some((x) => x.what === 'checkin' || x.what === 'debt'));
await call('myScoreSave', [...P('oli'), { stars: [cups.key] }]);
ok('a starred number says so here, and is on leadership’s scorecard', (await get('oli')).score.rows.find((x) => x.key === cups.key).star === true && (await call('getLeadMeeting', P('dee'))).score.some((x) => x.key === cups.key));
r = await call('saveRock', [...P('oli'), { campus: 'siemreap', dept: CS, ministry: '', title: 'Two new teams', status: 'on' }]);
ok('a rock saved on the Rocks tab is in the meeting', (await get('cam')).rocks.some((x) => x.title === 'Two new teams'));
r = await call('saveIssue', [...P('cam'), { campus: 'siemreap', dept: CS, ministry: '', title: 'No van on Fridays' }]);
ok('an issue on the Issues page is in the meeting', !!is(await get('eve'), 'No van on Fridays'));
r = await call('saveIssue', [...P('cam'), { title: 'Fridge broke' }]);
const fridge = is(r, 'Fridge broke').id;
ok('a ministry’s own issue is not', !is(await get('oli'), 'Fridge broke'));
await call('issueMove', [...P('cam'), fridge, 'up']);
r = await get('oli');
ok('pushed up, it waits for the director', r.waiting.length === 1 && !is(r, 'Fridge broke'));
ok('… who alone sees it', !JSON.stringify(await get('eve')).includes('Fridge broke'));
ok('a leader can’t bring it in', (await doit('eve', 'bring', { id: fridge })).err === 'not_authorized');
r = await doit('oli', 'bring', { id: fridge });
ok('brought in, everyone in the meeting sees it', !!is(r, 'Fridge broke') && r.waiting.length === 0 && !!is(await get('eve'), 'Fridge broke'));

console.log('=== running it ===');
ok('a leader can’t start it', (await doit('cam', 'start')).err === 'not_authorized');
r = await doit('oli', 'start'); const t0 = r.run && r.run.startedAt;
ok('the director starts it; 45 minutes', r.run && r.run.part === 0 && Object.values(r.minutes).reduce((a, b) => a + b, 0) === 45, r.minutes);
ok('a second start joins it', (await doit('dee', 'start')).run.startedAt === t0);
r = await doit('oli', 'update', { present: ['st_o', 'st_c', 'st_e', 'nobody'], part: 5, top: [fridge] });
ok('who is here, the part and the ranking', r.run.present.length === 3 && r.run.part === 5 && r.run.top[0] === fridge, r.run);
r = await doit('cam', 'update', { part: 1, present: [], ratings: { st_o: 1 }, rating: 9 });
ok('a leader only gives their own rating', r.run.part === 5 && r.run.present.length === 3 && r.run.ratings.st_c === 9 && r.run.ratings.st_o === undefined, r.run);
r = await doit('eve', 'headline', { text: 'Six people baptised' });
ok('a headline', r.headlines.length === 1);
ok('not someone else’s to delete', (await doit('cam', 'headlineDel', { id: r.headlines[0].id })).err === 'not_authorized');
r = await doit('cam', 'todo', { text: 'Call the van owner', owner: 'st_e', rid: 'aaaaaa1' });
const gt = mem.gpTasks.tasks.find((x) => x.title === 'Call the van owner'), L = gt && mem.gpTasks.lists.find((x) => x.id === gt.listId);
ok('a task is a GP Task in the department’s list, theirs, due in seven days', gt && L.dept === CS && L.scope === 'dept' && gt.assignees[0] === 'st_e' && gt.due === '2026-11-27', gt);
await doit('cam', 'todo', { text: 'Call the van owner', owner: 'st_e', rid: 'aaaaaa1' });
ok('the same tap twice is one task', mem.gpTasks.tasks.filter((x) => x.title === 'Call the van owner').length === 1);
console.log('=== the big 3 ===');
const G = (id) => mem.goals && mem.goals.filter((g) => g.staffId === id), gid = gt.id;
ok('only the director, or the owner, puts it there', (await doit('cam', 'big3', { id: gid, on: true })).err === 'not_authorized');
r = await doit('oli', 'big3', { id: gid, on: true });   // 20 Nov 2026 is a Friday
ok('into the owner’s goals — from Friday, next week’s', r.big3[gid] === true && r.big3Next === true && G('st_e').length === 1 && G('st_e')[0].week === 48 && G('st_e')[0].items[0].ref === 'task|' + gid, G('st_e'));
await doit('oli', 'big3', { id: gid, on: true });
ok('twice is once', G('st_e')[0].items.length === 1);
r = await doit('eve', 'big3', { id: gid, on: false });
ok('the owner can take it back out', !r.big3[gid] && G('st_e')[0].items.length === 0);
await call('saveGoals', [...P('eve'), 48, [{ text: 'a' }, { text: 'b' }, { text: 'c' }]]);
ok('three of their own are never moved', (await doit('oli', 'big3', { id: gid, on: true })).err === 'goals_full' && G('st_e')[0].items.map((i) => i.text).join('') === 'abc');
await call('saveGoals', [...P('eve'), 48, [{ text: 'a' }]]);
await doit('oli', 'big3', { id: gid, on: true });
ok('beside one they wrote', G('st_e')[0].items.map((i) => i.text).join() === 'a,Call the van owner');

ok('decided needs the decision', (await doit('oli', 'issue', { id: fridge, how: 'solved' })).err === 'bad_decision');
r = await doit('oli', 'issue', { id: fridge, how: 'solved', decision: 'Buy a new one' });
ok('decided: off the list, in the record', !is(r, 'Fridge broke') && r.run.solved[0].decision === 'Buy a new one');
ok('… and the Cafe reads it on the Issues page', is(await call('getProjects', P('cam')), 'Fridge broke').decision === 'Buy a new one');
const van = is(await get('oli'), 'No van on Fridays').id;
r = await doit('oli', 'issue', { id: van, how: 'up' });
ok('up to leadership: a card on their agenda', r.ok && r.up.length === 1 && r.up[0].status === 'open' && mem['leadBoard:siemreap'].cards.some((c) => c.title === 'No van on Fridays'), r.up);
const card = mem['leadBoard:siemreap'].cards.find((c) => c.title === 'No van on Fridays').id;
await call('leadMeetStart', P('dee')); await call('leadMeetSolve', [...P('dee'), { cardId: card, decision: 'Share the YDC van' }]);
r = await get('eve');
ok('what leadership decides is read back in the department’s meeting', r.up.length === 1 && r.up[0].status === 'solved' && r.up[0].decision === 'Share the YDC van', r.up);
r = await call('leadMeetTodo', [...P('dee'), { text: 'Ask YDC', owner: 'st_o' }]);
const lt = r.todo;
mem.beta = Object.assign({}, mem.beta, { off: { projects: true } });   // Campus Leadership tries what is in beta too (Jan 2027): "without the part" is now one switched off
ok('there it goes with the projects', (await call('leadMeetBig3', [...P('dee'), lt, true])).err === 'beta');
mem.beta = Object.assign({}, mem.beta, { off: {} }); await call('betaRelease', [...P('ada'), 'projects', true]);
r = await call('leadMeetBig3', [...P('dee'), lt, true]);
ok('the leadership meeting does the same', r.ok && r.big3[lt] === true && G('st_o')[0].items[0].text === 'Ask YDC', r);
r = await call('leadMeetTodo', [...P('dee'), { text: 'Everyone pray' }]);
ok('a task with nobody named has nobody’s big 3', (await call('leadMeetBig3', [...P('dee'), r.todo, true])).err === 'no_owner');
ok('not for anyone outside leadership', (await call('leadMeetBig3', [...P('cam'), lt, true])).err === 'not_authorized');
await call('saveGoals', [...P('oli'), 48, [Object.assign({}, G('st_o')[0].items[0], { pct: 100 })]]);
ok('the goal finished, the task is done in GP Tasks and on the board', mem.gpTasks.tasks.find((x) => x.leadId === lt).done && mem['leadBoard:siemreap'].cards.some((c) => (c.tasks || []).some((k) => k.id === lt && k.done)));
r = await call('saveIssue', [...P('eve'), { campus: 'siemreap', dept: CS, ministry: '', title: 'Too few volunteers' }]);
r = await doit('oli', 'issue', { id: is(r, 'Too few volunteers').id, how: 'rock' });
ok('an issue becomes the department’s rock', r.ok && r.rocks.some((x) => x.title === 'Too few volunteers' && x.dept === CS && !x.ministry), r);
await doit('oli', 'update', { ratings: { st_o: 8 } });
r = await doit('oli', 'end');
const rec = r.past && r.past[r.past.length - 1];
ok('ended: the record', r.run === null && rec && r.ended === rec.id && rec.avg === 8.5 && rec.solved.length === 3 && rec.newTodos[0].owner === 'Eve Evangelist' && rec.headlines.length === 1 && r.headlines.length === 0, rec);
ok('it can’t end twice', (await doit('oli', 'end')).err === 'no_meeting');

console.log('=== the next one ===');
const tid = gt.id;
ok('last week’s task isn’t due yet', !(await get('oli')).todos.find((x) => x.id === tid).read);
await call('saveGpTask', [...P('eve'), { id: tid, done: true }]);
r = await get('oli');
ok('… and so is the goal', G('st_e')[0].items[1].pct === 100, G('st_e'));
ok('ticked in GP Tasks, it is done here', r.todos.find((x) => x.id === tid).done && r.todos.find((x) => x.id === tid).read);
ok('only tasks from these meetings can be ticked here', (await doit('cam', 'tick', { id: 'tk_other', done: true })).err === 'not_found');
await doit('oli', 'start');
await doit('oli', 'end', { cancel: true });
ok('cancelled: no record', (await get('oli')).past.length === 1);
r = await doit('oli', 'set', { day: 4, len: 30 });
ok('the day and the length', r.day === 4 && r.minutes.issues === 7);
ok('nothing of it on the public roster', !JSON.stringify(await call('teamRoster', [])).includes('Share the YDC van'));

console.log('=== what is waiting, getting ready, the reminder ===');
{
  const day = (n) => new Date(Date.parse('2026-11-20T00:00:00Z') + n * 864e5).toISOString().slice(0, 10), YE = 'Youth Education', look = async (u, d) => (await get(u, d)).look, of = (l, m) => Object.fromEntries((((l || []).find((x) => x.ministry === m) || {}).items || []).map((i) => [i.k, i.n]));
  const g = mem.gpTasks || (mem.gpTasks = { lists: [], tasks: [] }); g.lists.push({ id: 'l_caf9', campus: 'siemreap', scope: 'ministry', dept: CS, ministry: 'Cafe', title: 'Cafe' }, { id: 'l_pp9', campus: 'poipet', scope: 'ministry', dept: CS, ministry: 'Cafe', title: 'Cafe' });
  g.tasks.push({ id: 'lk1', listId: 'l_caf9', title: 'Secret words one', due: day(-3), done: false, status: 'open', assignees: [] }, { id: 'lk2', listId: 'l_caf9', title: 'Not yet', due: day(3), done: false, status: 'open', assignees: [] }, { id: 'lk3', listId: 'l_pp9', title: 'Other base', due: day(-3), done: false, status: 'open', assignees: [] });
  mem['cafe:siemreap'] = { weeks: { '2026-11-02': { cups: 5 } } };
  mem['localOut:siemreap'] = { events: [{ id: 'e1', title: 'Park time', kind: 'park', date: day(-2), from: '09:00', to: '10:00', freq: 'none', lead: 'st_e' }, { id: 'e2', title: 'Riverside', kind: 'park', date: day(5), from: '09:00', to: '10:00', freq: 'none', lead: '' }], sign: {}, res: {}, logs: [] };
  mem['cnHub:siemreap'] = { ready: null, ticks: {}, friends: [{ id: 'f1', date: day(-20), name: 'Hidden Friend', st: 'todo', who: '', back: [], notes: '' }, { id: 'f2', date: day(-1), name: 'Too Soon', st: 'todo', who: '', back: [] }] };
  mem['sports:siemreap'] = { teams: [{ id: 't1', name: 'Hidden Team', sport: 'football', days: [1, 2, 3, 4, 5, 6, 7], since: day(-2), off: false, coaches: [] }], players: [], sess: [], coaches: [], kit: [{ id: 'k', name: 'Hidden Ball', n: 1, st: 'fix' }] };
  mem['mediaPlan:siemreap'] = { items: [{ id: 'm1', kind: 'post', title: 'Hidden Post', stage: 'making', date: day(-1) }, { id: 'm2', kind: 'post', title: 'A story', stage: 'idea', from: 'Cafe', at: day(-1) }] };
  let l = await look('oli');
  ok('what is waiting: the cafe’s late task and last week’s cups, not the other base’s', of(l, 'Cafe').tasks === 1 && of(l, 'Cafe').ca_week === 1, l);
  ok('… the outreach nobody told about, and the one nobody leads', of(l, 'Evangelism').ev_told === 1 && of(l, 'Evangelism').ev_lead === 1, l);
  ok('… one new friend to contact, not yesterday’s', of(l, 'Community Night').cn_friend === 1, l);
  ok('a ministry leader sees the same', JSON.stringify(await look('cam')) === JSON.stringify(l));
  const y = await look('yan', YE); ok('Youth Education: practices, equipment, a late post, a story waiting', of(y, 'Sports').sp_due === 2 && of(y, 'Sports').sp_kit === 1 && of(y, 'GP Media').me_late === 1 && of(y, 'GP Media').me_asks === 1, y);
  ok('counts only: no name, title or team in it', !/Hidden|Secret|Too Soon|Park|Riverside|A story/.test(JSON.stringify([l, y])));
  mem['cafe:siemreap'] = 'broken'; ok('a store that can’t be read leaves the meeting standing', of(await look('oli'), 'Cafe').tasks === 1); delete mem['cafe:siemreap'];
  mem.staff.push({ id: 'st_l', name: 'Lin Lecture', username: 'lin', role: '', active: true, campus: 'siemreap', dept: 'Leadership Development', ministry: 'DBS', pinSalt: 'x', pinHash: 'x' });
  for (const d of ['Skills Training', 'Leadership Development']) ok(d + ' opens too', Array.isArray(await look('ada', d)));
  /* the boot: my own meeting only */
  const boot = async (u) => (await call('getMyBoot', P(u))).deptMeet; const b = await boot('cam');
  ok('the boot carries my own department’s meeting', b && b.length === 1 && b[0].dept === CS && Number.isInteger(b[0].day), b); ok('… not to someone who leads nothing, nor merely because they may open them all', !(await boot('nan')) && !(await boot('ada')) && !(await boot('dee')));
  ok('… nor where no meeting has begun', !(await boot('yan')) || !(await boot('yan')).length);
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
