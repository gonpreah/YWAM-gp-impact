/* The staff's scavenger hunt (Dec 2026, Andrew: "put the scavenger hunt on the staff app as well but for now just keeping it in
   admin section and the ability to choose who will be playing"). The real api.js: an admin chooses the players, makes the groups
   and starts the race; only the players see it (the boot's staffHunt, ☰ → Scavenger hunt) and tick finds for their own group;
   anyone else is refused. Then the pages — Admin → Scavenger hunt (choosing the players, making the groups, starting), and a
   player's ☰ item and race. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('staff-hunt');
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
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'ad', name: 'Uriah Admin', username: 'uriah', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 's1', name: 'Sam One', username: 'sam', sex: 'm' }),
  mk({ id: 's2', name: 'Sara Two', username: 'sara', sex: 'f' }),
  mk({ id: 's3', name: 'Tom Three', username: 'tom', sex: 'm' }),
  mk({ id: 's4', name: 'Tia Four', username: 'tia', sex: 'f' }),
  mk({ id: 's5', name: 'Uma Five', username: 'uma', sex: 'f' }),
  mk({ id: 's6', name: 'Vic Six', username: 'vic', sex: 'm' }),
  mk({ id: 's7', name: 'Wes Seven', username: 'wes', sex: 'm' }),
  mk({ id: 's8', name: 'Xia Eight', username: 'xia', sex: 'f' }),
  mk({ id: 'no', name: 'Nora Notplaying', username: 'nora' }),
  mk({ id: 'pp', name: 'Pia Poipet', username: 'pia', campus: 'poipet' }),
  mk({ id: 'app', name: 'Ann Applicant', username: 'ann@e.com', kind: 'applicant', applicant: { type: 'volunteer', candidateId: 'c1' } }),
];
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json();
const SH = (u, op, args, campus) => call('staffHunt', [u, '1234', campus || '', op, args || []]);

console.log('=== the server ===');
let r = await SH('nora', 'game');
ok('nobody plays until an admin chooses them: a staff member is refused', r.ok === false && r.err === 'not_player');
r = await call('getMyBoot', ['sam', '1234']);
ok('… and their boot says nothing about a hunt', r.ok && !r.staffHunt);
r = await SH('uriah', 'game');
ok('an admin opens it: the campus, the list, nobody playing yet, everyone on the campus to choose from', r.ok && r.admin && r.campus === 'siemreap' && r.list.length === 19 && r.players.length === 0 && r.pool.some(p => p.id === 's1') && !r.pool.some(p => p.id === 'pp' || p.id === 'app'));
r = await SH('sam', 'players', [['s1']]);
ok('only an admin chooses the players', r.ok === false);
r = await SH('uriah', 'players', [['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 'pp', 'app', 'nope', 's1']]);
ok('the admin chooses eight — someone from the other campus, an applicant, an unknown id and a repeat are left out', r.ok && r.players.join() === 's1,s2,s3,s4,s5,s6,s7,s8' && r.game.people.length === 8, JSON.stringify(r.players));
r = await call('getMyBoot', ['sam', '1234']);
ok('Sam’s boot says he is picked', r.ok && r.staffHunt && r.staffHunt.status === 'picked');
ok('… Nora’s says nothing', !(await call('getMyBoot', ['nora', '1234'])).staffHunt);
r = await SH('sam', 'game');
ok('Sam sees the hunt, not who else could have been picked', r.ok && r.player && !r.admin && !r.pool && !r.players && r.game.status === 'none');
ok('… Sam can’t make the groups', (await SH('sam', 'groups', ['make'])).err === 'not_leader');
r = await SH('uriah', 'groups', ['make']);
const G = r.game.groups;
ok('the admin makes the groups: two of four, a guy in each', r.ok && G.length === 2 && G.every(g => g.members.length === 4) && G.every(g => g.members.some(m => ['s1', 's3', 's6', 's7'].indexOf(m.key) > -1)), JSON.stringify(G.map(g => g.members.map(m => m.key))));
const samG = G.find(g => g.members.some(m => m.key === 's1')).id, other = G.find(g => g.id !== samG).id;
r = await SH('uriah', 'groups', ['move', 's1', other]);
ok('… and moves Sam to the other group', r.ok && r.game.groups.find(g => g.id === other).members.some(m => m.key === 's1'));
/* the groups are made at random, so put Sara in the group Sam left — her selfie and his tick must land in different groups */
if (r.game.groups.find(g => g.id === other).members.some(m => m.key === 's2')) r = await SH('uriah', 'groups', ['move', 's2', samG]);
ok('… and Sara is in the group he left', r.ok && r.game.groups.find(g => g.id === samG).members.some(m => m.key === 's2'));
r = await SH('uriah', 'start', [60]);
ok('the admin starts it: an hour', r.ok && r.game.status === 'live' && r.game.mins === 60);
ok('… the players can’t be changed while it runs', (await SH('uriah', 'players', [['s1']])).err === 'live');
r = await call('getMyBoot', ['sara', '1234']);
ok('Sara’s boot says it is on', r.staffHunt && r.staffHunt.status === 'live');
r = await SH('sam', 'tick', ['h_pub', true]);
ok('Sam ticks Pub Street for his group (the one he was moved to)', r.ok && r.game.mine === other && r.game.done[other].h_pub && r.game.done[other].h_pub.byName === 'Sam');
ok('… 10 points on the leaderboard', r.game.groups.find(g => g.id === other).pts === 10);
const PHOTO = Buffer.from('x'.repeat(600)).toString('base64');
r = await SH('sara', 'photo', ['h_durian', PHOTO, 'dGh1bWI=']);
ok('a selfie at the durian stand: kept apart from the teams’ photos', r.ok && mem['huntGp:staff_siemreap:' + r.game.mine + ':h_durian'].data === PHOTO);
r = await SH('tom', 'photoGet', [r.game.mine, 'h_durian']);
ok('… another player can open it', r.ok && r.data === PHOTO);
ok('Nora still can’t see any of it', (await SH('nora', 'photoGet', [other, 'h_pub'])).err === 'not_player');
ok('… nor tick anything', (await SH('nora', 'tick', ['h_pub', true])).err === 'not_player');
r = await SH('uriah', 'game', [], 'poipet');
ok('an admin can run Poipet’s apart: nobody playing there', r.ok && r.campus === 'poipet' && r.players.length === 0 && r.game.status === 'none');
r = await SH('sam', 'game', [], 'poipet');
ok('… a player asking for another campus gets their own', r.ok && r.campus === 'siemreap');
r = await SH('uriah', 'stop', []);
const top = r.game.groups.slice().sort((a, b) => b.pts - a.pts)[0];
ok('the admin ends it: the group with the most points wins (Sara’s selfie beat Sam’s tick)', r.ok && r.game.status === 'done' && r.game.winner === top.id && top.pts === 15, JSON.stringify(r.game.groups.map(g => [g.id, g.pts])));
r = await call('teamCall', ['ann@e.com', '1234', 'staffHunt', []]);
ok('an applicant gets nothing', (await SH('ann@e.com', 'game')).ok === false);

