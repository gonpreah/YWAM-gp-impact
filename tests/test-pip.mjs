/* Performance improvement plans (api.js — pip*). Who may start one (a mentor for their own mentee, HR,
   admins), who sees it (the person only once shared; its leaders), what only the person does (acknowledge,
   rate themselves) and what only leaders do (check-ins, closing), one open plan each, and that nothing of it
   reaches a teammate, a pending mentor, an applicant, the roster or a profile. All names here are made up. */
import { tmpDir } from './env.mjs';
import { REPO } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('pip');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const stores={};
export function getStore(o){
  const name=(typeof o==='string') ? o : o.name;
  const mem=stores[name]||(stores[name]=new Map());
  return {
    get: async (k,opt)=>{ if(!mem.has(k)) return null; const v=mem.get(k); return (opt&&opt.type==='text') ? v : JSON.parse(v); },
    set: async (k,v)=>{ mem.set(k, String(v)); },
    setJSON: async (k,v)=>{ mem.set(k, JSON.stringify(v)); },
    delete: async (k)=>{ mem.delete(k); },
    list: ()=>({ [Symbol.asyncIterator]: async function*(){ yield { blobs: [...mem.keys()].map(key=>({key})), directories: [] }; } })
  };
}
export const __stores=stores;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__stores['gp-data'] || (blobs.getStore({ name: 'gp-data' }), blobs.__stores['gp-data']);

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
await blobs.getStore({ name: 'gp-data' }).setJSON('staff', [
  withPin({ id: 'st_men', name: 'Mona Teach', username: 'mona', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true }),
  withPin({ id: 'st_dan', name: 'Dan Fixit', username: 'dan', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true, mentorId: 'st_men', mentorStatus: 'approved' }),
  withPin({ id: 'st_eve', name: 'Eve Other', username: 'eve', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true, mentorId: 'st_tim', mentorStatus: 'approved' }),
  withPin({ id: 'st_tim', name: 'Tim Mentor', username: 'tim', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true }),
  withPin({ id: 'st_pen', name: 'Pen Ding', username: 'pen', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true }),
  withPin({ id: 'st_fay', name: 'Fay Wait', username: 'fay', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true, mentorId: 'st_pen', mentorStatus: 'pending' }),
  withPin({ id: 'st_hr', name: 'Hana Res', username: 'hana', campus: 'siemreap', dept: 'Skills Training', ministry: 'Finances', active: true, hr: true }),
  withPin({ id: 'st_adm', name: 'Ada Min', username: 'ada', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', active: true, isAdmin: true }),
  withPin({ id: 'st_mate', name: 'Matt Mate', username: 'matt', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true }),
  withPin({ id: 'st_gone', name: 'Gone Away', username: 'gone', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: false, archived: { at: '2026-01-01' }, mentorId: 'st_men', mentorStatus: 'approved' }),
  withPin({ id: 'st_dcs', name: 'Dee Serve', username: 'dee', campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Community Service', active: true }),
  withPin({ id: 'st_dst', name: 'Stu Skill', username: 'stu', campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Skills Training', active: true }),
  withPin({ id: 'st_cds', name: 'Cal Director', username: 'cal', campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Campus Director', active: true }),
  withPin({ id: 'st_cdp', name: 'Pol Director', username: 'pol', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', active: true }),
  withPin({ id: 'st_app', name: 'App Licant', username: 'app', campus: 'siemreap', active: true, kind: 'applicant', applicant: { type: 'dts' } })
]);
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return await res.json();
}
const rows = () => JSON.parse(mem.get('pips') || '[]');
const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
const plus = (n) => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const plan = (staffId, extra) => ({ staffId, concern: 'Late to the cafe most mornings, and the team carries it.', every: 'week', end: plus(60),
  goals: [{ text: 'On time for every shift', measure: 'Five of five shifts a week', support: 'We meet Mondays to plan the week' }, { text: 'Tell the leader early when you can’t come', measure: 'No surprises', support: '' }], ...(extra || {}) });

console.log('=== starting one ===');
let r = await call('pipSave', ['mona', '1234', plan('st_eve')]);
ok('a mentor can’t start one for someone else’s mentee', !r.ok && r.err === 'not_authorized');
r = await call('pipSave', ['mona', '1234', plan('st_gone')]);
ok('… nor for someone archived', !r.ok && r.err === 'not_authorized');
r = await call('pipSave', ['mona', '1234', plan('st_dan')]);
ok('a mentor alone can’t start a plan: leadership first', !r.ok && r.err === 'ask_leadership' && !rows().length);
const care = (who, op, x) => call('pipCare', [who, '1234', op, x]), cares = () => JSON.parse(mem.get('pipCare') || '[]');
r = await care('mona', 'note', { staffId: 'st_eve', text: 'x' }); ok('notes only for one’s own mentee', !r.ok && r.err === 'not_authorized');
r = await care('mona', 'note', { staffId: 'st_dan', text: 'Late three mornings SECRETNOTE', signs: { told: true, bogus: 1 } });
ok('the mentor writes what they see', r.ok && r.care.length === 1 && r.care[0].status === 'watch' && r.care[0].iMentor && JSON.stringify(r.care[0].signs) === '{"told":true}');
const kid = r.careId, hidden = async (w) => { const l = await call('pipList', [w, '1234']), b = await call('getMyBoot', [w, '1234']); return !/SECRETNOTE/.test(JSON.stringify(l) + JSON.stringify(b)) && !(l.care || []).length; };
ok('… and nobody else is sent it: not leadership, HR, an admin or the person', (await hidden('cal')) && (await hidden('hana')) && (await hidden('ada')) && (await hidden('dan')));
r = await care('cal', 'decide', { id: kid, kind: 'plan' }); ok('nothing to decide before it is brought', !r.ok);
r = await care('mona', 'up', { id: kid }); ok('brought to leadership', r.ok && r.care[0].status === 'up' && !r.care[0].canDecide);
r = await call('pipSave', ['mona', '1234', plan('st_dan')]); ok('… still no plan until they decide', !r.ok && r.err === 'ask_leadership');
r = await call('pipList', ['stu', '1234']); ok('the whole leadership team of that campus reads it', r.care.length === 1 && r.care[0].canDecide && /SECRETNOTE/.test(JSON.stringify(r.care)) && r.glance.up === 1);
ok('… not the other campus, HR, a teammate, or the person', (await hidden('pol')) && (await hidden('hana')) && (await hidden('matt')) && (await hidden('dan')));
r = await care('matt', 'decide', { id: kid, kind: 'plan' }); ok('a teammate can’t decide', !r.ok && r.err === 'not_authorized');
r = await care('mona', 'decide', { id: kid, kind: 'plan' }); ok('… nor the mentor', !r.ok && r.err === 'not_authorized');
r = await care('cal', 'decide', { id: kid, kind: 'mentor', note: 'Two more weeks, meet every Monday.' }); ok('leadership: keep walking with them', r.ok && cares()[0].status === 'back');
r = await call('getMyBoot', ['mona', '1234']); ok('the mentor hears of it', r.pips.back.length === 1 && r.pips.back[0].id === 'st_dan');
r = await care('mona', 'up', { id: kid }); r = await care('mona', 'down', { id: kid }); ok('the mentor can take it back', r.ok && r.care[0].status === 'watch' && (await hidden('cal')));
await care('mona', 'up', { id: kid });
r = await care('stu', 'decide', { id: kid, kind: 'plan', note: 'Write it together with Cal.' }); ok('leadership: a plan', r.ok && cares()[0].status === 'plan' && cares()[0].decision.by === 'st_dst');
r = await care('cal', 'decide', { id: kid, kind: 'mentor' }); ok('decided once', !r.ok && r.err === 'decided');
r = await call('pipSave', ['mona', '1234', plan('st_dan', { concern: '' })]);
ok('it needs the concern said', !r.ok && r.err === 'need_concern');
r = await call('pipSave', ['mona', '1234', plan('st_dan', { goals: [{ text: '' }] })]);
ok('… and at least one goal', !r.ok && r.err === 'need_goal');
r = await call('pipSave', ['mona', '1234', plan('st_dan', { end: today })]);
ok('… and an end after the start', !r.ok && r.err === 'bad_date');
r = await call('pipSave', ['mona', '1234', plan('st_dan')]);
ok('a mentor starts one for their own mentee — a draft', r.ok && r.plan.status === 'draft' && r.plan.goals.length === 2 && r.lead.length === 1);
const id = r.id;
ok('the row it came from is closed by the plan', cares()[0].status === 'done' && cares()[0].planId === id);
r = await call('pipSave', ['hana', '1234', plan('st_dan')]);
ok('one open plan each', !r.ok && r.err === 'open_exists');
r = await call('pipSave', ['hana', '1234', plan('st_eve')]);
ok('HR can start one for anyone on staff', r.ok && r.plan.by === 'st_hr');
const idEve = r.id;
r = await call('pipSave', ['ada', '1234', plan('st_mate')]);
ok('an admin can too', r.ok);
const idMate = r.id;
r = await call('pipSave', ['ada', '1234', plan('st_app')]);
ok('never for an applicant', !r.ok && r.err === 'not_authorized');
r = await call('pipSave', ['matt', '1234', plan('st_dan')]);
ok('a teammate can’t start one', !r.ok && r.err === 'not_authorized');

console.log('=== a draft is the leaders’ only ===');
r = await call('pipList', ['dan', '1234']);
ok('the person can’t see a draft', r.ok && !r.mine.length && !r.lead.length);
r = await call('getMyBoot', ['dan', '1234']);
ok('… nor does the boot say there is one', r.pips && r.pips.mine === null);
r = await call('pipAck', ['dan', '1234', id, 'ok']);
ok('… nor acknowledge it', !r.ok);
r = await call('pipSave', ['mona', '1234', { id, ...plan('st_dan'), concern: 'Late most mornings — said kindly.' }]);
ok('the maker edits the draft', r.ok && r.plan.concern.indexOf('said kindly') > -1);
r = await call('pipCheckin', ['mona', '1234', id, { ratings: {}, notes: 'x' }]);
ok('no check-ins before it is shared', !r.ok && r.err === 'closed');

console.log('=== shared ===');
r = await call('pipShare', ['matt', '1234', id]);
ok('a teammate can’t share it', !r.ok && r.err === 'not_authorized');
r = await call('pipShare', ['mona', '1234', id]);
ok('the mentor shares it', r.ok && r.plan.status === 'active' && r.plan.shared === today);
r = await call('pipList', ['dan', '1234']);
ok('now the person sees it, everything in it', r.ok && r.mine.length === 1 && r.mine[0].concern.indexOf('said kindly') > -1 && r.mine[0].mine && !r.mine[0].iLead);
const g1 = r.mine[0].goals[0].id, g2 = r.mine[0].goals[1].id;
r = await call('getMyBoot', ['dan', '1234']);
ok('the boot’s glance: mine, not yet read', r.pips && r.pips.mine && r.pips.mine.id === id && !r.pips.mine.acked && r.pips.mine.selfDue);
r = await call('pipDelete', ['mona', '1234', id]);
ok('a shared plan can’t be deleted', !r.ok && r.err === 'not_draft');

console.log('=== what only the person does ===');
r = await call('pipAck', ['mona', '1234', id, 'x']);
ok('the mentor can’t acknowledge for them', !r.ok);
r = await call('pipAck', ['dan', '1234', id, 'I understand. I want to stay.', 'Dan Fixit']);
ok('they sign it with their name', rows().find((p) => p.id === id).ack.name === 'Dan Fixit');
ok('the person acknowledges', r.ok && r.plan.ack && r.plan.ack.note === 'I understand. I want to stay.');
r = await call('pipSelf', ['mona', '1234', id, g1, { rating: 'met' }]);
ok('the mentor can’t rate for them', !r.ok);
r = await call('pipSelf', ['dan', '1234', id, g1, { rating: 'great' }]);
ok('only met / progress / not', !r.ok && r.err === 'bad_rating');
r = await call('pipSelf', ['dan', '1234', id, g1, { rating: 'progress', note: 'Better this week' }]);
ok('the person rates a goal', r.ok && r.plan.self[g1].rating === 'progress');
r = await call('pipCheckin', ['dan', '1234', id, { ratings: { [g1]: 'met' } }]);
ok('the person can’t write a check-in', !r.ok);
r = await call('pipClose', ['dan', '1234', id, { kind: 'improved' }]);
ok('… nor close it', !r.ok);

console.log('=== check-ins and closing, leaders only ===');
r = await call('pipCheckin', ['mona', '1234', id, { ratings: { [g1]: 'progress', [g2]: 'not', bogus: 'met' }, notes: 'Two lates this week.' }]);
ok('the mentor checks in, with the person’s own ratings kept beside it', r.ok && r.plan.checkins.length === 1 && r.plan.checkins[0].ratings[g2] === 'not' && !r.plan.checkins[0].ratings.bogus && r.plan.checkins[0].selfSnapshot[g1].rating === 'progress');
r = await call('pipCheckin', ['hana', '1234', id, { date: plus(3), notes: 'future' }]);
ok('a check-in can’t be in the future', !r.ok && r.err === 'bad_date');
r = await call('pipCheckin', ['hana', '1234', id, { notes: 'HR looked in.' }]);
ok('HR can check in too', r.ok && r.plan.checkins.length === 2);
r = await call('pipClose', ['mona', '1234', id, { kind: 'extended', end: plus(30) }]);
ok('extending needs a later end', !r.ok && r.err === 'bad_date');
r = await call('pipClose', ['mona', '1234', id, { kind: 'extended', end: plus(90), note: 'Real progress — four more weeks.' }]);
ok('extending keeps it open with the new end', r.ok && r.plan.status === 'extended' && r.plan.end === plus(90) && r.plan.extensions.length === 1);
r = await call('pipSelf', ['dan', '1234', id, g2, { rating: 'met' }]);
ok('the person still rates while extended', r.ok);

console.log('=== who sees nothing ===');
for (const [u, who] of [['matt', 'a teammate'], ['pen', 'someone whose mentee request is still pending'], ['tim', 'another person’s mentor']]) {
  r = await call('pipList', [u, '1234']);
  ok(who + ' sees no plan about anyone else', r.ok && !r.mine.length && !r.lead.some((p) => p.staffId === 'st_dan'));
}
r = await call('pipList', ['tim', '1234']);
ok('… though Eve’s mentor leads Eve’s plan', r.lead.length === 1 && r.lead[0].id === idEve);
r = await call('pipList', ['app', '1234']);
ok('an applicant gets nothing at all', !r.ok);
r = await call('pipSave', ['app', '1234', plan('st_dan')]);
ok('… and can write nothing', !r.ok);
const flat = (x) => JSON.stringify(x);
r = await call('teamRoster', []);
ok('nothing of it on the public roster', !/pip|said kindly|improvement/i.test(flat(r)));
r = await call('teamRoster', ['matt', '1234']);
ok('… nor the signed-in roster', !/pip|said kindly|improvement/i.test(flat(r)));
r = await call('staffProfile', ['matt', '1234', 'st_dan']);
ok('… nor Dan’s profile', r.ok !== false && !/pip|said kindly|improvement/i.test(flat(r)));
r = await call('getMyBoot', ['matt', '1234']);
ok('… nor a teammate’s boot (its roster too)', !/said kindly|Two lates/.test(flat(r)) && r.pips && r.pips.mine === null && r.pips.lead === 0);
r = await call('getMyBoot', ['mona', '1234']);
ok('the mentor’s glance: one open plan led, no names', r.pips && r.pips.lead === 1 && !/Dan/.test(flat(r.pips)));

console.log('=== closing ===');
r = await call('pipClose', ['mona', '1234', id, { kind: 'improved', note: 'On time for six weeks. Thank you.' }]);
ok('closed as improved', r.ok && r.plan.status === 'improved' && r.plan.outcome.kind === 'improved' && r.plan.outcome.by === 'st_men');
r = await call('pipCheckin', ['mona', '1234', id, { notes: 'after' }]);
ok('no check-ins once closed', !r.ok && r.err === 'closed');
r = await call('pipSave', ['mona', '1234', plan('st_dan')]); ok('a second plan needs leadership again', !r.ok && r.err === 'ask_leadership');
r = await care('mona', 'note', { staffId: 'st_dan', text: 'It came back.' }); await care('mona', 'up', { id: r.careId }); await care('cal', 'decide', { id: r.careId, kind: 'plan' });
r = await call('pipSave', ['mona', '1234', plan('st_dan')]); await call('pipDelete', ['mona', '1234', r.id]);
r = await call('pipSave', ['mona', '1234', plan('st_dan')]); ok('a deleted draft leaves leadership’s yes standing', r.ok);
ok('a new plan can start once the last is closed', r.ok);
const id2 = r.id;
await call('pipShare', ['mona', '1234', id2]);
r = await call('pipClose', ['mona', '1234', id2, { kind: 'ended', note: 'No change after the extension.' }]);
ok('closed as not improved: they will go home', r.ok && r.plan.status === 'ended' && r.plan.outcome.kind === 'ended' && r.told === 1);
r = await call('pipList', ['dan', '1234']);
ok('the person sees both, with the outcome', r.mine.length === 2 && r.mine.some((p) => p.status === 'ended' && p.outcome.note));
r = await call('pipClose', ['ada', '1234', idMate, { kind: 'improved' }]);
ok('a draft can’t be closed — share it or delete it', !r.ok && r.err === 'not_shared');
r = await call('pipDelete', ['ada', '1234', idMate]);
ok('a draft can be deleted', r.ok && !rows().some((p) => p.id === idMate));
r = await call('getMyBoot', ['dan', '1234']);
ok('nothing open: the glance is empty again', r.pips && r.pips.mine === null);

console.log('=== Campus Leadership on the person’s campus ===');
r = await call('pipSave', ['stu', '1234', plan('st_pen')]);
ok('the director of another department can’t start one', !r.ok && r.err === 'not_authorized');
r = await call('pipSave', ['pol', '1234', plan('st_pen')]);
ok('a Campus Director on another campus can’t', !r.ok && r.err === 'not_authorized');
r = await call('pipSave', ['dee', '1234', plan('st_pen')]);
ok('the director of the person’s department can', r.ok && r.plan.by === 'st_dcs');
const idPen = r.id;
r = await call('pipList', ['cal', '1234']);
ok('… and the campus’s Campus Director leads it too', r.lead.some((p) => p.id === idPen && p.iLead));
r = await call('pipShare', ['cal', '1234', idPen]);
ok('… so can share it', r.ok);
r = await call('pipCheckin', ['cal', '1234', idPen, { notes: 'Talked on Monday.' }]);
ok('… and check in', r.ok);
r = await call('pipList', ['stu', '1234']);
ok('another department’s director sees nothing of it', r.ok && !r.lead.some((p) => p.id === idPen));
r = await call('pipList', ['pol', '1234']);
ok('… nor another campus’s Campus Director', r.ok && !r.lead.some((p) => p.id === idPen));
r = await call('pipCheckin', ['stu', '1234', idPen, { notes: 'x' }]);
ok('… nor can they check in', !r.ok && r.err === 'not_authorized');
r = await call('pipClose', ['dee', '1234', idPen, { kind: 'improved' }]);
ok('the department’s director closes it', r.ok && r.plan.status === 'improved');

console.log('');
console.log('=== staff fees more than 90 days late ===');
const fin = (people) => mem.set('fin2:siemreap', JSON.stringify({ rev: 1, state: { debt: { asOf: '2026-12-29', people } } }));
fin([{ n: 'Tim Mentor', b: [50, 50, 50, 50, 120] }, { n: 'Nobody Known', b: [0, 0, 0, 0, 40] }, { n: 'Matt Mate', b: [16, 16, 16, 16, 0] }, { n: 'Pen Ding', b: [30, 30, 0, 0, 0] }, { n: 'Eve Other', b: [0, 0, 0, 0, -20] }, { n: 'Cal Director', b: [0, 0, 0, 0, 90] }, { n: 'Left Person', b: [0, 0, 0, 0, 70], staffId: '-' }]);
r = await call('pipList', ['stu', '1234']);
ok('over 90 days is listed, longest and biggest first; a credit, a newer debt and someone not on staff are not', r.debt.due.map((x) => x.name + x.tot).join() === 'Tim Mentor320,Cal Director90,Nobody Known40', JSON.stringify(r.debt.due.map((x) => x.name)));
ok('61–90 days is only “getting close”', r.debt.near.map((x) => x.name).join() === 'Matt Mate');
r = await call('pipList', ['cal', '1234']); ok('never one’s own row', !r.debt.due.some((x) => /Cal/.test(x.name)));
for (const w of ['tim', 'mona', 'hana', 'pol']) { r = await call('pipList', [w, '1234']); ok('not sent to ' + w, !(r.debt && r.debt.due.length)); }
r = await call('debtTalked', ['mona', '1234', 'st_tim', 'x']); ok('only leadership marks it', !r.ok && r.err === 'not_authorized');
r = await call('getMyBoot', ['stu', '1234']); ok('leadership’s glance counts them', r.pips.debt === 3);
r = await call('debtTalked', ['stu', '1234', 'st_tim', 'Pays $50 a month. Dee talks with Tim.']); ok('talked about: put away with the note', r.ok && r.debt.due.length === 2 && r.debt.done[0].last.note.includes('$50'));
{ const d = JSON.parse(mem.get('debtTalk:siemreap')); d.st_tim.at = new Date(Date.now() - 29 * 864e5).toISOString(); mem.set('debtTalk:siemreap', JSON.stringify(d)); }
r = await call('pipList', ['stu', '1234']); ok('back after four weeks while still owed, with the last note', r.debt.due[0].name === 'Tim Mentor' && r.debt.due[0].last.note.includes('$50'));
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
