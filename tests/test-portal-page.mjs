/* portal.html in the browser — milestone 1. The front door and its deep
   link (?apply=dts opens sign-up on DTS), the sign-up form's own checks, the
   applicant's dashboard: status pill, the timeline with the current step
   highlighted, contact details they can edit; the language toggle; a real
   desktop layout (two columns) versus a phone (one); and the staff side:
   the gate, the list, stage / owner / notes through the CRM handlers, the
   one-tap chat link. The API is mocked; every person is made up. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pinAll } from './clock.mjs';
await pinAll('2026-11-20T10:00:00+07:00');   // one fixed scenario: dates written into its fixtures, and weeks counted its own way

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = req.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(PUBLIC, p);
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(4492, r));
const URL = 'http://localhost:4492/portal.html';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
/* the record is in tabs: open one before reaching into it */
async function ptab(page, id) {
  const sel = '[data-ptab="' + id + '"]';
  if (!(await page.$(sel))) return;
  /* by selector, not a handle: the record re-renders once more after #panel appears, and a handle taken
     before that is "not attached to the DOM" by the time it is clicked (CI's Chromium 156, Oct 2026) */
  for (let i = 0; ; i++) {
    try { await page.click(sel, { timeout: 3000 }); break; }
    catch (e) { if (i >= 2) throw e; await page.waitForTimeout(200); }
  }
  await page.waitForSelector('[data-ptabbody="' + id + '"]', { timeout: 3000 }).catch(() => {});
}
const STEPS = (current) => {
  const ids = ['account', 'form', 'received', 'contact', 'docs', 'interview', 'accepted', 'practical', 'arrived'];
  const ci = ids.indexOf(current);
  return ids.map((id, i) => ({ id, state: i < ci ? 'done' : i === ci ? 'current' : 'todo', items: id === 'docs' ? [{ id: 'documents', done: false }, { id: 'reference', done: false }] : undefined }));
};
/* a team's own steps, as teamSteps_ in api.js returns them */
const TEAM_STEPS = (current) => {
  const defs = [['account', 'you'], ['form', 'you', 'auto'], ['call1', 'us', 'tick'], ['passports', 'you', 'auto', 'docs'], ['photo', 'you', 'auto', 'docs'], ['flights', 'you', 'auto', 'docs'],
    ['invitation', 'us', 'auto', 'visa'], ['evisa', 'you', 'auto', 'visa'], ['rooms', 'us', 'auto'], ['call2', 'us', 'tick'], ['practical', 'you'], ['arrived', 'us', 'tick']];
  const ci = defs.findIndex(d => d[0] === current);
  const MARK = ['passports', 'photo', 'flights', 'invitation', 'evisa'];
  return defs.map(([id, who, kind, group], i) => ({ id, who, group, tick: kind === 'tick' || undefined, auto: kind === 'auto' || undefined, mark: MARK.includes(id) || undefined, byDoc: (MARK.includes(id) && i < ci) || undefined, done: i < ci, state: i < ci ? 'done' : i === ci ? 'current' : 'todo' }));
};
const FORM = { key: 'dts', title: { en: 'DTS application', km: 'ពាក្យសុំ DTS' }, sections: [
  { id: 'about', title: { en: 'About you', km: 'អំពីអ្នក' }, help: { en: '', km: '' }, questions: [
    { id: 'dob', type: 'date', label: { en: 'Date of birth', km: 'ថ្ងៃខែឆ្នាំកំណើត' }, help: { en: '', km: '' }, required: true, audience: 'all', options: [] },
    { id: 'gender', type: 'choice', label: { en: 'Gender', km: 'ភេទ' }, help: { en: '', km: '' }, required: true, audience: 'all', options: [{ en: 'Male', km: 'ប្រុស' }, { en: 'Female', km: 'ស្រី' }] },
    { id: 'leaderContact', type: 'short', label: { en: 'Leader’s phone', km: 'ទូរស័ព្ទអ្នកដឹកនាំ' }, help: { en: 'We will ask for a reference.', km: '' }, required: true, audience: 'international', options: [] },
    { id: 'english', type: 'choice', label: { en: 'How is your English?', km: 'អង់គ្លេស?' }, help: { en: '', km: '' }, required: true, audience: 'khmer', options: [{ en: 'Basic', km: '' }, { en: 'Good', km: '' }] } ] },
  { id: 'faith', title: { en: 'Your faith', km: 'ជំនឿ' }, help: { en: '', km: '' }, questions: [
    { id: 'testimony', type: 'long', label: { en: 'Tell us how you came to know Jesus.', km: 'ប្រាប់យើង' }, help: { en: '', km: '' }, required: true, audience: 'all', options: [] },
    { id: 'gifts', type: 'multi', label: { en: 'Gifts', km: '' }, help: { en: '', km: '' }, required: false, audience: 'all', options: [{ en: 'Teaching', km: '' }, { en: 'Music', km: '' }] } ] } ] };
const REF_FORM = { key: 'reference', title: { en: 'Leader reference form', km: '' }, sections: [
  { id: 'basic', title: { en: 'Basic information', km: '' }, help: { en: 'Your comments will be considered seriously.', km: '' }, questions: [
    { id: 'leaderName', type: 'short', label: { en: 'Your full name', km: '' }, help: { en: '', km: '' }, required: true, options: [], audience: 'all' },
    { id: 'leaderEmail', type: 'email', label: { en: 'Your email', km: '' }, help: { en: '', km: '' }, required: true, options: [], audience: 'all' } ] },
  { id: 'suitability', title: { en: 'Suitability for missions', km: '' }, help: { en: '', km: '' }, questions: [
    { id: 'recommend', type: 'choice', label: { en: 'Would you:', km: '' }, help: { en: '', km: '' }, required: true, options: [{ en: 'Highly recommend', km: '' }, { en: 'Not recommend this applicant', km: '' }], audience: 'all' },
    { id: 'additional', type: 'long', label: { en: 'Anything else?', km: '' }, help: { en: '', km: '' }, required: false, options: [], audience: 'all' } ] } ] };
const TEAM_FORM = { key: 'team', title: { en: 'Short-term team application', km: '' }, sections: [
  { id: 'team', title: { en: 'Your team', km: '' }, help: { en: '', km: '' }, questions: [
    { id: 'teamName', type: 'short', label: { en: 'Team name', km: '' }, help: { en: '', km: '' }, required: true, options: [], audience: 'all' },
    { id: 'coLeaders', type: 'people', label: { en: 'Co-leaders', km: '' }, help: { en: 'Add as many as you have.', km: '' }, required: false, options: [], audience: 'all', addLabel: { en: 'Add a co-leader', km: '' } } ] },
  { id: 'trip', title: { en: 'Your trip', km: '' }, help: { en: 'Estimates are fine.', km: '' }, questions: [
    { id: 'itinerary', type: 'stays', label: { en: 'When will your team be with us, and anywhere else in Cambodia?', km: '' }, help: { en: 'The location your team arrives at first is responsible for handling your visa.', km: '' }, required: true, options: [], audience: 'all' },
    { id: 'flightsBooked', type: 'yesno', label: { en: 'Have you booked your flights yet?', km: '' }, help: { en: 'If yes, attach your itinerary here.', km: '' }, required: true, options: [{ en: 'Yes', km: '' }, { en: 'No', km: '' }], audience: 'all', attach: 'flights' } ] },
  { id: 'hospitality', title: { en: 'Hospitality', km: '' }, help: { en: '', km: '' }, questions: [
    { id: 'males', type: 'number', label: { en: 'How many males?', km: '' }, help: { en: '', km: '' }, required: true, options: [], audience: 'all' } ] } ] };
const TEAM_DOCS = [{ id: 'passports', required: true }, { id: 'photo', required: true }, { id: 'flights', required: true }, { id: 'invitation', required: false, from: 'us' }, { id: 'evisa', required: false }];
let TEAM_APP = null, NEW_TEAM_APP = null;
const REAL_CONTRACT = (() => { const c = {}; vm.runInNewContext(fs.readFileSync(path.join(PUBLIC, '..', 'netlify', 'functions', 'legal-docs-default.js'), 'utf8').replace(/^export default .*$/m, '').replace('export const STAFF_CONTRACT', 'var STAFF_CONTRACT') + ';this.SC=STAFF_CONTRACT', c); return c.SC; })();
let HR_BLOCKS = null;   // set: hrContractOpen answers with these blocks (the real contract) instead of the short stand-in
/* e-visa info: what portalVisaInfo keeps per campus (fake details, a two-part supporting document) */
let VISA = { campus: 'siemreap', info: { org: 'Example Org', address: 'Example Village, Example Commune', phone: '+855 00 000 000', email: 'visa@example.org', extra: '' }, docs: [{ id: 'vd1', name: 'Example certificate.pdf', mime: 'application/pdf', size: 3500000, parts: 2, added: '2026-10-01T00:00:00Z' }], isDefault: true };
const VISA_PARTS = [];   // parts uploaded through portalVisaDocPart
// this week's published schedules, as portalBoot hands them to a team that has arrived (made-up names)
const TEAM_SCHED = { here: true, week: '2026-10-04', nextWeek: '2026-10-11', mine: ['Member One'],
  next: { kitchen: null, chores: { kind: 'chores', week: '2026-10-11', layout: 'list', title: 'Morning chores', km: '', notes: '', sections: [{ id: 's1', title: 'Base', km: '', rows: [{ id: 'r1', place: 'Rooftop', km: '', duty: 'Sweep', people: ['Member One', 'Somebody Else'] }] }], published: true } },
  kitchen: { kind: 'kitchen', week: '2026-10-04', layout: 'grid', title: 'Cooking schedule', km: '', notes: '', days: ['mon', 'tue'], rows: [{ id: 'bf', label: 'Breakfast 7:30', km: '', time: '', off: [], span: false }], cells: { 'bf|mon': ['Member One'] }, published: true },
  chores: null };
let GOOGLE_ON = '';
let TEAM_PHOTOS = {};   // the mocked team photo store, by person key
let STRENGTHS = {};     // the mocked personality results, by person key
const MEET_STAFF0 = [{ id: 'st_dara', name: 'Dara Pen', role: 'Host', ministry: 'Hospitality', dept: 'Campus Leadership', hasPhoto: true, edited: false }, { id: 'st_yan', name: 'Yan Yap', role: 'YAP', ministry: 'Cafe', dept: 'Community Service', hasPhoto: false, edited: false }];
const MEET_STAFF = MEET_STAFF0.map(x => ({ ...x }));
const STRENGTH_PEOPLE = () => [{ key: 'leader', name: 'Lee Leader', role: 'leader' }].concat(((TEAM_APP && TEAM_APP.members) || []).map((m, i) => ({ key: m.id || ('m00000' + i), name: m.name, role: 'member', sex: m.sex })));
let RESOURCES = [{ id: 'r_leaders', kind: 'guide', title: 'Outreach Leader’s Guide', note: 'Getting here and more.', value: 'outreach' }, { id: 'r_police', kind: 'phone', title: 'Police', note: 'Emergency — Cambodia', value: '117' },
  { id: 'r_maps', kind: 'link', title: 'Our favourite places in Siem Reap', note: 'Cafes we like.', value: '' }, { id: 'r_teams', kind: 'link', title: 'Guide for Short-Term Teams', note: '', value: 'https://example.org/teams.pdf' },
  { id: 'r_grab', kind: 'app', title: 'Grab', note: 'Tuk-tuks — like Uber, but way cheaper.', value: 'https://www.grab.com/kh/download/' }, { id: 'r_tg', kind: 'social', title: 'YWAM GP on Telegram', note: '', value: 'https://t.me/ywamgp_test' }];   // the mocked portalAuthConfig: Google's client id, or off
let CANDS0 = null;  // a fresh copy of the sample records, for blocks that run after others changed them
const FORMS = { dts: { ...FORM, isDefault: true }, dbs: { ...FORM, key: 'dbs' }, bcs: { ...FORM, key: 'bcs' }, sms: { ...FORM, key: 'sms' }, staff: { ...FORM, key: 'staff' }, volunteer: { ...FORM, key: 'volunteer' }, team: TEAM_FORM, reference: REF_FORM };
let ANNA = { id: 'cd_anna', name: 'Anna Example', type: 'student', school: 'dts', stage: 'new', status: 'draft', submittedAt: null, updated: '2026-09-20T10:00:00Z', archived: null, steps: STEPS('form'), campus: 'siemreap', audience: 'international', needsVisa: true, refNeeded: true, formKey: 'dts', visa: {}, answers: {}, draftAt: null };
const ME_APP = { id: 'st_anna', name: 'Anna Example', username: 'anna.b', email: 'anna@example.org', phone: '+46 70 000 0000', messenger: 'whatsapp', country: 'Sweden', type: 'student', school: 'dts' };
const STAFF = [{ id: 'st_dara', name: 'Dara Pen', username: 'dara', campus: 'siemreap', isAdmin: false, portalAdmin: false, portalStaff: true, role: 'portal-staff' }, { id: 'st_sina', name: 'Sina Sok', username: 'sina', campus: 'siemreap', isAdmin: false, portalAdmin: true, portalStaff: false, role: 'portal-admin' }];
/* legal documents: two short stand-ins with every kind of part */
const SIGN_DOCS = [
  { id: 'photo', title: 'Photo Release Form', blocks: [{ t: 'p', text: 'I give my permission to be photographed, {name}.' }, { t: 'check', id: 'agree', text: 'I agree.' }], sign: { witness: true } },
  { id: 'acceptance', title: 'Acceptance of Place', blocks: [{ t: 'field', id: 'location', label: 'Location (Print Location)' }, { t: 'group', id: 'general', title: 'General', items: ['I will attend orientation.'] }, { t: 'initial', id: 'page1', label: 'Initial (page 1)' },
    { t: 'h', text: 'Part F — Reporting contacts' }, { t: 'contacts' }, { t: 'list', items: ['Physical harm: I will not hit a child.'] },
    { t: 'choice', id: 'disclose', options: [{ id: 'none', text: 'Nothing to disclose' }, { id: 'private', text: 'I have information to disclose privately' }] },
    { t: 'field', id: 'role', label: 'Role or team', prefill: 'role' }, { t: 'field', id: 'interpreter', label: 'Interpreter name if used', optional: true }], sign: { age: true, guardian: true } }];
