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
ok('with no key: the words from the Berean Standard Bible, and the Bible app link', a.text.length > 20 && a.tr === 'BSB' && a.esv === false && /^https:\/\/www\.bible\.com\/bible\/3034\/[1-3A-Z]{3}\.\d+\.[\d-]+\.BSB$/.test(a.link) && /public domain/.test(a.copyright), a.text);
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
ok('… and the Bible app link is the ESV\'s', /\/bible\/59\/.*\.ESV$/.test(a.link) && /\/bible\/59\/.*\.ESV$/.test(a.chapter), a.link);
ok('the words come from the ESV, tidied', a.text === 'These are the words of ' + asked[0].q + '.' && a.esv === true && a.tr === 'ESV', a.text);
ok('the key went in the Authorization header, and the reference was asked plainly', asked.length === 1 && asked[0].auth === 'Token ESV-KEY' && asked[0].refs === 'false');
{
  const src = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8'), pick = (n) => { const i = src.indexOf('const ' + n + ' = {'); return JSON.parse(src.slice(i + 9 + n.length, src.indexOf('\n};', i) + 2).replace(/,\s*}$/, '}')); };
  const E = pick('VOTD_BSB'), K = pick('VOTD_KM');
  ok('every reading has its Khmer 2005 words: Khmer letters, no verse numbers', Object.keys(E).length === Object.keys(K).length && Object.keys(E).every((c) => /[\u1780-\u17B3]/.test(K[c] || '') && !/[0-9\u17E0-\u17E9]/.test(K[c])));
  const verses = Object.keys(K).reduce((n, c) => { const m = /:(\d+)(?:-(\d+))?$/.exec(c); return n + (m[2] ? m[2] - m[1] + 1 : 1); }, 0);
  ok('… and well under the 1,000 verses the Bible Society allows without asking', verses < 1000, String(verses));
  const k = await call('getVerseOfDay', ['ana', '1234', 'km']); ok('a Khmer reader gets the Khmer Standard Version 2005, with its notice', k.tr === 'KHSV' && /[\u1780-\u17B3]/.test(k.text) && /United Bible Societies/.test(k.copyright), JSON.stringify([k.tr, k.text]));
}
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

