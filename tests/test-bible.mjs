/* The Bible's reading plans (Dec 2026, Andrew), against the real api.js and a stand-in ESV API on a local port.
   The plan file: every chapter of the Bible once in the year plan, every part a real reference, and the server's own list
   of plans the same as the file's. The server: start and stop a plan, tick a part and a whole day, own-pace chapters, the
   day's log; only your own reading, never anyone else's; the words from the ESV, kept within the verses Crossway allows;
   who may (staff, not applicants, not a wrong PIN); the boot's glance. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import vm from 'node:vm';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}

console.log('=== the plan file ===');
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(REPO + '/public/bible-plans.js', 'utf8'), ctx);
const B = ctx.GP_BIBLE, CH = {}; B.books.forEach((b) => { CH[b[0]] = b[3]; });
ok('66 books, 1,189 chapters', B.books.length === 66 && Object.values(CH).reduce((a, b) => a + b, 0) === 1189);
const year = B.plans.find((p) => p.id === 'chron');
const seen = {};
let bad = [];
const parse = (p) => /^([1-3A-Z]{3}) (\d+)(?:-(\d+)|:(\d+)(?:-(\d+))?)?$/.exec(p);
year.read.forEach((day) => day.forEach((p) => { const m = parse(p); if (!m || !CH[m[1]]) { bad.push(p); return; }
  for (let c = +m[2]; c <= +(m[3] || m[2]); c++) { const k = m[1] + ' ' + c; seen[k] = (seen[k] || 0) + 1; } }));
ok('the year plan: 365 days, every chapter exactly once', year.read.length === 365 && year.days === 365 && Object.keys(seen).length === 1189 && Object.values(seen).every((n) => n === 1) && !bad.length, bad.join());
ok('… about three chapters a day, never more than six parts', year.read.every((d) => d.length >= 1 && d.length <= 6));
ok('… in the order things happened: Job comes before Genesis 12, James and Galatians inside Acts', (() => { const flat = year.read.flat(); const i = (s) => flat.findIndex((p) => p.startsWith(s)); return i('JOB 1') < i('GEN 12') && i('ACT 13') < i('JAS') && i('JAS') < i('ACT 15') && i('GAL') < i('ACT 17'); })());
ok('… it is The Bible Recap’s day-by-day order (the days our staff read on)', year.read[0].join() === 'GEN 1-3' && year.read[3].join() === 'JOB 1-5' && year.read[59].join() === 'NUM 14-15,PSA 90' && year.read[104].join() === 'PSA 7,PSA 27,PSA 31,PSA 34,PSA 52' &&
  year.read[149].join() === 'PSA 119' && year.read[273].join() === 'LUK 1,JHN 1' && year.read[341].join() === 'ROM 4-7' && year.read[364].join() === 'REV 19-22');
const themes = B.plans.filter((p) => p.kind === 'theme');
ok('the five themed plans Andrew asked for', themes.map((p) => p.id).join() === 'prayer,unity,humility,gratitude,identity');
ok('… each day a real passage, a thought, and Khmer for the name, the about and each thought', themes.every((p) => p.read.length === p.days && p.notes.length === p.days &&
  p.read.every((d) => d.every((x) => { const m = parse(x); return m && CH[m[1]] && +m[2] <= CH[m[1]]; })) && p.km && p.aboutKm && p.notes.every((n) => n[0] && /[ក-៿]/.test(n[1]))));
const apiSrc = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
const serverPlans = eval('(' + apiSrc.match(/const BIBLE_PLANS = (\{[^}]+\});/)[1] + ')');
ok('the server knows the same plans and lengths as the file', JSON.stringify(serverPlans) === JSON.stringify(Object.fromEntries(B.plans.map((p) => [p.id, p.days]))), JSON.stringify(serverPlans));
const serverCh = {}; apiSrc.match(/'(GEN 50 [^']+)'/)[1].split(' ').forEach((w, i, a) => { if (i % 2 === 0) serverCh[w] = +a[i + 1]; });
ok('… and the same chapters in each book', JSON.stringify(serverCh) === JSON.stringify(CH));
const built = fs.readFileSync(REPO + '/public/bible-plans.js', 'utf8');
{ const out = tmpDir('bible-build') + '/plans.js';
  const { execFileSync } = await import('node:child_process');
  execFileSync('python3', [REPO + '/scripts/build-bible-plans.py', REPO + '/scripts/bible/themes.json', out]);
  ok('the file is what scripts/build-bible-plans.py makes', fs.readFileSync(out, 'utf8') === built); }

const TMP = tmpDir('bible');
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

const asked = [];
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  res.setHeader('content-type', 'application/json');
  asked.push({ q: u.searchParams.get('q'), auth: req.headers.authorization, nums: u.searchParams.get('include-verse-numbers') });
  if (req.headers.authorization !== 'Token ESV-KEY') { res.statusCode = 401; return res.end('{}'); }
  const q = u.searchParams.get('q');
  const n = /Psalm 119/.test(q) ? 176 : 5;   // a long one, to fill the cache
  res.end(JSON.stringify({ passages: ['[1] In the beginning of ' + q + '.\n\n' + Array.from({ length: n - 1 }, (_, i) => '[' + (i + 2) + '] More words.').join(' ') + '\n\n'] }));
});
await new Promise((r) => srv.listen(0, r));
process.env.GP_ESV_URL = 'http://127.0.0.1:' + srv.address().port;
delete process.env.GP_ESV_KEY;

const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ active: true, campus: 'siemreap', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  withPin({ id: 'st_a', name: 'Ana Lee', username: 'ana', dept: 'Community Service', ministry: 'Cafe' }),
  withPin({ id: 'st_b', name: 'Bo Sok', username: 'bo', campus: 'poipet', dept: 'Youth Education', ministry: 'YDC' }),
  withPin({ id: 'st_app', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
];
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return (await res.json().catch(() => null)) || {};
}
const today = (await call('getBible', ['ana', '1234'])).today;
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

console.log('\n=== who may ===');
ok('staff read their own reading (nothing yet)', (await call('getBible', ['ana', '1234'])).ok === true);
ok('an applicant may not', (await call('getBible', ['appl', '1234'])).ok === false && (await call('bibleSave', ['appl', '1234', 'start', { plan: 'chron', start: today }])).ok === false);
ok('a wrong PIN may not', (await call('getBible', ['ana', '0000'])).ok === false && (await call('bibleText', ['ana', '0000', 'GEN 1'])).ok === false);
ok('the boot has no reading until there is some', (await call('getMyBoot', ['ana', '1234'])).bible === null);

console.log('\n=== plans ===');
let a = await call('bibleSave', ['ana', '1234', 'start', { plan: 'chron', start: addDays(today, -2) }]);
ok('starting the year plan two days ago', a.ok === true && a.me.plans.chron.start === addDays(today, -2));
ok('an unknown plan, a bad date and a start far ahead are refused', (await call('bibleSave', ['ana', '1234', 'start', { plan: 'nope', start: today }])).err === 'bad_plan' &&
  (await call('bibleSave', ['ana', '1234', 'start', { plan: 'unity', start: '2026-13-40' }])).err === 'bad_date' &&
  (await call('bibleSave', ['ana', '1234', 'start', { plan: 'unity', start: addDays(today, 90) }])).err === 'bad_date' &&
  (await call('bibleSave', ['ana', '1234', 'start', { plan: 'unity', start: today + 'x' }])).err === 'bad_date');
a = await call('bibleSave', ['ana', '1234', 'tick', { plan: 'chron', day: 1, part: 0, parts: 2, on: true }]);
ok('a part of a day', JSON.stringify(a.me.plans.chron.done['1']) === '[0]' && a.me.log[today] === 1);
a = await call('bibleSave', ['ana', '1234', 'tick', { plan: 'chron', day: 1, part: 1, parts: 2, on: true }]);
ok('… both parts: the day is done', a.me.plans.chron.done['1'] === 1 && a.me.log[today] === 2);
a = await call('bibleSave', ['ana', '1234', 'tick', { plan: 'chron', day: 1, part: 0, parts: 2, on: false }]);
ok('… untick one: back to the other part only, and an untick is not counted as reading', JSON.stringify(a.me.plans.chron.done['1']) === '[1]' && a.me.log[today] === 2);
a = await call('bibleSave', ['ana', '1234', 'tick', { plan: 'chron', day: 3, part: -1, parts: 3, on: true }]);
ok('the whole day at once', a.me.plans.chron.done['3'] === 1);
ok('a day past the plan, a part past the day and a plan not started are refused',
  (await call('bibleSave', ['ana', '1234', 'tick', { plan: 'chron', day: 366, part: 0, parts: 1 }])).err === 'bad_day' &&
  (await call('bibleSave', ['ana', '1234', 'tick', { plan: 'chron', day: 2, part: 4, parts: 3 }])).err === 'bad_part' &&
  (await call('bibleSave', ['ana', '1234', 'tick', { plan: 'unity', day: 1, part: 0, parts: 1 }])).err === 'not_started');
await call('bibleSave', ['ana', '1234', 'start', { plan: 'unity', start: today }]);
a = await call('bibleSave', ['ana', '1234', 'start', { plan: 'chron', start: today }]);
ok('starting again keeps what was read', a.me.plans.chron.done['3'] === 1 && a.me.plans.chron.start === today);
a = await call('bibleSave', ['ana', '1234', 'stop', { plan: 'unity' }]);
ok('stopping a plan', !a.me.plans.unity && !!a.me.plans.chron);

console.log('\n=== own pace ===');
a = await call('bibleSave', ['ana', '1234', 'own', { book: 'MRK', ch: 2, on: true }]);
a = await call('bibleSave', ['ana', '1234', 'own', { book: 'MRK', ch: 1, on: true }]);
ok('chapters ticked, kept in order', JSON.stringify(a.me.own.MRK) === '[1,2]');
a = await call('bibleSave', ['ana', '1234', 'own', { book: 'MRK', ch: 2, on: false }]);
ok('… and unticked', JSON.stringify(a.me.own.MRK) === '[1]');
ok('a chapter that isn\'t there is refused', (await call('bibleSave', ['ana', '1234', 'own', { book: 'MRK', ch: 17 }])).err === 'bad_chapter' && (await call('bibleSave', ['ana', '1234', 'own', { book: 'XYZ', ch: 1 }])).err === 'bad_chapter');
ok('an unknown thing to do is refused', (await call('bibleSave', ['ana', '1234', 'wipe', {}])).err === 'bad_op');

console.log('\n=== only your own ===');
const b = await call('getBible', ['bo', '1234']);
ok('someone else sees none of it', JSON.stringify(b.me) === JSON.stringify({ plans: {}, own: {}, log: {} }));
const boot = await call('getMyBoot', ['ana', '1234']);
ok('the boot carries your own', boot.bible && boot.bible.plans.chron && JSON.stringify(boot.bible.own.MRK) === '[1]');
ok('… and nobody else\'s boot has it', !JSON.stringify(await call('getMyBoot', ['bo', '1234'])).includes('MRK'));

console.log('\n=== the words ===');
let w = await call('bibleText', ['ana', '1234', 'GEN 1-3']);
ok('with no key: the reference and the Bible app link, no words', w.ok && w.text === '' && w.ref === 'Genesis 1-3' && w.link === 'https://www.bible.com/bible/59/GEN.1.ESV' && asked.length === 0);
ok('a part that isn\'t one is refused', (await call('bibleText', ['ana', '1234', 'GEN 51'])).err === 'bad_part' && (await call('bibleText', ['ana', '1234', '<script>'])).err === 'bad_part' && (await call('bibleText', ['ana', '1234', 'MAT 6:9-2'])).err === 'bad_part');
process.env.GP_ESV_KEY = 'ESV-KEY';
w = await call('bibleText', ['ana', '1234', 'MAT 6:1-18']);
ok('with the key: the ESV\'s words, verse numbers kept, the copyright line', /^\[1\] In the beginning of Matthew 6:1-18\./.test(w.text) && /Crossway/.test(w.copyright) && asked[0].nums === 'true' && w.link.endsWith('MAT.6.1-18.ESV'));
await call('bibleText', ['bo', '1234', 'MAT 6:1-18']);
ok('asked once: the second reader gets the kept words', asked.length === 1);
ok('a one-chapter book reads by its name', (await call('bibleText', ['ana', '1234', 'JUD 1'])).ref === 'Jude');
await call('bibleText', ['ana', '1234', 'PSA 119']); await call('bibleText', ['ana', '1234', 'PSA 119']);
await call('bibleText', ['ana', '1234', 'PSA 119-119']);
const kept = (mem.bibleText.items || []).reduce((n, it) => n + it.verses, 0);
ok('never more than 450 verses kept, as Crossway asks', kept <= 450, kept);
ok('no answer carries the key', !JSON.stringify(w).includes('ESV-KEY'));

srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
