/* Outreach Teams' Dashboard on the server (api.js "Outreach Teams' Dashboard", thGet): what each team still needs and from whom, when it is wanted, what
   waits on what, the visits to sort out, the numbers not in, who may ask, and what is never sent. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-11-18T10:00:00+07:00');   // a Wednesday; the year is long enough behind for the year's figures
import fs from 'node:fs';
const { seed, day } = await import('./teamhub-fixtures.mjs');
const TMP = tmpDir('team-hub');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; let w=0; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ if(!/^loginTry:/.test(k)) w++; mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem, __writes=()=>w;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js']) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_SEED_DATA = 'off';
const B = await import(TMP + '/node_modules/@netlify/blobs/index.js'), mem = B.__mem, api = await import(TMP + '/api.js');
const LEGAL = (await import(TMP + '/legal-docs-default.js')); const IDS = (LEGAL.LEGAL_DOCS_DEFAULT || LEGAL.default).map((d) => d.id);
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const raw = async (fn, ...a) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args: a }), headers: new Map() }, {})).text());
const get = (u) => raw('thGet', u, '1234'); let d; const T = (n) => d.teams.find((t) => t.name === n), I = (n, k) => T(n).items.find((i) => i.k === k) || {}, now = (n) => T(n).items.filter((i) => i.now).map((i) => i.k).sort().join();
seed(mem);

/* who, and that looking changes nothing */
const w0 = B.__writes(); d = await get('lea'); ok('its leader opens it; looking writes nothing', d.ok && B.__writes() === w0, d);
ok('here first, then the soonest, then no dates, then who just left', d.teams.map((t) => t.name).join('|') === 'Harbour Church|Riverside Youth|Hilltop Fellowship|Lakeview Friends|Seaside Team|Old Mill Team|Valley Team', d.teams.map((t) => t.name));
for (const u of ['caf', 'cho', 'eva']) ok(u + ': not Outreach Teams’ people, nothing', (await get(u)).err === 'not_authorized');
ok('an applicant, a wrong PIN: nothing', !(await get('pat')).ok && !(await raw('thGet', 'lea', '9999')).ok && !('teams' in (await get('pat'))));
d = await get('poi'); ok('the other base sees its own team only', d.ok && d.teams.map((t) => t.name).join() === 'Border Team' && !d.asks.length);
const open = async (u) => { const r = await get(u); return r.teams.filter((t) => t.open).map((t) => t.name).length + '/' + r.teams.filter((t) => t.cand).length; };
ok('who can open an application in the portal: its leader and an admin; a member not ticked and the director can’t', (await open('lea')) === '5/5' && (await open('adm')) === '5/5' && (await open('sok')) === '0/5' && (await open('dir')) === '0/5' && (await open('fin')) === '0/5');
mem.staff.find((s) => s.id === 'sok').portalStaff = true; ok('… a member an admin ticked can', (await open('sok')) === '5/5'); mem.staff.find((s) => s.id === 'sok').portalScope = ['student:dts']; ok('… but not one an admin set to the DTS only', (await open('sok')) === '0/5');
ok('SR Hospitality’s way in only for its people', (await get('hos')).hosp === true && (await get('lea')).hosp === false);
d = await get('lea'); const S = JSON.stringify(d); ok('no document, answer, email, phone or health answer is sent', !/SECRET|example\.org|000 111|Pat Leader|Ben Cole|Uma Fields|whatsapp/.test(S), S.match(/SECRET[^"]*|Pat Leader|Ben Cole/));

/* a team coming in six days */
ok('six days out: the papers, flights, beds and schedule are wanted now', now('Riverside Youth') === 'call2,flights,joined,photo,rooms,schedule,signed', now('Riverside Youth'));
ok('… passports are in; our letter waits for the rest, the e-visas wait for our letter', I('Riverside Youth', 'passports').done && I('Riverside Youth', 'invitation').wait === 'docs' && I('Riverside Youth', 'evisa').wait === 'invitation' && !I('Riverside Youth', 'evisa').now);
ok('… 8 of 14 beds is not all of them; 0 of 14 have signed; a schedule never published is a draft', !I('Riverside Youth', 'rooms').done && I('Riverside Youth', 'rooms').n === 8 && I('Riverside Youth', 'rooms').of === 14 && I('Riverside Youth', 'signed').n === 0 && I('Riverside Youth', 'signed').of === 14 && I('Riverside Youth', 'schedule').part === 'draft');
ok('… flights wanted 60 days before have passed by 54', I('Riverside Youth', 'flights').over === 54);
ok('… nobody sent the app link yet: that is ours to do', I('Riverside Youth', 'joined').part === 'link' && I('Riverside Youth', 'joined').who === 'us');
const riv = mem.candidates.find((c) => c.id === 'c_riv'); riv.portal.team.photo = 'x'; riv.portal.visa = { flightsConfirmed: true }; d = await get('lea'); ok('flights and names in: now our letter is the thing to do', I('Riverside Youth', 'invitation').now && !I('Riverside Youth', 'evisa').now);
riv.portal.team.invitation = 'x'; d = await get('lea'); ok('… the letter sent: the e-visas are theirs to send', I('Riverside Youth', 'evisa').now && I('Riverside Youth', 'evisa').who === 'team');
mem['hosp:siemreap'].bookings[1].count = 14; mem['outreach:siemreap'].scheds.t_riv.pub = { items: [], at: 'x' }; d = await get('lea'); ok('fourteen beds: done. Published but changed since: not yet', I('Riverside Youth', 'rooms').done && !I('Riverside Youth', 'schedule').done && I('Riverside Youth', 'schedule').part === 'changed');
/* further off */
ok('forty days out, nothing past the first call: the call, passports, flights, names, beds — not the later things', now('Hilltop Fellowship') === 'call1,flights,passports,photo,rooms', now('Hilltop Fellowship'));
ok('added by hand: four things of ours, none wanted 75 days before', T('Lakeview Friends').items.map((i) => i.k).join() === 'size,host,rooms,schedule' && !now('Lakeview Friends') && !T('Lakeview Friends').cand);
ok('no dates: only the application is waited for', now('Seaside Team') === 'form' && T('Seaside Team').state === 'nodate');
/* here now */
ok('here: signing is still open (3 people, nobody signed)', I('Harbour Church', 'signed').n === 0 && I('Harbour Church', 'signed').of === 3 && I('Harbour Church', 'arrived').done);
const harb = mem.candidates.find((c) => c.id === 'c_harb'), all = () => Object.fromEntries(IDS.map((k) => [k, { at: 'x', name: 'x' }])); harb.portal.signed = { leader: all(), m1: all(), m2: Object.fromEntries(IDS.slice(1).map((k) => [k, { at: 'x' }])) };
d = await get('lea'); ok('… 2 of 3 signed everything; one paper short doesn’t count', I('Harbour Church', 'signed').n === 2 && !I('Harbour Church', 'signed').done); harb.portal.signed.m2 = all(); harb.portal.appJoined = { m1: { id: 'x' } }; d = await get('lea');
ok('… all signed; the leader and one more are in the app, enough to call it ready', I('Harbour Church', 'signed').done && I('Harbour Church', 'joined').done && I('Harbour Church', 'joined').n === 2);
ok('week 1 is over with no numbers; week 2 is still running', T('Harbour Church').weeks.join() === '1'); mem.teamTrips[0].weeks = { 1: { metrics: { Salvations: 1 }, reached: {} } }; d = await get('lea'); ok('… in: nothing to ask for', !T('Harbour Church').weeks.length);
ok('a birthday in what is left of the stay: the name and the day, no other', T('Harbour Church').bdays.length === 1 && T('Harbour Church').bdays[0].name === 'Ana Birch' && T('Harbour Church').bdays[0].date === day(2) && Object.keys(T('Harbour Church').bdays[0]).length === 2);
/* visits */
const V = T('Harbour Church').visits; ok('an outside ministry not asked, and its ride: one line for three days', V.length === 1 && V[0].name === 'LTN' && V[0].ask === 'none' && V[0].ride && V[0].more === 2 && V[0].date === day(1), V); ok('… a base ministry and one that said yes with its ride booked are not there', !V.some((v) => /YDC|Sry/.test(v.name)));
ok('one that can’t host is there even for a team still coming', T('Riverside Youth').visits.length === 1 && T('Riverside Youth').visits[0].ask === 'no' && !T('Riverside Youth').visits[0].ride);
await raw('outreachCoord', 'sok', '1234', 'siemreap', 't_harb', 'v1', { ask: 'yes' }); await raw('outreachCoord', 'sok', '1234', 'siemreap', 't_harb', 'v1', { ride: 'none' }); d = await get('lea'); ok('marked, it goes', !T('Harbour Church').visits.length);
/* gone home */
ok('left with a week missing: asked for; the totals for the thank-you', T('Old Mill Team').weeks.join() === '2' && T('Old Mill Team').sums.gospel === 120 && T('Old Mill Team').sums.salv === 7 && !T('Old Mill Team').tick); ok('… numbers in: nothing missing; long gone isn’t listed', !T('Valley Team').weeks.length && !T('Long Ago Team'));
mem.candidates.find((c) => c.id === 'c_mill').archived = null; mem.candidates.find((c) => c.id === 'c_mill').stage = 'practical'; d = await get('lea'); ok('left but never ticked Arrived: says so', T('Old Mill Team').tick === true); mem.candidates.find((c) => c.id === 'c_mill').stage = 'docs'; d = await get('lea'); ok('… no flights and never came: not thanked, not counted', !T('Old Mill Team') && d.year.teams === 2, d.year);
ok('the year: teams that left, people, countries, who heard', d.year.people === 12 && d.year.countries === 2 && d.year.gospel === 40, d.year);
/* what others ask */
ok('Church Partnerships’ ask waits first, then what we said yes to; our own and done jobs aren’t asks', d.asks.map((a) => a.id + ':' + a.wait).join() === 'k_ask:true,k_yes:false' && d.asks[0].from === 'Church Partnerships' && d.asks[0].by === 'Cho Vann');
ok('someone who can’t see the list in GP Tasks doesn’t see its asks here', (await get('fin')).ok && !(await get('fin')).asks.length && (await get('dir')).asks.length === 2);
/* closed, cancelled, odd data */
mem.candidates.find((c) => c.id === 'c_hill').archived = { at: 'x', outcome: 'cancelled' }; mem['hosp:siemreap'].rooms = []; mem['outreach:siemreap'].scheds.t_harb.coord = null; d = await get('lea'); ok('an application closed in the portal is gone; a base with no rooms set up isn’t asked for beds', !T('Hilltop Fellowship') && !I('Riverside Youth', 'rooms').k);
mem['outreach:siemreap'] = 'broken'; mem.gpTasks = null; ok('odd stores don’t stop it', (await get('lea')).ok);
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