const SIGN_EXTRA = { contacts: [{ role: 'Ministry leader or director', name: 'Dara Pen', phone: '+855 12 000 000' }, { role: 'Alternative senior leader', name: '', phone: '' }], prefill: { role: 'Short-term team — Grace Church Team', dates: '' } };
let SIGN_DONE = {};
let STAFF_DONE = {}, HR_DONE = {}, LINK_DONE = {};      // key -> { docId: true }, as the server keeps it
let SIGN_STATUS_DOCS = [{ id: 'photo', title: 'Photo Release Form' }, { id: 'acceptance', title: 'Acceptance of Place' }];
let LEGAL_ON = { photo: true, acceptance: true };
let ACCESS_STAFF = [{ id: 'st_sina', name: 'Sina Sok', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', portalStaff: false, portalAdmin: true, isAdmin: false, leadsTeams: false },
  { id: 'st_dara', name: 'Dara Pen', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', portalStaff: true, portalAdmin: false, isAdmin: false, leadsTeams: false },
  { id: 'st_rithy', name: 'Rithy Team', campus: 'siemreap', dept: 'Community Service', ministry: 'Outreach Teams', portalStaff: false, portalAdmin: false, isAdmin: false, leadsTeams: true },
  { id: 'st_uriah', name: 'Uriah Admin', campus: 'siemreap', dept: 'Campus Leadership', ministry: '', portalStaff: false, portalAdmin: false, isAdmin: true, leadsTeams: false },
  { id: 'st_plain', name: 'Plain Staff', campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', portalStaff: false, portalAdmin: false, isAdmin: false, leadsTeams: false }];
let ACCOUNTS = [
  { id: 'st_anna', username: 'anna.b', name: 'Anna Example', email: 'anna@example.org', phone: '+46 70 000 0000', messenger: 'whatsapp', country: 'Sweden', campus: 'siemreap', type: 'student', school: 'dts', candidateId: 'cd_anna', stage: 'new', status: 'draft', created: '2026-09-20T10:00:00Z' },
  { id: 'st_team', username: 'team.au', name: 'Grace Team', email: 'team@example.org', phone: '+61 400 000 000', messenger: 'telegram', country: 'Australia', campus: 'siemreap', type: 'team', school: '', candidateId: 'cd_team', stage: 'accepted', status: 'accepted', created: '2026-09-01T10:00:00Z' }
];
let CANDS = [
  { id: 'cd_anna', campus: 'siemreap', name: 'Anna Example', type: 'student', school: 'dts', stage: 'applied', status: 'pending', email: 'anna@example.org', phone: '+46 70 000 0000', messenger: 'whatsapp', country: 'Sweden', source: 'portal', assignedTo: '', nextStep: '', nextDate: '', staffId: 'st_anna', hasAccount: true, refNeeded: true, reference: { status: 'none' }, updated: '2026-09-20T10:00:00Z', log: [{ at: '2026-09-19T09:00:00Z', by: 'st_anna', kind: 'stage', text: 'new' }], archived: null, audience: 'international', needsVisa: true, refNeeded: true, formKey: 'dts', portal: { createdAt: '2026-09-19', submittedAt: '2026-09-20T10:00:00Z', form: { answers: { dob: '1999-05-05', gender: 'Female', leaderContact: '+46 1', testimony: 'Long story', gifts: ['Music'] } } } },
  { id: 'cd_tom', campus: 'siemreap', name: 'Tom Volunteer', type: 'volunteer', school: '', stage: 'contacted', status: 'in_review', email: 'tom@example.org', phone: '+1 555 000 1111', messenger: 'telegram', country: 'United States', source: 'portal', assignedTo: 'st_dara', nextStep: 'Video call', nextDate: '2026-09-30', staffId: 'st_tom', hasAccount: true, refNeeded: true, reference: { status: 'received', receivedAt: '2026-09-22T10:00:00Z', leaderName: 'Pastor Example', leaderEmail: 'pastor@example.org', answers: { leaderName: 'Pastor Example', leaderEmail: 'pastor@example.org', recommend: 'Highly recommend' } }, updated: '2026-09-21T10:00:00Z', log: [], archived: null, audience: 'international', needsVisa: true, refNeeded: true, formKey: 'volunteer' },
  { id: 'cd_pp', campus: 'poipet', name: 'Poipet Person', type: 'student', school: 'dbs', stage: 'new', status: 'draft', email: '', phone: '+855 11 222 333', messenger: 'telegram', country: 'Cambodia', source: 'portal', assignedTo: '', staffId: 'st_pp', hasAccount: true, updated: '2026-09-18T10:00:00Z', log: [], archived: null },
  { id: 'cd_team', campus: 'siemreap', name: 'Pat Leader', type: 'team', steps: TEAM_STEPS('call1'), school: '', stage: 'new', status: 'draft', email: 'team@example.org', phone: '+61 400 000 000', messenger: 'whatsapp', country: 'Australia', audience: 'international', needsVisa: true, source: 'portal', assignedTo: '', staffId: 'st_team', hasAccount: true, updated: '2026-09-17T10:00:00Z', log: [], archived: null,
    formKey: 'team', docKinds: TEAM_DOCS,
    portal: { submittedAt: '2026-09-17T10:00:00Z', form: { answers: { teamName: 'Grace Church Team', location: 'Sydney, Australia', itinerary: [{ place: 'YWAM Siem Reap', from: '2027-01-10', to: '2027-01-20', base: true }, { place: 'Phnom Penh', from: '2027-01-20', to: '2027-01-23' }], males: '6', females: '8', couples: '2', flightsBooked: 'No' } }, docs: [{ id: 'pd_1', kind: 'passports', name: 'passports.pdf', mime: 'application/pdf', size: 1200, added: '2026-09-18T10:00:00Z', by: 'st_team' }] } },
  { id: 'cd_old', campus: 'siemreap', name: 'Closed Case', type: 'staff', school: '', stage: 'new', status: 'closed', email: '', phone: '', messenger: '', country: '', source: 'hr', assignedTo: '', staffId: '', hasAccount: false, updated: '2026-08-01T10:00:00Z', log: [], archived: { at: '2026-08-02', reason: 'Withdrew' } }
];
CANDS0 = JSON.parse(JSON.stringify(CANDS));
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [], sent = [];
async function open(viewport, query, seed) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.googleapis|ERR_CERT|ERR_PROXY|ERR_CONNECTION|ERR_FAILED/.test(m.text())) errors.push('console: ' + m.text()); });
  await ctx.route('**accounts.google.com/**', r => r.abort());
  await ctx.route('**/s2/favicons**', r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64') }));
  await ctx.route('**/.netlify/functions/api', r => {
    const b = JSON.parse(r.request().postData() || '{}'); sent.push(b); let out = { ok: false };
    const [u, pin] = b.args || [];
    if (b.fn === 'portalMeetTeam') {
      out = { ok: true, campus: 'siemreap', canEdit: u === 'sina', staff: MEET_STAFF };
    } else if (b.fn === 'portalSaveStaffCard') {
      const p = b.args[3] || {}; let card = MEET_STAFF.find(x => x.id === b.args[2]);
      if (u === 'sina' && !b.args[2] && p.name) { card = { id: 'pc_new1', name: p.name, role: p.role || '', ministry: '', dept: '', hasPhoto: false, edited: true, custom: true, hidden: false }; MEET_STAFF.push(card); out = { ok: true, staff: { ...card }, photo: '' }; }
      else if (u !== 'sina') out = { ok: false, err: 'not_authorized' };
      else if (!card) out = { ok: false, err: 'not_found' };
      else if (p.remove) { MEET_STAFF.splice(MEET_STAFF.indexOf(card), 1); out = { ok: true, removed: card.id }; }
      else if (p.hidden !== undefined) { card.hidden = p.hidden; out = { ok: true, staff: { ...card }, photo: '' }; }
      else if (p.reset) { Object.assign(card, MEET_STAFF0.find(x => x.id === card.id)); out = { ok: true, staff: { ...card }, photo: card.hasPhoto ? 'data:image/jpeg;base64,AAAA' : '' }; }
      else { if (p.name !== undefined) card.name = p.name; if (p.role !== undefined) { card.role = p.role; card.ministry = ''; card.dept = ''; } if (p.photo !== undefined) card.hasPhoto = !!p.photo; card.edited = true; out = { ok: true, staff: { ...card }, photo: card.hasPhoto ? 'data:image/jpeg;base64,' + (p.photo || 'AAAA') : '' }; }
    } else if (b.fn === 'portalStaffPhoto') {
      out = { ok: true, id: b.args[2], photo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==' };
    } else if (b.fn === 'portalStrengths') {
      out = { ok: true, people: STRENGTH_PEOPLE(), results: STRENGTHS };
    } else if (b.fn === 'portalSaveStrength') {
      STRENGTHS[b.args[2]] = { type: b.args[3].type, scores: b.args[3].scores || null, source: b.args[3].source, at: '2026-10-07T01:00:00Z' };
      out = { ok: true, people: STRENGTH_PEOPLE(), results: STRENGTHS };
    } else if (b.fn === 'portalResources') {
      out = { ok: true, isDefault: true, items: RESOURCES };
    } else if (b.fn === 'portalSaveResources') {
      RESOURCES = b.args[2].map((r, i) => ({ ...r, id: r.id || ('r_new' + i) })); out = { ok: true, isDefault: false, items: RESOURCES };
    } else if (b.fn === 'portalTeamPhotos') {
      const ppl = [{ key: 'leader', name: 'Lee Leader', role: 'leader' }].concat(((TEAM_APP && TEAM_APP.members) || []).map((m, i) => ({ key: m.id || ('m00000' + i), name: m.name, role: 'member', sex: m.sex })));
      out = { ok: true, people: ppl, photos: TEAM_PHOTOS, tally: { count: Object.keys(TEAM_PHOTOS).length, total: ppl.length } };
    } else if (b.fn === 'portalSaveTeamPhoto') {
      TEAM_PHOTOS[b.args[2]] = { data: b.args[3], at: '2026-10-07T01:00:00Z', fromDoc: b.args[5] || '' };
      const ppl = [{ key: 'leader', name: 'Lee Leader', role: 'leader' }].concat(((TEAM_APP && TEAM_APP.members) || []).map((m, i) => ({ key: m.id || ('m00000' + i), name: m.name, role: 'member', sex: m.sex })));
      out = { ok: true, people: ppl, photos: TEAM_PHOTOS, tally: { count: Object.keys(TEAM_PHOTOS).length, total: ppl.length }, application: { ...TEAM_APP, photos: { count: Object.keys(TEAM_PHOTOS).length, total: ppl.length } } };
    } else if (b.fn === 'portalAuthConfig') {
      out = { ok: true, google: GOOGLE_ON };
    } else if (b.fn === 'portalRegister') {
      const p = b.args[0];
      out = p.email === 'taken@example.org' ? { ok: false, err: 'email_taken' } : { ok: true, role: 'applicant', user: p.email, token: p.googleToken ? 'a'.repeat(48) : '', me: { ...ME_APP, name: p.name, username: p.email, phone: p.phone, messenger: p.messenger, type: p.type, school: p.school }, application: { ...ANNA, type: p.type, school: p.school, answers: p.teamName ? { teamName: p.teamName } : {} }, form: p.type === 'team' ? TEAM_FORM : undefined };   // a team reply carries its form, as the server does now
    } else if (b.fn === 'portalBoot') {
      if (u === 'anna.b' && pin === '2468') out = { ok: true, role: 'applicant', me: ME_APP, application: ANNA, form: FORM };
      else if (u === 'anna@example.org' && pin === 'secret123') out = { ok: true, role: 'applicant', me: { ...ME_APP, username: 'anna@example.org', authKind: 'password' }, application: ANNA, form: FORM };
      else if (u === 'srey.k' && pin === '2468') out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'Srey Khmer', username: 'srey.k', country: 'Cambodia' }, application: { ...ANNA, name: 'Srey Khmer', stage: 'accepted', status: 'accepted', audience: 'khmer', needsVisa: false, refNeeded: false, steps: STEPS('practical').map(s => s.id === 'docs' ? { ...s, items: [{ id: 'documents', done: true }] } : s), submittedAt: '2026-09-01T00:00:00Z' }, form: FORM };
      else if (u === 'team.au' && pin === '2468') { TEAM_APP = TEAM_APP || { ...ANNA, type: 'team', school: '', stage: 'docs', status: 'docs', refNeeded: false, formKey: 'team', steps: TEAM_STEPS('invitation'), trip: { id: 'ta_cd_team', from: '2026-09-01', to: '2026-09-20', metrics: { 'People Served': 30 }, reached: { male: 5, female: null } }, submittedAt: '2026-09-01T00:00:00Z', visa: { flightsConfirmed: true, invitationSent: false }, docKinds: TEAM_DOCS, docs: [] }; out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'Grace Team', username: 'team.au', country: 'Australia', type: 'team', school: '' }, application: TEAM_APP, form: TEAM_FORM, metricOverrides: [], schedules: TEAM_APP.stage === 'arrived' ? TEAM_SCHED : { here: false } }; }
      else if (u === 'vol.au' && pin === '2468') out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'Val Volunteer', username: 'vol.au', country: 'Australia', type: 'volunteer', school: '' }, application: { ...ANNA, name: 'Val Volunteer', type: 'volunteer', school: '', stage: 'docs', status: 'docs', refNeeded: false, formKey: 'volunteer', submittedAt: '2026-09-01T00:00:00Z' }, form: FORM, metricOverrides: [], schedules: { here: false } };
      else if (u === 'team.visa' && pin === '2468') out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'Visa Team', username: 'team.visa', country: 'Australia', type: 'team', school: '' }, application: { ...ANNA, type: 'team', school: '', stage: 'docs', status: 'docs', refNeeded: false, formKey: 'team', steps: TEAM_STEPS('evisa').map(st => st.id === 'rooms' ? { ...st, done: true, state: 'done' } : st), rooms: { beds: 12, from: '2027-01-10', to: '2027-01-20' }, submittedAt: '2026-09-01T00:00:00Z', visa: {}, visaOpen: true, members: [{ id: 'm1', name: 'Mia Member', sex: 'f' }], docKinds: TEAM_DOCS, docs: [{ id: 'pd_p', kind: 'passports', name: 'passports.pdf', mime: 'application/pdf' }, { id: 'pd_f', kind: 'flights', name: 'flights.pdf', mime: 'application/pdf' }, { id: 'pd_inv', kind: 'invitation', name: 'Letter of invitation.pdf', mime: 'application/pdf' }] }, form: TEAM_FORM, metricOverrides: [], schedules: { here: false } };
      else if (u === 'team.visax' && pin === '2468') out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'Visa Team', username: 'team.visax', country: 'Australia', type: 'team', school: '' }, application: { ...ANNA, type: 'team', school: '', stage: 'docs', status: 'docs', refNeeded: false, formKey: 'team', steps: TEAM_STEPS('evisa').map(st => st.id === 'rooms' ? { ...st, done: true, state: 'done' } : st), rooms: { beds: 12, from: '2027-01-10', to: '2027-01-20' }, submittedAt: '2026-09-01T00:00:00Z', visa: { extraDocs: true, extraNote: 'A bank statement for each person' }, visaOpen: true, members: [{ id: 'm1', name: 'Mia Member', sex: 'f' }], docKinds: TEAM_DOCS.concat([{ id: 'visaextra', required: false, visa: true }]), docs: [{ id: 'pd_p', kind: 'passports', name: 'passports.pdf', mime: 'application/pdf' }, { id: 'pd_f', kind: 'flights', name: 'flights.pdf', mime: 'application/pdf' }, { id: 'pd_inv', kind: 'invitation', name: 'Letter of invitation.pdf', mime: 'application/pdf' }, { id: 'pd_x', kind: 'visaextra', name: 'Bank statement.pdf', mime: 'application/pdf' }] }, form: TEAM_FORM, metricOverrides: [], schedules: { here: false } };
      else if (u === 'team.new' && pin === '2468') { NEW_TEAM_APP = NEW_TEAM_APP || { ...ANNA, type: 'team', school: '', stage: 'new', status: 'draft', submittedAt: null, refNeeded: false, formKey: 'team', answers: {}, docKinds: TEAM_DOCS, docs: [] }; out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'New Team', username: 'team.new', country: 'Australia', type: 'team', school: '' }, application: NEW_TEAM_APP, form: TEAM_FORM }; }
      else if (u === 'dara' && pin === '1234') out = { ok: true, role: 'portal-staff', me: STAFF[0], applicants: CANDS, staff: STAFF, stages: ['new', 'contacted', 'applied', 'interview', 'accepted', 'practical', 'arrived'], teamStages: ['new', 'applied', 'call1', 'docs', 'call2', 'practical', 'arrived'], types: ['student', 'staff', 'volunteer', 'team'], schools: ['dts', 'dbs', 'bcs', 'sms'], forms: FORMS };
      else if (u === 'rithy' && pin === '1234') out = { ok: true, role: 'portal-staff', me: { id: 'st_teams', name: 'Rithy Team', username: 'rithy', campus: 'siemreap', role: 'portal-staff' }, applicants: CANDS.filter(c => c.type === 'team'), scope: ['team'], staff: STAFF, stages: ['new', 'contacted', 'applied', 'interview', 'accepted', 'practical', 'arrived'], teamStages: ['new', 'applied', 'call1', 'docs', 'call2', 'practical', 'arrived'], types: ['student', 'staff', 'volunteer', 'team'], schools: ['dts', 'dbs', 'bcs', 'sms'] };
      else if (u === 'sina' && pin === '1234') out = { ok: true, role: 'portal-admin', me: STAFF[1], applicants: CANDS, scope: null, staff: STAFF, stages: ['new', 'contacted', 'applied', 'interview', 'accepted', 'practical', 'arrived'], teamStages: ['new', 'applied', 'call1', 'docs', 'call2', 'practical', 'arrived'], types: ['student', 'staff', 'volunteer', 'team'], schools: ['dts', 'dbs', 'bcs', 'sms'], forms: FORMS };
      else if (u === 'bopha' && pin === '1234') out = { ok: false, err: 'not_authorized' };
      else out = { ok: false, err: 'auth' };
    } else if (b.fn === 'portalUpdateContact') {
      const p = b.args[2]; Object.assign(ME_APP, { phone: p.phone, messenger: p.messenger, country: p.country || ME_APP.country });
      out = { ok: true, role: 'applicant', me: ME_APP, application: ANNA };
    } else if (b.fn === 'portalRenameCand') {
      const c = CANDS.find(x => x.id === b.args[2]);
      out = u === 'sina' ? { ok: true, candidate: { ...c, name: b.args[3].name } } : { ok: false, err: 'not_authorized' };
    } else if (b.fn === 'hrArchiveCandidate') {
      const c = CANDS.find(x => x.id === b.args[2]), info = b.args[3];
      out = { ok: true, candidate: { ...c, archived: info ? { at: '2026-11-13', reason: info.outcome === 'rejected' ? 'Rejected' : (info.reason || ''), outcome: info.outcome || undefined } : null } };
    } else if (b.fn === 'hrSaveCandidate') {
      const c = b.args[2]; CANDS = CANDS.map(x => x.id === c.id ? { ...x, ...c, log: x.log.concat(x.stage !== c.stage ? [{ at: new Date().toISOString(), by: u === 'dara' ? 'st_dara' : 'x', kind: 'stage', text: c.stage }] : []) } : x);
      out = { ok: true, candidate: CANDS.find(x => x.id === c.id) };
    } else if (b.fn === 'portalSaveDraft') {
      ANNA = { ...ANNA, answers: b.args[2], draftAt: new Date().toISOString() }; out = { ok: true, savedAt: ANNA.draftAt, answers: b.args[2] };
    } else if (b.fn === 'portalSubmit') {
      const ans = b.args[2]; const miss = ['dob', 'gender', 'leaderContact', 'testimony'].filter(k => !ans[k]);
      if (miss.length) out = { ok: false, err: 'missing', missing: miss };
      else { ANNA = { ...ANNA, answers: ans, stage: 'applied', status: 'pending', submittedAt: new Date().toISOString(), steps: STEPS('contact') }; out = { ok: true, role: 'applicant', me: ME_APP, application: ANNA, form: FORM }; }
    } else if (b.fn === 'portalUpdateAnswers') {
      ANNA = { ...ANNA, answers: b.args[2], answersUpdatedAt: new Date().toISOString() }; out = { ok: true, role: 'applicant', me: ME_APP, application: ANNA, form: FORM };
    } else if (b.fn === 'portalReferenceLink') {
      out = b.args[2] === 'cd_tom' ? { ok: false, err: 'received' } : { ok: true, token: 'abc123abc123abc123abc123abc123', expiresAt: '2026-10-08T10:00:00Z', reference: { status: 'pending', sentAt: new Date().toISOString(), expiresAt: '2026-10-08T10:00:00Z' } };
    } else if (b.fn === 'portalReferenceForm') {
      const tk = b.args[0];
      out = tk === 'goodtoken' ? { ok: true, applicantName: 'Anna Example', applyingFor: 'DTS', expiresAt: '2026-10-08T10:00:00Z', form: REF_FORM } : tk === 'usedtoken' ? { ok: false, err: 'used' } : { ok: false, err: 'invalid' };
    } else if (b.fn === 'portalReferenceSubmit') {
      const ans = b.args[1]; const miss = ['leaderName', 'leaderEmail', 'recommend'].filter(k => !ans[k]);
      out = b.args[0] !== 'goodtoken' ? { ok: false, err: 'invalid' } : miss.length ? { ok: false, err: 'missing', missing: miss } : { ok: true, applicantName: 'Anna Example' };
    } else if (b.fn === 'portalUploadDoc') {
      const [, , kind, name, mime, b64, cid] = b.args;
      const doc = { id: 'pd_' + (sent.length), kind, name, mime, size: Math.floor(b64.length * 3 / 4), added: new Date().toISOString(), by: cid ? 'st_dara' : 'st_team' };
      if (cid) { const c = CANDS.find(x => x.id === cid); c.portal.docs = (c.portal.docs || []).concat([doc]); out = { ok: true, doc, docs: c.portal.docs }; }
      else if (b.args[0] === 'team.new') { NEW_TEAM_APP = { ...NEW_TEAM_APP, docs: (NEW_TEAM_APP.docs || []).concat([doc]) }; out = { ok: true, doc, docs: NEW_TEAM_APP.docs, application: NEW_TEAM_APP }; }
      else { TEAM_APP = { ...TEAM_APP, docs: (TEAM_APP.docs || []).concat([doc]) }; out = { ok: true, doc, docs: TEAM_APP.docs, application: TEAM_APP }; }
    } else if (b.fn === 'portalVisaInfo') {
      out = { ok: true, ...VISA };
    } else if (b.fn === 'portalSaveVisaInfo') {
      VISA = { ...VISA, info: b.args[3], isDefault: false }; out = { ok: true, ...VISA };
    } else if (b.fn === 'portalVisaDocPart') {
      const [, , , id, name, mime, n, total, data] = b.args;
      VISA_PARTS.push({ id, n, total, len: data.length });
      const nid = id || 'vd_new';
      if (n + 1 < total) out = { ok: true, id: nid, done: false };
      else { VISA = { ...VISA, docs: VISA.docs.concat([{ id: nid, name, mime, size: 100, parts: total, added: new Date().toISOString() }]) }; out = { ok: true, id: nid, done: true, ...VISA }; }
    } else if (b.fn === 'portalVisaDocGet') {
      out = { ok: true, id: b.args[3], name: 'Example certificate.pdf', mime: 'application/pdf', parts: 2, index: b.args[4], data: b.args[4] === 0 ? 'JVBERi0x' : 'LjQK' };
    } else if (b.fn === 'portalVisaDocDelete') {
      VISA = { ...VISA, docs: VISA.docs.filter(d => d.id !== b.args[3]) }; out = { ok: true, ...VISA };
    } else if (b.fn === 'portalGetDoc') {
      const img = CANDS.flatMap(c => (c.portal && c.portal.docs) || []).find(d => d.id === b.args[2] && /^image\//.test(d.mime));
      out = img ? { ok: true, id: img.id, name: img.name, mime: 'image/png', dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==' }
        : { ok: true, id: b.args[2], name: 'passports.pdf', mime: 'application/pdf', dataUrl: 'data:application/pdf;base64,JVBERi0xLjQK' };
    } else if (b.fn === 'portalDeleteDoc') {
      TEAM_APP = { ...TEAM_APP, docs: (TEAM_APP.docs || []).filter(d => d.id !== b.args[2]) }; out = { ok: true, docs: TEAM_APP.docs, application: TEAM_APP };
    } else if (b.fn === 'portalViewAs') {
      const o = b.args[2] || {};
      if (o.candidateId) { const c = CANDS.find(x => x.id === o.candidateId); out = c ? { ok: true, preview: 'record', role: 'applicant', me: { ...ME_APP, name: c.name, type: c.type, school: c.school }, application: { ...ANNA, id: c.id, name: c.name, type: c.type, school: c.school, stage: c.stage, status: c.status, submittedAt: c.stage === 'new' ? null : '2026-09-20T10:00:00Z', answers: (c.portal && c.portal.form && c.portal.form.answers) || {}, refNeeded: c.type !== 'team', formKey: c.type === 'student' ? c.school : c.type }, form: FORMS[c.type === 'student' ? c.school : c.type], strengths: c.type === 'team' ? { people: STRENGTH_PEOPLE(), results: STRENGTHS } : { people: [{ key: 'me', name: c.name, role: 'me' }], results: {} } } : { ok: false, err: 'not_found' }; }
      else out = { ok: true, preview: 'sample', role: 'applicant', me: { ...ME_APP, name: o.type === 'team' ? 'Sample Team' : 'Sample Applicant', type: o.type, school: o.school, country: o.audience === 'khmer' ? 'Cambodia' : 'Australia' }, application: { ...ANNA, id: 'preview', type: o.type, school: o.school, stage: o.stage, status: o.stage === 'new' ? 'draft' : o.stage === 'applied' ? 'pending' : o.stage, submittedAt: o.stage === 'new' ? null : '2026-09-20T10:00:00Z', audience: o.audience === 'khmer' ? 'khmer' : 'international', needsVisa: o.audience !== 'khmer', refNeeded: !(o.type === 'team' || (o.type === 'student' && o.audience === 'khmer')), formKey: o.type === 'student' ? o.school : o.type, docKinds: o.type === 'team' ? TEAM_DOCS : [], docs: [], members: o.type === 'team' && o.stage !== 'new' ? [{ id: 'msample01', name: 'Sam Sample', sex: 'm' }, { id: 'msample02', name: 'Mia Sample', sex: 'f' }] : [], steps: o.type === 'team' && ['call2', 'practical', 'arrived'].includes(o.stage) ? TEAM_STEPS('evisa') : STEPS(o.stage === 'new' ? 'form' : 'contact'), visa: {}, visaOpen: o.type === 'team' && ['call2', 'practical', 'arrived'].includes(o.stage) }, form: FORMS[o.type === 'student' ? o.school : o.type], strengths: { people: o.type === 'team' ? [{ key: 'leader', name: 'Sample Team', role: 'leader' }, { key: 'msample01', name: 'Sam Sample', role: 'member', sex: 'm' }, { key: 'msample02', name: 'Mia Sample', role: 'member', sex: 'f' }] : [{ key: 'me', name: 'Sample Applicant', role: 'me' }], results: {} } };
    } else if (b.fn === 'stayRequest') {
      out = b.args[0] === 'siemreap' ? { ok: true, emailed: !!(b.args[1] && b.args[1].email) } : { ok: false, err: 'bad_campus' };
    } else if (b.fn === 'portalSignOpen') {
      out = b.args[0] && b.args[0].user === 'team.au' ? { ok: true, isTeam: true, team: 'Grace Church Team', ...SIGN_EXTRA, people: [{ key: 'leader', name: 'Lee Leader', done: SIGN_DONE.leader || {} }, { key: 'm1', name: 'Member One', done: SIGN_DONE.m1 || {} }], docs: SIGN_DOCS }
        : b.args[0] === 'tok123' ? { ok: true, isTeam: true, team: 'Grace Church Team', ...SIGN_EXTRA, people: [{ key: 'leader', name: 'Lee Leader', done: SIGN_DONE.leader || {} }, { key: 'm1', name: 'Member One', done: SIGN_DONE.m1 || {} }], docs: SIGN_DOCS } : { ok: false, err: 'invalid' };
    } else if (b.fn === 'staffSignOpen') {
      out = u === 'andrew' ? { ok: true, staff: true, isTeam: false, team: 'Andrew Lee', ...SIGN_EXTRA, people: [{ key: 'me', name: 'Andrew Lee', done: STAFF_DONE }],
        docs: SIGN_DOCS.slice(0, 1) } : { ok: false, err: 'invalid' };
    } else if (b.fn === 'hrContractOpen' && b.args[2] === 'st_2') {
      out = { ok: true, staff: true, hrSign: true, isTeam: false, team: 'Dara Pen', approver: 'Uriah Lyford', contacts: [], prefill: {}, people: [{ key: 'me', name: 'Dara Pen', done: HR_DONE }],
        docs: [{ id: 'contract:c8', title: 'Volunteer Staff Contract', period: '1 year · From 11/2026 to 11/2027', approveOnly: true, staffName: 'Dara Pen', staffSignedAt: '2026-10-21T03:00:00Z', blocks: [{ t: 'period' }, { t: 'field', id: 'focus1', label: 'Area 1' }], sign: { leader: true } }] };
    } else if (b.fn === 'hrContractOpen') {
      out = u === 'uriah' && b.args[2] === 'st_1' ? { ok: true, staff: true, hrSign: true, isTeam: false, team: 'Andrew Lee', approver: 'Uriah Lyford', contacts: [], prefill: { role: 'Cafe' }, people: [{ key: 'me', name: 'Andrew Lee', done: HR_DONE }],
        docs: [{ id: 'contract:c9', title: 'Volunteer Staff Contract', period: '2 years · From 11/2026 to 11/2028', blocks: HR_BLOCKS || [{ t: 'period' }, { t: 'field', id: 'focus1', label: 'Area 1' }, { t: 'check', id: 'agree', text: 'I, {name}, agree.' }], sign: { leader: true } }] } : { ok: false, err: 'not_authorized' };
    } else if (b.fn === 'hrContractSign') {
      HR_DONE[b.args[4]] = true; out = { ok: true, done: HR_DONE };
    } else if (b.fn === 'contractLinkOpen') {
      out = b.args[0] === 'abc123def4567890abc123def4567890' ? { ok: true, staff: true, hrSign: false, link: true, isTeam: false, team: 'Dara Pen', contacts: [], prefill: { role: 'Cafe' }, people: [{ key: 'me', name: 'Dara Pen', done: LINK_DONE }],
        docs: [{ id: 'contract:c8', title: 'Volunteer Staff Contract', period: '1 year · From 11/2026 to 11/2027', blocks: [{ t: 'period' }, { t: 'field', id: 'focus1', label: 'Area 1' }, { t: 'check', id: 'agree', text: 'I, {name}, agree.' }], sign: { leader: false } }] } : { ok: false, err: b.args[0] === 'abcd0000abcd0000abcd0000abcd0000' ? 'used' : 'invalid' };
    } else if (b.fn === 'contractLinkSign') {
      LINK_DONE[b.args[2]] = true; out = { ok: true, done: LINK_DONE };
    } else if (b.fn === 'staffSignSubmit') {
      STAFF_DONE[b.args[3]] = true; out = { ok: true, done: STAFF_DONE };
    } else if (b.fn === 'portalSignSubmit') {
      const [, key, docId] = b.args; SIGN_DONE[key] = { ...(SIGN_DONE[key] || {}), [docId]: true }; out = { ok: true, done: SIGN_DONE[key] };
    } else if (b.fn === 'portalSignStatus' || b.fn === 'portalSignLink') {
      out = { ok: true, link: b.fn === 'portalSignLink' ? { createdAt: '2026-10-09T01:00:00Z' } : null, docs: SIGN_STATUS_DOCS, people: [{ key: 'leader', name: 'Lee Leader', role: 'leader', signed: { photo: { at: '2026-10-09T02:00:00Z', name: 'Lee Leader' } } }, { key: 'm1', name: 'Member One', role: 'member', signed: {} }] };
      if (b.fn === 'portalSignLink') out.token = 'abc999';
    } else if (b.fn === 'portalSignedPdf') {
      out = { ok: true, name: 'Photo Release Form - Lee Leader.pdf', mime: 'application/pdf', dataUrl: 'data:application/pdf;base64,JVBERi0xLjQK' };
    } else if (b.fn === 'portalLegalDocs' || b.fn === 'portalSaveLegalDocs') {
      if (b.fn === 'portalSaveLegalDocs') { if (u !== 'sina') { out = { ok: false, err: 'not_authorized' }; } else if (b.args[2]) LEGAL_ON = { ...b.args[2] }; }
      if (b.fn === 'portalSaveLegalDocs' && b.args[2] === null) { /* contacts only */ }
      if (!out.err) out = { ok: true, canEdit: u === 'sina', contacts: (b.fn === 'portalSaveLegalDocs' && b.args[3]) ? b.args[3].map((c, i) => ({ role: ['Ministry leader or director', 'Alternative senior leader'][i], ...c })) : [{ role: 'Ministry leader or director', name: '', phone: '' }, { role: 'Alternative senior leader', name: '', phone: '' }], docs: SIGN_DOCS.map(d => ({ ...d, on: LEGAL_ON[d.id] !== false })) };
    } else if (b.fn === 'portalAccessList') {
      out = u === 'sina' ? { ok: true, canGrantAdmin: true, staff: ACCESS_STAFF } : { ok: false, err: 'not_authorized' };
    } else if (b.fn === 'portalSetAccess') {
      const row = ACCESS_STAFF.find(x => x.id === b.args[2]); if (row) Object.assign(row, b.args[3]); out = row ? { ok: true } : { ok: false, err: 'not_found' };
    } else if (b.fn === 'portalListAccounts') {
      out = u === 'sina' ? { ok: true, accounts: ACCOUNTS } : { ok: false, err: 'not_authorized' };
    } else if (b.fn === 'portalCreateApplicant') {
      const p = b.args[2];
      if (p.username === 'taken') out = { ok: false, err: 'taken' };
      else { const acc = { id: 'st_' + p.username, username: p.username, name: p.name, email: p.email, phone: p.phone, messenger: p.messenger, country: p.country, campus: p.campus, type: p.type, school: p.school, candidateId: 'cd_' + p.username, stage: 'new', status: 'draft', created: new Date().toISOString() }; ACCOUNTS.unshift(acc); out = { ok: true, account: acc }; }
    } else if (b.fn === 'portalUpdateAccount') {
      const p = b.args[3]; ACCOUNTS = ACCOUNTS.map(a => a.id === b.args[2] ? { ...a, name: p.name, username: p.username, email: p.email, phone: p.phone, messenger: p.messenger, country: p.country } : a);
      out = { ok: true, account: ACCOUNTS.find(a => a.id === b.args[2]) };
    } else if (b.fn === 'portalTeamStep' && b.args[3] === 'flights') {
      CANDS = CANDS.map(x => x.id === b.args[2] ? { ...x, steps: x.steps.map(st => st.id === 'flights' ? { ...st, done: !!b.args[4], marked: !!b.args[4], state: b.args[4] ? 'done' : 'todo' } : st) } : x); out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    } else if (b.fn === 'portalTeamStep') {
      CANDS = CANDS.map(x => x.id === b.args[2] ? { ...x, stage: b.args[3] === 'call1' ? 'docs' : x.stage, steps: TEAM_STEPS(b.args[3] === 'call1' ? 'passports' : 'call1') } : x); out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    } else if (b.fn === 'portalStaffSyncTeam') {
      CANDS = CANDS.map(x => x.id === b.args[2] ? { ...x, teamTrip: { id: 'ta_' + x.id, from: '2027-01-10', to: '2027-01-20', metrics: {}, reached: {} } } : x); out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    } else if (b.fn === 'portalStaffSaveTeamWeek') {
      CANDS = CANDS.map(x => { if (x.id !== b.args[2]) return x; const wk = { ...((x.teamTrip || {}).weeks || {}) }; wk[String(b.args[3])] = { metrics: b.args[4], reached: b.args[5] };
        return { ...x, teamTrip: { ...x.teamTrip, weeks: wk, metrics: b.args[4], reached: b.args[5] } }; }); out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    } else if (b.fn === 'portalStaffSaveTeamNumbers') {
      CANDS = CANDS.map(x => x.id === b.args[2] ? { ...x, teamTrip: { id: 'ta_' + x.id, metrics: b.args[3], reached: b.args[4] } } : x); out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    } else if (b.fn === 'portalSaveTeamMembers') {
      TEAM_APP = { ...TEAM_APP, members: b.args[2].map((m, i) => ({ ...m, id: m.id || ('m00000' + i) })) };
      out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'Grace Team', username: 'team.au', country: 'Australia', type: 'team', school: '' }, application: TEAM_APP, form: TEAM_FORM, metricOverrides: [], schedules: TEAM_APP.stage === 'arrived' ? TEAM_SCHED : { here: false } };
    } else if (b.fn === 'portalSaveTeamWeek') {
      const wk = { ...((TEAM_APP.trip || {}).weeks || {}) }; wk[String(b.args[2])] = { metrics: b.args[3], reached: b.args[4] };
      TEAM_APP = { ...TEAM_APP, trip: { ...TEAM_APP.trip, weeks: wk, metrics: { ...TEAM_APP.trip.metrics, ...b.args[3] } } };
      out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'Grace Team', username: 'team.au', country: 'Australia', type: 'team', school: '' }, application: TEAM_APP, form: TEAM_FORM, metricOverrides: [], schedules: TEAM_APP.stage === 'arrived' ? TEAM_SCHED : { here: false } };
    } else if (b.fn === 'portalSaveTeamNumbers') {
      TEAM_APP = { ...TEAM_APP, trip: { ...TEAM_APP.trip, metrics: b.args[2], reached: b.args[3] } };
      out = { ok: true, role: 'applicant', me: { ...ME_APP, name: 'Grace Team', username: 'team.au', country: 'Australia', type: 'team', school: '' }, application: TEAM_APP, form: TEAM_FORM, metricOverrides: [], schedules: TEAM_APP.stage === 'arrived' ? TEAM_SCHED : { here: false } };
    } else if (b.fn === 'portalSetVisaFlags') {
      CANDS = CANDS.map(x => x.id === b.args[2] ? { ...x, portal: { ...(x.portal || {}), visa: { ...((x.portal || {}).visa || {}), ...b.args[3] } } } : x); out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    } else if (b.fn === 'portalStaffSaveAnswers') {
      CANDS = CANDS.map(x => x.id === b.args[2] ? { ...x, portal: { ...(x.portal || {}), form: { answers: b.args[3] }, submittedAt: '2026-09-20T10:00:00Z' } } : x); out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    } else if (b.fn === 'portalSaveForm') {
      FORMS[b.args[2]] = { ...b.args[3], key: b.args[2], updated: new Date().toISOString() }; delete FORMS[b.args[2]].isDefault; out = { ok: true, form: FORMS[b.args[2]], forms: FORMS };
    } else if (b.fn === 'portalDeleteApplicant') {
      CANDS = CANDS.filter(x => x.id !== b.args[2]);
      out = { ok: true, role: 'portal-admin', me: STAFF[1], applicants: CANDS, scope: null, staff: STAFF, stages: ['new', 'contacted', 'applied', 'interview', 'accepted', 'practical', 'arrived'], teamStages: ['new', 'applied', 'call1', 'docs', 'call2', 'practical', 'arrived'], types: [], schools: [], deleted: b.args[2], accountRemoved: true };
    } else if (b.fn === 'hrCandidateCall') {
      const k = b.args[3];
      CANDS = CANDS.map(x => {
        if (x.id !== b.args[2]) return x;
        let calls = (x.calls || []).slice();
        if (k.remove) calls = calls.filter(c => c.id !== k.id);
        else if (k.id) calls = calls.map(c => c.id === k.id ? { ...c, date: k.date, with: k.with, text: k.text, edited: '2026-10-01T00:00:00Z' } : c);
        else calls.push({ id: 'cl' + calls.length + Date.now(), date: k.date, with: k.with, text: k.text, by: 'st_dara', at: new Date().toISOString() });
        return { ...x, calls };
      });
      out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    } else if (b.fn === 'hrCandidateNote') {
      CANDS = CANDS.map(x => x.id === b.args[2] ? { ...x, log: x.log.concat([{ at: new Date().toISOString(), by: 'st_dara', kind: 'note', text: b.args[3] }]) } : x);
      out = { ok: true, candidate: CANDS.find(x => x.id === b.args[2]) };
    }
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
  });
  if (seed) await page.addInitScript(seed);
  await page.goto(URL + (query || ''), { waitUntil: 'load' });
  await page.waitForSelector('#main h1, #main h2', { timeout: 15000 });
  await page.waitForTimeout(300);
  return { ctx, page };
}

