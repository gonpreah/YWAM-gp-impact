/* Which DTS, and someone added to the GP app from their application (Dec 2026, Andrew).
   "Right now we run January DTSs … they'll be all categorized into that school … tabs of 2026, 2027" — a DTS applicant
   picks the school (one GPDTS has set up that hasn't started), the staff side's DTS tab goes by year, then by school, and
   GPDTS can still move a student. And "now she has a profile … will you then ask her the login questions … or are you
   drawing already information from the application?" — added to the GP app, the setup steps run, filled in from the
   application (birthday, sex, country), and someone added a few days before this change gets them too.
   The real api.js, in Node and behind the portal and the GP app in a browser. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('portal-school');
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
delete process.env.GP_GOOGLE_CLIENT_ID;
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json();
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap' }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const NOW = new Date().toISOString();
const pnpDay = ms => new Date(ms + 7 * 3600e3).toISOString().slice(0, 10);
const dayAdd = n => pnpDay(Date.now() + n * 864e5);
const yr = d => Number(d.slice(0, 4));

const PAST = { id: 'sc_past', name: 'January DTS', from: dayAdd(-300), to: dayAdd(-130) };
const NEXT = { id: 'sc_next', name: 'January DTS', from: dayAdd(35), to: dayAdd(200) };
const FAR = { id: 'sc_far', name: 'January DTS', from: dayAdd(400), to: dayAdd(560) };
[PAST, NEXT, FAR].forEach(s => { s.year = yr(s.from); });
mem['dtsDb:siemreap'] = { schools: [FAR, PAST, NEXT] };

const applicant = (id, name, cand) => mk({ id, name, username: id + '@example.org', email: id + '@example.org', kind: 'applicant', applicant: { type: 'student', school: 'dts', candidateId: cand } });
mem.staff = [
  mk({ id: 'st_admin', name: 'Ada Admin', username: 'ada', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'st_dee', name: 'Dee Teesse', username: 'dee', dept: 'Leadership Development', ministry: 'GPDTS' }),
  applicant('ap_new', 'Nita New', 'c_new'),
  applicant('ap_sub', 'Sam Sent', 'c_sub'),
  mk({ id: 'ap_hire', name: 'Hope Hire', username: 'hope@example.org', email: 'hope@example.org', kind: 'applicant', applicant: { type: 'staff', candidateId: 'c_hire' } }),
  /* added to the GP app a few days ago, before this change: no setupTodo on the record */
  mk({ id: 'st_hannah', name: 'Hannah Example', username: 'hannah', kind: 'staff', fromCand: 'c_old_hire', country: 'Germany', birthday: '1999-04-02',
    applicantHistory: [{ type: 'staff', candidateId: 'c_old_hire', at: new Date(Date.now() - 2 * 864e5).toISOString() }] }),
  /* added long ago: left alone */
  mk({ id: 'st_older', name: 'Olga Older', username: 'olga', kind: 'staff', fromCand: 'c_older', dept: 'Skills Training', ministry: 'Cafe',
    applicantHistory: [{ type: 'staff', candidateId: 'c_older', at: '2026-10-01T00:00:00Z' }] })
];
const cand = o => Object.assign({ campus: 'siemreap', type: 'student', school: 'dts', stage: 'new', log: [], archived: null, created: NOW, updated: NOW }, o);
mem.candidates = [
  cand({ id: 'c_new', name: 'Nita New', staffId: 'ap_new', country: 'Sweden', portal: { createdAt: NOW, draft: {} } }),
  cand({ id: 'c_sub', name: 'Sam Sent', staffId: 'ap_sub', country: 'Cambodia', stage: 'applied', portal: { createdAt: NOW, submittedAt: NOW, form: { answers: { firstName: 'Sam' }, submittedAt: NOW } } }),
  cand({ id: 'c_late', name: 'Lou Late', country: 'Cambodia', stage: 'applied', portal: { submittedAt: new Date(Date.now() + 450 * 864e5).toISOString(), form: { answers: {} } } }),
  cand({ id: 'c_hire', name: 'Hope Hire', type: 'staff', school: '', staffId: 'ap_hire', stage: 'accepted', country: 'Kenya', portal: { submittedAt: NOW, form: { answers: { dob: '1998-07-14', gender: 'Female' } } } })
];

