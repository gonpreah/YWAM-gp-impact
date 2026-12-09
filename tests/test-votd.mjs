/* The verse of the day (Dec 2026, Andrew), against the real api.js and a stand-in ESV API on a local port — no test calls
   Crossway. The same verse for everyone; its words only with a key, asked once a day and kept; never a key to the page;
   the wall — writing, the daily cap, reactions on the verse and on a comment (counts, never who), taking one down; who
   may (staff of both campuses, not applicants, not a wrong PIN); the boot's glance. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';

const TMP = tmpDir('votd');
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

/* the stand-in ESV API: /v3/passage/text/ with "Authorization: Token ESV-KEY" */
const asked = [];
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  res.setHeader('content-type', 'application/json');
  if (u.pathname !== '/v3/passage/text/') { res.statusCode = 404; return res.end('{}'); }
  asked.push({ q: u.searchParams.get('q'), auth: req.headers.authorization, refs: u.searchParams.get('include-passage-references') });
  if (req.headers.authorization !== 'Token ESV-KEY') { res.statusCode = 401; return res.end(JSON.stringify({ detail: 'Invalid token.' })); }
  res.end(JSON.stringify({ query: u.searchParams.get('q'), passages: ['  These are the words of\n  ' + u.searchParams.get('q') + '.\n\n'] }));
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
  withPin({ id: 'st_ad', name: 'Admin Person', username: 'admin', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  withPin({ id: 'st_app', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
  withPin({ id: 'st_off', name: 'Off Staff', username: 'off', active: false, dept: 'Community Service', ministry: 'Cafe' }),
];
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return (await res.json().catch(() => null)) || {};
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}

console.log('=== the verse, with no key ===');
let a = await call('getVerseOfDay', ['ana', '1234']);
const b0 = await call('getVerseOfDay', ['bo', '1234']);
ok('staff read today\'s verse', a.ok === true && /^\d{4}-\d\d-\d\d$/.test(a.date) && /\d+:\d/.test(a.ref), a.ref);
ok('the same verse for everyone, on both campuses', b0.ok === true && b0.ref === a.ref && b0.date === a.date);
ok('with no key: the words from the Berean Standard Bible, and the Bible app link', a.text.length > 20 && a.tr === 'BSB' && a.esv === false && /^https:\/\/www\.bible\.com\/bible\/59\/[1-3A-Z]{3}\.\d+\.[\d-]+\.ESV$/.test(a.link) && /public domain/.test(a.copyright), a.text);
const boot0 = await call('getMyBoot', ['ana', '1234']);
ok('… and the boot\'s glance carries them, so the strip shows the verse at once', boot0.votd && boot0.votd.text === a.text && boot0.votd.tr === 'BSB', JSON.stringify(boot0.votd));
ok('… nothing is kept for a text the app already has', !mem.votdText);
ok('… and the ESV was not asked', asked.length === 0);
ok('the reactions on offer', JSON.stringify(a.reacts) === JSON.stringify(['❤️', '🙏', '🙌', '🔥']));

console.log('\n=== who may ===');
ok('an applicant may not', (await call('getVerseOfDay', ['appl', '1234'])).ok === false && (await call('votdComment', ['appl', '1234', 'hi'])).ok === false);
ok('someone switched off may not', (await call('getVerseOfDay', ['off', '1234'])).ok === false);
ok('a wrong PIN may not', (await call('getVerseOfDay', ['ana', '0000'])).ok === false && (await call('votdReact', ['ana', '0000', '', '❤️'])).ok === false);

console.log('\n=== with the key ===');
process.env.GP_ESV_KEY = 'ESV-KEY';
a = await call('getVerseOfDay', ['ana', '1234']);
ok('the words come from the ESV, tidied', a.text === 'These are the words of ' + asked[0].q + '.' && a.esv === true && a.tr === 'ESV', a.text);
ok('the key went in the Authorization header, and the reference was asked plainly', asked.length === 1 && asked[0].auth === 'Token ESV-KEY' && asked[0].refs === 'false');
ok('the copyright line comes with the words', /ESV® Bible/.test(a.copyright) && /Crossway/.test(a.copyright));
await call('getVerseOfDay', ['bo', '1234']);
ok('asked once a day: the second person reads what was kept', asked.length === 1 && mem.votdText[a.date] && mem.votdText[a.date].text === a.text);
ok('no answer carries the key', !JSON.stringify(a).includes('ESV-KEY') && !JSON.stringify(await call('getMyBoot', ['ana', '1234'])).includes('ESV-KEY'));
const boot = await call('getMyBoot', ['ana', '1234']);
ok('the boot\'s glance: reference, the kept words, no comments yet', boot.votd && boot.votd.ref === a.ref && boot.votd.text === a.text && boot.votd.tr === 'ESV' && boot.votd.n === 0 && boot.votd.esv === true, JSON.stringify(boot.votd));
process.env.GP_ESV_KEY = 'WRONG';
delete mem.votdText;
a = await call('getVerseOfDay', ['ana', '1234']);
ok('a key the ESV refuses: the BSB\'s words instead, nothing kept, still the link', a.ok === true && a.tr === 'BSB' && a.text.length > 20 && !mem.votdText && !!a.link);
process.env.GP_ESV_KEY = 'ESV-KEY';

console.log('\n=== the wall ===');
a = await call('votdComment', ['ana', '1234', '  So encouraged by this today!  ']);
ok('writing an encouragement', a.ok === true && a.comments.length === 1 && a.comments[0].text === 'So encouraged by this today!' && a.comments[0].mine === true && a.comments[0].name === 'Ana Lee' && a.comments[0].campus === 'siemreap');
let b = await call('getVerseOfDay', ['bo', '1234']);
ok('the other campus sees it, not as theirs', b.comments.length === 1 && b.comments[0].mine === false);
ok('an empty one is refused', (await call('votdComment', ['ana', '1234', '   '])).err === 'empty');
const long = await call('votdComment', ['bo', '1234', 'x'.repeat(500)]);
ok('a long one is cut at 280', long.ok === true && long.comments.find((c) => c.mine).text.length === 280);
for (let i = 0; i < 4; i++) await call('votdComment', ['ana', '1234', 'more ' + i]);
ok('five a person a day, then too_many', (await call('votdComment', ['ana', '1234', 'one too many'])).err === 'too_many');
b = await call('getVerseOfDay', ['bo', '1234']);
ok('newest first', b.comments[0].text === 'more 3' && b.comments.length === 6);
ok('no staff ids leave the server', !/st_a|st_b/.test(JSON.stringify(b.comments)));

console.log('\n=== reactions ===');
const cid = b.comments.find((c) => c.text === 'So encouraged by this today!').id;
b = await call('votdReact', ['bo', '1234', cid, '🙏']);
let c = b.comments.find((x) => x.id === cid);
ok('a reaction on a comment', c.react.counts['🙏'] === 1 && c.react.mine.indexOf('🙏') > -1);
a = await call('votdReact', ['ana', '1234', cid, '🙏']);
c = a.comments.find((x) => x.id === cid);
ok('two people: a count of two, and each sees only whether they did', c.react.counts['🙏'] === 2 && c.react.mine.join() === '🙏');
a = await call('votdReact', ['ana', '1234', cid, '🙏']);
c = a.comments.find((x) => x.id === cid);
ok('tapping again takes it off', c.react.counts['🙏'] === 1 && c.react.mine.length === 0);
a = await call('votdReact', ['ana', '1234', '', '❤️']);
ok('a reaction on the verse itself', a.react.counts['❤️'] === 1 && a.react.mine.join() === '❤️');
ok('an unknown reaction is refused', (await call('votdReact', ['ana', '1234', '', '💩'])).err === 'bad_react');
ok('a comment that isn\'t there', (await call('votdReact', ['ana', '1234', 'vc_nope', '❤️'])).err === 'not_found');
ok('who reacted is never sent', !/st_a|st_b/.test(JSON.stringify(a)));

console.log('\n=== taking one down ===');
const bos = (await call('getVerseOfDay', ['bo', '1234'])).comments.find((x) => x.mine);
ok('someone else\'s cannot be taken down', (await call('votdDelete', ['ana', '1234', bos.id])).err === 'not_found');
a = await call('votdDelete', ['bo', '1234', bos.id]);
ok('your own can', a.ok === true && !a.comments.some((x) => x.id === bos.id));
const any = a.comments[0];
a = await call('votdDelete', ['admin', '1234', any.id]);
ok('an admin can take any down', a.ok === true && !a.comments.some((x) => x.id === any.id));

console.log('\n=== the days ===');
mem.votdWall.days['2020-01-01'] = { react: {}, comments: [{ id: 'old', staffId: 'st_a', text: 'old', at: '2020-01-01T00:00:00Z', react: {} }] };
await call('votdComment', ['bo', '1234', 'today']);
ok('days older than ten are dropped on the next write', !mem.votdWall.days['2020-01-01']);
ok('the boot counts today\'s comments', (await call('getMyBoot', ['bo', '1234'])).votd.n === (await call('getVerseOfDay', ['bo', '1234'])).comments.length);

console.log('\n=== every verse has its words ===');
{
  const src = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
  const list = eval(/const VOTD_LIST = (\([\s\S]*?\)\.split\('\|'\));/.exec(src)[1]);
  const bsb = JSON.parse('{' + /const VOTD_BSB = \{([\s\S]*?)\n\};/.exec(src)[1] + '}');
  const missing = list.filter((c) => !bsb[c] || bsb[c].length < 15);
  ok('each of the ' + list.length + ' verses has the BSB\'s words', missing.length === 0 && Object.keys(bsb).length === list.length, missing.join(', '));
  ok('… with no psalm heading left in', !Object.values(bsb).some((t) => /^(A Psalm|Of David|For the choirmaster|A song of ascents)/.test(t)));
}

srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
