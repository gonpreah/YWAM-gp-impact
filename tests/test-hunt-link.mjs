/* The scavenger hunt with a link (Dec 2026, Andrew): an admin makes a game (🎄 Christmas list), anyone joins from the QR with a name, a
   waiting room, Make the teams (animals; each phone sees only its own), Begin, a team photo for each find, the finish QR with points lost
   for each minute late, End, Play again. Server rules first, then the admin's page and the players' page (public/hunt.html) end to end.
   Real api.js; made-up names. HL_SHOTS=<folder> saves pictures. */
import { PUBLIC, REPO, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('hunt-link');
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
process.env.GP_SEED_DATA = 'off';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st_a', name: 'Ada Admin', username: 'ada', email: 'a@e.com', dept: 'Skills Training', ministry: 'Admin', isAdmin: true }),
  mk({ id: 'st_b', name: 'Ben Staff', username: 'ben', email: 'b@e.com', dept: 'Skills Training', ministry: 'Technical' }),
];
const call = async (fn, args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };
const host = (op, x) => call('huntEvent', ['ada', '1234', op, x || {}]);
const play = (tok, op, x) => call('huntPlay', [tok, op, x || {}]);

let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); } else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); } }
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

console.log('=== the server ===');
ok('only an admin makes and runs a game', !(await call('huntEvent', ['ben', '1234', 'create', {}])).ok && !(await call('huntEvent', ['nobody', '0', 'list', {}])).ok);
let r = await host('create', { title: 'Christmas hunt', theme: 'xmas', campus: 'siemreap' });
let g = r.game;
ok('a Christmas game: its own list, a join link and a finish link', r.ok && g.items.length >= 20 && g.items.some(x => x.bonus) && /^h[a-f0-9]+\.[a-f0-9]{24}$/.test(g.join) && /^[a-f0-9]{24}$/.test(g.fin), g.items.length);
ok('… each one with Khmer, and what it looks like (a picture and an example, English and Khmer)', g.items.every(x => /[ក-៿]/.test(x.km) && /[ក-៿]/.test(x.tipKm) && x.pic && x.ex && /[ក-៿]/.test(x.exKm)));
ok('… all of it on campus: no city items, and the rules say to stay on campus and get creative', !g.items.some(x => x.city) && /Stay on campus/.test(g.rules) && /creative/.test(g.rules) && /មូលដ្ឋាន/.test(g.rules));
const TOK = g.join, ID = g.id;
ok('listed for its campus', (await host('list', { campus: 'siemreap' })).list.some(x => x.id === ID) && !(await host('list', { campus: 'poipet' })).list.some(x => x.id === ID));
ok('a wrong link opens nothing', (await play(ID + '.' + 'f'.repeat(24), 'info')).err === 'no_game' && (await play('nonsense', 'info')).err === 'no_game');
const info = await play(TOK, 'info');
ok('the link shows the game, and never the secrets or the list before it starts', info.ok && info.game.status === 'lobby' && !JSON.stringify(info).includes(g.fin) && !info.game.items);
ok('a name is needed; a robot box is refused', (await play(TOK, 'join', { name: 'A' })).err === 'no_name' && (await play(TOK, 'join', { name: 'Robo', website: 'x' })).ok === false);
const names = ['Sokha Lim', 'Dara Chan', 'Maly Ouk', 'Vanna Keo', 'Rithy Sam', 'Bopha Ny', 'Kosal Seng', 'Chenda Pov', 'Piseth Mao', 'Sreyneang Tep', 'Visal Heng'];
const P = await Promise.all(names.map(n => play(TOK, 'join', { name: n })));
ok('eleven people join at the same moment — nobody lost', P.every(x => x.ok && x.pid && x.key) && Object.keys(mem['huntEv:' + ID].players).length === 11, Object.keys(mem['huntEv:' + ID].players).length);
ok('only the key’s hash is kept', !JSON.stringify(mem['huntEv:' + ID]).includes(P[0].key));
let st = await play(TOK, 'state', { pid: P[0].pid, key: P[0].key });
ok('the waiting room: who is in, first names', st.game.me && st.game.count === 11 && st.game.names.includes('Sokha') && !st.game.me.team);
ok('a wrong key is not that player', !(await play(TOK, 'state', { pid: P[0].pid, key: 'x' })).game.me && (await play(TOK, 'tick', { pid: P[0].pid, key: 'x', item: 'x_tree' })).err === 'not_player');
ok('the admin can take someone out', (await host('kick', { id: ID, pid: P[10].pid })).game.players.length === 10);
r = await host('teams', { id: ID, act: 'make' });
g = r.game;
ok('teams of four or five, each an animal', g.status === 'teams' && g.teams.length === 2 && g.teams.every(t => t.members.length === 5 && t.animal && t.emoji), g.teams.map(t => t.animal + ':' + t.members.length).join(' '));
st = await play(TOK, 'state', { pid: P[0].pid, key: P[0].key });
const myT = st.game.me.team, other = g.teams.find(t => t.id !== myT.id);
ok('a phone shows only its own animal and noise — not who else is in it, nor the other teams', myT && myT.animal && myT.noise && !myT.members && !JSON.stringify(st).includes(other.animal + '"') && !JSON.stringify(st).includes(other.members[0].name));
const late = await play(TOK, 'join', { name: 'Late Larry' });
ok('someone who joins after the teams are made goes into the smallest team', late.ok && late.game.me.team);
const lt = (await host('get', { id: ID })).game.teams.find(t => t.members.some(m => m.name === 'Late Larry'));
ok('… and the admin sees them there', !!lt && lt.members.length === 6);
let bd = await play(TOK, 'board');
ok('the TV board during the teams: how many teams, never who is in which', bd.ok && bd.game.teamsN === 2 && !bd.game.me && !bd.game.scores && !JSON.stringify(bd).includes('Sokha Lim') && !JSON.stringify(bd).includes(g.fin));
const A = (await host('get', { id: ID })).game.teams[0], B = (await host('get', { id: ID })).game.teams[1];
r = await host('teams', { id: ID, act: 'move', pid: A.members[0].pid, team: B.id });
ok('the admin moves someone to another team', r.game.teams.find(t => t.id === B.id).members.some(m => m.pid === A.members[0].pid));
ok('a find before the start is refused', (await play(TOK, 'photo', { pid: P[0].pid, key: P[0].key, item: 'x_tree', data: PNG })).err === 'not_live');
ok('the list can still change before the start', (await host('save', { id: ID, mins: 60, late: 5, items: [{ id: 'x_tree', en: 'Human tree', pts: 10 }, { id: 'x_jump', en: 'Jump', pts: 20, bonus: true }, { en: 'Our own thing', pts: 15 }, { id: 'c1', en: 'Town tree', pts: 10, city: true }] })).game.items.length === 4);
r = await host('start', { id: ID });
ok('Begin: the clock runs on every phone', r.game.status === 'live' && r.game.end - r.game.start === 60 * 60000);
ok('… and the list is locked', (await host('save', { id: ID, items: [{ en: 'x' }] })).game.items.length === 4);
const pFor = tid => { const t = r.game.teams.find(x => x.id === tid); const pid = t.members[0].pid; const i = P.findIndex(x => x.pid === pid); return i > -1 ? P[i] : late; };
const tA = r.game.teams[0].id, tB = r.game.teams[1].id, pa = pFor(tA), pb = pFor(tB);
st = await play(TOK, 'state', { pid: pa.pid, key: pa.key });
ok('once it begins: the list (no city ones), the team-mates, the scores', st.game.items.length === 3 && !st.game.items.some(x => x.city) && st.game.me.team.members.length >= 4 && st.game.scores.length === 2);
ok('a find needs a team photo', (await play(TOK, 'tick', { pid: pa.pid, key: pa.key, item: 'x_tree', on: true })).err === 'photo_needed');
r = await play(TOK, 'photo', { pid: pa.pid, key: pa.key, item: 'x_tree', data: PNG, thumb: PNG });
ok('a team photo counts the find: 10 points, kept with a small copy for the feed', r.ok && r.game.mine.x_tree && r.game.scores.find(s => s.id === tA).pts === 10 && !!mem['huntEvPh:' + ID + ':' + tA + ':x_tree'] && !!mem['huntEvPt:' + ID + ':' + tA + ':x_tree']);
await play(TOK, 'photo', { pid: pa.pid, key: pa.key, item: 'x_jump', data: PNG, thumb: PNG });
st = await play(TOK, 'state', { pid: pb.pid, key: pb.key });
ok('the other team sees it in the live feed and the scores (bonus 20)', st.game.feed.length === 2 && st.game.scores[0].id === tA && st.game.scores[0].pts === 30 && st.game.scores[0].bonus === 1);
bd = await play(TOK, 'board');
ok('the TV board during the hunt: the scores and the photos', bd.game.scores.length === 2 && bd.game.feed.length === 2 && (await play(TOK, 'photoGet', { tv: true, team: tA, item: 'x_tree' })).data === PNG);
ok('… and can open the photo', (await play(TOK, 'photoGet', { pid: pb.pid, key: pb.key, team: tA, item: 'x_tree', thumb: true })).data === PNG);
{ /* the board every phone shares: a GET Netlify's edge keeps a few seconds (a room of a hundred costs one answer every 2 s) */
  const get = async u => api.default({ method: 'GET', url: 'https://x/.netlify/functions/api?' + u, headers: new Map() }, {});
  const rb = await get('hev=' + encodeURIComponent(TOK)), jb = JSON.parse(await rb.text());
  ok('the shared board is a GET the edge keeps for 2 s (not the phone)', rb.status === 200 && /s-maxage=2/.test(rb.headers.get('Netlify-CDN-Cache-Control') || '') && /no-cache/.test(rb.headers.get('Cache-Control') || ''));
  ok('… the scores and feed, each team’s last find, a teams counter — and nobody’s team, key or the finish link', jb.ok && jb.shared && jb.game.scores.length === 2 && jb.game.scores.find(x => x.id === tA).last && jb.game.trev > 0 && !jb.game.me && !JSON.stringify(jb).includes(g.fin) && !JSON.stringify(jb).includes('"members"') && !JSON.stringify(jb).includes(pa.key));
  ok('… a wrong link: no game', JSON.parse(await (await get('hev=' + ID + '.' + 'f'.repeat(24))).text()).err === 'no_game');
  const f = jb.game.feed.find(x => x.item === 'x_tree'), rp = await get('hevp=' + encodeURIComponent(TOK) + '&t=' + f.team + '&i=' + f.item + '&v=' + encodeURIComponent(f.at));
  const buf = Buffer.from(await rp.arrayBuffer());
  ok('a feed photo is a picture at its own address, kept for good (a new photo is a new address)', rp.status === 200 && rp.headers.get('Content-Type') === 'image/jpeg' && /immutable/.test(rp.headers.get('Netlify-CDN-Cache-Control') || '') && buf.toString('base64') === PNG);
  ok('… nothing for a wrong link or a made-up item', (await get('hevp=' + ID + '.' + 'f'.repeat(24) + '&t=' + f.team + '&i=x_tree')).status === 404 && (await get('hevp=' + encodeURIComponent(TOK) + '&t=t1&i=nope_nope')).status === 404 && (await get('hevp=' + encodeURIComponent(TOK) + '&t=../x&i=x_tree')).status === 404);
}
ok('a city item can’t be found while the game leaves them out', (await play(TOK, 'photo', { pid: pa.pid, key: pa.key, item: 'c1', data: PNG })).err === 'not_found');
ok('undo takes a find back', (await play(TOK, 'tick', { pid: pa.pid, key: pa.key, item: 'x_jump', on: false })).game.scores.find(s => s.id === tA).pts === 10);
ok('the finish link must be the right one', (await play(TOK, 'finish', { pid: pa.pid, key: pa.key, end: 'nope' })).err === 'bad_end');
r = await play(TOK, 'finish', { pid: pa.pid, key: pa.key, end: g.fin });
ok('End our race on time: back, nothing lost', r.ok && r.game.scores.find(s => s.id === tA).back && r.game.scores.find(s => s.id === tA).pen === 0);
ok('a team that has ended its race finds nothing more', (await play(TOK, 'photo', { pid: pa.pid, key: pa.key, item: 'x_jump', data: PNG })).err === 'back');
mem['huntEv:' + ID].end = Date.now() - 20000;   // a photo taken just before the end, still on its way up on a slow phone
r = await play(TOK, 'photo', { pid: pb.pid, key: pb.key, item: 'x_tree', data: PNG });
ok('a photo up to 45 s after the end still counts', r.ok && r.game.mine.x_tree, JSON.stringify(r).slice(0, 120));
await play(TOK, 'tick', { pid: pb.pid, key: pb.key, item: 'x_tree', on: false });
mem['huntEv:' + ID].end = Date.now() - 3 * 60000 - 1000;   // the hour is up: three minutes and a bit ago
ok('time up: no more finds', (await play(TOK, 'photo', { pid: pb.pid, key: pb.key, item: 'x_tree', data: PNG })).err === 'time_up');
st = await play(TOK, 'state', { pid: pb.pid, key: pb.key });
ok('a team still out is counted late as the minutes go by (4 min → −20)', st.game.scores.find(s => s.id === tB).late === 4 && st.game.scores.find(s => s.id === tB).pen === 20);
r = await play(TOK, 'finish', { pid: pb.pid, key: pb.key, end: g.fin });
const sB = r.game.scores.find(s => s.id === tB);
ok('End our race late: 4 minutes late, −20 points', sB.back && sB.late === 4 && sB.pts === -20, JSON.stringify(sB));
ok('the admin can undo a team’s finish and mark it back by hand', (await host('back', { id: ID, team: tB, undo: true })).game.scores.find(s => s.id === tB).back === false && (await host('back', { id: ID, team: tB })).game.scores.find(s => s.id === tB).back);
r = await host('end', { id: ID });
ok('End the game: finished, the winner first', r.game.status === 'done' && r.game.scores[0].id === tA);
ok('joining a finished game is refused', (await play(TOK, 'join', { name: 'Too Late' })).err === 'done');
r = await host('reset', { id: ID });
ok('Play again: a new link, an empty waiting room, the list kept, the old photos gone', r.game.status === 'lobby' && r.game.players.length === 0 && r.game.join !== TOK && r.game.items.length === 4 && !mem['huntEvPh:' + ID + ':' + tA + ':x_tree']);
ok('… and the old link opens nothing', (await play(TOK, 'info')).err === 'no_game');
ok('Start again from our usual list', (await host('template', { id: ID, theme: 'plain' })).game.items.length > 4);
{ /* a big room: 150 people are still teams of four and five, each its own animal */
  const big = (await host('create', { title: 'Big room', theme: 'xmas' })).game;
  for (let i = 0; i < 150; i++) { const k = 'p' + crypto.randomBytes(5).toString('hex'); mem['huntEv:' + big.id].players[k] = { name: 'Person ' + i, kh: 'x', at: new Date(Date.now() + i).toISOString() }; }
  const bt = (await host('teams', { id: big.id, act: 'make' })).game.teams;
  ok('150 people: thirty teams of five, thirty different animals', bt.length === 30 && bt.every(t => t.members.length === 5) && new Set(bt.map(t => t.animal)).size === 30, bt.length + ' teams');
  ok('… and the 151st is told the game is full', (await play(big.join, 'join', { name: 'One More' })).err === 'full');
  await host('delete', { id: big.id });
}
const del = await host('create', { title: 'Gone', theme: 'plain' });
ok('a game can be deleted', (await host('delete', { id: del.game.id })).ok && !mem['huntEv:' + del.game.id] && !(await host('list', {})).list.some(x => x.id === del.game.id));

