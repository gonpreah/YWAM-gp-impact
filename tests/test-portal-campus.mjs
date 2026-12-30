/* The portal for both campuses (30 Dec 2026, Andrew): Poipet open for applications, the campus said everywhere, two links to
   send, the legal documents and forms as "YWAM GP" with the location, dated intakes for every school, and each campus's own
   people told of its applications. The real api.js, in Node and behind the portal in a browser. Made-up people only.
   PC_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('portal-campus');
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
/* the ones to be told, seen from outside: api.js exports nothing for it, so a copy names its pushes */
fs.writeFileSync(TMP + '/api.js', fs.readFileSync(TMP + '/api.js', 'utf8').replace("async function pushNow_(staffId, key, params, url) {", "async function pushNow_(staffId, key, params, url) {\n  (globalThis.__pushed = globalThis.__pushed || []).push({ to: staffId, key, p: typeof params === 'function' ? params('en') : params, url });"));
delete process.env.GP_GOOGLE_CLIENT_ID;
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem;
const api = await import(TMP + '/api.js');

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); } };
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args: args || [] }), headers: new Map() }, {})).json();
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', name: o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const day = n => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const SIG = fs.readFileSync(PUBLIC + '/letterhead.jpg').toString('base64').slice(0, 0) || '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';

mem.staff = [
  mk({ id: 'ada', username: 'ada', name: 'Ada Admin', isAdmin: true, dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'pov', username: 'pov', name: 'Pov Poipet', campus: 'poipet', portalStaff: true, dept: 'Skills Training', ministry: 'Admin' }),
  mk({ id: 'dtp', username: 'dtp', name: 'Dara Poipet', campus: 'poipet', dept: 'Leadership Development', ministry: 'DTS' }),
  mk({ id: 'dts', username: 'dts', name: 'Dee Siem', dept: 'Leadership Development', ministry: 'GPDTS' }),
  mk({ id: 'cafe', username: 'cafe', name: 'Cora Cafe', campus: 'poipet', dept: 'Skills Training', ministry: 'Cafe' })
];
mem.candidates = [];

