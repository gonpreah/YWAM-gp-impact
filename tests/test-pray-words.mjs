/* The intercession words board (api.js "Words from the Lord", public/pray.html, teams/93-praywords.js): the team makes a board with its
   topic, anyone with the QR writes what they received, the big screen reads them live; the team hides, takes away and closes. Who may,
   what is cleaned, the limit from one address, the robots' box, and that nothing of the team leaks to the public. Every name is made up. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs'; import crypto from 'node:crypto';
const TMP = tmpDir('praywords');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
delete process.env.ANTHROPIC_API_KEY;
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', username: o.id, dept: 'Youth Education', ministry: 'Intercession', pinSalt: o.id, pinHash: H('1234', o.id) }, o);
mem.staff = [mk({ id: 'ina', name: 'Ina Prayer' }), mk({ id: 'lea', name: 'Lea Lead', dept: 'Campus Leadership', ministry: 'Campus Director' }), mk({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe' }),
  mk({ id: 'poi', name: 'Poi Pet', campus: 'poipet' }), mk({ id: 'app', name: 'App Licant', kind: 'applicant', applicant: { type: 'student' } })];
const call = async (fn, args, ip) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map([['x-nf-client-connection-ip', ip || '10.0.0.1']]) }, {})).text());
const team = (u, op, x) => call('icpWords', [u, '1234', op, x]), play = (tok, op, x, ip) => call('icpWordPlay', [tok, op, x], ip);
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };

/* who */
for (const u of ['cal', 'app']) { const r = await team(u, 'make', { en: 'x' }); ok(u + ' can’t make a board', !r.ok && !Object.keys(mem).some((k) => k.startsWith('icpWord'))); }
ok('a wrong PIN nothing', (await call('icpWords', ['ina', '9', 'list', {}])).ok === false);
let r = await team('ina', 'list', {}); ok('the team reads an empty list, writing nothing', r.ok && r.list.length === 0 && !r.board && !mem['icpWords:siemreap']);
ok('a board needs a topic', (await team('ina', 'make', { en: '  ', km: '' })).err === 'no_topic');
r = await team('ina', 'make', { en: 'What is the Lord saying for 2027?', km: 'តើព្រះអម្ចាស់មានបន្ទូលអ្វីសម្រាប់ឆ្នាំ ២០២៧?', date: '2026-12-30' });
const B = r.board, TOK = B && B.token;
ok('made: the topic in both languages, the day, open, a link with its secret', r.ok && B.topic.en && B.topic.km && B.date === '2026-12-30' && B.open && /^[a-z0-9]{6,20}\.[a-f0-9]{24}$/.test(TOK) && r.list.length === 1, B);
ok('Campus Leadership may run one too (the staff off-site)', (await team('lea', 'list', {})).board.id === B.id);
ok('the other campus can’t see or touch it', !(await team('poi', 'list', {})).board && (await team('poi', 'get', { id: B.id })).err === 'not_found');