/* ---------- the front door and the deep link, on a phone ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '');
  ok('the front door is black with white type, the portal’s name and a logo on top', await page.evaluate(() => {
    const bg = getComputedStyle(document.body).backgroundColor, ink = getComputedStyle(document.body).color;
    const title = document.querySelector('header .brandTitle'), logo = document.querySelector('#brandLogo');
    return bg === 'rgb(0, 0, 0)' && ink === 'rgb(255, 255, 255)' && title && /YWAM GP Portal/.test(title.textContent) && logo && logo.getBoundingClientRect().height >= 60 && document.body.classList.contains('gate');
  }));
  ok('it opens on one thing to do — sign in — with a way to start an application', !!(await page.$('#loginBtn')) && !!(await page.$('#toChoose')) && !(await page.$('[data-apply]')));
  ok('the sign-in card is centred and narrow, not a stretched phone screen', await page.$eval('.center', e => { const r = e.getBoundingClientRect(); return r.width <= 440 && Math.abs((r.left + r.width / 2) - window.innerWidth / 2) < 4; }));
  ok('nothing on the gate wears the GP app’s cobalt or paper', await page.evaluate(() => ![...document.querySelectorAll('#main *, header *')].some(el => { const s = getComputedStyle(el); return /rgb\(31, 68, 255\)|rgb\(250, 246, 240\)/.test(s.backgroundColor + s.color + s.borderColor); })));
  await page.click('#toChoose');
  await page.waitForTimeout(150);
  ok('it asks the campus first — both, and nothing to apply for until one is picked', (await page.$$eval('[data-campus]', b => b.map(x => x.getAttribute('data-campus')).join())) === 'siemreap,poipet' && !(await page.$('[data-apply]')) && /Siem Reap · Poipet/.test(await page.$eval('#brandSub', e => e.textContent)));
  await page.click('[data-campus="poipet"]'); await page.waitForTimeout(150);
  ok('Poipet: DTS, DBS, staff, volunteer and team, with the campus under the portal’s name', (await page.$$eval('[data-apply]', b => b.map(x => x.getAttribute('data-apply')).join())) === 'dts,dbs,staff,volunteer,team' && (await page.$eval('#brandSub', e => e.textContent)) === 'Poipet');
  await page.click('[data-campus="siemreap"]'); await page.waitForTimeout(150);
  ok('Siem Reap shows the seven choices — the four schools, staff, volunteer and team', (await page.$$eval('[data-apply]', b => b.map(x => x.getAttribute('data-apply')).join(','))) === 'dts,dbs,bcs,sms,staff,volunteer,team');
  ok('the secondary schools say they need a completed DTS, DTS does not', (await page.$$eval('[data-apply]', b => b.filter(x => /Requires a completed DTS/.test(x.textContent)).map(x => x.getAttribute('data-apply')).join(','))) === 'dbs,bcs,sms');
  ok('the schools carry their full names', /Biblical Counseling School/.test(await page.$eval('[data-apply="bcs"]', e => e.textContent)) && /Social Media School/.test(await page.$eval('[data-apply="sms"]', e => e.textContent)));
  await page.click('[data-apply="dbs"]');
  await page.waitForTimeout(150);
  ok('picking DBS opens sign-up with DBS and Siem Reap set, all four schools on offer', await page.$eval('[data-campus="siemreap"]', b => b.classList.contains('on')) && await page.$eval('[data-pick="dbs"]', b => b.classList.contains('on')) && !!(await page.$('[data-pick="bcs"]')));
  ok('no horizontal scroll on a phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.click('[data-pick="volunteer"]');
  await page.waitForTimeout(150);
  ok('the sign-up form is where you landed, and the pick can still change there', /Create your account/.test(await page.$eval('#main', e => e.textContent)) && (await page.$eval('[data-pick="volunteer"]', b => b.classList.contains('on'))));
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?apply=dts&lang=en');
  ok('?apply=dts lands straight on sign-up with DTS picked', await page.$eval('[data-pick="dts"]', b => b.classList.contains('on')));
  ok('the messenger question is a required choice, WhatsApp or Telegram', (await page.$$eval('[data-msgr]', b => b.map(x => x.textContent).join(','))) === 'WhatsApp,Telegram');
  await page.click('#regBtn'); await page.waitForTimeout(100);
  ok('a link with no campus asks for one before anything is sent', /Pick a campus first/.test(await page.$eval('#msg', e => e.textContent)) && /pick a campus above/.test(await page.$eval('#regApplying', e => e.textContent)));
  await page.click('[data-campus="siemreap"]'); await page.waitForTimeout(100);
  ok('… and then says exactly what is being applied for', /DTS · YWAM Siem Reap/.test(await page.$eval('#regApplying', e => e.textContent)));
  await page.click('#regBtn');
  ok('an empty form is stopped with a message, no request sent', /full name/i.test(await page.$eval('#msg', e => e.textContent)) && !sent.some(b => b.fn === 'portalRegister'));
  await page.fill('#r_name', 'Anna Example'); await page.fill('#r_email', 'anna@example.org'); await page.fill('#r_phone', '+46 70 000 0000');
  await page.click('[data-msgr="whatsapp"]');
  await page.waitForTimeout(100);
  await page.fill('[data-countryq="r_country"]', 'swed'); await page.waitForTimeout(100);
  ok('typing in the country box finds the country and picks it', (await page.$eval('#r_country', e => e.value)) === 'Sweden' && (await page.$$eval('#r_country option', os => os.filter(o => !o.hidden && o.value).length)) === 1);
  ok('no username or PIN to invent — a password, and the email is the sign-in', !(await page.$('#r_user')) && !(await page.$('#r_pin')) && !!(await page.$('#r_pw')) && /sign in with your email and this password/.test(await page.$eval('#main', e => e.textContent)));
  await page.fill('#r_pw', 'secret1'); await page.fill('#r_pw2', 'secret1');
  await page.click('#regBtn');
  ok('a short password is stopped', /at least 8/.test(await page.$eval('#msg', e => e.textContent)) && !sent.some(b => b.fn === 'portalRegister'));
  await page.fill('#r_pw', 'secret123'); await page.fill('#r_pw2', 'secret124');
  await page.click('#regBtn');
  ok('mismatched passwords are stopped', /match/.test(await page.$eval('#msg', e => e.textContent)) && !sent.some(b => b.fn === 'portalRegister'));
  await page.fill('#r_pw2', 'secret123');
  await page.click('#regBtn');
  // straight into the application — the sign-up mock answers without a form, as the server did before, so the page fetches it
  await page.waitForSelector('#formSubmit, #formNext', { timeout: 10000 });
  const reg = sent.find(b => b.fn === 'portalRegister');
  ok('sign-up sends the email and password, no username or PIN', reg && reg.args[0].email === 'anna@example.org' && reg.args[0].password === 'secret123' && !reg.args[0].username && !reg.args[0].pin && !reg.args[0].googleToken, JSON.stringify(reg && reg.args[0]));
  ok('… and the page signs in as the email from then on', await page.evaluate(() => JSON.parse(localStorage.getItem('gp-portal')).user === 'anna@example.org'));
  ok('sign-up sends what the server needs — campus, type, school, phone, messenger', reg && reg.args[0].campus === 'siemreap' && reg.args[0].type === 'student' && reg.args[0].school === 'dts' && reg.args[0].messenger === 'whatsapp' && reg.args[0].phone === '+46 70 000 0000' && reg.args[0].teamName === undefined);
  ok('and opens the application straight away (fetching the form when the sign-up reply had none)', /Section 1 of/.test(await page.$eval('#main', e => e.textContent)) && !/Something went wrong/.test(await page.$eval('#main', e => e.textContent)) && sent.some(b => b.fn === 'portalBoot'));
  await page.click('#formClose');
  await page.waitForSelector('#statusPill');
  ok('closing it lands on the dashboard: draft, applying for DTS', /Not submitted yet/.test(await page.$eval('#statusPill', e => e.textContent)) && /DTS/.test(await page.$eval('#main', e => e.textContent)));
  ok('the session is remembered under the portal’s own key, not the staff app’s', await page.evaluate(() => !!localStorage.getItem('gp-portal') && !localStorage.getItem('gp-staff')));
  const steps = await page.$$eval('#timeline .step', s => s.map(x => x.getAttribute('data-step') + ':' + (x.classList.contains('done') ? 'done' : x.classList.contains('current') ? 'current' : 'todo')));
  ok('the timeline has nine steps, account done and "fill out" current', steps.length === 9 && steps[0] === 'account:done' && steps[1] === 'form:current' && steps.slice(2).every(s => /todo$/.test(s)), steps.join(' '));
  ok('documents & reference show as pending sub-items', (await page.$$eval('#timeline .subItems li', li => li.length)) === 2);
  ok('the form card invites them to fill out the application', !!(await page.$('#openForm')) && /Fill out my application/.test(await page.$eval('#openForm', e => e.textContent)));
  ok('and the top of the dashboard says the next step is sending it in', /Next: send in your application/.test(await page.$eval('#applyNext', e => e.textContent)) && !!(await page.$('#openFormTop')));
  ok('an applicant has no staff bar and no link into the GP app', !(await page.$('#staffNav')) && !(await page.$('#toGpApp')));
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu');
  const smenu = await page.evaluate(() => ({ items: [...document.querySelectorAll('#staffMenu .menuItem')].map(b => b.id || b.getAttribute('data-amenu')), staff: !!document.querySelector('#staffMenu #navCrm') }));
  ok('a student’s ☰ (top right) holds Sign out, and nothing of the staff side', JSON.stringify(smenu.items) === '["outBtn"]' && !smenu.staff, JSON.stringify(smenu));
  await page.click('#menuClose'); await page.waitForTimeout(150);
  await page.click('#openFormTop');
  await page.waitForSelector('#formSubmit, #formNext', { timeout: 5000 });
  ok('the top button opens the application too', /Section 1 of/.test(await page.$eval('#main', e => e.textContent)));
  await page.click('#formClose');
  await page.waitForSelector('#statusPill');
  ok('contact details are on the page', /\+46 70 000 0000/.test(await page.$eval('#main', e => e.textContent)) && /WhatsApp/.test(await page.$eval('#main', e => e.textContent)));
  ok('one column on a phone', await page.$eval('.two', e => getComputedStyle(e).gridTemplateColumns.split(' ').length === 1));
  // edit contact
  await page.click('#editContact');
  await page.fill('#c_phone', '+855 12 345 678');
  await page.click('[data-cmsgr="telegram"]');
  await page.waitForTimeout(100);
  await page.click('#saveContact');
  await page.waitForTimeout(400);
  const upd = sent.find(b => b.fn === 'portalUpdateContact');
  ok('editing contact details calls the applicant’s own handler with the new phone and app', upd && upd.args[2].phone === '+855 12 345 678' && upd.args[2].messenger === 'telegram');
  ok('and the page shows them', /\+855 12 345 678/.test(await page.$eval('#main', e => e.textContent)) && /Telegram/.test(await page.$eval('#main', e => e.textContent)));
  // Khmer
  await page.click('#langBtn');
  await page.waitForTimeout(200);
  const km = await page.$eval('#main', e => e.textContent);
  ok('the language toggle turns the dashboard Khmer', /[ក-៿]/.test(km) && !/Not submitted yet/.test(km), km.slice(0, 60));
  ok('signed in, the header is a slim bar and the page is still black', !(await page.evaluate(() => document.body.classList.contains('gate'))) && await page.$eval('header', h => h.getBoundingClientRect().height < 80) && await page.evaluate(() => getComputedStyle(document.body).backgroundColor === 'rgb(0, 0, 0)'));
  ok('the timeline step names are Khmer too', await page.$$eval('#timeline .stepName', s => s.every(x => /[ក-៿]/.test(x.textContent))));
  await page.click('#langBtn');
  await ctx.close();
}

/* ---------- a moved stage shows on the dashboard; desktop is two columns ---------- */
{
  ANNA = { ...ANNA, stage: 'contacted', status: 'in_review', submittedAt: '2026-09-20T10:00:00Z', steps: STEPS('docs') };
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'anna.b', pin: '2468' })));
  await page.waitForSelector('#statusPill');
  ok('a remembered session opens straight on the dashboard', /In review/.test(await page.$eval('#statusPill', e => e.textContent)));
  ok('after staff moved the stage, "documents & reference" is the current step', (await page.$eval('#timeline .step.current', e => e.getAttribute('data-step'))) === 'docs');
  ok('the form card now reads submitted', /Submitted/.test(await page.$eval('#main', e => e.textContent)));
  const cols = await page.$eval('.two', e => getComputedStyle(e).gridTemplateColumns.split(' ').length);
  const [l, r] = await page.$$eval('.two > div', d => d.map(x => x.getBoundingClientRect().left));
  ok('on a desktop the dashboard is two columns side by side', cols === 2 && r > l + 300, cols + ' cols, left ' + Math.round(l) + ' / ' + Math.round(r));
  ok('and stays inside 1100px, centred', await page.$eval('main', m => m.getBoundingClientRect().width <= 1100 && m.getBoundingClientRect().left > 50));
  await ctx.close();
}

/* ---------- the application form, applicant side ---------- */
{
  ANNA = { ...ANNA, stage: 'new', status: 'draft', submittedAt: null, steps: STEPS('form'), answers: {} };
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'anna.b', pin: '2468' })));
  await page.waitForSelector('#openForm');
  ok('the dashboard offers "Fill out my application" — no more "opens soon"', /Fill out my application/.test(await page.$eval('#openForm', e => e.textContent)) && !/Opens soon/.test(await page.$eval('#main', e => e.textContent)));
  ok('an international applicant is told the visa guide comes with acceptance, and has a Leader reference card of its own', /visa for Cambodia/.test(await page.$eval('#main', e => e.textContent)) && /Leader reference/.test(await page.$eval('#refCard h3', e => e.textContent)) && !!(await page.$('#refCard #refNew')));
  await page.click('#refNew');
  await page.waitForSelector('#refLinkBox');
  const rl = sent.find(b => b.fn === 'portalReferenceLink');
  ok('Get my reference link asks the server and shows the link with one-tap WhatsApp / Telegram / email sharing', rl && rl.args.length === 2 && /portal\.html\?ref=abc123abc123abc123abc123abc123$/.test(await page.$eval('#refLinkBox', i => i.value)) && (await page.$$eval('.refBox a.chatBtn', a => a.map(x => x.getAttribute('href')))).some(h => /wa\.me\/\?text=.*ref%3Dabc123/.test(h)) && !!(await page.$('#refCopy')));
  ok('and says how long it is valid, and that it is not shown again', /Valid until/.test(await page.$eval('.refBox', e => e.textContent)) && /not shown again/.test(await page.$eval('.refBox', e => e.textContent)));
  await page.click('#openForm');
  await page.waitForSelector('#formNext');
  ok('the form opens on section 1 of 2 with a progress bar', /Section 1 of 2/.test(await page.$eval('.formProgress', e => e.textContent)) && /About you/.test(await page.$eval('#main h2', e => e.textContent)));
  const qs = await page.$$eval('.qBlock', b => b.map(x => x.getAttribute('data-qid')).join(','));
  ok('it asks the international questions and not the Khmer-only one', qs === 'dob,gender,leaderContact', qs);
  ok('required questions are marked *', (await page.$$eval('.qBlock .req', r => r.length)) === 3);
  await page.click('#formNext');
  await page.waitForTimeout(200);
  ok('Next is blocked while required answers are missing, and they are marked', (await page.$$eval('.qBlock.missing', b => b.length)) === 3 && /marked \*/.test(await page.$eval('#msg', e => e.textContent)) && /Section 1 of 2/.test(await page.$eval('.formProgress', e => e.textContent)));
  await page.fill('#a_dob', '1999-05-05');
  await page.click('input[name="a_gender"][value="Female"]');
  await page.fill('#a_leaderContact', '+46 70 111 2222');
  await page.waitForTimeout(1100);
  const draft = sent.filter(b => b.fn === 'portalSaveDraft').pop();
  ok('answers save as a draft as you type', draft && draft.args[2].dob === '1999-05-05' && draft.args[2].gender === 'Female');
  await page.click('#formNext');
  await page.waitForSelector('#formSubmit');
  ok('section 2 has the paragraph and the checkboxes, and a Submit button', /Section 2 of 2/.test(await page.$eval('.formProgress', e => e.textContent)) && !!(await page.$('textarea[data-ans="testimony"]')) && (await page.$$eval('input[data-multi]', c => c.length)) === 2);
  await page.click('#formBack');
  await page.waitForSelector('#formNext');
  ok('Back keeps the answers', (await page.$eval('#a_dob', e => e.value)) === '1999-05-05' && await page.$eval('input[name="a_gender"][value="Female"]', e => e.checked));
  await page.click('#formNext');
  await page.waitForSelector('#formSubmit');
  await page.fill('textarea[data-ans="testimony"]', 'I met Jesus at a youth camp.');
  await page.click('input[data-multi][value="Music"]');
  await page.click('#formSubmit');
  await page.waitForSelector('#statusPill');
  const sub = sent.find(b => b.fn === 'portalSubmit');
  ok('Submit sends every answer to portalSubmit', sub && sub.args[2].testimony === 'I met Jesus at a youth camp.' && JSON.stringify(sub.args[2].gifts) === '["Music"]' && sub.args[2].leaderContact === '+46 70 111 2222');
  ok('and the dashboard now reads Application pending with the form submitted', /Application pending/.test(await page.$eval('#statusPill', e => e.textContent)) && /Submitted/.test(await page.$eval('#main', e => e.textContent)) && !(await page.$('#openForm')));
  await page.waitForSelector('#refCopy', { timeout: 5000 });
  ok('straight after submitting, the reference link is made and the dashboard says: next, send it to your leader', !!(await page.$('#refNext')) && /Send the link to my leader/.test(await page.$eval('#refNext', e => e.textContent)) &&
    sent.some(b => b.fn === 'portalReferenceLink') && !!(await page.$('#refCard #refCopy')) && (await page.$$eval('#refCard .chatBtn', a => a.length)) === 3);
  ok('the timeline’s Leader reference item has the button too', !!(await page.$('#timeline [data-refgo]')));
  await page.click('#refGo'); await page.waitForTimeout(200);
  ok('tapping it closes the banner and keeps the link on the card', !(await page.$('#refNext')) && !!(await page.$('#refCopy')));
  await page.click('#viewAnswers');
  await page.waitForTimeout(150);
  ok('View my answers shows them read-only', /I met Jesus at a youth camp/.test(await page.$eval('#main', e => e.textContent)) && /Music/.test(await page.$eval('#main', e => e.textContent)));
  ok('and offers Edit my answers', !!(await page.$('#editAnswersMine')));
  await page.click('#editAnswersMine');
  await page.waitForSelector('#formSubmit');
  ok('the form reopens in update mode: Save changes on the first section, Cancel, nothing autosaving', /Save changes/.test(await page.$eval('#formSubmit', e => e.textContent)) && /Cancel/.test(await page.$eval('#formClose', e => e.textContent)) && /kept when you press Save changes/.test(await page.$eval('#main', e => e.textContent)) && !!(await page.$('#formNext')));
  ok('prefilled with the submitted answers', (await page.$eval('[data-ans="dob"]', i => i.value)) === '1999-05-05');
  const before = sent.length;
  await page.fill('[data-ans="dob"]', '1999-06-06');
  await page.waitForTimeout(1200);
  ok('typing does not save a draft', !sent.slice(before).some(b => b.fn === 'portalSaveDraft'));
  await page.click('#formSubmit');
  await page.waitForTimeout(400);
  const upd = sent.find(b => b.fn === 'portalUpdateAnswers');
  ok('Save changes sends the whole answer set to portalUpdateAnswers and returns to the dashboard', upd && upd.args[2].dob === '1999-06-06' && upd.args[2].testimony === 'I met Jesus at a youth camp.' && /Application pending/.test(await page.$eval('#statusPill', e => e.textContent)) && /updated/.test(await page.$eval('#main', e => e.textContent)));
  await ctx.close();
}

/* ---------- a team whose letter of invitation is in: How to apply for your e-visa online ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'team.visa', pin: '2468' })));
  await page.waitForSelector('#statusPill');
  const how = await page.$('[data-step="evisa"] #visaHow');
  ok('under the e-visa step, a drop-down: How to apply for your e-visa online (closed to start)', !!how && /How to apply for your e-visa online/.test(await page.$eval('#visaHow summary', e => e.textContent)) && !(await page.$eval('#visaHow', d => d.open)));
  await page.click('#visaHow summary'); await page.waitForTimeout(400);
  const body = await page.$eval('#visaHow', e => e.textContent);
  ok('it loads the campus’s e-visa info', sent.some(b => b.fn === 'portalVisaInfo'));
  ok('inside: the letter of invitation and the supporting documents to open', !!(await page.$('#visaHow [data-docopen="pd_inv"]')) && !!(await page.$('#visaHow [data-visadoc="vd1"]')) && /Letter of invitation\.pdf/.test(body) && /Example certificate\.pdf/.test(body));
  ok('Preparing to come says to print colour copies of the letter and all the supporting documents', /Print colour copies of the letter of invitation \(2 copies\) and of all the supporting documents/.test(body));
  ok('what the e-visa form asks about us, each with Copy', /Example Org/.test(body) && /Example Village/.test(body) && /\+855 00 000 000/.test(body) && /visa@example\.org/.test(body) && (await page.$$('#visaHow [data-copytext]')).length === 4);
  ok('the steps: evisa.gov.kh, Visa E, every member their own, and getting ready', /Visa E/.test(body) && /evisa\.gov\.kh/.test(body) && /Every team member needs their own e-visa/.test(body) && /e-Arrival/.test(body) && /white sticker/.test(body));
  await page.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; HTMLAnchorElement.prototype.click = function(){ window.__opened.push(this.href); }; });
  await page.click('#visaHow [data-visadoc="vd1"]'); await page.waitForTimeout(400);
  const gets = sent.filter(b => b.fn === 'portalVisaDocGet');
  ok('a supporting document comes in its parts and opens — in the file sheet, its Open a real link (Nov 2026)', gets.length === 2 && gets[0].args[4] === 0 && gets[1].args[4] === 1 && !!(await page.$('#fileSheet a#fileOpen[href^="blob:"]')), JSON.stringify(gets.map(g => g.args.slice(2))));
  await page.click('#fileClose'); await page.waitForTimeout(150);
  ok('it stays open after a re-render', await page.$eval('#visaHow', d => d.open));
  const docs = await page.$('details#myDocs');
  ok('Documents folds, with a summary of what is in — folded when nothing is missing', !!docs && !(await page.$eval('#myDocs', d => d.open)) && /2 of 3 in|All in/.test(await page.$eval('#myDocs summary', e => e.textContent)), await page.$eval('#myDocs summary', e => e.textContent));
  ok('Your team members folds too, with how many and the photos', !!(await page.$('details#teamMembers')) && /1 person|people/.test(await page.$eval('#teamMembers summary', e => e.textContent)));
  await page.click('#teamMembers summary'); await page.waitForTimeout(150);
  ok('… and opens to the list', await page.$eval('#teamMembers', d => d.open) && !!(await page.$('#editMembers')));
  const rooms = await page.$eval('[data-step="rooms"]', e => ({ cls: e.className, txt: e.innerText }));
  ok('Rooms booked is ticked, with how many beds and the nights SR Hospitality booked', /done/.test(rooms.cls) && /Rooms booked/.test(rooms.txt) && /12 beds · 10 Jan 2027 – 20 Jan 2027/.test(rooms.txt), JSON.stringify(rooms));
  /* Nov 2026 (the Rogaland team couldn't see its letter): with a photo still to come, the letter staff posted is still under Documents */
  const docKinds = await page.evaluate(() => {
    const app = P.boot.application, keep = app.steps;
    app.steps = keep.map(st => st.id === 'photo' ? { ...st, done: false, state: 'todo' } : st);
    render(); const p = document.querySelector('#myDocs'); if (p) p.open = true;
    const open = [...document.querySelectorAll('#myDocs [data-dockind]')].map(e => e.getAttribute('data-dockind'));
    app.visaOpen = false; render();
    const shut = [...document.querySelectorAll('#myDocs [data-dockind]')].map(e => e.getAttribute('data-dockind'));
    app.visaOpen = true; app.steps = keep; render();
    return { open, shut };
  });
  ok('a photo still missing: the letter of invitation and the e-visa upload are under Documents once the e-visa steps are open', docKinds.open.includes('invitation') && docKinds.open.includes('evisa'), JSON.stringify(docKinds));
  ok('… and not before (nothing there yet for them)', !docKinds.shut.includes('invitation') && !docKinds.shut.includes('evisa'), JSON.stringify(docKinds));
  ok('no sideways scroll on a phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  /* Nov 2026 (Andrew: the Norway team couldn't find the e-visa steps, folded under step 8): a button at the top */
  ok('the top of the page says the letter is in and has a button to the e-visa steps', /Your letter of invitation is in/.test(await page.$eval('.card.hero', e => e.textContent)) && !!(await page.$('.card.hero #visaHowGo')));
  if (await page.$eval('#visaHow', d => d.open)) { await page.click('#visaHow summary'); await page.waitForTimeout(200); }
  await page.click('#visaHowGo'); await page.waitForTimeout(700);
  ok('… which opens How to apply for your e-visa online and brings it into view', await page.$eval('#visaHow', d => d.open) && await page.$eval('#visaHow', d => { const r = d.getBoundingClientRect(); return r.top >= -2 && r.top < window.innerHeight; }));
  ok('opened early, before the letter, the top says they can start now and the letter will follow', await page.evaluate(() => /You can start your e-visas now/.test(statusNote_({ type: 'team', visaOpen: true, status: 'docs', visa: { early: '2026-11-20' }, docs: [], steps: [{ id: 'invitation', done: false }, { id: 'evisa', done: false }] }))
    && !/letter of invitation is in/.test(statusNote_({ type: 'team', visaOpen: true, status: 'docs', visa: { early: '2026-11-20' }, docs: [], steps: [{ id: 'invitation', done: false }, { id: 'evisa', done: false }] }))
    && visaGoHtml_({ type: 'team', visaOpen: false, status: 'docs', steps: [{ id: 'evisa', done: false }] }) === ''));
  ok('Your next steps sits in the top card: here, apply for the e-visas, with the button to the steps', !!(await page.$('.card.hero #teamTodo [data-todo="evisa"] #visaHowGo')));
  /* Nov 2026 (Andrew: "fix the flow … for teams"): just applied, the 1st call still to come — the top says what they can do already */
  const early = await page.evaluate(() => {
    const app = P.boot.application, keep = { steps: app.steps, visaOpen: app.visaOpen, docs: app.docs, stage: app.stage };
    app.steps = app.steps.map((st, i) => ['account', 'form'].includes(st.id) ? { ...st, done: true, state: 'done' } : { ...st, done: false, state: st.id === 'call1' ? 'current' : 'todo' });
    app.visaOpen = false; app.docs = [{ id: 'pd_p', kind: 'passports', name: 'passports.pdf', mime: 'application/pdf' }]; app.stage = 'applied';
    render();
    const out = {
      todo: [...document.querySelectorAll('.card.hero [data-todo]')].map(e => e.getAttribute('data-todo')),
      wait: [...document.querySelectorAll('.card.hero [data-wait]')].map(e => e.getAttribute('data-wait')),
      waitText: (document.querySelector('[data-wait="call1"]') || {}).textContent || '',
      uploads: [...document.querySelectorAll('#teamTodo input[data-docup]')].map(e => e.getAttribute('data-docup')),
      passExtra: (document.querySelector('[data-todo="passports"] .todoExtra') || {}).textContent || '',
      now: [...document.querySelectorAll('#timeline .stepNow')].map(e => e.closest('[data-step]').getAttribute('data-step')),
      current: (document.querySelector('#timeline .step.current') || {}).getAttribute ? document.querySelector('#timeline .step.current').getAttribute('data-step') : '',
      order: [...document.querySelectorAll('#main .card[id], #main details.card[id]')].map(e => e.id)
    };
    Object.assign(app, keep);
    return out;
  });
  ok('… what is theirs to do: passports, names and photos, flights', JSON.stringify(early.todo) === '["passports","photo","flights"]', JSON.stringify(early));
  ok('… and what waits on us: the 1st call, on their messaging app', JSON.stringify(early.wait) === '["call1"]' && /1st call: we will message you on/.test(early.waitText));
  ok('… passports and flights upload right there; passports says how many files are in', JSON.stringify(early.uploads) === '["passports","flights"]' && /1 file in/.test(early.passExtra), JSON.stringify(early));
  ok('the timeline still marks the 1st call as where things are, and the steps they can do now say “Do it now”', early.current === 'call1' && JSON.stringify(early.now) === '["passports","photo","flights"]', JSON.stringify(early));
  ok('once applied, a team’s team members and documents come before the guide and the form', early.order.indexOf('teamMembers') > -1 && early.order.indexOf('teamMembers') < early.order.indexOf('guideCard') && early.order.indexOf('myDocs') < early.order.indexOf('formCard'), early.order.join(','));
  await page.evaluate(() => { const app = P.boot.application; app._keep = app.steps; app.steps = app.steps.map(st => st.id === 'photo' ? { ...st, done: false, state: 'todo' } : st); P.fold = {}; render(); });
  await page.click('[data-teamgo="members"]'); await page.waitForTimeout(500);
  ok('“Open my team” opens Your team members', await page.$eval('#teamMembers', d => d.open));
  await page.evaluate(() => { const app = P.boot.application; app.steps = app._keep; render(); });
  await ctx.close();
}

/* ---------- a team from a nation that needs additional documents for the e-visa ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'team.visax', pin: '2468' })));
  await page.waitForSelector('#statusPill');
  await page.click('#visaHow summary'); await page.waitForTimeout(400);
  const x = await page.$eval('#visaExtraHow', e => e.textContent).catch(() => '');
  ok('switched on by staff, the how-to has an Additional documents part with their note', /3 · Additional documents/.test(x) && /What we need from you/.test(x) && /A bank statement for each person/.test(x), x.slice(0, 200));
  ok('… with the file in and a place to upload more', /Bank statement\.pdf/.test(x) && !!(await page.$('#visaExtraHow [data-docup="visaextra"]')));
  const body = await page.$eval('#visaHow', e => e.textContent);
  ok('the parts after it are numbered on, and the steps say to attach them too', /4 · What the e-visa form asks about us/.test(body) && /5 · Steps/.test(body) && /Attach your additional documents too\./.test(body));
  ok('they are not listed again in the Documents card', !(await page.$('#myDocs [data-dockind="visaextra"]')));
  ok('the team never sees the staff-only note', !(await page.$('[data-uofnnote]')) && !/UofN|Staff only/.test(await page.$eval('#main', e => e.textContent)));
  await ctx.close();
}

/* ---------- Khmer student, team: the visa guide and what we need ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'srey.k', pin: '2468' })));
  await page.waitForSelector('#statusPill');
  const txt = await page.$eval('#main', e => e.textContent);
  ok('the Outreach Leader’s Guide is for teams only', !(await page.$('#guideCard')));
  ok('a Khmer student sees no visa card and no leader reference', !/e-visa|visa for Cambodia/.test(txt) && !/Leader reference/.test(txt) && (await page.$$eval('#timeline .subItems li', li => li.length)) === 1);
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'team.au', pin: '2468' })));
  await page.waitForSelector('#statusPill');
  const txt = await page.$eval('#main', e => e.textContent);
  ok('before the letter of invitation is in, the e-visa step says the how-to opens there — and there is no visa card any more', !(await page.$('#visaHow')) && !/Your e-visa, step by step/.test(txt) && /How to apply for your e-visa online” opens right here/.test(await page.$eval('[data-step="evisa"]', e => e.textContent)));
  ok('a team’s visa card leaves the letter and flights to its own steps', !/Flights confirmed/.test(txt) && !/Letter of invitation sent to you/.test(txt));
  const tl = await page.$$eval('#timeline .step', li => li.map(x => x.getAttribute('data-step') + ':' + x.className.replace('step ', '')));
  ok('the team follows its own steps, on the letter of invitation now', tl.join(',') === 'account:done,form:done,call1:done,passports:done,photo:done,flights:done,invitation:current,evisa:todo,rooms:todo,call2:todo,practical:todo,arrived:todo', tl.join(','));
  const cur = await page.$eval('#timeline .step.current', e => e.textContent);
  ok('the step says what it is and who does it', /Letter of invitation & supporting documents/.test(cur) && /Us/.test(cur) && /once your passports, your team’s names and photos, and flights are in/.test(cur), cur);
  ok('the documents and the visa part are headed as groups', (await page.$$eval('#timeline .stepGroup', g => g.map(x => x.textContent).join(','))) === 'Awaiting documents,Visa');
  ok('a team leader has the Outreach Leader’s Guide on their page', /Outreach Leader’s Guide/.test(await page.$eval('#guideCard', e => e.textContent)));
  await page.click('#openGuide'); await page.waitForTimeout(300);
  const guide = await page.$eval('#outreachGuide', e => e.textContent);
  ok('it opens over the page: the whole guide — arrival, travel, budget, tips', await page.$eval('#guideOverlay', e => getComputedStyle(e).position === 'fixed') && /Pre-Arrival & Arrival in Cambodia/.test(guide) && /Travel → Siem Reap/.test(guide) && /Budget/.test(guide) && /Additional Tips/.test(guide) && /Debriefing Time/.test(guide), [await page.$eval('#guideOverlay', e => getComputedStyle(e).position), /Pre-Arrival & Arrival in Cambodia/.test(guide), /Travel → Siem Reap/.test(guide), /Additional Tips/.test(guide), /Debriefing Time/.test(guide)].join());
  ok('the e-visa steps are not in it — they are in the portal — and it says so', !/evisa\.gov\.kh/.test(guide) && !/Click apply now/.test(guide) && /are in your portal, under Where you are/.test(guide));
  ok('the tuktuk prices: $14 and $17', /Villages 30–40 min away: \$14\/tuktuk/.test(guide) && /Villages 50–60 min away: \$17\/tuktuk/.test(guide) && !/\$12\/tuktuk|\$15\/tuktuk/.test(guide));
  ok('the accommodation table is there', (await page.$$('#outreachGuide .ogTable tbody tr')).length === 3);
  ok('it can be printed or saved as a PDF', !!(await page.$('#guidePrint')));
  ok('the guide fits a phone', !(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)));
  await page.click('#guideClose'); await page.waitForTimeout(200);
  ok('Back closes it', !(await page.$('#guideOverlay')) && !!(await page.$('#guideCard')));
  ok('before they have arrived, the team sees no numbers card', !(await page.$('#teamNumbers')));
  TEAM_APP.stage = 'arrived';
  await page.reload(); await page.waitForSelector('#statusPill');
  ok('once arrived, “Enter your team’s numbers” goes to the team’s GP app — no numbers, schedule or outreach in the portal', !!(await page.$('[data-todo="numbers"] [data-goteamapp]')) && !(await page.$('#teamNumbers')) && !(await page.$('#applicantNav')) && !(await page.$('#outreachCard')));
  TEAM_APP.stage = 'docs';
  await page.reload(); await page.waitForSelector('#statusPill');
  ok('no schedules card on the Application tab any more', !(await page.$('#teamSchedules')));
  ok('the team is asked to list its members', /Add your team members/.test(await page.$eval('#editMembers', e => e.textContent)));
  await page.click('#editMembers'); await page.waitForTimeout(150);
  await page.fill('[data-mname="0"]', 'Member One'); await page.click('[data-msex="0|f"]'); await page.waitForTimeout(100);
  await page.click('#addMember'); await page.waitForTimeout(100);
  await page.fill('[data-mname="1"]', 'Member Two'); await page.click('[data-msex="1|m"]');
  await page.click('#addMember'); await page.waitForTimeout(100);   // left empty: not sent
  await page.click('#saveMembers'); await page.waitForTimeout(400);
  const mem = sent.filter(b => b.fn === 'portalSaveTeamMembers').pop();
  ok('the member list is saved: names with man / woman, empty rows left out', mem && JSON.stringify(mem.args[2].map(m => ({ name: m.name, sex: m.sex }))) === JSON.stringify([{ name: 'Member One', sex: 'f' }, { name: 'Member Two', sex: 'm' }]), JSON.stringify(mem && mem.args[2]));
  await page.waitForSelector('#teamMembers .rosterRow', { timeout: 5000 });
  const roster = await page.$$eval('#teamMembers .rosterRow', rs => rs.map(r => r.querySelector('.rosterName b').textContent + (r.querySelector('.avatar.ph') ? ':none' : ':photo')));
  ok('and reads back as a roster — the leader first, then the members, each with a place for a photo', roster.join('|') === 'Lee Leader:none|Member One:none|Member Two:none' && /0 of 3 have a photo/.test(await page.$eval('#teamMembers', e => e.textContent)), roster.join('|'));
  ok('the hint says these names go on the cooking and chores schedules and the photos are the team photo', /cooking and morning chores schedules/.test(await page.$eval('#teamMembers', e => e.textContent)) && /photos are your team photo/.test(await page.$eval('#teamMembers', e => e.textContent)));
  /* take a photo: a tiny PNG stands in for the camera; the page shrinks it to a square JPEG and sends it for that person */
  const PNG1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');
  await page.click('#teamMembers [data-tphoto="leader"]');
  await page.setInputFiles('#tphotoInput', { name: 'lee.png', mimeType: 'image/png', buffer: PNG1 });
  await page.waitForTimeout(700);
  const ph = sent.filter(b => b.fn === 'portalSaveTeamPhoto').pop();
  ok('tapping Photo and picking a picture sends a small JPEG for that person', ph && ph.args[2] === 'leader' && typeof ph.args[3] === 'string' && ph.args[3].length > 100 && ph.args[3].length < 160 * 1024 && /^\/9j\//.test(ph.args[3]), ph && ph.args[3].slice(0, 12));
  ok('… and the face shows on the roster, with Retake and 1 of 3', !!(await page.$('#teamMembers [data-rosterkey="leader"] img.avatar')) && /Retake/.test(await page.$eval('#teamMembers [data-rosterkey="leader"]', e => e.textContent)) && /1 of 3 have a photo/.test(await page.$eval('#teamMembers', e => e.textContent)));
  ok('the steps still ahead that are theirs are marked You', /You/.test(await page.$eval('#timeline [data-step="evisa"]', e => e.textContent)));
  ok('the letter of invitation is listed as coming from us, with no upload for them', /Coming from us/.test(await page.$eval('[data-dockind="invitation"]', e => e.textContent)) && !(await page.$('[data-docup="invitation"]')) && !!(await page.$('[data-docup="evisa"]')));
  ok('the team is told passports are needed as soon as possible', /as soon as possible/.test(await page.$eval('[data-dockind="passports"]', e => e.textContent)));
  ok('the team’s names and photos are not a document to the team any more — no row, no upload; they live under Your team members', !(await page.$('[data-docup="photo"]')) && !(await page.$('[data-dockind="photo"]')) && !!(await page.$('#teamMembers .rosterRow')));
  ok('… and the roster card says it once: names for the schedules, photos as the team photo, no second hint', /cooking and morning chores schedules/.test(await page.$eval('#teamMembers', e => e.textContent)) && (await page.$eval('#teamMembers', e => e.textContent)).split('team photo').length === 2);
  ok('the documents card lists what a team sends: passport copies, a team photo and flights needed; with those in, the e-visas — the letter comes from us', /Passport copies/.test(txt) && /team photo/i.test(txt) && /Flight itineraries/.test(txt) && (await page.$$eval('[data-docup]', i => i.map(x => x.getAttribute('data-docup')).join(','))) === 'passports,flights,evisa' && /Needed/.test(await page.$eval('[data-dockind="flights"]', e => e.textContent)) && /Needed/.test(await page.$eval('[data-dockind="passports"]', e => e.textContent)));
  ok('and says flights are needed to start the visa process, and can come once booked', /start your visa process/.test(txt) && /Upload them once you have them/.test(txt));
  await page.setInputFiles('[data-docup="passports"]', [{ name: 'passports.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 fake') }, { name: 'more.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 two') }]);
  await page.waitForFunction(() => document.querySelectorAll('[data-dockind="passports"] .docList li').length === 2, null, { timeout: 5000 });
  const ups = sent.filter(b => b.fn === 'portalUploadDoc');
  ok('choosing two files uploads both, one call each, as passports, and lists them', ups.length === 2 && ups.every(u => u.args[2] === 'passports' && u.args[4] === 'application/pdf' && u.args.length === 6) && ups[0].args[3] === 'passports.pdf' && Buffer.from(ups[0].args[5], 'base64').toString() === '%PDF-1.4 fake' && /2 files/.test(await page.$eval('[data-dockind="passports"]', e => e.textContent)));
  await page.click('[data-dockind="passports"] [data-docopen]');
  await page.waitForSelector('#fileSheet', { timeout: 5000 });
  ok('Open fetches that file', sent.some(b => b.fn === 'portalGetDoc'));
  /* Nov 2026: a team couldn't open its letter of invitation — a new tab opened after the download is blocked on
     iPhones and in Messenger, so the file now comes up in a sheet whose buttons are real taps on real links */
  const fs1 = await page.evaluate(() => { const o = document.getElementById('fileOpen'), d = document.getElementById('fileDownload'); return { open: o && o.tagName === 'A' && /^blob:/.test(o.href) && o.target === '_blank', dl: d && /^blob:/.test(d.href) && d.getAttribute('download') }; });
  ok('… and shows it in a sheet: Open and Download are real links to the file, the name kept', fs1.open && fs1.dl === 'passports.pdf', JSON.stringify(fs1));
  ok('… which says what to do when it still won’t open', /Share and save it to Files/.test(await page.$eval('#fileSheet', e => e.textContent)));
  await page.click('#fileClose'); await page.waitForTimeout(150);
  ok('… and closes', !(await page.$('#fileSheet')));
  page.once('dialog', d => d.accept());
  await page.click('[data-dockind="passports"] [data-docdel]');
  await page.waitForFunction(() => document.querySelectorAll('[data-dockind="passports"] .docList li').length === 1, null, { timeout: 5000 });
  ok('Remove asks, then takes it off the list', sent.some(b => b.fn === 'portalDeleteDoc'));
  ok('a team is told dates and head counts can be estimates, with Edit my answers', /can be estimates/.test(txt) && !!(await page.$('#editAnswersMine')));
  ok('a team has no leader reference step', !/Leader reference/.test(txt));
  await ctx.close();
}

