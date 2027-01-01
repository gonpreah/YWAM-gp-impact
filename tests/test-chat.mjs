/* Team chat, in beta (teams/101-chat.js; api.js "Team chat", 1 Jan 2027, Uriah): who may open a room, what is kept and what goes, the quiet alerts,
   many at once, and two phones talking. The real api.js, a fake store. Every name is made up. */
import { chromium, devices } from 'playwright';
import http from 'node:http';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('chat');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
/* as Netlify's: slow now and then, and a write only over what was read (onlyIfMatch / onlyIfNew) when asked */
export const __f={ nap:0, refuse:'' }; const nap=()=>__f.nap?new Promise(r=>setTimeout(r,Math.random()*__f.nap)):null;
const tag=(k)=>{ const s=JSON.stringify(mem[k]); let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return '"'+h+'.'+s.length+'.'+(__f.n||0)+'"'; };
export function getStore(){ return {
  get: async (k,o)=>{ await nap(); return (k in mem)?((o&&o.type==='json')?JSON.parse(JSON.stringify(mem[k])):JSON.stringify(mem[k])):null; },
  getWithMetadata: async (k,o)=>{ await nap(); if(!(k in mem)) return null; const e=tag(k); return (o&&o.etag===e)?{data:null,etag:e,metadata:{}}:{data:JSON.stringify(mem[k]),etag:e,metadata:{}}; },
  setJSON: async (k,v,o)=>{ await nap(); if(__f.refuse===k && o){ __f.n=(__f.n||0)+1; return {modified:false}; }   /* someone else always gets in first */ if(o&&o.onlyIfNew&&k in mem) return {modified:false}; if(o&&o.onlyIfMatch&&(!(k in mem)||o.onlyIfMatch!==tag(k))) return {modified:false};
    mem[k]=JSON.parse(JSON.stringify(v)); return {modified:true,etag:tag(k)}; },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js'), mem = blobs.__mem;
const api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const CL = { dept: 'Campus Leadership' };
mem.staff = [
  mk(Object.assign({ id: 'ad1', name: 'Anna Admin', username: 'anna', isAdmin: true, ministry: 'Campus Director' }, CL)), mk(Object.assign({ id: 'ld1', name: 'Lida Leader', username: 'lida', ministry: 'Community Service' }, CL)),
  mk(Object.assign({ id: 'ld2', name: 'Bora Leader', username: 'bora', ministry: 'Skills Training' }, CL)), mk(Object.assign({ id: 'pl1', name: 'Pich Poipet', username: 'pich', campus: 'poipet', ministry: 'Campus Director' }, CL)),
  mk({ id: 'st1', name: 'Dara Sok', username: 'dara' }), mk({ id: 'st3', name: 'Kunthea Cook', username: 'kunthea', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'ap1', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }), mk({ id: 'wo1', name: 'Wor Ship', username: 'wor', worshipOnly: true })
];
const PJ = (o) => Object.assign({ campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', owner: 'ld1', status: 'doing', note: '', due: '', by: 'ld1', at: '2026-12-20T00:00:00Z' }, o);
mem.projects = { projects: [PJ({ id: 'pj_menu', title: 'New menu' }), PJ({ id: 'pj_alone', title: 'Mine alone', dept: '_me', ministry: '' }), PJ({ id: 'pj_far', title: 'Far cafe', campus: 'poipet', owner: 'pl1' })], issues: [] };
mem.beta = { open: { projects: { at: '2026-12-01' }, gptabs: { at: '2026-12-01' }, gptodo: { at: '2026-12-01' } } };
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + String(extra).slice(0, 400) : '')); } };
const call = async (fn, user, ...args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args: [user, '1234', ...args] }), headers: new Map() }, {})).json().catch(() => null)) || {};
const LEAD = 'lead|siemreap', MENU = 'project|pj_menu', JPG = '/9j/' + 'A'.repeat(400);

/* ---------- who may open what ---------- */
let r = await call('chatRooms', 'lida'); ok('a leader has the Campus Leadership channel from the start', r.ok && r.rooms.length === 1 && r.rooms[0].room === LEAD && r.rooms[0].unread === 0, JSON.stringify(r));
for (const [who, why] of [['dara', 'staff outside the beta'], ['appl', 'an applicant'], ['wor', 'a worship-only account']]) { const l = await Promise.all([call('chatRooms', who), call('chatGet', who, MENU), call('chatSend', who, MENU, { text: 'x' }), call('chatDo', who, MENU, 'x', 'react', '👍'), call('chatPhoto', who, MENU, 'x')]); ok(why + ' gets none of it', l.every((x) => x.ok === false), JSON.stringify(l)); }
ok('the other campus’s leadership channel is not mine', (await call('chatGet', 'lida', 'lead|poipet')).err === 'not_found' && (await call('chatSend', 'pich', LEAD, { text: 'x' })).err === 'not_found');
ok('a project that is only mine has no chat; one that isn’t there neither; nor an odd room', (await call('chatGet', 'lida', 'project|pj_alone')).err === 'not_found' && (await call('chatGet', 'lida', 'project|nope')).err === 'not_found' && (await call('chatGet', 'lida', 'staff')).err === 'not_found' && (await call('chatGet', 'lida', 'lead|../x')).err === 'not_found');
ok('another campus’s project is not mine', (await call('chatGet', 'lida', 'project|pj_far')).err === 'not_found');

