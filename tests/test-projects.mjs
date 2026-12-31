/* Projects: rocks and ordinary projects in one place, and the issues that feed them (beta part 'projects') — against the real
   api.js. Dec 2026 (Uriah): "has some of the projects as rocks and leaves others as just projects … issues can become projects or
   rocks as needed". Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-11-20T10:00:00+07:00');
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('projects');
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
  st({ id: 'st_c', name: 'Cafe Cam', username: 'cam', dept: 'Community Service', ministry: 'Cafe' }),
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
const P = (u) => [u, '1234'];
const rock = (d, id) => (d.rocks || []).find(r => r.id === id);

const CAFE = { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe' };
const pj = (d, title) => (d.projects || []).find((x) => x.title === title), is = (d, title) => (d.issues || []).find((x) => x.title === title);

console.log('=== in beta ===');
let r = await call('getProjects', P('cam'));
ok('not a tester: nothing', r.ok === false && r.err === 'beta', r);
ok('… nor on the boot', (await call('getMyBoot', P('cam'))).proj === null);
ok('an applicant never', (await call('getProjects', P('appy'))).ok === false);
r = await call('betaRelease', [...P('ada'), 'projects', true]);
ok('an admin opens it to everyone', r.ok, r);

console.log('=== projects ===');
r = await call('saveProject', [...P('cam'), { title: 'New patio', due: '2026-12-10', rid: 'abc123' }]);
ok('with no team named it is my ministry’s, mine, to do', r.ok && pj(r, 'New patio').ministry === 'Cafe' && pj(r, 'New patio').owner === 'st_c' && pj(r, 'New patio').status === 'todo', r);
const patio = pj(r, 'New patio').id;
r = await call('saveProject', [...P('cam'), { title: 'New patio', rid: 'abc123' }]);
ok('the same tap twice is one project', r.projects.filter((x) => x.title === 'New patio').length === 1);
ok('another ministry doesn’t see it', !pj(await call('getProjects', P('mia')), 'New patio'));
ok('nor the same ministry on the other campus', !pj(await call('getProjects', P('pip')), 'New patio'));
ok('Campus Leadership and admins do', !!pj(await call('getProjects', P('dee')), 'New patio') && !!pj(await call('getProjects', P('ada')), 'New patio'));
r = await call('saveProject', [...P('mia'), { id: patio, status: 'done' }]);
ok('another ministry can’t change it', r.ok === false && mem.projects.projects.find((x) => x.id === patio).status === 'todo', r);
r = await call('saveProject', [...P('mia'), { ...CAFE, title: 'Sneak' }]);
ok('or add one to it', r.err === 'not_authorized', r);
r = await call('saveProject', [...P('cam'), { id: patio, status: 'doing' }]);
ok('moved to doing: the rest stays', pj(r, 'New patio').status === 'doing' && pj(r, 'New patio').due === '2026-12-10' && pj(r, 'New patio').owner === 'st_c', pj(r, 'New patio'));
r = await call('saveProject', [...P('cam'), { id: patio, status: 'nonsense', owner: 'st_p' }]);
ok('a bad status is ignored; someone on the other campus can’t own it', pj(r, 'New patio').status === 'doing' && pj(r, 'New patio').owner === '');
r = await call('saveProject', [...P('mia'), { dept: '_me', title: 'My own thing', owner: 'st_c' }]);
ok('a project of my own is mine alone', pj(r, 'My own thing').owner === 'st_m' && !pj(await call('getProjects', P('ada')), 'My own thing'), r);
r = await call('getMyBoot', P('mia'));
ok('My Home carries my open projects', r.proj.mine.length === 1 && r.proj.mine[0].title === 'My own thing', r.proj);

console.log('=== tasks under a project ===');
r = await call('saveGpTask', [...P('cam'), { projId: patio, title: 'Buy wood' }]);
ok('a task for it goes in the ministry’s list and counts', r.ok && pj(r.proj, 'New patio').taskN === 1 && r.lists.find((l) => l.id === r.tasks.find((t) => t.id === r.saved).listId).ministry === 'Cafe', r);
const wood = r.saved;
r = await call('saveGpTask', [...P('cam'), { id: wood, done: true }]);
ok('ticked: 1 of 1', pj(r.proj, 'New patio').taskDone === 1);
r = await call('saveGpTask', [...P('mia'), { projId: patio, title: 'Sneak' }]);
ok('nobody outside the team hangs a task on it', r.err === 'no_project', r);

console.log('=== a project becomes a rock, and back ===');
r = await call('projConvert', [...P('cam'), { kind: 'project', id: patio, to: 'rock' }]);
let rk = (r.rocks || []).find((x) => x.title === 'New patio');
ok('it is a rock this quarter, its task with it', r.ok && rk && rk.year === 2026 && rk.q === 4 && rk.taskN === 1 && rk.taskDone === 1 && !pj(r, 'New patio'), r);
ok('the task belongs to the rock now, not the project', (() => { const t = mem.gpTasks.tasks.find((x) => x.id === wood); return t.rockId === rk.id && !t.projId; })());
ok('doing it twice makes nothing more', (await call('projConvert', [...P('cam'), { kind: 'project', id: patio, to: 'rock' }])).err === 'not_found');
r = await call('projConvert', [...P('mia'), { kind: 'rock', id: rk.id, to: 'project' }]);
ok('another ministry can’t turn it', r.ok === false && mem.rocks.rocks.some((x) => x.id === rk.id), r);
r = await call('projConvert', [...P('cam'), { kind: 'rock', id: rk.id, to: 'project' }]);
ok('back to just a project: the rock is gone, the task came along', r.ok && !r.rocks.some((x) => x.title === 'New patio') && pj(r, 'New patio').taskDone === 1, r);

console.log('=== issues ===');
r = await call('saveIssue', [...P('cam'), { title: 'Coffee machine leaks', note: 'Every morning' }]);
ok('an issue on my ministry’s list', is(r, 'Coffee machine leaks').ministry === 'Cafe' && is(r, 'Coffee machine leaks').status === 'open', r);
ok('another ministry never sees it', !is(await call('getProjects', P('mia')), 'Coffee machine leaks'));
let iid = is(r, 'Coffee machine leaks').id;
r = await call('projConvert', [...P('mia'), { kind: 'issue', id: iid, to: 'project' }]);
ok('or turns it into anything', r.err === 'not_found');
r = await call('projConvert', [...P('cam'), { kind: 'issue', id: iid, to: 'project' }]);
ok('it becomes a project, note and all, and says so', pj(r, 'Coffee machine leaks').note === 'Every morning' && is(r, 'Coffee machine leaks').status === 'became' && is(r, 'Coffee machine leaks').became.id === pj(r, 'Coffee machine leaks').id, r);
ok('once only', (await call('projConvert', [...P('cam'), { kind: 'issue', id: iid, to: 'rock' }])).err === 'gone');
r = await call('saveIssue', [...P('cam'), { title: 'No plan for January' }]); iid = is(r, 'No plan for January').id;
r = await call('projConvert', [...P('cam'), { kind: 'issue', id: iid, to: 'rock', year: 2027, q: 1 }]);
rk = r.rocks.find((x) => x.title === 'No plan for January');
ok('or a rock next quarter', rk && rk.year === 2027 && rk.q === 1 && rk.owner === 'st_c', rk);
r = await call('saveIssue', [...P('cam'), { title: 'Who opens on Friday' }]); iid = is(r, 'Who opens on Friday').id;
r = await call('saveIssue', [...P('cam'), { id: iid, status: 'solved', decision: 'Cam does' }]);
ok('or is solved, with what was decided', is(r, 'Who opens on Friday').status === 'solved' && is(r, 'Who opens on Friday').decision === 'Cam does');
r = await call('saveIssue', [...P('cam'), { id: iid, status: 'open' }]);
ok('and opened again', is(r, 'Who opens on Friday').status === 'open');
r = await call('deleteIssue', [...P('cam'), iid]);
ok('or deleted', r.ok && !is(r, 'Who opens on Friday'));

console.log('=== leadership’s issues are the meeting’s ===');
await call('saveLeadCard', [...P('dee'), { title: 'Road is flooding', type: 'agenda', topic: 'issue', notes: 'Again' }]);
await call('saveLeadCard', [...P('dee'), { title: 'Christmas party', type: 'agenda', topic: 'event' }]);
await call('saveLeadCard', [...P('dee'), { title: 'Untagged item', type: 'agenda' }]);
r = await call('getProjects', P('oli'));
ok('the meeting’s issues show as leadership’s issues', is(r, 'Road is flooding') && is(r, 'Road is flooding').lead === true, r.issues);
ok('but not its events or untagged agenda items (Dec 2026, Andrew)', !is(r, 'Christmas party') && !is(r, 'Untagged item'), r.issues.map((i) => i.title));
ok('a ministry never sees them', !is(await call('getProjects', P('cam')), 'Road is flooding'));
const lid = is(r, 'Road is flooding').id;
ok('and can’t touch one', (await call('saveIssue', [...P('cam'), { id: lid, status: 'solved' }])).err === 'not_authorized' && (await call('projConvert', [...P('cam'), { kind: 'issue', id: lid, to: 'rock' }])).err === 'not_found');
r = await call('projConvert', [...P('dee'), { kind: 'issue', id: lid, to: 'project' }]);
let card = mem['leadBoard:siemreap'].cards.find((c) => c.title === 'Road is flooding');
ok('made a project: the card is finished on the board and says why', pj(r, 'Road is flooding').dept === 'Campus Leadership' && card.col === 'done' && /Again\n📁 .* now a project/.test(card.notes), card);
r = await call('saveIssue', [...P('dee'), { dept: 'Campus Leadership', campus: 'siemreap', title: 'Visas in January' }]);
ok('one added here is on the meeting’s agenda', mem['leadBoard:siemreap'].cards.some((c) => c.title === 'Visas in January' && c.type === 'agenda' && c.col === 'agenda') && !!is(r, 'Visas in January'));
r = await call('saveIssue', [...P('dee'), { id: is(r, 'Visas in January').id, status: 'solved', decision: 'Ask early' }]);
card = mem['leadBoard:siemreap'].cards.find((c) => c.title === 'Visas in January');
ok('solved here is solved there', card.col === 'done' && /Ask early/.test(card.notes) && !is(r, 'Visas in January'), card);
const brd = await call('getLeadBoard', P('dee'));
ok('the board still opens', brd.ok !== false && JSON.stringify(brd).includes('Visas in January'));

console.log('=== an issue pushed up: ministry → department leader → leadership’s meeting ===');
r = await call('saveIssue', [...P('cam'), { title: 'No budget for repairs', note: 'Since May' }]); iid = is(r, 'No budget for repairs').id;
ok('not by another ministry', (await call('issueMove', [...P('mia'), iid, 'up'])).err === 'not_found');
r = await call('issueMove', [...P('cam'), iid, 'up']);
ok('its team sends it to the department’s leader', r.ok && is(r, 'No budget for repairs').level === 'dept', r);
ok('the team can’t send it past them', (await call('issueMove', [...P('cam'), iid, 'up'])).err === 'not_authorized');
ok('or decide what the department does with it', (await call('projConvert', [...P('cam'), { kind: 'issue', id: iid, to: 'project' }])).err === 'not_authorized');
r = await call('getMyBoot', P('oli'));
ok('its director’s Home and bell have it', r.proj.up.length === 1 && r.proj.up[0].ministry === 'Cafe' && r.proj.issues.some((i) => i.id === iid), r.proj);
ok('still nobody else’s', !is(await call('getProjects', P('mia')), 'No budget for repairs') && !(await call('getMyBoot', P('mia'))).proj.issueN);
r = await call('issueMove', [...P('oli'), iid, 'back']);
ok('it can be given back', r.ok && !is(r, 'No budget for repairs').level);
await call('issueMove', [...P('cam'), iid, 'up']);
r = await call('issueMove', [...P('oli'), iid, 'up']);
card = mem['leadBoard:siemreap'].cards.find((c) => c.fromIssue === iid);
ok('the director puts it on the leadership meeting’s agenda, saying whose it is', r.ok && card && card.col === 'agenda' && /Since May\n↑ Cafe · Cafe Cam/.test(card.notes), card);
r = await call('getProjects', P('cam'));
ok('the team sees it is with leadership — and nothing else of the agenda', is(r, 'No budget for repairs').level === 'lead' && is(r, 'No budget for repairs').status === 'open' && !r.issues.some((i) => i.lead));
ok('and can’t settle it over their heads', (await call('saveIssue', [...P('cam'), { id: iid, status: 'solved' }])).err === 'with_lead' && (await call('projConvert', [...P('oli'), { kind: 'issue', id: iid, to: 'rock' }])).err === 'with_lead');
r = await call('saveIssue', [...P('dee'), { id: 'lc:' + card.id, status: 'solved', decision: 'Two hundred dollars a month' }]);
r = await call('getProjects', P('cam'));
ok('what the meeting decides comes back to the team', is(r, 'No budget for repairs').status === 'solved' && is(r, 'No budget for repairs').decision === 'Two hundred dollars a month', is(r, 'No budget for repairs'));
r = await call('saveIssue', [...P('cam'), { title: 'Two shifts empty' }]); iid = is(r, 'Two shifts empty').id;
await call('issueMove', [...P('cam'), iid, 'up']);
r = await call('projConvert', [...P('oli'), { kind: 'issue', id: iid, to: 'project' }]);
ok('settled by the director instead: the department’s project', pj(r, 'Two shifts empty').dept === 'Community Service' && pj(r, 'Two shifts empty').ministry === '' && is(r, 'Two shifts empty').status === 'became');

console.log('=== weekly goals from the list ===');
r = await call('saveGpTask', [...P('cam'), { projId: pj(await call('getProjects', P('cam')), 'New patio').id, title: 'Paint the fence' }]);
const fence = r.saved; const wkNow = 47;
r = await call('saveGoals', [...P('cam'), wkNow, [{ text: 'Paint the fence', pct: 0, ref: 'task|' + fence }, { text: 'Call home', pct: 0, ref: 'nonsense' }]]);
ok('a goal keeps the task it came from; a bad link is dropped', r.goals[0].items[0].ref === 'task|' + fence && r.goals[0].items[1].ref === '', r.goals);
r = await call('saveGpTask', [...P('cam'), { id: fence, done: true }]);
ok('the task ticked: the goal is at 100%', r.goals && r.goals[0].items[0].pct === 100 && r.goals[0].items[1].pct === 0, r.goals);
r = await call('saveGpTask', [...P('cam'), { id: fence, done: false }]);
ok('unticked: back to 0', r.goals[0].items[0].pct === 0);
r = await call('saveGoals', [...P('cam'), wkNow, [{ text: 'Paint the fence', pct: 100, ref: 'task|' + fence }]]);
ok('the goal brought to 100%: the task is done', r.ticked && r.ticked[0] === fence && mem.gpTasks.tasks.find((t) => t.id === fence).done === true, r);
r = await call('saveGoals', [...P('mia'), wkNow, [{ text: 'Not mine', pct: 100, ref: 'task|' + wood }]]);
ok('never someone else’s task', !r.ticked);

console.log('=== last quarter’s unfinished rock ===');
mem.rocks.rocks.push({ id: 'rk_old', ...CAFE, owner: 'st_c', year: 2026, q: 3, title: 'Half done', status: 'on', pct: 40, note: '' });
mem.gpTasks.tasks.push({ id: 'tk_old', listId: mem.gpTasks.tasks[0].listId, title: 'Finish it', done: false, assignees: [], status: 'open', rockId: 'rk_old', by: 'st_c', created: '2026-08-01' });
r = await call('projConvert', [...P('cam'), { kind: 'rock', id: 'rk_old', to: 'rock' }]);
rk = r.rocks.find((x) => x.fromRock === 'rk_old');
ok('carried into this quarter with its open task; the old one stays as history', rk && rk.q === 4 && rk.taskN === 1 && r.rocks.some((x) => x.id === 'rk_old'), r);
ok('carried once', (await call('projConvert', [...P('cam'), { kind: 'rock', id: 'rk_old', to: 'project' }])).err === 'gone');

console.log('=== whose it is, how urgent, and a nudge (Dec 2026) ===');
r = await call('saveProject', [...P('oli'), { title: 'Garden wall', dept: 'Community Service', ministry: 'Cafe', pri: 'urgent', due: '2026-12-01', time: '15:00' }]);
const wall = pj(r, 'Garden wall'); ok('urgent, with a day and a time', wall && wall.pri === 'urgent' && wall.time === '15:00', r);
r = await call('saveGpTask', [...P('oli'), { title: 'Buy bricks', projId: wall.id, assignees: ['st_c'] }]);
const brick = mem.gpTasks.tasks.find((t) => t.title === 'Buy bricks'), before = brick.listId;
r = await call('saveProject', [...P('oli'), { id: wall.id, dept: 'Community Service', ministry: 'Evangelism' }]);
const list = () => mem.gpTasks.lists.find((l) => l.id === mem.gpTasks.tasks.find((t) => t.id === brick.id).listId);
ok('moved to another team, its task goes with it', r.ok && pj(r, 'Garden wall').ministry === 'Evangelism' && list().ministry === 'Evangelism' && list().id !== before, r);
ok('its name, day and priority stay', pj(r, 'Garden wall').pri === 'urgent' && pj(r, 'Garden wall').due === '2026-12-01');
r = await call('saveProject', [...P('cam'), { title: 'Cam’s own job' }]); const own = pj(r, 'Cam’s own job').id;
r = await call('saveProject', [...P('cam'), { id: own, dept: 'Youth Education', ministry: 'GP Media' }]);
ok('never into a team I’m not in', r.ok === false && r.err === 'not_authorized' && mem.projects.projects.find((x) => x.id === own).ministry === 'Cafe', r);
r = await call('saveProject', [...P('oli'), { id: own, dept: '_me' }]);
ok('taken off the team, someone’s work is that person’s, never the mover’s (30 Dec 2026)', r.ok && mem.projects.projects.find((x) => x.id === own).owner !== 'st_o' && !(r.projects || []).some((x) => x.id === own), mem.projects.projects.find((x) => x.id === own));
{ const o0 = mem.projects.projects.find((x) => x.id === own); Object.assign(o0, { dept: 'Community Service', ministry: 'Cafe' }); }
const nud = () => (mem.gpTasks.tasks.find((t) => t.id === brick.id).nudge || {}).st_c || {};
r = await call('gpTaskNudge', [...P('oli'), brick.id, 'st_c', 'remind']); ok('reminded', r.did === 'reminded' && !!nud().remind, r);
r = await call('gpTaskNudge', [...P('oli'), brick.id, 'st_c', 'remind']); ok('once a day', r.did === 'already', r);
ok('not by somebody else', (await call('gpTaskNudge', [...P('mia'), brick.id, 'st_c', 'remind'])).ok === false);
ok('not someone it isn’t given to', (await call('gpTaskNudge', [...P('oli'), brick.id, 'st_m', 'remind'])).err === 'not_found');
r = await call('gpTaskNudge', [...P('oli'), brick.id, 'st_c', 'top3']);
ok('a free place: it goes straight into their top 3', r.did === 'added' && mem.goals.some((g) => g.staffId === 'st_c' && JSON.stringify(g).includes('task|' + brick.id)), r);
ok('“not this week” is only theirs to say', (await call('gpTaskNudge', [...P('oli'), brick.id, 'st_c', 'no'])).err === 'not_authorized');
ok('an applicant never', (await call('gpTaskNudge', [...P('appy'), brick.id, 'st_c', 'remind'])).ok === false);
await call('deleteProject', [...P('cam'), own]);

console.log('=== deleting ===');
const cm = pj(await call('getProjects', P('cam')), 'New patio').id;
r = await call('deleteProject', [...P('mia'), cm]); ok('not by another ministry', r.ok === false);
r = await call('deleteProject', [...P('cam'), cm]);
ok('gone, its task kept on its own', r.ok && !pj(r, 'New patio') && mem.gpTasks.tasks.some((t) => t.id === wood && !t.projId && !t.rockId));

/* two projects for each ministry to practise on (29 Dec 2026, Uriah) */
{ const T0 = mem.gpTasks.tasks.length, look = await call('adminSampleProjects', ['ada', '1234']);
  ok('samples: only an admin', (await call('adminSampleProjects', ['cam', '1234', 'make'])).err === 'not_authorized' && (await call('adminSampleProjects', ['appy', '1234', 'make'])).ok === false);
  ok('… asked first, it says where they would go and makes nothing', look.ok && look.places.includes('siemreap|Community Service|Cafe') && look.places.includes('poipet|Community Service|Cafe') && look.places.includes('siemreap|Campus Leadership|') && !mem.gpTasks.tasks.some((t) => t.sample), look.places);
  const mk = await call('adminSampleProjects', ['ada', '1234', 'make']); ok('two projects a ministry with someone in it, four tasks each', mk.ok && mk.projects === look.places.length * 2 && mk.tasks === mk.projects * 4 && mem.gpTasks.tasks.length === T0 + mk.tasks, mk);
  ok('again makes nothing more', (await call('adminSampleProjects', ['ada', '1234', 'make'])).projects === 0);
  const cam = await call('getProjects', ['cam', '1234']), cs = cam.projects.filter((p) => p.sample); ok('the Cafe sees its own two, with nobody on the tasks', cs.length === 2 && cs.every((p) => p.ministry === 'Cafe' && p.campus === 'siemreap' && p.taskN === 4) && mem.gpTasks.tasks.filter((t) => t.projId === cs[0].id).every((t) => !t.assignees.length && !t.due && t.km), cs);
  const one = mem.gpTasks.tasks.find((t) => t.projId === cs[0].id); await call('saveGpTask', ['cam', '1234', { id: one.id, title: one.km }]); ok('its Khmer sent back as read changes nothing', mem.gpTasks.tasks.find((t) => t.id === one.id).title === one.title);
  await call('saveGpTask', ['cam', '1234', { id: one.id, title: 'My own words', assignees: ['st_c'] }]); const o2 = mem.gpTasks.tasks.find((t) => t.id === one.id); ok('… worded by them, it is theirs', cs[0].sample && o2.title === 'My own words' && !o2.km && o2.assignees[0] === 'st_c');
  await call('deleteProject', ['cam', '1234', cs[1].id]); await call('adminSampleProjects', ['ada', '1234', 'make']); ok('one they deleted does not come back', !mem.projects.projects.some((p) => p.id === cs[1].id));
  { const md = (await call('getProjects', ['mia', '1234'])).projects.filter((p) => p.sample); await call('saveProject', ['mia', '1234', { id: md[0].id, sample: false }]); await call('saveProject', ['mia', '1234', { id: md[1].id, title: 'Our own film' }]);
    const a = mem.projects.projects.find((p) => p.id === md[0].id), b = mem.projects.projects.find((p) => p.id === md[1].id); ok('“Make it ours”, or a new name, and it is no sample any more', a && !a.sample && !a.note && a.km.title && b && !b.sample && b.title === 'Our own film' && !b.note, [a, b]);
    const ft = mem.gpTasks.tasks.find((t) => t.projId === md[0].id); const wk = await call('saveGoals', ['mia', '1234', 1, [{ text: ft.title, ref: 'task|' + ft.id, pct: 100, done: true }]]); ok('a team task nobody has, starred and finished as my goal, is ticked', mem.gpTasks.tasks.find((t) => t.id === ft.id).done, wk); }
  const rm = await call('adminSampleProjects', ['ada', '1234', 'remove']); ok('remove takes away what nobody touched, and leaves what they did', rm.ok && mem.projects.projects.filter((p) => p.sample).map((p) => p.id).join() === cs[0].id && mem.gpTasks.tasks.filter((t) => t.projId === cs[0].id).length === 4, [rm, mem.projects.projects.filter((p) => p.sample).map((p) => p.id)]); }
