/* Worship Hub (Nov 2026): Youth Education › Worship's own app (public/worship.html) on the app's server —
   whubLoad / whubSet / whubDel / whubImport, against the real api.js. Who may open it (Worship's people,
   its director, admins — nobody else), what a member may save (their own profile and answers only), a
   profile made for every Worship member from their app profile, approved time off (shown, never stored,
   and nobody asked to serve on it), the song import (adds, never replaces), a week's worship leader building its run sheet (and nothing else), and Worship-only accounts: in from a worship
   invite, Worship Hub's doors only (every other handler tried), off every staff list, made full staff and back by an admin. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('worship-hub');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js'])
  fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ active: true, campus: 'siemreap', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  withPin({ id: 'st_lead', name: 'Sophea Lim', username: 'sophea', dept: 'Youth Education', ministry: 'Worship', leads: ['Youth Education|Worship'] }),
  withPin({ id: 'st_mem', name: 'Dara Pen', username: 'dara', dept: 'Youth Education', ministry: 'Worship' }),
  withPin({ id: 'st_other', name: 'Mealea Sok', username: 'mealea', dept: 'Community Service', ministry: 'Cafe', ministries: ['Youth Education|Worship'] }),
  withPin({ id: 'st_dir', name: 'Dee Rector', username: 'dee', dept: 'Campus Leadership', ministry: 'Youth Education' }),
  withPin({ id: 'st_cafe', name: 'Cal Fay', username: 'cal', dept: 'Community Service', ministry: 'Cafe' }),
  withPin({ id: 'st_pp', name: 'Poi Pet', username: 'poi', campus: 'poipet', dept: 'Youth Education', ministry: 'Worship' }),
  withPin({ id: 'st_admin', name: 'Ada Min', username: 'ada', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
];
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return res.json();
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const monOf = (d) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x.toISOString().slice(0, 10); };
const load = (u, want, since) => call('whubLoad', [u, '1234', want || { docs: [], colls: [] }, since || 0]);

console.log('=== who may open it ===');
{
  const l = await load('sophea');
  ok('Worship\'s leader opens it, as the hub\'s admin', l.ok && l.me.lead === true && l.me.id === 'st_lead', JSON.stringify(l.me));
  const m = await load('dara');
  ok('a Worship member opens it, not as an admin', m.ok && m.me.lead === false);
  ok('someone with Worship among their other ministries opens it', (await load('mealea')).ok);
  const d = await load('dee');
  ok('the Youth Education director is the hub\'s admin too', d.ok && d.me.lead === true);
  ok('someone in another ministry is turned away', (await load('cal')).err === 'not_authorized');
  ok('a wrong PIN is turned away', (await call('whubLoad', ['sophea', '9999', {}, 0])).err === 'auth');
}

console.log('=== a profile for every Worship member, from the app ===');
{
  const l = await load('sophea', { docs: [], colls: ['people'] });
  const ids = (l.colls.people || []).map(x => x.id).sort();
  ok('each Worship member on the campus has a hub profile (leader, member, other ministry)', JSON.stringify(ids) === JSON.stringify(['st_lead', 'st_mem', 'st_other']), ids.join(','));
  ok('made from their app profile, with no instrument yet', (l.colls.people.find(x => x.id === 'st_mem') || {}).data.name === 'Dara Pen');
  ok('nobody from another campus', !ids.includes('st_pp'));
  await call('whubDel', ['sophea', '1234', 'people/st_other']);
  const l2 = await load('sophea', { docs: [], colls: ['people'] });
  ok('a profile an admin deleted is not made again', !(l2.colls.people || []).some(x => x.id === 'st_other'));
}

console.log('=== what a member may save ===');
{
  ok('a member saves their own profile', (await call('whubSet', ['dara', '1234', 'people/st_mem', { name: 'Dara Pen', main: 'Acoustic guitar', tags: [], unavail: {} }])).ok);
  ok('…not someone else\'s', (await call('whubSet', ['dara', '1234', 'people/st_lead', { name: 'x' }])).err === 'not_authorized');
  ok('…nor the plan book', (await call('whubSet', ['dara', '1234', 'app/state', { json: '{}' }])).err === 'not_authorized');
  ok('…nor a request to someone', (await call('whubSet', ['dara', '1234', 'requests/st_lead', { items: [] }])).err === 'not_authorized');
  ok('a member saves their own answers', (await call('whubSet', ['dara', '1234', 'responses/st_mem', { r: {} }])).ok);
  ok('a path outside the hub\'s is refused', (await call('whubSet', ['sophea', '1234', 'staff/x', { a: 1 }])).err === 'bad_path');
  ok('the admin saves the plan book', (await call('whubSet', ['sophea', '1234', 'app/state', { json: JSON.stringify({ songs: [{ title: 'Way Maker' }], services: [{ id: 'wed', name: 'Intercession', day: 3 }], plans: {}, teams: {}, events: [] }) }])).ok);
  const a = await load('dara', { docs: ['app/state'], colls: [] });
  ok('and a member reads it', a.ok && /Way Maker/.test(a.docs['app/state'].json));
  const b = await load('dara', { docs: ['app/state'], colls: [] }, a.rev);
  ok('asking again with nothing new answers with nothing', b.ok && Object.keys(b.docs).length === 0);
  const pp = await load('poi', { docs: ['app/state'], colls: [] });
  ok('Poipet has a plan book of its own', pp.ok && pp.docs['app/state'] === null);
}

console.log('=== someone from the base, added by hand by the ministry\'s leader ===');
{
  const st = await call('whubStaff', ['sophea', '1234']);
  const ids = (st.people || []).map(x => x.id);
  ok('the leader picks from both campuses, the music team and themself too', st.ok && ids.includes('st_cafe') && ids.includes('st_pp') && st.people.find(x => x.id === 'st_mem').member === true && st.people.find(x => x.id === 'st_lead').me === true && !st.people.find(x => x.id === 'st_cafe').member, ids.join(','));
  ok('…names, campus and ministry only', Object.keys(st.people.find(x => x.id === 'st_cafe')).sort().join() === 'added,campus,id,ministry,name,photo');
  for (const u of ['dara', 'dee', 'ada', 'cal']) ok(u + ' (not its leader) can neither see the list nor add', (await call('whubStaff', [u, '1234'])).err === 'not_authorized' && (await call('whubGuest', [u, '1234', 'st_cafe', true])).err === 'not_authorized');
  const before = await load('sophea', { docs: [], colls: ['people'] });
  ok('the leader adds someone', (await call('whubGuest', ['sophea', '1234', 'st_cafe', true])).ok);
  const l = await load('sophea', { docs: [], colls: ['people'] }, before.rev), c = (l.colls.people || []).find(x => x.id === 'st_cafe');
  ok('they are among the Hub\'s people, marked as added by hand', c && c.data.name === 'Cal Fay' && c.data.guest === true);
  ok('…and still can\'t open the Hub', (await load('cal')).err === 'not_authorized');
  ok('a Worship member can\'t be taken off this way', (await call('whubGuest', ['sophea', '1234', 'st_mem', false])).err === 'not_guest' && !!mem['whub:siemreap:people/st_mem']);
  ok('nobody made up is added', (await call('whubGuest', ['sophea', '1234', 'nobody', true])).err === 'not_found');
  await call('whubGuest', ['sophea', '1234', 'st_pp', true]);
  mem.trips = [{ id: 'tg', staffId: 'st_pp', from: day(3), to: day(4), status: 'approved' }];
  ok('the approved time off of someone added from the other campus shows too', !!(await load('sophea')).away.st_pp);
  ok('taken off the list again', (await call('whubGuest', ['sophea', '1234', 'st_pp', false])).ok && !(await load('sophea', { docs: [], colls: ['people'] })).colls.people.some(x => x.id === 'st_pp'));
  const cal = mem.staff.find(x => x.id === 'st_cafe'); cal.ministries = ['Youth Education|Worship'];
  const j = (await load('sophea', { docs: [], colls: ['people'] })).colls.people.find(x => x.id === 'st_cafe');
  ok('once they join Worship they are an ordinary member', j && !j.data.guest && j.data.fromApp === true);
  delete cal.ministries; await call('whubDel', ['sophea', '1234', 'people/st_cafe']);
}

console.log('=== approved time off ===');
{
  const nextWed = (() => { const m = monOf(day(7)); const x = new Date(m + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 2); return x.toISOString().slice(0, 10); })();
  mem.trips = [
    { id: 't1', staffId: 'st_mem', from: nextWed, to: nextWed, status: 'approved', reason: 'Wedding in Phnom Penh' },
    { id: 't2', staffId: 'st_lead', from: nextWed, to: nextWed, status: 'pending' },
  ];
  const l = await load('sophea');
  ok('approved leave comes with the hub, as dates', JSON.stringify(l.away.st_mem) === JSON.stringify([[nextWed, nextWed]]));
  ok('…and never the reason', !JSON.stringify(l.away).includes('Wedding'));
  ok('a pending request is not time off', !l.away.st_lead);
  const r = await call('whubSet', ['sophea', '1234', 'requests/st_mem', { items: [{ id: 'q1', role: 'Bass', date: monOf(nextWed), wk: true }] }]);
  ok('nobody is asked to serve in a week with their approved time off', r.err === 'on_leave' && r.days.includes(nextWed), JSON.stringify(r));
  const r2 = await call('whubSet', ['sophea', '1234', 'requests/st_mem', { items: [{ id: 'q2', role: 'Bass', date: monOf(day(21)), wk: true }] }]);
  ok('another week, they are asked', r2.ok);
  ok('a request already there is kept when another is added', (await call('whubSet', ['sophea', '1234', 'requests/st_mem', { items: [{ id: 'q2', role: 'Bass', date: monOf(day(21)), wk: true }, { id: 'q3', role: 'Keys', date: monOf(day(28)), wk: true }] }])).ok);
  const p = await call('whubSet', ['dara', '1234', 'people/st_mem', { name: 'Dara Pen', main: 'Bass', unavail: { [nextWed]: { r: 'Time off', leave: true }, '2027-01-05': { r: 'Busy' } } }]);
  const kept = mem['whub:siemreap:people/st_mem'];
  ok('time off shown over a profile is never saved into it', p.ok && !kept.unavail[nextWed] && !!kept.unavail['2027-01-05']);
}

console.log('=== bringing songs in from the old Worship Hub ===');
{
  const pack = { songs: [{ title: 'Way Maker', youtube: 'https://www.youtube.com/watch?v=1' }, { title: '10,000 Reasons', key: 'G', youtube: 'https://www.youtube.com/watch?v=2', cid: '10-000-reasons' }],
    charts: { '10-000-reasons': { title: '10,000 Reasons', key: 'G', body: '[C]Bless the Lord' } } };
  ok('a member cannot import', (await call('whubImport', ['dara', '1234', pack])).err === 'not_authorized');
  const r = await call('whubImport', ['sophea', '1234', pack]);
  ok('the admin imports: a song already there by title is left alone', r.ok && r.songs === 1 && r.songsSkipped === 1 && r.charts === 1, JSON.stringify(r));
  const st = JSON.parse(mem['whub:siemreap:app/state'].json);
  ok('the new song keeps its YouTube link, the plan book everything else', st.songs.length === 2 && st.songs[1].youtube.endsWith('=2') && st.services.length === 1);
  ok('its chart is there', mem['whub:siemreap:charts/10-000-reasons'].body.includes('Bless'));
  ok('the import is recorded, once per campus', !!(mem['whubImported:siemreap'] && mem['whubImported:siemreap'].at) && r.imported && r.imported.songs === 1);
  const again = await call('whubImport', ['sophea', '1234', pack]);
  ok('it is a one-time button: a second import is refused', again.ok === false && again.err === 'already_imported' && !!again.imported.at);
  const boot = await call('getMyBoot', ['sophea', '1234']);
  ok('the leader\'s boot says it has been used (the button goes)', !!(boot.whubImported && boot.whubImported.at));
  ok('a member\'s boot carries nothing of it', !(await call('getMyBoot', ['dara', '1234'])).whubImported);
}

console.log('=== a week\'s worship leader builds its run sheet, and only that ===');
{
  const thisMon = monOf(day(0)), wed = (() => { const x = new Date(thisMon + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 2); return x.toISOString().slice(0, 10); })(), nextWed = (() => { const x = new Date(wed + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 7); return x.toISOString().slice(0, 10); })();
  const st = JSON.parse(mem['whub:siemreap:app/state'].json);
  st.leaders = { [thisMon]: 'Dara Pen' }; st.leaderIds = { [thisMon]: 'st_mem' };
  st.plans = { [wed]: { title: 'Intercession', slots: {} }, [nextWed]: { title: 'Next week', slots: {} } };
  st.events = [{ id: 'ev1', title: 'Night of Praise', date: nextWed, leaderId: 'st_mem', slots: {} }, { id: 'ev2', title: 'Someone else\'s', date: nextWed, leaderId: 'st_lead', slots: {} }];
  ok('the admin sets Dara as this week\'s worship leader', (await call('whubSet', ['sophea', '1234', 'app/state', { json: JSON.stringify(st) }])).ok);
  const mine = JSON.parse(JSON.stringify(st));
  mine.plans[wed].items = [{ k: 's', t: 'Way Maker' }]; mine.plans[wed].order = ['Way Maker'];
  mine.plans[wed].title = 'Renamed by Dara';                                   // not hers to change
  mine.plans[nextWed].items = [{ k: 's', t: 'Not my week' }];                  // a week she doesn't lead
  mine.events[0].items = [{ k: 's', t: 'Goodness of God' }];                   // her event
  mine.events[1].items = [{ k: 's', t: 'Not my event' }];                      // someone else's event
  mine.songs = []; mine.leaderIds = { [thisMon]: 'st_mem', [monOf(nextWed)]: 'st_mem' };   // nor the songlist, nor who leads
  const r = await call('whubSet', ['dara', '1234', 'app/state', { json: JSON.stringify(mine) }]);
  const kept = JSON.parse(mem['whub:siemreap:app/state'].json);
  ok('her save goes through', r.ok, JSON.stringify(r));
  ok('her week\'s run sheet is kept', JSON.stringify(kept.plans[wed].items) === JSON.stringify([{ k: 's', t: 'Way Maker' }]));
  ok('…not the plan\'s title', kept.plans[wed].title === 'Intercession');
  ok('…not a week she doesn\'t lead', !kept.plans[nextWed].items);
  ok('her event\'s run sheet is kept, not someone else\'s', (kept.events[0].items || [])[0].t === 'Goodness of God' && !kept.events[1].items);
  ok('the songlist and who leads are as they were', kept.songs.length === 2 && !kept.leaderIds[monOf(nextWed)]);
  ok('a team member who leads nothing changes nothing', (await call('whubSet', ['mealea', '1234', 'app/state', { json: JSON.stringify(mine) }])).err === 'not_authorized');
}

console.log('=== Worship-only accounts: the worship team, not staff ===');
{
  ok('a team member cannot make a worship invite', (await call('whubInvite', ['dara', '1234', {}])).err === 'not_authorized');
  const inv = await call('whubInvite', ['sophea', '1234', {}]);
  ok('Worship\'s leader makes a worship-team invite link', inv.ok && /^[a-f0-9]{48}$/.test(inv.token) && inv.invite.worshipOnly === true);
  const info = await call('inviteInfo', [inv.token]);
  ok('the sign-up page is told it is the worship team, and where', info.ok && info.worshipOnly === true && info.campus === 'siemreap');
  const reg = await call('staffRegister', [{ name: 'Visal Chea', email: 'visal@example.org', username: 'visal', pin: '4321', invite: inv.token }]);
  const rec = mem.staff.find(x => x.username === 'visal');
  ok('signing up with it makes a Worship-only account, in at once, no setup steps', reg.ok && rec && rec.worshipOnly === true && rec.active === true && !rec.awaiting && !rec.setupTodo && rec.ministry === 'Worship');
  const VI = ['visal', '4321'];
  const login = await call('staffLogin', VI);
  ok('they sign in to the app', login.ok && login.staff.worshipOnly === true);
  const boot = await call('getMyBoot', VI);
  ok('the boot is their own card and nothing of staff', boot.ok && boot.worshipOnly === true && boot.roster.length === 0 && !boot.base && !boot.ministry);
  const hub = await call('whubLoad', VI.concat([{ docs: ['app/state'], colls: [] }, 0]));
  ok('they open Worship Hub, as a team member', hub.ok && hub.me.lead === false && !!hub.docs['app/state']);
  const ppl = await call('whubLoad', ['sophea', '1234', { docs: [], colls: ['people'] }, 0]);
  ok('they are on the hub\'s people, to be put on a team', ppl.colls.people.some(x => x.id === rec.id));
  ok('their own profile and answers are theirs to save', (await call('whubSet', VI.concat(['people/' + rec.id, { name: 'Visal Chea', main: 'Drums' }]))).ok);
  /* every handler the server has, with their sign-in: only Worship Hub's and signing in may answer — a public handler (one
     that answers a stranger too) is not a door */
  const src = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8'), hb = src.slice(src.indexOf('const HANDLERS = {'));
  const names = [...hb.slice(0, hb.indexOf('\n};')).matchAll(/^\s+([A-Za-z0-9_]+):\s*function/gm)].map(m => m[1]);
  const OK = new Set(['staffLogin', 'getMyBoot', 'markSeen', 'changePin', 'staffLinkGoogle', 'whubLoad', 'whubSet', 'whubDel']);
  const before = JSON.stringify(mem.staff.map(x => [x.id, x.isAdmin, x.active, x.worshipOnly]));
  const opened = [];
  for (const fn of names) {
    if (OK.has(fn) || fn === 'staffRegister') continue;
    for (const extra of [[], ['x'], ['siemreap'], [{}], ['st_mem', {}]]) {
      let r = null; try { r = await call(fn, VI.concat(extra)); } catch (e) { r = null; }
      if (!(r && r.ok === true)) continue;
      let pub = null; try { pub = await call(fn, ['nobody', '0000'].concat(extra)); } catch (e) { pub = null; }
      if (!(pub && pub.ok === true)) opened.push(fn);
    }
  }
  ok('every other handler (' + names.length + ') turns them away', opened.length === 0, [...new Set(opened)].join(', '));
  ok('nothing they sent made them staff or admin', JSON.stringify(mem.staff.map(x => [x.id, x.isAdmin, x.active, x.worshipOnly])) === before);
  const roster = await call('teamRoster', ['sophea', '1234']);
  ok('they are not on the staff roster', roster.ok !== false && !JSON.stringify(roster).includes('Visal'));
  const adm = await call('adminListStaff', ['ada', '1234']);
  ok('Admin lists them, marked Worship team only', (adm.staff.find(x => x.id === rec.id) || {}).worshipOnly === true);
  ok('an admin makes them full staff', (await call('adminUpdateStaff', ['ada', '1234', rec.id, { worshipOnly: false }])).ok && !mem.staff.find(x => x.id === rec.id).worshipOnly);
  const boot2 = await call('getMyBoot', VI);
  ok('…and the whole app opens, with the setup steps first', boot2.ok && !boot2.worshipOnly && mem.staff.find(x => x.id === rec.id).setupTodo === true);
  ok('…and back to Worship team only', (await call('adminUpdateStaff', ['ada', '1234', rec.id, { worshipOnly: true }])).ok && (await call('getMyBoot', VI)).worshipOnly === true);
}