/* ---------- talking ---------- */
r = await call('chatSend', 'lida', MENU, { text: '  Shall we add iced tea?  ', rid: 'rid00001' }); const M1 = r.sent;
ok('a message, tidied', r.ok && r.msgs.length === 1 && r.msgs[0].text === 'Shall we add iced tea?' && r.names.ld1 === 'Lida Leader', JSON.stringify(r));
r = await call('chatSend', 'lida', MENU, { text: 'Shall we add iced tea?', rid: 'rid00001' }); ok('the same one again (an answer lost) is not a second', r.ok && r.msgs.length === 1);
ok('empty, too long, or not a photo: refused', (await call('chatSend', 'lida', MENU, { text: '  ' })).err === 'empty' && (await call('chatSend', 'lida', MENU, { text: 'x'.repeat(2001) })).err === 'too_long' && (await call('chatSend', 'lida', MENU, { photo: 'PHN2Zz4=' })).err === 'bad_photo');
let g = await call('getMyBoot', 'anna'); ok('the boot says what is new, to an admin who can open it', g.chat && g.chat.rooms[MENU] === 1 && !g.chat.pings.length, JSON.stringify(g.chat));
ok('… with none of the words in it', !JSON.stringify(g).includes('iced tea')); ok('… and nothing to staff outside the beta', (await call('getMyBoot', 'dara')).chat === null);
r = await call('chatGet', 'anna', MENU, {}); ok('opening it: who can be named is who can open it', r.ok && r.people.sort().join() === 'ad1,ld1,ld2', JSON.stringify(r.people));
ok('… and it has been seen', !(await call('getMyBoot', 'anna')).chat.rooms[MENU]); ok('nothing new: a very short answer', JSON.stringify(await call('chatGet', 'anna', MENU, { rev: r.rev })).length < 80);
r = await call('chatSend', 'anna', MENU, { text: 'Yes. @Bora Leader what does it cost? @Dara Sok', re: M1, at: ['ld2', 'st1', 'pl1'] }); const M2 = r.sent;
g = (await call('getMyBoot', 'bora')).chat; ok('someone named is told, once, and where', g.pings.length === 1 && g.pings[0].by === 'Anna Admin' && g.pings[0].title === 'New menu' && g.pings[0].re === false, JSON.stringify(g));
g = (await call('getMyBoot', 'lida')).chat; ok('someone answered is told', g.pings.length === 1 && g.pings[0].re === true); ok('someone who can’t open it is not', !mem['chatSeen:st1'] && !mem['chatSeen:pl1']);
await call('chatGet', 'bora', MENU, {}); ok('reading it clears that', !(await call('getMyBoot', 'bora')).chat.pings.length);
r = await call('chatDo', 'bora', MENU, M2, 'react', '🙏'); ok('a reaction', r.msgs[1].react['🙏'].join() === 'ld2'); r = await call('chatDo', 'bora', MENU, M2, 'react', '🙏'); ok('… and off again; only the five', !r.msgs[1].react && (await call('chatDo', 'bora', MENU, M2, 'react', '💩')).err === 'bad_emoji');
ok('changing words is for who wrote them', (await call('chatDo', 'bora', MENU, M1, 'edit', 'No')).err === 'not_authorized' && (await call('chatDo', 'lida', MENU, M1, 'edit', 'Iced tea in March?')).msgs[0].edited === true);
r = await call('chatSend', 'bora', MENU, { photo: JPG }); const M3 = r.sent; ok('a photo, kept apart', r.msgs[2].photo === true && !JSON.stringify(r).includes(JPG) && (await call('chatPhoto', 'lida', MENU, M3)).data === JPG && (await call('chatPhoto', 'pich', MENU, M3)).ok === false);
ok('removing is for who wrote it, or an admin', (await call('chatDo', 'lida', MENU, M3, 'remove')).err === 'not_authorized'); r = await call('chatDo', 'anna', MENU, M3, 'remove');
ok('… it is really gone, photo and all, and says by whom', r.msgs[2].gone === 'ad1' && !r.msgs[2].photo && !mem['chatPh:' + M3] && (await call('chatDo', 'bora', MENU, M3, 'react', '👍')).err === 'not_found');
await call('chatSend', 'lida', MENU, { text: 'SECRET words' }).then((x) => call('chatDo', 'lida', MENU, x.sent, 'remove')); ok('removed words are nowhere in the store, the list’s preview included', !JSON.stringify(mem).includes('SECRET words'));
r = await call('chatRooms', 'lida'); ok('my rooms: leadership first, then the project with its last words', r.rooms.map((x) => x.room).join() === LEAD + ',' + MENU && /cost/.test(r.rooms[1].text) && r.rooms[1].by === 'Anna Admin', JSON.stringify(r.rooms));