/* the public side */
ok('a wrong secret finds nothing', (await play(B.id + '.' + 'a'.repeat(24), 'info')).err === 'not_found' && (await play('junk', 'info')).err === 'not_found' && (await play('', 'add', { text: 'hi' })).err === 'not_found');
r = await play(TOK, 'info'); ok('anyone with the link reads the topic, and no secret or team detail', r.ok && r.board.topic.km && !JSON.stringify(r).includes(B.token.split('.')[1]) && r.board.token === undefined && r.board.byName === undefined, r);
ok('nothing to send is refused', (await play(TOK, 'add', { text: ' ' })).err === 'empty');
r = await play(TOK, 'add', { text: 'I saw a river\nflowing from Poipet to Siem Reap\u0007', name: 'Sok' }); ok('a word comes in, cleaned, with a name', r.ok && r.board.entries.length === 1 && r.board.entries[0].text === 'I saw a river\nflowing from Poipet to Siem Reap' && r.board.entries[0].name === 'Sok' && !!r.mine, r.board);
r = await play(TOK, 'add', { text: 'ផ្លូវថ្មី' }); ok('Khmer too, and a name isn’t needed', r.ok && r.board.entries.some((e) => e.text === 'ផ្លូវថ្មី' && e.name === ''));
r = await play(TOK, 'add', { text: 'W'.repeat(900), name: 'N'.repeat(90) }); ok('cut to size', r.board.entries.some((e) => e.text.length === 600 && e.name.length === 40));
r = await play(TOK, 'add', { text: 'buy pills', website: 'http://spam' }); ok('the robots’ box: answered politely, kept nowhere', r.ok && !r.board.entries.some((e) => /pills/.test(e.text)));
for (let i = 0; i < 9; i++) await play(TOK, 'add', { text: 'more ' + i });
r = await play(TOK, 'add', { text: 'one too many' }); ok('twelve an hour from one address', r.err === 'too_many', r);
r = await play(TOK, 'add', { text: 'from another phone' }, '10.0.0.2'); ok('… another address still can', r.ok);
ok('the address itself is never kept', !JSON.stringify(mem['icpWord:' + B.id]).includes('10.0.0.'));

/* the big screen's GET, kept by the edge */
const res = await api.default({ method: 'GET', url: 'https://x.test/.netlify/functions/api?icw=' + TOK, headers: new Map() }, {});
const gb = JSON.parse(await res.text());
ok('GET api?icw= answers the words, for the edge to keep 2 s', res.status === 200 && gb.ok && gb.board.n === 13 && /s-maxage=2/.test(res.headers.get('Netlify-CDN-Cache-Control')), gb.board && gb.board.n);
const res2 = await api.default({ method: 'GET', url: 'https://x.test/.netlify/functions/api?icw=nope.' + 'b'.repeat(24), headers: new Map() }, {});
ok('… and nothing for a link that isn’t one', JSON.parse(await res2.text()).ok === false);

/* the team keeps it tidy */
const sok = mem['icpWord:' + B.id].entries[0].id;
r = await team('ina', 'hide', { id: B.id, entryId: sok, hidden: true }); ok('hidden: the team still sees it, marked', r.board.entries.find((e) => e.id === sok).hidden === true);
r = await play(TOK, 'info'); ok('… the screen doesn’t', !r.board.entries.some((e) => e.id === sok) && r.board.n === 12);
r = await team('ina', 'hide', { id: B.id, entryId: sok, hidden: false }); ok('shown again', (await play(TOK, 'info')).board.n === 13);
r = await team('ina', 'del', { id: B.id, entryId: sok }); ok('taken away for good', !mem['icpWord:' + B.id].entries.some((e) => e.id === sok));
ok('a word that isn’t there', (await team('ina', 'del', { id: B.id, entryId: 'nope' })).err === 'not_found');
r = await team('ina', 'save', { id: B.id, en: 'Our campuses in 2027', km: '' }); ok('the topic changed, the list follows', r.board.topic.en === 'Our campuses in 2027' && r.board.topic.km === '' && r.list[0].topic.en === 'Our campuses in 2027');
ok('… never to nothing', (await team('ina', 'save', { id: B.id, en: '', km: '' })).err === 'no_topic');
r = await team('ina', 'save', { id: B.id, open: false }); ok('closed', r.board.open === false && (await play(TOK, 'add', { text: 'late' }, '10.0.0.9')).err === 'closed');
ok('… the screen still reads every word', (await play(TOK, 'info')).board.n === 12);
ok('an op that isn’t one', (await team('ina', 'constructor', { id: B.id })).err === 'bad_op' && (await play(TOK, 'constructor')).err === 'bad_op');
const r2 = await team('ina', 'make', { km: 'ឆ្នាំ ២០២៨' }); ok('a second board goes first in the list', r2.list.length === 2 && r2.list[0].id === r2.board.id);
r = await team('ina', 'remove', { id: B.id }); ok('removed: gone from the list and the store', r.list.length === 1 && !mem['icpWord:' + B.id] && (await play(TOK, 'info')).err === 'not_found');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
