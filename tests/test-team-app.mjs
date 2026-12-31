/* A short-term team in the GP app (Dec 2026, Andrew: "move the teams into the impact app … the outreach leader … share that
   same account in a link … team members click their name and sign in using google … a limited view customized for teams
   only … they will not see our base things … only the metrics that they input … the weekly morning chores and kitchen
   schedule … their outreach schedule … the resources … the outreach teams staff team are also able to see the metrics each
   team inputs"). The real api.js with Google's tokeninfo stood in: who may make the link, joining by name, the wall between
   a team member and the application, the team's own door (teamCall); then the page — joining, the five tabs, a week's
   numbers, logging out — the portal's card for the leader, and a team member sent from the portal to the app. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('team-app');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_GOOGLE_CLIENT_ID = 'cid.apps.googleusercontent.com';
delete process.env.GP_GOOGLE_REDIRECT;
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const TODAY = day(0);
mem.staff = [
  mk({ id: 'ad', name: 'Uriah Admin', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true, google: { sub: 'g-ad' } }),
  mk({ id: 'ot', name: 'Ola Outreach', username: 'ola', email: 'ola@e.com', ministry: 'Outreach Teams', google: { sub: 'g-ola' } }),
  mk({ id: 'cf', name: 'Cora Cafe', username: 'cora', email: 'cora@e.com' }),
  mk({ id: 'app_leader', name: 'Leader Lee', username: 'leader@e.com', email: 'leader@e.com', kind: 'applicant', applicant: { type: 'team', candidateId: 'c_team' } }),
];
mem.candidates = [{ id: 'c_team', type: 'team', campus: 'siemreap', stage: 'arrived', name: 'Leader Lee', staffId: 'app_leader', email: 'leader@e.com',
  portal: { submittedAt: day(-20), form: { answers: { teamName: 'Grace Church', leaderName: 'Leader Lee', coLeaders: [{ name: 'Co Cora' }], itinerary: [{ base: true, place: 'Siem Reap', from: day(-8), to: day(10) }] } },
    members: [{ id: 'm1', name: 'Mia Member', sex: 'f' }, { id: 'm2', name: 'Max Member', sex: 'm' }],
    outreach: { at: day(-2), note: '', visits: [{ date: TODAY, from: '09:00', to: '11:00', dept: 'Youth Education', ministry: 'Worship', location: 'Old Base', note: 'Bring guitars' }] },
    docs: [{ id: 'd1', kind: 'passport', name: 'secret-passport.jpg' }] } }];
const ACCOUNTS = { 'tok-mia': { email: 'mia@gmail.com', sub: 'g-mia' }, 'tok-max': { email: 'max@gmail.com', sub: 'g-max' }, 'tok-mo': { email: 'cora@e.com', sub: 'g-cora' },
  'tok-lead': { email: 'leader@e.com', sub: 'g-lead' }, 'tok-mia2': { email: 'mia2@gmail.com', sub: 'g-mia2' } };
globalThis.fetch = async (url, opts) => {
  const u = String(url), auth = (opts && opts.headers && opts.headers.Authorization) || '';
  const tok = auth ? auth.replace(/^Bearer /, '') : decodeURIComponent((u.split('access_token=')[1] || '').split('&')[0]);
  const a = ACCOUNTS[tok];
  if (u.indexOf('tokeninfo') > -1) return a ? { ok: true, json: async () => ({ aud: 'cid.apps.googleusercontent.com', email: a.email, email_verified: 'true', expires_in: '3500', sub: a.sub }) } : { ok: false, json: async () => ({}) };
  if (u.indexOf('userinfo') > -1) return { ok: true, json: async () => ({ name: 'Someone' }) };
  return { ok: false, json: async () => ({}) };
};
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json();

/* ---------- 1. who may make the link ---------- */
ok('someone at the Cafe may not make a team’s link', !(await call('teamAppLink', ['cora', '1234', 'c_team', true])).ok);
ok('… nor a wrong PIN', !(await call('teamAppLink', ['ola', '9999', 'c_team', true])).ok);
let r = await call('teamAppLink', ['ola', '1234', 'c_team', true]);
ok('Outreach Teams’ people may', r.ok && /^[a-f0-9]{48}$/.test(r.token) && r.people.length === 4, JSON.stringify(r).slice(0, 200));
const old = r.token;
r = await call('teamAppLink', ['leader@e.com', '1234', '', true]);
ok('… and the team’s own leader, from the portal', r.ok && /^[a-f0-9]{48}$/.test(r.token));
const TOKEN = r.token;
ok('only a hash of the link is kept', !JSON.stringify(mem.candidates).includes(TOKEN));
ok('a new link turns the old one off', (await call('teamAppInfo', [old])).err === 'gone');
/* A staff sign-up that looks like someone on a team (Dec 2026: a student from a team reached the staff sign-up from a dead link) */
await call('staffRegister', [{ name: 'Max  Member', username: 'maxstaff', email: 'maxm@example.org', pin: '2468' }]);
{ const L = await call('adminListStaff', ['uriah', '1234']); const mx = L.staff && L.staff.find(x => x.username === 'maxstaff');
  ok('Approvals: a sign-up named like someone on a team’s application is flagged with the team', !!(mx && mx.teamLike && mx.teamLike.team === 'Grace Church'));
  ok('… and no one else is', !L.staff.some(x => x.username !== 'maxstaff' && x.teamLike)); }
const info = await call('teamAppInfo', [TOKEN]);
ok('the link says the team’s name and its people’s names — nothing else', info.ok && info.team === 'Grace Church' && info.people.map(p => p.name).join() === 'Leader Lee,Co Cora,Mia Member,Max Member' && !/passport|leader@e\.com|Bring guitars/.test(JSON.stringify(info)));

/* ---------- 2. joining ---------- */
ok('a staff member’s Google account is turned away (staff use the app as staff)', (await call('teamAppJoin', [TOKEN, 'm1', 'tok-mo'])).err === 'staff');
ok('a name that isn’t on the team is refused', (await call('teamAppJoin', [TOKEN, 'nobody', 'tok-mia'])).err === 'bad_person');
r = await call('teamAppJoin', [TOKEN, 'm1', 'tok-mia']);
const mia = () => mem.staff.find(x => x.email === 'mia@gmail.com');
ok('Mia picks her name and signs in with Google: in', r.ok && r.user && r.token && mia() && mia().kind === 'applicant' && mia().teamMember.candId === 'c_team' && mia().teamMember.key === 'm1' && mia().name === 'Mia Member');
const MIA = { user: r.user, pin: r.token };
ok('… the team’s record says she joined', mem.candidates[0].portal.appJoined.m1.id === mia().id);
ok('someone else can’t take her name', (await call('teamAppJoin', [TOKEN, 'm1', 'tok-mia2'])).err === 'taken');
r = await call('teamAppJoin', [TOKEN, 'm1', 'tok-mia']);
ok('… but Mia can sign in again with the same Google account', r.ok && r.user === MIA.user);
r = await call('teamAppJoin', [TOKEN, 'leader', 'tok-lead']);
ok('the leader joins as themself — the same account as the portal', r.ok && r.user === 'leader@e.com' && mem.staff.filter(x => x.email === 'leader@e.com').length === 1);

/* Fix a name (31 Dec 2026): two joined under each other's names */
{ const TK = (await call('teamAppLink', ['ola', '1234', 'c_mix', true])); ok('(no such team yet)', !TK.ok); }
mem.candidates.push({ id: 'c_mix', type: 'team', campus: 'siemreap', stage: 'arrived', name: 'Lea Lead', staffId: 'app_mix', email: 'lea@e.com', portal: { submittedAt: day(-9), form: { answers: { teamName: 'Mixed Church', leaderName: 'Lea Lead' } },
  members: [{ id: 'x1', name: 'Ada One', sex: 'f' }, { id: 'x2', name: 'Bea Two', sex: 'f' }, { id: 'x3', name: 'Cat Three', sex: 'f' }], signed: { x1: { photo: { name: 'Ada One' } } } } });