/* ---------- at once, a lot, and for long ---------- */
blobs.__f.nap = 10; const many = await Promise.all(Array.from({ length: 12 }, (_, i) => call('chatSend', ['lida', 'bora', 'anna'][i % 3], LEAD, { text: 'At once ' + i, rid: 'ridrush' + i }))); blobs.__f.nap = 0;
ok('twelve at the same moment: every one is kept', many.every((x) => x.ok) && new Set(mem['chat:' + LEAD].msgs.map((m) => m.text)).size === 12, many.map((x) => x.err).join());
for (let i = 0; i < 25; i++) r = await call('chatSend', 'lida', LEAD, { text: 'n' + i }); ok('someone sending without stopping is asked to wait', r.err === 'slow');
{ const d = mem['chat:' + LEAD]; d.msgs = Array.from({ length: 1000 }, (_, i) => ({ id: 'old' + i, by: 'ld2', at: '2026-12-01T00:00:00Z', text: 'old ' + i, photo: i === 0 })); d.n = 1000; mem['chatPh:old0'] = { data: JPG }; }
r = await call('chatSend', 'bora', LEAD, { text: 'newest', re: 'old5' }); ok('the newest thousand are kept, and an old photo goes with its message', mem['chat:' + LEAD].msgs.length === 1000 && !mem['chatPh:old0'] && r.msgs.length === 80 && r.older === true); ok('… an answer to something far back still shows what it answers', r.quotes.old5.text === 'old 5');
ok('… and there is more to look back at', (await call('chatGet', 'bora', LEAD, { more: true })).msgs.length > 400);

await call('chatGet', 'lida', MENU, {}); await call('chatSend', 'anna', MENU, { text: '@Lida Leader look', at: ['ld1'] }); await call('chatDo', 'lida', MENU, M1, 'react', '🎉');
g = (await call('getMyBoot', 'lida')).chat; ok('answering before the next look counts as having seen it', !g.rooms[MENU] && !g.pings.length, JSON.stringify(g));
ok('a reaction while looking back keeps the long look', (await call('chatDo', 'bora', LEAD, r.msgs[0].id, 'react', '👍', true)).msgs.length > 400);

/* ---------- with its project ---------- */
await call('chatSend', 'anna', MENU, { text: '@Bora Leader before it moves', at: ['ld2'] });
r = await call('projConvert', 'lida', { kind: 'project', id: 'pj_menu', to: 'rock' }); const RK = r.made && 'rock|' + r.made.id;
ok('a project made a rock keeps its chat', !!RK && (await call('chatGet', 'lida', RK, {})).msgs.some((m) => m.text === 'Iced tea in March?') && !mem['chat:' + MENU] && !mem.chatIdx[MENU], JSON.stringify(r).slice(0, 200));
g = (await call('getMyBoot', 'lida')).chat; ok('… and who was named in it still hears of it, and nobody is told it is all new again', (await call('getMyBoot', 'bora')).chat.pings.some((z) => z.room === RK) && !g.rooms[RK], JSON.stringify(g)); await call('chatGet', 'bora', RK, {}); ok('… until they read it', !(await call('getMyBoot', 'bora')).chat.pings.length);
mem.staff.push(mk({ id: 'st9', name: 'Other Ministry', username: 'other', ministry: 'LTN' })); mem.beta.open.chat = { at: '2027-01-01' }; ok('… and the rest of the department doesn’t get in by its becoming a rock', (await call('chatGet', 'other', RK)).err === 'not_found'); delete mem.beta.open.chat;
ok('… for the same people', (await call('chatGet', 'pich', RK)).err === 'not_found');
mem.staff.find((x) => x.id === 'ld2').dept = 'Skills Training'; mem.staff.find((x) => x.id === 'ld2').ministry = 'Culinary'; ok('someone who leaves the leadership team loses its chat at once', (await call('chatGet', 'bora', LEAD)).ok === false); Object.assign(mem.staff.find((x) => x.id === 'ld2'), CL, { ministry: 'Skills Training' });
mem.beta.open.chat = { at: '2027-01-01' }; r = await call('chatGet', 'dara', RK); ok('opened to everyone: the Cafe’s own people are in its chat, still not leadership’s', r.ok === (await call('getRocksNow', 'dara')).rocks.some((x) => 'rock|' + x.id === RK) && (await call('chatGet', 'dara', LEAD)).err === 'not_found' && (await call('chatGet', 'kunthea', RK)).err === 'not_found', JSON.stringify(r).slice(0, 100));
mem.beta.off = { chat: { at: '2027-01-01' } }; ok('rejected on the Beta page: off for everyone', (await call('chatGet', 'anna', LEAD)).err === 'beta' && (await call('getMyBoot', 'anna')).chat === null); delete mem.beta.off; delete mem.beta.open.chat;