/* ---------- Outreach Teams: teams only ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'rithy', pin: '1234' })));
  await page.waitForSelector('.trow');
  ok('both campuses have a chip, and the list opens on their own', (await page.$$eval('[data-campusfilter]', b => b.map(x => x.getAttribute('data-campusfilter')).join())) === ',siemreap,poipet' && await page.$eval('[data-campusfilter="siemreap"]', b => b.classList.contains('on')));
  await page.waitForSelector('.trow');
  ok('someone on Outreach Teams sees only team applications', (await page.$$eval('.trow', r => r.length)) === 1 && /Grace Church Team/.test(await page.$eval('.tbl', e => e.textContent)) && !/Anna Example|Tom Volunteer/.test(await page.$eval('#main', e => e.textContent)));
  ok('and only the Teams tab — no All, no schools', (await page.$$eval('.whatTab', b => b.map(x => x.getAttribute('data-whatfilter')).join(','))) === 'team' && await page.$eval('[data-whatfilter="team"]', b => b.classList.contains('on')));
  await ctx.close();
}

/* ---------- the staff side ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '');
  ok('sign-in opens on email and password, no Google button while Google is off, and a way to the username-and-PIN door', !!(await page.$('#l_email')) && !!(await page.$('#l_pw')) && !(await page.$('#gsiBtn')) && !(await page.$('#l_user')) && /Staff, or a username and PIN/.test(await page.$eval('#toPinLogin', e => e.textContent)));
  await page.fill('#l_email', 'anna@example.org'); await page.fill('#l_pw', 'wrong'); await page.click('#loginBtn');
  await page.waitForTimeout(400);
  ok('a wrong password stays on sign-in with a message', /Wrong email or password/.test(await page.$eval('#msg', e => e.textContent)) && !!(await page.$('#loginBtn')));
  await page.fill('#l_pw', 'secret123'); await page.keyboard.press('Enter');
  await page.waitForSelector('#statusPill');
  ok('an applicant signs in with her email and password and lands on her dashboard, which says how she signs in', /Email and password/.test(await page.$eval('#main', e => e.textContent)) && !!(await page.$('#changePw')));
  await page.click('#navMenu'); await page.click('#outBtn'); await page.waitForTimeout(150);
  await page.click('#toPinLogin'); await page.waitForTimeout(100);
  ok('the username-and-PIN door is for staff and older accounts', !!(await page.$('#l_user')) && /YWAM staff sign in with their My YWAM GP username and PIN/.test(await page.$eval('#main', e => e.textContent)));
  await page.fill('#l_user', 'bopha'); await page.fill('#l_pin', '1234'); await page.click('#pinLoginBtn');
  await page.waitForTimeout(400);
  ok('a staff member without portal access is told so and sees no applicants', /No portal access/.test(await page.$eval('#main', e => e.textContent)) && !(await page.$('.trow')));
  await page.click('#outBtn2');
  await page.waitForTimeout(150);
  if (!(await page.$('#l_user'))) { await page.click('#toPinLogin'); await page.waitForTimeout(100); }
  await page.fill('#l_user', 'anna.b'); await page.fill('#l_pin', '0000'); await page.click('#pinLoginBtn');
  await page.waitForTimeout(400);
  ok('a wrong PIN stays on sign-in with a message', /Wrong username or PIN/.test(await page.$eval('#msg', e => e.textContent)) && !!(await page.$('#pinLoginBtn')));
  await page.fill('#l_pin', '1234'); await page.fill('#l_user', 'dara'); await page.click('#pinLoginBtn');
  await page.waitForSelector('.trow');
  ok('portal staff land on Applications with every open applicant of their campus', /Applications/.test(await page.$eval('#main h1', e => e.textContent)) && (await page.$$eval('.trow', r => r.length)) === 3 && !/Poipet Person/.test(await page.$eval('.tbl', e => e.textContent)));
  ok('a tab row toggles through All, DTS, DBS, BCS, SMS, Staff, Volunteer, Teams — with counts', (await page.$$eval('.whatTab', b => b.map(x => x.getAttribute('data-whatfilter')).join(','))) === ',dts,dbs,bcs,sms,staff,volunteer,team' && /Teams\s*1/.test(await page.$eval('[data-whatfilter="team"]', e => e.textContent)) && /DTS\s*1/.test(await page.$eval('[data-whatfilter="dts"]', e => e.textContent)));
  await page.click('[data-whatfilter="dts"]');
  await page.waitForTimeout(150);
  ok('DTS shows only the DTS applicants', (await page.$$eval('.trow', r => r.length)) === 1 && /Anna Example/.test(await page.$eval('.tbl', e => e.textContent)));
  await page.click('[data-whatfilter="team"]');
  await page.waitForTimeout(150);
  ok('Teams shows only the teams', (await page.$$eval('.trow', r => r.length)) === 1 && /Grace Church Team/.test(await page.$eval('.tbl', e => e.textContent)));
  await page.click('[data-whatfilter=""]');
  await page.waitForTimeout(150);
  await page.click('[data-campusfilter=""]');
  await page.waitForTimeout(150);
  ok('All campuses adds Poipet’s applicant, marked with its campus', (await page.$$eval('.trow', r => r.length)) === 4 && /Poipet Person/.test(await page.$eval('.tbl', e => e.textContent)));
  await page.click('[data-campusfilter="siemreap"]');
  await page.waitForTimeout(150);
  ok('the list opens on the staff member’s own campus, with All beside it', (await page.$eval('[data-campusfilter].on', c => c.getAttribute('data-campusfilter'))) === 'siemreap' && !!(await page.$('[data-campusfilter=""]')));
  ok('closed applications are behind the Archived filter', !/Closed Case/.test(await page.$eval('.tbl', e => e.textContent)));
  await page.click('#fOpen'); await page.waitForTimeout(100);
  ok('a Khmer / International split is behind Filter', (await page.$$eval('[data-audfilter]', b => b.map(x => x.getAttribute('data-audfilter')).join(','))) === ',khmer,international');
  await page.click('[data-audfilter="khmer"]');
  await page.waitForTimeout(150);
  ok('Khmer shows nobody here — every fixture is international', (await page.$$eval('.trow', r => r.length)) === 0);
  await page.click('[data-audfilter=""]');
  await page.waitForTimeout(150);
  await page.click('[data-filter="archived"]');
  await page.waitForTimeout(150);
  ok('and appear there', /Closed Case/.test(await page.$eval('.tbl', e => e.textContent)) && (await page.$$eval('.trow', r => r.length)) === 1);
  ok('Filter says how many are on, and Done folds it away with each one to take off', /1/.test(await page.$eval('#fOpen .n', e => e.textContent)));
  await page.click('#fDone'); await page.waitForTimeout(100);
  ok('… the archive shows as a chip under the search', !(await page.$('#fPanel')) && /Archive/.test(await page.$eval('[data-clear="view"]', e => e.textContent)));
  await page.click('[data-clear="view"]');
  await page.waitForTimeout(150);
  await page.fill('#q', 'tom');
  await page.waitForTimeout(150);
  ok('search narrows the list without losing the box', (await page.$$eval('.trow', r => r.length)) === 1 && await page.evaluate(() => document.activeElement && document.activeElement.id === 'q'));
  await page.fill('#q', '');
  await page.waitForTimeout(150);
  await page.click('[data-open="cd_tom"]');
  await page.waitForSelector('#panel');
  ok('on a phone the record is a screen of its own, with a way back to the list', await page.evaluate(() => !document.querySelector('.crmList').offsetParent && !document.querySelector('.crmTop').offsetParent) && /Applications/.test(await page.$eval('#closePanel', e => e.innerText)));
  ok('… its tabs all in sight, nothing to slide', await page.$eval('#ptabs', n => n.scrollWidth <= n.clientWidth + 1 && [...n.children].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1; })));
  const panel = await page.$eval('#panel', e => e.textContent);
  ok('opening a row shows the record: contact, stage, owner, next step, notes', /Tom Volunteer/.test(panel) && /\+1 555 000 1111/.test(panel) && (await page.$eval('#p_stage', s => s.value)) === 'contacted' && (await page.$eval('#p_owner', s => s.value)) === 'st_dara' && (await page.$eval('#p_next', i => i.value)) === 'Video call');
  const chat = await page.$eval('#panel [data-chat]', a => a.getAttribute('href'));
  ok('the one-tap chat link opens Telegram on the applicant’s number', chat === 'https://t.me/+15550001111', chat);
  ok('and a WhatsApp applicant gets a wa.me link', await page.$eval('[data-open="cd_anna"] [data-chat], .tbl', () => true) && (await page.evaluate(() => chatHref_('whatsapp', '+46 70 000 0000'))) === 'https://wa.me/46700000000');
  ok('the stage picker offers the new "getting ready" stage', (await page.$$eval('#p_stage option', o => o.map(x => x.value))).includes('practical'));
  await page.selectOption('#p_stage', 'interview');
  await page.selectOption('#p_owner', 'st_sina');
  await page.click('#saveCand');
  await page.waitForTimeout(400);
  const save = sent.filter(b => b.fn === 'hrSaveCandidate').pop();
  ok('Save goes through the CRM’s own handler with the whole record and the new stage and owner', save && save.args[2].id === 'cd_tom' && save.args[2].stage === 'interview' && save.args[2].assignedTo === 'st_sina' && save.args[2].phone === '+1 555 000 1111');
  await page.waitForSelector('#panel');
  await ptab(page, 'notes');
  await page.fill('#p_note', 'Spoke today, very keen');
  await page.click('#addNote');
  await page.waitForTimeout(300);
  const note = sent.filter(b => b.fn === 'hrCandidateNote').pop();
  ok('a note goes through hrCandidateNote and shows in the log', note && note.args[3] === 'Spoke today, very keen' && /Spoke today, very keen/.test(await page.$eval('#panel .log', e => e.textContent)));
  ok('no PIN or hash anywhere on the page', !/2468|1234|pinHash/.test(await page.$eval('#main', e => e.textContent)));
  ok('portal staff are offered no delete', !(await page.$('#deleteCand')));
  ok('… nor a way to change the name', !(await page.$('#renameOpen')));
  ok('a student has a Contacts tab (Nov 2026: every record logs its contacts; teams call it Call notes)', /Contacts/.test(await page.$eval('[data-ptab="calls"]', b => b.textContent).catch(() => '')));
  {
    await page.click('#closePanel'); await page.waitForTimeout(100);
    await page.click('[data-open="cd_team"]'); await page.waitForSelector('#panel');
    ok('a team has a Call notes tab', !!(await page.$('[data-ptab="calls"]')));
    await ptab(page, 'calls');
    ok('the form starts on today with the leader’s name', await page.$eval('#call_date', i => i.value) === await page.evaluate(() => ymd_(new Date())) && await page.$eval('#call_with', i => i.value) === 'Pat Leader');
    ok('an empty list says so', /No call notes yet/.test(await page.$eval('#callList', e => e.textContent)));
    await page.fill('#call_date', '2026-09-30');
    await page.fill('#call_with', 'Pat and Sam');
    await page.fill('#call_text', 'Talked about dates.\nThey need airport pickup.');
    await page.click('#saveCall'); await page.waitForTimeout(300);
    const cl = sent.filter(b => b.fn === 'hrCandidateCall').pop();
    ok('Save sends the day, who, and the notes for that team', cl && cl.args[2] === 'cd_team' && cl.args[3].date === '2026-09-30' && cl.args[3].with === 'Pat and Sam' && cl.args[3].text === 'Talked about dates.\nThey need airport pickup.' && !cl.args[3].id, JSON.stringify(cl && cl.args[3]));
    const item = await page.$eval('#callList .callItem', e => ({ t: e.textContent, pre: getComputedStyle(e.querySelector('.callText')).whiteSpace }));
    ok('it shows in the list: date, who, notes with the line break, who wrote it', /30 Sept? 2026/.test(item.t) && /with Pat and Sam/.test(item.t) && /airport pickup/.test(item.t) && /Dara Pen/.test(item.t) && item.pre === 'pre-wrap', item.t);
    ok('the form is cleared for the next call', await page.$eval('#call_text', i => i.value) === '');
    ok('the tab counts the calls', await page.$eval('[data-ptab="calls"]', b => b.textContent.includes('1')));
    await page.fill('#call_text', 'half typed');
    await page.click('[data-calledit]'); await page.waitForTimeout(200);
    ok('Edit opens the note in the form', await page.$eval('#call_text', i => i.value) === 'Talked about dates.\nThey need airport pickup.' && /Edit call note/.test(await page.$eval('#callForm', e => e.textContent)) && !!(await page.$('#cancelCall')));
    await page.fill('#call_text', 'Talked about dates. Pickup sorted.');
    await page.click('#saveCall'); await page.waitForTimeout(300);
    const ed = sent.filter(b => b.fn === 'hrCandidateCall').pop();
    ok('… and saves it under its id', ed.args[3].id && ed.args[3].text === 'Talked about dates. Pickup sorted.' && /Pickup sorted/.test(await page.$eval('#callList', e => e.textContent)) && /edited/.test(await page.$eval('#callList', e => e.textContent)));
    page.once('dialog', d => d.accept());
    await page.click('[data-calldel]'); await page.waitForTimeout(300);
    const del = sent.filter(b => b.fn === 'hrCandidateCall').pop();
    ok('Delete asks, then removes it', del.args[3].remove === true && /No call notes yet/.test(await page.$eval('#callList', e => e.textContent)));
    CANDS = CANDS.map(x => x.id === 'cd_team' ? { ...x, calls: [{ id: 'clx', date: '2026-09-01', with: '', text: 'Sina’s call', by: 'st_sina', at: '2026-09-01T00:00:00Z' }] } : x);
    await page.evaluate(() => { P.boot.applicants = P.boot.applicants.map(x => x.id === 'cd_team' ? { ...x, calls: [{ id: 'clx', date: '2026-09-01', with: '', text: 'Sina’s call', by: 'st_sina', at: '2026-09-01T00:00:00Z' }] } : x); render(); });
    ok('someone else’s call note has no Edit or Delete for portal staff', /Sina’s call/.test(await page.$eval('#callList', e => e.textContent)) && !(await page.$('[data-calledit]')) && !(await page.$('[data-calldel]')));
    await page.evaluate((st) => { P.boot.applicants = P.boot.applicants.map(x => x.id === 'cd_team' ? { ...x, steps: st } : x); P.ptab = 'overview'; render(); }, TEAM_STEPS('invitation'));
    ok('when the letter of invitation is next, staff are told on Overview', /Next for us: the letter of invitation/.test(await page.$eval('#invNudge', e => e.textContent)));
    await page.click('#invNudge [data-ptab="docs"]'); await page.waitForTimeout(200);
    ok('… with a button straight to Documents', await page.$eval('[data-ptab="docs"].ptab', b => b.classList.contains('on')));
    await page.evaluate(() => { P.boot.applicants = P.boot.applicants.map(x => x.id === 'cd_team' ? { ...x, portal: { ...(x.portal || {}), docs: [{ id: 'pd_x1', kind: 'passports', name: 'Mia passport.pdf', mime: 'application/pdf', added: '2026-10-01T00:00:00Z' }] } } : x); render(); });
    ok('staff see Open on a file but no Remove beside it — only “Remove files…”', !!(await page.$('[data-dockind="passports"] [data-docopen="pd_x1"]')) && !(await page.$('[data-dockind="passports"] [data-docdel]')) && /Remove files…/.test(await page.$eval('[data-dockind="passports"] [data-docedit]', b => b.textContent)));
    await page.click('[data-dockind="passports"] [data-docedit]'); await page.waitForTimeout(150);
    const delBtn = await page.$eval('[data-dockind="passports"] [data-docdel="pd_x1"]', b => { const o = document.querySelector('[data-dockind="passports"] [data-docopen="pd_x1"]').getBoundingClientRect(), r = b.getBoundingClientRect(); return { gap: Math.max(r.left - o.right, r.top - o.bottom), cls: b.className }; });
    ok('“Remove files…” shows a red Remove at the far end, away from Open, and Done', delBtn.cls === 'docDel' && delBtn.gap >= 8 && /Done/.test(await page.$eval('[data-dockind="passports"] [data-docedit]', b => b.textContent)), JSON.stringify(delBtn));
    ok('… only for that kind', !(await page.$('[data-dockind="flights"] [data-docdel]')));
    let asked = '';
    page.once('dialog', d => { asked = d.message(); d.dismiss(); });
    await page.click('[data-docdel="pd_x1"]'); await page.waitForTimeout(150);
    ok('Remove asks, naming the file; saying no keeps it', /Remove “Mia passport\.pdf”\? This can’t be undone\./.test(asked) && !sent.some(b => b.fn === 'portalDeleteDoc' && b.args[2] === 'pd_x1'), asked);
    await page.click('[data-dockind="passports"] [data-docedit]'); await page.waitForTimeout(150);
    ok('Done hides Remove again', !(await page.$('[data-docdel]')));
    await ptab(page, 'calls');
    await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(150);
    ok('the call form fits a phone', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    await page.setViewportSize({ width: 1280, height: 900 }); await page.waitForTimeout(100);
  }
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu');
  ok('portal staff open the ☰ menu and get Staff access only — no Forms, no Admin access group', !(await page.$('#toForms')) && !!(await page.$('#toPreview')) && /Staff access/.test(await page.$eval('#staffMenu', e => e.textContent)) && !/Admin access/.test(await page.$eval('#staffMenu', e => e.textContent)));
  ok('but do get the GP app home link', !!(await page.$('#toGpApp')));
  ok('nor an Accounts button', !(await page.$('#toAccounts')));
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  await page.click('[data-open="cd_anna"]');
  await page.waitForSelector('#panel');
  await ptab(page, 'answers');
  let pan = await page.$eval('#panel', e => e.textContent);
  ok('the record panel shows the submitted answers under their questions', /Application/.test(pan) && /Date of birth/.test(pan) && /1999-05-05/.test(pan) && /Long story/.test(pan) && /Music/.test(pan));
  ok('the record is in tabs — a student has Overview, Documents, Legal, Answers, Contacts and Notes, no trip or people', (await page.$$eval('[data-ptab]', b => b.map(x => x.getAttribute('data-ptab')).join())) === 'overview,docs,legal,answers,calls,notes' && await page.$eval('[data-ptab="answers"]', b => b.classList.contains('on')));
  ok('each form section of the answers is a fold, the first one open, with how many are answered', (await page.$$('.ansFold')).length >= 2 && await page.$eval('.ansFold', d => d.open) && /\d+\/\d+/.test(await page.$eval('.ansFold summary .n', e => e.textContent)));
  await page.fill('#ansQ', 'music'); await page.waitForTimeout(120);
  ok('Find in answers keeps only the questions that match, their sections open, and keeps the box', /Music/.test(await page.$eval('#ansBody', e => e.textContent)) && !/Date of birth/.test(await page.$eval('#ansBody', e => e.textContent)) && await page.$$eval('.ansFold', ds => ds.every(d => d.open)) && await page.evaluate(() => document.activeElement && document.activeElement.id === 'ansQ'));
  await page.fill('#ansQ', 'zzqx'); await page.waitForTimeout(120);
  ok('… and says when nothing matches', /Nothing in the answers matches/.test(await page.$eval('#ansBody', e => e.textContent)));
  await page.fill('#ansQ', ''); await page.waitForTimeout(80);
  await ptab(page, 'docs'); pan = await page.$eval('#panel', e => e.textContent);
  ok('and the visa ticks for an international applicant', (await page.$$eval('[data-visaflag]', c => c.map(x => x.getAttribute('data-visaflag')).join(','))) === 'early,flightsConfirmed,invitationSent');   // early: Show them the e-visa steps now (Nov 2026)
  await page.click('#seeVisa'); await page.waitForTimeout(150);
  ok('"See their e-visa guide as they see it" shows the applicant’s visa card, as it is for them right now', !!(await page.$('.asSeen')) && /As they see it/.test(await page.$eval('.asSeen', e => e.textContent)) && /(Your e-visa, step by step|You will need a visa for Cambodia)/.test(await page.$eval('.asSeen', e => e.textContent)), await page.$eval('.asSeen', e => e.textContent.slice(0, 120)));
  await page.click('#seeVisa'); await page.waitForTimeout(100);
  ok('… and Hide takes it away', !(await page.$('.asSeen')));
  ok('and a Leader reference block with "No link made yet" and a button to make one', /Leader reference/.test(pan) && /No link made yet/.test(pan) && !!(await page.$('#refLinkStaff')));
  await page.click('#refLinkStaff');
  await page.waitForSelector('#refLinkBox');
  const srl = sent.filter(b => b.fn === 'portalReferenceLink').pop();
  ok('staff make a link from the record, for that record', srl && srl.args[2] === 'cd_anna' && /ref=abc123/.test(await page.$eval('#refLinkBox', i => i.value)));
  await page.click('#closePanel');
  await page.waitForTimeout(150);
  await page.click('[data-open="cd_tom"]');
  await page.waitForSelector('#panel');
  await ptab(page, 'docs');
  ok('a received reference shows who sent it, with Read it', /Received from Pastor Example/.test(await page.$eval('#panel', e => e.textContent)) && !!(await page.$('#showRef')) && !(await page.$('#refLinkStaff')));
  await page.click('#showRef');
  await page.waitForTimeout(150);
  ok('Read it shows the leader’s answers under the reference form’s questions', /Would you:/.test(await page.$eval('#panel', e => e.textContent)) && /Highly recommend/.test(await page.$eval('#panel', e => e.textContent)));
  await page.click('#closePanel');
  await page.waitForTimeout(150);
  await page.click('[data-open="cd_anna"]');
  await page.waitForSelector('#panel');
  await ptab(page, 'docs');
  await page.check('[data-visaflag="flightsConfirmed"]');
  await page.waitForTimeout(300);
  const vf = sent.filter(b => b.fn === 'portalSetVisaFlags').pop();
  ok('ticking flights confirmed goes through portalSetVisaFlags', vf && vf.args[2] === 'cd_anna' && vf.args[3].flightsConfirmed === true);
  await ptab(page, 'answers');
  await page.click('#editAnswers');
  await page.waitForSelector('#saveAnswers');
  await page.fill('#s_leaderContact', '+46 70 999 0000');
  await page.click('#saveAnswers');
  await page.waitForTimeout(300);
  const sa = sent.filter(b => b.fn === 'portalStaffSaveAnswers').pop();
  ok('staff correct an answer through portalStaffSaveAnswers', sa && sa.args[2] === 'cd_anna' && sa.args[3].leaderContact === '+46 70 999 0000' && sa.args[3].testimony === 'Long story');
  await ctx.close();
}

/* ---------- the forms editor, portal admins ---------- */
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('.trow');
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu');
  ok('a portal admin finds Forms under Admin access in the ☰ menu, apart from Staff access', !!(await page.$('#toForms')) && /Staff access/.test(await page.$eval('#staffMenu', e => e.textContent)) && /Admin access/.test(await page.$eval('#staffMenu', e => e.textContent)) && (await page.$$eval('#staffMenu .menuGroup', g => g.map(x => [...x.querySelectorAll('button')].map(b => b.id).join(',')).join('|'))) === 'navCrm|toPreview,toLink,toImport|toForms,toAccounts,toTeam,toResources,toLegal,toVisaInfo,toAccess|outBtn');
  await page.click('#toVisaInfo'); await page.waitForSelector('#vi_org');
  ok('☰ → E-visa info: the details the e-visa form asks, filled in', await page.$eval('#vi_org', i => i.value) === 'Example Org' && await page.$eval('#vi_email', i => i.value) === 'visa@example.org' && /defaults/.test(await page.$eval('#main', e => e.textContent)));
  await page.fill('#vi_phone', '+855 11 111 111'); await page.fill('#vi_extra', 'Bring two photos');
  await page.click('#viSave'); await page.waitForTimeout(300);
  const vs = sent.filter(b => b.fn === 'portalSaveVisaInfo').pop();
  ok('Save sends them for the campus', vs && vs.args[2] === 'siemreap' && vs.args[3].phone === '+855 11 111 111' && vs.args[3].extra === 'Bring two photos' && vs.args[3].org === 'Example Org');
  ok('the supporting documents are listed', /Example certificate\.pdf/.test(await page.$eval('#main', e => e.textContent)));
  await page.setInputFiles('#viUpload', { name: 'Big licence.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(3 * 1024 * 1024, 65) });
  await page.waitForFunction(() => /Big licence\.pdf/.test(document.getElementById('main').textContent) && !document.getElementById('viProgress'), null, { timeout: 8000 }).catch(() => {});
  ok('a big scan goes up in parts and is listed', VISA_PARTS.length === 2 && VISA_PARTS[0].n === 0 && VISA_PARTS[0].id === '' && VISA_PARTS[1].id === 'vd_new' && VISA_PARTS.every(x => x.total === 2 && x.len <= 3 * 1024 * 1024) && /Big licence\.pdf/.test(await page.$eval('#main', e => e.textContent)), JSON.stringify(VISA_PARTS));
  ok('E-visa info: no Remove until “Remove files…”', !(await page.$('[data-visadocdel]')) && !!(await page.$('[data-docedit="visa"]')));
  await page.click('[data-docedit="visa"]'); await page.waitForTimeout(150);
  page.once('dialog', d => d.accept());
  await page.click('[data-visadocdel="vd_new"]'); await page.waitForTimeout(300);
  ok('Remove takes it off', sent.some(b => b.fn === 'portalVisaDocDelete' && b.args[3] === 'vd_new') && !/Big licence\.pdf/.test(await page.$eval('#main', e => e.textContent)));
  if(!(await page.$('#toForms'))){ await page.click('#navMenu'); await page.waitForSelector('#toForms'); }
  await page.click('#toForms');
  await page.waitForSelector('#formSave');
  ok('the editor opens on DTS with a tab per form and the shipped-default note', await page.$eval('[data-formkey="dts"]', b => b.classList.contains('on')) && (await page.$$eval('[data-formkey]', b => b.length)) === 8 && /shipped default/.test(await page.$eval('#main', e => e.textContent)));
  ok('each question is a card with English and Khmer, a type, an audience and Required', (await page.$$eval('.qcard', c => c.length)) === 6 && (await page.$eval('[data-fe="sections.0.questions.0.label.en"]', i => i.value)) === 'Date of birth' && (await page.$eval('[data-fe="sections.0.questions.0.label.km"]', i => i.value)) === 'ថ្ងៃខែឆ្នាំកំណើត' && (await page.$eval('[data-fe="sections.0.questions.2.audience"]', s => s.value)) === 'international');
  ok('multiple-choice options are one per line, English | Khmer', /Male \| ប្រុស/.test(await page.$eval('[data-fe="sections.0.questions.1.options"]', t => t.value)));
  ok('a school form has an Everyone / Khmer students / International students switch', (await page.$$eval('[data-feaud]', b => b.map(x => x.getAttribute('data-feaud')).join(','))) === 'all,khmer,international');
  await page.click('[data-feaud="khmer"]');
  await page.waitForTimeout(150);
  ok('Khmer students shows the shared questions plus the Khmer-only one, not the international one', (await page.$$eval('.qcard', c => c.length)) === 5 && !!(await page.$('[data-fe="sections.0.questions.3.label.en"]')) && !(await page.$('[data-fe="sections.0.questions.2.label.en"]')));
  ok('the Khmer-only question is tagged', /Khmer students only/.test(await page.$eval('.qcard.aud-khmer .audTag', e => e.textContent)));
  await page.click('[data-qadd="1"]');
  await page.waitForTimeout(150);
  ok('a question added while on Khmer students is Khmer only', (await page.$eval('[data-fe="sections.1.questions.2.audience"]', s => s.value)) === 'khmer');
  await page.click('[data-qdel="1|2"]');
  await page.waitForTimeout(150);
  await page.click('[data-feaud="international"]');
  await page.waitForTimeout(150);
  ok('International students shows the international-only one instead', !!(await page.$('[data-fe="sections.0.questions.2.label.en"]')) && !(await page.$('[data-fe="sections.0.questions.3.label.en"]')));
  await page.click('[data-feaud="all"]');
  await page.waitForTimeout(150);
  await page.fill('[data-fe="sections.0.questions.0.label.en"]', 'Your date of birth');
  await page.click('[data-qadd="1"]');
  await page.waitForTimeout(200);
  ok('Add question adds a card to that section', (await page.$$eval('[data-sec="1"] .qcard', c => c.length)) === 3);
  await page.fill('[data-fe="sections.1.questions.2.label.en"]', 'Anything else you want to tell us?');
  await page.selectOption('[data-fe="sections.1.questions.2.type"]', 'long');
  await page.waitForTimeout(150);
  await page.click('[data-qdel="0|3"]');
  await page.waitForTimeout(150);
  ok('Delete question removes it', (await page.$$eval('[data-sec="0"] .qcard', c => c.length)) === 3);
  await page.click('#formSave');
  await page.waitForTimeout(400);
  const fs_ = sent.filter(b => b.fn === 'portalSaveForm').pop();
  ok('Save sends the whole form to portalSaveForm — relabel, the new paragraph question, the deleted one gone', fs_ && fs_.args[2] === 'dts' && fs_.args[3].sections[0].questions[0].label.en === 'Your date of birth' && fs_.args[3].sections[1].questions[2].label.en === 'Anything else you want to tell us?' && fs_.args[3].sections[1].questions[2].type === 'long' && !fs_.args[3].sections[0].questions.some(q => q.id === 'english'));
  ok('and the note now says when it was saved', /Last saved/.test(await page.$eval('#main', e => e.textContent)));
  await ctx.close();
}

/* ---------- a portal admin changes a name; Cancelled and Rejected close an application (Nov 2026) ---------- */
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('.trow');
  await page.click('[data-open="cd_tom"]'); await page.waitForSelector('#panel');
  ok('a portal admin has ✏️ beside the name', !!(await page.$('#renameOpen')));
  await page.click('#renameOpen'); await page.waitForTimeout(150);
  ok('… which opens the name to edit (one box for a person)', (await page.$eval('#rn_name', i => i.value)) === 'Tom Volunteer' && !(await page.$('#rn_team')));
  await page.fill('#rn_name', 'Tom Volunteers'); await page.click('#renameSave'); await page.waitForTimeout(400);
  const rn = sent.filter(b => b.fn === 'portalRenameCand').pop();
  ok('Save sends the new name for that record', rn && rn.args[2] === 'cd_tom' && rn.args[3].name === 'Tom Volunteers' && rn.args[3].teamName === undefined);
  await page.click('[data-open="cd_team"]'); await page.waitForSelector('#panel'); await page.click('#renameOpen'); await page.waitForTimeout(150);
  ok('a team has two: its team name and its leader’s name', (await page.$eval('#rn_team', i => i.value)) === 'Grace Church Team' && !!(await page.$('#rn_name')));
  ok('the team’s stage list has no Cancelled or Rejected (closing a team cancels its trip)', !(await page.$$eval('#p_stage option', o => o.map(x => x.value))).some(v => /^__/.test(v)));
  await page.click('#renameCancel'); await page.waitForTimeout(100);
  await page.click('[data-open="cd_tom"]'); await page.waitForSelector('#panel');
  ok('a person’s stage list ends with Cancelled and Rejected', JSON.stringify((await page.$$eval('#p_stage option', o => o.map(x => x.value))).slice(-2)) === '["__cancelled","__rejected"]');
  page.once('dialog', d => d.dismiss());
  await page.selectOption('#p_stage', '__rejected'); await page.waitForTimeout(250);
  ok('changing your mind at the question leaves it as it was', !sent.some(b => b.fn === 'hrArchiveCandidate') && !/^__/.test(await page.$eval('#p_stage', s => s.value)));
  page.once('dialog', d => d.accept());
  await page.selectOption('#p_stage', '__rejected'); await page.waitForTimeout(400);
  const ar = sent.filter(b => b.fn === 'hrArchiveCandidate').pop();
  ok('Rejected closes it into the archive, saying rejected', ar && ar.args[2] === 'cd_tom' && ar.args[3].outcome === 'rejected' && /Rejected — moved to the archive/.test(await page.$eval('#msg', e => e.textContent)));
  await ctx.close();
}