/* ---------- the pages ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const GETS = [], POSTS = [];
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    if (req.method === 'GET') {   /* the board and the photos (the edge's GETs) */
      const rr = await api.default({ method: 'GET', url: 'http://x' + req.url, headers: new Map() }, {});
      res.writeHead(rr.status || 200, { 'Content-Type': rr.headers.get('Content-Type') || 'application/json' }); res.end(Buffer.from(await rr.arrayBuffer())); GETS.push(req.url); return;
    }
    let b = ''; for await (const c of req) b += c;
    try { const fn = JSON.parse(b || '{}'); POSTS.push((fn.args && fn.args[1]) || fn.fn); } catch (e) {}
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
const SHOTS = process.env.HL_SHOTS;
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const errors = [];
const txt = (p, sel) => p.$eval(sel, e => e.innerText).catch(() => '');
async function staffPage(user) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(user + ' PAGEERROR ' + e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a, pin: '1234' })); }, user);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  return { ctx, page };
}
async function playerPage(url, small) {
  const ctx = await browser.newContext(small ? { viewport: { width: 320, height: 680 } } : { ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('player PAGEERROR ' + e.message));
  page.on('dialog', d => d.accept());
  await page.goto(url, { waitUntil: 'load' });
  return { ctx, page };
}

console.log('=== the admin makes a game ===');
const { ctx: actx, page: ad } = await staffPage('ada');
await ad.evaluate(() => { shOpen_('admin'); });
await ad.waitForSelector('#hevSeg', { timeout: 10000 });
ok('Admin → Scavenger hunt has 👥 Staff race | 🎟️ With a link', /Staff race/.test(await txt(ad, '#hevSeg')) && /With a link/.test(await txt(ad, '#hevSeg')));
await ad.click('[data-shmode="link"]'); await ad.waitForSelector('#hevNew');
await ad.fill('#hevTitle', 'Christmas at the base'); await ad.click('[data-hevtheme="xmas"]'); await ad.click('#hevCreate');
await ad.waitForSelector('#hevJoin', { timeout: 10000 });
await ad.waitForSelector('#hevJoin .hevQr svg', { timeout: 10000 }).catch(() => {});
ok('the game: settings, the Christmas list, and the join QR code', /Christmas at the base/.test(await txt(ad, '.hevHead')) && !!(await ad.$('#hevJoin .hevQr svg')) && !!(await ad.$('#hevSet')));
const joinUrl = await ad.inputValue('#hevUrl');
ok('the link is hunt.html with the game’s key', /\/hunt\.html\?g=h[a-f0-9]+\.[a-f0-9]{24}$/.test(joinUrl), joinUrl);
await ad.click('#hevList summary');
ok('the list can be changed: each item with points, bonus and city', (await ad.$$('[data-hevrow]')).length >= 20 && !!(await ad.$('[data-hevi="0|pts"]')));
await ad.click('#hevIAdd'); await ad.fill('[data-hevi$="|en"] >> nth=-1', 'Find a red flower near the gate'); await ad.click('#hevSaveList'); await ad.waitForTimeout(600);
const gid = joinUrl.split('g=')[1].split('.')[0];
ok('an item of our own saved', mem['huntEv:' + gid].items.some(x => x.en === 'Find a red flower near the gate'));
await ad.click('[data-hevmins="45"]'); await ad.click('#hevSaveSet'); await ad.waitForTimeout(500);
ok('45 minutes saved', mem['huntEv:' + gid].mins === 45);
if (SHOTS) await ad.screenshot({ path: SHOTS + '/admin-lobby.png', fullPage: true });

console.log('=== people scan in ===');
const pl = [];
for (const [i, n] of ['Sokha Lim', 'Dara Chan', 'Maly Ouk', 'Vanna Keo', 'Rithy Sam', 'Bopha Ny'].entries()) {
  const p = await playerPage(joinUrl, i === 0);
  await p.page.waitForSelector('#nm', { timeout: 8000 });
  if (i === 0) { ok('the join page: Christmas, a name box, Join', /Christmas at the base/.test(await txt(p.page, '#title')) && !!(await p.page.$('body.xmas')));
    if (SHOTS) await p.page.screenshot({ path: SHOTS + '/player-join.png', fullPage: true }); }
  await p.page.fill('#nm', n); await p.page.click('#joinBtn');
  await p.page.waitForFunction(() => /You’re in/.test(document.getElementById('app').innerText), null, { timeout: 8000 });
  pl.push(p);
}
ok('each phone: You’re in, waiting for the teams', /waiting room/.test(await txt(pl[5].page, '#app')));
ok('… with the rules to read while they wait (45 minutes, 5 points a minute late)', /45 minutes/.test(await txt(pl[5].page, '#rules')) && /5 points/.test(await txt(pl[5].page, '#rules')) && /everyone in your team must be in every photo/i.test(await txt(pl[5].page, '#rules')));
if (SHOTS) await pl[0].page.screenshot({ path: SHOTS + '/player-waiting.png', fullPage: true });
await ad.waitForFunction(() => document.querySelectorAll('#hevRoom .hevP').length === 6, null, { timeout: 8000 }).catch(() => {});
ok('the admin’s waiting room fills as they scan', (await ad.$$('#hevRoom .hevP')).length === 6);
const tvUrl = await ad.getAttribute('#hevTvOpen', 'href');
ok('the admin has the TV view link', /hunt\.html\?g=.+&tv=1$/.test(tvUrl), tvUrl);
const tv = await browser.newContext({ viewport: { width: 1280, height: 720 } }); const TVp = await tv.newPage(); TVp.on('pageerror', e => errors.push('tv PAGEERROR ' + e.message));
await TVp.goto(tvUrl); await TVp.waitForSelector('.tvJoin', { timeout: 8000 });
await TVp.waitForSelector('.tvQr svg', { timeout: 8000 }).catch(() => {});
ok('📺 the TV: the join QR and who is in, no sign-in', !!(await TVp.$('.tvQr svg')) && /6 in the game/.test(await txt(TVp, '#app')));
if (SHOTS) await TVp.screenshot({ path: SHOTS + '/tv-lobby.png' });
await ad.click('[data-hevbig="join"]'); await ad.waitForSelector('#hevBig');
ok('⛶ the QR big on a screen, with who is in', /6/.test(await txt(ad, '.hevBigCount')));
if (SHOTS) await ad.screenshot({ path: SHOTS + '/admin-bigscreen.png' });
await ad.click('#hevBigX');

console.log('=== the teams, and the animal game ===');
await ad.click('#hevTeams'); await ad.waitForSelector('#hevTeamsCard');
ok('two animal teams of three', (await ad.$$('.hevTeam')).length === 2);
await pl[0].page.waitForSelector('#secret', { timeout: 8000 });
ok('the rules are still there while teams find each other', !!(await pl[0].page.$('#rules')));
ok('each phone: the animal hidden until held, “don’t show anyone”', /Press and hold/.test(await txt(pl[0].page, '#secret')) && /Don’t show anyone/.test(await txt(pl[0].page, '#app')));
const box = await pl[0].page.$('#secret'); const bb = await box.boundingBox();
await pl[0].page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await pl[0].page.mouse.down(); await pl[0].page.waitForTimeout(250);
const shown = await txt(pl[0].page, '#secret');
if (SHOTS) await pl[0].page.screenshot({ path: SHOTS + '/player-animal.png', fullPage: true });
await pl[0].page.mouse.up(); await pl[0].page.waitForTimeout(250);
ok('held: the animal and its noise show; let go: hidden again', /!/.test(shown) && !/Press and hold/.test(shown) && /Press and hold/.test(await txt(pl[0].page, '#secret')), shown.replace(/\n/g, ' '));
await TVp.waitForSelector('.tvTeams', { timeout: 15000 }).catch(() => {});
ok('📺 the TV while teams find each other: “make your animal’s noise”, no names of teams', /noise/.test(await txt(TVp, '#app')) && !/Sokha|Dara|Maly/.test(await txt(TVp, '.tvTeams')));
await ad.click('#hevStart'); await ad.waitForSelector('#hevClock', { timeout: 8000 });
ok('Begin: the admin sees the clock, the scores and the finish QR', /left/.test(await txt(ad, '#hevClock')) && !!(await ad.$('#hevScores')) && !!(await ad.$('#hevFin')));
/* the admin goes to another page and comes back: the scores must keep updating (the check that the team is back, below, waits on it) */
await ad.evaluate(() => { S.view = 'week'; render(); }); await ad.waitForTimeout(9000);   // longer than a poll, so the waiting timer has gone
await ad.evaluate(() => { shOpen_('admin'); }); await ad.waitForSelector('#hevClock', { timeout: 8000 });

console.log('=== the hunt ===');
const P0 = pl[0].page;
await P0.waitForSelector('.bar', { timeout: 15000 });
ok('the player: their team, the clock, the rules, the list', /4[45]:\d\d/.test(await txt(P0, '#clock')) && /rules/i.test(await txt(P0, '#rules')) && (await P0.$$('.item')).length >= 20);
await P0.click('details[data-ex="x_wise"] summary');
ok('👀 What does it look like? — a picture and an example, with the Khmer under', /👑/.test(await txt(P0, 'details[data-ex="x_wise"] .exPic')) && /paper crowns/.test(await txt(P0, 'details[data-ex="x_wise"]')) && /[ក-៿]/.test(await txt(P0, 'details[data-ex="x_wise"] .exKm')));
ok('… each hint and rule has its Khmer too', /[ក-៿]/.test(await txt(P0, '.item[data-item="x_wise"] .kmTip')) && /[ក-៿]/.test(await txt(P0, '#rules li')));
{ const lis = await P0.$$eval('#rules li', ls => ls.map(l => ({ t: l.textContent, km: !!l.querySelector('.km') })));
  ok('… our own rules are one rule each, the Khmer under the English (no Khmer-only rule)', lis.length === 8 && lis.every(l => l.km) && lis.every(l => /[A-Za-z]/.test(l.t)) && lis.some(l => /Stay on campus/.test(l.t) && /មូលដ្ឋាន/.test(l.t))); }
if (SHOTS) await P0.screenshot({ path: SHOTS + '/player-list.png', fullPage: true });
await P0.setInputFiles('[data-photo="x_tree"]', { name: 'p.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') });
await P0.waitForSelector('.item.done[data-item="x_tree"]', { timeout: 8000 }).catch(() => {});
ok('a team photo ticks the find', !!(await P0.$('.item.done[data-item="x_tree"]')) && /10 points/.test(await txt(P0, '#clock')));
ok('the live rank sits under the bar', /#\d of 2/.test(await txt(P0, '#liveRank')), await txt(P0, '#liveRank'));
for (const p of pl) await p.page.evaluate(() => { window.__toasts = []; new MutationObserver(() => { const t = document.getElementById('toast'); if (t) window.__toasts.push(t.textContent); }).observe(document.body, { childList: true }); });
await P0.click('[data-cam="x_star"]'); await P0.waitForSelector('#camBox video', { timeout: 6000 });
ok('📷 opens the game’s own camera (front camera first), not the gallery', !!(await P0.$('#camBox video.mirror')) && !!(await P0.$('#camShot')));
await P0.waitForFunction(() => { const v = document.getElementById('camVid'); return v && v.videoWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
await P0.click('#camShot'); await P0.waitForSelector('#camUse', { timeout: 5000 });
if (SHOTS) await P0.screenshot({ path: SHOTS + '/player-camera.png' });
await P0.click('#camUse');
await P0.waitForSelector('.item.done[data-item="x_star"]', { timeout: 8000 }).catch(() => {});
ok('the photo taken in the game counts the find', !!(await P0.$('.item.done[data-item="x_star"]')) && !(await P0.$('#camBox')) && /20 points/.test(await txt(P0, '#clock')));
let rival = null;
for (const p of pl.slice(1)) { const same = (await txt(p.page, '.bar .who b')) === (await txt(P0, '.bar .who b')); if (!same) { rival = p.page; break; } }
if (rival) {
  // a slow CI machine can take a couple of the phone's 6 s rounds (and a toast already showing) before this one drops in
  await rival.bringToFront();
  await rival.waitForFunction(() => (window.__toasts || []).some(t => /just found/.test(t)), null, { timeout: 30000 }).catch(() => {});
  const toasts = await rival.evaluate(() => window.__toasts || []);
  ok('another team’s phone: “📸 … just found …” drops in by itself', toasts.some(t => /just found/.test(t)), toasts.slice(-1)[0]);
  await rival.click('[data-tab="feed"]'); await rival.waitForTimeout(1200);
  ok('… and the live feed shows the photos as posts, newest first', (await rival.$$('.post')).length === 2 && !!(await rival.$('.post .ph img')));
  if (SHOTS) await rival.screenshot({ path: SHOTS + '/player-feed.png', fullPage: true });
} else ok('a phone on the other team', false);
await P0.click('[data-tab="feed"]'); await P0.waitForTimeout(800);
ok('the live feed shows it', (await P0.$$('.post')).length === 2);
ok('the phones keep up from the shared board (GET) and load photos as pictures, not one call each', GETS.some(u => /[?&]hev=/.test(u)) && GETS.some(u => /[?&]hevp=/.test(u)) && !POSTS.includes('photoGet'), GETS.length + ' GETs, ' + POSTS.filter(x => x === 'state').length + ' state calls');
await P0.click('[data-tab="scores"]');
ok('the scores, your team marked', !!(await P0.$('.score.me')));
if (SHOTS) await P0.screenshot({ path: SHOTS + '/player-scores.png', fullPage: true });
const finUrl = joinUrl + '&end=' + mem['huntEv:' + gid].fin;
await P0.goto(finUrl); await P0.waitForSelector('#endBtn', { timeout: 8000 });
ok('the finish QR opens End our race on a team member’s phone', /whole team/.test(await txt(P0, '#endCard')));
{ const stray = await playerPage(finUrl);   // the finish code scanned in a browser that never joined (another app's scanner)
  await stray.page.waitForFunction(() => /joined the game/.test(document.getElementById('app').innerText), null, { timeout: 8000 }).catch(() => {});
  ok('the finish code in a browser that never joined: what to do, and no join form', /joined the game/.test(await txt(stray.page, '#app')) && !(await stray.page.$('#nm')));
  await stray.ctx.close(); }
await P0.click('#endBtn'); await P0.waitForFunction(() => /on time/.test(document.getElementById('app').innerText), null, { timeout: 8000 }).catch(() => {});
ok('back on time — nothing lost', /on time/.test(await txt(P0, '#app')));
await ad.waitForFunction(() => /back/.test(document.getElementById('hevScores').innerText), null, { timeout: 12000 }).catch(() => {});
ok('the admin sees the team back (it kept updating after the admin left the page and came back)', /back/.test(await txt(ad, '#hevScores')));
if (SHOTS) await ad.screenshot({ path: SHOTS + '/admin-live.png', fullPage: true });
await ad.click('#hevBoardGo'); await ad.waitForSelector('#hevBig .hbRank', { timeout: 6000 });
await ad.waitForFunction(() => document.querySelectorAll('.hbFd img').length >= 1, null, { timeout: 8000 }).catch(() => {});
ok('📺 the live board for a screen: the leaderboard and the newest photos', (await ad.$$('.hbRow')).length === 2 && (await ad.$$('.hbFd')).length === 2 && /LIVE/.test(await txt(ad, '.hbTop')));
if (SHOTS) { await ad.setViewportSize({ width: 1280, height: 760 }); await ad.waitForTimeout(300); await ad.screenshot({ path: SHOTS + '/admin-board.png' }); await ad.setViewportSize({ width: 390, height: 844 }); }
await ad.click('#hevBigX');
await TVp.waitForFunction(() => document.querySelectorAll('.tvRow').length === 2 && document.querySelectorAll('.tvFeed img').length >= 1, null, { timeout: 12000 }).catch(() => {});
ok('📺 the TV during the hunt: the clock, the leaderboard and the live photos, by itself', (await TVp.$$('.tvRow')).length === 2 && (await TVp.$$('.tvFeed img')).length >= 1 && /\d+:\d\d/.test(await txt(TVp, '#clock')));
if (SHOTS) await TVp.screenshot({ path: SHOTS + '/tv-live.png' });
await ad.click('#hevEnd'); await ad.waitForSelector('.hevWin', { timeout: 8000 });
await TVp.waitForSelector('.tvWin', { timeout: 12000 }).catch(() => {});
ok('📺 the TV at the end: the winner', /wins/.test(await txt(TVp, '.tvWin')));
await tv.close();
ok('End: the winner', /wins/.test(await txt(ad, '.hevWin')));
await pl[1].page.waitForFunction(() => /hunt is over/.test(document.getElementById('app').innerText), null, { timeout: 15000 }).catch(() => {});
ok('every phone: the hunt is over, the winner', /hunt is over/.test(await txt(pl[1].page, '#app')));
await pl[1].page.click('#lang'); await pl[1].page.waitForTimeout(200);
ok('in Khmer at a tap', /[ក-៿]/.test(await txt(pl[1].page, '#app')));
ok('nothing wider than a 320px phone', await pl[0].page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
for (const p of pl) await p.ctx.close();
await actx.close(); await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