/* ---------- pinned, search, seen, @everyone ---------- */
{
  const ids = []; for (let i = 0; i < 5; i++) ids.push((await call('chatSend', i % 2 ? 'bora' : 'lida', LEAD, { text: 'Retreat plan ' + i })).sent);
  for (const i of [0, 1, 2, 3]) r = await call('chatDo', 'bora', LEAD, ids[i], 'pin'); ok('pinned on top, the newest three', r.pins.map((p) => p.id).join() === [ids[3], ids[2], ids[1]].join(), JSON.stringify(r.pins));
  r = await call('chatDo', 'lida', LEAD, ids[2], 'pin'); ok('a pin comes off with the same tap', r.pins.map((p) => p.id).join() === [ids[3], ids[1]].join());
  r = await call('chatDo', 'bora', LEAD, ids[3], 'remove'); ok('a message taken down isn’t pinned any more', r.pins.map((p) => p.id).join() === ids[1]);
  r = await call('chatFind', 'anna', LEAD, 'RETREAT'); ok('search: any case, newest first, never one taken down', r.hits.map((h) => h.id).join() === [ids[4], ids[2], ids[1], ids[0]].join() && r.hits[0].name === 'Lida Leader', JSON.stringify(r));
  ok('… by who wrote it, too; one letter finds nothing', (await call('chatFind', 'anna', LEAD, 'bora l')).hits.every((h) => h.by === 'ld2') && (await call('chatFind', 'anna', LEAD, 'r')).hits.length === 0);
  await call('chatGet', 'lida', LEAD); const last = (await call('chatSend', 'bora', LEAD, { text: 'Who is coming?' })).sent; r = await call('chatSeenBy', 'bora', LEAD, last); ok('seen by nobody yet', r.ok && !r.yes.length && r.no.join() === 'Anna Admin,Lida Leader', JSON.stringify(r));
  await call('chatGet', 'lida', LEAD); r = await call('chatSeenBy', 'bora', LEAD, last); ok('… then by the one who opened it', r.yes.join() === 'Lida Leader' && r.no.join() === 'Anna Admin', JSON.stringify(r));
  ok('none of it for someone not in the room', (await call('chatFind', 'pich', LEAD, 'retreat')).err === 'not_found' && (await call('chatSeenBy', 'pich', LEAD, last)).err === 'not_found' && !(await call('chatFind', 'dara', LEAD, 'retreat')).ok);
  const pings = (id) => ((mem['chatSeen:' + id] || {}).pings || []).filter((p) => p.by === 'ld2').length, was = ['ad1', 'ld1', 'pl1', 'st1', 'ld2'].map(pings);
  await call('chatSend', 'bora', LEAD, { text: 'Mail me: bora@everyone.org' }); ok('an address is not @everyone', ['ad1', 'ld1'].map(pings).join() === was.slice(0, 2).join());
  await call('chatSend', 'bora', LEAD, { text: 'Hi @everyone, pray at 7' }); ok('@everyone tells everyone in the room, nobody else, not me', ['ad1', 'ld1', 'pl1', 'st1', 'ld2'].map(pings).map((n, i) => n - was[i]).join() === '1,1,0,0,0');
}