mem.staff.push(mk({ id: 'app_mix', name: 'Lea Lead', username: 'lea@e.com', email: 'lea@e.com', kind: 'applicant', applicant: { type: 'team', candidateId: 'c_mix' } }));
Object.assign(ACCOUNTS, { 'tok-ada': { email: 'ada@gmail.com', sub: 'g-ada' }, 'tok-bea': { email: 'bea@gmail.com', sub: 'g-bea' } });
{ const tk = (await call('teamAppLink', ['ola', '1234', 'c_mix', true])).token;
  const jA = await call('teamAppJoin', [tk, 'x2', 'tok-ada']), jB = await call('teamAppJoin', [tk, 'x1', 'tok-bea']);
  const who = e => mem.staff.find(x => x.email === e), join = () => mem.candidates.find(x => x.id === 'c_mix').portal.appJoined;
  mem['tests:c_mix'] = { people: { [who('ada@gmail.com').id]: { name: 'Bea Two', personality: { type: 'ENFP' } } } };
  let L = await call('teamAppLink', ['ola', '1234', 'c_mix']);
  ok('Fix a name: staff see each Google account and the name it has', L.accounts.map(x => x.email + '=' + x.name).join() === 'bea@gmail.com=Ada One,ada@gmail.com=Bea Two', JSON.stringify(L.accounts));
  ok('… the team’s own leader is not sent the emails, and can’t change a name', (await call('teamAppLink', ['lea@e.com', '1234', ''])).accounts === undefined && !(await call('teamAppFixName', ['lea@e.com', '1234', '', who('ada@gmail.com').id, 'x1'])).ok && !(await call('teamAppFixName', ['lea@e.com', '1234', 'c_mix', who('ada@gmail.com').id, 'x1'])).ok);
  ok('… nor someone at the Cafe, nor a team member', !(await call('teamAppFixName', ['cora', '1234', 'c_mix', who('ada@gmail.com').id, 'x1'])).ok && !(await call('teamAppFixName', [jA.user, jA.token, 'c_mix', who('ada@gmail.com').id, 'x1'])).ok);
  ok('… never the leader’s place, a name not on the team, or an account of another team', (await call('teamAppFixName', ['ola', '1234', 'c_mix', who('ada@gmail.com').id, 'leader'])).err === 'bad_person' && (await call('teamAppFixName', ['ola', '1234', 'c_mix', who('ada@gmail.com').id, 'zz'])).err === 'bad_person' && (await call('teamAppFixName', ['ola', '1234', 'c_mix', mia().id, 'x1'])).err === 'not_found' && (await call('teamAppFixName', ['ola', '1234', 'c_mix', 'app_mix', 'x1'])).err === 'not_found');
  let F = await call('teamAppFixName', ['ola', '1234', 'c_mix', who('ada@gmail.com').id, 'x1']);
  ok('Ada’s account gets her own name and the two swap', F.ok && join().x1.id === who('ada@gmail.com').id && join().x2.id === who('bea@gmail.com').id && who('ada@gmail.com').name === 'Ada One' && who('ada@gmail.com').teamMember.key === 'x1' && who('bea@gmail.com').name === 'Bea Two' && who('bea@gmail.com').teamMember.key === 'x2', JSON.stringify(F));
  ok('… both stay signed in, each app saying her own name', (await call('teamCall', [jA.user, jA.token, 'getMyBoot', []])).staff.name === 'Ada One' && (await call('teamCall', [jB.user, jB.token, 'getMyBoot', []])).staff.name === 'Bea Two');
  ok('… tapping her own name on the link works again', (await call('teamAppJoin', [tk, 'x1', 'tok-ada'])).ok);
  ok('… signed papers stay with the name, a test result with the person', mem.candidates.find(x => x.id === 'c_mix').portal.signed.x1.photo.name === 'Ada One' && mem['tests:c_mix'].people[who('ada@gmail.com').id].name === 'Ada One');
  F = await call('teamAppFixName', ['ola', '1234', 'c_mix', who('ada@gmail.com').id, 'x3']);
  ok('a name nobody has is simply given, and the old one is free', F.ok && join().x3.id === who('ada@gmail.com').id && !join().x1 && join().x2.id === who('bea@gmail.com').id);
  await call('teamAppFixName', ['ola', '1234', 'c_mix', who('ada@gmail.com').id, 'x2']);   // swapped again for the page below: Ada is Bea Two
}

/* ---------- 3. the wall: a team member never reaches the application ---------- */
r = await call('portalBoot', [MIA.user, MIA.pin]);
ok('Mia in the portal: sent to the team app, never shown the application', !r.ok && r.err === 'team_app' && !JSON.stringify(r).includes('passport'));
ok('… no portal write takes her', !(await call('portalSaveDraft', [MIA.user, MIA.pin, { teamName: 'X' }])).ok && !(await call('portalGetDoc', [MIA.user, MIA.pin, 'd1'])).ok);
ok('… and no staff handler', !(await call('getMyBoot', [MIA.user, MIA.pin])).ok && !(await call('getData', [''])).roster?.some?.(p => p.name === 'Mia Member'));
r = await call('staffLoginGoogle', ['tok-mia']);
ok('Continue with Google on the app’s sign-in finds her team', r.err === 'team' && r.user === MIA.user && /^[a-f0-9]{48}$/.test(r.token));

/* the portal's Accounts (Dec 2026, Andrew: "I can't access the teams in the accounts … reset password etc for them") */
let accs = (await call('portalListAccounts', ['uriah', '1234'])).accounts;
const accMia = accs.find(x => x.id === mia().id), accLead = accs.find(x => x.username === 'leader@e.com');
ok('a portal admin’s Accounts says who is on which team: Mia, a member of Grace Church', accMia && accMia.team && accMia.team.name === 'Grace Church' && accMia.team.role === 'member' && accMia.type === 'team' && accMia.team.candId === 'c_team');
ok('… with no application of her own, so Delete can never take the team’s', accMia.candidateId === '');
ok('… and the leader marked as the leader', accLead && accLead.team && accLead.team.role === 'leader' && accLead.candidateId === 'c_team');
r = await call('portalUpdateAccount', ['uriah', '1234', mia().id, { name: 'Mia Member', email: 'mia@gmail.com', phone: '', messenger: '', country: '', newPassword: 'grace-team-2027' }]);
ok('a password for Mia saves, though she never gave a phone, a messenger or a country', r.ok && r.account.authKind === 'password' && r.account.team && r.account.team.name === 'Grace Church', JSON.stringify(r).slice(0, 160));
ok('… she signs in with her email and that password: the portal sends her to the team’s app', (await call('portalBoot', ['mia@gmail.com', 'grace-team-2027'])).err === 'team_app' && (await call('teamCall', ['mia@gmail.com', 'grace-team-2027', 'getMyBoot', []])).ok);
ok('… her Google sign-in still finds her', (await call('staffLoginGoogle', ['tok-mia'])).err === 'team');
ok('… a phone typed wrong is still refused', (await call('portalUpdateAccount', ['uriah', '1234', mia().id, { phone: '12' }])).err === 'phone_required');
ok('… and only a portal admin can do it', (await call('portalUpdateAccount', ['ola', '1234', mia().id, { newPassword: 'x-x-x-x-x-x' }])).ok === false);
r = await call('teamAppJoin', [TOKEN, 'm1', 'tok-mia']);
MIA.user = r.user; MIA.pin = r.token;   // a new password signed her phones out: back in with Google for the rest

/* everyone onto Google (Dec 2026, Andrew: "for all of the people that made accounts, can we push them to sign in using Google?") */
mem.staff.push(mk({ id: 'app_pat', name: 'Pat Pin', username: 'pat', email: 'pat@e.com', kind: 'applicant', applicant: { type: 'volunteer', candidateId: 'c_pat' } }),
  mk({ id: 'app_pia', name: 'Pia Pin', username: 'pia', email: 'pia@e.com', kind: 'applicant', applicant: { type: 'volunteer', candidateId: 'c_pia' } }));
mem.candidates.push({ id: 'c_pat', type: 'volunteer', campus: 'siemreap', stage: 'applied', name: 'Pat Pin', staffId: 'app_pat', email: 'pat@e.com', portal: { submittedAt: day(-3) } },
  { id: 'c_pia', type: 'volunteer', campus: 'siemreap', stage: 'applied', name: 'Pia Pin', staffId: 'app_pia', email: 'pia@e.com', portal: { submittedAt: day(-3) } });
Object.assign(ACCOUNTS, { 'tok-pat': { email: 'patg@gmail.com', sub: 'g-pat' }, 'tok-pia': { email: 'pia.g@gmail.com', sub: 'g-pia' } });
r = await call('portalBoot', ['pat', '1234']);
ok('an applicant who signs in with a PIN: the portal knows no Google account is connected', r.ok && r.me.google === false && r.me.authKind === 'pin');
ok('connecting a Google account that is someone else’s is refused (Mia’s, a staff member’s email)', (await call('portalLinkGoogle', ['pat', '1234', 'tok-mia'])).err === 'google_taken' && (await call('portalLinkGoogle', ['pat', '1234', 'tok-mo'])).err === 'google_taken');
ok('… a wrong PIN, a staff member, or a bad token connects nothing', (await call('portalLinkGoogle', ['pat', '9999', 'tok-pat'])).ok === false && (await call('portalLinkGoogle', ['cora', '1234', 'tok-pat'])).err === 'not_applicant' && (await call('portalLinkGoogle', ['pat', '1234', 'nope'])).err === 'google');
r = await call('portalLinkGoogle', ['pat', '1234', 'tok-pat']);
ok('Pat connects his own Google account (another Gmail than his portal email)', r.ok && mem.staff.find(x => x.id === 'app_pat').google.sub === 'g-pat' && mem.staff.find(x => x.id === 'app_pat').email === 'pat@e.com');
r = await call('portalLoginGoogle', ['tok-pat']);
ok('… from then on Continue with Google finds him by that Google account', r.ok && r.user === 'pat' && r.me.id === 'app_pat' && r.me.google === true);
ok('… and his PIN still works', (await call('portalBoot', ['pat', '1234'])).ok);

/* our socials (Dec 2026): a portal admin pastes the addresses; each is a 'social' resource, https only */
mem.portalResources = { items: [
  { id: 'r_facebook', kind: 'social', title: 'YWAM GP on Facebook', value: 'facebook.com/ywamgp-test' },
  { id: 'r_telegram', kind: 'social', title: 'YWAM GP on Telegram', value: 'http://t.me/ywamgp_test' },
  { id: 'r_bad', kind: 'social', title: 'Not a page', value: 'javascript:alert(1)' },
  { id: 'r_police', kind: 'phone', title: 'Police', note: 'Emergency — Cambodia', value: '117' }
], dropped: [] };

/* the link to sign the legal documents: only Outreach Teams' people and admins make it (Dec 2026, Andrew); the team's leader
   sees where it stands; a team member nothing */