console.log('=== GP Music counts itself from the plan book (tool:whub) ===');
{
  const { weekOf, weekYearOf } = await import('./clock.mjs'), base = new Date(Date.now() + 7 * 3600000), dow = (base.getUTCDay() + 6) % 7, iso = (n) => new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() - dow + n)).toISOString().slice(0, 10);
  const mon = iso(-7), svc = [{ id: 'a', day: 1 }, { id: 'b', day: 3 }], at = (d) => new Date(d + 'T05:00:00Z');
  mem['whub:siemreap:app/state'] = { json: JSON.stringify({ instruments: ['Keys', 'Drums'], services: svc, teams: { [mon]: { slots: { Keys: 'Dara Pen', Drums: 'Guest Drummer' }, ids: { Keys: 'st_mem' } }, [iso(7)]: { slots: { Keys: 'Dara Pen' } } }, leaders: {}, leaderIds: { [mon]: 'st_lead' }, events: [{ id: 'e', date: iso(-3), slots: { Keys: 'Dara Pen' }, ids: { Keys: 'st_mem' } }, { id: 'f', date: iso(-2), slots: {} }] }) };
  await api.runDtsSync();
  const row = (m) => (mem.entries || []).filter((r) => r.campus === 'siemreap' && r.ministry === 'Worship' && r.metric === m && r.by === 'tool:whub'), n = row('Worship Nights Hosted'), p = row('People Serving in Worship'), same = weekYearOf(at(mon)) === weekYearOf(new Date());
  ok('last week: two services and the event with a team; next week counts nothing yet', !same || (n.length === 1 && n[0].value === 3 && n[0].week === weekOf(at(mon))), JSON.stringify(n));
  ok('three different people served, whoever was on twice', !same || (p.length === 1 && p[0].value === 3), JSON.stringify(p));
  ok('no name reaches the numbers', !JSON.stringify(mem.entries || []).includes('Dara'));
  const keep = JSON.stringify(mem.entries); mem['whub:siemreap:app/state'] = { json: '{broken' }; await api.runDtsSync(); ok('a plan book we can’t read takes nothing away', JSON.stringify(mem.entries) === keep);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