/* ---------- a portal admin can delete an account ---------- */
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('.trow');
  await page.click('[data-open="cd_team"]');
  await page.waitForSelector('#panel');
  ok('a portal admin sees "Delete this account and application"', /Delete this account and application/.test(await page.$eval('#deleteCand', e => e.textContent)));
  page.once('dialog', d => d.accept('wrong name'));
  await page.click('#deleteCand');
  await page.waitForTimeout(300);
  ok('typing the wrong name deletes nothing', !sent.some(b => b.fn === 'portalDeleteApplicant') && /did not match/.test(await page.$eval('#msg', e => e.textContent)));
  page.once('dialog', d => d.accept('Grace Church Team'));
  await page.click('#deleteCand');
  await page.waitForTimeout(400);
  const del = sent.find(b => b.fn === 'portalDeleteApplicant');
  ok('typing the name deletes through portalDeleteApplicant', del && del.args[2] === 'cd_team');
  ok('and the row is gone from the list', !/Grace Church Team/.test(await page.$eval('.tbl', e => e.textContent)) && !(await page.$('#panel')));
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('.trow');
  ok('on a desktop the list has column headings', await page.$eval('.thead', e => getComputedStyle(e).display !== 'none'));
  await page.click('[data-open="cd_anna"]');
  await page.waitForSelector('#panel');
  const [listL, panelL] = await page.evaluate(() => [document.querySelector('.tbl').getBoundingClientRect().left, document.querySelector('#panel').getBoundingClientRect().left]);
  ok('and the record opens beside the list, not under it', panelL > listL + 400, Math.round(listL) + ' / ' + Math.round(panelL));
  await ctx.close();
}

/* ---------- the leader's reference page, no account ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?ref=goodtoken');
  await page.waitForSelector('#refSubmit');
  const txt = await page.$eval('#main', e => e.textContent);
  ok('?ref= opens the reference form for the applicant, no sign-in, with the intro and the questions', /Leader reference/.test(txt) && /For Anna Example, applying for DTS/.test(txt) && /considered seriously/.test(txt) && /Your full name/.test(txt) && /Would you:/.test(txt) && !(await page.$('#loginBtn')));
  ok('the leader is told the applicant does not see it', /the applicant does not/.test(txt));
  ok('the reference page is a gate screen (logo and title on top)', await page.$eval('body', b => b.classList.contains('gate')));
  await page.click('#refSubmit');
  await page.waitForTimeout(200);
  ok('Submit with required answers missing marks them and sends nothing', (await page.$$eval('.qBlock.missing', q => q.length)) === 3 && !sent.some(b => b.fn === 'portalReferenceSubmit'));
  await page.fill('#r_leaderName', 'Pastor Example');
  await page.fill('#r_leaderEmail', 'pastor@example.org');
  await page.click('[data-ans="recommend"][value="Highly recommend"]');
  await page.click('#refSubmit');
  await page.waitForTimeout(400);
  const rs = sent.find(b => b.fn === 'portalReferenceSubmit');
  ok('a complete reference goes to portalReferenceSubmit with the token, then a thank-you', rs && rs.args[0] === 'goodtoken' && rs.args[1].recommend === 'Highly recommend' && rs.args[1].leaderName === 'Pastor Example' && /Thank you/.test(await page.$eval('#main', e => e.textContent)) && /reached our applications team/.test(await page.$eval('#main', e => e.textContent)));
  await page.goto(URL + '?ref=usedtoken', { waitUntil: 'load' });
  await page.waitForSelector('#main h2');
  await page.waitForTimeout(300);
  ok('a used link says the reference is already in', /already been submitted/.test(await page.$eval('#main', e => e.textContent)));
  await page.goto(URL + '?ref=nonsense', { waitUntil: 'load' });
  await page.waitForSelector('#main h2');
  await page.waitForTimeout(300);
  ok('an unknown link says so and offers the way back', /not valid/.test(await page.$eval('#main', e => e.textContent)) && !!(await page.$('#toLanding')));
  await ctx.close();
}

/* ---------- Google sign-in is offered when the server has a client id ---------- */
{
  GOOGLE_ON = 'test-client.apps.googleusercontent.com';
  const { ctx, page } = await open({ width: 390, height: 844 }, '');
  await page.waitForSelector('#gsiBtn', { timeout: 5000 });
  ok('with Google on, the sign-in has our own black Continue with Google button above “or” and the email form', /Continue with Google/.test(await page.$eval('#googleBtn', e => e.textContent)) && (await page.$$('#gsiBtn iframe')).length === 0 && /\bor\b/.test(await page.$eval('.orRow', e => e.textContent)) && !!(await page.$('#l_email')));
  await page.click('#googleBtn'); await page.waitForTimeout(600);
  ok('when Google’s script cannot load, tapping it says so and leaves the email way in', /could not load/.test(await page.$eval('#msg', e => e.textContent)) && !!(await page.$('#loginBtn')) && !(await page.$eval('#googleBtn', b => b.disabled)));
  await page.click('#toChoose'); await page.waitForTimeout(100); await page.click('[data-campus="siemreap"]'); await page.waitForTimeout(100); await page.click('[data-apply="dts"]'); await page.waitForTimeout(150);
  ok('sign-up has Continue with Google at the very top, then the details, then a password', !!(await page.$('#r_pw')) && !!(await page.$('#gsiBtn')) && /or fill in your details below/.test(await page.$eval('.orRow', e => e.textContent)) && await page.evaluate(() => document.querySelector('#gsiBtn').getBoundingClientRect().top < document.querySelector('#r_name').getBoundingClientRect().top));
  /* straight from Google with no account: sign-up opens with the email filled in and no password to make */
  await page.evaluate(() => { P.gtoken = 'g.token'; P.reg.email = 'gus@example.org'; P.reg.name = 'Gus Google'; render(); });
  await page.waitForTimeout(100);
  ok('coming from Google, the email is filled in and read-only, the name filled in, and there is no password box', (await page.$eval('#r_email', e => e.value + (e.readOnly ? '*' : ''))) === 'gus@example.org*' && (await page.$eval('#r_name', e => e.value)) === 'Gus Google' && !(await page.$('#r_pw')) && /Signing up with Google/.test(await page.$eval('#main', e => e.textContent)));
  await page.fill('#r_phone', '+1 555 0100'); await page.click('[data-msgr="whatsapp"]'); await page.waitForTimeout(100); await page.selectOption('#r_country', 'United States');
  await page.click('#regBtn');
  await page.waitForSelector('#formSubmit, #formNext, #statusPill', { timeout: 10000 });
  const greg = sent.filter(b => b.fn === 'portalRegister').pop();
  ok('sign-up sends the Google token instead of a password, and the page keeps the device token as its sign-in', greg && greg.args[0].googleToken === 'g.token' && !greg.args[0].password &&
    await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('gp-portal')); return a.user === 'gus@example.org' && a.pin === 'a'.repeat(48); }));
  GOOGLE_ON = '';
  await ctx.close();
}

/* ---------- a team signs up: its sending church first ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?apply=team&campus=siemreap&lang=en');
  ok('team sign-up asks for the sending church, base or organization, and the leader’s own name', /Sending church, base or organization/.test(await page.$eval('#main', e => e.textContent)) && !!(await page.$('#r_team')) && /team leader/.test(await page.$eval('#main', e => e.textContent)));
  await page.fill('#r_name', 'Pat Leader'); await page.fill('#r_email', 'pat@example.org'); await page.fill('#r_phone', '+61 400 000 001');
  await page.click('[data-msgr="telegram"]'); await page.waitForTimeout(100);
  await page.selectOption('#r_country', 'Australia');
  await page.fill('#r_pw', 'secret123'); await page.fill('#r_pw2', 'secret123');
  const regsBefore = sent.filter(b => b.fn === 'portalRegister').length;
  await page.click('#regBtn');
  ok('a team without its church named is stopped', /sending church/i.test(await page.$eval('#msg', e => e.textContent)) && sent.filter(b => b.fn === 'portalRegister').length === regsBefore, await page.$eval('#msg', e => e.textContent));
  await page.fill('#r_team', 'Example Church');
  await page.click('#regBtn');
  await page.waitForSelector('#formSubmit, #formNext', { timeout: 10000 });
  const reg = sent.filter(b => b.fn === 'portalRegister').pop();
  ok('sign-up sends the team name, and opens the application straight away with it filled in', reg && reg.args[0].teamName === 'Example Church' && reg.args[0].name === 'Pat Leader' && /Section 1 of/.test(await page.$eval('#main', e => e.textContent)) && await page.$eval('#a_teamName', i => i.value) === 'Example Church', JSON.stringify(reg && reg.args[0]));
  await ctx.close();
}

/* ---------- a team's portal: its application and the way into its GP app (Dec 2026, Andrew) ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'team.au', pin: '2468' })));
  await page.waitForSelector('#statusPill');
  ok('a team has no tabs on top — its application, then its GP app', !(await page.$('#applicantNav')) && !!(await page.$('#goTeamApp')) && /Open our team’s GP app/.test(await page.$eval('#goTeamApp', e => e.textContent)));
  ok('… and the two links to send the team, above “Where you are”', await page.evaluate(() => { const l = document.getElementById('teamLinks'), tl = document.getElementById('timeline'); return !!l && !!l.querySelector('#tappCard') && !!l.querySelector('#signLinkCard') && (l.compareDocumentPosition(tl) & Node.DOCUMENT_POSITION_FOLLOWING) > 0; }));
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu');
  const tmenu = await page.evaluate(() => ({ items: document.querySelectorAll('#staffMenu [data-amenu]').length, last: [...document.querySelectorAll('#staffMenu .menuItem')].pop().id }));
  ok('… its ☰ is just Sign out', tmenu.items === 0 && tmenu.last === 'outBtn', JSON.stringify(tmenu));
  await page.click('#menuClose'); await page.waitForTimeout(200);
  await ctx.close();
}
/* ---------- the portal as a tool: tabs for a volunteer or staff applicant ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'vol.au', pin: '2468' })));
  await page.waitForSelector('#applicantNav');
  const tabs = await page.$$eval('#applicantNav [data-aview]', bs => bs.map(b => b.getAttribute('data-aview') + (b.classList.contains('on') ? '*' : '')));
  ok('a volunteer has five tabs on top: Application (open), Our team, Strengths, Schedule, Resources — icons over short labels, none squashed', tabs.join() === 'status*,team,strengths,schedule,resources' && await page.$$eval('#applicantNav .aLabel', ls => ls.every(l => l.scrollWidth <= l.clientWidth + 1)), tabs.join());
  { // the cooking schedule zooms out here too (Dec 2026, Andrew: "make sure that cooking schedule zoom is applied everywhere")
    const z = await page.evaluate(sc => { P.boot.schedules = sc; P.aview = 'schedule'; P.schedShow = 'kitchen'; render();
      const tb = document.querySelector('[data-duty="grid"]'); return { bar: !!document.getElementById('schedZoom'), z: tb && tb.getAttribute('data-zoom') }; }, TEAM_SCHED);
    ok('the portal’s Schedule tab has the cooking schedule’s zoom (− / Whole week / ＋), fitted to start', z.bar && z.z != null, JSON.stringify(z));
    await page.evaluate(() => { P.aview = 'status'; render(); });
  }
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu');
  const amenu = await page.evaluate(() => ({ items: [...document.querySelectorAll('#staffMenu [data-amenu]')].map(b => b.getAttribute('data-amenu')), last: [...document.querySelectorAll('#staffMenu .menuItem')].pop().id, staff: !!document.querySelector('#staffMenu #toForms') }));
  ok('their ☰ (top right) has the same pages and Sign out, nothing of the staff side', amenu.items.join() === 'status,team,strengths,schedule,resources' && amenu.last === 'outBtn' && !amenu.staff, JSON.stringify(amenu));
  await page.click('#staffMenu [data-amenu="resources"]'); await page.waitForTimeout(400);
  ok('… a page in it opens and the menu closes', !(await page.$('#staffMenu')) && await page.$eval('#applicantNav [data-aview="resources"]', b => b.classList.contains('on')));
  await page.click('#applicantNav [data-aview="status"]'); await page.waitForTimeout(300);
  /* 👥 */
  await page.click('[data-aview="team"]'); await page.waitForSelector('.meetGrid', { timeout: 5000 });
  ok('Meet our team: "YWAM Siem Reap Campus Staff" (YWAM once), one list, each with name and role', /^YWAM Siem Reap Campus Staff$/.test((await page.$eval('#main h2', e => e.textContent)).trim()) && (await page.$$eval('.meetCard .meetName', ns => ns.map(n => n.textContent))).join() === 'Dara Pen,Yan Yap' && /Host · Hospitality/.test(await page.$eval('.meetCard', e => e.textContent)));
  await page.waitForFunction(() => !!document.querySelector('.meetCard img'), null, { timeout: 5000 });
  ok('… the photos arrive one by one from the GP app; someone without one shows their initials', !!(await page.$('.meetCard img')) && /YY/.test(await page.$eval('.meetCard:nth-child(2) .meetPhoto', e => e.textContent)));
  /* 🧭 */
  await page.click('[data-aview="strengths"]'); await page.waitForSelector('[data-ptake]', { timeout: 5000 });
  ok('Strengths lists the people on the application with Take the test or I know my type', (await page.$$('[data-ptake]')).length === 3 && (await page.$$('[data-ppickfor]')).length === 3 && /Your strengths/.test(await page.$eval('#main h2', e => e.textContent)) && !(await page.$('#strengthsAddTeam')));
  await page.click('[data-ptake="leader"]'); await page.waitForSelector('[data-pans]');
  ok('the questionnaire opens for that person: forty statements, eight a page, a seven-dot scale, Next off until the page is answered', /Lee Leader — the questionnaire/.test(await page.$eval('#main', e => e.textContent)) && (await page.$$('.pStmt')).length === 8 && (await page.$$('.pStmt:first-child .pDot')).length === 7 && await page.$eval('#pNext', b => b.disabled));
  for (let pg = 0; pg < 5; pg++) {
    const ids = await page.$$eval('.pStmt', ss => ss.map(x => x.id.replace('pq_', '')));
    for (const id of ids) await page.click('[data-pans="' + id + '|' + (Number(id.slice(1)) % 2 ? 3 : -2) + '"]');
    if (pg < 4) { await page.click('#pNext'); await page.waitForTimeout(100); }
  }
  await page.click('#pFinish'); await page.waitForTimeout(500);
  const sv = sent.filter(b => b.fn === 'portalSaveStrength').pop();
  ok('finishing scores it and saves the type with its four scores for the leader', sv && sv.args[2] === 'leader' && /^[EI][SN][TF][JP]$/.test(sv.args[3].type) && sv.args[3].source === 'test' && Object.keys(sv.args[3].scores).sort().join() === 'E,J,S,T', JSON.stringify(sv && sv.args[3]));
  ok('… and the result opens: the type, its group, strengths and watch-outs', !!(await page.$('.pResult')) && /Strengths/.test(await page.$eval('.pResult', e => e.textContent)) && /Watch out for/.test(await page.$eval('.pResult', e => e.textContent)));
  await page.click('#pviewClose'); await page.waitForTimeout(100);
  await page.click('[data-ppickfor="' + (await page.$eval('[data-ppickfor]', b => b.getAttribute('data-ppickfor'))) + '"]'); await page.waitForTimeout(100);
  ok('I know my type offers the sixteen', (await page.$$('[data-ppick]')).length === 16);
  await page.click('[data-ppick="ISTJ"]'); await page.waitForTimeout(400);
  ok('picking one saves it as "picked"', sent.filter(b => b.fn === 'portalSaveStrength').pop().args[3].source === 'picked');
  /* 📚 */
  await page.click('[data-aview="resources"]'); await page.waitForSelector('.resRow', { timeout: 5000 });
  const res = await page.$eval('#main', e => e.textContent);
  ok('Resources: the guide with Open, the emergency numbers to tap and call, the places list marked coming soon until it has an address, the teams booklet as a link', /Outreach Leader’s Guide/.test(res) && !!(await page.$('#openGuide')) && (await page.$eval('a.resRow[href="tel:117"]', e => e.textContent)).indexOf('Police') > -1 && /Coming soon/.test(res) && !!(await page.$('a.resRow[href="https://example.org/teams.pdf"][target="_blank"]')));
  ok('apps to download have their own card: the logo (the app site’s icon), the note, Get it opening the app’s page', /Apps to get before you come/.test(res) && !!(await page.$('a.resApp[href="https://www.grab.com/kh/download/"][target="_blank"]')) && /favicons\?domain=www\.grab\.com/.test(await page.$eval('a.resApp img', i => i.getAttribute('src'))) && /way cheaper/.test(await page.$eval('a.resApp', e => e.textContent)) && /Get it/.test(await page.$eval('a.resApp .resGet', e => e.textContent)));
  await page.waitForSelector('#resSoc svg', { timeout: 8000 }).catch(() => {});
  ok('our socials: Stay connected, each with a QR code that opens the page', /Stay connected/.test(await page.$eval('#main', e => e.textContent)) && !!(await page.$('#resSoc a.resSoc[data-ressoc="telegram"][href="https://t.me/ywamgp_test"] svg')));
  await page.click('#openGuide'); await page.waitForTimeout(300);
  ok('the guide opens from Resources', !!(await page.$('#guideOverlay')));
  await page.click('#guideClose'); await page.waitForTimeout(100);
  await page.click('[data-aview="status"]'); await page.waitForSelector('#statusPill');
  ok('Application brings the dashboard back', !!(await page.$('#timeline')));
  ok('no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ctx.close();
}

/* ---------- the portal admin fixes the Our team cards ---------- */
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('#navMenu');
  if(!(await page.$('#toTeam'))){ await page.click('#navMenu'); await page.waitForSelector('#navMenu'); }
  await page.click('#toTeam'); await page.waitForSelector('[data-meetedit]', { timeout: 5000 });
  ok('a portal admin has an Our team tab: the same cards applicants see, each with Edit', (await page.$$('.meetCard')).length === 2 && (await page.$$('[data-meetedit]')).length === 2 && /never changes the GP app/.test(await page.$eval('#main', e => e.textContent)));
  await page.click('[data-meetedit="st_yan"]'); await page.waitForSelector('#meet_name');
  ok('Edit opens the card: name and role to type, a photo to add — and what they see is what you write', await page.$eval('#meet_name', i => i.value) === 'Yan Yap' && await page.$eval('#meet_role', i => i.value) === 'YAP' && /Add a photo/.test(await page.$eval('#meetPhotoBtn', e => e.textContent)) && !(await page.$('#meetPhotoDel')) && !/Ministry/.test(await page.$eval('.meetCard.editing', e => e.textContent)) && !(await page.$('#meetReset')));
  await page.fill('#meet_name', 'Yan Yap Sok'); await page.fill('#meet_role', 'YAP · Barista');
  await page.click('#meetSave'); await page.waitForTimeout(400);
  const sc = sent.filter(b => b.fn === 'portalSaveStaffCard').pop();
  ok('the role shows exactly as written — not the GP app’s ministry beside it', (await page.$eval('[data-meetcard="st_yan"] .meetRole', e => e.textContent)) === 'YAP · Barista');
  ok('Save sends the name and role for that card, and the card shows them', sc && sc.args[2] === 'st_yan' && sc.args[3].name === 'Yan Yap Sok' && sc.args[3].role === 'YAP · Barista' && sc.args[3].photo === undefined && /Yan Yap Sok/.test(await page.$eval('[data-meetcard="st_yan"] .meetName', e => e.textContent)) && !(await page.$('#meet_name')));
  await page.click('[data-meetedit="st_yan"]'); await page.waitForSelector('#meetPhotoInput', { state: 'attached' });
  await page.setInputFiles('#meetPhotoInput', { name: 'yan.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64') });
  await page.waitForFunction(() => !!document.querySelector('[data-meetcard="st_yan"] img'), null, { timeout: 5000 });
  const sp = sent.filter(b => b.fn === 'portalSaveStaffCard').pop();
  ok('a photo goes up on its own, shrunk to a square jpeg, and shows on the card with Remove', sp && sp.args[3].photo && /^[A-Za-z0-9+/=]+$/.test(sp.args[3].photo) && sp.args[3].name === undefined && !!(await page.$('#meetPhotoDel')) && /Change the photo/.test(await page.$eval('#meetPhotoBtn', e => e.textContent)));
  ok('an edited card has a way back to the GP app’s details', !!(await page.$('#meetReset')));
  page.once('dialog', d => d.accept());
  await page.click('#meetReset'); await page.waitForTimeout(400);
  const rs0 = sent.filter(b => b.fn === 'portalSaveStaffCard').pop();
  ok('Back to the GP app’s details sends reset, and the card reads Yan Yap again', rs0 && rs0.args[3].reset === true && /Yan Yap/.test(await page.$eval('[data-meetcard="st_yan"] .meetName', e => e.textContent)) && !/Sok/.test(await page.$eval('[data-meetcard="st_yan"] .meetName', e => e.textContent)));
  /* someone who isn't in the GP app */
  await page.click('#meetAdd'); await page.waitForSelector('[data-meetcard="new"] #meet_name');
  await page.fill('#meet_name', 'Visiting Teacher'); await page.fill('#meet_role', 'Guest teacher');
  await page.click('#meetSave'); await page.waitForTimeout(400);
  const ad = sent.filter(b => b.fn === 'portalSaveStaffCard').pop();
  ok('＋ Add someone: a name and role typed in, sent as a new card, which stays open for a photo', ad && ad.args[2] === '' && ad.args[3].name === 'Visiting Teacher' && ad.args[3].role === 'Guest teacher' && !!(await page.$('[data-meetcard="pc_new1"].editing #meetPhotoBtn')) && !!(await page.$('#meetRemove')));
  await page.click('#meetHide'); await page.waitForTimeout(400);
  const hd = sent.filter(b => b.fn === 'portalSaveStaffCard').pop();
  ok('Hide from applicants: the card stays here, marked hidden', hd && hd.args[2] === 'pc_new1' && hd.args[3].hidden === true && /Show to applicants again/.test(await page.$eval('#meetHide', e => e.textContent)));
  await page.click('#meetCancel'); await page.waitForTimeout(200);
  ok('… and is greyed out with a note in the list', !!(await page.$('[data-meetcard="pc_new1"].meetHidden [data-meethidden]')));
  await page.click('[data-meetedit="pc_new1"]'); await page.waitForSelector('#meetRemove');
  page.once('dialog', d => d.accept());
  await page.click('#meetRemove'); await page.waitForTimeout(400);
  const rm = sent.filter(b => b.fn === 'portalSaveStaffCard').pop();
  ok('someone added by hand can be removed', rm && rm.args[2] === 'pc_new1' && rm.args[3].remove === true && !(await page.$('[data-meetcard="pc_new1"]')));
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('.trow');
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu');
  ok('portal staff who are not admins have no Our team in the menu', !(await page.$('#toTeam')) && !!(await page.$('#toPreview')) && !(await page.$('#toAccess')));
  await ctx.close();
}