r = await call('portalMySignLink', ['leader@e.com', '1234', true]);
ok('the team’s leader can’t make the legal-documents link', r.ok === false && r.err === 'teams_staff_only' && !(mem.candidates.find(c => c.id === 'c_team').portal || {}).signLink);
r = await call('portalSignLink', ['cora', '1234', 'c_team']);
ok('… nor staff outside Outreach Teams', r.ok === false);
r = await call('portalSignLink', ['ola', '1234', 'c_team']);
ok('Outreach Teams makes it', r.ok && /^[a-f0-9]{24,128}$/.test(r.token) && Array.isArray(r.people));
const SIGNTOK = r.token;
ok('… only its hash is kept, and it opens the team’s signing page', !JSON.stringify(mem.candidates).includes(SIGNTOK) && (await call('portalSignOpen', [SIGNTOK])).ok !== false);
ok('… the leader sees where things stand (no link handed out), told they can’t make one', !(r = await call('portalMySignLink', ['leader@e.com', '1234', false])).token && r.ok && !!r.link && r.canMake === false);
ok('… a team member can’t make one', !(await call('portalMySignLink', [MIA.user, MIA.pin, true])).ok);

/* ---------- 4. the team's own door ---------- */
const boot = await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []]);
ok('her view: the team, its dates, its people', boot.ok && boot.teamApp && boot.team.name === 'Grace Church' && boot.team.me === 'm1' && boot.team.people.length === 4 && boot.team.from === day(-8));
ok('… its published outreach, the resources', boot.outreach.visits[0].ministry === 'Worship' && boot.resources.some(x => x.value === '117'));
const socs = boot.resources.filter(x => x.kind === 'social');
ok('… our socials: an address becomes https, anything else is dropped, empty ones shipped for the admin to fill', socs.find(x => x.id === 'r_facebook').value === 'https://facebook.com/ywamgp-test' && socs.find(x => x.id === 'r_telegram').value === 'https://t.me/ywamgp_test' && socs.find(x => x.id === 'r_bad').value === '' && socs.find(x => x.id === 'r_youtube') && socs.find(x => x.id === 'r_youtube').value === '');
ok('… its weeks, the first two already open', boot.weeks.length === 3 && boot.weeks[0].open && boot.weeks[1].open && !boot.weeks[2].open);
ok('… nothing of the base or the application', !boot.roster?.length && !/passport|leader@e\.com|Cora Cafe|Uriah/.test(JSON.stringify(boot)));
ok('anything outside the door is refused', (await call('teamCall', [MIA.user, MIA.pin, 'getData', []])).err === 'team' && (await call('teamCall', [MIA.user, MIA.pin, 'saveGoals', [1, []]])).err === 'team');
r = await call('teamCall', [MIA.user, MIA.pin, 'teamSaveWeek', [1, { 'People Served': 40, 'Salvations': 2 }, { male: 10, female: 12 }]]);
const trip = () => mem.teamTrips.find(x => x.candidateId === 'c_team');
ok('she saves week 1’s numbers: in the Teams Database, by her', r.ok && trip().weeks['1'].metrics['People Served'] === 40 && trip().weeks['1'].by === mia().id && r.byName[mia().id] === 'Mia');
ok('a week still to come is refused', (await call('teamCall', [MIA.user, MIA.pin, 'teamSaveWeek', [3, { 'People Served': 1 }, {}]])).err === 'not_yet');
const tt = await call('getTeamTrips', ['ola', '1234', 'siemreap']);
ok('Outreach Teams’ people see each team’s weeks', tt.ok && (tt.trips || tt.teams || []).some(x => x.candidateId === 'c_team' && x.weeks && x.weeks['1']), JSON.stringify(Object.keys(tt)));
mem.candidates[0].stage = 'docs';
ok('before the team has arrived, no numbers', (await call('teamCall', [MIA.user, MIA.pin, 'teamSaveWeek', [1, { 'People Served': 1 }, {}]])).err === 'not_arrived');
mem.candidates[0].stage = 'arrived';
const ml = await call('teamCall', [MIA.user, MIA.pin, 'getDuty', ['kitchen', 'nope']]);
ok('schedules: only a real week', ml.err === 'bad_week');

/* ---------- 4a. the Bible, and what an admin switches off (Dec 2026, Andrew) ---------- */
let vt = await call('teamCall', [MIA.user, MIA.pin, 'getVerseOfDay', []]);
ok('the verse of the day in the team’s app — the words, and no staff wall', vt.ok && vt.ref && vt.text && vt.noWall && vt.comments.length === 0 && vt.reacts.length === 0);
ok('… the boot carries it too', boot.votd && boot.votd.ref === vt.ref && Array.isArray(boot.access.off) && boot.access.off.length === 0);
r = await call('teamCall', [MIA.user, MIA.pin, 'bibleSave', ['start', { plan: 'prayer', start: TODAY }]]);
ok('she starts a reading plan, kept by her own account', r.ok && r.me.plans.prayer && mem.bibleRead.people[mia().id].plans.prayer.start === TODAY);
ok('… getBible reads it back', (await call('teamCall', [MIA.user, MIA.pin, 'getBible', []])).me.plans.prayer.start === TODAY);

/* Our strengths (Dec 2026, Andrew: "for the team app view, can you add in the strengths tests") */
const AP = {}; for (let i = 0; i < 30; i++) AP['q' + i] = (i % 5 === 2) ? 5 : 2;   // the evangelist's statements high
r = await call('teamCall', [MIA.user, MIA.pin, 'saveMyPersonality', [{ type: 'ENFP', scores: { E: 70, S: 30, T: 25, J: 35 }, sex: 'female' }]]);
ok('a team member takes the personality test: scored and kept as the staff app does', r.ok && r.personality.type === 'ENFP' && r.personality.scores.E === 70 && r.sex === 'female');
ok('… bars that disagree with the type are refused, as for staff', (await call('teamCall', [MIA.user, MIA.pin, 'saveMyPersonality', [{ type: 'INTJ', scores: { E: 70, S: 30, T: 25, J: 35 } }]])).err === 'bad_scores');
r = await call('teamCall', [MIA.user, MIA.pin, 'saveMyApest', [{ answers: AP }]]);
ok('… the fivefold gifts: the server scores them', r.ok && r.apest.top[0] === 'e');
ok('… half an answer sheet is refused', (await call('teamCall', [MIA.user, MIA.pin, 'saveMyApest', [{ answers: { q0: 3 } }]])).err === 'incomplete');
r = await call('teamCall', [MIA.user, MIA.pin, 'saveMyWEnergy', [{ answers: AP }]]);
ok('… Energy at work too', r.ok && r.wenergy.top.length === 6);
ok('… kept with her team, not on any staff record', !!mem['tests:c_team'].people[mem.staff.find(x => x.username === MIA.user).id].personality && !mem.staff.find(x => x.username === MIA.user).personality);
ok('… and her boot carries her own results', (await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []])).profile.apest.top[0] === 'e');
const LEAD = await call('teamAppJoin', [TOKEN, 'leader', 'tok-lead']);
await call('teamCall', [LEAD.user, LEAD.token, 'saveMyPersonality', [{ type: 'ISTJ', source: 'self', share: false }]]);
await call('teamCall', [LEAD.user, LEAD.token, 'saveMyApest', [{ answers: AP, share: false }]]);
r = await call('teamCall', [LEAD.user, LEAD.token, 'teamTests', []]);
const miaRow = r.people && r.people.find(x => x.name === 'Mia Member');
ok('the team sees what each person shows: Mia’s type, first two gifts and energy', r.ok && miaRow && miaRow.type === 'ENFP' && miaRow.gifts.length === 2 && miaRow.energy.top.length === 2 && miaRow.energy.low.length === 2);
ok('… never answers, scores or a season', !JSON.stringify(r).includes('"answers"') && !JSON.stringify(r).includes('"scores"') && !JSON.stringify(r).includes('season'));
ok('… the leader kept theirs to themselves, so they aren’t listed', !r.people.some(x => x.me));
await call('adminViewAccess', ['uriah', '1234', 'team', ['tests']]);
ok('switched off by an admin, the server refuses the tests', (await call('teamCall', [MIA.user, MIA.pin, 'teamTests', []])).err === 'off' && !(await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []])).profile.personality);
await call('adminViewAccess', ['uriah', '1234', 'team', []]);
r = await call('teamTestsFor', ['ola', '1234', 'c_team']);
ok('staff who work with the team (Outreach Teams) see the same: what each person shared, no more', r.ok && r.people.some(x => x.name === 'Mia Member' && x.type === 'ENFP') && !r.people.some(x => x.me) && !JSON.stringify(r).includes('"answers"') && !JSON.stringify(r).includes('season'));
ok('… someone at the Cafe doesn’t, and nor does a team member through the staff door', (await call('teamTestsFor', ['cora', '1234', 'c_team'])).err === 'not_authorized' && !(await call('teamTestsFor', [MIA.user, MIA.pin, 'c_team'])).ok);
/* staff see a real team's app, read only (Dec 2026, Andrew: "see the view of each of the teams, with their real data, as well as who's
   on it and who's not on it yet") */
{
  const before = JSON.stringify(mem);
  const v = await call('teamAppView', ['ola', '1234', 'c_team']);
  ok('staff who work with the team open its app as its leader opens it: its name, dates, people, outreach', v.ok && v.teamApp && v.team.name === 'Grace Church' && v.team.leader === true && v.team.people.length === 4 && v.outreach && v.outreach.visits.length === 1 && v.team.from === day(-8));
  ok('… with everyone on the team, in the app or not yet', v.view && v.view.joined.length === 4 && v.view.joined.find(p => p.key === 'm1').joined === true && v.view.joined.find(p => p.key === 'leader').joined === true && v.view.joined.find(p => p.key === 'm2').joined === false);
  ok('… never anyone’s own tests, Bible reading or email', JSON.stringify(v.profile) === '{}' && v.bible === null && !JSON.stringify(v).includes('mia@gmail.com') && !JSON.stringify(Object.assign({}, v, { teamTests: null })).includes('ENFP'));
  ok('… but the team’s Our strengths as the team sees it: what each chose to show', v.teamTests && v.teamTests.ok && v.teamTests.people.some(p => p.type === 'ENFP') && !v.teamTests.people.some(p => p.type === 'ISTJ') && !JSON.stringify(v.teamTests).includes('"scores"'));
  ok('… and nothing is written', JSON.stringify(mem) === before);
  ok('someone at the Cafe can’t, nor a team member, nor a wrong PIN, nor with no team named', (await call('teamAppView', ['cora', '1234', 'c_team'])).err === 'not_authorized' && !(await call('teamAppView', [MIA.user, MIA.pin, 'c_team'])).ok && !(await call('teamAppView', ['ola', '9999', 'c_team'])).ok && (await call('teamAppView', ['ola', '1234', ''])).err === 'not_found');
}
ok('… a made-up object as the username is no way in (only the door vouches)', (await call('getBible', [{ s: { id: 'ad' } }, ''])).ok === false);
ok('the staff door still refuses her Bible', (await call('getBible', [MIA.user, MIA.pin])).ok === false);
ok('only an admin sets what teams and students see', (await call('adminViewAccess', ['ola', '1234', 'team', ['bible']])).ok === false && (await call('adminViewAccess', [MIA.user, MIA.pin, 'team', ['bible']])).ok === false);
r = await call('adminViewAccess', ['uriah', '1234']);
ok('an admin reads it: everything on to start, and each kind’s list of parts', r.ok && r.access.team.off.length === 0 && r.access.student.off.length === 0 && r.features.team.includes('bible') && r.features.student.includes('habits'));
r = await call('adminViewAccess', ['uriah', '1234', 'team', ['bible', 'numbers', 'numbers', 'nonsense']]);
ok('turning off Bible and Numbers for teams — unknown parts dropped, no repeats', r.ok && r.access.team.off.join() === 'bible,numbers' && mem.viewAccess.team.byName === 'Uriah Admin');
ok('… a kind that isn’t one is refused', (await call('adminViewAccess', ['uriah', '1234', 'staff', []])).err === 'bad_kind');
const boot2 = await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []]);
ok('her boot says what is off, and carries no verse', boot2.ok && boot2.access.off.join() === 'bible,numbers' && !boot2.votd && !boot2.bible);
ok('… the server refuses what is off (Bible, numbers), the rest still works', (await call('teamCall', [MIA.user, MIA.pin, 'getVerseOfDay', []])).err === 'off' && (await call('teamCall', [MIA.user, MIA.pin, 'bibleSave', ['stop', { plan: 'prayer' }]])).err === 'off' && (await call('teamCall', [MIA.user, MIA.pin, 'teamSaveWeek', [1, { 'People Served': 41 }, {}]])).err === 'off' && (await call('teamCall', [MIA.user, MIA.pin, 'getDuty', ['kitchen', 'nope']])).err === 'bad_week');
await call('adminViewAccess', ['uriah', '1234', 'team', []]);
ok('back on: her Bible is as she left it', (await call('teamCall', [MIA.user, MIA.pin, 'getBible', []])).me.plans.prayer.start === TODAY);