console.log('=== the meeting board’s projects are the shared ones ===');
{ const D = P('dee'); let q = await call('saveLeadRock', [...D, { title: 'Staff Offsite', owner: 'st_o', status: 'on' }]); const rk = q.rocks.find((x) => x.title === 'Staff Offsite').id;
  const card = async (o) => (await call('saveLeadCard', [...D, o])).saved.id;
  const c1 = await card({ title: 'Staff Offsite', type: 'agenda', topic: 'event', col: 'doing', due: '2026-12-29', owner: 'st_o' }), c2 = await card({ title: 'Legal documents', type: 'agenda', col: 'doing', owner: 'st_c' }), c3 = await card({ title: 'Just talk about it', type: 'agenda', col: 'agenda' }), c4 = await card({ title: 'A real issue', type: 'agenda', topic: 'issue', col: 'doing', owner: 'st_o' });
  await call('saveLeadTask', [...D, c1, { text: 'Book the place', owner: 'st_o' }]); await call('saveLeadTask', [...D, c1, { text: 'Tell everyone', owner: 'st_o', done: true }]);
  await (await import(TMP + '/api.js')).runReminders(); const doc = mem['leadBoard:siemreap'], cd = (id) => doc.cards.find((c) => c.id === id), pr = (t) => mem.projects.projects.find((x) => x.title === t && x.fromCard);
  ok('work on the board is a leadership project, with its owner, day and the rock of the same name', pr('Staff Offsite') && pr('Staff Offsite').owner === 'st_o' && pr('Staff Offsite').due === '2026-12-29' && pr('Staff Offsite').status === 'doing' && pr('Staff Offsite').rockId === rk && !!pr('Legal documents'), pr('Staff Offsite'));
  ok('what is only to talk about, and an issue, stay on the agenda', !pr('Just talk about it') && !pr('A real issue') && !cd(c3).toProj && cd(c4).type === 'agenda');
  ok('its tasks are under it in GP Tasks', mem.gpTasks.tasks.filter((x) => x.projId === pr('Staff Offsite').id).length === 2, mem.gpTasks.tasks.filter((x) => x.leadId));
  ok('the card keeps its tasks for the meeting, and is not a second project', cd(c1).toProj === pr('Staff Offsite').id && cd(c1).tasks.length === 2 && (await call('getProjects', D)).projects.filter((x) => x.title === 'Staff Offsite').length === 1);
  const n0 = mem.projects.projects.length; await (await import(TMP + '/api.js')).runReminders(); ok('the next hour changes nothing', mem.projects.projects.length === n0);
}
console.log('=== moving a project to another team, or to its owner alone ===');
{ const row = (id) => mem.projects.projects.find((x) => x.id === id), task = (t) => mem.gpTasks.tasks.find((x) => x.title === t), listOf = (t) => mem.gpTasks.lists.find((l) => l.id === task(t).listId);
  r = await call('saveProject', [...P('dee'), { ...CAFE, title: 'Mover', owner: 'st_c' }]); const m = pj(r, 'Mover').id;
  r = await call('saveGpTask', [...P('dee'), { projId: m, title: 'Mover task' }]); ok('its task starts in the Cafe’s list', r.ok && listOf('Mover task').ministry === 'Cafe', r);
  r = await call('saveProject', [...P('cam'), { id: m, campus: 'siemreap', dept: 'Youth Education', ministry: 'GP Media' }]); ok('someone can’t move it to a team that isn’t theirs', r.err === 'not_authorized' && row(m).ministry === 'Cafe', r);
  r = await call('saveProject', [...P('mia'), { id: m, dept: '_me' }]); ok('nor touch another team’s', r.err === 'not_found', r);
  r = await call('saveProject', [...P('dee'), { id: m, campus: 'siemreap', dept: 'Youth Education', ministry: 'GP Media' }]);
  ok('a leader moves it to another team, name, owner and tasks with it', r.ok && row(m).dept === 'Youth Education' && row(m).ministry === 'GP Media' && row(m).title === 'Mover' && row(m).owner === 'st_c' && listOf('Mover task').ministry === 'GP Media', row(m));
  ok('the new team sees it', !!pj(await call('getProjects', P('mia')), 'Mover'));
  r = await call('saveProject', [...P('dee'), { id: m, dept: '_me' }]);
  ok('… or to its owner alone', r.ok && row(m).dept === '_me' && row(m).owner === 'st_c' && row(m).campus === 'siemreap' && !row(m).rockId && !pj(r, 'Mover'), row(m));
  ok('the task is in the owner’s own list', listOf('Mover task').scope === 'personal' && listOf('Mover task').ownerId === 'st_c', listOf('Mover task'));
  ok('only the owner sees it now', !!pj(await call('getProjects', P('cam')), 'Mover') && !pj(await call('getProjects', P('mia')), 'Mover') && !pj(await call('getProjects', P('dee')), 'Mover') && !pj(await call('getProjects', P('ada')), 'Mover'));
  r = await call('saveProject', [...P('dee'), { id: m, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe' }]); ok('and nobody can pull it back out of their list', r.err === 'not_found', r);
  r = await call('saveProject', [...P('cam'), { id: m, ...CAFE }]); ok('the owner can give it back to the team', r.ok && row(m).ministry === 'Cafe' && row(m).owner === 'st_c' && listOf('Mover task').ministry === 'Cafe', row(m));
}
console.log('=== an issue of one’s own is private (30 Dec 2026, Andrew) ===');
{
  r = await call('saveIssue', [...P('cam'), { dept: '_me', title: 'I am always tired' }]); const id = mem.projects.issues.find((x) => x.title === 'I am always tired').id, sees = async (u) => (await call('getProjects', P(u))).issues.some((x) => x.id === id);
  ok('its writer sees it; no teammate, director or admin does', r.ok && await sees('cam') && !(await sees('dee')) && !(await sees('oli')) && !(await sees('ada')) && !(await sees('mia')));
  ok('nor settle it', (await call('saveIssue', [...P('ada'), { id, status: 'solved' }])).err === 'not_found' && (await call('issueMove', [...P('dee'), id, 'up'])).ok === false);
  ok('it is on their own Home', (await call('getMyBoot', P('cam'))).proj.issues.some((x) => x.id === id && x.own));
  r = await call('projConvert', [...P('cam'), { kind: 'issue', id, to: 'project' }]); ok('made a project, that is theirs alone too', r.ok && mem.projects.projects.find((x) => x.id === r.made.id).dept === '_me' && !(await call('getProjects', P('ada'))).projects.some((x) => x.id === r.made.id), r.made);
  /* the ones that had landed on a team go home, once */
  await call('getGpTasks', P('cam')); const own = mem.gpTasks.lists.find((l) => l.scope === 'personal' && l.ownerId === 'st_c'), at = '2026-12-30T04:00:00.000Z', iss = (o) => Object.assign({ campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', note: '', status: 'open', by: 'st_c', at }, o);
  mem.gpTasks.tasks.push({ id: 'h1', listId: own.id, title: 'Buy clothes', done: false, assignees: [], status: 'open', by: 'st_c', created: at }, { id: 'h2', listId: own.id, title: 'Talk with Nina', done: false, assignees: [], status: 'open', by: 'st_c', created: at });
  mem.projects.projects.push({ id: 'pj_h', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', owner: 'st_o', title: 'Stuck: Buy clothes', status: 'todo', by: 'st_o', at, updated: at });
  mem.projects.issues.push(iss({ id: 'is_h1', title: 'Stuck: Buy clothes', status: 'became', became: { kind: 'project', id: 'pj_h' } }), iss({ id: 'is_h2', title: 'Stuck: Fix the grinder' }), iss({ id: 'is_h3', title: 'The fridge leaks' }));
  const B = mem['leadBoard:siemreap'] || (mem['leadBoard:siemreap'] = { cols: [], cards: [] }); B.cards = B.cards || []; B.cards.push({ id: 'lc_h', title: 'Stuck: Talk with Nina', topic: 'issue', type: 'agenda', col: 'x', createdBy: 'st_c', created: at }, { id: 'lc_k', title: 'Noise at night', topic: 'issue', type: 'agenda', col: 'x', createdBy: 'st_c', created: at });
  const g = await api.runIssuesHome(), I = (k) => mem.projects.issues.find((x) => x.id === k);
  ok('a personal task’s issue goes back to its writer, with the empty project made from it', g.ok && I('is_h1').dept === '_me' && I('is_h1').owner === 'st_c' && mem.projects.projects.find((x) => x.id === 'pj_h').owner === 'st_c' && mem.projects.projects.find((x) => x.id === 'pj_h').dept === '_me', g);
  ok('… off leadership’s agenda too', !mem['leadBoard:siemreap'].cards.some((c) => c.id === 'lc_h') && I('is_lc_h').owner === 'st_c' && mem['leadBoard:siemreap'].cards.some((c) => c.id === 'lc_k'));
  ok('the team’s own issues stay', I('is_h2').ministry === 'Cafe' && I('is_h3').ministry === 'Cafe'); ok('once', (await api.runIssuesHome()).already === true);
}
console.log('=== people added to a project or a rock (30 Dec 2026, Andrew) ===');
{
  const row = (id) => mem.projects.projects.find((x) => x.id === id), task = (t) => mem.gpTasks.tasks.find((x) => x.title === t);
  r = await call('saveProject', [...P('cam'), { title: 'Camp plans', dept: '_me' }]); const priv = pj(r, 'Camp plans').id;
  await call('saveGpTask', [...P('cam'), { title: 'Book the bus', projId: priv }]);
  ok('a private project is its owner’s alone: not even an admin’s', !pj(await call('getProjects', P('mia')), 'Camp plans') && !pj(await call('getProjects', P('ada')), 'Camp plans'));
  r = await call('saveProject', [...P('mia'), { id: priv, people: ['st_m'] }]); ok('nobody adds themselves', r.err === 'not_found' && !row(priv).people, r);
  r = await call('saveProject', [...P('cam'), { id: priv, people: ['st_m', 'st_p', 'st_x', 'st_c', 'st_m', 'nobody'] }]);
  ok('its owner adds people of either campus: once each, never an applicant or themselves', r.ok && JSON.stringify(row(priv).invited) === '["st_m","st_p"]' && !row(priv).people && row(priv).dept === '_me' && row(priv).owner === 'st_c', row(priv));
  let g = await call('getGpTasks', P('mia')); ok('asked, they see the ask and nothing of it yet', !pj(await call('getProjects', P('mia')), 'Camp plans') && !g.tasks.some((t) => t.title === 'Book the bus') && g.invites.length === 1 && g.invites[0].k === 'project' && g.invites[0].by === 'st_c', g.invites);
  ok('an admin or a teammate can’t say yes for them', (await call('shareAnswer', [...P('ada'), 'project', priv, 'accept'])).ok === false && !row(priv).people);
  r = await call('shareAnswer', [...P('mia'), 'project', priv, 'accept']); ok('Accept: they are in it', r.ok && row(priv).people[0] === 'st_m' && JSON.stringify(row(priv).invited) === '["st_p"]' && !!r.proj, r);
  await call('shareAnswer', [...P('pip'), 'project', priv, 'decline']); ok('… and someone at the other campus can say no', !row(priv).invited);
  g = await call('getGpTasks', P('mia')); ok('they see it and every task in it', !!pj(await call('getProjects', P('mia')), 'Camp plans') && g.tasks.some((t) => t.title === 'Book the bus') && !(await call('getGpTasks', P('sam'))).tasks.some((t) => t.title === 'Book the bus'));
  ok('… on their boot too', (await call('getMyBoot', P('mia'))).proj.mine.some((x) => x.id === priv));
  r = await call('saveGpTask', [...P('mia'), { id: task('Book the bus').id, done: true }]); ok('they tick a task', r.ok && task('Book the bus').done);
  r = await call('saveGpTask', [...P('mia'), { title: 'Find a guitar', projId: priv, assignees: ['st_c'] }]); ok('and add one, given to its owner, as a task and not a request', r.ok && task('Find a guitar').status === 'open' && task('Find a guitar').assignees[0] === 'st_c', r);
  ok('the owner sees it, whichever list it lies in', (await call('getGpTasks', P('cam'))).tasks.some((t) => t.title === 'Find a guitar'));
  r = await call('saveProject', [...P('mia'), { id: priv, title: 'Camp plans 2027', people: [], owner: 'st_m', dept: 'Youth Education', ministry: 'GP Media' }]);
  ok('they can word it, never take it, move it or change who is in it', r.ok && row(priv).title === 'Camp plans 2027' && row(priv).owner === 'st_c' && row(priv).dept === '_me' && row(priv).people[0] === 'st_m', row(priv));
  ok('nor delete it', (await call('deleteProject', [...P('mia'), priv])).err === 'not_found' && !!row(priv));
  r = await call('saveProject', [...P('cam'), { ...CAFE, title: 'Menu boards', people: ['st_m'] }]); const team = pj(r, 'Menu boards').id; ok('a team’s project asks someone from another team first', !(row(team).people || []).includes('st_m') && row(team).invited.includes('st_m'), row(team)); await call('shareAnswer', [...P('mia'), 'project', team, 'accept']);
  r = await call('saveGpTask', [...P('mia'), { title: 'Draw the board', projId: team }]); const td = task('Draw the board');
  ok('a team’s project takes someone from another ministry: their task goes in the team’s list, straight away', r.ok && td.status === 'open' && mem.gpTasks.lists.find((l) => l.id === td.listId).ministry === 'Cafe', td);
  ok('and nothing else of that team is theirs', !(await call('getProjects', P('mia'))).projects.some((x) => x.ministry === 'Cafe' && x.id !== team) && !(await call('getGpTasks', P('mia'))).tasks.some((t) => t.listId === td.listId && t.projId !== team && t.by !== 'st_m' && !(t.assignees || []).includes('st_m')));
  await call('saveGpTask', [...P('cam'), { title: 'Order shirts', projId: priv, assignees: ['st_m'] }]);
  r = await call('shareAnswer', [...P('mia'), 'project', priv, 'leave']); ok('Leave: out of it and off its open tasks', r.ok && !row(priv).people && !task('Order shirts').assignees.includes('st_m') && !pj(await call('getProjects', P('mia')), 'Camp plans 2027'), row(priv));
  await call('saveProject', [...P('cam'), { id: priv, people: ['st_m'] }]); await call('shareAnswer', [...P('mia'), 'project', priv, 'accept']);
  r = await call('saveProject', [...P('cam'), { id: priv, people: [] }]); ok('taken off, they see it no more', r.ok && !pj(await call('getProjects', P('mia')), 'Camp plans 2027') && !row(priv).people);
  r = await call('saveRock', [...P('cam'), { title: 'Learn guitar', dept: '_me', year: 2026, q: 4 }]); const rk = r.saved;
  r = await call('saveRock', [...P('cam'), { id: rk, title: 'Learn guitar', people: ['st_m'] }]); ok('a rock asks first too', r.ok && !rock(await call('getRocksNow', P('mia')), rk)); r = await call('shareAnswer', [...P('mia'), 'rock', rk, 'accept']); ok('a private rock is shared the same way', r.ok && !!rock(await call('getRocksNow', P('mia')), rk) && !rock(await call('getRocksNow', P('sam')), rk), r);
  r = await call('saveGpTask', [...P('mia'), { title: 'Teach three chords', rockId: rk }]); ok('they add a task to it and its owner sees it', r.ok && task('Teach three chords').status === 'open' && (await call('getGpTasks', P('cam'))).tasks.some((t) => t.title === 'Teach three chords'), r);
  r = await call('saveRock', [...P('mia'), { id: rk, title: 'Mine now' }]); ok('but it stays its owner’s', r.ok === false && mem.rocks.rocks.find((x) => x.id === rk).title === 'Learn guitar', r);
  r = await call('saveRock', [...P('cam'), { id: rk, title: 'Learn guitar', pct: 50 }]); ok('a save that says nothing of people keeps them', mem.rocks.rocks.find((x) => x.id === rk).people[0] === 'st_m');
}
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