/* ---------- the pages ---------- */
console.log('=== the pages ===');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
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
const open = async (user) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 820 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', rr => rr.abort());
  await page.addInitScript(u => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-ask-test', '1'); }, user);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('.hero', { timeout: 15000 }); await page.waitForTimeout(500);
  return { ctx, page };
};
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const menuIds = async page => { await page.click('#menuBtn'); await page.waitForTimeout(250); return page.evaluate(() => [].map.call(document.querySelectorAll('[data-menu-item]'), b => b.getAttribute('data-menu-item'))); };

/* a fresh hunt: Sara, Tom, Tia and Wes were picked last time; the admin starts again */
delete mem['huntGame:staff:siemreap'];
{
  const { ctx, page } = await open('uriah');
  await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); });
  await page.waitForSelector('[data-adminsub="shunt"]');
  ok('Admin has 🗺️ Scavenger hunt among its tools', /Scavenger hunt/.test(await txt(page, '[data-adminsub="shunt"]')));
  await page.click('[data-adminsub="shunt"]'); await page.waitForSelector('#shPlayers', { timeout: 8000 });
  ok('it opens on the campus, saying nobody is playing yet, with the list below (staff edition)', /Nobody yet/.test(await txt(page, '#shPlayers')) && /Staff edition/i.test(await txt(page, '.huntSub')) && (await page.$$('.huntItem')).length === 19, [await txt(page, '#shPlayers'), await txt(page, '.huntSub'), (await page.$$('.huntItem')).length].join(' | '));
  ok('… the race card asks for the players first', !!(await page.$('#hgNoPlayers')));
  await page.click('#shPickOpen'); await page.waitForSelector('#shPick');
  ok('choosing: everyone on the campus to tick, not the other campus', (await page.$$('[data-shpick]')).length === 10 && !(await page.$('[data-shpick="pp"]')));
  await page.fill('#shQ', 'sara'); await page.waitForTimeout(100);
  ok('… the search narrows the list', (await page.$$eval('[data-shrow]', rs => rs.filter(r => r.style.display !== 'none').length)) === 1);
  await page.fill('#shQ', ''); await page.dispatchEvent('#shQ', 'input');
  for (const id of ['s2', 's3', 's4', 's7']) await page.check('[data-shpick="' + id + '"]');
  ok('… the count follows the ticks', /4 chosen/.test(await txt(page, '#shSelN')));
  await page.click('#shSave'); await page.waitForSelector('#shChosen', { timeout: 8000 });
  ok('saved: four playing, by name', mem['huntGame:staff:siemreap'].players.join() === 's2,s3,s4,s7' && /Sara Two/.test(await txt(page, '#shChosen')) && /4 chosen/.test(await txt(page, '#shCount')));
  await page.waitForSelector('#hgMake'); await page.click('#hgMake'); await page.waitForSelector('#hgStart', { timeout: 8000 });
  ok('Make the groups: one group of four, ready to start', (await page.$$('[data-hggroup]')).length === 1 && (await page.$$('[data-hgperson]')).length === 4);
  await page.click('[data-hgmins="30"]'); await page.click('#hgStart'); await page.waitForSelector('#askYes'); await page.click('#askYes'); await page.waitForSelector('#hgTimer', { timeout: 8000 });
  ok('Start the race: the timer and the leaderboard', /\d+:\d\d/.test(await txt(page, '#hgTimer')) && !!(await page.$('#hgBoard')));
  ok('… and who is playing can’t change now', /end it to change who is playing/.test(await txt(page, '#shPlayers')) && !(await page.$('#shPickOpen')));
  ok('no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await ctx.close();
}
{
  const { ctx, page } = await open('sara');
  ok('a player has ☰ → Scavenger hunt', (await menuIds(page)).indexOf('shunt') > -1);
  await page.click('[data-menu-item="shunt"]');
  await page.waitForSelector('#hgTimer', { timeout: 8000 });
  ok('… it opens on the race: her group and the timer, no admin tools', /Your group/.test(await txt(page, '#hgMine')) && !(await page.$('#shPlayers')) && !(await page.$('#hgStop')));
  await page.click('[data-hgtick="h_pub"]'); await page.waitForTimeout(800);
  ok('she ticks Pub Street for her group: 10 points on the board', mem['huntGame:staff:siemreap'].done && Object.values(mem['huntGame:staff:siemreap'].done).some(d => d.h_pub && d.h_pub.byName === 'Sara') && /10/.test(await txt(page, '#hgBoard')));
  await ctx.close();
}
{
  const { ctx, page } = await open('nora');
  ok('someone not playing has no Scavenger hunt in ☰', (await menuIds(page)).indexOf('shunt') === -1);
  await ctx.close();
}
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