/* ---------- 4b. a school as a group (Dec 2026, Andrew: "the same for the DTS and other training schools") ---------- */
mem['dtsDb:siemreap'] = { schools: [{ id: 'sc27', year: 2027, name: 'Jan', from: '2027-01-11', to: '2027-06-18' }] };
const stu = (o) => Object.assign({ type: 'student', school: 'dts', campus: 'siemreap', portal: { submittedAt: day(-30) }, log: [] }, o);
mem.candidates.push(
  stu({ id: 's_new', name: 'Ana Accepted', stage: 'accepted' }),
  stu({ id: 's_app', name: 'Ben Applied', stage: 'applied' }),
  stu({ id: 's_acct', name: 'Cat Account', stage: 'accepted', staffId: 'app_cat' }),
  stu({ id: 's_gone', name: 'Dan Closed', stage: 'accepted', archived: { at: day(-1) } }),
  stu({ id: 's_dbs', name: 'Eve DBS', school: 'dbs', stage: 'interview' }),
  stu({ id: 's_po', name: 'Pat Poipet', campus: 'poipet', stage: 'accepted' }));
mem.staff.push(mk({ id: 'app_cat', name: 'Cat Account', username: 'cat@gmail.com', email: 'cat@gmail.com', kind: 'applicant', applicant: { type: 'student', school: 'dts', candidateId: 's_acct' } }));
Object.assign(ACCOUNTS, { 'tok-ana': { email: 'ana@gmail.com', sub: 'g-ana' }, 'tok-cat': { email: 'cat@gmail.com', sub: 'g-cat' }, 'tok-other': { email: 'other@gmail.com', sub: 'g-other' } });
ok('someone at the Cafe can’t make a school’s link', !(await call('schoolAppLink', ['cora', '1234', 'siemreap', 'dts:sc27', true])).ok);
let sg = await call('schoolGroups', ['uriah', '1234', 'siemreap']);
const dtsG = sg.groups && sg.groups.find(g => g.key === 'dts:sc27');
ok('the DTS Jan 2027 group: its current applicants — not the closed one, not the other campus', dtsG && dtsG.label === 'DTS · Jan 2027' && dtsG.members.map(m => m.name).join() === 'Ana Accepted,Ben Applied,Cat Account', JSON.stringify(dtsG && dtsG.members.map(m => m.name)));
ok('… and DBS as a group of its own', sg.groups.some(g => g.key === 'dbs' && g.members.length === 1));
r = await call('schoolAppLink', ['uriah', '1234', 'siemreap', 'dts:sc27', true]);
ok('one link for the school, kept only as a hash', r.ok && /^[a-f0-9]{48}$/.test(r.token) && !JSON.stringify(mem.schoolLinks).includes(r.token));
const SCH = r.token;
const si = await call('schoolAppInfo', [SCH]);
ok('the link lists only the accepted students', si.ok && si.school === 'DTS · Jan 2027' && si.people.map(p => p.name).join() === 'Ana Accepted,Cat Account');
ok('someone still applying can’t join yet', (await call('schoolAppJoin', [SCH, 's_app', 'tok-ana'])).err === 'not_yet');
ok('a staff member’s Google is turned away', (await call('schoolAppJoin', [SCH, 's_new', 'tok-mo'])).err === 'staff');
ok('Cat, who applied with a portal account, must use that account’s Google', (await call('schoolAppJoin', [SCH, 's_acct', 'tok-other'])).err === 'not_you');
r = await call('schoolAppJoin', [SCH, 's_acct', 'tok-cat']);
ok('… with it, she is in', r.ok && r.user === 'cat@gmail.com');

