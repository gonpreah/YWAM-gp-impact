/* The scavenger hunt in a short-term team's app (Dec 2026, Andrew: "can you add a scavenger hunt feature onto the team view
   for the app?" with the base's "Scavenger hunt · Teams edition" sheet). The real api.js with Google's tokeninfo stood in:
   the list a team's boot carries, ticks shared by the whole team (who found it), a photo for each, the admin's switch, Outreach
   Teams' tool (each team's progress, the photos, changing the list) and its rights; then the pages — the team's hunt, and the
   staff tool. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('team-hunt');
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
process.env.GP_GOOGLE_CLIENT_ID = 'cid.apps.googleusercontent.com';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
mem.staff = [
  mk({ id: 'ad', name: 'Uriah Admin', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'ot', name: 'Ola Outreach', username: 'ola', email: 'ola@e.com', ministry: 'Outreach Teams', google: { sub: 'g-ola' } }),
  mk({ id: 'cf', name: 'Cora Cafe', username: 'cora', email: 'cora@e.com' }),
  mk({ id: 'pp', name: 'Pia Poipet', username: 'pia', email: 'pia@e.com', campus: 'poipet', ministry: 'Outreach Teams' }),
  mk({ id: 'app_leader', name: 'Leader Lee', username: 'leader@e.com', email: 'leader@e.com', kind: 'applicant', applicant: { type: 'team', candidateId: 'c_team' } }),
];
mem.candidates = [{ id: 'c_team', type: 'team', campus: 'siemreap', stage: 'arrived', name: 'Leader Lee', staffId: 'app_leader', email: 'leader@e.com',
  portal: { submittedAt: day(-20), form: { answers: { teamName: 'Grace Church', leaderName: 'Leader Lee', itinerary: [{ base: true, place: 'Siem Reap', from: day(-8), to: day(10) }] } },
    members: [{ id: 'm1', name: 'Mia Member', sex: 'f' }, { id: 'm2', name: 'Max Member', sex: 'm' }, { id: 'm3', name: 'Mo Member', sex: 'm' },
      { id: 'm4', name: 'Fay Member', sex: 'f' }, { id: 'm5', name: 'Gus Member', sex: 'm' }, { id: 'm6', name: 'Hana Member', sex: 'f' },
      { id: 'm7', name: 'Ian Member', sex: 'f' }, { id: 'm8', name: 'Jo Member', sex: 'f' }, { id: 'm9', name: 'Kim Member', sex: 'f' }] } }];
const ACCOUNTS = { 'tok-mia': { email: 'mia@gmail.com', sub: 'g-mia' } };
globalThis.fetch = async (url, opts) => {
  const u = String(url), auth = (opts && opts.headers && opts.headers.Authorization) || '';
  const tok = auth ? auth.replace(/^Bearer /, '') : decodeURIComponent((u.split('access_token=')[1] || '').split('&')[0]);
  const a = ACCOUNTS[tok];
  if (u.indexOf('tokeninfo') > -1) return a ? { ok: true, json: async () => ({ aud: 'cid.apps.googleusercontent.com', email: a.email, email_verified: 'true', expires_in: '3500', sub: a.sub }) } : { ok: false, json: async () => ({}) };
  return { ok: false, json: async () => ({}) };
};
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json();

/* ---------- 1. the team's side ---------- */
const TOKEN = (await call('teamAppLink', ['ola', '1234', 'c_team', true])).token;
let r = await call('teamAppJoin', [TOKEN, 'm1', 'tok-mia']);
const MIA = { user: r.user, pin: r.token };
ok('Mia joins her team', r.ok && !!MIA.user);
let boot = await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []]);
ok('the team’s boot carries the base’s sheet: 19 things, places and Khmer', boot.ok && boot.hunt && boot.hunt.list.length === 19 && boot.hunt.list.filter(x => x.kind === 'do').length === 4 && Object.keys(boot.hunt.done).length === 0, boot.hunt && boot.hunt.list.length);
ok('… the sheet’s own things are there: Pub Street, the Royal Palace, ordering a snack in Khmer', ['Pub Street', 'Royal Palace', 'Durian'].every(w => boot.hunt.list.some(x => x.en.indexOf(w) > -1)) && boot.hunt.list.some(x => /order a snack/i.test(x.en)));
r = await call('teamCall', [MIA.user, MIA.pin, 'teamHuntTick', ['h_pub', true]]);
ok('Mia ticks Pub Street: found, by Mia', r.ok && r.hunt.done.h_pub && r.hunt.done.h_pub.byName === 'Mia' && r.hunt.done.h_pub.photo === false);
ok('… no staff id goes out with it', !JSON.stringify(r.hunt).includes('app_') && !('by' in r.hunt.done.h_pub));
r = await call('teamCall', ['leader@e.com', '1234', 'getMyBoot', []]);
ok('the leader sees what Mia found — one list for the whole team', r.ok && r.hunt.done.h_pub && r.hunt.done.h_pub.byName === 'Mia');
r = await call('teamCall', ['leader@e.com', '1234', 'teamHuntTick', ['h_pub', true]]);
ok('a second tick keeps who found it first', r.ok && r.hunt.done.h_pub.byName === 'Mia');
ok('a thing not on the list is refused', (await call('teamCall', [MIA.user, MIA.pin, 'teamHuntTick', ['h_nope', true]])).err === 'bad_item');
const PHOTO = Buffer.from('x'.repeat(600)).toString('base64');
r = await call('teamCall', [MIA.user, MIA.pin, 'teamHuntPhoto', ['h_durian', PHOTO]]);
ok('a photo of the durian: kept, and it ticks the durian', r.ok && r.hunt.done.h_durian && r.hunt.done.h_durian.photo === true && mem['huntPh:c_team:h_durian'].data === PHOTO);
ok('… it isn’t in the boot itself, only that there is one', !JSON.stringify(await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []])).includes(PHOTO));
r = await call('teamCall', ['leader@e.com', '1234', 'teamHuntPhotoGet', ['h_durian']]);
ok('… the leader opens it', r.ok && r.data === PHOTO);
ok('a photo that isn’t one is refused', (await call('teamCall', [MIA.user, MIA.pin, 'teamHuntPhoto', ['h_atm', 'not a photo!']])).err === 'bad_photo');
ok('… and one too big', (await call('teamCall', [MIA.user, MIA.pin, 'teamHuntPhoto', ['h_atm', 'A'.repeat(600001)]])).err === 'too_big');
r = await call('teamCall', [MIA.user, MIA.pin, 'teamHuntPhoto', ['h_durian', null]]);
ok('taking the photo off keeps the tick', r.ok && r.hunt.done.h_durian && r.hunt.done.h_durian.photo === false && !mem['huntPh:c_team:h_durian']);
await call('teamCall', [MIA.user, MIA.pin, 'teamHuntPhoto', ['h_durian', PHOTO]]);
r = await call('teamCall', [MIA.user, MIA.pin, 'teamHuntTick', ['h_durian', false]]);
ok('unticking takes it off, and its photo goes too', r.ok && !r.hunt.done.h_durian && !mem['huntPh:c_team:h_durian']);
ok('staff handlers still refuse a team member', !(await call('huntBoard', [MIA.user, MIA.pin, 'siemreap'])).ok && !(await call('huntSaveList', [MIA.user, MIA.pin, 'siemreap', null])).ok);

