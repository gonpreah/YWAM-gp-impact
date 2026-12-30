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
const DEV = 'a1'.repeat(8);   // this phone's own id, as pray.html sends it
const team = (u, op, x) => call('icpWords', [u, '1234', op, x]), play = (tok, op, x, ip) => call('icpWordPlay', [tok, op, op === 'add' && x && x.dev === undefined ? Object.assign({ dev: DEV }, x) : x], ip);
/* a board's words are kept in eight parts beside its own record: read them as one */
const parts = (id) => Object.keys(mem).filter((k) => k === 'icpWord:' + id || k.startsWith('icpWord:' + id + ':s')).map((k) => mem[k]);
const words = (id) => parts(id).flatMap((p) => p.entries || []).sort((a, b) => String(a.at).localeCompare(String(b.at)));
const ipsOf = (id) => { const o = {}; parts(id).forEach((p) => Object.keys(p.ips || {}).forEach((k) => { o[k] = (o[k] || []).concat(p.ips[k]); })); return o; };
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
r = await play(TOK, 'add', { text: 'one too many' }); ok('twelve an hour from one phone', r.err === 'too_many', r);
r = await play(TOK, 'add', { text: 'from another phone', dev: 'b2'.repeat(8) }); ok('… another phone on the same Wi-Fi (the same address) still can: a room shares one address', r.ok);
ok('the address itself is never kept', !JSON.stringify(parts(B.id)).includes('10.0.0.'));

/* the big screen's GET, kept by the edge */
const res = await api.default({ method: 'GET', url: 'https://x.test/.netlify/functions/api?icw=' + TOK, headers: new Map() }, {});
const gb = JSON.parse(await res.text());
ok('GET api?icw= answers the words, for the edge to keep 2 s', res.status === 200 && gb.ok && gb.board.n === 13 && /s-maxage=2/.test(res.headers.get('Netlify-CDN-Cache-Control')), gb.board && gb.board.n);
const res2 = await api.default({ method: 'GET', url: 'https://x.test/.netlify/functions/api?icw=nope.' + 'b'.repeat(24), headers: new Map() }, {});
ok('… and nothing for a link that isn’t one', JSON.parse(await res2.text()).ok === false);