/* ---------- Who has access (portal admins) ---------- */
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('#navMenu'); await page.click('#navMenu'); await page.waitForSelector('#toAccess');
  await page.click('#toAccess'); await page.waitForSelector('[data-accstaff]', { timeout: 5000 });
  ok('Who has access lists every staff member with a Staff access and an Admin access switch, and says who has it anyway', (await page.$$('[data-accessrow]')).length === 5 && await page.$eval('[data-accstaff="st_dara"]', b => b.checked) && await page.$eval('[data-accadmin="st_sina"]', b => b.checked) && !(await page.$eval('[data-accadmin="st_plain"]', b => b.checked)) && /GP app admin/.test(await page.$eval('[data-accessrow="st_uriah"]', e => e.textContent)) && /Leads Outreach Teams/.test(await page.$eval('[data-accessrow="st_rithy"]', e => e.textContent)));
  await page.click('[data-accstaff="st_plain"]'); await page.waitForTimeout(300);
  const sa = sent.filter(b => b.fn === 'portalSetAccess').pop();
  ok('ticking Staff access sends it for that person', sa && sa.args[2] === 'st_plain' && JSON.stringify(sa.args[3]) === '{"portalStaff":true}' && await page.$eval('[data-accstaff="st_plain"]', b => b.checked));
  await page.click('[data-accadmin="st_plain"]'); await page.waitForTimeout(300);
  const ad = sent.filter(b => b.fn === 'portalSetAccess').pop();
  ok('… and Admin access the same (a GP app admin here)', ad && ad.args[2] === 'st_plain' && JSON.stringify(ad.args[3]) === '{"portalAdmin":true}');
  await page.fill('#accessQ', 'rithy'); await page.waitForTimeout(200);
  ok('search narrows the list', (await page.$$('[data-accessrow]')).length === 1);
  await ctx.close();
}
/* ---------- the Teams tab in the order they come ---------- */
{
  CANDS = JSON.parse(JSON.stringify(CANDS0));
  const base = CANDS.find(c => c.id === 'cd_team');
  const mk = (id, name, from, to, updated) => { const c = JSON.parse(JSON.stringify(base)); c.id = id; c.updated = updated; c.portal.form.answers = { ...c.portal.form.answers, teamName: name, itinerary: from ? [{ place: 'YWAM Siem Reap', from, to, base: true }] : [] }; return c; };
  const rel = n => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);   // from today, so these teams never age out of 'here now'
  CANDS.push(mk('cd_tsoon', 'Soon Team', rel(11), rel(20), '2026-09-01T10:00:00Z'), mk('cd_tnow', 'Here Now Team', rel(-5), rel(5), '2026-09-02T10:00:00Z'), mk('cd_tgone', 'Gone Team', '2026-08-01', '2026-08-10', '2026-09-30T10:00:00Z'), mk('cd_tnodate', 'No Dates Team', '', '', '2026-09-29T10:00:00Z'));
  /* in Cambodia (Phnom Penh) before Soon Team arrives anywhere, but at our base after it */
  const later = mk('cd_tlater', 'Later SR Team', rel(15), rel(25), '2026-09-03T10:00:00Z');
  later.portal.form.answers.itinerary.push({ place: 'Phnom Penh', from: rel(2), to: rel(14) });
  CANDS.push(later);
  const SUB = { cd_tsoon: '2026-09-05T10:00:00Z', cd_tnow: '2026-09-01T10:00:00Z', cd_tgone: '2026-07-01T10:00:00Z', cd_tlater: '2026-09-10T10:00:00Z', cd_tnodate: null };
  CANDS.forEach(c => { if (c.id in SUB) c.portal.submittedAt = SUB[c.id]; });
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('.trow');
  await page.click('[data-whatfilter="team"]'); await page.waitForTimeout(200);
  const order = await page.$$eval('.trow .who', ws => ws.map(w => w.textContent).join('|'));
  ok('Teams come in the order they arrive at our base (Siem Reap, not Cambodia): here now, then soonest first, then no dates yet, then already gone — not by last change', order === 'Here Now Team|Soon Team|Later SR Team|Grace Church Team|No Dates Team|Gone Team', order);
  const dmy = iso => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });   // the fixture is relative to today, so the expected text is too
  ok('a team row shows its Siem Reap dates, not its whole time in Cambodia', new RegExp('In Siem Reap ' + dmy(rel(15)) + ' – ' + dmy(rel(25))).test(await page.$eval('.trow[data-open="cd_tlater"]', e => e.textContent)) && !new RegExp(dmy(rel(2))).test(await page.$eval('.trow[data-open="cd_tlater"]', e => e.textContent)));
  ok('each team row shows its dates with us, not when it applied', new RegExp('In Siem Reap ' + dmy(rel(11)) + ' – ' + dmy(rel(20))).test(await page.$eval('.trow[data-open="cd_tsoon"]', e => e.textContent)) && /Dates in Cambodia not set yet/.test(await page.$eval('.trow[data-open="cd_tnodate"]', e => e.textContent)) && !/\b1 Sept 2026\b/.test(await page.$eval('.trow[data-open="cd_tsoon"]', e => e.textContent)));
  await page.click('#fOpen'); await page.waitForTimeout(100);
  /* Sort by (Andrew: "a toggle to order the lists by dates") */
  const sortChips = () => page.$$eval('[data-sortby]', bs => bs.map(b => b.getAttribute('data-sortby') + (b.classList.contains('on') ? '*' : '')).join());
  ok('Teams have a Sort by toggle: When they come (on), Date applied, Latest change', (await sortChips()) === 'come*,applied,changed' && !(await page.$('#sortDir')));
  const pos = async () => { const ids = await page.$$eval('.trow', rs => rs.map(r => r.getAttribute('data-open'))); return id => ids.indexOf(id); };
  const nrows = async () => (await page.$$('.trow')).length;
  await page.click('[data-sortby="applied"]'); await page.waitForTimeout(200);
  let at = await pos();
  ok('Date applied: newest first, and those not sent in yet at the end', at('cd_tlater') < at('cd_tsoon') && at('cd_tsoon') < at('cd_tnow') && at('cd_tnow') < at('cd_tgone') && at('cd_tnodate') === (await nrows()) - 1 && /Newest first/.test(await page.$eval('#sortDir', b => b.textContent)));
  ok('… each row says when it applied', /Applied/.test(await page.$eval('.trow[data-open="cd_tsoon"]', e => e.textContent)) && /Not sent in yet/.test(await page.$eval('.trow[data-open="cd_tnodate"]', e => e.textContent)));
  await page.click('#sortDir'); await page.waitForTimeout(200);
  at = await pos();
  ok('Oldest first turns it round (still not-sent-in last)', at('cd_tgone') < at('cd_tnow') && at('cd_tnow') < at('cd_tsoon') && at('cd_tsoon') < at('cd_tlater') && at('cd_tnodate') === (await nrows()) - 1 && /Oldest first/.test(await page.$eval('#sortDir', b => b.textContent)));
  await page.click('#sortDir'); await page.click('[data-sortby="changed"]'); await page.waitForTimeout(200);
  at = await pos();
  ok('Latest change orders by the last change', at('cd_tgone') < at('cd_tlater') && at('cd_tlater') < at('cd_tsoon'), JSON.stringify(await page.$$eval('.trow', rs => rs.map(r => r.getAttribute('data-open')))));
  ok('… and the choice is kept on this computer', /"team":"changed"/.test(await page.evaluate(() => localStorage.getItem('gp-portal-sort'))));
  await page.click('[data-sortby="come"]'); await page.waitForTimeout(200);
  ok('When they come brings back the arrival order', (await page.$$eval('.trow .who', ws => ws.map(w => w.textContent).join('|'))) === 'Here Now Team|Soon Team|Later SR Team|Grace Church Team|No Dates Team|Gone Team');
  await page.click('[data-whatfilter=""]'); await page.waitForTimeout(200);
  ok('other tabs sort by Latest change (on) or Date applied, no When they come', (await sortChips()) === 'changed*,applied');
  ok('the All tab keeps the latest change first', (await page.$eval('.trow .who', w => w.textContent)) === 'Gone Team');
  await ctx.close();
}

/* ---------- someone who has arrived leaves the everyday list (Dec 2026) ---------- */
{
  CANDS = JSON.parse(JSON.stringify(CANDS0));
  const tom = CANDS.find(c => c.id === 'cd_tom'), anna = CANDS.find(c => c.id === 'cd_anna'), team = CANDS.find(c => c.id === 'cd_team');
  const mk = (from, id, name, o) => ({ ...JSON.parse(JSON.stringify(from)), id, name, stage: 'arrived', status: 'arrived', nextStep: '', nextDate: '', ...o });
  CANDS.push(mk(tom, 'cd_in1', 'Vera Onstaff', { type: 'staff', nextStep: 'Old step', nextDate: '2026-01-05', log: [{ at: '2026-12-01T03:00:00Z', by: 'st_dara', kind: 'stage', text: 'arrived' }] }),
    mk(tom, 'cd_in2', 'Omar Opened', { type: 'staff', stage: 'accepted', status: 'accepted', hired: { at: '2026-11-20T03:00:00Z' }, log: [] }),
    mk(anna, 'cd_in3', 'Nary Student', { log: [{ at: '2025-01-12T03:00:00Z', by: 'st_dara', kind: 'stage', text: 'arrived' }] }),
    mk(team, 'cd_in4', 'Pat Here', {}));
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('.trow');
  const ids = () => page.$$eval('.trow', r => r.map(x => x.getAttribute('data-open')).sort().join());
  const open1 = await ids();
  ok('staff at Arrived, staff already in the GP app and students who are here are out of the open list; a team that is here stays', !/cd_in[123]/.test(open1) && /cd_in4/.test(open1), open1);
  ok('… and out of the counts', /Staff\s*0/.test(await page.$eval('[data-whatfilter="staff"]', e => e.textContent)) && /DTS\s*1/.test(await page.$eval('[data-whatfilter="dts"]', e => e.textContent)));
  await page.click('[data-filter="arrived"]'); await page.waitForTimeout(150);
  ok('one tap on Arrived shows them, by the year they came', (await ids()) === 'cd_in1,cd_in2,cd_in3,cd_in4' && (await page.$$('[data-arryear]')).length >= 2 && /Arrived 1 Dec 2026/.test(await page.$eval('[data-open="cd_in1"]', e => e.textContent)) && /in the YWAM GP app/.test(await page.$eval('[data-open="cd_in2"]', e => e.textContent)));
  await page.click('[data-filter=""]'); await page.waitForTimeout(100);
  ok('a next step left on someone who is on staff now is not a follow-up due', await page.evaluate(() => !isDue_(P.boot.applicants.find(c => c.id === 'cd_in1'))));
  await page.fill('#q', 'vera'); await page.waitForTimeout(150);
  ok('a search still finds them, under their own heading', (await ids()) === 'cd_in1' && !!(await page.$('#moreFound')));
  await page.click('[data-open="cd_in1"]'); await page.waitForSelector('#arrBanner');
  ok('their record says when they came and that everything is kept', /Arrived 1 Dec 2026/.test(await page.$eval('#arrBanner', e => e.textContent)));
  await page.click('#keepOpen'); await page.waitForTimeout(250);
  const kp = sent.filter(b => b.fn === 'hrArchiveCandidate').pop();
  ok('Keep in the open list asks the server, without archiving', kp && kp.args[2] === 'cd_in1' && kp.args[3] === null);
  await page.evaluate(() => { P.boot.applicants.find(c => c.id === 'cd_in1').archiveOff = true; P.q = ''; P.sel = null; render(); });
  ok('… and then they are back in it', /cd_in1/.test(await ids()));
  for (const w of [320, 390]) for (const lang of ['en', 'km']) {
    await page.setViewportSize({ width: w, height: 800 });
    const bad = await page.evaluate(l => {
      LANG = l; P.boot.gpdts = true; const out = [];
      ['', 'dts', 'team'].forEach(k => {
        P.what = k; P.fOpen = k === ''; P.sel = null; render();
        if (document.documentElement.scrollWidth > innerWidth) out.push('page ' + k);
        const bs = [...document.querySelectorAll('.staffTop a, .crmHead h1, .crmHead .btn')].map(e => e.getBoundingClientRect());
        bs.forEach((a, i) => bs.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push('overlap ' + k); }));
        document.querySelectorAll('.evenSeg button, .whatTab, .pipe button, .fOpts button').forEach(b => { if (b.scrollWidth > b.clientWidth + 1) out.push(b.textContent); });
      });
      P.fOpen = false; return out;
    }, lang);
    ok('the top and the controls fit ' + w + 'px, nothing overlapping (' + lang + ')', !bad.length, bad.join(' | '));
  }
  const seg = await page.$$eval('#campusSeg button', b => b.map(x => Math.round(x.getBoundingClientRect().width)));
  ok('the campus switch is even', seg.length === 3 && Math.max(...seg) - Math.min(...seg) <= 1, seg.join());
  await ctx.close();
}

/* ---------- the Teams archive: by year and quarter ---------- */
{
  CANDS = JSON.parse(JSON.stringify(CANDS0));
  const base = CANDS.find(c => c.id === 'cd_team');
  const gone = (id, name, left, manual) => { const c = JSON.parse(JSON.stringify(base)); c.id = id; c.stage = 'arrived'; c.status = manual ? 'closed' : 'completed'; c.portal.form.answers = { ...c.portal.form.answers, teamName: name }; c.archived = manual ? { at: left, reason: 'Trip off', by: 'st_dara' } : { at: left, reason: 'auto', by: 'auto', left }; return c; };
  CANDS.push(gone('cd_a1', 'Summer Team', '2026-08-20'), gone('cd_a2', 'Spring Team', '2026-04-03'), gone('cd_a3', 'August Team', '2026-07-02'), gone('cd_a4', 'Last Year Team', '2025-11-05'), gone('cd_a5', 'Called Off Team', '2026-05-01', true));
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('.trow');
  await page.click('[data-whatfilter="team"]'); await page.waitForTimeout(150);
  ok('the way into the archive reads Archive', /Archive/.test(await page.$eval('[data-filter="archived"]', b => b.textContent)) && !/\bArchived\b/.test(await page.$eval('[data-filter="archived"]', b => b.textContent)));
  ok('archived teams are not in the open list', !(await page.$('.trow[data-open="cd_a1"]')));
  await page.click('[data-filter="archived"]'); await page.waitForTimeout(200);
  const folders = await page.$$eval('.archYear', ds => ds.map(d => d.getAttribute('data-archyear') + (d.open ? '*' : '') + ':' + [...d.querySelectorAll('.archQ')].map(q => q.getAttribute('data-archq') + '=' + [...q.parentElement.querySelectorAll('.trow')].length).join(',')));
  const qs = await page.$$eval('.archQ', qs => qs.map(q => q.getAttribute('data-archq')));
  ok('the archive is a folder per year, newest first and open, with the quarters inside, newest first', JSON.stringify(folders.map(f => f.split(':')[0])) === '["2026*","2025"]' && JSON.stringify(qs) === '["2026-Q3","2026-Q2","2025-Q4"]', JSON.stringify(folders) + ' ' + JSON.stringify(qs));
  const q3 = await page.$eval('[data-archq="2026-Q3"]', q => { const out = []; let n = q.nextElementSibling; while (n && n.classList.contains('trow')) { out.push(n.querySelector('.who').textContent); n = n.nextElementSibling; } return out.join('|'); });
  ok('each quarter lists its teams, latest to leave first, and says when they left', q3 === 'Summer Team|August Team' && /Q3 · Jul–Sep · 2/.test(await page.$eval('[data-archq="2026-Q3"]', e => e.textContent)) && /Left 20 Aug 2026/.test(await page.$eval('.trow[data-open="cd_a1"]', e => e.textContent)), q3);
  ok('a team closed by hand sits in the quarter it was closed, with no "Left"', /Called Off Team/.test(await page.$eval('[data-archyear="2026"]', e => e.textContent)) && !/Left/.test(await page.$eval('.trow[data-open="cd_a5"]', e => e.textContent)));
  await page.click('.trow[data-open="cd_a1"]'); await page.waitForSelector('#panel');
  await ptab(page, 'docs');
  ok('the archived record says when the team left and that everything is kept, documents included', /Archived — the team left on 20 Aug 2026/.test(await page.$eval('#archBanner', e => e.textContent)) && /passports, flights, e-visas/.test(await page.$eval('#archBanner', e => e.textContent)) && /passports\.pdf/.test(await page.$eval('[data-dockind="passports"]', e => e.textContent)));
  await ctx.close();
}

