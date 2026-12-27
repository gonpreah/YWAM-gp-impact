/* SOMD: the first 90 days (Dec 2026, Uriah), and HR's list of who needs help most — the server. Who may read and write each part;
   which steps tick themselves and from what; the mentor's sign-off; day 90; the skill beside a name staying off the public roster;
   the help list from app use and money owed, never a health answer. Every name is made up. */
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-23T10:00:00+07:00');
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('somd');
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
mem.staff = [
  mk({ id: 'ada', name: 'Ada Admin', username: 'ada', dept: 'Skills Training', ministry: 'HR', isAdmin: true, created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'hal', name: 'Hal Helper', username: 'hal', dept: 'Skills Training', ministry: 'HR', hr: true, leads: ['Skills Training|HR'], created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'mo', name: 'Mo Mentor', username: 'mo', dept: 'Community Service', ministry: 'Cafe', created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'nia', name: 'Nia New', username: 'nia', dept: 'Community Service', ministry: 'Cafe', mentorId: 'mo', mentorStatus: 'approved', created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'pat', name: 'Pat Portal', username: 'pat', dept: 'Community Service', ministry: 'Cafe', created: '2026-01-05T03:00:00Z', fromCand: 'c1', applicantHistory: [{ at: '2026-12-10T03:00:00Z' }] }),
  mk({ id: 'pop', name: 'Pop Poipet', username: 'pop', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'cam', name: 'Cam Director', username: 'cam', dept: 'Campus Leadership', ministry: 'Campus Director', created: '2026-01-05T03:00:00Z' })
];

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); } };
const call = async (fn, who, ...a) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args: [who, '1234', ...a] }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
const today = '2026-12-23', item = (p, id) => p.items.find((i) => i.id === id);

ok('in beta: only admins, until it is opened', (await call('somdBoard', 'hal', '')).err === 'beta' && (await call('saveMySkill', 'nia', 'culinary')).err === 'beta' && (await call('somdBoard', 'ada', '')).ok === true);
mem.beta = { open: { somd: { at: today, by: 'Ada' } } };
let b = await call('somdBoard', 'hal', '');
ok('someone let in through the portal this month is in it by themselves, from that day', b.people.length === 1 && b.people[0].id === 'pat' && b.people[0].start === '2026-12-10' && b.people[0].end === '2027-03-10' && b.people[0].day === 14, b.people[0]);
ok('… an account from before is not', b.others.some((o) => o.id === 'nia'));
ok('looking writes nothing', !mem.somd);
ok('HR only: not staff, not a mentor', (await call('somdBoard', 'mo', '')).err === 'not_authorized' && (await call('somdHr', 'nia', '', 'add', { staffId: 'mo' })).err === 'not_authorized' && (await call('staffHelp', 'mo', '')).err === 'not_authorized');
b = await call('somdBoard', 'pop', 'siemreap');
ok('Campus Leadership has its own campus only', b.campus === 'poipet' && !b.others.some((o) => o.id === 'nia') && (await call('somdHr', 'pop', 'siemreap', 'add', { staffId: 'nia' })).err === 'not_found');
ok('a bad first day is refused', (await call('somdHr', 'hal', '', 'add', { staffId: 'nia', start: '2027-09-01' })).err === 'bad_date');
b = await call('somdHr', 'hal', '', 'add', { staffId: 'nia', start: '2026-11-01' });
let p = b.people.find((x) => x.id === 'nia');
ok('HR adds someone: 17 steps, her mentor already counted', p.total === 17 && p.done === 1 && item(p, 'mentor').done && p.day === 53, [p.total, p.done, p.day]);
ok('… what should be done by now is behind', p.late === 11 && item(p, 'contract').late && !item(p, 'read').late, p.items.filter((i) => i.late).map((i) => i.id));