/* the admin's switch: Admin → User view → What they can see */
await call('adminViewAccess', ['uriah', '1234', 'team', ['hunt']]);
ok('switched off: the boot has no hunt and the door is shut', (await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []])).hunt === null && (await call('teamCall', [MIA.user, MIA.pin, 'teamHuntTick', ['h_atm', true]])).err === 'off');
await call('adminViewAccess', ['uriah', '1234', 'team', []]);

/* ---------- 1b. the race between small groups (Dec 2026, Andrew) ---------- */
{
  const tc = (who, fn, args) => call('teamCall', [who.user, who.pin, fn, args || []]);
  const LEAD = { user: 'leader@e.com', pin: '1234' };
  let r = await tc(MIA, 'teamHuntGame');
  ok('race: nothing yet, and Mia is not a leader', r.ok && r.game.status === 'none' && r.game.leader === false);
  ok('… Mia can’t make the groups or start it', (await tc(MIA, 'teamHuntGroups', ['make'])).err === 'not_leader' && (await tc(MIA, 'teamHuntStart', [120])).err === 'not_leader');
  ok('… the leader can’t start before there are groups', (await tc(LEAD, 'teamHuntStart', [120])).err === 'no_groups');
  r = await tc(LEAD, 'teamHuntGroups', ['make']);
  const G = r.game, sexOf = {}; G.people.forEach(p => { sexOf[p.key] = p.sex; });
  ok('the leader makes the groups: ten people → two groups of five', r.ok && G.status === 'setup' && G.groups.length === 2 && G.groups.every(g => g.members.length === 5), JSON.stringify(G.groups.map(g => g.members.length)));
  ok('… everyone placed once', G.groups.reduce((n, g) => n + g.members.length, 0) === 10 && new Set([].concat(...G.groups.map(g => g.members.map(m => m.key)))).size === 10);
  ok('… a guy in every group', G.groups.every(g => g.members.some(m => sexOf[m.key] === 'm')));
  ok('… each with a name and an emoji', G.groups.every(g => g.name && g.emoji));
  const miaG = G.groups.find(g => g.members.some(m => m.key === 'm1')), other = G.groups.find(g => g !== miaG);
  r = await tc(LEAD, 'teamHuntGroups', ['move', 'm2', miaG.id]);
  ok('the leader moves Max into Mia’s group', r.ok && r.game.groups.find(g => g.id === miaG.id).members.some(m => m.key === 'm2') && !r.game.groups.find(g => g.id === other.id).members.some(m => m.key === 'm2'));
  r = await tc(LEAD, 'teamHuntGroups', ['move', 'm2', other.id]);
  r = await tc(LEAD, 'teamHuntStart', [120]);
  ok('Start: the race is on for two hours', r.ok && r.game.status === 'live' && r.game.end - r.game.start === 120 * 60000);
  ok('… the leader can’t reshuffle mid-race', (await tc(LEAD, 'teamHuntGroups', ['make'])).err === 'live');
  r = await tc(MIA, 'teamHuntGame');
  ok('Mia sees her group and the timer', r.game.mine === miaG.id && r.game.end > Date.now());
  r = await tc(MIA, 'teamHuntGameTick', ['h_pub', true]);
  ok('Mia’s find counts for her group: 10 points', r.ok && r.game.groups.find(g => g.id === miaG.id).pts === 10 && r.game.done[miaG.id].h_pub.byName === 'Mia');
  ok('… the team-wide list isn’t touched by the race', !(mem['hunt:c_team'].done.h_atm && mem['hunt:c_team'].done.h_atm.by === 'race'));
  const SMALL = Buffer.from('t'.repeat(300)).toString('base64');
  r = await tc(MIA, 'teamHuntGamePhoto', ['h_palace', PHOTO, SMALL]);
  ok('a selfie at the Royal Palace: a find with a photo, 15 points', r.ok && r.game.groups.find(g => g.id === miaG.id).pts === 25 && r.game.done[miaG.id].h_palace.photo === true);
  ok('… the live feed has it, newest first', r.game.feed[0].item === 'h_palace' && r.game.feed[0].photo === true && r.game.feed[0].group === miaG.id);
  r = await tc(LEAD, 'teamHuntGamePhotoGet', [miaG.id, 'h_palace', 'thumb']);
  ok('… everyone on the team can see its small copy, and the photo', r.data === SMALL && (await tc(LEAD, 'teamHuntGamePhotoGet', [miaG.id, 'h_palace'])).data === PHOTO);
  ok('… and no staff id goes out', !JSON.stringify(r).includes('app_') && !JSON.stringify((await tc(MIA, 'teamHuntGame')).game).includes('"by"'));
  r = await tc(LEAD, 'teamHuntGameTick', ['h_atm', true]);
  const leadG = r.game.mine;
  ok('the leader plays for their own group', r.ok && r.game.groups.find(g => g.id === leadG).found >= 1);
  const list = (await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []])).hunt.list;
  for (const x of list) await tc(MIA, 'teamHuntGameTick', [x.id, true]);
  r = await tc(MIA, 'teamHuntGame');
  const mg = r.game.groups.find(g => g.id === miaG.id);
  ok('Mia’s group finds everything first: the winner, with the finishing bonus', r.game.winner === miaG.id && mg.finishedAt > 0 && mg.pts === list.length * 10 + 5 + 25 && r.game.rank[0] === miaG.id, mg.pts);
  ok('… still on for the others', r.game.status === 'live');
  r = await call('huntBoard', ['ola', '1234', 'siemreap']);
  ok('Outreach Teams sees the race on the team’s card', r.teams[0].game && r.teams[0].game.status === 'live' && r.teams[0].game.winner === miaG.id && r.teams[0].game.groups.length === 2);
  ok('Mia can’t end it', (await tc(MIA, 'teamHuntStop')).err === 'not_leader');
  r = await tc(LEAD, 'teamHuntStop');
  ok('the leader ends it: done, and no more finds', r.ok && r.game.status === 'done' && (await tc(MIA, 'teamHuntGameTick', ['h_atm', false])).err === 'not_live');
  r = await tc(LEAD, 'teamHuntGroups', ['again']);
  ok('Race again: the same groups, points back to zero', r.ok && r.game.status === 'setup' && r.game.groups.length === 2 && r.game.groups.every(g => g.pts === 0) && r.game.groups.find(g => g.id === miaG.id).members.some(m => m.key === 'm1'));
  r = await tc(LEAD, 'teamHuntStart', [30]);
  mem['huntGame:c_team'].end = Date.now() - 1000;
  r = await tc(MIA, 'teamHuntGame');
  ok('when the time is up it reads as over, and a find is refused', r.game.status === 'done' && (await tc(MIA, 'teamHuntGameTick', ['h_pub', true])).err === 'not_live');
  await tc(LEAD, 'teamHuntGroups', ['again']);
}