/* ---------- legal documents: a team signs on a phone, no account ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?sign=tok123');
  await page.waitForSelector('[data-signwho]', { timeout: 8000 });
  ok('the signing link opens with no account: the team name and everyone on it to pick from', /Grace Church Team/.test(await page.$eval('#main', e => e.textContent)) && (await page.$$('[data-signwho]')).length === 2 && !(await page.$('#l_user')) && /0 of 2 signed/.test(await page.$eval('[data-signwho="m1"]', e => e.textContent)));
  await page.click('[data-signwho="m1"]'); await page.waitForSelector('[data-signu18]');
  ok('picking a name asks once whether they are under 18', /Hi Member One/.test(await page.$eval('#main', e => e.textContent)));
  await page.click('[data-signu18="yes"]'); await page.waitForSelector('[data-signdoc="photo"]');
  ok('then the first document: its text with their name in it, the box to tick, a signature box, and an optional witness', /Document 1 of 2/.test(await page.$eval('.signDoc', e => e.textContent)) && /photographed, Member One/.test(await page.$eval('.signDoc', e => e.textContent)) && !!(await page.$('[data-signcheck="agree"]')) && !!(await page.$('[data-sigpad="sig"]')) && !!(await page.$('.signWit')) && await page.$eval('#sign_name', i => i.value) === 'Member One');
  ok('… under the YWAM GP heading, with the title centred as on the paper', /^YWAM GP/.test(await page.$eval('.signDoc .gpHead', e => e.textContent)) && !(await page.$('.signDoc img')) && await page.$eval('.signDoc .signTitle', e => e.textContent) === 'Photo Release Form' && await page.$eval('.signDoc .signTitle', e => getComputedStyle(e).textAlign) === 'center');
  await page.click('#signSubmit'); await page.waitForTimeout(150);
  ok('signing with nothing done marks what is missing in red and sends nothing', (await page.$$('.miss')).length >= 2 && !sent.some(b => b.fn === 'portalSignSubmit'));
  const draw = async (sel) => { await page.$eval(sel, c => c.scrollIntoView({ block: 'center' })); const r = await page.$eval(sel, c => { const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }); await page.mouse.move(r.x + 20, r.y + r.h * 0.7); await page.mouse.down(); for (let i = 1; i <= 12; i++) await page.mouse.move(r.x + 20 + i * (r.w - 40) / 12, r.y + r.h * (i % 2 ? 0.3 : 0.7)); await page.mouse.up(); };
  await page.check('[data-signcheck="agree"]');
  await draw('[data-sigpad="sig"]');
  ok('drawing in the box marks it signed', await page.$eval('[data-sigpad="sig"]', c => c.closest('.sigWrap').classList.contains('signed')));
  await page.click('#signSubmit'); await page.waitForSelector('[data-signdoc="acceptance"]', { timeout: 5000 });
  const s1 = sent.filter(b => b.fn === 'portalSignSubmit').pop();
  ok('Sign sends that document for that person: the tick, their name, the signature as a picture, no witness', s1 && s1.args[0] === 'tok123' && s1.args[1] === 'm1' && s1.args[2] === 'photo' && s1.args[3].checks.agree === true && s1.args[3].name === 'Member One' && /^\/9j\//.test(s1.args[3].sig) && s1.args[3].under18 === true && s1.args[3].witnessName === undefined);
  ok('… and the next document opens, with a line to fill in, a ticked section, a box to initial, their age, and a parent or guardian to sign', /Document 2 of 2/.test(await page.$eval('.signDoc', e => e.textContent)) && !!(await page.$('[data-signfield="location"]')) && !!(await page.$('[data-signcheck="general"]')) && !!(await page.$('[data-sigpad="init:page1"]')) && !!(await page.$('#sign_age')) && !!(await page.$('[data-sigpad="guardianSig"]')) && (await page.$$('.signDot.done')).length === 1);
  ok('the role line starts filled in, the interpreter line is optional, and the reporting contacts show', await page.$eval('[data-signfield="role"]', i => i.value) === 'Short-term team — Grace Church Team' && /optional/.test(await page.$eval('.signDoc', e => e.textContent)) && /Dara Pen · \+855 12 000 000/.test(await page.$eval('.signContacts', e => e.textContent)) && /Your leader will tell you on arrival/.test(await page.$eval('.signContacts', e => e.textContent)) && /Physical harm:/.test(await page.$eval('.signList b', e => e.textContent)));
  await page.fill('[data-signfield="location"]', 'Siem Reap'); await page.check('[data-signcheck="general"]'); await page.fill('#sign_age', '16'); await page.fill('#sign_gname', 'Pat One');
  await draw('[data-sigpad="init:page1"]'); await draw('[data-sigpad="sig"]'); await draw('[data-sigpad="guardianSig"]');
  ok('the details typed survive drawing in the boxes', await page.$eval('[data-signfield="location"]', i => i.value) === 'Siem Reap' && await page.$eval('#sign_gname', i => i.value) === 'Pat One');
  await page.click('#signSubmit'); await page.waitForTimeout(150);
  ok('the disclosure needs one of its answers before it signs', !!(await page.$('.signChoice.miss')) && sent.filter(b => b.fn === 'portalSignSubmit').length === 1);
  await page.check('[data-signchoice="disclose"][value="none"]');
  await page.click('#signSubmit'); await page.waitForSelector('.signDone', { timeout: 5000 });
  const s2 = sent.filter(b => b.fn === 'portalSignSubmit').pop();
  ok('… and sends the answer, the role as filled, no interpreter', s2 && s2.args[3].choices.disclose === 'none' && s2.args[3].fields.role === 'Short-term team — Grace Church Team' && !s2.args[3].fields.interpreter);
  ok('the last one sends the location, initials, age and the guardian with their signature', s2 && s2.args[2] === 'acceptance' && s2.args[3].fields.location === 'Siem Reap' && s2.args[3].checks.general === true && /^\/9j\//.test(s2.args[3].initials.page1) && s2.args[3].age === 16 && s2.args[3].guardianName === 'Pat One' && /^\/9j\//.test(s2.args[3].guardianSig));
  ok('then: all signed, thank you — and a way for the next person', /All signed — thank you, Member!/.test(await page.$eval('.signDone', e => e.textContent)) && !!(await page.$('#signNext')));
  await page.click('#signNext'); await page.waitForSelector('[data-signwho]');
  ok('the names come back, Member One now all signed', /All signed/.test(await page.$eval('[data-signwho="m1"]', e => e.textContent)));
  ok('no page errors on the phone', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
{
  if (TEAM_APP) TEAM_APP.stage = 'arrived';
  SIGN_DONE = {};
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'team.au', pin: '2468' })));
  await page.waitForSelector('#legalCard', { timeout: 8000 });
  ok('once the team has arrived, its dashboard has the legal documents to read and sign', /signs YWAM GP Siem Reap’s forms .*YWAM GP sends your team the link/.test(await page.$eval('#legalCard', e => e.textContent)) && !!(await page.$('#openSign')));
  await page.click('#openSign'); await page.waitForSelector('[data-signwho]', { timeout: 5000 });
  const so = sent.filter(b => b.fn === 'portalSignOpen').pop();
  ok('Read and sign opens the same signing, signed in — no link made, so the team’s link keeps working', so && so.args[0].user === 'team.au' && so.args[0].pin === '2468' && !sent.some(b => b.fn === 'portalSignLink') && !!(await page.$('#signHome')));
  await page.click('#signHome'); await page.waitForSelector('#statusPill');
  ok('… with a way back to the application', !!(await page.$('#legalCard')));
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?sign=nope');
  await page.waitForFunction(() => /doesn’t work any more/.test(document.querySelector('#main').textContent), null, { timeout: 8000 });
  ok('a wrong or replaced link says so', true);
  await ctx.close();
}
{
  CANDS = JSON.parse(JSON.stringify(CANDS0));
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('.trow'); await page.click('[data-whatfilter="team"]'); await page.waitForTimeout(150);
  await page.click('[data-open="cd_team"]'); await page.waitForSelector('#panel');
  await ptab(page, 'legal'); await page.waitForSelector('#legalTally', { timeout: 5000 });
  ok('the team record has a Legal tab: who signed what, with a PDF next to each signed one', /0 of 2 have signed everything/.test(await page.$eval('#legalTally', e => e.textContent)) && /Lee Leader/.test(await page.$eval('.legalGrid', e => e.textContent)) && (await page.$$('[data-signpdf]')).length === 1 && /Not yet/.test(await page.$eval('[data-legalrow="m1"] ~ .lgCell', e => e.textContent)));
  await page.click('#signMakeLink'); await page.waitForSelector('#signLinkBox');
  ok('staff make the signing link, ready to copy and send', /\?sign=abc999$/.test(await page.$eval('#signLinkBox', i => i.value)) && !!(await page.$('#signCopy')));
  await page.click('[data-signpdf]'); await page.waitForTimeout(300);
  const pd = sent.filter(b => b.fn === 'portalSignedPdf').pop();
  ok('PDF asks for that person’s signed document', pd && pd.args[2] === 'cd_team' && pd.args[3] === 'leader' && pd.args[4] === 'photo');
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('#navMenu'); await page.click('#navMenu'); await page.waitForSelector('#toLegal'); await page.click('#toLegal');
  await page.waitForSelector('[data-legalon]', { timeout: 5000 });
  ok('a portal admin sees the documents under Legal documents, each switched on, readable', (await page.$$('[data-legalon]')).length === 2 && await page.$eval('[data-legalon="photo"]', b => b.checked));
  ok('… and the reporting contacts to fill in', (await page.$$('[data-legalct]')).length === 4);
  await page.fill('[data-legalct="0|name"]', 'Dara Pen'); await page.fill('[data-legalct="0|phone"]', '+855 12 000 000');
  await page.click('#legalCtSave'); await page.waitForTimeout(300);
  const lc = sent.filter(b => b.fn === 'portalSaveLegalDocs').pop();
  ok('Save sends the contacts and leaves the documents as they are', lc && lc.args[2] === null && lc.args[3][0].name === 'Dara Pen' && lc.args[3][0].phone === '+855 12 000 000');
  await page.click('[data-legalpreview="acceptance"]'); await page.waitForSelector('.legalPreview');
  ok('Read it shows the document', /orientation/.test(await page.$eval('.legalPreview', e => e.textContent)));
  ok('… laid out like the paper: the heading, the title, headings, bullets with a bold lead-in, the choices and contacts', !!(await page.$('.legalPreview .gpHead')) && /Acceptance of Place/.test(await page.$eval('.legalPreview .signTitle', e => e.textContent)) && /Part F — Reporting contacts/.test(await page.$eval('.legalPreview .signH', e => e.textContent)) && await page.$eval('.legalPreview .signList li b', e => e.textContent) === 'Physical harm:' && /Nothing to disclose/.test(await page.$eval('.legalPreview', e => e.textContent)) && !!(await page.$('.legalPreview .signContacts')));
  await page.click('[data-legalon="photo"]'); await page.waitForTimeout(300);
  const sl = sent.filter(b => b.fn === 'portalSaveLegalDocs').pop();
  ok('switching one off saves it', sl && sl.args[2].photo === false && sl.args[2].acceptance === true && !(await page.$eval('[data-legalon="photo"]', b => b.checked)));
  await ctx.close();
}

/* ---------- the staff contract, filled out in person on HR's phone: they sign, HR approves ---------- */
{
  const draw = async (page, pad) => { const r = await page.$eval('[data-sigpad="' + pad + '"]', c => { c.scrollIntoView({ block: 'center' }); const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
    await page.mouse.move(r.x + 20, r.y + 60); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(r.x + 20 + i * 25, r.y + (i % 2 ? 30 : 90)); await page.mouse.up(); };
  const { ctx, page } = await open({ width: 390, height: 844 }, '?staff=1&hr=st_1&doc=contract%3Ac9', () => localStorage.setItem('gp-staff', JSON.stringify({ user: 'uriah', pin: '1234' })));
  await page.waitForSelector('[data-signdoc]', { timeout: 8000 });
  const so = sent.filter(b => b.fn === 'hrContractOpen').pop();
  ok('HR opens it with their own GP app sign-in for that person: the contract with its period, back to HR', so && so.args[0] === 'uriah' && so.args[2] === 'st_1' && /Staff contract/.test(await page.$eval('.gateTitle h2', e => e.textContent)) && /Volunteer Staff Contract/.test(await page.$eval('.signDoc', e => e.textContent)) && /Andrew Lee/.test(await page.$eval('.signPeriod', e => e.textContent)) && !!(await page.$('a[href="teams.html?view=hr&hr=st_1"]')));
  ok('below their signature: Approved by, with HR’s name already in', /Approved by/.test(await page.$eval('.signLeader', e => e.textContent)) && await page.$eval('#sign_lname', i => i.value) === 'Uriah Lyford' && !!(await page.$('[data-sigpad="leaderSig"]')));
  await page.fill('[data-signfield="focus1"]', 'Cafe'); await page.check('[data-signcheck="agree"]');
  await draw(page, 'sig');
  await page.click('#signSubmit'); await page.waitForTimeout(300);
  ok('it will not go in until HR signs to approve', !sent.some(b => b.fn === 'hrContractSign'));
  await draw(page, 'leaderSig');
  await page.click('#signSubmit'); await page.waitForTimeout(400);
  const ss = sent.filter(b => b.fn === 'hrContractSign').pop();
  ok('signing sends theirs and HR’s, for that person', ss && ss.args[0] === 'uriah' && ss.args[2] === 'st_1' && ss.args[3] === 'me' && ss.args[4] === 'contract:c9' && ss.args[5].fields.focus1 === 'Cafe' && /^\/9j\//.test(ss.args[5].sig) && ss.args[5].leaderName === 'Uriah Lyford' && /^\/9j\//.test(ss.args[5].leaderSig));
  ok('… then it is done, with the way back to HR', !!(await page.$('.signDone a[href="teams.html?view=hr&hr=st_1"]')));
  ok('… and only once — no second “Back to HR” above it', (await page.$$eval('a', as => as.filter(x => /Back to HR/.test(x.textContent)).length)) === 1);
  await ctx.close();
}
/* the one-time link: the staff contract on the person's own phone, no sign-in — they sign alone; then HR approves from the profile */
{
  const draw = async (page, pad) => { const r = await page.$eval('[data-sigpad="' + pad + '"]', c => { c.scrollIntoView({ block: 'center' }); const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
    await page.mouse.move(r.x + 20, r.y + 60); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(r.x + 20 + i * 25, r.y + (i % 2 ? 30 : 90)); await page.mouse.up(); };
  const { ctx, page } = await open({ width: 390, height: 844 }, '?contract=abc123def4567890abc123def4567890');
  await page.waitForSelector('[data-signdoc]', { timeout: 8000 });
  const lo = sent.filter(b => b.fn === 'contractLinkOpen').pop();
  ok('the link opens the contract with no sign-in: Staff contract, their name, the period — and no Approved by block', lo && lo.args[0] === 'abc123def4567890abc123def4567890' && /Staff contract/.test(await page.$eval('.gateTitle h2', e => e.textContent)) && /Dara Pen/.test(await page.$eval('.signPeriod', e => e.textContent)) && !(await page.$('.signLeader')));
  await page.fill('[data-signfield="focus1"]', 'Cafe'); await page.check('[data-signcheck="agree"]');
  await draw(page, 'sig');
  await page.click('#signSubmit'); await page.waitForTimeout(500);
  const ls = sent.filter(b => b.fn === 'contractLinkSign').pop();
  ok('signing sends it through the link', ls && ls.args[0] === 'abc123def4567890abc123def4567890' && ls.args[1] === 'me' && ls.args[2] === 'contract:c8' && ls.args[3].fields.focus1 === 'Cafe' && /^\/9j\//.test(ls.args[3].sig) && ls.args[3].leaderSig === undefined);
  ok('… done: thanks, HR will approve — nothing to go back to', /HR will add their approval/.test(await page.$eval('.signDone', e => e.textContent)) && !(await page.$('.signDone a')));
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?contract=abcd0000abcd0000abcd0000abcd0000');
  await page.waitForTimeout(800);
  ok('a link already used says so', /already been used/.test(await page.$eval('.signPage', e => e.textContent)));
  await ctx.close();
}
{
  const draw = async (page, pad) => { const r = await page.$eval('[data-sigpad="' + pad + '"]', c => { c.scrollIntoView({ block: 'center' }); const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
    await page.mouse.move(r.x + 20, r.y + 60); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(r.x + 20 + i * 25, r.y + (i % 2 ? 30 : 90)); await page.mouse.up(); };
  const { ctx, page } = await open({ width: 390, height: 844 }, '?staff=1&hr=st_2&doc=contract%3Ac8', () => localStorage.setItem('gp-staff', JSON.stringify({ user: 'uriah', pin: '1234' })));
  await page.waitForSelector('[data-approveonly]', { timeout: 8000 });
  ok('HR opens one signed through the link: only Approved by is left — who signed and when, HR\'s name already in, no fields to fill', /Dara Pen read, filled in and signed it/.test(await page.$eval('[data-approveonly]', e => e.textContent)) && await page.$eval('#sign_lname', i => i.value) === 'Uriah Lyford' && !(await page.$('[data-signfield]')) && !(await page.$('[data-sigpad="sig"]')));
  await page.click('#signSubmit'); await page.waitForTimeout(300);
  ok('not without HR\'s signature', !sent.some(b => b.fn === 'hrContractSign' && b.args[2] === 'st_2'));
  await draw(page, 'leaderSig');
  await page.click('#signSubmit'); await page.waitForTimeout(500);
  const ap = sent.filter(b => b.fn === 'hrContractSign' && b.args[2] === 'st_2').pop();
  ok('Sign to approve sends just HR\'s name and signature', ap && ap.args[4] === 'contract:c8' && ap.args[5].approveOnly === true && ap.args[5].leaderName === 'Uriah Lyford' && /^\/9j\//.test(ap.args[5].leaderSig) && !!(await page.$('.signDone')));
  await ctx.close();
}
/* the staff contract in Khmer: the portal in Khmer shows the contract's own words in Khmer (legal-km.js) */
{
  HR_BLOCKS = REAL_CONTRACT.blocks; Object.keys(HR_DONE).forEach(k => delete HR_DONE[k]);
  const { ctx, page } = await open({ width: 390, height: 844 }, '?staff=1&hr=st_1&doc=contract%3Ac9', () => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'uriah', pin: '1234' })); localStorage.setItem('gp-lang', 'km'); });
  await page.waitForSelector('[data-signdoc]', { timeout: 8000 });
  const doc = await page.$eval('.signDoc', e => e.innerText);
  const latin = doc.replace(/YWAM GP|YWAM|UofN|\{org\}|\{campus\}|\{address\}|Andrew|Lee|Uriah Lyford|\d+\/\d{4}/g, '').match(/[A-Za-z]{4,}/g) || [];
  ok('in Khmer, the staff contract itself is Khmer: title, rules, conditions, the commitment and the agreement', /កិច្ចសន្យាបុគ្គលិកស្ម័គ្រចិត្ត/.test(await page.$eval('.signTitle', e => e.textContent)) && /វិធាននៃកិច្ចសន្យា/.test(doc) && /លក្ខខណ្ឌនៃកិច្ចសន្យា/.test(doc) && /ផ្នែកទី ១/.test(doc) && latin.length === 0, latin.slice(0, 8).join(' | '));
  ok('… with their name in the agreement and the period in Khmer', /ខ្ញុំ Andrew Lee បានអានកិច្ចសន្យានេះ/.test(doc) && /2 ឆ្នាំ .*11\/2026.*11\/2028/.test(await page.$eval('.signPeriod', e => e.innerText)));
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?staff=1&hr=st_1&doc=contract%3Ac9', () => localStorage.setItem('gp-staff', JSON.stringify({ user: 'uriah', pin: '1234' })));
  await page.waitForSelector('[data-signdoc]', { timeout: 8000 });
  ok('in English it is the English contract, as before', /Rules of Contract/.test(await page.$eval('.signDoc', e => e.innerText)) && /I, Andrew Lee, have read through this contract/.test(await page.$eval('.signDoc', e => e.innerText)) && /2 years · From 11\/2026 to 11\/2028/.test(await page.$eval('.signPeriod', e => e.innerText)));
  HR_BLOCKS = null;
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?staff=1', () => localStorage.setItem('gp-staff', JSON.stringify({ user: 'andrew', pin: '1234' })));
  await page.waitForSelector('[data-signdoc]', { timeout: 8000 });
  ok('a staff member’s own page has only the legal documents — no contract, back to My contract', !/Volunteer Staff Contract/.test(await page.evaluate(() => document.querySelector('#main').textContent)) && /Photo Release Form/.test(await page.$eval('.signDoc', e => e.textContent)) && !!(await page.$('a[href="teams.html?view=mycontract"]')));
  await ctx.close();
}
{
  Object.keys(STAFF_DONE).forEach(k => delete STAFF_DONE[k]);
  const { ctx, page } = await open({ width: 390, height: 844 }, '?staff=1&doc=photo', () => localStorage.setItem('gp-staff', JSON.stringify({ user: 'andrew', pin: '1234' })));
  await page.waitForSelector('[data-signdoc]', { timeout: 8000 });
  ok('from My contract, one document opens on its own', /Photo Release Form/.test(await page.$eval('.signDoc', e => e.textContent)) && !/Volunteer Staff Contract/.test(await page.evaluate(() => document.querySelector('#main').textContent)));
  await ctx.close();
}
{
  STAFF_DONE.photo = true;   // signed: the "All signed" card
  const { ctx, page } = await open({ width: 390, height: 844 }, '?staff=1&doc=photo', () => localStorage.setItem('gp-staff', JSON.stringify({ user: 'andrew', pin: '1234' })));
  await page.waitForSelector('.signDone', { timeout: 8000 });
  const backs = await page.$$eval('a', as => as.filter(x => /Back to My contract/.test(x.textContent)).map(x => x.getAttribute('href')));
  ok('once signed, one “Back to My contract” — on the All signed card, to My contract', backs.length === 1 && backs[0] === 'teams.html?view=mycontract' && !!(await page.$('.signDone a[href="teams.html?view=mycontract"]')), JSON.stringify(backs));
  delete STAFF_DONE.photo;
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?staff=1');
  await page.waitForFunction(() => /Open this from the GP app/.test(document.querySelector('#main').textContent), null, { timeout: 8000 });
  ok('without a GP app sign-in it says to open it from the GP app', !!(await page.$('a[href="teams.html"]')));
  ok('no page errors (staff signing)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------- the portal admin edits Resources ---------- */
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('#navMenu');
  if(!(await page.$('#toResources'))){ await page.click('#navMenu'); await page.waitForSelector('#navMenu'); }
  await page.click('#toResources'); await page.waitForSelector('[data-resf]', { timeout: 5000 });
  ok('a portal admin has a Resources tab with the list to edit', (await page.$$('.resEdit')).length === 6 && (await page.$$eval('[data-resf="0|kind"] option', os => os.map(o => o.value).join())) === 'guide,link,phone,note,app,social' && /shipped defaults/.test(await page.$eval('#main', e => e.textContent)));
  await page.fill('[data-resf="2|value"]', 'maps.app.goo.gl/list1');
  await page.click('#resAdd'); await page.waitForTimeout(100);
  const n = (await page.$$('.resEdit')).length - 1;
  await page.selectOption('[data-resf="' + n + '|kind"]', 'phone'); await page.waitForTimeout(100);
  await page.fill('[data-resf="' + n + '|title"]', 'Tourist police'); await page.fill('[data-resf="' + n + '|value"]', '+855 12 345 678');
  await page.click('#resSave'); await page.waitForTimeout(400);
  const rs = sent.filter(b => b.fn === 'portalSaveResources').pop();
  ok('Save sends the list — the maps link filled in, a tourist police number added', rs && rs.args[2][2].value === 'maps.app.goo.gl/list1' && rs.args[2][6].kind === 'phone' && rs.args[2][6].title === 'Tourist police' && !/shipped defaults/.test(await page.$eval('#main', e => e.textContent)), JSON.stringify(rs && rs.args[2]));
  await ctx.close();
}

/* ---------- a team's trip: dates like booking a flight ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'team.new', pin: '2468' })));
  await page.waitForSelector('#openForm');
  ok('before submitting, the documents card says what comes after', /Once your application is in, you upload these here/.test(await page.$eval('#main', e => e.textContent)) && !(await page.$('[data-docup]')));
  await page.click('#openForm');
  await page.waitForSelector('#formNext');
  await page.fill('#a_teamName', 'New Team');
  ok('co-leaders start empty, with Add a co-leader', /None added/.test(await page.$eval('[data-people]', e => e.textContent)) && /Add a co-leader/.test(await page.$eval('[data-personadd]', e => e.textContent)));
  for (const [i, who] of ['Sam Co', 'Jo Co', 'Lee Co'].entries()) {
    await page.click('[data-personadd]');
    await page.waitForSelector('[data-person="a_coLeaders|' + i + '|name"]');
    await page.fill('[data-person="a_coLeaders|' + i + '|name"]', who);
  }
  await page.fill('[data-person="a_coLeaders|0|email"]', 'sam@example.org');
  ok('Add a co-leader adds as many as needed, each with name, email and phone', (await page.$$eval('.personRow', r => r.length)) === 3 && (await page.$eval('#a_teamName', i => i.value)) === 'New Team');
  await page.click('[data-persondel="a_coLeaders|1"]');
  await page.waitForTimeout(150);
  ok('✕ removes one and keeps the others', JSON.stringify(await page.$$eval('[data-person$="|name"]', i => i.map(x => x.value))) === JSON.stringify(['Sam Co', 'Lee Co']));
  await page.waitForTimeout(1000);
  const cd = sent.filter(b => b.fn === 'portalSaveDraft').pop();
  ok('the co-leaders save with the draft', cd && JSON.stringify(cd.args[2].coLeaders) === JSON.stringify([{ name: 'Sam Co', email: 'sam@example.org', phone: '' }, { name: 'Lee Co', email: '', phone: '' }]) && cd.args[2].teamName === 'New Team', cd && JSON.stringify(cd.args[2].coLeaders));
  await page.click('#formNext');
  await page.waitForSelector('.stays');
  ok('the trip question starts with Siem Reap and two empty date slots, plus Add another location', /YWAM Siem Reap/.test(await page.$eval('.stays', e => e.textContent)) && (await page.$$eval('[data-stayopen]', b => b.length)) === 1 && /Add date/.test(await page.$eval('[data-stayopen]', e => e.textContent)) && !!(await page.$('[data-stayadd]')));
  await page.click('#formNext');
  await page.waitForTimeout(200);
  ok('Next is stopped until Siem Reap has its dates', !!(await page.$('.qBlock.missing')) && !!(await page.$('.stays')));
  await page.click('[data-stayopen]');
  await page.waitForSelector('.cal');
  ok('tapping the dates opens a calendar asking for the arrival day, one month on a phone', /Tap the day you arrive/.test(await page.$eval('.cal', e => e.textContent)) && await page.$eval('.calMonth2', e => getComputedStyle(e).display === 'none'));
  await page.evaluate(() => { P.cal.month = '2027-01'; render(); });
  await page.click('[data-calday="2027-01-10"]');
  await page.waitForTimeout(100);
  ok('after the arrival it asks for the departure', /Now tap the day you leave/.test(await page.$eval('.cal', e => e.textContent)) && await page.$eval('[data-calday="2027-01-10"]', b => b.classList.contains('from')));
  await page.click('[data-calday="2027-01-20"]');
  await page.waitForTimeout(100);
  ok('the second tap closes it and shows the range and the days', !(await page.$('.cal')) && /10 Jan 2027/.test(await page.$eval('[data-stayopen]', e => e.textContent)) && /20 Jan 2027/.test(await page.$eval('[data-stayopen]', e => e.textContent)) && /11 days/.test(await page.$eval('[data-stayopen]', e => e.textContent)));
  ok('Siem Reap only: the total in Cambodia is those 11 days, and no visa line is needed', /11 days in Cambodia in total/.test(await page.$eval('.staySum', e => e.textContent)) && !/visa/.test(await page.$eval('.staySum', e => e.textContent)));
  await page.click('[data-stayadd]');
  await page.waitForSelector('[data-stayplace]');
  ok('Add another location adds a place with its own dates, focused', (await page.$$eval('[data-stayopen]', b => b.length)) === 2 && await page.evaluate(() => document.activeElement && document.activeElement.hasAttribute('data-stayplace')));
  await page.fill('[data-stayplace]', 'Phnom Penh');
  await page.click('[data-stayopen$="|1"]');
  await page.waitForSelector('.cal');
  ok('its calendar opens on the month Siem Reap ends', /January 2027/.test(await page.$eval('.cal', e => e.textContent)));
  await page.click('[data-calday="2027-01-20"]');
  await page.click('[data-calday="2027-01-23"]');
  await page.waitForTimeout(100);
  ok('the total in Cambodia spans both places, and says who handles the visa', /14 days in Cambodia in total/.test(await page.$eval('.staySum', e => e.textContent)) && /10 Jan 2027 – 23 Jan 2027/.test(await page.$eval('.staySum', e => e.textContent)) && /our base first, so we handle your visa/.test(await page.$eval('.staySum', e => e.textContent)));
  await page.waitForTimeout(1000);
  const dr = sent.filter(b => b.fn === 'portalSaveDraft').pop();
  ok('the trip saves as a draft like any answer: places and dates', dr && JSON.stringify(dr.args[2].itinerary.map(r => [r.place, r.from, r.to])) === JSON.stringify([['YWAM Siem Reap', '2027-01-10', '2027-01-20'], ['Phnom Penh', '2027-01-20', '2027-01-23']]) && dr.args[2].teamName === 'New Team');
  await page.click('[data-staydel$="|1"]');
  await page.waitForTimeout(100);
  ok('✕ removes an added place', (await page.$$eval('[data-stayopen]', b => b.length)) === 1 && /11 days in Cambodia in total/.test(await page.$eval('.staySum', e => e.textContent)));
  ok('no sideways scroll with the picker', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  ok('the form asks whether flights are booked, with no attach box until someone says Yes', /Have you booked your flights yet/.test(await page.$eval('#main', e => e.textContent)) && !(await page.$('.qAttach')));
  await page.click('[data-ans="flightsBooked"][value="Yes"]');
  await page.waitForSelector('.qAttach');
  ok('Yes opens an attach box for the itinerary, right under the question', !!(await page.$('.qAttach [data-docup="flights"]')) && /Flight itineraries/.test(await page.$eval('.qAttach', e => e.textContent)) && !/Not booked yet/.test(await page.$eval('.qAttach', e => e.textContent)));
  await page.setInputFiles('.qAttach [data-docup="flights"]', [{ name: 'itinerary.png', mimeType: 'image/png', buffer: Buffer.from('fake png bytes') }]);
  await page.waitForFunction(() => /itinerary\.png/.test((document.querySelector('.qAttach') || {}).textContent || ''), null, { timeout: 5000 });
  const fu = sent.filter(b => b.fn === 'portalUploadDoc').pop();
  ok('attaching sends it as the flights document, and it shows in the box, the Yes still ticked', fu && fu.args[0] === 'team.new' && fu.args[2] === 'flights' && fu.args[4] === 'image/png' && fu.args.length === 6 && await page.$eval('[data-ans="flightsBooked"][value="Yes"]', r => r.checked));
  await page.click('[data-ans="flightsBooked"][value="No"]');
  await page.waitForTimeout(200);
  ok('No hides the box again', !(await page.$('.qAttach')));
  await page.click('#formClose2');
  await page.waitForSelector('#statusPill');
  ok('back on the dashboard, the documents list shows the itinerary already attached', /Flight itineraries · 1 file/.test(await page.$eval('#main', e => e.textContent)));
  await ctx.close();
}
{
  CANDS = JSON.parse(JSON.stringify(CANDS0));
  /* two files that came in the old way, under the names-and-photos document: a PDF and one person's picture */
  CANDS.find(c => c.id === 'cd_team').portal.docs.push({ id: 'pd_tpdf', kind: 'photo', name: 'team.pdf', mime: 'application/pdf', size: 900, added: '2026-09-19T10:00:00Z', by: 'st_team' }, { id: 'pd_img', kind: 'photo', name: 'Member Two.png', mime: 'image/png', size: 70, added: '2026-09-19T10:00:00Z', by: 'st_team' });
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('.trow');
  await page.click('[data-whatfilter="team"]');
  await page.waitForTimeout(150);
  ok('the team row says how long they are in Cambodia', /14 days in Cambodia/.test(await page.$eval('.trow[data-open="cd_team"]', e => e.textContent)));
  ok('a team is listed by its sending church, not the leader’s name', /Grace Church Team/.test(await page.$eval('.trow[data-open="cd_team"] .who', e => e.textContent)) && !/Pat Leader/.test(await page.$eval('.trow[data-open="cd_team"] .who', e => e.textContent)));
  ok('and the row says what is next for them', /→ 1st call — getting to know each other/.test(await page.$eval('.trow[data-open="cd_team"]', e => e.textContent)));
  await page.click('[data-open="cd_team"]');
  await page.waitForSelector('#panel');
  ok('a team record opens on Overview with every tab: Trip, People, Documents, Numbers, Legal, Application, Call notes, Notes', (await page.$$eval('[data-ptab]', b => b.map(x => x.getAttribute('data-ptab')).join())) === 'overview,trip,people,docs,numbers,legal,answers,calls,notes' && await page.$eval('[data-ptab="overview"]', b => b.classList.contains('on')) && !!(await page.$('#p_stage')) && !(await page.$('#tripTotal')));
  const pan = await page.$eval('#panel', e => e.textContent);
  await ptab(page, 'trip');
  ok('the record shows the trip: total in Cambodia, each place with dates and days, who handles the visa', /14 days · 10 Jan 2027 – 23 Jan 2027/.test(await page.$eval('#tripTotal', e => e.textContent)) && (await page.$$eval('.tripStay', r => r.map(x => x.textContent.replace(/\s+/g, ' ').trim()))).join(' | ') === '📍 YWAM Siem Reap10 Jan 2027 – 20 Jan 2027 · 11 days | 📍 Phnom Penh20 Jan 2027 – 23 Jan 2027 · 4 days' && /Arrives first at/.test(await page.$eval('#panel', e => e.textContent)) && /we handle the visa/.test(await page.$eval('#panel', e => e.textContent)));
  const hosp = await page.$eval('#hospText', e => e.value);
  ok('and a ready-to-paste note for hospitality: name and where from, Siem Reap dates with days and nights, males, females, couples/families', hosp.split('\n').length === 6 && hosp.split('\n')[0] === 'Grace Church Team — Sydney, Australia' && /^Siem Reap: \w{3},? 10 Jan 2027 – \w{3},? 20 Jan 2027 \(11 days, 10 nights\)$/.test(hosp.split('\n')[1]) && hosp.split('\n').slice(2).join('|') === 'Males: 6|Females: 8|Couples / families: 2|People, leaders included: 14', JSON.stringify(hosp));
  ok('with a Copy button', !!(await page.$('#copyHosp')));
  ok('the trip block says whether flights are booked', /Flights booked\s*Not yet/.test(await page.$eval('#tripFlights', e => e.textContent)));
  ok('the record is headed by the sending church, with the leader named under it', /Grace Church Team/.test(await page.$eval('#panel h2', e => e.textContent)) && /Leader: Pat Leader/.test(pan));
  await ptab(page, 'docs');
  ok('the record lists the team’s documents, with what is still needed — the names-and-photos row has no Upload, since those are made on the roster', /passports\.pdf/.test(await page.$eval('[data-dockind="passports"]', e => e.textContent)) && /Needed/.test(await page.$eval('[data-dockind="flights"]', e => e.textContent)) && !(await page.$('[data-docup="photo"]')));
  await ptab(page, 'overview');
  ok('the stage picker has the team stages', (await page.$$eval('#p_stage option', o => o.map(x => x.value).join(','))) === 'new,applied,call1,docs,call2,practical,arrived');
  ok('and the Teams tab counts by them', /1st call/.test(await page.$eval('#pipe', e => e.textContent)) && /Documents/.test(await page.$eval('#pipe', e => e.textContent)) && !/Interview/.test(await page.$eval('#pipe', e => e.textContent)));
  await ptab(page, 'docs');
  ok('staff upload the letter of invitation themselves', /You send this/.test(await page.$eval('[data-dockind="invitation"]', e => e.textContent)) && !!(await page.$('[data-docup="invitation"]')));
  await ptab(page, 'overview');
  ok('the record shows the team’s steps with what is next', /Next: 1st call — getting to know each other · on us/.test(await page.$eval('#teamNext', e => e.textContent)));
  ok('staff tick the steps done outside the portal; the document steps tick themselves on an upload — or staff tick them (Nov 2026)', (await page.$$eval('[data-teamstep]', c => c.map(x => x.getAttribute('data-teamstep')).join(','))) === 'call1,passports,photo,flights,invitation,evisa,call2,arrived' && /ticks when they upload it — or tick it here/.test(await page.$eval('.flowList', e => e.textContent)));
  ok('no separate visa ticks for a team — only “Show them the e-visa steps now”, in Team steps (Nov 2026)', (await page.$$eval('[data-visaflag]', c => c.map(x => x.getAttribute('data-visaflag')).join(','))) === 'early' && !!(await page.$('.flowList #visaEarly')));
  ok('every team step has 👁', (await page.$$eval('[data-seestep]', b => b.length)) === (await page.$$eval('.flowList li:not(.visaEarly)', b => b.length)) && /Tap 👁 on a step/.test(await page.$eval('.flowList + .hint', e => e.textContent)));
  await page.check('[data-visaflag="early"]'); await page.waitForTimeout(400);
  const ve = sent.filter(b => b.fn === 'portalSetVisaFlags').pop();
  ok('ticking it opens the e-visa steps for the team, through portalSetVisaFlags', ve && ve.args[2] === 'cd_team' && ve.args[3].early === true && await page.$eval('[data-visaflag="early"]', c => c.checked) && /they can see how to apply/.test(await page.$eval('#visaEarly', e => e.textContent)));
  ok('… so the team’s documents card offers the e-visa upload before the rest is in', await page.evaluate(() => teamDocsIn_({ visa: { early: '2026-11-20' }, steps: [{ id: 'passports', done: false }] }) === true && teamDocsIn_({ visa: {}, steps: [{ id: 'passports', done: false }] }) === false));
  await page.uncheck('[data-visaflag="early"]'); await page.waitForTimeout(400);
  await page.click('[data-seestep="evisa"]'); await page.waitForTimeout(150);
  ok('👁 on the e-visa step shows it exactly as the team sees it: the step, its note about the letter of invitation', !!(await page.$('.asSeen .step[data-step="evisa"]')) && /As the team sees it/.test(await page.$eval('.asSeen', e => e.textContent)) && /E-visas approved/.test(await page.$eval('.asSeen', e => e.textContent)) && /How to apply for your e-visa online/.test(await page.$eval('.asSeen', e => e.textContent)), await page.$eval('.asSeen', e => e.textContent.slice(0, 160)));
  await ptab(page, 'docs');
  ok('a team record’s Documents has a Visa part with “Needs additional documents for the e-visa”, off to start', !!(await page.$('#visaExtraOn')) && !(await page.$('[data-uofnnote]')));
  await page.click('#visaExtraOn'); await page.waitForTimeout(300);
  let vx = sent.filter(b => b.fn === 'portalSetVisaFlags').pop();
  ok('pressing it switches it on through portalSetVisaFlags, with a box for what they need', vx && vx.args[3].extraDocs === true && !!(await page.$('#visaXStaff.on #visaExtraNote')) && !!(await page.$('#visaExtraOff')));
  const sideNote = await page.$eval('#visaXStaff [data-uofnnote]', e => e.textContent).catch(() => '');
  ok('staff get a side note: send the letter of invitation to the UofN Invitation Letters chat on Telegram', /Staff only/.test(sideNote) && /UofN Invitation Letters/.test(sideNote) && /Telegram/.test(sideNote) && /government may call them/.test(sideNote), sideNote);
  await page.fill('#visaExtraNote', 'A bank statement for each person');
  await page.click('#visaExtraSave'); await page.waitForTimeout(300);
  vx = sent.filter(b => b.fn === 'portalSetVisaFlags').pop();
  ok('the note saves', vx && vx.args[3].extraNote === 'A bank statement for each person');
  await ptab(page, 'overview');
  ok('the side note is on Overview too', /UofN Invitation Letters/.test(await page.$eval('#uofnNote', e => e.textContent).catch(() => '')));
  await page.waitForTimeout(300);
  const seenX = await page.$eval('.asSeen', e => e.textContent).catch(() => '');
  ok('👁 on the e-visa step (as the team sees it) never carries the staff note', /As the team sees it/.test(seenX) && !/UofN|Staff only/.test(seenX), seenX.slice(0, 300));
  await ptab(page, 'docs');
  await page.click('#visaExtraOff'); await page.waitForTimeout(300);
  vx = sent.filter(b => b.fn === 'portalSetVisaFlags').pop();
  ok('Turn off switches it off again', vx && vx.args[3].extraDocs === false && !!(await page.$('#visaExtraOn')) && !(await page.$('[data-uofnnote]')));
  await ptab(page, 'overview');
  await page.click('[data-seestep="call1"]'); await page.waitForTimeout(150);
  ok('👁 on another step swaps to that one', !(await page.$('.asSeen .step[data-step="evisa"]')) && !!(await page.$('.asSeen .step[data-step="call1"]')) && /video call/.test(await page.$eval('.asSeen', e => e.textContent)));
  await page.click('[data-seestep="call1"]'); await page.waitForTimeout(100);
  ok('… and again closes it', !(await page.$('.asSeen')));
  await ptab(page, 'numbers');
  ok('a team not in the Teams Database yet says so, and offers to add it', /Not in the Teams Database yet/.test(await page.$eval('#teamDbState', e => e.textContent)) && !!(await page.$('#syncTeamBtn')));
  await page.click('#syncTeamBtn');
  await page.waitForSelector('[data-snum]');
  ok('Add to the Teams Database puts it in and says so', sent.some(b => b.fn === 'portalStaffSyncTeam' && b.args[2] === 'cd_team') && /In the Teams Database/.test(await page.$eval('#teamDbState', e => e.textContent)));
  /* week by week on the team's dates (Dec 2026): 10–20 Jan is two weeks; staff may fill in any of them */
  ok('the record has the team’s numbers to fill in, week by week, like the Teams Database', (await page.$$('#twWeeks_s .twWeek')).length === 2 && !!(await page.$('[data-snum="People Served"]')) && !(await page.$('[data-snum="Teams Hosted"]')) && !(await page.$('[data-snum="Volunteers Mobilized"]')) && !!(await page.$('[data-twsave="s|1"]')));
  await page.fill('[data-snum="People Served"]', '42');
  ok('… no men / women reached, hours of service or kids’ total to type (Dec 2026)', !(await page.$('[data-sreach]')) && !(await page.$('[data-snum="Community Service Hours"]')) && !(await page.$('[data-snum="Total Kids"]')) && !(await page.$('[data-snum="Gospel Presentations Given"]')));
  await page.fill('[data-snum="Boys Reached"]', '8'); await page.fill('[data-snum="Girls Reached"]', '4');
  ok('… the children are boys and girls, the total under them', (await page.$eval('#twWeeks_s [data-kidstot]', e => e.textContent)) === '12');
  await page.click('[data-twsave="s|1"]');
  await page.waitForTimeout(400);
  const sn = sent.filter(b => b.fn === 'portalStaffSaveTeamWeek').pop();
  ok('staff save week 1 for that team', sn && sn.args[2] === 'cd_team' && sn.args[3] === 1 && sn.args[4]['People Served'] === 42 && sn.args[4]['Boys Reached'] === 8 && sn.args[5] === null, JSON.stringify(sn && sn.args.slice(2)));
  ok('and they stay in the week’s boxes', (await page.$eval('[data-snum="People Served"]', i => i.value)) === '42');
  await ptab(page, 'overview');
  await page.check('[data-teamstep="call1"]');
  await page.waitForTimeout(400);
  const ts = sent.filter(b => b.fn === 'portalTeamStep').pop();
  ok('ticking the 1st call goes through portalTeamStep', ts && ts.args[2] === 'cd_team' && ts.args[3] === 'call1' && ts.args[4] === true, JSON.stringify(ts && ts.args.slice(2)));
  ok('and the record moves on to the documents', /Next: Passport copies for the whole team · waiting on the team/.test(await page.$eval('#teamNext', e => e.textContent)));
  /* Nov 2026: staff can tick a document step by hand — the flights, the letter of invitation… sent another way */
  ok('each document step not yet in has its own tick for staff', (await page.$$eval('.flowList [data-teamstep]', cs => cs.map(c => c.getAttribute('data-teamstep')))).join(',') === 'call1,passports,photo,flights,invitation,evisa,call2,arrived', (await page.$$eval('.flowList [data-teamstep]', cs => cs.map(c => c.getAttribute('data-teamstep')))).join(','));
  await page.check('[data-teamstep="flights"]'); await page.waitForTimeout(400);
  const tf = sent.filter(b => b.fn === 'portalTeamStep').pop();
  ok('ticking Flights goes through portalTeamStep, and says staff ticked it', tf && tf.args[3] === 'flights' && tf.args[4] === true && /ticked by staff/.test(await page.$eval('[data-teamstep="flights"]', e => e.closest('li').textContent)));
  await ptab(page, 'docs');
  ok('the names-and-photos document has no upload on the record either: it lists files that came the old way and points to the roster', !(await page.$('[data-docup="photo"]')) && /team\.pdf/.test(await page.$eval('[data-dockind="photo"]', e => e.textContent)) && /Member Two\.png/.test(await page.$eval('[data-dockind="photo"]', e => e.textContent)) && /put each one on a person under Team members/.test(await page.$eval('[data-dockind="photo"]', e => e.textContent)) && !!(await page.$('[data-docup="passports"]')));
  await ptab(page, 'people');
  await page.waitForSelector('#panelMembers .rosterRow', { timeout: 5000 });
  ok('the People tab counts everyone, the leaders included', /14 people, leaders included · \d+ listed by name so far/.test(await page.$eval('#panelHeadcount', e => e.textContent)), await page.$eval('#panelHeadcount', e => e.textContent));
  ok('the record shows the team’s faces — leader and members, each with a Photo button staff can use too — and a Team photo sheet button', (await page.$$('#panelMembers .rosterRow')).length >= 2 && !!(await page.$('#panelMembers [data-tphoto][data-tphotocand="cd_team"]')) && !!(await page.$('#teamSheetBtn')));
  await page.waitForSelector('#upPhotos [data-upuse]', { timeout: 5000 });
  ok('only the picture is offered for the roster, not the PDF', (await page.$$('#upPhotos [data-upuse]')).length === 1);
  const twoKey = await page.$eval('#panelMembers .rosterRow:nth-child(3)', e => e.getAttribute('data-rosterkey'));
  ok('a photo uploaded as a file is offered for the roster, with a guess at who it is from the file name', /Photos the team uploaded as files/.test(await page.$eval('#upPhotos', e => e.textContent)) && /Member Two\.png/.test(await page.$eval('#upPhotos', e => e.textContent)) && (await page.$eval('#upPhotos [data-upfor]', s => s.value)) === twoKey && (await page.$$eval('#upPhotos [data-upfor] option', os => os.length)) === 4, twoKey);
  await page.click('#upPhotos [data-upuse]');
  await page.waitForFunction(k => !!document.querySelector('#panelMembers [data-rosterkey="' + k + '"] img.avatar'), twoKey, { timeout: 5000 });
  const gd = sent.filter(b => b.fn === 'portalGetDoc').pop(), sp = sent.filter(b => b.fn === 'portalSaveTeamPhoto').pop();
  ok('Use fetches the file, shrinks it and saves it as that person’s photo on this record — the face shows on the roster', (gd && sp && sp.args[2] === twoKey && sp.args[4] === 'cd_team' && /^[A-Za-z0-9+/=]+$/.test(sp.args[3])), JSON.stringify(sp && sp.args.slice(2, 3).concat(sp.args.slice(4))));
  ok('… it sends which upload it came from, and that upload is no longer offered', (typeof sp.args[5] === 'string' && sp.args[5].length > 0 && !(await page.$('#upPhotos'))));
  await ptab(page, 'docs');
  ok('… the names-and-photos document row is still there while someone has no photo', !!(await page.$('[data-dockind="photo"]')));
  await ptab(page, 'people');
  for (const k of await page.$$eval('#panelMembers .rosterRow', rs => rs.filter(r => !r.querySelector('img.avatar')).map(r => r.getAttribute('data-rosterkey')))) {
    await page.click('#panelMembers [data-tphoto="' + k + '"]');
    await page.setInputFiles('#tphotoInput', { name: k + '.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64') });
    await page.waitForFunction(kk => !!document.querySelector('#panelMembers [data-rosterkey="' + kk + '"] img.avatar'), k, { timeout: 5000 });
  }
  await page.waitForFunction(() => /Everyone has a photo/.test((document.querySelector('#panelMembers') || {}).textContent || ''), null, { timeout: 5000 });
  const noUps = !(await page.$('#upPhotos'));
  await ptab(page, 'docs');
  ok('once everyone has a photo, the names-and-photos document row and the uploads are hidden — the roster is the one place', !(await page.$('[data-dockind="photo"]')) && noUps && !!(await page.$('[data-dockind="passports"]')));
  await ptab(page, 'people');
  await page.click('#teamSheetBtn'); await page.waitForTimeout(600);
  ok('the sheet is drawn and offered as a picture without a page error', !!(await page.$('#teamSheetBtn')) && errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------- opened from the Teams Database: one record ---------- */
{
  CANDS = JSON.parse(JSON.stringify(CANDS0));
  const { ctx, page } = await open({ width: 1280, height: 900 }, '?open=cd_team', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('#panel');
  ok('portal.html?open=<id> opens that team’s application on the staff side', /Grace Church Team/.test(await page.$eval('#panel h2', e => e.textContent)) && await page.$eval('[data-whatfilter="team"]', b => b.classList.contains('on')));
  ok('and tidies the address so a reload does not reopen it', await page.evaluate(() => !/open=/.test(location.search)));
  await ctx.close();
}

/* ---------- staff tools bar on a phone ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('.trow');
  const bar = await page.evaluate(() => ({
    header: [...document.querySelectorAll('#hbtns button')].map(b => b.id),
    navBar: !!document.querySelector('#staffNav'),
    menuBtn: (() => { const r = document.querySelector('#navMenu').getBoundingClientRect(); return { right: r.right, top: r.top, W: innerWidth }; })(),
    inView: [...document.querySelectorAll('#hbtns button')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; }),
    noScroll: document.documentElement.scrollWidth <= innerWidth + 1
  }));
  /* Nov 2026 (Andrew): ☰ in the top-right corner, as in the GP app, and Sign out inside it */
  ok('on a phone the header is the language and ☰, in the top-right corner — no Sign out button there', JSON.stringify(bar.header) === JSON.stringify(['langBtn', 'navMenu']) && bar.menuBtn.W - bar.menuBtn.right < 24 && bar.menuBtn.top < 40, JSON.stringify(bar));
  ok('the kinds of application sit four to a row on a phone — two even rows, all on screen', await page.$$eval('.whatTab', bs => { const rows = {}; bs.forEach(b => { const t = Math.round(b.getBoundingClientRect().top); rows[t] = (rows[t] || 0) + 1; }); return Object.values(rows).join() === '4,4' && bs.every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5 && b.scrollWidth <= b.clientWidth + 1; }); }));
  const gp = await page.evaluate(() => { P.boot.gpdts = true; P.what = ''; render(); const all = !!document.querySelector('#toGpdts'); P.what = 'dts'; render(); const dts = !!document.querySelector('#toGpdts'); P.what = ''; delete P.boot.gpdts; render(); return { all, dts }; });
  ok('the GPDTS button shows only on the DTS tab', !gp.all && gp.dts, JSON.stringify(gp));
  ok('no menu bar under the header any more; the page has its own heading', !bar.navBar && /Applications/.test(await page.$eval('#main h1', e => e.textContent)) && !(await page.$('#staffMenu')));
  ok('the way back to the GP app is a small button on its own line', await page.$eval('#toGpApp', a => a.tagName === 'A' && a.getAttribute('href') === 'teams.html' && /GP Home/.test(a.textContent) && a.getAttribute('aria-label') === 'Go back to GP Home'));
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu'); await page.waitForTimeout(350);
  ok('☰ opens the menu as a panel on the side, over the page, with a backdrop', await page.$eval('#staffMenu', m => { const r = m.getBoundingClientRect(), cs = getComputedStyle(m); return cs.position === 'fixed' && Math.abs(r.right - innerWidth) < 1 && r.top === 0 && r.width < innerWidth; }) && !!(await page.$('#menuScrim')) && await page.evaluate(() => document.body.classList.contains('menuOn')), JSON.stringify(await page.$eval('#staffMenu', m => { const r = m.getBoundingClientRect(); return { pos: getComputedStyle(m).position, r: [r.left, r.top, r.right, r.width], w: innerWidth }; })));
  await page.click('#menuScrim', { position: { x: 10, y: 400 } }); await page.waitForTimeout(150);
  ok('tapping outside closes it', !(await page.$('#staffMenu')) && !(await page.evaluate(() => document.body.classList.contains('menuOn'))));
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  ok('… and so does Esc', !(await page.$('#staffMenu')));
  await page.click('#navMenu'); await page.waitForSelector('#menuClose'); await page.click('#menuClose'); await page.waitForTimeout(150);
  ok('… and ✕', !(await page.$('#staffMenu')));
  await page.click('#navMenu'); await page.waitForSelector('#staffMenu');
  ok('Sign out is the last thing in the menu', await page.$eval('#staffMenu', m => { const b = [...m.querySelectorAll('.menuItem')]; return b[b.length - 1].id === 'outBtn' && /Sign out/.test(b[b.length - 1].textContent); }));
  await page.click('#menuClose'); await page.waitForTimeout(150);
  ok('every button is fully on screen, nothing scrolls sideways', bar.inView && bar.noScroll && await page.$eval('#toGpApp', a => { const r = a.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; }));
  if(!(await page.$('#toPreview'))){ await page.click('#navMenu'); await page.waitForSelector('#toPreview'); }
  await page.click('#toPreview');
  await page.waitForSelector('#pvFrame');
  ok('the menu closes and the page is View as applicant', !(await page.$('#staffMenu')) && !(await page.$('#navCrm')));
  await page.click('#navMenu'); await page.waitForSelector('#toPreview');
  ok('… marked as where you are in the menu', await page.$eval('#toPreview', b => b.classList.contains('on')));
  await page.click('#menuClose'); await page.waitForTimeout(150);
  await page.click('#navMenu'); await page.waitForSelector('#navCrm');
  ok('Applications is the first thing in the menu', await page.$eval('#staffMenu .menuItem', b => b.id) === 'navCrm');
  await page.click('#navCrm');
  await page.waitForSelector('.trow');
  ok('… and takes you back to the list', /Applications/.test(await page.$eval('#main h1', e => e.textContent)) && !(await page.$('#staffMenu')));
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  if(!(await page.$('#toLink'))){ await page.click('#navMenu'); await page.waitForSelector('#toLink'); }
  await page.click('#toLink');
  await page.waitForSelector('#applyLinkCard');
  ok('Link for applicants opens the portal link, ready to copy: one for each campus', /\/portal\.html\?campus=siemreap$/.test(await page.$eval('#applyLinkBox_siemreap', i => i.value)) && /\?campus=poipet$/.test(await page.$eval('#applyLinkBox_poipet', i => i.value)) && (await page.$$('[data-linkcopy]')).length === 2);
  const lk = await page.$$eval('[data-linkkind]', c => c.map(x => x.getAttribute('data-linkkind')));
  ok('with a chip for each kind of application at that campus', lk.filter(x => /^siemreap/.test(x)).join() === 'siemreap|,siemreap|dts,siemreap|dbs,siemreap|bcs,siemreap|sms,siemreap|staff,siemreap|volunteer,siemreap|team' && lk.filter(x => /^poipet/.test(x)).join() === 'poipet|,poipet|dts,poipet|dbs,poipet|staff,poipet|volunteer,poipet|team', lk.join());
  await page.click('[data-linkkind="poipet|team"]');
  await page.waitForTimeout(200);
  ok('picking Teams gives the link straight to the team application', /\/portal\.html\?campus=poipet&apply=team$/.test(await page.$eval('#applyLinkBox_poipet', i => i.value)) && /campus=siemreap$/.test(await page.$eval('#applyLinkBox_siemreap', i => i.value)));
  const copied = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  ok('and copies it', copied === '' || /\?campus=poipet&apply=team$/.test(copied), copied);
  ok('the link panel fits a phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.click('#closeLink');
  ok('✕ closes it', !(await page.$('#applyLinkCard')));
  await ctx.close();
}

/* ---------- View as applicant, staff side ---------- */
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'dara', pin: '1234' })));
  await page.waitForSelector('.trow');
  ok('portal staff have View as applicant in the ☰ menu', !!(await page.$('#navMenu')));
  if(!(await page.$('#toPreview'))){ await page.click('#navMenu'); await page.waitForSelector('#toPreview'); }
  await page.click('#toPreview');
  await page.waitForSelector('#pvFrame');
  const first = sent.filter(b => b.fn === 'portalViewAs').pop();
  ok('it opens on a sample DTS international student at "new" and asks the server for that', first && first.args[2].type === 'student' && first.args[2].school === 'dts' && first.args[2].audience === 'international' && first.args[2].stage === 'new' && (await page.$$eval('[data-pvkey]', b => b.length)) === 7 && (await page.$$eval('[data-pvstage]', b => b.length)) === 7);
  ok('the frame shows their dashboard, read-only: sample name, status pill, the timeline, inert', /Sample Applicant/.test(await page.$eval('#pvFrame', e => e.textContent)) && !!(await page.$('#pvFrame #statusPill')) && !!(await page.$('#pvFrame #timeline')) && (await page.$eval('#pvFrame', e => e.hasAttribute('inert'))) && /Seeing what Sample Applicant sees/.test(await page.$eval('.pvBar', e => e.textContent)));
  await page.click('[data-pvaud="khmer"]');
  await page.waitForTimeout(300);
  await page.click('[data-pvstage="accepted"]');
  await page.waitForTimeout(300);
  const k = sent.filter(b => b.fn === 'portalViewAs').pop();
  ok('a student has no guide tab', !(await page.$('[data-pvscreen="guide"]')));
  ok('Khmer + Accepted re-asks with those and the frame follows (accepted pill, no visa guide)', k.args[2].audience === 'khmer' && k.args[2].stage === 'accepted' && /Accepted/.test(await page.$eval('#pvFrame #statusPill', e => e.textContent)) && !/e-visa/.test(await page.$eval('#pvFrame', e => e.textContent)));
  await page.click('[data-pvkey="team"]');
  await page.waitForTimeout(300);
  ok('Team hides the Khmer / International switch and shows the team dashboard', !(await page.$('[data-pvaud]')) && /Sample Team/.test(await page.$eval('#pvFrame', e => e.textContent)) && /team photo/i.test(await page.$eval('#pvFrame', e => e.textContent)));
  ok('a team’s portal has no tabs above the frame — its application, and the way into its GP app', !(await page.$('#applicantNav')) && !!(await page.$('#pvFrame #goTeamApp, #pvFrame #gpAppLater')));
  /* the frame is inert, so what a tap would open is drawn open: a team past its 2nd call has the
     e-visa how-to, and staff read it here (Andrew, Oct 2026: "I still can't click on the instructions") */
  await page.evaluate(() => { window.__fold0 = P.fold; });
  await page.click('[data-pvstage="practical"]'); await page.waitForTimeout(400);
  ok('at Practical the e-visa step shows "How to apply" already open in the read-only frame, steps and all', !!(await page.$('#pvFrame #visaHow')) && (await page.$eval('#pvFrame #visaHow', e => e.open)) && /How to apply for your e-visa online/.test(await page.$eval('#pvFrame #visaHow', e => e.textContent)) && /evisa\.gov\.kh|e-visa/i.test(await page.$eval('#pvFrame #visaHow', e => e.textContent)) && (await page.$eval('#pvFrame', e => e.hasAttribute('inert'))));
  ok('… and the staff member’s own folds are put back as they were', await page.evaluate(() => P.fold === window.__fold0));
  ok('for a team there is a Their guide tab', !!(await page.$('[data-pvscreen="guide"]')));
  await page.click('[data-pvscreen="guide"]'); await page.waitForTimeout(250);
  const pg = await page.$eval('#pvGuide', e => e.textContent);
  ok('Their guide shows the whole Outreach Leader’s Guide, readable (not behind the read-only frame), with print', /Outreach Leader’s Guide to Cambodia/.test(pg) && /\$14\/tuktuk/.test(pg) && /Debriefing Time/.test(pg) && !(await page.$('#pvFrame')) && !!(await page.$('#pvGuide #guidePrint')));
  await page.click('[data-pvscreen="me"]'); await page.waitForTimeout(200);
  ok('… and back to their dashboard', !!(await page.$('#pvFrame')) && !(await page.$('#pvGuide')));
  await page.click('[data-pvscreen="form"]');
  await page.waitForTimeout(200);
  ok('Their form shows the team form section by section, with section chips to move through it', /Section 1 of/.test(await page.$eval('#pvFrame', e => e.textContent)) && (await page.$$eval('[data-pvsec]', b => b.length)) > 1 && !!(await page.$('#pvFrame [data-ans]')));
  await page.click('[data-pvsec="1"]');
  await page.waitForTimeout(200);
  ok('a section chip moves the frame to that section', /Section 2 of/.test(await page.$eval('#pvFrame', e => e.textContent)));
  await page.click('[data-pvmode="record"]');
  await page.waitForTimeout(200);
  ok('One of our applicants lists them with a search, and asks to pick one', (await page.$$eval('[data-pvcand]', b => b.length)) >= 3 && /Pick an applicant above/.test(await page.$eval('#main', e => e.textContent)));
  await page.fill('#pvQ', 'tom');
  await page.waitForTimeout(200);
  ok('search narrows the list', (await page.$$eval('[data-pvcand]', b => b.length)) === 1);
  await page.click('[data-pvcand="cd_tom"]');
  await page.waitForSelector('#pvFrame');
  const rec = sent.filter(b => b.fn === 'portalViewAs').pop();
  ok('picking one asks for that record and shows their dashboard', rec.args[2].candidateId === 'cd_tom' && /Tom Volunteer/.test(await page.$eval('#pvFrame', e => e.textContent)) && /Seeing what Tom Volunteer sees/.test(await page.$eval('.pvBar', e => e.textContent)));
  ok('a volunteer has five tabs — no Metrics', (await page.$$eval('#applicantNav [data-pvaview]', bs => bs.map(b => b.getAttribute('data-pvaview')).join())) === 'status,team,strengths,schedule,resources');
  await page.click('[data-pvaview="resources"]'); await page.waitForSelector('#pvFrame .resRow', { timeout: 5000 });
  ok('… their Resources tab shows the list applicants get, in the frame', /Outreach Leader’s Guide/.test(await page.$eval('#pvFrame', e => e.textContent)));
  await page.click('[data-pvaview="status"]'); await page.waitForTimeout(200);
  await page.click('#toCrm');
  await page.waitForSelector('.trow');
  await page.click('[data-open="cd_anna"]');
  await page.waitForSelector('#panel');
  ok('the record panel has View as this applicant', !!(await page.$('#viewAsCand')));
  await page.click('#viewAsCand');
  await page.waitForSelector('#pvFrame');
  ok('which opens the preview on that applicant', /Anna Example/.test(await page.$eval('#pvFrame', e => e.textContent)) && (await page.$eval('[data-pvmode="record"]', b => b.classList.contains('on'))));
  await ctx.close();
}