/* ---------- 1. the server: which schools an applicant is offered, and their pick ---------- */
let r = await call('portalBoot', ['ap_new@example.org', '1234']);
ok('a DTS applicant is offered the schools that haven’t started, soonest first — not the one already over', r.ok && (r.dtsSchools || []).map(s => s.id).join() === 'sc_next,sc_far', JSON.stringify(r.dtsSchools));
ok('… each with its name and dates', r.dtsSchools[0].label === 'January DTS ' + NEXT.year && r.dtsSchools[0].from === NEXT.from && r.dtsSchools[0].to === NEXT.to);
r = await call('portalSaveDraft', ['ap_new@example.org', '1234', { firstName: 'Nita', dtsSchool: 'sc_past' }]);
ok('a school that has started can’t be picked', r.ok && !r.answers.dtsSchool);
r = await call('portalSaveDraft', ['ap_new@example.org', '1234', { firstName: 'Nita', dtsSchool: 'sc_far' }]);
ok('the pick is kept on the draft', r.ok && r.answers.dtsSchool === 'sc_far' && r.answers.firstName === 'Nita');
r = await call('portalSubmit', ['ap_new@example.org', '1234', { firstName: 'Nita' }]);
ok('sending it in with no school asks for one', r.ok === false && r.err === 'missing' && r.missing.indexOf('dtsSchool') === 0, JSON.stringify(r.missing && r.missing.slice(0, 3)));
r = await call('portalSubmit', ['ap_new@example.org', '1234', { firstName: 'Nita', dtsSchool: 'sc_far' }]);
ok('… and with one, the school is no longer missing', r.ok === false && r.missing.indexOf('dtsSchool') === -1);
r = await call('portalBoot', ['ap_sub@example.org', '1234']);
ok('an application sent before this has no school picked yet', r.ok && !r.application.answers.dtsSchool);

/* ---------- 2. the staff side: each application's school ---------- */
r = await call('portalBoot', ['ada', '1234']);
const sch = id => (r.applicants.find(c => c.id === id) || {}).dtsSchool;
ok('the staff boot carries every DTS school on the campus', (r.dtsSchools.siemreap || []).map(s => s.id).join() === 'sc_past,sc_next,sc_far', JSON.stringify(r.dtsSchools));
ok('an applicant who picked is in that school', sch('c_new') === 'sc_far');
ok('one who didn’t is in the first school after the day they applied', sch('c_sub') === 'sc_next');
ok('one who applied after every school starts is in none', sch('c_late') === '');
ok('a staff application has no school', sch('c_hire') === undefined);
let s2 = await call('dtsStudentSave', ['dee', '1234', 'c_sub', { schoolId: 'sc_far' }]);
r = await call('portalBoot', ['ada', '1234']);
ok('GPDTS can still move a student to another school', s2.ok && sch('c_sub') === 'sc_far');
s2 = await call('dtsStudentSave', ['dee', '1234', 'c_sub', { schoolId: '' }]);
await call('portalStaffSaveAnswers', ['ada', '1234', 'c_new', { firstName: 'Nita' }]);
ok('staff correcting the answers keep the school the applicant picked', mem.candidates.find(c => c.id === 'c_new').portal.draft.dtsSchool === 'sc_far');