let g = await call('somdGet', 'nia', '');
ok('she reads her own; her mentor and HR read it; a colleague cannot', g.plan.self && !g.plan.canSign && (await call('somdGet', 'mo', 'nia')).plan.canSign && (await call('somdGet', 'hal', 'nia')).plan.hr && (await call('somdGet', 'pat', 'nia')).err === 'not_authorized' && (await call('somdGet', 'pop', 'nia')).err === 'not_authorized');
ok('someone not in it has no plan', (await call('somdGet', 'mo', '')).plan === null && (await call('somdSave', 'mo', 'fund', { how: 'a', when: 'b' })).err === 'not_in');

/* the skill */
ok('a skill off the list is refused, one named by hand is kept', (await call('saveMySkill', 'nia', 'wizardry')).err === 'bad_skill' && (await call('saveMySkill', 'nia', 'c:Coffee roasting')).skill === 'c:Coffee roasting');
await call('saveMySkill', 'nia', 'culinary');
const boot = await call('getMyBoot', 'mo');
ok('… and is on the roster for staff', boot.roster.find((r) => r.id === 'nia').skill === 'culinary');
const pub = await (await api.default({ method: 'POST', json: async () => ({ fn: 'teamRoster', args: [] }), headers: new Map() }, {})).text();
ok('… never on the public one', !pub.includes('culinary') && pub.includes('Nia New'));
/* growing it, quarter by quarter (23 December 2026 = Q4; the next is Q1 2027) */
{
  const sq = (who, x) => call('saveMySkillQuarter', who, x);
  ok('no skill picked: nothing to grow yet', (await sq('mo', { year: 2026, q: 4, grow: 'x' })).err === 'no_skill');
  ok('only last quarter, this one and the next; a rating is 1 to 10', (await sq('nia', { year: 2027, q: 2, grow: 'x' })).err === 'bad_quarter' && (await sq('nia', { year: 2026, q: 2, grow: 'x' })).err === 'bad_quarter' && (await sq('nia', { year: 2027, q: 1, rate: 11 })).err === 'bad_rate' && (await sq('nia', { year: 2027, q: 1, rate: 0 })).err === 'bad_rate');
  ok('nothing written: nothing to mark done', (await sq('nia', { year: 2026, q: 4, done: 'yes' })).err === 'no_plan');
  let v = await sq('nia', { year: 2027, q: 1, grow: '  Two kitchen shifts a week  ', rate: 4 });
  ok('what she will do and her own number are kept with the skill', v.ok && JSON.stringify(v.skillQ) === JSON.stringify({ '2027-Q1': { skill: 'culinary', grow: 'Two kitchen shifts a week', rate: 4 } }), v);
  ok('a quarter still ahead cannot be marked', (await sq('nia', { year: 2027, q: 1, done: 'yes' })).err === 'bad_done');
  await sq('nia', { year: 2026, q: 4, grow: 'Learn five dishes', rate: 3 }); v = await sq('nia', { year: 2026, q: 4, done: 'yes' });
  ok('this quarter\'s is marked done, and marking changes nothing else', v.skillQ['2026-Q4'].done === 'yes' && v.skillQ['2026-Q4'].grow === 'Learn five dishes' && v.skillQ['2027-Q1'].rate === 4);
  v = await sq('nia', { year: 2026, q: 4, done: '' }); ok('… and can be unmarked', v.skillQ['2026-Q4'].done === undefined);
  const mine = await call('getMyBoot', 'nia'), men = await call('getMyBoot', 'mo'), oth = JSON.stringify(await call('getMyBoot', 'pat')), hr = JSON.stringify(await call('getMyBoot', 'hal'));
  ok('she has it, and so does her mentor', JSON.stringify(mine).includes('Learn five dishes') && (await call('getMyMentees', 'mo')).mentees[0].skillQ['2027-Q1'].rate === 4 && JSON.stringify(men).includes('Learn five dishes'));
  ok('… a colleague, HR and the public never do', !oth.includes('Learn five dishes') && !hr.includes('Learn five dishes') && !(await (await api.default({ method: 'POST', json: async () => ({ fn: 'getData', args: [''] }), headers: new Map() }, {})).text()).includes('Learn five dishes'));
}
ok('the boot has her own plan and nobody else\'s', (await call('getMyBoot', 'nia')).somd.mine.total === 17 && !boot.somd.mine && boot.somd.over === undefined);