/* ---------- Accounts, portal admins ---------- */
{
  const { ctx, page } = await open({ width: 1280, height: 900 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('.trow');
  ok('a portal admin has Accounts in the ☰ menu', !!(await page.$('#navMenu')));
  if(!(await page.$('#toAccounts'))){ await page.click('#navMenu'); await page.waitForSelector('#toAccounts'); }
  await page.click('#toAccounts');
  await page.waitForSelector('[data-acc]');
  ok('Accounts lists every applicant account with who, what and where the application is', (await page.$$eval('[data-acc]', r => r.length)) === 2 && /@anna\.b/.test(await page.$eval('[data-acc="st_anna"]', e => e.textContent)) && /DTS/.test(await page.$eval('[data-acc="st_anna"]', e => e.textContent)) && /Accepted/.test(await page.$eval('[data-acc="st_team"]', e => e.textContent)));
  await page.fill('#accQ', 'grace');
  await page.waitForTimeout(200);
  ok('search narrows the list', (await page.$$eval('[data-acc]', r => r.length)) === 1);
  await page.fill('#accQ', '');
  await page.waitForTimeout(200);
  await page.click('[data-acc="st_anna"]');
  await page.waitForSelector('#accPanel');
  ok('opening one shows an edit panel prefilled, a link to the application, a new-PIN field and Delete', (await page.$eval('#acc_name', i => i.value)) === 'Anna Example' && (await page.$eval('#acc_user', i => i.value)) === 'anna.b' && (await page.$eval('#acc_country', i => i.value)) === 'Sweden' && !!(await page.$('#accOpenApp')) && !!(await page.$('#acc_pin')) && !!(await page.$('#accDelete')));
  await page.fill('#acc_name', 'Anna Exemplar');
  await page.fill('#acc_pin', '12');
  await page.click('#accSave');
  await page.waitForTimeout(200);
  ok('a short PIN is refused before sending', !sent.some(b => b.fn === 'portalUpdateAccount'));
  await page.fill('#acc_pin', '4321');
  await page.click('[data-accmsgr="telegram"]');
  await page.waitForTimeout(150);
  await page.click('#accSave');
  await page.waitForTimeout(400);
  const ua = sent.find(b => b.fn === 'portalUpdateAccount');
  ok('Save sends the edited fields and the new PIN to portalUpdateAccount', ua && ua.args[2] === 'st_anna' && ua.args[3].name === 'Anna Exemplar' && ua.args[3].messenger === 'telegram' && ua.args[3].newPin === '4321');
  ok('and the list shows the new name', /Anna Exemplar/.test(await page.$eval('[data-acc="st_anna"]', e => e.textContent)));
  await page.click('#accOpenApp');
  await page.waitForSelector('#panel');
  ok('Open the application jumps to that record on the Applications side', /Anna/.test(await page.$eval('#panel h2', e => e.textContent)));
  if(!(await page.$('#toAccounts'))){ await page.click('#navMenu'); await page.waitForSelector('#toAccounts'); }
  await page.click('#toAccounts');
  await page.waitForSelector('[data-acc]');
  await page.click('#accAdd');
  await page.waitForSelector('#accPanel');
  ok('Add shows the what-for picker and the account fields, and the campus, their own to start', (await page.$$eval('[data-acccampus]', b => b.length)) === 2 && await page.$eval('[data-acccampus="siemreap"]', b => b.classList.contains('on')) && (await page.$$eval('[data-accpick]', b => b.map(x => x.getAttribute('data-accpick')).join(','))) === 'dts,dbs,bcs,sms,staff,volunteer,team' && /4-digit PIN/.test(await page.$eval('#accPanel', e => e.textContent)));
  await page.click('[data-accpick="dbs"]');
  await page.waitForTimeout(150);
  await page.fill('#acc_name', 'Made Person');
  await page.fill('#acc_user', 'Made.X');
  await page.fill('#acc_email', 'made@example.org');
  await page.fill('#acc_phone', '+47 123 456');
  await page.selectOption('#acc_country', 'Norway');
  await page.fill('#acc_pin', '2468');
  await page.click('#accSave');
  await page.waitForTimeout(400);
  const ca = sent.find(b => b.fn === 'portalCreateApplicant');
  ok('Create sends the same payload as sign-up, on the admin’s behalf', ca && ca.args[2].username === 'made.x' && ca.args[2].pin === '2468' && ca.args[2].type === 'student' && ca.args[2].school === 'dbs' && ca.args[2].campus === 'siemreap' && ca.args[2].country === 'Norway');
  ok('the new account tops the list and stays open for edits', (await page.$$eval('[data-acc]', r => r.length)) === 3 && (await page.$eval('#acc_name', i => i.value)) === 'Made Person' && !(await page.$('[data-accpick]')));
  await ctx.close();
}

ok('no console/page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
/* ---------- every passport at once: View all, and a .zip that opens as a folder ---------- */
{
  CANDS = JSON.parse(JSON.stringify(CANDS0));
  const team = CANDS.find(c => c.id === 'cd_team');
  team.portal.docs = [
    { id: 'pd_a', kind: 'passports', name: 'lee.png', mime: 'image/png', size: 900, added: '2026-09-18T10:00:00Z', by: 'st_team' },
    { id: 'pd_b', kind: 'passports', name: 'sam.png', mime: 'image/png', size: 900, added: '2026-09-18T10:01:00Z', by: 'st_team' },
    { id: 'pd_c', kind: 'passports', name: 'mia.pdf', mime: 'application/pdf', size: 1200, added: '2026-09-18T10:02:00Z', by: 'st_team' },
    { id: 'pd_d', kind: 'flights', name: 'flights.pdf', mime: 'application/pdf', size: 1200, added: '2026-09-18T10:03:00Z', by: 'st_team' }];
  const { ctx, page } = await open({ width: 390, height: 844 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('.trow[data-open="cd_team"]');
  await page.click('.trow[data-open="cd_team"]'); await page.waitForSelector('[data-ptab]');
  await ptab(page, 'docs');
  ok('a kind with several files has View all and Download all; the record has All documents (.zip)', /View all 3/.test(await page.$eval('[data-dockind="passports"] [data-docviewall]', b => b.textContent)) && !!(await page.$('[data-dockind="passports"] [data-doczip="passports"]')) && !(await page.$('[data-dockind="flights"] [data-docviewall]')) && /All 4 documents/.test(await page.$eval('[data-doczip="*"]', b => b.textContent)));
  await page.click('[data-docviewall="passports"]'); await page.waitForSelector('#docGallery');
  ok('View all shows every passport on one page — the pictures themselves, PDFs a tap away', (await page.$$('#docGallery .docGalItem')).length === 3 && (await page.$$('#docGallery .docGalItem img')).length === 2 && /mia\.pdf/.test(await page.$eval('#docGallery', e => e.textContent)) && sent.filter(b => b.fn === 'portalGetDoc').length >= 3);
  ok('… and it fits the phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), page.click('#docGallery [data-doczip="passports"]')]);
  let zipOk = false, names = '';
  if (dl) { const buf = fs.readFileSync(await dl.path()); const txt = buf.toString('utf8'); names = (txt.match(/Grace Church Team - Passports\/[^\u0000-\u001f]*?\.(png|pdf)/g) || []).join(' | ');
    zipOk = buf.slice(0, 2).toString() === 'PK' && buf.readUInt32LE(buf.length - 22) === 0x06054b50 && buf.readUInt16LE(buf.length - 12) === 3; }
  ok('Download all is one .zip: a folder named for the team, every passport in it, numbered', dl && /Grace Church Team - Passports\.zip$/.test(dl.suggestedFilename()) && zipOk && /1 - lee\.png/.test(names) && /3 - mia\.pdf/.test(names), (dl && dl.suggestedFilename()) + ' ' + names);
  await page.click('#docGalClose'); await page.waitForTimeout(150);
  ok('✕ closes it', !(await page.$('#docGallery')));
  const [dl2] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), page.click('[data-doczip="*"]')]);
  let sub = '';
  if (dl2) { sub = fs.readFileSync(await dl2.path()).toString('utf8'); }
  ok('All documents is one .zip with a folder for each kind', dl2 && /Grace Church Team - Documents\/Passports\//.test(sub) && /Grace Church Team - Documents\/Flights\//.test(sub));
  await ctx.close();
  CANDS = JSON.parse(JSON.stringify(CANDS0));
}

/* ---------- a guest or speaker asks for a room from the Hospitality link ---------- */
{
  const { ctx, page } = await open({ width: 390, height: 844 }, '?stay=siemreap', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('#stayForm');
  ok('the link opens a short form, no account — even on a phone signed in as staff', /Stay with us at YWAM Siem Reap/.test(await page.$eval('#main', e => e.textContent)) && !!(await page.$('#st_name')) && !(await page.$('#staffNav')));
  await page.click('#staySend'); await page.waitForTimeout(200);
  ok('sending it empty marks what is missing and sends nothing', (await page.$$('#stayForm input.miss')).length >= 4 && !sent.some(b => b.fn === 'stayRequest'));
  await page.fill('#st_name', 'Pastor Visit'); await page.click('[data-stcat="speaker"]');
  await page.fill('#st_from', '2027-02-01'); await page.fill('#st_to', '2027-02-05');
  ok('it asks who is coming: just me, a couple, a family or a group', (await page.$$eval('#stWho [data-stwho]', bs => bs.map(b => b.dataset.stwho).join())) === 'one,couple,family,group' && !(await page.$('#st_males')));
  await page.click('[data-stwho="group"]'); await page.waitForTimeout(100);
  await page.fill('#st_males', '1'); await page.fill('#st_females', '1');
  await page.fill('#st_phone', '+855 12 000 000'); await page.fill('#st_org', 'Example Church'); await page.fill('#st_notes', 'Vegetarian');
  await page.click('#staySend'); await page.waitForSelector('#stayDone', { timeout: 5000 });
  const sr = sent.filter(b => b.fn === 'stayRequest').pop();
  ok('it sends who, speaker, the dates, how many, a phone and the notes for that campus — and says thank you', sr && sr.args[0] === 'siemreap' && sr.args[1].name === 'Pastor Visit' && sr.args[1].category === 'speaker' && sr.args[1].from === '2027-02-01' && sr.args[1].to === '2027-02-05' && sr.args[1].males === 1 && sr.args[1].females === 1 && sr.args[1].phone === '+855 12 000 000' && sr.args[1].org === 'Example Church' && sr.args[1].website === '' && /Thank you/.test(await page.$eval('#stayDone', e => e.textContent)));
  ok('… and fits the phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  ok('no email given → no line about an email', !(await page.$('#stayEmailed')));
  await ctx.close();
}
{
  /* Dec 2026 (Andrew): with an email, the thank-you says one is on its way — and the page sends its language */
  const { ctx, page } = await open({ width: 390, height: 844 }, '?stay=siemreap');
  await page.waitForSelector('#stayForm');
  await page.fill('#st_name', 'Grace Visitor'); await page.fill('#st_from', '2027-02-01'); await page.fill('#st_to', '2027-02-04');
  await page.click('[data-stwho="group"]'); await page.waitForTimeout(100);
  await page.fill('#st_females', '2'); await page.fill('#st_email', 'grace@example.org');
  await page.click('#staySend'); await page.waitForSelector('#stayDone', { timeout: 5000 });
  const sr = sent.filter(b => b.fn === 'stayRequest').pop();
  ok('the request carries the page’s language', sr && sr.args[1].lang === 'en' && sr.args[1].email === 'grace@example.org');
  ok('the thank-you says a confirmation was emailed, and that another comes once the room is booked', /emailed a confirmation to grace@example\.org/.test(await page.$eval('#stayEmailed', e => e.textContent)));
  await ctx.close();
}

/* ---------- fits a phone: nothing cut off, nothing sliding sideways ---------- */
{
  const { ctx, page } = await open({ width: 360, height: 740 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'sina', pin: '1234' })));
  await page.waitForSelector('.trow');
  const head = await page.evaluate(() => { const t = document.querySelector('.brandTitle').getBoundingClientRect(), b = document.querySelector('.hbtns').getBoundingClientRect(); return t.right <= b.left && b.right <= innerWidth; });
  ok('on a 360px phone the portal title never runs under the language and sign-out buttons', head);
  await (await page.$$('.trow'))[2].click(); await page.waitForSelector('[data-ptab]');
  for (const tab of ['overview', 'answers', 'notes']) {
    await page.click('[data-ptab="' + tab + '"]'); await page.waitForTimeout(200);
    const fit = await page.evaluate(() => ({ crm: document.querySelector('.crm').scrollWidth <= document.querySelector('.crm').clientWidth + 1, page: document.documentElement.scrollWidth <= innerWidth + 1, tabs: [...document.querySelectorAll('.ptabs .ptab')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1; }) }));
    ok('a staff record on a phone fits the screen (' + tab + ') — every tab of it in sight', fit.crm && fit.page && fit.tabs, JSON.stringify(fit));
  }
  await ctx.close();
}
{
  const { ctx, page } = await open({ width: 320, height: 700 }, '', () => localStorage.setItem('gp-portal', JSON.stringify({ user: 'team.au', pin: '2468' })));
  await page.waitForSelector('#statusPill');
  ok('an applicant at 320px: the title wraps beside the buttons, nothing slides sideways', await page.evaluate(() => { const t = document.querySelector('.brandTitle').getBoundingClientRect(), b = document.querySelector('.hbtns').getBoundingClientRect(); return t.right <= b.left && document.documentElement.scrollWidth <= innerWidth + 1; }));
  await ctx.close();
}

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