/* the team keeps it tidy */
const sok = words(B.id).find((e) => e.name === 'Sok').id;
ok('the words are kept in parts beside the board, a phone’s all in one', !(mem['icpWord:' + B.id].entries || []).length && words(B.id).length === 13 && parts(B.id).filter((p) => (p.entries || []).length >= 12).length === 1, parts(B.id).map((p) => (p.entries || []).length));
r = await team('ina', 'hide', { id: B.id, entryId: sok, hidden: true }); ok('hidden: the team still sees it, marked', r.board.entries.find((e) => e.id === sok).hidden === true);
r = await play(TOK, 'info'); ok('… the screen doesn’t', !r.board.entries.some((e) => e.id === sok) && r.board.n === 12);
r = await team('ina', 'hide', { id: B.id, entryId: sok, hidden: false }); ok('shown again', (await play(TOK, 'info')).board.n === 13);
r = await team('ina', 'del', { id: B.id, entryId: sok }); ok('taken away for good', !words(B.id).some((e) => e.id === sok));
ok('a word that isn’t there', (await team('ina', 'del', { id: B.id, entryId: 'nope' })).err === 'not_found');
r = await team('ina', 'save', { id: B.id, en: 'Our campuses in 2027', km: '' }); ok('the topic changed, the list follows', r.board.topic.en === 'Our campuses in 2027' && r.board.topic.km === '' && r.list[0].topic.en === 'Our campuses in 2027');
ok('… never to nothing', (await team('ina', 'save', { id: B.id, en: '', km: '' })).err === 'no_topic');
r = await team('ina', 'save', { id: B.id, open: false }); ok('closed', r.board.open === false && (await play(TOK, 'add', { text: 'late' }, '10.0.0.9')).err === 'closed');
ok('… the screen still reads every word', (await play(TOK, 'info')).board.n === 12);
ok('an op that isn’t one', (await team('ina', 'constructor', { id: B.id })).err === 'bad_op' && (await play(TOK, 'constructor')).err === 'bad_op');
/* a room's own limit (a robot changing its id each time), and the other language filled in afterwards, several words a call */
{
  const { fakeAnthropic } = await import('./voice-fixtures.mjs'); const G = fakeAnthropic(TMP);
  const rb = (await team('ina', 'make', { en: 'Room', date: '2026-12-30' })).board, RT = rb.token, K = 'icpWord:' + rb.id;
  process.env.ANTHROPIC_API_KEY = 'test-key'; process.env.URL = 'https://x.test';
  const kicks = []; const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => { kicks.push({ u: String(u), b: JSON.parse(o.body) }); return { ok: true, status: 202 }; };
  r = await play(RT, 'add', { text: 'God is opening a new door', dev: 'c3'.repeat(8) });
  ok('a word is saved at once, its other language still to come', r.ok && r.board.entries[0].tr === '' && G.calls.length === 0);
  ok('… and the background is asked to translate that board, with no sign-in', kicks.length === 1 && /voice-background$/.test(kicks[0].u) && kicks[0].b.kind === 'icw' && kicks[0].b.id === rb.id && Object.keys(kicks[0].b).length === 2);
  await play(RT, 'add', { text: 'ព្រះនឹងនាំមនុស្សថ្មី', dev: 'd4'.repeat(8) }); await play(RT, 'add', { text: 'Be strong', dev: 'e5'.repeat(8) });
  G.reply = (req) => ({ items: JSON.parse(req.messages[0].content).items.map((x) => ({ id: x.id, tr: 'TR:' + x.text })) });
  const run = await api.runIcwTranslate(rb.id);
  ok('one call translates every waiting word', run.ok && run.did === 3 && G.calls.length === 1 && words(rb.id).length === 3 && words(rb.id).every((e) => e.tr === 'TR:' + e.text), { run, calls: G.calls.length });
  ok('… the screen reads them, and no lease is left behind', (await play(RT, 'info')).board.entries.every((e) => /^TR:/.test(e.tr)) && !mem['icwTr:' + rb.id]);
  ok('nothing waiting: nothing asked', (await api.runIcwTranslate(rb.id)).did === 0 && G.calls.length === 1);
  await play(RT, 'add', { text: 'A word Claude can’t do', dev: 'f6'.repeat(8) });
  G.reply = () => ({ items: [] });
  await api.runIcwTranslate(rb.id); const calls = G.calls.length; await api.runIcwTranslate(rb.id);
  ok('a word that can’t be translated is tried twice, then left as written', calls === 3 && G.calls.length === 3 && words(rb.id).find((e) => /can’t do/.test(e.text)).tr === '' && words(rb.id).find((e) => /can’t do/.test(e.text)).trN === 2, { calls, now: G.calls.length });
  await play(RT, 'add', { text: 'José saw light', dev: 'a7'.repeat(8) }); let nth = 0;
  G.reply = (req) => ({ items: JSON.parse(req.messages[0].content).items.map((x) => ({ id: x.id, tr: nth++ ? 'José ឃើញពន្លឺ' : 'José ឃើញNgoàiពន្លឺ' })) });
  await api.runIcwTranslate(rb.id); ok('a stray foreign letter in a translation is asked again; a name’s own accent isn’t stray', words(rb.id).find((e) => /José/.test(e.text)).tr === 'José ឃើញពន្លឺ', words(rb.id).find((e) => /José/.test(e.text)));
  ok('… and the tries counter never goes out', !JSON.stringify(await play(RT, 'info')).includes('trN'));
  ok('a board id that isn’t one', (await api.runIcwTranslate('../x')).ok === false);
  /* a Send asked again (the page does it by itself on "busy") never writes the word twice */
  const n0 = words(rb.id).length;
  r = await play(RT, 'add', { text: 'Sent once', rid: 'ab12cd34ef', dev: 'c3'.repeat(8) }); const r3 = await play(RT, 'add', { text: 'Sent once', rid: 'ab12cd34ef', dev: 'c3'.repeat(8) });
  ok('the same one-time id twice is one word, answered as saved both times', r.ok && r3.ok && r3.again === true && r3.mine === r.mine && words(rb.id).length === n0 + 1 && words(rb.id).some((e) => e.id === 'eab12cd34ef'), { n: words(rb.id).length - n0, r3 });
  /* the room: every phone on one address together */
  const roomKey = Object.keys(ipsOf(rb.id)).find((k) => k[0] === 'r');
  ok('each phone has its own count, and the room one', Object.keys(ipsOf(rb.id)).length === 6 && ipsOf(rb.id)[roomKey].length === 6, ipsOf(rb.id));
  parts(rb.id).find((p) => p.ips && p.ips[roomKey]).ips[roomKey] = Array.from({ length: 600 }, () => Date.now());
  ok('a robot changing its id is stopped by the room’s limit', (await play(RT, 'add', { text: 'again', dev: '0'.repeat(16) })).err === 'too_many');
  ok('… another address isn’t', (await play(RT, 'add', { text: 'from mobile data', dev: '1'.repeat(16) }, '10.0.0.77')).ok);
  r = await play(RT, 'add', { text: 'an older page, no id', dev: '' }, '10.0.0.88'); ok('a page that sends no id still works (the room’s limit alone)', r.ok && Object.keys(ipsOf(rb.id)).filter((k) => k[0] !== 'r').length === 6);
  delete process.env.ANTHROPIC_API_KEY; delete process.env.URL; globalThis.fetch = realFetch;
  await team('ina', 'remove', { id: rb.id });
  ok('removing a board takes its parts with it', !parts(rb.id).length);
  /* a board made before the parts keeps the words in its own record: read, hidden, taken away and translated like the rest */
  const ob = (await team('ina', 'make', { en: 'Older board', date: '2026-12-30' })).board, OK2 = 'icpWord:' + ob.id;
  mem[OK2].entries = [{ id: 'eold0000001', text: 'A word from before', name: '', tr: '', at: '2026-12-01T00:00:00.000Z' }];
  r = await play(ob.token, 'add', { text: 'A new word' });
  ok('old and new words read as one, oldest first', r.ok && r.board.entries.length === 2 && r.board.entries[0].id === 'eold0000001' && mem[OK2].entries.length === 1, r.board.entries);
  r = await team('ina', 'hide', { id: ob.id, entryId: 'eold0000001', hidden: true }); ok('… the old one can be hidden', r.ok && mem[OK2].entries[0].hidden === true && r.board.entries.length === 2);
  r = await team('ina', 'del', { id: ob.id, entryId: 'eold0000001' }); ok('… and taken away', r.ok && !mem[OK2].entries.length && r.board.entries.length === 1);
  await team('ina', 'remove', { id: ob.id });
}
/* what the words say together: asked for by the team, every word in one theme, hidden ones never sent */
{
  const { fakeAnthropic } = await import('./voice-fixtures.mjs'); const G = fakeAnthropic(TMP); G.calls.length = 0;
  const sb = (await team('ina', 'make', { en: 'Next year', date: '2026-12-30' })).board, ST = sb.token, K = 'icpWord:' + sb.id;
  ok('no key: the summary isn’t offered', sb.canSum === false && (await team('ina', 'sum', { id: sb.id })).err === 'not_set_up');
  process.env.ANTHROPIC_API_KEY = 'test-key';
  ok('no words: nothing to sum up', (await team('ina', 'sum', { id: sb.id })).err === 'no_words' && !G.calls.length);
  const W = {}; let i = 0;
  for (const text of ['Be strong', 'A new river', 'New songs', 'A word to hide', 'Walk together']) { const a = await play(ST, 'add', { text, dev: String(++i).repeat(16) }); W[text] = a.mine; await new Promise((z) => setTimeout(z, 5)); }
  await team('ina', 'hide', { id: sb.id, entryId: W['A word to hide'], hidden: true });
  ok('nobody asked: the background writes nothing', (await api.runIcwSummary(sb.id)).ok === false && !G.calls.length);
  ok('someone outside the team can’t ask', (await team('cal', 'sum', { id: sb.id })).err === 'not_authorized' && (await play(ST, 'sum')).err === 'bad_op');
  const two = (en, km) => ({ en, km: km || 'ខ្មែរ' });
  G.reply = () => ({ title: two('God is doing a new thing'), text: two('Several shared about newness.'), themes: [{ name: two('Courage'), say: two('Be strong.'), words: [1, 99] }, { name: two('New things'), say: two('Newness.'), words: [2, 3, 1] }] });
  r = await team('ina', 'sum', { id: sb.id });
  const sent = JSON.parse(G.calls[0].messages[0].content);
  ok('one call, with the words on the screen only and no ids', G.calls.length === 1 && sent.words.length === 4 && !JSON.stringify(sent).includes('hide') && !JSON.stringify(sent).includes(W['Be strong']));
  ok('the thread, and the themes largest first', r.ok && r.board.sum.title.en === 'God is doing a new thing' && r.board.sum.themes[0].name.en === 'New things' && r.board.sum.themes[0].ids.join() === [W['A new river'], W['New songs']].join(), r.board && r.board.sum);
  ok('… a word is in one theme only, and one left out is kept under Also shared', r.board.sum.themes[1].ids.join() === W['Be strong'] && r.board.sum.themes[2].name.en === 'Also shared' && r.board.sum.themes[2].ids.join() === W['Walk together']);
  ok('it isn’t on the screens until the team shows it', (await play(ST, 'info')).board.sumOn === false);
  r = await team('ina', 'save', { id: sb.id, sumOn: true }); ok('… then it is', r.board.sumOn === true && (await play(ST, 'info')).board.sumOn === true && !('sumAsk' in (await play(ST, 'info')).board));
  r = await team('ina', 'save', { id: sb.id, sum: { title: { en: 'Something new', km: 'ថ្មី' } } }); ok('the team can put it in its own words', r.board.sum.title.en === 'Something new' && r.board.sum.edited === true && r.board.sum.text.en === 'Several shared about newness.' && r.board.sum.themes.length === 3);
  r = await team('ina', 'hide', { id: sb.id, entryId: W['Walk together'], hidden: true }); ok('a word hidden later leaves the themes too', r.board.sum.themes.length === 2);
  G.reply = 'rate'; r = await team('ina', 'sum', { id: sb.id }); ok('when it can’t be written: said so, the last one stays', r.board.sumAsk.err === 'busy' && r.board.sum.title.en === 'Something new', r.board && r.board.sumAsk);
  mem[K].sumAsk = { at: new Date().toISOString() }; const n1 = G.calls.length; r = await team('ina', 'sum', { id: sb.id }); ok('two asking at once is one ask', r.ok && G.calls.length === n1 + 1 || r.ok && G.calls.length === n1, G.calls.length - n1);
  mem[K].sumAsk = { at: new Date().toISOString(), run: 1 }; const n2 = G.calls.length; await team('ina', 'sum', { id: sb.id }); ok('… and one being written isn’t started again', G.calls.length === n2);
  delete process.env.ANTHROPIC_API_KEY; await team('ina', 'remove', { id: sb.id });
}
const r2 = await team('ina', 'make', { km: 'ឆ្នាំ ២០២៨' }); ok('a second board goes first in the list', r2.list.length === 2 && r2.list[0].id === r2.board.id);
r = await team('ina', 'remove', { id: B.id }); ok('removed: gone from the list and the store', r.list.length === 1 && !parts(B.id).length && (await play(TOK, 'info')).err === 'not_found');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