console.log('\n=== the NIV and the Khmer 2005 (a stand-in YouVersion) ===');
{
  const yv = []; let max = 'max-age=600', refuse = 0;
  const ys = http.createServer((q, r) => { yv.push({ url: q.url, key: q.headers['x-yvp-app-key'] }); if (refuse) { r.statusCode = refuse; if (refuse === 429) r.setHeader('Retry-After', '5'); return r.end('no'); }
    if (max) r.setHeader('Cache-Control', max); r.setHeader('Content-Type', 'application/json'); const id = (q.url.match(/bibles\/(\d+)/) || [])[1];
    if (/passages/.test(q.url)) { const p = q.url.match(/passages\/([^?]+)/)[1]; return r.end(JSON.stringify({ id: p, reference: p, content: /format=html/.test(q.url) ? '<div class="p"><h3>Heading</h3><span class="yv-v" v="1"></span><span class="yv-vlbl">1</span>First &amp; words of ' + p + ' in ' + id + '.<span class="yv-vlbl">2</span>Second.</div><div class="p"><script>x</script>Third.</div>' : 'Words of ' + p + ' in ' + id + '.' })); }
    r.end(JSON.stringify({ id: Number(id), copyright: '© for ' + id })); });
  await new Promise((r) => ys.listen(0, '127.0.0.1', r));
  process.env.GP_YOUVERSION_URL = 'http://127.0.0.1:' + ys.address().port; process.env.GP_YOUVERSION_KEY = 'YV-SECRET'; delete mem.votdText;
  let y = await call('getVerseOfDay', ['ana', '1234', 'en']);
  ok('English: the ESV is asked first, YouVersion not at all', y.tr === 'ESV' && yv.length === 0);
  { const b = (await call('getMyBoot', ['ana', '1234'])).votd; ok('… and the boot carries the kept words, marked English', b.text === y.text && b.tr === 'ESV' && b.lang === 'en' && b.yv === true); }
  delete process.env.GP_ESV_KEY; delete mem.votdText; y = await call('getVerseOfDay', ['ana', '1234', 'en']);
  ok('no ESV key: the NIV’s words, its own copyright line, its own link', /bible\/111\/.*\.NIV$/.test(y.link) && y.tr === 'NIV' && /^Words of [0-9A-Z]{3}\.\d+\.[\d-]+ in 111\.$/.test(y.text) && y.copyright === '© for 111' && y.whole === true, JSON.stringify([y.tr, y.text, y.copyright]));
  y = await call('getVerseOfDay', ['ana', '1234', 'km']); ok('Khmer: the Khmer Standard Version 2005', y.tr === 'KHSV' && / in 85\.$/.test(y.text) && y.copyright === '© for 85');
  const n = yv.length; await call('getVerseOfDay', ['bo', '1234', 'en']); ok('asked again within the answer’s max-age: not sent again', yv.length === n && yv.every((x) => x.key === 'YV-SECRET'));
  y = await call('getVerseOfDay', ['ana', '1234', 'en', true]); ok('a page that has the words is sent only the wall', y.ok && y.text === undefined && Array.isArray(y.comments) && Array.isArray(y.readers));
  y = await call('bibleText', ['ana', '1234', 'JHN 3', 'km']); ok('a whole chapter, verse numbers kept, headings and tags out', y.text.startsWith('[1] First & words of JHN.3 in 85.') && /\[2\] Second\.\n\nx?Third\./.test(y.text) && !/Heading|</.test(y.text) && y.tr === 'KHSV', y.text);
  y = await call('bibleText', ['ana', '1234', 'GEN 1-3', 'en']); ok('a reading of three chapters is asked chapter by chapter', ['GEN.1', 'GEN.2', 'GEN.3'].every((c) => y.text.includes(c)));
  ok('the words are never kept in our store, nor the key sent to a page', !/in 111|in 85/.test(JSON.stringify(mem)) && !JSON.stringify(y).includes('YV-SECRET') && !JSON.stringify(await call('getMyBoot', ['ana', '1234'])).includes('YV-SECRET'));
  { const b = (await call('getMyBoot', ['ana', '1234'])).votd; ok('the boot asks nobody: the page fetches the words once', b.text === '' && b.yv === true && b.esv === true); }
  max = ''; const n1 = yv.length; await call('bibleText', ['ana', '1234', 'RUT 1', 'en']); await call('bibleText', ['ana', '1234', 'RUT 1', 'en']); ok('an answer that allows no keeping isn’t kept', yv.length - n1 >= 2);
  refuse = 403; y = await call('bibleText', ['ana', '1234', 'RUT 2', 'en']); ok('a Bible we have no licence for: no crash, the way it was before', y.ok && y.tr !== 'NIV' && y.link === 'https://www.bible.com/bible/3034/RUT.2.BSB');
  const n2 = yv.length; await call('bibleText', ['ana', '1234', 'RUT 3', 'en']); ok('… and it isn’t asked over and over', yv.length === n2);
  refuse = 0; y = await call('bibleText', ['ana', '1234', 'RUT 3', 'km']); ok('… while the other Bible goes on', y.tr === 'KHSV');
  process.env.GP_ESV_KEY = 'ESV-KEY'; delete process.env.GP_YOUVERSION_KEY; ys.close();
}
console.log('\n=== who read today ===');
{
  await call('bibleSave', ['bo', '1234', 'start', { plan: 'chron', start: a.date.slice(0, 4) + '-01-01' }]);
  let w = await call('getVerseOfDay', ['ana', '1234', 'en']); ok('starting a plan isn’t reading', w.readers.length === 0);
  await call('bibleSave', ['bo', '1234', 'tick', { plan: 'chron', day: 5, part: 0, parts: 2, on: true }]);
  w = await call('getVerseOfDay', ['ana', '1234', 'en']); ok('ticked a reading: named to everyone, on either campus — a name and a face, never what', w.readers.length === 1 && Object.keys(w.readers[0]).sort().join() === 'mine,name,photo' && w.readers[0].mine === false && !/chron/.test(JSON.stringify(w)), JSON.stringify(w.readers));
  await call('bibleSave', ['bo', '1234', 'tick', { plan: 'chron', day: 5, part: 0, parts: 2, on: false }]);
  w = await call('getVerseOfDay', ['ana', '1234', 'en']); ok('taken back, taken off', w.readers.length === 0); delete mem.bibleRead;
}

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