/* ---------- 3. added to the GP app: the setup steps, filled in from the application ---------- */
r = await call('portalGpAdd', ['ada', '1234', 'c_hire', {}]);
const hope = mem.staff.find(x => x.id === 'ap_hire');
ok('Add to the GP app makes them staff with the setup steps still to do', r.ok && hope.kind === 'staff' && hope.setupTodo === true && hope.onboardTodo === true);
ok('… their birthday, sex and country taken from the application', hope.birthday === '1998-07-14' && hope.sex === 'female' && hope.country === 'Kenya', JSON.stringify({ b: hope.birthday, s: hope.sex, c: hope.country }));
let boot = await call('getMyBoot', ['hope@example.org', '1234']);
ok('their boot asks for the steps and says they came from an application', boot.ok && boot.staff.setupTodo === true && boot.staff.fromApp === true && boot.staff.birthday === '1998-07-14');
r = await call('updateProfile', ['hope@example.org', '1234', { dept: 'Skills Training', ministry: 'Hospitality', staffType: 'campus', setupDone: true }]);
const hope2 = mem.staff.find(x => x.id === 'ap_hire');
ok('in the steps they choose where they serve, and the steps are done', r.ok && hope2.dept === 'Skills Training' && hope2.ministry === 'Hospitality' && !hope2.setupTodo && !!hope2.setupDone);
boot = await call('getMyBoot', ['hope@example.org', '1234']);
ok('… so they aren’t asked again, and Getting set up comes next', !boot.staff.setupTodo && boot.staff.onboardTodo === true);
await call('onboardDone', ['hope@example.org', '1234']);
boot = await call('getMyBoot', ['hope@example.org', '1234']);
ok('then that is done too', !boot.staff.onboardTodo);
r = await call('updateProfile', ['hope@example.org', '1234', { dept: 'Skills Training', ministry: 'Cafe' }]);
ok('after the steps, their main ministry is theirs to change (as for everyone, Dec 2026)', mem.staff.find(x => x.id === 'ap_hire').ministry === 'Cafe');
boot = await call('getMyBoot', ['hannah', '1234']);
ok('someone added a few days before this change gets the steps too', boot.ok && boot.staff.setupTodo === true && boot.staff.onboardTodo === true && boot.staff.fromApp === true);
boot = await call('getMyBoot', ['olga', '1234']);
ok('someone added long ago is left alone', boot.ok && !boot.staff.setupTodo && !boot.staff.onboardTodo);

/* ---------- 4. in the browser ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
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
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
const open = async (key, sess, url, vp) => {
  const ctx = await browser.newContext({ viewport: vp || { width: 390, height: 860 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(String(e.message)));
  await p.route('**fonts.g**', rt => rt.abort());
  await p.addInitScript(([k, v]) => { localStorage.setItem(k, v); }, [key, JSON.stringify(sess)]);
  await p.goto(BASE + url, { waitUntil: 'load' });
  return p;
};
/* a new applicant: the picker */
mem.candidates = mem.candidates.map(c => c.id === 'c_new' ? { ...c, portal: { createdAt: NOW, draft: {} } } : c);
let p = await open('gp-portal', { user: 'ap_new@example.org', pin: '1234' }, '/portal.html');
await p.waitForSelector('#openFormTop', { timeout: 15000 });
await p.click('#openFormTop'); await p.waitForSelector('#dtsPick', { timeout: 8000 });
const btns = await p.$$eval('[data-dtspick]', es => es.map(e => e.getAttribute('data-dtspick') + ':' + e.textContent));
ok('the DTS form starts with “Which DTS are you applying for?”, the open schools as buttons', btns.length === 2 && btns[0].startsWith('sc_next:') && btns[0].indexOf('January DTS ' + NEXT.year) > -1 && btns[1].startsWith('sc_far:'), JSON.stringify(btns));
await p.click('#formNext'); await p.waitForTimeout(300);
ok('Next without a school says so', (await p.$eval('#dtsPick', e => e.className)).indexOf('missing') > -1);
await p.click('[data-dtspick="sc_next"]'); await p.waitForTimeout(900);
if (process.env.PS_SHOTS) await p.screenshot({ path: process.env.PS_SHOTS + '/picker.png' });
ok('a tap picks it', (await p.getAttribute('[data-dtspick="sc_next"]', 'aria-pressed')) === 'true' && (await p.getAttribute('[data-dtspick="sc_far"]', 'aria-pressed')) === 'false');
ok('… and it is saved on the draft at once', mem.candidates.find(c => c.id === 'c_new').portal.draft.dtsSchool === 'sc_next');
await p.click('#formClose2'); await p.waitForSelector('#dtsMine', { timeout: 8000 });
ok('the dashboard names their school', (await p.$eval('#dtsMine', e => e.textContent)).indexOf('January DTS ' + NEXT.year) > -1);
await p.context().close();