/* ---------- 5. the page ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    const t = await rr.text(); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(rs => srv.listen(0, rs));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const FAKE_GSI = `window.google={accounts:{oauth2:{initTokenClient:function(o){return{requestAccessToken:function(){
  setTimeout(function(){ o.callback({access_token:window.__gtok||'tok-max'}); },30); }};}}}};`;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
const open = async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 820 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('https://accounts.google.com/gsi/client', rr => rr.fulfill({ status: 200, contentType: 'text/javascript', body: FAKE_GSI }));
  await page.route('**fonts.g**', rr => rr.abort());
  return { ctx, page };
};
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
let { ctx, page } = await open();
/* a link that doesn't work any more never leads to the staff sign-up by itself */
await page.goto(BASE + '/teams.html?team=' + old, { waitUntil: 'load' });
await page.waitForSelector('#tjErr', { timeout: 15000 });
await page.waitForSelector('#tjSignIn', { timeout: 8000 }).catch(() => {});
ok('a dead link: “Already joined? Sign in to my team’s app”, and staff sign-in only as a small second button', !!(await page.$('#tjSignIn')) && /staff sign-in/i.test(await txt(page, '#tjLeave')) && !/Go to the sign-in page/.test(await txt(page, '#teamJoin')));
await page.click('#tjLeave'); await page.waitForTimeout(400);
await page.evaluate(() => { S.gglNew = { email: 'x@example.org', name: 'X' }; render(); }); await page.waitForTimeout(300);
ok('… the staff screen’s “I’m new” says it is for staff, and warns a phone that came from a team link', /new on staff/.test(await txt(page, '#gglImNew')) && /⚠️/.test(await txt(page, '#gglTeamNote')) && /team leader sent you/.test(await txt(page, '#gglTeamNote')));
await page.evaluate(() => { S.gglNew = null; S.regMode = true; render(); }); await page.waitForTimeout(300);
ok('… and so does Create my profile', /team leader sent you/.test(await txt(page, '#regTeamNote')));
await ctx.close();
({ ctx, page } = await open());
await page.goto(BASE + '/teams.html?team=' + TOKEN, { waitUntil: 'load' });
await page.waitForSelector('#teamJoin [data-tjkey]', { timeout: 15000 });
ok('the link opens “Join Grace Church”, with the team’s names', /Join Grace Church/.test(await txt(page, '#teamJoin')) && (await page.$$('[data-tjkey]')).length === 4);
ok('… Mia is marked as joined already', /Already joined/.test(await txt(page, '[data-tjkey="m1"]')));
ok('… the co-leader is marked as a team leader too, with the crown', /👑 Co Cora/.test(await txt(page, '[data-tjkey="co|0"]')) && /Team leader/.test(await txt(page, '[data-tjkey="co|0"]')));
ok('… and the link is taken out of the address', !/team=/.test(page.url()));
await page.click('[data-tjkey="m2"]'); await page.waitForSelector('#tjGoogle');
await page.click('#tjGoogle');
await page.waitForSelector('#teamHero', { timeout: 15000 }); await page.waitForTimeout(400); if (process.env.TA_SHOTS) await page.screenshot({ path: process.env.TA_SHOTS + '/home.png', fullPage: true });
ok('Max picks his name, Continue with Google — the team’s own view opens', /Hi Max!/.test(await txt(page, '#teamHero')) && /Grace Church/.test(await txt(page, '#teamHero')));
ok('… its own five tabs, drawn like the staff app’s (line icons), its own ☰, and no bell or search', (await page.$$eval('#bottomNav [data-tab]', bs => bs.map(b => b.getAttribute('data-tab')).join())) === 'week,tout,tnums,sched,tres' && (await page.$$('#bottomNav [data-tab] svg')).length === 5 && !!(await page.$('#menuBtn')) && !(await page.$('#bellBtn')) && !(await page.$('#findBtn')));
ok('Home is My Home’s dark card: the widgets (the stay, outreach, numbers, chores, Bible) and quick apps', (await page.$$('#teamHero #teamWidgets .heroW')).length === 5 && !!(await page.$('#teamHero .qaBar #teamKhmerGo')) && await page.$eval('#teamHero', e => e.classList.contains('myHero')));
{ // their own chores and cooking on Home, by their name, as staff see on My Home (Dec 2026, Andrew)
  const line = await page.evaluate(() => { const me = S.me.name; S.sched = { ok: true, week: dutyWeekOf(), now: {
      chores: { layout: 'list', title: 'Morning chores', sections: [{ id: 'b', title: 'Base', rows: [{ id: 'r1', place: 'Rooftop', duty: 'Sweep', people: [me] }] }] },
      kitchen: { layout: 'grid', title: 'Cooking', days: ['mon', 'tue'], rows: [{ id: 'bf', label: 'Breakfast', off: [], span: false }], cells: { 'bf|tue': [me] } } } };
    render(); const el = document.querySelector('#teamHero #schedHome'); return el ? el.textContent : ''; });
  ok('a team member sees their own chore and cooking on Home', /Rooftop/.test(line) && /Breakfast/.test(line), line);
  await page.click('#teamHero #schedMineChore'); await page.waitForTimeout(300);
  ok('… and a tap opens Chores & meals', await page.evaluate(() => S.view === 'sched' && S.schedKind === 'chores'));
  await page.evaluate(() => { S.view = 'week'; render(); });
}
ok('… then what’s coming up, and the team with their initials', !!(await page.$('#teamNext')) && (await page.$$('#teamPeople .teamAv')).length === 4);
await page.click('#menuBtn'); await page.waitForSelector('.drawer');
ok('☰ has the scavenger hunt, their invite QR, the Bible, Learn Khmer, Stay connected, Resources and Log out — nothing of the base', (await page.$$eval('.drawer [data-menu-item]', bs => bs.map(b => b.getAttribute('data-menu-item')).join())).replace(',tcal', '') === 'thunt,tinvite,ttests,tbible,tkhmer,tsoc,tres,teamout', await page.$$eval('.drawer [data-menu-item]', bs => bs.map(b => b.getAttribute('data-menu-item')).join()));
await page.click('#menuCloseBtn'); await page.waitForTimeout(200);
ok('… the team listed, him marked', /Max Member \(you\)/.test(await txt(page, '#teamPeople')));
ok('the verse of the day sits on top of Home', !!(await page.$('#votdStrip')));
await page.click('#teamBibleW'); await page.waitForSelector('#bibBack', { timeout: 8000 }); await page.waitForTimeout(400);
ok('the Bible widget opens the Bible — reading plans, inside the team view', await page.evaluate(() => S.view === 'bible') && /Bible/.test(await txt(page, '#main')) && !errors.some(e => /team|bible/i.test(e)), errors.join(' | '));
await page.click('#bibBack'); await page.waitForTimeout(300);
ok('… ← Home brings him back', await page.evaluate(() => S.view === 'week') && !!(await page.$('#teamHero')));
await page.click('#bottomNav [data-tab="tout"]'); await page.waitForTimeout(300);
ok('Outreach: today’s visit (Worship shows as GP Music), the place and the note', /GP Music/.test(await txt(page, '#main')) && /Old Base/.test(await txt(page, '#main')) && /Bring guitars/.test(await txt(page, '#main')));
/* List | Week | Month (Dec 2026, Andrew: "a calendar view with the month and week view") */
ok('… with List, Week and Month', (await page.$$('#toLook [data-tolook]')).length === 3 && !!(await page.$('[data-tolook="list"].on')));
/* 12-hour times, and where the day is now (Dec 2026, Andrew: "can you not do military time … a line showing where they're at in the time of the day") */
ok('times are 12-hour, not military', /9:00\s?AM\s?–\s?11:00\s?AM/.test(await txt(page, '.toDay.today .toTime')) && !/09:00/.test(await txt(page, '#main')), await txt(page, '.toDay.today .toTime'));
ok('… today’s list has a “Now” line in its place', !!(await page.$('.toDay.today #toNowRow')) && /Now ·/.test(await txt(page, '#toNowRow')));
/* the list opens where the day is (Dec 2026, Andrew: "show it at where the line is currently. Not having to scroll down to see it") */
{ const keep = await page.evaluate(() => JSON.stringify(S.tapp.outreach.visits));
  await page.evaluate(() => { const v = S.tapp.outreach.visits; for (let i = 14; i >= 1; i--) { const d = orAddDays_(todayStr(), -i); v.push({ date: d, from: '09:00', to: '11:00', ministry: 'Visit ' + i, location: 'Place ' + i, note: 'A note for the day' }); }
    window.scrollTo(0, 0); delete OR_LIST_SEEN.to; render(); });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => { const e = document.getElementById('toNowRow').getBoundingClientRect(); return { top: e.top, bottom: e.bottom, h: innerHeight, y: scrollY }; });
  ok('… the list opens at the Now line, not at the first day of the stay', r.y > 200 && r.top > 0 && r.bottom < r.h, JSON.stringify(r));
  await page.evaluate(k => { S.tapp.outreach.visits = JSON.parse(k); window.scrollTo(0, 0); render(); }, keep); }
await page.click('[data-tolook="week"]'); await page.waitForSelector('#toWeek', { timeout: 5000 });
ok('Week: the team’s week, each thing a block at its time, in a box that scrolls both ways', (await page.$$('#toWeek .toBlock')).length >= 1 && /GP Music/.test(await txt(page, '#toWeek')) && await page.$eval('#toWkBox', b => getComputedStyle(b).overflowY) === 'auto');
{ const nm = Number(new Date(Date.now() + 7 * 3600e3).toISOString().slice(11, 13));
  ok('… and a line across today at the time it is now (when it is within the day’s hours)', nm >= 7 && nm < 21 ? !!(await page.$('#toWeek .orWkCol.today #toNowLine')) : true, String(nm)); }
ok('… the week’s hours are 12-hour too', /AM|PM/.test(await txt(page, '#toWeek .orWkHours')));
/* zoom, as on the staff's weeks (Dec 2026, Andrew: "add the zoom to the team app's outreach week") */
ok('… with − / ⤢ Whole week / ＋, starting at 100%', !!(await page.$('#orZoomOut')) && !!(await page.$('#orZoomIn')) && /Whole week/.test(await txt(page, '#orZoomFit')) && /100%/.test(await txt(page, '#orZoomPct')));
{ const h0 = await page.$eval('#toWeek', w => w.scrollHeight);
  await page.click('#orZoomFit'); await page.waitForTimeout(150);
  const fit = await page.$eval('#toWkBox', b => ({ sw: b.scrollWidth, cw: b.clientWidth })), h1 = await page.$eval('#toWeek', w => w.scrollHeight);
  ok('… Whole week fits the week in the box’s width and makes it shorter', fit.sw <= fit.cw + 1 && h1 < h0, JSON.stringify(fit) + ' ' + h0 + '→' + h1);
  ok('… the blocks shrink with it and can still be tapped', (await page.$$('#toWeek .toBlock')).length >= 1 && Number((await txt(page, '#orZoomPct')).replace('%', '')) < 100);
  for (let i = 0; i < 12; i++) { const d = await page.$('#orZoomIn[disabled]'); if (d) break; await page.click('#orZoomIn'); }
  ok('… ＋ stops at 180%', /180%/.test(await txt(page, '#orZoomPct')) && !!(await page.$('#orZoomIn[disabled]')));
  await page.evaluate(() => { localStorage.removeItem('gp-or-zoom'); OR_ZC = null; render(); }); await page.waitForSelector('#toWeek'); }
/* no swipe: ‹ › change the week (Dec 2026, Andrew: the sliding "is not really working half the time") */
{ const w0 = await txt(page, '#toWkTitle');
  const sent = await page.evaluate(() => { try {
    const el = document.querySelector('#toWkBox'), r = el.getBoundingClientRect(), x0 = r.left + r.width / 2, y = r.top + 60;
    const T = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [T(x0)], changedTouches: [T(x0)], bubbles: true, cancelable: true }));
    for (let i = 1; i <= 6; i++) el.dispatchEvent(new TouchEvent('touchmove', { touches: [T(x0 - 200 * i / 6)], changedTouches: [T(x0 - 200 * i / 6)], bubbles: true, cancelable: true }));
    el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [T(x0 - 200)], bubbles: true, cancelable: true })); return true; } catch (e) { return false; } });
  await page.waitForTimeout(300);
  ok('… a sideways swipe no longer changes the week', !sent || await txt(page, '#toWkTitle') === w0, String(sent));
  ok('… and the swipe code is gone', await page.evaluate(() => typeof orSwipe_ === 'undefined')); }