/* ---------- 2. Outreach Teams' tool ---------- */
r = await call('huntBoard', ['ola', '1234', 'siemreap']);
ok('Outreach Teams: each team with what it found', r.ok && r.canEdit && r.isDefault && r.teams.length === 1 && r.teams[0].id === 'c_team' && r.teams[0].name === 'Grace Church' && r.teams[0].done.h_pub.byName === 'Mia', JSON.stringify(r).slice(0, 200));
ok('… someone else on the campus reads it, without changing it', (await call('huntBoard', ['cora', '1234', 'siemreap'])).canEdit === false && !(await call('huntSaveList', ['cora', '1234', 'siemreap', [{ en: 'x' }]])).ok);
ok('… Poipet’s people can’t open Siem Reap’s', !(await call('huntBoard', ['pia', '1234', 'siemreap'])).ok || (await call('huntBoard', ['pia', '1234', 'siemreap'])).campus !== 'siemreap');
await call('teamCall', [MIA.user, MIA.pin, 'teamHuntPhoto', ['h_atm', PHOTO]]);
ok('… and opens a team’s photo', (await call('huntPhotoFor', ['ola', '1234', 'siemreap', 'c_team', 'h_atm'])).data === PHOTO && !(await call('huntPhotoFor', ['ola', '1234', 'siemreap', 'c_other', 'h_atm'])).ok);
const list0 = r.list;
r = await call('huntSaveList', ['ola', '1234', 'siemreap', list0.slice(0, 3).concat([{ kind: 'place', en: 'The Night Market', km: 'ផ្សាររាត្រី', tip: '' }, { kind: 'zzz', en: '   ', km: '' }])]);
ok('changing the list: three kept, one added, an empty one dropped', r.ok && !r.isDefault && r.list.length === 4 && r.list[3].en === 'The Night Market' && /^h_/.test(r.list[3].id) && r.list[0].id === list0[0].id);
ok('… the team follows at once, its old ticks of things kept still on the list', (await call('teamCall', [MIA.user, MIA.pin, 'getMyBoot', []])).hunt.list.length === 4);
ok('… an empty list is refused', (await call('huntSaveList', ['ola', '1234', 'siemreap', []])).err === 'empty_list');
r = await call('huntSaveList', ['ola', '1234', 'siemreap', null]);
ok('… and “back to the base’s sheet” brings the 19 back, with what was found', r.ok && r.isDefault && r.list.length === 19 && r.teams[0].done.h_pub);

