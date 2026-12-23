/* Church Partnerships on the server (api.js "Church Partnerships"): the churches (one on the base's list is linked, never copied), who is due a
   visit, a visit planned as a GP Task and then written down, what they asked for and asking Outreach Teams, who may see a phone number, and the
   Scorecard. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-16T10:00:00+07:00');   // a Wednesday, week 51
import fs from 'node:fs';
import crypto from 'node:crypto';
const TMP = tmpDir('church-partners');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + pin, 'utf8').digest('hex'), KEY = 'Leadership Development|Church Partnerships';
const W = (s) => ({ active: true, campus: 'siemreap', dept: 'Leadership Development', ministry: 'Church Partnerships', username: s.id, ...s, pinSalt: s.id, pinHash: H('1234', s.id) });
mem.staff = [W({ id: 'cho', name: 'Cho Vann', leads: [KEY] }), W({ id: 'dee', name: 'Dee Som' }), W({ id: 'second', name: 'Sam Second', dept: 'Youth Education', ministry: 'Sports', ministries: [KEY] }),
  W({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' }), W({ id: 'ott', name: 'Ott Reach', dept: 'Community Service', ministry: 'Outreach Teams' }),
  W({ id: 'dir', name: 'Dir Lead', dept: 'Campus Leadership', ministry: 'Leadership Development' }), W({ id: 'lea', name: 'Lea Lead', dept: 'Campus Leadership', ministry: 'Community Service' }),
  W({ id: 'fin', name: 'Fin Book', dept: 'Skills Training', ministry: 'Finances', leads: ['Skills Training|Finances'] }), W({ id: 'adm', name: 'Ada Min', dept: 'Community Service', ministry: 'Cafe', isAdmin: true }), W({ id: 'poi', name: 'Poi Pet', campus: 'poipet' })];
mem['churches:siemreap'] = { list: [{ id: 'chA', name: 'River Church', place: 'By the river', map: 'https://maps.example.com/r', times: 'Sunday 8:00', lang: 'km', contact: 'Pastor R · 000 111 222', people: ['cal'] }, { id: 'chB', name: 'Hill Church', place: 'On the hill' }, { id: 'chC', name: 'Lake Church' }] };
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const raw = async (fn, ...a) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args: a }), headers: new Map() }, {})).text());
const get = (u) => raw('cptGet', u, '1234'), save = (u, op, x) => raw('cptSave', u, '1234', op, x), T = '2026-12-16';
const plus = (n) => new Date(Date.parse(T + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const row = (m, w, c) => (mem.entries || []).find((r) => r.campus === (c || 'siemreap') && r.ministry === 'Church Partnerships' && r.metric === m && Number(r.week) === (w || 51)) || {};
const store = () => mem['churchp:siemreap'], task = (v) => mem.gpTasks.tasks.find((t) => t.cptVisit === v);

let d = await get('cho'); ok('nothing yet: the base’s churches are offered', d.ok && !d.churches.length && d.offer.length === 3 && d.can.write && d.can.contact); ok('opening the page writes nothing', !mem['churchp:siemreap'] && !mem.gpTasks);
d = await save('cho', 'link', { ids: ['chA', 'chB', 'nope'] }); const C = (n) => d.churches.find((c) => c.name === n);
ok('two become partners; the third is still offered', d.churches.length === 2 && d.offer.length === 1 && C('River Church').linked && C('River Church').place === 'By the river' && C('River Church').times === 'Sunday 8:00', d.churches);
ok('… linked, not copied: only the id and what to call it', store().churches[0].link === 'chA' && !store().churches[0].place && !store().churches[0].times && !JSON.stringify(store()).includes('000 111 222'));
mem['churches:siemreap'].list[0].name = 'River City Church'; mem['churches:siemreap'].list[0].place = 'New street'; d = await get('cho'); ok('the base renames it: so do we', C('River City Church') && C('River City Church').place === 'New street');
ok('the same one twice is refused', (await save('cho', 'link', { ids: ['chA'] })).err === 'not_found');
d = await save('dee', 'church', { name: 'Grace House', place: 'Mango village', map: 'javascript:alert(1)', times: 'Sunday 9:00', lang: 'km', kind: 'lead', every: 30, pastor: 'Pastor G', contact: '000 333 444', care: 'dee', size: 40, before: '2026-10-01', note: 'Small steps\nto the door' });
ok('one of our own added, whole', d.saved && C('Grace House').kind === 'lead' && C('Grace House').size === 40 && C('Grace House').careName === 'Dee Som' && C('Grace House').last === '2026-10-01' && C('Grace House').due === '2026-10-31' && !/javascript/.test(C('Grace House').map), C('Grace House'));
ok('the same name twice, no name, a day that isn’t one', (await save('cho', 'church', { name: ' grace house ' })).err === 'exists' && (await save('cho', 'church', { name: ' ' })).err === 'no_name' && (await save('cho', 'church', { name: 'X', before: '2027-01-01' })).err === 'bad_date');
d = await save('cho', 'church', { name: 'lake church', kind: 'friend' }); ok('typed, but on the base’s list: that one, linked', C('Lake Church') && C('Lake Church').linked && C('Lake Church').kind === 'friend' && d.offer.length === 0, d.churches.map((c) => c.name));
ok('never visited is due from the day it joined', C('Hill Church').due === T && !C('Hill Church').last);
const G = C('Grace House').id, HI = C('Hill Church').id, RI = C('River City Church').id, LA = C('Lake Church').id;

/* who sees what */
d = await get('lea'); ok('Campus Leadership reads', d.ok && !d.can.write && d.churches.length === 4 && d.offer.length === 0); ok('… and no phone number, ours or the list’s', !/000 333 444|000 111 222/.test(JSON.stringify(d)) && !('contact' in d.churches[0]));
ok('… and changes nothing', (await save('lea', 'need', { church: G, kind: 'bibles' })).err === 'not_authorized');
d = await get('dir'); ok('its department’s director writes and sees the number', d.can.write && C('Grace House').contact === '000 333 444' && C('River City Church').baseContact === 'Pastor R · 000 111 222'); ok('so do an admin and someone it is a second ministry for', /000 333 444/.test(JSON.stringify(await get('adm'))) && /000 333 444/.test(JSON.stringify(await get('second'))));
d = await get('fin'); ok('the Finances leader opens every ministry, but not a pastor’s phone', d.ok && !/000 333 444|000 111 222/.test(JSON.stringify(d)));
await save('fin', 'church', { id: G, name: 'Grace House', place: 'Mango village', times: 'Sunday 9:00', lang: 'km', kind: 'lead', every: 30, pastor: 'Pastor G', contact: '', care: 'dee', size: 40, before: '2026-10-01', note: '' }); ok('… and can’t wipe it unseen', store().churches.find((c) => c.id === G).contact === '000 333 444');
ok('other staff: nothing, reading or writing', (await get('cal')).err === 'not_authorized' && (await save('cal', 'link', { ids: ['chA'] })).err === 'not_authorized' && !(await raw('cptGet', 'cho', '9999')).ok);
d = await get('poi'); ok('the other base has its own', d.ok && d.churches.length === 0 && (await save('poi', 'need', { church: G, kind: 'bibles' })).err === 'no_church');