if (process.env.OR_SHOTS) { await page.$eval('#toLook', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/teamweek.png' }); }
await page.click('#toWeek .toBlock:not(.toBase)'); await page.waitForSelector('#toSel', { timeout: 5000 });
ok('… a tap on one shows it underneath: the place and the note', /Old Base/.test(await txt(page, '#toSel')) && /Bring guitars/.test(await txt(page, '#toSel')));
await page.click('[data-tolook="month"]'); await page.waitForSelector('#toMonth', { timeout: 5000 });
ok('Month: the days of the stay marked, with how many things a day', (await page.$$('#toMonth .toMDay.stay')).length >= 1 && (await page.$$('#toMonth .orCalN')).length >= 1);
if (process.env.OR_SHOTS) { await page.$eval('#toLook', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.OR_SHOTS + '/teammonth.png' }); }
{ const d = await page.$eval('#toMonth .orCalN', e => e.closest('[data-tomday]').getAttribute('data-tomday'));
  await page.click('[data-tomday="' + d + '"]'); await page.waitForTimeout(200);
  ok('… a tap on a day lists it underneath', (await page.$eval('#toSelDay', e => e.getAttribute('data-today'))) === d && (await page.$$('#toSelDay .toVisit')).length >= 1); }
await page.click('[data-tolook="list"]'); await page.waitForTimeout(200);
await page.click('#bottomNav [data-tab="tnums"]'); await page.waitForTimeout(300);
ok('Numbers: the weeks, week 1 in, week 3 not open yet', /✓ In/.test(await txt(page, '[data-tnweek="1"]')) && /Opens/.test(await txt(page, '[data-tnweek="3"]')));
await page.waitForSelector('[data-tmsave="2"]', { timeout: 5000 });
ok('… fewer boxes: no gospel presentations, hours of service, kids’ total or men / women reached', !(await page.$('[data-tmv="2|Gospel Presentations Given"]')) && !(await page.$('[data-tmv="2|Community Service Hours"]')) && !(await page.$('[data-tmv="2|Total Kids"]')) && !(await page.$('[data-tmr]')));
await page.fill('[data-tmv="2|People Served"]', '25'); await page.fill('[data-tmv="2|Boys Reached"]', '8'); await page.fill('[data-tmv="2|Girls Reached"]', '5');
ok('… the children are boys and girls, the total adding up as they type', (await txt(page, '[data-tnweek="2"] [data-kidstot]')) === '13');
await page.click('[data-tmsave="2"]'); await page.waitForTimeout(800);
ok('… he saves week 2: it’s in', trip().weeks['2'] && trip().weeks['2'].metrics['People Served'] === 25 && trip().weeks['2'].metrics['Total Kids'] === 13 && /✓ In/.test(await txt(page, '[data-tnweek="2"]')), JSON.stringify(trip().weeks['2']));
await page.click('#bottomNav [data-tab="tres"]'); await page.waitForTimeout(300);
ok('Resources: the emergency numbers to call, the apps', /117/.test(await txt(page, '#tRes')) && /Grab/.test(await txt(page, '#tRes')) && !!(await page.$('#tRes a[href="tel:117"]')));
await page.waitForSelector('#tSoc svg.gpQr', { timeout: 8000 });
ok('… Stay connected: Facebook and Telegram, each with a QR code — never an empty or a refused one', (await page.$$('#tSoc [data-tsoc]')).length === 2 && (await page.$$('#tSoc svg.gpQr')).length === 2 && await page.$eval('[data-tsoc="r_telegram"]', e => e.getAttribute('data-tsockind')) === 'telegram' && !!(await page.$('[data-tsoc="r_facebook"] a[href="https://facebook.com/ywamgp-test"]')));
const qrDecodes = await page.evaluate(() => { const q = qrcode(0, 'M'); q.addData('https://t.me/ywamgp_test'); q.make(); const d = document.querySelector('[data-tsoc="r_telegram"] svg path').getAttribute('d'); let n = 0; for (let r = 0; r < q.getModuleCount(); r++) for (let c = 0; c < q.getModuleCount(); c++) if (q.isDark(r, c)) n++; return (d.match(/M/g) || []).length === n; });
ok('… the code drawn is the address itself', qrDecodes);
await page.click('[data-tqr="r_telegram"]'); await page.waitForSelector('#tQrSheet svg.gpQr');
ok('… a tap makes the code big, to hold up to someone', /YWAM GP on Telegram/.test(await txt(page, '#tQrSheet')) && /t\.me\/ywamgp_test/.test(await txt(page, '#tQrSheet')) && (await page.$eval('#tQrSheet svg', e => e.getBoundingClientRect().width)) > 250);
await page.click('#tQrClose'); await page.waitForTimeout(200);
ok('… and Done puts it away', !(await page.$('#tQrSheet')));
await page.click('#tResKhmer'); await page.waitForSelector('#khBack', { timeout: 8000 }); await page.waitForTimeout(600);
ok('Learn Khmer opens inside the team view, Resources still marked', await page.evaluate(() => S.view === 'khmer') && !!(await page.$('#bottomNav [data-tab="tres"].on')));
await page.waitForSelector('[data-khlevel]', { timeout: 8000 }).catch(() => {});
ok('… with its lists to learn', (await page.$$('[data-khlevel]')).length >= 3);
ok('… and nothing of the base was asked for', !errors.some(e => /team/.test(e)));
await page.click('#khBack'); await page.waitForTimeout(300);
ok('… Back returns to Resources', await page.evaluate(() => S.view === 'tres'));
await page.click('#bottomNav [data-tab="week"]'); await page.waitForTimeout(300);
ok('Our team has Learn Khmer and Stay connected on it', !!(await page.$('#teamKhmerGo')) && !!(await page.$('#teamSocGo')));
await page.evaluate(() => { S.kh.area = 'test'; S.view = 'khmer'; render(); });
ok('… the level test says nothing about sending it to staff', !(await page.$('.khTestShare')) && await page.evaluate(() => !khCanSeeLevels_()));
await page.evaluate(() => { S.kh.area = 'vocab'; S.view = 'tres'; render(); });
await page.click('#bottomNav [data-tab="sched"]'); await page.waitForTimeout(900);
ok('Chores & meals: this week’s, read only', /isn’t out yet|Weekly schedules/.test(await txt(page, '#main')) && !(await page.$('#schedEdit')));
await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#teamHero', { timeout: 15000 });
ok('opened again: straight back to the team view', /Hi Max!/.test(await txt(page, '#teamHero')));
mem.viewAccess = { team: { off: ['bible', 'numbers'] } };
await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#teamHero', { timeout: 15000 });
ok('an admin switched off Bible and Numbers: no verse, no Bible or Numbers widget, no Numbers tab', !(await page.$('#votdStrip')) && !(await page.$('#teamBibleW')) && !(await page.$('#teamWNums')) && (await page.$$eval('#bottomNav [data-tab]', bs => bs.map(b => b.getAttribute('data-tab')).join())) === 'week,tout,sched,tres');
await page.evaluate(() => { S.view = 'bible'; render(); });
ok('… and the Bible can’t be opened by hand', await page.evaluate(() => S.view === 'week'));
await page.click('#menuBtn'); await page.waitForSelector('.drawer');
ok('… nor is it in ☰', !(await page.$('.drawer [data-menu-item="tbible"]')));
await page.click('#menuCloseBtn'); await page.waitForTimeout(200);
delete mem.viewAccess;
await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#teamHero', { timeout: 15000 });
ok('nothing scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
await page.evaluate(() => localStorage.setItem('gp-ask-test', '1'));
await page.click('#menuBtn'); await page.click('#teamOut'); await page.waitForSelector('#askYes'); await page.click('#askYes'); await page.waitForTimeout(500);
ok('Log out: back to the sign-in, the team’s sign-in gone from the phone', !(await page.$('#teamHero')) && await page.evaluate(() => localStorage.getItem('gp-team') === null));
await ctx.close();

/* the Teams Database card, for Outreach Teams' people: the link, and each team's weeks */
({ ctx, page } = await open());
await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'ola', pin: '1234' })); });
await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('nav.bottom button', { timeout: 15000 });
const card = await page.evaluate((tr) => teamCardHtml_(tr, true, 'siemreap'), trip());
ok('the Teams Database card has the team app link and their numbers week by week', /data-tappopen="c_team"/.test(card) && /Their numbers, week by week \(2\)/.test(card) && /People Served/.test(card));
await page.evaluate(() => { S.view = 'teamsdb'; render(); });
await page.waitForSelector('[data-tappopen="c_team"]', { timeout: 15000 });
await page.click('[data-tappopen="c_team"]'); await page.waitForSelector('[data-tappmake]', { timeout: 8000 });
ok('… on the Teams Database, opening it shows who has joined', /3 of 4 have joined/.test(await txt(page, '.tAppLink')), await txt(page, '.tAppLink'));
ok('… and who, by name: those in ticked, the leader among them', /✓ Leader Lee/.test(await txt(page, '[data-tappwho="c_team"]')) && /Co Cora/.test(await txt(page, '[data-tappwho="c_team"]')) && !/✓ Co Cora/.test(await txt(page, '[data-tappwho="c_team"]')));
await page.click('[data-tfixopen="c_team"]'); await page.waitForSelector('[data-tfix="c_team"] [data-tfixsel]');
ok('… with Fix a name there too', /mia@gmail\.com/.test(await txt(page, '[data-tfix="c_team"]')) && !/Leader Lee/.test(await txt(page, '[data-tfix="c_team"]')));
if (process.env.TA_SHOTS) await (await page.$('.tAppLink')).screenshot({ path: process.env.TA_SHOTS + '/fixname-db.png' });
await page.click('[data-tfixclose="c_team"]');
ok('… a co-leader reads as a leader there', /Co Cora · Leader/.test(await txt(page, '[data-tappwho="c_team"]')));
await page.evaluate(() => localStorage.setItem('gp-ask-test', '1'));
await page.click('[data-tappmake]'); await page.waitForSelector('#askYes'); await page.click('#askYes'); await page.waitForSelector('.tAppUrl', { timeout: 8000 });
ok('… and makes a new link to copy or share', /teams\.html\?team=[a-f0-9]{48}$/.test(await page.$eval('.tAppUrl', e => e.value)));
await page.click('[data-ttstaffopen="c_team"]'); await page.waitForSelector('[data-ttstaff="c_team"] .teamTestRow', { timeout: 8000 });
ok('… and “Their strengths” shows what each person on the team chose to show', /Mia Member/.test(await txt(page, '[data-ttstaff="c_team"]')) && /ENFP/.test(await txt(page, '[data-ttstaff="c_team"]')));
await ctx.close();

