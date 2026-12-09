/* The year's plan (api.js — jobPlan*): every staff member's 1st and 2nd choice for each quarter, EOS's three
   questions for each first choice, the commitment with their name; who sees everyone's (Campus Leadership of that
   campus, HR, admins — nobody else, never an applicant); and the boot's glance. All names here are made up. */
import { tmpDir } from './env.mjs';
import { REPO } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('jobplan');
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
  withPin({ id: 'st_eve', name: 'Eve Other', username: 'eve', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true, mentorId: 'st_tim', mentorStatus: 'approved',
    gstrengths: { top: ['voice', 'starter', 'confident', 'visionary', 'inventor'], scores: { voice: 12 }, share: false }, wenergy: { top: ['dream', 'rally', 'plan', 'weigh', 'help', 'finish'], share: false } }),
  withPin({ id: 'st_tim', name: 'Tim Mentor', username: 'tim', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true }),
  withPin({ id: 'st_pen', name: 'Pen Ding', username: 'pen', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true }),
  withPin({ id: 'st_fay', name: 'Fay Wait', username: 'fay', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true, mentorId: 'st_pen', mentorStatus: 'pending' }),
  withPin({ id: 'st_hr', name: 'Hana Res', username: 'hana', campus: 'siemreap', dept: 'Skills Training', ministry: 'Finances', active: true, hr: true }),
  withPin({ id: 'st_adm', name: 'Ada Min', username: 'ada', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', active: true, isAdmin: true }),
  withPin({ id: 'st_mate', name: 'Matt Mate', username: 'matt', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true,
    personality: { type: 'ESFJ' }, apest: { top: ['s', 'e', 't', 'a', 'p'], scores: { s: 90 }, answers: { q0: 5 } },
    gstrengths: { top: ['welcomer', 'hardworker', 'careful', 'dependable', 'mentor'], scores: { welcomer: 12, hardworker: 11, careful: 10, dependable: 9, mentor: 8, orderly: 7, goalsetter: 6, solver: 5, voice: 4, coordinator: 3, optimist: 2, inventor: -3 }, answers: { p0: 1 } },
    wenergy: { top: ['help', 'finish', 'plan', 'weigh', 'rally', 'dream'], scores: { help: 100 }, answers: { q0: 5 } } }),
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

const rows = () => JSON.parse(mem.get('jobPlans') || '[]');
const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
const Y = Number(today.slice(5, 7)) >= 10 ? Number(today.slice(0, 4)) + 1 : Number(today.slice(0, 4));
const yes = { get: 'yes', want: 'yes', cap: 'yes' };
const full = () => ({ why: 'Happy to help in the kitchen too.', q: {
  '1': { a: 'Community Service|Cafe', b: 'Skills Training|Culinary', gwc: yes },
  '2': { a: 'Leadership Development|GPDTS', b: 'Community Service|Cafe', gwc: { get: 'yes', want: 'yes', cap: 'unsure' } },
  '3': { a: 'x:pioneer', b: 'Community Service|Cafe', note: 'A coffee cart for the university.' },
  '4': { a: 'Campus Leadership|Campus Director#national', b: 'x:elsewhere', note: 'Thinking about YWAM Battambang', gwc: yes } } });

console.log('=== my plan ===');
let r = await call('jobPlanGet', ['dan', '1234']);
ok('no plan yet, and the year being planned', r.ok && r.plan === null && r.year === Y && r.planYear === Y, JSON.stringify(r));
ok('an ordinary staff member does not lead plans', r.leads === false);
r = await call('jobPlanSave', ['dan', '1234', Y + 5, full(), false]);
ok('a year far away is refused', !r.ok && r.err === 'bad_year');
const draft = full(); draft.q['3'] = { a: '', b: '' };
r = await call('jobPlanSave', ['dan', '1234', Y, draft, false]);
ok('a draft saves with a quarter still empty', r.ok && r.plan && !r.plan.submitted && r.plan.q['3'].a === '');
r = await call('jobPlanSave', ['dan', '1234', Y, draft, true, { yes: true, name: 'Dan Fixit' }]);
ok('handing in needs every quarter picked', !r.ok && r.err === 'need_pick' && r.q === '3', JSON.stringify(r));
const nogwc = full(); nogwc.q['1'].gwc = { get: 'yes', want: '', cap: 'yes' };
r = await call('jobPlanSave', ['dan', '1234', Y, nogwc, true, { yes: true, name: 'Dan Fixit' }]);
ok('… and the three questions answered for a ministry picked first', !r.ok && r.err === 'need_gwc' && r.q === '1');
const nonote = full(); nonote.q['3'].note = '';
r = await call('jobPlanSave', ['dan', '1234', Y, nonote, true, { yes: true, name: 'Dan Fixit' }]);
ok('… and what they would pioneer', !r.ok && r.err === 'need_note' && r.q === '3');
r = await call('jobPlanSave', ['dan', '1234', Y, full(), true, { yes: false, name: 'Dan Fixit' }]);
ok('… and the commitment ticked', !r.ok && r.err === 'need_commit');
r = await call('jobPlanSave', ['dan', '1234', Y, full(), true, { yes: true, name: 'D' }]);
ok('… with their name typed', !r.ok && r.err === 'need_commit');
const odd = full(); odd.q['1'].b = 'Community Service|Cafe'; odd.q['2'].b = '<script>'; odd.q['1'].gwc.extra = 'x';
r = await call('jobPlanSave', ['dan', '1234', Y, odd, true, { yes: true, name: 'Dan Fixit' }]);
ok('handed in', r.ok && r.plan.submitted && r.plan.submitted.name === 'Dan Fixit');
ok('a second choice the same as the first is dropped', r.plan.q['1'].b === '');
ok('a pick that is no job is dropped', r.plan.q['2'].b === '');
ok('only the three answers are kept', JSON.stringify(Object.keys(r.plan.q['1'].gwc)) === '["get","want","cap"]');
ok('a Campus Director seat and the specials are kept', r.plan.q['4'].a === 'Campus Leadership|Campus Director#national' && r.plan.q['4'].b === 'x:elsewhere');
ok('one row in the store, with the campus', rows().length === 1 && rows()[0].campus === 'siemreap' && rows()[0].year === Y);
{ const pl = full(); pl.q['2'] = { a: 'x:timeoff', b: '', note: 'Two weeks in March to see my family' };
  const rt = await call('jobPlanSave', ['dan', '1234', Y, pl, false]);
  ok('personal time off is a choice for a quarter, with its note, and needs no three answers', rt.ok && rt.plan.q['2'].a === 'x:timeoff' && /family/.test(rt.plan.q['2'].note)); }
r = await call('jobPlanSave', ['dan', '1234', Y, full(), true, { yes: true, name: 'Dan Fixit' }]);
ok('handing in again replaces it — still one row', r.ok && rows().length === 1 && r.plan.q['1'].b === 'Skills Training|Culinary');
r = await call('jobPlanGet', ['dan', '1234', Y]);
ok('it reads back', r.ok && r.plan.submitted && r.plan.why === 'Happy to help in the kitchen too.');
r = await call('jobPlanSave', ['eve', '1234', Y, draft, false]);
ok('someone else starts theirs', r.ok && rows().length === 2);

console.log('=== the boot ===');
let b = await call('getMyBoot', ['dan', '1234']);
ok('the boot says mine is handed in', b.jobPlan && b.jobPlan.year === Y && b.jobPlan.submitted === true && b.jobPlan.leads === false, JSON.stringify(b.jobPlan));
b = await call('getMyBoot', ['matt', '1234']);
ok('… and not started for someone else', b.jobPlan && b.jobPlan.started === false && b.jobPlan.submitted === false);
b = await call('getMyBoot', ['dee', '1234']);
ok('Campus Leadership lead the plans', b.jobPlan && b.jobPlan.leads === true);
ok('the boot carries no one else’s plan', !JSON.stringify(b).includes('coffee cart'));

console.log('=== everyone’s plans ===');
r = await call('jobPlansAll', ['matt', '1234', 'siemreap', Y]);
ok('a teammate can’t see everyone’s', !r.ok && r.err === 'not_authorized');
r = await call('jobPlansAll', ['mona', '1234', 'siemreap', Y]);
ok('… nor a mentor', !r.ok && r.err === 'not_authorized');
r = await call('jobPlansAll', ['app', '1234', 'siemreap', Y]);
ok('… nor an applicant', !r.ok);
r = await call('jobPlansAll', ['dee', '1234', 'siemreap', Y]);
ok('a department director on the campus can', r.ok && r.campus === 'siemreap' && r.plans.length === 2, JSON.stringify(r).slice(0, 200));
ok('everyone active on the campus is listed, not the archived or applicants', r.people.indexOf('st_mate') > -1 && r.people.indexOf('st_gone') === -1 && r.people.indexOf('st_app') === -1);
ok('… and no one from the other campus', r.people.indexOf('st_cdp') === -1);
r = await call('jobPlansAll', ['dee', '1234', 'poipet', Y]);
ok('Campus Leadership only ever get their own campus', r.ok && r.campus === 'siemreap');
r = await call('jobPlansAll', ['hana', '1234', 'siemreap', Y]);
ok('HR can', r.ok && r.plans.length === 2);
r = await call('jobPlansAll', ['ada', '1234', 'siemreap', Y]);
ok('an admin from the other campus can pick this one', r.ok && r.campus === 'siemreap' && r.plans.length === 2);
r = await call('jobPlansAll', ['pol', '1234', 'siemreap', Y]);
ok('the other campus’s Campus Director sees their own campus, not this one', r.ok && r.campus === 'poipet' && r.plans.length === 0);

console.log('=== who fits: what leaders get, and what leaders have seen ===');
r = await call('jobPlansAll', ['dee', '1234', 'siemreap', Y]);
const mf = r.fit && r.fit.st_mate;
ok('leaders get a shared Top 10 strengths (by score), all five gifts and energy', mf && mf.gs.length === 10 && mf.gs.slice(0, 5).join() === 'welcomer,hardworker,careful,dependable,mentor' && mf.gs[5] === 'orderly' && mf.ap.join() === 's,e,t,a,p' && mf.we.top.join() === 'help,finish' && mf.we.low.join() === 'rally,dream' && mf.type === 'ESFJ', JSON.stringify(mf));
ok('… never answers or scores', !JSON.stringify(r.fit).includes('"answers"') && !JSON.stringify(r.fit).includes('"scores"'));
ok('… nothing of a test someone keeps to themselves', !r.fit.st_eve);
r = await call('jobSeenSave', ['matt', '1234', 'st_dan', 'Community Service|Cafe', 'proven']);
ok('a teammate can’t mark what they’ve seen', !r.ok && r.err === 'not_authorized');
r = await call('jobSeenSave', ['dan', '1234', 'st_dan', 'Community Service|Cafe', 'proven']);
ok('… nor mark themselves', !r.ok);
r = await call('jobSeenSave', ['dee', '1234', 'st_dan', 'Community Service|Cafe', 'great']);
ok('only proven or growing', !r.ok && r.err === 'bad_value');
r = await call('jobSeenSave', ['dee', '1234', 'st_dan', 'not a role', 'proven']);
ok('… for a real role key', !r.ok && r.err === 'bad_role');
r = await call('jobSeenSave', ['dee', '1234', 'st_cdp', 'Community Service|Cafe', 'proven']);
ok('Campus Leadership only mark people on their own campus', !r.ok && r.err === 'not_authorized');
r = await call('jobSeenSave', ['dee', '1234', 'st_dan', 'Community Service|Cafe', 'proven']);
ok('a director marks Dan proven at the Cafe', r.ok && r.seen['Community Service|Cafe'].v === 'proven' && r.seen['Community Service|Cafe'].byName === 'Dee Serve');
r = await call('jobSeenSave', ['ada', '1234', 'st_dan', 'Campus Leadership|Campus Director#national', 'growing']);
ok('an admin marks anyone, a Campus Director seat too', r.ok && Object.keys(r.seen).length === 2);
r = await call('jobPlansAll', ['hana', '1234', 'siemreap', Y]);
ok('leaders read the marks with everyone’s plans', r.ok && r.seen.st_dan && r.seen.st_dan['Community Service|Cafe'].v === 'proven' && !JSON.stringify(r.seen).includes('"by":'));
r = await call('jobSeenSave', ['dee', '1234', 'st_dan', 'Community Service|Cafe', '']);
ok('a mark can be taken off', r.ok && !r.seen['Community Service|Cafe'] && r.seen['Campus Leadership|Campus Director#national']);
b = await call('getMyBoot', ['dan', '1234']);
r = await call('jobPlanGet', ['dan', '1234', Y]);
ok('the person is never sent what leaders marked', !JSON.stringify(b).includes('Campus Director#national') && !JSON.stringify(r).includes('growing'));

console.log('=== nothing elsewhere ===');
r = await call('teamRoster', ['matt', '1234']);
ok('the roster carries no plans', r && !JSON.stringify(r).includes('coffee cart') && !JSON.stringify(r).includes('Campus Director#national'));
r = await call('staffProfile', ['matt', '1234', 'st_dan']);
ok('nor a profile', !JSON.stringify(r).includes('coffee cart'));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