/* ---------- 3. the pages ---------- */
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
const open = async (w) => {
  const ctx = await browser.newContext({ viewport: { width: w || 390, height: 820 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', rr => rr.abort());
  return { ctx, page };
};
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();

let { ctx, page } = await open();
await page.addInitScript(([u, p]) => { try { localStorage.setItem('gp-team', JSON.stringify({ user: u, pin: p })); localStorage.setItem('gp-ask-test', '1'); } catch (e) {} }, [MIA.user, MIA.pin]);
await page.goto(BASE + '/teams.html?teamapp=1', { waitUntil: 'load' });
await page.waitForSelector('#teamHero', { timeout: 15000 });
ok('Home has a Hunt quick app with how many are found', /Hunt/.test(await txt(page, '#teamHuntGo')) && /2\/19/.test(await txt(page, '#teamHuntGo')), await txt(page, '#teamHuntGo'));
await page.click('#teamHuntGo'); await page.waitForSelector('#huntPage', { timeout: 8000 });
ok('the hunt: its title, the count, places and things to try in Khmer', /Scavenger hunt/i.test(await txt(page, '.huntTitle')) && /2 of 19 found/.test(await txt(page, '#huntCount')) && /Places to find/.test(await txt(page, '#huntPage')) && /Try it in Khmer/.test(await txt(page, '#huntPage')));
ok('… what Mia found says so', /Found by Mia/.test(await txt(page, '[data-huntitem="h_pub"]')) && await page.$eval('[data-hunttick="h_pub"]', b => b.getAttribute('aria-checked')) === 'true');
await page.click('[data-hunttick="h_starbucks"]'); await page.waitForTimeout(700);
ok('a tick: found at once, saved for the team', /3 of 19 found/.test(await txt(page, '#huntCount')) && /Found by Mia/.test(await txt(page, '[data-huntitem="h_starbucks"]')) && !!mem['hunt:c_team'].done.h_starbucks);
await page.click('[data-huntview="h_atm"]'); await page.waitForSelector('#huntShow img', { timeout: 8000 });
ok('a photo opens big', (await page.$eval('#huntShow img', i => i.getAttribute('src'))).indexOf(PHOTO) > -1);
await page.click('#huntShowX'); await page.waitForTimeout(300);
ok('… and closes', !(await page.$('#huntShow')));
if (process.env.HUNT_SHOTS) { await page.screenshot({ path: process.env.HUNT_SHOTS + '/hunt.png', fullPage: true }); await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark')); await page.screenshot({ path: process.env.HUNT_SHOTS + '/hunt-dark.png' }); await page.evaluate(() => document.documentElement.removeAttribute('data-theme')); }
const wide = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
ok('nothing wider than the phone', wide);
await page.evaluate(() => { document.querySelector('[data-hunttick="h_starbucks"]').click(); }); await page.waitForTimeout(700);
ok('unticking takes it off', /2 of 19 found/.test(await txt(page, '#huntCount')) && !mem['hunt:c_team'].done.h_starbucks);
await page.click('#menuBtn'); await page.waitForTimeout(300);
ok('☰ has the hunt too', /Scavenger hunt/.test(await txt(page, '#drawer, .drawer, body')));
await ctx.close();

({ ctx, page } = await open());
await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'ola', pin: '1234' })); localStorage.setItem('gp-ask-test', '1'); });
await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('nav.bottom button', { timeout: 15000 });
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'ministry'; render(); });
await page.waitForSelector('.mmTabs', { timeout: 15000 });
await page.click('.mmTabs [data-mmtab="mmtools"]'); await page.waitForSelector('#mmTools');
ok('Our tools lists the scavenger hunt', /Scavenger hunt/.test(await txt(page, '#mmTools [data-mmtab="orhunt"]')));
await mmGo(page, 'orhunt');
await page.waitForSelector('#hbTeams', { timeout: 15000 });
ok('Outreach Teams’ Our tools has the hunt: each team with how far it has got', /Grace Church/.test(await txt(page, '#hbTeams')) && /2\/19/.test(await txt(page, '#hbTeams')), await txt(page, '#hbTeams'));
await page.click('[data-hbopen="c_team"]'); await page.waitForSelector('.hbItems', { timeout: 5000 });
if (process.env.HUNT_SHOTS) await page.screenshot({ path: process.env.HUNT_SHOTS + '/hunt-staff.png', fullPage: true });
ok('… a team opens to what it found, and who', /Found by Mia/.test(await txt(page, '[data-hbitem="h_pub"]')) && !!(await page.$('[data-hbphoto="c_team|h_atm"]')));
await page.click('[data-hbphoto="c_team|h_atm"]'); await page.waitForSelector('#hbShow img', { timeout: 8000, state: 'attached' });
ok('… its photo opens', !!(await page.$('#hbShow img')));
await page.click('#hbShowX'); await page.waitForTimeout(200);
await page.click('#hbEdit'); await page.waitForSelector('#hbEditForm', { timeout: 5000 });
ok('Change the list: a row each', (await page.$$('[data-hbed]')).length === 19);
await page.click('#hbAdd'); await page.fill('[data-hbf="19|en"]', 'Night Market');
await page.click('[data-hbkind="19|do"]'); await page.click('#hbSave'); await page.waitForSelector('#hbTeams', { timeout: 8000 });
ok('… a new one saves, in the Khmer part', mem['huntList:siemreap'].list.length === 20 && mem['huntList:siemreap'].list[19].en === 'Night Market' && mem['huntList:siemreap'].list[19].kind === 'do');
await page.click('#hbEdit'); await page.waitForSelector('#hbReset'); await page.click('#hbReset'); await page.waitForSelector('#askYes'); await page.click('#askYes');
await page.waitForFunction(() => !document.getElementById('hbEditForm'), null, { timeout: 8000 });
ok('… and back to the base’s sheet', !mem['huntList:siemreap'] || !mem['huntList:siemreap'].list || mem['huntList:siemreap'].list.length === 19);
await ctx.close();