/* what ticks itself */
const nia = () => mem.staff.find((r) => r.id === 'nia');
const see = async () => (await call('somdGet', 'nia', '')).plan;
ok('an unfinished skill plan is not saved', (await call('somdSave', 'nia', 'skillplan', { goal: 'Run a kitchen' })).err === 'incomplete');
g = await call('somdSave', 'nia', 'skillplan', { now: 'Beginner', goal: 'Run a kitchen', how: 'Two shifts a week', who: 'Mo' });
ok('her skill plan, written', item(g.plan, 'skillplan').done && item(g.plan, 'skill').done && g.plan.texts.skillplan.goal === 'Run a kitchen');
Object.assign(nia(), { langTests: { en: [{ level: 'beginner', pct: 20, at: today }] }, personality: { type: 'ENFP' }, gstrengths: { top: ['a'] }, apest: { top: ['p'] } });
p = await see(); ok('the language test; three of the four tests', item(p, 'lang').done && !item(p, 'tests').done && item(p, 'tests').n === 3);
nia().libRead = { 'fight-our-values': today, 'keeping-each-other-safe': today, 'the-7-habits-of-highly-effective-people': today, 'atomic-habits': today, 'what-the-heck-is-eos': today, traction: today };
nia().lib = { quiz: { 'what-the-heck-is-eos': { best: 3, of: 3 }, traction: { best: 1, of: 3 } } };
p = await see(); ok('the reading; training needs the quiz passed too', item(p, 'read').done && item(p, 'eos').n === 1 && !item(p, 'eos').done);
nia().lib.quiz.traction.best = 2; ok('… two of three is a pass', item(await see(), 'eos').done);
mem.smartGoals = [1, 2, 3].map((n) => ({ id: 'g' + n, staffId: 'nia', year: 2026, title: 'G' + n }));
mem.lifeGame = { people: { nia: { games: ['cook'], legacy: 'x', v10: 'x', v5: 'x', v1: 'x' } } };
p = await see(); ok('three goals for the year, and the life plan', item(p, 'goals').done && item(p, 'life').done);
nia().support = { goal: 300, partners: Array.from({ length: 10 }, (_, i) => ({ id: 'p' + i, name: 'Secret Donor ' + i, amount: 10, freq: 'month', status: 'toask' })), budget: { lines: [1, 2, 3].map((n) => ({ id: 'b' + n, kind: 'out', name: 'Secret line ' + n, amount: 5 })), actual: { '2026-12': { b1: 4 } } } };
await call('somdSave', 'nia', 'fund', { how: 'Coffee one by one', when: 'Two a week' });
p = await see(); ok('the fundraising plan and the budget', item(p, 'fund').done && item(p, 'money').done);
const hv = JSON.stringify(await call('somdGet', 'hal', 'nia')) + JSON.stringify(await call('somdBoard', 'hal', ''));
ok('… HR sees they are done, never a partner or a budget line', !/Secret/.test(hv));
mem.oneOnOnes = ['2026-11-05', '2026-11-20', '2026-12-03', '2026-12-18'].map((d, i) => ({ id: 'o' + i, fromId: 'nia', toId: 'mo', menteeId: 'nia', status: 'held', heldOn: d }));
p = await see(); ok('1-on-1s held since the first day, of six', item(p, 'meet').n === 4 && p.meetsMonth === 2);
mem.projects = { projects: [{ id: 'pj1', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', owner: 'nia', title: 'Open mic', status: 'done', at: '2026-11-10T03:00:00Z', updated: '2026-12-20T03:00:00Z' }], issues: [] };
const tk = (n) => Array.from({ length: n }, (_, i) => ({ id: 't' + i, listId: 'l', projId: 'pj1', title: 'x', done: true, doneAt: today, status: 'open' }));
mem.gpTasks = { lists: [{ id: 'l', campus: 'siemreap', scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', title: 'Cafe' }], tasks: tk(2) };
ok('a project needs three finished tasks before it can be signed off', (await call('somdSign', 'mo', 'nia', true)).err === 'not_ready');
mem.gpTasks.tasks = tk(3);
ok('… she cannot sign her own', (await see()).project.ready && (await call('somdSign', 'nia', 'nia', true)).err === 'not_authorized' && !item(await see(), 'project').done);
g = await call('somdSign', 'mo', 'nia', true); ok('… her mentor signs it off', g.plan.signed.byName === 'Mo Mentor' && item(g.plan, 'project').done);

/* HR: by hand, day 90, finishing */
b = await call('somdHr', 'hal', '', 'hand', { staffId: 'nia', item: 'papers', on: true });
ok('HR ticks one by hand, with their name on it', item(b.people.find((x) => x.id === 'nia'), 'papers').hand === 'Hal Helper');
await call('somdHr', 'hal', '', 'add', { staffId: 'mo', start: '2026-09-01' });
b = await call('somdBoard', 'hal', ''); const mo = () => b.people.find((x) => x.id === 'mo');
ok('past day 90 waits for HR, and HR\'s bell counts it', mo().state === 'over' && (await call('getMyBoot', 'hal')).somd.over === 1 && (await call('getMyBoot', 'mo')).somd.over === undefined);
b = await call('somdHr', 'hal', '', 'extend', { staffId: 'mo' }); ok('thirty more days, from today', mo().state === 'on' && mo().end === '2027-01-22', mo().end);
b = await call('somdHr', 'hal', '', 'finish', { staffId: 'mo' }); ok('HR finishes it', mo().state === 'finished' && mo().finishedAt === today && !(await call('getMyBoot', 'mo')).somd.mine);
const num = (m) => (mem.entries.filter((r) => r.campus === 'siemreap' && r.ministry === 'SOMD' && r.metric === m).sort((x, y) => y.week - x.week)[0] || {}).value;
ok('SOMD\'s Scorecard counts itself: one in it (Mo is past her days), one graduated', num('Students Enrolled') === 2 && num('Students Graduated') === 1, [num('Students Enrolled'), num('Students Graduated')]);
b = await call('somdHr', 'hal', '', 'remove', { staffId: 'pat' }); ok('someone who isn\'t really new is taken out, and stays out', !b.people.some((x) => x.id === 'pat'));
b = await call('somdHr', 'hal', '', 'books', { read: ['atomic-habits', 'atomic-habits', 'Bad Id!'], eos: ['traction'], manage: [] }); ok('HR changes the books', JSON.stringify(b.books) === JSON.stringify({ read: ['atomic-habits'], manage: [], eos: ['traction'] }), b.books);
b = await call('somdHr', 'hal', '', 'nonsense', { staffId: 'nia' }); ok('an unknown step is refused', b.err === 'bad_op');

/* who needs help most */
mem.lastSeen = { started: '2026-01-01', seen: {}, days: { mo: Array.from({ length: 25 }, (_, i) => new Date(Date.parse('2026-12-23') - i * 864e5).toISOString().slice(0, 10)), cam: ['2026-12-20'] } };
mem.survey = [{ id: 'sv', token: 'tok_mo', campus: 'siemreap', week: 50, year: 2026, lonely: 9, porn: 'Yes', note: 'HEALTHSECRET' }];
mem['fin2:siemreap'] = { rev: 1, state: { debt: { asOf: '2026-12-15', people: [{ n: 'Mo Mentor', staffId: 'mo', b: [100, 0, 0, 0, 700] }, { n: 'Cam Director', staffId: 'cam', b: [50, 0, 0, 0, 0] }, { n: 'A Stranger', b: [9000] }] } } };
let q = await call('staffHelp', 'hal', '');
const who = (id) => q.people.find((x) => x.id === id);
ok('app use and money owed, together', who('mo').d30 === 25 && who('mo').debt === 800 && who('mo').old === 700 && who('mo').use === 0 && who('mo').owe === 40 && who('cam').d30 === 1 && q.debtAsOf === '2026-12-15', who('mo'));
ok('… worst first', q.people.every((x, i) => !i || q.people[i - 1].score >= x.score) && q.people[0].score >= 40);
ok('… nothing from the health check-in, and no money that matches nobody', !/HEALTHSECRET|lonely|9000|tok_/.test(JSON.stringify(q)));
ok('Campus Leadership sees its own campus', (await call('staffHelp', 'cam', 'poipet')).campus === 'siemreap');
q = await call('staffHelpNote', 'hal', '', 'cam', 'Went for coffee'); ok('HR\'s note stays on the list, with who wrote it', who('cam').care[0].note === 'Went for coffee' && who('cam').care[0].byName === 'Hal Helper' && (await call('staffHelpNote', 'hal', '', 'cam', '  ')).err === 'empty');
ok('… and reaches nobody else', !JSON.stringify(await call('getMyBoot', 'cam')).includes('Went for coffee') && !JSON.stringify(await call('staffProfile', 'mo', 'cam')).includes('Went for coffee'));
const src = fs.readFileSync(REPO + '/public/teams/74-somd.js', 'utf8'), srv = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
const skills = Function('return ' + src.match(/var SK_LIST=(\[[\s\S]*?\]\]);/)[1])().map((x) => x[0]).sort(), ids = Function('return ' + srv.match(/const SKILL_IDS = (\[[\s\S]*?\]);/)[1])().sort();
ok('the page and the server have the same skills', JSON.stringify(skills) === JSON.stringify(ids));
const lib = Function(fs.readFileSync(REPO + '/public/library.js', 'utf8') + ';return GP_LIBRARY')(), dflt = Function('return ' + srv.match(/const SOMD_BOOKS = (\{[\s\S]*?\});/)[1])();
ok('every book it starts with is in the Library, the training ones with a quiz', Object.keys(dflt).every((k) => dflt[k].every((id) => { const x = lib.books.find((y) => y.id === id); return x && (k === 'read' || (x.quiz || []).length >= 3); })));

/* the first rock: made once, ticked by hand */
const N = '2026-12-23', L = await call('somdLearn', 'nia', { lang: 'en', min: 'Cafe' });
const rk = () => mem.rocks.rocks.find((r) => r.id === 'rk_learn_nia'), lt = () => mem.gpTasks.tasks.filter((t) => t.learn && t.by === 'nia'), li = () => mem.projects.issues.filter((i) => i.learn && i.by === 'nia');
ok('her first rock: her own, next quarter\'s so near the end of this one, with a task for each part of the app', L.ok && rk().dept === '_me' && rk().owner === 'nia' && rk().year === 2027 && rk().q === 1 && rk().taskN === 32 && lt().length === 32 && lt().every((t) => t.rockId === 'rk_learn_nia'), [L.err, rk()]);
ok('… about her ministry, on working days over four weeks', lt().some((t) => t.title === 'Read the Cafe Scorecard') && !JSON.stringify(lt()).includes('{m}') && lt().every((t) => ![0, 6].includes(new Date(t.due + 'T00:00:00Z').getUTCDay())) && lt()[0].due === N && lt()[25].due <= '2027-01-20', [lt()[0].due, lt()[25].due]);
const ls = mem.gpTasks.lists.find((x) => x.learn);
ok('… in a list of its own, so her Inbox stays hers; only today\'s are on My Home', ls.ownerId === 'nia' && ls.title === 'Learn the YWAM GP app' && mem.gpTasks.lists.some((x) => x.title === 'Inbox' && x.ownerId === 'nia'));
const nb = await call('getMyBoot', 'nia'); ok('… My Home has today\'s', nb.gpTaskInfo.inbox === 0 && nb.gpTaskInfo.todo.length > 0 && nb.gpTaskInfo.todo.every((t) => t.due <= N), nb.gpTaskInfo.todo.length);
const gl = mem.goals.find((x) => x.staffId === 'nia'); ok('… it is one of this week\'s goals', gl.items.length === 1 && gl.items[0].ref === 'rock|rk_learn_nia' && gl.year === 2026 && gl.week === 52, gl);
ok('… and three issues about the Cafe to think through', li().length === 3 && li()[0].title === 'How could more of our customers hear the gospel?' && li().filter((i) => i.title.includes('Cafe')).length === 2);
const moP = await call('getProjects', 'mo'); ok('… that only she sees: not her team, not her mentor', !moP.issues.some((i) => i.learn) && !JSON.stringify(await call('getMyBoot', 'mo')).includes('rk_learn_nia') && nb.proj.issueN === 3, nb.proj && nb.proj.issueN);
await call('somdLearn', 'nia', { lang: 'en' }); ok('asking again makes nothing twice', lt().length === 32 && li().length === 3 && mem.rocks.rocks.filter((r) => r.learn).length === 1 && mem.goals.find((x) => x.staffId === 'nia').items.length === 1);
let v = await see(); ok('nothing is ticked for her', item(v, 'app').n === 0 && item(v, 'app').of === 32 && v.learn.id === 'rk_learn_nia');
await call('saveGpTask', 'nia', { id: lt()[0].id, done: true });
v = await see(); ok('she ticks one: the rock moves, and her plan', item(v, 'app').n === 1 && rk().taskDone === 1 && rk().pct === 3, rk().pct);
let g2 = await call('issueMove', 'nia', li()[0].id, 'up'); const gi = mem.projects.issues.find((i) => i.title.startsWith('How could more'));
ok('she gives an issue to her team, who see it now', g2.ok && gi.dept === 'Community Service' && gi.ministry === 'Cafe' && (await call('getProjects', 'mo')).issues.some((i) => i.id === gi.id));
g2 = await call('saveIssue', 'nia', { id: li()[1].id, status: 'solved', decision: 'Train two baristas' }); ok('… or settles one herself', g2.ok && li()[1].status === 'solved');
ok('… nobody else can touch hers', (await call('saveIssue', 'mo', { id: li()[2].id, status: 'solved' })).err === 'not_found' && (await call('issueMove', 'mo', li()[2].id, 'up')).err === 'not_found');
{ const q = await call('saveRock', 'nia', { id: 'rk_learn_nia', title: rk().title, status: 'done' }), dl = await call('deleteRock', 'nia', 'rk_learn_nia');
  ok('it cannot be marked done, or dropped, while a task is open', q.err === 'learn_open' && dl.err === 'learn_open' && rk().status !== 'done', JSON.stringify([q.err, dl.err])); }
lt().forEach((t) => { t.done = true; }); await call('saveGpTask', 'nia', { id: lt()[25].id, done: true }); v = await see();
ok('all ticked: the rock is done', rk().status === 'done' && item(v, 'app').done);
ok('someone not in it gets none', (await call('somdLearn', 'mo', {})).err === 'not_in');
mem.staff.push(mk({ id: 'kai', name: 'Kai Khmer', username: 'kai', ministry: 'Sports', created: '2026-12-20T03:00:00Z' }), mk({ id: 'led', name: 'Led Leader', username: 'led', dept: 'Campus Leadership', ministry: 'Skills Training', created: '2026-12-20T03:00:00Z' }));
for (const id of ['kai', 'led']) await call('somdHr', 'hal', '', 'add', { staffId: id });
const kr = await call('somdLearn', 'kai', { lang: 'km', min: 'កីឡា' }); const kt = mem.gpTasks.tasks.filter((t) => t.learn && t.by === 'kai'); ok('in Khmer for a Khmer reader', kt.length === 32 && kt.every((t) => /[\u1780-\u17ff]/.test(t.title)) && kt.some((t) => t.title.includes('កីឡា')), [kr.err, kt.length]);
await call('somdLearn', 'led', { lang: 'en' }); const lq = mem.projects.issues.filter((i) => i.by === 'led'); ok('a director\'s are about leading; there is no team to give them to', lq[0].title.startsWith('Which leader') && (await call('issueMove', 'led', lq[0].id, 'up')).err === 'not_authorized');

/* what the review found (Dec 2026) */
await call('somdHr', 'hal', '', 'add', { staffId: 'hal', start: today });
ok('nobody ticks or finishes their own', (await call('somdHr', 'hal', '', 'hand', { staffId: 'hal', item: 'contract', on: true })).err === 'not_self' && (await call('somdHr', 'hal', '', 'finish', { staffId: 'hal' })).err === 'not_self');
await call('staffHelpNote', 'ada', '', 'cam', 'About Cam'); const seen = async (w, id) => (await call('staffHelp', w, '')).people.find((x) => x.id === id).care.length;
ok('a leader never reads HR\'s notes about themselves', await seen('cam', 'cam') === 0 && await seen('hal', 'cam') > 0);
ok('the mentor sees the money steps as done or not, never how far', (() => { nia().support.partners.length = 4; return true; })() && item((await call('somdGet', 'mo', 'nia')).plan, 'fund').of === 1 && item((await call('somdGet', 'nia', '')).plan, 'fund').of === 3);
nia().campus = 'poipet'; v = await see(); ok('a move to the other campus takes the plan along', v && v.start === '2026-11-01' && item(v, 'papers').hand === 'Hal Helper'); nia().campus = 'siemreap';
await call('somdHr', 'hal', '', 'add', { staffId: 'nia' }); v = await see(); ok('starting again starts clean, keeping what she wrote', !item(v, 'papers').done && !v.signed && v.texts.fund.how === 'Coffee one by one' && v.start === today);
Object.assign(mem.staff.find((r) => r.id === 'pat'), { applicantHistory: [{ at: '2026-12-22T03:00:00Z' }] }); mem.staff.find((r) => r.id === 'mo').supportLink = { with: 'nia', state: 'on', holder: 'mo' }; nia().supportLink = { with: 'mo', state: 'on', holder: 'mo' };
q = await call('staffHelp', 'hal', ''); ok('someone let in yesterday isn\'t called absent; a couple\'s balance is both of theirs', who('pat').fresh && who('pat').use === 0 && who('nia').debt === 800, [who('pat'), who('nia').debt]);
const wk50 = () => (mem.entries.find((r) => r.ministry === 'SOMD' && r.metric === 'Students Enrolled' && r.week === 50 && r.campus === 'siemreap') || {}).value;
await call('somdHr', 'hal', '', 'extend', { staffId: 'kai' }); const before = wk50(); Object.assign(mem.staff.find((r) => r.id === 'pat'), { active: false, archived: { at: today, reason: 'x' } }); await call('somdHr', 'hal', '', 'extend', { staffId: 'kai' });
ok('someone who leaves still counts in the weeks they were here', wk50() === before, [before, wk50()]);
mem.beta = { open: {}, off: { somd: { at: today } } }; await api.runDtsSync(); ok('switched off, it takes its own numbers back', !mem.entries.some((r) => r.by === 'tool:somd'));
mem.projects.projects.push(null); mem.somd.people.kai = 'x'; mem.beta = { open: { somd: { at: today } } }; ok('a broken row does not break the page', (await call('somdBoard', 'hal', '')).ok === true);
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