console.log('\n=== comments on a task: a photo, a file or a link (2 Jan 2027, Uriah) ===');
{
  const offWas = mem.beta.off, was = mem.beta.open.chat; mem.beta.off = {}; mem.beta.open.chat = { at: '2027-01-01' };
  const TK = { created: '2027-01-01', status: 'open' }; mem.gpTasks = mem.gpTasks || {}; mem.gpTasks.lists = (mem.gpTasks.lists || []).concat([{ id: 'L_cafe', campus: 'siemreap', scope: 'ministry', dept: 'Community Service', ministry: 'Cafe', title: 'Cafe' }, { id: 'L_mine', campus: 'siemreap', scope: 'personal', ownerId: 'pl1', title: 'Inbox' }]);
  mem.gpTasks.tasks = (mem.gpTasks.tasks || []).concat([{ ...TK, id: 'tk_a', listId: 'L_cafe', title: 'Fix the fridge', by: 'ad1', assignees: ['ld1'] }, { ...TK, id: 'tk_p', listId: 'L_mine', title: 'Only mine', by: 'pl1', assignees: [] }]);
  const R = 'task|tk_a', F = Buffer.from('%PDF-1.4 hello').toString('base64');
  let r = await call('chatSend', 'lida', R, { text: 'The man comes Friday' }); ok('whoever a task is given to can comment on it', r.ok && r.kind === 'task' && r.title === 'Fix the fridge', JSON.stringify(r));
  const g = (await call('getMyBoot', 'anna')).chat; ok('who made it is told, and the boot says how many comments it has', g.pings.some((p) => p.room === R && p.cm && !p.re) && g.tasks.tk_a === 1, JSON.stringify(g));
  ok('a task in somebody’s own Inbox is theirs alone', (await call('chatGet', 'lida', 'task|tk_p')).err === 'not_found' && (await call('chatSend', 'anna', 'task|tk_p', { text: 'x' })).err === 'not_found' && !(await call('getMyBoot', 'anna')).chat.tasks.tk_p);
  ok('a task that isn’t there has none', (await call('chatGet', 'anna', 'task|nope')).err === 'not_found');
  r = await call('chatSend', 'lida', R, { file: { name: '../Invoice March.PDF', data: F } }); const f = r.msgs && r.msgs[1]; ok('a file, kept apart, its name cleaned', f && f.file.name === '.. Invoice March.PDF' && f.file.mime === 'application/pdf' && !JSON.stringify(r).includes(F), JSON.stringify(r));
  r = await call('chatFile', 'anna', R, f.id); ok('… opened by who can open the task, nobody else', r.ok && r.data === F && (await call('chatFile', 'pich', R, f.id)).err === 'not_found');
  ok('not every kind of file, and not too big', (await call('chatSend', 'lida', R, { file: { name: 'x.html', data: F } })).err === 'bad_file' && (await call('chatSend', 'lida', R, { file: { name: 'constructor', data: F } })).err === 'bad_file' && (await call('chatSend', 'lida', R, { file: { name: 'x.pdf', data: 'A'.repeat(5 * 1024 * 1024 + 4) } })).err === 'big_file');
  r = await call('chatSend', 'lida', R, { link: { url: 'docs.google.com/a b', name: 'Quotes' } }); ok('a link, with a name', r.ok && r.msgs[2].link.url === 'https://docs.google.com/a%20b' && r.msgs[2].link.name === 'Quotes', JSON.stringify(r.msgs && r.msgs[2]));
  const odd = []; for (const u of ['javascript:alert(1)', 'data:text/html,x', 'hello', 'https://a:b@evil.com/']) if ((await call('chatSend', 'lida', R, { link: { url: u } })).err !== 'bad_link') odd.push(u); ok('only a real web address is a link', !odd.length, odd.join());
  await call('chatDo', 'lida', R, f.id, 'remove'); ok('a comment taken down takes its file', !mem['chatFl:' + f.id]);
  const f2 = (await call('chatSend', 'lida', R, { file: { name: 'b.pdf', data: F } })).sent; ok('… and one more', !!mem['chatFl:' + f2]);
  r = await call('deleteGpTask', 'anna', 'tk_a'); ok('a task taken away takes its comments and files with it', r.ok && !mem['chat:' + R] && !mem['chatFl:' + f2] && !mem.chatIdx[R], JSON.stringify(r).slice(0, 200));
  mem.beta.off = offWas; mem.beta.open.chat = was;
}

/* ---------- two phones ---------- */
mem.projects.projects.push(PJ({ id: 'pj_sign', title: 'Paint the cafe sign' }));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
let calls = [], down = false;
const srv = http.createServer(async (req, res) => {
  const u = req.url.split('?')[0];
  if (u.indexOf('/.netlify/functions/api') === 0) { let s = ''; for await (const c of req) s += c; const q = JSON.parse(s || '{}'); calls.push(q.fn); if (down && /^chat/.test(q.fn)) { res.destroy(); return; } const rr = await api.default({ method: 'POST', json: async () => q, headers: new Map() }, {}); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(await rr.text()); return; }
  const f = path.join(PUBLIC, u === '/' ? '/index.html' : u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((z) => srv.listen(0, '127.0.0.1', z)); const BASE = 'http://127.0.0.1:' + srv.address().port, browser = await chromium.launch({ executablePath: CHROMIUM }), errors = [], SHOTS = process.env.CH_SHOTS;
const open = async (user, o = {}) => { const ctx = await browser.newContext(Object.assign({}, devices['iPhone 13'], { timezoneId: 'Asia/Phnom_Penh' }, o.size ? { viewport: o.size } : {}, o.dark ? { colorScheme: 'dark' } : {})), page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(user + ': ' + e.message)); page.on('dialog', (d) => d.accept()); await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!o.km });
  await page.goto(BASE + '/teams.html' + (o.q || '')); await page.waitForSelector('nav.bottom button'); await page.waitForFunction((x) => window.S && (S.chat || x) && S.me && S.roster && S.roster.length && !S.bootStale, user === 'dara'); await page.evaluate(() => { S.chtMs = 300; }); return { ctx, page }; };