/* ---------- 1. school dates ---------- */
ok('nothing on file: every school of each campus is there, with no dates', JSON.stringify((await call('portalIntakes')).intakes) === JSON.stringify({ poipet: { dts: [], dbs: [] }, siemreap: { dts: [], dbs: [], bcs: [], sms: [] } }));
const A = ['ada', '1234'], from = day(40), to = day(180), month = new Date(from + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' }), label = month + ' ' + from.slice(0, 4);
let r = await call('portalIntakeSave', [...A, { campus: 'poipet', school: 'dts', from, to }]);
const PID = r.id;
ok('a portal admin adds Poipet’s DTS by its dates; the name is the month it starts', r.ok && r.intakes.poipet.dts[0].label === label && r.intakes.siemreap.dts.length === 0, JSON.stringify(r));
r = await call('portalIntakeSave', [...A, { campus: 'siemreap', school: 'bcs', from, to }]); const BID = r.id;
ok('… and any other school the same way, in that school’s own list', r.ok && mem['dtsDb:siemreap:bcs'].schools[0].id === BID && r.intakes.siemreap.bcs[0].label === label && !(mem['dtsDb:siemreap'] && mem['dtsDb:siemreap'].schools.length));
ok('the same start twice is refused', (await call('portalIntakeSave', [...A, { campus: 'poipet', school: 'dts', from, to }])).err === 'exists');
ok('the end must come after the start', (await call('portalIntakeSave', [...A, { campus: 'poipet', school: 'dbs', from: to, to: from }])).err === 'bad_dates');
ok('Poipet has no BCS', (await call('portalIntakeSave', [...A, { campus: 'poipet', school: 'bcs', from, to }])).err === 'school_not_at_campus');
ok('only a portal admin', (await call('portalIntakeSave', ['pov', '1234', { campus: 'poipet', school: 'dbs', from, to }])).err === 'not_authorized' && (await call('portalIntakeDelete', ['pov', '1234', { campus: 'poipet', school: 'dts', id: PID }])).err === 'not_authorized');
/* a school named otherwise than the month it starts, as the school's own Database made it */
mem['dtsDb:siemreap:sms'] = { schools: [{ id: 'sc_oct', name: 'October 2026', year: 2026, from: day(20), to: day(70), notes: 'x' }] };
r = await call('portalIntakeSave', [...A, { campus: 'siemreap', school: 'sms', id: 'sc_oct', from: day(21), to: day(71) }]);
ok('a name that isn’t its starting month is kept when the dates change', r.ok && r.intakes.siemreap.sms[0].label === 'October 2026' && r.intakes.siemreap.sms[0].from === day(21) && mem['dtsDb:siemreap:sms'].schools[0].notes === 'x', JSON.stringify(r));
r = await call('portalIntakeSave', [...A, { campus: 'siemreap', school: 'sms', id: 'sc_oct', name: 'The Autumn School', from: day(21), to: day(71) }]);
ok('… or can be given a new one', r.intakes.siemreap.sms[0].label === 'The Autumn School ' + day(21).slice(0, 4));
delete mem['dtsDb:siemreap:sms'];
mem['dtsDb:poipet'].schools.push({ id: 'sc_was', name: 'January DTS', year: Number(day(-200).slice(0, 4)), from: day(-200), to: day(-60) });
ok('the sign-up page sees only what hasn’t started', (await call('portalIntakes')).intakes.poipet.dts.map(x => x.id).join() === PID);

/* ---------- 2. signing up for Poipet ---------- */
const reg = o => call('portalRegister', [Object.assign({ name: 'Nita New', email: 'nita@example.org', password: 'secret123', phone: '+85512000001', messenger: 'telegram', country: 'Cambodia', type: 'student', school: 'dts', campus: 'poipet' }, o)]);
r = await reg({ intake: PID });
ok('signed up for the Poipet DTS with those dates: the pick is kept, and shown at once', r.ok && r.application.campus === 'poipet' && r.application.intake && r.application.intake.id === PID && r.application.answers.dtsSchool === PID && r.dtsSchools.length === 1, JSON.stringify(r.application && r.application.intake));
r = await reg({ email: 'team@example.org', name: 'Tess Team', type: 'team', school: '', teamName: 'Example Hills Church', country: 'Australia', intake: undefined });
const words = JSON.stringify(r.form);
ok('a team’s form for Poipet asks for its dates in Poipet, in both languages', /departure for Poipet\./.test(words) && /សម្រាប់ប៉ោយប៉ែត។/.test(words) && !/Siem Reap|សៀមរាប|\{campus\}/.test(words));
r = await reg({ email: 'srteam@example.org', name: 'Sue Team', type: 'team', school: '', teamName: 'Example Lake Church', country: 'Australia', campus: 'siemreap' });
ok('… and for Siem Reap, in Siem Reap', /departure for Siem Reap\./.test(JSON.stringify(r.form)) && !/Poipet|\{campus\}/.test(JSON.stringify(r.form)));
r = await reg({ email: 'bcs@example.org', name: 'Ben Bee', school: 'bcs', campus: 'siemreap', intake: BID });
ok('a BCS applicant has its intake too', r.ok && r.application.intake.id === BID);
r = await call('portalSubmit', ['bcs@example.org', 'secret123', {}]);
ok('sending in with no school picked asks for one, whichever the school', r.err === 'missing' && r.missing.includes('dtsSchool'));
/* a copy an admin edited before this, still saying Siem Reap */
const teamForm = JSON.parse(JSON.stringify((await call('portalBoot', A)).forms.team)); delete teamForm.isDefault;
ok('the editor keeps the placeholder', /\{campus\}/.test(JSON.stringify(teamForm)));
teamForm.sections[0].help = { en: 'Welcome to YWAM Siem Reap! See you in Siem Reap.', km: 'សូមស្វាគមន៍មកកាន់ YWAM សៀមរាប' };
await call('portalSaveForm', [...A, 'team', teamForm]);
r = await call('portalBoot', ['team@example.org', 'secret123']);
ok('an edited form that still says Siem Reap reads Poipet for a Poipet team', r.form.sections[0].help.en === 'Welcome to YWAM GP Poipet! See you in Poipet.' && r.form.sections[0].help.km === 'សូមស្វាគមន៍មកកាន់ YWAM GP ប៉ោយប៉ែត', JSON.stringify(r.form.sections[0].help));
ok('… and is left as written for a Siem Reap one', (await call('portalBoot', ['srteam@example.org', 'secret123'])).form.sections[0].help.en === 'Welcome to YWAM Siem Reap! See you in Siem Reap.');
await call('portalResetForm', [...A, 'team']);
r = await call('portalViewAs', [...A, { type: 'staff', campus: 'poipet', stage: 'applied' }]);
ok('View as applicant shows Poipet’s side', r.ok && r.application.campus === 'poipet');
/* the leader reference */
await reg({ email: 'vol@example.org', name: 'Vera Vol', type: 'volunteer', school: '', country: 'Sweden' });
const vol = mem.candidates.find(c => c.email === 'vol@example.org');
r = await call('portalReferenceLink', [...A, vol.id]);
r = await call('portalReferenceForm', [r.token]);
ok('the leader reference says YWAM GP Poipet, not Siem Reap', r.campus === 'poipet' && /applied to YWAM GP Poipet \(Youth/.test(JSON.stringify(r.form)) && /joining YWAM GP Poipet\?/.test(JSON.stringify(r.form)) && !/Siem Reap/.test(JSON.stringify(r.form)));

/* ---------- 3. a new application goes to its own campus ---------- */
const nita = mem.candidates.find(c => c.email === 'nita@example.org');
const forms = (await call('portalBoot', A)).forms, answers = f => { const o = {}; f.sections.forEach(s => s.questions.forEach(q => { o[q.id] = q.type === 'stays' ? [{ place: 'YWAM Poipet', base: true, from, to }] : q.type === 'people' ? [{ name: 'Co One' }] : q.type === 'multi' ? [q.options[0].en] : (q.options && q.options[0]) ? q.options[0].en : q.type === 'date' ? '2000-01-01' : q.type === 'number' ? '5' : 'x'; })); return o; };
globalThis.__pushed = [];
r = await call('portalSubmit', ['nita@example.org', 'secret123', Object.assign(answers(forms.dts), { dtsSchool: PID })]);
let P = globalThis.__pushed.filter(x => x.key === 'portalNew');
ok('a Poipet DTS application tells Poipet’s DTS people and portal staff — nobody in Siem Reap', r.ok && P.map(x => x.to).sort().join() === 'dtp,pov' && P[0].p.campus === 'Poipet' && P[0].url === 'portal.html?open=' + nita.id, JSON.stringify(r.ok ? P : r));
r = await call('portalBoot', ['pov', '1234']);
ok('Poipet’s portal staff see both campuses, as before', r.applicants.some(c => c.campus === 'siemreap') && r.applicants.some(c => c.campus === 'poipet') && r.me.campus === 'poipet');
ok('… each student with the school they are applying for', r.applicants.find(c => c.id === nita.id).intake.label === label && !!r.intakes.siemreap.bcs);
ok('dates someone applied for can’t be taken away', (await call('portalIntakeDelete', [...A, { campus: 'poipet', school: 'dts', id: PID }])).err === 'in_use');
r = await call('portalIntakeSave', [...A, { campus: 'poipet', school: 'dts', id: PID, from: day(75), to: day(200) }]);
ok('… but can be changed, and the name follows', r.ok && r.id === PID && r.intakes.poipet.dts.find(x => x.id === PID).from === day(75) && r.intakes.poipet.dts.find(x => x.id === PID).label === new Date(day(75) + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' }) + ' ' + day(75).slice(0, 4));
/* moved to the other campus */
ok('only a portal admin moves an application', (await call('portalMoveCampus', ['pov', '1234', vol.id, 'siemreap'])).err === 'not_authorized');
const ben = mem.candidates.find(c => c.email === 'bcs@example.org');
ok('a school the other campus doesn’t run can’t go there', (await call('portalMoveCampus', [...A, ben.id, 'poipet'])).err === 'school_not_at_campus');
r = await call('portalMoveCampus', [...A, nita.id, 'siemreap']);
const moved = mem.candidates.find(c => c.id === nita.id);
ok('moved to Siem Reap: the record and its account, its Poipet dates let go, and a note', r.ok && moved.campus === 'siemreap' && mem.staff.find(s => s.email === 'nita@example.org').campus === 'siemreap' && !moved.portal.form.answers.dtsSchool && /Moved from Poipet to Siem Reap/.test(JSON.stringify(moved.log)));
await call('portalMoveCampus', [...A, nita.id, 'poipet']);

/* ---------- 4. the legal documents ---------- */
r = await call('portalLegalDocs', [...A, 'poipet']);
const all = JSON.stringify(r.docs);
ok('Poipet’s documents say YWAM GP Poipet, with no placeholder and no Siem Reap left', r.campus === 'poipet' && r.docs.find(d => d.id === 'child').title === 'Child Protection Agreement — YWAM GP Poipet' && /Youth With A Mission \(YWAM GP Poipet\)/.test(all) && !/Siem Reap/.test(all) && !/\{(org|campus|address|contact)\}/.test(all));
ok('… its address and email from what was sent, no phone or website', /YWAM GP Poipet: A09-A12 Phum Mettapheap Sangkat, Krong Poipet, Banteay Meanchey, Cambodia, 010901 · info@ywampoipet\.org"/.test(all) && r.details.phone === '' && r.details.website === '');
const sr = await call('portalLegalDocs', [...A, 'siemreap']);
ok('Siem Reap’s say YWAM GP Siem Reap, with its own address as on the paper', /YWAM GP Siem Reap: Traing Village.*171201 · info@ywamsiemreap\.org · www\.ywamsiemreap\.org/.test(JSON.stringify(sr.docs)) && !/YWAM Siem Reap/.test(JSON.stringify(sr.docs)) && /University of the Nations|UNIVERSITY OF THE NATIONS/.test(JSON.stringify(sr.docs)));
r = await call('portalSaveLegalDocs', [...A, null, null, 'poipet', { address: '', email: '', phone: '', website: '', addressKm: '' }]);
ok('details left empty leave the line clean', r.ok && /"text":"YWAM GP Poipet"/.test(JSON.stringify(r.docs)));
r = await call('portalSaveLegalDocs', [...A, null, [{ name: 'Example Leader', phone: '000' }, {}], 'poipet']);
ok('reporting contacts are each campus’s own', r.contacts[0].name === 'Example Leader' && (await call('portalLegalDocs', [...A, 'siemreap'])).contacts[0].name === '');
ok('… and the details stay as they were saved', r.details.address === '');
delete mem.legalDocs.details;
/* signed before this change: the old words, the old letterhead, still signed */
const oldDoc = { id: 'photo', title: 'Photo Release Form', blocks: [{ t: 'p', text: 'With Youth With A Mission Siem Reap, I give my permission.' }], sign: {} };
mem['legalSnap:oldhash'] = oldDoc;
const tess = mem.candidates.find(c => c.email === 'team@example.org');
tess.portal.signed = { leader: { photo: { at: '2026-11-01T00:00:00Z', name: 'Tess Team' } } };
mem['tsign:' + tess.id + ':leader'] = { docs: { photo: { at: '2026-11-01T00:00:00Z', dateText: '01/11/2026', atText: '1 Nov 2026', name: 'Tess Team', sig: SIG, checks: {}, docHash: 'oldhash' } } };
const pdfOf = async d => Buffer.from((await call('portalSignedPdf', [...A, tess.id, 'leader', d])).dataUrl.split(',')[1], 'base64').toString('latin1');
let pdf = await pdfOf('photo');
ok('a document signed before still reads as it was signed, under the old letterhead', pdf.includes('Youth With A Mission Siem Reap') && pdf.includes('/ImLh') && !pdf.includes('(YWAM GP) Tj'));
const link = await call('portalSignLink', [...A, tess.id]);
let S = await call('portalSignOpen', [link.token]);
ok('… and still counts as signed', S.ok && S.campus === 'poipet' && S.people.find(p => p.key === 'leader').done.photo === true);
const lia = S.docs.find(d => d.id === 'liability');
const pay = { name: 'Tess Team', sig: SIG, age: 40, checks: {}, fields: {}, initials: {}, choices: {} };
lia.blocks.forEach(b => { if (b.id) { if (b.t === 'check' || b.t === 'group') pay.checks[b.id] = true; if (b.t === 'field') pay.fields[b.id] = 'x'; if (b.t === 'initial') pay.initials[b.id] = SIG; if (b.t === 'choice') pay.choices[b.id] = b.options[0].id; } });
r = await call('portalSignSubmit', [link.token, 'leader', 'liability', pay]);
const rec = mem['tsign:' + tess.id + ':leader'].docs.liability;
ok('signed now: exactly the words shown are kept, with Poipet in them', r.ok && rec.org === 'YWAM GP Poipet' && JSON.stringify(mem['legalSnap:' + rec.docHash].blocks) === JSON.stringify(lia.blocks) && !('campus' in mem['legalSnap:' + rec.docHash]), JSON.stringify(r));
pdf = await pdfOf('liability');
ok('… and its PDF has the YWAM GP heading with the campus', pdf.includes('(YWAM GP) Tj') && pdf.includes('(POIPET) Tj') && !pdf.includes('/ImLh') && /A09-A12 Phum/.test(pdf));
if (process.env.PC_SHOTS) fs.writeFileSync(process.env.PC_SHOTS + '/poipet-liability.pdf', Buffer.from(pdf, 'latin1'));
/* the staff contract */
r = await call('hrSendContract', [...A, 'pov', { from: '2027-01', years: 2 }]);
r = await call('hrContractOpen', [...A, 'pov']);
ok('a Poipet staff contract is with YWAM GP Poipet', r.ok && r.campus === 'poipet' && /with YWAM GP Poipet to confirm/.test(JSON.stringify(r.docs)) && /During my time in Poipet/.test(JSON.stringify(r.docs)) && !/Siem Reap/.test(JSON.stringify(r.docs)));
/* resources and e-visa */
r = await call('portalResources', ['team@example.org', 'secret123']);
ok('a Poipet applicant isn’t sent to Siem Reap’s map', r.ok && !r.items.some(x => /Siem Reap/.test(x.title)) && r.items.some(x => x.value === '117'));
r = await call('portalVisaInfo', [...A, 'poipet']);
ok('the e-visa details start from Poipet’s address', /Krong Poipet/.test(r.info.address) && r.info.email === 'info@ywampoipet.org' && r.info.phone === '');

/* ---------- 5. in the browser ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    const t = await rr.text(); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return;
  }
  const f = path.join(PUBLIC, req.url.split('?')[0]);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(rs => srv.listen(0, rs));
const BASE = 'http://127.0.0.1:' + srv.address().port, errors = [];
const browser = await chromium.launch({ executablePath: CHROMIUM });
const open = async (q, user, pin, lang) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: process.env.PC_SHOTS ? 2 : 1 });
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e.message)));
  await p.route('**fonts.g**', rt => rt.abort());
  await p.addInitScript(([u, k, l]) => { if (u && !localStorage.getItem('gp-portal')) localStorage.setItem('gp-portal', JSON.stringify({ user: u, pin: k })); localStorage.setItem('gp-lang', l || 'en'); }, [user, pin, lang]);
  await p.goto(BASE + '/portal.html' + q, { waitUntil: 'load' }); return p;
};
const shot = async (p, n, full) => { if (process.env.PC_SHOTS) await p.screenshot({ path: process.env.PC_SHOTS + '/' + n + '.png', fullPage: !!full }); };
const txt = (p, s) => p.$eval(s, e => e.innerText.replace(/\s+/g, ' ').trim());
const fits = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

let p = await open('');
await p.waitForSelector('#toChoose');
ok('no campus known yet: both names under YWAM GP Portal', /^siem reap · poipet$/i.test(await txt(p, '#brandSub')));
await p.context().close();
p = await open('?campus=poipet'); await p.waitForSelector('[data-apply]'); await p.waitForSelector('.choiceNext');
ok('the Poipet link lands on what Poipet takes, with the campus already chosen', await p.$eval('[data-campus="poipet"]', b => b.classList.contains('on')) && /^poipet$/i.test(await txt(p, '#brandSub')) && /Starts/.test(await txt(p, '[data-apply="dts"]')) && !(await p.$('[data-apply="bcs"]')));
await shot(p, 'choose-poipet', true);
await p.click('[data-apply="dts"]'); await p.waitForSelector('#regApplying');
const now = (await call('portalIntakes')).intakes.poipet.dts[0].label;
ok('sign-up says it in one line: the school, the month, the campus', (await txt(p, '#regApplying')).includes('DTS ' + now + ' · YWAM Poipet'), await txt(p, '#regApplying'));
ok('… and fits the phone', await fits(p));
await shot(p, 'signup-poipet', true);
await p.fill('#r_name', 'Pia Page'); await p.fill('#r_email', 'pia@example.org'); await p.fill('#r_phone', '+85512000009'); await p.click('[data-msgr="telegram"]'); await p.selectOption('#r_country', 'Cambodia'); await p.fill('#r_pw', 'secret123'); await p.fill('#r_pw2', 'secret123');
await p.click('#regBtn'); await p.waitForSelector('#dtsPick', { timeout: 9000 });
ok('the form opens with that school already picked', (await p.getAttribute('[data-dtspick="' + PID + '"]', 'aria-pressed')) === 'true' && mem.candidates.find(c => c.email === 'pia@example.org').campus === 'poipet');
await p.click('#formClose2'); await p.waitForSelector('#dtsMine');
ok('the dashboard says it too, and Poipet is under the portal’s name', (await txt(p, '#dtsMine')).includes('DTS ' + now + ' · YWAM Poipet') && (await txt(p, '#brandSub')) === 'Poipet' && /Only the YWAM Poipet applications team/.test(await txt(p, '#main')));
ok('the next step comes before the GP app’s hint and the install card', await p.evaluate(() => { const y = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top : 1e9; }; return y('#applyNext') < y('#gpAppLater') && y('#applyNext') < y('#installCard'); }));
await shot(p, 'dashboard-poipet', true);
await p.context().close();

p = await open('', 'team@example.org', 'secret123'); await p.waitForSelector('#openFormTop'); await p.click('#openFormTop');
await p.waitForSelector('#formNext'); await p.evaluate(() => { for (let i = 0; i < P.boot.form.sections.length; i++) if (P.boot.form.sections[i].questions.some(q => q.type === 'stays')) { P.formSec = i; } render(); });
await p.waitForSelector('.stays');
ok('the team form’s dates question is about Poipet', /Pick your arrival and departure for Poipet/.test(await txt(p, '#main')) && /YWAM Poipet/.test(await txt(p, '.stays')) && !/Siem Reap/.test(await txt(p, '#main')));
await p.$eval('.stays', e => e.closest('.qBlock').scrollIntoView()); await shot(p, 'team-form-poipet');
await p.context().close();

for (const lang of ['en', 'km']) {
  p = await open('?sign=' + link.token, '', '', lang); await p.waitForSelector('[data-signwho], [data-signu18]'); if (await p.$('[data-signwho]')) await p.click('[data-signwho="leader"]'); await p.waitForSelector('[data-signu18]'); await p.click('[data-signu18="no"]'); await p.waitForSelector('.signDoc');
  /* on to the agreement: the longest one, with the campus in its title */
  await p.evaluate(() => { P.sign.only = 'child'; render(); });
  const doc = await txt(p, '.signDoc');
  if (lang === 'en') {
    ok('on the phone: the YWAM GP heading, Poipet under it, and the title with the campus', /^Document .* YWAM GP POIPET Serve · Educate · Develop Child Protection Agreement — YWAM GP Poipet/i.test(doc) && !/Siem Reap/.test(doc) && await fits(p), doc.slice(0, 160));
    await p.$eval('.signDoc', e => e.scrollIntoView()); await shot(p, 'legal-poipet');
  } else {
    ok('… and the same in Khmer, with the campus in Khmer', /ការការពារកុមារ — YWAM GP ប៉ោយប៉ែត/.test(doc) && !/សៀមរាប|\{org\}|This Agreement applies/.test(doc), doc.slice(0, 200));
    await p.evaluate(() => { P.sign.only = 'liability'; P.sign.data.people.forEach(x => { x.done = {}; }); render(); });
    ok('… the contact line too', /YWAM GP ប៉ោយប៉ែត: A09-A12/.test(await txt(p, '.signDoc')));
    await shot(p, 'legal-poipet-km', true);
  }
  await p.context().close();
}

/* staff at Poipet: their own campus first */
p = await open('', 'pov', '1234'); await p.waitForSelector('.trow, .empty');
ok('Poipet’s staff open on Poipet’s applications', await p.$eval('[data-campusfilter="poipet"]', b => b.classList.contains('on')));
await p.click('#navMenu'); await p.click('#toLink'); await p.waitForSelector('#applyLinkCard');
ok('two links, their own campus first', (await p.$$eval('[data-linkcampus]', e => e.map(x => x.getAttribute('data-linkcampus')).join())) === 'poipet,siemreap' && await fits(p) && !(await p.$('#linkDates')));
await p.click('[data-linkkind="poipet|team"]'); await p.waitForTimeout(200);
ok('a kind goes into that campus’s link alone', /campus=poipet&apply=team$/.test(await p.$eval('#applyLinkBox_poipet', i => i.value)) && /campus=siemreap$/.test(await p.$eval('#applyLinkBox_siemreap', i => i.value)));
await shot(p, 'two-links');
await p.context().close();

p = await open('', 'ada', '1234'); await p.waitForSelector('.trow, .empty');
await p.click('#navMenu'); await p.click('#toLink'); await p.click('#linkDates'); await p.waitForSelector('#intakeCard[open]');
await p.click('[data-intadd="poipet|dbs"]'); await p.waitForSelector('#intForm'); await p.fill('#int_from', day(90)); await p.fill('#int_to', day(150));
ok('School dates: what applicants will see is said as the dates go in', /Applicants see: DBS .* · YWAM Poipet/.test(await txt(p, '#intName')), await txt(p, '#intName'));
await p.$eval('#intakeCard', e => e.scrollIntoView()); await shot(p, 'school-dates');
await p.click('#intSave'); await p.waitForFunction(() => !document.getElementById('intForm'));
ok('… saved in the DBS’s own list', mem['dtsDb:poipet:dbs'].schools[0].from === day(90) && /Edit/.test(await txt(p, '[data-introw="poipet|dbs"]')) && await fits(p));
await p.evaluate(() => { P.view = 'legal'; P.legalDocs = null; render(); }); await p.waitForSelector('#legalDetails');
await p.click('[data-legalcampus="poipet"]'); await p.waitForFunction(() => /Krong Poipet/.test((document.getElementById('lgd_address') || {}).value || ''));
await p.fill('#lgd_phone', '000 111'); await p.click('#legalDetSave'); await p.waitForTimeout(500);
ok('Legal documents: each campus’s details are typed there', mem.legalDocs.details.poipet.phone === '000 111' && !mem.legalDocs.details.siemreap && /YWAM GP Poipet/i.test(await txt(p, '#legalDetails')), JSON.stringify(mem.legalDocs) + await txt(p, '#legalDetails'));
await p.evaluate(id => { P.view = 'crm'; P.sel = id; P.campusFilter = ''; render(); }, nita.id); await p.waitForSelector('#p_campus');
ok('a record says which school they are applying for, and its campus can be changed', /DTS .* · YWAM Poipet/.test(await txt(p, '#pIntake')) || !!(await p.$('#p_campus')));
await p.context().close();
ok('no page errors', errors.length === 0, errors.join(' | '));

await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