/* an application sent before: a way to choose */
p = await open('gp-portal', { user: 'ap_sub@example.org', pin: '1234' }, '/portal.html');
await p.waitForSelector('#dtsChoose', { timeout: 15000 });
await p.click('#dtsChoose'); await p.waitForSelector('#dtsPick', { timeout: 8000 });
ok('someone who already applied is asked which school, on their form', (await p.$eval('#dtsPick', e => e.className)).indexOf('missing') > -1);
await p.context().close();

/* the staff side: by year, then by school */
p = await open('gp-portal', { user: 'ada', pin: '1234' }, '/portal.html?what=dts', { width: 1200, height: 900 });
await p.waitForSelector('#dtsTabs', { timeout: 15000 });
const rows = async () => (await p.$$eval('[data-open]', es => es.map(e => e.getAttribute('data-open')))).sort().join();
if (process.env.PS_SHOTS) await p.screenshot({ path: process.env.PS_SHOTS + '/staff-tabs.png' });
const yrTabs = await p.$$eval('[data-dtsyr]', es => es.map(e => e.textContent.trim()));
ok('the DTS tab has a tab a year, newest first', yrTabs.length >= 2 && yrTabs[0].indexOf(String(FAR.year)) === 0, JSON.stringify(yrTabs));
ok('it opens on the school still to come, and lists its applicants', (await p.$eval('[data-dtssch].on', e => e.getAttribute('data-dtssch'))) === 'sc_next' && (await rows()) === 'c_new,c_sub', await rows());
ok('… with its dates under it', (await p.$eval('#dtsSchoolNow', e => e.textContent)).length > 5);
ok('the school’s app link is for that school', /This school in the YWAM GP app/.test(await p.$eval('#sgCard', e => e.getAttribute('aria-label') || '')) && /App link/.test(await p.$eval('#sgLoad', e => e.textContent)));
await p.click(`[data-dtsyr="${FAR.year}"]`); await p.waitForTimeout(300);
ok('a year’s tab opens its school', (await p.$eval('[data-dtssch].on', e => e.getAttribute('data-dtssch'))) === 'sc_far' && (await rows()) === '', await rows());
await p.click('[data-dtssch="_none"]'); await p.waitForTimeout(300);
ok('“No school yet” lists who fits no school', (await rows()) === 'c_late');
await p.click('[data-dtssch=""]'); await p.waitForTimeout(300);
ok('All lists every DTS applicant', (await rows()) === 'c_late,c_new,c_sub');
await p.context().close();

/* the GP app: the steps say what came from the application */
p = await open('gp-staff', { user: 'hannah', pin: '1234' }, '/teams.html');
await p.waitForSelector('#setup', { timeout: 15000 });
ok('added from her application, she gets the setup steps on her first sign-in', (await p.$eval('#setup', e => e.getAttribute('data-sustep'))) === 'hello');
ok('… saying what is filled in from it', /filled in what your application already told us/.test(await p.$eval('#suHelloNote', e => e.textContent)));
await p.click('#suNext'); await p.waitForTimeout(300);
ok('… her name filled in', (await p.$eval('#su_name', e => e.value)) === 'Hannah Example');
await p.click('#suNext'); await p.waitForTimeout(300);
ok('… her birthday too', (await p.$eval('#su_bday', e => e.value)) === '1999-04-02');
await p.context().close();

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