const shot = async (page, n) => { if (SHOTS) await page.screenshot({ path: SHOTS + '/' + n + '.png' }); };
const A = await open('lida'), B = await open('bora', { dark: true });
await A.page.click('#menuBtn'); await A.page.click('[data-menu-item="chat"]'); await A.page.waitForSelector('#chtRooms .chtRow'); ok('☰ → Team chat lists my rooms', (await A.page.$$('#chtRooms .chtRow')).length >= 1); await shot(A.page, 'rooms');
await A.page.click('[data-cht="close"]'); ok('… and closes back to where I was', !(await A.page.$('.chtPage')) && !!(await A.page.$('nav.bottom')));
const proj = async (p) => { await p.evaluate(() => { gptOpenPage_(); gdGo_('projects', 'project|pj_sign'); }); await p.waitForSelector('#gdOneTop [data-chtroom]', { timeout: 15000 }); };
await proj(A.page); await shot(A.page, 'project'); await A.page.click('#gdOneTop [data-chtroom]'); await A.page.waitForSelector('#chtText'); ok('a project’s page has its chat, and says who can read it', /Everyone who can open this project/.test(await A.page.textContent('.chtHead')) && /No comments yet/.test(await A.page.textContent('#chtList')));
await proj(B.page); await B.page.click('#gdOneTop [data-chtroom]'); await B.page.waitForSelector('#chtText');
await A.page.fill('#chtText', 'Can the sign be red? See https://example.com/sign, please <b>soon</b>'); await A.page.click('[data-cht="send"]'); await B.page.waitForFunction(() => /sign be red/.test(document.getElementById('chtList').textContent));
ok('what one sends, the other sees by itself', true); ok('… a link opens, and nobody’s words become markup', await B.page.evaluate(() => document.querySelector('#chtList a').getAttribute('href') === 'https://example.com/sign' && !document.querySelector('.chtTx b')));
await B.page.type('#chtText', 'Yes @li'); await B.page.waitForSelector('#chtAtBox [data-chtat]'); await B.page.click('#chtAtBox [data-chtat="ld1"]'); await B.page.type('#chtText', 'I will buy paint'); await B.page.click('[data-cht="send"]');
await A.page.waitForFunction(() => document.querySelector('.chtAt.me')); ok('“@li” offers Lida; named, she sees it marked', /@Lida Leader/.test(await A.page.textContent('.chtAt.me')));
await A.page.click('.chtMsg:not(.own) .chtMore'); await A.page.click('.chtEmo [data-chtre$="👍"]'); await B.page.waitForFunction(() => document.querySelector('.chtRe')); ok('a reaction reaches the other phone', /👍 1/.test(await B.page.textContent('.chtRe')));
await A.page.click('.chtMsg:not(.own) .chtMore'); await shot(A.page, 'room'); await A.page.click('[data-chtdo="task"]'); await A.page.waitForSelector('#chtTaskT'); await A.page.fill('#chtTaskT', 'Buy red paint'); await A.page.selectOption('#chtTaskW', 'ld2'); await shot(A.page, 'task'); await A.page.click('[data-cht="taskgo"]');
await A.page.waitForFunction(() => /Made a task/.test(document.getElementById('chtList').textContent)); const tk = mem.gpTasks.tasks.find((z) => z.title === 'Buy red paint'); ok('a message becomes a task in that project, for that person, with the words kept', tk && tk.projId === 'pj_sign' && tk.assignees.join() === 'ld2' && /buy paint/.test(tk.notes), JSON.stringify(tk));
await A.page.click('.chtMsg:not(.own) .chtMore'); await A.page.click('[data-chtdo="re"]'); await A.page.fill('#chtText', 'Thank you!'); await A.page.click('[data-cht="send"]'); await B.page.waitForSelector('.chtQ'); ok('an answer shows what it answers', /buy paint/.test(await B.page.textContent('.chtQ')));
down = true; await A.page.fill('#chtText', 'While offline'); await A.page.click('[data-cht="send"]'); await A.page.waitForSelector('[data-chtretry]:not(:disabled)', { timeout: 30000 }); ok('no connection: it says it wasn’t sent, and keeps it', true); down = false; await A.page.click('[data-chtretry]'); await B.page.waitForFunction(() => /While offline/.test(document.getElementById('chtList').textContent)); ok('… a tap sends it, once', mem['chat:project|pj_sign'].msgs.filter((m) => m.text === 'While offline').length === 1);
down = true; await A.page.fill('#chtText', 'Left the room'); await A.page.click('[data-cht="send"]'); await A.page.click('[data-cht="close"]'); await A.page.waitForTimeout(200); await A.page.click('#gdOneTop [data-chtroom]'); await A.page.waitForTimeout(1500); await A.page.reload(); await A.page.waitForFunction(() => window.S && S.chat && !S.bootStale); await A.page.evaluate(() => { S.chMs = 300; }); down = false;
await proj(A.page); await A.page.click('#gdOneTop [data-chtroom]'); await A.page.waitForSelector('[data-chtretry]:not(:disabled)'); await A.page.click('[data-chtretry]'); await B.page.waitForFunction(() => /Left the room/.test(document.getElementById('chtList').textContent)); ok('not sent, left the room, even closed the app: it is still there to send', !(await A.page.evaluate(() => JSON.parse(localStorage.getItem('gp-chat-out') || '{}').lida)));
down = true; await A.page.click('.chtMsg.own .chtMore'); await A.page.click('[data-chtdo="edit"]'); await A.page.fill('#chtText', 'Can the sign be GREEN?'); await A.page.click('[data-cht="send"]'); await A.page.waitForFunction(() => S.cht.edit && document.getElementById('chtText').value === 'Can the sign be GREEN?', null, { timeout: 30000 }); down = false; await A.page.click('[data-cht="send"]'); await B.page.waitForFunction(() => /GREEN/.test(document.getElementById('chtList').textContent)); ok('a change that didn’t save comes back to the box, to save again', true);
ok('a link in quotes stays whole; the longest name is the one meant', await A.page.evaluate(() => { const was = S.cht.d.people; S.roster.push({ id: 'zz', name: 'Bora' }); S.cht.d.people = was.concat(['zz']); const a = chtWords_('see "https://example.com/a" now'), n = chtNamed_('Hi @Bora Leader').join(); S.cht.d.people = was; S.roster.pop(); return /href="https:\/\/example.com\/a"/.test(a) && n === 'ld2'; }));
await A.page.fill('#chtText', 'half a thou'); await A.page.click('[data-cht="close"]'); await A.page.click('#gdOneTop [data-chtroom]'); await A.page.waitForSelector('#chtText'); ok('what I was writing is still there when I come back', (await A.page.inputValue('#chtText')) === 'half a thou'); await A.page.fill('#chtText', '');
const PNG = await A.page.evaluate(() => { const c = document.createElement('canvas'); c.width = 2400; c.height = 1200; const x = c.getContext('2d'); x.fillStyle = '#c33'; x.fillRect(0, 0, 2400, 1200); return c.toDataURL('image/png').split(',')[1]; });
await A.page.setInputFiles('#chtFile', { name: 'p.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') }); await A.page.waitForSelector('#chtOver img'); await A.page.click('[data-cht="send"]'); await B.page.waitForSelector('.chtPic img'); ok('a photo, made smaller on the phone, arrives', (await B.page.$eval('.chtPic img', (i) => i.naturalWidth)) === 1280); await shot(B.page, 'room-dark');
await A.page.click('.chtMsg.own .chtPic ~ .chtMore'); await A.page.click('[data-chtdo="rm"]'); await A.page.waitForSelector('.chtGone'); ok('removed, it says by whom', /removed by Lida/.test(await A.page.textContent('.chtGone')));
await B.page.click('.chtMsg:not(.own) .chtMore'); await B.page.click('[data-chtdo="seen"]'); await B.page.waitForFunction(() => /Seen|Not yet/.test((document.querySelector('.chtSeen') || {}).textContent || '')); ok('👁 says who has seen a message', /Not yet: .*Anna/.test(await B.page.textContent('.chtSeen')), await B.page.textContent('.chtSeen')); await shot(B.page, 'seen');
await B.page.click('[data-chtdo="pin"]'); await A.page.waitForSelector('#chtPin'); ok('a pin shows on top of the other phone', (await A.page.textContent('#chtPin')).includes('📌')); await shot(A.page, 'pin');
await A.page.click('#chtPin'); ok('… a tap goes to it', !!(await A.page.$('.chtMsg.chtHit')));
await A.page.click('[data-cht="find"]'); await A.page.fill('#chtQ', 'paint'); await A.page.waitForSelector('.chtHitRow'); ok('🔍 finds words in this chat', /buy paint/.test(await A.page.textContent('#chtHits')) && await A.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(A.page, 'find');
await A.page.click('.chtHitRow'); ok('… and a tap goes there', !(await A.page.$('#chtQ')) && !!(await A.page.$('.chtMsg.chtHit')));
await A.page.type('#chtText', 'Hi @ev'); await A.page.waitForSelector('[data-chtat="*"]'); await A.page.click('[data-chtat="*"]'); ok('@ offers everyone', (await A.page.inputValue('#chtText')) === 'Hi @everyone '); await A.page.fill('#chtText', '');
await B.page.click('[data-cht="close"]'); 
await A.page.click('[data-cht="close"]');
{ /* the bar at the foot of a task, and its sub-tasks */
  const P = A.page; await P.evaluate((id) => { gdOpenSheet_({ k: 'task', id }); }, tk.id); await P.waitForSelector('#gdSheet .gdCmB');
  ok('a task has a Comment bar at its foot, in sight', await P.$eval('.gdCmB', (e) => { const r = e.getBoundingClientRect(), s = document.getElementById('gdSheet').getBoundingClientRect(); return r.bottom <= s.bottom + 1 && r.top > s.top + 100 && r.bottom <= innerHeight; }) && /Comment/.test(await P.textContent('.gdCmB')));
  ok('sub-tasks: a heading and one line to add to', /Sub-tasks/.test(await P.textContent('.gdSubH')) && await P.getAttribute('#gdSubIn', 'placeholder') === 'Add a sub-task');
  await P.tap('#gdSubIn'); await P.keyboard.type('Ask the price'); await P.keyboard.press('Enter'); await P.keyboard.type('Buy two tins'); await P.keyboard.press('Enter'); await P.waitForTimeout(500);
  ok('… Enter adds one, the box ready for the next', (await P.$$('.gdSubs .gdSub')).length === 2 && mem.gpTasks.tasks.find((z) => z.id === tk.id).subs.length === 2 && await P.evaluate(() => document.activeElement.id === 'gdSubIn'));
  await P.click('.gdSubs .gdCk'); await P.waitForTimeout(300); ok('… ticked, it says how many are done', /1\/2/.test(await P.textContent('.gdSubH'))); await shot(P, 'task-bar');
  await P.click('[data-gda="subfold"]'); ok('… folded away with a tap', !(await P.$('.gdSubs'))); await P.click('[data-gda="subfold"]');
  await P.click('.gdCmB .clip'); await P.waitForSelector('#chtSheet .chtPickR'); ok('📎: a photo, a file or a link', (await P.$$('#chtSheet .chtPickR')).length === 3); await shot(P, 'attach');
  await P.click('[data-cht="link"]'); await P.fill('#chtLinkU', 'nolink'); await P.click('[data-cht="linkgo"]'); ok('what is no link isn’t taken', !!(await P.$('#chtLinkU'))); await P.fill('#chtLinkU', 'drive.google.com/sign'); await P.fill('#chtLinkN', 'Sign design'); await P.click('[data-cht="linkgo"]'); await P.fill('#chtText', 'Here it is'); await P.click('[data-cht="send"]');
  await P.waitForFunction(() => document.querySelector('a.chtFile') && !document.querySelector('.chtWait')); ok('a link goes with the comment', await P.$eval('a.chtFile', (e) => e.href === 'https://drive.google.com/sign' && /Sign design/.test(e.textContent)));
  await P.setInputFiles('#chtDoc', { name: 'Price list.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 x') }); await P.waitForFunction(() => /Price list/.test(document.getElementById('chtOver').textContent)); await P.click('[data-cht="send"]');
  await P.waitForFunction(() => { const b = document.querySelector('button.chtFile'); return b && b.getAttribute('data-chtfile'); }); await shot(P, 'comments'); await P.click('button.chtFile'); await P.waitForSelector('#chtSheet a[download]'); ok('a file goes with it, and opens', await P.$eval('#chtSheet a[download]', (e) => e.download === 'Price list.pdf' && /^blob:/.test(e.href))); await P.click('#chtSheet button[data-cht="unsheet"]');
  ok('a comment shows who wrote it and when, mine too', await P.$eval('.chtMsg.own .chtWho', (e) => /Lida Leader/.test(e.textContent) && /\d:\d\d/.test(e.textContent)) && await P.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await P.click('[data-cht="close"]'); await P.waitForSelector('#gdSheet .gdCmB'); ok('back on the task, the bar says how many', /💬 2/.test(await P.textContent('.gdCmB')));
  await P.click('#gdSheet .gdTopH [data-gda="close"]'); await P.waitForTimeout(300); ok('… and so does its row', /💬 2/.test(await P.textContent('[data-gdrow="' + tk.id + '"]')));
}
await A.page.waitForTimeout(300); calls = []; await A.page.waitForTimeout(1000); ok('a chat that is closed asks for nothing', !calls.some((f) => /^chat/.test(f)), calls.join());
await call('chatSend', 'anna', LEAD, { text: 'Hello @Lida Leader', at: ['ld1'] });
const C = await open('lida', { km: true, size: { width: 320, height: 640 }, q: '?view=chat&room=' + encodeURIComponent(LEAD) }); await C.page.waitForSelector('#chtText'); ok('a phone alert opens its room, in Khmer, on a small phone', /ថ្នាក់ដឹកនាំ/.test(await C.page.textContent('.chtHead')) && (await C.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.getElementById('chtList').scrollWidth <= innerWidth + 1))); await shot(C.page, 'km');
await C.page.evaluate(() => { const L = document.getElementById('chtList'); L.scrollTop = 400; window._top = [...L.querySelectorAll('.chtMsg')].find((x) => x.getBoundingClientRect().bottom > L.getBoundingClientRect().top + 2); window._id = _top.dataset.chtmsg; window._y = _top.getBoundingClientRect().top; }); for (let i = 0; i < 3; i++) await call('chatSend', 'anna', LEAD, { text: 'more ' + i });
await C.page.evaluate(() => { S.chMs = 200; chtAsk_(); }); await C.page.waitForFunction(() => /more 2/.test(document.getElementById('chtList').textContent)); ok('reading back, a new message doesn’t move what I am reading', await C.page.evaluate(() => Math.abs(document.querySelector('[data-chtmsg="' + _id + '"]').getBoundingClientRect().top - _y) < 3), await C.page.evaluate(() => document.querySelector('[data-chtmsg="' + _id + '"]').getBoundingClientRect().top - _y));
await C.page.evaluate(() => { S.auth.user = 'bora'; }); ok('the next person on a shared phone starts with nothing of mine', await C.page.evaluate(() => { const T = chtT_(); return !T.open && !T.d && !T.out.length; }));
const D = await open('dara'); ok('someone outside the beta sees nothing of it', await D.page.evaluate(() => !chtOn_() && !S.chat)); await D.page.click('#menuBtn'); ok('… not in ☰ either', !(await D.page.$('[data-menu-item="chat"]')));
ok('no page errors', !errors.length, errors.join(' | ')); await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
