/* Tests (Nov 2026): the fivefold gifts (APEST) and the couple check-up — api.js saveMyApest, mc*.
   APEST: scored on the server from the answers alone, its statement list the same length and order as
   the page's; a teammate sees the top two only while shared. Couple check-up: only the two partners
   and their counsellor ever see it; nothing of the other partner's answers before both are in. Made-up names. */
import { tmpDir } from './env.mjs';
import { REPO } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('tests-apest-mc');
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
const P = (o) => ({ campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', active: true, ...o, pinSalt: o.id, pinHash: mkHash('1234', o.id) });
await blobs.getStore({ name: 'gp-data' }).setJSON('staff', [
  P({ id: 's_dara', name: 'Dara Sok', username: 'dara' }), P({ id: 's_lina', name: 'Lina Chan', username: 'lina' }),
  P({ id: 's_tom', name: 'Tom Reed', username: 'tom' }), P({ id: 's_eve', name: 'Eve Park', username: 'eve', isAdmin: true }),
  P({ id: 's_old', name: 'Old Hand', username: 'old', active: false })
]);
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

/* ---- the statements: the page's list and the server's agree ---- */
const src = fs.readFileSync(REPO + '/public/teams/17-tests.js', 'utf8'), apiSrc = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
const pageGifts = [...src.slice(src.indexOf('var APEST_QS=['), src.indexOf('var APEST_SCALE')).matchAll(/\n  \['([apest])',\{en:/g)].map((m) => m[1]);
const srvGifts = JSON.parse(apiSrc.match(/const APEST_ITEMS = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
ok('APEST: the page and the server list the same 30 statements, gift for gift', pageGifts.length === 30 && pageGifts.join() === srvGifts.join(), pageGifts.length);
ok('APEST: six statements for each of the five gifts', ['a', 'p', 'e', 's', 't'].every((g) => srvGifts.filter((x) => x === g).length === 6));
const mcPage = [...src.slice(src.indexOf('var MC_QS=['), src.indexOf('var MC_SCALE')).matchAll(/\n  \['(\w+)',\{en:/g)].map((m) => m[1]);
ok('couple check-up: the page has the 40 statements the server asks for, four in each of ten areas', mcPage.length === Number(apiSrc.match(/const MC_N = (\d+)/)[1]) && new Set(mcPage).size === 10 && [...new Set(mcPage)].every((a) => mcPage.filter((x) => x === a).length === 4));
const kmOf = (block) => [...block.matchAll(/km:'([^']*)'/g)].map((m) => m[1]);
const khmer = (x) => { const l = x.replace(/[\s\d\p{P}\p{S}]/gu, ''); return l && (l.match(/[ក-៿]/g) || []).length / l.length > 0.6; };
ok('every statement, gift and area has its Khmer', kmOf(src.slice(src.indexOf('var APEST_GIFTS'), src.indexOf('function mcArea_'))).every(khmer) && (src.match(/\{en:/g) || []).length === (src.match(/\bkm:'/g) || []).length);

/* ---- APEST: scored on the server ---- */
const all = (v) => Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['q' + i, typeof v === 'function' ? v(i) : v]));
let r = await call('saveMyApest', ['dara', '1234', { answers: { q0: 5 } }]);
ok('half a test is refused', !r.ok && r.err === 'incomplete');
r = await call('saveMyApest', ['dara', '1234', { answers: all(9) }]);
ok('an answer out of 1–5 is refused', !r.ok && r.err === 'incomplete');
r = await call('saveMyApest', ['dara', '1234', { answers: all((i) => srvGifts[i] === 's' ? 5 : srvGifts[i] === 't' ? 4 : 1), top: ['a', 'p'] }]);
ok('the server works out the gifts — a "top" sent by the page is ignored', r.ok && r.apest.top[0] === 's' && r.apest.top[1] === 't' && r.apest.scores.s === 100 && r.apest.scores.a === 0, r.apest && r.apest.top.join());
ok('… and the roster carries the top two while shared', r.staff.apest && r.staff.apest.join() === 's,t');
let p = await call('staffProfile', ['lina', '1234', 's_dara']);
ok('a teammate sees the top two, never the answers or scores', p.ok && p.apest.join() === 's,t' && !JSON.stringify(p).includes('"answers"'));
let pub = await call('teamRoster', []);
ok('the public roster carries none of it', !JSON.stringify(pub).includes('apest'));
r = await call('saveMyApest', ['dara', '1234', { share: false }]);
p = await call('staffProfile', ['lina', '1234', 's_dara']);
ok('sharing off: a teammate sees nothing', r.ok && !p.apest && r.apest.share === false);
let boot = await call('getMyBoot', ['dara', '1234']);
ok('the owner still has it all on their own boot', boot.profile && boot.profile.apest && boot.profile.apest.top[0] === 's' && Object.keys(boot.profile.apest.answers).length === 30);

/* ---- Energy at work: scored on the server, shared like the gifts ---- */
const pageWE = [...src.slice(src.indexOf('var WE_QS=['), src.indexOf('var WE_DRAFT')).matchAll(/\n  \['([a-z]+)',\{en:/g)].map((m) => m[1]);
const srvWE = JSON.parse(apiSrc.match(/const WE_ITEMS = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
ok('Energy at work: the page and the server list the same 30 statements, kind for kind', pageWE.length === 30 && pageWE.join() === srvWE.join(), pageWE.length);
ok('… five statements for each of the six kinds, never two of a kind in a row', ['dream', 'plan', 'weigh', 'rally', 'help', 'finish'].every((k) => srvWE.filter((x) => x === k).length === 5) && srvWE.every((k, i) => i === 0 || srvWE[i - 1] !== k));
ok('… every statement and kind has its Khmer', kmOf(src.slice(src.indexOf('var WE_KINDS'), src.indexOf('var WE_DRAFT'))).every(khmer));
ok('… our own words: nothing from Working Genius', !/wonder|invention|discernment|galvaniz|enablement|tenacity|widget/i.test(src.slice(src.indexOf('var WE_KINDS'), src.indexOf('var WE_DRAFT'))));
r = await call('saveMyWEnergy', ['dara', '1234', { answers: { q0: 5 } }]);
ok('half the test is refused', !r.ok && r.err === 'incomplete');
r = await call('saveMyWEnergy', ['dara', '1234', { answers: all((i) => srvWE[i] === 'help' ? 5 : srvWE[i] === 'finish' ? 4 : srvWE[i] === 'dream' ? 1 : srvWE[i] === 'rally' ? 2 : 3), top: ['dream'] }]);
ok('the server works out the order — what the page sends is ignored', r.ok && r.wenergy.top.join() === 'help,finish,plan,weigh,rally,dream' && r.wenergy.scores.help === 100 && r.wenergy.scores.dream === 0, r.wenergy && r.wenergy.top.join());
ok('… the roster carries what gives energy and what drains, while shared', r.staff.wenergy && r.staff.wenergy.top.join() === 'help,finish' && r.staff.wenergy.low.join() === 'rally,dream');
p = await call('staffProfile', ['lina', '1234', 's_dara']);
ok('a teammate sees those, never the answers or scores', p.ok && p.wenergy && p.wenergy.top.join() === 'help,finish' && !p.wenergy.scores && !p.wenergy.answers);
pub = await call('teamRoster', []);
ok('the public roster carries none of it', !JSON.stringify(pub).includes('wenergy'));
r = await call('saveMyWEnergy', ['dara', '1234', { share: false }]);
p = await call('staffProfile', ['lina', '1234', 's_dara']);
ok('sharing off: a teammate sees nothing', r.ok && !p.wenergy && r.wenergy.share === false);
boot = await call('getMyBoot', ['dara', '1234']);
ok('the owner has it all on their own boot', boot.profile && boot.profile.wenergy && boot.profile.wenergy.top[0] === 'help' && Object.keys(boot.profile.wenergy.answers).length === 30);
r = await call('saveMyWEnergy', ['nobody', '1234', { answers: all(3) }]);
ok('no sign-in, nothing', !r.ok);

/* ---- Enneagram: nine types, scored on the server, the type and wing shared ---- */
{ const pageEn = [...src.slice(src.indexOf('var ENNEA_QS=['), src.indexOf('var ENNEA_DRAFT')).matchAll(/\n  \[(\d),\{en:/g)].map((m) => Number(m[1]));
  const srvEn = JSON.parse(apiSrc.match(/const ENNEA_ITEMS = (\[[^\]]+\])/)[1]);
  ok('Enneagram: 45 statements, five a type, in the order the server scores them', pageEn.length === 45 && pageEn.join() === srvEn.join() && [1, 2, 3, 4, 5, 6, 7, 8, 9].every((k) => srvEn.filter((x) => x === k).length === 5));
  ok('… never two of a type in a row', srvEn.every((k, i) => i === 0 || srvEn[i - 1] !== k));
  const blk = src.slice(src.indexOf('var ENNEA_TYPES'), src.indexOf('var ENNEA_DRAFT'));
  ok('… every statement and type has its Khmer', kmOf(blk).length === 45 + 9 * 6 && kmOf(blk).every(khmer));
  ok('… our own names: none of the published type names', !/reformer|helper|achiever|individualist|investigator|loyalist|enthusiast|challenger|peacemaker|perfectionist|performer|romantic|observer|epicure|mediator/i.test(blk));
  const all45 = (f) => Object.fromEntries(srvEn.map((k, i) => ['q' + i, f(k)]));
  r = await call('saveMyEnnea', ['dara', '1234', { answers: { q0: 5 } }]);
  ok('half a test is refused', !r.ok && r.err === 'incomplete');
  r = await call('saveMyEnnea', ['dara', '1234', { answers: all45((k) => k === 2 ? 5 : k === 3 ? 4 : k === 1 ? 2 : k === 7 ? 1 : 3), type: 8, wing: 9, top: [8] }]);
  ok('the server works out the type and wing — what the page sends is ignored', r.ok && r.ennea.type === 2 && r.ennea.wing === 3 && r.ennea.top[0] === 2 && r.ennea.top[8] === 7 && r.ennea.scores[2] === 100 && r.ennea.scores[7] === 0, JSON.stringify(r.ennea && { t: r.ennea.type, w: r.ennea.wing, top: r.ennea.top }));
  ok('… the roster carries the type and wing only', r.staff.ennea && JSON.stringify(r.staff.ennea) === '{"type":2,"wing":3}');
  let p9 = await call('staffProfile', ['lina', '1234', 's_dara']);
  ok('a teammate sees the type and wing, never the answers or scores', p9.ok && p9.ennea && p9.ennea.type === 2 && !p9.ennea.scores && !p9.ennea.answers && !p9.ennea.top);
  ok('the public roster carries none of it', !JSON.stringify(await call('teamRoster', [])).includes('ennea'));
  r = await call('saveMyEnnea', ['dara', '1234', { answers: all45((k) => k === 9 ? 5 : 3) }]);
  ok('9 and 1 are neighbours; equal neighbours give no wing', r.ok && r.ennea.type === 9 && r.ennea.wing === 0);
  r = await call('saveMyEnnea', ['dara', '1234', { share: false }]);
  p9 = await call('staffProfile', ['lina', '1234', 's_dara']);
  ok('sharing off: a teammate sees nothing', r.ok && !p9.ennea && r.ennea.share === false && !r.staff.ennea);
  const b9 = await call('getMyBoot', ['dara', '1234']);
  ok('the owner has it all on their own boot', b9.profile && b9.profile.ennea && b9.profile.ennea.type === 9 && Object.keys(b9.profile.ennea.answers).length === 45);
  r = await call('saveMyEnnea', ['nobody', '1234', { answers: all45(() => 3) }]);
  ok('a stranger is refused', !r.ok); }

/* ---- the couple check-up: private to the two and their counsellor ---- */
const mcA = Object.fromEntries(Array.from({ length: 50 }, (_, i) => ['q' + i, 4]));
const mcB = Object.fromEntries(Array.from({ length: 50 }, (_, i) => ['q' + i, i < 4 ? 1 : 5]));
const mcOld = Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['q' + i, 4]));
{ const n2 = Number(apiSrc.match(/const MC_N2 = (\d+)/)[1]);
  const rev = src.slice(src.indexOf('var MC_REV={'), src.indexOf('var MC_QS2='));
  const keep = src.slice(src.indexOf('var MC_KEEP={'), src.indexOf('var MC_REV={'));
  ok('couple check-up, version 2: three good statements and two hard ones in each of the ten areas — the fifty the server asks for',
    n2 === 50 && (rev.match(/\{en:'/g) || []).length === 20 && (rev.match(/km:'[^']*[ក-៿]/g) || []).length === 20 && (keep.match(/\[\d,\d,\d\]/g) || []).length === 10); }
/* ---- the couple check-up by season, and the love languages ---- */
{ const cp = fs.readFileSync(REPO + '/public/teams/98-couple.js', 'utf8');
  const M = new Function('lx_', 't', 'esc', cp + ';return { MC_SEASON, mcSeasonQs_, LL_PAIRS };')((x) => x.en, (x) => x, (x) => x);
  const srvSt = JSON.parse(apiSrc.match(/const MC_STAGES = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
  const sets = srvSt.map((st) => M.mcSeasonQs_({ stage: st }));
  ok('by season: dating, engaged and married each have fifty of their own, three good and two hard in each of ten areas', sets.length === 3 && sets.every((q, i) => q.length === 50 && q.filter((x) => x[2]).length === 20 && new Set(q.map((x) => x[0])).size === 10 && M.MC_SEASON[srvSt[i]].areas.every((a) => a[4].length === 5)));
  ok('… no statement is asked in two seasons', new Set(sets.flat().map((q) => q[1].en)).size === 150);
  ok('… every one has its Khmer', kmOf(cp).every(khmer) && (cp.match(/\{en:/g) || []).length === (cp.match(/\bkm:'/g) || []).length, kmOf(cp).filter((x) => !khmer(x)).join(' / '));
  const each = {}; M.LL_PAIRS.forEach((p) => { const k = [...p].sort().join(''); each[k] = (each[k] || 0) + 1; });
  ok('love languages: the page and the server have the same twenty pairs, each way against each other twice', apiSrc.match(/const LOVE_PAIRS = '([^']+)'/)[1] === M.LL_PAIRS.join(' ') && Object.keys(each).length === 10 && Object.values(each).every((n) => n === 2));
  r = await call('saveMyLove', ['dara', '1234', { answers: { q0: 0 } }]);
  ok('… all twenty are needed', !r.ok && r.err === 'incomplete');
  const pick = (w) => Object.fromEntries(M.LL_PAIRS.map((p, i) => ['q' + i, p[1] === w ? 1 : 0]));
  r = await call('saveMyLove', ['dara', '1234', { answers: pick('h') }]);
  ok('… scored on the server', r.ok && r.love.top[0] === 'h' && r.love.scores.h === 100, JSON.stringify(r));
  await call('saveMyLove', ['lina', '1234', { answers: pick('w') }]);
  r = JSON.stringify([await call('teamRoster', ['tom', '1234']), await call('staffProfile', ['tom', '1234', 's_dara'])]);
  ok('… and nobody else on the team is sent it', r.length > 200 && !/"love"/.test(r));
  r = await call('mcStart', ['dara', '1234', { partnerId: 's_lina', stage: 'dating', v: 3 }]);
  const i3 = r.id, a3 = Object.fromEntries(Array.from({ length: 50 }, (_, i) => ['q' + i, 3]));
  ok('a check-up started now is for its season (version 3)', r.ok && r.list[0].v === 3 && r.list[0].stage === 'dating' && !r.list[0].love);
  r = await call('mcAnswer', ['dara', '1234', i3, a3]);
  ok('… one answer in: no love language is shown yet', r.ok && !JSON.stringify(r).includes('"love"'));
  r = await call('mcAnswer', ['lina', '1234', i3, a3]);
  ok('… both in: each one’s love language is there', r.ok && r.list[0].love.a.top[0] === 'h' && r.list[0].love.b.top[0] === 'w');
  /* with "one couple, one check-up": the seasons are never mixed */
  const gs = blobs.getStore({ name: 'gp-data' }), one = (id, by, st, x) => Object.assign({ id, v: 3, a: by, b: by === 's_dara' ? 's_lina' : 's_dara', counselor: '', stage: st, created: '2026-12-2' + id.slice(-1) + 'T00:00:00.000Z', by, answers: { [by]: { answers: a3, at: '2026-12-2' + id.slice(-1) + 'T01:00:00.000Z' } } }, x || {});
  await gs.setJSON('mcheck', [one('mc_1', 's_dara', 'dating'), one('mc_2', 's_lina', 'engaged')]);
  r = await call('mcList', ['dara', '1234']); ok('two of different seasons are not joined: the answers belong to different questions', r.list.length === 2 && !r.list.some((x) => x.both));
  await gs.setJSON('mcheck', [one('mc_1', 's_dara', 'dating'), one('mc_2', 's_lina', 'dating')]);
  r = await call('mcList', ['dara', '1234']); ok('… two of the same season are', r.list.length === 1 && r.list[0].both);
  await gs.setJSON('mcheck', [one('mc_1', 's_dara', 'dating')]);
  r = await call('mcStart', ['lina', '1234', { partnerId: 's_dara', stage: 'engaged', v: 3 }]); ok('… her partner already answered another season: that one opens', r.had && r.id === 'mc_1' && r.list[0].stage === 'dating');
  r = await call('mcStart', ['dara', '1234', { partnerId: 's_lina', stage: 'engaged', v: 3 }]); ok('… moved on to a new season, he can start its own', r.ok && !r.had && r.list.length === 2);
  await gs.setJSON('mcheck', [one('mc_1', 's_dara', 'married', { v: 2 })]);
  r = await call('mcStart', ['dara', '1234', { partnerId: 's_lina', stage: 'married', v: 3 }]); ok('… an unfinished one with the old questions doesn’t keep them from the new ones', r.ok && !r.had && r.list.some((x) => x.v === 3));
  await gs.setJSON('mcheck', [one('mc_1', 's_dara', 'engaged', { v: 2, answers: {} })]);
  r = await call('mcStart', ['lina', '1234', { partnerId: 's_dara', stage: 'married', v: 3 }]); ok('… and one nobody had answered becomes the season’s own', r.had && r.list.length === 1 && r.list[0].v === 3 && r.list[0].stage === 'married');
  await gs.setJSON('mcheck', []); }
r = await call('mcStart', ['dara', '1234', { partnerId: 's_dara' }]);
ok('you can’t be your own partner', !r.ok && r.err === 'bad_partner');
r = await call('mcStart', ['dara', '1234', { partnerId: 's_old' }]);
ok('nor pick someone no longer active', !r.ok && r.err === 'bad_partner');
r = await call('mcStart', ['dara', '1234', { partnerId: 's_lina', counselorId: 's_lina' }]);
ok('the counsellor can’t be one of the couple', !r.ok && r.err === 'bad_counselor');
r = await call('mcStart', ['dara', '1234', { partnerId: 's_lina', counselorId: 's_tom', stage: 'engaged' }]);
const id = r.id;
ok('Dara starts one with Lina, Tom as counsellor', r.ok && id && r.list.length === 1 && r.list[0].b.id === 's_lina' && r.list[0].counselor.id === 's_tom');
r = await call('mcAnswer', ['dara', '1234', id, { q0: 4 }]);
ok('half the statements is refused', !r.ok && r.err === 'incomplete');
ok('a page from before still gets version 2', r && (await blobs.getStore({ name: 'gp-data' }).get('mcheck'))[0].v === 2 && (await call('mcList', ['dara', '1234'])).list[0].v === 2);
r = await call('mcAnswer', ['dara', '1234', id, mcOld]);
ok('… and wants all fifty: the old forty are not enough', !r.ok && r.err === 'incomplete');
r = await call('mcAnswer', ['dara', '1234', id, mcA]);
ok('Dara answers: sees her own answers, no results yet', r.ok && r.list[0].doneA && !r.list[0].both && r.list[0].mine.q0 === 4 && r.list[0].answers === null);
let l = await call('mcList', ['lina', '1234']);
ok('Lina sees it is waiting for her — and nothing of Dara’s answers', l.ok && l.list.length === 1 && l.list[0].doneA && !l.list[0].mine && !l.list[0].answers && !JSON.stringify(l).includes('"q0"'));
let tl = await call('mcList', ['tom', '1234']);
ok('Tom, the counsellor, sees who has answered and nothing else', tl.ok && tl.list[0].role === 'counselor' && tl.list[0].doneA && !tl.list[0].mine && !tl.list[0].answers);
let el = await call('mcList', ['eve', '1234']);
ok('an admin who is not in it sees nothing at all', el.ok && el.list.length === 0);
r = await call('mcAnswer', ['tom', '1234', id, mcA]);
ok('the counsellor can’t answer for them', !r.ok && r.err === 'not_found');
r = await call('mcAnswer', ['lina', '1234', id, mcB]);
ok('Lina answers: now both see both sets of answers', r.ok && r.list[0].both && r.list[0].answers.a.q0 === 4 && r.list[0].answers.b.q0 === 1);
tl = await call('mcList', ['tom', '1234']);
ok('… and so does their counsellor', tl.list[0].both && tl.list[0].answers.b.q5 === 5);
r = await call('mcSetCounselor', ['tom', '1234', id, 's_eve']);
ok('only the couple choose the counsellor', !r.ok);
r = await call('mcSetCounselor', ['lina', '1234', id, '']);
tl = await call('mcList', ['tom', '1234']);
ok('taking the counsellor off: they see it no more', r.ok && tl.list.length === 0);
r = await call('mcDelete', ['eve', '1234', id]);
ok('an outsider can’t delete it', !r.ok);
r = await call('mcDelete', ['dara', '1234', id]);
ok('either partner can delete it, answers and all', r.ok && r.list.length === 0 && (await blobs.getStore({ name: 'gp-data' }).get('mcheck')).length === 0);
{ /* one started before version 2 keeps its forty */
  const gs = blobs.getStore({ name: 'gp-data' });
  await gs.setJSON('mcheck', [{ id: 'mc_old', a: 's_dara', b: 's_lina', counselor: '', stage: 'married', created: '2026-11-01T00:00:00.000Z', by: 's_dara', answers: {} }]);
  r = await call('mcAnswer', ['dara', '1234', 'mc_old', mcOld]);
  ok('a check-up started before keeps its forty statements', r.ok && r.list[0].v === 1 && r.list[0].doneA, JSON.stringify(r).slice(0, 200));
  await gs.setJSON('mcheck', []); }
{ /* each tapped Start and answered their own (30 Dec 2026) */
  const gs = blobs.getStore({ name: 'gp-data' }), row = (id, a, b, who, ans, x) => Object.assign({ id, v: 2, a, b, counselor: '', stage: 'married', created: '2026-12-2' + id.slice(-1) + 'T00:00:00.000Z', by: a, answers: who ? { [who]: { answers: ans, at: '2026-12-2' + id.slice(-1) + 'T01:00:00.000Z' } } : {} }, x || {});
  await gs.setJSON('mcheck', [row('mc_1', 's_dara', 's_lina', 's_dara', mcA, { counselor: 's_tom' }), row('mc_2', 's_lina', 's_dara', 's_lina', mcB)]);
  r = await call('mcList', ['dara', '1234']); ok('two they each started, each half answered: one now, finished, both sets of answers in it', r.list.length === 1 && r.list[0].both && r.list[0].answers.a.q0 === 4 && r.list[0].answers.b.q0 === 1 && (await gs.get('mcheck')).length === 1, JSON.stringify(r).slice(0, 200));
  l = await call('mcList', ['lina', '1234']); ok('… the same for the other', l.list.length === 1 && l.list[0].both && l.list[0].id === r.list[0].id);
  tl = await call('mcList', ['tom', '1234']); ok('… a counsellor only one of them chose does not see it until the other agrees', tl.list.length === 0); await call('mcSetCounselor', ['lina', '1234', 'mc_1', 's_tom']); ok('… and does once she picks him too', (await call('mcList', ['tom', '1234'])).list.length === 1);
  await gs.setJSON('mcheck', [row('mc_1', 's_dara', 's_lina', 's_dara', mcA), row('mc_2', 's_lina', 's_dara')]);
  l = await call('mcAnswer', ['lina', '1234', 'mc_2', mcB]); ok('answering the one she had open finishes it for both', l.ok && l.list.length === 1 && l.list[0].both);
  await gs.setJSON('mcheck', [row('mc_1', 's_dara', 's_lina', 's_dara', mcA)]);
  l = await call('mcStart', ['lina', '1234', { partnerId: 's_dara' }]); ok('starting one your partner already started opens theirs, and shows nothing of his answers', l.ok && l.had && l.id === 'mc_1' && l.list.length === 1 && !JSON.stringify(l).includes('"q0"'));
  await gs.setJSON('mcheck', [row('mc_1', 's_dara', 's_lina', 's_dara', mcA), row('mc_2', 's_lina', 's_dara', 's_lina', mcB, { answers: { s_lina: { answers: mcB, at: '2026-12-22T01:00:00.000Z' }, s_dara: { answers: mcA, at: '2026-12-22T02:00:00.000Z' } } })]);
  r = await call('mcList', ['dara', '1234']); ok('an unfinished one left behind by a finished one is out of the way, not deleted', r.list.length === 1 && r.list[0].both && (await gs.get('mcheck')).length === 2);
  l = await call('mcStart', ['lina', '1234', { partnerId: 's_dara' }]); ok('… and they can still start again later', l.ok && !l.had && l.list.length === 2);
  await gs.setJSON('mcheck', [row('mc_1', 's_dara', 's_lina', 's_dara', mcA), row('mc_2', 's_tom', 's_dara', 's_tom', mcB)]);
  r = await call('mcList', ['dara', '1234']); ok('never two different couples', r.list.length === 2 && !r.list.some((x) => x.both)); await gs.setJSON('mcheck', []); }
for (const p of ['s_lina', 's_tom', 's_eve']) await call('mcStart', ['dara', '1234', { partnerId: p }]);
{ const gs = blobs.getStore({ name: 'gp-data' }), st = await gs.get('staff'); st.push(Object.assign({}, st.find((x) => x.id === 's_tom'), { id: 's_four', username: 'four', email: 'four@e.com', name: 'Four' })); await gs.setJSON('staff', st); }
r = await call('mcStart', ['dara', '1234', { partnerId: 's_four' }]);
ok('no more than three waiting to be finished', !r.ok && r.err === 'too_many');
r = await call('mcList', ['nobody', '1234']);
ok('no sign-in, nothing', !r.ok);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