/* a visit planned */
ok('a visit needs a church, a day and someone who can go', (await save('cho', 'plan', { date: plus(3), who: ['cho'] })).err === 'no_church' && (await save('cho', 'plan', { church: G, date: '2026-02-31', who: ['cho'] })).err === 'bad_date' && (await save('cho', 'plan', { church: G, date: plus(3), who: ['poi', 'nobody'] })).err === 'no_who' && (await save('cho', 'plan', { church: G, date: plus(-5), who: ['cho'] })).err === 'bad_date');
d = await save('cho', 'plan', { church: G, date: plus(3), time: '09:00', who: ['cho', 'cal', 'poi'], what: ['preach', 'dance'], note: 'Bring songbooks', rid: 'abcdef123456' }); const v = d.planned[0];
ok('planned: who goes and what for', d.planned.length === 1 && v.whoNames.join() === 'Cho Vann,Cal Fay' && v.what.join() === 'preach');
ok('… is a task for each, with its day and time', task(v.id) && task(v.id).title === 'Visit Grace House' && task(v.id).assignees.join() === 'cho,cal' && task(v.id).due === plus(3) && task(v.id).time === '09:00' && /Mango village[\s\S]*Bring songbooks/.test(task(v.id).notes) && !/000 333/.test(task(v.id).notes), task(v.id));
{ const g = await raw('getGpTasks', 'cal', '1234'); ok('… which someone from another ministry sees in their own tasks (and so on their Calendar)', g.tasks.some((t) => t.title === 'Visit Grace House' && t.due === plus(3))); }
await save('cho', 'plan', { church: G, date: plus(3), time: '09:00', who: ['cho'], rid: 'abcdef123456' }); ok('the same form sent twice is one visit', store().visits.length === 1);
d = await save('cho', 'plan', { id: v.id, date: plus(4), time: '', who: ['dee'], what: [] }); ok('moved, someone else goes: the task follows', task(v.id).due === plus(4) && task(v.id).assignees.join() === 'dee' && !task(v.id).time && mem.gpTasks.tasks.filter((t) => t.cptVisit).length === 1);
/* … and how it went */
ok('not written down before its day', (await save('dee', 'done', { id: v.id, date: plus(4), who: ['dee'] })).err === 'bad_date');
d = await save('dee', 'done', { id: v.id, date: T, who: ['dee', 'cho'], what: ['preach', 'pray'], there: 55, salv: 2, bapt: 1, did: 'A full house', needs: [{ kind: 'bibles', text: 'twenty' }, { kind: 'team' }, { kind: 'other', text: ' ' }], next: plus(30) });
ok('done: the church’s size, last visit and next due follow', C('Grace House').size === 55 && C('Grace House').last === T && C('Grace House').lastWho.join() === 'Dee Som,Cho Vann' && C('Grace House').due === plus(30));
ok('… what they asked for is kept, an empty one isn’t', d.needs.length === 2 && d.needs[0].text === 'twenty'); ok('… its task is ticked, and the next visit is planned with a task', task(v.id).done && d.planned.length === 1 && d.planned[0].date === plus(30) && task(d.planned[0].id).due === plus(30));
ok('the year adds up', d.year.visits === 1 && d.year.churches === 1 && d.year.salv === 2);
d = await save('cho', 'done', { newName: 'New Dawn', date: plus(-9), who: ['cho'], there: 20, rid: 'zyxwvu987654' }); ok('a church not on our list joins as a new friend', C('New Dawn').kind === 'friend' && C('New Dawn').last === plus(-9) && !mem.gpTasks.tasks.some((t) => t.title === 'Visit New Dawn'));
d = await save('cho', 'done', { newName: 'HILL church', date: T, who: ['cho'], there: 30 }); ok('… but one we have is that one', d.churches.length === 5 && C('Hill Church').last === T);
/* the Scorecard */
ok('the Scorecard: supported and led apart, a friend in neither', row('Partner Churches Supported').value === 2 && row('Churches Being Led').value === 1, [row('Partner Churches Supported').value, row('Churches Being Led').value]);
ok('… how many worship there together; salvations and baptisms in the visit’s week', row('Combined Congregation Attendance').value === 85 && row('Salvations').value === 2 && row('Baptisms').value === 1, row('Combined Congregation Attendance').value);
mem.entries.push({ campus: 'siemreap', dept: 'Leadership Development', ministry: 'Church Partnerships', metric: 'Salvations', week: 50, year: 2026, value: 9, by: 'cho', updated: '2026-12-10T00:00:00Z' }); await save('cho', 'done', { church: RI, date: plus(-7), who: ['cho'], salv: 4 });
ok('a number someone typed stays', row('Salvations', 50).value === 9 && row('Salvations', 50).by === 'cho'); ok('no level before we had partners', row('Partner Churches Supported', 50).value === undefined);
{ pinNodeClock('2026-12-23T10:00:00+07:00'); const r = await api.runDtsSync(); ok('a new week has its levels by itself, not added up', r['cp:siemreap'] !== undefined && row('Partner Churches Supported', 52).value === 2 && row('Combined Congregation Attendance', 52).value === 85 && row('Salvations', 52).value === undefined, [row('Partner Churches Supported', 52), r]); pinNodeClock('2026-12-16T10:00:00+07:00'); }
/* what they asked for */
d = await get('cho'); const team = d.needs.find((n) => n.kind === 'team'), bib = d.needs.find((n) => n.kind === 'bibles');
d = await save('cho', 'needTeam', { id: team.id }); let nt = d.needs.find((n) => n.id === team.id); const ask = mem.gpTasks.tasks.find((t) => t.title === 'A team for Grace House');
ok('a team is asked of Outreach Teams, who say yes or no', nt.team === 'asked' && nt.st === 'doing' && ask && ask.status === 'request' && mem.gpTasks.lists.find((l) => l.id === ask.listId).ministry === 'Outreach Teams' && !/000 333/.test(JSON.stringify(ask)), nt);
await save('cho', 'needTeam', { id: team.id }); ok('asked once, however often it is tapped', mem.gpTasks.tasks.filter((t) => /^A team for/.test(t.title)).length === 1);
await raw('respondGpTask', 'ott', '1234', ask.id, true); d = await get('cho'); ok('their yes shows here', d.needs.find((n) => n.id === team.id).team === 'yes');
d = await save('dee', 'needSt', { id: bib.id, st: 'doing' }); ok('I’ll do it: whose it is', d.needs.find((n) => n.id === bib.id).whoName === 'Dee Som'); d = await save('dee', 'needSt', { id: bib.id, st: 'done' }); ok('done, on its day, counted', d.needs.find((n) => n.id === bib.id).doneOn === T && d.year.needs === 1);
ok('only the three states, only a real need', (await save('dee', 'needSt', { id: bib.id, st: 'maybe' })).err === 'bad_op' && (await save('dee', 'needSt', { id: 'x', st: 'done' })).err === 'not_found' && (await save('cho', 'need', { church: G, kind: 'other', text: '' })).err === 'no_name' && (await save('cho', '__proto__', {})).err === 'bad_op');
/* at rest */
const pl = d.planned[0].id; d = await save('cho', 'rest', { id: G, why: 'They moved' }); ok('at rest: nobody is sent, nothing is lost', C('Grace House').rest.why === 'They moved' && !C('Grace House').due && !d.planned.length && !task(pl) && d.done.some((x) => x.church === G)); ok('… and no longer counted', row('Churches Being Led').value === 0);
ok('a church with history is never deleted', (await save('cho', 'churchDel', { id: G })).err === 'in_use'); d = await save('cho', 'back', { id: G }); ok('and back again', !C('Grace House').rest && row('Churches Being Led').value === 1);
d = await save('cho', 'churchDel', { id: LA }); ok('one added by mistake goes, and is offered again', !C('Lake Church') && d.offer.length === 1);
mem['churches:siemreap'].list = mem['churches:siemreap'].list.filter((c) => c.id !== 'chB'); d = await get('cho'); ok('taken off the base’s list: it keeps its name here and can be edited', C('Hill Church') && !C('Hill Church').linked);
d = await save('cho', 'visitDel', { id: v.id }); ok('a visit written down by mistake goes, its numbers too', !d.done.some((x) => x.id === v.id) && row('Baptisms').value === undefined);
/* nowhere else */
{ const pub = JSON.stringify(await raw('getData', '')), bo = JSON.stringify(await raw('getMyBoot', 'cal', '1234')), ros = JSON.stringify(await raw('teamRoster')); ok('no church, pastor or need in the public figures, the roster or a boot', !/Grace House|Pastor G|000 333|They moved/.test(pub + ros) && !/Pastor G|000 333|They moved/.test(bo)); }
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
