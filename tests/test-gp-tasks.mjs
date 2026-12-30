/* GP Tasks (Oct 2026): lists for a ministry, a department or yourself (yours alone), tasks
   with a day and a time, people assigned, asking another ministry for help (a request it
   accepts or declines), Campus Leadership's tasks landing straight in a ministry's list, the
   saved filter, and a board card linked to a ministry and a person. Who sees and who changes
   what is the point of most of this. Against the real api.js. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('gp-tasks');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff' }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'c1', name: 'Cora Cafe', username: 'cora' }),
  mk({ id: 'c2', name: 'Kanha Cafe', username: 'kanha' }),
  mk({ id: 'h1', name: 'Hana Host', username: 'hana', dept: 'Skills Training', ministry: 'Hospitality' }),
  mk({ id: 'l1', name: 'Uriah Lead', username: 'uriah', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'pp', name: 'Poipet Person', username: 'pp', campus: 'poipet' })
];
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x ? '  → ' + x : '')); } };
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
const as = (u) => [u, '1234'];
const day = n => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const task = (r, title) => (r.tasks || []).find(t => t.title === title);

console.log('=== a ministry\'s list ===');
let r = await call('saveGpTaskList', [...as('hana'), { scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', title: 'Cafe jobs' }]);
ok('someone outside the Cafe can\'t make the Cafe a list', r.ok === false && r.err === 'not_authorized');
r = await call('saveGpTaskList', [...as('cora'), { scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', title: 'Cafe jobs' }]);
const cafe = r.lists.find(l => l.title === 'Cafe jobs');
ok('the Cafe makes its own list', r.ok && cafe && cafe.scope === 'ministry' && cafe.mine && cafe.canEdit);
r = await call('saveGpTask', [...as('cora'), { listId: cafe.id, title: 'Order milk', due: day(1), time: '09:30', assignees: ['c2', 'pp', 'nobody'] }]);
let t1 = task(r, 'Order milk');
ok('a task with a day and a time, given to Kanha (not to someone off campus or unknown)', t1 && t1.due === day(1) && t1.time === '09:30' && t1.assignees.join() === 'c2' && t1.status === 'open');
r = await call('saveGpTask', [...as('cora'), { listId: cafe.id, title: 'No day', time: '10:00' }]);
ok('a time needs a day', task(r, 'No day').time === '');
r = await call('getGpTasks', as('kanha'));
ok('Kanha sees the Cafe list and the task given to her', r.ok && r.lists.some(l => l.id === cafe.id) && !!task(r, 'Order milk'));
r = await call('getMyBoot', as('kanha'));
ok('… and her bell is told: Cora gave you a task', r.gpTaskInfo && r.gpTaskInfo.open === 1 && r.gpTaskInfo.notices.some(n => n.kind === 'assigned' && n.title === 'Order milk' && n.by === 'c1'), JSON.stringify(r.gpTaskInfo));
r = await call('getGpTasks', as('hana'));
ok('Hospitality doesn\'t see the Cafe\'s list', r.ok && !r.lists.some(l => l.id === cafe.id) && !task(r, 'Order milk'));
r = await call('getGpTasks', as('pp'));
ok('nor does Poipet', !r.lists.some(l => l.id === cafe.id));

console.log('=== asking another ministry for help ===');
r = await call('saveGpTask', [...as('hana'), { listId: cafe.id, title: 'Coffee for the team arriving Friday', due: day(4) }]);
let rq = task(r, 'Coffee for the team arriving Friday');
ok('Hospitality asks the Cafe: a request, from Hospitality', rq && rq.status === 'request' && rq.from && rq.from.label === 'Hospitality', JSON.stringify(r).slice(0, 300));
r = await call('getMyBoot', as('kanha'));
ok('the Cafe\'s people are told in the bell', r.gpTaskInfo.notices.some(n => n.kind === 'request' && n.from === 'Hospitality'));
r = await call('saveGpTask', [...as('hana'), { id: rq.id, done: true }]);
ok('a request can\'t be ticked off before it is taken', task(r, 'Coffee for the team arriving Friday').done === false);
r = await call('respondGpTask', [...as('hana'), rq.id, true]);
ok('the one asking can\'t accept it for the Cafe', r.ok === false);
r = await call('respondGpTask', [...as('kanha'), rq.id, true]);
ok('the Cafe accepts: it is in their list like any task', r.ok && task(r, 'Coffee for the team arriving Friday').status === 'open');
r = await call('saveGpTask', [...as('hana'), { listId: cafe.id, title: 'Cater a wedding' }]);
const rq2 = task(r, 'Cater a wedding');
r = await call('respondGpTask', [...as('cora'), rq2.id, false]);
ok('… or declines', task(r, 'Cater a wedding').status === 'declined');
r = await call('getMyBoot', as('hana'));
ok('… and the one who asked is told', r.gpTaskInfo.notices.some(n => n.kind === 'declined' && n.title === 'Cater a wedding'));
r = await call('saveGpTask', [...as('hana'), { askMin: 'Community Service|Intercession', title: 'Pray for the outreach' }]);
const ask = task(r, 'Pray for the outreach');
ok('“Ask another ministry” by name: a request in its list, made if it had none', ask && ask.status === 'request' && mem.gpTasks.lists.some(l => l.id === ask.listId && l.ministry === 'Intercession' && l.campus === 'siemreap'));
r = await call('saveGpTask', [...as('pp'), { listId: cafe.id, title: 'From Poipet' }]);
ok('another campus can\'t ask', r.ok === false);

console.log('=== Campus Leadership ===');
r = await call('getGpTasks', as('uriah'));
ok('Campus Leadership sees every list on the campus', r.ok && r.canAll && r.lists.some(l => l.id === cafe.id));
r = await call('saveGpTask', [...as('uriah'), { listId: cafe.id, title: 'Price list for the new menu', assignees: ['h1'] }]);
const lt = task(r, 'Price list for the new menu');
ok('its task lands straight in the list, from Campus Leadership — no request to accept', lt && lt.status === 'open' && lt.from && lt.from.label === 'Campus Leadership');
r = await call('getGpTasks', as('hana'));
ok('Hana, given it, sees it though she doesn\'t see the Cafe\'s list', !!task(r, 'Price list for the new menu') && r.lists.find(l => l.id === cafe.id).onlyAssigned === true);
r = await call('saveGpTask', [...as('hana'), { id: lt.id, done: true }]);
ok('… and ticks it off', task(r, 'Price list for the new menu').done === true);
r = await call('saveGpTask', [...as('hana'), { id: t1.id, title: 'Hijacked' }]);
ok('but can\'t change the Cafe\'s other tasks', r.ok === false);
r = await call('deleteGpTask', [...as('hana'), t1.id]);
ok('… nor delete them', r.ok === false);
r = await call('saveGpTaskFilter', [...as('uriah'), ['Community Service|Cafe']]);
ok('a saved filter, kept on them', r.ok && r.filter && r.filter.keys.join() === 'Community Service|Cafe' && mem.staff.find(s => s.id === 'l1').taskFilter);
r = await call('saveGpTaskFilter', [...as('uriah'), null]);
ok('… and cleared', r.ok && r.filter === null);

console.log('=== a board card for a ministry and a person ===');
r = await call('saveLeadCard', [...as('uriah'), { title: 'Fix the cafe sign', type: 'project', rockId: 'rk_sign', owner: 'c2', due: day(5), taskMin: 'Community Service|' }]);
const card = r.saved;
r = await call('getGpTasks', as('kanha'));
let ct = (r.tasks || []).find(t => t.cardId === card.id);
ok('it shows up in the department\'s list (made, named after it), given to Kanha, from Campus Leadership', ct && ct.title === 'Fix the cafe sign' && ct.assignees.join() === 'c2' && ct.from.label === 'Campus Leadership' && ct.due === day(5) && r.lists.find(l => l.id === ct.listId).scope === 'dept' && r.lists.find(l => l.id === ct.listId).title === 'Community Service');
r = await call('getMyBoot', as('kanha'));
ok('… and her bell says so', r.gpTaskInfo.notices.some(n => n.kind === 'assigned' && n.title === 'Fix the cafe sign'));
ok('… and her boot counts her Inbox (the red number): given to her, not filed elsewhere', r.gpTaskInfo.inbox >= 1 && r.gpTaskInfo.inbox === mem.gpTasks.tasks.filter(t => !t.done && t.status !== 'declined' && (t.assignees || []).indexOf('c2') > -1 && !(t.filed && t.filed.c2)).length + mem.gpTasks.tasks.filter(t => !t.done && t.listId === mem.gpTasks.lists.find(l => l.scope === 'personal' && l.ownerId === 'c2').id).length);
const done = (await call('getLeadBoard', as('uriah'))).cols.find(c => c.done).id;
await call('saveLeadCard', [...as('uriah'), Object.assign({}, card, { col: done })]);
r = await call('getGpTasks', as('kanha'));
ok('the card done on the board: the task is done too', (r.tasks || []).find(t => t.cardId === card.id).done === true);
await call('saveLeadCard', [...as('uriah'), Object.assign({}, card, { taskMin: '' })]);
r = await call('getGpTasks', as('kanha'));
ok('unlinked: the task goes', !(r.tasks || []).some(t => t.cardId === card.id));

console.log('=== the board\'s little tasks, in the Leadership team\'s list ===');
r = await call('saveLeadTask', [...as('uriah'), card.id, { text: 'Find 5 fun activities for the staff offsite', owner: 'l1', due: day(6) }]);
const ltk = r.saved;
r = await call('getGpTasks', as('uriah'));
const leadL = r.lists.find(l => l.title === 'Leadership team');
let mt = task(r, 'Find 5 fun activities for the staff offsite');
ok('a task on a card is a GP task in the Leadership team\'s list, given to its owner, with its day', !!leadL && leadL.scope === 'dept' && leadL.dept === 'Campus Leadership' && mt && mt.listId === leadL.id && mt.assignees.join() === 'l1' && mt.due === day(6) && mt.leadId === ltk.id && /Fix the cafe sign/.test(mt.notes));
r = await call('saveLeadTask', [...as('uriah'), card.id, Object.assign({}, ltk, { text: 'Find 5 fun activities for the offsite', due: day(7) })]);
r = await call('getGpTasks', as('uriah'));
mt = task(r, 'Find 5 fun activities for the offsite');
ok('changing it on the board changes it here', !!mt && mt.due === day(7) && !task(r, 'Find 5 fun activities for the staff offsite'));
r = await call('saveGpTask', [...as('uriah'), { id: mt.id, done: true }]);
ok('done in GP Tasks: done on the board too', task(r, 'Find 5 fun activities for the offsite').done === true && mem['leadBoard:siemreap'].cards.find(c => c.id === card.id).tasks.find(t => t.id === ltk.id).done === true);
r = await call('getGpTasks', as('cora'));
ok('the Cafe doesn\'t see the Leadership team\'s list', !r.lists.some(l => l.id === leadL.id));
await call('deleteLeadTask', [...as('uriah'), card.id, ltk.id]);
r = await call('getGpTasks', as('uriah'));
ok('taken off the board: gone from GP Tasks', !task(r, 'Find 5 fun activities for the offsite'));

console.log('=== subtasks, and the order of things ===');
r = await call('saveGpTask', [...as('cora'), { id: t1.id, subs: [{ text: 'Call the dairy' }, { text: 'Pay the invoice', done: true }, { text: '' }] }]);
let st = task(r, t1.title);
ok('subtasks save with the task: text and done, blanks dropped, ids given', st.subs.length === 2 && st.subs[0].text === 'Call the dairy' && !st.subs[0].done && st.subs[1].done === true && st.subs.every(x => x.id));
r = await call('saveGpTask', [...as('cora'), { id: t1.id, subs: [{ id: st.subs[1].id, text: 'Pay the invoice', done: false }] }]);
ok('… and change: one left, unticked, same id', task(r, t1.title).subs.length === 1 && task(r, t1.title).subs[0].id === st.subs[1].id && !task(r, t1.title).subs[0].done);
const cafeIds = r.tasks.filter(t => t.listId === cafe.id && !t.done).map(t => t.id).reverse();
r = await call('orderGpTasks', [...as('cora'), cafe.id, cafeIds]);
ok('the Cafe reorders its list', r.ok && cafeIds.every((id, i) => r.tasks.find(t => t.id === id).order === i));
r = await call('orderGpTasks', [...as('hana'), cafe.id, cafeIds]);
ok('… but not someone outside it', r.ok === false);
r = await call('saveGpListOrder', [...as('cora'), [cafe.id, 'tl_other']]);
ok('each person keeps their own order of the tabs', r.ok && r.listOrder.join() === cafe.id + ',tl_other' && mem.staff.find(s => s.id === 'c1').taskListOrder.length === 2);

console.log('=== the board\'s tasks from before the link, brought in once ===');
{
  const lead = mem['leadBoard:siemreap'], c0 = lead.cards.find(c => c.id === card.id);
  c0.tasks = (c0.tasks || []).concat([{ id: 'lt_old1', text: 'Book the offsite venue', owner: 'l1', due: day(9), done: false, created: '2026-09-01T00:00:00.000Z', createdBy: 'l1' },
    { id: 'lt_old2', text: 'Old one, already done', owner: '', done: true, doneAt: '2026-09-02T00:00:00.000Z', doneBy: 'l1' }]);
  delete mem.gpTasks.leadSynced;
  r = await call('getGpTasks', as('uriah'));
  const old1 = task(r, 'Book the offsite venue'), old2 = task(r, 'Old one, already done');
  ok('existing board tasks come into the Leadership team list on the next load — owner, day, done state kept', !!old1 && old1.listId === leadL.id && old1.assignees.join() === 'l1' && old1.due === day(9) && old1.leadId === 'lt_old1' && !!old2 && old2.done === true && !old2.assignees.length);
  ok('… once per campus (stamped), not on every load', !!mem.gpTasks.leadSynced.siemreap);
  c0.tasks.push({ id: 'lt_old3', text: 'Slipped in after the stamp', owner: 'l1', done: false });
  r = await call('getGpTasks', as('uriah'));
  ok('… so a task put on the board some other way than saveLeadTask is not swept up again', !task(r, 'Slipped in after the stamp'));
  c0.tasks = c0.tasks.filter(t => t.id !== 'lt_old3');
}

console.log('=== a mentorship 1:1 with its time set ===');
mem.oneOnOnes = [{ id: 'oo9', fromId: 'c1', toId: 'c2', status: 'pending', created: new Date().toISOString() }];
r = await call('respondToOneOnOne', [...as('kanha'), 'oo9', true, day(3) + 'T10:00']);
r = await call('getGpTasks', as('cora'));
let oo = task(r, '1:1 with Kanha');
ok('accepted with a time: "1:1 with Kanha" in Cora\'s My Tasks, that day and time', !!oo && oo.due === day(3) && oo.time === '10:00' && oo.ooId === 'oo9' && r.lists.find(l => l.id === oo.listId).scope === 'personal');
r = await call('getGpTasks', as('kanha'));
ok('… and "1:1 with Cora" in Kanha\'s', !!task(r, '1:1 with Cora') && task(r, '1:1 with Cora').due === day(3));
await call('setOneOnOneTime', [...as('cora'), 'oo9', day(4) + 'T11:30']);
r = await call('getGpTasks', as('kanha'));
ok('moving the time moves both tasks', task(r, '1:1 with Cora').due === day(4) && task(r, '1:1 with Cora').time === '11:30' && r.tasks.filter(t => t.ooId === 'oo9').length === 1);

console.log('=== personal lists ===');
r = await call('saveGpTaskList', [...as('kanha'), { scope: 'personal', title: 'Mine' }]);
const pl = r.lists.find(l => l.title === 'Mine');
await call('saveGpTask', [...as('kanha'), { listId: pl.id, title: 'Call home' }]);
r = await call('getGpTasks', as('cora'));
ok('a personal list is yours alone', !r.lists.some(l => l.id === pl.id) && !task(r, 'Call home'));
r = await call('saveGpTaskList', [...as('kanha'), { id: pl.id, shared: true }]);
ok('there is no sharing a personal list any more (the old flag is ignored)', r.ok && !mem.gpTasks.lists.find(l => l.id === pl.id).shared);
r = await call('getGpTasks', as('cora'));
ok('… so nobody else sees it, not even on the same campus', !r.lists.some(l => l.id === pl.id) && !task(r, 'Call home'));
r = await call('getGpTasks', as('uriah'));
ok('… not even Campus Leadership', !r.lists.some(l => l.id === pl.id));
r = await call('saveGpTask', [...as('cora'), { listId: pl.id, title: 'Sneaky' }]);
ok('… and nobody else can add to it', r.ok === false);
r = await call('saveGpTaskList', [...as('uriah'), { id: pl.id, title: 'Renamed' }]);
ok('… nor rename it (not even leadership)', r.ok === false);
await call('saveGpTask', [...as('kanha'), { listId: pl.id, title: 'Count the cups', assignees: ['c1'] }]);
r = await call('getGpTasks', as('cora'));
ok('what reaches someone else is a task given to them — in their Inbox, with the list it came from', !!task(r, 'Count the cups') && r.lists.some(l => l.id === pl.id && l.onlyAssigned) && !r.lists.some(l => l.id === pl.id && !l.onlyAssigned));
{
  const hl = mem.gpTasks.lists.find(l => l.scope === 'personal' && l.ownerId === 'h1');
  hl.title = 'Personal'; delete hl.inboxKept;
  r = await call('getGpTasks', as('hana'));
  ok('a first personal list from before the Inbox, whatever it was called, becomes the Inbox once', r.lists.find(l => l.id === hl.id).title === 'Inbox' && mem.gpTasks.lists.find(l => l.id === hl.id).inboxKept === true);
  await call('saveGpTaskList', [...as('hana'), { id: hl.id, title: 'Groceries' }]);
  r = await call('getGpTasks', as('hana'));
  ok('… and is not renamed again after that', r.lists.find(l => l.id === hl.id).title === 'Groceries');
}
console.log('=== a ministry list from before, called "Tasks" ===');
{
  const d = mem.gpTasks;
  d.lists.push({ id: 'tl_old', campus: 'siemreap', scope: 'ministry', dept: 'Skills Training', ministry: 'Media', ownerId: '', shared: false, title: 'Tasks', order: 99, created: '2026-09-01T00:00:00.000Z', by: 'c1' });
  r = await call('getGpTasks', as('uriah'));
  ok('it gets its ministry\'s name on the next load', mem.gpTasks.lists.find(l => l.id === 'tl_old').title === 'Media' && !mem.gpTasks.lists.some(l => l.scope !== 'personal' && l.title === 'Tasks'));
  r = await call('saveGpTask', [...as('cora'), { askMin: 'Skills Training|Worship', title: 'Lead a song at the cafe night' }]);
  const wl = mem.gpTasks.lists.find(l => l.scope === 'ministry' && l.ministry === 'Worship');
  ok('asking a ministry with no list yet makes its designated list, named after it — not "Tasks"', r.ok && wl && wl.title === 'Worship' && task(r, 'Lead a song at the cafe night').listId === wl.id);
}

console.log('=== sharing a whole list ===');
r = await call('saveGpTaskList', [...as('kanha'), { scope: 'personal', title: 'Christmas' }]);
const xl = r.lists.find(l => l.title === 'Christmas');
r = await call('shareGpTaskList', [...as('cora'), xl.id, ['c1']]);
ok('only the owner shares a list', r.ok === false);
r = await call('shareGpTaskList', [...as('kanha'), xl.id, ['c1', 'nobody', 'c2', 'pp1']]);
ok('Kanha shares it with Cora: her, not herself, not someone off the campus or unknown', r.ok && r.lists.find(l => l.id === xl.id).invited.join() === 'c1' && !r.lists.find(l => l.id === xl.id).members.length);
r = await call('getGpTasks', as('cora'));
ok('Cora is asked first: she sees the ask, not the list', !r.lists.some(l => l.id === xl.id) && r.invites.length === 1 && r.invites[0].k === 'list' && r.invites[0].title === 'Christmas' && r.invites[0].by === 'c2', r.invites);
ok('… it is on her boot, for the bell', (await call('getMyBoot', as('cora'))).gpTaskInfo.invites.length === 1);
ok('… and she cannot add to it yet', (await call('saveGpTask', [...as('cora'), { listId: xl.id, title: 'Too early' }])).ok === false || !mem.gpTasks.tasks.some(t => t.title === 'Too early' && t.status !== 'request'));
ok('nobody answers an ask that isn’t theirs', (await call('shareAnswer', [...as('hana'), 'list', xl.id, 'accept'])).err === 'gone' && (await call('shareAnswer', [...as('cora'), 'list', xl.id, 'perhaps'])).err === 'bad_answer');
r = await call('shareAnswer', [...as('cora'), 'list', xl.id, 'decline']);
ok('Decline: the ask goes, and so does her name', r.ok && !r.invites.length && !r.lists.some(l => l.id === xl.id) && !mem.gpTasks.lists.find(l => l.id === xl.id).invited);
await call('shareGpTaskList', [...as('kanha'), xl.id, ['c1']]);
r = await call('shareAnswer', [...as('cora'), 'list', xl.id, 'accept']);
ok('asked again, Accept: she is in it', r.ok && !r.invites.length && mem.gpTasks.lists.find(l => l.id === xl.id).members.join() === 'c1' && !mem.gpTasks.lists.find(l => l.id === xl.id).invited);
r = await call('getGpTasks', as('cora'));
ok('Cora sees it, as a list she can add to', r.lists.some(l => l.id === xl.id && l.canEdit && !l.onlyAssigned));
r = await call('saveGpTask', [...as('cora'), { listId: xl.id, title: 'Buy the tree', assignees: ['c2'] }]);
ok('… adds a task and gives it to Kanha', r.ok && task(r, 'Buy the tree').assignees.join() === 'c2');
r = await call('saveGpTaskList', [...as('cora'), { id: xl.id, title: 'Mine now' }]);
ok('… but cannot rename it', r.ok === false);
r = await call('getGpTasks', as('hana'));
ok('nobody else sees it', !r.lists.some(l => l.id === xl.id));
ok('the owner cannot leave their own list', (await call('shareAnswer', [...as('kanha'), 'list', xl.id, 'leave'])).ok === false);
await call('saveGpTask', [...as('kanha'), { listId: xl.id, title: 'Wrap gifts', assignees: ['c1', 'c2'] }]);
r = await call('shareAnswer', [...as('cora'), 'list', xl.id, 'leave']);
ok('Leave: out of the list, and off its open tasks', r.ok && !r.lists.some(l => l.id === xl.id && !l.onlyAssigned) && !mem.gpTasks.lists.find(l => l.id === xl.id).members.length && mem.gpTasks.tasks.find(t => t.title === 'Wrap gifts').assignees.join() === 'c2');
await call('shareGpTaskList', [...as('kanha'), xl.id, ['c1']]); await call('shareAnswer', [...as('cora'), 'list', xl.id, 'accept']);
r = await call('shareGpTaskList', [...as('kanha'), xl.id, []]);
r = await call('getGpTasks', as('cora'));
ok('taken off the list: gone for Cora', !r.lists.some(l => l.id === xl.id && !l.onlyAssigned));

console.log('=== filing what you were given ===');
r = await call('saveGpTaskList', [...as('cora'), { scope: 'personal', title: 'Reading' }]);
const reading = r.lists.find(l => l.title === 'Reading'), cups = task(r, 'Count the cups');
r = await call('fileGpTask', [...as('cora'), cups.id, reading.id]);
ok('Cora files it under her own list: filed for her, still in Kanha\'s list', r.ok && task(r, 'Count the cups').filed.c1.list === reading.id && task(r, 'Count the cups').listId === pl.id);
r = await call('fileGpTask', [...as('cora'), cups.id, cafe.id]);
ok('… not into a ministry\'s list', r.ok === false && r.err === 'not_yours');
r = await call('fileGpTask', [...as('hana'), cups.id, reading.id]);
ok('… and not by someone it wasn\'t given to', r.ok === false);
r = await call('orderGpTasks', [...as('cora'), reading.id, [cups.id]]);
ok('its place in that list is kept for her too', r.ok && task(r, 'Count the cups').filed.c1.order === 0);
r = await call('fileGpTask', [...as('cora'), cups.id, '']);
ok('unfiled: back to the Inbox', r.ok && !task(r, 'Count the cups').filed.c1);
r = await call('saveGpTaskList', [...as('kanha'), { id: pl.id, remove: true }]);
ok('deleting a list takes its tasks with it', !r.lists.some(l => l.id === pl.id) && !mem.gpTasks.tasks.some(t => t.listId === pl.id));

console.log('=== a department\'s list ===');
r = await call('saveGpTaskList', [...as('cora'), { scope: 'dept', dept: 'Community Service', title: 'Community Service' }]);
const dl = r.lists.find(l => l.scope === 'dept');
ok('a department list, for everyone in the department', dl && dl.dept === 'Community Service' && dl.ministry === '');
r = await call('getGpTasks', as('hana'));
ok('… not for another department', !r.lists.some(l => l.id === dl.id));
r = await call('clearDoneGpTasks', [...as('cora'), cafe.id]);
ok('Clear completed takes the done ones off', r.ok && !r.tasks.some(t => t.listId === cafe.id && t.done));

console.log('=== made once, however many times it is sent ===');
// Oct 2026 (Uriah): "GP Tasks sometimes produces multiple tasks when creating a task"
const count = (r, title) => (r.tasks || []).filter(t => t.title === title).length;
r = await call('saveGpTask', [...as('cora'), { listId: cafe.id, title: 'Sweep the porch', rid: 'rabc123def' }]);
const first = r.saved;
r = await call('saveGpTask', [...as('cora'), { listId: cafe.id, title: 'Sweep the porch', rid: 'rabc123def' }]);
ok('the same new task sent twice (one code) is made once', r.ok && count(r, 'Sweep the porch') === 1 && r.saved === first && r.again === true);
r = await call('saveGpTask', [...as('cora'), { listId: cafe.id, title: 'Sweep the porch', rid: 'rzzz999yyy' }]);
ok('… a new one with its own code is a new task', r.ok && count(r, 'Sweep the porch') === 2);
r = await call('saveGpTask', [...as('kanha'), { listId: cafe.id, title: 'Sweep the porch', rid: 'rabc123def' }]);
ok('… and someone else’s code is theirs, not a match', r.ok && count(r, 'Sweep the porch') === 3);
r = await call('saveGpTask', [...as('cora'), { listId: cafe.id, title: 'No code at all' }]);
r = await call('saveGpTask', [...as('cora'), { listId: cafe.id, title: 'No code at all' }]);
ok('a task sent without a code (an older phone) still saves as before', count(r, 'No code at all') === 2);
r = await call('saveGpTask', [...as('cora'), { listId: cafe.id, title: 'Junk code', rid: '<bad code>' }]);
ok('a code that isn’t one is ignored', r.ok && !mem.gpTasks.tasks.some(t => t.rid === '<bad code>'));
r = await call('getGpTasks', as('cora'));
ok('the code never goes out to a phone', !JSON.stringify(r).includes('rabc123def'));

console.log('=== "Ask Technical to fix something": a work request is a task asked of Technical (My Ministry → Today) ===');
{
  mem.staff.push(mk({ id: 't1', name: 'Tom Fixit', username: 'tom', dept: 'Skills Training', ministry: 'Technical' }));
  const ask = { askMin: 'Skills Training|Technical', title: 'The tap is leaking', notes: '📍 Room 203\nSince Monday', rid: 'at1abc2def3' };
  r = await call('saveGpTask', [...as('cora'), ask]);
  const tech = mem.gpTasks.lists.filter(l => l.scope === 'ministry' && l.dept === 'Skills Training' && l.ministry === 'Technical' && l.campus === 'siemreap');
  const mine = () => mem.gpTasks.tasks.filter(t => t.title === 'The tap is leaking');
  ok('it lands in Technical’s ONE designated list, named after it, as a request from the asker’s ministry', r.ok && tech.length === 1 && tech[0].title === 'Technical' && mine().length === 1 && mine()[0].listId === tech[0].id && mine()[0].status === 'request' && mine()[0].from.label === 'Cafe' && mine()[0].notes === '📍 Room 203\nSince Monday', mine());
  r = await call('saveGpTask', [...as('cora'), ask]);
  ok('sent twice (a second tap, a lost answer) it is still one request', r.ok && r.again === true && mine().length === 1);
  r = await call('saveGpTask', [...as('cora'), { id: mine()[0].id, done: true }]);
  ok('a request still waiting cannot be ticked — Technical takes it first', mine()[0].done === false);
  r = await call('getGpTasks', as('tom'));
  const seen = r.tasks.find(t => t.title === 'The tap is leaking'), L = r.lists.find(l => l.id === tech[0].id);
  ok('Technical’s people see it in their list, with who asked', !!seen && !!L && !L.onlyAssigned && seen.from && seen.from.label === 'Cafe' && seen.by === 'c1');
  r = await call('getGpTasks', as('pp'));
  ok('the other campus sees nothing of it', !r.tasks.some(t => t.title === 'The tap is leaking'));
  r = await call('respondGpTask', [...as('hana'), mine()[0].id, true]);
  ok('someone outside Technical cannot take it', r.ok === false && mine()[0].status === 'request');
  r = await call('respondGpTask', [...as('tom'), mine()[0].id, true]);
  r = await call('saveGpTask', [...as('tom'), { id: mine()[0].id, done: true }]);
  ok('Technical takes it and marks it done', r.ok && mine()[0].status === 'open' && mine()[0].done === true && mine()[0].doneBy === 't1');
  ok('… and no ministry number was written for it', !(mem.entries || []).some(e => e.ministry === 'Technical') && !(mem.kpiDaily || []).some(e => e.ministry === 'Technical'));
  r = await call('saveGpTask', [...as('uriah'), { askMin: 'Skills Training|Technical', title: 'Paint the gate' }]);
  const cl = mem.gpTasks.tasks.find(t => t.title === 'Paint the gate');
  ok('Campus Leadership’s ask lands straight in the list — still marked as asked from outside', r.ok && cl.listId === tech[0].id && cl.status === 'open' && !!cl.from);
}

console.log('=== one list a ministry: duplicates are joined (Dec 2026, Andrew) ===');
{
  const d = mem.gpTasks;
  const kept = { id: 'tl_dup0', campus: 'siemreap', scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', ownerId: '', title: 'Cafe', order: 49, created: new Date(Date.now() - 864e5 * 400).toISOString() };
  d.lists.push(kept, { id: 'tl_dup1', campus: 'siemreap', scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', ownerId: '', title: 'Cafe', order: 50, created: new Date().toISOString(), color: 'mint' },
    { id: 'tl_dup2', campus: 'siemreap', scope: 'dept', dept: 'Base Leadership', ministry: '', ownerId: '', title: 'Leadership team', order: 51, created: new Date().toISOString() },
    { id: 'tl_pp', campus: 'poipet', scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', ownerId: '', title: 'Cafe', order: 52, created: new Date().toISOString() });
  d.tasks.push({ id: 'tk_dup1', listId: 'tl_dup1', title: 'From the second Cafe list', created: new Date().toISOString(), by: 'c1', assignees: [], status: 'open', done: false, filed: { c2: { list: 'tl_dup1', order: 0 } } },
    { id: 'tk_dup2', listId: 'tl_dup2', title: 'From the old leadership list', created: new Date().toISOString(), by: 'l1', assignees: [], status: 'open', done: false });
  const cafeLists = r => r.lists.filter(l => l.campus === 'siemreap' && l.scope === 'ministry' && l.ministry === 'Cafe' && l.title === 'Cafe');
  r = await call('getGpTasks', as('cora'));
  ok('the Cafe has one Cafe list again, its tasks carried over', cafeLists(r).length === 1 && !r.lists.some(l => l.id === 'tl_dup1') && task(r, 'From the second Cafe list') && task(r, 'From the second Cafe list').listId === cafeLists(r)[0].id, JSON.stringify(r.lists.map(l => [l.id, l.title, l.campus])));
  ok('… the oldest is the one kept, taking the other’s colour; and a list of another name (“Cafe jobs”) stays', cafeLists(r)[0].id === 'tl_dup0' && cafeLists(r)[0].color === 'mint' && r.lists.some(l => l.title === 'Cafe jobs'));
  ok('… it is written back, and someone’s filing follows it', !mem.gpTasks.lists.some(l => l.id === 'tl_dup1') && mem.gpTasks.tasks.find(t => t.id === 'tk_dup1').filed.c2.list === cafeLists(r)[0].id);
  ok('Poipet’s Cafe is its own list, not joined with Siem Reap’s (and kept once)', mem.gpTasks.lists.filter(l => l.campus === 'poipet' && l.scope === 'ministry' && l.ministry === 'Cafe' && l.title === 'Cafe').length === 1 && mem.gpTasks.lists.filter(l => l.campus === 'siemreap' && l.scope === 'ministry' && l.ministry === 'Cafe' && l.title === 'Cafe').length === 1);
  r = await call('getGpTasks', as('uriah'));
  const leads = r.lists.filter(l => l.campus === 'siemreap' && l.scope === 'dept' && l.dept === 'Campus Leadership');
  ok('a list kept under the old leadership name joins the Leadership team', leads.length === 1 && !!task(r, 'From the old leadership list'), JSON.stringify(leads.map(l => [l.id, l.title])));
}
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