/* Admin → User view → What they can see: the ticks, saved at once */
({ ctx, page } = await open());
await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'uriah', pin: '1234' })); });
await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('nav.bottom button', { timeout: 15000 });
await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'uview'; render(); });
await page.waitForSelector('[data-uvacc="team|bible"]', { timeout: 10000 });
ok('Admin → User view lists what teams and students can see, everything ticked', (await page.$$('[data-uvacc^="team|"]')).length === 11 && (await page.$$('[data-uvacc^="student|"]')).length === 10 && (await page.$$eval('[data-uvacc]', bs => bs.every(b => b.checked))));
await page.click('[data-uvacc="team|bible"]'); await page.waitForTimeout(700);
ok('… untick the Bible for teams: saved at once, by the admin', mem.viewAccess && mem.viewAccess.team.off.join() === 'bible' && mem.viewAccess.team.byName === 'Uriah Admin');
await page.click('[data-uvacc="student|habits"]'); await page.waitForTimeout(700);
ok('… and Habits for students', mem.viewAccess.student.off.join() === 'habits' && mem.viewAccess.team.off.join() === 'bible');
await page.click('[data-uvacc="team|bible"]'); await page.click('[data-uvacc="student|habits"]'); await page.waitForTimeout(900);
ok('… ticked again: on again', mem.viewAccess.team.off.length === 0 && mem.viewAccess.student.off.length === 0);
ok('… fits a phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
await ctx.close();

/* the portal: the leader's card, and a team member sent to the app */
({ ctx, page } = await open());
await page.addInitScript(() => { localStorage.setItem('gp-portal', JSON.stringify({ user: 'leader@e.com', pin: '1234' })); });
await page.goto(BASE + '/portal.html', { waitUntil: 'load' }); await page.waitForSelector('#tappCard', { timeout: 15000 });
ok('the leader’s portal has “Your team in the YWAM GP app”', /Your team in the YWAM GP app/i.test(await txt(page, '#tappCard')));
await page.click('#tappLoad'); await page.waitForSelector('#tappMake', { timeout: 8000 });
page.once('dialog', d => d.accept());
await page.click('#tappMake'); await page.waitForSelector('#tappUrl', { timeout: 8000 });
ok('… Make the link: a teams.html?team= link to copy, and who has joined', /teams\.html\?team=[a-f0-9]{48}$/.test(await page.$eval('#tappUrl', e => e.value)) && /have joined/.test(await txt(page, '#tappJoined')));
ok('both links sit together under “Links to send your team”, above “Where you are”', await page.evaluate(() => { const l = document.getElementById('teamLinks'), tl = document.getElementById('timeline'); return !!l && !!l.querySelector('#tappCard') && !!l.querySelector('#signLinkCard') && !!tl && (l.compareDocumentPosition(tl) & Node.DOCUMENT_POSITION_FOLLOWING) > 0; }));
ok('… the legal-documents card asks “See who has signed”', /See who has signed/.test(await txt(page, '#slShow')));
await page.click('#slShow'); await page.waitForSelector('#slTally', { timeout: 8000 });
ok('… it shows who has signed and says the outreach teams staff sent the link — no button to make one', /have signed everything/.test(await txt(page, '#slTally')) && /outreach teams staff sent you this link/i.test(await txt(page, '#signStaffOnly')) && !(await page.$('#slMake')) && !(await page.$('#slUrl')));
await ctx.close();
/* staff: the same card first on the team's record */
({ ctx, page } = await open());
await page.addInitScript(() => { localStorage.setItem('gp-portal', JSON.stringify({ user: 'uriah', pin: '1234' })); });
await page.goto(BASE + '/portal.html?open=c_team', { waitUntil: 'load' });
await page.waitForSelector('#teamLinks', { timeout: 15000 });
ok('staff: the team’s record opens with “Links to send the team” — the app link and the signing link', /Links to send the team/i.test(await txt(page, '#teamLinks')) && !!(await page.$('#teamLinks #tappCard')) && !!(await page.$('#teamLinks #signLinkCard')));
await page.click('#slShow'); await page.waitForSelector('#slMake, #slTally', { timeout: 8000 });
ok('… and shows where the signing stands, with Make a new signing link for an admin', /have signed everything/.test(await txt(page, '#signLinkCard')) && /A link was made/.test(await txt(page, '#signLinkCard')) && !!(await page.$('#slMake')) && !(await page.$('#signStaffOnly')));
await page.click('#tappLoad'); await page.waitForSelector('#tappWho', { timeout: 8000 });
ok('… the app card lists everyone on the team, those not in the app yet first', (await page.$$('#tappWho [data-tappwho]')).length === 4 && /Not yet/.test(await txt(page, '#tappWho [data-tappwho]:first-child')) && /In the app/.test(await txt(page, '#tappWho [data-tappwho="m1"]')));
await page.goto(BASE + '/portal.html?open=c_mix', { waitUntil: 'load' }); await page.waitForSelector('#tappLoad', { timeout: 15000 });
await page.click('#tappLoad'); await page.waitForSelector('[data-tfixopen]', { timeout: 8000 }); await page.click('[data-tfixopen]'); await page.waitForSelector('[data-tfixsel]');
if (process.env.TA_SHOTS) await (await page.$('#tappCard')).screenshot({ path: process.env.TA_SHOTS + '/fixname.png' });
{ const id = mem.staff.find(x => x.email === 'ada@gmail.com').id;
  ok('Fix a name on the record: each Google account with its name chosen', (await page.$$('.tFixRow')).length === 2 && await page.$eval('[data-tfixsel="' + id + '"]', e => e.value) === 'x2');
  await page.selectOption('[data-tfixsel="' + id + '"]', 'x1'); await page.click('[data-acct="' + id + '"]'); await page.waitForTimeout(700);
  ok('… choosing the right name and Save puts it right', mem.staff.find(x => x.id === id).name === 'Ada One' && await page.$eval('[data-tfixsel="' + id + '"]', e => e.value) === 'x1'); }
await page.goto(BASE + '/portal.html?open=c_team', { waitUntil: 'load' }); await page.waitForSelector('#tappSee', { timeout: 15000 });
await page.click('#tappSee');
await page.waitForURL(/teams\.html\?teamview=1/, { timeout: 15000 }); await page.waitForSelector('#teamHero', { timeout: 15000 }); await page.waitForTimeout(300);
if (process.env.TA_SHOTS) await page.screenshot({ path: process.env.TA_SHOTS + '/teamview.png', fullPage: true });
ok('👁 See their team app: the team’s own Home with its real data, under a bar saying whose it is', /Grace Church/.test(await txt(page, '#teamHero')) && /Grace Church’s app as they see it/.test(await txt(page, '#tvBar')) && (await page.$$eval('#bottomNav [data-tab]', bs => bs.length)) === 5);
ok('… with how many of the team are in the app', /3 of 4 have joined the app/.test(await txt(page, '#tvWho')));
await page.click('#tvWhoBtn'); await page.waitForTimeout(200);
ok('… a tap lists who is in and who isn’t yet', /Not in the app yet · 1/.test(await txt(page, '#tvWho')) && /Co Cora/.test(await txt(page, '[data-tvwho="co|0"]')) && !(await page.$('[data-tvwho="co|0"].in')) && !!(await page.$('[data-tvwho="m2"].in')) && !!(await page.$('[data-tvwho="m1"].in')));
await page.evaluate(() => teamTestsOpen_()); await page.waitForTimeout(300);
ok('… its Our strengths shows what the team has shared', /ENFP/.test(await txt(page, '#teamTestsTeam')));
{ const t2 = mem['tests:c_team']; const mid = mem.staff.find(x => x.username === MIA.user).id;
  t2.people.zz = { name: 'New Member', personality: { type: 'ESTP', share: true } }; mem['tests:c_team'] = t2; }
await page.click('#tvRefresh'); await page.waitForTimeout(800);
ok('… and ↻ Refresh shows what the team did since: a new strengths result', /ESTP/.test(await txt(page, '#teamTestsTeam')));
await page.click('[data-tab="tout"]'); await page.waitForTimeout(300);
ok('… its outreach schedule is the real one', /Bring guitars|Old Base/.test(await txt(page, '#main')));
await page.click('#tvBack');
await page.waitForURL(/portal\.html/, { timeout: 15000 }); await page.waitForSelector('#teamLinks', { timeout: 15000 });
ok('… and Back to the portal returns to the team’s record', !!(await page.$('#tappCard')));
await ctx.close();
({ ctx, page } = await open());
await page.addInitScript((m) => { localStorage.setItem('gp-portal', JSON.stringify(m)); }, MIA);
await page.goto(BASE + '/portal.html', { waitUntil: 'load' });
await page.waitForURL(/teams\.html\?teamapp=1/, { timeout: 15000 }); await page.waitForSelector('#teamHero', { timeout: 15000 });
ok('Mia opening the portal lands in the team’s view of the app', /Hi Mia!/.test(await txt(page, '#teamHero')));
await ctx.close();

/* the portal: a school's tab shows its groups and makes the link */
({ ctx, page } = await open());
await page.addInitScript(() => { localStorage.setItem('gp-portal', JSON.stringify({ user: 'uriah', pin: '1234' })); });
await page.goto(BASE + '/portal.html?what=dts', { waitUntil: 'load' }); await page.waitForSelector('#sgCard', { timeout: 15000 });
await page.click('#sgLoad'); await page.waitForSelector('[data-sgopen="dts:sc27"]', { timeout: 8000 });
ok('on the portal’s DTS tab: “DTS · Jan 2027” with its applicants and who is in the app', /DTS · Jan 2027/.test(await txt(page, '#sgCard')) && /3 applicants · 2 accepted · 1 in the app/.test(await txt(page, '#sgCard')), await txt(page, '#sgCard'));
await page.click('[data-sgopen="dts:sc27"]'); await page.waitForSelector('[data-sgmake="dts:sc27"]');
ok('… opened, the names', /Ben Applied/.test(await txt(page, '[data-sggroup="dts:sc27"]')));
page.once('dialog', d => d.accept());
await page.click('[data-sgmake="dts:sc27"]'); await page.waitForSelector('.sgUrl', { timeout: 8000 });
const SURL = await page.$eval('.sgUrl', e => e.value);
ok('… and makes the school’s link', /teams\.html\?school=[a-f0-9]{48}$/.test(SURL));
await ctx.close();
/* a student opens the school's link */
({ ctx, page } = await open());
await page.addInitScript(() => { window.__gtok = 'tok-ana'; });
await page.goto(SURL.replace(/^https?:\/\/[^/]+/, BASE), { waitUntil: 'load' });
await page.waitForSelector('#teamJoin [data-tjkey]', { timeout: 15000 });
ok('the school’s link: “Join DTS · Jan 2027”, the accepted students', /Join DTS · Jan 2027/.test(await txt(page, '#teamJoin')) && (await page.$$('[data-tjkey]')).length === 2);
await page.click('[data-tjkey="s_new"]'); await page.waitForSelector('#tjGoogle'); await page.click('#tjGoogle');
await page.waitForFunction(() => window.S && S.student && S.me && S.me.student, null, { timeout: 15000 });
const ana = mem.staff.find(x => x.email === 'ana@gmail.com');
ok('… Ana (no portal account yet) picks her name, Continue with Google: an account joined to her application, and the student app', !!ana && ana.applicant.candidateId === 's_new' && mem.candidates.find(c => c.id === 's_new').staffId === ana.id && await page.evaluate(() => S.student === true && localStorage.getItem('gp-student') !== null));
await ctx.close();

/* Our strengths, on Mia's phone */
({ ctx, page } = await open());
await page.addInitScript(([u, p]) => { try { localStorage.setItem('gp-team', JSON.stringify({ user: u, pin: p })); } catch (e) {} }, [MIA.user, MIA.pin]);
await page.goto(BASE + '/teams.html?teamapp=1', { waitUntil: 'load' });
await page.waitForSelector('#teamTestsGo', { timeout: 15000 });
await page.click('#teamTestsGo');
await page.waitForSelector('#teamTestsTeam .teamTestRow', { timeout: 10000 });
ok('Home’s Strengths quick app opens Our strengths: her four tests, and the team', (await page.$$('#teamMyTests .testRow')).length === 4 && /ENFP/.test(await txt(page, '#teamMyTests')) && /Mia Member/.test(await txt(page, '#teamTestsTeam')));
await page.click('#pSeeMine'); await page.waitForTimeout(300);
ok('… her type opens on the staff app’s own page, with no ministry or season', /ENFP/.test(await txt(page, '#main')) && !(await page.$('[data-pseason]')));
await page.click('#ptypeBack'); await page.waitForSelector('#teamMyTests', { timeout: 5000 });
await page.click('#gsStart'); await page.waitForTimeout(300);
ok('… the strengths test starts as staff have it', !!(await page.$('#gsBegin')));
await page.click('#gsBack'); await page.waitForSelector('#teamMyTests', { timeout: 5000 });
await page.click('#testApest'); await page.waitForTimeout(300);
ok('… the fivefold gifts show her result, back to Our strengths', /Evangelist/i.test(await txt(page, '#main')) && !!(await page.$('#testsHome')));
await page.click('#testsHome'); await page.waitForSelector('#teamMyTests', { timeout: 5000 });
await ctx.close();
/* the portal asks Pia (PIN, no Google) to connect Google before anything else */
({ ctx, page } = await open());
await page.addInitScript(() => { try { localStorage.setItem('gp-portal', JSON.stringify({ user: 'pia', pin: '1234' })); } catch (e) {} window.__gtok = window.__gtok || 'tok-mia'; });
await page.goto(BASE + '/portal.html', { waitUntil: 'load' });
await page.waitForSelector('#pgStep', { timeout: 15000 });
ok('signed in with a PIN, the portal opens on “Sign in with Google from now on”, nothing else', /Sign in with Google from now on/.test(await txt(page, '#pgStep')) && !(await page.$('#applicantNav')) && !(await page.$('#pgSkip')));
await page.click('#pgConnect');
await page.waitForSelector('#pgSkip', { timeout: 10000 });
ok('… a Google account that is someone else’s: refused, and only now “Continue for now”', /another account/.test(await txt(page, '#msg')) && !mem.staff.find(x => x.id === 'app_pia').google);
await page.evaluate(() => { window.__gtok = 'tok-pia'; });
await page.click('#pgConnect');
await page.waitForSelector('#applicantNav', { timeout: 10000 });
ok('… her own: connected, and her application opens', mem.staff.find(x => x.id === 'app_pia').google.sub === 'g-pia' && !(await page.$('#pgStep')));
await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#applicantNav', { timeout: 15000 }); await page.waitForTimeout(600);
ok('… and it doesn’t ask again', !(await page.$('#pgStep')));
await ctx.close();
({ ctx, page } = await open());
await page.addInitScript(() => { try { localStorage.setItem('gp-portal', JSON.stringify({ user: 'pat', pin: '1234' })); localStorage.setItem('gp-portal-ggl-skip', 'x'); } catch (e) {} });
await page.goto(BASE + '/portal.html', { waitUntil: 'load' });
await page.waitForSelector('#applicantNav', { timeout: 15000 }); await page.waitForTimeout(600);
ok('Pat, who already connected Google, isn’t asked', !(await page.$('#pgStep')));
await ctx.close();

/* who has joined (Dec 2026, Andrew: "the leaders already made the account … but it says 0/15") */
const NOJOIN = { id: 'c_fresh', type: 'team', campus: 'siemreap', stage: 'applied', name: 'Fresh Leader', staffId: 'app_fresh', portal: { submittedAt: day(-2), appJoined: {}, form: { answers: { teamName: 'Fresh Team', leaderName: 'Fresh Leader', coLeaders: [{ name: 'Lexus Co' }] } } } };
mem.candidates.push(NOJOIN);
ok('the team’s own leader counts as joined before anyone opens the link — their account is the one that applied', (await call('teamAppLink', ['ola', '1234', 'c_fresh'])).people.filter(p => p.joined).map(p => p.key).join() === 'leader');
/* someone who made a portal account of their own first, and sent nothing, joins the team with it */
Object.assign(ACCOUNTS, { 'tok-dana': { email: 'dana@gmail.com', sub: 'g-dana' }, 'tok-sent': { email: 'sent@gmail.com', sub: 'g-sent' } });
mem.staff.push(mk({ id: 'app_dana', name: 'Dana Draft', username: 'dana@gmail.com', email: 'dana@gmail.com', kind: 'applicant', applicant: { type: 'team', candidateId: 'c_dana' } }),
  mk({ id: 'app_sent', name: 'Sam Sent', username: 'sent@gmail.com', email: 'sent@gmail.com', kind: 'applicant', applicant: { type: 'volunteer', candidateId: 'c_sent' } }));
mem.candidates.push({ id: 'c_dana', type: 'team', campus: 'siemreap', stage: 'new', name: 'Dana Draft', staffId: 'app_dana', portal: {} },
  { id: 'c_sent', type: 'volunteer', campus: 'siemreap', stage: 'applied', name: 'Sam Sent', staffId: 'app_sent', portal: { submittedAt: day(-3) } });
const FTOK = (await call('teamAppLink', ['ola', '1234', 'c_fresh', true])).token;
ok('someone with an application of their own already sent in still can’t join another team with that account', (await call('teamAppJoin', [FTOK, 'co|0', 'tok-sent'])).err === 'other_account');
r = await call('teamAppJoin', [FTOK, 'co|0', 'tok-dana']);
ok('… but someone whose own portal account sent nothing joins the team with it: in the team app, their draft left as it was', r.ok && mem.staff.find(x => x.id === 'app_dana').teamMember.candId === 'c_fresh' && !!mem.candidates.find(c => c.id === 'c_dana') && (await call('teamCall', [r.user, r.token, 'getMyBoot', []])).team.name === 'Fresh Team');
ok('a co-leader is a team leader in the app too', (await call('teamCall', [r.user, r.token, 'getMyBoot', []])).team.leader === true && (await call('teamCall', [r.user, r.token, 'getMyBoot', []])).staff.role === 'Team leader');
ok('… and they count as joined', (await call('teamAppLink', ['ola', '1234', 'c_fresh'])).people.filter(p => p.joined).map(p => p.key).sort().join() === 'co|0,leader');

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