/* the race on the page: the leader starts it, Mia plays */
({ ctx, page } = await open());
await page.addInitScript(() => { try { localStorage.setItem('gp-team', JSON.stringify({ user: 'leader@e.com', pin: '1234' })); localStorage.setItem('gp-ask-test', '1'); } catch (e) {} });
await page.goto(BASE + '/teams.html?teamapp=1', { waitUntil: 'load' });
await page.waitForSelector('#teamHuntGo', { timeout: 15000 });
await page.click('#teamHuntGo'); await page.waitForSelector('#hgCard', { timeout: 10000 });
ok('the leader sees the groups ready (set up earlier) with Start the race', !!(await page.$('#hgStart')) && (await page.$$('[data-hggroup]')).length === 2);
await page.click('[data-hgperson="m1"]'); await page.waitForSelector('[data-hgmoveto]');
const otherG = await page.$$eval('[data-hggroup]', (els) => els.find(e => !e.querySelector('[data-hgperson="m1"]')).getAttribute('data-hggroup'));
await page.click('[data-hgmoveto="' + otherG + '"] .hgPerson');
await page.waitForFunction((g) => !!document.querySelector('[data-hggroup="' + g + '"] [data-hgperson="m1"]'), otherG, { timeout: 8000 });
ok('… tapping Mia, then a group, moves her', true);
await page.click('[data-hgmins="60"]');
await page.click('#hgStart'); await page.waitForSelector('#askYes'); await page.click('#askYes');
await page.waitForSelector('#hgTimer', { timeout: 8000 });
const t1 = await txt(page, '#hgTimer'); await page.waitForTimeout(1300); const t2 = await txt(page, '#hgTimer');
ok('Start: a timer counting down from an hour', /^(59:|1:00:00)/.test(t1) && t1 !== t2, t1 + ' → ' + t2);
ok('… with the leaderboard and an End button', (await page.$$('[data-hgrow]')).length === 2 && !!(await page.$('#hgStop')));
await ctx.close();
({ ctx, page } = await open());
await page.addInitScript(([u, p]) => { try { localStorage.setItem('gp-team', JSON.stringify({ user: u, pin: p })); } catch (e) {} }, [MIA.user, MIA.pin]);
await page.goto(BASE + '/teams.html?teamapp=1', { waitUntil: 'load' });
await page.waitForSelector('#teamHuntGo', { timeout: 15000 });
await page.click('#teamHuntGo'); await page.waitForSelector('#hgTimer', { timeout: 10000 });
ok('Mia sees the race: her group and the timer', /Your group/.test(await txt(page, '#hgMine')) && !(await page.$('#hgStop')) && !(await page.$('#hgStart')));
ok('… her list ticks for her group now', !!(await page.$('[data-hgtick="h_zando"]')) && !(await page.$('[data-hunttick]')));
await page.click('[data-hgtick="h_zando"]');
await page.waitForFunction(() => /10/.test((document.querySelector('.hgRowG.me .hgPts b') || {}).textContent || ''), null, { timeout: 8000 });
ok('… a find: 10 points on the leaderboard, her row marked', /Zando/.test(await txt(page, '#hgNews')) && /1 of 19 found/.test(await txt(page, '#hgMine')));
if (process.env.HUNT_SHOTS) { await page.$eval('#hgCard', e => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.HUNT_SHOTS + '/race.png', fullPage: false }); }
ok('nothing wider than the phone in the race', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
await ctx.close();

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
